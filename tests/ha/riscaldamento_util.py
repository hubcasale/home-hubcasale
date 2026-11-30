"""Aiuto per le prove del modulo Riscaldamento: una voce di Home Hubcasale con una stufa o un termostato come sotto-voce.

``Part`` si comporta come la vecchia voce di impianto_riscaldamento nelle prove: ``entry_id`` è l'id della
sotto-voce (con cui sono fatti gli unique_id), ``data`` e ``options`` sono quelli della parte, ``hub_id`` è la voce.
"""
from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.home_hubcasale.const import DOMAIN


class Part:
    def __init__(self, hub: MockConfigEntry, sid: str) -> None:
        self.hub = hub
        self.hub_id = hub.entry_id
        self.entry_id = sid

    @property
    def data(self) -> dict[str, Any]:
        return dict(self.hub.subentries[self.entry_id].data)

    @property
    def options(self) -> dict[str, Any]:
        return dict(((self.hub.options.get("riscaldamento") or {}).get("parti") or {}).get(self.entry_id) or {})

    @property
    def state(self):
        return self.hub.state


def make_part(hass: HomeAssistant, kind: str, title: str, data: dict[str, Any], options: dict[str, Any] | None = None, sid: str = "parte01") -> Part:
    """Aggiunge (senza avviarla) la voce di Home Hubcasale con una parte; ``data`` senza la chiave «kind»."""
    data = {k: v for k, v in data.items() if k != "kind"}
    hub = MockConfigEntry(
        domain=DOMAIN,
        title="Home Hubcasale",
        unique_id=DOMAIN,
        data={},
        options={"modules": ["riscaldamento"], "riscaldamento": {"parti": {sid: options or {}}}},
        subentries_data=[ConfigSubentryData(data=data, subentry_id=sid, subentry_type=kind, title=title, unique_id=None)],
    )
    hub.add_to_hass(hass)
    return Part(hub, sid)
