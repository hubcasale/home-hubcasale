"""«In casa non c'è nessuno: come procedo?»: la domanda sui telefoni per termostato e stufa, e la risposta."""
from copy import deepcopy
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import pytest
from homeassistant.core import Context, HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed

from custom_components.home_hubcasale.modules.riscaldamento.casa.controller import DATA_CASA
from custom_components.home_hubcasale.modules.riscaldamento.casa.logic import Settings as CasaSettings
from custom_components.home_hubcasale.modules.riscaldamento.domanda import EVENT_ACTION, Question, hour_text, parse_action
from custom_components.home_hubcasale.modules.riscaldamento.part import controllers
from custom_components.home_hubcasale.modules.riscaldamento.stufa.schedule import Schedule as StufaSchedule
from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import Settings as TermoSettings

from .riscaldamento_util import make_part
from .test_riscaldamento_stufa_timer import AWAY, FASCE, Banco, at

ROME = ZoneInfo("Europe/Rome")
GIORNO = {"enabled": True, "slots": [{"days": [0, 1, 2, 3, 4, 5, 6], "start": "06:00", "end": "22:00", "temp": 20.0}]}


class Telefoni:
    """Due persone con l'app: raccoglie gli avvisi e preme i pulsanti."""

    def __init__(self, hass: HomeAssistant, scelti=("anna", "luca")) -> None:
        self.hass, self.arrivati = hass, []
        reg = er.async_get(hass)
        for nome in ("anna", "luca"):
            ent = MockConfigEntry(domain="mobile_app", title=nome, data={"device_name": nome})
            ent.add_to_hass(hass)
            t = reg.async_get_or_create("device_tracker", "mobile_app", nome, suggested_object_id=f"tel_{nome}", config_entry=ent).entity_id
            hass.states.async_set(f"person.{nome}", "home", {"device_trackers": [t], "friendly_name": nome.title(), "user_id": f"u_{nome}"})

            async def _notify(call, _n=nome):
                self.arrivati.append((_n, call.data.get("title"), call.data["message"], call.data.get("data") or {}))
            hass.services.async_register("notify", f"mobile_app_{nome}", _notify)
        self.scelti = scelti

    def collega(self) -> None:
        self.hass.data[DATA_CASA].update_settings(CasaSettings(alert_people=tuple(f"person.{n}" for n in self.scelti)))

    @property
    def domande(self):
        return [a for a in self.arrivati if a[3].get("actions")]

    async def premi(self, quale: int, chi: str = "anna", domanda: int = -1) -> None:
        self.hass.bus.async_fire(EVENT_ACTION, {"action": self.domande[domanda][3]["actions"][quale]["action"]}, context=Context(user_id=f"u_{chi}"))
        await self.hass.async_block_till_done()


async def _vai(hass, freezer, quando, passo=30):
    from homeassistant.util import dt as dt_util
    t = dt_util.now()
    while t < quando:
        t = min(quando, t + timedelta(seconds=passo))
        freezer.move_to(t)
        async_fire_time_changed(hass, t)
        await hass.async_block_till_done()


class Casa:
    """Un termostato semplice col programma, la casa vuota e i telefoni."""

    def __init__(self, hass, freezer, disco) -> None:
        self.hass, self.freezer, self.disco = hass, freezer, disco

    async def avvia(self, scelti=("anna", "luca"), programma=GIORNO, collegati=None, **opzioni):
        hass = self.hass
        await hass.config.async_set_time_zone("Europe/Rome")
        self.freezer.move_to(at(12))
        self.tel = Telefoni(hass, scelti)

        async def _temp(call):
            hass.states.async_set("climate.t", hass.states.get("climate.t").state, {**hass.states.get("climate.t").attributes, "temperature": call.data["temperature"]})

        async def _modo(call):
            hass.states.async_set("climate.t", call.data["hvac_mode"], hass.states.get("climate.t").attributes)
        hass.services.async_register("climate", "set_temperature", _temp)
        hass.services.async_register("climate", "set_hvac_mode", _modo)
        hass.states.async_set("climate.t", "heat", {"temperature": 20.0, "current_temperature": 19.0, "hvac_modes": ["off", "heat"]})
        hass.states.async_set(AWAY, "off")
        self.part = make_part(hass, "termostato", "Termostato", {"climate": "climate.t", "away_entity": AWAY, **(collegati or {})}, {"away_ask": True, "away_minutes": 30, **opzioni})
        assert await hass.config_entries.async_setup(self.part.hub_id)
        await hass.async_block_till_done()
        self.tel.collega()
        if programma:
            from custom_components.home_hubcasale.modules.riscaldamento.termostato.schedule import Schedule
            self.c.set_schedule(Schedule.from_dict(programma))
        await hass.async_block_till_done()
        return self.c

    @property
    def c(self):
        return controllers(self.hass)[self.part.entry_id]

    @property
    def obiettivo(self):
        return self.hass.states.get("climate.t").attributes["temperature"]

    async def casa(self, stato):
        self.hass.states.async_set(AWAY, stato)
        await self.hass.async_block_till_done()

    async def riavvio(self, fino, sensore):
        await self.hass.async_block_till_done()
        prima = deepcopy(self.disco)
        await self.hass.config_entries.async_unload(self.part.hub_id)
        self.disco.clear()
        self.disco.update(prima)
        self.freezer.move_to(fino)
        self.hass.states.async_set(AWAY, "unavailable")
        assert await self.hass.config_entries.async_setup(self.part.hub_id)
        await self.hass.async_block_till_done()
        await _vai(self.hass, self.freezer, fino + timedelta(minutes=1))
        await self.casa(sensore)


