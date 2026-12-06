"""Comandi per la scheda ``luci-natale-card``: ``home_hubcasale/natale/info|update|action``.

Si registrano una volta sola all'avvio dell'integrazione; se il modulo è spento rispondono «non_attivo».
"""
from __future__ import annotations

from typing import TYPE_CHECKING, Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from ...const import DOMAIN
from .const import KEY
from .engine import ZONES

if TYPE_CHECKING:
    from . import NataleModule

PREFIX = f"{DOMAIN}/{KEY}"


def _module(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> NataleModule | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        hub = getattr(entry, "runtime_data", None)
        module = hub.module(KEY) if hub is not None and hasattr(hub, "module") else None
        if module is not None:
            return module  # type: ignore[return-value]
    connection.send_error(msg["id"], "non_attivo", "Il modulo Luci di Natale di Home Hubcasale non è acceso")
    return None


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/info"})
@callback
def ws_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], module.card_info())


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{PREFIX}/update",
        vol.Optional("enabled"): bool,
        vol.Optional("start"): str,
        vol.Optional("end"): str,
        vol.Optional("zones"): dict,
    }
)
@websocket_api.require_admin
@callback
def ws_update(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Salva le preferenze: quello che non è valido viene scartato e la risposta dice cosa è rimasto."""
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], module.update(msg))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{PREFIX}/action",
        vol.Required("action"): vol.In(["on", "off"]),
        vol.Optional("zone"): vol.In(list(ZONES)),
    }
)
@callback
def ws_action(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Accende o spegne adesso le luci di una zona, o tutte se non se ne dice una."""
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], {"ok": module.controller.action(msg["action"], msg.get("zone"))})


COMMANDS = (ws_info, ws_update, ws_action)
