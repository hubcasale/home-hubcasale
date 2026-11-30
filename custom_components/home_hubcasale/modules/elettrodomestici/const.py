"""Costanti del modulo Elettrodomestici (arriva dall'integrazione elettrodomestici)."""
KEY = "elettrodomestici"
TITLE = "Elettrodomestici"
OLD_DOMAIN = "elettrodomestici"

CONF_APPLIANCES = "appliances"
CONF_PRICE = "price_kwh"
CONF_PRICE_ENTITY = "price_entity"
CONF_NOTIFY = "notify_services"
DEFAULT_PRICE = 0.30

STORAGE_VERSION = 1
STORAGE_KEY = "home_hubcasale.elettrodomestici"

SIGNAL_UPDATE = "home_hubcasale_elettrodomestici_update_{}"   # formato con l'id della voce di configurazione
TICK_SECONDS = 10
SAVE_EVERY = 300
MAX_GAP = 600                             # secondi: oltre, l'intervallo senza letture non si integra (Home Assistant fermo)

# nomi degli eventi di sempre: le automazioni li ascoltano
EVENT_FINISHED = "elettrodomestici_ciclo_terminato"
EVENT_ALERT = "elettrodomestici_avviso"
EVENT_HUMIDISTAT = "elettrodomestici_umidostato"

# (suffisso dell'unique_id, dominio) delle entità di ogni elettrodomestico
APPLIANCE_ENTITIES = (
    ("stato", "sensor"), ("oggi_energia", "sensor"), ("oggi_costo", "sensor"), ("oggi_cicli", "sensor"), ("manutenzione", "sensor"),
    ("in_funzione", "binary_sensor"), ("svuotata", "button"), ("manutenzione_fatta", "button"),
)
