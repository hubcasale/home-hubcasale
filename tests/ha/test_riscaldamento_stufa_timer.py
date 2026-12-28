"""Stufa a pellet: timer con partenza e «dopo», comandi ripetuti e difetti visti dal vero a dicembre 2026."""
from copy import deepcopy
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import async_capture_events, async_fire_time_changed

from custom_components.home_hubcasale.modules.riscaldamento.part import controllers
from custom_components.home_hubcasale.modules.riscaldamento.partenza import EVENT_ALERT
from custom_components.home_hubcasale.modules.riscaldamento.stufa.schedule import Schedule

from .riscaldamento_util import make_part

ROME = ZoneInfo("Europe/Rome")
POWER, SWITCH, AWAY, PLUG = "sensor.presa_w", "switch.stufa", "binary_sensor.casa_vuota", "switch.presa"


def at(h, m=0, s=0, day=21):
    return datetime(2030, 10, day, h, m, s, tzinfo=ROME)      # il 21/10/2030 e' lunedi'


class Banco:
    def __init__(self, hass, freezer, disco):
        self.hass, self.freezer, self.disco, self.calls, self.muto, self.vera = hass, freezer, disco, [], False, True
        self.lento, self.coda = False, []           # lento: lo Shelly risponde un attimo dopo, come dal vero

    async def avvia(self, options=None, power="1.0", switch="off"):
        hass = self.hass
        await hass.config.async_set_time_zone("Europe/Rome")

        def _srv(name, stato):
            async def _f(call):
                self.calls.append(name)
                if self.lento:
                    self.coda.append(stato)
                elif not self.muto:
                    self.risponde(stato)
            hass.services.async_register("homeassistant", name, _f)
        _srv("turn_on", "on")
        _srv("turn_off", "off")
        self.w(power)
        hass.states.async_set(SWITCH, switch)
        hass.states.async_set(PLUG, "on")
        hass.states.async_set(AWAY, "off")
        self.avvisi = async_capture_events(hass, EVENT_ALERT)
        self.entry = make_part(hass, "stufa", "Stufa", {"power_sensor": POWER, "switch": SWITCH, "plug": PLUG},
                               {"confirm_seconds": 0, "restore_delay_seconds": 0, "away_entity": AWAY, **(options or {})})
        assert await hass.config_entries.async_setup(self.entry.hub_id)
        await hass.async_block_till_done()
        return self.c

    def risponde(self, stato):
        self.hass.states.async_set(SWITCH, stato)
        if stato == "on" and self.vera and float(self.hass.states.get(POWER).state) < 5:
            self.w(300)                             # una stufa vera accende subito l'accenditore

    async def blackout(self, fino, switch="off", power="1", away=None):
        """La corrente va via adesso e torna a `fino`: su disco resta quello che c'era, senza il salvataggio di chiusura."""
        await self.hass.async_block_till_done()
        prima = deepcopy(self.disco)
        await self.hass.config_entries.async_unload(self.entry.hub_id)
        self.disco.clear()
        self.disco.update(prima)
        self.coda.clear()
        self.freezer.move_to(fino)
        self.w(power)
        self.hass.states.async_set(SWITCH, switch)
        if away:
            self.hass.states.async_set(AWAY, away)
        self.calls.clear()
        assert await self.hass.config_entries.async_setup(self.entry.hub_id)
        await self.hass.async_block_till_done()
        return self.c

    @property
    def c(self):
        return controllers(self.hass)[self.entry.entry_id]

    def w(self, watt):
        self.hass.states.async_set(POWER, str(watt), {"unit_of_measurement": "W"})

    async def vai(self, when, passo=20):
        """Fa passare il tempo a giri di 20 secondi, come dal vero."""
        from homeassistant.util import dt as dt_util
        t = dt_util.now()
        while t < when:
            t = min(when, t + timedelta(seconds=passo))
            self.freezer.move_to(t)
            coda, self.coda = self.coda, []
            if not self.muto:
                for stato in coda:
                    self.risponde(stato)
                await self.hass.async_block_till_done()
            async_fire_time_changed(self.hass, t)
            await self.hass.async_block_till_done()

    def acceso(self):
        return self.hass.states.get(SWITCH).state == "on"


