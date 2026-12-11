"""Logica pura: preferenze, modalità e programma settimanale con le temperature."""
from datetime import datetime

import pytest

from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import (
    MODE_MANUAL, MODE_OFF, MODE_OFF_PROGRAM, MODE_PROGRAM, MODE_TIMER, Settings, clamp_target, decide_mode, format_minutes, format_temp,
    is_idle, round_step, timer_target, valid_temp,
)
from custom_components.home_hubcasale.modules.riscaldamento.termostato.schedule import Schedule, Slot, parse_hhmm

S = Settings()


def test_valid_temp() -> None:
    assert valid_temp("20.5") == 20.5
    for bad in (None, "", "unknown", "unavailable", "nan", True, "x"):
        assert valid_temp(bad) is None


def test_settings_defaults_and_normalization() -> None:
    assert S.antigelo == 5.0 and S.frost_keep_heat and S.away_setback and S.notify_targets == ()
    s = Settings.from_dict({"antigelo": "30", "min_target": "25", "max_target": "12", "default_target": "40", "timer_max_hours": "99",
                            "notify_targets": "media_player.a, media_player.b,media_player.a", "frost_keep_heat": "false", "bogus": 1})
    assert s.antigelo == 15.0                          # l'antigelo non supera i 15 °C
    assert s.min_target < s.max_target                 # sempre un intervallo valido
    assert s.min_target <= s.default_target <= s.max_target
    assert s.timer_max_hours == 24
    assert s.notify_targets == ("media_player.a", "media_player.b")
    assert s.frost_keep_heat is False
    assert Settings.from_dict(s.to_dict()) == s       # andata e ritorno


def test_clamp_and_round() -> None:
    assert round_step(20.3) == 20.5 and round_step(20.2) == 20.0
    assert clamp_target(30, S) == S.max_target and clamp_target(2, S) == S.min_target and clamp_target(19.8, S) == 20.0


def test_idle_and_timer_target() -> None:
    assert is_idle("off", 20, S) and is_idle("heat", 5, S) and not is_idle("heat", 20, S)
    assert timer_target(21.5, "heat", S) == 21.5
    assert timer_target(5.0, "heat", S) == S.default_target
    assert timer_target(21.5, "off", S) == S.default_target
    assert timer_target(None, None, S) == S.default_target


def test_decide_mode() -> None:
    d = lambda sched, timer, exp, hvac, tgt, recent=False: decide_mode(sched, timer, exp, hvac, tgt, recent, S)  # noqa: E731
    assert d(True, True, 21, "heat", 21) == MODE_TIMER
    assert d(False, False, None, "heat", 20) == MODE_MANUAL
    assert d(False, False, None, "heat", 5) == MODE_OFF and d(False, False, None, "off", 20) == MODE_OFF
    assert d(True, False, 21, "heat", 21) == MODE_PROGRAM
    assert d(True, False, 21, "heat", 22) == MODE_OFF_PROGRAM
    assert d(True, False, 21, "off", 21) == MODE_OFF_PROGRAM
    assert d(True, False, None, "heat", 5) == MODE_PROGRAM          # fuori fascia, all'antigelo
    assert d(True, False, None, "heat", 20) == MODE_OFF_PROGRAM     # fuori fascia ma acceso a mano
    assert d(True, False, 21, "heat", 18, recent=True) == MODE_PROGRAM


def test_formats() -> None:
    assert format_temp(20.5) == "20,5" and format_temp(21.0) == "21" and format_temp(5.0) == "5"
    assert format_minutes(90) == "1 ora e 30 minuti" and format_minutes(120) == "2 ore" and format_minutes(1) == "1 minuto"


# ------------------------------------------------------------------ programma
MON = datetime(2026, 10, 19)       # lunedì


def at(day: int, hh: int, mm: int = 0) -> datetime:
    return datetime(2026, 10, 19 + day, hh, mm)


