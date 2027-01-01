"""Prove dentro Home Assistant col termostato a muro (pannello ESPHome) come termostato collegato: il modulo lo riconosce,
legge e scrive il programma per giorno, comanda modo, obiettivo e timer, mette la casa vuota col preset «away» e copia
nel pannello isteresi, antigelo e minime."""
import asyncio
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_capture_events, async_fire_time_changed

from custom_components.home_hubcasale.modules.riscaldamento.part import controllers
from custom_components.home_hubcasale.modules.riscaldamento.termostato.schedule import Schedule

from .riscaldamento_util import make_part

ROME = ZoneInfo("Europe/Rome")
AWAY = "binary_sensor.nessuno_in_casa"
GIORNI = ("lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica")
PROG = ["05:00-08:00 19.5; 20:00-01:00 19.5"] * 5 + ["06:00-09:00 19.5; 20:00-24:00 19.5"] * 2


@pytest.fixture(autouse=True)
def _start_in_the_future(freezer):
    freezer.move_to(datetime(2030, 10, 21, 12, 0, tzinfo=ROME))     # lunedì, fuori fascia
    yield


async def _pannello(hass: HomeAssistant) -> tuple[dict[str, str], list[tuple]]:
    """Il pannello finto: dispositivo ESPHome con le sue entità e le sue azioni; ogni comando si registra in `calls`."""
    esp = MockConfigEntry(domain="esphome", title="termostato-muro")
    esp.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=esp.entry_id, identifiers={("esphome", "muro")},
                                                 name="termostato-muro")
    reg = er.async_get(hass)
    ids: dict[str, str] = {}

    def ent(domain: str, uid: str, name: str) -> str:
        e = reg.async_get_or_create(domain, "esphome", uid, suggested_object_id=f"muro_{uid}", device_id=dev.id,
                                    config_entry=esp, original_name=name)
        return e.entity_id

    ids["climate"] = ent("climate", "termostato", "Termostato")
    for i, g in enumerate(GIORNI):
        ids[f"day{i}"] = ent("sensor", f"prog{i}", f"Programma {g}")
        hass.states.async_set(ids[f"day{i}"], PROG[i])
    ids["stato"] = ent("sensor", "stato", "Termostato: stato")
    ids["motivo"] = ent("sensor", "motivo", "Termostato: motivo")
    ids["isteresi"] = ent("number", "isteresi", "Isteresi")
    ids["minime"] = ent("switch", "minime", "Minime: attive")
    ids["notte_dalle"] = ent("time", "notte_dalle", "Minime: notte dalle")
    ids["impronta"] = ent("sensor", "impronta", "Stanze: impronta dell'elenco")
    hass.states.async_set(ids["stato"], "Programma: alle 20:00 19.5°")
    hass.states.async_set(ids["motivo"], "obiettivo raggiunto")
    hass.states.async_set(ids["isteresi"], "0.3")
    hass.states.async_set(ids["minime"], "off")
    hass.states.async_set(ids["notte_dalle"], "22:00:00")
    hass.states.async_set(ids["impronta"], "811c9dc5")
    hass.states.async_set(ids["climate"], "auto", {"temperature": 5.0, "current_temperature": 18.2, "hvac_action": "idle",
                                                   "preset_mode": "home", "hvac_modes": ["off", "heat", "auto"]})
    calls: list[tuple] = []

    async def _prog(call):
        calls.append(("programma", call.data["giorno"], call.data["fasce"]))
        hass.states.async_set(ids[f"day{call.data['giorno']}"], call.data["fasce"])

    async def _timer(call):
        calls.append(("timer", call.data["temperatura"], call.data["minuti"]))
        hass.states.async_set(ids["stato"], "Timer fino alle 14:00")

    async def _annulla(call):
        calls.append(("annulla_timer",))
        hass.states.async_set(ids["stato"], "Programma: alle 20:00 19.5°")

    async def _climate(call):
        st = hass.states.get(ids["climate"])
        attrs = dict(st.attributes)
        state = st.state
        if "hvac_mode" in call.data:
            state = call.data["hvac_mode"]
            calls.append(("modo", state))
        if "preset_mode" in call.data:
            attrs["preset_mode"] = call.data["preset_mode"]
            calls.append(("preset", call.data["preset_mode"]))
        if "temperature" in call.data:
            attrs["temperature"] = call.data["temperature"]
            calls.append(("obiettivo", call.data["temperature"]))
        hass.states.async_set(ids["climate"], state, attrs)

    async def _altro(call):
        calls.append((call.domain + "." + call.service, call.data.get("entity_id"), call.data.get("value", call.data.get("time"))))

    hass.services.async_register("esphome", "termostato_muro_imposta_programma", _prog)
    hass.services.async_register("esphome", "termostato_muro_avvia_timer", _timer)
    hass.services.async_register("esphome", "termostato_muro_annulla_timer", _annulla)

    async def _stanze(call):
        from custom_components.home_hubcasale.modules.riscaldamento.termostato.pannello import rooms_hash
        calls.append(("stanze", call.data["stanze"], call.data["scarta"]))
        hass.states.async_set(ids["impronta"], rooms_hash(call.data["stanze"], "estremi" if call.data["scarta"] else "media"))

    hass.services.async_register("esphome", "termostato_muro_imposta_stanze", _stanze)
    for s in ("set_hvac_mode", "set_temperature", "set_preset_mode"):
        hass.services.async_register("climate", s, _climate)
    hass.services.async_register("number", "set_value", _altro)
    hass.services.async_register("switch", "turn_on", _altro)
    hass.services.async_register("switch", "turn_off", _altro)
    hass.services.async_register("time", "set_value", _altro)
    return ids, calls


def _aggiorna_pannello(hass: HomeAssistant, ids: dict[str, str], calls: list[tuple], risponde: bool = True) -> None:
    """Il firmware dal 25/12/2026: azione programma_timer e sensore «Termostato: timer»."""
    reg = er.async_get(hass)
    clima = reg.async_get(ids["climate"])
    ids["timer"] = reg.async_get_or_create(
        "sensor", "esphome", "timer", suggested_object_id="muro_timer", device_id=clima.device_id,
        config_entry=hass.config_entries.async_get_entry(clima.config_entry_id), original_name="Termostato: timer").entity_id
    hass.states.async_set(ids["timer"], "-")

    def _scrivi(t: float, minuti: int, inizio: int, dopo: int) -> None:
        adesso = int(dt_util.utcnow().timestamp())
        da = inizio or adesso
        hass.states.async_set(ids["timer"], f"{'corso' if da <= adesso else 'attesa'}|{da}|{da + minuti * 60}|{t:.1f}|{dopo}")
        if da <= adesso:
            hass.states.async_set(ids["stato"], "Timer fino alle ...")

    async def _programma(call):
        calls.append(("programma_timer", call.data["temperatura"], call.data["minuti"], call.data["inizio"], call.data["dopo"]))
        if risponde:
            _scrivi(call.data["temperatura"], call.data["minuti"], call.data["inizio"], call.data["dopo"])

    async def _avvia(call):
        calls.append(("timer", call.data["temperatura"], call.data["minuti"]))
        _scrivi(call.data["temperatura"], call.data["minuti"], 0, 0)

    async def _annulla(call):
        calls.append(("annulla_timer",))
        if risponde:
            hass.states.async_set(ids["timer"], "-")
            hass.states.async_set(ids["stato"], "Programma: alle 20:00 19.5°")

    hass.services.async_register("esphome", "termostato_muro_programma_timer", _programma)
    hass.services.async_register("esphome", "termostato_muro_avvia_timer", _avvia)
    hass.services.async_register("esphome", "termostato_muro_annulla_timer", _annulla)


