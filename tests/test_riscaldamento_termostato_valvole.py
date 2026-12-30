"""Le stanze con le valvole decidono quanto gira la pompa: la regola pura."""
from datetime import datetime, timedelta

from custom_components.home_hubcasale.modules.riscaldamento.termostato.logic import Settings
from custom_components.home_hubcasale.modules.riscaldamento.termostato.valvole import (
    ValveRoom, all_known, enough, opening_of, room_from_state, rooms_ask, valves_awake,
)

S = Settings()


def _r(*missing: float, opening: float | None = 20.0) -> list[ValveRoom]:
    return [ValveRoom(f"s{i}", 20.0 - m, 20.0, opening) for i, m in enumerate(missing)]


def test_parte_con_due_stanze_o_con_una_molto_fredda() -> None:
    assert rooms_ask(False, _r(0.3, 0.3, 0, 0), S)
    assert not rooms_ask(False, _r(0.3, 0.2, 0, 0), S)
    assert not rooms_ask(False, _r(0.9, 0, 0), S)
    assert rooms_ask(False, _r(1.0, 0, 0), S)


def test_smette_quando_sono_arrivate() -> None:
    assert rooms_ask(True, _r(0.2, 0.2, 0), S)
    assert not rooms_ask(True, _r(0.1, 0.1, 0.1, 0.1), S)          # quasi tutte al 6 %: come la sera del 29/12
    assert not rooms_ask(True, _r(0.4, 0.1, 0), S)                  # una sola, le manca poco
    assert rooms_ask(True, _r(0.5, 0.1, 0), S)                      # una sola, ma ancora fredda


def test_finestra_spenta_e_valvola_chiusa_non_contano() -> None:
    assert not rooms_ask(False, [ValveRoom("a", 15, 20, 50, out=True), *_r(0.2)], S)
    assert not rooms_ask(False, _r(2.0, 2.0, opening=0.0), S)
    assert rooms_ask(False, _r(2.0, opening=None), S)               # apertura sconosciuta: conta la temperatura


def test_stanza_dallo_stato_di_better_thermostat() -> None:
    a = {"current_temperature": 19.2, "temperature": 20.0, "window_open": False,
         "calibration_balance": '{"climate.v1": {"valve%": 11.999}, "climate.v2": {"valve%": 48.0}}'}
    r = room_from_state("Matilde", "heat", a)
    assert (r.temp, r.target, r.opening, r.out) == (19.2, 20.0, 48.0, False) and round(r.missing, 2) == 0.8
    assert room_from_state("x", "heat", {**a, "window_open": True}).out and room_from_state("x", "off", a).out
    assert not room_from_state("x", "unavailable", a).readable and not room_from_state("x", "heat", {}).readable


def test_apertura_scritta_male() -> None:
    assert opening_of("{rotto") is None and opening_of(None) is None and opening_of("[]") is None
    assert opening_of({"v": {"valve%": None}}) is None and opening_of({"v": {"valve%": 0}}) == 0


def test_servono_almeno_meta_delle_stanze() -> None:
    lost = [ValveRoom("a"), ValveRoom("b")]
    assert not enough([]) and not enough([*lost, *_r(0.5)]) and enough([*lost, *_r(0.5, 0.5)])


def test_preferenze_nei_limiti() -> None:
    s = Settings.from_dict({"valves_ask": "on", "valves_rooms": 0, "valves_start": 0.3, "valves_single": 0.1, "valves_stop": 0.9,
                            "valves_min_on": 500, "valves_min_off": -3})
    assert (s.valves_ask, s.valves_rooms, s.valves_single, s.valves_stop, s.valves_min_on, s.valves_min_off) == (True, 1, 0.3, 0.2, 60, 0)
    assert Settings.from_dict({}).valves_ask is False


def test_stanza_esclusa_non_decide() -> None:
    a = ValveRoom("a", 15, 20, 90, skip=True)
    assert a.missing == 0 and not rooms_ask(True, [a, *_r(0, 0)], S)
    assert not enough([a]) and enough([ValveRoom("persa", skip=True), a, *_r(0)])
    assert Settings.from_dict({"valves_skip": ["climate.x", "climate.x", ""]}).to_dict()["valves_skip"] == ["climate.x"]


def test_termometro_perso_la_stanza_non_si_legge() -> None:
    a = {"current_temperature": 18.4, "temperature": 20.0}
    assert room_from_state("x", "heat", {**a, "control_mode": "optimal"}).readable
    for r in (room_from_state("x", "heat", {**a, "control_mode": "sensor_fallback"}), room_from_state("x", "heat", {**a, "control_mode": "hold"}),
              room_from_state("x", "heat", a, stale=True)):
        assert not r.readable and r.missing == 0 and not all_known([r])


def test_tutte_fuori_non_si_decide() -> None:
    assert not enough([ValveRoom("a", 12, 20, 50, out=True), ValveRoom("b", 12, 20, 50, out=True)])


def test_quando_lavorano_le_valvole() -> None:
    ora = datetime(2030, 10, 21, 15, 0)
    fra = lambda m: [ora + timedelta(minutes=m), None]  # noqa: E731
    assert not valves_awake(ora, False, True, False, fra(11)) and not valves_awake(ora, False, True, False, [None])
    assert valves_awake(ora, False, True, False, fra(10)) and valves_awake(ora, False, True, False, [None, *fra(3)])
    assert valves_awake(ora, True, True, False, []) and valves_awake(ora, False, False, False, []) and valves_awake(ora, False, True, True, [])


def test_stanza_rilasciata_non_decide_ma_si_vede() -> None:
    a = {"current_temperature": 18.0, "temperature": 20.0, "devices_released": True}
    r = room_from_state("x", "heat", a)
    assert r.released and r.missing == 0 and r.readable and not r.out and not enough([r]) and enough([r, *_r(0)])
