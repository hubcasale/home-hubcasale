"""Avvisi importanti del modulo: un evento sul bus, che un'automazione manda ai telefoni scelti."""
from __future__ import annotations

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.start import async_at_started

from .partenza import EVENT_ALERT


@callback
def async_alert(hass: HomeAssistant, entry_id: str, title: str, message: str, tag: str) -> None:
    """Lancia l'evento; durante l'avvio di Home Assistant aspetta la fine, perche' prima le automazioni non ascoltano."""

    @callback
    def _fire(hass: HomeAssistant) -> None:
        hass.bus.async_fire(EVENT_ALERT, {"title": title, "message": message, "tag": tag, "entry_id": entry_id})

    async_at_started(hass, _fire)
