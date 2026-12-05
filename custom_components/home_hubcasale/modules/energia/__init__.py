"""Modulo «Energia»: energia e costo del contatore generale e di ogni consumatore, per periodo; tariffa a fasce,
bolletta stimata, report mensile e avviso di sovraccarico. Arriva dall'integrazione Consumi elettrici.

- impostazioni (contatore, tariffa, bolletta, avvisi) nelle opzioni della voce, chiave ``energia``, e si cambiano
  dalle opzioni di Home Hubcasale (Configura → Energia: ...);
- ogni consumatore è una sotto-voce «consumer» della voce di Home Hubcasale (Aggiungi consumatore);
- dati (registro dei consumi) nel file ``.storage/home_hubcasale.energia``;
- entità come prima, con gli stessi entity_id;
- servizi ``consumi_elettrici.import_history`` e ``consumi_elettrici.send_report`` ed eventi
  ``consumi_elettrici_report`` / ``consumi_elettrici_sovraccarico`` con i nomi di sempre;
- comandi ``home_hubcasale/energia/info|stats`` per la scheda ``consumi-elettrici-card``.
"""
from __future__ import annotations

import voluptuous as vol

from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.service import async_set_service_schema

from ...const import DOMAIN
from .. import Module
from .const import KEY, OLD_DOMAIN, SERVICE_IMPORT, SERVICE_REPORT
from .controller import ConsumiController
from .entities import SENSOR_SUFFIXES, add_binary_sensors, add_sensors

class EnergiaModule(Module):
    platforms = (Platform.BINARY_SENSOR, Platform.SENSOR)
    controller: ConsumiController

    async def async_setup(self) -> None:
        self.controller = ConsumiController(self.hass, self.entry, self.options)
        await self.controller.async_start()
        _register_services(self.hass, self.controller)

    async def async_setup_platform(self, platform: Platform, async_add_entities: AddEntitiesCallback) -> None:
        if platform == Platform.SENSOR:
            add_sensors(self.controller, async_add_entities)  # type: ignore[arg-type]
        elif platform == Platform.BINARY_SENSOR:
            add_binary_sensors(self.controller, async_add_entities)  # type: ignore[arg-type]

    async def async_unload(self) -> None:
        for service in (SERVICE_IMPORT, SERVICE_REPORT):
            self.hass.services.async_remove(OLD_DOMAIN, service)
        if getattr(self, "controller", None) is not None:
            await self.controller.async_stop()

    def entities_of(self, key: str) -> dict[str, str]:
        """entity_id dei sensori di energia e costo di una sorgente, per la scheda."""
        from .entities import unique_id

        reg = er.async_get(self.hass)
        out: dict[str, str] = {}
        for suffix in SENSOR_SUFFIXES:
            if eid := reg.async_get_entity_id("sensor", DOMAIN, unique_id(self.controller, key, suffix)):
                out[suffix] = eid
        return out


# ---------------------------------------------------------------------- servizi (nomi di Consumi elettrici)
def _register_services(hass: HomeAssistant, controller: ConsumiController) -> None:
    async def _import(call: ServiceCall) -> ServiceResponse:
        written = await controller.async_import(call.data.get("days"))
        return {"days_written": {controller.sources[k].name: n for k, n in written.items() if k in controller.sources}}

    async def _report(call: ServiceCall) -> ServiceResponse:
        if controller is None:
            raise ServiceValidationError("Il modulo Energia non è acceso")
        return await controller.async_send_report(call.data.get("period", "last_month"))

    hass.services.async_register(
        OLD_DOMAIN,
        SERVICE_IMPORT,
        _import,
        vol.Schema({vol.Optional("days"): vol.All(vol.Coerce(int), vol.Range(min=1, max=800))}),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        OLD_DOMAIN,
        SERVICE_REPORT,
        _report,
        vol.Schema({vol.Optional("period", default="last_month"): vol.In(["last_month", "month"])}),
        supports_response=SupportsResponse.OPTIONAL,
    )
    async_set_service_schema(
        hass,
        OLD_DOMAIN,
        SERVICE_IMPORT,
        {
            "name": "Importa lo storico",
            "description": "Riempie il registro dei consumi con le statistiche già registrate dai sensori (Home Hubcasale, modulo Energia).",
            "fields": {"days": {"name": "Giorni", "example": 30, "selector": {"number": {"min": 1, "max": 800, "mode": "box"}}}},
        },
    )
    async_set_service_schema(
        hass,
        OLD_DOMAIN,
        SERVICE_REPORT,
        {
            "name": "Invia il report",
            "description": "Invia ora il report dei consumi ai destinatari scelti (Home Hubcasale, modulo Energia).",
            "fields": {
                "period": {
                    "name": "Periodo",
                    "default": "last_month",
                    "selector": {"select": {"options": [{"value": "last_month", "label": "Mese scorso"}, {"value": "month", "label": "Mese in corso"}]}},
                }
            },
        },
    )


__all__ = ["KEY", "EnergiaModule"]
