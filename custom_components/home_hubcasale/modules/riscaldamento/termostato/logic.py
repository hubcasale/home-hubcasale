"""Logica pura del termostato: preferenze, modalità e regole. Nessuna dipendenza da Home Assistant, si prova con pytest.

Le modalità che la scheda mostra:
  programma         il programma settimanale è attivo e il termostato fa quello che prevede
  fuori_programma   il programma è attivo ma il termostato è stato cambiato a mano (vale fino al prossimo cambio)
  manuale           programma spento, il termostato mantiene la temperatura scelta
  timer             temperatura scelta per un tempo, poi si torna al programma o all'antigelo
  spento            nessun programma e il termostato è all'antigelo (o spento)
"""
from __future__ import annotations

import math
from dataclasses import dataclass, field, fields, replace
from datetime import datetime
from typing import Any

MODE_PROGRAM = "programma"
MODE_OFF_PROGRAM = "fuori_programma"
MODE_MANUAL = "manuale"
MODE_TIMER = "timer"
MODE_OFF = "spento"
MODES = [MODE_PROGRAM, MODE_OFF_PROGRAM, MODE_MANUAL, MODE_TIMER, MODE_OFF]

TEMP_MIN = 5.0      # limiti del termostato (climate.termostato: 5-35 °C a passi di 0,5)
TEMP_MAX = 35.0
TEMP_STEP = 0.5
HVAC_ACTIVE = ("heat", "auto", "heat_cool")


def valid_temp(value: Any) -> float | None:
    """Temperatura in °C, oppure None se il valore non è un numero utilizzabile."""
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, str) and value.strip().lower() in ("", "unknown", "unavailable", "none", "nan"):
        return None
    try:
        v = float(value)
    except (TypeError, ValueError):
        return None
    return None if math.isnan(v) or math.isinf(v) else v


def round_step(value: float, step: float = TEMP_STEP) -> float:
    return round(round(value / step) * step, 2)


