"""Modulo «Meteo»: la scheda Weather Hubcasale (stazione meteo personale). Arriva dall'integrazione weather_hubcasale.

La scheda tiene la sua configurazione dentro di sé. Il modulo conserva le vecchie preferenze
salvate dall'integrazione (``.storage/home_hubcasale.meteo``), che la scheda legge una volta
come base, e le espone con i comandi ``home_hubcasale/meteo/get_settings|set_settings``.

Alla prima accensione, se c'è la vecchia voce ``weather_hubcasale``, la disattiva e ne copia le preferenze.
"""
from __future__ import annotations

from typing import Any

from homeassistant.components import persistent_notification
from homeassistant.config_entries import ConfigEntry
from homeassistant.helpers.storage import Store

from .. import Module
from ..migration import Migration, async_migrate
from .settings import normalize

KEY = "meteo"
OLD_DOMAIN = "weather_hubcasale"
STORAGE_KEY = "home_hubcasale.meteo"
EVENT_SETTINGS_UPDATED = "home_hubcasale_meteo_settings_updated"
NOTIFICATION_ID = "home_hubcasale_meteo_trasloco"


def _no_options(_old: ConfigEntry) -> dict[str, Any]:
    return {}


MIGRATION = Migration(
    old_domain=OLD_DOMAIN,
    stores=((OLD_DOMAIN, STORAGE_KEY),),
    options=_no_options,
    # Weather Hubcasale non ha entità né dispositivi
    unique_id=lambda entry_id, rest: f"{entry_id}_{KEY}_{rest}",
    identifier=lambda entry_id, rest: f"{entry_id}_{KEY}" if rest is None else f"{entry_id}_{KEY}_{rest}",
)


class MeteoModule(Module):
    settings: dict[str, Any]

    async def async_setup(self) -> None:
        moved = await async_migrate(self.hass, self.entry, self.options, MIGRATION)
        if moved is not None:
            new_options, _ = moved
            self.set_options(new_options)
            persistent_notification.async_create(
                self.hass,
                "Weather Hubcasale è passato dentro Home Hubcasale (preferenze comprese).\n\n"
                "Per finire: **riavvia Home Assistant**, poi elimina l'integrazione *Weather Hubcasale* "
                "(è disattivata) e rimuovila da HACS.",
                title="Home Hubcasale: Weather Hubcasale traslocato",
                notification_id=NOTIFICATION_ID,
            )
        self._store: Store = Store(self.hass, 1, STORAGE_KEY)
        self.settings = normalize(await self._store.async_load())

    async def async_save_settings(self, data: Any) -> dict[str, Any]:
        """Salva le preferenze (valide per tutti i dispositivi) e avvisa le schede aperte."""
        self.settings = normalize(data)
        await self._store.async_save(self.settings)
        self.hass.bus.async_fire(EVENT_SETTINGS_UPDATED, {})
        return self.settings


__all__ = ["KEY", "MeteoModule"]
