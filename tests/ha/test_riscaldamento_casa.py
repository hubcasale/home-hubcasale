"""Casa dentro Home Assistant: persone, finestre, avvisi ai telefoni, comandi della finestra delle preferenze."""
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed

from custom_components.home_hubcasale.modules.riscaldamento.casa.controller import DATA_CASA

from .riscaldamento_util import make_part

ROME = ZoneInfo("Europe/Rome")
F1, F2 = "binary_sensor.finestra_cucina", "binary_sensor.finestra_ingresso"
CASA = {"people": ["person.anna", "person.luca"], "windows": [{"entity": F1, "room": "sensor.t_cucina"}, {"entity": F2, "room": ""}],
        "outdoor": "sensor.fuori", "alert_people": ["person.anna", "person.luca"]}


def at(h, m=0, day=21):
    return datetime(2030, 10, day, h, m, tzinfo=ROME)


@pytest.fixture(autouse=True)
def _ora(freezer):
    freezer.move_to(at(12))


async def _avvia(hass: HomeAssistant, casa=None, clima="heat", azione="idle"):
    calls: list[tuple] = []
    reg = er.async_get(hass)
    for nome, device in (("anna", "iPhone di Anna"), ("luca", "Telefono Luca")):
        ent = MockConfigEntry(domain="mobile_app", title=device, data={"device_name": device})
        ent.add_to_hass(hass)
        t = reg.async_get_or_create("device_tracker", "mobile_app", nome, suggested_object_id=f"tel_{nome}", config_entry=ent).entity_id
        hass.states.async_set(f"person.{nome}", "home", {"device_trackers": [t], "source": t, "friendly_name": nome.title()})

        async def _notify(call, _s=f"mobile_app_{device.lower().replace(' ', '_')}"):
            calls.append((_s, call.data["message"], (call.data.get("data") or {}).get("tag")))
        hass.services.async_register("notify", f"mobile_app_{device.lower().replace(' ', '_')}", _notify)
    hass.states.async_set("sensor.fuori", "5")
    for f in (F1, F2):
        hass.states.async_set(f, "off", {"device_class": "window", "friendly_name": f.split(".")[1].replace("_", " ").capitalize()})
    hass.states.async_set("climate.t", clima, {"temperature": 20.0, "current_temperature": 19.0, "hvac_action": azione, "hvac_modes": ["off", "heat"]})
    part = make_part(hass, "termostato", "Termostato", {"climate": "climate.t"},
                     {"rooms": [{"name": "Cucina", "entity": "sensor.t_cucina", "weight": 1, "window": F1}]})
    hass.config_entries.async_update_entry(part.hub, options={**part.hub.options, "riscaldamento": {**part.hub.options["riscaldamento"], "casa": CASA if casa is None else casa}})
    assert await hass.config_entries.async_setup(part.hub_id)
    await hass.async_block_till_done()
    return part, calls


async def _vai(hass, freezer, quando, passo=60):
    from homeassistant.util import dt as dt_util
    t = dt_util.now()
    while t < quando:
        t = min(quando, t + timedelta(seconds=passo))
        freezer.move_to(t)
        async_fire_time_changed(hass, t)
        await hass.async_block_till_done()


def _ent(hass, key, domain="binary_sensor"):
    c = hass.data[DATA_CASA]
    return hass.states.get(er.async_get(hass).async_get_entity_id(domain, "home_hubcasale", f"{c.hub_id}_casa_{key}"))


