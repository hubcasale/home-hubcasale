"""Il "cervello" di una stufa: segue la presa intelligente, tiene lo stato, i conteggi e l'interruttore allineati."""
from __future__ import annotations

import logging
from dataclasses import replace
from datetime import datetime, timedelta
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from ..avviso import async_alert
from ..domanda import Question, ask, can_ask, close, hour_text, ready
from ..partenza import AFTER_IDLE, AFTER_PROGRAM, AFTERS, AFTER_AS_BEFORE, PlannedTimer, resolve_start, utc
from .const import CONF_ENERGY, CONF_PLUG, CONF_POWER, CONF_SWITCH, DOMAIN, SIGNAL_UPDATE, STORAGE_VERSION, TICK_SECONDS
from .schedule import Schedule, decide_mode
from .logic import (
    LEVEL_MIN_SECONDS, RUNNING_STATES, STATE_IGNITION, STATE_OFF, STATE_ON, STATE_SHUTDOWN, STATE_UNAVAILABLE, Blocker, DailyStats,
    LevelEstimate, LowPower, PowerWindow, Settings, StateTracker, classify, decide_switch_action, estimate_level, format_duration, valid_power,
)

_LOGGER = logging.getLogger(__name__)
#: risposte a «accendo la stufa a casa vuota?»
ANSWER_YES, ANSWER_WAIT = "accendi", "aspetta"


def sources_of(data: Any) -> tuple[Any, Any, Any, Any]:
    """Le entità collegate alla voce: potenza, interruttore della stufa, presa, energia (None se mancano)."""
    return (data.get(CONF_POWER), data.get(CONF_SWITCH) or None, data.get(CONF_PLUG) or None, data.get(CONF_ENERGY) or None)


def _parse_dt(value: Any) -> datetime | None:
    if not isinstance(value, str):
        return None
    return dt_util.parse_datetime(value)