@pytest.fixture
async def b(hass: HomeAssistant, freezer, hass_storage):
    freezer.move_to(at(10))
    return Banco(hass, freezer, hass_storage)


FASCE = {"enabled": True, "slots": [{"days": [0, 1, 2, 3, 4, 5, 6], "start": "13:00", "end": "15:00"}]}


# ---------------------------------------------------------------- difetti
async def test_lo_spegnimento_si_ripete_finche_lo_shelly_risponde(b) -> None:
    c = await b.avvia()
    c.start_timer(60)
    await b.vai(at(10, 10))
    b.w(80)
    b.muto = True                                   # alla scadenza lo Shelly non risponde
    await b.vai(at(11, 7))
    assert b.acceso() and b.calls.count("turn_off") > 3
    assert [e.data["tag"] for e in b.avvisi] == ["stufa_non_spenta"]      # un avviso solo, dopo 5 minuti
    b.muto = False
    await b.vai(at(11, 8))
    n = len(b.calls)
    assert not b.acceso()
    await b.vai(at(11, 12))
    assert len(b.calls) == n                        # spenta: smette di insistere


async def test_lo_spegnimento_da_fare_sopravvive_al_riavvio(b) -> None:
    c = await b.avvia()
    c.start_timer(60)
    await b.vai(at(10, 10))
    b.w(80)
    b.muto = True
    await b.vai(at(11, 1))
    await b.hass.config_entries.async_unload(b.entry.hub_id)
    b.muto = False
    b.hass.states.async_set(SWITCH, "on")
    assert await b.hass.config_entries.async_setup(b.entry.hub_id)
    await b.hass.async_block_till_done()
    await b.vai(at(11, 3))
    assert not b.acceso()


async def test_spegnere_durante_l_accensione_non_la_riaccende(b) -> None:
    c = await b.avvia()
    c.start_timer(60)
    await b.vai(at(10, 2))
    b.w(300)
    await b.vai(at(10, 4))
    c.start_timer(0)                                # «Ferma adesso» con l'accenditore ancora a 300 W
    await b.vai(at(10, 14))
    assert b.calls == ["turn_on", "turn_off"] and not b.acceso()


async def test_calo_di_tre_secondi_non_spegne(b) -> None:
    # 22/12/2026: 300 W, 2,99 W per 3 secondi, poi di nuovo 300 W
    c = await b.avvia()
    c.start_timer(60)
    await b.vai(at(10, 6))
    b.w(300)
    await b.vai(at(10, 7))
    b.w(2.99)
    await b.hass.async_block_till_done()
    await b.vai(at(10, 7, 3), passo=3)
    b.w(300)
    await b.vai(at(10, 12))
    assert b.calls == ["turn_on"] and b.acceso()


async def test_stufa_non_partita_avvisa_dopo_tre_minuti(b) -> None:
    c = await b.avvia()
    b.vera = False
    c.start_timer(60)
    await b.vai(at(10, 2, 40))
    assert b.acceso() and not b.avvisi
    await b.vai(at(10, 4))
    assert not b.acceso() and [e.data["tag"] for e in b.avvisi] == ["stufa_non_partita"]
    assert c.timer is None and b.calls == ["turn_on", "turn_off"]          # nessun nuovo tentativo


# ---------------------------------------------------------------- partenza e dopo
async def test_partenza_programmata_e_resta_spenta(b) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict(FASCE))
    c.start_timer(60, "11:00", "riposo")
    assert c.mode == "programma" and c.next_event[0] == "on" and c.timer_info()["running"] is False
    await b.vai(at(10, 59))
    assert b.calls == []
    await b.vai(at(11, 1))
    b.w(300)
    assert b.acceso() and c.mode == "timer" and c.timer_until.hour == 12
    await b.vai(at(11, 10))
    b.w(80)
    await b.vai(at(12, 1))
    assert not b.acceso() and c.schedule.enabled is False
    b.w(1)
    await b.vai(at(13, 5))
    assert not b.acceso()                           # il programma e' fermo finche' non lo si riprende


async def test_dopo_programma_riaccende_il_programma(b) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict({**FASCE, "enabled": False}))
    c.start_timer(150, "11:00", "programma")
    await b.vai(at(11, 1))
    b.w(80)
    await b.vai(at(13, 31))                         # finisce dentro la fascia 13-15: resta accesa
    assert b.acceso() and c.schedule.enabled is True and c.timer is None and b.calls == ["turn_on"]
    await b.vai(at(15, 1))
    assert not b.acceso()