async def test_casa_vuota_ospiti_e_riavvio(hass: HomeAssistant, freezer) -> None:
    part, _ = await _avvia(hass)
    assert _ent(hass, "nessuno").state == "off"
    hass.states.async_set("person.anna", "Lavoro")
    hass.states.async_set("person.luca", "not_home")
    await _vai(hass, freezer, at(12, 4))
    assert _ent(hass, "nessuno").state == "off"
    await _vai(hass, freezer, at(12, 6))
    assert _ent(hass, "nessuno").state == "on"
    # riavvio coi telefoni non ancora arrivati: resta vuota
    await hass.config_entries.async_unload(part.hub_id)
    hass.states.async_set("person.luca", "unknown")
    assert await hass.config_entries.async_setup(part.hub_id)
    await hass.async_block_till_done()
    assert _ent(hass, "nessuno").state == "on"
    hass.states.async_set("person.luca", "not_home")
    await hass.services.async_call("switch", "turn_on", {"entity_id": _ent(hass, "ospiti", "switch").entity_id}, blocking=True)
    assert _ent(hass, "nessuno").state == "off"


async def test_senza_persone_non_dice_niente(hass: HomeAssistant) -> None:
    await _avvia(hass, casa={})
    assert _ent(hass, "nessuno").state == "unavailable" and _ent(hass, "finestre").state == "off"


async def test_finestra_aperta_poi_da_chiudere_e_avviso(hass: HomeAssistant, freezer) -> None:
    part, calls = await _avvia(hass)
    hass.states.async_set("person.luca", "not_home")
    hass.states.async_set(F1, "on", hass.states.get(F1).attributes)
    await hass.async_block_till_done()
    a = _ent(hass, "finestre")
    assert a.state == "off" and a.attributes["finestre_aperte"][0]["stanza"] == "sensor.t_cucina" and not a.attributes["finestre_aperte"][0]["da_chiudere"]
    await _vai(hass, freezer, at(12, 11))
    assert _ent(hass, "finestre").state == "on"
    assert [c[0] for c in calls] == ["mobile_app_iphone_di_anna"] and "Finestra cucina (10 min)" in calls[0][1] and "Fuori 5,0 °C, in casa 19,0 °C" in calls[0][1]
    await _vai(hass, freezer, at(12, 30))
    assert len(calls) == 1                                        # una volta sola
    # un riavvio non fa ripartire il conto né l'avviso
    await hass.config_entries.async_unload(part.hub_id)
    assert await hass.config_entries.async_setup(part.hub_id)
    await hass.async_block_till_done()
    assert _ent(hass, "finestre").state == "on" and len(calls) == 1
    hass.states.async_set(F2, "on", hass.states.get(F2).attributes)
    await _vai(hass, freezer, at(12, 42))
    assert len(calls) == 2 and "Finestra ingresso" in calls[1][1] and "Finestra cucina" in calls[1][1]
    for f in (F1, F2):
        hass.states.async_set(f, "off", hass.states.get(f).attributes)
    await hass.async_block_till_done()
    assert calls[-1] == ("mobile_app_iphone_di_anna", "clear_notification", "finestre_aperte") and _ent(hass, "finestre").state == "off"


async def test_niente_avviso_se_fuori_non_fa_freddo_ma_col_riscaldamento_si(hass: HomeAssistant, freezer) -> None:
    _, calls = await _avvia(hass)
    hass.states.async_set("sensor.fuori", "14")
    hass.states.async_set(F1, "on", hass.states.get(F1).attributes)
    await _vai(hass, freezer, at(12, 20))
    assert calls == [] and _ent(hass, "finestre").state == "on"
    st = hass.states.get("climate.t")
    hass.states.async_set("climate.t", "heat", {**st.attributes, "hvac_action": "heating"})
    await _vai(hass, freezer, at(12, 22))
    assert len(calls) == 2 and "Il riscaldamento è acceso" in calls[0][1]      # a tutte e due: sono in casa


async def test_avvisi_importanti_anche_a_chi_e_fuori(hass: HomeAssistant) -> None:
    _, calls = await _avvia(hass)
    hass.states.async_set("person.anna", "not_home", hass.states.get("person.anna").attributes)
    hass.bus.async_fire("home_hubcasale_avviso", {"title": "La stufa non è partita", "message": "Controlla il pellet", "tag": "stufa_non_partita"})
    await hass.async_block_till_done()
    assert [c[0] for c in calls] == ["mobile_app_iphone_di_anna", "mobile_app_telefono_luca"] and calls[0][2] == "stufa_non_partita"


