"""Costanti della parte «stufa a pellet»."""
from ..const import DOMAIN

CONF_NAME = "name"
CONF_POWER = "power_sensor"
CONF_SWITCH = "switch"      # interruttore che accende e spegne la stufa (per esempio lo Shelly sul contatto della scheda)
CONF_PLUG = "plug"          # interruttore della presa che alimenta la stufa: se ne mostra solo lo stato
CONF_ENERGY = "energy_sensor"

STORAGE_VERSION = 1

SIGNAL_UPDATE = f"{DOMAIN}_riscaldamento_update_{{}}"   # formato con l'id della voce di configurazione
TICK_SECONDS = 20
