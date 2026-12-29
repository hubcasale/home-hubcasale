"""Home Hubcasale: un'unica integrazione per la casa, fatta di moduli che si accendono e si spengono.

Questa voce avvia i moduli accesi (vedi ``hub.py`` e ``modules/``), serve i file
del frontend (caricatore delle schede e pannello) e registra i comandi websocket
usati dal pannello.
"""
from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any

import voluptuous as vol

from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.helpers import config_validation as cv, entity_registry as er
from homeassistant.helpers.typing import ConfigType

from .const import (
    CONF_MODULES,
    DOMAIN,
    FRONTEND_DIR,
    LOADER_FILE,
    PANEL_ELEMENT,
    PANEL_FILE,
    PANEL_URL_PATH,
    STATIC_URL,
    TITLE,
)
from . import sensori
from .hub import Hub
from .modules import selectable_keys
from .modules.elettrodomestici import websocket as elettro_websocket
from .modules.energia import websocket as energia_websocket
from .modules.luci import websocket as luci_websocket
from .modules.natale import websocket as natale_websocket
from .modules.stazione import websocket as stazione_websocket
from .modules.riscaldamento import COMMANDS as riscaldamento_commands

_LOGGER = logging.getLogger(__name__)
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type HubConfigEntry = ConfigEntry[Hub]


