"""Modulo «Luci»: ogni luce o presa accesa si spegne da sola dopo il tempo scelto (arriva da luci-timer).

- impostazioni (elenco delle luci, interruttore generale) nelle opzioni della voce, chiave ``luci``;
- dati (timer in corso, cicli per le statistiche) nel file ``.storage/home_hubcasale.luci``;
- entità di sensor/number/switch come in luci-timer, con gli stessi entity_id;
- servizi ``luci_timer.start/extend/hold/release`` con i nomi di sempre (usati dalle automazioni);
- comandi ``home_hubcasale/luci/...`` per la scheda ``luci-timer-card``.

Alla prima accensione, se c'è la vecchia voce ``luci_timer``, la trasloca (vedi ``migrate.py``).
"""
from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol

from homeassistant.components import persistent_notification
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.service import async_set_service_schema

from ...const import DOMAIN
from .. import Module
from .const import CONF_LIGHTS, GENERAL_KEYS, KEY, LIGHT_SUFFIXES, OLD_DOMAIN, TITLE
from .controller import LuciController, signature
from .engine import MAX_MINUTES, parse_lights
from .entities import (
    DurationNumber,
    EnabledSwitch,
    ExpirySensor,
    HoldSwitch,
    MasterSwitch,
    RunningSensor,
    StatusSensor,
    general_identifier,
    light_identifier,
    unique_id,
)
from ..migration import async_migrate
from .migrate import MIGRATION

_LOGGER = logging.getLogger(__name__)
NOTIFICATION_ID = "home_hubcasale_luci_trasloco"
_MINUTES = vol.All(vol.Coerce(int), vol.Range(min=1, max=MAX_MINUTES))


class LuciModule(Module):
    platforms = (Platform.NUMBER, Platform.SENSOR, Platform.SWITCH)
    controller: LuciController

    async def async_setup(self) -> None:
        moved = await async_migrate(self.hass, self.entry, self.options, MIGRATION)
        if moved is not None:
            new_options, result = moved
            self.set_options(new_options)
            lights = len(new_options.get(CONF_LIGHTS) or [])
            persistent_notification.async_create(
                self.hass,
                f"Timer luci è passato dentro Home Hubcasale: {lights} luci, {result.entities} entità e "
                f"{result.devices} dispositivi, con gli stessi nomi, aree e storico.\n\n"
                "Per finire: **riavvia Home Assistant**, poi elimina l'integrazione *Timer luci* "
                "(è disattivata e vuota) e rimuovila da HACS.",
                title="Home Hubcasale: Timer luci traslocato",
                notification_id=NOTIFICATION_ID,
            )

        self.controller = LuciController(self.hass, self.entry.entry_id, lambda: self.options, self._save_options)
        await self.controller.async_start()
        general = dr.async_get(self.hass).async_get_or_create(
            config_entry_id=self.entry.entry_id,
            identifiers={(DOMAIN, general_identifier(self.entry.entry_id))},
            name=TITLE,
            manufacturer="Timer luci",
            model="Riepilogo",
        )
        self.controller.general_device_id = general.id
        self._prune_registry()
        _register_services(self.hass, self.controller)

    async def async_setup_platform(self, platform: Platform, async_add_entities: AddEntitiesCallback) -> None:
        c = self.controller
        timers = list(c.timers.values())
        if platform == Platform.SENSOR:
            sensors: list[Any] = [RunningSensor(c)]
            for t in timers:
                sensors += [StatusSensor(c, t), ExpirySensor(c, t)]
            async_add_entities(sensors)
        elif platform == Platform.NUMBER:
            async_add_entities([DurationNumber(c, t) for t in timers])
        elif platform == Platform.SWITCH:
            async_add_entities([MasterSwitch(c), *(EnabledSwitch(c, t) for t in timers), *(HoldSwitch(c, t) for t in timers)])

    async def async_unload(self) -> None:
        for service in SERVICES:
            self.hass.services.async_remove(OLD_DOMAIN, service)
        if getattr(self, "controller", None) is not None:
            await self.controller.async_stop()

    # ------------------------------------------------------------------ impostazioni
    @callback
    def _save_options(self, options: dict[str, Any]) -> None:
        """Salva; se cambia l'elenco delle luci ricrea le entità (ricarica la voce), altrimenti applica subito."""
        self.set_options(options)
        if signature(parse_lights(options.get(CONF_LIGHTS))) != self.controller.signature:
            self.hass.config_entries.async_schedule_reload(self.entry.entry_id)
        else:
            self.controller.apply_options()

    def update(self, enabled: bool | None, lights: list | None) -> dict[str, Any]:
        """Dalla scheda: interruttore generale e/o elenco completo delle luci (voci non valide e doppioni si scartano)."""
        options = self.options
        if enabled is not None:
            options["enabled"] = enabled
        if lights is not None:
            options[CONF_LIGHTS] = [light.to_dict() for light in parse_lights(lights)]
        self._save_options(options)
        return {"enabled": options.get("enabled", True), "lights": options.get(CONF_LIGHTS, [])}

    @callback
    def _prune_registry(self) -> None:
        """Toglie entità e dispositivi delle luci che non ci sono più (solo quelli del modulo Luci)."""
        entry_id = self.entry.entry_id
        prefix = unique_id(entry_id, "")
        keep = {unique_id(entry_id, f"{k}_{s}") for k in self.controller.timers for s in LIGHT_SUFFIXES}
        keep |= {unique_id(entry_id, g) for g in GENERAL_KEYS}
        reg = er.async_get(self.hass)
        for ent in er.async_entries_for_config_entry(reg, entry_id):
            if ent.unique_id.startswith(prefix) and ent.unique_id not in keep:
                reg.async_remove(ent.entity_id)
        dev_prefix = general_identifier(entry_id)
        dev_keep = {light_identifier(entry_id, k) for k in self.controller.timers} | {dev_prefix}
        dreg = dr.async_get(self.hass)
        for dev in dr.async_entries_for_config_entry(dreg, entry_id):
            ours = [i for i in dev.identifiers if i[0] == DOMAIN and (i[1] == dev_prefix or i[1].startswith(f"{dev_prefix}_"))]
            if ours and not any(i[1] in dev_keep for i in ours):
                dreg.async_remove_device(dev.id)

    def entities_info(self) -> tuple[dict[str, dict[str, str]], dict[str, str | None]]:
        """entity_id delle entità di ogni luce e di quelle generali, per la scheda."""
        reg = er.async_get(self.hass)
        entry_id = self.entry.entry_id
        per_light: dict[str, dict[str, str]] = {}
        for key in self.controller.timers:
            ents: dict[str, str] = {}
            for suffix, domain in (("stato", "sensor"), ("scadenza", "sensor"), ("durata", "number"), ("attivo", "switch"), ("tenuta", "switch")):
                if eid := reg.async_get_entity_id(domain, DOMAIN, unique_id(entry_id, f"{key}_{suffix}")):
                    ents[suffix] = eid
            per_light[key] = ents
        general = {k: reg.async_get_entity_id(d, DOMAIN, unique_id(entry_id, k)) for k, d in (("generale", "switch"), ("in_corso", "sensor"))}
        return per_light, general


