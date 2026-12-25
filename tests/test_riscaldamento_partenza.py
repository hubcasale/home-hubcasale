"""Timer con partenza programmata: orari, durate e notte del cambio dell'ora."""
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

import pytest

from custom_components.home_hubcasale.modules.riscaldamento.partenza import PlannedTimer, resolve_start

ROME = ZoneInfo("Europe/Rome")


def at(*a):
    return datetime(*a, tzinfo=ROME)


@pytest.mark.parametrize("hhmm, atteso", [
    (None, None),
    ("18:00", at(2030, 10, 21, 18, 0)),            # oggi
    ("06:00", at(2030, 10, 22, 6, 0)),             # gia' passato: domani
    ("16:29", None),                               # passato da un minuto: adesso
    ("16:30", None),
    ("16:24", at(2030, 10, 22, 16, 24)),           # passato da 6 minuti: domani
    ("00:10", at(2030, 10, 22, 0, 10)),
])
def test_orario_di_partenza(hhmm, atteso):
    r = resolve_start(hhmm, at(2030, 10, 21, 16, 30))
    assert r == (atteso.astimezone(timezone.utc) if atteso else None)


def test_cambio_dell_ora():
    # ora legale: nella notte del 31/3/2030 le 2 diventano le 3. Partenza all'1:30 per 2 ore = fine alle 4:30 dell'orologio
    s = resolve_start("01:30", at(2030, 3, 30, 22, 0))
    t = PlannedTimer(s, 120)
    assert t.end - t.start == timedelta(hours=2) and t.end.astimezone(ROME) == at(2030, 3, 31, 4, 30)
    # ora solare: il 27/10/2030 le 3 tornano le 2; prenotando la sera prima, le 6 del mattino restano le 6
    assert resolve_start("06:00", at(2030, 10, 26, 22, 0)).astimezone(ROME) == at(2030, 10, 27, 6, 0)


def test_salvataggio():
    t = PlannedTimer(datetime(2030, 1, 1, tzinfo=timezone.utc), 90, "programma", True)
    assert PlannedTimer.from_dict(t.to_dict()) == t
    for bad in (None, {}, {"start": "x", "minutes": 5}, {"start": "2030-01-01T00:00:00", "minutes": 5}, {"start": "2030-01-01T00:00:00+00:00", "minutes": 0}):
        assert PlannedTimer.from_dict(bad) is None
    assert PlannedTimer.from_dict({"start": "2030-01-01T00:00:00+00:00", "minutes": 5, "after": "boh"}).after == "prima"
