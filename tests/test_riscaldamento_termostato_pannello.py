"""Il termostato a muro come termostato collegato: conversione del programma (fasce della scheda <-> fasce per giorno
del pannello) e modalità dallo stato del pannello."""
import pytest

from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import (
    MODE_MANUAL, MODE_OFF, MODE_OFF_PROGRAM, MODE_PROGRAM, MODE_TIMER, Settings,
)
from custom_components.home_hubcasale.modules.riscaldamento.termostato.pannello import (
    PanelScheduleError, days_to_schedule, panel_mode, parse_day, schedule_to_days, settings_to_panel,
)
from custom_components.home_hubcasale.modules.riscaldamento.termostato.schedule import Schedule

# il programma di Home Hubcasale del 15/12/2026, copiato sul pannello
HH = Schedule.from_dict({"enabled": True, "slots": [
    {"days": [0, 1, 2, 3, 4], "start": "05:00", "end": "08:00", "temp": 19.5},
    {"days": [0, 1, 2, 3, 4], "start": "20:00", "end": "01:00", "temp": 19.5},
    {"days": [5, 6], "start": "06:00", "end": "09:00", "temp": 19.5},
    {"days": [5, 6], "start": "20:00", "end": "00:00", "temp": 19.5},
]})
PANNELLO = ["05:00-08:00 19.5; 20:00-01:00 19.5"] * 5 + ["06:00-09:00 19.5; 20:00-24:00 19.5"] * 2


def test_dalla_scheda_al_pannello() -> None:
    assert schedule_to_days(HH) == PANNELLO


def test_dal_pannello_alla_scheda_unisce_i_giorni() -> None:
    s = days_to_schedule(PANNELLO, True)
    assert s is not None and s.enabled
    assert [sl.to_dict() for sl in s.slots] == [
        {"days": [0, 1, 2, 3, 4], "start": "05:00", "end": "08:00", "temp": 19.5},
        {"days": [0, 1, 2, 3, 4], "start": "20:00", "end": "01:00", "temp": 19.5},
        {"days": [5, 6], "start": "06:00", "end": "09:00", "temp": 19.5},
        {"days": [5, 6], "start": "20:00", "end": "24:00", "temp": 19.5},
    ]


def test_andata_e_ritorno_stesse_temperature() -> None:
    from datetime import datetime, timedelta
    back = days_to_schedule(schedule_to_days(HH), True)
    t = datetime(2026, 12, 14)                           # lunedì
    for k in range(0, 7 * 1440, 15):
        when = t + timedelta(minutes=k)
        assert back.target_at(when) == HH.target_at(when), when


def test_giorni_vuoti() -> None:
    assert schedule_to_days(Schedule(True, ())) == ["-"] * 7
    assert days_to_schedule(["-"] * 7, False) == Schedule(False, ())


def test_troppe_fasce_in_un_giorno() -> None:
    s = Schedule.from_dict({"enabled": True, "slots": [
        {"days": [2], "start": f"{h:02d}:00", "end": f"{h:02d}:30", "temp": 20} for h in range(7)]})
    with pytest.raises(PanelScheduleError, match="Mercoledì ha 7 fasce"):
        schedule_to_days(s)


def test_fasce_doppie_in_un_giorno_contano_una_volta() -> None:
    s = Schedule.from_dict({"enabled": True, "slots": [
        {"days": [0, 1], "start": "06:00", "end": "08:00", "temp": 20},
        {"days": [0], "start": "06:00", "end": "08:00", "temp": 20}]})
    assert schedule_to_days(s)[0] == "06:00-08:00 20.0"


@pytest.mark.parametrize("testo, atteso", [
    ("-", []), ("", []), ("06:00-08:00 20.5", [(360, 480, 20.5)]), ("06:00-08:00 20,5", [(360, 480, 20.5)]),
    ("unavailable", None), (None, None), ("06:00 20", None), ("06:00-06:00 20", None), ("06:00-08:00 x", None),
])
def test_lettura_di_un_giorno(testo, atteso) -> None:
    assert parse_day(testo) == atteso


def test_un_giorno_illeggibile_non_cambia_il_programma() -> None:
    assert days_to_schedule(PANNELLO[:6] + ["unavailable"], True) is None


@pytest.mark.parametrize("hvac, stato, modo", [
    ("auto", "Programma fino alle 22:30", MODE_PROGRAM),
    ("auto", "Programma: alle 20:00 19.5°", MODE_PROGRAM),
    ("auto", "Fuori programma fino alle 22:30", MODE_OFF_PROGRAM),
    ("auto", "Timer fino alle 18:40", MODE_TIMER),
    ("off", "Timer fino alle 18:40", MODE_TIMER),
    ("heat", "Manuale", MODE_MANUAL),
    ("off", "Spento", MODE_OFF),
    ("auto", "Casa vuota", MODE_PROGRAM),
    (None, None, MODE_OFF),
])
def test_modalita_dal_pannello(hvac, stato, modo) -> None:
    assert panel_mode(hvac, stato) == modo


