"""Comandi per la scheda ``elettrodomestici-card``: ``home_hubcasale/elettrodomestici/info|update|action|stats|import_history``.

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
from .engine import ENTITY_RE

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


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/info", vol.Optional("entry_id"): str})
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
        vol.Optional("entry_id"): str,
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
        vol.Optional("entry_id"): str,
        vol.Required("key"): str,
        vol.Required("action"): vol.In(["acknowledge", "reset_maintenance", "auto_on", "auto_off"]),
    }
)
@callback
def ws_action(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], {"ok": module.controller.action(msg["key"], msg["action"])})


@websocket_api.websocket_command({vol.Required("type"): f"{PREFIX}/stats", vol.Optional("entry_id"): str, vol.Optional("key"): str})
@callback
def ws_stats(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (module := _module(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], module.controller.stats(msg.get("key")))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{PREFIX}/import_history",
        vol.Optional("entry_id"): str,
        vol.Required("key"): str,
        vol.Optional("energy_entity"): str,
        vol.Optional("counter_entity"): str,
        vol.Optional("status_entity"): str,
        vol.Optional("days", default=730): vol.All(int, vol.Range(min=1, max=3650)),
        vol.Optional("price"): vol.All(vol.Coerce(float), vol.Range(min=0, max=10)),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_import(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Importa nelle statistiche lo storico di un vecchio pacchetto (energia, cicli, funzionamento)."""
    if (module := _module(hass, connection, msg)) is None:
        return

    def _ent(name: str) -> str | None:
        v = (msg.get(name) or "").strip()
        return v if ENTITY_RE.match(v) else None

    try:
        result = await module.controller.async_import_history(
            msg["key"], _ent("energy_entity"), _ent("counter_entity"), _ent("status_entity"), msg["days"], msg.get("price")
        )
    except ValueError as err:
        connection.send_error(msg["id"], "not_found", str(err))
        return
    connection.send_result(msg["id"], result)


COMMANDS = (ws_info, ws_update, ws_action, ws_stats, ws_import)
