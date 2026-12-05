"""Modulo «Meteo»: la scheda Weather Hubcasale (stazione meteo personale).

La scheda tiene la sua configurazione dentro di sé (editor visuale o YAML) e legge i sensori da Home Assistant:
il modulo non salva niente e non ha comandi, serve solo ad accendere la scheda dal pannello.
"""
from __future__ import annotations

from .. import Module

KEY = "meteo"


class MeteoModule(Module):
    """Nessuna entità e nessun dato: la scheda fa tutto da sola."""


__all__ = ["KEY", "MeteoModule"]
