"""Prove dentro un Home Assistant vero (pytest-homeassistant-custom-component)."""
from __future__ import annotations

from unittest.mock import patch

import pytest

from homeassistant.components import frontend
from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.home_hubcasale.const import CONF_MODULES, DOMAIN, PANEL_URL_PATH, STATUS_ERROR, STATUS_OFF, STATUS_OK
from custom_components.home_hubcasale import loader_url
from custom_components.home_hubcasale.modules import Module, ModuleInfo, catalog
from custom_components.home_hubcasale.modules.sistema import SistemaModule

MODULI = "sensor.home_hubcasale_moduli_attivi"


class ProvaModule(Module):
    """Modulo di prova: un sensore con il valore 42."""

    platforms = (Platform.SENSOR,)

    async def async_setup_platform(self, platform, async_add_entities):
        async_add_entities([ProvaSensor(self.entry.entry_id, self.info.key)])


class ProvaSensor(SensorEntity):
    _attr_should_poll = False

    def __init__(self, entry_id: str, key: str) -> None:
        self._attr_unique_id = f"{entry_id}_{key}"
        self._attr_name = f"Prova {key}"
        self._attr_native_value = 42


class RottoAllAvvioModule(Module):
    platforms = (Platform.SENSOR,)

    async def async_setup(self):
        raise RuntimeError("sonda scollegata")


class RottoNelleEntitaModule(Module):
    platforms = (Platform.SENSOR,)

    async def async_setup_platform(self, platform, async_add_entities):
        raise ValueError("mappa dei registri vuota")


def test_catalog():
    cat = catalog()
    keys = [m.key for m in cat]
    assert keys[0] == "sistema" and len(keys) == len(set(keys))
    sistema = cat[0]
    assert sistema.always_on and sistema.available and not sistema.selectable
    by_key = {m.key: m for m in cat}
    assert by_key["schede"].selectable and by_key["luci"].selectable
    # i moduli non ancora portati dentro sono «in arrivo»: non disponibili né selezionabili
    portati = {"sistema", "schede", "luci", "natale", "elettrodomestici", "meteo", "stazione", "energia", "riscaldamento"}
    assert all(not m.available and not m.selectable for m in cat if m.key not in portati)


def _catalogo_prova():
    return (
        ModuleInfo("sistema", "Sistema", "mdi:home-heart", "", SistemaModule, always_on=True),
        ModuleInfo("prova", "Prova", "mdi:test-tube", "", ProvaModule),
        ModuleInfo("rotto_avvio", "Rotto all'avvio", "mdi:alert", "", RottoAllAvvioModule),
        ModuleInfo("rotto_entita", "Rotto nelle entità", "mdi:alert", "", RottoNelleEntitaModule),
        ModuleInfo("futuro", "Futuro", "mdi:clock", ""),
    )


@pytest.fixture
def catalogo_prova():
    with _catalogo(_catalogo_prova):
        yield


def _solo_sistema():
    return (ModuleInfo("sistema", "Sistema", "mdi:home-heart", "", SistemaModule, always_on=True),)


@pytest.fixture
def catalogo_solo_sistema():
    with _catalogo(_solo_sistema):
        yield


class _catalogo:
    """Sostituisce il catalogo dei moduli in tutti i punti che lo leggono."""

    def __init__(self, fn):
        self._patches = [
            patch("custom_components.home_hubcasale.hub.catalog", fn),
            patch("custom_components.home_hubcasale.modules.catalog", fn),
        ]

    def __enter__(self):
        for p in self._patches:
            p.start()

    def __exit__(self, *exc):
        for p in self._patches:
            p.stop()


async def _setup(hass: HomeAssistant, modules: list[str] | None = None) -> MockConfigEntry:
    hass.config.language = "it"
    entry = MockConfigEntry(domain=DOMAIN, title="Home Hubcasale", unique_id=DOMAIN, data={}, options={CONF_MODULES: modules or []})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_config_flow_creates_the_entry_with_only_the_system_module(hass: HomeAssistant, catalogo_solo_sistema):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Home Hubcasale"
    assert result["options"] == {CONF_MODULES: []}
    await hass.async_block_till_done()
    again = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert again["type"] is FlowResultType.ABORT


async def test_config_flow_asks_for_modules_when_there_are_some(hass: HomeAssistant, catalogo_prova):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_MODULES: ["prova"]})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["options"] == {CONF_MODULES: ["prova"]}


async def test_system_module_sensor_and_panel(hass: HomeAssistant):
    entry = await _setup(hass)
    assert entry.state is ConfigEntryState.LOADED
    state = hass.states.get(MODULI)
    assert state is not None and state.state == "1"
    assert state.attributes["moduli"] == {"sistema": STATUS_OK, "luci": STATUS_OFF, "natale": STATUS_OFF, "elettrodomestici": STATUS_OFF, "meteo": STATUS_OFF, "stazione": STATUS_OFF, "energia": STATUS_OFF, "riscaldamento": STATUS_OFF, "schede": STATUS_OFF}
    assert state.attributes["errori"] == {}
    assert er.async_get(hass).async_get(MODULI).unique_id == f"{entry.entry_id}_moduli_attivi"
    assert PANEL_URL_PATH in hass.data[frontend.DATA_PANELS]

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert PANEL_URL_PATH not in hass.data[frontend.DATA_PANELS]


