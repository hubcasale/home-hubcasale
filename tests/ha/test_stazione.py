"""Modulo Stazione meteo: le preferenze della centralina dati meteo come entità e come comandi per la scheda."""
import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.home_hubcasale.const import DOMAIN
from custom_components.home_hubcasale.modules.stazione.engine import SETTINGS, SWITCH, defaults
from custom_components.home_hubcasale.modules.stazione.entities import unique_id


async def _setup(hass: HomeAssistant, options=None) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN, title="Home Hubcasale", data={}, unique_id=DOMAIN,
        options={"modules": ["stazione"], **({"stazione": options} if options is not None else {})},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _entity_id(hass: HomeAssistant, entry: MockConfigEntry, key: str) -> str:
    setting = next(s for s in SETTINGS if s.key == key)
    platform = "switch" if setting.kind == SWITCH else "number"
    entity_id = er.async_get(hass).async_get_entity_id(platform, DOMAIN, unique_id(entry.entry_id, key))
    assert entity_id, key
    return entity_id


async def test_every_setting_becomes_an_entity_with_its_default(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    for setting in SETTINGS:
        state = hass.states.get(_entity_id(hass, entry, setting.key))
        assert state is not None, setting.key
        expected = defaults()[setting.key]
        if setting.kind == SWITCH:
            assert state.state == ("on" if expected else "off")
        else:
            assert float(state.state) == pytest.approx(float(expected))


async def test_saved_values_come_back_and_invalid_ones_are_dropped(hass: HomeAssistant) -> None:
    entry = await _setup(hass, {"sqm_correzione": 0.3, "vento_finestra": 999, "sconosciuta": 1})
    assert float(hass.states.get(_entity_id(hass, entry, "sqm_correzione")).state) == pytest.approx(0.3)
    assert float(hass.states.get(_entity_id(hass, entry, "vento_finestra")).state) == 30


async def test_number_and_switch_services_change_and_save_the_value(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    number = _entity_id(hass, entry, "vento_kmh_per_volt")
    await hass.services.async_call("number", "set_value", {"entity_id": number, "value": 23.5}, blocking=True)
    assert float(hass.states.get(number).state) == pytest.approx(23.5)
    switch = _entity_id(hass, entry, "sqm_limite_attivo")
    await hass.services.async_call("switch", "turn_on", {"entity_id": switch}, blocking=True)
    assert hass.states.get(switch).state == "on"
    saved = entry.options["stazione"]
    assert saved["vento_kmh_per_volt"] == pytest.approx(23.5) and saved["sqm_limite_attivo"] is True


async def test_websocket_info_and_update(hass: HomeAssistant, hass_ws_client) -> None:
    entry = await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/stazione/info"})
    info = (await client.receive_json())["result"]
    assert [g["key"] for g in info["groups"]] == ["sqm", "vento", "pubblicazione"]
    assert info["entity_ids"]["sqm_correzione"] == _entity_id(hass, entry, "sqm_correzione")

    await client.send_json_auto_id({"type": f"{DOMAIN}/stazione/update", "values": {"sqm_correzione": 0.25, "vento_finestra": "boh", "pub_wunderground": False}})
    result = (await client.receive_json())["result"]
    values = {s["key"]: s["value"] for g in result["groups"] for s in g["settings"]}
    assert values["sqm_correzione"] == pytest.approx(0.25)
    assert values["vento_finestra"] == 5          # non valido: resta com'era
    assert values["pub_wunderground"] is False
    assert hass.states.get(_entity_id(hass, entry, "pub_wunderground")).state == "off"


async def test_websocket_answers_when_the_module_is_off(hass: HomeAssistant, hass_ws_client) -> None:
    entry = MockConfigEntry(domain=DOMAIN, title="Home Hubcasale", data={}, unique_id=DOMAIN, options={"modules": []})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/stazione/info"})
    msg = await client.receive_json()
    assert msg["success"] is False and msg["error"]["code"] == "non_attivo"
