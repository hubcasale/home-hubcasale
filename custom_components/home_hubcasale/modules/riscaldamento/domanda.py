"""Domande sui telefoni: un avviso con due pulsanti, e la risposta torna al termostato o alla stufa che l'ha fatta.

L'app di Home Assistant rimanda il pulsante premuto con l'evento ``mobile_app_notification_action``. Il nome dell'azione
dice di chi è la domanda e quale: ``HHC_<voce>_<gettone>_<scelta>``. Vale la prima risposta. Chi fa la domanda la salva
con i suoi dati, così una risposta arrivata dopo un riavvio di Home Assistant vale lo stesso.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import Any
from uuid import uuid4

from homeassistant.core import HomeAssistant, callback
from homeassistant.util import dt as dt_util

from .const import DOMAIN

EVENT_ACTION = "mobile_app_notification_action"
PREFIX = "HHC"
#: senza risposta la domanda si rifà ogni tanto, ma non di notte
REPEAT = timedelta(hours=12)
AWAKE = (7, 23)
#: se non è arrivata a nessun telefono (rete che non va) si riprova
RETRY = timedelta(minutes=5)
HINT = "Tieni premuto l'avviso per rispondere."
EXPIRED = ("Domanda scaduta", "Questa domanda non vale più: non ho cambiato niente.")


DAYS = ("lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica")


def hour_text(when: datetime, now: datetime) -> str:
    """«19:30», «06:00 di domani», «06:00 di sabato»."""
    when, now = dt_util.as_local(when), dt_util.as_local(now)
    days = (when.date() - now.date()).days
    return f"{when:%H:%M}" + ("" if days == 0 else " di domani" if days == 1 else f" di {DAYS[when.weekday()]}")


@dataclass
class Question:
    key: str                              # di cosa si parla (l'uscita, il timer, la fascia): se cambia è un'altra domanda
    asked: datetime
    until: datetime | None = None         # dopo, la domanda non serve più
    answer: str | None = None
    token: str = field(default_factory=lambda: uuid4().hex[:10])
    retry_at: datetime | None = None      # l'ultimo invio non è riuscito: quando riprovare (non si salva)

    @property
    def open(self) -> bool:
        return self.answer is None

    def failed(self, now: datetime) -> bool:
        return self.open and self.retry_at is not None and now >= self.retry_at

    def undelivered(self) -> None:
        self.retry_at = dt_util.now() + RETRY

    def repeat(self, now: datetime) -> bool:
        return self.failed(now) or self.open and now - self.asked >= REPEAT and AWAKE[0] <= dt_util.as_local(now).hour < AWAKE[1]

    def to_dict(self) -> dict[str, Any]:
        return {"key": self.key, "asked": self.asked.isoformat(), "until": self.until and self.until.isoformat(), "answer": self.answer, "token": self.token}

    @staticmethod
    def from_dict(raw: Any) -> "Question | None":
        if not isinstance(raw, dict) or not isinstance(raw.get("key"), str) or not isinstance(raw.get("token"), str):
            return None
        asked = dt_util.parse_datetime(str(raw.get("asked")))
        until = dt_util.parse_datetime(raw["until"]) if isinstance(raw.get("until"), str) else None
        if asked is None:
            return None
        return Question(raw["key"], asked, until, raw["answer"] if isinstance(raw.get("answer"), str) else None, raw["token"])


def _casa(hass: HomeAssistant) -> Any:
    return hass.data.get(f"{DOMAIN}_casa")


@callback
def ready(hass: HomeAssistant) -> bool:
    """Persone e avvisi sono avviati (partono dopo termostato e stufa): prima non si fanno né si tolgono domande."""
    return _casa(hass) is not None


@callback
def can_ask(hass: HomeAssistant) -> bool:
    """C'è almeno un telefono a cui chiedere (persone scelte negli avvisi di «Preferenze impianto»)."""
    casa = _casa(hass)
    return casa is not None and bool(casa.recipients())


@callback
def ask(hass: HomeAssistant, owner: str, q: Question, title: str, text: str, choices: list[tuple[str, str]]) -> bool:
    """Manda la domanda; False se non c'è nessun telefono (o se le persone non sono ancora pronte): si riprova dopo."""
    casa = _casa(hass)
    if casa is None:
        return False
    actions = [{"action": f"{PREFIX}_{owner}_{q.token}_{choice}", "title": label} for choice, label in choices]
    q.retry_at = None
    return casa.send_question(f"{text} {HINT}", title, f"domanda_{owner}", actions, q.undelivered)


@callback
def close(hass: HomeAssistant, owner: str, title: str | None = None, text: str | None = None) -> None:
    """Toglie la domanda da tutti i telefoni, o la sostituisce con quello che è stato deciso."""
    casa = _casa(hass)
    if casa is not None:
        casa.close_question(text or "clear_notification", title if text else None, f"domanda_{owner}")


def parse_action(action: Any) -> tuple[str, str, str] | None:
    """(voce, gettone, scelta) di un pulsante nostro, None se è di altri."""
    parts = str(action or "").split("_")
    if len(parts) < 4 or parts[0] != PREFIX:
        return None
    return "_".join(parts[1:-2]), parts[-2], parts[-1]
