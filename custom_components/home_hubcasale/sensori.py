"""L'elenco dei sensori di casa: si sceglie una volta in «Configura», e le preferenze propongono solo quelli.

Sta nelle opzioni della voce, sotto ``sensori``: ``{"window": [...], "temperature": [...], ...}``, solo entity_id. Limita
quello che si propone, non quello che funziona: ogni modulo continua a leggere le entità scelte nelle sue preferenze, anche
se nell'elenco non ci sono più. Un tipo vuoto non limita niente (si propongono tutti i sensori di quel tipo).
"""
from __future__ import annotations

from collections.abc import Iterable, Mapping
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import selector

KEY = "sensori"
#: tipo -> (domini, classi, unità di misura). Un'entità è del tipo se ha una delle classi oppure una delle unità.
TYPES: dict[str, tuple[tuple[str, ...], tuple[str, ...], tuple[str, ...]]] = {
    "window": (("binary_sensor",), ("window", "door", "opening", "garage_door"), ()),
    # anche un aiutante, o lo stato di una luce letto da un binary_sensor
    "motion": (("binary_sensor", "input_boolean"), ("motion", "occupancy", "presence", "light"), ()),
    "temperature": (("sensor",), ("temperature",), ("°C", "°F")),
    "humidity": (("sensor",), ("humidity",), ("%",)),       # qualche sensore di umidità non ha la classe
    "power": (("sensor",), ("power",), ("W", "kW")),
    "energy": (("sensor",), ("energy",), ("Wh", "kWh", "MWh")),
    "switch": (("switch", "light", "fan", "input_boolean"), (), ()),
    "phone": (("device_tracker",), (), ()),
}
#: una scelta fatta in un modulo: entità, tipo dell'elenco, dove sta (a parole)
Use = tuple[str, str, str]


def clean(raw: Any) -> dict[str, list[str]]:
    """L'elenco com'è salvato, ripulito: solo i tipi conosciuti, solo entità dei domini giusti, senza doppioni."""
    data = raw if isinstance(raw, Mapping) else {}
    out: dict[str, list[str]] = {}
    for kind, (domains, _classes, _units) in TYPES.items():
        items = data.get(kind)
        if isinstance(items, (list, tuple)):
            out[kind] = list(dict.fromkeys(x for x in items if isinstance(x, str) and x.split(".")[0] in domains and "." in x))
    return out


def _dicts(raw: Any) -> list[Mapping[str, Any]]:
    return [x for x in raw if isinstance(x, Mapping)] if isinstance(raw, (list, tuple)) else []


def uses(options: Mapping[str, Any], subentries: Iterable[Any]) -> list[Use]:
    """Tutti i sensori scelti nelle preferenze dei moduli, accesi o spenti, con il posto in cui sono scelti."""
    out: list[Use] = []

    def add(entity: Any, kind: str, where: str) -> None:
        if isinstance(entity, str) and entity.split(".")[0] in TYPES[kind][0]:
            out.append((entity, kind, where))

    heating = options.get("riscaldamento") if isinstance(options.get("riscaldamento"), Mapping) else {}
    parts = heating.get("parti") if isinstance(heating.get("parti"), Mapping) else {}
    for sub in subentries:
        data, title = sub.data, sub.title
        prefs = parts.get(sub.subentry_id) if isinstance(parts.get(sub.subentry_id), Mapping) else {}
        if sub.subentry_type == "termostato":
            add(data.get("temperature_sensor"), "temperature", f"{title}: sensore di temperatura")
            add(prefs.get("boiler_program_switch"), "switch", f"{title}: programma della caldaia")
            add(prefs.get("pump_block_entity"), "switch", f"{title}: pompa bloccata")
            for room in _dicts(prefs.get("rooms")):
                name = f"{title}: stanza {room.get('name') or room.get('entity')}"
                add(room.get("entity"), "temperature", name)
                add(room.get("window"), "window", f"{name}, finestra")
                add(room.get("plug"), "power", f"{name}, stufetta")
        elif sub.subentry_type == "stufa":
            add(data.get("power_sensor"), "power", f"{title}: potenza")
            add(data.get("energy_sensor"), "energy", f"{title}: energia")
            add(data.get("switch"), "switch", f"{title}: interruttore della stufa")
            add(data.get("plug"), "switch", f"{title}: interruttore della presa")
        elif sub.subentry_type == "consumer":
            add(data.get("power_entity"), "power", f"Energia: {title}")
            add(data.get("energy_entity"), "energy", f"Energia: {title}")
    home = heating.get("casa") if isinstance(heating.get("casa"), Mapping) else {}
    for window in _dicts(home.get("windows")):
        add(window.get("entity"), "window", "Preferenze impianto: Finestre")
    add(home.get("outdoor"), "temperature", "Preferenze impianto: temperatura esterna")
    for tracker in (home.get("wifi") or {}).values() if isinstance(home.get("wifi"), Mapping) else ():
        add(tracker, "phone", "Preferenze impianto: Persone in casa")
    energy = options.get("energia") if isinstance(options.get("energia"), Mapping) else {}
    for key, kind in (("meter_power", "power"), ("meter_energy", "energy")):
        for entity in energy.get(key) if isinstance(energy.get(key), (list, tuple)) else ():
            add(entity, kind, "Energia: contatore generale")
    appliances = options.get("elettrodomestici") if isinstance(options.get("elettrodomestici"), Mapping) else {}
    for a in _dicts(appliances.get("appliances")):
        name = f"Elettrodomestici: {a.get('name') or a.get('entity')}"
        if a.get("type") == "umidostato":
            add(a.get("entity"), "humidity", name)
            add(a.get("temp_entity"), "temperature", name)
            add(a.get("fan_entity"), "switch", f"{name}, ventilatore")
            light = str(a.get("light_entity") or "")
            add(light, "motion" if light.startswith("binary_sensor.") else "switch", f"{name}, luce")
        elif a.get("type") != "aspirapolvere":
            add(a.get("entity"), "power", name)
            add(a.get("energy_entity"), "energy", name)
    lights = options.get("luci") if isinstance(options.get("luci"), Mapping) else {}
    for light in _dicts(lights.get("lights")):
        old = [light["motion"]] if isinstance(light.get("motion"), str) else []
        for entity in (light.get("motions") if isinstance(light.get("motions"), (list, tuple)) else old):
            add(entity, "motion", f"Luci: {light.get('name') or light.get('entity')}")
    return out


