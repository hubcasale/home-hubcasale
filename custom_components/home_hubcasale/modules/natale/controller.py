"""Il controllore delle luci di Natale: all'inizio di un orario accende le luci scelte, alla fine le spegne.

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
from .engine import Plan, Settings, plan, status

_LOGGER = logging.getLogger(__name__)


class NataleController:
    """``get_options`` legge le impostazioni del modulo dalle opzioni della voce di Home Hubcasale."""

    def __init__(self, hass: HomeAssistant, entry_id: str, get_options: Callable[[], dict[str, Any]]) -> None:
        self.hass = hass
        self.entry_id = entry_id
        self._get_options = get_options
        self.settings = Settings.from_dict(get_options())
        self.plan: Plan = Plan(False, False)
        self._plan_day: date | None = None
        #: ultimo stato voluto applicato: True acceso, False spento, None il programma non comanda (spento o senza luci)
        self._desired: bool | None = None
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
        self._desired = saved.get("desired") if isinstance(saved.get("desired"), bool) else None
        self._evaluate(force=True)
        self._unsubs.append(async_track_time_interval(self.hass, self._on_tick, timedelta(seconds=TICK_SECONDS)))

    async def async_stop(self) -> None:
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        await self._async_save()

    async def _async_save(self) -> None:
        await self._store.async_save({"desired": self._desired})

    # ------------------------------------------------------------------ orologio
    def _sun(self, kind: str, day: date) -> datetime | None:
        return get_astral_event_date(self.hass, SUN_EVENT_SUNSET if kind == "sunset" else SUN_EVENT_SUNRISE, day)

    @callback
    def _on_tick(self, _now: datetime) -> None:
        self._evaluate()
        self._retry_unreachable()

    @callback
    def _evaluate(self, force: bool = False) -> None:
        """Ricalcola il piano quando serve e, se lo stato voluto è cambiato, accende o spegne."""
        now = dt_util.now()
        today = now.date()
        changed = False
        if force or today != self._plan_day or (self.plan.next_time is not None and now >= self.plan.next_time):
            new = plan(self.settings, now, dt_util.get_default_time_zone(), self._sun)
            changed = new != self.plan
            self.plan, self._plan_day = new, today
        desired = self.plan.on_now if self.settings.enabled and self.settings.entities else None
        if desired != self._desired:
            if desired is True:
                self._switch(True, self.settings.entities)
            elif desired is False and self._desired is True:
                self._switch(False, self.settings.entities)
            self._desired = desired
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
    def action(self, action: str) -> bool:
        """Dalla scheda: accende o spegne adesso tutte le luci scelte, senza cambiare il programma."""
        if action not in ("on", "off") or not self.settings.entities:
            return False
        self._call(action == "on", list(self.settings.entities))
        return True

    # ------------------------------------------------------------------ impostazioni
    @callback
    def apply_options(self) -> None:
        """Impostazioni cambiate: si applicano subito. Una luce aggiunta durante un orario si accende con le altre."""
        old = self.settings
        self.settings = Settings.from_dict(self._get_options())
        was_on = self._desired is True
        self._evaluate(force=True)
        if was_on and self._desired is True:
            added = [e for e in self.settings.entities if e not in old.entities]
            if added:
                self._switch(True, added)

    # ------------------------------------------------------------------ dati per le entità e per la scheda
    @property
    def status(self) -> str:
        return status(self.settings, self.plan)

    def info(self) -> dict[str, Any]:
        return {
            "title": TITLE,
            **self.settings.to_dict(),
            "state": {
                "status": self.status,
                "on_now": self.plan.on_now,
                "in_period": self.plan.in_period,
                "next": self.plan.next_time.isoformat() if self.plan.next_time else None,
                "next_action": None if self.plan.next_on is None else ("on" if self.plan.next_on else "off"),
            },
        }