async def test_comandi_della_finestra(hass: HomeAssistant, hass_ws_client) -> None:
    part, calls = await _avvia(hass, casa={})
    ws = await hass_ws_client(hass)

    async def c(i, **k):
        await ws.send_json({"id": i, **k})
        return await ws.receive_json()
    i = (await c(1, type="riscaldamento_casa/info"))["result"]
    assert [p["nome"] for p in i["persone"]] == ["Anna", "Luca"] and i["persone"][0]["telefoni"] == ["mobile_app_iphone_di_anna"]
    assert i["finestre"][0] == {"entity": F1, "nome": "Finestra cucina", "stanza": "sensor.t_cucina"} and i["vuota"] is None
    r = (await c(2, type="riscaldamento_casa/update", settings={"people": ["person.anna"], "alert_people": ["person.luca"]}))["result"]
    assert r["settings"]["people"] == ["person.anna"] and r["vuota"] is False
    assert (await c(3, type="riscaldamento_casa/update", settings={"window_minutes": 20}))["result"]["settings"]["people"] == ["person.anna"]
    assert (await c(4, type="riscaldamento_casa/test"))["result"] == {"telefoni": ["mobile_app_telefono_luca"]}
    await hass.async_block_till_done()
    assert calls[-1][0] == "mobile_app_telefono_luca"
    assert (await c(5, type="riscaldamento_casa/guests", on=True))["result"]["ospiti"] is True
    assert part.hub.options["riscaldamento"]["casa"]["window_minutes"] == 20 and "parti" in part.hub.options["riscaldamento"]


# ---------------------------------------------------------------- difetti trovati dalla revisione del 26/12/2026
async def test_persona_cancellata_o_rinominata(hass: HomeAssistant, freezer) -> None:
    await _avvia(hass)
    c = hass.data[DATA_CASA]
    hass.states.async_set("person.anna", "not_home", hass.states.get("person.anna").attributes)
    hass.states.async_remove("person.luca")
    await _vai(hass, freezer, at(12, 12))
    assert _ent(hass, "nessuno").state == "on"                        # chi non esiste più non tiene la casa occupata
    assert {"entity": "person.luca", "nome": "person.luca", "fonte": None, "telefoni": [], "manca": True} in c.info()["persone"]
    hass.bus.async_fire("entity_registry_updated", {"action": "update", "entity_id": "binary_sensor.nuova", "old_entity_id": F1, "changes": {}})
    await hass.async_block_till_done()
    assert c.settings.windows[0] == {"entity": "binary_sensor.nuova", "room": "sensor.t_cucina"}


async def test_estate_nessun_avviso(hass: HomeAssistant, freezer) -> None:
    _, calls = await _avvia(hass, clima="off")
    hass.states.async_set("climate.t", "off", {**hass.states.get("climate.t").attributes, "current_temperature": 27.5})
    hass.states.async_set("sensor.fuori", "18")
    hass.states.async_set(F1, "on", hass.states.get(F1).attributes)
    await _vai(hass, freezer, at(12, 30))
    assert calls == []


async def test_finestra_col_sensore_sparito(hass: HomeAssistant, freezer) -> None:
    _, calls = await _avvia(hass)
    hass.states.async_set(F1, "on", hass.states.get(F1).attributes)
    await _vai(hass, freezer, at(12, 12))
    assert len(calls) == 2
    hass.states.async_remove(F1)
    await _vai(hass, freezer, at(14), passo=300)
    c = hass.data[DATA_CASA]
    assert F1 in c.opened and any(w.get("manca") for w in c.info()["finestre"])
    await _vai(hass, freezer, at(15, 30), passo=300)
    assert F1 not in c.opened and calls[-1][1] == "clear_notification"


