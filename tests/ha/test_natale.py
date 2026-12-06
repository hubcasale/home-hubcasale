"""Modulo Luci di Natale: accensione e spegnimento agli orari, dentro il periodo, senza contraddire chi spegne a mano."""
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed

from custom_components.home_hubcasale.const import DOMAIN

ROME = ZoneInfo("Europe/Rome")
ALBERO = "light.luci_albero_natale"
PRESA = "switch.presepe"
OPTIONS = {"enabled": True, "entities": [ALBERO, PRESA], "start": "12-08", "end": "01-06", "timers": [{"on": "17:00", "off": "23:30"}]}


@pytest.fixture(autouse=True)
def _start_in_the_future(freezer):
    """Le prove usano date fisse del dicembre 2030: l'orologio parte già da lì, così il token di accesso creato
    all'inizio della prova è ancora valido quando serve il collegamento websocket."""
    freezer.move_to(datetime(2030, 12, 10, 11, 45, tzinfo=ROME))
    yield


def at(month: int, day: int, hour: int, minute: int = 0, second: int = 0, year: int = 2030) -> datetime:
    return datetime(year, month, day, hour, minute, second, tzinfo=ROME)


def _record(hass: HomeAssistant) -> list[tuple[str, list[str]]]:
    """Simula homeassistant.turn_on/off registrando le chiamate e cambiando lo stato delle luci."""
    calls: list[tuple[str, list[str]]] = []

    def _handler(name: str, state: str):
        async def _run(call):
            entities = call.data["entity_id"]
            entities = [entities] if isinstance(entities, str) else list(entities)
            calls.append((name, entities))
            for entity in entities:
                hass.states.async_set(entity, state)

        return _run

    hass.services.async_register("homeassistant", "turn_on", _handler("turn_on", "on"))
    hass.services.async_register("homeassistant", "turn_off", _handler("turn_off", "off"))
    return calls


