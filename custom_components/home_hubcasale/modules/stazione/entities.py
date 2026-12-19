"""Entità del modulo Stazione meteo: un ``number`` per ogni valore e un ``switch`` per ogni on/off.

Sono la porta d'accesso per chi usa i valori (i flussi di Node-RED leggono questi stati) e per le automazioni.
"""
from __future__ import annotations

from typing import Any

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.components.switch import SwitchEntity
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from ...const import DOMAIN
from .const import KEY, TITLE
from .controller import StazioneController
from .engine import NUMBER, SETTINGS, SWITCH, Setting


def unique_id(entry_id: str, key: str) -> str:
    return f"{entry_id}_{KEY}_{key}"


def device_identifier(entry_id: str) -> str:
    return f"{entry_id}_{KEY}"


def device(controller: StazioneController) -> DeviceInfo:
    return DeviceInfo(identifiers={(DOMAIN, device_identifier(controller.entry_id))}, name=TITLE, manufacturer="Home Hubcasale", model=TITLE)


class _SettingEntity:
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, controller: StazioneController, setting: Setting) -> None:
        self.controller = controller
        self._setting = setting
        self._attr_unique_id = unique_id(controller.entry_id, setting.key)
        self._attr_name = setting.label
        self._attr_icon = setting.icon
        self._attr_device_info = device(controller)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, self.controller.signal, self._refresh))  # type: ignore[attr-defined]

    @callback
    def _refresh(self) -> None:
        self.async_write_ha_state()  # type: ignore[attr-defined]


class SettingNumber(_SettingEntity, NumberEntity):
    _attr_mode = NumberMode.BOX

    def __init__(self, controller: StazioneController, setting: Setting) -> None:
        super().__init__(controller, setting)
        self._attr_native_min_value = setting.minimum
        self._attr_native_max_value = setting.maximum
        self._attr_native_step = setting.step
        self._attr_native_unit_of_measurement = setting.unit

    @property
    def native_value(self) -> float:
        return float(self.controller.values[self._setting.key])

    async def async_set_native_value(self, value: float) -> None:
        self.controller.update({self._setting.key: value})


class SettingSwitch(_SettingEntity, SwitchEntity):
    @property
    def is_on(self) -> bool:
        return bool(self.controller.values[self._setting.key])

    async def async_turn_on(self, **kwargs: Any) -> None:
        self.controller.update({self._setting.key: True})

    async def async_turn_off(self, **kwargs: Any) -> None:
        self.controller.update({self._setting.key: False})


def numbers(controller: StazioneController) -> list[SettingNumber]:
    return [SettingNumber(controller, s) for s in SETTINGS if s.kind == NUMBER]


def switches(controller: StazioneController) -> list[SettingSwitch]:
    return [SettingSwitch(controller, s) for s in SETTINGS if s.kind == SWITCH]


def platform_of(setting: Setting) -> str:
    return "number" if setting.kind == NUMBER else "switch"
