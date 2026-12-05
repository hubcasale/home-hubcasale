"""Modulo «Riscaldamento»: stufa a pellet e termostato ambiente (arriva dall'integrazione impianto-riscaldamento).

- ogni stufa e ogni termostato è una **sotto-voce** della voce di Home Hubcasale (tipo ``stufa`` o ``termostato``),
  con le entità collegate nei suoi dati (si cambiano con «Riconfigura»);
- le preferenze di ogni parte stanno nelle impostazioni del modulo (``riscaldamento.parti.<id>``) e si cambiano
  dalla scheda, che le applica subito;
- programmi, timer e conteggi nei file ``.storage/home_hubcasale.<id>``;
- entità, schede (``stufa-pellet-card``, ``termostato-card``), comandi per le schede (``stufa_pellet/...``,
  ``termostato_riscaldamento/...``) e servizi (``impianto_riscaldamento.avvia_timer|annulla_timer``) come prima.
"""
from __future__ import annotations

from typing import Any

from homeassistant.const import Platform
from homeassistant.core import callback
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .. import Module
from . import stufa as stufa_pkg
from . import termostato as termo_pkg
from .const import CONF_PARTS, KEY, KIND_STUFA, KIND_TERMOSTATO, KINDS
from .part import PartEntry, controllers
from .services import async_register_services, async_remove_services
from .stufa import binary_sensor as stufa_binary, sensor as stufa_sensor, switch as stufa_switch
from .stufa.controller import StufaController
from .stufa.logic import Settings as StufaSettings
from .termostato import binary_sensor as termo_binary, sensor as termo_sensor, switch as termo_switch
from .termostato.controller import TermoController
from .termostato.logic import Settings as TermoSettings

#: piattaforme di ogni tipo di parte
_PLATFORMS = {
    KIND_STUFA: {Platform.SENSOR: stufa_sensor, Platform.BINARY_SENSOR: stufa_binary, Platform.SWITCH: stufa_switch},
    KIND_TERMOSTATO: {Platform.SENSOR: termo_sensor, Platform.BINARY_SENSOR: termo_binary, Platform.SWITCH: termo_switch},
}
#: comandi per le schede (stessi nomi di prima)
COMMANDS = (*stufa_pkg.COMMANDS, *termo_pkg.COMMANDS)


class RiscaldamentoModule(Module):
    platforms = (Platform.BINARY_SENSOR, Platform.SENSOR, Platform.SWITCH)

    async def async_setup(self) -> None:
        self.parts: dict[str, PartEntry] = {}
        for sid, sub in self.entry.subentries.items():
            if sub.subentry_type not in KINDS:
                continue
            part = PartEntry(sub, self._settings_of, self._save)
            controller = (StufaController if sub.subentry_type == KIND_STUFA else TermoController)(self.hass, part)  # type: ignore[arg-type]
            await controller.async_start()
            controllers(self.hass)[sid] = controller
            self.parts[sid] = part
        async_register_services(self.hass)

    async def async_setup_platform(self, platform: Platform, async_add_entities: AddEntitiesCallback) -> None:
        for sid, part in self.parts.items():
            setup = _PLATFORMS[part.kind].get(platform)
            if setup is None:
                continue

            def _add(entities: Any, update_before_add: bool = False, *, _sid: str = sid) -> None:
                async_add_entities(entities, update_before_add, config_subentry_id=_sid)  # type: ignore[call-arg]

            await setup.async_setup_entry(self.hass, part, _add)  # type: ignore[arg-type]

    async def async_unload(self) -> None:
        async_remove_services(self.hass)
        store = controllers(self.hass)
        for sid in list(getattr(self, "parts", {})):
            controller = store.pop(sid, None)
            if controller is not None:
                await controller.async_stop()

    # ------------------------------------------------------------------ preferenze delle parti
    def _settings_of(self, sid: str) -> dict[str, Any]:
        return dict((self.options.get(CONF_PARTS) or {}).get(sid) or {})

    @callback
    def _save(self, part: PartEntry, data: dict[str, Any], settings: dict[str, Any]) -> None:
        """Dalla scheda: le preferenze si applicano subito; se cambiano le entità collegate la voce si ricarica."""
        options = self.options
        options[CONF_PARTS] = {**(options.get(CONF_PARTS) or {}), part.entry_id: settings}
        self.set_options(options)
        controller = controllers(self.hass).get(part.entry_id)
        if controller is not None:
            controller.update_settings((StufaSettings if part.kind == KIND_STUFA else TermoSettings).from_dict(settings))
        sub = self.entry.subentries.get(part.entry_id)
        if sub is not None and dict(sub.data) != data:
            # l'ascoltatore degli aggiornamenti vede la sotto-voce cambiata e ricarica la voce
            self.hass.config_entries.async_update_subentry(self.entry, sub, data=data)


__all__ = ["COMMANDS", "KEY", "RiscaldamentoModule"]
