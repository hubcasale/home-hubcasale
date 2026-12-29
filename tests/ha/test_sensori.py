"""L'elenco dei sensori: primo riempimento, pagina di «Configura», rinomine, e quello che ne vedono schede e flussi."""
import json
from pathlib import Path

import pytest
from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType, InvalidData
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.home_hubcasale import sensori
from custom_components.home_hubcasale.const import CONF_MODULES, DOMAIN

T, S, U = "termo01", "stufa01", "cons01"
OPZIONI = {
    CONF_MODULES: ["riscaldamento"],
    "riscaldamento": {
        "parti": {T: {"rooms": [{"name": "Cucina", "entity": "sensor.t_cucina", "weight": 1, "window": "binary_sensor.f_cucina", "plug": "sensor.stufetta_w"},
                                {"name": "Bagno", "entity": "sensor.t_bagno", "weight": 0}], "boiler_program_switch": "switch.crono"}, S: {}},
        "casa": {"windows": [{"entity": "binary_sensor.f_cucina", "room": "sensor.t_cucina"}, {"entity": "binary_sensor.f_studio", "room": ""}],
                 "outdoor": "sensor.fuori", "people": ["person.anna"], "wifi": {"person.anna": "device_tracker.w_anna"}},
    },
    "energia": {"meter_power": ["sensor.casa_w"], "meter_energy": ["sensor.casa_kwh"]},
    "elettrodomestici": {"appliances": [
        {"id": "l", "type": "lavatrice", "name": "Lavatrice", "entity": "sensor.lav_w", "energy_entity": "sensor.lav_kwh"},
        {"id": "u", "type": "umidostato", "name": "Bagno", "entity": "sensor.umidita", "temp_entity": "sensor.t_bagno", "fan_entity": "switch.ventola", "light_entity": "binary_sensor.luce"},
        {"id": "r", "type": "aspirapolvere", "name": "Robot", "entity": "vacuum.robot"}]},
    "luci": {"lights": [{"entity": "light.scala", "name": "Scala", "motions": ["binary_sensor.pir", "binary_sensor.f_studio"]}, {"entity": "light.x", "motion": "binary_sensor.pir2"}, {"entity": "light.y", "motions": ["input_boolean.presenza"]}, "rotto"]},
}
ATTESO = {
    "window": ["binary_sensor.f_cucina", "binary_sensor.f_studio"],
    "motion": ["binary_sensor.luce", "binary_sensor.pir", "binary_sensor.f_studio", "binary_sensor.pir2", "input_boolean.presenza"],
    "temperature": ["sensor.t_cucina", "sensor.t_bagno", "sensor.fuori"],
    "humidity": ["sensor.umidita"],
    "power": ["sensor.stufetta_w", "sensor.stufa_w", "sensor.lineaw", "sensor.casa_w", "sensor.lav_w"],
    "energy": ["sensor.casa_kwh", "sensor.lav_kwh"],
    "switch": ["switch.crono", "switch.stufa", "switch.ventola"],
    "phone": ["device_tracker.w_anna"],
}


async def _avvia(hass: HomeAssistant, options=None):
    hass.states.async_set("climate.t", "heat", {"temperature": 20, "current_temperature": 19, "hvac_modes": ["off", "heat"]})
    entry = MockConfigEntry(domain=DOMAIN, title="Home Hubcasale", unique_id=DOMAIN, data={}, options=options or OPZIONI, subentries_data=[
        ConfigSubentryData(data={"climate": "climate.t"}, subentry_id=T, subentry_type="termostato", title="Termostato", unique_id=None),
        ConfigSubentryData(data={"power_sensor": "sensor.stufa_w", "switch": "switch.stufa"}, subentry_id=S, subentry_type="stufa", title="Stufa", unique_id=None),
        ConfigSubentryData(data={"name": "Linea", "power_entity": "sensor.lineaw", "energy_entity": ""}, subentry_id=U, subentry_type="consumer", title="Linea", unique_id=None)])
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _pagina(hass: HomeAssistant, entry):
    menu = await hass.config_entries.options.async_init(entry.entry_id)
    return await hass.config_entries.options.async_configure(menu["flow_id"], {"next_step_id": "sensori"})


async def test_primo_riempimento_dai_sensori_in_uso(hass: HomeAssistant) -> None:
    entry = await _avvia(hass)
    assert {k: sorted(v) for k, v in entry.options[sensori.KEY].items()} == {k: sorted(v) for k, v in ATTESO.items()}
    assert entry.options["riscaldamento"]["casa"] == OPZIONI["riscaldamento"]["casa"]        # le scelte non cambiano