@pytest.fixture
async def t(hass: HomeAssistant, freezer, hass_storage):
    return Casa(hass, freezer, hass_storage)


async def test_termostato_chiede_e_va_all_antigelo_solo_se_glielo_dicono(t, hass, freezer) -> None:
    c = await t.avvia()
    await t.casa("on")
    await _vai(hass, freezer, at(12, 29))
    assert t.tel.arrivati == []
    await _vai(hass, freezer, at(12, 35))
    assert [d[0] for d in t.tel.domande] == ["anna", "luca"] and "20 °C fino alle 22:00" in t.tel.domande[0][2]
    assert t.obiettivo == 20.0 and not c.away_applied and c.info()["question"] == "aperta"
    await t.tel.premi(0, "luca")
    assert t.obiettivo == 5.0 and c.away_applied and c.info()["question"] == "riposo"
    assert len(t.tel.arrivati) == 4 and "L'ha scelto Luca" in t.tel.arrivati[-1][2] and t.tel.arrivati[-1][3] == {"tag": t.tel.domande[0][3]["tag"]}
    await t.tel.premi(1, "anna")                               # la seconda risposta non cambia niente
    assert t.obiettivo == 5.0 and len(t.tel.arrivati) == 4
    await t.casa("off")
    assert t.obiettivo == 20.0 and c.question is None
    await t.tel.premi(0)                                       # pulsante premuto dopo il rientro
    assert t.obiettivo == 20.0 and t.tel.arrivati[-1][1] == "Domanda scaduta"


async def test_termostato_senza_risposta_o_continua(t, hass, freezer) -> None:
    c = await t.avvia()
    await t.casa("on")
    await _vai(hass, freezer, at(20), passo=120)
    assert t.obiettivo == 20.0 and len(t.tel.domande) == 2
    await t.tel.premi(1)
    await _vai(hass, freezer, at(21, 50), passo=120)
    assert t.obiettivo == 20.0 and not c.away_applied and len(t.tel.domande) == 2
    await _vai(hass, freezer, at(12, day=22), passo=300)
    assert len(t.tel.domande) == 2                             # ha risposto: non si richiede
    await t.casa("off")
    await t.casa("on")
    await _vai(hass, freezer, at(12, 40, day=22), passo=120)
    assert len(t.tel.domande) == 4                             # nuova uscita, nuova domanda


async def test_termostato_ripete_la_domanda_ma_non_di_notte(t, hass, freezer) -> None:
    await t.avvia()
    await t.casa("on")
    await _vai(hass, freezer, at(6, 50, day=22), passo=300)
    assert len(t.tel.domande) == 2
    await _vai(hass, freezer, at(7, 10, day=22), passo=300)
    assert len(t.tel.domande) == 4
    await t.tel.premi(0, domanda=0)                            # vale anche rispondere al primo avviso
    assert t.obiettivo == 5.0
    await t.casa("off")
    await hass.async_block_till_done()


async def test_termostato_rientro_senza_risposta_toglie_la_domanda(t, hass, freezer) -> None:
    c = await t.avvia()
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    await t.casa("off")
    assert [a[2] for a in t.tel.arrivati[-2:]] == ["clear_notification"] * 2 and c.question is None and t.obiettivo == 20.0


async def test_termostato_la_domanda_sopravvive_al_riavvio(t, hass, freezer) -> None:
    await t.avvia()
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    await t.riavvio(at(12, 50), "on")
    t.tel.collega()
    await _vai(hass, freezer, at(14), passo=60)
    assert len(t.tel.domande) == 2 and t.obiettivo == 20.0
    await t.tel.premi(0)
    assert t.obiettivo == 5.0
    await t.riavvio(at(14, 10), "on")
    t.tel.collega()
    await _vai(hass, freezer, at(15), passo=60)
    assert t.obiettivo == 5.0 and t.c.away_applied and len(t.tel.domande) == 2