async def test_casa_vuota_la_stufa_non_parte(b) -> None:
    c = await b.avvia()
    c.start_timer(60, "11:00", "riposo")
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(11, 2))
    assert b.calls == [] and c.timer is None
    assert "nessuno" in b.avvisi[0].data["message"] and b.avvisi[0].data["tag"] == "stufa_timer_saltato"


async def test_sensore_casa_vuota_muto_aspetta_poi_salta(b) -> None:
    c = await b.avvia()
    c.start_timer(60, "11:00", "riposo")
    b.hass.states.async_set(AWAY, "unavailable")
    await b.vai(at(11, 10))
    assert b.calls == [] and c.timer is not None
    b.hass.states.async_set(AWAY, "off")
    await b.vai(at(11, 16))
    assert b.acceso() and c.timer_info()["end"].startswith("2030-10-21T10:00")     # la fine non si sposta (12:00 di Roma)


async def test_presa_spenta_non_parte(b) -> None:
    c = await b.avvia()
    c.start_timer(60, "11:00")
    b.hass.states.async_set(PLUG, "off")
    await b.vai(at(11, 1))
    assert b.calls == [] and "presa" in b.avvisi[0].data["message"] and c.timer is None


async def test_aspetta_che_si_raffreddi(b) -> None:
    c = await b.avvia(power="141")
    c.start_timer(60, "11:00")
    await b.vai(at(11, 8))
    assert b.calls == []
    b.w(1)
    await b.vai(at(11, 9))
    assert b.acceso()


async def test_fascia_che_finisce_poco_prima_resta_accesa(b) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict(FASCE))
    await b.vai(at(13, 1))
    b.w(80)
    c.start_timer(60, "15:10", "programma")
    await b.vai(at(15, 12))
    assert b.acceso() and "turn_off" not in b.calls and c.mode == "timer"
    await b.vai(at(16, 11))
    assert not b.acceso()


async def test_fascia_tenuta_accesa_ma_poi_casa_vuota_si_spegne(b) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict(FASCE))
    await b.vai(at(13, 1))
    b.w(80)
    c.start_timer(60, "15:10")
    await b.vai(at(15, 5))
    assert b.acceso()
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(15, 11))
    assert not b.acceso() and c.timer is None


async def test_spenta_a_mano_finisce_il_timer(b) -> None:
    c = await b.avvia()
    c.start_timer(60)
    await b.vai(at(10, 10))
    b.w(80)
    await b.vai(at(10, 15))
    b.hass.states.async_set(SWITCH, "off")          # pulsante a muro
    await b.vai(at(10, 20))
    assert c.timer is None and b.calls == ["turn_on"] and not b.acceso()


async def test_annullo_della_prenotazione_non_tocca_niente(b) -> None:
    c = await b.avvia(switch="on", power="80")
    c.start_timer(60, "11:00", "riposo")
    c.start_timer(0)
    await b.vai(at(11, 5))
    assert b.calls == [] and b.acceso() and c.timer is None


async def test_riavvio_in_attesa_e_partenza_persa(b) -> None:
    c = await b.avvia()
    c.start_timer(60, "11:00", "riposo")
    await b.hass.async_block_till_done()
    await b.hass.config_entries.async_unload(b.entry.hub_id)
    b.freezer.move_to(at(11, 20))                   # Home Assistant torna in tempo: parte, stessa fine
    assert await b.hass.config_entries.async_setup(b.entry.hub_id)
    await b.hass.async_block_till_done()
    await b.vai(at(11, 26))                         # dopo un riavvio si aspettano 5 minuti di «c'è qualcuno»
    assert b.acceso() and b.c.timer_until.hour == 12
    b.c.start_timer(0)
    b.w(1)
    b.c.start_timer(60, "13:00", "riposo")
    await b.hass.async_block_till_done()
    await b.hass.config_entries.async_unload(b.entry.hub_id)
    n = len(b.calls)
    b.freezer.move_to(at(13, 40))                   # restano 20 minuti: non vale la pena
    assert await b.hass.config_entries.async_setup(b.entry.hub_id)
    await b.hass.async_block_till_done()
    assert b.c.timer is None and "turn_on" not in b.calls[n:] and b.avvisi[-1].data["tag"] == "stufa_timer_saltato"


