import importlib.util
import sys
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

spec = importlib.util.spec_from_file_location("natale_engine", Path(__file__).parent.parent / "custom_components/home_hubcasale/modules/natale/engine.py")
engine = importlib.util.module_from_spec(spec)
sys.modules["natale_engine"] = engine
spec.loader.exec_module(engine)
from natale_engine import Moment, Plan, Settings, Slot, format_md, in_period, intervals, parse_md, plan, status  # noqa: E402

ROME = ZoneInfo("Europe/Rome")


def sun(kind: str, day: date) -> datetime:
    """Sole finto d'inverno: alba alle 7:45, tramonto alle 16:40."""
    hour, minute = (16, 40) if kind == "sunset" else (7, 45)
    return datetime(day.year, day.month, day.day, hour, minute, tzinfo=ROME)


def no_sun(kind: str, day: date) -> None:
    return None


def at(month: int, day: int, hour: int, minute: int = 0, year: int = 2026) -> datetime:
    return datetime(year, month, day, hour, minute, tzinfo=ROME)


def mk(timers=None, **kw) -> Settings:
    return Settings.from_dict({"entities": ["light.albero"], "timers": timers if timers is not None else [{"on": "17:00", "off": "23:30"}], **kw})


def test_day_of_year():
    assert parse_md("12-08", (1, 1)) == (12, 8)
    assert parse_md(" 1-6 ", (1, 1)) == (1, 6)
    assert parse_md("02-29", (1, 1)) == (2, 29)
    for bad in ("13-01", "02-30", "00-10", "12/08", "", None, 1208):
        assert parse_md(bad, (12, 8)) == (12, 8), bad
    assert format_md((1, 6)) == "01-06"


def test_period_inside_one_year_and_across_new_year():
    assert in_period(date(2026, 7, 10), (7, 1), (7, 31))
    assert not in_period(date(2026, 8, 1), (7, 1), (7, 31))
    natale = ((12, 8), (1, 6))
    for inside in (date(2026, 12, 8), date(2026, 12, 31), date(2027, 1, 1), date(2027, 1, 6)):
        assert in_period(inside, *natale), inside
    for outside in (date(2026, 12, 7), date(2027, 1, 7), date(2026, 6, 1)):
        assert not in_period(outside, *natale), outside
    assert in_period(date(2026, 12, 25), (12, 25), (12, 25))


def test_moments():
    assert Moment.parse("17:00") == Moment("time", 1020) and Moment.parse("7:05").text() == "07:05"
    assert Moment.parse("sunset") == Moment("sunset", 0) and Moment.parse("sunset").text() == "sunset"
    assert Moment.parse("Sunset-30") == Moment("sunset", -30) and Moment.parse("sunrise+15").text() == "sunrise+15"
    for bad in ("24:00", "12:60", "tramonto", "sunset-999", "sunset+", "", None, 17):
        assert Moment.parse(bad) is None, bad
    assert Moment.parse("sunset-30").at(date(2026, 12, 10), ROME, sun) == at(12, 10, 16, 10)
    assert Moment.parse("sunset").at(date(2026, 12, 10), ROME, no_sun) is None


def test_slots_and_settings_are_cleaned():
    assert Slot.from_dict({"on": "17:00", "off": "23:30"}).days == (0, 1, 2, 3, 4, 5, 6)
    assert Slot.from_dict({"on": "17:00", "off": "23:30", "days": [6, 5, 5, 9, "1", True]}).days == (5, 6)
    assert Slot.from_dict({"on": "17:00", "off": "23:30", "days": []}).days == (0, 1, 2, 3, 4, 5, 6)
    for bad in ({"on": "17:00"}, {"on": "17:00", "off": "17:00"}, {"on": "x", "off": "23:00"}, "17:00", None):
        assert Slot.from_dict(bad) is None, bad
    s = Settings.from_dict(
        {
            "entities": ["light.albero", "switch.presa", "light.albero", "climate.no", "luce", 5, "input_boolean.finta"],
            "start": "12-01",
            "end": "boh",
            "timers": [{"on": "17:00", "off": "23:30"}, {"on": "17:00", "off": "23:30"}, {"on": "x", "off": "y"}, {"on": "sunset-20", "off": "01:00", "days": [4, 5]}],
            "enabled": False,
        }
    )
    assert s.entities == ("light.albero", "switch.presa", "input_boolean.finta")
    assert s.start == (12, 1) and s.end == (1, 6) and not s.enabled
    assert s.to_dict() == {
        "enabled": False,
        "entities": ["light.albero", "switch.presa", "input_boolean.finta"],
        "start": "12-01",
        "end": "01-06",
        "timers": [{"on": "17:00", "off": "23:30", "days": [0, 1, 2, 3, 4, 5, 6]}, {"on": "sunset-20", "off": "01:00", "days": [4, 5]}],
    }
    assert Settings.from_dict(s.to_dict()) == s
    empty = Settings.from_dict(None)
    assert empty.enabled and empty.entities == () and empty.slots == () and empty.start == (12, 8) and empty.end == (1, 6)
    assert len(Settings.from_dict({"timers": [{"on": f"{h:02d}:00", "off": f"{h:02d}:30"} for h in range(20)]}).slots) == 8


