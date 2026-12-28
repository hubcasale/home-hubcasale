"""Casa: presenza, finestre e soglie degli avvisi, senza Home Assistant."""
from datetime import datetime, timedelta, timezone

from custom_components.home_hubcasale.modules.riscaldamento.casa.logic import (
    Presence, Settings, Wifi, duration_text, normalize_windows, should_close, stuck_phones, where, worth_alert,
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


def test_wifi_e_app_insieme() -> None:
    t = lambda h, m=0: datetime(2030, 1, 1, h, m)  # noqa: E731
    on, off = Wifi(joined=t(8)), Wifi(joined=t(8), gone=t(12))
    assert where(t(13), "not_home", t(12, 50), on) == "home"                      # collegato: è in casa, qualunque cosa dica l'app
    assert where(t(12, 1), "Lavoro", t(11, 55), off) == "Lavoro"                  # uscita vera: l'app parla prima del router
    assert where(t(13, 59), "home", t(11), off) == "home"                         # app muta: un telefono che dorme si stacca
    assert where(t(14), "home", t(11), off) == where(t(14), "home", None, off) == "not_home"
    assert where(t(20), "home", t(12, 10), off) == "home"                         # l'app si è fatta viva dopo il distacco: è in casa
    assert where(t(13), "not_home", t(7), off) == "home"                          # app ferma su «fuori» da prima che tornasse
    assert where(t(14), "not_home", t(7), off) == "not_home"
    assert where(t(13), "unknown", None, off) == "unknown" and where(t(14), "unknown", t(11), off) == "not_home"
    assert where(t(20), "unknown", t(12, 30), off) == "unknown"                   # aveva parlato dopo il distacco: non si sa, resta occupata
    assert where(t(14), "home", None, None) == where(t(14), "home", None, Wifi()) == "home"


def test_wifi_router_che_tace() -> None:
    t = lambda h, m=0: datetime(2030, 1, 1, h, m)  # noqa: E731
    w = Wifi()
    w.update(t(8), "home", False)
    w.update(t(9), "home", False)
    assert w.connected and w.joined == t(8)
    w.update(t(10), "unavailable", False)
    assert w.connected and where(t(10), "not_home", t(7), w) == "home"               # tace da poco: resta come prima
    w.update(t(10, 5), "home", False)
    assert w.connected and w.joined == t(8)
    w.update(t(12), "not_home", False)
    w.update(t(13), "not_home", False)
    w.update(t(13, 5), "unavailable", False)
    w.update(t(13, 9), "not_home", False)
    assert w.gone == t(12)
    w.update(t(14), "unavailable", True)
    w.update(t(14, 30), "unavailable", True)                                      # Home Assistant sta partendo: si aspetta
    assert w.gone == t(12)
    w.update(t(14, 31), None, False)
    assert not w.known and where(t(15), "home", None, w) == "home" and where(t(15), "not_home", t(7), w) == "not_home"
    w.update(t(15), "not_home", False)                                            # il tempo in cui taceva non conta come distacco
    assert w.gone == t(12) and w.known and not w.late(t(15, 1)) and w.late(t(15, 5))


def test_wifi_router_riavviato_con_l_app_ferma_su_fuori() -> None:
    t = lambda h, m=0: datetime(2030, 1, 1, h, m)  # noqa: E731
    w = Wifi()
    w.update(t(20), "home", False)
    for m in range(0, 30, 5):
        w.update(t(23, m), "unavailable", False)
    w.update(t(23, 30), "not_home", False)                                        # torna, ma i telefoni non sono ancora collegati
    assert where(t(23, 40), "not_home", t(19), w) == "home"
    w.update(t(23, 41), "home", False)
    assert where(t(23, 41), "not_home", t(19), w) == "home"


def test_wifi_nelle_preferenze() -> None:
    s = Settings.from_dict({"people": ["person.a"], "wifi": {"person.a": "device_tracker.x", "person.b": 3, "sensor.c": "device_tracker.y", "person.d": "sensor.z"}})
    assert s.wifi == {"person.a": "device_tracker.x"} and Settings.from_dict(s.to_dict()) == s
    assert s.renamed("device_tracker.x", "device_tracker.k").wifi == {"person.a": "device_tracker.k"}
    assert s.renamed("person.a", "person.z").wifi == {"person.z": "device_tracker.x"}
    assert Settings.from_dict({"wifi": ["person.a"]}).wifi == {}
    due = Settings.from_dict({"people": ["person.b"], "wifi": {"person.a": "device_tracker.x", "person.b": "device_tracker.x"}})
    assert due.wifi == {"person.b": "device_tracker.x"}                           # un telefono è di una persona sola


def test_solo_non_vale_se_il_telefono_e_sul_wifi() -> None:
    h = lambda x: timedelta(hours=x)  # noqa: E731
    assert stuck_phones({"a": h(9)}, {"a"}, {"b"}, h(9), {"a"}) == {}
    assert stuck_phones({"a": h(40)}, {"a"}, {"b"}, h(9), {"a"}) == {"a": "fermo"}
