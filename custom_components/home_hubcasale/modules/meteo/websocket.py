"""Comandi per la scheda ``weather-hubcasale-card``: ``home_hubcasale/meteo/get_settings|set_settings``."""
from __future__ import annotations

from typing import TYPE_CHECKING, Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from ...const import DOMAIN
from . import KEY

if TYPE_CHECKING:
    from . import MeteoModule

PREFIX = f"{DOMAIN}/{KEY}"


def _module(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> MeteoModule | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        hub = getattr(entry, "runtime_data", None)
        module = hub.module(KEY) if hub is not None and hasattr(hub, "module") else None
        if module is not None:
            return module  # type: ignore[return-value]
    connection.send_error(msg["id"], "non_attivo", "Il modulo Meteo di Home Hubcasale non è acceso")
    return None


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/get_settings"})
@websocket_api.async_response
async def ws_get_settings(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], module.settings)


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/set_settings", vol.Required("settings"): dict})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_set_settings(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], await module.async_save_settings(msg["settings"]))


COMMANDS = (ws_get_settings, ws_set_settings)
