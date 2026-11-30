"""Costanti del modulo Luci (arriva dall'integrazione luci-timer)."""
KEY = "luci"
TITLE = "Timer luci"

CONF_ENABLED = "enabled"
CONF_LIGHTS = "lights"
#: id della vecchia voce luci_timer da cui sono arrivati entità, dispositivi e dati
CONF_MIGRATED_FROM = "migrated_from"

OLD_DOMAIN = "luci_timer"
STORAGE_VERSION = 1
STORAGE_KEY = "home_hubcasale.luci"

SIGNAL_UPDATE = "home_hubcasale_luci_update_{}"   # formato con l'id della voce di configurazione
TICK_SECONDS = 5
FLASH_PAUSE = 0.7
SUPPRESS_SECONDS = 4
SAVE_EVERY = 300

#: suffissi delle entità di ogni luce e chiavi di quelle generali (gli unique_id di luci-timer, senza l'id della voce)
LIGHT_SUFFIXES = ("stato", "scadenza", "durata", "attivo", "tenuta")
GENERAL_KEYS = ("in_corso", "generale")