async def test_elenco_svuotato_resta_vuoto_e_un_tipo_nuovo_si_riempie(hass: HomeAssistant) -> None:
    entry = await _avvia(hass, {**OPZIONI, sensori.KEY: {k: [] for k in sensori.TYPES if k != "power"}})
    assert entry.options[sensori.KEY]["window"] == [] and sorted(entry.options[sensori.KEY]["power"]) == sorted(ATTESO["power"])


async def test_pagina_aggiunge_senza_ricaricare(hass: HomeAssistant, hass_ws_client) -> None:
    entry = await _avvia(hass)
    hub = entry.runtime_data
    form = await _pagina(hass, entry)
    assert form["type"] is FlowResultType.FORM and set(form["data_schema"].schema) == set(sensori.TYPES)
    nuovo = {**entry.options[sensori.KEY], "temperature": [*ATTESO["temperature"], "sensor.nuovo"]}
    done = await hass.config_entries.options.async_configure(form["flow_id"], nuovo)
    await hass.async_block_till_done()
    assert done["type"] is FlowResultType.CREATE_ENTRY and entry.runtime_data is hub
    assert entry.options[sensori.KEY]["temperature"][-1] == "sensor.nuovo" and entry.options["energia"] == OPZIONI["energia"]
    ws = await hass_ws_client(hass)
    await ws.send_json_auto_id({"type": "home_hubcasale/info"})
    assert (await ws.receive_json())["result"]["sensori"]["temperature"][-1] == "sensor.nuovo"


async def test_togliere_un_sensore_in_uso_avvisa(hass: HomeAssistant) -> None:
    entry = await _avvia(hass)
    hass.states.async_set("sensor.t_bagno", "20", {"friendly_name": "Temperatura bagno"})
    form = await _pagina(hass, entry)
    prima = entry.options[sensori.KEY]
    senza = {**prima, "temperature": ["sensor.fuori", "sensor.t_cucina"], "phone": prima["phone"]}
    avviso = await hass.config_entries.options.async_configure(form["flow_id"], senza)
    assert avviso["type"] is FlowResultType.MENU and avviso["step_id"] == "sensori_conferma"
    testo = avviso["description_placeholders"]["usati"]
    assert "Temperatura bagno (sensor.t_bagno)" in testo and "Termostato: stanza Bagno" in testo and "Elettrodomestici: Bagno" in testo and "t_cucina" not in testo
    # torna indietro: la modifica fatta è ancora lì
    ancora = await hass.config_entries.options.async_configure(form["flow_id"], {"next_step_id": "sensori"})
    assert next(k.default() for k in ancora["data_schema"].schema if k == "temperature") == ["sensor.fuori", "sensor.t_cucina"] and entry.options[sensori.KEY] == prima
    await hass.config_entries.options.async_configure(form["flow_id"], senza)
    fatto = await hass.config_entries.options.async_configure(form["flow_id"], {"next_step_id": "sensori_togli"})
    assert fatto["type"] is FlowResultType.CREATE_ENTRY
    assert "sensor.t_bagno" not in entry.options[sensori.KEY]["temperature"]
    assert entry.options["riscaldamento"]["parti"][T]["rooms"][1]["entity"] == "sensor.t_bagno"      # la stanza resta e funziona


async def test_finestra_tolta_da_un_elenco_ma_non_dall_altro(hass: HomeAssistant) -> None:
    entry = await _avvia(hass)
    prima = entry.options[sensori.KEY]
    form = await _pagina(hass, entry)
    avviso = await hass.config_entries.options.async_configure(form["flow_id"], {**prima, "window": ["binary_sensor.f_cucina"]})
    assert "f_studio" in avviso["description_placeholders"]["usati"]              # fra le finestre non si propone più
    form = await _pagina(hass, entry)
    done = await hass.config_entries.options.async_configure(form["flow_id"], {**prima, "motion": [x for x in prima["motion"] if x != "binary_sensor.f_studio"]})
    assert done["type"] is FlowResultType.CREATE_ENTRY                            # le luci propongono anche le finestre


async def test_svuotare_un_elenco_non_avvisa(hass: HomeAssistant) -> None:
    entry = await _avvia(hass)
    form = await _pagina(hass, entry)
    done = await hass.config_entries.options.async_configure(form["flow_id"], {**entry.options[sensori.KEY], "temperature": []})
    assert done["type"] is FlowResultType.CREATE_ENTRY and entry.options[sensori.KEY]["temperature"] == []