async def test_collega_il_termostato(hass: HomeAssistant, hass_ws_client) -> None:
    part, _ = await _avvia(hass)
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "riscaldamento_casa/info"})
    assert (await ws.receive_json())["result"]["collegati"] == {"Termostato": False}
    await ws.send_json({"id": 2, "type": "riscaldamento_casa/link"})
    assert (await ws.receive_json())["result"]["collegati"] == {"Termostato": True}
    await hass.async_block_till_done()
    assert part.data["away_entity"] == _ent(hass, "nessuno").entity_id and hass.data[DATA_CASA].info()["collegati"] == {"Termostato": True}
    assert hass.data[DATA_CASA].settings.people == ("person.anna", "person.luca")


async def test_ricarica_a_casa_vuota_non_e_un_rientro(hass: HomeAssistant, hass_ws_client, freezer) -> None:
    from custom_components.home_hubcasale.modules.riscaldamento.part import controllers
    part, _ = await _avvia(hass)
    hass.data[DATA_CASA].link()
    await hass.async_block_till_done()
    for p in ("anna", "luca"):
        hass.states.async_set(f"person.{p}", "not_home", hass.states.get(f"person.{p}").attributes)
    await _vai(hass, freezer, at(12, 40))
    assert controllers(hass)[part.entry_id].away_applied
    assert await hass.config_entries.async_reload(part.hub_id)
    await hass.async_block_till_done()
    await _vai(hass, freezer, at(12, 45))
    c = controllers(hass)[part.entry_id]
    assert c.away_applied and _ent(hass, "nessuno").state == "on"
    # un sensore sparito per ore invece non tiene la casa in antigelo
    hass.states.async_set(part.data["away_entity"], "unavailable")
    hass.data[DATA_CASA].presence.empty = False
    n = at(16)
    freezer.move_to(at(12, 46)); c._evaluate(at(12, 46))
    assert c.away_applied
    hass.states.async_set(part.data["away_entity"], "unavailable")
    freezer.move_to(n); c._evaluate(n)
    assert not c.away_applied


async def test_telefono_fermo_che_tiene_occupata_la_casa(hass: HomeAssistant, freezer) -> None:
    """Il 26/12/2026: tutti fuori, un telefono fermo a «in casa» dalla mattina."""
    await hass.config.async_set_time_zone("Europe/Rome")
    part, calls = await _avvia(hass)
    c = hass.data[DATA_CASA]
    for n in ("anna", "luca"):
        hass.states.async_set(f"device_tracker.tel_{n}", "home", {"g": 0})
    await hass.async_block_till_done()
    hass.states.async_set("device_tracker.tel_luca", "home", {"g": 1})
    hass.states.async_set("device_tracker.tel_anna", "home", {"g": 1})
    await _vai(hass, freezer, at(15), passo=300)
    hass.states.async_set("device_tracker.tel_anna", "not_home", {"g": 2})
    hass.states.async_set("person.anna", "not_home", hass.states.get("person.anna").attributes)
    await _vai(hass, freezer, at(16), passo=300)
    await hass.config_entries.async_unload(part.hub_id)                # un riavvio ripubblica la vecchia posizione: non è un segnale
    hass.states.async_set("device_tracker.tel_luca", "unavailable")
    assert await hass.config_entries.async_setup(part.hub_id)
    hass.states.async_set("device_tracker.tel_luca", "home", {"g": 1})
    await hass.async_block_till_done()
    await _vai(hass, freezer, at(17, 55), passo=300)
    assert calls == []
    await _vai(hass, freezer, at(18, 5), passo=300)
    assert len(calls) == 2 and "solo per Luca" in calls[0][1] and "dalle 12:00" in calls[0][1] and calls[0][2] == "telefono_luca"
    c = hass.data[DATA_CASA]
    assert next(p for p in c.info()["persone"] if p["nome"] == "Luca")["fermo"] == "solo"
    await _vai(hass, freezer, at(20), passo=300)
    assert len(calls) == 2
    hass.states.async_set("device_tracker.tel_luca", "home", {"g": 1}, force_update=False)      # stesso stato: vale lo stesso
    await hass.async_block_till_done()
    assert c.stuck(c.seen["person.luca"]) == {} and "person.luca" not in c._told