async def _setup(hass: HomeAssistant, options: dict | None = None, nuovo: bool = False, risponde: bool = True):
    await hass.config.async_set_time_zone("Europe/Rome")
    ids, calls = await _pannello(hass)
    if nuovo:
        _aggiorna_pannello(hass, ids, calls, risponde)
    hass.states.async_set(AWAY, "off")
    entry = make_part(hass, "termostato", "Termostato", {"climate": ids["climate"], "away_entity": AWAY}, options or {})
    assert await hass.config_entries.async_setup(entry.hub_id)
    await hass.async_block_till_done()
    return controllers(hass)[entry.entry_id], ids, calls


async def _tick(hass: HomeAssistant, freezer, when: datetime) -> None:
    freezer.move_to(when)
    async_fire_time_changed(hass, when)
    await hass.async_block_till_done()


async def test_riconosce_il_pannello_e_legge_il_programma(hass: HomeAssistant) -> None:
    ctl, ids, _ = await _setup(hass)
    assert ctl.panel is not None and ctl.panel_prefix == "termostato_muro_"
    assert ctl.schedule.enabled and len(ctl.schedule.slots) == 4
    assert ctl.mode == "programma" and ctl.room_control is False
    nxt = ctl.next_event
    assert nxt is not None and nxt[1] == datetime(2030, 10, 21, 20, 0, tzinfo=ROME) and nxt[2] == 19.5
    info = ctl.info()
    assert info["panel"]["state"] == "Programma: alle 20:00 19.5°" and info["current"] == 18.2


async def test_programma_dalla_scheda_al_pannello(hass: HomeAssistant, hass_ws_client) -> None:
    ctl, ids, calls = await _setup(hass)
    client = await hass_ws_client(hass)
    nuovo = {"enabled": True, "slots": [
        {"days": [0, 1, 2, 3, 4], "start": "05:00", "end": "08:00", "temp": 19.5},
        {"days": [0, 1, 2, 3, 4], "start": "20:00", "end": "01:00", "temp": 19.5},
        {"days": [5, 6], "start": "07:00", "end": "09:00", "temp": 20},
        {"days": [5, 6], "start": "20:00", "end": "00:00", "temp": 19.5}]}
    await client.send_json({"id": 1, "type": "termostato_riscaldamento/schedule", "schedule": nuovo})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    # solo sabato e domenica sono cambiati
    assert [c for c in calls if c[0] == "programma"] == [
        ("programma", 5, "07:00-09:00 20.0; 20:00-24:00 19.5"), ("programma", 6, "07:00-09:00 20.0; 20:00-24:00 19.5")]


async def test_troppe_fasce_errore(hass: HomeAssistant, hass_ws_client) -> None:
    ctl, ids, calls = await _setup(hass)
    client = await hass_ws_client(hass)
    slots = [{"days": [0], "start": f"{h:02d}:00", "end": f"{h:02d}:30", "temp": 20} for h in range(7)]
    await client.send_json({"id": 1, "type": "termostato_riscaldamento/schedule", "schedule": {"enabled": True, "slots": slots}})
    res = await client.receive_json()
    assert not res["success"] and res["error"]["code"] == "troppe_fasce" and "Lunedì" in res["error"]["message"]
    assert not [c for c in calls if c[0] == "programma"]


async def test_modi_e_obiettivo(hass: HomeAssistant) -> None:
    ctl, ids, calls = await _setup(hass)
    ctl.set_mode("manuale")
    await hass.async_block_till_done()
    assert ("modo", "heat") in calls and ctl.mode == "manuale"
    ctl.set_target(21.0)
    await hass.async_block_till_done()
    assert ("obiettivo", 21.0) in calls
    ctl.set_mode("spento")
    await hass.async_block_till_done()
    assert ("modo", "off") in calls and ctl.mode == "spento"
    ctl.set_mode("programma")
    await hass.async_block_till_done()
    assert calls[-1] == ("modo", "auto") and ctl.mode == "programma" and ctl.schedule.enabled


async def test_timer(hass: HomeAssistant, freezer) -> None:
    ctl, ids, calls = await _setup(hass)
    ctl.start_timer(120, 21.5)
    await hass.async_block_till_done()
    assert ("timer", 21.5, 120) in calls and ctl.mode == "timer" and ctl.timer_until is not None
    ctl.start_timer(0)
    await hass.async_block_till_done()
    assert ("annulla_timer",) in calls and ctl.timer_until is None and ctl.mode == "programma"


async def test_casa_vuota_col_preset_away(hass: HomeAssistant, freezer) -> None:
    ctl, ids, calls = await _setup(hass, {"away_minutes": 30})
    hass.states.async_set(AWAY, "on")
    await hass.async_block_till_done()
    await _tick(hass, freezer, datetime(2030, 10, 21, 12, 20, tzinfo=ROME))
    assert ("preset", "away") not in calls                      # non ancora 30 minuti
    await _tick(hass, freezer, datetime(2030, 10, 21, 12, 31, tzinfo=ROME))
    assert ("preset", "away") in calls and ctl.away_applied
    hass.states.async_set(AWAY, "off")
    await hass.async_block_till_done()
    assert calls[-1] == ("preset", "home") and not ctl.away_applied


async def test_preferenze_copiate_nel_pannello(hass: HomeAssistant) -> None:
    ctl, ids, calls = await _setup(hass, {"room_hysteresis": 1.0, "floor_enabled": True, "floor_night_start": "22:00"})
    assert ("number.set_value", ids["isteresi"], 1.0) in calls
    assert ("switch.turn_on", ids["minime"], None) in calls
    assert not [c for c in calls if c[0] == "time.set_value"]          # 22:00 era già giusto


async def test_stanze_mandate_al_pannello_solo_se_cambiano(hass: HomeAssistant, freezer) -> None:
    rooms = [{"name": "Soggiorno", "entity": "sensor.s", "weight": 1}, {"name": "Cucina", "entity": "sensor.c", "weight": 1},
             {"name": "Bagno Verde", "entity": "sensor.shelly", "weight": 0}]
    topics = {"sensor.s": "zigbee2mqtt/Sensore Soggiorno", "sensor.c": "zigbee2mqtt/Sensore Cucina"}
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.controller import TermoController
    orig = TermoController._topic_of
    TermoController._topic_of = lambda self, e, contact=False: topics.get(e)
    try:
        ctl, ids, calls = await _setup(hass, {"rooms": rooms, "rooms_trim": True})
        stanze = [c for c in calls if c[0] == "stanze"]
        assert stanze == [("stanze", "Soggiorno|1|zigbee2mqtt/Sensore Soggiorno\nCucina|1|zigbee2mqtt/Sensore Cucina", True)]
        # al giro dopo l'impronta coincide: niente di nuovo
        await _tick(hass, freezer, datetime(2030, 10, 21, 12, 15, tzinfo=ROME))
        assert len([c for c in calls if c[0] == "stanze"]) == 1
        info = ctl.info()
        assert [r["topic"] for r in info["rooms"]] == ["zigbee2mqtt/Sensore Soggiorno", "zigbee2mqtt/Sensore Cucina", None]
    finally:
        TermoController._topic_of = orig


