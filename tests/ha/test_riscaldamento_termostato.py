"""Prove dentro un Home Assistant vero (pytest-homeassistant-custom-component): configurazione, entità, programma, timer, assenza."""
import pytest
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed

from custom_components.home_hubcasale.const import DOMAIN
from custom_components.home_hubcasale.modules.riscaldamento.part import controllers

from .riscaldamento_util import make_part


@pytest.fixture(autouse=True)
def _start_in_the_future(freezer):
    """I programmi usano date fisse (lunedì 21/10/2030): si parte sempre un po' prima, così il tempo non va mai
    all'indietro rispetto all'orologio vero (con date passate i timer di Home Assistant non scattano)."""
    from datetime import datetime as _dt
    from zoneinfo import ZoneInfo as _Z

    freezer.move_to(_dt(2030, 10, 21, 5, 0, tzinfo=_Z("Europe/Rome")))
    yield
from custom_components.home_hubcasale.modules.riscaldamento.termostato.schedule import Schedule

CLIMATE = "climate.termostato"
AWAY = "binary_sensor.nessuno_in_casa"
GUESTS = "input_boolean.ospiti"
ROME = ZoneInfo("Europe/Rome")


def _set_climate(hass: HomeAssistant, mode: str = "heat", target: float = 20.0, current: float = 19.0, action: str = "idle") -> None:
    hass.states.async_set(CLIMATE, mode, {"temperature": target, "current_temperature": current, "hvac_action": action,
                                          "hvac_modes": ["heat", "auto", "off"], "min_temp": 5, "max_temp": 35})


def _fake_climate(hass: HomeAssistant) -> list[tuple[str, object]]:
    """Il termostato finto: registra i comandi e ne aggiorna lo stato come farebbe quello vero."""
    calls: list[tuple[str, object]] = []

    async def _mode(call):
        st = hass.states.get(CLIMATE)
        calls.append(("mode", call.data["hvac_mode"]))
        hass.states.async_set(CLIMATE, call.data["hvac_mode"], dict(st.attributes))

    async def _temp(call):
        st = hass.states.get(CLIMATE)
        calls.append(("temp", call.data["temperature"]))
        hass.states.async_set(CLIMATE, st.state, {**st.attributes, "temperature": call.data["temperature"]})

    hass.services.async_register("climate", "set_hvac_mode", _mode)
    hass.services.async_register("climate", "set_temperature", _temp)
    return calls


def _fake_notify(hass: HomeAssistant) -> list[dict]:
    sent: list[dict] = []

    async def _n(call):
        sent.append(dict(call.data))

    hass.services.async_register("notify", "alexa_media", _n)
    return sent


async def _setup(hass: HomeAssistant, options: dict | None = None, data: dict | None = None, start: float = 20.0, mode: str = "heat"):
    await hass.config.async_set_time_zone("Europe/Rome")
    _set_climate(hass, mode, start)
    calls = _fake_climate(hass)
    entry = make_part(hass, "termostato", "Termostato", {"climate": CLIMATE, **(data or {})}, options or {})
    assert await hass.config_entries.async_setup(entry.hub_id)
    await hass.async_block_till_done()
    return entry, controllers(hass)[entry.entry_id], calls


async def _tick(hass: HomeAssistant, freezer, when: datetime) -> None:
    freezer.move_to(when)
    async_fire_time_changed(hass, when)
    await hass.async_block_till_done()


def _entity(hass: HomeAssistant, entry, domain: str, key: str) -> str:
    eid = er.async_get(hass).async_get_entity_id(domain, DOMAIN, f"{entry.entry_id}_{key}")
    assert eid
    return eid


async def test_setup_entities_and_mode(hass: HomeAssistant) -> None:
    entry, ctl, _ = await _setup(hass)
    st = hass.states.get(_entity(hass, entry, "sensor", "modo"))
    assert st.state == "manuale" and st.attributes["obiettivo"] == 20.0 and st.attributes["temperatura"] == 19.0
    assert hass.states.get(_entity(hass, entry, "switch", "programmazione")).state == "off"
    assert hass.states.get(_entity(hass, entry, "binary_sensor", "assenza_attiva")).state == "off"
    _set_climate(hass, "heat", 5.0)
    await hass.async_block_till_done()
    assert hass.states.get(_entity(hass, entry, "sensor", "modo")).state == "spento"
    _set_climate(hass, "unavailable")
    hass.states.async_set(CLIMATE, "unavailable")
    await hass.async_block_till_done()
    assert ctl.info()["available"] is False


async def test_set_target_refused_when_off(hass: HomeAssistant, hass_ws_client) -> None:
    """Da Spento il + e il − non accendono niente: prima si sceglie Manuale."""
    entry, ctl, calls = await _setup(hass, mode="off")
    client = await hass_ws_client(hass)
    n = len(calls)
    await client.send_json({"id": 1, "type": "termostato_riscaldamento/target", "temperature": 21.0})
    res = await client.receive_json()
    await hass.async_block_till_done()
    assert not res["success"] and res["error"]["code"] == "spento"
    assert len(calls) == n and ctl.mode == "spento"       # nessun comando al termostato


async def test_set_target_clamps_and_turns_on(hass: HomeAssistant, hass_ws_client) -> None:
    entry, ctl, calls = await _setup(hass, mode="off")
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "termostato_riscaldamento/mode", "mode": "manuale"})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert ctl.mode == "manuale"                           # scelto Manuale, ora si regola
    await client.send_json({"id": 2, "type": "termostato_riscaldamento/target", "temperature": 31.3})
    res = await client.receive_json()
    await hass.async_block_till_done()
    assert res["success"] and res["result"]["target"] == 23.0           # massimo delle preferenze
    assert ("mode", "heat") in calls and ("temp", 23.0) in calls
    assert ctl.mode == "manuale"


async def test_mode_switching(hass: HomeAssistant, hass_ws_client, freezer) -> None:
    entry, ctl, calls = await _setup(hass, start=18.0)
    client = await hass_ws_client(hass)          # prima di spostare l'orologio, altrimenti il token risulta scaduto
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    ctl.set_schedule(Schedule.from_dict({"enabled": False, "slots": [{"days": [0], "start": "07:00", "end": "22:00", "temp": 21}]}))
    await client.send_json({"id": 1, "type": "termostato_riscaldamento/mode", "mode": "programma"})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert ctl.schedule.enabled and calls[-1] == ("temp", 21.0)           # applica subito la fascia in corso
    await client.send_json({"id": 2, "type": "termostato_riscaldamento/mode", "mode": "spento"})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert not ctl.schedule.enabled and calls[-1] == ("temp", 5.0)
    await client.send_json({"id": 3, "type": "termostato_riscaldamento/mode", "mode": "manuale"})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert calls[-1] == ("temp", 20.5)                                    # dall'antigelo si torna all'obiettivo predefinito
    await client.send_json({"id": 4, "type": "termostato_riscaldamento/mode", "mode": "timer"})
    assert not (await client.receive_json())["success"]                   # il timer ha il suo comando