async def test_termostato_niente_da_chiedere_o_nessun_telefono(t, hass, freezer) -> None:
    c = await t.avvia(programma=None)
    c.set_mode("spento")
    await hass.async_block_till_done()
    await t.casa("on")
    await _vai(hass, freezer, at(14), passo=60)
    assert t.tel.arrivati == [] and c.info()["question"] is None
    await t.casa("off")
    t.tel.scelti = ()
    t.tel.collega()
    c.set_mode("manuale")
    await hass.async_block_till_done()
    await t.casa("on")
    await _vai(hass, freezer, at(15), passo=60)
    assert t.tel.arrivati == [] and t.obiettivo == 20.5 and c.info()["can_ask"] is False
    t.tel.scelti = ("anna",)                                   # appena c'è un telefono, chiede
    t.tel.collega()
    await _vai(hass, freezer, at(15, 1))
    assert len(t.tel.domande) == 1 and "tiene 20,5 °C" in t.tel.domande[0][2]


async def test_termostato_preferenza_spenta_a_domanda_aperta(t, hass, freezer) -> None:
    c = await t.avvia()
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    c.update_settings(TermoSettings.from_dict({**c.settings.to_dict(), "away_ask": False}))
    await hass.async_block_till_done()
    assert c.away_applied and t.obiettivo == 5.0 and t.tel.arrivati[-1][2] == "clear_notification"


# ---------------------------------------------------------------- stufa
CHIEDI = {"empty_ask": True}


@pytest.fixture
async def b(hass: HomeAssistant, freezer, hass_storage):
    freezer.move_to(at(10))
    banco = Banco(hass, freezer, hass_storage)
    banco.tel = Telefoni(hass)
    return banco


async def _stufa(b, fasce=False, **opzioni):
    c = await b.avvia({**CHIEDI, **opzioni})
    b.tel.collega()
    if fasce:
        c.set_schedule(StufaSchedule.from_dict(FASCE))
    b.hass.states.async_set(AWAY, "on")
    await b.hass.async_block_till_done()
    return c


async def test_stufa_timer_si_accende_se_glielo_dicono(b) -> None:
    c = await _stufa(b)
    c.start_timer(120, "12:00", "riposo")
    await b.vai(at(11, 29))
    assert b.tel.arrivati == []
    await b.vai(at(11, 31))
    assert len(b.tel.domande) == 2 and "Il timer la accende alle 12:00 fino alle 14:00" in b.tel.domande[0][2]
    await b.tel.premi(0, "anna")
    assert not b.acceso() and "L'ha scelto Anna" in b.tel.arrivati[-1][2]
    await b.vai(at(12, 1))
    assert b.acceso() and c.timer_running
    await b.vai(at(14, 1))
    assert not b.acceso() and b.avvisi == [] and c.question is None


async def test_stufa_timer_risposta_in_ritardo_e_riavvio(b) -> None:
    c = await _stufa(b)
    c.start_timer(120, "12:00", "riposo")
    await b.vai(at(12, 10))
    assert not b.acceso() and c.timer is not None and b.avvisi == []
    c = await b.blackout(at(12, 20), away="on")
    b.tel.collega()
    await b.tel.premi(0)
    await b.vai(at(12, 21))
    assert b.acceso() and c.timer_running and len(b.tel.domande) == 2


async def test_stufa_timer_senza_risposta(b) -> None:
    c = await _stufa(b)
    c.start_timer(120, "12:00", "riposo")
    await b.vai(at(13, 25), passo=60)
    assert not b.acceso() and c.timer is not None
    await b.vai(at(13, 35), passo=60)
    assert c.timer is None and "turn_on" not in b.calls and "in casa non c'è nessuno" in b.avvisi[-1].data["message"]
    assert "clear_notification" in [a[2] for a in b.tel.arrivati]


async def test_stufa_timer_aspetta_poi_rientro(b) -> None:
    c = await _stufa(b)
    c.start_timer(120, "12:00", "riposo")
    await b.vai(at(11, 40))
    await b.tel.premi(1)
    await b.vai(at(12, 20))
    assert not b.acceso() and c.info()["question"] == "aspetta"
    b.hass.states.async_set(AWAY, "off")
    await b.vai(at(12, 27))
    assert b.acceso() and c.question is None
    await b.vai(at(14, 1))
    assert not b.acceso()


async def test_stufa_timer_aspetta_e_nessuno_rientra_non_avvisa(b) -> None:
    c = await _stufa(b)
    c.start_timer(120, "12:00", "riposo")
    await b.vai(at(11, 40))
    await b.tel.premi(1)
    await b.vai(at(13, 35), passo=60)
    assert c.timer is None and b.avvisi == [] and "turn_on" not in b.calls


