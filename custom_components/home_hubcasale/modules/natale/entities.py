"""Entità del modulo Luci di Natale: stato del programma, prossimo cambio e interruttore del programma."""
from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.components.switch import SwitchEntity
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from ...const import DOMAIN
from .const import KEY, TITLE
from .controller import NataleController
from .engine import STATUSES, ZONES, format_md, overall

#: parte finale degli unique_id, con la piattaforma di ciascuna entità
ENTITY_KEYS = {
    "stato": "sensor",
    "prossimo_cambio": "sensor",
    "stato_interno": "sensor",
    "stato_esterno": "sensor",
    "programma": "switch",
}
#: la zona di ciascun sensore di stato per zona
ZONE_OF = {"stato_interno": "indoor", "stato_esterno": "outdoor"}


def unique_id(entry_id: str, rest: str) -> str:
    return f"{entry_id}_{KEY}_{rest}"


def device_identifier(entry_id: str) -> str:
    return f"{entry_id}_{KEY}"


def device(controller: NataleController) -> DeviceInfo:
    return DeviceInfo(identifiers={(DOMAIN, device_identifier(controller.entry_id))}, name=TITLE, manufacturer="Home Hubcasale", model=TITLE)


class NataleEntity:
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, controller: NataleController, rest: str) -> None:
        self.controller = controller
        self._attr_unique_id = unique_id(controller.entry_id, rest)
        self._attr_translation_key = f"{KEY}_{rest}"
        self._attr_device_info = device(controller)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, self.controller.signal, self._refresh))  # type: ignore[attr-defined]

    @callback
    def _refresh(self) -> None:
        self.async_write_ha_state()  # type: ignore[attr-defined]


class StatusSensor(NataleEntity, SensorEntity):
    """Programma spento, fuori periodo, in attesa del prossimo orario oppure dentro un orario."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATUSES
    _attr_icon = "mdi:pine-tree"

    def __init__(self, controller: NataleController) -> None:
        super().__init__(controller, "stato")

    @property
    def native_value(self) -> str:
        return self.controller.status

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        c = self.controller
        cfg = c.config
        p = overall(cfg, c.plans)[1]
        return {
            "luci": cfg.all_entities(),
            "dal": format_md(cfg.start),
            "al": format_md(cfg.end),
            "prossima_azione": None if p.next_on is None else ("accensione" if p.next_on else "spegnimento"),
            **{_zone_attrs_key(key): _zone_attrs(c, key) for key in ZONES},
        }


_ZONE_NAMES = {"indoor": "interno", "outdoor": "esterno"}


def _zone_attrs_key(key: str) -> str:
    return _ZONE_NAMES[key]


def _zone_attrs(controller: NataleController, key: str) -> dict[str, Any]:
    zone, p = controller.config.zone(key), controller.plans[key]
    return {
        "stato": controller.zone_status(key),
        "luci": list(zone.entities),
        "orari": [slot.to_dict() for slot in zone.slots],
        "prossimo_cambio": p.next_time.isoformat() if p.next_time else None,
        "prossima_azione": None if p.next_on is None else ("accensione" if p.next_on else "spegnimento"),
    }


class ZoneStatusSensor(NataleEntity, SensorEntity):
    """Come lo stato del programma, ma per una zona sola: luci di dentro o luci di fuori."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATUSES

    def __init__(self, controller: NataleController, rest: str) -> None:
        super().__init__(controller, rest)
        self._zone = ZONE_OF[rest]
        self._attr_icon = "mdi:home-lightbulb" if self._zone == "indoor" else "mdi:tree"

    @property
    def native_value(self) -> str:
        return self.controller.zone_status(self._zone)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return _zone_attrs(self.controller, self._zone)


class NextChangeSensor(NataleEntity, SensorEntity):
    """Quando il programma accenderà o spegnerà le luci la prossima volta."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_icon = "mdi:calendar-clock"

    def __init__(self, controller: NataleController) -> None:
        super().__init__(controller, "prossimo_cambio")

    @property
    def native_value(self) -> datetime | None:
        return overall(self.controller.config, self.controller.plans)[1].next_time if self.controller.config.enabled else None


class ProgramSwitch(NataleEntity, SwitchEntity):
    """Programma attivo: spento, le luci non si accendono e non si spengono più da sole."""

    _attr_icon = "mdi:calendar-check"

    def __init__(self, controller: NataleController, set_enabled) -> None:
        super().__init__(controller, "programma")
        self._set_enabled = set_enabled

    @property
    def is_on(self) -> bool:
        return self.controller.config.enabled

    async def async_turn_on(self, **kwargs: Any) -> None:
        self._set_enabled(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        self._set_enabled(False)
