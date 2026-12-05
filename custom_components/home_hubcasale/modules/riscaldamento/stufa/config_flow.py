"""Configurazione guidata: sensori richiesti (le preferenze si cambiano dalla scheda)."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.helpers import selector

from .const import CONF_ENERGY, CONF_NAME, CONF_PLUG, CONF_POWER, CONF_SWITCH


def source_schema(with_name: bool = False) -> vol.Schema:
    fields: dict[Any, Any] = {}
    if with_name:
        fields[vol.Required(CONF_NAME, default="Stufa a pellet")] = str
    fields[vol.Required(CONF_POWER)] = selector.EntitySelector(selector.EntitySelectorConfig(domain="sensor", device_class="power"))
    fields[vol.Optional(CONF_SWITCH)] = selector.EntitySelector(
        selector.EntitySelectorConfig(domain=["switch", "input_boolean", "light"])
    )
    fields[vol.Optional(CONF_PLUG)] = selector.EntitySelector(
        selector.EntitySelectorConfig(domain=["switch", "input_boolean", "light"])
    )
    fields[vol.Optional(CONF_ENERGY)] = selector.EntitySelector(selector.EntitySelectorConfig(domain="sensor", device_class="energy"))
    return vol.Schema(fields)