@dataclass(frozen=True)
class Settings:
    """Preferenze configurabili (si salvano nelle opzioni della voce di configurazione)."""

    antigelo: float = 5.0
    min_target: float = 10.0
    max_target: float = 23.0
    default_target: float = 20.5
    timer_max_hours: int = 6
    frost_keep_heat: bool = True          # fuori programma: acceso all'antigelo; falso = termostato spento
    away_setback: bool = True
    away_minutes: int = 30
    away_ask: bool = False                # a casa vuota chiede sui telefoni invece di andare da solo all'antigelo
    notify_enabled: bool = True
    notify_service: str = ""              # per esempio notify.alexa_media; vuoto = nessun annuncio
    notify_targets: tuple[str, ...] = field(default_factory=tuple)
    boiler_program_pause: bool = False    # durante il timer sospende il programma settimanale della caldaia (spegne l'interruttore)
    boiler_program_switch: str = ""       # l'interruttore del programma settimanale della caldaia (switch.*)
    boiler_climate: str = ""              # la caldaia da accendere se è spenta all'avvio del timer (climate.*); vuoto = non la tocca
    boiler_stop_after_timer: bool = True  # a fine timer spegne la caldaia, ma solo se l'ha accesa il timer
    pump_block_entity: str = ""           # un altro dispositivo blocca la pompa dei radiatori (acceso = bloccata): solo avviso
    room_sensor_control: bool = False     # il riscaldamento segue il sensore di temperatura collegato, non la sonda del termostato
    room_hysteresis: float = 0.3          # col sensore collegato: riparte quando la stanza scende di tanto sotto l'obiettivo
    room_confirm_minutes: int = 5         # ... e solo se ci resta per tanti minuti (0 = subito): scarta i picchi del sensore
    # temperature minime (12/12/2026): fuori dalle fasce, a termostato a riposo, il sensore collegato non scende sotto
    # la minima di giorno o di notte; se ci scende si scalda fino a minima + isteresi (accensione lunga, non brevi ritocchi)
    floor_enabled: bool = False
    floor_day: float = 17.0
    floor_night: float = 16.0
    floor_night_start: str = "22:00"
    floor_night_end: str = "05:00"
    floor_hysteresis: float = 1.0
    # stanze del termostato a muro (17/12/2026): il pannello calcola da se' la temperatura della casa leggendo questi
    # sensori da MQTT. Ogni stanza: {"name", "entity", "weight", "kind"} e, dal 24/12/2026, facoltativi "window" (sensore
    # della finestra) e "plug" + "plug_watts" (una presa Shelly con la stufetta): mentre la finestra e' aperta o la presa
    # supera la soglia la stanza esce dal calcolo, finche' la sua temperatura non torna quella di prima (al massimo 60 min).
    # rooms_calc = come si calcola la casa: "media", "estremi" (media senza la piu' alta e la piu' bassa), "mediana"
    rooms: tuple = field(default_factory=tuple)
    rooms_calc: str = "estremi"
    # le stanze con le valvole (Better Thermostat) decidono quanto gira la pompa dentro le fasce, vedi valvole.py
    valves_ask: bool = False
    valves_rooms: int = 2                 # parte con tante stanze ...
    valves_start: float = 0.3             # ... sotto il loro obiettivo di tanto
    valves_single: float = 1.0            # oppure con una sola, sotto di tanto
    valves_stop: float = 0.1              # una stanza è arrivata quando le manca al massimo tanto
    valves_min_on: int = 10               # tempi minimi della pompa accesa e ferma, in minuti
    valves_min_off: int = 10
    valves_rest: bool = False             # fuori dalle fasce, a pompa ferma, le valvole restano ferme dove sono
    valves_skip: tuple[str, ...] = field(default_factory=tuple)    # stanze (climate.*) che si vedono ma non decidono

    @classmethod
    def from_dict(cls, data: dict[str, Any] | None) -> "Settings":
        """Legge le preferenze ignorando le chiavi sconosciute e correggendo i tipi."""
        base = cls()
        values: dict[str, Any] = {}
        if data and data.get("rooms_calc") is None and data.get("rooms_trim") is not None:
            # preferenze salvate prima della 0.13.0: «scarta la piu' alta e la piu' bassa» acceso o spento
            trim = data["rooms_trim"]
            data = {**data, "rooms_calc": "estremi" if str(trim).lower() in ("1", "true", "on") else "media"}
        for f in fields(cls):
            if not data or f.name not in data or data[f.name] is None:
                continue
            if f.name == "rooms":
                values["rooms"] = normalize_rooms(data["rooms"])
                continue
            raw = data[f.name]
            default = getattr(base, f.name)
            try:
                if isinstance(default, bool):
                    values[f.name] = raw if isinstance(raw, bool) else str(raw).lower() in ("1", "true", "on", "si", "sì")
                elif isinstance(default, tuple):
                    items = raw if isinstance(raw, (list, tuple)) else str(raw).split(",")
                    values[f.name] = tuple(dict.fromkeys(str(i).strip() for i in items if str(i).strip()))
                elif isinstance(default, int):
                    values[f.name] = int(float(raw))
                elif isinstance(default, float):
                    values[f.name] = float(raw)
                else:
                    values[f.name] = str(raw).strip()
            except (TypeError, ValueError):
                continue
        return replace(base, **values).normalized()

    def normalized(self) -> "Settings":
        """Valori sensati: antigelo nei limiti del termostato, minimo sotto il massimo, obiettivo dentro l'intervallo."""
        anti = min(max(round_step(self.antigelo), TEMP_MIN), 15.0)
        lo = min(max(round_step(self.min_target), anti), TEMP_MAX)
        hi = min(max(round_step(self.max_target), lo + TEMP_STEP), TEMP_MAX)
        default = min(max(round_step(self.default_target), lo), hi)
        return replace(
            self,
            antigelo=anti,
            min_target=lo,
            max_target=hi,
            default_target=default,
            timer_max_hours=min(max(self.timer_max_hours, 1), 24),
            away_minutes=min(max(self.away_minutes, 0), 1440),
            room_hysteresis=min(max(round(self.room_hysteresis, 1), 0.1), 3.0),
            room_confirm_minutes=min(max(self.room_confirm_minutes, 0), 30),
            floor_day=min(max(round_step(self.floor_day), anti), 25.0),
            floor_night=min(max(round_step(self.floor_night), anti), 25.0),
            floor_night_start=_hhmm_or(self.floor_night_start, "22:00"),
            floor_night_end=_hhmm_or(self.floor_night_end, "05:00"),
            floor_hysteresis=min(max(round(self.floor_hysteresis, 1), 0.3), 3.0),
            valves_rooms=min(max(self.valves_rooms, 1), 6),
            valves_start=(start := min(max(round(self.valves_start, 1), 0.2), 1.5)),
            valves_single=min(max(round(self.valves_single, 1), start), 3.0),
            valves_stop=round(min(max(round(self.valves_stop, 1), 0.0), start - 0.1), 1),
            valves_min_on=min(max(self.valves_min_on, 0), 60),
            valves_min_off=min(max(self.valves_min_off, 0), 60),
            rooms_calc=self.rooms_calc if self.rooms_calc in ROOM_CALCS else "estremi",
        )

    def to_dict(self) -> dict[str, Any]:
        d = {f.name: getattr(self, f.name) for f in fields(self)}
        d["notify_targets"] = list(self.notify_targets)
        d["valves_skip"] = list(self.valves_skip)
        d["rooms"] = [dict(r) for r in self.rooms]
        return d


