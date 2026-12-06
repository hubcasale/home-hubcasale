"""Il controllore delle luci di Natale: all'inizio di un orario accende le luci scelte, alla fine le spegne.

Le luci sono in due zone, «interno» e «esterno», ognuna con le sue luci e i suoi orari (periodo e programma
attivo sono comuni): ogni zona ha il suo piano e il suo stato voluto.
Agisce solo sui **cambi** dello stato voluto (da spento ad acceso e viceversa): se durante un orario spegni
una luce a mano resta spenta fino all'orario dopo, e fuori dal periodo il modulo non tocca niente.
Lo stato voluto è salvato in ``.storage/home_hubcasale.natale``: un cambio avvenuto mentre Home Assistant
era fermo viene recuperato al riavvio.
"""
from __future__ import annotations

import logging
from collections.abc import Callable
from datetime import date, datetime, timedelta
from typing import Any

from homeassistant.const import SUN_EVENT_SUNRISE, SUN_EVENT_SUNSET
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.helpers.sun import get_astral_event_date
from homeassistant.util import dt as dt_util

from .const import RETRY_MINUTES, SIGNAL_UPDATE, STORAGE_KEY, STORAGE_VERSION, TICK_SECONDS, TITLE
from .engine import ZONES, Config, Plan, overall, plan, status

_LOGGER = logging.getLogger(__name__)


