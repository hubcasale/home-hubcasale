"""Casa: persone, finestre e avvisi del modulo Riscaldamento. I comandi per la finestra «Preferenze impianto»."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .controller import DATA_CASA, CasaController
from .logic import Settings


def _controller(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> CasaController | None:
    c = hass.data.get(DATA_CASA)
    if c is None:
        connection.send_error(msg["id"], "not_found", "Il modulo Riscaldamento non è avviato")
    return c


@websocket_api.websocket_command({vol.Required("type"): "riscaldamento_casa/info"})
@callback
def ws_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    c = _controller(hass, connection, msg)
    if c is not None:
        connection.send_result(msg["id"], c.info())


@websocket_api.websocket_command({vol.Required("type"): "riscaldamento_casa/update", vol.Required("settings"): dict})
@websocket_api.require_admin
@callback
def ws_update(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Cambia solo le preferenze mandate; le altre restano."""
    c = _controller(hass, connection, msg)
    if c is not None:
        c.update_settings(Settings.from_dict({**c.settings.to_dict(), **msg["settings"]}))
        connection.send_result(msg["id"], c.info())


@websocket_api.websocket_command({vol.Required("type"): "riscaldamento_casa/guests", vol.Required("on"): bool})
@callback
def ws_guests(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    c = _controller(hass, connection, msg)
    if c is not None:
        c.set_guests(msg["on"])
        connection.send_result(msg["id"], c.info())


@websocket_api.websocket_command({vol.Required("type"): "riscaldamento_casa/test"})
@websocket_api.require_admin
@callback
def ws_test(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    c = _controller(hass, connection, msg)
    if c is not None:
        connection.send_result(msg["id"], {"telefoni": c.test_alert()})


@websocket_api.websocket_command({vol.Required("type"): "riscaldamento_casa/link"})
@websocket_api.require_admin
@callback
def ws_link(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Termostato e stufa usano «Nessuno in casa» come sensore di casa vuota (la voce si ricarica)."""
    c = _controller(hass, connection, msg)
    if c is not None:
        connection.send_result(msg["id"], {"collegati": c.link()})


COMMANDS = (ws_info, ws_update, ws_guests, ws_test, ws_link)