ROOM_KINDS = ("giorno", "notte", "bagno", "altro")
ROOM_CALCS = ("media", "estremi", "mediana")
PLUG_WATTS = 950.0      # la stufetta del Bagno Blu (1100 o 2100 W) supera la soglia, il phon (650-850 W) no
MAX_ROOMS = 10


def _cut_utf8(text: str, max_bytes: int) -> str:
    raw = text.encode("utf-8")[:max_bytes]
    return raw.decode("utf-8", errors="ignore")


def normalize_rooms(raw: Any) -> tuple:
    """Le stanze come le vuole il pannello: nome (senza «|», al massimo 23 byte), sensore, peso 0-10 a mezzi punti, tipo,
    e se ci sono la finestra (binary_sensor) e la presa (sensore di potenza, con la soglia in W). Le voci senza nome o senza sensore si scartano; al massimo 10."""
    out: list[dict[str, Any]] = []
    if not isinstance(raw, (list, tuple)):
        return ()
    for item in raw:
        if not isinstance(item, dict):
            continue
        name = _cut_utf8(" ".join(str(item.get("name", "")).replace("|", " ").split()), 23).strip()
        entity = str(item.get("entity", "")).strip()
        if not name or not entity.startswith("sensor."):
            continue
        try:
            weight = float(item.get("weight", 1))
        except (TypeError, ValueError):
            weight = 1.0
        weight = min(max(round(weight * 2) / 2, 0.0), 10.0)
        kind = str(item.get("kind", "altro"))
        room = {"name": name, "entity": entity, "weight": weight, "kind": kind if kind in ROOM_KINDS else "altro"}
        # argomento MQTT scritto a mano, per i sensori che non sono Zigbee2MQTT (per esempio uno Shelly)
        topic = str(item.get("topic") or "").strip()
        if topic and "+" not in topic and "#" not in topic and len(topic.encode("utf-8")) <= 95:
            room["topic"] = topic
        window = str(item.get("window") or "").strip()
        if window.startswith("binary_sensor."):
            room["window"] = window
        plug = str(item.get("plug") or "").strip()
        if plug.startswith("sensor."):
            room["plug"] = plug
            try:
                watts = float(item.get("plug_watts") or PLUG_WATTS)
            except (TypeError, ValueError):
                watts = PLUG_WATTS
            room["plug_watts"] = float(min(max(round(watts / 10) * 10, 50), 5000))
        out.append(room)
        if len(out) >= MAX_ROOMS:
            break
    return tuple(out)