def test_slot_validation() -> None:
    ok = Slot.from_dict({"days": [0, 1], "start": "06:30", "end": "08:00", "temp": 21})
    assert ok == Slot((0, 1), 390, 480, 21.0)
    assert Slot.from_dict({"days": [0], "start": "06:30", "end": "06:30", "temp": 21}) is None       # stessa ora
    assert Slot.from_dict({"days": [], "start": "06:30", "end": "07:30", "temp": 21}) is None         # nessun giorno
    assert Slot.from_dict({"days": [0], "start": "06:30", "end": "07:30", "temp": 3}) is None         # sotto i limiti
    assert Slot.from_dict({"days": [0], "start": "06:30", "end": "07:30", "temp": 40}) is None
    assert Slot.from_dict({"days": [0], "start": "06:30", "end": "07:30", "temp": "x"}) is None
    assert Slot.from_dict({"days": [0], "start": "06:30", "end": "24:00", "temp": 20.2}).temp == 20.0  # passo 0,5
    assert parse_hhmm("24:00") is None and parse_hhmm("24:00", allow_24=True) == 1440


def test_schedule_target_and_events() -> None:
    sch = Schedule.from_dict({"enabled": True, "slots": [
        {"days": [0], "start": "07:00", "end": "09:00", "temp": 21},
        {"days": [0], "start": "09:00", "end": "10:00", "temp": 19},        # attaccata: cambia solo la temperatura
        {"days": [0], "start": "17:00", "end": "22:00", "temp": 20.5},
    ]})
    assert sch.target_at(at(0, 6, 59)) is None
    assert sch.target_at(at(0, 7)) == 21.0 and sch.target_at(at(0, 9)) == 19.0 and sch.target_at(at(0, 10)) is None
    ev = sch.events(at(0, 6), at(0, 23))
    assert [(k, t.hour, temp) for k, t, temp in ev] == [("set", 7, 21.0), ("set", 9, 19.0), ("idle", 10, None), ("set", 17, 20.5), ("idle", 22, None)]
    assert sch.events(at(0, 23), at(0, 6)) == []
    nxt = sch.next_event(at(0, 8))
    assert nxt is not None and nxt[0] == "set" and nxt[1].hour == 9 and nxt[2] == 19.0


def test_overlap_takes_the_highest_temperature() -> None:
    sch = Schedule.from_dict({"enabled": True, "slots": [
        {"days": [1], "start": "08:00", "end": "12:00", "temp": 19},
        {"days": [1], "start": "10:00", "end": "14:00", "temp": 22},
    ]})
    assert sch.target_at(at(1, 9)) == 19.0 and sch.target_at(at(1, 11)) == 22.0 and sch.target_at(at(1, 13)) == 22.0
    assert sch.day_intervals()[1] == [(480, 600, 19.0), (600, 840, 22.0)]


def test_slot_across_midnight_and_week_wrap() -> None:
    sch = Schedule.from_dict({"enabled": True, "slots": [{"days": [6], "start": "22:00", "end": "02:00", "temp": 20}]})
    assert sch.target_at(at(6, 23)) == 20.0
    assert sch.target_at(at(0, 1)) == 20.0               # il lunedì successivo, dentro la stessa fascia
    assert sch.target_at(at(0, 3)) is None
    assert sch.day_intervals()[6] == [(1320, 1440, 20.0)] and sch.day_intervals()[0] == [(0, 120, 20.0)]


def test_empty_or_broken_schedule() -> None:
    assert Schedule.from_dict(None) == Schedule() and Schedule().events(at(0, 1), at(0, 23)) == [] and Schedule().next_event(at(0, 1)) is None
    sch = Schedule.from_dict({"enabled": "yes", "slots": "oops"})
    assert sch.enabled is False and sch.slots == ()
    full = Schedule.from_dict({"enabled": True, "slots": [{"days": [0, 1, 2, 3, 4, 5, 6], "start": "00:00", "end": "24:00", "temp": 20}]})
    assert full.next_event(at(0, 5)) is None             # sempre uguale: nessun cambio
    assert Schedule.from_dict(full.to_dict()) == full