async def test_moduli_salvati_uguali_non_lasciano_una_ricarica_in_sospeso(hass: HomeAssistant) -> None:
    entry = await _avvia(hass)
    hub = entry.runtime_data
    menu = await hass.config_entries.options.async_init(entry.entry_id)
    form = await hass.config_entries.options.async_configure(menu["flow_id"], {"next_step_id": "modules"})
    await hass.config_entries.options.async_configure(form["flow_id"], {CONF_MODULES: ["riscaldamento"]})
    form = await _pagina(hass, entry)
    await hass.config_entries.options.async_configure(form["flow_id"], {**entry.options[sensori.KEY], "humidity": ["sensor.umidita", "sensor.umidita2"]})
    await hass.async_block_till_done()
    assert entry.runtime_data is hub


async def test_ospiti_con_un_interruttore_passano_dal_flusso(hass: HomeAssistant) -> None:
    entry = await _avvia(hass)
    flow = await entry.start_subentry_reconfigure_flow(hass, T)
    ok = await hass.config_entries.subentries.async_configure(flow["flow_id"], {"climate": "climate.t", "guests_entity": "switch.ospiti"})
    assert ok["type"] is FlowResultType.ABORT and entry.subentries[T].data["guests_entity"] == "switch.ospiti"


async def test_rinomina_segue(hass: HomeAssistant) -> None:
    entry = await _avvia(hass)
    reg = er.async_get(hass)
    old = reg.async_get_or_create("sensor", "prova", "x", suggested_object_id="t_bagno").entity_id
    assert old == "sensor.t_bagno"
    reg.async_update_entity(old, new_entity_id="sensor.t_bagno_blu")
    await hass.async_block_till_done()
    assert "sensor.t_bagno_blu" in entry.options[sensori.KEY]["temperature"] and "sensor.t_bagno" not in entry.options[sensori.KEY]["temperature"]


async def test_i_flussi_propongono_l_elenco_e_la_scelta_di_adesso(hass: HomeAssistant) -> None:
    entry = await _avvia(hass, {**OPZIONI, sensori.KEY: {**ATTESO, "power": ["sensor.altra_w"], "switch": []}})
    flow = await entry.start_subentry_reconfigure_flow(hass, S)
    bad = {"power_sensor": "sensor.casa_w"}
    with pytest.raises(InvalidData):
        await hass.config_entries.subentries.async_configure(flow["flow_id"], bad)
    ok = await hass.config_entries.subentries.async_configure(flow["flow_id"], {"power_sensor": "sensor.stufa_w", "switch": "switch.qualunque"})
    assert ok["type"] is FlowResultType.ABORT and entry.subentries[S].data["switch"] == "switch.qualunque"


async def test_preferenze_impianto_mostrano_solo_l_elenco(hass: HomeAssistant) -> None:
    from custom_components.home_hubcasale.modules.riscaldamento.casa.controller import DATA_CASA
    for e in ("f_cucina", "f_studio", "auto_porta"):
        hass.states.async_set(f"binary_sensor.{e}", "off", {"device_class": "window"})
    for e in ("w_anna", "w_pc"):
        hass.states.async_set(f"device_tracker.{e}", "home", {"source_type": "router"})
    entry = await _avvia(hass)
    info = hass.data[DATA_CASA].info()
    assert {f["entity"] for f in info["finestre"]} == {"binary_sensor.f_cucina", "binary_sensor.f_studio"}
    assert [r["entity"] for r in info["router"]] == ["device_tracker.w_anna"]
    hass.config_entries.async_update_entry(entry, options={**entry.options, sensori.KEY: {k: [] for k in sensori.TYPES}})
    info = hass.data[DATA_CASA].info()
    assert len(info["finestre"]) == 3 and len(info["router"]) == 2


def test_dati_rotti_e_testi_completi() -> None:
    assert sensori.clean({"window": ["binary_sensor.a", "binary_sensor.a", 3, "sensor.x", "binary_sensor"], "boh": ["x"], "power": "sensor.a"}) == {"window": ["binary_sensor.a"]}
    assert sensori.uses({"riscaldamento": {"parti": [], "casa": {"wifi": [], "windows": "x"}}, "energia": None, "luci": {"lights": {}}}, []) == []
    base = Path(sensori.__file__).parent
    for f in ("strings.json", "translations/en.json", "translations/it.json"):
        step = json.loads((base / f).read_text())["options"]["step"]
        assert set(step["sensori"]["data"]) == set(sensori.TYPES) and "{usati}" in step["sensori_conferma"]["description"]