# ---------------------------------------------------------------------- servizi (nomi di luci-timer)
_ENTITIES = {vol.Required("entity_id"): cv.entity_ids}
SERVICES: dict[str, vol.Schema] = {
    "extend": vol.Schema({**_ENTITIES, vol.Optional("minutes"): _MINUTES}),
    "start": vol.Schema({**_ENTITIES, vol.Optional("minutes"): _MINUTES}),
    "hold": vol.Schema(_ENTITIES),
    "release": vol.Schema(_ENTITIES),
}
_ENTITY_FIELD = {
    "required": True,
    "selector": {"entity": {"multiple": True, "domain": ["light", "switch", "fan", "input_boolean"]}},
}
_MINUTES_FIELD = {"selector": {"number": {"min": 1, "max": MAX_MINUTES, "unit_of_measurement": "min"}}}
_DESCRIPTIONS = {
    "extend": ("Prolunga", "Prolunga il timer di una luce accesa (Home Hubcasale, modulo Luci).", True),
    "start": ("Accendi con timer", "Accende la luce con un timer di durata diversa da quella normale, solo per questo ciclo.", True),
    "hold": ("Tieni accesa", "Ferma il timer finché la luce non viene spenta.", False),
    "release": ("Riprendi il timer", "Fa ripartire il timer normale dopo un Tieni accesa.", False),
}


def _register_services(hass: HomeAssistant, controller: LuciController) -> None:
    def _handler(action: str):
        async def _run(call: ServiceCall) -> None:
            minutes = call.data.get("minutes")
            for entity in call.data["entity_id"]:
                controller.action(entity, action, minutes)

        return _run

    for name, schema in SERVICES.items():
        hass.services.async_register(OLD_DOMAIN, name, _handler(name), schema=schema)
        title, description, with_minutes = _DESCRIPTIONS[name]
        fields: dict[str, Any] = {"entity_id": {"name": "Luci", **_ENTITY_FIELD}}
        if with_minutes:
            fields["minutes"] = {"name": "Minuti", **_MINUTES_FIELD}
        async_set_service_schema(hass, OLD_DOMAIN, name, {"name": title, "description": description, "fields": fields})


__all__ = ["KEY", "LuciModule"]