def _minutes(value: Any) -> int | None:
    """"22:00" -> minuti dalla mezzanotte; None se non valido."""
    parts = str(value).strip().split(":")
    if len(parts) != 2 or not all(p.isdigit() for p in parts):
        return None
    h, m = int(parts[0]), int(parts[1])
    return h * 60 + m if 0 <= h <= 23 and 0 <= m <= 59 else None


def _hhmm_or(value: Any, default: str) -> str:
    m = _minutes(value)
    return default if m is None else f"{m // 60:02d}:{m % 60:02d}"


def floor_at(s: Settings, when: datetime) -> tuple[float, str] | None:
    """La temperatura minima che vale adesso e se è quella di «giorno» o di «notte»; None se le minime sono spente.

    La notte va da `floor_night_start` a `floor_night_end` (anche a cavallo della mezzanotte); inizio uguale alla fine
    = niente notte."""
    if not s.floor_enabled:
        return None
    start, end, now = _minutes(s.floor_night_start), _minutes(s.floor_night_end), when.hour * 60 + when.minute
    night = start is not None and end is not None and start != end and (
        start <= now < end if start < end else now >= start or now < end)
    return (s.floor_night, "notte") if night else (s.floor_day, "giorno")


def clamp_target(value: float, s: Settings) -> float:
    """Obiettivo scelto dall'utente: sul passo di 0,5 e dentro i limiti delle preferenze."""
    return min(max(round_step(value), s.min_target), s.max_target)


def is_idle(hvac_mode: str | None, target: float | None, s: Settings) -> bool:
    """Il termostato è a riposo: spento, oppure acceso all'antigelo."""
    if hvac_mode == "off":
        return True
    return target is not None and target <= s.antigelo + 0.01


def decide_mode(
    schedule_enabled: bool,
    timer_active: bool,
    expected: float | None,
    hvac_mode: str | None,
    target: float | None,
    recent_action: bool,
    s: Settings,
) -> str:
    """La modalità da mostrare. `expected` è la temperatura che il programma prevede adesso (None = fuori fascia)."""
    if timer_active:
        return MODE_TIMER
    if not schedule_enabled:
        return MODE_OFF if is_idle(hvac_mode, target, s) else MODE_MANUAL
    if recent_action:                       # appena eseguito un comando: il termostato ha bisogno di tempo
        return MODE_PROGRAM
    if expected is None:
        return MODE_PROGRAM if is_idle(hvac_mode, target, s) else MODE_OFF_PROGRAM
    heating = hvac_mode in HVAC_ACTIVE
    if heating and target is not None and abs(target - expected) < 0.01:
        return MODE_PROGRAM
    return MODE_OFF_PROGRAM


def timer_target(current: float | None, hvac_mode: str | None, s: Settings) -> float:
    """Temperatura del timer: quella attuale se il termostato sta scaldando, altrimenti l'obiettivo predefinito."""
    if current is not None and hvac_mode in HVAC_ACTIVE and not is_idle(hvac_mode, current, s):
        return clamp_target(current, s)
    return s.default_target


def format_minutes(minutes: int) -> str:
    """"1 ora e 30 minuti", per gli annunci."""
    h, m = divmod(max(0, int(minutes)), 60)
    parts = []
    if h:
        parts.append(f"{h} {'ora' if h == 1 else 'ore'}")
    if m or not h:
        parts.append(f"{m} {'minuto' if m == 1 else 'minuti'}")
    return " e ".join(parts)


def format_temp(value: float) -> str:
    """"20,5" o "21", come si dice a voce."""
    return f"{value:.1f}".rstrip("0").rstrip(".").replace(".", ",")


def pump_wait(blocked: bool, hvac_mode: str | None, target: float | None, action: str | None, s: Settings) -> bool:
    """Il termostato chiede calore ma un altro dispositivo (la centralina) tiene ferma la pompa dei radiatori.

    Chiede calore: acceso, obiettivo sopra l'antigelo e, se il termostato dice cosa sta facendo, sta scaldando.
    """
    if not blocked or hvac_mode not in HVAC_ACTIVE or target is None or target <= s.antigelo + 0.01:
        return False
    return action in (None, "heating")


