"""Le stanze con le valvole termostatiche decidono quanto gira la pompa dei termosifoni (30/12/2026).

Con una valvola per stanza la temperatura media della casa può essere arrivata mentre qualche stanza è ancora fredda, o il
contrario. Dentro le fasce del programma la pompa parte se più stanze sono sotto il LORO obiettivo (o una sola, ma molto) e si
ferma quando sono arrivate. Qui si decide solo «chiedono / non chiedono»: i tempi minimi e il ritorno alla regola di
sempre, se Home Assistant tace, stanno nel termostato a muro (regolazione.h di hubcasale-impianto).
Le stanze sono i termostati di Better Thermostat, che muove le valvole. Logica pura, senza Home Assistant.
"""
from __future__ import annotations

import json
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Any

from .logic import Settings, valid_temp

EPS = 0.001
WAKE_BEFORE = timedelta(minutes=10)     # quanto prima di una fascia o di un timer si svegliano le valvole a riposo


@dataclass(frozen=True)
class ValveRoom:
    """Una stanza: quanto le manca e quanto è aperta la sua valvola (la più aperta, se sono più d'una)."""

    name: str
    temp: float | None = None
    target: float | None = None
    opening: float | None = None       # %, None = non si sa
    out: bool = False                  # non conta adesso: spenta o con la finestra aperta
    entity: str = ""
    skip: bool = False                 # esclusa nelle preferenze: si vede ma non decide
    released: bool = False             # «Rilascia dispositivi» acceso in Better Thermostat: la valvola non la muove nessuno

    @property
    def readable(self) -> bool:
        return self.out or (self.temp is not None and self.target is not None)

    @property
    def missing(self) -> float:
        """I gradi che mancano all'obiettivo; 0 se la stanza non conta o la sua valvola è chiusa (non prenderebbe calore)."""
        if self.skip or self.out or self.released or self.temp is None or self.target is None or (self.opening is not None and self.opening < 1):
            return 0.0
        return max(0.0, self.target - self.temp)


def opening_of(balance: Any) -> float | None:
    """L'apertura voluta da Better Thermostat («calibration_balance»: {valvola: {"valve%": 12.0}}), None se non c'è."""
    if isinstance(balance, str):
        try:
            balance = json.loads(balance)
        except ValueError:
            return None
    if not isinstance(balance, Mapping):
        return None
    values = [valid_temp(v.get("valve%")) for v in balance.values() if isinstance(v, Mapping)]
    known = [v for v in values if v is not None]
    return round(max(known), 1) if known else None


def room_from_state(name: str, state: str | None, attrs: Mapping[str, Any], entity: str = "", skip: bool = False,
                    stale: bool = False) -> ValveRoom:
    """`stale` = il termometro della stanza non si fa sentire da troppo. Better Thermostat col termometro perso va avanti
    con quello della testa e continua a mostrare l'ultima lettura buona: una temperatura congelata terrebbe accesa la pompa."""
    if state in (None, "unknown", "unavailable") or stale or attrs.get("control_mode") not in (None, "optimal"):
        return ValveRoom(name, entity=entity, skip=skip, released=attrs.get("devices_released") is True)
    out = state == "off" or attrs.get("window_open") is True or attrs.get("door_open") is True
    return ValveRoom(name, valid_temp(attrs.get("current_temperature")), valid_temp(attrs.get("temperature")),
                     opening_of(attrs.get("calibration_balance")), out, entity, skip,
                     attrs.get("devices_released") is True)


def bars_text(rooms: Iterable[ValveRoom]) -> str:
    """Le stanze per le barre sullo schermo del termostato a muro: «nome|temperatura|obiettivo|apertura|fuori» per riga."""
    def num(v: float | None, digits: int) -> str:
        return "" if v is None else f"{v:.{digits}f}"
    return "\n".join(f"{' '.join(r.name.replace('|', ' ').split())}|{num(r.temp, 1)}|{num(r.target, 1)}|{num(r.opening, 0)}|{int(r.out)}"
                     for r in rooms)


def enough(rooms: Iterable[ValveRoom]) -> bool:
    """Si può decidere? Fra le stanze che contano se ne deve leggere almeno metà, e almeno una non deve essere fuori: se
    sono tutte spente, rilasciate o con la finestra aperta il pannello torna alla temperatura della casa."""
    rooms = [r for r in rooms if not r.skip]
    return any(r.readable and not r.out and not r.released for r in rooms) and sum(r.readable for r in rooms) * 2 >= len(rooms)


def all_known(rooms: Iterable[ValveRoom]) -> bool:
    return all(r.readable or r.skip for r in rooms)


def rooms_ask(asking: bool, rooms: Iterable[ValveRoom], s: Settings) -> bool:
    """Le stanze chiedono calore? `asking` = lo chiedevano già.

    Si comincia con `valves_rooms` stanze sotto di `valves_start`, o una sola sotto di `valves_single`. Si smette quando ne
    restano meno di `valves_rooms` ancora sotto di più di `valves_stop`; una stanza rimasta sola continua a chiedere finché
    le manca almeno metà di `valves_single`: per l'ultimo pezzetto non si fa girare la pompa per un termosifone."""
    missing = [r.missing for r in rooms]
    worst = max(missing, default=0.0)
    if asking:
        return sum(m > s.valves_stop + EPS for m in missing) >= s.valves_rooms or worst >= s.valves_single / 2 - EPS
    return sum(m >= s.valves_start - EPS for m in missing) >= s.valves_rooms or worst >= s.valves_single - EPS


def valves_awake(now: datetime, in_band: bool, program: bool, calling: bool, starts: Iterable[datetime | None]) -> bool:
    """Le valvole devono lavorare adesso? Sempre dentro una fascia (sono loro a decidere quando riparte la pompa), quando il
    termostato non segue il programma (timer, manuale, obiettivo cambiato a mano), quando chiama per le minime e da
    WAKE_BEFORE prima della prossima partenza (fascia o timer prenotato). Negli altri momenti l'acqua è ferma: muoverle
    consuma solo le pile."""
    return in_band or not program or calling or any(s is not None and s - now <= WAKE_BEFORE for s in starts)