async def test_stufa_programma(b) -> None:
    c = await _stufa(b, fasce=True)
    await b.vai(at(12, 29))
    assert b.tel.arrivati == []
    await b.vai(at(13, 10))
    assert not b.acceso() and len(b.tel.domande) == 2 and c.waiting_home == "vuota"
    assert "Il programma la accende alle 13:00 fino alle 15:00" in b.tel.domande[0][2]
    await b.tel.premi(0)
    await b.vai(at(13, 12))
    assert b.acceso()
    await b.vai(at(15, 1))
    assert not b.acceso()
    b.w(1)                                                     # raffreddata
    await b.vai(at(12, 35, day=22), passo=120)                 # il giorno dopo richiede
    assert len(b.tel.domande) == 4
    await b.vai(at(14, 45, day=22), passo=60)
    assert not b.acceso() and c.question is None
    await b.tel.premi(0)                                       # troppo tardi: non promette e non accende
    assert b.tel.arrivati[-1][1] == "Domanda scaduta"
    await b.vai(at(15, 5, day=22), passo=60)
    assert not b.acceso()


async def test_stufa_non_chiede_se_non_serve(b) -> None:
    c = await _stufa(b, fasce=True)
    b.hass.states.async_set("switch.presa", "off")
    await b.vai(at(12, 40))
    assert b.tel.arrivati == []                                # la presa è spenta: non si accenderebbe comunque
    b.hass.states.async_set("switch.presa", "on")
    await b.vai(at(12, 42))
    assert len(b.tel.domande) == 2
    c.set_schedule(StufaSchedule.from_dict({**FASCE, "enabled": False}))
    await b.hass.async_block_till_done()
    assert c.question is None and b.tel.arrivati[-1][2] == "clear_notification"
    b.hass.states.async_set(AWAY, "off")
    c.set_schedule(StufaSchedule.from_dict(FASCE))
    await b.vai(at(13, 6))
    assert b.acceso() and len(b.tel.domande) == 2


async def test_termostato_manuale_riprende_al_rientro(t, hass, freezer) -> None:
    c = await t.avvia(programma=None)
    hass.states.async_set("climate.t", "heat", {**hass.states.get("climate.t").attributes, "temperature": 21.0})
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    assert "tiene 21 °C" in t.tel.domande[0][2]
    await t.tel.premi(0)
    assert t.obiettivo == 5.0
    await t.riavvio(at(13), "on")
    t.tel.collega()
    await t.casa("off")
    assert t.obiettivo == 21.0 and t.c._back is None


async def test_termostato_invio_non_riuscito_si_riprova(t, hass, freezer) -> None:
    from homeassistant.exceptions import HomeAssistantError
    c = await t.avvia(scelti=("anna",))
    rotto = [True]

    async def _notify(call):
        if rotto[0]:
            raise HomeAssistantError("rete")
        t.tel.arrivati.append(("anna", call.data.get("title"), call.data["message"], call.data.get("data") or {}))
    hass.services.async_register("notify", "mobile_app_anna", _notify)
    await t.casa("on")
    await _vai(hass, freezer, at(12, 40))
    assert t.tel.domande == []
    rotto[0] = False
    await _vai(hass, freezer, at(12, 47))
    assert len(t.tel.domande) == 1
    await _vai(hass, freezer, at(14))
    assert len(t.tel.domande) == 1 and c.question_state == "aperta"


async def test_termostato_risposta_a_una_domanda_vecchia_non_copre_la_nuova(t, hass, freezer) -> None:
    await t.avvia()
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    await t.casa("off")
    await t.casa("on")
    await _vai(hass, freezer, at(13, 10))
    assert len(t.tel.domande) == 4
    await t.tel.premi(0, "luca", domanda=0)
    ultimo = t.tel.arrivati[-1]
    assert ultimo[0] == "luca" and ultimo[1] == "Domanda scaduta" and ultimo[3]["tag"] != t.tel.domande[-1][3]["tag"]
    assert t.obiettivo == 20.0
    await t.tel.premi(0)
    assert t.obiettivo == 5.0


async def test_termostato_muto_durante_il_rientro(t, hass, freezer) -> None:
    c = await t.avvia()
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    prima = hass.states.get("climate.t")
    hass.states.async_set("climate.t", "unavailable")
    await t.tel.premi(0)
    await t.casa("off")
    await _vai(hass, freezer, at(13))
    assert c.question is None
    await t.casa("on")
    hass.states.async_set("climate.t", prima.state, prima.attributes)
    await _vai(hass, freezer, at(13, 20))
    assert not c.away_applied and t.obiettivo == 20.0          # uscita nuova: si aspetta e si richiede
    await _vai(hass, freezer, at(13, 32))
    assert len(t.tel.domande) == 4


async def test_termostato_risposta_col_sensore_muto(t, hass, freezer) -> None:
    await t.avvia()
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    await t.casa("unavailable")
    await t.tel.premi(0)
    assert t.obiettivo == 5.0
    await t.casa("on")
    await _vai(hass, freezer, at(13))
    assert t.obiettivo == 5.0


