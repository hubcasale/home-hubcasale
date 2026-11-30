"""Configurazione di Home Hubcasale: una sola voce; i moduli si scelgono nelle opzioni o dal pannello."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, ConfigSubentryFlow
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import CONF_MODULES, DOMAIN, TITLE
from . import modules
from .modules.energia.const import KEY as ENERGIA_KEY, SUBENTRY_CONSUMER
from .modules.energia.flow import ConsumerFlow, EnergiaOptionsSteps
from .modules.riscaldamento.const import KEY as RISCALDAMENTO_KEY, KIND_STUFA, KIND_TERMOSTATO
from .modules.riscaldamento.flow import StufaFlow, TermostatoFlow


def _modules_schema(default: list[str]) -> vol.Schema:
    options = [selector.SelectOptionDict(value=info.key, label=info.name) for info in modules.catalog() if info.selectable]
    return vol.Schema(
        {
            vol.Optional(CONF_MODULES, default=[k for k in default if k in modules.selectable_keys()]): selector.SelectSelector(
                selector.SelectSelectorConfig(options=options, multiple=True, mode=selector.SelectSelectorMode.LIST)
            )
        }
    )


class HomeHubcasaleConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if user_input is not None or not modules.selectable_keys():
            chosen = (user_input or {}).get(CONF_MODULES, [])
            return self.async_create_entry(title=TITLE, data={}, options={CONF_MODULES: chosen})
        return self.async_show_form(step_id="user", data_schema=_modules_schema([]))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> HomeHubcasaleOptionsFlow:
        return HomeHubcasaleOptionsFlow()

    @classmethod
    @callback
    def async_get_supported_subentry_types(cls, config_entry: ConfigEntry) -> dict[str, type[ConfigSubentryFlow]]:
        """Sotto-voci dei moduli accesi: consumatori (Energia), stufe e termostati (Riscaldamento)."""
        on = config_entry.options.get(CONF_MODULES) or []
        types: dict[str, type[ConfigSubentryFlow]] = {}
        if ENERGIA_KEY in on:
            types[SUBENTRY_CONSUMER] = ConsumerFlow
        if RISCALDAMENTO_KEY in on:
            types[KIND_STUFA] = StufaFlow
            types[KIND_TERMOSTATO] = TermostatoFlow
        return types


class HomeHubcasaleOptionsFlow(EnergiaOptionsSteps):
    """Moduli accesi e, per i moduli che le hanno, le loro impostazioni (oggi: Energia).

    Dopo il salvataggio la voce si ricarica: lo chiede ``_request_reload`` e lo fa l'ascoltatore degli aggiornamenti
    (Home Assistant non permette ascoltatore e ``OptionsFlowWithReload`` insieme)."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if ENERGIA_KEY in (self.config_entry.options.get(CONF_MODULES) or []):
            return self.async_show_menu(step_id="init", menu_options=["modules", "energia_meter", "energia_tariff", "energia_bill", "energia_alerts"])
        return await self.async_step_modules()

    async def async_step_modules(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            self._request_reload()
            return self.async_create_entry(data={**self.config_entry.options, CONF_MODULES: user_input.get(CONF_MODULES, [])})
        if not modules.selectable_keys():
            return self.async_abort(reason="no_modules")
        return self.async_show_form(step_id="modules", data_schema=_modules_schema(self.config_entry.options.get(CONF_MODULES, [])))