async def test_stanze_con_finestre_presa_e_mediana(hass: HomeAssistant, monkeypatch) -> None:
    rooms = [{"name": "Matilde", "entity": "sensor.m", "window": "binary_sensor.fm"},
             {"name": "Bagno Blu", "entity": "sensor.b", "plug": "sensor.presa"}]
    topics = {"sensor.m": "z/m", "sensor.b": "z/b", "binary_sensor.fm": "z/fm"}
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.controller import TermoController
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.pannello import rooms_hash
    monkeypatch.setattr(TermoController, "_topic_of", lambda self, e, contact=False: topics.get(e))
    monkeypatch.setattr(TermoController, "_plug_url_of", lambda self, e: "http://192.0.2.66/status" if e == "sensor.presa" else None)
    nuove = []

    async def _modo(call):
        nuove.append((call.data["stanze"], call.data["modo"]))
        hass.states.async_set("text_sensor.finta", "x")

    hass.services.async_register("esphome", "termostato_muro_imposta_stanze_modo", _modo)
    ctl, ids, calls = await _setup(hass, {"rooms": rooms, "rooms_calc": "mediana"})
    testo = "Matilde|1|z/m|z/fm\nBagno Blu|1|z/b||http://192.0.2.66/status|950"
    assert nuove == [(testo, 2)] and not [c for c in calls if c[0] == "stanze"]
    info = ctl.info()["rooms"]
    assert info[0]["window_topic"] == "z/fm" and info[1]["plug_url"] == "http://192.0.2.66/status" and info[1]["plug_watts"] == 950
    hass.states.async_set(ids["impronta"], rooms_hash(testo, "mediana"))
    ctl._panel_push_rooms(datetime(2030, 10, 21, 13, 0, tzinfo=ROME))
    await hass.async_block_till_done()
    assert len(nuove) == 1


async def test_pannello_vecchio_senza_mediana(hass: HomeAssistant, monkeypatch) -> None:
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.controller import TermoController
    monkeypatch.setattr(TermoController, "_topic_of", lambda self, e, contact=False: "z/" + e.split(".")[1])
    ctl, ids, calls = await _setup(hass, {"rooms": [{"name": "Matilde", "entity": "sensor.m", "window": "binary_sensor.fm"}],
                                          "rooms_calc": "mediana"})
    assert [c for c in calls if c[0] == "stanze"] == [("stanze", "Matilde|1|z/m", True)]


async def test_elenco_non_parte_finche_mqtt_non_ritrova_i_sensori(hass: HomeAssistant, freezer, monkeypatch) -> None:
    """Dopo un riavvio di HA la discovery arriva a pezzi: niente elenchi monchi (visti nella cronologia fino al 24/12)."""
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.controller import TermoController
    reg = er.async_get(hass)
    s = reg.async_get_or_create("sensor", "mqtt", "s1", suggested_object_id="soggiorno").entity_id
    f = reg.async_get_or_create("binary_sensor", "mqtt", "f1", suggested_object_id="finestra").entity_id
    topics: dict[str, str] = {s: "z/s"}
    monkeypatch.setattr(TermoController, "_topic_of", lambda self, e, contact=False: topics.get(e))
    nuove = []

    async def _modo(call):
        nuove.append(call.data["stanze"])

    hass.services.async_register("esphome", "termostato_muro_imposta_stanze_modo", _modo)
    ctl, ids, calls = await _setup(hass, {"rooms": [{"name": "Soggiorno", "entity": s, "window": f}], "rooms_calc": "mediana"})
    assert nuove == [] and ctl.info()["panel"]["rooms_modes"] is True
    topics[f] = "z/f"
    t0 = datetime(2030, 10, 21, 12, 30, tzinfo=ROME)
    ctl._panel_push_rooms(t0)
    await hass.async_block_till_done()
    assert nuove == ["Soggiorno|1|z/s|z/f"]
    # un sensore sparito per sempre: dopo 5 minuti l'elenco parte lo stesso
    del topics[f]
    ctl._panel_push_rooms(t0 + timedelta(minutes=20))
    ctl._panel_push_rooms(t0 + timedelta(minutes=26))
    await hass.async_block_till_done()
    assert nuove == ["Soggiorno|1|z/s|z/f", "Soggiorno|1|z/s"]
    # giorni dopo MQTT si ricarica e per un momento manca anche il sensore: niente elenco vuoto o monco
    del topics[s]
    ctl._panel_push_rooms(t0 + timedelta(days=2))
    ctl._panel_push_rooms(t0 + timedelta(days=2, minutes=30))
    await hass.async_block_till_done()
    assert len(nuove) == 2


# ---------------------------------------------------------------- timer con partenza e «dopo» (firmware dal 25/12/2026)
def _epoch(*a: int) -> int:
    return int(datetime(*a, tzinfo=ROME).timestamp())


async def _ws(client, i: int, **msg):
    await client.send_json({"id": i, "type": "termostato_riscaldamento/timer", **msg})
    return await client.receive_json()


async def test_timer_prenotato_dalla_scheda(hass: HomeAssistant, hass_ws_client, freezer) -> None:
    ctl, ids, calls = await _setup(hass, nuovo=True)
    client = await hass_ws_client(hass)
    assert ctl.info()["timer_plan"] is True and ctl.info()["timer"] is None
    res = await _ws(client, 1, minutes=120, temperature=20.5, start="17:30", after="riposo")
    assert res["success"], res
    assert ("programma_timer", 20.5, 120, _epoch(2030, 10, 21, 17, 30), 2) in calls
    t = res["result"]["timer"]
    assert t["running"] is False and t["after"] == "riposo" and t["minutes"] == 120 and t["temp"] == 20.5
    assert ctl.timer_until is None and ctl.mode == "programma"           # in attesa non cambia niente
    # un orario già passato vale per domani
    assert (await _ws(client, 2, minutes=60, temperature=21, start="06:00", after="programma"))["success"]
    assert calls[-1] == ("programma_timer", 21.0, 60, _epoch(2030, 10, 22, 6, 0), 1)
    # il pannello lo fa partire: la scheda lo vede in corso
    da = _epoch(2030, 10, 22, 6, 0)
    freezer.move_to(datetime(2030, 10, 22, 6, 0, 5, tzinfo=ROME))
    hass.states.async_set(ids["stato"], "Timer fino alle 07:00")
    hass.states.async_set(ids["timer"], f"corso|{da}|{da + 3600}|21.0|1")
    await hass.async_block_till_done()
    assert ctl.timer_until == datetime(2030, 10, 22, 7, 0, tzinfo=ROME) and ctl.timer_temp == 21.0 and ctl.mode == "timer"
    assert ctl.timer_info()["running"] is True
    assert (await _ws(client, 3, minutes=0))["success"]
    assert calls[-1] == ("annulla_timer",) and ctl.timer_until is None and ctl.timer_info() is None


