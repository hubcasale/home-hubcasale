"""Costanti del modulo Luci di Natale."""
KEY = "natale"
TITLE = "Luci di Natale"

STORAGE_VERSION = 1
STORAGE_KEY = "home_hubcasale.natale"

SIGNAL_UPDATE = "home_hubcasale_natale_update_{}"   # formato con l'id della voce di configurazione
TICK_SECONDS = 20
#: dopo un cambio, per quanto si aspetta una luce che in quel momento non era raggiungibile
RETRY_MINUTES = 15
