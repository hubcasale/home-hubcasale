"""Comandi per la scheda ``elettrodomestici-card``: ``home_hubcasale/elettrodomestici/info|update|action|stats``.

Sono gli stessi dell'integrazione elettrodomestici (``elettrodomestici/...``) con un altro nome.
Se il modulo è spento rispondono «non_attivo».
"""
from __future__ import annotations

from typing import TYPE_CHECKING, Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from ...const import DOMAIN
from .const import KEY

if TYPE_CHECKING:
    from . import ElettrodomesticiModule

PREFIX = f"{DOMAIN}/{KEY}"


def _module(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> ElettrodomesticiModule | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        hub = getattr(entry, "runtime_data", None)
        module = hub.module(KEY) if hub is not None and hasattr(hub, "module") else None
        if module is not None:
            return module  # type: ignore[return-value]
    connection.send_error(msg["id"], "non_attivo", "Il modulo Elettrodomestici di Home Hubcasale non è acceso")
    return None


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/info"})
@callback
def ws_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    data = module.controller.info()
    for item in data["appliances"]:
        item["entities"] = module.entities_of(item["key"])
    connection.send_result(msg["id"], data)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{PREFIX}/update",
        vol.Optional("appliances"): list,
        vol.Optional("price_kwh"): vol.All(vol.Coerce(float), vol.Range(min=0, max=10)),
        vol.Optional("price_entity"): str,
        vol.Optional("notify_services"): [str],
    }
)
@websocket_api.require_admin
@callback
def ws_update(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], module.update(msg))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{PREFIX}/action",
        vol.Required("key"): str,
        vol.Required("action"): vol.In(["acknowledge", "reset_maintenance", "auto_on", "auto_off"]),
    }
)
@callback
def ws_action(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], {"ok": module.controller.action(msg["key"], msg["action"])})


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/stats", vol.Optional("key"): str})
@callback
def ws_stats(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], module.controller.stats(msg.get("key")))


COMMANDS = (ws_info, ws_update, ws_action, ws_stats)