async def test_timer_adesso_con_dopo(hass: HomeAssistant, hass_ws_client) -> None:
    ctl, ids, calls = await _setup(hass, nuovo=True)
    client = await hass_ws_client(hass)
    res = await _ws(client, 1, minutes=90, temperature=21, start=None, after="programma")
    assert res["success"] and calls[-1] == ("programma_timer", 21.0, 90, 0, 1)
    assert datetime.fromisoformat(res["result"]["timer_until"]) == datetime(2030, 10, 21, 13, 30, tzinfo=ROME)
    await _ws(client, 2, minutes=120, temperature=21, start="18:00", after="programma")     # prenotarne uno chiude quello in corso
    assert ctl.timer_until is None and ctl.timer_info()["running"] is False


async def test_timer_senza_conferma_e_un_errore(hass: HomeAssistant, hass_ws_client, freezer) -> None:
    ctl, ids, calls = await _setup(hass, nuovo=True, risponde=False)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "termostato_riscaldamento/timer", "minutes": 90, "temperature": 21,
                            "start": "18:00", "after": "programma"})
    for _ in range(50):                      # il comando arriva al pannello, che tace...
        await asyncio.sleep(0)
        if [c for c in calls if c[0] == "programma_timer"]:
            break
    freezer.tick(10)                         # ... e l'orologio finto va spinto a mano oltre l'attesa della conferma
    res = await client.receive_json()
    assert not res["success"] and "non ha risposto" in res["error"]["message"]
    assert ctl.timer_until is None and ctl.timer_info() is None


async def test_firmware_vecchio_niente_partenza(hass: HomeAssistant, hass_ws_client) -> None:
    ctl, ids, calls = await _setup(hass)
    client = await hass_ws_client(hass)
    assert ctl.info()["timer_plan"] is False
    res = await _ws(client, 1, minutes=90, temperature=21, start="18:00", after="programma")
    assert not res["success"] and not [c for c in calls if c[0] in ("timer", "programma_timer")]
    assert (await _ws(client, 2, minutes=90, temperature=21))["success"] and ("timer", 21.0, 90) in calls
    # il pannello si aggiorna mentre Home Assistant è acceso: si aggancia da solo
    _aggiorna_pannello(hass, ids, calls)
    ctl._evaluate(dt_util.now())
    assert ctl.timer_plan is True


async def test_timer_dal_pannello_e_servizio_vocale(hass: HomeAssistant, freezer) -> None:
    ctl, ids, calls = await _setup(hass, nuovo=True)
    ctl.start_timer(60, 21.0)
    assert ctl.timer_until == datetime(2030, 10, 21, 13, 0, tzinfo=ROME)      # subito, prima della conferma
    await hass.async_block_till_done()
    assert ("timer", 21.0, 60) in calls and ctl.mode == "timer"
    ctl.start_timer(0)
    await hass.async_block_till_done()
    assert ctl.timer_until is None
    # messo dallo schermo del pannello, più lungo del limite della scheda: si vede lo stesso
    da = _epoch(2030, 10, 21, 12, 0)
    hass.states.async_set(ids["stato"], "Timer fino alle 22:00")
    hass.states.async_set(ids["timer"], f"corso|{da}|{da + 36000}|22.0|0")
    await hass.async_block_till_done()
    assert ctl.timer_until == datetime(2030, 10, 21, 22, 0, tzinfo=ROME)
    # pannello scollegato: vale l'ultima cosa saputa fino alla fine
    hass.states.async_set(ids["timer"], "unavailable")
    await _tick(hass, freezer, datetime(2030, 10, 21, 13, 0, tzinfo=ROME))
    assert ctl.timer_until is not None
    await _tick(hass, freezer, datetime(2030, 10, 21, 22, 1, tzinfo=ROME))
    assert ctl.timer_until is None


async def test_timer_a_casa_vuota_non_la_toglie(hass: HomeAssistant, hass_ws_client, freezer) -> None:
    ctl, ids, calls = await _setup(hass, {"away_minutes": 1}, nuovo=True)
    hass.states.async_set(AWAY, "on")
    await hass.async_block_till_done()
    await _tick(hass, freezer, datetime(2030, 10, 21, 12, 2, tzinfo=ROME))
    assert ctl.away_applied
    client = await hass_ws_client(hass)
    assert (await _ws(client, 1, minutes=60, temperature=21, start="18:00", after="programma"))["success"]
    assert (await _ws(client, 2, minutes=60, temperature=21, after="programma"))["success"]
    ctl.set_target(22.0)
    await hass.async_block_till_done()
    assert ctl.away_applied and ("preset", "home") not in calls


async def test_timer_saltato_avvisa_una_volta(hass: HomeAssistant, freezer) -> None:
    ctl, ids, calls = await _setup(hass, nuovo=True)
    avvisi = async_capture_events(hass, "home_hubcasale_avviso")
    da = _epoch(2030, 10, 21, 6, 0)
    hass.states.async_set(ids["timer"], f"saltato|{da}|{da + 3600}|21.0|1")
    await hass.async_block_till_done()
    await _tick(hass, freezer, datetime(2030, 10, 21, 12, 5, tzinfo=ROME))
    assert len(avvisi) == 1 and "06:00" in avvisi[0].data["message"] and ctl.timer_info() is None


def test_testo_del_timer() -> None:
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.pannello import parse_panel_timer
    t = parse_panel_timer("attesa|1798231500|1798238700|20.5|2")
    assert t is not None and not t.running and t.after == "riposo" and (t.end - t.start) == timedelta(hours=2)
    for x in (None, "-", "", "boh|1|2|3|0", "corso|2|1|20|0", "corso|1|2|nan|0", "corso|1|2|20|7", "corso|a|2|20|0"):
        assert parse_panel_timer(x) is None


# ---------------------------------------------------------------- difetti trovati dalla revisione del 25/12/2026
async def test_avviso_saltato_aspetta_la_fine_dell_avvio(hass: HomeAssistant) -> None:
    from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
    from homeassistant.core import CoreState
    ctl, ids, calls = await _setup(hass, nuovo=True)
    avvisi = async_capture_events(hass, "home_hubcasale_avviso")
    hass.set_state(CoreState.not_running)
    da = _epoch(2030, 10, 21, 6, 0)
    hass.states.async_set(ids["timer"], f"saltato|{da}|{da + 3600}|21.0|1")
    await hass.async_block_till_done()
    assert not avvisi                                    # le automazioni non ascoltano ancora
    hass.set_state(CoreState.running)
    hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
    await hass.async_block_till_done()
    assert len(avvisi) == 1


async def test_voce_dice_che_toglie_la_prenotazione(hass: HomeAssistant, hass_ws_client) -> None:
    ctl, ids, calls = await _setup(hass, nuovo=True)
    client = await hass_ws_client(hass)
    assert (await _ws(client, 1, minutes=120, temperature=20.5, start="17:30", after="programma"))["success"]
    res = await hass.services.async_call("impianto_riscaldamento", "avvia_timer", {"minuti": 60}, blocking=True, return_response=True)
    assert datetime.fromisoformat(res["prenotazione_sostituita"]) == datetime(2030, 10, 21, 17, 30, tzinfo=ROME)
    await hass.async_block_till_done()
    res = await hass.services.async_call("impianto_riscaldamento", "avvia_timer", {"minuti": 90}, blocking=True, return_response=True)
    assert res["prenotazione_sostituita"] is None


