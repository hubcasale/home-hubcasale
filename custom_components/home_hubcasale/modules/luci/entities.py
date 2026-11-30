"""Entità del modulo Luci: stato, scadenza, durata, timer attivo e «tieni accesa» per ogni luce, più due generali.

Sono le stesse di luci-timer. Gli unique_id sono ``<voce>_luci_<chiave luce>_<suffisso>`` e
``<voce>_luci_<generale>``; gli entity_id restano quelli di prima (il trasloco sposta le voci del registro).
"""
from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.components.switch import SwitchEntity
from homeassistant.const import UnitOfTime
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from ...const import DOMAIN
from .const import KEY, TITLE
from .controller import LuciController
from .engine import MAX_MINUTES, MIN_MINUTES, LightTimer

STATUSES = ["non_disponibile", "spenta", "in_corso", "tenuta", "timer_disattivato"]


def unique_id(entry_id: str, rest: str) -> str:
    """``rest`` è la parte dopo l'id della voce negli unique_id di luci-timer (es. ``light_scale_stato``)."""
    return f"{entry_id}_{KEY}_{rest}"


def general_identifier(entry_id: str) -> str:
    return f"{entry_id}_{KEY}"


def light_identifier(entry_id: str, light_key: str) -> str:
    return f"{entry_id}_{KEY}_{light_key}"


def general_device(controller: LuciController) -> DeviceInfo:
    return DeviceInfo(identifiers={(DOMAIN, general_identifier(controller.entry_id))}, name=TITLE, manufacturer="Timer luci", model="Riepilogo")


def light_device(controller: LuciController, timer: LightTimer) -> DeviceInfo:
    info = DeviceInfo(
        identifiers={(DOMAIN, light_identifier(controller.entry_id, timer.cfg.key))},
        name=f"Timer {timer.cfg.name}",
        manufacturer="Timer luci",
        model="Timer di una luce",
    )
    # le versioni recenti di Home Assistant vogliono l'id del dispositivo padre (via_device è in dismissione)
    if "via_device_id" in DeviceInfo.__annotations__ and controller.general_device_id:
        info["via_device_id"] = controller.general_device_id  # type: ignore[typeddict-unknown-key]
    else:
        info["via_device"] = (DOMAIN, general_identifier(controller.entry_id))
    return info


class LuciEntity:
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, controller: LuciController, rest: str, translation_key: str, device: DeviceInfo) -> None:
        self.controller = controller
        self._attr_unique_id = unique_id(controller.entry_id, rest)
        self._attr_translation_key = f"{KEY}_{translation_key}"
        self._attr_device_info = device

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, self.controller.signal, self._refresh))  # type: ignore[attr-defined]

    @callback
    def _refresh(self) -> None:
        self.async_write_ha_state()  # type: ignore[attr-defined]


class _LightEntity(LuciEntity):
    def __init__(self, controller: LuciController, timer: LightTimer, suffix: str) -> None:
        super().__init__(controller, f"{timer.cfg.key}_{suffix}", suffix, light_device(controller, timer))
        self._key = timer.cfg.key

    @property
    def _timer(self) -> LightTimer:
        return self.controller.timers[self._key]


# ---------------------------------------------------------------------- sensori
class StatusSensor(_LightEntity, SensorEntity):
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATUSES
    _attr_icon = "mdi:timer-outline"

    def __init__(self, controller: LuciController, timer: LightTimer) -> None:
        super().__init__(controller, timer, "stato")

    @property
    def native_value(self) -> str:
        return self._timer.status(self.controller.master)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        t = self._timer
        return {"luce": t.cfg.entity, "durata_min": t.cfg.minutes, "movimento": list(t.cfg.motions)}


class ExpirySensor(_LightEntity, SensorEntity):
    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_icon = "mdi:timer-sand"

    def __init__(self, controller: LuciController, timer: LightTimer) -> None:
        super().__init__(controller, timer, "scadenza")

    @property
    def native_value(self) -> datetime | None:
        return self._timer.end

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        t = self._timer
        return {"durata_min": t.cfg.minutes, "tenuta": t.held}


class RunningSensor(LuciEntity, SensorEntity):
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_icon = "mdi:lightbulb-on-outline"

    def __init__(self, controller: LuciController) -> None:
        super().__init__(controller, "in_corso", "in_corso", general_device(controller))

    @property
    def native_value(self) -> int:
        return self.controller.running_count()


# ---------------------------------------------------------------------- durata
class DurationNumber(_LightEntity, NumberEntity):
    _attr_native_min_value = MIN_MINUTES
    _attr_native_max_value = MAX_MINUTES
    _attr_native_step = 1
    _attr_mode = NumberMode.BOX
    _attr_native_unit_of_measurement = UnitOfTime.MINUTES
    _attr_icon = "mdi:timer-cog-outline"

    def __init__(self, controller: LuciController, timer: LightTimer) -> None:
        super().__init__(controller, timer, "durata")

    @property
    def native_value(self) -> float:
        return self._timer.cfg.minutes

    async def async_set_native_value(self, value: float) -> None:
        self.controller.set_light(self._key, minutes=int(value))


# ---------------------------------------------------------------------- interruttori
class EnabledSwitch(_LightEntity, SwitchEntity):
    _attr_icon = "mdi:timer-check-outline"

    def __init__(self, controller: LuciController, timer: LightTimer) -> None:
        super().__init__(controller, timer, "attivo")

    @property
    def is_on(self) -> bool:
        return self._timer.cfg.enabled

    async def async_turn_on(self, **kwargs: Any) -> None:
        self.controller.set_light(self._key, enabled=True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        self.controller.set_light(self._key, enabled=False)


class HoldSwitch(_LightEntity, SwitchEntity):
    """Tieni accesa: finché è acceso la luce non si spegne da sola. Si presta come "bypass" alle automazioni con sensore."""

    _attr_icon = "mdi:timer-lock-outline"

    def __init__(self, controller: LuciController, timer: LightTimer) -> None:
        super().__init__(controller, timer, "tenuta")

    @property
    def is_on(self) -> bool:
        return self._timer.held

    async def async_turn_on(self, **kwargs: Any) -> None:
        self.controller.set_hold(self._timer.cfg.entity, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        self.controller.set_hold(self._timer.cfg.entity, False)


class MasterSwitch(LuciEntity, SwitchEntity):
    _attr_icon = "mdi:timer-cog"

    def __init__(self, controller: LuciController) -> None:
        super().__init__(controller, "generale", "generale", general_device(controller))

    @property
    def is_on(self) -> bool:
        return self.controller.master

    async def async_turn_on(self, **kwargs: Any) -> None:
        self.controller.set_master(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        self.controller.set_master(False)
