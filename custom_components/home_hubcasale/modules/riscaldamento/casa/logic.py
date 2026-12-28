"""Casa: chi c'è, finestre aperte e avvisi. Logica pura, senza Home Assistant, provata con pytest."""
from __future__ import annotations

from dataclasses import dataclass, field, fields
from datetime import datetime, timedelta
from typing import Any, Iterable

#: dopo l'avvio di Home Assistant i telefoni arrivano uno alla volta: finché non si sa, resta quello che era prima
STARTUP_GRACE = timedelta(minutes=5)
#: una finestra col sensore muto da tanto non conta più come aperta
SILENT = timedelta(hours=3)
#: sopra questa temperatura in casa non si scalda: le finestre aperte d'estate non fanno avvisi
WARM_HOUSE = 23.0
#: un telefono fermo in casa tace anche per un giorno intero: solo oltre si pensa a un guasto
PHONE_SILENT = timedelta(hours=36)
#: ... ma se la casa conta come occupata solo per lui, con gli altri fuori da un'ora, bastano sei ore di silenzio
PHONE_ALONE, OTHERS_OUT = timedelta(hours=6), timedelta(hours=1)
#: un iPhone fermo in casa si stacca dal Wi-Fi anche per un'ora: se l'app tace, conta come uscito solo dopo questo tempo
WIFI_GONE = timedelta(hours=2)
#: il router che non risponde per poco (riavvio dell'integrazione) non cambia niente
WIFI_MUTE = timedelta(minutes=10)


def _names(raw: Any, domain: str) -> tuple[str, ...]:
    if not isinstance(raw, (list, tuple)):
        return ()
    out: list[str] = []
    for x in raw:
        if isinstance(x, str) and x.startswith(f"{domain}.") and x not in out:
            out.append(x)
    return tuple(out)


def normalize_windows(raw: Any) -> tuple[dict[str, str], ...]:
    """Le finestre: {"entity": binary_sensor, "room": sensore di temperatura della stanza in cui mostrarla, o ""}."""
    out: list[dict[str, str]] = []
    for w in raw if isinstance(raw, (list, tuple)) else ():
        if not isinstance(w, dict):
            continue
        entity, room = w.get("entity"), w.get("room")
        if isinstance(entity, str) and entity.startswith("binary_sensor.") and all(o["entity"] != entity for o in out):
            out.append({"entity": entity, "room": room if isinstance(room, str) and room.startswith("sensor.") else ""})
    return tuple(out)


def normalize_wifi(raw: Any, people: tuple[str, ...] = ()) -> dict[str, str]:
    """Il telefono di ogni persona visto dal router: {person.*: device_tracker.*}. Un telefono è di una persona sola: se è
    dato a due vale quella fra le persone scelte."""
    out: dict[str, str] = {}
    for p, t in sorted((raw.items() if isinstance(raw, dict) else ()), key=lambda x: x[0] not in people):
        if isinstance(p, str) and p.startswith("person.") and isinstance(t, str) and t.startswith("device_tracker.") and t not in out.values():
            out[p] = t
    return out