async def test_a_broken_module_does_not_stop_the_others(hass: HomeAssistant, catalogo_prova):
    entry = await _setup(hass, ["prova", "rotto_avvio", "rotto_entita"])
    assert entry.state is ConfigEntryState.LOADED
    assert hass.states.get("sensor.prova_prova").state == "42"
    hub = entry.runtime_data
    status = {s.info.key: (s.status, s.error) for s in hub.states.values()}
    assert status["sistema"] == (STATUS_OK, None)
    assert status["prova"] == (STATUS_OK, None)
    assert status["rotto_avvio"] == (STATUS_ERROR, "RuntimeError: sonda scollegata")
    assert status["rotto_entita"] == (STATUS_ERROR, "ValueError: mappa dei registri vuota")
    assert status["futuro"] == (STATUS_OFF, None)
    attrs = hass.states.get(MODULI).attributes
    assert hass.states.get(MODULI).state == "2"
    assert set(attrs["errori"]) == {"rotto_avvio", "rotto_entita"}
    assert "futuro" not in attrs["moduli"]


async def _configura(hass: HomeAssistant, entry, passo: str):
    """Apre «Configura» e sceglie una voce del menu."""
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.MENU and result["menu_options"][:2] == ["modules", "sensori"]
    return await hass.config_entries.options.async_configure(result["flow_id"], {"next_step_id": passo})


async def test_options_flow(hass: HomeAssistant, catalogo_prova):
    entry = await _setup(hass)
    assert hass.states.get("sensor.prova_prova") is None
    result = await _configura(hass, entry, "modules")
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.options.async_configure(result["flow_id"], {CONF_MODULES: ["prova"]})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert entry.options[CONF_MODULES] == ["prova"]
    assert hass.states.get("sensor.prova_prova").state == "42"


async def test_options_flow_without_modules_to_choose(hass: HomeAssistant, catalogo_solo_sistema):
    entry = await _setup(hass)
    result = await _configura(hass, entry, "modules")
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "no_modules"


async def test_websocket_info_and_set_modules(hass: HomeAssistant, hass_ws_client, catalogo_prova):
    entry = await _setup(hass)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id({"type": f"{DOMAIN}/info"})
    msg = await client.receive_json()
    assert msg["success"]
    info = msg["result"]
    assert info["loaded"] and info["version"]
    by_key = {m["key"]: m for m in info["modules"]}
    assert by_key["sistema"]["always_on"] and by_key["sistema"]["status"] == STATUS_OK
    assert by_key["prova"]["selectable"] and not by_key["prova"]["enabled"]
    assert not by_key["futuro"]["available"]

    await client.send_json_auto_id({"type": f"{DOMAIN}/set_modules", "modules": ["prova"]})
    msg = await client.receive_json()
    assert msg["success"]
    by_key = {m["key"]: m for m in msg["result"]["modules"]}
    assert by_key["prova"]["enabled"] and by_key["prova"]["status"] == STATUS_OK
    assert entry.options[CONF_MODULES] == ["prova"]
    assert hass.states.get("sensor.prova_prova").state == "42"

    await client.send_json_auto_id({"type": f"{DOMAIN}/set_modules", "modules": ["futuro"]})
    msg = await client.receive_json()
    assert not msg["success"] and msg["error"]["code"] == "invalid_format"


def _extra_modules(hass: HomeAssistant) -> list[str]:
    return [u for u in hass.data[frontend.DATA_EXTRA_MODULE_URL].urls if "home_hubcasale_static" in u]


async def test_loader_carries_the_enabled_modules(hass: HomeAssistant):
    """Il caricatore delle schede dice quali moduli sono accesi; cambia quando si accende un modulo."""
    entry = await _setup(hass)
    version = hass.data[DOMAIN]["version"]
    assert _extra_modules(hass) == [loader_url(version, ["sistema"])]
    assert _extra_modules(hass)[0].endswith("&m=sistema")

    result = await _configura(hass, entry, "modules")
    result = await hass.config_entries.options.async_configure(result["flow_id"], {CONF_MODULES: ["schede"]})
    await hass.async_block_till_done()
    assert entry.runtime_data.states["schede"].status == STATUS_OK
    assert _extra_modules(hass) == [loader_url(version, ["sistema", "schede"])]

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert _extra_modules(hass) == []


async def test_schede_module_creates_no_entities(hass: HomeAssistant):
    entry = await _setup(hass, ["schede"])
    assert hass.states.get(MODULI).state == "2"
    assert hass.states.get(MODULI).attributes["moduli"] == {"sistema": STATUS_OK, "luci": STATUS_OFF, "natale": STATUS_OFF, "elettrodomestici": STATUS_OFF, "meteo": STATUS_OFF, "stazione": STATUS_OFF, "energia": STATUS_OFF, "riscaldamento": STATUS_OFF, "schede": STATUS_OK}
    entities = er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
    assert [e.entity_id for e in entities] == [MODULI]


async def test_external_module_row(hass: HomeAssistant, hass_ws_client):
    """La caldaia è un'integrazione esterna: il pannello ne mostra lo stato, non si accende da qui."""
    entry = await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/info"})
    caldaia = {m["key"]: m for m in (await client.receive_json())["result"]["modules"]}["caldaia"]
    assert caldaia["external"] == {"domain": "aguaiot_hubcasale", "installed": False, "title": None, "state": None, "disabled": False}
    assert not caldaia["selectable"]
    MockConfigEntry(domain="aguaiot_hubcasale", title="Nobis-Fi", data={}).add_to_hass(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/info"})
    caldaia = {m["key"]: m for m in (await client.receive_json())["result"]["modules"]}["caldaia"]
    assert caldaia["external"]["installed"] and caldaia["external"]["title"] == "Nobis-Fi"
    assert caldaia["external"]["state"] == "not_loaded"
    assert entry.state is ConfigEntryState.LOADED
