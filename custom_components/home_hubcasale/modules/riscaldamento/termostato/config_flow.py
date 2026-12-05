"""Configurazione guidata: il termostato da comandare (le preferenze si cambiano dalla scheda)."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.helpers import selector

from .const import CONF_AWAY, CONF_CLIMATE, CONF_GUESTS, CONF_NAME, CONF_TEMP


def source_schema(with_name: bool = False) -> vol.Schema:
    fields: dict[Any, Any] = {}
    if with_name:
        fields[vol.Required(CONF_NAME, default="Termostato riscaldamento")] = str
    fields[vol.Required(CONF_CLIMATE)] = selector.EntitySelector(selector.EntitySelectorConfig(domain="climate"))
    fields[vol.Optional(CONF_TEMP)] = selector.EntitySelector(
        selector.EntitySelectorConfig(domain="sensor", device_class="temperature")
    )
    fields[vol.Optional(CONF_AWAY)] = selector.EntitySelector(selector.EntitySelectorConfig(domain=["binary_sensor", "input_boolean"]))
    fields[vol.Optional(CONF_GUESTS)] = selector.EntitySelector(selector.EntitySelectorConfig(domain=["binary_sensor", "input_boolean"]))
    return vol.Schema(fields)
