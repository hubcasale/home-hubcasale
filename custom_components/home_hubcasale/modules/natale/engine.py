"""Logica delle luci di Natale: periodo dell'anno, orari di accensione e spegnimento, stato voluto.

Qui non c'è Home Assistant: solo date e orari, così si prova da sola (vedi ``tests/test_natale_engine.py``).

- il **periodo** va da un giorno dell'anno a un altro, compresi, e può scavalcare Capodanno (8 dicembre → 6 gennaio);
- un **orario** ha un momento di accensione e uno di spegnimento: un'ora (``17:00``) oppure il tramonto o l'alba,
  con uno scostamento in minuti (``sunset-30``, ``sunrise+15``); se lo spegnimento viene prima dell'accensione
  si intende il giorno dopo; un orario appartiene al giorno in cui comincia;
- lo **stato voluto** è «acceso» dentro un orario di un giorno del periodo, «spento» altrimenti;
- le luci sono in due **zone**, «interno» (dentro casa) e «esterno» (giardino, balcone…): il periodo e il programma
  attivo sono uno solo, ma ogni zona ha le sue luci e i suoi orari. ``Settings`` è la situazione di *una* zona
  (con periodo e programma già copiati dentro), ``Config`` è tutto il modulo.
"""
from __future__ import annotations

import re
from collections.abc import Callable
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta, tzinfo
from typing import Any

DOMAINS = ("light", "switch", "input_boolean")
MAX_ENTITIES = 30
MAX_TIMERS = 8
MAX_OFFSET = 240
ZONES = ("indoor", "outdoor")
DEFAULT_START = (12, 8)
DEFAULT_END = (1, 6)
ALL_DAYS = (0, 1, 2, 3, 4, 5, 6)
#: un orario legato al sole che scavalca la mezzanotte non può durare più di così (d'estate alba e tramonto si invertono)
MAX_SUN_SPAN = timedelta(hours=18)
#: quanto avanti si cerca la prossima accensione quando si è fuori periodo
HORIZON_DAYS = 370

STATUS_OFF = "programma_spento"
STATUS_OUT = "fuori_periodo"
STATUS_WAIT = "in_attesa"
STATUS_ON = "in_orario"
STATUSES = [STATUS_OFF, STATUS_OUT, STATUS_WAIT, STATUS_ON]

#: funzione che dà l'ora di «sunset» o «sunrise» di un giorno (None dove il sole non tramonta o non sorge)
SunFn = Callable[[str, date], datetime | None]

_ENTITY = re.compile(r"^([a-z_]+)\.[a-z0-9_]+$")
_MD = re.compile(r"^(\d{1,2})-(\d{1,2})$")
_TIME = re.compile(r"^(\d{1,2}):(\d{2})$")
_SUN = re.compile(r"^(sunset|sunrise)([+-]\d{1,3})?$")
_DAYS_IN_MONTH = (31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31)


def parse_md(value: Any, default: tuple[int, int]) -> tuple[int, int]:
    """«12-08» → (12, 8). Un valore che non è un giorno dell'anno lascia quello predefinito."""
    m = _MD.match(value.strip()) if isinstance(value, str) else None
    if not m:
        return default
    month, day = int(m.group(1)), int(m.group(2))
    if not 1 <= month <= 12 or not 1 <= day <= _DAYS_IN_MONTH[month - 1]:
        return default
    return month, day


def format_md(md: tuple[int, int]) -> str:
    return f"{md[0]:02d}-{md[1]:02d}"


def in_period(day: date, start: tuple[int, int], end: tuple[int, int]) -> bool:
    """Il giorno è nel periodo (estremi compresi)? Se la fine viene prima dell'inizio il periodo scavalca Capodanno."""
    md = (day.month, day.day)
    return start <= md <= end if start <= end else md >= start or md <= end


