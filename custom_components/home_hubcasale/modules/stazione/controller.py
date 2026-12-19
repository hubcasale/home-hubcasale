"""Tiene i valori delle preferenze della stazione meteo: li legge dalle opzioni, li controlla e li salva."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_send

from .const import SIGNAL_UPDATE
from .engine import sanitize


class StazioneController:
    """``get_options`` legge le impostazioni del modulo, ``save_options`` le scrive nelle opzioni della voce."""

    def __init__(self, hass: HomeAssistant, entry_id: str, get_options: Callable[[], dict[str, Any]], save_options: Callable[[dict[str, Any]], None]) -> None:
        self.hass = hass
        self.entry_id = entry_id
        self._save_options = save_options
        self.values: dict[str, float | bool] = sanitize(get_options())

    @property
    def signal(self) -> str:
        return SIGNAL_UPDATE.format(self.entry_id)

    @callback
    def update(self, changes: dict[str, Any]) -> dict[str, float | bool]:
        """Applica le modifiche valide (le altre vengono scartate) e avvisa le entità solo se qualcosa è cambiato."""
        new = sanitize(self.values, changes)
        if new != self.values:
            self.values = new
            self._save_options(dict(new))
            async_dispatcher_send(self.hass, self.signal)
        return dict(self.values)