async def _setup(hass: HomeAssistant, freezer, when: datetime, options=None, states=("off", "off")) -> MockConfigEntry:
    await hass.config.async_set_time_zone("Europe/Rome")
    freezer.move_to(when)
    for entity, state in zip((ALBERO, PRESA), states):
        hass.states.async_set(entity, state)
    entry = MockConfigEntry(
        domain=DOMAIN, title="Home Hubcasale", data={}, unique_id=DOMAIN,
        options={"modules": ["natale"], "natale": options if options is not None else OPTIONS},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _tick(hass: HomeAssistant, freezer, when: datetime) -> None:
    freezer.move_to(when)
    async_fire_time_changed(hass, when)
    await hass.async_block_till_done()


def _eid(hass: HomeAssistant, entry, platform: str, rest: str) -> str:
    eid = er.async_get(hass).async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_natale_{rest}")
    assert eid, rest
    return eid


def _ctl(entry):
    return entry.runtime_data.module("natale").controller


async def test_entities_and_waiting_state(hass: HomeAssistant, freezer) -> None:
    calls = _record(hass)
    entry = await _setup(hass, freezer, at(12, 10, 12))
    stato = hass.states.get(_eid(hass, entry, "sensor", "stato"))
    assert stato.state == "in_attesa"
    assert stato.attributes["luci"] == [ALBERO, PRESA] and stato.attributes["dal"] == "12-08" and stato.attributes["al"] == "01-06"
    assert stato.attributes["prossima_azione"] == "accensione"
    assert hass.states.get(_eid(hass, entry, "sensor", "prossimo_cambio")).state == at(12, 10, 17).astimezone(ZoneInfo("UTC")).isoformat()
    assert hass.states.get(_eid(hass, entry, "switch", "programma")).state == "on"
    assert calls == []  # fuori orario all'avvio: non si tocca niente


async def test_turns_on_at_the_start_and_off_at_the_end(hass: HomeAssistant, freezer) -> None:
    calls = _record(hass)
    entry = await _setup(hass, freezer, at(12, 10, 16, 59))
    await _tick(hass, freezer, at(12, 10, 17, 0, 5))
    assert calls == [("turn_on", [ALBERO, PRESA])]
    assert hass.states.get(_eid(hass, entry, "sensor", "stato")).state == "in_orario"
    await _tick(hass, freezer, at(12, 10, 20))
    assert len(calls) == 1
    await _tick(hass, freezer, at(12, 10, 23, 30, 5))
    assert calls[-1] == ("turn_off", [ALBERO, PRESA]) and len(calls) == 2
    assert hass.states.get(_eid(hass, entry, "sensor", "stato")).state == "in_attesa"


async def test_a_light_switched_off_by_hand_stays_off_until_the_next_slot(hass: HomeAssistant, freezer) -> None:
    calls = _record(hass)
    await _setup(hass, freezer, at(12, 10, 16, 59))
    await _tick(hass, freezer, at(12, 10, 17, 0, 5))
    hass.states.async_set(ALBERO, "off")
    await _tick(hass, freezer, at(12, 10, 19))
    await _tick(hass, freezer, at(12, 10, 21))
    assert calls == [("turn_on", [ALBERO, PRESA])]
    await _tick(hass, freezer, at(12, 10, 23, 31))
    await _tick(hass, freezer, at(12, 11, 17, 0, 5))
    assert calls[-1] == ("turn_on", [ALBERO, PRESA])


async def test_starting_inside_a_slot_turns_on(hass: HomeAssistant, freezer) -> None:
    calls = _record(hass)
    await _setup(hass, freezer, at(12, 10, 18))
    assert calls == [("turn_on", [ALBERO, PRESA])]


async def test_a_change_missed_while_stopped_is_recovered(hass: HomeAssistant, freezer, hass_storage) -> None:
    """Home Assistant fermo dalle 20 alle 7: lo spegnimento delle 23:30 si fa al riavvio."""
    hass_storage["home_hubcasale.natale"] = {"version": 1, "minor_version": 1, "key": "home_hubcasale.natale", "data": {"desired": True}}
    calls = _record(hass)
    await _setup(hass, freezer, at(12, 11, 7), states=("on", "on"))
    assert calls == [("turn_off", [ALBERO, PRESA])]


async def test_restart_inside_a_slot_does_not_turn_on_again(hass: HomeAssistant, freezer, hass_storage) -> None:
    """Riavvio durante un orario con una luce spenta a mano: resta spenta."""
    hass_storage["home_hubcasale.natale"] = {"version": 1, "minor_version": 1, "key": "home_hubcasale.natale", "data": {"desired": True}}
    calls = _record(hass)
    await _setup(hass, freezer, at(12, 10, 20), states=("off", "on"))
    assert calls == []


async def test_outside_the_period_nothing_happens(hass: HomeAssistant, freezer) -> None:
    calls = _record(hass)
    entry = await _setup(hass, freezer, at(7, 1, 16, 59), states=("on", "off"))
    assert hass.states.get(_eid(hass, entry, "sensor", "stato")).state == "fuori_periodo"
    await _tick(hass, freezer, at(7, 1, 17, 0, 5))
    await _tick(hass, freezer, at(7, 1, 23, 31))
    assert calls == []


async def test_program_switch(hass: HomeAssistant, freezer) -> None:
    calls = _record(hass)
    entry = await _setup(hass, freezer, at(12, 10, 18), options={**OPTIONS, "enabled": False})
    programma = _eid(hass, entry, "switch", "programma")
    assert hass.states.get(programma).state == "off" and calls == []
    assert hass.states.get(_eid(hass, entry, "sensor", "stato")).state == "programma_spento"
    assert hass.states.get(_eid(hass, entry, "sensor", "prossimo_cambio")).state == "unknown"
    # acceso dentro un orario: le luci si accendono
    await hass.services.async_call("switch", "turn_on", {"entity_id": programma}, blocking=True)
    await hass.async_block_till_done()
    assert entry.options["natale"]["enabled"] is True and calls == [("turn_on", [ALBERO, PRESA])]
    # spento: le luci restano come sono, e alla fine dell'orario nessuno le spegne
    await hass.services.async_call("switch", "turn_off", {"entity_id": programma}, blocking=True)
    await _tick(hass, freezer, at(12, 10, 23, 31))
    assert len(calls) == 1 and hass.states.get(ALBERO).state == "on"


async def test_unreachable_light_is_switched_when_it_comes_back(hass: HomeAssistant, freezer) -> None:
    calls = _record(hass)
    await _setup(hass, freezer, at(12, 10, 16, 59), states=("unavailable", "off"))
    await _tick(hass, freezer, at(12, 10, 17, 0, 5))
    assert calls == [("turn_on", [PRESA])]
    hass.states.async_set(ALBERO, "off")
    await _tick(hass, freezer, at(12, 10, 17, 1))
    assert calls[-1] == ("turn_on", [ALBERO])
    # tornata troppo tardi (oltre un quarto d'ora): non si insiste
    hass.states.async_set(PRESA, "unavailable")
    await _tick(hass, freezer, at(12, 10, 23, 30, 5))
    assert calls[-1] == ("turn_off", [ALBERO])
    hass.states.async_set(PRESA, "on")
    await _tick(hass, freezer, at(12, 11, 0, 30))
    assert calls[-1] == ("turn_off", [ALBERO])


async def test_websocket_info_update_and_action(hass: HomeAssistant, hass_ws_client, freezer) -> None:
    calls = _record(hass)
    entry = await _setup(hass, freezer, at(12, 10, 12))
    client = await hass_ws_client(hass)          # il token nasce alle 11:45 (vedi _start_in_the_future): a mezzogiorno vale ancora
    await client.send_json({"id": 1, "type": "home_hubcasale/natale/info"})
    info = (await client.receive_json())["result"]
    assert info["title"] == "Luci di Natale" and info["entities"] == [ALBERO, PRESA] and info["start"] == "12-08"
    assert info["state"] == {"status": "in_attesa", "on_now": False, "in_period": True, "next": at(12, 10, 17).isoformat(), "next_action": "on"}
    assert info["entity_ids"] == {k: _eid(hass, entry, p, k) for k, p in (("stato", "sensor"), ("prossimo_cambio", "sensor"), ("programma", "switch"))}

    # nuovo orario che contiene «adesso»: le luci si accendono subito; il resto delle impostazioni non cambia
    await client.send_json({"id": 2, "type": "home_hubcasale/natale/update", "timers": [{"on": "11:00", "off": "13:00", "days": [0, 1, 2, 3, 4]}, {"on": "boh", "off": "x"}]})
    saved = (await client.receive_json())["result"]
    await hass.async_block_till_done()
    assert saved["timers"] == [{"on": "11:00", "off": "13:00", "days": [0, 1, 2, 3, 4]}] and saved["state"]["status"] == "in_orario"
    assert entry.options["natale"]["entities"] == [ALBERO, PRESA] and entry.options["natale"]["timers"] == saved["timers"]
    assert entry.options["modules"] == ["natale"]
    assert calls == [("turn_on", [ALBERO, PRESA])]

    # una luce aggiunta durante l'orario si accende con le altre
    hass.states.async_set("light.finestra", "off")
    await client.send_json({"id": 3, "type": "home_hubcasale/natale/update", "entities": [ALBERO, PRESA, "light.finestra", "climate.no"]})
    assert (await client.receive_json())["result"]["entities"] == [ALBERO, PRESA, "light.finestra"]
    await hass.async_block_till_done()
    assert calls[-1] == ("turn_on", ["light.finestra"])

    # periodo spostato: adesso si è fuori, quindi le luci si spengono
    await client.send_json({"id": 4, "type": "home_hubcasale/natale/update", "start": "12-20", "end": "12-26"})
    assert (await client.receive_json())["result"]["state"]["status"] == "fuori_periodo"
    await hass.async_block_till_done()
    assert calls[-1] == ("turn_off", [ALBERO, PRESA, "light.finestra"])

    # comandi a mano dalla scheda
    await client.send_json({"id": 5, "type": "home_hubcasale/natale/action", "action": "on"})
    assert (await client.receive_json())["result"] == {"ok": True}
    await hass.async_block_till_done()
    assert calls[-1] == ("turn_on", [ALBERO, PRESA, "light.finestra"])
    await client.send_json({"id": 6, "type": "home_hubcasale/natale/action", "action": "boh"})
    assert not (await client.receive_json())["success"]


async def test_websocket_answers_when_the_module_is_off(hass: HomeAssistant, hass_ws_client) -> None:
    entry = MockConfigEntry(domain=DOMAIN, title="Home Hubcasale", data={}, unique_id=DOMAIN, options={"modules": []})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "home_hubcasale/natale/info"})
    answer = await client.receive_json()
    assert not answer["success"] and answer["error"]["code"] == "non_attivo"


async def test_without_lights_or_slots_the_module_waits(hass: HomeAssistant, freezer) -> None:
    calls = _record(hass)
    entry = await _setup(hass, freezer, at(12, 10, 18), options={})
    assert hass.states.get(_eid(hass, entry, "sensor", "stato")).state == "in_attesa"
    assert _ctl(entry).info()["timers"] == [] and calls == []
    await _tick(hass, freezer, at(12, 10, 18, 1) + timedelta(seconds=30))
    assert calls == []
