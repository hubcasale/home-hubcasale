"""Entità della casa: nessuno in casa, ospiti, finestre da chiudere."""
from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.components.switch import SwitchEntity
from homeassistant.const import Platform
from homeassistant.core import callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import DeviceInfo

from ..const import DOMAIN
from .controller import SIGNAL, CasaController


class CasaEntity:
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, controller: CasaController, key: str) -> None:
        self.controller = controller
        self._attr_unique_id = f"{controller.hub_id}_casa_{key}"
        self._attr_translation_key = f"casa_{key}"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, f"{controller.hub_id}_casa")}, name="Casa", manufacturer="hubcasale",
                                            model="Persone, finestre e avvisi")

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, SIGNAL, self._refresh))  # type: ignore[attr-defined]

    @callback
    def _refresh(self) -> None:
        self.async_write_ha_state()  # type: ignore[attr-defined]


class EmptySensor(CasaEntity, BinarySensorEntity):
    _attr_icon = "mdi:home-off-outline"

    def __init__(self, controller: CasaController) -> None:
        super().__init__(controller, "nessuno")

    @property
    def available(self) -> bool:
        return self.controller.configured

    @property
    def is_on(self) -> bool:
        return self.controller.presence.empty

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        c = self.controller
        return {"ospiti": c.guests, "persone": {p: c._state(p) for p in c.settings.people}}


class WindowsSensor(CasaEntity, BinarySensorEntity):
    _attr_icon = "mdi:window-open"
    _attr_device_class = BinarySensorDeviceClass.PROBLEM

    def __init__(self, controller: CasaController) -> None:
        super().__init__(controller, "finestre")

    @property
    def is_on(self) -> bool:
        return any(w["da_chiudere"] for w in self.controller.open_windows())

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        # la scheda «Stanze» riconosce questo sensore da `finestre_aperte`
        return {"finestre_aperte": self.controller.open_windows(), "minuti": self.controller.settings.window_minutes}


class GuestsSwitch(CasaEntity, SwitchEntity):
    _attr_icon = "mdi:account-multiple"

    def __init__(self, controller: CasaController) -> None:
        super().__init__(controller, "ospiti")

    @property
    def is_on(self) -> bool:
        return self.controller.guests

    async def async_turn_on(self, **_kw: Any) -> None:
        self.controller.set_guests(True)

    async def async_turn_off(self, **_kw: Any) -> None:
        self.controller.set_guests(False)


def entities(controller: CasaController, platform: Platform) -> list[Any]:
    if platform == Platform.BINARY_SENSOR:
        return [EmptySensor(controller), WindowsSensor(controller)]
    return [GuestsSwitch(controller)] if platform == Platform.SWITCH else []
