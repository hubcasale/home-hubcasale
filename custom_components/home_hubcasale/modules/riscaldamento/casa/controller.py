"""Casa: chi c'è, finestre aperte da troppo e avvisi sui telefoni.

Le persone si scelgono fra le `person.*` di Home Assistant (che seguono il telefono di ognuno): da lì nasce «Nessuno in
casa», usato da termostato e stufa. Le finestre aperte le mostra la scheda delle stanze. Gli avvisi vanno ai telefoni con
l'app di Home Assistant delle persone scelte, senza automazioni.
"""
from __future__ import annotations

import logging
from collections.abc import Callable
from datetime import datetime, timedelta
from typing import Any

from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_state_change_event, async_track_state_report_event, async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util, slugify

from ..const import DOMAIN
from ..partenza import EVENT_ALERT
from .logic import SILENT, STARTUP_GRACE, UNKNOWN, Presence, Settings, duration_text, should_close, stuck_phones, worth_alert

_LOGGER = logging.getLogger(__name__)
SIGNAL = f"{DOMAIN}_casa_update"
DATA_CASA = f"{DOMAIN}_casa"
TICK = timedelta(seconds=30)
TAG_WINDOWS = "finestre_aperte"


def _num(value: Any) -> float | None:
    try:
        v = float(value)
    except (TypeError, ValueError):
        return None
    return v if v == v else None