async def test_frost_off_option(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    _, ctl, calls = await _setup(hass, options={"frost_keep_heat": False})
    ctl.set_mode("spento")
    await hass.async_block_till_done()
    assert calls == [("mode", "off"), ("temp", 5.0)]


async def test_schedule_runs_slots_with_temperatures(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 6, 0, tzinfo=ROME))             # lunedì
    entry, ctl, calls = await _setup(hass, start=5.0)
    sent = _fake_notify(hass)
    ctl.update_settings(ctl.settings.from_dict({"notify_service": "notify.alexa_media", "notify_targets": ["media_player.soggiorno"]}))
    ctl.set_schedule(Schedule.from_dict({"enabled": True, "slots": [
        {"days": [0], "start": "06:30", "end": "08:30", "temp": 21},
        {"days": [0], "start": "17:00", "end": "22:00", "temp": 20.5}]}))
    await hass.async_block_till_done()
    base = len(calls)
    await _tick(hass, freezer, datetime(2030, 10, 21, 6, 29, tzinfo=ROME))
    assert len(calls) == base
    await _tick(hass, freezer, datetime(2030, 10, 21, 6, 30, 30, tzinfo=ROME))
    assert calls[-1] == ("temp", 21.0)
    assert ctl.mode == "programma"
    await _tick(hass, freezer, datetime(2030, 10, 21, 8, 30, 30, tzinfo=ROME))
    assert calls[-1] == ("temp", 5.0)
    await _tick(hass, freezer, datetime(2030, 10, 21, 17, 0, 30, tzinfo=ROME))
    assert calls[-1] == ("temp", 20.5)
    assert sent and sent[-1]["target"] == ["media_player.soggiorno"] and "20,5" in sent[-1]["message"]
    nxt = ctl.info()["next_event"]
    assert nxt["kind"] == "idle" and nxt["temp"] is None


async def test_manual_change_is_kept_until_next_event(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 6, 0, tzinfo=ROME))
    entry, ctl, calls = await _setup(hass, start=5.0)
    ctl.set_schedule(Schedule.from_dict({"enabled": True, "slots": [{"days": [0], "start": "07:00", "end": "09:00", "temp": 21}]}))
    await _tick(hass, freezer, datetime(2030, 10, 21, 7, 0, 30, tzinfo=ROME))
    assert ctl.mode == "programma"
    freezer.move_to(datetime(2030, 10, 21, 7, 30, tzinfo=ROME))
    _set_climate(hass, "heat", 23.0)                                      # qualcuno cambia a mano
    await hass.async_block_till_done()
    n = len(calls)
    await _tick(hass, freezer, datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    assert len(calls) == n and ctl.mode == "fuori_programma"             # il programma non insiste
    await _tick(hass, freezer, datetime(2030, 10, 21, 9, 0, 30, tzinfo=ROME))
    assert calls[-1] == ("temp", 5.0)


async def test_timer_then_back_to_idle_or_program(hass: HomeAssistant, hass_ws_client, freezer) -> None:
    entry, ctl, calls = await _setup(hass, start=5.0)
    client = await hass_ws_client(hass)
    freezer.move_to(datetime(2030, 10, 21, 12, 0, tzinfo=ROME))
    sent = _fake_notify(hass)
    ctl.update_settings(ctl.settings.from_dict({"notify_service": "notify.alexa_media"}))
    await client.send_json({"id": 1, "type": "termostato_riscaldamento/timer", "minutes": 90, "temperature": 21.5})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert calls[-1] == ("temp", 21.5) and ctl.mode == "timer" and ctl.timer_until is not None
    assert "21,5" in sent[-1]["message"] and "1 ora e 30 minuti" in sent[-1]["message"]
    await _tick(hass, freezer, datetime(2030, 10, 21, 13, 31, tzinfo=ROME))
    assert ctl.timer_until is None and calls[-1] == ("temp", 5.0) and ctl.mode == "spento"
    # con il programma attivo il timer torna al programma, non all'antigelo
    ctl.set_schedule(Schedule.from_dict({"enabled": True, "slots": [{"days": [0], "start": "13:00", "end": "23:00", "temp": 19}]}))
    ctl.start_timer(30, 22.0)
    await _tick(hass, freezer, datetime(2030, 10, 21, 14, 5, tzinfo=ROME))
    assert calls[-1] == ("temp", 19.0) and ctl.mode == "programma"


async def test_timer_cap_and_cancel(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 12, 0, tzinfo=ROME))
    _, ctl, calls = await _setup(hass, start=5.0, options={"timer_max_hours": 2})
    ctl.start_timer(600)
    assert (ctl.timer_until - datetime(2030, 10, 21, 12, 0, tzinfo=ROME)).total_seconds() == 2 * 3600     # tetto delle preferenze
    ctl.start_timer(0)
    await hass.async_block_till_done()
    assert ctl.timer_until is None and calls[-1] == ("temp", 5.0)


async def test_target_change_during_timer_keeps_the_end(hass: HomeAssistant, hass_ws_client, freezer) -> None:
    """Col timer in corso il + della scheda (e "Applica" nella finestra del timer) cambia la temperatura del timer, non la scadenza."""
    _, ctl, calls = await _setup(hass, start=5.0)
    client = await hass_ws_client(hass)
    freezer.move_to(datetime(2030, 10, 21, 12, 0, tzinfo=ROME))
    ctl.start_timer(120, 21.0)
    await hass.async_block_till_done()
    until = ctl.timer_until
    freezer.move_to(datetime(2030, 10, 21, 12, 30, tzinfo=ROME))
    await client.send_json({"id": 1, "type": "termostato_riscaldamento/target", "temperature": 22.0})
    res = await client.receive_json()
    assert res["success"] and res["result"]["target"] == 22.0
    await hass.async_block_till_done()
    assert calls[-1] == ("temp", 22.0) and ctl.timer_temp == 22.0 and ctl.timer_until == until and ctl.mode == "timer"
    await _tick(hass, freezer, datetime(2030, 10, 21, 14, 1, tzinfo=ROME))        # a fine timer si torna all'antigelo come sempre
    assert ctl.timer_until is None and calls[-1] == ("temp", 5.0)


async def test_timer_survives_restart_and_expired_timer_is_closed(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 12, 0, tzinfo=ROME))
    entry, ctl, calls = await _setup(hass, start=5.0)
    ctl.start_timer(60, 21.0)
    await hass.async_block_till_done()
    await hass.config_entries.async_unload(entry.hub_id)
    freezer.move_to(datetime(2030, 10, 21, 14, 0, tzinfo=ROME))             # il timer è scaduto mentre era spento
    assert await hass.config_entries.async_setup(entry.hub_id)
    await hass.async_block_till_done()
    ctl2 = controllers(hass)[entry.entry_id]
    assert ctl2.timer_until is None and calls[-1] == ("temp", 5.0)


async def test_timer_services_for_scripts_and_assist(hass: HomeAssistant, freezer) -> None:
    """I servizi avvia_timer / annulla_timer fanno quello che fa la scheda e restituiscono l'esito."""
    freezer.move_to(datetime(2030, 10, 21, 12, 0, tzinfo=ROME))
    _, ctl, calls = await _setup(hass, start=5.0, options={"timer_max_hours": 2})
    assert hass.services.has_service("impianto_riscaldamento", "avvia_timer") and hass.services.has_service("impianto_riscaldamento", "annulla_timer")
    res = await hass.services.async_call("impianto_riscaldamento", "avvia_timer", {"minuti": 90, "temperatura": 21.5}, blocking=True, return_response=True)
    await hass.async_block_till_done()
    assert calls[-1] == ("temp", 21.5) and ctl.mode == "timer"
    assert res["temperatura"] == 21.5 and res["modalita"] == "timer"
    assert datetime.fromisoformat(res["timer_fino_a"]) == datetime(2030, 10, 21, 13, 30, tzinfo=ROME)
    # durata oltre il tetto delle preferenze: si accorcia come dalla scheda
    res = await hass.services.async_call("impianto_riscaldamento", "avvia_timer", {"minuti": 600}, blocking=True, return_response=True)
    assert datetime.fromisoformat(res["timer_fino_a"]) == datetime(2030, 10, 21, 14, 0, tzinfo=ROME)
    res = await hass.services.async_call("impianto_riscaldamento", "annulla_timer", {}, blocking=True, return_response=True)
    await hass.async_block_till_done()
    assert res["timer_fino_a"] is None and ctl.timer_until is None and calls[-1] == ("temp", 5.0)
    # anche senza chiedere la risposta (come da un'automazione)
    await hass.services.async_call("impianto_riscaldamento", "avvia_timer", {"minuti": 30}, blocking=True)
    assert ctl.timer_until is not None


