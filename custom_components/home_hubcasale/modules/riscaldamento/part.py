"""Una parte dell'impianto (stufa o termostato) vista come la vecchia voce di configurazione.

I controllori e le entità della stufa e del termostato arrivano da impianto-riscaldamento e usano della voce
solo ``entry_id``, ``title``, ``data`` (le entità collegate) e ``options`` (le preferenze). Qui sono:

- ``entry_id``: l'id della sotto-voce, uguale a quello della vecchia voce (quindi unique_id e riferimenti restano);
- ``data``: i dati della sotto-voce;
- ``options``: le preferenze della parte, nelle impostazioni del modulo.
"""
from __future__ import annotations

from collections.abc import Callable
from types import MappingProxyType
from typing import Any

from homeassistant.config_entries import ConfigSubentry
from homeassistant.core import HomeAssistant

from .const import DATA_KEY


class PartEntry:
    def __init__(
        self,
        subentry: ConfigSubentry,
        get_settings: Callable[[str], dict[str, Any]],
        save: Callable[[PartEntry, dict[str, Any], dict[str, Any]], None],
    ) -> None:
        self.entry_id = subentry.subentry_id
        self.title = subentry.title
        self.kind = subentry.subentry_type
        self._subentry = subentry
        self._get_settings = get_settings
        self._save = save

    @property
    def data(self) -> MappingProxyType[str, Any]:
        return self._subentry.data

    @property
    def options(self) -> MappingProxyType[str, Any]:
        return MappingProxyType(self._get_settings(self.entry_id))

    def save(self, data: dict[str, Any], options: dict[str, Any]) -> None:
        """Al posto di ``async_update_entry``: preferenze subito, entità collegate cambiate = si ricarica."""
        self._save(self, data, options)


def controllers(hass: HomeAssistant) -> dict[str, Any]:
    """Controllori delle parti avviate, per id della sotto-voce."""
    return hass.data.setdefault(DATA_KEY, {})
