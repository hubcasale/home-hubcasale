"""Modulo Meteo: si accende e basta, la scheda Weather Hubcasale tiene la configurazione dentro di sé."""
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.home_hubcasale.const import DOMAIN


async def test_module_turns_on_without_data_or_commands(hass: HomeAssistant, hass_ws_client, hass_storage) -> None:
    # una vecchia chiave lasciata nelle opzioni dal trasloco non dà fastidio
    entry = MockConfigEntry(
        domain=DOMAIN, title="Home Hubcasale", data={}, unique_id=DOMAIN, options={"modules": ["meteo"], "meteo": {"migrated_from": "vecchia"}}
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.runtime_data.module("meteo") is not None
    assert "home_hubcasale.meteo" not in hass_storage
    # i comandi delle vecchie preferenze non ci sono più
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "home_hubcasale/meteo/get_settings"})
    res = await client.receive_json()
    assert not res["success"] and res["error"]["code"] == "unknown_command"