@dataclass(frozen=True)
class Moment:
    """Un momento della giornata: un'ora, oppure tramonto/alba con uno scostamento."""

    kind: str      # "time" | "sunset" | "sunrise"
    minutes: int   # ora: minuti dalla mezzanotte; sole: scostamento in minuti (negativo = prima)

    @classmethod
    def parse(cls, value: Any) -> Moment | None:
        if not isinstance(value, str):
            return None
        text = value.strip().lower()
        if m := _TIME.match(text):
            hours, mins = int(m.group(1)), int(m.group(2))
            return cls("time", hours * 60 + mins) if hours < 24 and mins < 60 else None
        if m := _SUN.match(text):
            offset = int(m.group(2) or 0)
            return cls(m.group(1), offset) if abs(offset) <= MAX_OFFSET else None
        return None

    def text(self) -> str:
        if self.kind == "time":
            return f"{self.minutes // 60:02d}:{self.minutes % 60:02d}"
        return self.kind if self.minutes == 0 else f"{self.kind}{self.minutes:+d}"

    def at(self, day: date, tz: tzinfo, sun: SunFn) -> datetime | None:
        """Il momento in un giorno preciso (None se quel giorno il sole non dà l'evento)."""
        if self.kind == "time":
            return datetime.combine(day, time(self.minutes // 60, self.minutes % 60), tzinfo=tz)
        base = sun(self.kind, day)
        return None if base is None else base.astimezone(tz) + timedelta(minutes=self.minutes)


@dataclass(frozen=True)
class Slot:
    """Un orario: accensione, spegnimento e giorni della settimana (0 = lunedì) in cui comincia."""

    on: Moment
    off: Moment
    days: tuple[int, ...] = ALL_DAYS

    @classmethod
    def from_dict(cls, raw: Any) -> Slot | None:
        if not isinstance(raw, dict):
            return None
        on, off = Moment.parse(raw.get("on")), Moment.parse(raw.get("off"))
        if on is None or off is None or on == off:
            return None
        wanted = raw.get("days")
        days = tuple(sorted({d for d in wanted if isinstance(d, int) and not isinstance(d, bool) and 0 <= d <= 6})) if isinstance(wanted, list) else ()
        return cls(on, off, days or ALL_DAYS)

    def to_dict(self) -> dict[str, Any]:
        return {"on": self.on.text(), "off": self.off.text(), "days": list(self.days)}

    def interval(self, day: date, tz: tzinfo, sun: SunFn) -> tuple[datetime, datetime] | None:
        """Inizio e fine dell'orario che comincia in questo giorno (None se quel giorno non c'è)."""
        if day.weekday() not in self.days:
            return None
        start = self.on.at(day, tz, sun)
        if start is None:
            return None
        end = self.off.at(day, tz, sun)
        if end is None or end <= start:
            end = self.off.at(day + timedelta(days=1), tz, sun)
            if end is None or end <= start:
                return None
            if (self.on.kind, self.off.kind) != ("time", "time") and end - start > MAX_SUN_SPAN:
                return None
        return start, end


def _clean_entities(raw: Any, taken: set[str]) -> list[str]:
    """Le entità valide e senza doppioni; quelle già assegnate a un'altra zona (``taken``) si scartano."""
    found: list[str] = []
    for item in raw or []:
        m = _ENTITY.match(item) if isinstance(item, str) else None
        if m and m.group(1) in DOMAINS and item not in found and item not in taken:
            found.append(item)
    return found[:MAX_ENTITIES]


def _clean_slots(raw: Any) -> list[Slot]:
    slots: list[Slot] = []
    for item in raw or []:
        slot = Slot.from_dict(item)
        if slot is not None and slot not in slots:
            slots.append(slot)
    return slots[:MAX_TIMERS]


@dataclass(frozen=True)
class Settings:
    """La situazione di una zona: le sue luci e i suoi orari, più periodo e programma attivo, già ripuliti."""

    enabled: bool = True
    entities: tuple[str, ...] = ()
    start: tuple[int, int] = DEFAULT_START
    end: tuple[int, int] = DEFAULT_END
    slots: tuple[Slot, ...] = ()

    @classmethod
    def from_dict(cls, raw: Any) -> Settings:
        """Da una zona sola (``entities`` e ``timers`` al primo livello): quello che non è valido si scarta, i doppioni anche."""
        raw = raw if isinstance(raw, dict) else {}
        return cls(
            enabled=raw.get("enabled", True) is not False,
            entities=tuple(_clean_entities(raw.get("entities"), set())),
            start=parse_md(raw.get("start"), DEFAULT_START),
            end=parse_md(raw.get("end"), DEFAULT_END),
            slots=tuple(_clean_slots(raw.get("timers"))),
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "enabled": self.enabled,
            "entities": list(self.entities),
            "start": format_md(self.start),
            "end": format_md(self.end),
            "timers": [slot.to_dict() for slot in self.slots],
        }


@dataclass(frozen=True)
class Config:
    """Tutto il modulo: programma attivo, periodo e le zone (interno, esterno) con luci e orari propri."""

    enabled: bool = True
    start: tuple[int, int] = DEFAULT_START
    end: tuple[int, int] = DEFAULT_END
    #: una voce per ogni zona di ``ZONES``, nello stesso ordine: (luci, orari)
    zones: tuple[tuple[tuple[str, ...], tuple[Slot, ...]], ...] = tuple(((), ()) for _ in ZONES)

    @classmethod
    def from_dict(cls, raw: Any) -> Config:
        """Dalle opzioni salvate o dalla scheda. Le impostazioni di prima delle zone (``entities`` e ``timers`` al primo
        livello) diventano la zona «interno». Una luce può stare in una zona sola: vale la prima."""
        raw = raw if isinstance(raw, dict) else {}
        zones_raw = raw.get("zones")
        if not isinstance(zones_raw, dict):
            zones_raw = {"indoor": {"entities": raw.get("entities"), "timers": raw.get("timers")}}
        taken: set[str] = set()
        zones: list[tuple[tuple[str, ...], tuple[Slot, ...]]] = []
        for key in ZONES:
            z = zones_raw.get(key)
            z = z if isinstance(z, dict) else {}
            entities = _clean_entities(z.get("entities"), taken)
            taken.update(entities)
            zones.append((tuple(entities), tuple(_clean_slots(z.get("timers")))))
        return cls(
            enabled=raw.get("enabled", True) is not False,
            start=parse_md(raw.get("start"), DEFAULT_START),
            end=parse_md(raw.get("end"), DEFAULT_END),
            zones=tuple(zones),
        )

    def zone(self, key: str) -> Settings:
        entities, slots = self.zones[ZONES.index(key)]
        return Settings(self.enabled, entities, self.start, self.end, slots)

    def to_dict(self) -> dict[str, Any]:
        return {
            "enabled": self.enabled,
            "start": format_md(self.start),
            "end": format_md(self.end),
            "zones": {
                key: {"entities": list(entities), "timers": [slot.to_dict() for slot in slots]}
                for key, (entities, slots) in zip(ZONES, self.zones, strict=True)
            },
        }

    def all_entities(self) -> list[str]:
        return [e for entities, _ in self.zones for e in entities]


def intervals(settings: Settings, first: date, last: date, tz: tzinfo, sun: SunFn) -> list[tuple[datetime, datetime]]:
    """Gli intervalli «acceso» degli orari che cominciano fra due giorni (compresi), uniti dove si toccano."""
    found: list[tuple[datetime, datetime]] = []
    day = first
    while day <= last:
        if in_period(day, settings.start, settings.end):
            for slot in settings.slots:
                if (span := slot.interval(day, tz, sun)) is not None:
                    found.append(span)
        day += timedelta(days=1)
    found.sort()
    merged: list[tuple[datetime, datetime]] = []
    for start, end in found:
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], end))
        else:
            merged.append((start, end))
    return merged


