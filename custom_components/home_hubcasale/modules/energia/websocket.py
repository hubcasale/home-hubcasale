"""Comandi per la scheda ``consumi-elettrici-card``: ``home_hubcasale/energia/info|stats``.

Sono gli stessi di Consumi elettrici (``consumi_elettrici/...``) con un altro nome. Se il modulo è spento rispondono «non_attivo».
"""
from __future__ import annotations

from typing import TYPE_CHECKING, Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from ...const import DOMAIN
from .const import KEY

if TYPE_CHECKING:
    from . import EnergiaModule

PREFIX = f"{DOMAIN}/{KEY}"


def _module(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> EnergiaModule | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        hub = getattr(entry, "runtime_data", None)
        module = hub.module(KEY) if hub is not None and hasattr(hub, "module") else None
        if module is not None:
            return module  # type: ignore[return-value]
    connection.send_error(msg["id"], "non_attivo", "Il modulo Energia di Home Hubcasale non è acceso")
    return None


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/info", vol.Optional("entry_id"): str})
@callback
def ws_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    data = module.controller.info()
    data["version"] = hass.data[DOMAIN].get("version", "0")
    data["meter"]["entities"] = module.entities_of(data["meter"]["key"])
    for item in data["consumers"]:
        item["entities"] = module.entities_of(item["key"])
    connection.send_result(msg["id"], data)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{PREFIX}/stats",
        vol.Optional("entry_id"): str,
        vol.Optional("granularity", default="day"): vol.In(["day", "month"]),
        vol.Optional("count", default=30): vol.All(int, vol.Range(min=1, max=400)),
    }
)
@callback
def ws_stats(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], module.controller.stats(msg["granularity"], msg["count"]))


COMMANDS = (ws_info, ws_stats)