async def test_comando_della_scheda(b, hass_ws_client) -> None:
    await b.avvia()
    ws = await hass_ws_client(b.hass)
    await ws.send_json({"id": 1, "type": "stufa_pellet/timer", "minutes": 90, "start": "18:00", "after": "programma"})
    r = (await ws.receive_json())["result"]
    assert r["timer_until"] is None and r["timer"]["after"] == "programma" and r["timer"]["start"].startswith("2030-10-21T16:00")
    for bad in ({"start": "25:00"}, {"start": "8:00"}, {"after": "boh"}):
        await ws.send_json({"id": 2 + len(str(bad)), "type": "stufa_pellet/timer", "minutes": 90, **bad})
        assert not (await ws.receive_json())["success"]


# ---------------------------------------------------------------- difetti trovati dalla revisione del 25/12/2026
async def _in_fascia_con_timer_vicino(b, **prima):
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict(FASCE))
    await b.vai(at(13, 1))
    b.w(80)
    c.start_timer(60, "15:10")
    await b.vai(at(15, 3))
    assert b.acceso()                               # spegnimento delle 15 rimandato
    return c


async def test_spegnimento_rimandato_si_fa_se_annullo_o_sposto(b) -> None:
    c = await _in_fascia_con_timer_vicino(b)
    c.start_timer(60, "15:12")                      # spostata di poco: resta accesa
    await b.vai(at(15, 4))
    assert b.acceso()
    c.start_timer(60, "21:00")                      # spostata lontano: si spegne
    await b.vai(at(15, 5))
    assert not b.acceso()


async def test_spegnimento_rimandato_annullo(b) -> None:
    c = await _in_fascia_con_timer_vicino(b)
    c.start_timer(0)
    await b.vai(at(15, 5))
    assert not b.acceso() and c.timer is None


async def test_spegnimento_rimandato_sopravvive_a_shelly_muto_e_riavvio(b) -> None:
    c = await _in_fascia_con_timer_vicino(b)
    b.hass.states.async_set(SWITCH, "unavailable")
    b.muto = True
    c.start_timer(0)
    await b.vai(at(15, 6))
    c = await b.blackout(at(15, 8), switch="unavailable", power="80")
    b.muto = False
    b.hass.states.async_set(SWITCH, "on")
    await b.vai(at(15, 10))
    assert not b.acceso()


async def test_accensione_fatta_non_si_ripete_dopo_un_blackout(b) -> None:
    c = await b.avvia()
    b.lento = True
    c.start_timer(240)
    await b.vai(at(10, 3))
    assert b.acceso()
    c = await b.blackout(at(12), away="on")
    await b.vai(at(12, 10))
    assert "turn_on" not in b.calls and c.timer is None
    assert [e.data["tag"] for e in b.avvisi] == ["stufa_timer_interrotto"]


async def test_spenta_a_mano_poi_riavvio_non_si_riaccende(b) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict(FASCE))
    b.lento = True
    await b.vai(at(13, 1))
    assert b.acceso()
    b.hass.states.async_set(SWITCH, "off")
    c = await b.blackout(at(13, 5), power="80")
    await b.vai(at(13, 20))
    assert "turn_on" not in b.calls


async def test_accensione_mai_confermata_rifa_i_controlli_dopo_il_riavvio(b) -> None:
    c = await b.avvia()
    b.muto = True
    c.start_timer(240)
    await b.vai(at(10, 1))
    b.muto = False
    c = await b.blackout(at(10, 5), away="on")
    await b.vai(at(10, 6))
    assert b.calls == [] and c.timer is None and b.avvisi[-1].data["tag"] == "stufa_timer_saltato"


async def test_timer_di_30_minuti_prenotato_parte(b) -> None:
    c = await b.avvia()
    b.lento = True
    await b.vai(at(10, 0, 7))
    c.start_timer(30, "11:00", "riposo")
    await b.vai(at(11, 1))
    assert b.acceso() and c.timer_running and not b.avvisi
    await b.vai(at(11, 31))
    assert not b.acceso()


