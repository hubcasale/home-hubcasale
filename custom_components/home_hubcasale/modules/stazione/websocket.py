"""Comandi per la scheda ``stazione-meteo-card``: ``home_hubcasale/stazione/info|update``.

Si registrano una volta sola all'avvio dell'integrazione; se il modulo è spento rispondono «non_attivo».
"""
from __future__ import annotations

from typing import TYPE_CHECKING, Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from ...const import DOMAIN
from .const import KEY

if TYPE_CHECKING:
    from . import StazioneModule

PREFIX = f"{DOMAIN}/{KEY}"


def _module(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> StazioneModule | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        hub = getattr(entry, "runtime_data", None)
        module = hub.module(KEY) if hub is not None and hasattr(hub, "module") else None
        if module is not None:
            return module  # type: ignore[return-value]
    connection.send_error(msg["id"], "non_attivo", "Il modulo Stazione meteo di Home Hubcasale non è acceso")
    return None


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/info"})
@callback
def ws_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], module.card_info())


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/update", vol.Required("values"): dict})
@websocket_api.require_admin
@callback
def ws_update(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Salva le preferenze: quello che non è valido viene scartato e la risposta dice cosa è rimasto."""
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], module.update(msg["values"]))


COMMANDS = (ws_info, ws_update)
