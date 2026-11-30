"""Entità del modulo Elettrodomestici: per ogni elettrodomestico con presa stato, energia, costo e cicli di oggi,
manutenzione, «in funzione» e i pulsanti «ho svuotato» e «manutenzione fatta».

Sono le stesse dell'integrazione elettrodomestici. Gli unique_id sono ``<voce>_elettrodomestici_<id>_<suffisso>``;
gli entity_id restano quelli di prima (il trasloco sposta le voci del registro).
"""
from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.components.button import ButtonEntity
from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import PERCENTAGE, UnitOfEnergy
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from ...const import DOMAIN
from .const import KEY, TITLE
from .controller import ElettroController
from .engine import STATES, Machine


def unique_id(entry_id: str, rest: str) -> str:
    """``rest`` è la parte dopo l'id della voce negli unique_id dell'integrazione elettrodomestici (es. ``lavatrice_stato``)."""
    return f"{entry_id}_{KEY}_{rest}"


def general_identifier(entry_id: str) -> str:
    return f"{entry_id}_{KEY}"


def appliance_identifier(entry_id: str, appliance_id: str) -> str:
    return f"{entry_id}_{KEY}_{appliance_id}"


def general_device(controller: ElettroController) -> DeviceInfo:
    return DeviceInfo(identifiers={(DOMAIN, general_identifier(controller.entry_id))}, name=TITLE, manufacturer="Elettrodomestici", model="Riepilogo")


def appliance_device(controller: ElettroController, machine: Machine) -> DeviceInfo:
    info = DeviceInfo(
        identifiers={(DOMAIN, appliance_identifier(controller.entry_id, machine.cfg.id))},
        name=machine.cfg.name,
        manufacturer="Elettrodomestici",
        model=machine.profile.label,
    )
    # le versioni recenti di Home Assistant vogliono l'id del dispositivo padre (via_device è in dismissione)
    if "via_device_id" in DeviceInfo.__annotations__ and controller.general_device_id:
        info["via_device_id"] = controller.general_device_id  # type: ignore[typeddict-unknown-key]
    else:
        info["via_device"] = (DOMAIN, general_identifier(controller.entry_id))
    return info


class ElettroEntity:
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, controller: ElettroController, key: str, suffix: str, translation_key: str) -> None:
        self.controller = controller
        self.key = key
        self._attr_unique_id = unique_id(controller.entry_id, f"{key}_{suffix}")
        self._attr_translation_key = f"{KEY}_{translation_key}"
        self._attr_device_info = appliance_device(controller, controller.machines[key])

    @property
    def machine(self) -> Machine:
        return self.controller.machines[self.key]

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, self.controller.signal, self._refresh))  # type: ignore[attr-defined]

    @callback
    def _refresh(self) -> None:
        self.async_write_ha_state()  # type: ignore[attr-defined]


# gli attributi cambiano a ogni aggiornamento mentre l'elettrodomestico lavora: non vanno nel database
_VOLATILE = frozenset(
    {
        "tipo", "fase", "fase_indice", "fasi", "inizio", "fine", "trascorso_s", "energia_ciclo", "costo_ciclo", "picco_ciclo",
        "stima_rimanente_s", "oggi_kwh", "oggi_eur", "oggi_cicli", "oggi_secondi", "manutenzione_cicli", "manutenzione_soglia",
        "manutenzione_pct", "ultimo_ciclo",
    }
)


def sensors(controller: ElettroController) -> list[SensorEntity]:
    out: list[SensorEntity] = []
    for key, machine in controller.machines.items():
        out.append(StateSensor(controller, key))
        out.append(TodaySensor(controller, key, "oggi_energia", "oggi_kwh", SensorDeviceClass.ENERGY, UnitOfEnergy.KILO_WATT_HOUR, 3))
        out.append(TodaySensor(controller, key, "oggi_costo", "oggi_eur", SensorDeviceClass.MONETARY, "EUR", 2))
        out.append(TodaySensor(controller, key, "oggi_cicli", "oggi_cicli", None, None, 0))
        if machine.cfg.maint_cycles > 0:
            out.append(TodaySensor(controller, key, "manutenzione", "manutenzione_pct", None, PERCENTAGE, 0))
    return out


def binary_sensors(controller: ElettroController) -> list[BinarySensorEntity]:
    return [RunningSensor(controller, key) for key in controller.machines]


def buttons(controller: ElettroController) -> list[ButtonEntity]:
    out: list[ButtonEntity] = []
    for key, machine in controller.machines.items():
        if machine.profile.has_finished:
            out.append(ActionButton(controller, key, "svuotata", "acknowledge"))
        if machine.cfg.maint_cycles > 0:
            out.append(ActionButton(controller, key, "manutenzione_fatta", "reset_maintenance"))
    return out


class StateSensor(ElettroEntity, SensorEntity):
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = list(STATES)
    _unrecorded_attributes = _VOLATILE

    def __init__(self, controller: ElettroController, key: str) -> None:
        super().__init__(controller, key, "stato", "stato")

    @property
    def native_value(self) -> str:
        return self.machine.state

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return self.controller.snapshot(self.key)

    @property
    def icon(self) -> str:
        return self.machine.profile.icon


class TodaySensor(ElettroEntity, SensorEntity):
    """Un valore tratto dalle statistiche di oggi (o dalla manutenzione)."""

    def __init__(self, controller: ElettroController, key: str, suffix: str, field: str, device_class, unit, precision: int) -> None:
        super().__init__(controller, key, suffix, suffix)
        self._field = field
        self._attr_device_class = device_class
        self._attr_native_unit_of_measurement = unit
        self._attr_suggested_display_precision = precision
        if device_class == SensorDeviceClass.ENERGY or suffix == "oggi_cicli":
            self._attr_state_class = SensorStateClass.TOTAL_INCREASING   # riparte da zero a mezzanotte

    @property
    def native_value(self) -> float | int | None:
        v = self.controller.snapshot(self.key).get(self._field)
        if v is None:
            return None
        return round(v, 3) if isinstance(v, float) else v


class RunningSensor(ElettroEntity, BinarySensorEntity):
    _attr_device_class = BinarySensorDeviceClass.RUNNING

    def __init__(self, controller: ElettroController, key: str) -> None:
        super().__init__(controller, key, "in_funzione", "in_funzione")

    @property
    def is_on(self) -> bool:
        return self.machine.running


class ActionButton(ElettroEntity, ButtonEntity):
    def __init__(self, controller: ElettroController, key: str, suffix: str, action: str) -> None:
        super().__init__(controller, key, suffix, suffix)
        self._action = action

    async def async_press(self) -> None:
        self.controller.action(self.key, self._action)