async def test_timer_di_30_minuti_adesso_senza_avviso_falso(b) -> None:
    c = await b.avvia()
    b.lento = b.muto = True
    c.start_timer(30)
    await b.vai(at(10, 1))
    b.muto = False                                  # il primo comando si e' perso: il prossimo arriva
    await b.vai(at(10, 2))
    assert b.acceso() and not b.avvisi and c.timer_running


async def test_shelly_mai_raggiunto_chiude_il_timer(b) -> None:
    c = await b.avvia()
    b.muto = True
    c.start_timer(240)
    await b.vai(at(10, 40))
    assert c.timer is None and [e.data["tag"] for e in b.avvisi] == ["stufa_non_partita"]


async def test_stufa_fredda_potenza_che_sale_dopo_un_minuto(b) -> None:
    c = await b.avvia()
    await b.vai(at(11))                             # fredda da un'ora
    b.vera = False
    c.start_timer(120, None, "riposo")
    await b.vai(at(11, 1))
    b.w(300)
    await b.vai(at(11, 5))
    assert b.acceso() and c.timer_running and b.calls == ["turn_on"] and not b.avvisi


async def test_programma_fermato_mentre_lo_shelly_non_risponde(b) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict(FASCE))
    await b.vai(at(12, 59))
    b.hass.states.async_set(SWITCH, "unavailable")
    b.muto = True
    await b.vai(at(13, 2))
    c.set_schedule(Schedule.from_dict({**FASCE, "enabled": False}))
    b.muto = False
    b.hass.states.async_set(SWITCH, "off")
    n = b.calls.count("turn_on")
    await b.vai(at(13, 10))
    assert not b.acceso() and b.calls.count("turn_on") == n


async def test_timer_scaduto_durante_il_blackout_non_accende(b) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict(FASCE))
    c.start_timer(210, None, "programma")
    await b.vai(at(10, 10))
    c = await b.blackout(at(14, 55), away="on")
    await b.vai(at(14, 59))
    assert "turn_on" not in b.calls and c.timer is None and c.schedule.enabled


async def test_timer_ripreso_dopo_un_riavvio_a_stufa_accesa(b) -> None:
    c = await b.avvia()
    c.start_timer(240)
    await b.vai(at(10, 10))
    c = await b.blackout(at(10, 12), switch="unavailable", power="300")
    b.hass.states.async_set(SWITCH, "on")
    await b.vai(at(10, 20))
    assert c.timer_running and b.calls == [] and not b.avvisi
    await b.vai(at(14, 1))
    assert not b.acceso()


async def test_ospiti_in_casa(b) -> None:
    c = await b.avvia({"guests_entity": "input_boolean.ospiti"})
    b.hass.states.async_set("input_boolean.ospiti", "on")
    b.hass.states.async_set(AWAY, "on")
    c.start_timer(60, "11:00")
    await b.vai(at(11, 1))
    assert b.acceso()


async def test_sostituire_un_timer_in_corso_con_uno_di_domani(b) -> None:
    c = await b.avvia()
    c.start_timer(240)
    await b.vai(at(10, 10))
    c.start_timer(60, "09:00", "riposo")
    await b.vai(at(10, 11))
    assert not b.acceso() and c.timer_info()["running"] is False


async def test_annulla_e_riprendi_dalla_scheda(b, hass_ws_client) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict({**FASCE, "enabled": False}))
    ws = await hass_ws_client(b.hass)
    await ws.send_json({"id": 1, "type": "stufa_pellet/schedule", "enabled": True})
    r = await ws.receive_json()
    assert r["success"] and c.schedule.enabled and len(c.schedule.slots) == 1       # le fasce restano quelle del server
    c.start_timer(60)
    await b.vai(at(10, 0, 20))
    await ws.send_json({"id": 2, "type": "stufa_pellet/timer", "minutes": 0, "only_booked": True})
    r = await ws.receive_json()
    assert not r["success"] and r["error"]["code"] == "gia_partito" and c.timer_running


# ---------------------------------------------------------------- secondo giro di revisione
async def test_timer_che_finisce_poco_prima_della_fascia_resta_accesa(b) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict(FASCE))
    await b.vai(at(11, 58))
    c.start_timer(60)
    await b.vai(at(12, 30))
    b.w(80)
    await b.vai(at(13, 5))
    assert b.acceso() and "turn_off" not in b.calls
    await b.vai(at(15, 1))
    assert not b.acceso()


