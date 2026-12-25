"""Servizi del modulo Riscaldamento, con i nomi di sempre (``impianto_riscaldamento.avvia_timer`` e ``annulla_timer``):
il timer del termostato usabile da script, automazioni e Assist.

Chiamano la stessa funzione della scheda (TermoController.start_timer), quindi valgono gli stessi limiti
(durata massima e temperature delle preferenze), l'annuncio vocale e il ritorno al programma o all'antigelo.
"""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse, callback
from homeassistant.exceptions import HomeAssistantError
import homeassistant.helpers.config_validation as cv

from homeassistant.helpers.service import async_set_service_schema

from .const import OLD_DOMAIN
from .termostato import _controller
from .termostato.controller import TermoController

SERVICE_AVVIA_TIMER = "avvia_timer"
SERVICE_ANNULLA_TIMER = "annulla_timer"
ATTR_ENTRY_ID = "entry_id"
ATTR_MINUTI = "minuti"
ATTR_TEMPERATURA = "temperatura"

SCHEMA_AVVIA_TIMER = vol.Schema(
    {
        vol.Optional(ATTR_ENTRY_ID): cv.string,
        vol.Required(ATTR_MINUTI): vol.All(vol.Coerce(int), vol.Range(min=0, max=24 * 60)),
        vol.Optional(ATTR_TEMPERATURA): vol.Coerce(float),
    }
)
SCHEMA_ANNULLA_TIMER = vol.Schema({vol.Optional(ATTR_ENTRY_ID): cv.string})


def _termostato(hass: HomeAssistant, call: ServiceCall) -> TermoController:
    c = _controller(hass, call.data.get(ATTR_ENTRY_ID))
    if c is None:
        raise HomeAssistantError("Nessun termostato configurato")
    return c


def _esito(c: TermoController) -> dict[str, Any]:
    return {
        "timer_fino_a": c.timer_until.isoformat() if c.timer_until else None,
        "temperatura": c.timer_temp,
        "modalita": c.mode,
        # una prenotazione che c'era e che questo comando ha tolto (inizio), così lo script vocale lo può dire
        "prenotazione_sostituita": c.timer_replaced,
    }


@callback
def async_register_services(hass: HomeAssistant) -> None:
    """Registra i servizi (all'avvio del modulo; ``async_remove_services`` li toglie quando si spegne)."""

    async def _avvia_timer(call: ServiceCall) -> ServiceResponse:
        c = _termostato(hass, call)
        c.start_timer(call.data[ATTR_MINUTI], call.data.get(ATTR_TEMPERATURA))
        return _esito(c)

    async def _annulla_timer(call: ServiceCall) -> ServiceResponse:
        c = _termostato(hass, call)
        c.start_timer(0)
        return _esito(c)

    hass.services.async_register(
        OLD_DOMAIN, SERVICE_AVVIA_TIMER, _avvia_timer, schema=SCHEMA_AVVIA_TIMER, supports_response=SupportsResponse.OPTIONAL
    )
    hass.services.async_register(
        OLD_DOMAIN, SERVICE_ANNULLA_TIMER, _annulla_timer, schema=SCHEMA_ANNULLA_TIMER, supports_response=SupportsResponse.OPTIONAL
    )

    async_set_service_schema(
        hass,
        OLD_DOMAIN,
        SERVICE_AVVIA_TIMER,
        {
            "name": "Avvia il timer del termostato",
            "description": "Scalda per i minuti indicati, poi torna al programma o all'antigelo (Home Hubcasale, modulo Riscaldamento).",
            "fields": {
                ATTR_MINUTI: {"name": "Minuti", "required": True, "selector": {"number": {"min": 0, "max": 1440, "unit_of_measurement": "min"}}},
                ATTR_TEMPERATURA: {"name": "Temperatura", "selector": {"number": {"min": 5, "max": 35, "step": 0.5, "unit_of_measurement": "°C"}}},
                ATTR_ENTRY_ID: {"name": "Termostato", "description": "Id del termostato (facoltativo: senza, il primo)."},
            },
        },
    )
    async_set_service_schema(
        hass,
        OLD_DOMAIN,
        SERVICE_ANNULLA_TIMER,
        {
            "name": "Annulla il timer del termostato",
            "description": "Ferma il timer e torna al programma o all'antigelo (Home Hubcasale, modulo Riscaldamento).",
            "fields": {ATTR_ENTRY_ID: {"name": "Termostato", "description": "Id del termostato (facoltativo: senza, il primo)."}},
        },
    )


@callback
def async_remove_services(hass: HomeAssistant) -> None:
    for service in (SERVICE_AVVIA_TIMER, SERVICE_ANNULLA_TIMER):
        hass.services.async_remove(OLD_DOMAIN, service)
