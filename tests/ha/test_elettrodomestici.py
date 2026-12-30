"""Modulo Elettrodomestici: le prove dell'integrazione elettrodomestici, adattate a Home Hubcasale."""
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed, async_mock_service

from custom_components.home_hubcasale.const import DOMAIN
from custom_components.home_hubcasale.modules.elettrodomestici.const import EVENT_FINISHED

LAV = "sensor.presa_lavatrice_potenza"
LAV_E = "sensor.presa_lavatrice_energia"
FRI = "sensor.presa_frigo_potenza"
ROME = ZoneInfo("Europe/Rome")
T0 = datetime(2030, 10, 21, 20, 0, tzinfo=ROME)

APPLIANCES = [
    {"type": "lavatrice", "name": "Lavatrice", "entity": LAV, "energy_entity": LAV_E},
    {"type": "frigorifero", "name": "Frigorifero", "entity": FRI},
]


async def _setup(hass: HomeAssistant, appliances=None, **options) -> MockConfigEntry:
    hass.states.async_set(LAV, "2", {"unit_of_measurement": "W"})
    hass.states.async_set(LAV_E, "10.000", {"unit_of_measurement": "kWh"})
    hass.states.async_set(FRI, "3", {"unit_of_measurement": "W"})
    entry = MockConfigEntry(
        domain=DOMAIN, title="Home Hubcasale", data={}, unique_id=DOMAIN,
        options={
            "modules": ["elettrodomestici"],
            "elettrodomestici": {"appliances": appliances if appliances is not None else APPLIANCES, "price_kwh": 0.5, "notify_services": [], **options},
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _ctl(entry):
    return entry.runtime_data.module("elettrodomestici").controller


def _eid(hass: HomeAssistant, entry, domain: str, key: str, suffix: str) -> str:
    eid = er.async_get(hass).async_get_entity_id(domain, DOMAIN, f"{entry.entry_id}_elettrodomestici_{key}_{suffix}")
    assert eid, (domain, key, suffix)
    return eid


async def _tick(hass: HomeAssistant, freezer, when: datetime) -> None:
    freezer.move_to(when)
    async_fire_time_changed(hass, when)
    await hass.async_block_till_done()


async def _run_cycle(hass: HomeAssistant, freezer, start: datetime, minutes=40) -> datetime:
    """Una lavatrice che lavora per `minutes` minuti: 500 W, con il contatore di energia che sale."""
    await hass.config.async_set_time_zone("Europe/Rome")
    freezer.move_to(start)
    hass.states.async_set(LAV, "500", {"unit_of_measurement": "W"})
    await hass.async_block_till_done()
    t = start
    energy = 10.0
    for i in range(minutes):
        t += timedelta(minutes=1)
        energy += 0.01
        hass.states.async_set(LAV_E, f"{energy:.3f}", {"unit_of_measurement": "kWh"})
        await _tick(hass, freezer, t)
    return t


async def test_entities_are_created(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    assert hass.states.get(_eid(hass, entry, "sensor", "lavatrice", "stato")).state == "spento"
    assert hass.states.get(_eid(hass, entry, "binary_sensor", "lavatrice", "in_funzione")).state == "off"
    assert hass.states.get(_eid(hass, entry, "sensor", "frigorifero", "oggi_cicli")).state == "0"
    assert er.async_get(hass).async_get_entity_id("button", DOMAIN, f"{entry.entry_id}_elettrodomestici_frigorifero_svuotata") is None   # il frigo non "termina"
    assert er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_elettrodomestici_frigorifero_manutenzione") is None


async def test_full_cycle_counts_energy_cost_and_fires_event(hass: HomeAssistant, freezer) -> None:
    entry = await _setup(hass, notify_services=[])
    fired = []
    hass.bus.async_listen(EVENT_FINISHED, lambda e: fired.append(e.data))
    stato = _eid(hass, entry, "sensor", "lavatrice", "stato")
    t = await _run_cycle(hass, freezer, T0)
    assert hass.states.get(stato).state == "in_funzione"
    assert hass.states.get(stato).attributes["energia_ciclo"] > 0.3
    hass.states.async_set(LAV, "2", {"unit_of_measurement": "W"})
    await hass.async_block_till_done()
    await _tick(hass, freezer, t + timedelta(minutes=10))
    assert hass.states.get(stato).state == "terminato"
    assert hass.states.get(stato).attributes["fase"] == "Da svuotare"
    assert len(fired) == 1 and fired[0]["name"] == "Lavatrice" and fired[0]["energy_kwh"] > 0.3
    assert hass.states.get(_eid(hass, entry, "sensor", "lavatrice", "oggi_cicli")).state == "1"
    kwh = float(hass.states.get(_eid(hass, entry, "sensor", "lavatrice", "oggi_energia")).state)
    eur = float(hass.states.get(_eid(hass, entry, "sensor", "lavatrice", "oggi_costo")).state)
    assert 0.35 < kwh < 0.5 and abs(eur - kwh * 0.5) < 0.01
    await hass.services.async_call("button", "press", {"entity_id": _eid(hass, entry, "button", "lavatrice", "svuotata")}, blocking=True)
    assert hass.states.get(stato).state == "spento"


async def test_notify_service_is_called_at_the_end(hass: HomeAssistant, freezer) -> None:
    calls = []

    async def _notify(call):
        calls.append(dict(call.data))

    hass.services.async_register("notify", "casa", _notify)
    entry = await _setup(hass, notify_services=["notify.casa"])
    t = await _run_cycle(hass, freezer, T0)
    hass.states.async_set(LAV, "2", {"unit_of_measurement": "W"})
    await hass.async_block_till_done()
    await _tick(hass, freezer, t + timedelta(minutes=10))
    assert len(calls) == 1 and "Lavatrice" in calls[0]["title"] and "kWh" in calls[0]["message"]
    del entry


async def test_without_energy_sensor_power_is_integrated(hass: HomeAssistant, freezer) -> None:
    await hass.config.async_set_time_zone("Europe/Rome")
    freezer.move_to(T0)
    entry = await _setup(hass)
    hass.states.async_set(FRI, "100", {"unit_of_measurement": "W"})
    await hass.async_block_till_done()
    for i in range(1, 13):                                          # un'ora, a passi di 5 minuti (come i controlli periodici)
        await _tick(hass, freezer, T0 + timedelta(minutes=5 * i))
    hass.states.async_set(FRI, "3", {"unit_of_measurement": "W"})
    await hass.async_block_till_done()
    kwh = float(hass.states.get(_eid(hass, entry, "sensor", "frigorifero", "oggi_energia")).state)
    assert 0.09 < kwh < 0.12


async def test_kilowatt_and_unavailable_readings(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    stato = _eid(hass, entry, "sensor", "frigorifero", "stato")
    hass.states.async_set(FRI, "unavailable")
    await hass.async_block_till_done()
    assert hass.states.get(stato).state == "non_disponibile"
    hass.states.async_set(FRI, "0.003", {"unit_of_measurement": "kW"})
    await hass.async_block_till_done()
    assert hass.states.get(stato).state == "spento"


async def test_state_survives_reload(hass: HomeAssistant, freezer) -> None:
    entry = await _setup(hass)
    await _run_cycle(hass, freezer, T0, minutes=5)
    started = _ctl(entry).machines["lavatrice"].started
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    m = _ctl(entry).machines["lavatrice"]
    assert m.running and m.started == started
    assert _ctl(entry).days["lavatrice"]


async def test_websocket_info_update_action_stats(hass: HomeAssistant, hass_ws_client) -> None:
    entry = await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "home_hubcasale/elettrodomestici/info"})
    res = await client.receive_json()
    assert res["success"]
    r = res["result"]
    assert [a["key"] for a in r["appliances"]] == ["lavatrice", "frigorifero"]
    assert r["appliances"][0]["entities"]["stato"].startswith("sensor.")
    assert r["appliances"][0]["entities"]["svuotata"].startswith("button.")
    assert set(r["types"]) == {"lavatrice", "lavastoviglie", "asciugatrice", "forno", "frigorifero", "microonde", "friggitrice", "aspirapolvere", "umidostato"}

    new = APPLIANCES[:1] + [
        {"type": "forno", "name": "Forno", "entity": "sensor.presa_forno_potenza"},
        {"type": "tostapane", "name": "Tostapane", "entity": "sensor.x"},
        {"type": "forno", "name": "Forno doppio", "entity": "sensor.presa_forno_potenza"},
    ]
    await client.send_json({"id": 2, "type": "home_hubcasale/elettrodomestici/update", "appliances": new, "price_kwh": 0.21, "notify_services": ["notify.casa", "light.no"]})
    res = await client.receive_json()
    assert res["success"] and [a["id"] for a in res["result"]["appliances"]] == ["lavatrice", "forno"]
    assert res["result"]["notify_services"] == ["notify.casa"] and res["result"]["price_kwh"] == 0.21
    await hass.async_block_till_done()
    reg = er.async_get(hass)
    assert reg.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_elettrodomestici_forno_stato")
    assert reg.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_elettrodomestici_frigorifero_stato") is None   # tolto dall'elenco

    await client.send_json({"id": 3, "type": "home_hubcasale/elettrodomestici/stats"})
    res = await client.receive_json()
    assert res["success"] and set(res["result"]) == {"lavatrice", "forno"}
    assert res["result"]["lavatrice"]["periods"]["oggi"]["cycles"] == 0 and len(res["result"]["lavatrice"]["series"]) == 90
    await client.send_json({"id": 4, "type": "home_hubcasale/elettrodomestici/action", "key": "lavatrice", "action": "acknowledge"})
    assert (await client.receive_json())["result"]["ok"] is False
    await client.send_json({"id": 5, "type": "home_hubcasale/elettrodomestici/action", "key": "lavatrice", "action": "reset_maintenance"})
    assert (await client.receive_json())["result"]["ok"] is True
    await client.send_json({"id": 6, "type": "home_hubcasale/elettrodomestici/action", "key": "lavatrice", "action": "boh"})
    assert not (await client.receive_json())["success"]


async def test_threshold_change_applies_without_reload(hass: HomeAssistant, hass_ws_client) -> None:
    entry = await _setup(hass)
    client = await hass_ws_client(hass)
    changed = [{**APPLIANCES[0], "start_w": 40, "stop_w": 9}, APPLIANCES[1]]
    first = _ctl(entry)
    await client.send_json({"id": 1, "type": "home_hubcasale/elettrodomestici/update", "appliances": changed})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert _ctl(entry) is first
    assert first.machines["lavatrice"].cfg.start_w == 40


async def test_stored_baseline_and_imported_days_still_count(hass: HomeAssistant, hass_storage) -> None:
    """Lo storico importato a suo tempo dal vecchio pacchetto resta: i giorni salvati e i cicli «di prima» nel totale."""
    from homeassistant.util import dt as dt_util

    from custom_components.home_hubcasale.modules.elettrodomestici.const import STORAGE_KEY

    await hass.config.async_set_time_zone("Europe/Rome")
    ieri = (dt_util.now() - timedelta(days=1)).date().isoformat()
    hass_storage[STORAGE_KEY] = {
        "version": 1, "key": STORAGE_KEY,
        "data": {
            "days": {"lavatrice": {ieri: {"kwh": 0.8, "eur": 0.16, "cycles": 2, "sec": 7200, "imp": 1}}},
            "maint": {"lavatrice": 45},
            "baseline": {"lavatrice": 43},
        },
    }
    entry = await _setup(hass)
    ctl = _ctl(entry)
    assert ctl.baseline == {"lavatrice": 43, "frigorifero": 0} and ctl.maint["lavatrice"] == 45
    periods = ctl.stats("lavatrice")["lavatrice"]["periods"]
    assert periods["totale"]["cycles"] == 2 + 43                           # quelli dei giorni + quelli di prima del recorder
    assert periods["ieri"]["cycles"] == 2 and periods["ieri"]["sec"] == 7200 and abs(periods["ieri"]["kwh"] - 0.8) < 1e-6
    assert ctl.stats("frigorifero")["frigorifero"]["periods"]["totale"]["cycles"] == 0

    await hass.config_entries.async_unload(entry.entry_id)                 # allo spegnimento si salva: la base resta nel file
    await hass.async_block_till_done()
    assert hass_storage[STORAGE_KEY]["data"]["baseline"]["lavatrice"] == 43


async def test_manufacturer_device_is_discovered_and_resolved(hass: HomeAssistant, hass_ws_client) -> None:
    from homeassistant.helpers import device_registry as dr

    other = MockConfigEntry(domain="electrolux", title="Electrolux")
    other.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=other.entry_id, identifiers={("electrolux", "asc")}, name="Asciugatrice")
    reg = er.async_get(hass)
    for key, domain in (("appliancestate", "sensor"), ("timetoend", "sensor"), ("doorstate", "binary_sensor"), ("connectivitystate", "binary_sensor"), ("language", "select")):
        reg.async_get_or_create(domain, "electrolux", f"acc-{key}-root-asc", device_id=dev.id, config_entry=other,
                                suggested_object_id=f"asc_{key}", translation_key=key)
    appl = [{"type": "asciugatrice", "name": "Asciugatrice", "entity": "sensor.presa_asc", "maker": "electrolux", "maker_device": dev.id},
            {"type": "forno", "name": "Forno", "entity": "sensor.presa_forno", "maker": "electrolux"}]   # senza dispositivo: ignorato
    await _setup(hass, appl)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "home_hubcasale/elettrodomestici/info"})
    r = (await client.receive_json())["result"]
    assert r["makers"] == [{"maker": "electrolux", "label": "Electrolux", "device_id": dev.id, "name": "Asciugatrice"}]
    dryer, oven = r["appliances"]
    assert dryer["maker"] == "electrolux" and dryer["maker_device"] == dev.id
    assert dryer["maker_entities"] == {
        "stato": "sensor.asc_appliancestate", "rimanente": "sensor.asc_timetoend", "porta": "binary_sensor.asc_doorstate",
        "connessione": "binary_sensor.asc_connectivitystate",
    }
    assert oven["maker"] is None and oven["maker_entities"] == {}