class NataleController:
    """``get_options`` legge le impostazioni del modulo dalle opzioni della voce di Home Hubcasale."""

    def __init__(self, hass: HomeAssistant, entry_id: str, get_options: Callable[[], dict[str, Any]]) -> None:
        self.hass = hass
        self.entry_id = entry_id
        self._get_options = get_options
        self.config = Config.from_dict(get_options())
        self.plans: dict[str, Plan] = {key: Plan(False, False) for key in ZONES}
        self._plan_day: date | None = None
        #: ultimo stato voluto applicato in ogni zona: True acceso, False spento, None il programma non comanda (spento o senza luci)
        self._desired: dict[str, bool | None] = {key: None for key in ZONES}
        #: luci che al cambio non erano raggiungibili: si comandano appena tornano, entro ``_retry_until``
        self._retry: dict[str, bool] = {}
        self._retry_until: datetime | None = None
        self._store: Store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._unsubs: list[Callable[[], None]] = []

    @property
    def signal(self) -> str:
        return SIGNAL_UPDATE.format(self.entry_id)

    # ------------------------------------------------------------------ ciclo di vita
    async def async_start(self) -> None:
        saved = await self._store.async_load() or {}
        desired = saved.get("desired")
        if isinstance(desired, bool):  # file di prima delle zone: c'era solo l'interno
            desired = {ZONES[0]: desired}
        if isinstance(desired, dict):
            for key in ZONES:
                if isinstance(desired.get(key), bool):
                    self._desired[key] = desired[key]
        self._evaluate(force=True)
        self._unsubs.append(async_track_time_interval(self.hass, self._on_tick, timedelta(seconds=TICK_SECONDS)))

    async def async_stop(self) -> None:
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        await self._async_save()

    async def _async_save(self) -> None:
        await self._store.async_save({"desired": dict(self._desired)})

    # ------------------------------------------------------------------ orologio
    def _sun(self, kind: str, day: date) -> datetime | None:
        return get_astral_event_date(self.hass, SUN_EVENT_SUNSET if kind == "sunset" else SUN_EVENT_SUNRISE, day)

    @callback
    def _on_tick(self, _now: datetime) -> None:
        self._evaluate()
        self._retry_unreachable()

    @callback
    def _evaluate(self, force: bool = False) -> None:
        """Ricalcola i piani quando serve e, se lo stato voluto di una zona è cambiato, accende o spegne le sue luci."""
        now = dt_util.now()
        today = now.date()
        changed = False
        due = any(p.next_time is not None and now >= p.next_time for p in self.plans.values())
        if force or today != self._plan_day or due:
            tz = dt_util.get_default_time_zone()
            for key in ZONES:
                new = plan(self.config.zone(key), now, tz, self._sun)
                changed = changed or new != self.plans[key]
                self.plans[key] = new
            self._plan_day = today
        for key in ZONES:
            zone = self.config.zone(key)
            desired = self.plans[key].on_now if zone.enabled and zone.entities else None
            if desired != self._desired[key]:
                if desired is True:
                    self._switch(True, zone.entities)
                elif desired is False and self._desired[key] is True:
                    self._switch(False, zone.entities)
                self._desired[key] = desired
                self.hass.async_create_task(self._async_save())
                changed = True
        if changed or force:
            async_dispatcher_send(self.hass, self.signal)

    # ------------------------------------------------------------------ luci
    def _switch(self, on: bool, entities: tuple[str, ...] | list[str]) -> None:
        """Accende o spegne; le luci non raggiungibili adesso si segnano per comandarle appena tornano."""
        reachable: list[str] = []
        for entity in entities:
            st = self.hass.states.get(entity)
            if st is not None and st.state in ("on", "off"):
                reachable.append(entity)
                self._retry.pop(entity, None)
            else:
                self._retry[entity] = on
        if self._retry:
            self._retry_until = dt_util.now() + timedelta(minutes=RETRY_MINUTES)
        if reachable:
            self._call(on, reachable)

    def _call(self, on: bool, entities: list[str]) -> None:
        async def _run() -> None:
            try:
                await self.hass.services.async_call("homeassistant", "turn_on" if on else "turn_off", {"entity_id": entities}, blocking=True)
            except HomeAssistantError as err:
                _LOGGER.warning("Luci di Natale: %s non riuscito su %s: %s", "accensione" if on else "spegnimento", entities, err)

        self.hass.async_create_task(_run())

    @callback
    def _retry_unreachable(self) -> None:
        if not self._retry:
            return
        if self._retry_until is None or dt_util.now() > self._retry_until:
            self._retry.clear()
            return
        for entity, on in list(self._retry.items()):
            st = self.hass.states.get(entity)
            if st is None or st.state not in ("on", "off"):
                continue
            del self._retry[entity]
            if (st.state == "on") != on:
                self._call(on, [entity])

    @callback
    def action(self, action: str, zone: str | None = None) -> bool:
        """Dalla scheda: accende o spegne adesso le luci di una zona (tutte, senza ``zone``), senza cambiare il programma."""
        if action not in ("on", "off") or (zone is not None and zone not in ZONES):
            return False
        entities = self.config.zone(zone).entities if zone else tuple(self.config.all_entities())
        if not entities:
            return False
        self._call(action == "on", list(entities))
        return True

    # ------------------------------------------------------------------ impostazioni
    @callback
    def apply_options(self) -> None:
        """Impostazioni cambiate: si applicano subito. Una luce aggiunta durante un orario si accende con le altre."""
        old = self.config
        self.config = Config.from_dict(self._get_options())
        was_on = {key: self._desired[key] is True for key in ZONES}
        self._evaluate(force=True)
        for key in ZONES:
            if was_on[key] and self._desired[key] is True:
                added = [e for e in self.config.zone(key).entities if e not in old.zone(key).entities]
                if added:
                    self._switch(True, added)

    # ------------------------------------------------------------------ dati per le entità e per la scheda
    @property
    def status(self) -> str:
        return overall(self.config, self.plans)[0]

    def zone_status(self, key: str) -> str:
        return status(self.config.zone(key), self.plans[key])

    @staticmethod
    def _state(status_: str, p: Plan) -> dict[str, Any]:
        return {
            "status": status_,
            "on_now": p.on_now,
            "in_period": p.in_period,
            "next": p.next_time.isoformat() if p.next_time else None,
            "next_action": None if p.next_on is None else ("on" if p.next_on else "off"),
        }

    def info(self) -> dict[str, Any]:
        overall_status, overall_plan = overall(self.config, self.plans)
        data = self.config.to_dict()
        for key in ZONES:
            data["zones"][key]["state"] = self._state(self.zone_status(key), self.plans[key])
        return {"title": TITLE, **data, "state": self._state(overall_status, overall_plan)}
