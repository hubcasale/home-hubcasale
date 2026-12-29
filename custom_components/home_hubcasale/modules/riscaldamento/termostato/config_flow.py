"""Configurazione guidata: il termostato da comandare (le preferenze si cambiano dalla scheda)."""
from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import voluptuous as vol

from homeassistant.helpers import selector

from ....sensori import pick_selector
from .const import CONF_AWAY, CONF_CLIMATE, CONF_GUESTS, CONF_NAME, CONF_TEMP


def source_schema(options: Mapping[str, Any], current: Mapping[str, Any] | None = None, with_name: bool = False) -> vol.Schema:
    """`options`: quelle della voce (con l'elenco dei sensori); `current`: le entità già scelte, che si propongono sempre."""
    current = current or {}
    fields: dict[Any, Any] = {}
    if with_name:
        fields[vol.Required(CONF_NAME, default="Termostato riscaldamento")] = str
    fields[vol.Required(CONF_CLIMATE)] = selector.EntitySelector(selector.EntitySelectorConfig(domain="climate"))
    fields[vol.Optional(CONF_TEMP)] = pick_selector(options, "temperature", current.get(CONF_TEMP))
    fields[vol.Optional(CONF_AWAY)] = selector.EntitySelector(selector.EntitySelectorConfig(domain=["binary_sensor", "input_boolean", "switch"]))
    fields[vol.Optional(CONF_GUESTS)] = selector.EntitySelector(selector.EntitySelectorConfig(domain=["binary_sensor", "input_boolean", "switch"]))
    return vol.Schema(fields)