# ---------------------------------------------------------------------- programma della caldaia durante il timer
PROGRAM = "switch.caldaia_programma"
BOILER = "climate.caldaia"
BOILER_OPTS = {"boiler_program_pause": True, "boiler_program_switch": PROGRAM, "boiler_climate": BOILER}


def _fake_boiler(hass: HomeAssistant, program: str = "on", boiler: str = "off") -> list[tuple[str, str]]:
    """L'interruttore del programma e la caldaia finti; il termostato continua a rispondere come prima."""
    log: list[tuple[str, str]] = []
    hass.states.async_set(PROGRAM, program)
    hass.states.async_set(BOILER, boiler)

    async def _off(call):
        log.append(("programma", "off"))
        hass.states.async_set(PROGRAM, "off")

    async def _on(call):
        log.append(("programma", "on"))
        hass.states.async_set(PROGRAM, "on")

    async def _hvac(call):
        if call.data["entity_id"] == BOILER:
            log.append(("caldaia", call.data["hvac_mode"]))
            hass.states.async_set(BOILER, call.data["hvac_mode"])
        else:
            st = hass.states.get(CLIMATE)
            hass.states.async_set(CLIMATE, call.data["hvac_mode"], dict(st.attributes))

    hass.services.async_register("switch", "turn_off", _off)
    hass.services.async_register("switch", "turn_on", _on)
    hass.services.async_register("climate", "set_hvac_mode", _hvac)
    return log