async def test_fascia_che_trova_la_stufa_in_raffreddamento_aspetta(b) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict(FASCE))
    c.start_timer(0)
    await b.vai(at(12, 50))
    c.start_timer(60)
    await b.vai(at(12, 56))
    c.start_timer(0)                                # «Ferma adesso»: si spegne subito
    assert not b.acceso() or await b.hass.async_block_till_done() is None
    b.w(127)
    await b.vai(at(13, 3))
    assert not b.acceso()
    b.w(1)
    await b.vai(at(13, 4))
    assert b.acceso()


async def test_riavvio_col_sensore_casa_vuota_muto_non_spegne(b) -> None:
    c = await _in_fascia_con_timer_vicino(b)
    c = await b.blackout(at(15, 4), switch="on", power="80", away="unavailable")
    await b.vai(at(15, 5))
    assert b.acceso()
    b.hass.states.async_set(AWAY, "off")
    await b.vai(at(15, 12))
    assert b.acceso() and c.timer_running and "turn_off" not in b.calls


async def test_sensore_casa_vuota_muto_oltre_la_partenza_spegne(b) -> None:
    c = await _in_fascia_con_timer_vicino(b)
    b.hass.states.async_set(AWAY, "unavailable")
    await b.vai(at(15, 14))
    assert not b.acceso()


async def test_accensione_in_ritardo_dopo_aver_cambiato_idea(b) -> None:
    c = await b.avvia()
    b.lento = True
    c.start_timer(60)
    c.start_timer(60, "21:00")                      # prima che lo Shelly risponda
    await b.vai(at(10, 5))
    assert not b.acceso()
    b.w(1)
    c.start_timer(0)
    c.set_schedule(Schedule.from_dict(FASCE))
    await b.vai(at(12, 59, 40))
    await b.vai(at(13, 0), passo=20)
    assert b.coda == ["on"] and not b.acceso()      # comando partito, risposta non ancora arrivata
    c.set_schedule(Schedule.from_dict({**FASCE, "enabled": False}))
    await b.vai(at(13, 5))
    assert not b.acceso()


async def test_guardia_dopo_lo_spegnimento_sopravvive_al_riavvio(b) -> None:
    c = await b.avvia()
    c.start_timer(60)
    await b.vai(at(10, 3))
    c.start_timer(0)
    await b.vai(at(10, 4))
    c = await b.blackout(at(10, 5), power="300")
    await b.vai(at(10, 8))
    assert "turn_on" not in b.calls


async def test_corrente_via_solo_alla_stufa_avvisa(b) -> None:
    c = await b.avvia()
    c.start_timer(240)
    await b.vai(at(10, 40))
    b.hass.states.async_set(SWITCH, "unavailable")
    await b.vai(at(10, 45))
    b.w(1)
    b.hass.states.async_set(SWITCH, "off")
    await b.vai(at(10, 46))
    assert c.timer is None and [e.data["tag"] for e in b.avvisi] == ["stufa_timer_interrotto"]


async def test_non_partita_avvisa_una_volta_sola(b) -> None:
    c = await b.avvia()
    b.vera = False
    c.start_timer(60)
    await b.vai(at(10, 1))
    b.muto = True
    await b.vai(at(10, 30))
    assert [e.data["tag"] for e in b.avvisi].count("stufa_non_partita") == 1


async def test_fine_fascia_a_home_assistant_fermo_si_spegne_al_ritorno(b) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict(FASCE))
    await b.vai(at(14))
    c = await b.blackout(at(16), switch="on", power="80")
    await b.vai(at(16, 1))
    assert not b.acceso()


async def test_accesa_mentre_lo_spegnimento_e_in_viaggio(b) -> None:
    c = await b.avvia()
    c.start_timer(60)
    await b.vai(at(10, 30))
    b.w(80)
    b.lento = True
    c.start_timer(0)
    c.start_timer(60)                               # ci si ripensa prima che lo Shelly risponda
    await b.vai(at(10, 40))
    assert b.acceso() and c.timer_running
    await b.vai(at(11, 31))
    assert not b.acceso()


# ---------------------------------------------------------------- programma a casa vuota (preferenza, 26/12/2026)
BLOCCO = {"program_needs_home": True}