async def test_pannello_scollegato_lo_dice(hass: HomeAssistant, hass_ws_client, freezer) -> None:
    ctl, ids, calls = await _setup(hass, nuovo=True)
    client = await hass_ws_client(hass)
    assert (await _ws(client, 1, minutes=120, temperature=20.5, start="17:30", after="programma"))["success"]
    for e in ("climate", "timer", "stato"):
        hass.states.async_set(ids[e], "unavailable")
    await hass.async_block_till_done()
    t = ctl.timer_info()
    assert t is not None and t["stale"] is True and t["running"] is False      # la prenotazione resta in vista
    res = await _ws(client, 2, minutes=0, only_booked=True)
    assert not res["success"] and "non è collegato" in res["error"]["message"]
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call("impianto_riscaldamento", "avvia_timer", {"minuti": 60}, blocking=True, return_response=True)


async def test_annulla_non_ferma_un_timer_partito(hass: HomeAssistant, hass_ws_client) -> None:
    ctl, ids, calls = await _setup(hass, nuovo=True)
    client = await hass_ws_client(hass)
    assert (await _ws(client, 1, minutes=60, temperature=21, after="riposo"))["success"]
    res = await _ws(client, 2, minutes=0, only_booked=True)
    assert not res["success"] and res["error"]["code"] == "gia_partito" and ("annulla_timer",) not in calls


def _caldaia(hass: HomeAssistant, caldaia: str = "off") -> list[tuple[str, str]]:
    log: list[tuple[str, str]] = []
    hass.states.async_set("switch.prog_caldaia", "on")
    hass.states.async_set("climate.caldaia", caldaia)

    def srv(domain, name, fn):
        hass.services.async_register(domain, name, fn)

    async def _sw(call):
        log.append(("programma", call.service))
        hass.states.async_set("switch.prog_caldaia", call.service[5:])

    async def _hvac(call):
        log.append(("caldaia", call.data["hvac_mode"]))
        hass.states.async_set("climate.caldaia", call.data["hvac_mode"])
    srv("switch", "turn_on", _sw)
    srv("switch", "turn_off", _sw)
    srv("climate", "set_hvac_mode", _hvac)
    return log


CALDAIA = {"boiler_program_pause": True, "boiler_program_switch": "switch.prog_caldaia", "boiler_climate": "climate.caldaia"}


def _corso(hass: HomeAssistant, ids: dict[str, str], da: datetime, ore: int, temp: float, casa: float, dopo: int = 1) -> None:
    st = hass.states.get(ids["climate"])
    hass.states.async_set(ids["climate"], "auto", {**st.attributes, "current_temperature": casa})
    hass.states.async_set(ids["stato"], "Timer fino alle ...")
    e = int(da.timestamp())
    hass.states.async_set(ids["timer"], f"corso|{e}|{e + ore * 3600}|{temp}|{dopo}")


async def test_caldaia_accesa_piu_tardi_se_la_stanza_si_raffredda(hass: HomeAssistant, freezer) -> None:
    ctl, ids, _ = await _setup(hass, CALDAIA, nuovo=True)
    log = _caldaia(hass)
    _corso(hass, ids, datetime(2030, 10, 21, 12, 0, tzinfo=ROME), 4, 20.5, 20.6)
    await hass.async_block_till_done()
    assert log == [("programma", "turn_off")]
    st = hass.states.get(ids["climate"])
    hass.states.async_set(ids["climate"], "auto", {**st.attributes, "current_temperature": 19.9})
    await _tick(hass, freezer, datetime(2030, 10, 21, 13, 0, tzinfo=ROME))
    assert log[-1] == ("caldaia", "heat")
    hass.states.async_set("climate.caldaia", "off")                # spenta a mano: non si insiste
    await _tick(hass, freezer, datetime(2030, 10, 21, 13, 5, tzinfo=ROME))
    assert len(log) == 2