async def test_robot_vacuum_is_listed_with_its_entities_and_has_no_machine(hass: HomeAssistant, hass_ws_client) -> None:
    from homeassistant.helpers import device_registry as dr

    other = MockConfigEntry(domain="dreame_vacuum", title="Dreame")
    other.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=other.entry_id, identifiers={("dreame_vacuum", "r1")}, name="D20")
    reg = er.async_get(hass)
    reg.async_get_or_create("vacuum", "dreame_vacuum", "r1_dreame_vacuum", device_id=dev.id, config_entry=other, suggested_object_id="d20", translation_key="dreame_vacuum")
    for dom, key, uid in (("sensor", "battery_level", "r1_battery_level"), ("select", "suction_level", "r1_suction_level"), ("button", "self_clean", "r1_self_clean"),
                          ("switch", "self_clean", "r1_self_clean"), ("select", "suction_level", "r1_room_1_suction_level"), ("camera", "map", "r1_map_map"),
                          ("camera", "saved_map", "r1_map_1")):
        reg.async_get_or_create(dom, "dreame_vacuum", uid, device_id=dev.id, config_entry=other, suggested_object_id=f"d20_{uid}", translation_key=key)
    hass.states.async_set("vacuum.d20", "docked")
    entry = await _setup(hass, APPLIANCES + [{"type": "aspirapolvere", "name": "Robot", "entity": "vacuum.d20"}, {"type": "aspirapolvere", "name": "Storto", "entity": "sensor.no"}])
    ctl = _ctl(entry)
    assert set(ctl.machines) == {"lavatrice", "frigorifero"}
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "home_hubcasale/elettrodomestici/info"})
    r = (await client.receive_json())["result"]
    assert [a["key"] for a in r["appliances"]] == ["lavatrice", "frigorifero"]
    assert [a["key"] for a in r["robots"]] == ["robot"]
    robot = r["robots"][0]
    assert robot["kind"] == "robot" and robot["entity"] == "vacuum.d20" and r["types"]["aspirapolvere"]["robot"] is True
    ents = robot["robot_entities"]
    assert ents["sensor.battery_level"].startswith("sensor.d20_") and ents["button.self_clean"].startswith("button.") and ents["switch.self_clean"].startswith("switch.")
    assert ents["select.suction_level"].endswith("r1_suction_level") and ents["camera.map"].endswith("r1_map_map")
    assert not any("saved_map" in v or "room_1" in v for v in ents.values())


