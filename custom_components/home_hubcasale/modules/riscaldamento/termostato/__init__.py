"""Termostato riscaldamento: modalità manuale, timer e programma settimanale per un termostato esistente, con scheda e preferenze."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from ..part import controllers
from ..partenza import AFTERS
from .const import CONF_AWAY, CONF_CLIMATE, CONF_GUESTS, CONF_TEMP, DOMAIN
from .controller import TermoController, TimerError, sources_of
from .logic import MODE_OFF, MODES, Settings
from .schedule import Schedule
from .pannello import PanelScheduleError

ENTITY_KEYS = {
    "sensor": ["modo", "prossimo_evento"],
    "binary_sensor": ["assenza_attiva", "sta_scaldando"],
    "switch": ["programmazione"],
}
SETTABLE_MODES = ["programma", "manuale", "spento"]


# ---------------------------------------------------------------------- comandi per la scheda
def _entities_of(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, str]:
    reg = er.async_get(hass)
    out: dict[str, str] = {}
    for domain, keys in ENTITY_KEYS.items():
        for key in keys:
            eid = reg.async_get_entity_id(domain, DOMAIN, f"{entry.entry_id}_{key}")
            if eid:
                out[key] = eid
    return out


def _controller(hass: HomeAssistant, entry_id: str | None) -> TermoController | None:
    found: dict[str, TermoController] = {k: v for k, v in controllers(hass).items() if isinstance(v, TermoController)}
    if entry_id:
        return found.get(entry_id)
    return next(iter(found.values()), None)


def _missing(connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    connection.send_error(msg["id"], "not_found", "Nessun termostato configurato")


@websocket_api.websocket_command({vol.Required("type"): "termostato_riscaldamento/info", vol.Optional("entry_id"): str})
@callback
def ws_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    c = _controller(hass, msg.get("entry_id"))
    if c is None:
        _missing(connection, msg)
        return
    data = c.info()
    data["entities"] = _entities_of(hass, c.entry)
    connection.send_result(msg["id"], data)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "termostato_riscaldamento/update",
        vol.Optional("entry_id"): str,
        vol.Optional("settings"): dict,
        vol.Optional("sources"): dict,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_update(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    c = _controller(hass, msg.get("entry_id"))
    if c is None:
        _missing(connection, msg)
        return
    entry = c.entry
    options = entry.options
    data = entry.data
    if "settings" in msg:
        merged = {**Settings.from_dict(entry.options).to_dict(), **msg["settings"]}
        options = Settings.from_dict(merged).to_dict()
    if "sources" in msg:
        src = msg["sources"]
        new = dict(entry.data)
        if CONF_CLIMATE in src and not src[CONF_CLIMATE]:
            connection.send_error(msg["id"], "invalid", "Il termostato è obbligatorio")
            return
        for key in (CONF_CLIMATE, CONF_TEMP, CONF_AWAY, CONF_GUESTS):
            if key in src:
                if src[key]:
                    new[key] = src[key]
                elif key != CONF_CLIMATE:
                    new.pop(key, None)
        data = new
    entry.save(dict(data), dict(options))
    connection.send_result(msg["id"], {"settings": Settings.from_dict(options).to_dict()})


@websocket_api.websocket_command(
    {vol.Required("type"): "termostato_riscaldamento/schedule", vol.Optional("entry_id"): str, vol.Required("schedule"): dict}
)
@callback
def ws_schedule(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Salva il programma settimanale (fasce e attivazione); i dati non validi si scartano."""
    c = _controller(hass, msg.get("entry_id"))
    if c is None:
        _missing(connection, msg)
        return
    try:
        c.set_schedule(Schedule.from_dict(msg["schedule"]))
    except PanelScheduleError as err:          # col termostato a muro: al massimo 6 fasce per giorno
        connection.send_error(msg["id"], "troppe_fasce", str(err))
        return
    connection.send_result(msg["id"], {"schedule": c.schedule.to_dict()})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "termostato_riscaldamento/timer",
        vol.Optional("entry_id"): str,
        vol.Required("minutes"): vol.All(int, vol.Range(min=0, max=24 * 60)),
        vol.Optional("temperature"): vol.Coerce(float),
        vol.Optional("start"): vol.Any(None, vol.Match(r"^([01]\d|2[0-3]):[0-5]\d$")),
        vol.Optional("after"): vol.Any(None, vol.In(AFTERS)),
        # con 0 minuti: toglie solo una prenotazione, non ferma un timer che intanto è partito
        vol.Optional("only_booked"): bool,
    }
)
@websocket_api.async_response
async def ws_timer(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Scalda per il tempo indicato (alla temperatura scelta o a quella attuale); 0 annulla il timer.
    `start` («HH:MM», senza = adesso) e `after` (cosa fare alla fine) solo col termostato a muro aggiornato."""
    c = _controller(hass, msg.get("entry_id"))
    if c is None:
        _missing(connection, msg)
        return
    if msg["minutes"] == 0 and msg.get("only_booked") and (c.timer_info() or {}).get("running"):
        connection.send_error(msg["id"], "gia_partito", "Il timer è già partito: per fermarlo apri Timer e tocca «Ferma adesso».")
        return
    try:
        await c.async_timer(msg["minutes"], msg.get("temperature"), msg.get("start"), msg.get("after"))
    except TimerError as err:
        connection.send_error(msg["id"], "timer_non_impostato", str(err))
        return
    connection.send_result(msg["id"], {"timer_until": c.timer_until.isoformat() if c.timer_until else None, "timer": c.timer_info()})


@websocket_api.websocket_command(
    {vol.Required("type"): "termostato_riscaldamento/target", vol.Optional("entry_id"): str, vol.Required("temperature"): vol.Coerce(float)}
)
@callback
def ws_target(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Cambia l'obiettivo a mano (nei limiti delle preferenze); da Spento non fa niente."""
    c = _controller(hass, msg.get("entry_id"))
    if c is None:
        _missing(connection, msg)
        return
    if c.mode == MODE_OFF:
        # da Spento il + e il − non devono accendere niente: prima si sceglie Manuale
        connection.send_error(msg["id"], "spento", "Il termostato è spento: scegli prima Manuale per regolare la temperatura.")
        return
    connection.send_result(msg["id"], {"target": c.set_target(msg["temperature"])})


@websocket_api.websocket_command(
    {vol.Required("type"): "termostato_riscaldamento/mode", vol.Optional("entry_id"): str, vol.Required("mode"): vol.In(SETTABLE_MODES)}
)
@callback
def ws_mode(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Sceglie la modalità: programma, manuale o spento (il timer ha il suo comando)."""
    c = _controller(hass, msg.get("entry_id"))
    if c is None:
        _missing(connection, msg)
        return
    c.set_mode(msg["mode"])
    connection.send_result(msg["id"], {"mode": c.mode})


COMMANDS = (ws_info, ws_update, ws_schedule, ws_timer, ws_target, ws_mode)
