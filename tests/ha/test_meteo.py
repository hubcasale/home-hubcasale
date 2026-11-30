"""Modulo Meteo: preferenze della scheda Weather Hubcasale e trasloco dall'integrazione weather_hubcasale."""
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.home_hubcasale.const import DOMAIN

OLD = "weather_hubcasale"


async def _setup(hass: HomeAssistant) -> MockConfigEntry:
    entry = MockConfigEntry(domain=DOMAIN, title="Home Hubcasale", data={}, unique_id=DOMAIN, options={"modules": ["meteo"]})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_settings_default_and_save(hass: HomeAssistant, hass_ws_client, hass_storage) -> None:
    await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "home_hubcasale/meteo/get_settings"})
    res = await client.receive_json()
    assert res["success"] and res["result"]["map"] == {"enabled": True, "zoom": 7}
    fired = []
    hass.bus.async_listen("home_hubcasale_meteo_settings_updated", lambda e: fired.append(e))
    await client.send_json_auto_id(
        {"type": "home_hubcasale/meteo/set_settings", "settings": {"title": "Casa", "entities": {"temperature": "sensor.t", "humidity": "boh"}, "map": {"zoom": 99}}}
    )
    res = await client.receive_json()
    assert res["success"]
    assert res["result"]["title"] == "Casa" and res["result"]["entities"]["temperature"] == "sensor.t"
    assert res["result"]["entities"]["humidity"] == "" and res["result"]["map"]["zoom"] == 12
    await hass.async_block_till_done()
    assert len(fired) == 1
    assert hass_storage["home_hubcasale.meteo"]["data"]["title"] == "Casa"


async def test_commands_when_the_module_is_off(hass: HomeAssistant, hass_ws_client) -> None:
    entry = MockConfigEntry(domain=DOMAIN, title="Home Hubcasale", data={}, unique_id=DOMAIN, options={"modules": []})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "home_hubcasale/meteo/get_settings"})
    res = await client.receive_json()
    assert not res["success"] and res["error"]["code"] == "non_attivo"


async def test_migration_from_weather_hubcasale(hass: HomeAssistant, hass_ws_client, hass_storage) -> None:
    from homeassistant.components import persistent_notification

    old = MockConfigEntry(domain=OLD, title="Weather Hubcasale", data={}, unique_id=OLD)
    old.add_to_hass(hass)
    hass_storage[OLD] = {"version": 1, "key": OLD, "data": {"title": "Stazione", "entities": {"temperature": "sensor.esterna"}, "pressure_altitude": 210}}
    entry = await _setup(hass)
    assert old.disabled_by is not None
    assert entry.options["meteo"]["migrated_from"] == old.entry_id
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "home_hubcasale/meteo/get_settings"})
    res = (await client.receive_json())["result"]
    assert (res["title"], res["entities"]["temperature"], res["pressure_altitude"]) == ("Stazione", "sensor.esterna", 210)
    assert "home_hubcasale_meteo_trasloco" in persistent_notification._async_get_or_create_notifications(hass)
    # al riavvio non trasloca di nuovo (le preferenze salvate dopo restano)
    hass_storage[OLD]["data"]["title"] = "Vecchio"
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await client.send_json_auto_id({"type": "home_hubcasale/meteo/get_settings"})
    assert (await client.receive_json())["result"]["title"] == "Stazione"
