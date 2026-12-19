"""I moduli di Home Hubcasale.

Ogni parte della casa (luci, elettrodomestici, meteo, energia, riscaldamento,
caldaia...) è un modulo: si accende o si spegne dalle opzioni o dal pannello,
e un modulo che va in errore non ferma gli altri.

Per aggiungere un modulo:

1. crea ``modules/<chiave>.py`` con una sottoclasse di :class:`Module`;
2. aggiungila a ``CATALOG`` qui sotto (l'ordine è quello del pannello);
3. se usa una piattaforma nuova (``switch``, ``number``...) aggiungi il file
   della piattaforma alla radice dell'integrazione (vedi ``sensor.py``).
"""
from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

if TYPE_CHECKING:
    from ..hub import Hub


class Module:
    """Un modulo: si prepara in ``async_setup``, crea le entità per piattaforma, si chiude in ``async_unload``."""

    #: piattaforme in cui il modulo crea entità
    platforms: tuple[Platform, ...] = ()

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, hub: Hub, info: ModuleInfo) -> None:
        self.hass = hass
        self.entry = entry
        self.hub = hub
        self.info = info

    async def async_setup(self) -> None:
        """Prepara il modulo (lettura dei dati salvati, ascolto degli stati...). Un'eccezione lo mette in errore."""

    async def async_setup_platform(self, platform: Platform, async_add_entities: AddEntitiesCallback) -> None:
        """Crea le entità del modulo per una piattaforma."""

    async def async_unload(self) -> None:
        """Chiude il modulo (ascoltatori, salvataggi)."""

    @property
    def options(self) -> dict[str, Any]:
        """Impostazioni del modulo: stanno nelle opzioni della voce, sotto la chiave del modulo."""
        return dict(self.entry.options.get(self.info.key) or {})

    def set_options(self, options: dict[str, Any]) -> None:
        """Salva le impostazioni del modulo (le altre opzioni della voce restano come sono)."""
        self.hass.config_entries.async_update_entry(self.entry, options={**self.entry.options, self.info.key: options})


@dataclass(frozen=True)
class ModuleInfo:
    """Scheda di un modulo nel catalogo."""

    key: str
    name: str
    icon: str
    description: str
    #: None = modulo ancora da portare dentro Home Hubcasale (il pannello lo mostra «in arrivo»)
    factory: Callable[..., Module] | None = None
    #: sempre acceso, non si può spegnere (il modulo di sistema)
    always_on: bool = False
    #: dominio di un'integrazione esterna che fa questo lavoro (il pannello ne mostra lo stato e il collegamento)
    external: str | None = None

    @property
    def available(self) -> bool:
        return self.factory is not None

    @property
    def selectable(self) -> bool:
        return self.available and not self.always_on


def _catalog() -> tuple[ModuleInfo, ...]:
    from .elettrodomestici import ElettrodomesticiModule
    from .energia import EnergiaModule
    from .luci import LuciModule
    from .meteo import MeteoModule
    from .natale import NataleModule
    from .riscaldamento import RiscaldamentoModule
    from .schede import SchedeModule
    from .sistema import SistemaModule
    from .stazione import StazioneModule

    return (
        ModuleInfo("sistema", "Sistema", "mdi:home-heart", "Stato dei moduli e versione", SistemaModule, always_on=True),
        ModuleInfo("luci", "Luci", "mdi:lightbulb-auto", "Timer di spegnimento di luci e prese (da Timer luci)", LuciModule),
        ModuleInfo("natale", "Luci di Natale", "mdi:pine-tree", "Luci e prese accese negli orari scelti, dal primo all'ultimo giorno delle feste", NataleModule),
        ModuleInfo("elettrodomestici", "Elettrodomestici", "mdi:washing-machine", "Cicli, consumi e costi degli elettrodomestici, umidostato, robot", ElettrodomesticiModule),
        ModuleInfo("meteo", "Meteo", "mdi:weather-partly-cloudy", "Stazione meteo personale (scheda Weather Hubcasale)", MeteoModule),
        ModuleInfo("stazione", "Stazione meteo", "mdi:weather-cloudy-clock", "Preferenze della centralina dati meteo: SQM, vento e pubblicazione dei dati", StazioneModule),
        ModuleInfo("energia", "Energia", "mdi:flash", "Consumi elettrici, fasce e bolletta stimata", EnergiaModule),
        ModuleInfo("riscaldamento", "Riscaldamento", "mdi:radiator", "Stufa a pellet e termostato ambiente (da Impianto riscaldamento)", RiscaldamentoModule),
        ModuleInfo(
            "caldaia",
            "Caldaia Micronova",
            "mdi:fire",
            "Caldaia a pellet Micronova: Bluetooth, cloud o tramite la centralina (integrazione Micronova Agua IOT (hubcasale))",
            external="aguaiot_hubcasale",
        ),
        ModuleInfo("schede", "Schede", "mdi:view-dashboard", "Ricarica dell'auto (EV Charge Flow) e videocitofono", SchedeModule),
    )


def catalog() -> tuple[ModuleInfo, ...]:
    """Tutti i moduli, nell'ordine del pannello."""
    return _catalog()


def selectable_keys() -> list[str]:
    """Chiavi dei moduli che si possono accendere o spegnere."""
    return [info.key for info in catalog() if info.selectable]