async def test_caldaia_resta_accesa_se_dopo_il_timer_c_e_una_fascia(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(datetime(2030, 10, 21, 18, 0, tzinfo=ROME))
    ctl, ids, _ = await _setup(hass, CALDAIA, nuovo=True)
    log = _caldaia(hass)
    _corso(hass, ids, datetime(2030, 10, 21, 18, 0, tzinfo=ROME), 2, 20.5, 18.0)
    await hass.async_block_till_done()
    assert log[-1] == ("caldaia", "heat")
    freezer.move_to(datetime(2030, 10, 21, 20, 0, 5, tzinfo=ROME))    # la fascia comincia alle 20
    hass.states.async_set(ids["stato"], "Programma fino alle 01:00")
    hass.states.async_set(ids["timer"], "-")
    await hass.async_block_till_done()
    await _tick(hass, freezer, datetime(2030, 10, 21, 21, 0, tzinfo=ROME))
    assert log[2:] == [("programma", "turn_on")] and hass.states.get("climate.caldaia").state == "heat"
    # finita la fascia del termostato si spegne: quella della caldaia puo' essere gia' passata a programma sospeso
    st = hass.states.get(ids["climate"])
    freezer.move_to(datetime(2030, 10, 22, 1, 0, 5, tzinfo=ROME))
    hass.states.async_set(ids["climate"], "auto", {**st.attributes, "temperature": 5.0, "hvac_action": "idle"})
    await _tick(hass, freezer, datetime(2030, 10, 22, 1, 0, 20, tzinfo=ROME))
    await _tick(hass, freezer, datetime(2030, 10, 22, 1, 1, 0, tzinfo=ROME))
    assert log[-1] == ("caldaia", "off")


async def test_caldaia_resta_accesa_in_manuale(hass: HomeAssistant, freezer) -> None:
    ctl, ids, _ = await _setup(hass, CALDAIA, nuovo=True)
    log = _caldaia(hass)
    _corso(hass, ids, datetime(2030, 10, 21, 12, 0, tzinfo=ROME), 1, 20.5, 18.0, 0)
    await hass.async_block_till_done()
    st = hass.states.get(ids["climate"])
    freezer.move_to(datetime(2030, 10, 21, 13, 0, 5, tzinfo=ROME))
    hass.states.async_set(ids["climate"], "heat", {**st.attributes, "temperature": 20.5, "hvac_action": "heating"})
    hass.states.async_set(ids["timer"], "-")
    await _tick(hass, freezer, datetime(2030, 10, 21, 14, 0, tzinfo=ROME))
    assert log[-1] == ("programma", "turn_on") and hass.states.get("climate.caldaia").state == "heat"


async def test_pannello_che_sparisce_non_accende_la_caldaia(hass: HomeAssistant, freezer) -> None:
    ctl, ids, _ = await _setup(hass, CALDAIA, nuovo=True)
    log = _caldaia(hass)
    _corso(hass, ids, datetime(2030, 10, 21, 12, 0, tzinfo=ROME), 4, 20.5, 21.0)
    await hass.async_block_till_done()
    hass.states.async_set(ids["climate"], "unavailable")
    await _tick(hass, freezer, datetime(2030, 10, 21, 12, 5, tzinfo=ROME))
    assert log == [("programma", "turn_off")]


async def test_caldaia_ritenta_se_il_cloud_sbaglia(hass: HomeAssistant, freezer) -> None:
    ctl, ids, _ = await _setup(hass, CALDAIA, nuovo=True)
    _caldaia(hass)
    avvisi = async_capture_events(hass, "home_hubcasale_avviso")
    volte: list[int] = []

    async def _rotto(call):
        volte.append(1)
        raise HomeAssistantError("cloud")
    hass.services.async_register("climate", "set_hvac_mode", _rotto)
    _corso(hass, ids, datetime(2030, 10, 21, 12, 0, tzinfo=ROME), 4, 20.5, 18.0)
    await hass.async_block_till_done()
    for m in range(1, 40):
        await _tick(hass, freezer, datetime(2030, 10, 21, 12, m, tzinfo=ROME))
    assert len(volte) == 5 and [e.data["tag"] for e in avvisi] == ["termostato_caldaia_non_accesa"]


# ---- le stanze con le valvole decidono quanto gira la pompa (30/12/2026)
def _valvole(hass: HomeAssistant, calls: list[tuple], quante: int = 4) -> list[str]:
    bt = MockConfigEntry(domain="better_thermostat", title="Stanze")
    bt.add_to_hass(hass)
    reg = er.async_get(hass)
    ids = [reg.async_get_or_create("climate", "better_thermostat", f"s{i}", suggested_object_id=f"stanza_{i}", config_entry=bt,
                                   original_name=f"Stanza {i}").entity_id for i in range(quante)]

    async def _chiedono(call):
        calls.append(("chiedono", call.data["chiedono"], call.data["minimo_acceso"], call.data["minimo_spento"]))
    hass.services.async_register("esphome", "termostato_muro_stanze_chiedono", _chiedono)
    return ids


def _temperature(hass: HomeAssistant, ids: list[str], *temp: float | None) -> None:
    for e, t in zip(ids, temp, strict=True):
        if t is None:
            hass.states.async_set(e, "unavailable")
        else:
            hass.states.async_set(e, "heat", {"current_temperature": t, "temperature": 20.0, "window_open": False,
                                              "calibration_balance": f'{{"climate.v": {{"valve%": {max(0, (20 - t) * 60):.1f}}}}}'})


SERA = datetime(2030, 10, 21, 20, 5, tzinfo=ROME)
VALVOLE = {"valves_ask": True, "valves_min_on": 12, "valves_min_off": 8}


def _dette(calls: list[tuple]) -> list[int]:
    return [c[1] for c in calls if c[0] == "chiedono"]


async def test_le_stanze_chiedono_e_si_ripete_ogni_due_minuti(hass: HomeAssistant, freezer) -> None:
    ctl, _, calls = await _setup(hass, VALVOLE)
    v = _valvole(hass, calls)
    _temperature(hass, v, 19.5, 19.6, 20.2, 20.2)
    await _tick(hass, freezer, SERA)
    assert calls[-1] == ("chiedono", 1, 12, 8) and ctl.info()["valves"]["asking"] is True
    await _tick(hass, freezer, SERA + timedelta(seconds=60))
    assert _dette(calls) == [1]
    await _tick(hass, freezer, SERA + timedelta(seconds=130))
    assert _dette(calls) == [1, 1]
    _temperature(hass, v, 19.9, 19.9, 20.2, 20.2)
    await _tick(hass, freezer, SERA + timedelta(seconds=150))         # cambiato: si dice subito
    assert _dette(calls) == [1, 1, 0]
    assert ctl._last_cmd is None or ctl._last_cmd < SERA              # non passa per un comando nostro sul termostato


async def test_stanze_illeggibili_si_tace(hass: HomeAssistant, freezer) -> None:
    ctl, _, calls = await _setup(hass, VALVOLE)
    v = _valvole(hass, calls)
    _temperature(hass, v, 18.0, None, None, None)
    await _tick(hass, freezer, SERA)
    assert _dette(calls) == [] and ctl.info()["valves"]["asking"] is None


async def test_dopo_un_riavvio_si_riprende_da_quello_che_fa_il_pannello(hass: HomeAssistant, freezer) -> None:
    ctl, ids, calls = await _setup(hass, VALVOLE)
    v = _valvole(hass, calls)
    st = hass.states.get(ids["climate"])
    hass.states.async_set(ids["climate"], "auto", {**st.attributes, "hvac_action": "heating"})
    _temperature(hass, v, 19.8, 19.8, 20.2, 20.2)                     # non basta per partire, basta per continuare
    await _tick(hass, freezer, SERA)
    assert _dette(calls) == [1]


async def test_fuori_fascia_si_torna_alle_soglie_di_partenza(hass: HomeAssistant, freezer) -> None:
    _, _, calls = await _setup(hass, VALVOLE)
    v = _valvole(hass, calls)
    _temperature(hass, v, 19.5, 19.5, 20.2, 20.2)
    await _tick(hass, freezer, SERA)
    _temperature(hass, v, 19.8, 19.8, 20.2, 20.2)
    await _tick(hass, freezer, SERA + timedelta(minutes=5))
    assert _dette(calls)[-1] == 1
    await _tick(hass, freezer, datetime(2030, 10, 22, 2, 0, tzinfo=ROME))
    assert _dette(calls)[-1] == 0


async def test_regola_delle_stanze_spenta_si_dice_una_volta(hass: HomeAssistant, freezer) -> None:
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import Settings
    ctl, _, calls = await _setup(hass, VALVOLE)
    v = _valvole(hass, calls)
    _temperature(hass, v, 19.0, 19.0, 20.2, 20.2)
    await _tick(hass, freezer, SERA)
    ctl.update_settings(Settings.from_dict({"valves_ask": False}))
    await _tick(hass, freezer, SERA + timedelta(minutes=5))
    await _tick(hass, freezer, SERA + timedelta(minutes=10))
    assert _dette(calls) == [1, -1]


async def test_pannello_scollegato_o_vecchio(hass: HomeAssistant, freezer) -> None:
    ctl, ids, calls = await _setup(hass, VALVOLE)
    await _tick(hass, freezer, SERA)
    assert ctl.info()["valves"] == {"ready": False, "asking": None, "resting": False, "rooms": []}
    v = _valvole(hass, calls)
    _temperature(hass, v, 19.0, 19.0, 20.2, 20.2)
    await _tick(hass, freezer, SERA + timedelta(seconds=20))
    st = hass.states.get(ids["climate"])
    hass.states.async_set(ids["climate"], "unavailable")
    await _tick(hass, freezer, SERA + timedelta(seconds=40))
    hass.states.async_set(ids["climate"], "auto", st.attributes)
    await _tick(hass, freezer, SERA + timedelta(seconds=60))
    assert _dette(calls) == [1, 1]                                    # appena torna si ridice, senza aspettare i 2 minuti


async def test_errore_del_pannello_si_riprova(hass: HomeAssistant, freezer) -> None:
    _, _, calls = await _setup(hass, VALVOLE)
    v = _valvole(hass, calls)
    volte: list[int] = []

    async def _rotto(call):
        volte.append(1)
        raise RuntimeError("scollegato")
    hass.services.async_register("esphome", "termostato_muro_stanze_chiedono", _rotto)
    _temperature(hass, v, 19.0, 19.0, 20.2, 20.2)
    await _tick(hass, freezer, SERA)
    prima = len(volte)
    await _tick(hass, freezer, SERA + timedelta(seconds=20))
    assert prima >= 1 and len(volte) > prima


async def test_barre_delle_stanze_sullo_schermo(hass: HomeAssistant, freezer) -> None:
    _, _, calls = await _setup(hass, {})                              # anche con la regola delle stanze spenta
    v = _valvole(hass, calls, 3)
    barre: list[str] = []

    async def _barre(call):
        barre.append(call.data["stanze"])
    hass.services.async_register("esphome", "termostato_muro_stanze_barre", _barre)
    _temperature(hass, v, 19.5, 20.5, None)
    await _tick(hass, freezer, SERA)
    assert barre[-1] == "stanza 0|19.5|20.0|30|0\nstanza 1|20.5|20.0|0|0"
    n = len(barre)
    await _tick(hass, freezer, SERA + timedelta(seconds=40))
    assert len(barre) == n                                            # uguale: si ripete solo dopo 2 minuti
    _temperature(hass, v, 19.6, 20.5, 18.0)
    await _tick(hass, freezer, SERA + timedelta(seconds=60))
    assert len(barre) > n and barre[-1].endswith("stanza 2|18.0|20.0|120|0")
    n = len(barre)
    await _tick(hass, freezer, SERA + timedelta(seconds=200))
    assert len(barre) == n + 1
    assert _dette(calls) == []


async def test_stanza_che_non_si_legge_si_aspetta_prima_di_fermare(hass: HomeAssistant, freezer) -> None:
    _, ids, calls = await _setup(hass, VALVOLE)
    v = _valvole(hass, calls)
    _temperature(hass, v, 19.0, 19.0, 20.2, 20.2)
    await _tick(hass, freezer, SERA)
    assert _dette(calls)[-1] == 1
    n = len(_dette(calls))
    _temperature(hass, v, None, None, 20.2, 20.2)                     # riavvio: le stanze fredde tardano
    await _tick(hass, freezer, SERA + timedelta(minutes=4))
    assert len(_dette(calls)) == n
    await _tick(hass, freezer, SERA + timedelta(minutes=10))          # non tornano: si decide con le altre
    assert _dette(calls)[-1] == 0


async def test_termometro_mqtt_muto_da_ore(hass: HomeAssistant, freezer) -> None:
    ctl, _, calls = await _setup(hass, VALVOLE)
    v = _valvole(hass, calls, 2)
    reg = er.async_get(hass)
    z2m = MockConfigEntry(domain="mqtt", title="mqtt")
    z2m.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=z2m.entry_id, identifiers={("mqtt", "t0")}).id
    mqtt, umidita = (reg.async_get_or_create("sensor", "mqtt", u, suggested_object_id=u, config_entry=z2m, device_id=dev).entity_id
                     for u in ("t0", "u0"))
    modello = reg.async_get_or_create("sensor", "template", "t1", suggested_object_id="t1").entity_id
    for i, sonda in enumerate((mqtt, modello)):
        e = MockConfigEntry(domain="better_thermostat", title=f"b{i}", data={"temperature_sensor": sonda})
        e.add_to_hass(hass)
        reg.async_update_entity(v[i], config_entry_id=e.entry_id)
        hass.states.async_set(sonda, "18.4")
    _temperature(hass, v, 18.4, 18.4)
    await _tick(hass, freezer, SERA)
    prima = {r["entity"]: r["readable"] for r in ctl.info()["valves"]["rooms"]}
    assert prima == {v[0]: False, v[1]: True}                         # otto ore dopo: conta solo l'età del sensore MQTT
    hass.states.async_set(umidita, "55")                              # temperatura ferma, ma il sensore è vivo
    assert all(r["readable"] for r in ctl.info()["valves"]["rooms"])


