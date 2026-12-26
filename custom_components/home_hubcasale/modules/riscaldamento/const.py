"""Costanti del modulo Riscaldamento (arriva dall'integrazione impianto-riscaldamento)."""
from ...const import DOMAIN

KEY = "riscaldamento"
#: i servizi restano sotto il nome di sempre (impianto_riscaldamento.avvia_timer|annulla_timer): li usano script e automazioni
OLD_DOMAIN = "impianto_riscaldamento"

# tipi delle parti (sotto-voci della voce di Home Hubcasale): erano i tipi delle voci di impianto_riscaldamento
KIND_STUFA = "stufa"
KIND_TERMOSTATO = "termostato"
KINDS = (KIND_STUFA, KIND_TERMOSTATO)

#: nelle impostazioni del modulo: preferenze di ogni parte, per id della sotto-voce
CONF_PARTS = "parti"
#: ... e quelle comuni: persone, finestre, avvisi
CONF_CASA = "casa"
#: dove stanno i controllori delle parti avviate (per id della sotto-voce)
DATA_KEY = f"{DOMAIN}_{KEY}"

__all__ = ["DOMAIN"]