WIFI = {"person.anna": "device_tracker.w_anna", "person.luca": "device_tracker.w_luca"}


def _wifi(hass, nome, stato, **extra):
    hass.states.async_set(f"device_tracker.w_{nome}", stato, {"source_type": "router", "friendly_name": f"iphone-{nome}", "ssid": "CASA", **extra})


def _persona(hass, nome, stato, g):
    """La persona e il suo telefono, come li dà l'app."""
    hass.states.async_set(f"device_tracker.tel_{nome}", stato, {"g": g})
    hass.states.async_set(f"person.{nome}", stato, hass.states.get(f"person.{nome}").attributes)


async def _avvia_wifi(hass):
    for n in ("anna", "luca"):
        _wifi(hass, n, "home")
    part, calls = await _avvia(hass, {**CASA, "wifi": WIFI})
    for g in (0, 1):
        for n in ("anna", "luca"):
            _persona(hass, n, "home", g)
        await hass.async_block_till_done()
    return part, calls


async def test_wifi_telefono_con_l_app_ferma(hass: HomeAssistant, freezer) -> None:
    """Tutti fuori, ma l'app di Luca resta a «in casa»: dopo due ore dal distacco la casa è vuota, e il rientro è immediato."""
    part, calls = await _avvia_wifi(hass)
    c = hass.data[DATA_CASA]
    await _vai(hass, freezer, at(14))
    _persona(hass, "anna", "not_home", 2)
    await _vai(hass, freezer, at(14, 5))
    _wifi(hass, "anna", "not_home")
    _wifi(hass, "luca", "not_home")
    await _vai(hass, freezer, at(16, 4), passo=120)
    assert _ent(hass, "nessuno").state == "off" and c.where("person.luca") == "home"
    assert await hass.config_entries.async_unload(part.hub_id)                    # un riavvio non fa ricominciare il conto
    for n in ("anna", "luca"):
        _wifi(hass, n, "unavailable")
    assert await hass.config_entries.async_setup(part.hub_id)
    for n in ("anna", "luca"):
        _wifi(hass, n, "not_home")
    await _vai(hass, freezer, at(16, 12))
    c = hass.data[DATA_CASA]
    assert _ent(hass, "nessuno").state == "on" and c.where("person.luca") == "not_home"
    info = {p["nome"]: p for p in c.info()["persone"]}
    assert info["Luca"]["dove"] == "not_home" and info["Luca"]["wifi"]["collegato"] is False
    _wifi(hass, "luca", "home")
    await hass.async_block_till_done()
    assert _ent(hass, "nessuno").state == "off"
    await _vai(hass, freezer, at(23), passo=600)
    assert calls == []                                                            # sul Wi-Fi è in casa di sicuro: nessun «telefono fermo»


async def test_wifi_telefono_che_dorme(hass: HomeAssistant, freezer) -> None:
    """Di notte un telefono si stacca per 49 minuti, l'altro per ore ma l'app si fa viva: la casa resta occupata."""
    await _avvia_wifi(hass)
    await _vai(hass, freezer, at(12, 10))
    _wifi(hass, "anna", "not_home")
    _wifi(hass, "luca", "not_home")
    await _vai(hass, freezer, at(12, 30))
    _persona(hass, "luca", "home", 2)
    await _vai(hass, freezer, at(12, 59))
    _wifi(hass, "anna", "home")
    await _vai(hass, freezer, at(16), passo=300)
    assert _ent(hass, "nessuno").state == "off"
    _wifi(hass, "anna", "not_home")
    _persona(hass, "anna", "Lavoro", 3)
    await _vai(hass, freezer, at(18, 30), passo=300)
    assert _ent(hass, "nessuno").state == "off"                                   # Luca ha parlato dopo il distacco: è in casa


