"""Timer con partenza programmata, comune a termostato e stufa a pellet. Logica pura, provata con pytest.

Un timer ha un inizio (adesso o a un orario nelle prossime 24 ore), una durata e un «dopo». Inizio e fine sono istanti in
UTC: sommare le durate all'ora locale, nella notte del cambio dell'ora, le accorcia o le allunga di un'ora.
"""
from __future__ import annotations

from dataclasses import dataclass, replace
from datetime import datetime, timedelta, timezone
from typing import Any

#: cosa fare alla fine: come prima del timer (comandi vecchi), il programma settimanale, oppure niente (antigelo / spenta)
AFTER_AS_BEFORE = "prima"
AFTER_PROGRAM = "programma"
AFTER_IDLE = "riposo"
AFTERS = (AFTER_AS_BEFORE, AFTER_PROGRAM, AFTER_IDLE)

#: un orario passato da non piu' di tanto vuol dire «adesso» (il tempo di leggere e confermare)
JUST_PASSED = timedelta(minutes=5)

#: avvisi importanti (timer saltato, stufa non partita o non spenta): un'automazione li manda a chi si vuole
EVENT_ALERT = "home_hubcasale_avviso"


def utc(value: datetime) -> datetime:
    return value.astimezone(timezone.utc)


def resolve_start(hhmm: str | None, now: datetime) -> datetime | None:
    """L'orario «HH:MM» nell'ora locale di `now` come istante UTC: oggi, o domani se e' gia' passato; None = adesso."""
    if hhmm is None:
        return None
    h, m = (int(x) for x in hhmm.split(":"))
    today = now.replace(hour=h, minute=m, second=0, microsecond=0, fold=0)
    late = utc(now) - utc(today)
    if timedelta(0) <= late <= JUST_PASSED:
        return None
    if late > JUST_PASSED:
        today = (today.replace(tzinfo=None) + timedelta(days=1)).replace(tzinfo=now.tzinfo)
    return utc(today)


@dataclass(frozen=True)
class PlannedTimer:
    start: datetime                    # UTC
    minutes: int
    after: str = AFTER_AS_BEFORE
    started: bool = False              # e' davvero cominciato (l'apparecchio e' stato acceso)

    @property
    def end(self) -> datetime:
        return self.start + timedelta(minutes=self.minutes)

    def waiting(self, now: datetime) -> bool:
        return not self.started and utc(now) < self.start

    def over(self, now: datetime) -> bool:
        return utc(now) >= self.end

    def begun(self) -> "PlannedTimer":
        return replace(self, started=True)

    def to_dict(self) -> dict[str, Any]:
        return {"start": self.start.isoformat(), "minutes": self.minutes, "after": self.after, "started": self.started}

    @staticmethod
    def from_dict(raw: Any) -> "PlannedTimer | None":
        if not isinstance(raw, dict):
            return None
        try:
            start = datetime.fromisoformat(str(raw["start"]))
            minutes = int(raw["minutes"])
        except (KeyError, TypeError, ValueError):
            return None
        if start.tzinfo is None or minutes <= 0:
            return None
        after = raw.get("after")
        return PlannedTimer(utc(start), minutes, after if after in AFTERS else AFTER_AS_BEFORE, raw.get("started") is True)