def test_plan_before_inside_and_after_a_slot():
    s = mk()
    before = plan(s, at(12, 10, 12), ROME, sun)
    assert before == Plan(False, True, at(12, 10, 17), True) and status(s, before) == "in_attesa"
    inside = plan(s, at(12, 10, 17), ROME, sun)
    assert inside == Plan(True, True, at(12, 10, 23, 30), False) and status(s, inside) == "in_orario"
    after = plan(s, at(12, 10, 23, 30), ROME, sun)
    assert after == Plan(False, True, at(12, 11, 17), True)


def test_slot_across_midnight_belongs_to_the_day_it_starts():
    s = mk([{"on": "18:00", "off": "01:00"}])
    assert plan(s, at(12, 10, 0, 30), ROME, sun) == Plan(True, True, at(12, 10, 1), False)
    # l'ultimo giorno è il 6 gennaio: l'orario cominciato quella sera finisce all'una del 7, poi basta fino a dicembre
    last = plan(s, at(1, 7, 0, 30, year=2027), ROME, sun)
    assert last == Plan(True, False, at(1, 7, 1, year=2027), False)
    over = plan(s, at(1, 7, 1, year=2027), ROME, sun)
    assert over == Plan(False, False, at(12, 8, 18, year=2027), True) and status(s, over) == "fuori_periodo"
    # il 7 dicembre sera non si accende: l'orario del primo giorno comincia l'8
    assert not plan(s, at(12, 7, 20), ROME, sun).on_now
    assert not plan(s, at(12, 8, 0, 30), ROME, sun).on_now


def test_out_of_period_looks_for_the_next_start():
    s = mk()
    summer = plan(s, at(7, 1, 12), ROME, sun)
    assert summer == Plan(False, False, at(12, 8, 17), True) and status(s, summer) == "fuori_periodo"


def test_weekdays():
    # 2026-12-11 è venerdì, il 12 sabato, il 13 domenica
    s = mk([{"on": "08:00", "off": "10:00", "days": [5, 6]}])
    assert plan(s, at(12, 11, 9), ROME, sun) == Plan(False, True, at(12, 12, 8), True)
    assert plan(s, at(12, 12, 9), ROME, sun).on_now
    assert plan(s, at(12, 13, 11), ROME, sun) == Plan(False, True, at(12, 19, 8), True)


def test_sunset_and_sunrise():
    s = mk([{"on": "sunset-30", "off": "23:00"}, {"on": "06:30", "off": "sunrise+15"}])
    assert plan(s, at(12, 10, 16), ROME, sun) == Plan(False, True, at(12, 10, 16, 10), True)
    assert plan(s, at(12, 10, 16, 10), ROME, sun) == Plan(True, True, at(12, 10, 23), False)
    assert plan(s, at(12, 10, 7), ROME, sun) == Plan(True, True, at(12, 10, 8), False)
    night = mk([{"on": "sunset", "off": "sunrise"}])
    assert plan(night, at(12, 10, 3), ROME, sun) == Plan(True, True, at(12, 10, 7, 45), False)
    assert plan(night, at(12, 10, 12), ROME, sun) == Plan(False, True, at(12, 10, 16, 40), True)
    # senza sole (o con un sole che non collabora) quell'orario non c'è
    assert plan(night, at(12, 10, 20), ROME, no_sun) == Plan(False, True)


def test_a_sun_slot_never_lasts_almost_a_whole_day():
    """D'estate l'alba viene prima delle 6:30: «dalle 6:30 all'alba» non deve diventare 23 ore di luci accese."""
    early = lambda kind, day: datetime(day.year, day.month, day.day, 5, 30, tzinfo=ROME)  # noqa: E731
    s = mk([{"on": "06:30", "off": "sunrise"}], start="01-01", end="12-31")
    assert not plan(s, at(6, 20, 12), ROME, early).on_now
    assert intervals(s, date(2026, 6, 20), date(2026, 6, 20), ROME, early) == []
    # due ore fisse invece possono coprire quasi tutto il giorno
    fixed = mk([{"on": "17:00", "off": "16:00"}])
    assert intervals(fixed, date(2026, 12, 10), date(2026, 12, 10), ROME, sun) == [(at(12, 10, 17), at(12, 11, 16))]