class CasaController:
    def __init__(self, hass: HomeAssistant, hub_id: str, settings: Settings, save: Callable[[dict[str, Any]], None],
                 climates: Callable[[], list[Any]], links: Callable[..., dict[str, bool]] | None = None) -> None:
        self.hass, self.hub_id, self.settings, self._save_settings, self._climates = hass, hub_id, settings, save, climates
        self._links = links or (lambda _e: {})
        self._silent: dict[str, datetime] = {}        # finestre aperte il cui sensore tace, da quando
        self.presence = Presence()
        self.guests = False
        self.opened: dict[str, datetime] = {}         # finestra -> da quando è aperta (si salva: un riavvio non azzera)
        self._alerted: set[str] = set()               # finestre già avvisate, finché non si chiudono
        self.seen: dict[str, datetime] = {}           # persona -> ultimo segnale di un suo telefono (si salva: un riavvio non conta)
        self._told: set[str] = set()                  # telefoni fermi già segnalati, finché non si rifanno vivi
        self._trackers: dict[str, tuple[str, ...]] = {}
        self._homes: tuple[frozenset[str], datetime] | None = None      # chi è in casa, e da quando è così
        self._sent: set[str] = set()                  # telefoni che hanno in vista l'avviso delle finestre
        self._store: Store = Store(hass, 1, f"{DOMAIN}.casa")
        self._unsubs: list[Callable[[], None]] = []
        self._track: Callable[[], None] | None = None
        self._start = dt_util.utcnow()

    # ---- ciclo di vita
    async def async_start(self) -> None:
        saved = await self._store.async_load() or {}
        self._start = dt_util.utcnow()
        self.guests = saved.get("ospiti") is True
        self.presence.empty = saved.get("vuota") is True
        for k, v in (saved.get("aperte") or {}).items():
            at = dt_util.parse_datetime(v) if isinstance(v, str) else None
            if at is not None:
                self.opened[k] = at
        for k, v in (saved.get("segnali") or {}).items():
            at = dt_util.parse_datetime(v) if isinstance(v, str) else None
            if at is not None:
                self.seen[k] = at
        self._told = {x for x in saved.get("fermi") or [] if isinstance(x, str)}
        self._alerted = {x for x in saved.get("avvisate") or [] if isinstance(x, str)}
        self._sent = {x for x in saved.get("telefoni") or [] if isinstance(x, str)}
        self._unsubs.append(async_track_time_interval(self.hass, self._on_tick, TICK))
        self._unsubs.append(self.hass.bus.async_listen(EVENT_ALERT, self._on_alert))
        self._unsubs.append(self.hass.bus.async_listen(er.EVENT_ENTITY_REGISTRY_UPDATED, self._on_registry))
        self._follow()
        self.evaluate()

    async def async_stop(self) -> None:
        for u in self._unsubs:
            u()
        self._unsubs.clear()
        if self._track is not None:
            self._track()
            self._track = None
        await self._async_save()

    async def _async_save(self) -> None:
        await self._store.async_save({
            "ospiti": self.guests, "vuota": self.presence.empty, "aperte": {k: v.isoformat() for k, v in self.opened.items()},
            "segnali": {k: v.isoformat() for k, v in self.seen.items()}, "fermi": sorted(self._told),
            "avvisate": sorted(self._alerted), "telefoni": sorted(self._sent)})

    def _save_soon(self) -> None:
        self.hass.async_create_task(self._async_save())

    def _follow(self) -> None:
        if self._track is not None:
            self._track()
            self._track = None
        ids = [*self.settings.people, *(w["entity"] for w in self.settings.windows)]
        self._trackers = self._trackers_now()
        phones = sorted({t for ts in self._trackers.values() for t in ts})
        stops = []
        if ids:
            stops.append(async_track_state_change_event(self.hass, ids, self._on_event))
        if phones:
            stops.append(async_track_state_change_event(self.hass, phones, self._on_phone))
            stops.append(async_track_state_report_event(self.hass, phones, self._on_phone))
        self._track = lambda: [stop() for stop in stops] and None

    def _trackers_now(self) -> dict[str, tuple[str, ...]]:
        out = {}
        for p in self.settings.people:
            st = self.hass.states.get(p)
            if st is not None:
                out[p] = tuple(st.attributes.get("device_trackers") or ())
        return out

    @callback
    def _on_phone(self, event: Event[Any]) -> None:
        """Un telefono si è fatto vivo. Quello che ricompare dopo un riavvio è la vecchia posizione ripresa: non conta."""
        old = event.data.get("old_state")
        if "old_state" in event.data and (old is None or old.state in UNKNOWN):
            return
        new = event.data.get("new_state")
        if new is None or new.state in UNKNOWN:
            return
        for p, trackers in self._trackers.items():
            if event.data["entity_id"] in trackers:
                self.seen[p] = dt_util.utcnow()
                self._told.discard(p)

    @callback
    def _on_event(self, _event: Event[Any]) -> None:
        self.evaluate()

    @callback
    def _on_tick(self, _now: datetime) -> None:
        self.evaluate()

    @callback
    def update_settings(self, settings: Settings) -> None:
        self.settings = settings
        self._save_settings(settings.to_dict())
        self._follow()
        self.evaluate()

    @callback
    def _on_registry(self, event: Event[Any]) -> None:
        """Una persona, una finestra o un sensore scelti qui cambiano nome: le preferenze li seguono."""
        old, new = event.data.get("old_entity_id"), event.data.get("entity_id")
        if not old or not new or (settings := self.settings.renamed(old, new)) == self.settings:
            return
        for names in (self._alerted,):
            if old in names:
                names.remove(old)
                names.add(new)
        if old in self.opened:
            self.opened[new] = self.opened.pop(old)
        self.update_settings(settings)

    @property
    def starting(self) -> bool:
        return not self.hass.is_running or dt_util.utcnow() - self._start < STARTUP_GRACE

    @property
    def present_people(self) -> list[str]:
        """Le persone scelte che esistono: una cancellata da Home Assistant non deve tenere la casa «occupata» per sempre."""
        return [p for p in self.settings.people if self.starting or self.hass.states.get(p) is not None]

    @callback
    def set_guests(self, on: bool) -> None:
        self.guests = on
        self._save_soon()
        self.evaluate()

    # ---- valutazione
    def _state(self, entity: str) -> str | None:
        st = self.hass.states.get(entity) if entity else None
        return None if st is None else st.state

    @property
    def heating(self) -> bool:
        return any(c[3] == "heating" for c in self._climates())

    @property
    def indoor(self) -> float | None:
        return next((c[2] for c in self._climates() if c[2] is not None), None)

    @property
    def outdoor(self) -> float | None:
        return _num(self._state(self.settings.outdoor))

    @callback
    def evaluate(self) -> None:
        now = dt_util.utcnow()
        before = (self.presence.empty, dict(self.opened), set(self._alerted), set(self._sent), set(self._told))
        self.presence.update(now, [self._state(p) for p in self.present_people], self.guests, self.settings.empty_minutes, self.starting)
        self._update_windows(now)
        self._alert_windows(now)
        self._check_phones(now)
        if before != (self.presence.empty, self.opened, self._alerted, self._sent, self._told):
            self._save_soon()
        async_dispatcher_send(self.hass, SIGNAL)

    def _update_windows(self, now: datetime) -> None:
        wanted = {w["entity"] for w in self.settings.windows}
        for e in [k for k in self.opened if k not in wanted]:
            del self.opened[e]
        for e in wanted:
            st = self.hass.states.get(e)
            if st is None or st.state in UNKNOWN:
                # il sensore tace: per un po' si ricorda com'era
                if e in self.opened and not self.starting and now - self._silent.setdefault(e, now) >= SILENT:
                    del self.opened[e]
                continue
            self._silent.pop(e, None)
            if st.state == "on":
                self.opened.setdefault(e, st.last_changed)
            else:
                self.opened.pop(e, None)
        self._alerted &= set(self.opened)

    def open_windows(self) -> list[dict[str, Any]]:
        """Le finestre aperte adesso, da quella aperta da più tempo; quelle col sensore muto non si mostrano."""
        now, inside, outside = dt_util.utcnow(), self.indoor, self.outdoor
        out = []
        for w in self.settings.windows:
            since = self.opened.get(w["entity"])
            st = self.hass.states.get(w["entity"])
            if since is None or st is None or st.state != "on":
                continue
            out.append({"entity": w["entity"], "nome": st.name, "stanza": w["room"], "da": since.isoformat(),
                        "da_chiudere": should_close(now - since, self.settings.window_minutes, inside, outside)})
        return sorted(out, key=lambda x: x["da"])

    # ---- avvisi
    def phones(self, person: str) -> list[str]:
        """I servizi notify dei telefoni che la persona usa per la presenza (app di Home Assistant)."""
        st = self.hass.states.get(person)
        reg = er.async_get(self.hass)
        out: list[str] = []
        for tracker in (st.attributes.get("device_trackers") or []) if st is not None else []:
            ent = reg.async_get(tracker)
            entry = self.hass.config_entries.async_get_entry(ent.config_entry_id) if ent and ent.platform == "mobile_app" and ent.config_entry_id else None
            if entry is None:
                continue
            for name in (entry.data.get("device_name"), entry.title):
                service = f"mobile_app_{slugify(str(name or ''))}"
                if name and self.hass.services.has_service("notify", service):
                    if service not in out:
                        out.append(service)
                    break
        return out

    def _recipients(self, only_home: bool) -> list[str]:
        people = list(self.settings.alert_people)
        if only_home:
            people = [p for p in people if self._state(p) == "home"] or people
        return list(dict.fromkeys(s for p in people for s in self.phones(p)))

    def _send(self, services: list[str], message: str, title: str | None = None, tag: str | None = None) -> None:
        async def _run() -> None:
            for service in services:
                data: dict[str, Any] = {"message": message, **({"title": title} if title else {}), **({"data": {"tag": tag}} if tag else {})}
                try:
                    await self.hass.services.async_call("notify", service, data, blocking=True)
                except HomeAssistantError as err:
                    _LOGGER.warning("Avviso a %s non riuscito: %s", service, err)

        if services:
            self.hass.async_create_task(_run())

    def _alert_windows(self, now: datetime) -> None:
        if not self.opened and self._sent:
            self._send(sorted(self._sent), "clear_notification", tag=TAG_WINDOWS)
            self._sent.clear()
        if not self.settings.alert_windows or not worth_alert(self.heating, self.indoor, self.outdoor, self.settings.window_delta):
            return
        late = [w for w in self.open_windows() if w["da_chiudere"]]
        if not late or all(w["entity"] in self._alerted for w in late):
            return
        services = self._recipients(only_home=True)
        if not services:
            return
        self._alerted |= {w["entity"] for w in late}
        self._sent |= set(services)
        def n(v: float) -> str:
            return f"{v:.1f}".replace(".", ",")
        text = ", ".join(f"{w['nome']} ({duration_text(now - datetime.fromisoformat(w['da']))})" for w in late) + "."
        if self.outdoor is not None:
            text += f" Fuori {n(self.outdoor)} °C" + (f", in casa {n(self.indoor)} °C." if self.indoor is not None else ".")
        if self.heating:
            text += " Il riscaldamento è acceso."
        self._send(services, text, "Finestra aperta" if len(late) == 1 else "Finestre aperte", TAG_WINDOWS)

    def stuck(self, now: datetime) -> dict[str, str]:
        """Le persone il cui telefono forse non manda più la posizione, col motivo («fermo» o «solo»)."""
        if self.starting or self._homes is None:
            return {}
        people = [p for p in self.present_people if self._trackers.get(p)]
        home = {p for p in self.present_people if self._state(p) in ("home", *UNKNOWN)}
        out = set() if self.guests else set(self.present_people) - home
        return stuck_phones({p: now - self.seen[p] for p in people if p in self.seen}, home, out, now - self._homes[1])

    def _check_phones(self, now: datetime) -> None:
        if self._trackers_now() != self._trackers:
            self._follow()
        for p, trackers in self._trackers.items():
            if p not in self.seen and trackers:
                known = [st.last_updated for t in trackers if (st := self.hass.states.get(t)) is not None]
                if known:
                    self.seen[p] = max(known)
        homes = frozenset(p for p in self.present_people if self._state(p) == "home")
        if self._homes is None or self._homes[0] != homes:
            self._homes = (homes, now)
        if not self.settings.alert_phones:
            return
        for p, why in self.stuck(now).items():
            if p in self._told:
                continue
            services = self._recipients(only_home=False)
            if not services:
                return
            self._told.add(p)
            name = self.hass.states.get(p).name  # type: ignore[union-attr]
            since = dt_util.as_local(self.seen[p])
            when = f"dalle {since:%H:%M}" if since.date() == dt_util.now().date() else f"dal {since:%d/%m} alle {since:%H:%M}"
            text = (f"La casa conta come occupata solo per {name}, ma il suo telefono non si aggiorna {when}. " if why == "solo"
                    else f"Il telefono di {name} non manda la posizione {when}. ")
            self._send(services, text + "Se non è così, apri l'app di Home Assistant su quel telefono e controlla che la posizione sia su «Sempre».",
                       "Telefono fermo?", f"telefono_{p.split('.')[1]}")

    @callback
    def _on_alert(self, event: Event[Any]) -> None:
        """Un avviso importante del modulo (timer saltato, stufa non partita...): a tutte le persone scelte, anche fuori casa."""
        if self.settings.alert_faults:
            d = event.data
            self._send(self._recipients(only_home=False), str(d.get("message", "")), str(d.get("title", "")), str(d.get("tag", "")) or None)

    @callback
    def test_alert(self) -> list[str]:
        services = self._recipients(only_home=False)
        self._send(services, "Gli avvisi di Home Hubcasale arrivano su questo telefono.", "Prova degli avvisi", "prova_avvisi")
        return services

    @callback
    def link(self) -> dict[str, bool]:
        me = er.async_get(self.hass).async_get_entity_id("binary_sensor", DOMAIN, f"{self.hub_id}_casa_nessuno")
        return self._links(me, True) if me else {}  # type: ignore[call-arg]

    # ---- per le entità e la scheda
    @property
    def configured(self) -> bool:
        return bool(self.present_people)

    def info(self) -> dict[str, Any]:
        reg = er.async_get(self.hass)
        now = dt_util.utcnow()
        stuck = self.stuck(now)
        people = []
        for st in self.hass.states.async_all("person"):
            source = self.hass.states.get(str(st.attributes.get("source") or ""))
            people.append({"entity": st.entity_id, "nome": st.name, "fonte": source.name if source else None, "telefoni": self.phones(st.entity_id),
                           "visto": self.seen[st.entity_id].isoformat() if st.entity_id in self.seen else None, "fermo": stuck.get(st.entity_id)})
        known = {p["entity"] for p in people}
        people.extend({"entity": p, "nome": p, "fonte": None, "telefoni": [], "manca": True}
                      for p in dict.fromkeys((*self.settings.people, *self.settings.alert_people)) if p not in known)
        rooms = []
        for c in self._climates():
            rooms.extend(r for r in c[4] if all(o["entity"] != r["entity"] for o in rooms))
        suggested = {r["window"]: r["entity"] for r in rooms if r.get("window")}
        windows = []
        for st in self.hass.states.async_all("binary_sensor"):
            ent = reg.async_get(st.entity_id)
            if st.attributes.get("device_class") in ("window", "door", "opening") and not (ent is not None and ent.hidden_by):
                windows.append({"entity": st.entity_id, "nome": st.name, "stanza": suggested.get(st.entity_id, "")})
        seen = {w["entity"] for w in windows}
        for w in self.settings.windows:
            if w["entity"] not in seen:
                st = self.hass.states.get(w["entity"])
                windows.append({"entity": w["entity"], "nome": st.name if st else w["entity"], "stanza": w["room"], **({} if st else {"manca": True})})
        me = reg.async_get_entity_id("binary_sensor", DOMAIN, f"{self.hub_id}_casa_nessuno")
        return {
            "settings": self.settings.to_dict(),
            "collegati": self._links(me),
            "vuota": self.presence.empty if self.configured else None,
            "ospiti": self.guests,
            "persone": sorted(people, key=lambda p: p["nome"].lower()),
            "finestre": sorted(windows, key=lambda w: w["nome"].lower()),
            "stanze": [{"entity": r["entity"], "nome": r["name"]} for r in rooms],
            "aperte": self.open_windows(),
            "fuori": self.outdoor,
            "in_casa": self.indoor,
        }