async def test_humidistat_turns_the_fan_on_and_off_and_appears_in_info(hass: HomeAssistant, hass_ws_client) -> None:
    """L'umidostato non ha presa né cicli: legge il sensore di umidità e comanda il ventilatore; compare in info() a parte."""
    on_calls = async_mock_service(hass, "homeassistant", "turn_on")
    off_calls = async_mock_service(hass, "homeassistant", "turn_off")
    hass.states.async_set("sensor.bagno_umidita", "50", {"unit_of_measurement": "%", "device_class": "humidity"})
    hass.states.async_set("switch.bagno_ventilatore", "off")
    hass.states.async_set("light.bagno", "off")
    hum = {"on_above": 70, "on_delay": 0, "off_below": 60, "off_delay": 0, "min_on": 0, "max_on": 60, "light_max": 10}
    entry = await _setup(hass, APPLIANCES + [{"type": "umidostato", "name": "Bagno verde", "entity": "sensor.bagno_umidita",
                                              "fan_entity": "switch.bagno_ventilatore", "light_entity": "light.bagno", "hum": hum},
                                             {"type": "umidostato", "name": "Senza ventilatore", "entity": "sensor.x"}])
    ctl = _ctl(entry)
    assert set(ctl.machines) == {"lavatrice", "frigorifero"} and set(ctl.hums) == {"bagno_verde"}

    hass.states.async_set("sensor.bagno_umidita", "80", {"unit_of_measurement": "%", "device_class": "humidity"})
    await hass.async_block_till_done()
    assert [c.data["entity_id"] for c in on_calls] == ["switch.bagno_ventilatore"]

    hass.states.async_set("switch.bagno_ventilatore", "on")
    hass.states.async_set("sensor.bagno_umidita", "50", {"unit_of_measurement": "%", "device_class": "humidity"})
    await hass.async_block_till_done()
    assert [c.data["entity_id"] for c in off_calls] == ["switch.bagno_ventilatore"]

    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "home_hubcasale/elettrodomestici/info"})
    r = (await client.receive_json())["result"]
    assert [a["key"] for a in r["appliances"]] == ["lavatrice", "frigorifero"]
    assert [a["key"] for a in r["humidistats"]] == ["bagno_verde"]
    item = r["humidistats"][0]
    assert item["kind"] == "humidistat" and item["fan_entity"] == "switch.bagno_ventilatore" and item["light_entity"] == "light.bagno"
    assert item["hum"]["on_above"] == 70 and item["status"]["phase"] in ("on", "off", "closing", "unavailable")
    assert r["types"]["umidostato"]["humidistat"] is True and r["types"]["umidostato"]["hum"]["light_max"] == 10

    await client.send_json({"id": 2, "type": "home_hubcasale/elettrodomestici/action", "key": "bagno_verde", "action": "auto_off"})
    assert (await client.receive_json())["result"]["ok"] is True
    await hass.async_block_till_done()
    assert _ctl(entry).hum_cfg["bagno_verde"].hum["enabled"] is False