# ---- valvole a riposo fuori dalle fasce
def _rilasci(hass: HomeAssistant, quanti: int = 2) -> tuple[list[str], list[tuple[str, str]]]:
    bt = MockConfigEntry(domain="better_thermostat", title="Rilasci")
    bt.add_to_hass(hass)
    reg = er.async_get(hass)
    ids = [reg.async_get_or_create("switch", "better_thermostat", f"r{i}_release_devices", suggested_object_id=f"rilascia_{i}",
                                   config_entry=bt).entity_id for i in range(quanti)]
    for e in ids:
        hass.states.async_set(e, "off")
    log: list[tuple[str, str]] = []

    async def _sw(call):
        if call.data["entity_id"] in ids:
            log.append((call.service, call.data["entity_id"][-1]))
            hass.states.async_set(call.data["entity_id"], "on" if call.service == "turn_on" else "off")
    hass.services.async_register("switch", "turn_on", _sw)
    hass.services.async_register("switch", "turn_off", _sw)
    return ids, log


def _ore(giorno: int, ore: int, minuti: int) -> datetime:
    return datetime(2030, 10, giorno, ore, minuti, tzinfo=ROME)


async def test_valvole_a_riposo_fuori_fascia(hass: HomeAssistant, freezer) -> None:
    ctl, ids, _ = await _setup(hass, {"valves_rest": True})
    _, log = _rilasci(hass)
    await _tick(hass, freezer, _ore(21, 15, 0))
    assert sorted(log) == [("turn_on", "0"), ("turn_on", "1")] and ctl.info()["valves"]["resting"]
    await _tick(hass, freezer, _ore(21, 19, 49))
    assert len(log) == 2
    await _tick(hass, freezer, _ore(21, 19, 50))                      # 10 minuti prima delle 20
    assert sorted(log[2:]) == [("turn_off", "0"), ("turn_off", "1")]
    await _tick(hass, freezer, _ore(21, 23, 0))
    assert len(log) == 4 and not ctl.info()["valves"]["resting"]
    await _tick(hass, freezer, _ore(22, 1, 1))                        # finita la fascia
    assert len(log) == 6
    st = hass.states.get(ids["climate"])                              # la casa scende alla minima: servono le valvole
    hass.states.async_set(ids["climate"], "auto", {**st.attributes, "hvac_action": "heating"})
    await _tick(hass, freezer, _ore(22, 3, 0))
    assert sorted(log[6:]) == [("turn_off", "0"), ("turn_off", "1")]