async def test_termostato_spento_da_fuori_toglie_la_domanda_e_riacceso_la_rifa(t, hass, freezer) -> None:
    c = await t.avvia()
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    c.set_mode("spento")
    await _vai(hass, freezer, at(12, 37))
    assert c.question is None and t.tel.arrivati[-1][2] == "clear_notification"
    c.set_mode("manuale")
    await _vai(hass, freezer, at(12, 39))
    assert len(t.tel.domande) == 4


async def test_termostato_la_minima_si_puo_fermare(t, hass, freezer) -> None:
    hass.states.async_set("sensor.stanza", "18.0")
    c = await t.avvia(programma=None, collegati={"temperature_sensor": "sensor.stanza"}, floor_enabled=True, floor_day=17, floor_night=16, room_sensor_control=True)
    c.set_mode("spento")
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    assert "La minima tiene la casa almeno a 17 °C" in t.tel.domande[0][2]
    await t.tel.premi(0)
    hass.states.async_set("sensor.stanza", "14.0")
    await _vai(hass, freezer, at(13, 30))
    assert not c.floor_calling and t.obiettivo == 5.0


async def test_chi_non_riceve_piu_gli_avvisi_non_resta_con_la_domanda(t, hass, freezer) -> None:
    await t.avvia()
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    t.tel.scelti = ("anna",)
    t.tel.collega()
    await t.tel.premi(0, "anna")
    assert {a[0] for a in t.tel.arrivati[-2:]} == {"anna", "luca"} and all("L'ha scelto Anna" in a[2] for a in t.tel.arrivati[-2:])


async def test_stufa_fascia_cominciata_a_home_assistant_fermo(b) -> None:
    c = await _stufa(b, fasce=True)
    await b.vai(at(12, 40))
    c = await b.blackout(at(13, 15), away="on")
    b.tel.collega()
    await b.vai(at(13, 20))
    assert not b.acceso() and c.question_state == "aperta"
    await b.tel.premi(0)
    await b.vai(at(13, 21))
    assert b.acceso()


async def test_stufa_il_si_al_timer_non_vale_per_la_fascia(b) -> None:
    c = await _stufa(b)
    c.set_schedule(StufaSchedule.from_dict({"enabled": True, "slots": [{"days": [0], "start": "13:00", "end": "18:00"}]}))
    c.start_timer(120, "12:00", "programma")
    await b.vai(at(11, 40))
    await b.tel.premi(0)
    await b.vai(at(13, 50), passo=60)
    assert b.acceso()
    await b.vai(at(14, 3))
    assert not b.acceso() and len(b.tel.domande) == 4 and "fino alle 18:00" in b.tel.domande[-1][2]
    b.w(1)
    await b.tel.premi(0)
    await b.vai(at(14, 20))
    assert b.acceso()


async def test_stufa_togliere_chiedi_a_casa_vuota_non_accende(b) -> None:
    from custom_components.home_hubcasale.modules.riscaldamento.stufa.logic import Settings
    c = await _stufa(b, fasce=True)
    await b.vai(at(13, 20))
    c.update_settings(Settings.from_dict({**c.settings.to_dict(), "empty_ask": False}))
    await b.vai(at(14))
    assert "turn_on" not in b.calls and b.tel.arrivati[-1][2] == "clear_notification"


async def test_stufa_accesa_da_fuori_il_timer_la_spegne(b) -> None:
    c = await _stufa(b)
    c.start_timer(60, "12:00", "riposo")
    await b.vai(at(12, 5))
    assert c.info()["waiting_home"] == "timer" and c.next_event is None
    b.risponde("on")
    await b.vai(at(12, 7))
    assert c.timer_running and c.question is None
    await b.vai(at(13, 1))
    assert not b.acceso() and b.avvisi == []


async def test_stufa_fascia_cambiata_dopo_il_si(b) -> None:
    c = await _stufa(b, fasce=True)
    await b.vai(at(12, 40))
    await b.tel.premi(0)
    c.set_schedule(StufaSchedule.from_dict({"enabled": True, "slots": [{"days": [0], "start": "13:00", "end": "17:00"}]}))
    await b.vai(at(13, 5))
    assert not b.acceso() and len(b.tel.domande) == 4 and "fino alle 17:00" in b.tel.domande[-1][2]
    assert "clear_notification" not in [a[2] for a in b.tel.arrivati]


async def test_stufa_domanda_scaduta_a_home_assistant_fermo_sparisce(b) -> None:
    c = await _stufa(b, fasce=True)
    await b.vai(at(12, 40))
    c = await b.blackout(at(15, 5), away="on")
    b.tel.collega()
    await b.vai(at(15, 7))
    assert c.question is None and b.tel.arrivati[-1][2] == "clear_notification"


async def test_stufa_fasce_vicine_usciti_col_sensore_muto(b) -> None:
    c = await b.avvia(CHIEDI)
    b.tel.collega()
    c.set_schedule(StufaSchedule.from_dict({"enabled": True, "slots": [{"days": [0], "start": "11:00", "end": "12:50"}, {"days": [0], "start": "13:00", "end": "17:00"}]}))
    await b.vai(at(12, 55), passo=60)
    assert b.acceso()
    b.hass.states.async_set(AWAY, "unavailable")
    await b.vai(at(13, 2))
    assert b.acceso()
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(13, 4))
    assert not b.acceso() and len(b.tel.domande) == 2