@pytest.mark.parametrize("raw", [{}, {"days": "x"}, 5, None])
def test_slot_garbage(raw) -> None:
    assert Slot.from_dict(raw) is None


def test_room_call_and_drive_setpoint() -> None:
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import drive_setpoint, room_call

    # la stanza: si ferma all'obiettivo, riparte 0,3 sotto, in mezzo resta com'era
    assert room_call(False, 20.7, 21.0, 0.3) is True
    assert room_call(False, 20.8, 21.0, 0.3) is False and room_call(True, 20.8, 21.0, 0.3) is True
    assert room_call(True, 21.0, 21.0, 0.3) is False and room_call(True, 21.4, 21.0, 0.3) is False
    # per scaldare: 3 °C sopra la sonda del termostato, e basta finché lo scarto resta almeno 2,5
    assert drive_setpoint(True, 19.5, 21.0, S) == 22.5
    assert drive_setpoint(True, 19.5, 22.5, S) is None and drive_setpoint(True, 20.0, 22.5, S) is None
    assert drive_setpoint(True, 20.5, 22.5, S) == 23.5
    assert drive_setpoint(True, 33.5, 30.0, S) == 35.0                      # mai oltre il massimo del termostato
    # per fermare: 1 °C sotto, e lo si riabbassa prima che lo scarto arrivi alla banda morta
    assert drive_setpoint(False, 20.0, 23.0, S) == 19.0
    assert drive_setpoint(False, 20.0, 19.0, S) is None and drive_setpoint(False, 19.5, 19.0, S) is None
    assert drive_setpoint(False, 19.0, 19.0, S) == 18.0
    assert drive_setpoint(False, 5.5, 9.0, S) == 5.0 and drive_setpoint(False, 4.0, 5.0, S) is None   # mai sotto l'antigelo
    assert Settings.from_dict({"room_hysteresis": "7"}).room_hysteresis == 3.0
    assert Settings.from_dict({"room_hysteresis": "0"}).room_hysteresis == 0.1
    assert Settings.from_dict({"room_confirm_minutes": "99"}).room_confirm_minutes == 30
    assert Settings.from_dict({"room_confirm_minutes": "-4"}).room_confirm_minutes == 0
    assert Settings().room_confirm_minutes == 5


def test_room_call_confirmed() -> None:
    from datetime import datetime, timedelta

    from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import room_call_confirmed as rc

    t0 = datetime(2030, 10, 21, 22, 0, 0)
    # richiesta nuova: sotto la soglia (21,0 - 0,3) ma solo da pochi secondi -> aspetta; dopo 5 minuti parte
    assert rc(False, 20.6, 21.0, 0.3, None, t0, 300) == (False, t0)
    assert rc(False, 20.6, 21.0, 0.3, t0, t0 + timedelta(seconds=299), 300) == (False, t0)
    assert rc(False, 20.6, 21.0, 0.3, t0, t0 + timedelta(seconds=300), 300) == (True, None)
    # un picco: la stanza torna dentro la soglia prima della conferma -> il conteggio riparte da zero
    assert rc(False, 20.9, 21.0, 0.3, t0, t0 + timedelta(seconds=120), 300) == (False, None)
    # scarto grande (>= 1,5 °C): parte subito
    assert rc(False, 19.4, 21.0, 0.3, None, t0, 300) == (True, None)
    # senza conferma (0 minuti) parte subito, come prima
    assert rc(False, 20.7, 21.0, 0.3, None, t0, 0) == (True, None)
    # già in richiesta: resta tale dentro l'isteresi, si ferma subito all'obiettivo
    assert rc(True, 20.8, 21.0, 0.3, None, t0, 300) == (True, None)
    assert rc(True, 21.0, 21.0, 0.3, None, t0, 300) == (False, None)
    # appena avviato: nessuna richiesta nuova (nemmeno con scarto grande), ma si ferma comunque
    assert rc(False, 19.4, 21.0, 0.3, None, t0, 300, allow_start=False) == (False, None)
    assert rc(True, 21.2, 21.0, 0.3, None, t0, 300, allow_start=False) == (False, None)