# ---- regolazione col sensore di temperatura collegato
# Il termostato decide con la sua sonda e con una banda morta sua (fino a 2 °C): per farlo scaldare o fermare quando lo
# dice il sensore delle stanze gli si sposta l'obiettivo attorno alla temperatura che misura lui. Gli scarti sono piccoli
# apposta: se Home Assistant si ferma, il termostato resta a regolare da solo a pochi gradi da dov'era.
DRIVE_UP = 3.0          # per scaldare: obiettivo del termostato tanto sopra la sua sonda (più della banda morta)
DRIVE_UP_MIN = 2.5      # ... e lo si rialza quando lo scarto scende sotto questo
DRIVE_DOWN = 1.0        # per fermare: obiettivo tanto sotto la sua sonda
DRIVE_DOWN_MIN = 0.5    # ... e lo si riabbassa quando lo scarto scende sotto questo


def room_call(calling: bool, room: float, desired: float, hysteresis: float) -> bool:
    """La stanza chiede calore? Si ferma all'obiettivo, riparte quando scende dell'isteresi; in mezzo resta com'era."""
    if room >= desired - 0.001:
        return False
    if room <= desired - hysteresis + 0.001:
        return True
    return calling


ROOM_EMERGENCY = 1.5    # scarto (°C) sotto l'obiettivo oltre il quale la richiesta di calore parte senza aspettare la conferma
ROOM_START_BAND = 0.1   # finché l'obiettivo non è stato raggiunto il riscaldamento parte appena la stanza è questo sotto (l'isteresi non vale)


def room_call_confirmed(calling: bool, room: float, desired: float, hysteresis: float, below_since: datetime | None,
                        now: datetime, confirm_seconds: float, allow_start: bool = True,
                        reached: bool = True) -> tuple[bool, datetime | None]:
    """Come `room_call`, ma con tre differenze.

    - Finché l'obiettivo non è stato raggiunto (`reached` falso: obiettivo appena messo dal programma, dal timer, dalla
      scheda o a mano) il riscaldamento parte appena la stanza è sotto di ROOM_START_BAND, subito e senza isteresi: l'isteresi
      serve a non far ripartire dopo che si è arrivati all'obiettivo, non a ritardare la prima partenza.
    - Dopo aver raggiunto l'obiettivo una richiesta NUOVA parte solo se la stanza resta sotto la soglia (obiettivo meno
      isteresi) per `confirm_seconds`: un picco di pochi secondi del sensore non la fa partire. Parte subito se lo scarto è
      grande (un grado sotto la soglia, e comunque ROOM_EMERGENCY). Fermarsi è sempre immediato.
    - `allow_start` falso (per esempio subito dopo l'avvio di Home Assistant) impedisce di cominciare una nuova richiesta.
    Ritorna (richiesta, da quando la stanza è sotto la soglia o None)."""
    if room >= desired - 0.001:
        return False, None
    if calling:
        return True, None
    if not allow_start:
        return False, None
    if not reached:
        return (True, None) if room <= desired - ROOM_START_BAND + 0.001 else (False, None)
    if room > desired - hysteresis + 0.001:
        return False, None
    if confirm_seconds <= 0 or desired - room >= max(ROOM_EMERGENCY, hysteresis + 1.0) - 0.001:
        return True, None
    since = below_since or now
    if (now - since).total_seconds() >= confirm_seconds:
        return True, None
    return False, since


def drive_setpoint(calling: bool, internal: float, setpoint: float | None, s: Settings) -> float | None:
    """L'obiettivo da scrivere sul termostato perché scaldi (o si fermi); None se quello che ha va già bene."""
    if calling:
        if setpoint is not None and setpoint - internal >= DRIVE_UP_MIN - 0.001:
            return None
        return min(round_step(internal + DRIVE_UP), TEMP_MAX)
    if setpoint is not None and s.antigelo - 0.001 <= setpoint <= internal - DRIVE_DOWN_MIN + 0.001:
        return None
    want = max(round_step(internal - DRIVE_DOWN), s.antigelo)
    return None if setpoint is not None and abs(want - setpoint) < 0.01 else want