@dataclass(frozen=True)
class Settings:
    people: tuple[str, ...] = ()          # person.*: chi conta per dire «in casa non c'è nessuno»
    wifi: dict[str, str] = field(default_factory=dict)      # person.* -> telefono visto dal router (facoltativo)
    empty_minutes: int = 5                # la casa è vuota dopo tanti minuti che sono tutti fuori
    windows: tuple[dict[str, str], ...] = ()
    window_minutes: int = 10              # oltre, la finestra è «da chiudere»
    outdoor: str = ""                     # sensore della temperatura esterna
    alert_people: tuple[str, ...] = ()    # person.*: chi riceve gli avvisi sul telefono
    alert_windows: bool = True
    alert_phones: bool = True             # un telefono non manda più la posizione
    alert_faults: bool = True             # timer saltati, stufa non partita, ...
    window_delta: float = 8.0             # avvisa se fuori ci sono almeno tanti gradi in meno (o se il riscaldamento va)

    @staticmethod
    def from_dict(data: Any) -> "Settings":
        d = data if isinstance(data, dict) else {}
        base = Settings()

        def num(key: str, lo: float, hi: float) -> float:
            try:
                v = float(d[key])
            except (KeyError, TypeError, ValueError):
                return float(getattr(base, key))
            return min(max(v, lo), hi) if v == v else float(getattr(base, key))

        def flag(key: str) -> bool:
            return d[key] if isinstance(d.get(key), bool) else getattr(base, key)

        outdoor = d.get("outdoor")
        return Settings(
            people=_names(d.get("people"), "person"),
            wifi=normalize_wifi(d.get("wifi"), _names(d.get("people"), "person")),
            empty_minutes=int(num("empty_minutes", 0, 120)),
            windows=normalize_windows(d.get("windows")),
            window_minutes=int(num("window_minutes", 1, 240)),
            outdoor=outdoor if isinstance(outdoor, str) and outdoor.startswith("sensor.") else "",
            alert_people=_names(d.get("alert_people"), "person"),
            alert_windows=flag("alert_windows"),
            alert_faults=flag("alert_faults"),
            alert_phones=flag("alert_phones"),
            window_delta=num("window_delta", 1, 30),
        )

    def renamed(self, old: str, new: str) -> "Settings":
        """Le stesse preferenze dopo che un'entità ha cambiato nome in Home Assistant."""
        def sub(x: str) -> str:
            return new if x == old else x
        return Settings.from_dict({**self.to_dict(), "people": [sub(p) for p in self.people], "alert_people": [sub(p) for p in self.alert_people],
                                   "wifi": {sub(p): sub(t) for p, t in self.wifi.items()},
                                   "windows": [{k: sub(v) for k, v in w.items()} for w in self.windows], "outdoor": sub(self.outdoor)})

    def to_dict(self) -> dict[str, Any]:
        out = {f.name: getattr(self, f.name) for f in fields(self)}
        return {**out, "people": list(self.people), "alert_people": list(self.alert_people), "windows": [dict(w) for w in self.windows], "wifi": dict(self.wifi)}


UNKNOWN = ("unknown", "unavailable", None)


@dataclass
class Presence:
    """La casa è vuota? Si riempie subito al primo rientro, si svuota dopo qualche minuto che sono tutti fuori."""

    empty: bool = False
    out_since: datetime | None = None

    def update(self, now: datetime, states: Iterable[str | None], guests: bool, minutes: int, starting: bool) -> bool:
        """`states`: lo stato di ogni persona («home», una zona, «not_home», sconosciuto). Nel dubbio c'è qualcuno, tranne
        nei primi minuti dopo un avvio: lì chi non si sa ancora lascia tutto com'era."""
        states = list(states)
        unsure = any(s in UNKNOWN for s in states)
        if guests or not states or "home" in states or (unsure and not (starting and self.empty)):
            self.empty, self.out_since = False, None
        elif not self.empty:
            self.out_since = self.out_since or now
            self.empty = now - self.out_since >= timedelta(minutes=minutes)
        return self.empty


