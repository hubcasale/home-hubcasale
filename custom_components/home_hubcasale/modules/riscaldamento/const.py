"""Costanti del modulo Riscaldamento (arriva dall'integrazione impianto-riscaldamento)."""
from ...const import DOMAIN

KEY = "riscaldamento"
OLD_DOMAIN = "impianto_riscaldamento"

# tipi delle parti (sotto-voci della voce di Home Hubcasale): erano i tipi delle voci di impianto_riscaldamento
KIND_STUFA = "stufa"
KIND_TERMOSTATO = "termostato"
KINDS = (KIND_STUFA, KIND_TERMOSTATO)
CONF_KIND = "kind"

#: nelle impostazioni del modulo: preferenze di ogni parte, per id della sotto-voce
CONF_PARTS = "parti"
#: ids delle vecchie voci impianto_riscaldamento già traslocate
CONF_MIGRATED = "traslocate"

#: chiavi interne delle vecchie voci che non servono nelle sotto-voci
OLD_INTERNAL_KEYS = ("kind", "migrated_from", "legacy_domain", "migration_done")

#: dove stanno i controllori delle parti avviate (per id della sotto-voce)
DATA_KEY = f"{DOMAIN}_{KEY}"

__all__ = ["DOMAIN"]
