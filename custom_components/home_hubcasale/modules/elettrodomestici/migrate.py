"""Trasloco dall'integrazione elettrodomestici (vedi ``modules/migration.py``)."""
from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry

from ..migration import Migration
from .const import CONF_APPLIANCES, CONF_NOTIFY, CONF_PRICE, CONF_PRICE_ENTITY, DEFAULT_PRICE, OLD_DOMAIN, STORAGE_KEY
from .entities import appliance_identifier, general_identifier, unique_id


def _options(old: ConfigEntry) -> dict[str, Any]:
    o = old.options
    return {
        CONF_APPLIANCES: list(o.get(CONF_APPLIANCES) or []),
        CONF_PRICE: o.get(CONF_PRICE, DEFAULT_PRICE),
        CONF_PRICE_ENTITY: o.get(CONF_PRICE_ENTITY) or "",
        CONF_NOTIFY: list(o.get(CONF_NOTIFY) or []),
    }


MIGRATION = Migration(
    old_domain=OLD_DOMAIN,
    stores=((f"{OLD_DOMAIN}.{{entry_id}}", STORAGE_KEY),),
    options=_options,
    unique_id=unique_id,
    identifier=lambda entry_id, rest: general_identifier(entry_id) if rest is None else appliance_identifier(entry_id, rest),
)
