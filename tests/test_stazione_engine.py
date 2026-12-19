import importlib.util
import sys
from pathlib import Path

spec = importlib.util.spec_from_file_location("stazione_engine", Path(__file__).parent.parent / "custom_components/home_hubcasale/modules/stazione/engine.py")
engine = importlib.util.module_from_spec(spec)
sys.modules["stazione_engine"] = engine
spec.loader.exec_module(engine)
from stazione_engine import BY_KEY, GROUPS, SETTINGS, SWITCH, defaults, describe, sanitize  # noqa: E402


def test_chiavi_uniche_e_gruppi_noti():
    keys = [s.key for s in SETTINGS]
    assert len(keys) == len(set(keys))
    assert {s.group for s in SETTINGS} <= {g[0] for g in GROUPS}


def test_ogni_valore_di_partenza_e_valido_e_nei_limiti():
    for s in SETTINGS:
        if s.kind == SWITCH:
            assert isinstance(s.default, bool)
        else:
            assert s.minimum <= s.default <= s.maximum, s.key
            assert s.step > 0


def test_valori_di_partenza_come_il_codice_di_prima():
    d = defaults()
    assert d["vento_kmh_per_volt"] == 21.6
    assert d["vento_partenza"] == 251
    assert d["vento_finestra"] == 5
    assert d["sqm_finestra"] == 20
    assert d["sqm_soglia_notte"] == 17.30
    assert d["sqm_correzione"] == 0.0
    assert d["pub_quota"] == 579


def test_sanitize_tiene_i_salvati_e_applica_le_modifiche():
    v = sanitize({"sqm_correzione": 0.3}, {"vento_finestra": 10})
    assert v["sqm_correzione"] == 0.3
    assert v["vento_finestra"] == 10
    assert v["vento_partenza"] == 251


def test_sanitize_porta_nei_limiti_e_arrotonda_al_passo():
    v = sanitize({}, {"vento_finestra": 99, "sqm_correzione": 0.123456, "vento_partenza": 400.4, "sqm_finestra": -3})
    assert v["vento_finestra"] == 30
    assert v["sqm_correzione"] == 0.12
    assert v["vento_partenza"] == 359
    assert v["sqm_finestra"] == 1


def test_sanitize_scarta_il_non_valido_e_le_chiavi_sconosciute():
    v = sanitize({"sqm_correzione": 0.5}, {"sqm_correzione": "boh", "vento_finestra": None, "sconosciuta": 5, "vento_soglia_calma": float("nan")})
    assert v["sqm_correzione"] == 0.5          # resta com'era
    assert v["vento_finestra"] == 5            # mai valido: valore di partenza
    assert "sconosciuta" not in v
    assert v["vento_soglia_calma"] == 0.2


def test_i_numeri_non_diventano_interruttori_e_viceversa():
    v = sanitize({}, {"sqm_limite_attivo": 5, "pub_wunderground": "off", "vento_finestra": True, "pub_weathercloud": "no"})
    assert v["sqm_limite_attivo"] is False       # 5 non e' on/off: resta il valore di partenza
    assert v["pub_wunderground"] is False
    assert v["vento_finestra"] == 5              # un booleano non e' un numero
    assert v["pub_weathercloud"] is True


def test_numeri_interi_restano_interi():
    v = sanitize({}, {"vento_finestra": 7.0, "pub_quota": 600.2})
    assert v["vento_finestra"] == 7 and isinstance(v["vento_finestra"], int)
    assert v["pub_quota"] == 600 and isinstance(v["pub_quota"], int)


def test_describe_ha_tutti_i_gruppi_e_i_valori():
    d = describe(sanitize({}, {"sqm_correzione": 0.25}))
    assert [g["key"] for g in d["groups"]] == [g[0] for g in GROUPS]
    allset = {s["key"]: s for g in d["groups"] for s in g["settings"]}
    assert set(allset) == set(BY_KEY)
    assert allset["sqm_correzione"]["value"] == 0.25
    assert allset["sqm_correzione"]["min"] == -5.0 and allset["sqm_correzione"]["unit"] == "mag"