def test_overlapping_slots_are_merged():
    s = mk([{"on": "17:00", "off": "20:00"}, {"on": "19:00", "off": "23:00"}, {"on": "06:00", "off": "07:00"}])
    day = date(2026, 12, 10)
    assert intervals(s, day, day, ROME, sun) == [(at(12, 10, 6), at(12, 10, 7)), (at(12, 10, 17), at(12, 10, 23))]
    assert plan(s, at(12, 10, 19, 30), ROME, sun) == Plan(True, True, at(12, 10, 23), False)


def test_no_slots_and_program_off():
    none = mk([])
    assert plan(none, at(12, 10, 18), ROME, sun) == Plan(False, True)
    off = mk(enabled=False)
    assert status(off, plan(off, at(12, 10, 18), ROME, sun)) == "programma_spento"


def test_plan_wants_an_aware_time_in_any_zone():
    s = mk()
    utc = at(12, 10, 17, 30).astimezone(ZoneInfo("UTC"))
    assert plan(s, utc, ROME, sun).on_now
    assert plan(s, utc, ROME, sun).next_time - utc == timedelta(hours=6)


# ---------------------------------------------------------------- zone: interno ed esterno


def test_config_has_two_zones_with_own_lights_and_times():
    from natale_engine import Config, overall

    c = Config.from_dict(
        {
            "start": "12-01",
            "zones": {
                "indoor": {"entities": ["light.albero", "switch.presepe"], "timers": [{"on": "17:00", "off": "23:30"}]},
                "outdoor": {"entities": ["switch.giardino", "light.albero"], "timers": [{"on": "sunset", "off": "22:00"}]},
            },
        }
    )
    # una luce sta in una zona sola: vale la prima
    assert c.zone("indoor").entities == ("light.albero", "switch.presepe")
    assert c.zone("outdoor").entities == ("switch.giardino",)
    assert c.zone("outdoor").start == (12, 1) and c.zone("outdoor").end == (1, 6)
    assert c.all_entities() == ["light.albero", "switch.presepe", "switch.giardino"]
    assert Config.from_dict(c.to_dict()) == c
    # orari diversi: alle 16:45 fuori è già acceso (tramonto 16:40), dentro no
    plans = {k: plan(c.zone(k), at(12, 10, 16, 45), ROME, sun) for k in ("indoor", "outdoor")}
    assert not plans["indoor"].on_now and plans["outdoor"].on_now
    assert plans["indoor"].next_time == at(12, 10, 17) and plans["outdoor"].next_time == at(12, 10, 22)
    st, whole = overall(c, plans)
    assert st == "in_orario" and whole.on_now and whole.next_time == at(12, 10, 17)


def test_config_from_settings_before_zones_is_indoor():
    from natale_engine import Config

    old = {"enabled": True, "entities": ["light.albero"], "start": "12-08", "end": "01-06", "timers": [{"on": "17:00", "off": "23:30"}]}
    c = Config.from_dict(old)
    assert c.zone("indoor").entities == ("light.albero",) and len(c.zone("indoor").slots) == 1
    assert c.zone("outdoor").entities == () and c.zone("outdoor").slots == ()
    assert "entities" not in c.to_dict() and c.to_dict()["zones"]["indoor"]["entities"] == ["light.albero"]
    assert Config.from_dict(None) == Config()


def test_overall_ignores_empty_zones():
    from natale_engine import Config, overall

    c = Config.from_dict({"zones": {"indoor": {"entities": ["light.a"], "timers": [{"on": "17:00", "off": "23:30"}]}, "outdoor": {"entities": ["switch.b"]}}})
    plans = {k: plan(c.zone(k), at(12, 10, 12), ROME, sun) for k in ("indoor", "outdoor")}
    st, whole = overall(c, plans)
    assert st == "in_attesa" and whole.next_time == at(12, 10, 17) and whole.next_on
    off = Config.from_dict({**c.to_dict(), "enabled": False})
    assert overall(off, plans)[0] == "programma_spento"
    nothing = Config()
    assert overall(nothing, {k: plan(nothing.zone(k), at(12, 10, 12), ROME, sun) for k in ("indoor", "outdoor")})[0] == "in_attesa"
