"""Il "cervello" del termostato: modalità, programma settimanale, timer, antigelo e assenza.

Non misura niente da sé: comanda un `climate.*` esistente. Le azioni partono solo ai cambi (inizio o fine di una fascia,
scadenza del timer, uscita o rientro di casa), così il termostato resta libero di essere cambiato a mano.

Col termostato a muro (pannello ESPHome, dal 15/12/2026) il programma e la regolazione stanno nel pannello: qui si fa solo
da telecomando (vedi pannello.py e i metodi _panel_*), e la casa vuota diventa il preset «away» del pannello.
"""
from __future__ import annotations

import asyncio
import logging
from collections.abc import Callable
from datetime import datetime, timedelta
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from ..avviso import async_alert
from ..domanda import Question, ask, can_ask, close, hour_text, ready
from ..partenza import AFTER_AS_BEFORE, resolve_start, utc
from .const import CONF_AWAY, CONF_CLIMATE, CONF_GUESTS, CONF_TEMP, DOMAIN, ROOM_STARTUP_GRACE_SECONDS, SIGNAL_UPDATE, STORAGE_VERSION, TICK_SECONDS
from .logic import (
    HVAC_ACTIVE, MODE_MANUAL, MODE_OFF, MODE_PROGRAM, Settings, clamp_target, decide_mode, drive_setpoint, floor_at,
    format_minutes, format_temp, is_idle, pump_wait, room_call_confirmed, timer_target, valid_temp,
)
from .pannello import (
    CALC_MODES, PANEL_AFTER, PANEL_ENTITIES, TIMER_SKIPPED, PanelTimer, days_to_schedule, panel_mode, parse_panel_timer, rooms_hash,
    rooms_text, schedule_to_days, settings_to_panel, shelly_power_url,
)
from .schedule import Schedule
from .valvole import ValveRoom, all_known, bars_text, enough, room_from_state, rooms_ask, valves_awake

_LOGGER = logging.getLogger(__name__)
#: risposte a «in casa non c'è nessuno»
ANSWER_IDLE, ANSWER_GO_ON = "riposo", "continua"
AWAY_LOST = timedelta(hours=3)     # quanto resta l'antigelo a casa vuota se il sensore dell'assenza sparisce
OWN_CHANGE_SECONDS = 20     # una variazione del termostato entro tanti secondi da un nostro comando è nostra
BOILER_RETRY = timedelta(minutes=3)      # se il cloud della caldaia sbaglia si riprova dopo tanto...
BOILER_TRIES = 5                         # ... al massimo tante volte
BOILER_IDLE_SECONDS = 30
PANEL_CONFIRM_SECONDS = 8   # quanto si aspetta che il pannello confermi un timer
VALVES_REPEAT = timedelta(minutes=2)     # ogni quanto si ripete al pannello se le stanze chiedono (la richiesta gli scade dopo 10)
VALVES_WAIT = timedelta(minutes=5)       # quanto si aspetta una stanza che non si legge prima di dire «non chiedono»
VALVES_STALE = timedelta(hours=6)        # un termometro muto da tanto non vale più
REST_SURE = timedelta(minutes=15)        # una valvola si crede sveglia solo dopo tanto: vedi _valves_rest
PANEL_LOST = timedelta(minutes=10)       # il pannello muto per meno non sveglia le valvole
VALVES_STUCK = timedelta(minutes=10)     # valvole che non muove nessuno mentre servono: dopo tanto si avvisa
REST_RETRY = timedelta(minutes=1)        # un comando di riposo o di risveglio non riuscito si ripete dopo tanto
BARS_EVERY = timedelta(seconds=15)       # le barre sullo schermo non si mandano più spesso di così
PANEL_CONFIRM_SKEW = 120    # differenza ammessa fra l'orologio del pannello e quello di Home Assistant


class TimerError(HomeAssistantError):
    """Il timer chiesto non si può impostare (o il termostato non l'ha confermato): il messaggio è per l'utente."""


def sources_of(data: Any) -> tuple[Any, Any, Any, Any]:
    """Le entità collegate alla voce: termostato, sensore di temperatura, assenza, ospiti (None se mancano)."""
    return (data.get(CONF_CLIMATE), data.get(CONF_TEMP) or None, data.get(CONF_AWAY) or None, data.get(CONF_GUESTS) or None)


def _parse_dt(value: Any) -> datetime | None:
    if not isinstance(value, str):
        return None
    return dt_util.parse_datetime(value)