def test_room_call_before_target_reached_has_no_hysteresis() -> None:
    from datetime import datetime

    from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import room_call_confirmed as rc

    t0 = datetime(2030, 10, 21, 5, 0, 0)
    # stamattina: obiettivo 19,0, stanza 17,63, isteresi 1,5 -> con obiettivo non ancora raggiunto parte subito
    assert rc(False, 17.63, 19.0, 1.5, None, t0, 300, reached=False) == (True, None)
    assert rc(False, 18.8, 19.0, 1.5, None, t0, 300, reached=False) == (True, None)       # anche con 0,2 °C sotto
    assert rc(False, 18.95, 19.0, 1.5, None, t0, 300, reached=False) == (False, None)      # 0,05 °C: non vale la pena
    assert rc(False, 19.0, 19.0, 1.5, None, t0, 300, reached=False) == (False, None)
    # raggiunto l'obiettivo, l'isteresi vale: 18,0 non basta (soglia 17,5), 17,4 si', dopo la conferma
    assert rc(False, 18.0, 19.0, 1.5, None, t0, 300, reached=True) == (False, None)
    assert rc(False, 17.4, 19.0, 1.5, None, t0, 300, reached=True) == (False, t0)
    # con isteresi grande la conferma vale ancora: serve un grado in piu' sotto la soglia per partire subito
    assert rc(False, 16.4, 19.0, 1.5, None, t0, 300, reached=True) == (True, None)
    # non si parte nei primi minuti dopo l'avvio, nemmeno con obiettivo non raggiunto
    assert rc(False, 17.0, 19.0, 1.5, None, t0, 300, allow_start=False, reached=False) == (False, None)


def test_floor_settings_and_night_window() -> None:
    """Temperature minime (12/12/2026): spente di serie, notte anche a cavallo della mezzanotte, valori corretti."""
    from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import floor_at

    assert Settings().floor_enabled is False and floor_at(Settings(), datetime(2030, 1, 1, 3, 0)) is None
    s = Settings.from_dict({"floor_enabled": True, "floor_day": 17, "floor_night": 16, "floor_night_start": "22:00", "floor_night_end": "05:00"})
    assert floor_at(s, datetime(2030, 1, 1, 21, 59)) == (17.0, "giorno")
    assert floor_at(s, datetime(2030, 1, 1, 22, 0)) == (16.0, "notte")
    assert floor_at(s, datetime(2030, 1, 1, 2, 0)) == (16.0, "notte")
    assert floor_at(s, datetime(2030, 1, 1, 5, 0)) == (17.0, "giorno")
    # notte nello stesso giorno, e inizio uguale alla fine = niente notte
    s2 = Settings.from_dict({"floor_enabled": True, "floor_night_start": "01:00", "floor_night_end": "06:00"})
    assert floor_at(s2, datetime(2030, 1, 1, 0, 30))[1] == "giorno" and floor_at(s2, datetime(2030, 1, 1, 1, 0))[1] == "notte"
    s3 = Settings.from_dict({"floor_enabled": True, "floor_night_start": "23:00", "floor_night_end": "23:00"})
    assert floor_at(s3, datetime(2030, 1, 1, 23, 30))[1] == "giorno"
    # valori fuori misura: sul passo di 0,5, mai sotto l'antigelo né sopra 25; orari non validi tornano ai predefiniti
    bad = Settings.from_dict({"antigelo": 7, "floor_day": 3, "floor_night": 40, "floor_night_start": "25:00", "floor_night_end": "x",
                              "floor_hysteresis": 9})
    assert (bad.floor_day, bad.floor_night, bad.floor_night_start, bad.floor_night_end, bad.floor_hysteresis) == (7.0, 25.0, "22:00", "05:00", 3.0)
    assert Settings.from_dict({"floor_day": 16.8, "floor_night_start": "6:5"}).floor_day == 17.0
    assert Settings.from_dict({"floor_night_start": "6:05"}).floor_night_start == "06:05"
