"""Modulo «Schede»: schede di Lovelace senza entità (ricarica dell'auto, videocitofono).

Il codice delle schede è nel frontend (``src/cards/``). Il modulo non crea entità:
acceso, fa registrare al caricatore le sue schede con i nomi di sempre
(``custom:ev-charge-flow-card``, ``custom:videocitofono-card``), così le dashboard
restano come sono. Va acceso dopo aver tolto le vecchie risorse delle stesse schede.
"""
from __future__ import annotations

from . import Module

#: nomi delle schede del modulo (devono corrispondere a src/cards.ts)
CARDS = ("ev-charge-flow-card", "videocitofono-card")


class SchedeModule(Module):
    """Solo frontend: il caricatore registra le schede quando il modulo è acceso."""
