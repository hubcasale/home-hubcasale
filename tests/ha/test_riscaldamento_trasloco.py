"""Trasloco da impianto_riscaldamento: due voci (stufa e termostato) diventano due sotto-voci con lo stesso id."""
from datetime import datetime
from zoneinfo import ZoneInfo

import pytest

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.home_hubcasale.const import DOMAIN
from custom_components.home_hubcasale.modules.riscaldamento.part import controllers

OLD = "impianto_riscaldamento"
POWER = "sensor.presa_stufa_pellet_power"
SWITCH = "switch.stufa_pellet"
CLIMATE = "climate.termostato"


@pytest.fixture(autouse=True)
def _start_in_the_future(freezer):
    freezer.move_to(datetime(2030, 10, 21, 5, 0, tzinfo=ZoneInfo("Europe/Rome")))
    yield


def _old_part(hass, ereg, dreg, kind, title, data, options, keys, area):
    old = MockConfigEntry(domain=OLD, title=title, data={"kind": kind, "migrated_from": "vecchio", "migration_done": True, **data}, options=options)
    old.add_to_hass(hass)
    dev = dreg.async_get_or_create(config_entry_id=old.entry_id, identifiers={(OLD, old.entry_id)}, name=title)
    dreg.async_update_device(dev.id, area_id=area)
    ids = {}
    for domain, key in keys:
        ent = ereg.async_get_or_create(domain, OLD, f"{old.entry_id}_{key}", config_entry=old, device_id=dev.id, suggested_object_id=f"{title}_{key}")
        ids[key] = ent.entity_id
    return old, dev, ids


async def test_two_entries_become_two_parts(hass: HomeAssistant, hass_storage) -> None:
    await hass.config.async_set_time_zone("Europe/Rome")
    hass.states.async_set(POWER, "1.0", {"unit_of_measurement": "W", "device_class": "power"})
    hass.states.async_set(SWITCH, "off")
    hass.states.async_set(CLIMATE, "heat", {"temperature": 20, "current_temperature": 19, "hvac_modes": ["heat", "auto", "off"], "min_temp": 5, "max_temp": 35})
    ereg, dreg, areg = er.async_get(hass), dr.async_get(hass), ar.async_get(hass)
    soggiorno, scale = areg.async_create("Soggiorno"), areg.async_create("Scale")
    stufa, stufa_dev, stufa_ids = _old_part(
        hass, ereg, dreg, "stufa", "Stufa a pellet", {"power_sensor": POWER, "switch": SWITCH}, {"confirm_seconds": 0, "tile_color": "arancio"},
        [("sensor", "stato"), ("binary_sensor", "in_funzione"), ("switch", "programmazione")], soggiorno.id,
    )
    termo, termo_dev, termo_ids = _old_part(
        hass, ereg, dreg, "termostato", "Termostato riscaldamento", {"climate": CLIMATE}, {"puffer_gate": False, "antifreeze": 5.0},
        [("sensor", "modo"), ("switch", "programmazione")], scale.id,
    )
    slot = {"days": [0], "start": "06:00", "end": "08:00", "temperature": 21.0}
    hass_storage[f"{OLD}.{termo.entry_id}"] = {"version": 1, "key": f"{OLD}.{termo.entry_id}", "data": {"schedule": {"enabled": True, "slots": [slot]}}}
    hass_storage[f"{OLD}.{stufa.entry_id}"] = {"version": 1, "key": f"{OLD}.{stufa.entry_id}", "data": {"schedule": {"enabled": False, "slots": []}}}

    hub = MockConfigEntry(domain=DOMAIN, title="Home Hubcasale", data={}, unique_id=DOMAIN, options={"modules": ["riscaldamento"]})
    hub.add_to_hass(hass)
    assert await hass.config_entries.async_setup(hub.entry_id)
    await hass.async_block_till_done()

    # le vecchie voci sono disattivate; le parti sono sotto-voci con lo stesso id
    assert stufa.disabled_by is not None and termo.disabled_by is not None
    assert {sid: (sub.subentry_type, sub.title) for sid, sub in hub.subentries.items()} == {
        stufa.entry_id: ("stufa", "Stufa a pellet"),
        termo.entry_id: ("termostato", "Termostato riscaldamento"),
    }
    assert dict(hub.subentries[stufa.entry_id].data) == {"power_sensor": POWER, "switch": SWITCH}   # senza le chiavi interne
    opts = hub.options["riscaldamento"]
    assert opts["parti"][stufa.entry_id]["tile_color"] == "arancio"
    assert set(opts["traslocate"]) == {stufa.entry_id, termo.entry_id}

    # entità: stessi entity_id e unique_id, nuova piattaforma, voce e sotto-voce
    for old, ids in ((stufa, stufa_ids), (termo, termo_ids)):
        for key, entity_id in ids.items():
            ent = ereg.async_get(entity_id)
            assert (ent.platform, ent.config_entry_id, ent.config_subentry_id, ent.unique_id, ent.disabled_by) == (
                DOMAIN, hub.entry_id, old.entry_id, f"{old.entry_id}_{key}", None
            ), key
            assert hass.states.get(entity_id) is not None, key
    # dispositivi: stessi, con area, nella sotto-voce giusta
    for old, dev, area in ((stufa, stufa_dev, soggiorno.id), (termo, termo_dev, scale.id)):
        moved = dreg.async_get(dev.id)
        assert moved.identifiers == {(DOMAIN, old.entry_id)}
        assert (moved.config_entry_id, moved.config_subentry_id, moved.area_id) == (hub.entry_id, old.entry_id, area)
        assert er.async_entries_for_config_entry(ereg, old.entry_id) == []
    # programmi e preferenze arrivati ai controllori
    termo_ctl = controllers(hass)[termo.entry_id]
    assert termo_ctl.schedule.enabled is True and len(termo_ctl.schedule.slots) == 1
    assert controllers(hass)[stufa.entry_id].settings.tile_color == "arancio"

    # al riavvio niente doppioni né secondo trasloco
    await hass.config_entries.async_reload(hub.entry_id)
    await hass.async_block_till_done()
    assert set(hub.subentries) == {stufa.entry_id, termo.entry_id}
    assert set(controllers(hass)) == {stufa.entry_id, termo.entry_id}


async def test_settings_apply_without_reload_sources_reload(hass: HomeAssistant, hass_ws_client) -> None:
    """Le preferenze dalla scheda si applicano senza ricaricare; cambiare le entità collegate ricarica la voce."""
    from .riscaldamento_util import make_part

    hass.states.async_set(POWER, "1.0", {"unit_of_measurement": "W", "device_class": "power"})
    hass.states.async_set(SWITCH, "off")
    part = make_part(hass, "stufa", "Stufa", {"power_sensor": POWER, "switch": SWITCH})
    assert await hass.config_entries.async_setup(part.hub_id)
    await hass.async_block_till_done()
    first = controllers(hass)[part.entry_id]
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "stufa_pellet/update", "entry_id": part.entry_id, "settings": {"tile_color": "avorio"}})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert controllers(hass)[part.entry_id] is first               # nessuna ricarica
    assert first.settings.tile_color == "avorio" and part.options["tile_color"] == "avorio"
    await client.send_json_auto_id({"type": "stufa_pellet/update", "entry_id": part.entry_id, "sources": {"switch": "switch.altro"}})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done()
    assert controllers(hass)[part.entry_id] is not first           # ricaricata con l'interruttore nuovo
    assert controllers(hass)[part.entry_id].switch_entity == "switch.altro"
    assert part.data["switch"] == "switch.altro"
