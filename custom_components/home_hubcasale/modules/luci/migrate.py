"""Trasloco da luci-timer: impostazioni, dati, dispositivi ed entità passano a Home Hubcasale.

Si fa una volta sola, la prima volta che il modulo Luci si accende con una voce ``luci_timer``
presente. Gli entity_id e i dispositivi (con aree e nomi scelti) restano gli stessi, quindi
storico, statistiche, dashboard e automazioni continuano a funzionare.

1. la vecchia voce viene disattivata (si ferma e salva i timer in corso);
2. elenco delle luci, interruttore generale e dati (cicli, timer) vengono copiati;
3. le entità passano alla piattaforma ``home_hubcasale`` con i nuovi unique_id;
4. i dispositivi passano alla voce di Home Hubcasale con i nuovi identificativi.

La vecchia voce resta disattivata e vuota: dopo un riavvio si può eliminare insieme a
Timer luci in HACS.
"""
from __future__ import annotations

from dataclasses import dataclass
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigEntryDisabler
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.storage import Store

from ...const import DOMAIN
from .const import CONF_ENABLED, CONF_LIGHTS, CONF_MIGRATED_FROM, OLD_DOMAIN, STORAGE_KEY, STORAGE_VERSION
from .entities import general_identifier, light_identifier, unique_id

_LOGGER = logging.getLogger(__name__)


@dataclass
class Migrated:
    old_entry_id: str
    lights: int
    entities: int
    devices: int


def old_entry(hass: HomeAssistant) -> ConfigEntry | None:
    entries = hass.config_entries.async_entries(OLD_DOMAIN)
    return entries[0] if entries else None


def _new_rest(old_id: str, value: str) -> str | None:
    """Parte dopo ``<vecchia voce>_`` (None se l'identificativo non è della vecchia voce)."""
    prefix = f"{old_id}_"
    return value[len(prefix):] if value.startswith(prefix) else None


async def async_migrate(hass: HomeAssistant, entry: ConfigEntry, options: dict[str, Any]) -> tuple[dict[str, Any], Migrated] | None:
    """Trasloca la voce luci_timer, se c'è e non è già stata traslocata. Restituisce le nuove opzioni del modulo."""
    old = old_entry(hass)
    if old is None or options.get(CONF_MIGRATED_FROM) == old.entry_id:
        return None
    old_id = old.entry_id
    was_disabled = old.disabled_by
    if was_disabled is None:
        await hass.config_entries.async_set_disabled_by(old_id, ConfigEntryDisabler.USER)

    try:
        new_options = {
            **options,
            CONF_ENABLED: old.options.get(CONF_ENABLED, True) is not False,
            CONF_LIGHTS: list(old.options.get(CONF_LIGHTS) or []),
            CONF_MIGRATED_FROM: old_id,
        }
        saved = await Store(hass, STORAGE_VERSION, f"{OLD_DOMAIN}.{old_id}").async_load()
        if saved:
            await Store(hass, STORAGE_VERSION, STORAGE_KEY).async_save(saved)
    except Exception:
        # niente è stato ancora spostato: la vecchia voce torna com'era
        if was_disabled is None:
            await hass.config_entries.async_set_disabled_by(old_id, None)
        raise

    # prima le entità: se un dispositivo cambia voce, Home Assistant toglie le entità della voce vecchia rimaste su di lui
    entities = _move_entities(hass, entry.entry_id, old_id)
    devices = _move_devices(hass, entry.entry_id, old_id)
    result = Migrated(old_id, len(new_options[CONF_LIGHTS]), entities, devices)
    _LOGGER.info("Timer luci traslocato in Home Hubcasale: %s luci, %s entità, %s dispositivi", result.lights, entities, devices)
    return new_options, result


def _move_devices(hass: HomeAssistant, entry_id: str, old_id: str) -> int:
    dreg = dr.async_get(hass)
    moved = 0
    for device in dr.async_entries_for_config_entry(dreg, old_id):
        identifiers = set()
        for domain, value in device.identifiers:
            if domain != OLD_DOMAIN:
                identifiers.add((domain, value))
            elif value == old_id:
                identifiers.add((DOMAIN, general_identifier(entry_id)))
            elif (rest := _new_rest(old_id, value)) is not None:
                identifiers.add((DOMAIN, light_identifier(entry_id, rest)))
        changes: dict[str, Any] = {"new_identifiers": identifiers}
        if device.disabled_by is dr.DeviceEntryDisabler.CONFIG_ENTRY:
            changes["disabled_by"] = None
        dreg.async_update_device(device.id, new_config_entry_id=entry_id, **changes)
        moved += 1
    return moved


def _move_entities(hass: HomeAssistant, entry_id: str, old_id: str) -> int:
    ereg = er.async_get(hass)
    moved = 0
    for ent in er.async_entries_for_config_entry(ereg, old_id):
        rest = _new_rest(old_id, ent.unique_id)
        if rest is None:
            _LOGGER.warning("Entità %s di Timer luci con un identificativo inatteso: lasciata dov'è", ent.entity_id)
            continue
        ereg.async_update_entity_platform(ent.entity_id, DOMAIN, new_config_entry_id=entry_id, new_unique_id=unique_id(entry_id, rest))
        if ent.disabled_by is er.RegistryEntryDisabler.CONFIG_ENTRY:
            ereg.async_update_entity(ent.entity_id, disabled_by=None)
        moved += 1
    return moved
