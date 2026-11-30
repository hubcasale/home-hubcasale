"""Trasloco da luci-timer (vedi ``modules/migration.py``)."""
from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry

from ..migration import Migration
from .const import CONF_ENABLED, CONF_LIGHTS, OLD_DOMAIN, STORAGE_KEY
from .entities import general_identifier, light_identifier, unique_id


def _options(old: ConfigEntry) -> dict[str, Any]:
    return {CONF_ENABLED: old.options.get(CONF_ENABLED, True) is not False, CONF_LIGHTS: list(old.options.get(CONF_LIGHTS) or [])}


MIGRATION = Migration(
    old_domain=OLD_DOMAIN,
    stores=((f"{OLD_DOMAIN}.{{entry_id}}", STORAGE_KEY),),
    options=_options,
    unique_id=unique_id,
    identifier=lambda entry_id, rest: general_identifier(entry_id) if rest is None else light_identifier(entry_id, rest),
)