async def test_wifi_scelta_cambio_e_nomi(hass: HomeAssistant, hass_ws_client, freezer) -> None:
    await _avvia(hass)
    _wifi(hass, "anna", "home")
    _wifi(hass, "luca", "not_home")
    c = hass.data[DATA_CASA]
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "riscaldamento_casa/update", "settings": {"wifi": {**WIFI, "person.anna": "device_tracker.sparito"}}})
    res = (await ws.receive_json())["result"]
    assert [r["entity"] for r in res["router"]] == ["device_tracker.sparito", "device_tracker.w_anna", "device_tracker.w_luca"] and res["router"][0]["manca"]
    assert {p["nome"]: p["wifi"] and p["wifi"]["collegato"] for p in res["persone"]} == {"Anna": None, "Luca": False}
    assert c.where("person.luca") == "home"                                       # appena scelto: il conto parte da adesso
    await ws.send_json({"id": 2, "type": "riscaldamento_casa/update", "settings": {"wifi": WIFI}})
    assert {p["nome"]: p["wifi"]["collegato"] for p in (await ws.receive_json())["result"]["persone"]} == {"Anna": True, "Luca": False}
    gone = c.wifi["person.luca"].gone
    await _vai(hass, freezer, at(13), passo=300)
    hass.bus.async_fire("entity_registry_updated", {"action": "update", "old_entity_id": "device_tracker.w_luca", "entity_id": "device_tracker.w_luca2", "changes": {}})
    hass.states.async_set("device_tracker.w_luca2", "not_home", {"source_type": "router"})
    await hass.async_block_till_done()
    assert c.settings.wifi["person.luca"] == "device_tracker.w_luca2" and c.wifi["person.luca"].gone == gone


async def _riavvio_brusco(hass, part, disco, fino, freezer, stati):
    """Home Assistant si ferma adesso senza chiudere le integrazioni: su disco resta quello che era già scritto."""
    from copy import deepcopy
    await hass.async_block_till_done()
    prima = deepcopy(disco)
    await hass.config_entries.async_unload(part.hub_id)
    disco.clear()
    disco.update(prima)
    freezer.move_to(fino)
    for n, stato in stati.items():
        _wifi(hass, n, stato)
    assert await hass.config_entries.async_setup(part.hub_id)
    await hass.async_block_till_done()
    return hass.data[DATA_CASA]


async def test_wifi_riavvio_non_dimentica_che_l_app_ha_parlato(hass: HomeAssistant, freezer, hass_storage) -> None:
    part, _ = await _avvia_wifi(hass)
    await _vai(hass, freezer, at(13))
    for n in ("anna", "luca"):
        _wifi(hass, n, "not_home")
    await _vai(hass, freezer, at(13, 30))
    for n in ("anna", "luca"):
        _persona(hass, n, "home", 5)
    await _vai(hass, freezer, at(16), passo=300)
    c = await _riavvio_brusco(hass, part, hass_storage, at(16, 2), freezer, {"anna": "not_home", "luca": "not_home"})
    await _vai(hass, freezer, at(19), passo=300)
    assert c.where("person.anna") == "home" and _ent(hass, "nessuno").state == "off"


async def test_wifi_il_tempo_a_home_assistant_spento_non_conta(hass: HomeAssistant, freezer, hass_storage) -> None:
    part, _ = await _avvia_wifi(hass)
    await _vai(hass, freezer, at(13))
    for n in ("anna", "luca"):
        _wifi(hass, n, "not_home")
    await _vai(hass, freezer, at(13, 5))
    c = await _riavvio_brusco(hass, part, hass_storage, at(15, 10), freezer, {"anna": "not_home", "luca": "not_home"})
    await _vai(hass, freezer, at(15, 30))
    assert c.where("person.anna") == "home" and _ent(hass, "nessuno").state == "off"
    await _vai(hass, freezer, at(17, 20), passo=300)                              # staccati e muti davvero per due ore: fuori
    assert _ent(hass, "nessuno").state == "on"


