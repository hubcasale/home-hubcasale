"""Modulo «Elettrodomestici»: dalla potenza di una presa si ricavano stato, fasi, cicli, consumi e costi;
in più umidostati (ventola del bagno) e robot aspirapolvere. Arriva dall'integrazione elettrodomestici.

- impostazioni (elettrodomestici, prezzo, notifiche) nelle opzioni della voce, chiave ``elettrodomestici``;
- dati (cicli, giornate, manutenzione) nel file ``.storage/home_hubcasale.elettrodomestici``;
- entità come prima, con gli stessi entity_id;
- eventi con i nomi di sempre (``elettrodomestici_ciclo_terminato``, ``_avviso``, ``_umidostato``);
- comandi ``home_hubcasale/elettrodomestici/...`` per la scheda ``elettrodomestici-card``.

Alla prima accensione, se c'è la vecchia voce ``elettrodomestici``, la trasloca (vedi ``modules/migration.py``).
"""
from __future__ import annotations

from typing import Any

from homeassistant.components import persistent_notification
from homeassistant.const import Platform
from homeassistant.core import callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from ...const import DOMAIN
from .. import Module
from ..migration import async_migrate
from . import engine as eng
from .const import APPLIANCE_ENTITIES, CONF_APPLIANCES, CONF_NOTIFY, CONF_PRICE, CONF_PRICE_ENTITY, DEFAULT_PRICE, KEY, TITLE
from .controller import ElettroController, signature
from .entities import appliance_identifier, binary_sensors, buttons, general_identifier, sensors, unique_id
from .migrate import MIGRATION

NOTIFICATION_ID = "home_hubcasale_elettrodomestici_trasloco"


