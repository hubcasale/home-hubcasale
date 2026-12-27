"""Casa: presenza, finestre e soglie degli avvisi, senza Home Assistant."""
from datetime import datetime, timedelta, timezone

from custom_components.home_hubcasale.modules.riscaldamento.casa.logic import (
    Presence, Settings, duration_text, normalize_windows, should_close, stuck_phones, worth_alert,
)

T = datetime(2030, 1, 1, 12, tzinfo=timezone.utc)
m = lambda n: T + timedelta(minutes=n)  # noqa: E731


def test_si_svuota_dopo_l_attesa_e_si_riempie_subito() -> None:
    p = Presence()
    fuori = ["not_home", "Nonna Gabriella"]
    assert not p.update(m(0), fuori, False, 5, False) and not p.update(m(4), fuori, False, 5, False)
    assert p.update(m(5), fuori, False, 5, False)
    assert not p.update(m(6), ["home", "not_home"], False, 5, False)
    assert not p.update(m(7), fuori, False, 5, False) and p.update(m(12), fuori, False, 5, False)


def test_ospiti_e_dubbi_valgono_come_occupata() -> None:
    p = Presence(empty=True)
    assert not p.update(m(0), ["not_home"], True, 0, False)
    p = Presence(empty=True)
    assert not p.update(m(0), ["not_home", "unavailable"], False, 0, False)
    assert not Presence(empty=True).update(m(0), [], False, 0, False)            # nessuna persona scelta


def test_dopo_un_riavvio_chi_non_si_sa_lascia_com_era() -> None:
    p = Presence(empty=True)
    assert p.update(m(0), ["not_home", "unknown", None], False, 5, True)
    assert not p.update(m(6), ["not_home", "unknown"], False, 5, False)           # passato l'avvio, nel dubbio occupata
    assert not Presence(empty=True).update(m(0), ["home", "unknown"], False, 5, True)
    assert not Presence(empty=False).update(m(0), ["not_home", "unknown"], False, 0, True)


def test_preferenze_pulite() -> None:
    s = Settings.from_dict({"people": ["person.a", "person.a", "sensor.x", 3], "empty_minutes": "900", "window_delta": "boh", "alert_faults": "no",
                            "windows": [{"entity": "binary_sensor.f", "room": "sensor.t"}, {"entity": "binary_sensor.f"}, {"entity": "light.x"}, 1], "outdoor": "light.x"})
    assert s.people == ("person.a",) and s.empty_minutes == 120 and s.window_delta == 8.0 and s.alert_faults is True and s.outdoor == ""
    assert s.windows == ({"entity": "binary_sensor.f", "room": "sensor.t"},)
    assert Settings.from_dict(s.to_dict()) == s and Settings.from_dict(None) == Settings()
    assert normalize_windows("x") == ()


def test_quando_va_chiusa_e_quando_si_avvisa() -> None:
    assert not should_close(timedelta(minutes=9), 10, 20, 5) and should_close(timedelta(minutes=10), 10, 20, 5)
    assert not should_close(timedelta(hours=5), 10, 24, 28) and should_close(timedelta(hours=5), 10, None, 28)
    assert worth_alert(True, None, None, 8) and worth_alert(False, 20, 12, 8)
    assert not worth_alert(False, 20, 13, 8) and not worth_alert(False, 20, None, 8)
    assert [duration_text(timedelta(minutes=x)) for x in (0, 25, 60, 135, 700, 4000)] == ["0 min", "25 min", "1 h", "2 h 15 min", "11 h", "2 giorni"]


def test_telefoni_fermi() -> None:
    h = lambda x: timedelta(hours=x)  # noqa: E731
    assert stuck_phones({"a": h(27), "b": h(1)}, {"a", "b"}, set(), h(30)) == {}
    assert stuck_phones({"a": h(36), "b": h(1)}, {"a", "b"}, set(), h(30)) == {"a": "fermo"}
    assert stuck_phones({"a": h(6), "b": h(0)}, {"a"}, {"b"}, h(1)) == {"a": "solo"}
    assert stuck_phones({"a": h(6), "b": h(0)}, {"a"}, {"b"}, h(0.5)) == {} and stuck_phones({"a": h(5)}, {"a"}, {"b"}, h(9)) == {}
    assert stuck_phones({"a": h(9), "c": h(1)}, {"a", "c"}, {"b"}, h(9)) == {}          # con «a» c'è anche «c», che risponde
