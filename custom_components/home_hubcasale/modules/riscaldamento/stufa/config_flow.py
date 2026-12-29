"""Configurazione guidata: sensori richiesti (le preferenze si cambiano dalla scheda)."""
from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import voluptuous as vol

from ....sensori import pick_selector
from .const import CONF_ENERGY, CONF_NAME, CONF_PLUG, CONF_POWER, CONF_SWITCH


def source_schema(options: Mapping[str, Any], current: Mapping[str, Any] | None = None, with_name: bool = False) -> vol.Schema:
    """`options`: quelle della voce (con l'elenco dei sensori); `current`: le entità già scelte, che si propongono sempre."""
    current = current or {}
    fields: dict[Any, Any] = {}
    if with_name:
        fields[vol.Required(CONF_NAME, default="Stufa a pellet")] = str
    fields[vol.Required(CONF_POWER)] = pick_selector(options, "power", current.get(CONF_POWER))
    fields[vol.Optional(CONF_SWITCH)] = pick_selector(options, "switch", current.get(CONF_SWITCH))
    fields[vol.Optional(CONF_PLUG)] = pick_selector(options, "switch", current.get(CONF_PLUG))
    fields[vol.Optional(CONF_ENERGY)] = pick_selector(options, "energy", current.get(CONF_ENERGY))
    return vol.Schema(fields)
