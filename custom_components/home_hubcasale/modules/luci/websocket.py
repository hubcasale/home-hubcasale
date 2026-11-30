"""Comandi per la scheda ``luci-timer-card``: ``home_hubcasale/luci/info|update|action|stats``.

Sono gli stessi di luci-timer (``luci_timer/...``) con un altro nome. Si registrano una volta sola
all'avvio dell'integrazione; se il modulo Luci è spento rispondono «non_attivo».
"""
from __future__ import annotations

from typing import TYPE_CHECKING, Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from ...const import DOMAIN
from .const import KEY
from .engine import MAX_MINUTES

if TYPE_CHECKING:
    from . import LuciModule

PREFIX = f"{DOMAIN}/{KEY}"


def _module(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> LuciModule | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        hub = getattr(entry, "runtime_data", None)
        module = hub.module(KEY) if hub is not None and hasattr(hub, "module") else None
        if module is not None:
            return module  # type: ignore[return-value]
    connection.send_error(msg["id"], "non_attivo", "Il modulo Luci di Home Hubcasale non è acceso")
    return None


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/info", vol.Optional("entry_id"): str})
@callback
def ws_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    data = module.controller.info()
    per_light, general = module.entities_info()
    for light in data["lights"]:
        light["entities"] = per_light.get(light["key"], {})
    data["entities"] = general
    connection.send_result(msg["id"], data)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{PREFIX}/update", vol.Optional("entry_id"): str, vol.Optional("enabled"): bool, vol.Optional("lights"): list}
)
@websocket_api.require_admin
@callback
def ws_update(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Salva l'interruttore generale e/o l'elenco completo delle luci."""
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], module.update(msg.get("enabled"), msg.get("lights")))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{PREFIX}/action",
        vol.Optional("entry_id"): str,
        vol.Required("entity"): str,
        vol.Required("action"): vol.In(["extend", "hold", "release", "start", "off_now", "on", "cancel"]),
        vol.Optional("minutes", default=5): vol.All(int, vol.Range(min=1, max=MAX_MINUTES)),
    }
)
@callback
def ws_action(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], {"ok": module.controller.action(msg["entity"], msg["action"], msg.get("minutes"))})


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/stats", vol.Optional("entry_id"): str})
@callback
def ws_stats(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], module.controller.stats())


COMMANDS = (ws_info, ws_update, ws_action, ws_stats)
