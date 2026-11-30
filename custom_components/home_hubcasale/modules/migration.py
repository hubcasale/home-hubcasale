"""Trasloco di una vecchia integrazione dentro un modulo di Home Hubcasale.

Si fa una volta sola, la prima volta che il modulo si accende con una voce della vecchia
integrazione presente. Gli entity_id e i dispositivi (con aree e nomi scelti) restano gli stessi,
quindi storico, statistiche, dashboard e automazioni continuano a funzionare.

1. la vecchia voce viene disattivata (si ferma e salva i suoi dati);
2. impostazioni, file di dati ed eventuali sotto-voci (con lo stesso id) vengono copiati;
3. le entità passano alla piattaforma ``home_hubcasale`` con i nuovi unique_id;
4. i dispositivi passano alla voce di Home Hubcasale con i nuovi identificativi.

Le entità vanno spostate prima dei dispositivi: se un dispositivo cambia voce, Home Assistant
toglie le entità della voce vecchia rimaste su di lui.

La vecchia voce resta disattivata e vuota: dopo un riavvio si può eliminare insieme alla
vecchia integrazione in HACS.

Ogni modulo descrive il proprio trasloco con :class:`Migration`. Gli unique_id e gli
identificativi dei dispositivi delle vecchie integrazioni hanno la forma ``<voce>_<resto>``
(o solo ``<voce>`` per il dispositivo generale); il modulo dice come diventano.
"""
from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigEntryDisabler, ConfigSubentry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.storage import Store

from ..const import DOMAIN

_LOGGER = logging.getLogger(__name__)

#: chiave, nelle impostazioni del modulo, dell'id della vecchia voce già traslocata
CONF_MIGRATED_FROM = "migrated_from"


@dataclass(frozen=True)
class Migration:
    """Come traslocare una vecchia integrazione."""

    old_domain: str
    #: (chiave del vecchio file in .storage, chiave del nuovo); ``{entry_id}`` nella vecchia diventa l'id della vecchia voce
    stores: tuple[tuple[str, str], ...]
    #: impostazioni del modulo a partire dalle opzioni della vecchia voce
    options: Callable[[ConfigEntry], dict[str, Any]]
    #: nuovo unique_id a partire dall'id della voce di Home Hubcasale e dal «resto» del vecchio
    unique_id: Callable[[str, str], str]
    #: nuovo identificativo di dispositivo: «resto» None = dispositivo generale
    identifier: Callable[[str, str | None], str]
    #: tipi di sotto-voce da portare nella voce di Home Hubcasale (con lo stesso id, così entità e dispositivi le ritrovano)
    subentry_types: tuple[str, ...] = ()
    #: identificativi di dispositivo che non cominciano con l'id della vecchia voce (es. l'id di una sotto-voce): nuovo valore o None
    foreign_identifier: Callable[[str, str], str | None] | None = None


@dataclass
class Migrated:
    old_entry_id: str
    entities: int
    devices: int


def old_entry(hass: HomeAssistant, old_domain: str) -> ConfigEntry | None:
    entries = hass.config_entries.async_entries(old_domain)
    return entries[0] if entries else None


def _rest(old_id: str, value: str) -> str | None:
    """Parte dopo ``<vecchia voce>_`` (None se l'identificativo non è della vecchia voce)."""
    prefix = f"{old_id}_"
    return value[len(prefix):] if value.startswith(prefix) else None


async def async_migrate(hass: HomeAssistant, entry: ConfigEntry, options: dict[str, Any], spec: Migration) -> tuple[dict[str, Any], Migrated] | None:
    """Trasloca la vecchia voce, se c'è e non è già stata traslocata. Restituisce le nuove impostazioni del modulo."""
    old = old_entry(hass, spec.old_domain)
    if old is None or options.get(CONF_MIGRATED_FROM) == old.entry_id:
        return None
    old_id = old.entry_id
    was_disabled = old.disabled_by
    if was_disabled is None:
        await hass.config_entries.async_set_disabled_by(old_id, ConfigEntryDisabler.USER)

    try:
        new_options = {**options, **spec.options(old), CONF_MIGRATED_FROM: old_id}
        for old_key, new_key in spec.stores:
            saved = await Store(hass, 1, old_key.format(entry_id=old_id)).async_load()
            if saved:
                await Store(hass, 1, new_key).async_save(saved)
    except Exception:
        # niente è stato ancora spostato: la vecchia voce torna com'era
        if was_disabled is None:
            await hass.config_entries.async_set_disabled_by(old_id, None)
        raise

    _copy_subentries(hass, entry, old, spec)
    entities = _move_entities(hass, entry.entry_id, old_id, spec)
    devices = _move_devices(hass, entry.entry_id, old_id, spec)
    _LOGGER.info("%s traslocato in Home Hubcasale: %s entità, %s dispositivi", spec.old_domain, entities, devices)
    return new_options, Migrated(old_id, entities, devices)


def _copy_subentries(hass: HomeAssistant, entry: ConfigEntry, old: ConfigEntry, spec: Migration) -> None:
    for sub in old.subentries.values():
        if sub.subentry_type not in spec.subentry_types or sub.subentry_id in entry.subentries:
            continue
        hass.config_entries.async_add_subentry(
            entry,
            ConfigSubentry(data=sub.data, subentry_type=sub.subentry_type, title=sub.title, unique_id=sub.unique_id, subentry_id=sub.subentry_id),
        )


def _move_entities(hass: HomeAssistant, entry_id: str, old_id: str, spec: Migration) -> int:
    ereg = er.async_get(hass)
    moved = 0
    for ent in er.async_entries_for_config_entry(ereg, old_id):
        rest = _rest(old_id, ent.unique_id)
        if rest is None:
            _LOGGER.warning("Entità %s di %s con un identificativo inatteso: lasciata dov'è", ent.entity_id, spec.old_domain)
            continue
        sub = {"new_config_subentry_id": ent.config_subentry_id} if ent.config_subentry_id else {}
        ereg.async_update_entity_platform(ent.entity_id, DOMAIN, new_config_entry_id=entry_id, new_unique_id=spec.unique_id(entry_id, rest), **sub)
        if ent.disabled_by is er.RegistryEntryDisabler.CONFIG_ENTRY:
            ereg.async_update_entity(ent.entity_id, disabled_by=None)
        moved += 1
    return moved


def _move_devices(hass: HomeAssistant, entry_id: str, old_id: str, spec: Migration) -> int:
    dreg = dr.async_get(hass)
    moved = 0
    for device in dr.async_entries_for_config_entry(dreg, old_id):
        identifiers = set()
        for domain, value in device.identifiers:
            if domain != spec.old_domain:
                identifiers.add((domain, value))
            elif value == old_id:
                identifiers.add((DOMAIN, spec.identifier(entry_id, None)))
            elif (rest := _rest(old_id, value)) is not None:
                identifiers.add((DOMAIN, spec.identifier(entry_id, rest)))
            elif spec.foreign_identifier is not None and (other := spec.foreign_identifier(entry_id, value)) is not None:
                identifiers.add((DOMAIN, other))
            else:
                identifiers.add((domain, value))  # sconosciuto: si lascia com'è piuttosto che perderlo
        changes: dict[str, Any] = {"new_identifiers": identifiers}
        if device.config_subentry_id:
            changes["new_config_subentry_id"] = device.config_subentry_id
        if device.disabled_by is dr.DeviceEntryDisabler.CONFIG_ENTRY:
            changes["disabled_by"] = None
        dreg.async_update_device(device.id, new_config_entry_id=entry_id, **changes)
        moved += 1
    return moved
