"""Modulo di sistema: sempre acceso, mostra quanti moduli sono attivi e quali sono in errore."""
from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity
from homeassistant.const import EntityCategory, Platform
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from ..const import DOMAIN, STATUS_ERROR, STATUS_OK, TITLE
from . import Module


def hub_device(entry_id: str, version: str) -> DeviceInfo:
    """Dispositivo «Home Hubcasale» a cui si appoggiano le entità di sistema."""
    return DeviceInfo(identifiers={(DOMAIN, entry_id)}, name=TITLE, manufacturer="Hubcasale", model="Integrazione", sw_version=version)


class SistemaModule(Module):
    platforms = (Platform.SENSOR,)

    async def async_setup_platform(self, platform: Platform, async_add_entities: AddEntitiesCallback) -> None:
        if platform == Platform.SENSOR:
            async_add_entities([ModuliAttiviSensor(self)])


class ModuliAttiviSensor(SensorEntity):
    """Numero di moduli attivi; negli attributi lo stato di ciascuno e gli errori."""

    _attr_has_entity_name = True
    _attr_translation_key = "moduli_attivi"
    _attr_icon = "mdi:puzzle-check"
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_should_poll = False

    def __init__(self, module: SistemaModule) -> None:
        self._hub = module.hub
        entry = module.entry
        self._attr_unique_id = f"{entry.entry_id}_moduli_attivi"
        self._attr_device_info = hub_device(entry.entry_id, module.hass.data[DOMAIN]["version"])

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self._hub.async_add_listener(self._changed))

    @callback
    def _changed(self) -> None:
        self.async_write_ha_state()

    @property
    def native_value(self) -> int:
        return sum(1 for m in self._hub.info() if m["status"] == STATUS_OK)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        modules = self._hub.info()
        return {
            "moduli": {m["key"]: m["status"] for m in modules if m["available"]},
            "errori": {m["key"]: m["error"] for m in modules if m["status"] == STATUS_ERROR},
            "versione": self.hass.data[DOMAIN]["version"],
        }
