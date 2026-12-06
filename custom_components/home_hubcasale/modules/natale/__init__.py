"""Modulo «Luci di Natale»: accende e spegne da solo le luci scelte, negli orari scelti, in un periodo dell'anno.

- impostazioni (programma attivo, primo e ultimo giorno, e per ogni zona — interno, esterno — luci e prese e orari)
  nelle opzioni della voce, chiave ``natale``;
- lo stato voluto applicato per ultimo nel file ``.storage/home_hubcasale.natale``;
- entità: stato del programma, prossimo cambio, stato di ciascuna zona, interruttore «Programma»;
- comandi ``home_hubcasale/natale/info|update|action`` per la scheda ``luci-natale-card``.
"""
from __future__ import annotations

from typing import Any

from homeassistant.const import Platform
from homeassistant.core import callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from ...const import DOMAIN
from .. import Module
from .const import KEY
from .controller import NataleController
from .engine import Config
from .entities import ENTITY_KEYS, ZONE_OF, NextChangeSensor, ProgramSwitch, StatusSensor, ZoneStatusSensor, unique_id

#: campi che la scheda può cambiare
FIELDS = ("enabled", "start", "end", "zones")


class NataleModule(Module):
    platforms = (Platform.SENSOR, Platform.SWITCH)
    controller: NataleController

    async def async_setup(self) -> None:
        self.controller = NataleController(self.hass, self.entry.entry_id, lambda: self.options)
        await self.controller.async_start()

    async def async_setup_platform(self, platform: Platform, async_add_entities: AddEntitiesCallback) -> None:
        c = self.controller
        if platform == Platform.SENSOR:
            async_add_entities([StatusSensor(c), NextChangeSensor(c), *(ZoneStatusSensor(c, rest) for rest in ZONE_OF)])
        elif platform == Platform.SWITCH:
            async_add_entities([ProgramSwitch(c, self.set_enabled)])

    async def async_unload(self) -> None:
        if getattr(self, "controller", None) is not None:
            await self.controller.async_stop()

    # ------------------------------------------------------------------ impostazioni
    @callback
    def update(self, changes: dict[str, Any]) -> dict[str, Any]:
        """Dalla scheda: cambia i campi dati, ripulisce tutto e applica subito (la voce non si ricarica)."""
        merged = Config.from_dict(self.options).to_dict()
        for key, value in changes.items():
            if key in FIELDS and value is not None and key != "zones":
                merged[key] = value
        if isinstance(changes.get("zones"), dict):  # per zona e per campo: chi non è nominato resta com'è
            for zone, fields in changes["zones"].items():
                if zone in merged["zones"] and isinstance(fields, dict):
                    merged["zones"][zone].update({k: v for k, v in fields.items() if k in ("entities", "timers") and v is not None})
        self.set_options(Config.from_dict(merged).to_dict())
        self.controller.apply_options()
        return self.card_info()

    @callback
    def set_enabled(self, enabled: bool) -> None:
        self.update({"enabled": enabled})

    def card_info(self) -> dict[str, Any]:
        """Impostazioni, stato e entity_id delle entità del modulo, per la scheda."""
        reg = er.async_get(self.hass)
        data = self.controller.info()
        data["entity_ids"] = {
            rest: reg.async_get_entity_id(platform, DOMAIN, unique_id(self.entry.entry_id, rest)) for rest, platform in ENTITY_KEYS.items()
        }
        return data


__all__ = ["KEY", "NataleModule"]