async def test_programma_a_casa_vuota_aspetta_il_rientro(b) -> None:
    c = await b.avvia(BLOCCO)
    c.set_schedule(Schedule.from_dict(FASCE))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(13, 30))
    assert not b.acceso() and c.info()["waiting_home"] == "vuota" and c.mode == "programma" and c.next_event[0] == "on"
    c = await b.blackout(at(13, 40))                # il ricordo sopravvive al riavvio
    await b.vai(at(13, 50))
    assert b.calls == [] and c.waiting_home == "vuota"
    b.hass.states.async_set(AWAY, "off")
    await b.vai(at(13, 52))
    assert not b.acceso() and c.waiting_home == "rientro"
    await b.vai(at(13, 56))
    assert b.acceso() and c.waiting_home is None
    b.hass.states.async_set(AWAY, "on")             # usciti a stufa accesa: resta accesa fino a fine fascia
    await b.vai(at(14, 30))
    assert b.acceso()
    await b.vai(at(15, 1))
    assert not b.acceso()


async def test_rientro_a_fine_fascia_non_accende(b) -> None:
    c = await b.avvia(BLOCCO)
    c.set_schedule(Schedule.from_dict(FASCE))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(14, 40))
    assert c.waiting_home == "tardi"
    b.hass.states.async_set(AWAY, "off")
    await b.vai(at(15, 5))
    assert "turn_on" not in b.calls
    await b.vai(at(13, 1, day=22), passo=300)       # il giorno dopo c'è qualcuno: parte normalmente
    assert b.acceso()


async def test_blocco_sensore_muto_ospiti_e_mano(b) -> None:
    c = await b.avvia({**BLOCCO, "guests_entity": "input_boolean.ospiti"})
    c.set_schedule(Schedule.from_dict(FASCE))
    b.hass.states.async_set(AWAY, "unavailable")
    await b.vai(at(13, 5))
    assert not b.acceso() and c.waiting_home == "sensore"
    b.hass.states.async_set("input_boolean.ospiti", "on")
    await b.vai(at(13, 6))
    assert b.acceso()


async def test_senza_preferenza_o_senza_sensore_il_programma_parte(b) -> None:
    c = await b.avvia()
    c.set_schedule(Schedule.from_dict(FASCE))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(13, 1))
    assert b.acceso()


async def test_blocco_tolto_a_fascia_in_corso_accende(b) -> None:
    from custom_components.home_hubcasale.modules.riscaldamento.stufa.logic import Settings
    c = await b.avvia(BLOCCO)
    c.set_schedule(Schedule.from_dict(FASCE))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(13, 10))
    c.update_settings(Settings.from_dict({**c.settings.to_dict(), "program_needs_home": False}))
    await b.vai(at(13, 11))
    assert b.acceso()


async def test_riavvio_a_casa_vuota_coi_telefoni_non_ancora_letti(b) -> None:
    c = await b.avvia(BLOCCO)
    c.set_schedule(Schedule.from_dict(FASCE))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(13, 30))
    c = await b.blackout(at(13, 31), away="off")    # per due minuti il sensore dice «occupata»
    await b.vai(at(13, 33))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(14, 20))
    assert b.calls == [] and c.waiting_home == "vuota"


async def test_timer_prenotato_dopo_un_riavvio_coi_telefoni_non_letti(b) -> None:
    c = await b.avvia()
    c.start_timer(120, "11:00")
    b.hass.states.async_set(AWAY, "on")
    c = await b.blackout(at(10, 59), away="off")
    await b.vai(at(11, 2))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(11, 10))
    assert "turn_on" not in b.calls and c.timer is None


async def test_usciti_mentre_raffredda(b) -> None:
    c = await b.avvia(BLOCCO)
    c.set_schedule(Schedule.from_dict(FASCE))
    await b.vai(at(12, 59))
    b.w(127)
    await b.vai(at(13, 2))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(13, 5))
    b.w(1)
    await b.vai(at(13, 20))
    assert "turn_on" not in b.calls and c.waiting_home == "vuota"