class StufaController:
    """Una voce di configurazione = una stufa."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.settings = Settings.from_dict(entry.options)
        self.tracker = StateTracker()
        self.blocker = Blocker()
        self.stats = DailyStats()
        self.power: float | None = None
        self.window = PowerWindow()
        self.level: LevelEstimate | None = None
        self.level_power: float | None = None
        self.switch_on: bool | None = None
        self.energy_today: float | None = None
        self._energy_base: dict[str, Any] = {}
        self._store: Store = Store(hass, STORAGE_VERSION, f"{DOMAIN}.{entry.entry_id}")
        self._unsubs: list = []
        self._last_save = dt_util.utcnow()
        self._notified_unavailable = False
        self.schedule = Schedule()
        self.timer: PlannedTimer | None = None
        self._timer_seen_on = False                 # col timer in corso l'interruttore si e' visto acceso
        self._resumed = False                       # riavvio o interruttore sparito a timer in corso: non si sa se la stufa è rimasta accesa
        self._home_since: datetime | None = None    # da quando il sensore dice di fila che in casa c'e' qualcuno (non si salva)
        self.question: Question | None = None       # la domanda «accendo a casa vuota?», con la risposta (si salva)
        self._yes_until: datetime | None = None     # a casa vuota la stufa è accesa col permesso di qualcuno, fino a quest'ora (si salva)
        self._home_due = False                      # la fascia e' cominciata a casa vuota: si accende al rientro (preferenza)
        self._on_due: datetime | None = None        # accensione della fascia che aspetta il raffreddamento, al massimo fino a
        self._off_due: str | None = None            # spegnimento rimandato (motivo) perche' un timer parte fra poco
        self._wait_from: datetime | None = None     # partenza rimandata: la stufa sta ancora raffreddando
        # comando non ancora confermato dall'interruttore: {"azione", "motivo", "dal", "fino", "avvisato", "prenotato"} (si salva)
        self._pending: dict[str, Any] | None = None
        self._low = LowPower()
        self._switch_was: bool | None = None        # ultimo stato noto dell'interruttore
        self._switch_off_at: datetime | None = None # quando si e' visto passare da acceso a spento
        self._lit = False                           # dall'ultima accensione la potenza ha superato la soglia dell'accenditore
        self.last_action: dict[str, Any] | None = None
        self._last_sched_check: datetime | None = None
        self.sources = sources_of(entry.data)

    # ------------------------------------------------------------------ ciclo di vita
    @property
    def power_entity(self) -> str:
        return self.entry.data[CONF_POWER]

    @property
    def switch_entity(self) -> str | None:
        """L'interruttore che accende e spegne la stufa (il programma, il timer e il pulsante agiscono su questo)."""
        return self.entry.data.get(CONF_SWITCH) or None

    @property
    def plug_entity(self) -> str | None:
        """L'interruttore della presa che alimenta la stufa: se ne legge solo lo stato, non si comanda mai."""
        return self.entry.data.get(CONF_PLUG) or None

    @property
    def plug_on(self) -> bool | None:
        if not self.plug_entity:
            return None
        st = self.hass.states.get(self.plug_entity)
        if st is None or st.state not in ("on", "off"):
            return None
        return st.state == "on"

    @property
    def energy_entity(self) -> str | None:
        return self.entry.data.get(CONF_ENERGY) or None

    @property
    def signal(self) -> str:
        return SIGNAL_UPDATE.format(self.entry.entry_id)

    async def async_start(self) -> None:
        saved = await self._store.async_load() or {}
        now = dt_util.now()
        self.stats = DailyStats.from_dict(saved.get("stats"), now)
        self._energy_base = saved.get("energy_base", {}) or {}
        self.schedule = Schedule.from_dict(saved.get("schedule"))
        self.timer = PlannedTimer.from_dict(saved.get("timer"))
        old_until = _parse_dt(saved.get("timer_until"))
        if self.timer is None and old_until is not None:      # timer in corso salvato prima della 0.14.0
            left = max(1, round((old_until - now).total_seconds() / 60))
            self.timer = PlannedTimer(utc(old_until) - timedelta(minutes=left), left, AFTER_AS_BEFORE, True)
        self._timer_seen_on = self.timer is not None and saved.get("timer_seen_on", old_until is not None) is True
        self._off_due = saved.get("off_due") if isinstance(saved.get("off_due"), str) else None
        self._on_due = _parse_dt(saved.get("on_due"))
        self._home_due = saved.get("home_due") is True
        self.question = Question.from_dict(saved.get("domanda"))
        self._yes_until = _parse_dt(saved.get("permesso_fino"))
        if self.question is not None and self._should_be_on(now) and self.question.key == self._band(now)[0]:
            self._home_due = True       # la fascia chiesta è cominciata a Home Assistant fermo: è ancora da decidere
        self._switch_off_at = _parse_dt(saved.get("switch_off_at"))
        self._switch_was = saved.get("switch_was") if isinstance(saved.get("switch_was"), bool) else None
        self._pending = saved.get("pending") if isinstance(saved.get("pending"), dict) else None
        self.last_action = saved.get("last_action") if isinstance(saved.get("last_action"), dict) else None
        self._last_sched_check = _parse_dt(saved.get("last_sched_check"))
        if self._pending is not None and self._pending.get("azione") != "turn_off":
            self._drop_pending_on()
        self._resumed = self.timer_running
        entities = [e for e in (self.power_entity, self.switch_entity, self.plug_entity, self.energy_entity) if e]
        self._unsubs.append(async_track_state_change_event(self.hass, entities, self._on_event))
        self._unsubs.append(async_track_time_interval(self.hass, self._on_tick, timedelta(seconds=TICK_SECONDS)))
        self._evaluate(now, startup=True)

    def _drop_pending_on(self) -> None:
        """Un'accensione rimasta senza conferma prima di un riavvio non si ripete alla cieca: si rifanno i controlli."""
        asked = _parse_dt(self._pending.get("dal")) if self._pending else None
        by_timer = self._pending is not None and self._pending.get("motivo") == "timer"
        self._pending = None
        if by_timer and self.timer is not None and self.timer.started and not self._timer_seen_on:
            self.timer = replace(self.timer, started=False)          # riparte da capo: casa vuota, presa, tempo rimasto
        elif not by_timer and asked is not None and self._last_sched_check is not None:
            # l'accensione della fascia: la rifa' il recupero degli ultimi 10 minuti, se il programma la vuole ancora
            self._last_sched_check = min(self._last_sched_check, asked - timedelta(minutes=1))
            self._home_due = True                # ... e se la fascia era cominciata prima (rientro, raffreddamento) questo

    async def async_stop(self) -> None:
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        await self._async_save()

    async def _async_save(self) -> None:
        await self._store.async_save(
            {
                "stats": self.stats.to_dict(),
                "energy_base": self._energy_base,
                "schedule": self.schedule.to_dict(),
                "timer": self.timer.to_dict() if self.timer else None,
                "timer_seen_on": self._timer_seen_on,
                "off_due": self._off_due,
                "home_due": self._home_due,
                "domanda": self.question.to_dict() if self.question else None,
                "permesso_fino": self._yes_until.isoformat() if self._yes_until else None,
                "on_due": self._on_due.isoformat() if self._on_due else None,
                "switch_off_at": self._switch_off_at.isoformat() if self._switch_off_at else None,
                "switch_was": self._switch_was,
                "pending": self._pending,
                "last_action": self.last_action,
                "last_sched_check": self._last_sched_check.isoformat() if self._last_sched_check else None,
            }
        )
        self._last_save = dt_util.utcnow()

    @callback
    def update_settings(self, settings: Settings) -> None:
        if self.settings.empty_ask and not settings.empty_ask and not settings.program_needs_home and self.house_empty is not False:
            self._home_due, self._on_due, self._yes_until = False, None, None      # «chiedi» tolto a casa vuota: vale dalla prossima fascia, non accende adesso
        self.settings = settings
        self._evaluate(dt_util.now())

    # ------------------------------------------------------------------ eventi
    @callback
    def _on_event(self, event: Event[EventStateChangedData]) -> None:
        self._evaluate(dt_util.now())

    @callback
    def _on_tick(self, now: datetime) -> None:
        self._evaluate(dt_util.now())
        if (dt_util.utcnow() - self._last_save).total_seconds() > 300:
            self._save_soon()

    # ------------------------------------------------------------------ valutazione
    def _read_inputs(self) -> tuple[float | None, bool | None, Any]:
        st = self.hass.states.get(self.power_entity)
        power = valid_power(st.state) if st else None
        sw = None
        sw_state = None
        if self.switch_entity:
            sw_state = self.hass.states.get(self.switch_entity)
            if sw_state is not None and sw_state.state in ("on", "off"):
                sw = sw_state.state == "on"
        return power, sw, sw_state

    @callback
    def _evaluate(self, now: datetime, startup: bool = False) -> None:
        power, switch_on, sw_state = self._read_inputs()
        self.power, self.switch_on = power, switch_on
        s = self.settings
        raw = classify(power, switch_on, s)
        old = self.tracker.state
        state, changed = self.tracker.update(now, raw, s.confirm_seconds)
        blocked = self.blocker.update(now, power is not None, s.restore_delay_seconds)
        if changed and startup:
            self.stats.sync(now, state)
        elif changed:
            self.stats.on_change(now, old, state)
            self._notify_change(old, state, power)
        else:
            self.stats.tick(now)
        # il blocco finisce da solo: avvisa quando le azioni ripartono
        if self._notified_unavailable and not blocked and power is not None:
            self._notified_unavailable = False
            self._notify("sensor", "Stufa a pellet", "Sensore di potenza di nuovo disponibile: le azioni automatiche sono riprese.")
        self._update_energy(now)
        self._update_level(now, power, state)
        low = self._low.update(now, power, s.off_below)
        if switch_on is not None:
            if switch_on:
                self._switch_off_at = None
            elif self._switch_was:
                self._switch_off_at = now
            if switch_on != self._switch_was:
                self._switch_was = switch_on
                self._save_soon()
        if switch_on is not True:
            self._lit = False
        elif power is not None and power >= s.ignition_above:
            self._lit = True
        # azioni sull'interruttore (con la lettura grezza della potenza, come faceva il vecchio pacchetto)
        if not startup:
            since_on = (dt_util.utcnow() - sw_state.last_changed).total_seconds() if switch_on and sw_state is not None else None
            since_off = (now - self._switch_off_at).total_seconds() if self._switch_off_at is not None else None
            if since_on is not None:
                low = min(low, since_on)       # la potenza bassa di quando era spenta non conta
            action = decide_switch_action(power, state, switch_on, since_on, blocked, s, low, since_off)
            if action and self.switch_entity and self._pending is None:
                self._call("homeassistant", action, {"entity_id": self.switch_entity})
                if action == "turn_off":       # una volta sola: se l'interruttore non risponde insiste _run_pending
                    self._pending = {"azione": action, "motivo": "stufa", "dal": utc(now).isoformat(), "fino": None, "avvisato": False}
                    self._save_soon()
                if action == "turn_on":
                    self._notify("event", "Stufa a pellet", f"Rilevata accensione, interruttore acceso (potenza {power:.0f} W).")
                else:
                    self._notify("event", "Stufa a pellet", f"Potenza minima rilevata, interruttore spento (potenza {power:.1f} W).")
                    asked = _parse_dt(self.last_action.get("quando")) if self.last_action else None
                    if not self._lit and asked is not None and self.last_action["azione"] == "turn_on" and now - asked < self.MIN_RUN:
                        self._alert("La stufa non è partita", "L'interruttore è stato acceso ma la stufa non si è accesa: "
                                    "controlla il pellet e gli allarmi sulla stufa.", "non_partita")
        self._home_since = (self._home_since or now) if self.house_empty is False else None
        self._run_question(now)
        self._run_pending(now)
        self._run_timer(now)
        self._run_schedule(now, startup)
        self._run_yes(now)
        self._run_off_due(now)
        self._run_home_due(now)
        self._run_on_due(now)
        async_dispatcher_send(self.hass, self.signal)

    @callback
    def _update_level(self, now: datetime, power: float | None, state: str) -> None:
        """Livello P1-P3 e ventilatore dalla mediana della potenza degli ultimi minuti, solo a stufa in funzione normale."""
        if state != STATE_ON or power is None:
            self.window.clear()
            self.level, self.level_power = None, None
            return
        self.window.add(now, power)
        if self.window.span(now) < LEVEL_MIN_SECONDS:
            self.level, self.level_power = None, None
            return
        median = self.window.median(now)
        if median is None:
            return
        self.level_power = median
        self.level = estimate_level(median, self.settings)

    # ------------------------------------------------------------------ programmazione e timer
    CATCH_UP = timedelta(minutes=10)     # dopo un riavvio si recupera al massimo l'ultimo evento degli ultimi 10 minuti

    def _run_schedule(self, now: datetime, startup: bool) -> None:
        """Esegue accensioni e spegnimenti previsti dalla programmazione (solo ai cambi, non di continuo)."""
        if not self.switch_entity:
            self._last_sched_check = now
            return
        if self.schedule.enabled and not self.timer_running:
            since = self._last_sched_check
            if since is None:
                since = now
            elif startup:
                lost = self.schedule.events(max(since, now - timedelta(days=7)), now)
                since = max(since, now - self.CATCH_UP)
                mine = self.last_action is not None and self.last_action.get("azione") == "turn_on" and self.last_action.get("motivo") != "manuale"
                if lost and lost[-1][0] == "off" and mine and self.switch_on is not False:
                    since = lost[-1][1] - timedelta(seconds=1)      # uno spegnimento non scade: la stufa e' ancora accesa da allora
            events = self.schedule.events(since, now)
            # il controllo e' registrato prima del comando: un comando puo' far girare subito un'altra valutazione
            # (il cambio di stato dell'interruttore arriva mentre si e' ancora qui) e lo stesso evento non va ripetuto
            self._last_sched_check = now
            if events:
                kind, when = events[-1]
                if kind == "off" and self._starts_soon(now):
                    self._off_due = "programma"      # il timer parte fra poco: spegnere e riaccendere costa un raffreddamento
                    self._save_soon()
                    return
                if kind == "on" and self._program_blocked:
                    self._home_due = True
                    self._save_soon()
                    return
                if kind == "on" and self._cooling:
                    self._on_due = utc(now) + self.COOLING_WAIT
                    self._save_soon()
                    return
                self._command("turn_on" if kind == "on" else "turn_off", "programma", now)
        self._last_sched_check = now

    # ---- timer: partenza (adesso o a un orario), fine e «dopo»
    MIN_RUN = timedelta(minutes=30)      # accendere per meno non ha senso: l'accensione dura 4-11 minuti, il raffreddamento 10-11
    COOLING_WAIT = timedelta(minutes=15)
    START_SLACK = timedelta(minutes=2)
    HOME_SURE = timedelta(minutes=5)
    KEEP_ON = timedelta(minutes=15)
    ASK_BEFORE = timedelta(minutes=30)   # a casa vuota si chiede tanto prima dell'accensione
    OFF_ALERT = timedelta(minutes=5)

    @property
    def timer_running(self) -> bool:
        return self.timer is not None and self.timer.started

    @property
    def timer_until(self) -> datetime | None:
        """La fine del timer in corso (None se non c'e' o deve ancora partire)."""
        return dt_util.as_local(self.timer.end) if self.timer is not None and self.timer.started else None

    @property
    def house_empty(self) -> bool | None:
        """True casa vuota, False c'e' qualcuno (o ci sono ospiti), None sensore indicato ma non leggibile. Senza sensore
        vale False."""
        if not self.settings.away_entity:
            return False
        guests = self.hass.states.get(self.settings.guests_entity) if self.settings.guests_entity else None
        if guests is not None and guests.state == "on":
            return False
        st = self.hass.states.get(self.settings.away_entity)
        return None if st is None or st.state not in ("on", "off") else st.state == "on"

    def _starts_soon(self, now: datetime) -> bool:
        """Un timer prenotato o una fascia del programma cominciano fra poco: conviene non spegnere."""
        t = self.timer
        if t is not None and not t.started and t.start - utc(now) <= self.KEEP_ON:
            empty = self.house_empty
            # sensore «casa vuota» muto (riavvio): si aspetta che torni, ma non oltre l'ora di partenza
            if empty is False or self._granted(self._timer_key(t)) or (empty is None and utc(now) < t.start + self.START_SLACK):
                return True
        if self.schedule.enabled and not self._should_be_on(now):
            nxt = self.schedule.next_event(now)
            if nxt is None or nxt[0] != "on" or nxt[1] - now > self.KEEP_ON:
                return False
            return not (self._needs_home and self.house_empty) or self._granted(self._band(nxt[1])[0])
        return False

    @property
    def _program_blocked(self) -> bool:
        """Preferenza «Il programma non accende a casa vuota»: blocca anche finche' non si e' sicuri che ci sia qualcuno.
        Con «chiedi» lo stesso, a meno che qualcuno abbia risposto di accendere questa fascia."""
        if not self._needs_home or self._home_sure:
            return False
        now = dt_util.now()
        return not (self._should_be_on(now) and self._granted(self._band(now)[0]))

    @property
    def _needs_home(self) -> bool:
        return self.settings.program_needs_home or self.settings.empty_ask

    # ---- «accendo la stufa a casa vuota?» (preferenza empty_ask)
    @staticmethod
    def _timer_key(t: PlannedTimer) -> str:
        return f"timer {t.start.isoformat()} {t.minutes}"

    def _band(self, when: datetime) -> tuple[str, datetime | None]:
        """La fascia accesa all'istante `when`: come si chiama nelle domande, e quando finisce (None = mai)."""
        nxt = self.schedule.next_event(when)
        end = utc(nxt[1]) if nxt is not None and nxt[0] == "off" else None
        return f"fascia {end.isoformat() if end else 'continua'}", end

    def _granted(self, key: str) -> bool:
        """Qualcuno ha risposto di accendere lo stesso (vale solo per quel timer o quella fascia)."""
        return self.settings.empty_ask and self.question is not None and self.question.key == key and self.question.answer == ANSWER_YES

    def _to_light(self, now: datetime) -> tuple[str, datetime, datetime | None, bool] | None:
        """L'accensione di adesso o della prossima mezz'ora: (chiave, inizio, fine, è un timer); None se non c'è."""
        t = self.timer
        if t is not None and not t.started and t.start - utc(now) <= self.ASK_BEFORE:
            return self._timer_key(t), t.start, t.end, True
        if self.timer_running or not self.schedule.enabled:
            return None
        if self._should_be_on(now):
            key, end = self._band(now)
            waits = self._home_due and (end is None or end - utc(now) >= self.MIN_RUN)
            return (key, utc(now), end, False) if waits else None
        nxt = self.schedule.next_event(now)
        if nxt is None or nxt[0] != "on" or nxt[1] - now > self.ASK_BEFORE:
            return None
        key, end = self._band(nxt[1])
        return key, utc(nxt[1]), end, False

    @property
    def question_state(self) -> str | None:
        """Per la scheda: solo finché c'è davvero qualcosa da decidere a casa vuota."""
        if self.question is None or self.house_empty is not True or self.waiting_home == "tardi":
            return None
        return self.question.answer or "aperta"

    @property
    def waiting(self) -> str | None:
        """Come waiting_home, più «timer»: la partenza prenotata è passata e aspetta la risposta o il rientro."""
        t = self.timer
        late = t is not None and not t.started and self.switch_on is not True and utc(dt_util.now()) > t.start + self.START_SLACK
        return self.waiting_home or ("timer" if late and self.settings.empty_ask and self.house_empty is not False else None)

    def _question_stale(self, q: Question, now: datetime) -> bool:
        """La domanda (o il sì) non serve più: la stufa è accesa, è passata, il timer o la fascia non ci sono più, o è
        rientrato qualcuno."""
        if not self.settings.empty_ask or self.switch_on is True or (q.until is not None and utc(now) >= utc(q.until)):
            return True
        if q.answer != ANSWER_YES and self._home_sure:
            return True
        if q.key.startswith("timer "):
            return self.timer is None or self._timer_key(self.timer) != q.key
        if not self.schedule.enabled or (q.open and q.until is not None and utc(q.until) - utc(now) < self.MIN_RUN):
            return True                          # fascia tolta, o ne resta così poco che non si accende più
        nxt = self.schedule.next_event(now)
        band = now if self._should_be_on(now) else nxt[1] if nxt is not None else None
        if band is None or self._band(band)[0] != q.key:
            return True                          # la fascia è cambiata: per quella nuova si chiede di nuovo
        soon = self._to_light(now)
        return q.answer != ANSWER_YES and soon is not None and soon[0] != q.key

    def _run_question(self, now: datetime) -> None:
        if not ready(self.hass):
            return
        old = self.question
        if old is not None and old.answer == ANSWER_YES and self.switch_on is True and self.settings.empty_ask:
            # il sì si consuma: vale fino a quell'ora, o fino alla fine di un timer avviato intanto che dura di più
            until = utc(old.until) if old.until is not None else None
            self._yes_until = max(until, self.timer.end) if until is not None and self.timer is not None and self.timer.started else until
        if old is not None and self._question_stale(old, now):
            self.question = None
            self._save_soon()
        if self.question is None or self.question.failed(now):
            self._ask_to_light(now)
        if old is not None and old.open and self.question is None:
            close(self.hass, self.entry.entry_id)        # se ne è partita un'altra la sostituisce già

    def _run_yes(self, now: datetime) -> None:
        """Il permesso di stare accesa a casa vuota ha una scadenza: dopo si spegne, e se una fascia continua si richiede."""
        if self._yes_until is None:
            return
        if self._home_sure or not self.settings.empty_ask or (self.switch_on is False and self._pending is None):
            self._yes_until = None                       # è rientrato qualcuno, o la stufa è stata spenta
        elif utc(now) < self._yes_until or self.house_empty is not True:
            return                                       # scaduto, ma forse è appena rientrato qualcuno: si aspetta di saperlo
        else:
            self._yes_until = None
            if self._pending is None or self._pending.get("azione") != "turn_off":
                if self.timer_running:
                    self.timer = None
                self._command("turn_off", "programma" if self._should_be_on(now) else "timer", now)
            self._home_due = self._should_be_on(now)
        self._save_soon()

    def _ask_to_light(self, now: datetime) -> None:
        if not self.settings.empty_ask or self.house_empty is not True or not self.switch_entity:
            return
        if self.switch_on is True or self._pending is not None or self.plug_on is False or (soon := self._to_light(now)) is None:
            return
        key, start, end, by_timer = soon
        if end is not None and end - max(start, utc(now)) < (timedelta(minutes=1) if by_timer else self.MIN_RUN):
            return
        what = "Il timer" if by_timer else "Il programma"
        when = f"alle {hour_text(start, now)}" if start > utc(now) else "adesso"
        q = self.question or Question(key, now, end)
        if ask(self.hass, self.entry.entry_id, q, "Accendo la stufa a pellet?",
               f"{what} la accende {when}{f' fino alle {hour_text(end, now)}' if end else ''}, ma in casa non c'è nessuno. "
               "Senza risposta aspetta che rientri qualcuno.", [(ANSWER_YES, "Accendi lo stesso"), (ANSWER_WAIT, "Aspetta il rientro")]):
            self.question = q
            self._save_soon()

    @callback
    def answer(self, token: str, choice: str, who: str | None) -> bool:
        """La risposta da un telefono; False se la domanda non vale più. Vale la prima: le altre non cambiano niente."""
        now = dt_util.now()
        q = self.question
        if q is None or q.token != token or choice not in (ANSWER_YES, ANSWER_WAIT) or (q.open and self._question_stale(q, now)):
            return False
        if q.open:
            q.answer = choice
            self._save_soon()
            text = "La stufa si accende anche se in casa non c'è nessuno." if choice == ANSWER_YES else "La stufa resta spenta finché non rientra qualcuno."
            close(self.hass, self.entry.entry_id, "Stufa a pellet", text + (f" L'ha scelto {who}." if who else ""))
            self._evaluate(now)
        return True

    @property
    def _home_sure(self) -> bool:
        """In casa c'e' davvero qualcuno: il sensore lo dice da qualche minuto di fila. Dopo un riavvio, o quando un telefono
        perde la posizione, dice «occupata» anche a casa vuota: una lettura sola non basta per accendere una stufa."""
        if not self.settings.away_entity:
            return True
        guests = self.hass.states.get(self.settings.guests_entity) if self.settings.guests_entity else None
        if guests is not None and guests.state == "on":
            return True
        return self._home_since is not None and dt_util.now() - self._home_since >= self.HOME_SURE

    @property
    def waiting_home(self) -> str | None:
        """Perche' la fascia di adesso non e' partita: «vuota», «sensore» (non si legge), «rientro» (si accende fra poco),
        «tardi» (manca meno di mezz'ora alla fine: saltata). None se non aspetta."""
        now = dt_util.now()
        if not self._home_due or self.timer_running or not self._should_be_on(now):
            return None
        if self._band_left(now) < self.MIN_RUN:
            return "tardi"
        empty = self.house_empty
        return "sensore" if empty is None else "vuota" if empty else "rientro"

    def _band_left(self, now: datetime) -> timedelta:
        nxt = self.schedule.next_event(now)
        return nxt[1] - now if nxt is not None and nxt[0] == "off" else timedelta(days=7)

    def _run_home_due(self, now: datetime) -> None:
        """La fascia bloccata a casa vuota parte al primo rientro, se ne resta almeno mezz'ora."""
        if not self._home_due:
            return
        if self.timer_running or not self._should_be_on(now) or (self.switch_on is True and not (self.settings.empty_ask and (self._pending is not None or self._off_due is not None))):
            self._home_due = False
        elif self._program_blocked or self._band_left(now) < self.MIN_RUN:
            return
        else:
            self._home_due = False
            self._on_due = utc(now) + self.COOLING_WAIT      # se sta ancora raffreddando aspetta
        self._save_soon()

    @property
    def _cooling(self) -> bool:
        """Spenta ma ancora in raffreddamento: riaccenderla adesso la manderebbe in blocco o a vuoto."""
        return self.switch_on is False and self.power is not None and self.power >= self.settings.off_below

    def _run_on_due(self, now: datetime) -> None:
        """L'accensione della fascia che ha trovato la stufa in raffreddamento: parte quando ha finito."""
        if self._on_due is None:
            return
        if self.timer_running or self.switch_on is True or not self._should_be_on(now):
            self._on_due = None
        elif self.switch_on is None or (self._cooling and utc(now) < self._on_due):
            return
        elif self._program_blocked:              # usciti mentre raffreddava
            self._on_due, self._home_due = None, True
        else:
            self._on_due = None
            self._command("turn_on", "programma", now)
        self._save_soon()

    def _should_be_on(self, now: datetime) -> bool:
        return self.schedule.enabled and self.schedule.is_on_at(now)

    def _run_timer(self, now: datetime) -> None:
        t = self.timer
        if t is None or not self.switch_entity or t.waiting(now):
            return
        if not t.started:
            self._try_start(t, now)
            return
        if t.over(now):
            self._finish_timer(now, "timer", expired=True)
            return
        if self.switch_on is None and self._timer_seen_on:
            self._resumed = True             # Shelly senza corrente o senza rete: se torna spento non l'ha spento nessuno
        # spenta a mano (scheda, pulsante, stufa finita da sola) durante il timer: il timer finisce qui, senza riaccendere
        if self.switch_on is True:
            self._resumed = False
            if not self._timer_seen_on:
                self._timer_seen_on = True
                self._save_soon()
        elif self.switch_on is False and self._timer_seen_on and self._pending is None and not self._just_commanded(now):
            if self._resumed:
                self._alert("Timer della stufa interrotto", "Dopo una mancanza di corrente o di rete la stufa a pellet era spenta: "
                            "il timer è finito e la stufa non viene riaccesa.", "timer_interrotto")
            self._finish_timer(now, "manuale")

    def _just_commanded(self, now: datetime) -> bool:
        """Un'accensione mandata da pochi secondi: lo spento che si legge puo' essere la risposta a un comando di prima."""
        at = _parse_dt(self.last_action.get("quando")) if self.last_action else None
        return at is not None and self.last_action["azione"] == "turn_on" and timedelta(0) <= now - at < timedelta(seconds=45)

    def _try_start(self, t: PlannedTimer, now: datetime) -> None:
        # un timer corto parte lo stesso se il ritardo è solo quello del giro
        if t.over(now) or (utc(now) - t.start > self.START_SLACK and t.end - utc(now) < min(self.MIN_RUN, timedelta(minutes=t.minutes))):
            self._skip_timer(now, "in casa non c'è nessuno" if self.settings.empty_ask and self.house_empty and not self._granted(self._timer_key(t)) else
                             "all'ora prevista stava ancora raffreddando" if self._wait_from is not None else
                             "l'orario è passato mentre Home Assistant, l'interruttore della stufa o il sensore «casa vuota» non rispondevano")
            return
        empty = self.house_empty
        granted = self._granted(self._timer_key(t)) or (self._yes_until is not None and self._yes_until >= t.end)
        if self.settings.empty_ask and empty and not granted and self.switch_on is True and self._pending is None and not self._lit_by_band(now):
            granted = True               # l'ha accesa qualcuno da fuori: non c'è niente da accendere, il timer la spegne alla fine
        if empty and not granted:
            if not self.settings.empty_ask:
                self._skip_timer(now, "in casa non c'è nessuno")
            return                   # con «chiedi» aspetta la risposta o il rientro, finché resta almeno mezz'ora
        if self.plug_on is False:
            self._skip_timer(now, "la presa della stufa è spenta")
            return
        if self.switch_on is None or not (granted or (empty is False and self._home_sure)):
            return                   # interruttore o sensore «casa vuota» non leggibili (o appena cambiati): si riprova al prossimo giro
        if self._cooling:
            self._wait_from = self._wait_from or now
            if now - self._wait_from < self.COOLING_WAIT:
                return
        self._begin(t, now, booked=True)

    def _lit_by_band(self, now: datetime) -> bool:
        """La stufa è accesa per una fascia, in corso o finita in questo momento: la spegne il programma."""
        since = self._last_sched_check
        return self._off_due is not None or self.schedule.enabled and (self._should_be_on(now) or (since is not None and bool(self.schedule.events(since, now))))

    def _begin(self, t: PlannedTimer, now: datetime, booked: bool = False) -> None:
        self.timer = t.begun()
        if self.settings.empty_ask and not self._home_sure:
            self._yes_until = max(self._yes_until or t.end, t.end)       # una fascia permessa fino a più tardi continua dopo il timer
        self._wait_from = None
        self._timer_seen_on = False
        self._resumed = False
        self._off_due = self._on_due = None
        # quanto insistere se l'interruttore non risponde: mezz'ora al massimo, 5 minuti almeno, mai negli ultimi 30 del timer
        until = min(t.end, max(utc(now) + timedelta(minutes=5), min(t.end - self.MIN_RUN, utc(now) + self.MIN_RUN)))
        self._command("turn_on", "timer", now, until=until, booked=booked)

    def _skip_timer(self, now: datetime, why: str) -> None:
        """La prenotazione salta: tutto resta com'era, ma lo si dice. Uno spegnimento rimandato lo fa _run_off_due."""
        told = self.question is not None and self.timer is not None and self.question.key == self._timer_key(self.timer) and self.question.answer == ANSWER_WAIT
        self.timer = None
        self._wait_from = None
        if not told:                 # chi ha risposto di aspettare lo sa già
            text = f"La stufa a pellet non è partita: {why}." if self.switch_on is not True or not self.settings.empty_ask else (
                f"Il timer non è cominciato: {why}. La stufa era già accesa e resta com'è.")
            self._alert("Timer della stufa saltato", text, "timer_saltato")
        self._save_soon()

    def _run_off_due(self, now: datetime) -> None:
        """Lo spegnimento rimandato si fa se il timer che doveva partire non c'e' piu', si e' spostato o e' saltato."""
        if self._off_due is None or self._starts_soon(now):
            return
        if self.settings.empty_ask and self._home_due and self.switch_on is True and self._program_blocked and not self.timer_running:
            # lo spegnimento era rimandato per questa fascia, che però non può cominciare: in casa non c'è nessuno
            if self.house_empty is not True:
                return                   # il sensore non si legge, o dice «c'è qualcuno» da troppo poco: si aspetta di saperlo
            reason, self._off_due = self._off_due, None
            self._command("turn_off", reason, now)
            return
        reason, self._off_due = self._off_due, None
        if not self.timer_running and not self._should_be_on(now) and (self.switch_on is not False or self._pending is not None):
            self._command("turn_off", reason, now)
        self._save_soon()

    def _finish_timer(self, now: datetime, reason: str, expired: bool = False) -> None:
        """Il timer finisce e vale il «dopo». Non accende mai: se il programma vuole la stufa accesa la lascia com'e'."""
        t, self.timer = self.timer, None
        self._resumed = False
        self._timer_seen_on = False
        if t is not None and t.after in (AFTER_PROGRAM, AFTER_IDLE) and self.schedule.slots:
            self.schedule = replace(self.schedule, enabled=t.after == AFTER_PROGRAM)
        self._last_sched_check = now
        if not self._should_be_on(now):
            if expired and self.switch_on is not False and self._starts_soon(now):
                self._off_due = reason       # la fascia comincia fra poco: resta accesa
            elif self.switch_on is not False or self._pending is not None:
                self._command("turn_off", reason, now)
        self._save_soon()

    def _save_soon(self) -> None:
        self.hass.async_create_task(self._async_save())

    # ---- comandi all'interruttore, ripetuti finche' non risponde
    def _command(self, action: str, reason: str, now: datetime, until: datetime | None = None, booked: bool = False) -> None:
        """Comanda l'interruttore e lo ricorda: serve a mostrare l'ultima azione e a dare tempo alla stufa di rispondere.

        Se l'interruttore non risponde il comando si ripete a ogni giro: lo spegnimento finche' riesce (anche dopo un
        riavvio), l'accensione al massimo fino a `until` (10 minuti se non indicato)."""
        if not self.switch_entity:
            return
        limit = until if action == "turn_on" else None
        if action == "turn_on" and limit is None:
            limit = utc(now) + self.CATCH_UP
        self._pending = {"azione": action, "motivo": reason, "dal": utc(now).isoformat(), "fino": limit.isoformat() if limit else None,
                         "avvisato": False, "prenotato": booked}
        self.last_action = {"azione": action, "motivo": reason, "quando": now.isoformat()}
        self._call("homeassistant", action, {"entity_id": self.switch_entity})
        label = {"programma": "Programma", "timer": "Timer", "manuale": "Comando"}.get(reason, reason)
        self._notify("event", "Stufa a pellet", f"{label}: interruttore {'acceso' if action == 'turn_on' else 'spento'}.")
        self._save_soon()

    def _run_pending(self, now: datetime) -> None:
        p = self._pending
        if p is None or not self.switch_entity:
            return
        want_on = p.get("azione") == "turn_on"
        since, limit = _parse_dt(p.get("dal")), _parse_dt(p.get("fino"))
        if self.switch_on is want_on or since is None:
            self._pending = None
            self._save_soon()        # subito: dopo un riavvio un comando gia' eseguito non deve sembrare ancora da fare
            return
        by_timer = self.timer_running and p.get("motivo") == "timer"
        wanted = self._should_be_on(now)
        left = wanted and self.settings.empty_ask and bool(self.house_empty) and not self._granted(self._band(now)[0])
        if want_on and not by_timer and (not wanted or left):
            # il programma o il timer sono cambiati intanto, o sono usciti tutti: non si insiste, e si spegne anche se
            # l'interruttore si legge spento, perche' l'accensione gia' mandata puo' arrivare in ritardo
            self._command("turn_off", str(p.get("motivo")), now)
            self._home_due = left
            return
        alone = bool(self.house_empty) and not (self.timer is not None and self._granted(self._timer_key(self.timer)))
        if want_on and by_timer and p.get("prenotato") and (alone or self.plug_on is False):
            self._skip_timer(now, "in casa non c'è nessuno" if alone else "la presa della stufa è spenta")
            self._command("turn_off", "timer", now)
            return
        if limit is not None and now >= limit:
            self._alert("La stufa non è partita", "L'interruttore della stufa a pellet non risponde: accensione non riuscita.", "non_partita")
            if by_timer:
                self._finish_timer(now, "timer")     # con l'accensione ancora in attesa manda anche lo spegnimento
            if self._pending is p:
                self._pending = None
                self._save_soon()
            return
        if (now - since).total_seconds() < TICK_SECONDS - 2:
            return                   # appena mandato
        self._call("homeassistant", p["azione"], {"entity_id": self.switch_entity})
        if not want_on and not p.get("avvisato") and now - since >= self.OFF_ALERT:
            p["avvisato"] = True
            self._alert("La stufa non si è spenta", "L'interruttore della stufa a pellet non risponde da 5 minuti: "
                        "continuo a provare, ma controlla la stufa.", "non_spenta")
            self._save_soon()

    @callback
    def set_schedule(self, schedule: Schedule) -> None:
        self.schedule = schedule
        self._last_sched_check = dt_util.now()
        self._save_soon()
        self._evaluate(dt_util.now())

    @callback
    def start_timer(self, minutes: int, start: str | None = None, after: str | None = None) -> None:
        """Accende adesso o all'orario `start` («HH:MM», entro 24 ore) e spegne dopo `minutes`.

        `after`: cosa fare alla fine («programma» = torna al programma settimanale, «riposo» = resta spenta finche' non si
        cambia); senza, si torna com'era prima. Con 0 minuti annulla la prenotazione o ferma il timer in corso."""
        now = dt_util.now()
        if minutes <= 0:
            if self.timer is not None and not self.timer.started:
                self.timer = None
                self._wait_from = None
            elif self.timer is not None:
                self._finish_timer(now, "timer")
        else:
            when = resolve_start(start, now)
            planned = PlannedTimer(when or utc(now), minutes, after if after in AFTERS else AFTER_AS_BEFORE)
            if when is None:
                self._begin(planned, now)
            else:
                if self.timer_running:            # il nuovo sostituisce quello in corso: si spegne, a meno che parta fra poco
                    self._off_due = "timer"
                    self._last_sched_check = now
                self.timer = planned
                self._timer_seen_on = self._resumed = False
        self._save_soon()
        self._evaluate(now)

    @property
    def mode(self) -> str:
        now = dt_util.now()
        if self.waiting_home is not None:
            return "programma"               # e' il programma che aspetta, non qualcuno che ha spento a mano
        recent = False
        if self.last_action:
            at = _parse_dt(self.last_action.get("quando"))
            recent = at is not None and (now - at).total_seconds() < 600
        return decide_mode(
            self.schedule.enabled, self.timer_running, self.schedule.is_on_at(now), self.state, recent
        )

    @property
    def next_event(self) -> tuple[str, datetime] | None:
        """Il prossimo cambio: la fine del timer in corso, altrimenti il primo fra partenza prenotata e programmazione."""
        now = dt_util.now()
        if self.timer_until is not None:
            return ("off", self.timer_until)
        found = self.schedule.next_event(now) if self.schedule.enabled else None
        if found is not None and found[0] == "off" and self.waiting_home is not None:
            found = self.schedule.next_event(found[1])       # spenta che aspetta: lo spegnimento non dice niente
        if self.timer is not None and self.timer.start > utc(now) and (found is None or self.timer.start <= found[1]):
            return ("on", dt_util.as_local(self.timer.start))
        return found

    # ------------------------------------------------------------------ energia
    def _update_energy(self, now: datetime) -> None:
        if not self.energy_entity:
            self.energy_today = None
            return
        st = self.hass.states.get(self.energy_entity)
        value = valid_power(st.state) if st else None
        if value is None:
            return
        if st is not None and st.attributes.get("unit_of_measurement") == "Wh":
            value = value / 1000
        day = now.date().isoformat()
        base = self._energy_base
        if base.get("day") != day or value < float(base.get("value", value)):
            self._energy_base = {"day": day, "value": value}
        self.energy_today = round(value - float(self._energy_base["value"]), 3)

    # ------------------------------------------------------------------ notifiche
    def _notify_change(self, old: str | None, new: str, power: float | None) -> None:
        if new == STATE_UNAVAILABLE:
            self._notified_unavailable = True
            self._notify("sensor", "Stufa a pellet", "Sensore di potenza non disponibile: le azioni automatiche sono bloccate.")
        elif new == STATE_IGNITION:
            self._notify("event", "Stufa a pellet", "Stufa in accensione.")
        elif new == STATE_SHUTDOWN:
            self._notify("event", "Stufa a pellet", "Stufa in spegnimento.")
        elif new == STATE_OFF and old in RUNNING_STATES:
            self._notify("event", "Stufa a pellet", "Stufa spenta.")

    def _notify(self, kind: str, title: str, message: str) -> None:
        s = self.settings
        if (kind == "event" and not s.notify_events) or (kind == "sensor" and not s.notify_sensor_problem):
            return
        service = s.notify_service.strip()
        if service and "." in service:
            domain, name = service.split(".", 1)
            if self.hass.services.has_service(domain, name):
                self._call(domain, name, {"title": title, "message": message})
                return
        self._call(
            "persistent_notification", "create",
            {"title": title, "message": message, "notification_id": f"{DOMAIN}_{self.entry.entry_id}_{kind}"},
        )

    def _alert(self, title: str, message: str, tag: str) -> None:
        """Avviso importante: resta in Home Assistant e parte anche come evento, che un'automazione può mandare ai telefoni."""
        async_alert(self.hass, self.entry.entry_id, title, message, f"stufa_{tag}")
        self._call("persistent_notification", "create", {"title": title, "message": message, "notification_id": f"{DOMAIN}_{self.entry.entry_id}_{tag}"})

    def _call(self, domain: str, service: str, data: dict[str, Any]) -> None:
        """Chiama un servizio senza aspettare; se non esiste o fallisce lo si scrive nel registro e basta."""

        async def _run() -> None:
            try:
                await self.hass.services.async_call(domain, service, data, blocking=True)
            except HomeAssistantError as err:
                _LOGGER.warning("Servizio %s.%s non riuscito: %s", domain, service, err)

        self.hass.async_create_task(_run())

    # ------------------------------------------------------------------ dati per le entita' e per la scheda
    @property
    def state(self) -> str:
        return self.tracker.state or STATE_UNAVAILABLE

    @property
    def since(self) -> datetime | None:
        return self.tracker.since

    @property
    def duration_text(self) -> str | None:
        if self.tracker.since is None:
            return None
        return format_duration(dt_util.now() - self.tracker.since)

    @property
    def blocked(self) -> bool:
        return self.blocker.blocked

    def level_info(self) -> dict[str, Any]:
        lv = self.level
        return {
            "level": None if lv is None else lv.label,
            "fan": None if lv is None else lv.fan,
            "uncertain": None if lv is None else lv.uncertain,
            "power": None if self.level_power is None else round(self.level_power, 1),
        }

    def timer_info(self) -> dict[str, Any] | None:
        t = self.timer
        if t is None:
            return None
        return {"start": t.start.isoformat(), "end": t.end.isoformat(), "minutes": t.minutes, "after": t.after, "running": t.started}

    def info(self) -> dict[str, Any]:
        return {
            "entry_id": self.entry.entry_id,
            "title": self.entry.title,
            "state": self.state,
            "power": self.power,
            "since": self.since.isoformat() if self.since else None,
            "sources": {
                "power_sensor": self.power_entity,
                "switch": self.switch_entity,
                "plug": self.plug_entity,
                "energy_sensor": self.energy_entity,
            },
            "settings": self.settings.to_dict(),
            "level": self.level_info(),
            "schedule": self.schedule.to_dict(),
            "mode": self.mode,
            "timer_until": self.timer_until.isoformat() if self.timer_until else None,
            "timer": self.timer_info(),
            "waiting_home": self.waiting,
            # la domanda «accendo a casa vuota?»: «aperta» o la risposta; None se non c'è
            "question": self.question_state,
            "can_ask": can_ask(self.hass),
            "next_event": (lambda e: {"kind": e[0], "time": e[1].isoformat()} if e else None)(self.next_event),
            "last_action": self.last_action,
        }
