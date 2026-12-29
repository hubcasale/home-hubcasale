"""Sotto-voci del modulo Riscaldamento: «Aggiungi stufa» e «Aggiungi termostato» nella pagina di Home Hubcasale.

Si scelgono le entità collegate (e con «Riconfigura» si cambiano). Le preferenze stanno nelle schede.
"""
from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigSubentryFlow, SubentryFlowResult

from .stufa import config_flow as stufa_flow
from .stufa.const import CONF_NAME as STUFA_NAME
from .termostato import config_flow as termo_flow
from .termostato.const import CONF_NAME as TERMO_NAME


def _clean(user_input: dict[str, Any], name_key: str) -> dict[str, Any]:
    return {k: v for k, v in user_input.items() if k != name_key and v not in (None, "")}


class _PartFlow(ConfigSubentryFlow):
    _flow = stufa_flow
    _name_key = STUFA_NAME

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        if user_input is not None:
            return self.async_create_entry(title=user_input[self._name_key], data=_clean(user_input, self._name_key))
        return self.async_show_form(step_id="user", data_schema=self._flow.source_schema(self._get_entry().options, with_name=True))

    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        sub = self._get_reconfigure_subentry()
        if user_input is not None:
            return self.async_update_and_abort(self._get_entry(), sub, data=_clean(user_input, self._name_key))
        schema = self._flow.source_schema(self._get_entry().options, dict(sub.data))
        return self.async_show_form(step_id="reconfigure", data_schema=self.add_suggested_values_to_schema(schema, dict(sub.data)))


class StufaFlow(_PartFlow):
    _flow = stufa_flow
    _name_key = STUFA_NAME


class TermostatoFlow(_PartFlow):
    _flow = termo_flow
    _name_key = TERMO_NAME