def _version() -> str:
    try:
        return json.loads((Path(__file__).parent / "manifest.json").read_text())["version"]
    except (OSError, ValueError, KeyError):
        return "0"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Una volta sola: file del frontend e comandi websocket."""
    version = await hass.async_add_executor_job(_version)
    hass.data[DOMAIN] = {"version": version}
    folder = Path(__file__).parent / FRONTEND_DIR
    if await hass.async_add_executor_job((folder / LOADER_FILE).is_file):
        await hass.http.async_register_static_paths([StaticPathConfig(STATIC_URL, str(folder), cache_headers=False)])
        hass.data[DOMAIN]["frontend"] = True
    else:
        _LOGGER.warning("Frontend non trovato in %s: costruiscilo con npm run build", folder)
    websocket_api.async_register_command(hass, ws_info)
    websocket_api.async_register_command(hass, ws_set_modules)
    for command in (*luci_websocket.COMMANDS, *natale_websocket.COMMANDS, *stazione_websocket.COMMANDS, *elettro_websocket.COMMANDS, *energia_websocket.COMMANDS, *riscaldamento_commands):
        websocket_api.async_register_command(hass, command)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: HubConfigEntry) -> bool:
    # l'elenco dei sensori nasce da quelli già in uso (prima di tutto: qui non c'è ancora chi ascolta e ricarica)
    stored = entry.options.get(sensori.KEY)
    if (listed := sensori.fill(stored, sensori.uses(entry.options, entry.subentries.values()))) != stored:
        hass.config_entries.async_update_entry(entry, options={**entry.options, sensori.KEY: listed})
    hub = Hub(hass, entry)
    entry.runtime_data = hub
    await hub.async_start()
    hass.data[DOMAIN]["platforms"] = platforms = hub.platforms()
    await hass.config_entries.async_forward_entry_setups(entry, platforms)
    _add_loader(hass, hub)
    await _register_panel(hass)
    hub.subentries_seen = _subentries(entry)
    entry.async_on_unload(entry.add_update_listener(_async_entry_updated))
    entry.async_on_unload(hass.bus.async_listen(er.EVENT_ENTITY_REGISTRY_UPDATED, _follow_renames(hass, entry)))
    return True


def _follow_renames(hass: HomeAssistant, entry: ConfigEntry) -> Any:
    @callback
    def _renamed(event: Event[Any]) -> None:
        """Un sensore dell'elenco ha cambiato nome in Home Assistant: l'elenco lo segue."""
        old, new = event.data.get("old_entity_id"), event.data.get("entity_id")
        stored = entry.options.get(sensori.KEY)
        if old and new and (listed := sensori.renamed(stored, old, new)) != stored:
            hass.config_entries.async_update_entry(entry, options={**entry.options, sensori.KEY: listed})

    return _renamed


def _subentries(entry: ConfigEntry) -> dict[str, tuple[str, str, dict[str, Any]]]:
    return {sid: (sub.subentry_type, sub.title, dict(sub.data)) for sid, sub in entry.subentries.items()}


async def _async_entry_updated(hass: HomeAssistant, entry: HubConfigEntry) -> None:
    """Si ricarica la voce se l'ha chiesto il flusso delle opzioni o se sono cambiate le sotto-voci (es. un consumatore).

    Le opzioni cambiate dai moduli stessi (es. la durata di una luce) non ricaricano: il modulo le applica da sé."""
    hub = getattr(entry, "runtime_data", None)
    if hub is None:
        return
    if hub.reload_requested or _subentries(entry) != hub.subentries_seen:
        hub.reload_requested = False
        hass.config_entries.async_schedule_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: HubConfigEntry) -> bool:
    ok = await hass.config_entries.async_unload_platforms(entry, hass.data[DOMAIN].get("platforms", []))
    if ok:
        await entry.runtime_data.async_stop()
        _remove_loader(hass)
        frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)
    return ok


def loader_url(version: str, modules: list[str]) -> str:
    """Indirizzo del caricatore: la versione (per la cache) e i moduli accesi, che decidono quali schede registrare."""
    return f"{STATIC_URL}/{LOADER_FILE}?v={version}&m={','.join(modules)}"


@callback
def _add_loader(hass: HomeAssistant, hub: Hub) -> None:
    """Il caricatore delle schede in ogni pagina. Le pagine già aperte lo vedono dopo averle ricaricate."""
    data = hass.data[DOMAIN]
    if not data.get("frontend"):
        return
    _remove_loader(hass)
    data["loader_url"] = url = loader_url(data["version"], [module.info.key for module in hub.running])
    frontend.add_extra_js_url(hass, url)


@callback
def _remove_loader(hass: HomeAssistant) -> None:
    if url := hass.data[DOMAIN].pop("loader_url", None):
        frontend.remove_extra_js_url(hass, url)


async def _register_panel(hass: HomeAssistant) -> None:
    """Pannello «Home Hubcasale» nella barra laterale (solo amministratori): moduli e preferenze."""
    if PANEL_URL_PATH in hass.data.get(frontend.DATA_PANELS, {}):
        return
    if not await hass.async_add_executor_job((Path(__file__).parent / FRONTEND_DIR / PANEL_FILE).is_file):
        return
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL_PATH,
        webcomponent_name=PANEL_ELEMENT,
        sidebar_title=TITLE,
        sidebar_icon="mdi:home-heart",
        module_url=f"{STATIC_URL}/{PANEL_FILE}?v={hass.data[DOMAIN]['version']}",
        require_admin=True,
        config={},
    )


@callback
def _entry(hass: HomeAssistant) -> HubConfigEntry | None:
    entries = hass.config_entries.async_entries(DOMAIN)
    return entries[0] if entries else None


def _info(hass: HomeAssistant, entry: HubConfigEntry) -> dict[str, Any]:
    loaded = entry.state is ConfigEntryState.LOADED
    return {
        "version": hass.data[DOMAIN]["version"],
        "entry_id": entry.entry_id,
        "loaded": loaded,
        "sensori": sensori.clean(entry.options.get(sensori.KEY)),
        "modules": entry.runtime_data.info() if loaded else [],
    }


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/info"})
@websocket_api.async_response
async def ws_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    entry = _entry(hass)
    if entry is None:
        connection.send_error(msg["id"], "not_found", "Home Hubcasale non è configurata")
        return
    connection.send_result(msg["id"], _info(hass, entry))


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/set_modules", vol.Required("modules"): [str]}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_set_modules(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Accende/spegne i moduli dal pannello: salva le opzioni e ricarica la voce."""
    entry = _entry(hass)
    if entry is None:
        connection.send_error(msg["id"], "not_found", "Home Hubcasale non è configurata")
        return
    allowed = selectable_keys()
    unknown = [key for key in msg["modules"] if key not in allowed]
    if unknown:
        connection.send_error(msg["id"], "invalid_format", f"Moduli sconosciuti: {', '.join(unknown)}")
        return
    modules = [key for key in allowed if key in msg["modules"]]
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_MODULES: modules})
    await hass.config_entries.async_reload(entry.entry_id)
    connection.send_result(msg["id"], _info(hass, entry))