@dataclass(frozen=True)
class Plan:
    """La situazione in un istante: se le luci dovrebbero essere accese e quando cambia."""

    on_now: bool
    in_period: bool
    #: il prossimo cambio (None se non ce n'è: nessun orario, o il sole non collabora)
    next_time: datetime | None = None
    #: True = il prossimo cambio è un'accensione, False = uno spegnimento
    next_on: bool | None = None


def plan(settings: Settings, now: datetime, tz: tzinfo, sun: SunFn) -> Plan:
    """Stato voluto adesso e prossimo cambio. ``now`` deve avere il fuso orario."""
    today = now.astimezone(tz).date()
    inside = in_period(today, settings.start, settings.end)
    if not settings.slots:
        return Plan(False, inside)
    # un orario dura meno di due giorni: quelli che contengono «adesso» cominciano ieri o oggi
    near = intervals(settings, today - timedelta(days=1), today + timedelta(days=1), tz, sun)
    for start, end in near:
        if start <= now < end:
            return Plan(True, inside, end, False)
    for start, _end in near:
        if start > now:
            return Plan(False, inside, start, True)
    day = today + timedelta(days=2)
    for _ in range(HORIZON_DAYS):
        if in_period(day, settings.start, settings.end) and (later := intervals(settings, day, day, tz, sun)):
            return Plan(False, inside, later[0][0], True)
        day += timedelta(days=1)
    return Plan(False, inside)


def status(settings: Settings, current: Plan) -> str:
    """Lo stato del programma, per il sensore e per la scheda."""
    if not settings.enabled:
        return STATUS_OFF
    if current.on_now:
        return STATUS_ON
    return STATUS_WAIT if current.in_period else STATUS_OUT


def overall(config: Config, plans: dict[str, Plan]) -> tuple[str, Plan]:
    """Stato e prossimo cambio di tutto il modulo: contano solo le zone con luci e orari.

    Acceso se almeno una zona è dentro un orario; il prossimo cambio è il più vicino fra le zone.
    """
    active = [plans[k] for k in ZONES if config.zone(k).entities and config.zone(k).slots]
    inside = next(iter(plans.values())).in_period if plans else False
    if not active:
        return status(config.zone(ZONES[0]), Plan(False, inside)), Plan(False, inside)
    changes = [p for p in active if p.next_time is not None]
    nxt = min(changes, key=lambda p: p.next_time) if changes else None  # type: ignore[arg-type,return-value]
    merged = Plan(any(p.on_now for p in active), inside, nxt.next_time if nxt else None, nxt.next_on if nxt else None)
    return status(config.zone(ZONES[0]), merged), merged