async def test_wifi_tracker_del_router_anche_nella_persona(hass: HomeAssistant, freezer) -> None:
    """Il router si aggiorna ogni 30 secondi: non deve sembrare l'app che parla."""
    await _avvia_wifi(hass)
    c = hass.data[DATA_CASA]
    st = hass.states.get("person.anna")
    hass.states.async_set("person.anna", "home", {**st.attributes, "device_trackers": [*st.attributes["device_trackers"], "device_tracker.w_anna"]})
    await _vai(hass, freezer, at(12, 10))
    prima = c.seen["person.anna"]
    for i in range(5):
        _wifi(hass, "anna", "not_home", last_time_reachable=str(i))
        await _vai(hass, freezer, at(12, 11 + i))
    assert c.seen["person.anna"] == prima and c._trackers["person.anna"] == ("device_tracker.tel_anna",)


async def test_wifi_router_guasto_e_riavvio_chi_e_fuori_non_torna_in_casa(hass: HomeAssistant, freezer) -> None:
    part, _ = await _avvia_wifi(hass)
    await _vai(hass, freezer, at(12, 5))
    for n in ("anna", "luca"):
        _wifi(hass, n, "unavailable")
    await _vai(hass, freezer, at(12, 20))
    for n in ("anna", "luca"):
        _persona(hass, n, "not_home", 7)
    await _vai(hass, freezer, at(12, 30))
    assert _ent(hass, "nessuno").state == "on"
    assert await hass.config_entries.async_reload(part.hub_id)
    await hass.async_block_till_done()
    for m in range(31, 50):
        await _vai(hass, freezer, at(12, m))
        assert _ent(hass, "nessuno").state == "on", m


async def test_wifi_router_muto_poi_riavvio_non_conta_come_distacco(hass: HomeAssistant, freezer) -> None:
    part, _ = await _avvia_wifi(hass)
    await _vai(hass, freezer, at(13))
    for n in ("anna", "luca"):
        _wifi(hass, n, "not_home")
    await _vai(hass, freezer, at(13, 5))
    for n in ("anna", "luca"):
        _wifi(hass, n, "unavailable")
    await _vai(hass, freezer, at(16), passo=300)
    assert await hass.config_entries.async_reload(part.hub_id)
    await _vai(hass, freezer, at(16, 1))
    for n in ("anna", "luca"):
        _wifi(hass, n, "not_home")
    await _vai(hass, freezer, at(16, 30))
    assert _ent(hass, "nessuno").state == "off"


async def test_home_assistant_fermo_a_lungo_non_fa_avvisi_sui_telefoni(hass: HomeAssistant, freezer, hass_storage) -> None:
    part, calls = await _avvia_wifi(hass)
    await _vai(hass, freezer, at(12, 15))
    c = await _riavvio_brusco(hass, part, hass_storage, at(12, day=23), freezer, {"anna": "home", "luca": "home"})
    await _vai(hass, freezer, at(13, day=23), passo=300)
    assert calls == [] and c.stuck(c._awake) == {}


async def test_wifi_riavvio_appena_usciti(hass: HomeAssistant, freezer) -> None:
    """Il router li dà ancora collegati per qualche minuto dopo l'uscita: non è un rientro."""
    part, _ = await _avvia_wifi(hass)
    await _vai(hass, freezer, at(12, 30))
    for n in ("anna", "luca"):
        _persona(hass, n, "not_home", 8)
    await _vai(hass, freezer, at(12, 32))
    assert await hass.config_entries.async_reload(part.hub_id)
    for n in ("anna", "luca"):
        _wifi(hass, n, "home", giro=1)
    await _vai(hass, freezer, at(12, 36))
    for n in ("anna", "luca"):
        _wifi(hass, n, "not_home")
    await _vai(hass, freezer, at(12, 45))
    assert _ent(hass, "nessuno").state == "on"


async def test_fermo_breve_in_un_momento_tranquillo(hass: HomeAssistant, freezer, hass_storage) -> None:
    part, _ = await _avvia_wifi(hass)
    await _vai(hass, freezer, at(16), passo=300)
    c = await _riavvio_brusco(hass, part, hass_storage, at(16, 1), freezer, {"anna": "home", "luca": "home"})
    assert c._awake is None
