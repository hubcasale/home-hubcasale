"""Parti del modulo Riscaldamento: preferenze dalla scheda e ricarica quando cambiano le entità collegate."""
from datetime import datetime
from zoneinfo import ZoneInfo

import pytest

from homeassistant.core import HomeAssistant

from custom_components.home_hubcasale.modules.riscaldamento.part import controllers

POWER = "sensor.presa_stufa_pellet_power"
SWITCH = "switch.stufa_pellet"


@pytest.fixture(autouse=True)
def _start_in_the_future(freezer):
    freezer.move_to(datetime(2030, 10, 21, 5, 0, tzinfo=ZoneInfo("Europe/Rome")))
    yield


async def test_settings_apply_without_reload_sources_reload(hass: HomeAssistant, hass_ws_client) -> None:
    """Le preferenze dalla scheda si applicano senza ricaricare; cambiare le entità collegate ricarica la voce."""
    from .riscaldamento_util import make_part

    hass.states.async_set(POWER, "1.0", {"unit_of_measurement": "W", "device_class": "power"})
    hass.states.async_set(SWITCH, "off")
    part = make_part(hass, "stufa", "Stufa", {"power_sensor": POWER, "switch": SWITCH})
    assert await hass.config_entries.async_setup(part.hub_id)
    await hass.async_block_till_done()
    first = controllers(hass)[part.entry_id]
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "stufa_pellet/update", "entry_id": part.entry_id, "settings": {"tile_color": "avorio"}})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert controllers(hass)[part.entry_id] is first               # nessuna ricarica
    assert first.settings.tile_color == "avorio" and part.options["tile_color"] == "avorio"
    await client.send_json_auto_id({"type": "stufa_pellet/update", "entry_id": part.entry_id, "sources": {"switch": "switch.altro"}})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert controllers(hass)[part.entry_id] is not first           # ricaricata con l'interruttore nuovo
    assert controllers(hass)[part.entry_id].switch_entity == "switch.altro"
    assert part.data["switch"] == "switch.altro"