def _fasce(*orari):
    return StufaSchedule.from_dict({"enabled": True, "slots": [{"days": [0], "start": i, "end": f} for i, f in orari]})


async def test_stufa_timer_a_fine_fascia_non_la_prolunga(b) -> None:
    """Accesa con gente in casa, poi escono: la fascia la spegne, e per il timer si chiede."""
    c = await b.avvia(CHIEDI)
    b.tel.collega()
    c.set_schedule(_fasce(("10:30", "12:00")))
    c.start_timer(120, "12:00", "riposo")
    await b.vai(at(11))
    assert b.acceso()
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(12, 3))
    assert not b.acceso() and not c.timer_running
    assert len(b.tel.domande) == 2 and "Il timer la accende" in b.tel.domande[0][2]


async def test_stufa_timer_dentro_una_fascia_permessa(b) -> None:
    c = await _stufa(b)
    c.set_schedule(_fasce(("13:00", "18:00")))
    await b.vai(at(12, 35))
    await b.tel.premi(0)
    c.start_timer(120, "14:00", "programma")
    await b.vai(at(17, 50), passo=60)
    assert b.acceso() and len(b.tel.domande) == 2              # il sì diceva fino alle 18
    await b.vai(at(18, 2))
    assert not b.acceso()


@pytest.mark.parametrize("inizio", ["20:00", None])
async def test_stufa_timer_col_si_sostituito(b, inizio) -> None:
    """Il permesso scade alla sua ora (o a quella del timer nuovo avviato adesso), poi la fascia si chiede."""
    c = await _stufa(b)
    c.set_schedule(_fasce(("13:00", "22:00")))
    c.start_timer(120, "12:00", "programma")
    await b.vai(at(11, 40))
    await b.tel.premi(0)
    await b.vai(at(13, 30), passo=60)
    assert b.acceso()
    c.start_timer(60, inizio, "programma")
    await b.vai(at(13, 58))
    assert b.acceso()
    await b.vai(at(14, 3) if inizio else at(14, 33))
    assert not b.acceso()
    b.w(1)
    await b.vai(at(14, 36))
    assert len(b.tel.domande) == 4


async def test_stufa_lettura_breve_alla_partenza(b) -> None:
    c = await _stufa(b)
    c.set_schedule(_fasce(("13:00", "18:00")))
    c.start_timer(120, "12:00", "programma")
    await b.vai(at(11, 40))
    await b.tel.premi(0)
    await b.vai(at(11, 59))
    b.hass.states.async_set(AWAY, "off")
    await b.vai(at(12, 1))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(14, 3))
    assert not b.acceso()


@pytest.mark.parametrize("riavvio", [False, True])
async def test_stufa_rientro_poco_prima_della_scadenza_resta_accesa(b, riavvio) -> None:
    c = await _stufa(b)
    c.set_schedule(_fasce(("13:00", "18:00")))
    c.start_timer(120, "12:00", "programma")
    await b.vai(at(11, 40))
    await b.tel.premi(0)
    await b.vai(at(13, 57))
    b.hass.states.async_set(AWAY, "off")
    if riavvio:
        await b.hass.async_block_till_done()
        c = await b.blackout(at(13, 58), switch="on", power="80", away="off")
        b.tel.collega()
    b.calls.clear()
    await b.vai(at(14, 30))
    assert b.acceso() and "turn_off" not in b.calls and c._yes_until is None


async def test_stufa_fasce_vicine_lettura_breve(b) -> None:
    c = await b.avvia(CHIEDI)
    b.tel.collega()
    c.set_schedule(_fasce(("11:00", "12:50"), ("13:00", "17:00")))
    await b.vai(at(12, 54), passo=60)
    b.hass.states.async_set(AWAY, "unavailable")
    await b.vai(at(13, 1))
    b.hass.states.async_set(AWAY, "off")
    await b.vai(at(13, 2))
    assert b.acceso()
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(13, 4))
    assert not b.acceso()


async def test_termostato_timer_poi_antigelo_non_resta_alla_temperatura_del_timer(t, hass, freezer) -> None:
    c = await t.avvia(programma=None)
    c.set_mode("spento")
    c.start_timer(120, 22.0)
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    await t.tel.premi(0)
    await _vai(hass, freezer, at(17), passo=300)
    await t.casa("off")
    await _vai(hass, freezer, at(18), passo=300)
    assert t.obiettivo == 5.0


