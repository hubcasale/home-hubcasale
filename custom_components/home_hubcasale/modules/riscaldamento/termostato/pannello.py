"""Il termostato a muro (pannello ESPHome di hubcasale-impianto, componente termostato_muro) come termostato collegato.

Dal 15/12/2026 il programma «vero» vive nel pannello, che va anche senza Home Assistant: qui il modulo fa da telecomando
(legge e cambia programma, modo, obiettivo, timer, casa vuota e preferenze) invece di regolare da sé come col Beca.
Il pannello ha fasce PER GIORNO (al massimo 6 per giorno, «06:00-08:00 20.5; 17:00-22:30 20.5»), la scheda ha fasce con
più giorni insieme: qui la conversione nei due sensi. Logica pura, senza Home Assistant, provata con pytest.
"""
from __future__ import annotations

from typing import Any

from .logic import MODE_MANUAL, MODE_OFF, MODE_OFF_PROGRAM, MODE_PROGRAM, MODE_TIMER, valid_temp
from .schedule import Schedule, Slot, fmt_hhmm, parse_hhmm

PANEL_MAX_PER_DAY = 6
DAY_NAMES = ("lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica")
# nomi delle entità del pannello (original_name in ESPHome) -> chiave
PANEL_ENTITIES = {
    **{f"Programma {d}": f"day{i}" for i, d in enumerate(DAY_NAMES)},
    "Termostato: stato": "stato",
    "Termostato: motivo": "motivo",
    "Isteresi": "isteresi",
    "Ripartenza: conferma": "conferma",
    "Antigelo": "antigelo",
    "Minime: attive": "minime",
    "Minime: di giorno": "minima_giorno",
    "Minime: di notte": "minima_notte",
    "Minime: scalda fino a +": "minime_isteresi",
    "Minime: notte dalle": "notte_dalle",
    "Minime: notte fino alle": "notte_fino",
    "Stanze": "stanze",
    "Stanze: impronta dell'elenco": "impronta",
    "Temperatura casa (stanze)": "casa_stanze",
}


class PanelScheduleError(ValueError):
    """Il programma non entra nel pannello (troppe fasce in un giorno)."""


def schedule_to_days(schedule: Schedule) -> list[str]:
    """Le fasce della scheda -> il testo dei 7 giorni per l'azione imposta_programma del pannello.

    Una fascia che finisce a mezzanotte («00:00») diventa «24:00», come la mostra il pannello."""
    out: list[str] = []
    for d in range(7):
        rows = sorted({(s.start, s.end, s.temp) for s in schedule.slots if d in s.days})
        if len(rows) > PANEL_MAX_PER_DAY:
            raise PanelScheduleError(
                f"{DAY_NAMES[d].capitalize()} ha {len(rows)} fasce: il termostato a muro ne tiene al massimo {PANEL_MAX_PER_DAY} per giorno.")
        parts = [f"{fmt_hhmm(a)}-{fmt_hhmm(1440 if b == 0 else b)} {t:.1f}" for a, b, t in rows]
        out.append("; ".join(parts) if parts else "-")
    return out


def parse_day(text: Any) -> list[tuple[int, int, float]] | None:
    """Il testo di un giorno del pannello -> [(inizio, fine, temperatura)]; None se non si capisce (sensore non pronto)."""
    if text is None:
        return None
    t = str(text).strip()
    if t in ("unknown", "unavailable"):
        return None
    if t in ("", "-"):
        return []
    rows: list[tuple[int, int, float]] = []
    for piece in t.split(";"):
        piece = piece.strip()
        if not piece or piece == "-":
            continue
        try:
            span, temp_s = piece.split()
            a_s, b_s = span.split("-")
        except ValueError:
            return None
        a, b, temp = parse_hhmm(a_s), parse_hhmm(b_s, allow_24=True), valid_temp(temp_s.replace(",", "."))
        if a is None or b is None or temp is None or a == b:
            return None
        rows.append((a, b, temp))
    return rows


def days_to_schedule(days: list[Any], enabled: bool) -> Schedule | None:
    """I 7 testi del pannello -> le fasce della scheda: le fasce uguali in più giorni diventano una sola fascia con quei
    giorni. None se un giorno non si legge."""
    groups: dict[tuple[int, int, float], list[int]] = {}
    for d, text in enumerate(days):
        rows = parse_day(text)
        if rows is None:
            return None
        for row in rows:
            groups.setdefault(row, []).append(d)
    slots = sorted((Slot(tuple(ds), a, b, t) for (a, b, t), ds in groups.items()), key=lambda s: (s.days[0], s.start))
    return Schedule(enabled, tuple(slots))


def panel_mode(hvac: str | None, stato: str | None) -> str:
    """La modalità della scheda dallo stato del pannello: «Timer ...» = timer, off = spento, heat = manuale, auto =
    programma (o fuori programma, se il pannello lo dice)."""
    s = (stato or "").strip().lower()
    if s.startswith("timer"):
        return MODE_TIMER
    if hvac == "off":
        return MODE_OFF
    if hvac == "heat":
        return MODE_MANUAL
    if hvac == "auto":
        return MODE_OFF_PROGRAM if s.startswith("fuori programma") else MODE_PROGRAM
    return MODE_OFF


def rooms_text(rooms: Any, topic_of: Any) -> tuple[str, list[str]]:
    """L'elenco per l'azione imposta_stanze del pannello: «nome|peso|argomento» una riga per stanza, solo le stanze di
    cui si conosce l'argomento MQTT (`topic_of(entity)`); torna anche i nomi di quelle che mancano."""
    lines: list[str] = []
    missing: list[str] = []
    for r in rooms:
        topic = r.get("topic") or topic_of(r["entity"])
        if not topic or len(topic.encode()) > 95 or "+" in topic or "#" in topic:
            missing.append(r["name"])
            continue
        lines.append(f"{r['name']}|{float(r['weight']):g}|{topic}")
    return "\n".join(lines), missing


def rooms_hash(text: str, trim: bool) -> str:
    """L'impronta che il pannello pubblica in «Stanze: impronta dell'elenco» (FNV-1a a 32 bit, stanze.h)."""
    h = 2166136261
    for b in (text + ("|S" if trim else "|-")).encode("utf-8"):
        h ^= b
        h = (h * 16777619) & 0xFFFFFFFF
    return f"{h:08x}"


def settings_to_panel(s: Any) -> dict[str, Any]:
    """Le preferenze della scheda che valgono anche nel pannello: chiave di PANEL_ENTITIES -> valore."""
    return {
        "isteresi": round(float(s.room_hysteresis), 1),
        "conferma": int(s.room_confirm_minutes),
        "antigelo": float(s.antigelo),
        "minime": bool(s.floor_enabled),
        "minima_giorno": float(s.floor_day),
        "minima_notte": float(s.floor_night),
        "minime_isteresi": round(float(s.floor_hysteresis), 1),
        "notte_dalle": f"{s.floor_night_start}:00",
        "notte_fino": f"{s.floor_night_end}:00",
    }
