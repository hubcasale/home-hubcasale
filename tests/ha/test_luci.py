"""Modulo Luci: le prove di luci-timer, adattate a Home Hubcasale, più quella del trasloco."""
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed

from custom_components.home_hubcasale.const import DOMAIN

OLD = "luci_timer"

SCALE = "light.luce_scale"
CAFFE = "switch.macchina_caffe"
PIR = "binary_sensor.pir_scale"

LIGHTS = [
    {"entity": SCALE, "name": "Luce scale", "minutes": 5},
    {"entity": CAFFE, "name": "Macchina caffè", "minutes": 10},
]


def _record(hass: HomeAssistant) -> list[tuple[str, str, dict]]:
    """Simula homeassistant.turn_on/off e light.turn_on, registrando le chiamate."""
    calls: list[tuple[str, str, dict]] = []

    async def _on(call):
        calls.append(("turn_on", call.data["entity_id"], dict(call.data)))
        hass.states.async_set(call.data["entity_id"], "on")

    async def _off(call):
        calls.append(("turn_off", call.data["entity_id"], dict(call.data)))
        hass.states.async_set(call.data["entity_id"], "off")

    async def _light_on(call):
        calls.append(("light_turn_on", call.data["entity_id"], dict(call.data)))
        hass.states.async_set(call.data["entity_id"], "on", {"brightness": call.data.get("brightness", 200)})

    hass.services.async_register("homeassistant", "turn_on", _on)
    hass.services.async_register("homeassistant", "turn_off", _off)
    hass.services.async_register("light", "turn_on", _light_on)
    return calls