async def test_boiler_program_is_paused_during_timer_and_resumed(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    _, ctl, _ = await _setup(hass, start=19.0, options=BOILER_OPTS)
    log = _fake_boiler(hass)
    ctl.start_timer(120, 22.0)
    await hass.async_block_till_done()
    assert log == [("programma", "off"), ("caldaia", "heat")]              # sospeso e, con la caldaia spenta e la stanza fredda, acceso
    assert ctl.boiler_paused == PROGRAM and ctl.info()["boiler_program_paused"] is True
    # il timer continua: niente di nuovo
    await _tick(hass, freezer, datetime(2030, 10, 21, 9, 0, tzinfo=ROME))
    assert log == [("programma", "off"), ("caldaia", "heat")]
    # a fine timer il programma torna
    await _tick(hass, freezer, datetime(2030, 10, 21, 10, 1, tzinfo=ROME))
    assert ctl.timer_until is None and hass.states.get(PROGRAM).state == "on"
    assert log[2:] == [("programma", "on"), ("caldaia", "off")]            # programma riacceso e caldaia, accesa dal timer, spenta
    assert ctl.boiler_paused is None and ctl.boiler_started is None and ctl.info()["boiler_program_paused"] is False


async def test_boiler_program_resumed_when_timer_is_cancelled(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    _, ctl, _ = await _setup(hass, start=19.0, options=BOILER_OPTS)
    log = _fake_boiler(hass, boiler="heat")
    ctl.start_timer(120, 22.0)
    await hass.async_block_till_done()
    assert log == [("programma", "off")]                                   # caldaia già accesa: non si tocca
    ctl.start_timer(0)
    await hass.async_block_till_done()
    assert log[-1] == ("programma", "on") and ctl.boiler_paused is None


async def test_boiler_program_left_alone_when_off_already_or_option_off(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    _, ctl, _ = await _setup(hass, start=19.0, options=BOILER_OPTS)
    log = _fake_boiler(hass, program="off")                                # spento a mano: non si sospende e non si riaccende
    ctl.start_timer(60, 22.0)
    await hass.async_block_till_done()
    ctl.start_timer(0)
    await hass.async_block_till_done()
    assert log == [] and ctl.boiler_paused is None
    # opzione spenta (predefinita): non fa niente
    ctl.update_settings(ctl.settings.from_dict({"boiler_program_switch": PROGRAM}))
    hass.states.async_set(PROGRAM, "on")
    ctl.start_timer(60, 22.0)
    await hass.async_block_till_done()
    assert log == [] and hass.states.get(PROGRAM).state == "on"


async def test_boiler_not_started_when_room_is_warm(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    _, ctl, _ = await _setup(hass, start=19.0, options=BOILER_OPTS)
    _set_climate(hass, "heat", 19.0, current=23.0)
    log = _fake_boiler(hass)
    ctl.start_timer(60, 22.0)
    await hass.async_block_till_done()
    assert log == [("programma", "off")]                                   # stanza già a 23 gradi: la caldaia resta spenta


async def test_boiler_program_resumed_after_restart_when_timer_expired(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    entry, ctl, _ = await _setup(hass, start=19.0, options=BOILER_OPTS)
    log = _fake_boiler(hass, boiler="heat")
    ctl.start_timer(60, 22.0)
    await hass.async_block_till_done()
    assert log == [("programma", "off")]
    await hass.config_entries.async_unload(entry.hub_id)
    freezer.move_to(datetime(2030, 10, 21, 11, 0, tzinfo=ROME))             # il timer è scaduto con Home Assistant spento
    assert await hass.config_entries.async_setup(entry.hub_id)
    await hass.async_block_till_done()
    ctl2 = controllers(hass)[entry.entry_id]
    assert log[-1] == ("programma", "on") and ctl2.boiler_paused is None


async def test_boiler_program_waits_while_switch_unavailable(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    _, ctl, _ = await _setup(hass, start=19.0, options=BOILER_OPTS)
    log = _fake_boiler(hass, boiler="heat")
    ctl.start_timer(60, 22.0)
    await hass.async_block_till_done()
    hass.states.async_set(PROGRAM, "unavailable")
    await _tick(hass, freezer, datetime(2030, 10, 21, 9, 5, tzinfo=ROME))
    assert ctl.boiler_paused == PROGRAM and log == [("programma", "off")]   # non risponde: ricorda e riprova
    hass.states.async_set(PROGRAM, "off")
    await _tick(hass, freezer, datetime(2030, 10, 21, 9, 6, tzinfo=ROME))
    assert log[-1] == ("programma", "on") and ctl.boiler_paused is None


async def test_boiler_started_by_timer_is_stopped_at_the_end(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    _, ctl, _ = await _setup(hass, start=19.0, options=BOILER_OPTS)
    log = _fake_boiler(hass)
    ctl.start_timer(60, 22.0)
    await hass.async_block_till_done()
    assert ctl.boiler_started == BOILER
    ctl.start_timer(0)                                                      # annullato prima della fine
    await hass.async_block_till_done()
    assert log == [("programma", "off"), ("caldaia", "heat"), ("programma", "on"), ("caldaia", "off")]
    assert ctl.boiler_started is None


async def test_boiler_already_on_or_option_off_is_not_stopped(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    _, ctl, _ = await _setup(hass, start=19.0, options=BOILER_OPTS)
    log = _fake_boiler(hass, boiler="heat")                                 # accesa prima del timer: resta accesa
    ctl.start_timer(60, 22.0)
    await hass.async_block_till_done()
    ctl.start_timer(0)
    await hass.async_block_till_done()
    assert log == [("programma", "off"), ("programma", "on")]
    # opzione spenta: la caldaia accesa dal timer resta accesa
    ctl.update_settings(ctl.settings.from_dict({**BOILER_OPTS, "boiler_stop_after_timer": False}))
    hass.states.async_set(BOILER, "off")
    log.clear()
    ctl.start_timer(60, 22.0)
    await hass.async_block_till_done()
    ctl.start_timer(0)
    await hass.async_block_till_done()
    assert log == [("programma", "off"), ("caldaia", "heat"), ("programma", "on")]
    assert ctl.boiler_started is None


async def test_boiler_stopped_after_restart_and_manual_off_is_respected(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    entry, ctl, _ = await _setup(hass, start=19.0, options=BOILER_OPTS)
    log = _fake_boiler(hass)
    ctl.start_timer(60, 22.0)
    await hass.async_block_till_done()
    await hass.config_entries.async_unload(entry.hub_id)
    freezer.move_to(datetime(2030, 10, 21, 11, 0, tzinfo=ROME))             # il timer è scaduto con Home Assistant spento
    assert await hass.config_entries.async_setup(entry.hub_id)
    await hass.async_block_till_done()
    assert log[-2:] == [("programma", "on"), ("caldaia", "off")]
    # caldaia già spenta a mano durante il timer: nessun comando in più
    ctl2 = controllers(hass)[entry.entry_id]
    log.clear()
    hass.states.async_set(PROGRAM, "on")
    hass.states.async_set(BOILER, "off")
    ctl2.start_timer(60, 22.0)
    await hass.async_block_till_done()
    hass.states.async_set(BOILER, "off")
    log.clear()
    ctl2.start_timer(0)
    await hass.async_block_till_done()
    assert ("caldaia", "off") not in log


# ---------------------------------------------------------------------- casa vuota
async def _away_setup(hass: HomeAssistant, freezer, **kw):
    freezer.move_to(datetime(2030, 10, 21, 12, 0, tzinfo=ROME))
    hass.states.async_set(AWAY, "off")
    hass.states.async_set(GUESTS, "off")
    return await _setup(hass, data={"away_entity": AWAY, "guests_entity": GUESTS}, start=20.0, options={"away_minutes": 30, **kw})


async def test_away_sets_frost_after_delay_and_manual_is_respected(hass: HomeAssistant, freezer) -> None:
    entry, ctl, calls = await _away_setup(hass, freezer)
    hass.states.async_set(AWAY, "on")
    await hass.async_block_till_done()
    await _tick(hass, freezer, datetime(2030, 10, 21, 12, 20, tzinfo=ROME))
    assert not ctl.away_applied
    await _tick(hass, freezer, datetime(2030, 10, 21, 12, 31, tzinfo=ROME))
    assert ctl.away_applied and calls[-1] == ("temp", 5.0)
    assert hass.states.get(_entity(hass, entry, "binary_sensor", "assenza_attiva")).state == "on"
    # qualcuno scalda a mano: il termostato obbedisce e l'assenza non lo contraddice subito
    freezer.move_to(datetime(2030, 10, 21, 13, 0, tzinfo=ROME))
    _set_climate(hass, "heat", 21.0)
    await hass.async_block_till_done()
    n = len(calls)
    await _tick(hass, freezer, datetime(2030, 10, 21, 14, 0, tzinfo=ROME))
    assert len(calls) == n and ctl.away_override_until is not None
    # dopo il tempo massimo, con la casa ancora vuota, torna all'antigelo
    await _tick(hass, freezer, datetime(2030, 10, 21, 19, 5, tzinfo=ROME))
    assert calls[-1] == ("temp", 5.0) and ctl.away_override_until is None


async def test_away_guests_block_and_return_follows_program(hass: HomeAssistant, freezer) -> None:
    entry, ctl, calls = await _away_setup(hass, freezer)
    hass.states.async_set(GUESTS, "on")
    hass.states.async_set(AWAY, "on")
    await hass.async_block_till_done()
    await _tick(hass, freezer, datetime(2030, 10, 21, 13, 0, tzinfo=ROME))
    assert not ctl.away_applied                                           # con gli ospiti non si abbassa
    hass.states.async_set(GUESTS, "off")
    await hass.async_block_till_done()
    await _tick(hass, freezer, datetime(2030, 10, 21, 13, 40, tzinfo=ROME))
    assert ctl.away_applied
    ctl.schedule = Schedule.from_dict({"enabled": True, "slots": [{"days": [0], "start": "12:00", "end": "23:00", "temp": 20.5}]})
    await _tick(hass, freezer, datetime(2030, 10, 21, 14, 0, tzinfo=ROME))
    assert calls[-1] == ("temp", 5.0)                                     # il programma non scalda a casa vuota
    hass.states.async_set(AWAY, "off")
    await hass.async_block_till_done()
    assert not ctl.away_applied and calls[-1] == ("temp", 20.5)           # al rientro riparte il programma


async def test_away_disabled(hass: HomeAssistant, freezer) -> None:
    _, ctl, calls = await _away_setup(hass, freezer, away_setback=False)
    hass.states.async_set(AWAY, "on")
    await hass.async_block_till_done()
    await _tick(hass, freezer, datetime(2030, 10, 21, 15, 0, tzinfo=ROME))
    assert not ctl.away_applied and calls == []


# ---------------------------------------------------------------------- comandi e scheda
async def test_ws_update_info_and_schedule(hass: HomeAssistant, hass_ws_client) -> None:
    entry, ctl, _ = await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "termostato_riscaldamento/update", "settings": {"antigelo": 6, "notify_targets": ["media_player.cucina"]}})
    res = await client.receive_json()
    assert res["success"] and res["result"]["settings"]["antigelo"] == 6.0
    await hass.async_block_till_done()
    assert ctl.settings.antigelo == 6.0 and ctl.settings.notify_targets == ("media_player.cucina",)
    await client.send_json({"id": 2, "type": "termostato_riscaldamento/schedule", "schedule": {
        "enabled": False, "slots": [{"days": [0, 1], "start": "07:00", "end": "09:00", "temp": 21}, {"days": [3], "start": "xx", "end": "09:00", "temp": 21}]}})
    res = await client.receive_json()
    assert res["success"] and len(res["result"]["schedule"]["slots"]) == 1          # la fascia rotta si scarta
    await client.send_json({"id": 3, "type": "termostato_riscaldamento/info"})
    info = (await client.receive_json())["result"]
    assert info["sources"]["climate"] == CLIMATE and info["entities"]["modo"].startswith("sensor.") and info["settings"]["antigelo"] == 6.0
    await client.send_json({"id": 4, "type": "termostato_riscaldamento/update", "sources": {"climate": ""}})
    assert not (await client.receive_json())["success"]                              # il termostato è obbligatorio


async def test_schedule_switch_entity(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    entry, ctl, calls = await _setup(hass)
    eid = _entity(hass, entry, "switch", "programmazione")
    await hass.services.async_call("switch", "turn_on", {"entity_id": eid}, blocking=True)
    assert hass.states.get(eid).state == "on"
    await hass.services.async_call("switch", "turn_off", {"entity_id": eid}, blocking=True)
    assert hass.states.get(eid).state == "off"


# ---------------------------------------------------------------------- vecchio blocco del puffer (tolto con la 0.8.23)
async def test_old_puffer_gate_settings_are_ignored(hass: HomeAssistant, freezer) -> None:
    """Le preferenze del vecchio blocco restano nelle opzioni salvate: non danno errore e non fanno piu' niente."""
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    hass.states.async_set("sensor.puffer_minima", "20.0")
    old = {"puffer_gate": True, "puffer_sensor": "sensor.puffer_minima", "puffer_min_temp": 40.0, "boiler_working_state": "LAVORO"}
    _, ctl, calls = await _setup(hass, start=21.0, options=old)
    assert hass.states.get(CLIMATE).state == "heat" and ctl.gate_waiting is False
    assert "puffer_gate" not in ctl.settings.to_dict() and "boiler_working_state" not in ctl.settings.to_dict()


async def test_thermostat_left_off_by_old_gate_is_turned_back_on_once(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    _, ctl, calls = await _setup(hass, start=21.0, mode="off")
    assert hass.states.get(CLIMATE).state == "off"          # spento a mano: non si tocca
    ctl._old_gate_held = True                               # come se il vecchio blocco lo avesse lasciato spento
    await _tick(hass, freezer, datetime(2030, 10, 21, 8, 1, tzinfo=ROME))
    assert hass.states.get(CLIMATE).state == "heat" and ctl._old_gate_held is False
    await hass.services.async_call("climate", "set_hvac_mode", {"entity_id": CLIMATE, "hvac_mode": "off"}, blocking=True)
    await _tick(hass, freezer, datetime(2030, 10, 21, 8, 2, tzinfo=ROME))
    assert hass.states.get(CLIMATE).state == "off"          # una volta sola


PUMP_BLOCK = "switch.centralina_pompa_bloccata"


async def test_pump_blocked_elsewhere_only_reports_waiting(hass: HomeAssistant, freezer) -> None:
    """Il blocco lo fa la centralina: il termostato non viene toccato, si dice solo che il riscaldamento aspetta."""
    freezer.move_to(datetime(2030, 10, 21, 8, 0, tzinfo=ROME))
    hass.states.async_set(PUMP_BLOCK, "off")
    entry, ctl, calls = await _setup(hass, start=21.0, options={"pump_block_entity": PUMP_BLOCK})
    assert ctl.gate_waiting is False
    before = len(calls)
    hass.states.async_set(PUMP_BLOCK, "on")
    await hass.async_block_till_done()                     # il cambio dell'interruttore vale subito, senza aspettare il giro
    assert ctl.gate_waiting is False                       # stanza a temperatura (idle): il termostato non sta chiedendo calore
    _set_climate(hass, "heat", 21.0, 19.0, "heating")
    await hass.async_block_till_done()
    assert ctl.gate_waiting is True
    assert hass.states.get(CLIMATE).state == "heat" and len(calls) == before
    assert ctl.info()["puffer"] == {"waiting": True}
    assert hass.states.get(_entity(hass, entry, "binary_sensor", "puffer_in_attesa")).state == "on"
    # all'antigelo il termostato non chiede calore: niente attesa anche con la pompa bloccata
    ctl.set_mode("spento")
    await hass.async_block_till_done()
    assert ctl.gate_waiting is False
    ctl.set_target(21.0)
    await hass.async_block_till_done()
    assert ctl.gate_waiting is True
    hass.states.async_set(PUMP_BLOCK, "unavailable")       # centralina scollegata: nessun avviso
    await hass.async_block_till_done()
    assert ctl.gate_waiting is False


def test_pump_wait_rules() -> None:
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import Settings, pump_wait

    s = Settings()
    assert pump_wait(True, "heat", 21.0, "heating", s) is True
    assert pump_wait(True, "heat", 21.0, None, s) is True          # termostato che non dice cosa sta facendo
    assert pump_wait(True, "heat", 21.0, "idle", s) is False       # stanza a temperatura: non sta chiedendo calore
    assert pump_wait(True, "off", 21.0, "off", s) is False
    assert pump_wait(True, "heat", 5.0, "heating", s) is False     # antigelo
    assert pump_wait(True, "heat", None, "heating", s) is False
    assert pump_wait(False, "heat", 21.0, "heating", s) is False


# ---------------------------------------------------------------------- il riscaldamento segue il sensore collegato
ROOM = "sensor.mediana_stanze"


async def _room(hass: HomeAssistant, value) -> None:
    hass.states.async_set(ROOM, str(value))
    await hass.async_block_till_done()


async def _internal(hass: HomeAssistant, value: float) -> None:
    st = hass.states.get(CLIMATE)
    hass.states.async_set(CLIMATE, st.state, {**st.attributes, "current_temperature": value})
    await hass.async_block_till_done()


def _setpoint(hass: HomeAssistant) -> float:
    return hass.states.get(CLIMATE).attributes["temperature"]


async def test_room_sensor_alone_changes_nothing(hass: HomeAssistant) -> None:
    """Col solo sensore collegato (preferenza spenta) al termostato non arriva nessun comando."""
    hass.states.async_set(ROOM, "18.0")
    entry, ctl, calls = await _setup(hass, data={"temperature_sensor": ROOM}, start=21.0)
    await _room(hass, 17.0)
    assert calls == [] and ctl.info()["room_control"]["active"] is False and ctl.info()["current"] == 17.0


async def test_room_sensor_drives_the_thermostat(hass: HomeAssistant, hass_ws_client, freezer) -> None:
    hass.states.async_set(ROOM, "20.0")
    # il termostato misura 19,0 con obiettivo 20,5: da solo (banda morta 2 °C) non partirebbe
    entry, ctl, calls = await _setup(hass, {"room_sensor_control": True}, {"temperature_sensor": ROOM}, start=20.5)
    modo = _entity(hass, entry, "sensor", "modo")
    assert ctl.desired == 20.5 and ctl.calling and _setpoint(hass) == 22.0          # 19,0 + 3
    st = hass.states.get(modo)
    assert st.state == "manuale" and st.attributes["obiettivo"] == 20.5 and st.attributes["azione_termostato"] == "heating"
    assert st.attributes["regola_col_sensore"] is True and st.attributes["obiettivo_termostato"] == 22.0
    # la sonda del termostato sale: l'obiettivo scritto la segue solo quando lo scarto scende sotto 2,5
    await _internal(hass, 19.5)
    assert _setpoint(hass) == 22.0
    await _internal(hass, 20.0)
    assert _setpoint(hass) == 23.0
    # la stanza arriva all'obiettivo: il termostato viene fermato (1 °C sotto la sua sonda)
    n = len(calls)
    await _room(hass, 20.4)
    assert len(calls) == n and ctl.calling
    await _room(hass, 20.5)
    assert not ctl.calling and _setpoint(hass) == 19.0
    assert hass.states.get(modo).attributes["azione_termostato"] == "idle" and ctl.mode == "manuale"
    # dentro l'isteresi resta fermo, poi riparte
    await _room(hass, 20.3)
    assert not ctl.calling and _setpoint(hass) == 19.0
    await _room(hass, 20.2)
    assert not ctl.calling and _setpoint(hass) == 19.0                                # sotto la soglia, ma si aspetta la conferma
    t0 = datetime(2030, 10, 21, 5, 0, tzinfo=ROME)
    await _tick(hass, freezer, t0 + timedelta(minutes=4))                              # finita l'attesa dopo l'avvio: parte il conteggio
    assert not ctl.calling
    await _tick(hass, freezer, t0 + timedelta(minutes=10))                            # 5 minuti sotto la soglia: riparte
    assert ctl.calling and _setpoint(hass) == 23.0
    # obiettivo dalla scheda: cambia quello voluto, non quello del termostato se va già bene
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "termostato_riscaldamento/target", "temperature": 19.5})
    res = await client.receive_json()
    await hass.async_block_till_done()
    assert res["result"]["target"] == 19.5 and ctl.desired == 19.5 and not ctl.calling and _setpoint(hass) == 19.0
    assert ctl.info()["target"] == 19.5
    # resta fermo anche quando la sonda del termostato scende: l'obiettivo scritto scende con lei
    await _internal(hass, 19.0)
    assert _setpoint(hass) == 18.0


async def test_room_sensor_manual_change_idle_and_restart(hass: HomeAssistant, freezer) -> None:
    hass.states.async_set(ROOM, "20.0")
    entry, ctl, calls = await _setup(hass, {"room_sensor_control": True}, {"temperature_sensor": ROOM}, start=21.0)
    assert ctl.desired == 21.0 and _setpoint(hass) == 22.0
    # un obiettivo messo dai tasti del termostato (dopo un po') diventa quello voluto
    await _tick(hass, freezer, datetime(2030, 10, 21, 5, 5, tzinfo=ROME))
    _set_climate(hass, "heat", 18.0, 19.0)
    await hass.async_block_till_done()
    assert ctl.desired == 18.0 and not ctl.calling and _setpoint(hass) == 18.0
    # spento: si torna all'antigelo e non si regola più
    ctl.set_mode("spento")
    await hass.async_block_till_done()
    assert ctl.desired is None and _setpoint(hass) == 5.0 and ctl.mode == "spento"
    n = len(calls)
    await _tick(hass, freezer, datetime(2030, 10, 21, 5, 10, tzinfo=ROME))
    await _room(hass, 12.0)
    assert len(calls) == n
    # manuale: riparte dall'obiettivo predefinito
    ctl.set_mode("manuale")
    await hass.async_block_till_done()
    assert ctl.desired == 20.5 and ctl.calling and _setpoint(hass) == 22.0 and ctl.mode == "manuale"
    # dopo un riavvio l'obiettivo voluto è ricordato e quello scritto sul termostato non viene scambiato per un cambio a mano
    await hass.config_entries.async_unload(entry.hub_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_setup(entry.hub_id)
    await hass.async_block_till_done()
    ctl = controllers(hass)[entry.entry_id]
    assert ctl.desired == 20.5 and ctl.calling and _setpoint(hass) == 22.0


async def test_room_sensor_missing_or_switched_off(hass: HomeAssistant, freezer) -> None:
    hass.states.async_set(ROOM, "20.0")
    entry, ctl, calls = await _setup(hass, {"room_sensor_control": True}, {"temperature_sensor": ROOM}, start=21.0)
    assert _setpoint(hass) == 22.0
    # il sensore non risponde: il termostato torna a regolare da solo sull'obiettivo voluto
    await _room(hass, "unavailable")
    assert _setpoint(hass) == 21.0 and ctl.desired == 21.0 and ctl.info()["target"] == 21.0
    await _room(hass, 20.0)
    assert _setpoint(hass) == 22.0
    # preferenza spenta: al termostato torna l'obiettivo voluto
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import Settings

    ctl.update_settings(Settings.from_dict({"room_sensor_control": False}))
    await hass.async_block_till_done()
    assert ctl.desired is None and _setpoint(hass) == 21.0
    n = len(calls)
    await _room(hass, 15.0)
    assert len(calls) == n


async def test_room_sensor_with_program_and_timer(hass: HomeAssistant, freezer) -> None:
    hass.states.async_set(ROOM, "18.0")
    entry, ctl, calls = await _setup(hass, {"room_sensor_control": True}, {"temperature_sensor": ROOM}, start=5.0)
    assert ctl.desired is None and calls == []                                   # a riposo non si regola
    ctl.set_schedule(Schedule.from_dict({"enabled": True, "slots": [{"days": [0], "start": "07:00", "end": "09:00", "temp": 20.0}]}))
    await hass.async_block_till_done()
    await _tick(hass, freezer, datetime(2030, 10, 21, 7, 0, 30, tzinfo=ROME))
    assert ctl.desired == 20.0 and ctl.calling and _setpoint(hass) == 22.0 and ctl.mode == "programma"
    await _room(hass, 20.0)
    assert _setpoint(hass) == 18.0 and ctl.mode == "programma"                   # fermo, ma sempre «in programma»
    await _tick(hass, freezer, datetime(2030, 10, 21, 9, 0, 30, tzinfo=ROME))
    assert ctl.desired is None and _setpoint(hass) == 5.0 and ctl.mode == "programma"


async def test_room_sensor_spike_does_not_call(hass: HomeAssistant, freezer) -> None:
    """Un picco del sensore (stasera: 18,35 invece di 19,0 per pochi secondi) non fa partire il riscaldamento."""
    hass.states.async_set(ROOM, "20.5")
    entry, ctl, calls = await _setup(hass, {"room_sensor_control": True}, {"temperature_sensor": ROOM}, start=20.5)
    t0 = datetime(2030, 10, 21, 5, 0, tzinfo=ROME)
    await _tick(hass, freezer, t0 + timedelta(minutes=5))                              # fuori dall'attesa dopo l'avvio
    await _room(hass, 20.6)                                                            # raggiunto l'obiettivo: ferma
    assert not ctl.calling and _setpoint(hass) == 18.0
    n = len(calls)
    await _room(hass, 20.0)                                                            # picco: 0,5 sotto l'obiettivo
    await _tick(hass, freezer, t0 + timedelta(minutes=7))
    await _room(hass, 20.6)                                                            # dopo pochi minuti è rientrato
    await _tick(hass, freezer, t0 + timedelta(minutes=12))
    assert not ctl.calling and len(calls) == n
    # un calo vero, che dura: dopo la conferma riparte (e il conteggio non conserva il picco di prima)
    await _room(hass, 20.0)
    await _tick(hass, freezer, t0 + timedelta(minutes=14))
    assert not ctl.calling
    await _tick(hass, freezer, t0 + timedelta(minutes=19, seconds=30))
    assert ctl.calling and _setpoint(hass) == 22.0


async def test_room_sensor_big_drop_calls_at_once_and_zero_confirm(hass: HomeAssistant, freezer) -> None:
    hass.states.async_set(ROOM, "20.5")
    entry, ctl, calls = await _setup(hass, {"room_sensor_control": True}, {"temperature_sensor": ROOM}, start=20.5)
    t0 = datetime(2030, 10, 21, 5, 0, tzinfo=ROME)
    await _tick(hass, freezer, t0 + timedelta(minutes=5))
    await _room(hass, 20.6)
    assert not ctl.calling
    await _room(hass, 18.9)                                                            # 1,6 °C sotto: serve calore subito
    assert ctl.calling
    await _room(hass, 20.6)
    assert not ctl.calling
    # con la conferma a zero minuti riparte subito, come prima della 0.9.3
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import Settings

    ctl.update_settings(Settings.from_dict({"room_sensor_control": True, "room_confirm_minutes": 0}))
    await hass.async_block_till_done()
    await _room(hass, 20.1)
    assert ctl.calling


async def test_room_sensor_no_new_call_just_after_restart(hass: HomeAssistant, freezer) -> None:
    """Dopo un riavvio di Home Assistant i sensori tornano uno alla volta: per qualche minuto non parte nessuna richiesta nuova."""
    hass.states.async_set(ROOM, "20.5")
    entry, ctl, calls = await _setup(hass, {"room_sensor_control": True}, {"temperature_sensor": ROOM}, start=20.5)
    t0 = datetime(2030, 10, 21, 5, 0, tzinfo=ROME)
    await _tick(hass, freezer, t0 + timedelta(minutes=5))
    await _room(hass, 20.6)
    assert not ctl.calling
    await hass.config_entries.async_unload(entry.hub_id)
    await hass.async_block_till_done()
    await hass.config_entries.async_setup(entry.hub_id)
    await hass.async_block_till_done()
    ctl = controllers(hass)[entry.entry_id]
    assert not ctl.calling
    await _room(hass, 19.0)                                                            # picco di avvio, anche grande
    assert not ctl.calling
    await _tick(hass, freezer, t0 + timedelta(minutes=6))                              # ancora nei primi 3 minuti
    assert not ctl.calling
    await _room(hass, 20.6)                                                            # il sensore si assesta
    await _tick(hass, freezer, t0 + timedelta(minutes=20))
    assert not ctl.calling


async def test_room_sensor_target_not_reached_starts_despite_large_hysteresis(hass: HomeAssistant, freezer) -> None:
    """Il caso del 7/12: programma a 19,0, stanza a 17,63, isteresi 1,5: deve partire subito. L'isteresi vale solo dopo
    aver raggiunto l'obiettivo, anche dopo un riavvio."""
    hass.states.async_set(ROOM, "17.63")
    _set_climate(hass, "heat", 5.0, 19.0)
    entry, ctl, calls = await _setup(hass, {"room_sensor_control": True, "room_hysteresis": 1.5}, {"temperature_sensor": ROOM}, start=5.0)
    _set_climate(hass, "heat", 5.0, 19.0)
    ctl.set_schedule(Schedule.from_dict({"enabled": True, "slots": [{"days": [0], "start": "05:00", "end": "08:00", "temp": 19.0}]}))
    await hass.async_block_till_done()
    await _tick(hass, freezer, datetime(2030, 10, 21, 5, 0, 20, tzinfo=ROME))
    assert ctl.desired == 19.0 and ctl.calling and _setpoint(hass) == 22.0           # parte subito, senza isteresi
    # la stanza arriva all'obiettivo: si ferma; ora l'isteresi vale
    await _room(hass, 19.0)
    assert not ctl.calling
    await _room(hass, 18.0)                                                          # 1,0 sotto: dentro l'isteresi
    await _tick(hass, freezer, datetime(2030, 10, 21, 5, 30, tzinfo=ROME))
    await _tick(hass, freezer, datetime(2030, 10, 21, 5, 40, tzinfo=ROME))
    assert not ctl.calling
    # anche dopo un riavvio (il ricordo di aver raggiunto l'obiettivo e' salvato) non riparte dentro l'isteresi
    await hass.config_entries.async_unload(entry.hub_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_setup(entry.hub_id)
    await hass.async_block_till_done()
    ctl = controllers(hass)[entry.entry_id]
    await _tick(hass, freezer, datetime(2030, 10, 21, 6, 0, tzinfo=ROME))
    await _tick(hass, freezer, datetime(2030, 10, 21, 6, 20, tzinfo=ROME))
    assert not ctl.calling
    # sotto la soglia (19,0 - 1,5) e per piu' di 5 minuti: riparte
    await _room(hass, 17.4)
    await _tick(hass, freezer, datetime(2030, 10, 21, 6, 24, tzinfo=ROME))
    assert not ctl.calling
    await _tick(hass, freezer, datetime(2030, 10, 21, 6, 31, tzinfo=ROME))
    assert ctl.calling
    # obiettivo alzato a mano (nuovo): parte subito, anche con scarto piccolo
    await _tick(hass, freezer, datetime(2030, 10, 21, 6, 40, tzinfo=ROME))
    await _room(hass, 19.0)
    assert not ctl.calling
    await _tick(hass, freezer, datetime(2030, 10, 21, 6, 50, tzinfo=ROME))
    ctl.set_target(19.4)
    await hass.async_block_till_done()
    assert ctl.calling


# ---------------------------------------------------------------------- temperature minime (12/12/2026)
FLOOR = {"room_sensor_control": True, "floor_enabled": True, "floor_day": 17.0, "floor_night": 16.0,
         "floor_night_start": "22:00", "floor_night_end": "05:00", "floor_hysteresis": 1.0}


async def test_floor_heats_up_to_floor_plus_hysteresis_and_stays_idle(hass: HomeAssistant, freezer) -> None:
    """A riposo la stanza sotto la minima di giorno fa scaldare fino a minima + isteresi; il termostato resta «spento»."""
    hass.states.async_set(ROOM, "18.0")
    entry, ctl, calls = await _setup(hass, FLOOR, {"temperature_sensor": ROOM}, start=5.0)
    modo = _entity(hass, entry, "sensor", "modo")
    t0 = datetime(2030, 10, 21, 5, 0, tzinfo=ROME)
    assert calls == [] and not ctl.floor_calling and ctl.mode == "spento"
    assert hass.states.get(modo).attributes["minima"] == 17.0 and hass.states.get(modo).attributes["minima_tipo"] == "giorno"
    await _tick(hass, freezer, t0 + timedelta(minutes=5))
    await _room(hass, 16.9)                                                           # sotto la minima: aspetta la conferma
    assert not ctl.floor_calling and calls == []
    await _tick(hass, freezer, t0 + timedelta(minutes=11))
    assert ctl.floor_calling and _setpoint(hass) == 22.0 and ctl.mode == "spento"     # 19,0 + 3
    st = hass.states.get(modo)
    assert st.attributes["minima_scalda"] is True and st.attributes["obiettivo"] == 18.0 and st.attributes["azione_termostato"] == "heating"
    assert ctl.info()["floor"] == {"temp": 17.0, "kind": "giorno", "until": 18.0, "calling": True}
    # resta acceso anche dopo il tempo dei «nostri» comandi: l'obiettivo scritto non è preso per un cambio a mano
    await _tick(hass, freezer, t0 + timedelta(minutes=13))
    await _room(hass, 17.9)
    assert ctl.floor_calling and ctl.desired is None
    await _room(hass, 18.0)                                                           # minima + isteresi: si ferma
    assert not ctl.floor_calling and _setpoint(hass) == 5.0 and ctl.mode == "spento"
    assert ctl.last_action["motivo"] == "minima di giorno raggiunta"
    # di notte vale 16: 16,5 non fa partire niente
    n = len(calls)
    await _tick(hass, freezer, datetime(2030, 10, 21, 22, 30, tzinfo=ROME))
    await _room(hass, 16.5)
    await _tick(hass, freezer, datetime(2030, 10, 21, 22, 45, tzinfo=ROME))
    assert not ctl.floor_calling and len(calls) == n and hass.states.get(modo).attributes["minima"] == 16.0


async def test_floor_gives_way_to_program_manual_and_away(hass: HomeAssistant, freezer) -> None:
    hass.states.async_set(ROOM, "16.0")
    hass.states.async_set(AWAY, "off")
    entry, ctl, calls = await _setup(hass, FLOOR, {"temperature_sensor": ROOM, "away_entity": AWAY}, start=5.0)
    t0 = datetime(2030, 10, 21, 5, 0, tzinfo=ROME)
    await _tick(hass, freezer, t0 + timedelta(minutes=4))                             # fuori dall'attesa dopo l'avvio, 1 °C sotto: subito
    assert ctl.floor_calling and _setpoint(hass) == 22.0
    # una fascia del programma prende il posto della minima
    ctl.set_schedule(Schedule.from_dict({"enabled": True, "slots": [{"days": [0], "start": "06:00", "end": "07:00", "temp": 20.0}]}))
    await hass.async_block_till_done()
    assert ctl.floor_calling and ctl.mode == "programma"                              # fuori fascia: la minima continua
    await _tick(hass, freezer, datetime(2030, 10, 21, 6, 0, 30, tzinfo=ROME))
    assert ctl.desired == 20.0 and not ctl.floor_calling and ctl.calling
    await _tick(hass, freezer, datetime(2030, 10, 21, 7, 0, 30, tzinfo=ROME))         # fine fascia, stanza ancora a 16 (1 °C sotto): subito
    assert ctl.desired is None and ctl.floor_calling and _setpoint(hass) == 22.0 and ctl.mode == "programma"
    # un obiettivo messo a mano sul termostato diventa quello voluto: la minima si fa da parte
    await _tick(hass, freezer, datetime(2030, 10, 21, 7, 5, tzinfo=ROME))
    _set_climate(hass, "heat", 21.0, 19.0)
    await hass.async_block_till_done()
    assert ctl.desired == 21.0 and not ctl.floor_calling and ctl.mode == "fuori_programma"
    # casa vuota: niente minima, si va all'antigelo
    hass.states.async_set(AWAY, "on")
    await _tick(hass, freezer, datetime(2030, 10, 21, 7, 40, tzinfo=ROME))
    assert ctl.away_applied and not ctl.floor_calling and _setpoint(hass) == 5.0 and ctl.info()["floor"] is None
    await _tick(hass, freezer, datetime(2030, 10, 21, 7, 50, tzinfo=ROME))
    assert not ctl.floor_calling and _setpoint(hass) == 5.0


async def test_floor_with_thermostat_switched_off_at_rest(hass: HomeAssistant, freezer) -> None:
    """Con «fuori programma resta acceso all'antigelo» spento il termostato a riposo è spento: la minima lo accende e poi lo rispegne."""
    hass.states.async_set(ROOM, "18.0")
    entry, ctl, calls = await _setup(hass, {**FLOOR, "frost_keep_heat": False}, {"temperature_sensor": ROOM}, start=5.0, mode="off")
    t0 = datetime(2030, 10, 21, 5, 0, tzinfo=ROME)
    await _tick(hass, freezer, t0 + timedelta(minutes=4))
    await _room(hass, 15.5)                                                           # 1,5 sotto la minima: subito
    assert ctl.floor_calling and hass.states.get(CLIMATE).state == "heat" and _setpoint(hass) == 22.0
    await _room(hass, 18.2)
    assert not ctl.floor_calling and hass.states.get(CLIMATE).state == "off" and _setpoint(hass) == 5.0
    # minime spente dalle preferenze mentre scalda: torna a riposo
    await _room(hass, 15.5)
    assert ctl.floor_calling
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import Settings

    ctl.update_settings(Settings.from_dict({**FLOOR, "frost_keep_heat": False, "floor_enabled": False}))
    await hass.async_block_till_done()
    assert not ctl.floor_calling and hass.states.get(CLIMATE).state == "off" and _setpoint(hass) == 5.0


async def test_floor_survives_restart_without_looking_like_a_manual_change(hass: HomeAssistant, freezer) -> None:
    hass.states.async_set(ROOM, "15.8")
    entry, ctl, calls = await _setup(hass, FLOOR, {"temperature_sensor": ROOM}, start=5.0)
    await _tick(hass, freezer, datetime(2030, 10, 21, 5, 4, tzinfo=ROME))
    assert ctl.floor_calling and _setpoint(hass) == 22.0
    await hass.config_entries.async_unload(entry.hub_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_setup(entry.hub_id)
    await hass.async_block_till_done()
    ctl = controllers(hass)[entry.entry_id]
    await _tick(hass, freezer, datetime(2030, 10, 21, 5, 10, tzinfo=ROME))
    assert ctl.floor_calling and ctl.desired is None and _setpoint(hass) == 22.0


async def test_floor_keeps_its_goal_across_day_night_change(hass: HomeAssistant, freezer) -> None:
    """12/12/2026: minima di giorno 19 (fino a 20) partita alle 00:30, all'01:00 comincia la notte (minima più bassa):
    il riscaldamento iniziato arriva comunque a 20, non si ferma dopo mezz'ora. Al passaggio notte -> giorno vale l'obiettivo più alto."""
    hass.states.async_set(ROOM, "19.5")
    opts = {**FLOOR, "floor_day": 19.0, "floor_night": 17.0, "floor_night_start": "01:00", "floor_night_end": "04:00"}
    entry, ctl, calls = await _setup(hass, opts, {"temperature_sensor": ROOM}, start=5.0)
    modo = _entity(hass, entry, "sensor", "modo")
    await _tick(hass, freezer, datetime(2030, 10, 22, 0, 20, tzinfo=ROME))
    await _room(hass, 18.4)
    await _tick(hass, freezer, datetime(2030, 10, 22, 0, 30, tzinfo=ROME))
    assert ctl.floor_calling and hass.states.get(modo).attributes["minima_fino_a"] == 20.0
    await _tick(hass, freezer, datetime(2030, 10, 22, 1, 0, 30, tzinfo=ROME))      # notte: minima 17 (fino a 18), stanza 18,6
    await _room(hass, 18.6)
    assert ctl.floor_calling and _setpoint(hass) == 22.0
    st = hass.states.get(modo)
    assert st.attributes["minima"] == 17.0 and st.attributes["minima_fino_a"] == 20.0 and st.attributes["obiettivo"] == 20.0
    await _room(hass, 20.0)
    assert not ctl.floor_calling and _setpoint(hass) == 5.0
    assert hass.states.get(modo).attributes["minima_fino_a"] == 18.0                 # la prossima chiamata di notte va a 18
    # di notte parte la minima di notte (fino a 18); alle 04:00 torna il giorno: l'obiettivo sale a 20
    await _room(hass, 16.5)
    await _tick(hass, freezer, datetime(2030, 10, 22, 3, 0, tzinfo=ROME))
    assert ctl.floor_calling and hass.states.get(modo).attributes["minima_fino_a"] == 18.0
    await _tick(hass, freezer, datetime(2030, 10, 22, 4, 0, 30, tzinfo=ROME))
    await _room(hass, 18.2)
    assert ctl.floor_calling and hass.states.get(modo).attributes["minima_fino_a"] == 20.0
    # dopo un riavvio l'obiettivo raggiunto per ultimo è ricordato
    await hass.config_entries.async_unload(entry.hub_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_setup(entry.hub_id)
    await hass.async_block_till_done()
    ctl = controllers(hass)[entry.entry_id]
    assert ctl.floor_calling and ctl._floor_until == 20.0