async def test_leftover_migrated_from_is_ignored(hass: HomeAssistant, hass_ws_client) -> None:
    """Le opzioni salvate dopo il vecchio trasloco hanno ancora ``migrated_from``: non dà fastidio."""
    entry = await _setup(hass, migrated_from="abc123")
    assert set(_ctl(entry).machines) == {"lavatrice", "frigorifero"}
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "home_hubcasale/elettrodomestici/update", "price_kwh": 0.4})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert _ctl(entry).price() == 0.4


async def test_luci_and_elettrodomestici_together(hass: HomeAssistant) -> None:
    """Due moduli con entità nella stessa voce: ognuno pulisce solo le sue."""
    hass.states.async_set("light.scale", "off")
    hass.states.async_set(LAV, "2", {"unit_of_measurement": "W"})
    entry = MockConfigEntry(
        domain=DOMAIN, title="Home Hubcasale", data={}, unique_id=DOMAIN,
        options={
            "modules": ["luci", "elettrodomestici"],
            "luci": {"enabled": True, "lights": [{"entity": "light.scale", "name": "Scale", "minutes": 5}]},
            "elettrodomestici": {"appliances": [APPLIANCES[0]], "price_kwh": 0.5, "notify_services": []},
        },
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    reg = er.async_get(hass)
    assert reg.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_luci_light_scale_stato")
    assert reg.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_elettrodomestici_lavatrice_stato")
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert reg.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_luci_light_scale_stato")
    assert reg.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_elettrodomestici_lavatrice_stato")
