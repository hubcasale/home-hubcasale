"""Piattaforma binary_sensor: le entità le creano i moduli avviati."""
from __future__ import annotations

from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import HubConfigEntry


async def async_setup_entry(hass: HomeAssistant, entry: HubConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    await entry.runtime_data.async_setup_platform(Platform.BINARY_SENSOR, async_add_entities)