def fill(stored: Any, found: Iterable[Use]) -> dict[str, list[str]]:
    """L'elenco con i tipi mai riempiti (primo avvio, o un tipo nuovo) presi dai sensori già in uso; gli altri restano."""
    out = clean(stored)
    found = list(found)
    for kind in TYPES:
        if kind not in out:
            out[kind] = list(dict.fromkeys(entity for entity, k, _ in found if k == kind))
    return out


def removed_in_use(new: Mapping[str, list[str]], old: Mapping[str, list[str]], found: Iterable[Use]) -> list[tuple[str, list[str]]]:
    """I sensori tolti dall'elenco che qualche preferenza usa ancora, ognuno con i posti in cui è usato."""
    out: dict[str, list[str]] = {}
    for entity, kind, where in found:
        # un elenco svuotato non limita più niente; per le luci si propongono anche finestre e porte
        offered = [new.get(k, []) for k in ((kind, "window") if kind == "motion" else (kind,))]
        if entity in old.get(kind, ()) and new.get(kind) and not any(entity in items for items in offered):
            places = out.setdefault(entity, [])
            if where not in places:
                places.append(where)
    return list(out.items())


def renamed(stored: Any, old: str, new: str) -> dict[str, list[str]]:
    return clean({kind: [new if x == old else x for x in items] for kind, items in clean(stored).items()})


# ---------------------------------------------------------------------- selettori per i flussi di configurazione
def _filters(kind: str) -> list[dict[str, Any]]:
    domains, classes, units = TYPES[kind]
    if not classes and not units:
        return [{"domain": list(domains)}]
    return [*([{"domain": list(domains), "device_class": list(classes)}] if classes else []),
            *([{"domain": "input_boolean"}] if kind == "motion" else []),
            *([{"domain": list(domains), "unit_of_measurement": list(units)}] if units else [])]


def routers(hass: HomeAssistant) -> list[str]:
    return sorted(st.entity_id for st in hass.states.async_all("device_tracker") if st.attributes.get("source_type") == "router")


def list_selector(hass: HomeAssistant, kind: str, current: Iterable[str]) -> selector.EntitySelector:
    """Per la pagina «Sensori»: tutti i sensori di quel tipo, più quelli già in elenco."""
    if kind == "phone":
        return selector.EntitySelector({"include_entities": sorted({*routers(hass), *current}), "multiple": True})  # type: ignore[arg-type]
    return selector.EntitySelector({"filter": _filters(kind), "multiple": True})  # type: ignore[arg-type]


def pick_selector(options: Mapping[str, Any], kind: str, current: Any = None, multiple: bool = False) -> selector.EntitySelector:
    """Per i flussi dei moduli: solo i sensori in elenco (più quelli già scelti); con l'elenco vuoto, tutti quelli del tipo."""
    listed = clean(options.get(KEY)).get(kind)
    if not listed:
        return selector.EntitySelector({"filter": _filters(kind), "multiple": multiple})  # type: ignore[arg-type]
    chosen = [current] if isinstance(current, str) else list(current or [])
    include = list(dict.fromkeys([*listed, *(x for x in chosen if x)]))
    return selector.EntitySelector({"include_entities": include, "multiple": multiple})  # type: ignore[arg-type]