async def _setup(hass: HomeAssistant, lights=None, enabled=True) -> MockConfigEntry:
    for light in lights or LIGHTS:
        if hass.states.get(light["entity"]) is None:
            hass.states.async_set(light["entity"], "off")
    entry = MockConfigEntry(
        domain=DOMAIN, title="Home Hubcasale", data={}, unique_id=DOMAIN,
        options={"modules": ["luci"], "luci": {"enabled": enabled, "lights": lights or LIGHTS}},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _ctl(entry):
    return entry.runtime_data.module("luci").controller


def _eid(hass: HomeAssistant, entry, domain: str, light: str, suffix: str) -> str:
    key = light.replace(".", "_")
    eid = er.async_get(hass).async_get_entity_id(domain, DOMAIN, f"{entry.entry_id}_luci_{key}_{suffix}")
    assert eid, (domain, light, suffix)
    return eid


async def test_entities_are_created(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    assert hass.states.get(_eid(hass, entry, "sensor", SCALE, "stato")).state == "spenta"
    assert float(hass.states.get(_eid(hass, entry, "number", SCALE, "durata")).state) == 5
    assert hass.states.get(_eid(hass, entry, "switch", CAFFE, "attivo")).state == "on"
    assert hass.states.get(_eid(hass, entry, "sensor", SCALE, "scadenza")).state == "unknown"


async def test_light_on_starts_timer_and_off_clears_it(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    stato = _eid(hass, entry, "sensor", SCALE, "stato")
    scad = _eid(hass, entry, "sensor", SCALE, "scadenza")
    hass.states.async_set(SCALE, "on")
    await hass.async_block_till_done()
    assert hass.states.get(stato).state == "in_corso"
    assert hass.states.get(scad).state not in ("unknown", "unavailable")
    hass.states.async_set(SCALE, "off")
    await hass.async_block_till_done()
    assert hass.states.get(stato).state == "spenta"
    assert hass.states.get(scad).state == "unknown"


async def test_unavailable_then_on_starts_timer(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    hass.states.async_set(SCALE, "unavailable")
    await hass.async_block_till_done()
    assert hass.states.get(_eid(hass, entry, "sensor", SCALE, "stato")).state == "non_disponibile"
    hass.states.async_set(SCALE, "on")
    await hass.async_block_till_done()
    assert hass.states.get(_eid(hass, entry, "sensor", SCALE, "stato")).state == "in_corso"


async def test_light_already_on_at_startup_gets_a_timer(hass: HomeAssistant) -> None:
    hass.states.async_set(SCALE, "on")
    entry = await _setup(hass)
    assert hass.states.get(_eid(hass, entry, "sensor", SCALE, "stato")).state == "in_corso"


def _future(tz: ZoneInfo) -> datetime:
    """Un'ora tonda di due giorni dopo l'orologio vero: il tempo si sposta sempre in avanti, mai indietro."""
    return (datetime.now(tz) + timedelta(days=2)).replace(hour=20, minute=0, second=0, microsecond=0)


async def _tick(hass: HomeAssistant, freezer, when: datetime) -> None:
    freezer.move_to(when)
    async_fire_time_changed(hass, when)
    await hass.async_block_till_done()


async def test_expiry_turns_light_off_and_records_stats(hass: HomeAssistant, freezer) -> None:
    await hass.config.async_set_time_zone("Europe/Rome")
    rome = ZoneInfo("Europe/Rome")
    calls = _record(hass)
    entry = await _setup(hass)
    t0 = _future(rome)
    freezer.move_to(t0)
    hass.states.async_set(SCALE, "on")
    await hass.async_block_till_done()
    await _tick(hass, freezer, t0 + timedelta(minutes=4))
    assert calls == []
    await _tick(hass, freezer, t0 + timedelta(minutes=5, seconds=6))
    assert [(c[0], c[1]) for c in calls] == [("turn_off", SCALE)]
    ctl = _ctl(entry)
    cycle = ctl.cycles[SCALE.replace(".", "_")][-1]
    assert cycle.how == "scaduto"
    assert hass.states.get(_eid(hass, entry, "sensor", SCALE, "stato")).state == "spenta"


async def test_manual_off_is_recorded_as_manual(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    hass.states.async_set(SCALE, "on")
    await hass.async_block_till_done()
    hass.states.async_set(SCALE, "off")
    await hass.async_block_till_done()
    ctl = _ctl(entry)
    assert [c.how for c in ctl.cycles[SCALE.replace(".", "_")]] == ["manuale"]


async def test_motion_renews_instead_of_turning_off(hass: HomeAssistant, freezer) -> None:
    await hass.config.async_set_time_zone("Europe/Rome")
    rome = ZoneInfo("Europe/Rome")
    calls = _record(hass)
    hass.states.async_set(PIR, "off")
    hass.states.async_set("binary_sensor.porta", "on")        # basta uno dei due sensori
    lights = [{"entity": SCALE, "name": "Luce scale", "minutes": 5, "motions": [PIR, "binary_sensor.porta"]}]
    await _setup(hass, lights)
    t0 = _future(rome)
    freezer.move_to(t0)
    hass.states.async_set(SCALE, "on")
    await hass.async_block_till_done()
    await _tick(hass, freezer, t0 + timedelta(minutes=5, seconds=6))
    assert calls == []                                               # rinnovato, non spenta
    hass.states.async_set("binary_sensor.porta", "off")
    await _tick(hass, freezer, t0 + timedelta(minutes=10, seconds=15))
    assert [(c[0], c[1]) for c in calls] == [("turn_off", SCALE)]


async def test_warning_flash_does_not_cancel_the_timer(hass: HomeAssistant, freezer, monkeypatch) -> None:
    import custom_components.home_hubcasale.modules.luci.controller as ctrl

    monkeypatch.setattr(ctrl, "FLASH_PAUSE", 0)
    await hass.config.async_set_time_zone("Europe/Rome")
    rome = ZoneInfo("Europe/Rome")
    calls = _record(hass)
    lights = [{"entity": SCALE, "name": "Luce scale", "minutes": 5, "warn_seconds": 30}]
    entry = await _setup(hass, lights)
    t0 = _future(rome)
    freezer.move_to(t0)
    hass.states.async_set(SCALE, "on", {"brightness": 200})
    await hass.async_block_till_done()
    await _tick(hass, freezer, t0 + timedelta(minutes=4, seconds=40))
    kinds = [c[0] for c in calls]
    assert kinds == ["light_turn_on", "light_turn_on"]
    assert calls[0][2]["brightness"] == 50 and calls[1][2]["brightness"] == 200
    assert hass.states.get(_eid(hass, entry, "sensor", SCALE, "stato")).state == "in_corso"


async def test_actions_extend_hold_release(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    ctl = _ctl(entry)
    stato = _eid(hass, entry, "sensor", SCALE, "stato")
    assert ctl.action(SCALE, "extend", 5) is False                   # luce spenta
    hass.states.async_set(SCALE, "on")
    await hass.async_block_till_done()
    before = ctl.timers[SCALE.replace(".", "_")].end
    assert ctl.action(SCALE, "extend", 5) is True
    assert ctl.timers[SCALE.replace(".", "_")].end == before + timedelta(minutes=5)
    assert ctl.action(SCALE, "hold") is True
    await hass.async_block_till_done()
    assert hass.states.get(stato).state == "tenuta"
    assert ctl.action(SCALE, "release") is True
    await hass.async_block_till_done()
    assert hass.states.get(stato).state == "in_corso"
    assert ctl.action("light.sconosciuta", "hold") is False


async def test_services(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    hass.states.async_set(SCALE, "on")
    await hass.async_block_till_done()
    stato = _eid(hass, entry, "sensor", SCALE, "stato")
    await hass.services.async_call(OLD, "hold", {"entity_id": SCALE}, blocking=True)
    assert hass.states.get(stato).state == "tenuta"
    await hass.services.async_call(OLD, "release", {"entity_id": SCALE}, blocking=True)
    await hass.services.async_call(OLD, "extend", {"entity_id": [SCALE], "minutes": 15}, blocking=True)
    remaining = _ctl(entry).timers[SCALE.replace(".", "_")].remaining(dt_util.now())
    assert remaining > 19 * 60


async def test_duration_number_and_enabled_switch_write_options(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    await hass.services.async_call("number", "set_value", {"entity_id": _eid(hass, entry, "number", SCALE, "durata"), "value": 12}, blocking=True)
    await hass.async_block_till_done()
    assert entry.options["luci"]["lights"][0]["minutes"] == 12
    assert float(hass.states.get(_eid(hass, entry, "number", SCALE, "durata")).state) == 12
    hass.states.async_set(SCALE, "on")
    await hass.async_block_till_done()
    await hass.services.async_call("switch", "turn_off", {"entity_id": _eid(hass, entry, "switch", SCALE, "attivo")}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(_eid(hass, entry, "sensor", SCALE, "stato")).state == "timer_disattivato"
    assert entry.state.value == "loaded"


async def test_master_switch(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    hass.states.async_set(SCALE, "on")
    await hass.async_block_till_done()
    master = er.async_get(hass).async_get_entity_id("switch", DOMAIN, f"{entry.entry_id}_luci_generale")
    await hass.services.async_call("switch", "turn_off", {"entity_id": master}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(_eid(hass, entry, "sensor", SCALE, "stato")).state == "timer_disattivato"
    await hass.services.async_call("switch", "turn_on", {"entity_id": master}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(_eid(hass, entry, "sensor", SCALE, "stato")).state == "in_corso"


async def test_timer_survives_reload(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    hass.states.async_set(SCALE, "on")
    await hass.async_block_till_done()
    end = _ctl(entry).timers[SCALE.replace(".", "_")].end
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert _ctl(entry).timers[SCALE.replace(".", "_")].end == end


async def test_websocket_info_update_and_prune(hass: HomeAssistant, hass_ws_client) -> None:
    entry = await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "home_hubcasale/luci/info"})
    res = await client.receive_json()
    assert res["success"]
    assert [l["entity"] for l in res["result"]["lights"]] == [SCALE, CAFFE]
    assert res["result"]["lights"][0]["entities"]["durata"].startswith("number.")
    assert res["result"]["entities"]["generale"].startswith("switch.")

    new = [{"entity": SCALE, "name": "Scale", "minutes": 7}, {"entity": "light.nuova", "name": "Nuova", "minutes": 3}, {"entity": "x"}, {"entity": SCALE}]
    await client.send_json({"id": 2, "type": "home_hubcasale/luci/update", "lights": new, "enabled": True})
    res = await client.receive_json()
    assert res["success"] and [l["entity"] for l in res["result"]["lights"]] == [SCALE, "light.nuova"]
    await hass.async_block_till_done()
    reg = er.async_get(hass)
    assert reg.async_get_entity_id("number", DOMAIN, f"{entry.entry_id}_luci_light_nuova_durata")
    assert reg.async_get_entity_id("switch", DOMAIN, f"{entry.entry_id}_luci_switch_macchina_caffe_attivo") is None   # tolta dall'elenco
    await client.send_json({"id": 3, "type": "home_hubcasale/luci/stats"})
    res = await client.receive_json()
    assert res["success"] and set(res["result"]) == {"light_luce_scale", "light_nuova"}
    await client.send_json({"id": 4, "type": "home_hubcasale/luci/action", "entity": SCALE, "action": "hold"})
    assert (await client.receive_json())["result"]["ok"] is False
    await client.send_json({"id": 5, "type": "home_hubcasale/luci/action", "entity": SCALE, "action": "extend", "minutes": 100000})
    assert not (await client.receive_json())["success"]


async def test_start_service_sets_a_one_off_duration(hass: HomeAssistant) -> None:
    """Come faceva `timer.change` per il faro del parcheggio: accende con 3 minuti invece dei 10 normali."""
    calls = _record(hass)
    lights = [{"entity": "light.faro", "name": "Faro", "minutes": 10}]
    entry = await _setup(hass, lights)
    await hass.services.async_call(OLD, "start", {"entity_id": "light.faro", "minutes": 3}, blocking=True)
    await hass.async_block_till_done()
    assert [(c[0], c[1]) for c in calls] == [("turn_on", "light.faro")]
    remaining = _ctl(entry).timers["light_faro"].remaining(dt_util.now())
    assert 170 <= remaining <= 181
    # già accesa: cambia solo la durata di questo ciclo
    await hass.services.async_call(OLD, "start", {"entity_id": "light.faro", "minutes": 7}, blocking=True)
    remaining = _ctl(entry).timers["light_faro"].remaining(dt_util.now())
    assert 410 <= remaining <= 421
    assert len(calls) == 1


async def test_legacy_motion_field_in_options(hass: HomeAssistant) -> None:
    lights = [{"entity": SCALE, "name": "Scale", "minutes": 5, "motion": PIR}]
    entry = await _setup(hass, lights)
    assert _ctl(entry).timers[SCALE.replace(".", "_")].cfg.motions == (PIR,)


async def test_hold_switch_stops_the_timer_and_follows_the_light(hass: HomeAssistant) -> None:
    calls = _record(hass)
    entry = await _setup(hass)
    hold = _eid(hass, entry, "switch", SCALE, "tenuta")
    stato = _eid(hass, entry, "sensor", SCALE, "stato")
    assert hass.states.get(hold).state == "off"
    # luce spenta: accendere "tieni accesa" accende la luce e la tiene
    await hass.services.async_call("switch", "turn_on", {"entity_id": hold}, blocking=True)
    await hass.async_block_till_done()
    assert ("turn_on", SCALE) in [(c[0], c[1]) for c in calls]
    assert hass.states.get(stato).state == "tenuta" and hass.states.get(hold).state == "on"
    # spento: riprende il timer
    await hass.services.async_call("switch", "turn_off", {"entity_id": hold}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(stato).state == "in_corso" and hass.states.get(hold).state == "off"
    # luce accesa e tenuta, poi spenta a mano: la tenuta finisce
    await hass.services.async_call("switch", "turn_on", {"entity_id": hold}, blocking=True)
    hass.states.async_set(SCALE, "off")
    await hass.async_block_till_done()
    assert hass.states.get(hold).state == "off"


# ---------------------------------------------------------------------- trasloco da luci-timer
async def test_migration_from_luci_timer(hass: HomeAssistant, hass_storage) -> None:
    """La voce luci_timer passa dentro Home Hubcasale: stessi entity_id, dispositivi (con area), impostazioni e dati."""
    from homeassistant.helpers import area_registry as ar
    from homeassistant.helpers import device_registry as dr

    old = MockConfigEntry(domain=OLD, title="Timer luci", data={}, unique_id=OLD, options={"enabled": False, "lights": LIGHTS})
    old.add_to_hass(hass)
    oid = old.entry_id
    dreg, ereg = dr.async_get(hass), er.async_get(hass)
    garage = ar.async_get(hass).async_create("Garage")
    general = dreg.async_get_or_create(config_entry_id=oid, identifiers={(OLD, oid)}, name="Timer luci")
    scale_dev = dreg.async_get_or_create(config_entry_id=oid, identifiers={(OLD, f"{oid}_light_luce_scale")}, name="Timer Luce scale", via_device_id=general.id)
    dreg.async_update_device(scale_dev.id, area_id=garage.id, name_by_user="Scale di casa")
    old_ids = {}
    for domain, rest, device in (
        ("sensor", "light_luce_scale_stato", scale_dev),
        ("number", "light_luce_scale_durata", scale_dev),
        ("switch", "light_luce_scale_tenuta", scale_dev),
        ("switch", "generale", general),
        ("sensor", "in_corso", general),
    ):
        ent = ereg.async_get_or_create(domain, OLD, f"{oid}_{rest}", config_entry=old, device_id=device.id, suggested_object_id=f"timer_{rest}")
        old_ids[rest] = ent.entity_id
    ereg.async_update_entity(old_ids["light_luce_scale_durata"], name="Durata scale")
    ieri = dt_util.now() - timedelta(days=1)
    hass_storage[f"{OLD}.{oid}"] = {
        "version": 1,
        "key": f"{OLD}.{oid}",
        "data": {"timers": {}, "cycles": {"light_luce_scale": [{"s": ieri.isoformat(), "e": (ieri + timedelta(minutes=5)).isoformat(), "h": "scaduto"}]}},
    }

    entry = await _setup(hass)
    # la voce di prova ha già le luci: il trasloco le sostituisce con quelle della vecchia voce
    eid = entry.entry_id
    assert old.disabled_by is not None
    assert entry.options["luci"]["lights"] == LIGHTS
    assert entry.options["luci"]["enabled"] is False
    assert entry.options["luci"]["migrated_from"] == oid

    for rest, entity_id in old_ids.items():
        ent = ereg.async_get(entity_id)
        assert ent is not None, rest
        assert (ent.platform, ent.config_entry_id, ent.unique_id) == (DOMAIN, eid, f"{eid}_luci_{rest}")
        assert ent.disabled_by is None
        assert hass.states.get(entity_id) is not None, rest
    assert ereg.async_get(old_ids["light_luce_scale_durata"]).name == "Durata scale"
    assert hass.states.get(old_ids["generale"]).state == "off"  # interruttore generale spento come nella vecchia voce

    moved = dreg.async_get(scale_dev.id)
    assert moved.identifiers == {(DOMAIN, f"{eid}_luci_light_luce_scale")}
    assert moved.config_entry_id == eid
    assert (moved.area_id, moved.name_by_user, moved.disabled_by) == (garage.id, "Scale di casa", None)
    assert dreg.async_get(general.id).identifiers == {(DOMAIN, f"{eid}_luci")}
    assert dr.async_entries_for_config_entry(dreg, oid) == []
    assert er.async_entries_for_config_entry(ereg, oid) == []

    assert [c.how for c in _ctl(entry).cycles["light_luce_scale"]] == ["scaduto"]
    from homeassistant.components import persistent_notification

    notes = persistent_notification._async_get_or_create_notifications(hass)
    assert "home_hubcasale_luci_trasloco" in notes and "5 entità" in notes["home_hubcasale_luci_trasloco"]["message"]

    # al riavvio non trasloca di nuovo
    await hass.config_entries.async_reload(eid)
    await hass.async_block_till_done()
    assert entry.options["luci"]["migrated_from"] == oid
    assert ereg.async_get(old_ids["generale"]).unique_id == f"{eid}_luci_generale"


async def test_no_migration_without_luci_timer(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    assert "migrated_from" not in entry.options["luci"]