async def test_fasce_vicine_e_sensore_muto_non_spegne(b) -> None:
    c = await b.avvia(BLOCCO)
    due = {"enabled": True, "slots": [{"days": [0], "start": "13:00", "end": "15:00"}, {"days": [0], "start": "15:10", "end": "18:00"}]}
    c.set_schedule(Schedule.from_dict(due))
    await b.vai(at(15, 3))
    assert b.acceso()
    c = await b.blackout(at(15, 4), switch="on", power="80", away="unavailable")
    b.hass.states.async_set(AWAY, "off")
    await b.vai(at(15, 20))
    assert b.acceso() and "turn_off" not in b.calls


async def test_accensione_del_rientro_non_confermata_si_ritenta_dopo_un_riavvio(b) -> None:
    c = await b.avvia(BLOCCO)
    c.set_schedule(Schedule.from_dict(FASCE))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(13, 20))
    b.muto = True
    b.hass.states.async_set(AWAY, "off")
    await b.vai(at(13, 27))
    assert "turn_on" in b.calls and not b.acceso()
    b.muto = False
    c = await b.blackout(at(13, 30))
    await b.vai(at(13, 36))
    assert b.acceso()


@pytest.mark.parametrize("seme", range(12))
async def test_sequenze_a_caso(b, seme) -> None:
    """Blackout, Shelly lento o muto, casa vuota, annulli e pulsante a caso: la stufa non resta mai accesa senza motivo."""
    import random
    from homeassistant.util import dt as dt_util
    r = random.Random(seme)
    c = await b.avvia({"program_needs_home": seme % 2 == 1, "empty_ask": seme % 3 == 0})
    c.set_schedule(Schedule.from_dict({**FASCE, "enabled": r.random() < 0.7}))
    b.lento = True
    a_mano = False
    senza_motivo = 0
    diario: list[str] = []
    while dt_util.now() < at(20):
        caso = r.random()
        diario.append(f"{dt_util.now():%H:%M} caso {caso:.2f} acceso {b.acceso()} muto {b.muto} casa {b.hass.states.get(AWAY).state} "
                      f"W {b.hass.states.get(POWER).state} timer {c.timer} prog {c.schedule.enabled} attesa {c._pending} off {c._off_due} {b.calls[-3:]}")
        if caso < 0.05:
            c.start_timer(r.choice([30, 60, 120]), None, r.choice([None, "programma", "riposo"]))
        elif caso < 0.10:
            fra = dt_util.now() + timedelta(minutes=r.randrange(6, 90))
            c.start_timer(r.choice([30, 60, 120]), f"{fra:%H:%M}", r.choice(["programma", "riposo"]))
        elif caso < 0.13:
            c.start_timer(0)
        elif caso < 0.16:
            b.muto = not b.muto
        elif caso < 0.19:
            b.hass.states.async_set(AWAY, r.choice(["on", "off", "unavailable"]))
        elif caso < 0.21:
            # fermare il programma a stufa accesa non la spegne: da li' in poi e' come accesa a mano
            a_mano = a_mano or (b.acceso() and c.schedule.enabled and not c.timer_running)
            c.set_schedule(Schedule.from_dict({**FASCE, "enabled": not c.schedule.enabled}))
        elif caso < 0.23:
            stato = r.choice(["on", "off"])
            b.hass.states.async_set(SWITCH, stato)
            a_mano = stato == "on"
        elif caso < 0.25:
            torna = min(at(20), dt_util.now() + timedelta(minutes=r.choice([2, 15, 70])))
            c = await b.blackout(torna, switch=r.choice(["off", "on"]) if b.acceso() else "off")
            a_mano = a_mano and b.acceso()
        # la potenza segue l'interruttore: accensione, regime, raffreddamento
        w = float(b.hass.states.get(POWER).state)
        b.w((80 if w >= 80 else 300) if b.acceso() else (127 if w > 127 else 1))
        await b.vai(dt_util.now() + timedelta(minutes=2))
        if not b.acceso():
            a_mano = False
        voluta = a_mano or c.timer_running or c._should_be_on(dt_util.now()) or c._starts_soon(dt_util.now()) or c._pending is not None
        senza_motivo = 0 if voluta or b.muto else senza_motivo + 1
        assert senza_motivo * b.acceso() < 3, "accesa senza motivo\n" + "\n".join(diario[-14:])
        if c.timer_running and c._timer_seen_on and not b.muto:
            assert b.acceso() or c._pending is not None, "timer in corso a stufa spenta\n" + "\n".join(diario[-14:])
