"""Il cuore di Home Hubcasale: avvia i moduli accesi, uno per volta e isolati fra loro."""
from __future__ import annotations

from collections.abc import Callable, Iterable
from dataclasses import dataclass
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import CONF_MODULES, STATUS_ERROR, STATUS_OFF, STATUS_OK
from .modules import Module, ModuleInfo, catalog

_LOGGER = logging.getLogger(__name__)


@dataclass
class ModuleState:
    info: ModuleInfo
    status: str = STATUS_OFF
    error: str | None = None
    module: Module | None = None


def enabled_keys(options: dict[str, Any], modules: Iterable[ModuleInfo]) -> set[str]:
    """Moduli da avviare: quelli scelti nelle opzioni più quelli sempre accesi (solo se disponibili)."""
    chosen = set(options.get(CONF_MODULES) or [])
    return {info.key for info in modules if info.available and (info.always_on or info.key in chosen)}


class Hub:
    """Tiene i moduli della voce di configurazione e il loro stato."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, modules: Iterable[ModuleInfo] | None = None) -> None:
        self.hass = hass
        self.entry = entry
        self.states: dict[str, ModuleState] = {info.key: ModuleState(info) for info in (modules if modules is not None else catalog())}
        self._listeners: list[Callable[[], None]] = []
        #: sotto-voci con cui la voce è partita (se cambiano, la voce si ricarica)
        self.subentries_seen: dict[str, Any] | None = None
        #: il flusso delle opzioni chiede di ricaricare la voce al prossimo aggiornamento
        self.reload_requested = False

    # --- avvio e arresto ---------------------------------------------------------------

    async def async_start(self) -> None:
        """Avvia i moduli accesi. Un modulo che va in errore resta in errore, gli altri partono lo stesso."""
        wanted = enabled_keys(self.entry.options, (s.info for s in self.states.values()))
        for state in self.states.values():
            if state.info.key not in wanted or state.info.factory is None:
                continue
            module: Module | None = None
            try:
                module = state.info.factory(self.hass, self.entry, self, state.info)
                await module.async_setup()
            except Exception as err:  # noqa: BLE001 - un modulo rotto non deve fermare gli altri
                _LOGGER.exception("Modulo %s non avviato", state.info.key)
                state.status, state.error = STATUS_ERROR, _describe(err)
                if module is not None:
                    try:
                        await module.async_unload()  # libera quello che aveva già preparato
                    except Exception:  # noqa: BLE001
                        _LOGGER.debug("Chiusura del modulo %s dopo l'errore non riuscita", state.info.key, exc_info=True)
                continue
            state.module, state.status, state.error = module, STATUS_OK, None

    async def async_stop(self) -> None:
        for state in reversed(list(self.states.values())):
            if state.module is None:
                continue
            try:
                await state.module.async_unload()
            except Exception:  # noqa: BLE001
                _LOGGER.exception("Errore chiudendo il modulo %s", state.info.key)
            state.module = None
            state.status = STATUS_OFF

    # --- piattaforme ----------------------------------------------------------------------

    def module(self, key: str) -> Module | None:
        """Il modulo avviato con questa chiave (None se è spento o in errore)."""
        state = self.states.get(key)
        return state.module if state is not None and state.status == STATUS_OK else None

    @property
    def running(self) -> list[Module]:
        return [s.module for s in self.states.values() if s.module is not None and s.status == STATUS_OK]

    def platforms(self) -> list[Platform]:
        """Piattaforme da caricare: quelle usate dai moduli avviati (sempre nello stesso ordine)."""
        used = {p for module in self.running for p in module.platforms}
        return sorted(used, key=lambda p: p.value)

    async def async_setup_platform(self, platform: Platform, async_add_entities: AddEntitiesCallback) -> None:
        """Ogni modulo crea le sue entità; se uno fallisce, gli altri continuano."""
        for module in self.running:
            if platform not in module.platforms:
                continue
            try:
                await module.async_setup_platform(platform, async_add_entities)
            except Exception as err:  # noqa: BLE001
                _LOGGER.exception("Modulo %s: entità %s non create", module.info.key, platform.value)
                self.mark_error(module.info.key, err)

    # --- stato ------------------------------------------------------------------------------

    @callback
    def mark_error(self, key: str, err: BaseException | str) -> None:
        state = self.states[key]
        state.status, state.error = STATUS_ERROR, err if isinstance(err, str) else _describe(err)
        self.async_notify()

    @callback
    def async_add_listener(self, listener: Callable[[], None]) -> Callable[[], None]:
        self._listeners.append(listener)
        return lambda: self._listeners.remove(listener)

    @callback
    def async_notify(self) -> None:
        for listener in list(self._listeners):
            listener()

    def info(self) -> list[dict[str, Any]]:
        """Riepilogo per il pannello e per il sensore di sistema."""
        chosen = set(self.entry.options.get(CONF_MODULES) or [])
        return [
            {
                "key": s.info.key,
                "name": s.info.name,
                "icon": s.info.icon,
                "description": s.info.description,
                "available": s.info.available,
                "selectable": s.info.selectable,
                "always_on": s.info.always_on,
                "enabled": s.info.always_on or s.info.key in chosen,
                "status": s.status,
                "error": s.error,
                "external": self._external(s.info.external),
            }
            for s in self.states.values()
        ]

    def _external(self, domain: str | None) -> dict[str, Any] | None:
        """Stato di un'integrazione esterna: installata, voce, stato della voce (loaded, setup_retry, ...), disattivata."""
        if domain is None:
            return None
        entries = self.hass.config_entries.async_entries(domain)
        entry = entries[0] if entries else None
        return {
            "domain": domain,
            "installed": entry is not None,
            "title": entry.title if entry else None,
            "state": entry.state.value if entry else None,
            "disabled": bool(entry and entry.disabled_by),
        }


def _describe(err: BaseException) -> str:
    text = str(err).strip()
    return f"{type(err).__name__}: {text}" if text else type(err).__name__