@pytest.mark.parametrize("come", ["scheda", "climate"])
async def test_termostato_spento_da_fuori_al_rientro_resta_spento(t, hass, freezer, come) -> None:
    c = await t.avvia(programma=None)
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    await t.tel.premi(0)
    await _vai(hass, freezer, at(13))
    if come == "scheda":
        c.set_mode("spento")
    else:
        hass.states.async_set("climate.t", "off", hass.states.get("climate.t").attributes)
    await hass.async_block_till_done()
    await _vai(hass, freezer, at(13, 5))
    await t.casa("off")
    await _vai(hass, freezer, at(14))
    st = hass.states.get("climate.t")
    assert st.state == "off" or t.obiettivo == 5.0


async def test_termostato_timer_da_fuori_per_trovare_caldo_poi_come_prima(t, hass, freezer) -> None:
    c = await t.avvia(programma=None)
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    await t.tel.premi(0)
    await _vai(hass, freezer, at(14), passo=300)
    c.start_timer(120, 21.0)
    await _vai(hass, freezer, at(15), passo=300)
    await t.casa("off")
    assert t.obiettivo == 21.0
    await _vai(hass, freezer, at(16, 5), passo=300)
    assert t.obiettivo == 20.0 and c._back is None


async def test_termostato_programma_senza_fasce(t, hass, freezer) -> None:
    c = await t.avvia(programma={"enabled": True, "slots": []})
    c.set_target(22.0)
    await hass.async_block_till_done()
    await t.casa("on")
    await _vai(hass, freezer, at(12, 35))
    assert "tiene 22 °C" in t.tel.domande[0][2]
    await t.tel.premi(0)
    assert t.obiettivo == 5.0
    await t.casa("off")
    assert t.obiettivo == 22.0


async def test_stufa_timer_adesso_dopo_il_si_alla_fascia(b) -> None:
    c = await _stufa(b, fasce=True)
    await b.vai(at(12, 35))
    await b.tel.premi(0)
    await b.vai(at(12, 45))
    c.start_timer(240)
    await b.vai(at(16, 40), passo=60)
    assert b.acceso() and c.timer_running
    await b.vai(at(16, 47))
    assert not b.acceso()


async def test_stufa_timer_a_fine_fascia_con_lettura_breve(b) -> None:
    c = await b.avvia(CHIEDI)
    b.tel.collega()
    c.set_schedule(_fasce(("10:30", "12:00")))
    c.start_timer(120, "12:00", "riposo")
    await b.vai(at(11))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(11, 58), passo=60)
    b.hass.states.async_set(AWAY, "off")
    await b.vai(at(12, 2))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(12, 5))
    assert not b.acceso() and len(b.tel.domande) == 2


async def test_stufa_solo_blocco_fasce_vicine_come_prima(b) -> None:
    """Con «chiedi» spento, chi esce a stufa accesa la lascia accesa fino a fine fascia."""
    c = await b.avvia({"program_needs_home": True})
    c.set_schedule(_fasce(("11:00", "12:50"), ("13:00", "17:00")))
    await b.vai(at(12, 57), passo=60)
    b.hass.states.async_set(AWAY, "unavailable")
    await b.vai(at(13, 2))
    b.hass.states.async_set(AWAY, "on")
    await b.vai(at(16, 50), passo=60)
    assert b.acceso()


async def test_termostato_che_si_spegne_riprende_al_rientro(t, hass, freezer) -> None:
    await t.avvia(programma=None, frost_keep_heat=False)
    await t.casa("on")
    await _vai(hass, freezer, at(12, 40))
    await t.tel.premi(0)
    assert hass.states.get("climate.t").state == "off"
    await _vai(hass, freezer, at(13))
    hass.states.async_set("climate.t", "off", {**hass.states.get("climate.t").attributes, "current_temperature": 18.5})
    await _vai(hass, freezer, at(14))
    await t.casa("off")
    assert hass.states.get("climate.t").state == "heat" and t.obiettivo == 20.0


@pytest.mark.parametrize("caso", ["spento in casa", "seconda uscita"])
async def test_termostato_timer_e_obiettivo_messo_da_parte(t, hass, freezer, caso) -> None:
    c = await t.avvia(programma=None)
    await t.casa("on")
    await _vai(hass, freezer, at(12, 40))
    await t.tel.premi(0)
    await _vai(hass, freezer, at(14), passo=300)
    c.start_timer(180, 21.0)
    await _vai(hass, freezer, at(14, 30), passo=300)
    await t.casa("off")
    await _vai(hass, freezer, at(15), passo=300)
    if caso == "spento in casa":
        hass.states.async_set("climate.t", "off", hass.states.get("climate.t").attributes)
        await _vai(hass, freezer, at(17, 30), passo=300)
        assert t.obiettivo == 5.0
        return
    await t.casa("on")
    await _vai(hass, freezer, at(15, 40), passo=60)
    await t.tel.premi(0)
    await _vai(hass, freezer, at(18), passo=300)
    assert t.obiettivo == 5.0
    await t.casa("off")
    assert t.obiettivo == 20.0