@dataclass
class Wifi:
    """Un telefono visto dal router: da quando è collegato, o da quando si è staccato. Il router se ne accorge in 3-7 minuti."""

    joined: datetime | None = None
    gone: datetime | None = None          # None = collegato (o mai visto)
    mute: datetime | None = None          # il router non risponde, da quando
    off: bool = False                     # ... e tace da troppo: vale solo l'app
    resumed: datetime | None = None       # collegato, ma dopo un silenzio del router: forse è solo il suo ritardo
    lost: timedelta = timedelta(0)        # del distacco, il tempo in cui non si guardava (router muto, Home Assistant fermo)

    @property
    def known(self) -> bool:
        return not self.off and (self.gone is not None or self.joined is not None)

    @property
    def connected(self) -> bool:
        return self.known and self.gone is None

    def late(self, now: datetime) -> bool:
        """Staccato da abbastanza, contando solo il tempo in cui lo si è visto staccato."""
        return self.gone is not None and now - self.gone - self.lost >= WIFI_GONE

    def update(self, now: datetime, state: str | None, starting: bool) -> None:
        if state in UNKNOWN:
            self.mute = self.mute or now
            self.off = self.off or (not starting and now - self.mute >= WIFI_MUTE)
            return
        if state == "home":
            if self.joined is None or self.gone is not None:
                self.joined, self.gone, self.lost, self.resumed = now, None, timedelta(0), None
            elif self.off:
                self.resumed = now
        elif self.gone is None:
            if self.resumed is not None and now - self.resumed > WIFI_MUTE:
                self.joined = self.resumed       # era collegato davvero; se dura poco il router era solo in ritardo su un'uscita
            self.gone, self.lost, self.resumed = now, timedelta(0), None
        elif self.mute is not None:
            self.lost += now - self.mute
        self.mute, self.off = None, False


def where(now: datetime, app: str | None, seen: datetime | None, wifi: Wifi | None) -> str | None:
    """Dov'è una persona, da quello che dice la sua `person.*` (l'app) e dal Wi-Fi di casa.

    Collegato: è in casa. Staccato: vale l'app, purché abbia parlato dopo l'ultimo cambio del Wi-Fi che la smentisce; se
    tace, la persona resta in casa per `WIFI_GONE` (un telefono che dorme si stacca) e poi conta come uscita."""
    if wifi is None or not wifi.known:
        return app
    if wifi.gone is None:
        return "home"
    if app == "home" or app in UNKNOWN:
        return "not_home" if wifi.late(now) and (seen is None or seen <= wifi.gone) else app
    # l'app dice fuori: non ci si crede se lo diceva già prima che il telefono si collegasse in casa e poi ha taciuto
    stale = seen is not None and wifi.joined is not None and seen < wifi.joined
    return "home" if stale and not wifi.late(now) else app


def stuck_phones(quiet: dict[str, timedelta], home: set[str], out: set[str], still_for: timedelta, sure: set[str] | None = None) -> dict[str, str]:
    """I telefoni che forse sono fermi, con il motivo: «fermo» (tace da troppo) o «solo» (tiene occupata la casa solo lui).
    `quiet`: da quanto tace ognuno; `still_for`: da quanto chi è in casa e chi è fuori non cambia; `sure`: chi è in casa di
    sicuro, perché il suo telefono è sul Wi-Fi."""
    found = {p: "fermo" for p, q in quiet.items() if q >= PHONE_SILENT}
    if home and out and not home & (sure or set()) and still_for >= OTHERS_OUT and all(quiet.get(p, timedelta(0)) >= PHONE_ALONE for p in home):
        found.update({p: "solo" for p in home if p not in found})
    return found


def duration_text(delta: timedelta) -> str:
    m = max(0, int(delta.total_seconds() // 60))
    if m < 60:
        return f"{m} min"
    if m < 48 * 60:
        return f"{m // 60} h" if m % 60 == 0 or m >= 600 else f"{m // 60} h {m % 60} min"
    return f"{m // 1440} giorni"


def should_close(open_for: timedelta, minutes: int, indoor: float | None, outdoor: float | None) -> bool:
    """Aperta da troppo e fuori fa più freddo che in casa (se non si sa, si considera di sì)."""
    if open_for < timedelta(minutes=minutes):
        return False
    return indoor is None or outdoor is None or outdoor < indoor


def worth_alert(heating: bool, indoor: float | None, outdoor: float | None, delta: float) -> bool:
    """Un avviso sul telefono solo se conta: riscaldamento acceso, oppure fuori ci sono almeno `delta` gradi in meno e la
    casa non è già calda (d'estate si apre apposta per rinfrescare)."""
    return heating or (indoor is not None and outdoor is not None and indoor < WARM_HOUSE and indoor - outdoor >= delta)