async def test_valvole_a_riposo_manuale_e_pannello_perso(hass: HomeAssistant, freezer) -> None:
    ctl, ids, _ = await _setup(hass, {"valves_rest": True})
    _, log = _rilasci(hass, 1)
    st = hass.states.get(ids["climate"])
    await _tick(hass, freezer, _ore(21, 15, 0))
    hass.states.async_set(ids["climate"], "heat", st.attributes)
    await _tick(hass, freezer, _ore(21, 15, 5))
    assert [x[0] for x in log] == ["turn_on", "turn_off"]
    hass.states.async_set(ids["climate"], "auto", st.attributes)
    await _tick(hass, freezer, _ore(21, 15, 10))
    hass.states.async_set(ids["climate"], "unavailable")
    await _tick(hass, freezer, _ore(21, 15, 15))
    assert [x[0] for x in log] == ["turn_on", "turn_off", "turn_on"]  # un attimo di silenzio non le sveglia
    await _tick(hass, freezer, _ore(21, 15, 26))
    assert [x[0] for x in log] == ["turn_on", "turn_off"] * 2


async def test_stanza_rilasciata_a_mano_resta_com_e(hass: HomeAssistant, freezer) -> None:
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import Settings
    ctl, _, _ = await _setup(hass, {"valves_rest": True})
    v, log = _rilasci(hass)
    hass.states.async_set(v[0], "on")
    await _tick(hass, freezer, _ore(21, 15, 0))
    assert log == [("turn_on", "1")]
    ctl.update_settings(Settings.from_dict({"valves_rest": False}))   # spenta la preferenza si svegliano le nostre
    await hass.async_block_till_done()
    assert log[1:] == [("turn_off", "1")] and hass.states.get(v[0]).state == "on"


async def test_risveglio_dopo_un_riavvio_con_gli_interruttori_in_ritardo(hass: HomeAssistant, freezer) -> None:
    ctl, _, _ = await _setup(hass, {"valves_rest": True})
    v, log = _rilasci(hass, 1)
    await _tick(hass, freezer, _ore(21, 15, 0))
    assert ctl.valves_resting == {v[0]}
    hass.states.async_set(v[0], "unavailable")
    await _tick(hass, freezer, _ore(21, 20, 1))
    assert ctl.valves_resting == {v[0]} and len(log) == 1             # non si dimentica
    hass.states.async_set(v[0], "on")
    await _tick(hass, freezer, _ore(21, 20, 2))
    assert log[-1] == ("turn_off", "0")
    await _tick(hass, freezer, _ore(21, 20, 3))
    await _tick(hass, freezer, _ore(21, 20, 20))
    assert ctl.valves_resting == set()


async def test_riavvio_valvole_sveglie_solo_per_finta(hass: HomeAssistant, freezer) -> None:
    """1/1/2027: dopo il riavvio delle 4:06 Better Thermostat dice «off» e solo dopo ripristina il riposo."""
    ctl, ids, _ = await _setup(hass, {"valves_rest": True})
    v, log = _rilasci(hass)
    await _tick(hass, freezer, _ore(21, 15, 0))
    st = hass.states.get(ids["climate"])
    hass.states.async_set(ids["climate"], "unavailable")              # all'avvio il pannello non c'è ancora
    for e in v:
        hass.states.async_set(e, "off")
    await _tick(hass, freezer, _ore(21, 15, 30))
    await _tick(hass, freezer, _ore(21, 15, 41))
    for e in v:
        hass.states.async_set(e, "on")                                # ... e adesso si ricorda
    hass.states.async_set(ids["climate"], "auto", st.attributes)
    await _tick(hass, freezer, _ore(21, 15, 42))
    assert ctl.valves_resting == set(v)
    log.clear()
    await _tick(hass, freezer, _ore(21, 19, 50))
    assert sorted(log) == [("turn_off", "0"), ("turn_off", "1")]
    assert all(hass.states.get(e).state == "off" for e in v)


async def test_avviso_se_scalda_a_valvole_ferme(hass: HomeAssistant, freezer) -> None:
    avvisi = async_capture_events(hass, "home_hubcasale_avviso")
    _, ids, calls = await _setup(hass, VALVOLE)
    v = _valvole(hass, calls, 2)

    def stanze(ferme: bool) -> None:
        for e in v:
            hass.states.async_set(e, "heat", {"current_temperature": 17.0, "temperature": 20.0, "devices_released": ferme})
    st = hass.states.get(ids["climate"])
    hass.states.async_set(ids["climate"], "auto", {**st.attributes, "hvac_action": "heating"})
    stanze(True)
    await _tick(hass, freezer, SERA)
    await _tick(hass, freezer, SERA + timedelta(minutes=9))
    assert not avvisi
    for m in (11, 20, 30):
        await _tick(hass, freezer, SERA + timedelta(minutes=m))
    assert [e.data["tag"] for e in avvisi] == ["valvole_ferme"]
    stanze(False)
    await _tick(hass, freezer, SERA + timedelta(minutes=31))
    stanze(True)
    for m in (32, 43):
        await _tick(hass, freezer, SERA + timedelta(minutes=m))
    assert len(avvisi) == 2


async def test_comando_perso_si_ripete(hass: HomeAssistant, freezer) -> None:
    await _setup(hass, {"valves_rest": True})
    v, _ = _rilasci(hass, 1)
    volte: list[int] = []

    async def _rotto(call):
        volte.append(1)
        raise RuntimeError("no")
    hass.services.async_register("switch", "turn_on", _rotto)
    await _tick(hass, freezer, _ore(21, 15, 0))
    await _tick(hass, freezer, _ore(21, 15, 2))
    assert len(volte) == 2


async def test_stanze_e_pompa_anche_col_timer(hass: HomeAssistant, freezer) -> None:
    """Fuori fascia ma col timer: la richiesta tiene (non torna alle soglie di partenza), e finito il timer si azzera."""
    _, ids, calls = await _setup(hass, VALVOLE, nuovo=True)
    v = _valvole(hass, calls)
    _temperature(hass, v, 19.5, 19.5, 20.2, 20.2)
    _corso(hass, ids, _ore(21, 14, 0), 2, 20.5, 18.0)
    await _tick(hass, freezer, _ore(21, 14, 1))
    assert _dette(calls)[-1] == 1
    _temperature(hass, v, 19.8, 19.8, 20.2, 20.2)                     # non basta per partire, basta per continuare
    await _tick(hass, freezer, _ore(21, 14, 5))
    assert _dette(calls)[-1] == 1
    hass.states.async_set(ids["timer"], "-")
    hass.states.async_set(ids["stato"], "Programma: alle 20:00 19.5°")
    await _tick(hass, freezer, _ore(21, 16, 5))
    assert _dette(calls)[-1] == 0


async def test_stanze_e_pompa_anche_in_manuale(hass: HomeAssistant, freezer) -> None:
    _, ids, calls = await _setup(hass, VALVOLE, nuovo=True)
    v = _valvole(hass, calls)
    st = hass.states.get(ids["climate"])
    hass.states.async_set(ids["climate"], "heat", {**st.attributes, "temperature": 20.0})
    hass.states.async_set(ids["stato"], "Manuale")
    _temperature(hass, v, 19.5, 19.5, 20.2, 20.2)
    await _tick(hass, freezer, _ore(21, 14, 0))
    _temperature(hass, v, 19.7, 19.75, 20.2, 20.2)
    await _tick(hass, freezer, _ore(21, 14, 5))
    assert _dette(calls)[-1] == 1
    hass.states.async_set(ids["climate"], "off", st.attributes)
    await _tick(hass, freezer, _ore(21, 14, 10))
    assert _dette(calls)[-1] == 0
