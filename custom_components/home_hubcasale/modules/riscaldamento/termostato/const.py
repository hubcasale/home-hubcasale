"""Costanti della parte «termostato riscaldamento»."""
from ..const import DOMAIN

CONF_NAME = "name"
CONF_CLIMATE = "climate"        # il termostato da comandare (climate.*)
CONF_TEMP = "temperature_sensor"  # sensore di temperatura ambiente, se diverso da quello del termostato
CONF_AWAY = "away_entity"       # acceso quando nessuno è in casa
CONF_GUESTS = "guests_entity"   # acceso quando ci sono ospiti: niente abbassamento

STORAGE_VERSION = 1

SIGNAL_UPDATE = f"{DOMAIN}_riscaldamento_update_{{}}"   # formato con l'id della voce di configurazione
TICK_SECONDS = 20
ROOM_STARTUP_GRACE_SECONDS = 180   # dopo l'avvio di Home Assistant una nuova richiesta di calore dal sensore non parte (i sensori tornano uno alla volta)