class TermoController:
    """Una voce di configurazione = un termostato."""

    CATCH_UP = timedelta(minutes=10)     # dopo un riavvio si recupera al massimo l'ultimo evento degli ultimi 10 minuti

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.settings = Settings.from_dict(entry.options)
        self.schedule = Schedule()
        self.timer_until: datetime | None = None
        self.timer_temp: float | None = None
        self.last_action: dict[str, Any] | None = None
        self.away_applied = False
        self.away_override_until: datetime | None = None
        self._away_since: datetime | None = None
        self._back: float | None = None                 # in manuale: l'obiettivo da rimettere al rientro
        self.question: Question | None = None           # la domanda fatta per questa uscita (preferenza «chiedi»), con la risposta
        self._away_lost_at: datetime | None = None      # da quando, a casa vuota, il sensore dell'assenza non si legge
        self._last_sched_check: datetime | None = None
        self._last_cmd: datetime | None = None
        self.boiler_paused: str | None = None     # l'interruttore del programma della caldaia che abbiamo spento per il timer
        self.boiler_started: str | None = None    # la caldaia (climate) che abbiamo acceso noi all'avvio del timer
        self._boiler_tried = False                # in questo timer la caldaia era già accesa o l'abbiamo già accesa: non si insiste
        self._boiler_fails = 0                    # accensioni non riuscite in questo timer (il cloud ogni tanto sbaglia)
        self._boiler_retry: datetime | None = None
        self._boiler_idle: datetime | None = None    # da quando il termostato non ha più bisogno della caldaia accesa dal timer
        self._boiler_busy = False
        # il vecchio blocco del puffer (tolto con la 0.8.23) aveva lasciato il termostato spento: va riacceso una volta
        self._old_gate_held = False
        self.gate_waiting = False    # il termostato chiede calore ma la centralina tiene ferma la pompa dei radiatori
        # regolazione col sensore collegato: l'obiettivo voluto (quello del termostato diventa solo un comando),
        # se la stanza chiede calore e gli ultimi obiettivi scritti da noi (per riconoscere i cambi fatti a mano)
        self.desired: float | None = None
        self.calling = False
        self._below_since: datetime | None = None      # da quando la stanza è sotto la soglia di ripartenza (conferma)
        self._desired_seen: float | None = None         # l'ultimo obiettivo voluto visto: se cambia, la richiesta parte subito
        self._reached = True                            # la stanza ha raggiunto l'obiettivo voluto (da allora vale l'isteresi)
        self._grace_until: datetime | None = None       # fino a quando, dopo l'avvio, non parte una nuova richiesta
        self._sent: list[tuple[datetime, float]] = []
        # temperature minime: a riposo, la stanza sotto la minima fa scaldare fino a minima + isteresi
        self.floor_calling = False
        self._floor_below_since: datetime | None = None
        self._floor_until: float | None = None           # dove si ferma la minima che sta scaldando (resta anche se cambia la fascia)
        self._store: Store = Store(hass, STORAGE_VERSION, f"{DOMAIN}.{entry.entry_id}")
        self._unsubs: list = []
        self.sources = sources_of(entry.data)
        # termostato a muro: le sue entità (chiave di PANEL_ENTITIES -> entity_id) e il prefisso delle sue azioni ESPHome
        self.panel: dict[str, str] | None = None
        self.panel_prefix: str | None = None
        self._panel_unsub: Any = None
        self._timer_text: str | None = None          # il sensore del timer com'era all'ultimo comando nostro: finché non cambia è vecchio
        self.timer_replaced: str | None = None       # l'inizio della prenotazione tolta dall'ultimo timer avviato senza scheda (per la voce)
        self._timer_last: PanelTimer | None = None   # l'ultimo timer raccontato dal pannello, per quando non risponde
        self._skipped_told: str | None = None        # l'inizio dell'ultimo timer saltato già segnalato
        self._rooms_sent: tuple[tuple[str, str], datetime] | None = None    # ultimo elenco di stanze (testo e calcolo) mandato al pannello, e quando
        self._rooms_wait: datetime | None = None    # da quando si aspetta che MQTT ritrovi i sensori delle stanze
        self._rooms_lost: set[str] = set()          # ... e quelli dati per persi
        # le stanze con le valvole: chiedono calore? (None = non si sa) e l'ultima cosa detta al pannello
        self.valves_asking: bool | None = None
        self._valves_sent: tuple[tuple[int, int, int], datetime] | None = None
        self.valves_resting: set[str] = set()          # gli interruttori «Rilascia dispositivi» accesi da noi (si salvano)
        self._rest_tried: dict[str, tuple[bool, datetime]] = {}
        self._rest_off: dict[str, datetime] = {}        # da quando una valvola nostra risulta sveglia
        self._panel_lost: datetime | None = None
        self._valves_stuck: datetime | None = None
        self._stuck_told = False
        self._valves_lost: datetime | None = None                   # da quando manca la lettura di una stanza che conta
        self._bars_sent: tuple[str, datetime] | None = None         # le barre delle stanze mandate allo schermo del pannello

    # ------------------------------------------------------------------ entità collegate
    @property
    def climate_entity(self) -> str:
        return self.entry.data[CONF_CLIMATE]

    @property
    def temp_entity(self) -> str | None:
        return self.entry.data.get(CONF_TEMP) or None

    @property
    def away_entity(self) -> str | None:
        return self.entry.data.get(CONF_AWAY) or None

    @property
    def guests_entity(self) -> str | None:
        return self.entry.data.get(CONF_GUESTS) or None

    @property
    def signal(self) -> str:
        return SIGNAL_UPDATE.format(self.entry.entry_id)

    # ------------------------------------------------------------------ ciclo di vita
    async def async_start(self) -> None:
        saved = await self._store.async_load() or {}
        now = dt_util.now()
        self.schedule = Schedule.from_dict(saved.get("schedule"))
        self.timer_until = _parse_dt(saved.get("timer_until"))
        self.timer_temp = valid_temp(saved.get("timer_temp"))
        self.last_action = saved.get("last_action") if isinstance(saved.get("last_action"), dict) else None
        self._last_sched_check = _parse_dt(saved.get("last_sched_check"))
        told = saved.get("timer_saltato")
        self._skipped_told = told if isinstance(told, str) else None
        self.away_applied = saved.get("away_applied") is True
        self.away_override_until = _parse_dt(saved.get("away_override_until"))
        self.question = Question.from_dict(saved.get("domanda"))
        self._back = valid_temp(saved.get("rimetti"))
        paused = saved.get("boiler_paused")
        self.boiler_paused = paused if isinstance(paused, str) and paused else None
        started = saved.get("boiler_started")
        self.boiler_started = started if isinstance(started, str) and started else None
        self._boiler_tried = saved.get("boiler_tried") is True or self.boiler_started is not None
        self._old_gate_held = saved.get("gate_held") is True
        resting = saved.get("valvole_a_riposo")
        self.valves_resting = {e for e in resting if isinstance(e, str)} if isinstance(resting, list) else set()
        self.desired = valid_temp(saved.get("room_desired"))
        self.calling = saved.get("room_calling") is True
        self._reached = saved.get("room_reached") is not False
        self._desired_seen = self.desired
        self.floor_calling = saved.get("floor_calling") is True and self.desired is None
        self._floor_until = valid_temp(saved.get("floor_until")) if self.floor_calling else None
        self._grace_until = now + timedelta(seconds=ROOM_STARTUP_GRACE_SECONDS)
        last_sent = valid_temp(saved.get("room_last_sent"))
        if last_sent is not None:
            self._sent = [(now, last_sent)]
        entities = [e for e in (self.climate_entity, self.temp_entity, self.away_entity, self.guests_entity, self.settings.pump_block_entity) if e]
        self._unsubs.append(async_track_state_change_event(self.hass, entities, self._on_event))
        self._unsubs.append(async_track_time_interval(self.hass, self._on_tick, timedelta(seconds=TICK_SECONDS)))
        away = self._away_state()
        if away:
            st = self.hass.states.get(self.away_entity) if self.away_entity else None
            self._away_since = st.last_changed if st is not None else now
        self._evaluate(now, startup=True)

    async def async_stop(self) -> None:
        if self._panel_unsub is not None:
            self._panel_unsub()
            self._panel_unsub = None
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        await self._async_save()

    async def _async_save(self) -> None:
        await self._store.async_save(
            {
                "schedule": self.schedule.to_dict(),
                "timer_until": self.timer_until.isoformat() if self.timer_until else None,
                "timer_temp": self.timer_temp,
                "last_action": self.last_action,
                "last_sched_check": self._last_sched_check.isoformat() if self._last_sched_check else None,
                "away_applied": self.away_applied,
                "away_override_until": self.away_override_until.isoformat() if self.away_override_until else None,
                "domanda": self.question.to_dict() if self.question else None,
                "rimetti": self._back,
                "boiler_paused": self.boiler_paused,
                "boiler_started": self.boiler_started,
                "boiler_tried": self._boiler_tried,
                "room_desired": self.desired,
                "room_calling": self.calling,
                "room_reached": self._reached,
                "room_last_sent": self._sent[-1][1] if self._sent else None,
                "floor_calling": self.floor_calling,
                "floor_until": self._floor_until,
                "timer_saltato": self._skipped_told,
                "valvole_a_riposo": sorted(self.valves_resting),
            }
        )

    def _save_soon(self) -> None:
        self.hass.async_create_task(self._async_save())

    @callback
    def update_settings(self, settings: Settings) -> None:
        self.settings = settings
        if self.question is not None and not (settings.away_setback and settings.away_ask):
            self._drop_question()
        if self.panel is not None:
            self._panel_push_settings()
        self._evaluate(dt_util.now())

    # ------------------------------------------------------------------ eventi
    @callback
    def _on_event(self, event: Event[EventStateChangedData]) -> None:
        now = dt_util.now()
        if self._back is not None and event.data["entity_id"] == self.climate_entity and not self._own_change(now):
            old, new = event.data["old_state"], event.data["new_state"]
            if old is not None and new is not None and new.state == "off" and old.state not in ("off", "unavailable", "unknown"):
                self._back = None                    # spento a mano: resta spento, anche al rientro o a fine timer
        if self.panel is None and event.data["entity_id"] == self.climate_entity and self.away_applied and not self._own_change(now):
            # qualcuno ha agito sul termostato a mano mentre la casa è vuota: lo si rispetta per un po'
            self._start_override(now)
        self._evaluate(now)

    @callback
    def _on_tick(self, now: datetime) -> None:
        self._evaluate(dt_util.now())

    def _own_change(self, now: datetime) -> bool:
        return self._last_cmd is not None and (now - self._last_cmd).total_seconds() < OWN_CHANGE_SECONDS

    def _start_override(self, now: datetime) -> None:
        self.away_override_until = now + timedelta(hours=self.settings.timer_max_hours)
        self._save_soon()

    # ------------------------------------------------------------------ lettura del termostato
    def _device(self) -> tuple[str | None, float | None, float | None, str | None]:
        """(modo, obiettivo, sonda interna, azione) così come li dice il termostato; None dove non si sa."""
        st = self.hass.states.get(self.climate_entity)
        if st is None or st.state in ("unavailable", "unknown"):
            return None, None, None, None
        return (st.state, valid_temp(st.attributes.get("temperature")), valid_temp(st.attributes.get("current_temperature")),
                st.attributes.get("hvac_action"))

    def _room(self) -> float | None:
        """La temperatura del sensore collegato; None se non c'è o non risponde."""
        ts = self.hass.states.get(self.temp_entity) if self.temp_entity else None
        return valid_temp(ts.state) if ts is not None else None

    @property
    def room_control(self) -> bool:
        """Il riscaldamento segue il sensore collegato (preferenza accesa e sensore indicato)."""
        return self.panel is None and self.settings.room_sensor_control and self.temp_entity is not None

    def _climate(self) -> tuple[str | None, float | None, float | None, str | None]:
        """(modo, obiettivo, temperatura ambiente, azione); None dove non si sa.

        Col sensore collegato che regola, l'obiettivo è quello voluto (non quello scritto sul termostato per farlo
        scaldare o fermare) e l'azione è la richiesta di calore della stanza.
        """
        mode, target, current, action = self._device()
        if mode is None:
            return None, None, None, None
        if self.panel is not None:
            return mode, target, current, action      # il pannello regola da sé, con la temperatura della casa
        room = self._room()
        if room is not None:
            current = room
        if self.room_control and self.desired is not None and mode in HVAC_ACTIVE:
            target = self.desired
            if room is not None:
                action = "heating" if self.calling else "idle"
        elif self.room_control and self.desired is None and self.floor_calling and mode in HVAC_ACTIVE:
            # la minima sta scaldando: l'obiettivo è dove si ferma (minima + isteresi), non quello scritto sul termostato
            fl = self.floor_now(dt_util.now())
            if fl is not None:
                target, action = self._floor_goal(fl), "heating"
        return mode, target, current, action

    def _floor_goal(self, fl: tuple[float, str]) -> float:
        """Fin dove scalda la minima: minima + isteresi. Se sta già scaldando tiene l'obiettivo con cui è partita (o quello
        nuovo, se più alto): al cambio fra giorno e notte un riscaldamento iniziato non si interrompe a metà (12/12/2026:
        all'01:00 la minima di notte aveva fermato la caldaia dopo 26 minuti di lavoro)."""
        goal = round(fl[0] + self.settings.floor_hysteresis, 1)
        if self.floor_calling and self._floor_until is not None:
            goal = max(goal, self._floor_until)
        return goal

    def floor_now(self, now: datetime) -> tuple[float, str] | None:
        """La minima che vale adesso, se può agire: preferenza accesa, regolazione col sensore, casa non vuota, nessun timer."""
        if not self.room_control or self.away_applied or self.timer_until is not None:
            return None
        return floor_at(self.settings, now)

    @property
    def available(self) -> bool:
        return self._climate()[0] is not None

    def _away_state(self) -> bool:
        if not self.away_entity:
            return False
        away = self.hass.states.get(self.away_entity)
        if away is None or away.state != "on":
            return False
        guests = self.hass.states.get(self.guests_entity) if self.guests_entity else None
        return not (guests is not None and guests.state == "on")

    def _away_lost(self, now: datetime) -> bool:
        """A casa vuota il sensore dell'assenza non si legge (ricarica, riavvio): non è un rientro, si lascia tutto com'è.
        Dopo qualche ora invece si torna al programma: un sensore sparito non deve tenere la casa in antigelo."""
        st = self.hass.states.get(self.away_entity) if self.away_entity else None
        guests = self.hass.states.get(self.guests_entity) if self.guests_entity else None
        if not (self.away_applied or self.question is not None) or not self.away_entity or (guests is not None and guests.state == "on") \
                or (st is not None and st.state not in ("unknown", "unavailable")):
            self._away_lost_at = None
            return False
        self._away_lost_at = self._away_lost_at or now
        return now - self._away_lost_at < AWAY_LOST

    # ------------------------------------------------------------------ casa vuota: antigelo da solo o domanda sui telefoni
    def _drop_question(self) -> None:
        if self.question is not None and ready(self.hass):
            if self.question.open:
                close(self.hass, self.entry.entry_id)
            self.question = None
            self._save_soon()

    @property
    def question_state(self) -> str | None:
        return None if self.question is None else self.question.answer or "aperta"

    @property
    def _programmed(self) -> bool:
        return self.schedule.enabled and bool(self.schedule.slots)

    @property
    def _told_idle(self) -> bool:
        """Qualcuno ha risposto «antigelo» e non è ancora stato messo."""
        return self.question is not None and self.question.answer == ANSWER_IDLE and not self.away_applied

    def _booked(self, now: datetime) -> str:
        """Il timer prenotato sul pannello scalda anche a casa vuota (l'ha voluto qualcuno): lo si ricorda."""
        t = self.timer_info()
        return "" if t is None or t["running"] else f" Il timer prenotato per le {hour_text(datetime.fromisoformat(t['start']), now)} parte comunque."

    def _heating_plan(self, now: datetime) -> str | None:
        """Cosa farà il riscaldamento se nessuno tocca niente, detto a parole; None se resta comunque a riposo."""
        if self.timer_until is not None:
            # quello del pannello finisce comunque: se poi c'è altro da fermare lo si chiede dopo
            return None if self.timer_plan else f"Il timer scalda fino alle {hour_text(self.timer_until, now)}."
        program = self._programmed
        nxt = self.schedule.next_event(now) if program else None
        until = f" fino alle {hour_text(nxt[1], now)}." if nxt is not None else "."
        mode, target, _cur, _act = self._climate()
        manual = target is not None and not self.floor_calling and not is_idle(mode, target, self.settings)
        if manual and (self.expected is None or abs(target - self.expected) > 0.05):
            return f"Il termostato tiene {format_temp(target)} °C{until}"
        if program and self.expected is not None:
            return f"Il programma scalda a {format_temp(self.expected)} °C{until}"
        if nxt is not None and nxt[2] is not None:
            return f"Il programma riparte alle {hour_text(nxt[1], now)} con {format_temp(nxt[2])} °C."
        floor = self.floor_info()
        return f"La minima tiene la casa almeno a {format_temp(floor['temp'])} °C." if floor is not None else None

    def _away_due(self, now: datetime) -> bool:
        """Casa vuota e antigelo non ancora messo: è ora? Con «chiedi» solo se qualcuno ha risposto di sì."""
        q = self.question
        if q is not None and q.answer == ANSWER_IDLE:
            return True
        assert self._away_since is not None
        if q is None and (now - self._away_since).total_seconds() < self.settings.away_minutes * 60:
            return False
        if not self.settings.away_ask:
            return True
        if (q is not None and not q.open) or not ready(self.hass):
            return False
        plan = self._heating_plan(now)
        if plan is None:
            if q is not None and self.timer_until is None:
                self._drop_question()                # spento da fuori a domanda aperta: non serve più
            return False
        if q is not None and not q.repeat(now):
            return False
        q = q or Question("uscita", now)
        if ask(self.hass, self.entry.entry_id, q, "In casa non c'è nessuno", f"{plan} Senza risposta continua così.{self._booked(now)}",
               [(ANSWER_IDLE, "Antigelo fino al rientro"), (ANSWER_GO_ON, "Continua così")]):
            q.asked = now
            self.question = q
            self._save_soon()
        return False                                 # nessun telefono (o non ancora pronto): si riprova al prossimo giro

    def _watch_away(self, now: datetime) -> None:
        """Il termostato non risponde: niente comandi, ma uscite e rientri si vedono lo stesso, e la domanda li segue."""
        if self._away_lost(now):
            return
        if self._away_state():
            self._away_since = self._away_since or now
        else:
            self._away_since = None
            self._drop_question()

    @callback
    def answer(self, token: str, choice: str, who: str | None) -> bool:
        """La risposta da un telefono; False se la domanda non vale più. Vale la prima: le altre non cambiano niente."""
        q = self.question
        if q is None or q.token != token or choice not in (ANSWER_IDLE, ANSWER_GO_ON):
            return False
        if q.open:
            q.answer = choice
            self._save_soon()
            now = dt_util.now()
            timer = "Finito il timer il" if self.timer_plan and self.timer_until is not None else "Il"
            text = (f"{timer} riscaldamento va all'antigelo e riprende da solo al rientro.{self._booked(now)}" if choice == ANSWER_IDLE
                    else "Il riscaldamento continua come previsto.")
            close(self.hass, self.entry.entry_id, "Casa vuota", text + (f" L'ha scelto {who}." if who else ""))
            self._evaluate(now)
        return True

    # ------------------------------------------------------------------ valutazione
    @callback
    def _evaluate(self, now: datetime, startup: bool = False) -> None:
        if self.panel is None:
            self._panel_find()
        if self.panel is not None:
            if self.available:
                self._panel_run(now)
            else:
                self._valves_sent = self._bars_sent = None      # quando torna va ridetto subito
                self._panel_lost = self._panel_lost or now
                if now - self._panel_lost >= PANEL_LOST:
                    self._valves_rest(now, awake=True)          # non si sa cosa fa il pannello: meglio valvole che lavorano
                if self.timer_until is not None and now >= self.timer_until:
                    self._cancel_timer_quiet()      # pannello scollegato: il timer che si conosceva è finito lo stesso
                self._watch_away(now)
            self._run_boiler_program(now)
            self._run_pump_wait()
            async_dispatcher_send(self.hass, self.signal)
            return
        if self.available:
            if self.timer_until is not None and now >= self.timer_until:
                self._end_timer(now, "timer")
            self._run_away(now, startup)
            self._run_schedule(now, startup)
            self._run_room(now)
        else:
            self._watch_away(now)
        self._run_boiler_program(now)
        self._run_pump_wait()
        async_dispatcher_send(self.hass, self.signal)

    # ------------------------------------------------------------------ pompa fermata dalla centralina
    def pump_blocked(self) -> bool:
        """Un altro dispositivo (la centralina del locale caldaia) tiene ferma la pompa dei radiatori?"""
        entity = self.settings.pump_block_entity
        st = self.hass.states.get(entity) if entity else None
        return st is not None and st.state == "on"

    @callback
    def _run_pump_wait(self) -> None:
        """Il blocco della pompa col puffer freddo lo fa la centralina: qui non si comanda niente, si dice solo che il
        riscaldamento aspetta (il termostato chiede calore ma la pompa è ferma)."""
        s = self.settings
        st = self.hass.states.get(self.climate_entity)
        if st is None or st.state in ("unavailable", "unknown"):
            return
        _mode, target, _current, action = self._climate()
        self.gate_waiting = pump_wait(self.pump_blocked(), st.state, target, action, s)
        if self._old_gate_held:
            # ultimo strascico del vecchio blocco: il termostato era stato spento da noi, si riaccende se deve scaldare
            self._old_gate_held = False
            self._save_soon()
            if st.state == "off" and target is not None and target > s.antigelo + 0.01:
                self._call_many([("climate", "set_hvac_mode", {"entity_id": self.climate_entity, "hvac_mode": "heat"})])
                self._remember("riscaldamento", "blocco del puffer tolto", dt_util.now(), self._climate()[1])

    # ------------------------------------------------------------------ regolazione col sensore collegato
    def _is_ours(self, setpoint: float, now: datetime) -> bool:
        """L'obiettivo che il termostato mostra l'abbiamo scritto noi? (l'ultimo scritto, o uno degli ultimi minuti)"""
        if not self._sent:
            return False
        if abs(self._sent[-1][1] - setpoint) < 0.01:
            return True
        return any(abs(v - setpoint) < 0.01 and (now - at).total_seconds() < 120 for at, v in self._sent)

    def _drive(self, internal: float | None, setpoint: float | None, now: datetime) -> float | None:
        """Aggiorna la richiesta di calore e dice l'obiettivo da scrivere sul termostato (None = va bene quello che ha).

        Una richiesta NUOVA, a parità di obiettivo, parte solo se la stanza resta sotto la soglia per `room_confirm_minutes`
        (un picco del sensore non conta) e non nei primi minuti dopo l'avvio; con un obiettivo nuovo (programma, scheda,
        timer) parte subito."""
        assert self.desired is not None
        room = self._room()
        if room is None or internal is None:
            # senza sensore (o senza sonda del termostato) regola il termostato da solo, sull'obiettivo voluto
            self._below_since = None
            want = self.desired
        else:
            new_target = self._desired_seen is None or abs(self._desired_seen - self.desired) > 0.01
            self._desired_seen = self.desired
            if new_target:
                self._reached = False       # obiettivo nuovo: finché non lo raggiunge, niente isteresi
            in_grace = self._grace_until is not None and now < self._grace_until
            confirm = 0.0 if new_target else self.settings.room_confirm_minutes * 60.0
            self.calling, self._below_since = room_call_confirmed(
                self.calling, room, self.desired, self.settings.room_hysteresis, self._below_since, now, confirm,
                allow_start=new_target or not in_grace, reached=self._reached)
            if room >= self.desired - 0.001:
                self._reached = True
            want = drive_setpoint(self.calling, internal, setpoint, self.settings)
        return None if want is None or (setpoint is not None and abs(want - setpoint) < 0.01) else want

    @callback
    def _run_room(self, now: datetime) -> None:
        """Col sensore collegato che regola: sposta l'obiettivo del termostato perché scaldi o si fermi quando lo dice
        la stanza. Un obiettivo cambiato sul termostato a mano diventa il nuovo obiettivo voluto."""
        mode, setpoint, internal, _action = self._device()
        if self.desired is None:
            self._desired_seen, self._below_since = None, None
        if not self.room_control:
            if self.floor_calling:
                # regolazione spenta mentre la minima scaldava: il termostato torna a riposo
                self.floor_calling, self._floor_below_since = False, None
                self._call_many(self._idle_calls(mode))
                self._save_soon()
            if self.desired is not None:
                # regolazione appena spenta: al termostato torna l'obiettivo voluto e regola con la sua sonda
                desired, self.desired, self.calling = self.desired, None, False
                if mode in HVAC_ACTIVE and setpoint is not None and abs(setpoint - desired) > 0.01:
                    self._call_many([("climate", "set_temperature", {"entity_id": self.climate_entity, "temperature": desired})])
                self._save_soon()
            return
        if self.desired is None and self._run_floor(now, mode, setpoint, internal):
            return
        if mode not in HVAC_ACTIVE or setpoint is None:
            return
        idle = setpoint <= self.settings.antigelo + 0.01
        if self.desired is None:
            # a riposo non si regola; si comincia quando il termostato ha un obiettivo vero (e non è un nostro comando in corso)
            if idle or self._own_change(now):
                return
            self.desired = setpoint
            self._save_soon()
        elif not self._is_ours(setpoint, now) and not self._own_change(now):
            # obiettivo cambiato sul termostato a mano
            self.desired = None if idle else setpoint
            self._save_soon()
            if idle:
                self.calling = False
                return
        if self._sent and (now - self._sent[-1][0]).total_seconds() < OWN_CHANGE_SECONDS and abs(self._sent[-1][1] - setpoint) > 0.01:
            return                      # l'ultimo comando non è ancora arrivato al termostato
        before = self.calling
        want = self._drive(internal, setpoint, now)
        if want is not None:
            self._call_many([("climate", "set_temperature", {"entity_id": self.climate_entity, "temperature": want})])
        if want is not None or before != self.calling:
            self._save_soon()

    def _run_floor(self, now: datetime, mode: str | None, setpoint: float | None, internal: float | None) -> bool:
        """Temperature minime, col termostato a riposo: se la stanza scende sotto la minima (e ci resta per la conferma)
        scalda fino a minima + isteresi, poi torna a riposo. Ritorna True se ha gestito lei il giro (anche solo stando
        ferma); False se non c'entra (minime spente o non applicabili, oppure il termostato cambiato a mano)."""
        s = self.settings
        fl = self.floor_now(now)
        room = self._room()
        if fl is None or room is None or internal is None or mode is None:
            self._floor_below_since = None
            if self.floor_calling:
                self.floor_calling = False
                self._call_many(self._idle_calls(mode))
                self._remember("antigelo", "minima finita", now, s.antigelo)
            return False
        active = mode in HVAC_ACTIVE
        idle = not active or setpoint is None or setpoint <= s.antigelo + 0.01
        if not idle and not self._is_ours(setpoint, now) and not self._own_change(now):
            # obiettivo messo a mano sul termostato: lo prende la regolazione normale
            if self.floor_calling:
                self.floor_calling, self._floor_below_since = False, None
                self._save_soon()
            return False
        if self._sent and (now - self._sent[-1][0]).total_seconds() < OWN_CHANGE_SECONDS and setpoint is not None \
                and abs(self._sent[-1][1] - setpoint) > 0.01:
            return True                 # l'ultimo comando non è ancora arrivato al termostato
        _floor, kind = fl
        before = self.floor_calling
        goal = self._floor_goal(fl)
        in_grace = self._grace_until is not None and now < self._grace_until
        self.floor_calling, self._floor_below_since = room_call_confirmed(
            self.floor_calling, room, goal, s.floor_hysteresis, self._floor_below_since, now,
            s.room_confirm_minutes * 60.0, allow_start=not in_grace, reached=True)
        if self._floor_until != (goal if self.floor_calling else None):
            self._floor_until = goal if self.floor_calling else None
            self._save_soon()
        calls: list[tuple[str, str, dict[str, Any]]] = []
        if self.floor_calling:
            if not active:
                calls.append(("climate", "set_hvac_mode", {"entity_id": self.climate_entity, "hvac_mode": "heat"}))
            want = drive_setpoint(True, internal, setpoint if active else None, s)
            if want is not None and (not active or setpoint is None or abs(want - setpoint) > 0.01):
                calls.append(("climate", "set_temperature", {"entity_id": self.climate_entity, "temperature": want}))
        elif not idle or (before and not s.frost_keep_heat and active):
            calls = self._idle_calls(mode)
        if calls:
            self._call_many(calls)
        if before != self.floor_calling:
            if self.floor_calling:
                self._remember("riscaldamento", f"minima di {kind}", now, goal)
            else:
                self._remember("antigelo", f"minima di {kind} raggiunta", now, s.antigelo)
        return True

    # ------------------------------------------------------------------ programma settimanale della caldaia
    def _run_boiler_program(self, now: datetime) -> None:
        """Col timer in corso sospende il programma della caldaia (a fine fascia la spegnerebbe) e a fine timer lo riattiva.

        Lo riattiva solo se l'ha sospeso lui: se l'interruttore era già spento (a mano) non lo tocca. Il ricordo di aver
        sospeso sta nel file di salvataggio, così un riavvio durante il timer non lascia il programma spento per sempre.
        """
        if self._boiler_busy:
            return
        s = self.settings
        timer_on = self.timer_until is not None and now < self.timer_until
        if self.boiler_paused is None:
            if not timer_on and self.boiler_started is not None:
                self._run_boiler_stop(now)
            if timer_on and s.boiler_program_pause and s.boiler_program_switch:
                st = self.hass.states.get(s.boiler_program_switch)
                if st is not None and st.state == "on":
                    self._boiler_busy = True
                    self.hass.async_create_task(self._pause_boiler_program(s.boiler_program_switch, s.boiler_climate))
        elif not (timer_on and s.boiler_program_pause):
            switch = self.boiler_paused
            st = self.hass.states.get(switch)
            if st is not None and st.state in ("unavailable", "unknown"):
                return                                  # non risponde: si riprova al prossimo giro
            self._boiler_busy = True
            self.hass.async_create_task(self._resume_boiler_program(switch, st))
        elif not self._boiler_tried and (self._boiler_retry is None or now >= self._boiler_retry) and self.available \
                and self._climate()[2] is not None and (self._boiler_cold(s.boiler_climate) or self._boiler_fails):
            # il timer è partito a stanza calda e la caldaia era rimasta spenta: ora serve (una volta sola per timer)
            self._boiler_busy = True
            self.hass.async_create_task(self._start_boiler_later(s.boiler_climate))

    async def _pause_boiler_program(self, switch: str, climate: str) -> None:
        try:
            await self.hass.services.async_call("switch", "turn_off", {"entity_id": switch}, blocking=True)
            self.boiler_paused = switch
            self._boiler_tried, self._boiler_fails, self._boiler_retry = False, 0, None
            self._save_soon()
            await self._start_boiler(climate)
        except HomeAssistantError as err:
            _LOGGER.warning("Programma della caldaia non sospeso (%s): %s", switch, err)
        finally:
            self._boiler_busy = False
            async_dispatcher_send(self.hass, self.signal)

    async def _start_boiler(self, climate: str) -> None:
        """Senza programma la caldaia non parte da sola: se è spenta e la stanza è sotto l'obiettivo del timer, la accende."""
        st = self.hass.states.get(climate) if climate else None
        if st is not None and st.state not in ("off", "unavailable", "unknown"):
            self._boiler_tried = True          # già accesa: se poi la si spegne a mano, resta spenta
            if self._boiler_fails:             # ... accesa da un comando nostro che era sembrato fallito
                self.boiler_started = climate
                self._save_soon()
        if not self._boiler_cold(climate):
            return
        try:
            await self.hass.services.async_call("climate", "set_hvac_mode", {"entity_id": climate, "hvac_mode": "heat"}, blocking=True)
        except HomeAssistantError as err:
            self._boiler_fails += 1
            self._boiler_retry = dt_util.now() + BOILER_RETRY
            _LOGGER.warning("Caldaia non accesa per il timer (tentativo %d): %s", self._boiler_fails, err)
            if self._boiler_fails >= BOILER_TRIES:
                self._boiler_tried = True
                self._alert("La caldaia non si è accesa", "Il timer del riscaldamento è in corso ma la caldaia non risponde ai comandi: "
                            "controllala.", "termostato_caldaia_non_accesa")
            return
        self._boiler_tried = True
        self.boiler_started = climate
        self._save_soon()

    def _boiler_cold(self, climate: str) -> bool:
        """La caldaia è spenta e la stanza è sotto la temperatura del timer."""
        st = self.hass.states.get(climate) if climate else None
        if st is None or st.state != "off":
            return False
        current = self._climate()[2]
        return current is None or self.timer_temp is None or current < self.timer_temp

    async def _start_boiler_later(self, climate: str) -> None:
        try:
            await self._start_boiler(climate)
        finally:
            self._boiler_busy = False

    def _run_boiler_stop(self, now: datetime) -> None:
        """A timer finito la caldaia accesa dal timer si spegne quando il termostato torna a riposo: subito, o a fine fascia
        se il programma (o il modo manuale) scalda ancora."""
        if not self.available:
            return
        hvac, target, _current, action = self._climate()
        needed = not self.away_applied and (self.expected is not None or action == "heating" or not is_idle(hvac, target, self.settings))
        if needed:
            self._boiler_idle = None
            return
        self._boiler_idle = self._boiler_idle or now
        # il pannello applica il «dopo» qualche secondo dopo la fine: si aspetta un attimo prima di credergli
        if self.panel is not None and (now - self._boiler_idle).total_seconds() < BOILER_IDLE_SECONDS:
            return
        self._boiler_idle = None
        self._boiler_busy = True
        self.hass.async_create_task(self._stop_boiler())

    async def _stop_boiler(self) -> None:
        """Spegne la caldaia che aveva acceso il timer: riattivare il programma fuori fascia non la ferma."""
        try:
            await self._stop_boiler_now()
        except HomeAssistantError as err:
            _LOGGER.warning("Caldaia non spenta a fine timer: %s", err)
        finally:
            self._boiler_busy = False

    async def _stop_boiler_now(self) -> None:
        climate, self.boiler_started = self.boiler_started, None
        self._save_soon()
        if not climate or not self.settings.boiler_stop_after_timer:
            return
        st = self.hass.states.get(climate)
        if st is None or st.state in ("off", "unavailable", "unknown"):
            return
        await self.hass.services.async_call("climate", "set_hvac_mode", {"entity_id": climate, "hvac_mode": "off"}, blocking=True)

    async def _resume_boiler_program(self, switch: str, state: Any) -> None:
        try:
            if state is not None and state.state != "on":
                await self.hass.services.async_call("switch", "turn_on", {"entity_id": switch}, blocking=True)
            self.boiler_paused = None
            self._save_soon()
        except HomeAssistantError as err:
            _LOGGER.warning("Programma della caldaia non riattivato (%s): %s", switch, err)
        finally:
            self._boiler_busy = False
            async_dispatcher_send(self.hass, self.signal)

    def _run_away(self, now: datetime, startup: bool) -> None:
        s = self.settings
        lost = self._away_lost(now)
        if lost and not self._told_idle:
            return
        if lost or self._away_state():
            if self._away_since is None:
                self._away_since = now
            if not s.away_setback:
                return
            if not self.away_applied:
                if self._away_due(now):
                    self.away_applied = True
                    self.away_override_until = None
                    timed = self.timer_until is not None
                    self._cancel_timer_quiet()
                    mode, target, _, _ = self._climate()
                    asked = self.question is not None and self.question.answer == ANSWER_IDLE      # ha promesso «riprende al rientro»
                    if not timed:                    # durante un timer resta quello messo da parte prima, se c'era
                        self._back = target if asked and not self._programmed and not self.floor_calling and not is_idle(mode, target, s) else None
                    self._apply_idle("assenza", now)
                    self._announce("Casa vuota: il riscaldamento è stato portato all'antigelo.")
            elif self.away_override_until is not None and now >= self.away_override_until:
                self.away_override_until = None
                mode, target, _, _ = self._climate()
                if not is_idle(mode, target, s):
                    self._apply_idle("assenza", now)
                    self._announce("Casa ancora vuota: il riscaldamento è tornato all'antigelo.")
                self._save_soon()
            return
        self._away_since = None
        self._drop_question()
        if self.away_applied:
            self.away_applied = False
            self.away_override_until = None
            if self.timer_until is None and self.schedule.enabled and (self._programmed or self._back is None):
                expected = self.schedule.target_at(now)
                self._apply_expected(expected, "rientro", now)
                self._announce("Bentornato: il riscaldamento segue di nuovo il programma.")
            elif self._back is not None and self.timer_until is None and is_idle(*self._climate()[:2], s):
                self._apply_heat(self._back, "rientro", now)
                self._announce("Bentornato: il riscaldamento torna alla temperatura di prima.")
            if self.timer_until is None:
                self._back = None                    # col timer in corso si rimette quando finisce
            self._save_soon()

    def _run_schedule(self, now: datetime, startup: bool) -> None:
        """Esegue gli inizi e le fini di fascia previsti (solo ai cambi, non di continuo)."""
        if not self.schedule.enabled or self.timer_until is not None:
            self._last_sched_check = now
            return
        since = self._last_sched_check
        if since is None:
            since = now
        elif startup:
            since = max(since, now - self.CATCH_UP)
        events = self.schedule.events(since, now)
        self._last_sched_check = now
        if events and not self.away_applied:
            kind, _when, temp = events[-1]
            self._apply_expected(temp if kind == "set" else None, "programma", now)
            self._announce_schedule(kind, temp)

    # ------------------------------------------------------------------ comandi al termostato
    def _call_many(self, calls: list[tuple[str, str, dict[str, Any]]]) -> None:
        """Esegue le chiamate in ordine senza aspettare; un servizio che manca o fallisce si scrive nel registro e basta."""

        async def _run() -> None:
            for domain, service, data in calls:
                try:
                    await self.hass.services.async_call(domain, service, data, blocking=True)
                except HomeAssistantError as err:
                    _LOGGER.warning("Servizio %s.%s non riuscito: %s", domain, service, err)

        self._last_cmd = dt_util.now()
        for domain, service, data in calls:
            if domain == "climate" and service == "set_temperature" and data.get("entity_id") == self.climate_entity:
                self._sent = [*self._sent[-5:], (self._last_cmd, float(data["temperature"]))]
        self.hass.async_create_task(_run())

    def _apply_heat(self, temp: float, reason: str, now: datetime) -> None:
        self.floor_calling, self._floor_below_since = False, None
        mode, setpoint, internal, _act = self._device()
        calls: list[tuple[str, str, dict[str, Any]]] = []
        if mode not in ("heat",):
            calls.append(("climate", "set_hvac_mode", {"entity_id": self.climate_entity, "hvac_mode": "heat"}))
        if self.room_control:
            # l'obiettivo voluto resta a noi: al termostato va quello che lo fa scaldare o fermare
            self.desired = temp
            want = self._drive(internal, setpoint, now)
            if want is not None:
                calls.append(("climate", "set_temperature", {"entity_id": self.climate_entity, "temperature": want}))
        else:
            calls.append(("climate", "set_temperature", {"entity_id": self.climate_entity, "temperature": temp}))
        if calls:
            self._call_many(calls)
        self._remember("riscaldamento", reason, now, temp)

    def _idle_calls(self, mode: str | None) -> list[tuple[str, str, dict[str, Any]]]:
        """I comandi che mettono il termostato a riposo: all'antigelo, oppure spento (preferenza «resta acceso»)."""
        s = self.settings
        calls: list[tuple[str, str, dict[str, Any]]] = []
        if s.frost_keep_heat:
            if mode != "heat":
                calls.append(("climate", "set_hvac_mode", {"entity_id": self.climate_entity, "hvac_mode": "heat"}))
        else:
            calls.append(("climate", "set_hvac_mode", {"entity_id": self.climate_entity, "hvac_mode": "off"}))
        calls.append(("climate", "set_temperature", {"entity_id": self.climate_entity, "temperature": s.antigelo}))
        return calls

    def _apply_idle(self, reason: str, now: datetime) -> None:
        s = self.settings
        mode, _target, _cur, _act = self._device()
        self.desired, self.calling = None, False
        self.floor_calling, self._floor_below_since = False, None
        self._call_many(self._idle_calls(mode))
        self._remember("antigelo", reason, now, s.antigelo)

    def _apply_expected(self, expected: float | None, reason: str, now: datetime) -> None:
        if expected is None:
            self._apply_idle(reason, now)
        else:
            self._apply_heat(expected, reason, now)

    def _remember(self, action: str, reason: str, now: datetime, temp: float | None) -> None:
        self.last_action = {"azione": action, "motivo": reason, "quando": now.isoformat(), "temperatura": temp}
        self._save_soon()

    # ------------------------------------------------------------------ comandi dalla scheda
    @callback
    def set_target(self, temperature: float) -> float:
        """Cambia l'obiettivo a mano: il termostato si accende se serve; col programma attivo vale fino al prossimo cambio.

        Col timer in corso cambia la temperatura del timer e lascia invariata la scadenza.
        """
        now = dt_util.now()
        value = clamp_target(temperature, self.settings)
        if self.panel is not None:
            self._panel_target(value, now)
            return value
        if self.timer_until is not None and now < self.timer_until:
            self.timer_temp = value
            self._apply_heat(value, "timer", now)
            self._save_soon()
            self._evaluate(now)
            return value
        self._apply_heat(value, "manuale", now)
        if self.away_applied:
            self._start_override(now)
        self._evaluate(now)
        return value

    @callback
    def set_mode(self, mode: str) -> None:
        now = dt_util.now()
        self._cancel_timer_quiet()
        if mode == MODE_OFF or not self.away_applied:
            self._back = None                        # l'ultima scelta a mano vale più dell'obiettivo di prima
        if self.panel is not None:
            self._panel_mode(mode, now)
            return
        if mode == MODE_PROGRAM:
            self.schedule = Schedule(True, self.schedule.slots)
            self._last_sched_check = now
            if not self.away_applied:
                self._apply_expected(self.schedule.target_at(now), "programma", now)
        elif mode == MODE_MANUAL:
            self.schedule = Schedule(False, self.schedule.slots)
            current_mode, target, _, _ = self._climate()
            if self.floor_calling or is_idle(current_mode, target, self.settings):
                self._apply_heat(self.settings.default_target, "manuale", now)
            if self.away_applied:
                self._start_override(now)
        elif mode == MODE_OFF:
            self.schedule = Schedule(False, self.schedule.slots)
            self._apply_idle("manuale", now)
        self._save_soon()
        self._evaluate(now)

    @callback
    def set_schedule(self, schedule: Schedule) -> None:
        now = dt_util.now()
        if self.panel is not None:
            self._panel_schedule(schedule, now)      # PanelScheduleError se un giorno ha troppe fasce
            return
        self.schedule = schedule
        self._last_sched_check = now
        if schedule.enabled and self.timer_until is None and not self.away_applied:
            self._apply_expected(schedule.target_at(now), "programma", now)
        self._save_soon()
        self._evaluate(now)

    @callback
    def start_timer(self, minutes: int, temperature: float | None = None) -> None:
        """Scalda alla temperatura scelta per `minutes`; con 0 annulla il timer."""
        now = dt_util.now()
        s = self.settings
        if self.panel is not None:
            self._panel_connected()
            self._panel_timer(minutes, temperature, now)
            return
        if minutes <= 0:
            if self.timer_until is not None:
                self._end_timer(now, "timer")
        else:
            minutes = min(minutes, s.timer_max_hours * 60)
            mode, target, _, _ = self._climate()
            temp = clamp_target(temperature, s) if temperature is not None else timer_target(target, mode, s)
            self.timer_until = now + timedelta(minutes=minutes)
            self.timer_temp = temp
            self._apply_heat(temp, "timer", now)
            if self.away_applied:
                self._start_override(now)
            self._announce(f"Riscaldamento acceso. Temperatura impostata a {format_temp(temp)} gradi per {format_minutes(minutes)}.")
        self._save_soon()
        self._evaluate(now)

    def _cancel_timer_quiet(self) -> None:
        self.timer_until = None
        self.timer_temp = None

    def _end_timer(self, now: datetime, reason: str) -> None:
        """Fine o annullamento del timer: si torna al programma, se attivo e se la casa non è vuota, altrimenti all'antigelo."""
        self._cancel_timer_quiet()
        if self.schedule.enabled and not self.away_applied and (self._programmed or self._back is None):
            self._apply_expected(self.schedule.target_at(now), "timer", now)
            self._last_sched_check = now
            self._announce("Timer del riscaldamento terminato: si torna al programma.")
        elif self._back is not None and not self.away_applied:
            self._apply_heat(self._back, "timer", now)
            self._announce("Timer del riscaldamento terminato: si torna alla temperatura di prima.")
        else:
            self._apply_idle("timer", now)
            self._announce(f"Timer del riscaldamento terminato. Temperatura portata a {format_temp(self.settings.antigelo)} gradi.")
        if not self.away_applied:
            self._back = None
        self._save_soon()

    # ------------------------------------------------------------------ annunci
    def _announce(self, message: str) -> None:
        s = self.settings
        service = s.notify_service.strip()
        if not s.notify_enabled or not service or "." not in service:
            return
        domain, name = service.split(".", 1)
        if not self.hass.services.has_service(domain, name):
            return
        data: dict[str, Any] = {"message": message}
        if s.notify_targets:
            data["target"] = list(s.notify_targets)
        self.hass.async_create_task(self._notify(domain, name, data))

    async def _notify(self, domain: str, name: str, data: dict[str, Any]) -> None:
        try:
            await self.hass.services.async_call(domain, name, data, blocking=True)
        except HomeAssistantError as err:
            _LOGGER.warning("Annuncio %s.%s non riuscito: %s", domain, name, err)

    def _announce_schedule(self, kind: str, temp: float | None) -> None:
        if kind == "set" and temp is not None:
            self._announce(f"Programma: riscaldamento a {format_temp(temp)} gradi.")
        else:
            self._announce(f"Programma terminato: temperatura portata a {format_temp(self.settings.antigelo)} gradi.")

    # ------------------------------------------------------------------ dati per le entità e per la scheda
    @property
    def expected(self) -> float | None:
        """La temperatura che il programma prevede adesso (None = fuori fascia o programma spento)."""
        return self.schedule.target_at(dt_util.now()) if self.schedule.enabled else None

    @property
    def mode(self) -> str:
        now = dt_util.now()
        if self.panel is not None:
            return panel_mode(self._device()[0], self._panel_state("stato"))
        hvac, target, _cur, _act = self._climate()
        if self.floor_calling and self.desired is None:
            target = self.settings.antigelo      # la minima che scalda non è un cambio a mano: il termostato resta «a riposo»
        recent = False
        if self.last_action:
            at = _parse_dt(self.last_action.get("quando"))
            recent = at is not None and (now - at).total_seconds() < 60
        return decide_mode(
            self.schedule.enabled, self.timer_until is not None, self.expected, hvac, target, recent, self.settings
        )

    @property
    def next_event(self) -> tuple[str, datetime, float | None] | None:
        """Il prossimo cambio: la fine del timer se c'è, altrimenti quello del programma se attivo."""
        now = dt_util.now()
        if self.timer_until is not None:
            return ("idle", self.timer_until, None)
        return self.schedule.next_event(now) if self.schedule.enabled else None

    def floor_info(self) -> dict[str, Any] | None:
        """La minima di adesso per la scheda: temperatura, «giorno»/«notte», fin dove scalda e se sta scaldando.
        None se le minime sono spente o non possono agire (senza regolazione col sensore, casa vuota, timer)."""
        if self.panel is not None:
            return self._panel_floor_info()
        fl = self.floor_now(dt_util.now())
        if fl is None:
            return None
        return {"temp": fl[0], "kind": fl[1], "until": self._floor_goal(fl),
                "calling": self.floor_calling and self.desired is None}

    def info(self) -> dict[str, Any]:
        hvac, target, current, action = self._climate()
        nxt = self.next_event
        return {
            "entry_id": self.entry.entry_id,
            "title": self.entry.title,
            "mode": self.mode,
            "available": hvac is not None,
            "hvac_mode": hvac,
            "hvac_action": action,
            "target": target,
            "current": current,
            "expected": self.expected,
            "sources": {
                "climate": self.climate_entity,
                "temperature_sensor": self.temp_entity,
                "away_entity": self.away_entity,
                "guests_entity": self.guests_entity,
            },
            "settings": self.settings.to_dict(),
            "schedule": self.schedule.to_dict(),
            "timer_until": self.timer_until.isoformat() if self.timer_until else None,
            "timer_temp": self.timer_temp,
            "timer": self.timer_info(),
            "timer_plan": self.timer_plan,
            "next_event": None if nxt is None else {"kind": nxt[0], "time": nxt[1].isoformat(), "temp": nxt[2]},
            "away_applied": self.away_applied,
            "boiler_program_paused": self.boiler_paused is not None,
            "puffer": {"waiting": self.gate_waiting},
            "room_control": {"active": self.room_control, "calling": self.calling, "setpoint": self._device()[1]},
            "floor": self.floor_info(),
            # la domanda «in casa non c'è nessuno»: «aperta» o la risposta; None se non c'è
            "question": self.question_state,
            "can_ask": can_ask(self.hass),
            "last_action": self.last_action,
            "panel": None if self.panel is None else {"entities": dict(self.panel), "state": self._panel_state("stato"),
                                                      "reason": self._panel_state("motivo"),
                                                      "rooms": self._panel_state("stanze"),
                                                      "rooms_modes": self._panel_rooms_modes(),
                                                      "rooms_temp": valid_temp(self._panel_state("casa_stanze"))},
            "rooms": self.rooms_info() if self.panel is not None else [],
            "valves": self.valves_info() if self.panel is not None else None,
        }

    # ------------------------------------------------------------------ termostato a muro (pannello ESPHome)
    @callback
    def _panel_find(self) -> None:
        """Il termostato collegato è il pannello? Lo si riconosce dalle sue entità (i 7 «Programma <giorno>» e «Termostato:
        stato») sullo stesso dispositivo ESPHome, e dall'azione imposta_programma."""
        reg = er.async_get(self.hass)
        ent = reg.async_get(self.climate_entity)
        if ent is None or ent.platform != "esphome" or ent.device_id is None:
            return
        found: dict[str, str] = {}
        for e in er.async_entries_for_device(reg, ent.device_id):
            key = PANEL_ENTITIES.get((e.original_name or "").strip())
            if key is not None:
                found[key] = e.entity_id
        if any(f"day{i}" not in found for i in range(7)) or "stato" not in found:
            return
        names = [n for n in self.hass.services.async_services().get("esphome", {}) if n.endswith("_imposta_programma")]
        if not names:
            return                      # le azioni arrivano quando il pannello si collega: si riprova al prossimo giro
        if len(names) > 1:
            dev = ent.device_id
            from homeassistant.helpers import device_registry as dr
            d = dr.async_get(self.hass).async_get(dev)
            slug = (d.name or "").lower().replace("-", "_").replace(" ", "_") if d is not None else ""
            names = [n for n in names if n.startswith(slug)] or names
        self.panel = found
        self.panel_prefix = names[0][: -len("imposta_programma")]
        self._panel_unsub = async_track_state_change_event(self.hass, list(found.values()), self._on_event)
        _LOGGER.info("Termostato a muro collegato (%s): il programma sta nel pannello", self.climate_entity)
        self._panel_push_settings()

    def _panel_find_timer(self) -> None:
        """Il pannello aggiornato dopo l'avvio di Home Assistant porta il sensore del timer: lo si aggancia senza riavviare."""
        if self.panel is None or "timer" in self.panel or not self.hass.services.has_service("esphome", f"{self.panel_prefix}programma_timer"):
            return
        reg = er.async_get(self.hass)
        ent = reg.async_get(self.climate_entity)
        if ent is None or ent.device_id is None:
            return
        for e in er.async_entries_for_device(reg, ent.device_id):
            if PANEL_ENTITIES.get((e.original_name or "").strip()) == "timer":
                self.panel = {**self.panel, "timer": e.entity_id}
                if self._panel_unsub is not None:
                    self._panel_unsub()
                self._panel_unsub = async_track_state_change_event(self.hass, list(self.panel.values()), self._on_event)
                return

    def _panel_state(self, key: str) -> str | None:
        ent = self.panel.get(key) if self.panel else None
        st = self.hass.states.get(ent) if ent else None
        return None if st is None or st.state in ("unknown", "unavailable") else st.state

    def _panel_call(self, action: str, data: dict[str, Any]) -> None:
        self._call_many([("esphome", f"{self.panel_prefix}{action}", data)])

    @callback
    def _panel_run(self, now: datetime) -> None:
        """Ogni giro: il programma letto dal pannello, la fine del timer, la casa vuota (preset away)."""
        hvac = self._device()[0]
        sch = days_to_schedule([self._panel_state(f"day{i}") for i in range(7)], hvac == "auto")
        if sch is not None and sch != self.schedule:
            self.schedule = sch
            self._save_soon()
        self._panel_find_timer()
        if self.timer_plan:
            self._panel_sync_timer(now)
        elif self.timer_until is not None and (now >= self.timer_until or (
                not self._own_change(now) and self.mode != "timer")):
            self._cancel_timer_quiet()
            self._save_soon()
        self._panel_away(now)
        self._panel_push_rooms(now)
        self._panel_lost = None
        if self.settings.valves_rest or self.valves_resting:
            self._valves_rest(now, awake=self._valves_needed(now))
        self._valves_watch(now)
        self._panel_valves(now)
        self._panel_bars(now)

    @property
    def timer_plan(self) -> bool:
        """Il termostato sa programmare la partenza del timer e il «dopo» (pannello col firmware dal 25/12/2026)."""
        return self.panel is not None and "timer" in self.panel

    def _panel_timer_now(self) -> PanelTimer | None:
        return parse_panel_timer(self._panel_state("timer"))

    def timer_info(self) -> dict[str, Any] | None:
        """Il timer prenotato o in corso per la scheda (None se non c'è o se il termostato non lo racconta)."""
        if self.panel is None or "timer" not in self.panel:
            return None
        silent = self._panel_state("timer") is None
        t = self._timer_last if silent else self._panel_timer_now()
        if t is None or t.state == TIMER_SKIPPED or t.end <= dt_util.utcnow():
            return None
        return {"start": t.start.isoformat(), "end": t.end.isoformat(), "minutes": round((t.end - t.start).total_seconds() / 60),
                "after": t.after, "running": t.running, "temp": t.temp, "stale": silent}

    def _panel_sync_timer(self, now: datetime) -> None:
        """Col firmware nuovo il timer lo racconta il pannello, anche quello messo dal suo schermo."""
        text = self._panel_state("timer")
        until, temp = self.timer_until, self.timer_temp
        if text is not None:
            self._timer_last = parse_panel_timer(text)
        if text is None:                                                    # pannello scollegato: vale l'ultima cosa saputa
            if until is not None and now >= until:
                self._cancel_timer_quiet()
        elif not (self._own_change(now) and text == self._timer_text):      # appena comandato: il testo di prima non vale
            t = parse_panel_timer(text)
            if t is not None and t.running and t.end > utc(now):
                self.timer_until, self.timer_temp = dt_util.as_local(t.end), t.temp
            else:
                self._cancel_timer_quiet()
            if t is not None and t.state == TIMER_SKIPPED and self._skipped_told != t.start.isoformat():
                self._skipped_told = t.start.isoformat()
                self._alert("Timer del riscaldamento saltato", f"Il timer delle {dt_util.as_local(t.start):%H:%M} non è partito: "
                            "il termostato a muro era spento.", "termostato_timer_saltato")
                self._save_soon()
        if (until, temp) != (self.timer_until, self.timer_temp):
            self._save_soon()

    def _alert(self, title: str, message: str, tag: str) -> None:
        """Un avviso importante: evento sul bus, un'automazione lo manda ai telefoni scelti."""
        _LOGGER.warning("%s: %s", title, message)
        async_alert(self.hass, self.entry.entry_id, title, message, tag)

    def _panel_preset(self, preset: str) -> None:
        self._call_many([("climate", "set_preset_mode", {"entity_id": self.climate_entity, "preset_mode": preset})])

    def _panel_away(self, now: datetime) -> None:
        s = self.settings
        lost = self._away_lost(now)
        if lost and not self._told_idle:
            return
        if lost or self._away_state():
            if self._away_since is None:
                self._away_since = now
            if not s.away_setback:
                return
            if not self.away_applied:
                if self._away_due(now):
                    self.away_applied = True
                    self.away_override_until = None
                    if not self.timer_plan:
                        self._cancel_timer_quiet()
                    self._panel_preset("away")
                    self._remember("antigelo", "assenza", now, s.antigelo)
                    self._announce("Casa vuota: finito il timer, il riscaldamento va all'antigelo." if self.timer_until is not None
                                   else "Casa vuota: il riscaldamento è stato portato all'antigelo.")
            elif self.away_override_until is not None and now >= self.away_override_until:
                self.away_override_until = None
                self._panel_preset("away")
                self._announce("Casa ancora vuota: il riscaldamento è tornato all'antigelo.")
                self._save_soon()
            return
        self._away_since = None
        self._drop_question()
        if self.away_applied:
            self.away_applied = False
            self.away_override_until = None
            self._panel_preset("home")
            self._remember("riscaldamento", "rientro", now, None)
            hvac = self._device()[0]
            self._announce("Bentornato: il timer del riscaldamento continua." if self.timer_until is not None
                           else "Bentornato: il riscaldamento segue di nuovo il programma." if hvac == "auto"
                           else "Bentornato: il riscaldamento torna alla temperatura scelta." if hvac == "heat"
                           else "Bentornato: il riscaldamento resta in antigelo, il programma è fermo.")
            self._save_soon()

    def _panel_leave_away(self, now: datetime) -> None:
        """Un comando a mano con la casa vuota: il pannello torna «in casa» per un po' (come col Beca)."""
        if self.away_applied:
            self._panel_preset("home")
            self._start_override(now)

    def _panel_target(self, value: float, now: datetime) -> None:
        if not (self.timer_plan and self.timer_until is not None):       # il timer scalda anche a casa vuota: resta vuota
            self._panel_leave_away(now)
        self._timer_text = self._panel_state("timer")
        if self.timer_until is not None:
            self.timer_temp = value
        self._call_many([("climate", "set_temperature", {"entity_id": self.climate_entity, "temperature": value})])
        self._remember("riscaldamento", "timer" if self.timer_until is not None else "manuale", now, value)
        self._evaluate(now)

    def _panel_mode(self, mode: str, now: datetime) -> None:
        hvac = {MODE_PROGRAM: "auto", MODE_MANUAL: "heat", MODE_OFF: "off"}.get(mode)
        if hvac is None:
            return
        self._timer_text = self._panel_state("timer")
        if mode != MODE_OFF:
            self._panel_leave_away(now)
        self._call_many([("climate", "set_hvac_mode", {"entity_id": self.climate_entity, "hvac_mode": hvac})])
        self.schedule = Schedule(mode == MODE_PROGRAM, self.schedule.slots)
        self._remember("riscaldamento" if mode != MODE_OFF else "antigelo", mode, now, None)
        self._evaluate(now)

    def _panel_schedule(self, schedule: Schedule, now: datetime) -> None:
        days = schedule_to_days(schedule)
        calls: list[tuple[str, str, dict[str, Any]]] = []
        for d, text in enumerate(days):
            if text != (self._panel_state(f"day{d}") or ""):
                calls.append(("esphome", f"{self.panel_prefix}imposta_programma", {"giorno": d, "fasce": text}))
        hvac = self._device()[0]
        if schedule.enabled and hvac != "auto":
            calls.append(("climate", "set_hvac_mode", {"entity_id": self.climate_entity, "hvac_mode": "auto"}))
        elif not schedule.enabled and hvac == "auto":
            calls.append(("climate", "set_hvac_mode", {"entity_id": self.climate_entity, "hvac_mode": "heat"}))
        if calls:
            self._call_many(calls)
        self.schedule = schedule
        self._remember("programma", "programma cambiato", now, None)
        self._evaluate(now)

    def _panel_timer_temp(self, temperature: float | None) -> float:
        mode, target, _, _ = self._device()
        return clamp_target(temperature, self.settings) if temperature is not None else timer_target(target, mode, self.settings)

    def _panel_timer(self, minutes: int, temperature: float | None, now: datetime) -> None:
        """Timer da adesso, senza aspettare la conferma (servizi e voce); la scheda usa async_timer."""
        self._timer_text = self._panel_state("timer")
        booked = self.timer_info()
        self.timer_replaced = booked["start"] if booked is not None and not booked["running"] else None
        if minutes <= 0:
            self._panel_call("annulla_timer", {})
            self._panel_timer_cancelled(now)
        else:
            minutes = min(minutes, self.settings.timer_max_hours * 60)
            temp = self._panel_timer_temp(temperature)
            if not self.timer_plan:
                self._panel_leave_away(now)      # col firmware nuovo il timer scalda anche a casa vuota, senza toglierla
            self._panel_call("avvia_timer", {"temperatura": temp, "minuti": minutes})
            self._panel_timer_begun(minutes, temp, now)
            if self.timer_replaced is not None:
                self._announce(f"Il timer prenotato per le {dt_util.as_local(datetime.fromisoformat(self.timer_replaced)):%H:%M} è stato annullato.")
        self._save_soon()
        self._evaluate(now)

    def _panel_timer_cancelled(self, now: datetime) -> None:
        self._cancel_timer_quiet()
        self._remember("riscaldamento", "timer annullato", now, None)

    def _panel_timer_begun(self, minutes: int, temp: float, now: datetime) -> None:
        self.timer_until = dt_util.as_local(utc(now) + timedelta(minutes=minutes))
        self.timer_temp = temp
        self._remember("riscaldamento", "timer", now, temp)
        self._announce(f"Riscaldamento acceso. Temperatura impostata a {format_temp(temp)} gradi per {format_minutes(minutes)}.")

    async def async_timer(self, minutes: int, temperature: float | None = None, start: str | None = None, after: str | None = None) -> None:
        """Il timer della scheda, con la partenza («HH:MM», None = adesso) e il «dopo». Col pannello aggiornato aspetta la
        sua conferma: se non arriva solleva TimerError, così la scheda non dice «fatto» per un timer che non c'è."""
        if not self.timer_plan:
            if start is not None or after not in (None, AFTER_AS_BEFORE):
                raise TimerError("Questo termostato non sa programmare la partenza del timer: va aggiornato.")
            self.start_timer(minutes, temperature)
            return
        self._panel_connected()
        now = dt_util.now()
        self._timer_text = self._panel_state("timer")
        if minutes <= 0:
            if not await self._panel_confirm("annulla_timer", {}, lambda text: text == "-"):
                raise TimerError("Il termostato non ha risposto: il timer potrebbe essere ancora attivo.")
            self._panel_timer_cancelled(now)
        else:
            minutes = min(minutes, self.settings.timer_max_hours * 60)
            temp = self._panel_timer_temp(temperature)
            after = after or AFTER_AS_BEFORE
            begin = resolve_start(start, now)
            expected = begin or utc(now)

            def _confirmed(text: str) -> bool:
                t = parse_panel_timer(text)
                return (t is not None and t.state != TIMER_SKIPPED and t.after == after and abs(t.temp - temp) < 0.06
                        and abs((t.start - expected).total_seconds()) <= PANEL_CONFIRM_SKEW
                        and round((t.end - t.start).total_seconds() / 60) == minutes)

            data = {"temperatura": temp, "minuti": minutes, "inizio": int(begin.timestamp()) if begin else 0, "dopo": PANEL_AFTER[after]}
            if not await self._panel_confirm("programma_timer", data, _confirmed):
                raise TimerError("Il termostato non ha risposto: timer non confermato.")
            t = self._panel_timer_now()
            if t is not None and t.running:
                self._panel_timer_begun(minutes, temp, now)
            else:
                self._cancel_timer_quiet()       # prenotato: se ne sostituiva uno in corso, quello è finito
                self._remember("riscaldamento", "timer prenotato", now, temp)
        self._save_soon()
        self._evaluate(dt_util.now())

    def _panel_connected(self) -> None:
        if not self.available:
            raise TimerError("Il termostato a muro non è collegato: il timer non è stato cambiato.")

    async def _panel_confirm(self, action: str, data: dict[str, Any], ok: Any) -> bool:
        """Manda un'azione al pannello e aspetta che il sensore del timer dica quello che ci si aspetta."""
        done = asyncio.Event()

        @callback
        def _changed(_event: Event[EventStateChangedData]) -> None:
            text = self._panel_state("timer")
            if text is not None and ok(text):
                done.set()

        unsub = async_track_state_change_event(self.hass, [self.panel["timer"]], _changed)
        self._last_cmd = dt_util.now()
        try:
            async with asyncio.timeout(PANEL_CONFIRM_SECONDS):
                await self.hass.services.async_call("esphome", f"{self.panel_prefix}{action}", data, blocking=True)
                text = self._panel_state("timer")
                if text is None or not ok(text):     # il testo può essere già quello giusto (nessun cambio da aspettare)
                    await done.wait()
            return True
        except TimeoutError:
            return False
        except Exception as err:  # noqa: BLE001 - pannello scollegato: gli errori di ESPHome non sono HomeAssistantError
            _LOGGER.warning("Azione %s del termostato a muro non riuscita: %s", action, err)
            return False
        finally:
            unsub()

    def _panel_floor_info(self) -> dict[str, Any] | None:
        """Le minime le applica il pannello (fuori fascia, in Programma): qui solo cosa vale adesso, per la scheda."""
        if self.mode != MODE_PROGRAM or self.expected is not None or self.away_applied or self.timer_until is not None:
            return None
        fl = floor_at(self.settings, dt_util.now())
        if fl is None:
            return None
        reason = (self._panel_state("motivo") or "").lower()
        calling = reason.startswith("minima") and self._device()[3] == "heating"
        return {"temp": fl[0], "kind": fl[1], "until": round(fl[0] + self.settings.floor_hysteresis, 1), "calling": calling}

    def _panel_push_settings(self) -> None:
        """Isteresi, conferma, antigelo e minime della scheda valgono anche nel pannello: si scrivono quelle diverse."""
        if self.panel is None:
            return
        calls: list[tuple[str, str, dict[str, Any]]] = []
        for key, value in settings_to_panel(self.settings).items():
            ent = self.panel.get(key)
            st = self.hass.states.get(ent) if ent else None
            if st is None or st.state in ("unknown", "unavailable"):
                continue
            domain = ent.split(".", 1)[0]
            if domain == "number":
                cur = valid_temp(st.state)
                if cur is None or abs(cur - float(value)) > 0.01:
                    calls.append(("number", "set_value", {"entity_id": ent, "value": value}))
            elif domain == "switch":
                if (st.state == "on") != bool(value):
                    calls.append(("switch", "turn_on" if value else "turn_off", {"entity_id": ent}))
            elif domain == "time":
                if st.state != value:
                    calls.append(("time", "set_value", {"entity_id": ent, "time": value}))
        if calls:
            self._call_many(calls)
        self._rooms_sent = None             # preferenze nuove: le stanze si ricontrollano subito
        self._panel_push_rooms(dt_util.now())

    def _topic_of(self, entity_id: str, contact: bool = False) -> str | None:
        """L'argomento MQTT su cui il sensore di una stanza riceve i suoi valori (dalla discovery di Zigbee2MQTT); None
        se il sensore non e' MQTT: il pannello non puo' leggerlo da se'. Con `contact` vale solo un sensore di apertura
        che usa la chiave «contact» di Zigbee2MQTT, l'unica che il pannello capisce per le finestre."""
        ent = er.async_get(self.hass).async_get(entity_id)
        if ent is None or ent.platform != "mqtt" or ent.device_id is None:
            return None
        try:
            from homeassistant.components.mqtt.debug_info import info_for_device
            info = info_for_device(self.hass, ent.device_id)
        except Exception:  # noqa: BLE001 - MQTT non caricato o formato cambiato: la stanza resta fuori
            return None
        for e in info.get("entities", []):
            if e.get("entity_id") == entity_id:
                payload = (e.get("discovery_data") or {}).get("payload") or {}
                topic = payload.get("state_topic") or payload.get("stat_t")
                if contact and "contact" not in str(payload.get("value_template") or payload.get("val_tpl") or ""):
                    return None
                return topic if isinstance(topic, str) and topic else None
        return None

    def _window_topic_of(self, entity_id: str) -> str | None:
        return self._topic_of(entity_id, contact=True)

    def _rooms_missing(self) -> tuple[set[str], bool]:
        """I sensori delle stanze e le finestre che sono MQTT ma non si ritrovano, e se se n'e' ritrovato almeno uno. Dopo
        un riavvio di Home Assistant la discovery arriva un po' alla volta, e un elenco monco farebbe dimenticare le
        stanze al pannello."""
        reg = er.async_get(self.hass)
        missing: set[str] = set()
        found = False
        for r in self.settings.rooms:
            for ent_id in (None if r.get("topic") else r["entity"], r.get("window")):
                ent = reg.async_get(ent_id) if ent_id else None
                if ent is None or ent.platform != "mqtt" or ent.disabled_by is not None:
                    continue
                if self._topic_of(ent_id) is None:
                    missing.add(ent_id)
                else:
                    found = True
        return missing, found

    def _rooms_unready(self, now: datetime) -> bool:
        """Da aspettare? Un sensore che non si ritrova si aspetta 5 minuti, poi si da' per perso (se MQTT funziona: se non
        se ne ritrova nessuno l'elenco resta quello del pannello)."""
        missing, found = self._rooms_missing()
        self._rooms_lost &= missing             # ritrovato: la prossima volta si aspetta di nuovo
        if missing <= self._rooms_lost:
            self._rooms_wait = None
            return bool(missing) and not found
        self._rooms_wait = self._rooms_wait or now
        if not found or (now - self._rooms_wait).total_seconds() < 300:
            return True
        self._rooms_lost = missing
        self._rooms_wait = None
        return False

    def _plug_url_of(self, entity_id: str) -> str | None:
        """L'indirizzo HTTP della potenza di una presa Shelly, per il pannello (dal 24/12/2026); None se il sensore non
        e' di uno Shelly o l'indirizzo non si conosce."""
        ent = er.async_get(self.hass).async_get(entity_id)
        if ent is None or ent.platform != "shelly" or ent.config_entry_id is None:
            return None
        entry = self.hass.config_entries.async_get_entry(ent.config_entry_id)
        if entry is None:
            return None
        return shelly_power_url(entry.data.get("host"), entry.data.get("gen"), ent.unique_id)

    def rooms_info(self) -> list[dict[str, Any]]:
        """Le stanze per la scheda, ognuna con l'argomento MQTT (None = il pannello non la puo' leggere) e, se ci sono,
        l'argomento della finestra e l'indirizzo della presa (None = il pannello non li puo' leggere)."""
        out = []
        for r in self.settings.rooms:
            info = {**r, "topic": r.get("topic") or self._topic_of(r["entity"]), "manual": bool(r.get("topic"))}
            if r.get("window"):
                info["window_topic"] = self._window_topic_of(r["window"])
            if r.get("plug"):
                info["plug_url"] = self._plug_url_of(r["plug"])
            out.append(info)
        return out

    # ---- le stanze con le valvole decidono quanto gira la pompa (valvole.py)
    def _valve_rooms(self) -> list[ValveRoom]:
        """Le stanze di Better Thermostat, che muove le valvole: si trovano da sole."""
        rooms = []
        reg = er.async_get(self.hass)
        for e in reg.entities.values():
            if e.platform != "better_thermostat" or e.domain != "climate" or e.disabled_by is not None:
                continue
            st = self.hass.states.get(e.entity_id)
            name = (st.name if st is not None else None) or e.name or e.original_name or e.entity_id
            rooms.append(room_from_state(name, st.state if st is not None else None, st.attributes if st is not None else {},
                                         e.entity_id, e.entity_id in self.settings.valves_skip, self._probe_stale(reg, e.config_entry_id)))
        return sorted(rooms, key=lambda r: r.name.lower())

    def _probe_stale(self, reg: er.EntityRegistry, entry_id: str | None) -> bool:
        """Il termometro scelto in Better Thermostat è muto da troppo? Vale per i sensori MQTT. Home Assistant segna solo i
        cambi, e una stanza può restare ferma sullo stesso grado per quasi 4 ore (soggiorno, 28/12): si guarda l'ultimo
        cambio di qualunque entità dello stesso dispositivo (umidità, segnale, batteria)."""
        entry = self.hass.config_entries.async_get_entry(entry_id) if entry_id else None
        probe = entry.data.get("temperature_sensor") if entry is not None else None
        ent = reg.async_get(probe) if isinstance(probe, str) else None
        if ent is None or ent.platform != "mqtt":
            return False
        same = er.async_entries_for_device(reg, ent.device_id) if ent.device_id else [ent]
        seen = [st.last_reported for e in same if (st := self.hass.states.get(e.entity_id)) is not None]
        return bool(seen) and dt_util.utcnow() - max(seen) > VALVES_STALE

    def _panel_valves_ready(self) -> bool:
        """Il firmware del pannello conosce la regola delle stanze (dal 30/12/2026)?"""
        return self.hass.services.has_service("esphome", f"{self.panel_prefix}stanze_chiedono")

    def valves_info(self) -> dict[str, Any]:
        return {
            "ready": self._panel_valves_ready(),
            "asking": self.valves_asking,
            "resting": any((st := self.hass.states.get(e)) is not None and st.state == "on" for e in self.valves_resting),
            "rooms": [{"entity": r.entity, "name": r.name, "skip": r.skip, "readable": r.readable, "temp": r.temp, "target": r.target, "opening": r.opening, "out": r.out,
                       "missing": round(r.missing, 2)} for r in self._valve_rooms()],
        }

    def _valves_needed(self, now: datetime) -> bool:
        nxt = self.schedule.next_event(now) if self.schedule.enabled else None
        timer = self.timer_info()
        starts = [nxt[1] if nxt is not None and nxt[0] == "set" else None, _parse_dt(timer["start"]) if timer else None]
        return valves_awake(now, self.expected is not None, self.mode in (MODE_PROGRAM, MODE_OFF), self._device()[3] == "heating", starts)

    @callback
    def _valves_rest(self, now: datetime, awake: bool) -> None:
        """Mette a riposo le valvole (l'interruttore «Rilascia dispositivi» di Better Thermostat: restano ferme dove sono,
        obiettivi e impostazioni non cambiano) o le sveglia. Si svegliano solo quelle messe a riposo da qui: una stanza
        rilasciata a mano resta com'è.
        Dopo un riavvio Better Thermostat dice per qualche secondo «sveglia» prima di ricordarsi il riposo (1/1/2027: le
        valvole dimenticate sono rimaste ferme tutta la mattina). Per questo una valvola nostra si dimentica solo se resta
        sveglia per REST_SURE; fino ad allora, se torna a riposo quando serve, la si risveglia."""
        rest = self.settings.valves_rest and not awake
        if not rest and not self.valves_resting:
            return
        before = set(self.valves_resting)
        known: set[str] = set()
        for e in er.async_get(self.hass).entities.values():
            if e.platform != "better_thermostat" or e.domain != "switch" or e.disabled_by is not None or not e.unique_id.endswith("_release_devices"):
                continue
            known.add(e.entity_id)
            st = self.hass.states.get(e.entity_id)
            if st is None or st.state not in ("on", "off"):
                continue
            ours = e.entity_id in self.valves_resting
            if (st.state == "on") == rest:
                if not rest and ours and now - self._rest_off.setdefault(e.entity_id, now) >= REST_SURE:
                    self.valves_resting.discard(e.entity_id)
                    self._rest_off.pop(e.entity_id, None)
                continue
            self._rest_off.pop(e.entity_id, None)
            if not rest and not ours:
                continue
            tried = self._rest_tried.get(e.entity_id)
            if tried is not None and tried[0] == rest and now - tried[1] < REST_RETRY:
                continue
            self._rest_tried[e.entity_id] = (rest, now)
            if rest:
                self.valves_resting.add(e.entity_id)
            self.hass.async_create_task(self._valve_release(e.entity_id, rest))
        # dopo un riavvio gli interruttori tardano: si dimenticano solo quelli tolti da Better Thermostat, non quelli muti
        self.valves_resting &= known
        if self.valves_resting != before:
            self._save_soon()

    @callback
    def _valves_watch(self, now: datetime) -> None:
        """La rete di sicurezza: il termostato scalda ma le valvole di metà delle stanze non le muove nessuno. Si avvisa una
        volta: la pompa girerebbe a valvole ferme, magari chiuse."""
        rooms = [r for r in self._valve_rooms() if not r.skip] if self._device()[3] == "heating" else []
        if not rooms or sum(r.released for r in rooms) * 2 < len(rooms):
            self._valves_stuck, self._stuck_told = None, False
            return
        self._valves_stuck = self._valves_stuck or now
        if not self._stuck_told and now - self._valves_stuck >= VALVES_STUCK:
            self._stuck_told = True
            self._alert("Valvole ferme", "Il riscaldamento è acceso ma le valvole delle stanze sono rilasciate: nessuno le muove. "
                        "In Better Thermostat spegni «Rilascia dispositivi».", "valvole_ferme")

    async def _valve_release(self, entity: str, rest: bool) -> None:
        # non con _call_many: vedi _panel_tell
        try:
            await self.hass.services.async_call("switch", "turn_on" if rest else "turn_off", {"entity_id": entity}, blocking=True)
        except Exception as err:  # noqa: BLE001 - la valvola si ritenta al prossimo giro
            _LOGGER.warning("Riposo della valvola %s non riuscito: %s", entity, err)

    @callback
    def _panel_valves(self, now: datetime) -> None:
        """Dice al pannello se le stanze chiedono: subito quando cambia, e comunque ogni 2 minuti. Se le stanze non si
        leggono tace, e dopo 10 minuti il pannello torna da solo alla temperatura della casa."""
        if not self._panel_valves_ready():
            self.valves_asking = self._valves_sent = None
            return
        s = self.settings
        if not s.valves_ask:
            self.valves_asking = None
            if self._valves_sent is not None:
                self._valves_sent = None
                self._valves_tell((-1, 0, 0))
            return
        rooms = self._valve_rooms()
        self._valves_lost = None if all_known(rooms) else self._valves_lost or now
        if not enough(rooms):
            self.valves_asking = None
            return
        if self.expected is None and self.mode in (MODE_PROGRAM, MODE_OFF):
            before = False                  # fuori fascia non si scalda: la fascia nuova comincia con le soglie di partenza
        elif self.valves_asking is None:
            before = self._device()[3] == "heating"     # dopo un riavvio si riprende da quello che sta facendo il pannello
        else:
            before = self.valves_asking
        ask = rooms_ask(before, rooms, s)
        if not ask and self._valves_lost is not None and now - self._valves_lost < VALVES_WAIT:
            return              # dopo un riavvio le stanze tornano una alla volta: prima di fermare si aspettano tutte
        self.valves_asking = ask
        data = (int(self.valves_asking), s.valves_min_on, s.valves_min_off)
        if self._valves_sent is not None and self._valves_sent[0] == data and now - self._valves_sent[1] < VALVES_REPEAT:
            return
        self._valves_sent = (data, now)
        self._valves_tell(data)

    @callback
    def _panel_bars(self, now: datetime) -> None:
        """Obiettivo e apertura delle valvole di ogni stanza per le barre sullo schermo del pannello (dal 30/12/2026)."""
        if not self.hass.services.has_service("esphome", f"{self.panel_prefix}stanze_barre"):
            self._bars_sent = None
            return
        text = bars_text(r for r in self._valve_rooms() if r.readable)
        if self._bars_sent is None:
            if not text:
                return
        elif now - self._bars_sent[1] < (VALVES_REPEAT if text == self._bars_sent[0] else BARS_EVERY):
            return
        self._bars_sent = (text, now)

        def _failed() -> None:
            self._bars_sent = None
        self._panel_tell("stanze_barre", {"stanze": text}, _failed)

    def _valves_tell(self, data: tuple[int, int, int]) -> None:
        def _failed() -> None:
            self._valves_sent = None
        self._panel_tell("stanze_chiedono", {"chiedono": data[0], "minimo_acceso": data[1], "minimo_spento": data[2]}, _failed)

    def _panel_tell(self, action: str, data: dict[str, Any], failed: Callable[[], None]) -> None:
        # non con _call_many: lì ogni invio vale come «comando nostro» e per 20 secondi coprirebbe i cambi fatti a mano
        async def _run() -> None:
            try:
                await self.hass.services.async_call("esphome", f"{self.panel_prefix}{action}", data, blocking=True)
            except Exception as err:  # noqa: BLE001 - pannello scollegato: gli errori di ESPHome non sono HomeAssistantError
                failed()
                _LOGGER.debug("Azione %s non arrivata al termostato a muro: %s", action, err)

        self.hass.async_create_task(_run())

    def _panel_rooms_modes(self) -> bool:
        """Il firmware del pannello conosce mediana, finestre e stufetta (dal 24/12/2026)?"""
        return self.hass.services.has_service("esphome", f"{self.panel_prefix}imposta_stanze_modo")

    def _panel_push_rooms(self, now: datetime) -> None:
        """Manda al pannello l'elenco delle stanze se la sua impronta e' diversa (al massimo una volta ogni 10 minuti
        per lo stesso elenco: il pannello aggiorna l'impronta subito dopo l'azione, ma puo' essere scollegato). Un
        pannello col firmware vecchio non ha imposta_stanze_modo: niente finestre, prese e mediana (vale senza estremi)."""
        if self.panel is None or self.panel_prefix is None or self._panel_state("impronta") is None:
            return
        if self._rooms_unready(now):
            return
        new = self._panel_rooms_modes()
        calc = self.settings.rooms_calc
        if not new and calc == "mediana":
            calc = "estremi"
        text, _missing = rooms_text(self.settings.rooms, self._topic_of, self._window_topic_of, self._plug_url_of, extras=new)
        if not text and self.settings.rooms:
            return                          # nessuna stanza leggibile (MQTT assente): al pannello resta il suo elenco
        if self._panel_state("impronta") == rooms_hash(text, calc):
            return
        if self._rooms_sent is not None and self._rooms_sent[0] == (text, calc) and (now - self._rooms_sent[1]).total_seconds() < 600:
            return
        self._rooms_sent = ((text, calc), now)
        if new:
            self._panel_call("imposta_stanze_modo", {"stanze": text, "modo": CALC_MODES[calc]})
        else:
            self._panel_call("imposta_stanze", {"stanze": text, "scarta": calc == "estremi"})
