"""Configurazione di Home Hubcasale: una sola voce; i moduli si scelgono nelle opzioni o dal pannello."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlowWithReload
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import CONF_MODULES, DOMAIN, TITLE
from . import modules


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


class HomeHubcasaleOptionsFlow(OptionsFlowWithReload):
    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data={**self.config_entry.options, CONF_MODULES: user_input.get(CONF_MODULES, [])})
        if not modules.selectable_keys():
            return self.async_abort(reason="no_modules")
        return self.async_show_form(step_id="init", data_schema=_modules_schema(self.config_entry.options.get(CONF_MODULES, [])))
