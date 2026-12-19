"""Le preferenze della centralina dati meteo: quali sono, i valori di partenza, i limiti e il controllo di quello che arriva.

Niente di Home Assistant qui dentro: così si prova da solo. Chi usa i valori (i flussi di Node-RED) li legge dalle
entità ``number`` e ``switch`` del modulo; la scheda e i comandi websocket passano da qui.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

NUMBER = "number"
SWITCH = "switch"

#: i gruppi, nell'ordine della scheda: (chiave, titolo, icona)
GROUPS: tuple[tuple[str, str, str], ...] = (
    ("sqm", "Qualità del cielo (SQM)", "mdi:weather-night"),
    ("vento", "Vento", "mdi:weather-windy"),
    ("pubblicazione", "Pubblicazione dei dati", "mdi:cloud-upload"),
)


@dataclass(frozen=True)
class Setting:
    key: str
    group: str
    kind: str
    label: str
    help: str
    default: float | bool
    icon: str
    unit: str | None = None
    minimum: float = 0.0
    maximum: float = 0.0
    step: float = 1.0

    @property
    def decimals(self) -> int:
        text = f"{self.step:.6f}".rstrip("0")
        return len(text.split(".")[1]) if "." in text else 0


SETTINGS: tuple[Setting, ...] = (
    # --- SQM ---------------------------------------------------------------------------------
    Setting(
        "sqm_correzione", "sqm", NUMBER, "Correzione SQM",
        "Si somma alla misura: serve per tarare lo strumento dopo un cambio di lente o di vetro. Positivo = cielo più scuro.",
        0.0, "mdi:tune-vertical", "mag", -5.0, 5.0, 0.01,
    ),
    Setting(
        "sqm_limite_attivo", "sqm", SWITCH, "Limite massimo",
        "Se acceso, l'SQM non supera il limite qui sotto (taglia le letture impossibili).",
        False, "mdi:format-vertical-align-top",
    ),
    Setting(
        "sqm_limite", "sqm", NUMBER, "Valore del limite",
        "Un cielo reale molto scuro arriva a circa 21,9.",
        21.6, "mdi:arrow-collapse-up", "mag/arcsec²", 15.0, 25.0, 0.1,
    ),
    Setting(
        "sqm_finestra", "sqm", NUMBER, "Letture nella media",
        "Quante letture entrano nella media mobile: più sono, più il valore è stabile e lento.",
        20, "mdi:chart-bell-curve", "letture", 1, 120, 1,
    ),
    Setting(
        "sqm_soglia_notte", "sqm", NUMBER, "Soglia giorno / notte",
        "Sopra questo valore è notte (si calcolano Boortle e NELM); sotto è giorno.",
        17.30, "mdi:theme-light-dark", "mag/arcsec²", 10.0, 22.0, 0.05,
    ),
    # --- vento -------------------------------------------------------------------------------
    Setting(
        "vento_kmh_per_volt", "vento", NUMBER, "Anemometro: km/h per volt",
        "Taratura dell'anemometro: con 21,6 un'uscita di 5 V vale 30 m/s (108 km/h).",
        21.6, "mdi:speedometer", "km/h/V", 5.0, 60.0, 0.1,
    ),
    Setting(
        "vento_soglia_calma", "vento", NUMBER, "Soglia di calma",
        "Sotto questa velocità il vento vale zero.",
        0.2, "mdi:weather-windy-variant", "km/h", 0.0, 5.0, 0.1,
    ),
    Setting(
        "vento_partenza", "vento", NUMBER, "Banderuola: direzione a 0 V",
        "Direzione della banderuola quando la tensione è zero (vicino all'asta di sostegno); da lì sale in senso orario, 72° per volt.",
        251, "mdi:compass-outline", "°", 0, 359, 1,
    ),
    Setting(
        "vento_finestra", "vento", NUMBER, "Finestra della media",
        "Per quanti minuti si mediano velocità e direzione.",
        5, "mdi:timer-outline", "min", 1, 30, 1,
    ),
    Setting(
        "vento_soglia_direzione", "vento", NUMBER, "Direzione ferma sotto",
        "Con il vento sotto questa velocità la direzione resta l'ultima misurata (la banderuola con poca aria balla).",
        1.0, "mdi:compass", "km/h", 0.0, 10.0, 0.1,
    ),
    # --- pubblicazione -----------------------------------------------------------------------
    Setting(
        "pub_wunderground", "pubblicazione", SWITCH, "Weather Underground",
        "Invia i dati ogni 5 minuti.",
        True, "mdi:weather-cloudy-arrow-right",
    ),
    Setting(
        "pub_weathercloud", "pubblicazione", SWITCH, "Weathercloud",
        "Invia i dati ogni 10 minuti.",
        True, "mdi:cloud-upload",
    ),
    Setting(
        "pub_quota", "pubblicazione", NUMBER, "Altitudine della stazione",
        "Serve a portare la pressione al livello del mare.",
        579, "mdi:elevation-rise", "m", -100, 3000, 1,
    ),
)

BY_KEY: dict[str, Setting] = {s.key: s for s in SETTINGS}


def defaults() -> dict[str, float | bool]:
    return {s.key: s.default for s in SETTINGS}


def _clean(setting: Setting, raw: Any) -> float | bool | None:
    """Il valore a posto per questa preferenza, o None se non è valido (si tiene quello che c'era)."""
    if setting.kind == SWITCH:
        if isinstance(raw, bool):
            return raw
        if isinstance(raw, str) and raw.lower() in ("on", "true", "off", "false"):
            return raw.lower() in ("on", "true")
        if isinstance(raw, (int, float)) and raw in (0, 1):
            return bool(raw)
        return None
    if isinstance(raw, bool):
        return None
    try:
        value = float(raw)
    except (TypeError, ValueError):
        return None
    if value != value or value in (float("inf"), float("-inf")):
        return None
    value = min(max(value, setting.minimum), setting.maximum)
    value = round(round(value / setting.step) * setting.step, setting.decimals + 2)
    value = min(max(value, setting.minimum), setting.maximum)
    return int(value) if setting.decimals == 0 else round(value, setting.decimals)


def sanitize(stored: dict[str, Any] | None, changes: dict[str, Any] | None = None) -> dict[str, float | bool]:
    """Valori completi: quelli salvati, poi le modifiche; ciò che manca o non è valido torna al valore di partenza (o resta com'era)."""
    values = defaults()
    for source in (stored or {}, changes or {}):
        for key, raw in source.items():
            setting = BY_KEY.get(key)
            if setting is None:
                continue
            clean = _clean(setting, raw)
            if clean is not None:
                values[key] = clean
    return values


def describe(values: dict[str, float | bool]) -> dict[str, Any]:
    """Descrizione completa per la scheda: gruppi, preferenze con i limiti e il valore di adesso."""
    return {
        "groups": [
            {
                "key": gkey,
                "title": title,
                "icon": icon,
                "settings": [
                    {
                        "key": s.key,
                        "kind": s.kind,
                        "label": s.label,
                        "help": s.help,
                        "icon": s.icon,
                        "unit": s.unit,
                        "min": s.minimum,
                        "max": s.maximum,
                        "step": s.step,
                        "default": s.default,
                        "value": values.get(s.key, s.default),
                    }
                    for s in SETTINGS
                    if s.group == gkey
                ],
            }
            for gkey, title, icon in GROUPS
        ]
    }