def test_preferenze_verso_il_pannello() -> None:
    s = Settings.from_dict({"room_hysteresis": 1, "room_confirm_minutes": 3, "floor_enabled": True, "floor_day": 17.5,
                            "floor_night": 16, "floor_hysteresis": 1, "floor_night_start": "22:00", "floor_night_end": "05:00"})
    assert settings_to_panel(s) == {"isteresi": 1.0, "conferma": 3, "antigelo": 5.0, "minime": True, "minima_giorno": 17.5,
                                    "minima_notte": 16.0, "minime_isteresi": 1.0, "notte_dalle": "22:00:00", "notte_fino": "05:00:00"}


# ---------------------------------------------------------------- stanze (17/12/2026)
from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import normalize_rooms  # noqa: E402
from custom_components.home_hubcasale.modules.riscaldamento.termostato.pannello import rooms_hash, rooms_text  # noqa: E402


def test_stanze_normalizzate() -> None:
    r = normalize_rooms([
        {"name": "  Soggiorno ", "entity": "sensor.s", "weight": "1.3", "kind": "giorno"},
        {"name": "Camera|Matilde", "entity": "sensor.m", "weight": -2, "kind": "boh"},
        {"name": "", "entity": "sensor.x"},
        {"name": "Senza sensore", "entity": "light.x"},
        {"name": "Ò" * 20, "entity": "sensor.lunga", "weight": 99},
        "non una stanza",
    ])
    assert r == (
        {"name": "Soggiorno", "entity": "sensor.s", "weight": 1.5, "kind": "giorno"},
        {"name": "Camera Matilde", "entity": "sensor.m", "weight": 0.0, "kind": "altro"},
        {"name": "Ò" * 11, "entity": "sensor.lunga", "weight": 10.0, "kind": "altro"},
    )
    assert len(normalize_rooms([{"name": f"S{i}", "entity": f"sensor.s{i}"} for i in range(12)])) == 10
    assert Settings.from_dict({"rooms": [{"name": "A", "entity": "sensor.a"}]}).to_dict()["rooms"] == [
        {"name": "A", "entity": "sensor.a", "weight": 1.0, "kind": "altro"}]


def test_testo_e_impronta_delle_stanze_come_il_pannello() -> None:
    rooms = normalize_rooms([{"name": "Soggiorno", "entity": "sensor.s", "weight": 1},
                             {"name": "Cucina", "entity": "sensor.c", "weight": 1},
                             {"name": "Bagno Blu", "entity": "sensor.b", "weight": 0},
                             {"name": "Bagno Verde", "entity": "sensor.shelly", "weight": 0}])
    topics = {"sensor.s": "zigbee2mqtt/Sensore Soggiorno", "sensor.c": "zigbee2mqtt/Sensore Cucina", "sensor.b": "zigbee2mqtt/Sensore Bagno Blu"}
    text, missing = rooms_text(rooms, topics.get)
    assert text == "Soggiorno|1|zigbee2mqtt/Sensore Soggiorno\nCucina|1|zigbee2mqtt/Sensore Cucina\nBagno Blu|0|zigbee2mqtt/Sensore Bagno Blu"
    assert missing == ["Bagno Verde"]
    # stesso algoritmo di stanze.h (tests/test_stanze.py di hubcasale-impianto controlla il lato del pannello)
    h = 2166136261
    for b in (text + "|S").encode():
        h = ((h ^ b) * 16777619) & 0xFFFFFFFF
    assert rooms_hash(text, True) == f"{h:08x}" and rooms_hash(text, False) != rooms_hash(text, True)
    assert rooms_text(normalize_rooms([{"name": "X", "entity": "sensor.x", "weight": 1.5}]), lambda e: "t/x")[0] == "X|1.5|t/x"


def test_argomento_scritto_a_mano_per_lo_shelly() -> None:
    rooms = normalize_rooms([{"name": "Bagno Verde", "entity": "sensor.shelly", "weight": 0, "kind": "bagno",
                              "topic": " shelly-bagno-verde/status/temperature:100 "},
                             {"name": "Jolly", "entity": "sensor.j", "topic": "casa/#"}])
    assert rooms[0]["topic"] == "shelly-bagno-verde/status/temperature:100" and "topic" not in rooms[1]
    text, missing = rooms_text(rooms, lambda e: None)
    assert text == "Bagno Verde|0|shelly-bagno-verde/status/temperature:100" and missing == ["Jolly"]