async def test_avvisi_con_lo_stesso_tag_in_fila(b) -> None:
    """Il clear lento non deve cancellare la domanda partita subito dopo."""
    import asyncio
    await _stufa(b)
    casa, arrivati = b.hass.data[DATA_CASA], []

    async def _lento(call):
        if call.data["message"] == "clear_notification":
            await asyncio.sleep(0)
            await asyncio.sleep(0)
        arrivati.append(call.data["message"])
    b.hass.services.async_register("notify", "mobile_app_anna", _lento)
    casa._send(["mobile_app_anna"], "clear_notification", tag="x")
    casa._send(["mobile_app_anna"], "domanda", tag="x")
    await b.hass.async_block_till_done()
    assert arrivati == ["clear_notification", "domanda"]


async def test_prova_degli_avvisi_con_la_risposta(b) -> None:
    await _stufa(b)
    assert b.hass.data[DATA_CASA].test_alert() == ["mobile_app_anna", "mobile_app_luca"]
    await b.hass.async_block_till_done()
    await b.tel.premi(0, "luca")
    assert b.tel.arrivati[-1][2] == "Risposta ricevuta da Luca: funziona."
    n = len(b.tel.arrivati)
    b.hass.bus.async_fire(EVENT_ACTION, {"action": "ALTRO_1_2_3"})
    b.hass.bus.async_fire(EVENT_ACTION, {})
    await b.hass.async_block_till_done()
    assert len(b.tel.arrivati) == n


@pytest.mark.parametrize("seme", range(10))
async def test_stufa_mai_accesa_a_casa_vuota_senza_un_si(b, seme) -> None:
    """Uscite, rientri, timer, blackout, Shelly muto e risposte a caso: a casa vuota si accende solo se qualcuno ha detto di sì."""
    import random
    from homeassistant.util import dt as dt_util
    r = random.Random(seme)
    c = await _stufa(b, fasce=r.random() < 0.7)
    b.lento = True
    vuota_da = dt_util.now()
    diario: list[str] = []
    while dt_util.now() < at(20):
        caso = r.random()
        if caso < 0.12:
            stato = r.choice(["on", "on", "off", "unavailable"])
            vuota_da = (vuota_da or dt_util.now()) if stato == "on" else None
            b.hass.states.async_set(AWAY, stato)
        elif caso < 0.22:
            fra = dt_util.now() + timedelta(minutes=r.randrange(6, 90))
            c.start_timer(r.choice([30, 60, 120]), f"{fra:%H:%M}", r.choice(["programma", "riposo"]))
        elif caso < 0.25:
            c.start_timer(0)
        elif caso < 0.40 and b.tel.domande:
            await b.tel.premi(r.choice([0, 1]))
        elif caso < 0.43:
            b.muto = not b.muto
        elif caso < 0.46:
            c = await b.blackout(min(at(20), dt_util.now() + timedelta(minutes=r.choice([2, 15, 70]))))
            b.tel.collega()
        era, n = b.acceso(), len(b.calls)
        si = c.question_state == "accendi"
        diario.append(f"{dt_util.now():%H:%M} caso {caso:.2f} casa {b.hass.states.get(AWAY).state} acceso {era} muto {b.muto} W {b.hass.states.get('sensor.presa_w').state} "
                      f"timer {c.timer} domanda {c.question} attesa {c._pending} ultima {c.last_action} {b.calls[-3:]}")
        w = float(b.hass.states.get("sensor.presa_w").state)
        b.w((80 if w >= 80 else 300) if era else (127 if w > 127 else 1))
        await b.vai(dt_util.now() + timedelta(minutes=2))
        scaduto = c._yes_until is not None and dt_util.now() - c._yes_until > timedelta(minutes=6)
        assert not (scaduto and b.acceso() and not b.muto and b.hass.states.get(AWAY).state == "on"), "permesso scaduto e ancora accesa"
        if "turn_on" in b.calls[n:] and not era and vuota_da is not None and dt_util.now() - vuota_da > timedelta(minutes=5):
            assert si or c.question_state == "accendi", f"{dt_util.now():%H:%M} accesa a casa vuota senza un sì\n" + "\n".join(diario[-9:])


async def test_testi_e_azioni(hass: HomeAssistant) -> None:
    await hass.config.async_set_time_zone("Europe/Rome")
    n = at(12)
    assert [hour_text(x, n) for x in (at(19, 30), at(6, day=22), at(6, day=26))] == ["19:30", "06:00 di domani", "06:00 di sabato"]
    assert parse_action("HHC_01ABC_f00_riposo") == ("01ABC", "f00", "riposo")
    assert parse_action("ALTRO_a_b_c") is None and parse_action(None) is None and parse_action("HHC_a_b") is None
    q = Question("uscita", n, answer="riposo")
    assert Question.from_dict(q.to_dict()) == q and Question.from_dict({"key": 1}) is None and Question.from_dict(None) is None