class ElettrodomesticiModule(Module):
    platforms = (Platform.BINARY_SENSOR, Platform.BUTTON, Platform.SENSOR)
    controller: ElettroController

    async def async_setup(self) -> None:
        moved = await async_migrate(self.hass, self.entry, self.options, MIGRATION)
        if moved is not None:
            new_options, result = moved
            self.set_options(new_options)
            count = len(eng.parse_appliances(new_options.get(CONF_APPLIANCES)))
            persistent_notification.async_create(
                self.hass,
                f"Elettrodomestici è passato dentro Home Hubcasale: {count} voci (elettrodomestici, umidostati, robot), "
                f"{result.entities} entità e {result.devices} dispositivi, con gli stessi nomi, aree e storico.\n\n"
                "Per finire: **riavvia Home Assistant**, poi elimina l'integrazione *Elettrodomestici* "
                "(è disattivata e vuota) e rimuovila da HACS.",
                title="Home Hubcasale: Elettrodomestici traslocato",
                notification_id=NOTIFICATION_ID,
            )

        self.controller = ElettroController(self.hass, self.entry.entry_id, lambda: self.options, self._save_options)
        await self.controller.async_start()
        general = dr.async_get(self.hass).async_get_or_create(
            config_entry_id=self.entry.entry_id,
            identifiers={(DOMAIN, general_identifier(self.entry.entry_id))},
            name=TITLE,
            manufacturer="Elettrodomestici",
            model="Riepilogo",
        )
        self.controller.general_device_id = general.id
        self._prune_registry()

    async def async_setup_platform(self, platform: Platform, async_add_entities: AddEntitiesCallback) -> None:
        if platform == Platform.SENSOR:
            async_add_entities(sensors(self.controller))
        elif platform == Platform.BINARY_SENSOR:
            async_add_entities(binary_sensors(self.controller))
        elif platform == Platform.BUTTON:
            async_add_entities(buttons(self.controller))

    async def async_unload(self) -> None:
        if getattr(self, "controller", None) is not None:
            await self.controller.async_stop()

    # ------------------------------------------------------------------ impostazioni
    @callback
    def _save_options(self, options: dict[str, Any]) -> None:
        """Salva; se cambiano elenco o sorgenti ricrea le entità (ricarica la voce), altrimenti applica subito."""
        self.set_options(options)
        if self._needs_reload(options):
            self.hass.config_entries.async_schedule_reload(self.entry.entry_id)
        else:
            self.controller.apply_options()

    def _needs_reload(self, options: dict[str, Any]) -> bool:
        """Elenco, sorgenti (presa, contatore), manutenzione e fine ciclo decidono ascolti ed entità."""
        cfgs = eng.parse_appliances(options.get(CONF_APPLIANCES))
        c = self.controller
        if signature(cfgs) != c.signature:
            return True
        new = {x.id: (x.entity, x.energy_entity, x.maint_cycles > 0, x.profile.has_finished) for x in cfgs if x.is_plug}
        old = {k: (m.cfg.entity, m.cfg.energy_entity, m.cfg.maint_cycles > 0, m.profile.has_finished) for k, m in c.machines.items()}
        new_hum = {x.id: (x.entity, x.fan_entity, x.light_entity) for x in cfgs if x.is_humidistat}
        old_hum = {k: (x.entity, x.fan_entity, x.light_entity) for k, x in c.hum_cfg.items()}
        return new != old or new_hum != old_hum

    def update(self, msg: dict[str, Any]) -> dict[str, Any]:
        """Dalla scheda: elenco completo degli elettrodomestici e/o prezzo e avvisi (voci non valide e doppioni si scartano)."""
        options = self.options
        if "appliances" in msg:
            options[CONF_APPLIANCES] = [a.to_dict() for a in eng.parse_appliances(msg["appliances"])]
        if "price_kwh" in msg:
            options[CONF_PRICE] = msg["price_kwh"]
        if "price_entity" in msg:
            ent = msg["price_entity"].strip()
            options[CONF_PRICE_ENTITY] = ent if eng.ENTITY_RE.match(ent) else ""
        if "notify_services" in msg:
            options[CONF_NOTIFY] = [s.strip() for s in msg["notify_services"] if s.strip().startswith("notify.") and eng.ENTITY_RE.match(s.strip())]
        self._save_options(options)
        return {
            "appliances": options.get(CONF_APPLIANCES, []),
            "price_kwh": options.get(CONF_PRICE, DEFAULT_PRICE),
            "price_entity": options.get(CONF_PRICE_ENTITY, ""),
            "notify_services": options.get(CONF_NOTIFY, []),
        }

    @callback
    def _prune_registry(self) -> None:
        """Toglie entità e dispositivi degli elettrodomestici che non ci sono più (solo quelli del modulo)."""
        entry_id = self.entry.entry_id
        prefix = unique_id(entry_id, "")
        keep = {unique_id(entry_id, f"{k}_{s}") for k in self.controller.machines for s, _ in APPLIANCE_ENTITIES}
        reg = er.async_get(self.hass)
        for ent in er.async_entries_for_config_entry(reg, entry_id):
            if ent.unique_id.startswith(prefix) and ent.unique_id not in keep:
                reg.async_remove(ent.entity_id)
        dev_prefix = general_identifier(entry_id)
        dev_keep = {appliance_identifier(entry_id, k) for k in self.controller.machines} | {dev_prefix}
        dreg = dr.async_get(self.hass)
        for dev in dr.async_entries_for_config_entry(dreg, entry_id):
            ours = [i for i in dev.identifiers if i[0] == DOMAIN and (i[1] == dev_prefix or i[1].startswith(f"{dev_prefix}_"))]
            if ours and not any(i[1] in dev_keep for i in ours):
                dreg.async_remove_device(dev.id)

    def entities_of(self, key: str) -> dict[str, str]:
        """entity_id delle entità di un elettrodomestico, per la scheda."""
        reg = er.async_get(self.hass)
        out: dict[str, str] = {}
        for suffix, domain in APPLIANCE_ENTITIES:
            if eid := reg.async_get_entity_id(domain, DOMAIN, unique_id(self.entry.entry_id, f"{key}_{suffix}")):
                out[suffix] = eid
        return out


__all__ = ["KEY", "ElettrodomesticiModule"]
