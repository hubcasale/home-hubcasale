"""Configurazione di Home Hubcasale: una sola voce; i moduli si scelgono nelle opzioni o dal pannello."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, ConfigSubentryFlow
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import CONF_MODULES, DOMAIN, TITLE
from . import modules, sensori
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

    Dopo il salvataggio la voce si ricarica: lo chiede ``_save_and_reload`` e lo fa l'ascoltatore degli aggiornamenti
    (Home Assistant non permette ascoltatore e ``OptionsFlowWithReload`` insieme)."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        energia = ENERGIA_KEY in (self.config_entry.options.get(CONF_MODULES) or [])
        return self.async_show_menu(
            step_id="init", menu_options=["modules", "sensori", *(["energia_meter", "energia_tariff", "energia_bill", "energia_alerts"] if energia else [])])

    # ---- sensori: quelli che le preferenze delle schede propongono
    _picked: dict[str, list[str]] | None = None

    async def async_step_sensori(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        options = self.config_entry.options
        listed = sensori.clean(options.get(sensori.KEY))
        if user_input is not None:
            self._picked = {**{kind: [] for kind in sensori.TYPES}, **sensori.clean(user_input)}
            return await self.async_step_sensori_conferma()
        shown = self._picked if self._picked is not None else listed
        schema = vol.Schema({vol.Optional(kind, default=shown.get(kind, [])): sensori.list_selector(self.hass, kind, (*listed.get(kind, ()), *shown.get(kind, ())))
                             for kind in sensori.TYPES})
        return self.async_show_form(step_id="sensori", data_schema=schema)

    async def async_step_sensori_conferma(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Se si tolgono sensori che qualche preferenza usa ancora, prima si dice dove."""
        options = self.config_entry.options
        gone = sensori.removed_in_use(self._picked or {}, sensori.clean(options.get(sensori.KEY)), sensori.uses(options, self.config_entry.subentries.values()))
        if not gone:
            return self._save_sensors()

        def name(entity: str) -> str:
            st = self.hass.states.get(entity)
            return f"{st.name} ({entity})" if st is not None else entity

        text = "\n".join(f"- **{name(entity)}**: {'; '.join(places)}" for entity, places in gone)
        return self.async_show_menu(step_id="sensori_conferma", menu_options=["sensori", "sensori_togli"], description_placeholders={"usati": text})

    async def async_step_sensori_togli(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        return self._save_sensors()

    def _save_sensors(self) -> ConfigFlowResult:
        """Non serve ricaricare: l'elenco lo leggono le finestre delle preferenze quando si aprono."""
        return self.async_create_entry(data={**self.config_entry.options, sensori.KEY: self._picked})

    async def async_step_modules(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self._save_and_reload({**self.config_entry.options, CONF_MODULES: user_input.get(CONF_MODULES, [])})
        if not modules.selectable_keys():
            return self.async_abort(reason="no_modules")
        return self.async_show_form(step_id="modules", data_schema=_modules_schema(self.config_entry.options.get(CONF_MODULES, [])))
