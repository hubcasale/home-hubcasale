"""Modulo «Stazione meteo»: le preferenze della centralina dati meteo (SQM, vento, pubblicazione).

- i valori stanno nelle opzioni della voce, chiave ``stazione``, sempre controllati da ``engine.sanitize``;
- ogni valore è un'entità ``number`` o ``switch``: i flussi di Node-RED e le automazioni li leggono da lì;
- comandi ``home_hubcasale/stazione/info|update`` per la scheda ``stazione-meteo-card``.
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
from .controller import StazioneController
from .engine import SETTINGS, describe
from .entities import numbers, platform_of, switches, unique_id


class StazioneModule(Module):
    platforms = (Platform.NUMBER, Platform.SWITCH)
    controller: StazioneController

    async def async_setup(self) -> None:
        self.controller = StazioneController(self.hass, self.entry.entry_id, lambda: self.options, self.set_options)

    async def async_setup_platform(self, platform: Platform, async_add_entities: AddEntitiesCallback) -> None:
        if platform == Platform.NUMBER:
            async_add_entities(numbers(self.controller))
        elif platform == Platform.SWITCH:
            async_add_entities(switches(self.controller))

    # ------------------------------------------------------------------ impostazioni
    @callback
    def update(self, changes: dict[str, Any]) -> dict[str, Any]:
        """Dalla scheda: salva i valori validi e risponde con la descrizione aggiornata."""
        self.controller.update(changes)
        return self.card_info()

    def card_info(self) -> dict[str, Any]:
        """Gruppi, valori, limiti e entity_id di ogni preferenza, per la scheda."""
        reg = er.async_get(self.hass)
        data = describe(self.controller.values)
        data["entity_ids"] = {s.key: reg.async_get_entity_id(platform_of(s), DOMAIN, unique_id(self.entry.entry_id, s.key)) for s in SETTINGS}
        return data


__all__ = ["KEY", "StazioneModule"]
