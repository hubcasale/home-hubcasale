"""Costanti di Home Hubcasale."""
from __future__ import annotations

DOMAIN = "home_hubcasale"
TITLE = "Home Hubcasale"

# opzioni della voce di configurazione
CONF_MODULES = "modules"

# frontend: un solo percorso statico per tutti i file JS (caricatore, pannello, schede)
STATIC_URL = "/home_hubcasale_static"
FRONTEND_DIR = "frontend"
LOADER_FILE = "home-hubcasale.js"
PANEL_FILE = "panel.js"
PANEL_URL_PATH = "home-hubcasale"
PANEL_ELEMENT = "home-hubcasale-panel"

# stati di un modulo
STATUS_OFF = "spento"
STATUS_OK = "attivo"
STATUS_ERROR = "errore"
