import test from "node:test";
import assert from "node:assert/strict";
import {
  appliancesError, energySensors, extraValue, fmt, fmtEur, fmtKwh, formatDuration, formatHours, liveSnapshot, metricText, newAppliance,
  applyCardForm, counters, consumables, gridColumns, gridTemplate, guessOldPackage, makerView, robotModel, robotPlan, robotRooms, robotShortcuts, robotText, appliancesError, notifyServices, parseNumeric, powerSensors, readPower, resample, slug, stateSegments, summaryText, sumSeries, tileModel,
} from "../src/cards/elettrodomestici/card-logic";
import { applianceSvg } from "../src/cards/elettrodomestici/appliance-svg";
import type { ApplianceInfo, HassState, RobotInfo, TypeDefaults } from "../src/cards/elettrodomestici/types";
import type { CardFormConfig } from "../src/cards/elettrodomestici/card-logic";

const DEF: TypeDefaults = {
  label: "Lavatrice", icon: "mdi:washing-machine", off_label: "Spenta", done_label: "Da svuotare", has_finished: true, notify: true,
  maint_label: "Pulizia", phases: ["Lavaggio", "Risciacquo", "Centrifuga"], start_w: 10, stop_w: 4, start_delay: 30, end_delay: 420,
  min_cycle: 600, heat_w: 900, maint_cycles: 30, alert_minutes: 0,
};
const BASE = {
  tipo: "lavatrice", fase: "Spenta", fase_indice: null, fasi: ["Lavaggio", "Risciacquo", "Centrifuga"], inizio: null, fine: null, trascorso_s: null,
  energia_ciclo: null, costo_ciclo: null, picco_ciclo: null, stima_rimanente_s: null, oggi_kwh: 1.234, oggi_eur: 0.37, oggi_cicli: 2,
  oggi_secondi: 3600, manutenzione_cicli: 28, manutenzione_soglia: 30, manutenzione_pct: 93, ultimo_ciclo: null,
};
function app(over: Partial<ApplianceInfo> = {}): ApplianceInfo {
  return {
    ...BASE, id: "lavatrice", key: "lavatrice", type: "lavatrice", name: "Lavatrice", entity: "sensor.p", energy_entity: null, start_w: 10, stop_w: 4,
    start_delay: 30, end_delay: 420, min_cycle: 600, heat_w: 900, maint_cycles: 30, alert_minutes: 0, notify: true, extras: [], state: "spento",
    entities: { stato: "sensor.lavatrice_stato" }, ...over,
  } as ApplianceInfo;
}
const st = (state: string, attributes: Record<string, unknown> = {}): HassState => ({ state, attributes });

test("formati", () => {
  assert.equal(fmt(1.5, 1), "1,5");
  assert.equal(fmt(null), "–");
  assert.equal(fmtKwh(1.234), "1,23 kWh");
  assert.equal(fmtKwh(12.34), "12,3 kWh");
  assert.equal(fmtEur(0.375), "0,38 €");
  assert.equal(formatDuration(45), "45 s");
  assert.equal(formatDuration(5400), "1 h 30 min");
  assert.equal(formatHours(1800), "30 min");
  assert.equal(formatHours(7200), "2,0 h");
  assert.equal(metricText("cycles", 1), "1 ciclo");
  assert.equal(metricText("cycles", 3), "3 cicli");
});

test("potenza in kW diventa W", () => {
  assert.equal(readPower(st("0.5", { unit_of_measurement: "kW" })), 500);
  assert.equal(readPower(st("120", { unit_of_measurement: "W" })), 120);
  assert.equal(readPower(st("unavailable")), null);
  assert.equal(readPower(undefined), null);
});

test("gli attributi del sensore di stato sono più freschi dei dati caricati", () => {
  const states = { "sensor.lavatrice_stato": st("in_funzione", { fase: "Risciacquo", oggi_kwh: 2.5 }) };
  const { snap, state } = liveSnapshot(app(), states);
  assert.equal(state, "in_funzione");
  assert.equal(snap.fase, "Risciacquo");
  assert.equal(snap.oggi_kwh, 2.5);
  assert.equal(liveSnapshot(app({ state: "terminato" }), {}).state, "terminato");
  assert.equal(liveSnapshot(app(), { "sensor.lavatrice_stato": st("unavailable") }).state, "non_disponibile");
});

test("tessera di un ciclo in corso: fase, avanzamento, stima", () => {
  const now = Date.parse("2030-10-21T20:30:00Z");
  const states = {
    "sensor.p": st("1850", { unit_of_measurement: "W" }),
    "sensor.lavatrice_stato": st("in_funzione", {
      fase: "Lavaggio", fase_indice: 0, inizio: "2030-10-21T20:00:00Z", energia_ciclo: 0.42, costo_ciclo: 0.13, stima_rimanente_s: 1500,
    }),
  };
  const t = tileModel(app(), states, { lavatrice: DEF }, now);
  assert.equal(t.state, "in_funzione");
  assert.equal(t.power, 1850);
  assert.match(t.statusLine, /Lavaggio · da 30 min/);
  assert.ok(t.progress !== null && t.progress > 0.1 && t.progress < 0.3);
  assert.equal(t.progressLabel, "Fase 1 di 3");
  assert.match(t.remainingText, /25 min/);
  assert.equal(t.cycleKwh, 0.42);
  assert.equal(t.maintDue, false);
});

test("tessera terminata: pulsante 'ho svuotato' e ora di fine", () => {
  const states = { "sensor.lavatrice_stato": st("terminato", { fase: "Da svuotare", fine: "2030-10-21T21:15:00Z" }) };
  const t = tileModel(app({ state: "terminato" }), states, { lavatrice: DEF }, Date.now());
  assert.equal(t.canAck, true);
  assert.match(t.statusLine, /Da svuotare · finito alle \d\d:\d\d/);
});

test("tessera spenta con etichetta del tipo e manutenzione scaduta", () => {
  const t = tileModel(app({ manutenzione_pct: 100 }), {}, { lavatrice: DEF }, Date.now());
  assert.equal(t.statusLine, "Spenta");
  assert.equal(t.maintDue, true);
  assert.equal(t.progress, null);
});

test("valori dei dispositivi collegati", () => {
  const now = Date.parse("2030-10-21T20:00:00Z");
  assert.equal(extraValue(undefined, now), "non disponibile");
  assert.equal(extraValue(st("unavailable"), now), "non disponibile");
  assert.equal(extraValue(st("on"), now), "sì");
  assert.equal(extraValue(st("45", { unit_of_measurement: "min" }), now), "45 min");
  assert.equal(extraValue(st("cotone_40"), now), "cotone 40");
  assert.match(extraValue(st("2030-10-21T20:45:00Z", { device_class: "timestamp" }), now), /tra 45 min/);
});

test("riepilogo", () => {
  assert.match(summaryText([]), /Nessun elettrodomestico/);
  const a = tileModel(app(), { "sensor.p": st("2"), "sensor.lavatrice_stato": st("in_funzione", { fase: "Lavaggio" }) }, { lavatrice: DEF }, Date.now());
  const b = tileModel(app({ name: "Forno", key: "forno", entities: { stato: "sensor.forno_stato" } }), {}, { lavatrice: DEF }, Date.now());
  assert.match(summaryText([a, b]), /1 in funzione \(Lavatrice\)/);
  assert.match(summaryText([b]), /tutto fermo/);
});

test("serie: somma degli ultimi giorni", () => {
  const series = [
    { date: "2030-10-19", kwh: 1, eur: 0.3, cycles: 1, sec: 100 },
    { date: "2030-10-20", kwh: 2, eur: 0.6, cycles: 2, sec: 200 },
    { date: "2030-10-21", kwh: 3, eur: 0.9, cycles: 3, sec: 300 },
  ];
  assert.deepEqual(sumSeries(series, 2), { kwh: 5, eur: 1.5, cycles: 5, sec: 500 });
});

test("nuovo elettrodomestico con i valori del tipo e id unico", () => {
  const a = newAppliance("lavatrice", "sensor.x", "", DEF, []);
  assert.equal(a.id, "lavatrice");
  assert.equal(a.start_w, 10);
  assert.equal(a.maint_cycles, 30);
  assert.equal(newAppliance("lavatrice", "sensor.y", "Lavatrice", DEF, ["lavatrice"]).id, "lavatrice_2");
  assert.equal(slug("Caffè già pronto!"), "caffe_gia_pronto");
});

test("controlli sull'elenco", () => {
  const a = newAppliance("lavatrice", "sensor.x", "", DEF, []);
  assert.equal(appliancesError([a]), null);
  assert.match(appliancesError([{ ...a, entity: "" }]) ?? "", /sensore di potenza/);
  assert.match(appliancesError([a, { ...a, id: "b", name: "B" }]) ?? "", /già usato/);
  assert.match(appliancesError([{ ...a, stop_w: 50 }]) ?? "", /soglia di spegnimento/);
});

test("elenchi per le scelte", () => {
  const states = {
    "sensor.presa_w": st("5", { unit_of_measurement: "W", friendly_name: "Presa lavatrice" }),
    "sensor.presa_e": st("5", { unit_of_measurement: "kWh", device_class: "energy" }),
    "sensor.temp": st("20", { unit_of_measurement: "°C" }),
    "light.x": st("on"),
  };
  assert.deepEqual(powerSensors(states).map((c) => c.id), ["sensor.presa_w"]);
  assert.deepEqual(powerSensors(states, ["sensor.presa_w"]), []);
  assert.deepEqual(energySensors(states).map((c) => c.id), ["sensor.presa_e"]);
  assert.deepEqual(notifyServices({ notify: { mobile_app_x: {}, send_message: {}, casa: {} } }), ["notify.casa", "notify.mobile_app_x"]);
});

test("storico: numeri, tratti dello stato, campionamento", () => {
  const raw = [
    { s: "10", lu: 1000 }, { s: "unavailable", lu: 2000 }, { s: "30", lu: 3000 }, { s: "x", lu: 4000 },
  ];
  assert.deepEqual(parseNumeric(raw).map((p) => p.v), [10, 30]);
  const B = 1_700_000_000_000;
  const segs = stateSegments([{ s: "spento", lu: B }, { s: "in_funzione", lu: B + 40000 }, { s: "terminato", lu: B + 80000 }], B + 20000, B + 100000);
  assert.deepEqual(segs.map((s) => [s.state, s.from - B, s.to - B]), [["spento", 20000, 40000], ["in_funzione", 40000, 80000], ["terminato", 80000, 100000]]);
  const vals = resample([{ t: 0, v: 10 }, { t: 5000, v: 20 }], 0, 10000, 2);
  assert.deepEqual(vals, [10, 20]);
});

test("le illustrazioni esistono per tutti i tipi e gli stati", () => {
  for (const type of ["lavatrice", "lavastoviglie", "asciugatrice", "forno", "frigorifero", "microonde"] as const) {
    for (const state of ["spento", "in_funzione", "terminato", "non_disponibile"] as const) {
      const svg = applianceSvg(type, state);
      assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"), `${type} ${state}`);
      assert.ok(svg.length > 400);
    }
  }
  assert.ok(applianceSvg("lavatrice", "in_funzione").includes('class="sp"'));
  assert.ok(!applianceSvg("lavatrice", "spento").includes('class="sp"'));
});

test("riconosce il contatore e il sensore di stato del vecchio pacchetto", () => {
  const states = {
    "counter.cicli_lavaggio_lavatrice": st("45"),
    "counter.cicli_lavastoviglie": st("3"),
    "counter.altro": st("1"),
    "binary_sensor.washing_machine_status": st("off"),
    "binary_sensor.dishwasher_status": st("off"),
    "binary_sensor.porta": st("off"),
  };
  assert.deepEqual(guessOldPackage(states, "lavatrice"), { counter: "counter.cicli_lavaggio_lavatrice", status: "binary_sensor.washing_machine_status" });
  assert.deepEqual(guessOldPackage(states, "lavastoviglie"), { counter: "counter.cicli_lavastoviglie", status: "binary_sensor.dishwasher_status" });
  assert.deepEqual(guessOldPackage(states, "forno"), { counter: "", status: "" });
  assert.deepEqual(counters(states).map((c) => c.id).sort(), ["counter.altro", "counter.cicli_lavaggio_lavatrice", "counter.cicli_lavastoviglie"]);
});

test("colonne della griglia: da 1 a 8, altrimenti automatico", () => {
  assert.equal(gridColumns(3), 3);
  assert.equal(gridColumns("2"), 2);
  assert.equal(gridColumns(20), 8);
  assert.equal(gridColumns(0), null);
  assert.equal(gridColumns(undefined), null);
  assert.equal(gridColumns("boh"), null);
  assert.equal(gridTemplate(2), "repeat(2, minmax(0, 1fr))");
  assert.match(gridTemplate(0), /auto-fill/);
});

test("integrazione del costruttore: stato, fase, programma e tempo rimanente al posto delle stime", () => {
  const now = Date.parse("2030-10-21T20:30:00Z");
  const ents = { stato: "sensor.d_stato", fase: "sensor.d_fase", rimanente: "sensor.d_resto", programma: "select.d_prog", porta: "binary_sensor.d_porta", connessione: "binary_sensor.d_conn" };
  const states = {
    "sensor.p": st("0.5"),
    "sensor.lavatrice_stato": st("in_funzione", { fase: "Lavaggio", inizio: "2030-10-21T20:00:00Z", stima_rimanente_s: 3000 }),
    "sensor.d_stato": st("Running"), "sensor.d_fase": st("Dry"), "sensor.d_resto": st("42", { unit_of_measurement: "min" }),
    "select.d_prog": st("Outd Proof Pr Outdoor"), "binary_sensor.d_porta": st("off"), "binary_sensor.d_conn": st("on"),
  };
  const t = tileModel(app({ maker: "electrolux", maker_device: "x", maker_entities: ents }), states, { lavatrice: DEF }, now);
  assert.equal(t.state, "in_funzione");
  assert.match(t.statusLine, /Asciugatura · Outdoor · da 30 min/);
  assert.match(t.remainingText, /fine fra 42 min/);
  assert.ok(t.progress !== null && Math.abs(t.progress - 30 / 72) < 0.01);
  assert.deepEqual(t.extras.map((x) => [x.label, x.value]), [["Stato", "In funzione"], ["Programma", "Outdoor"], ["Sportello", "chiuso"]]);
});

test("integrazione del costruttore: in pausa con la presa a riposo si vede in funzione; spenta = una riga sola", () => {
  const ents = { stato: "sensor.d_stato", connessione: "binary_sensor.d_conn" };
  const paused = { "sensor.p": st("1"), "sensor.d_stato": st("Paused"), "binary_sensor.d_conn": st("on") };
  const a = tileModel(app({ maker: "electrolux", maker_device: "x", maker_entities: ents }), paused, { lavatrice: DEF }, Date.now());
  assert.equal(a.state, "in_funzione");
  assert.match(a.statusLine, /In pausa/);
  const off = { "sensor.p": st("1"), "sensor.d_stato": st("unknown"), "binary_sensor.d_conn": st("off") };
  const b = tileModel(app({ maker: "electrolux", maker_device: "x", maker_entities: ents }), off, { lavatrice: DEF }, Date.now());
  assert.equal(b.state, "spento");
  assert.deepEqual(b.extras.map((x) => x.label), ["Electrolux"]);
  assert.equal(makerView({ maker: null, maker_entities: ents }, paused), null);
});


const ROBOT = (over: Partial<RobotInfo> = {}): RobotInfo => ({
  id: "robot", key: "robot", kind: "robot", type: "aspirapolvere", name: "Robot", entity: "vacuum.r", energy_entity: null, start_w: 0, stop_w: 0, start_delay: 0, end_delay: 1,
  min_cycle: 0, heat_w: 1, maint_cycles: 0, alert_minutes: 0, notify: false, extras: [], maker: null, maker_device: null,
  robot_entities: {
    "sensor.battery_level": "sensor.bat", "sensor.error": "sensor.err", "sensor.cleaned_area": "sensor.area", "sensor.cleaning_time": "sensor.time", "sensor.current_room": "sensor.room",
    "binary_sensor.charging_state": "binary_sensor.chg", "sensor.filter_left": "sensor.filt", "sensor.filter_time_left": "sensor.filt_t", "button.reset_filter": "button.rf", "sensor.main_brush_left": "sensor.mb",
  },
  ...over,
});

test("robot: in pulizia mostra batteria, stanza, area e tempo; errore e consumabili bassi", () => {
  const states: Record<string, HassState> = {
    "vacuum.r": st("cleaning"), "sensor.bat": st("64"), "sensor.err": st("no_error", { description: "Nessun errore" }), "sensor.area": st("14"), "sensor.time": st("18"),
    "sensor.room": st("Cucina"), "binary_sensor.chg": st("off"), "sensor.filt": st("8"), "sensor.filt_t": st("12"), "sensor.mb": st("83"),
  };
  const m = robotModel(ROBOT(), { states });
  assert.equal(m.activity, "cleaning");
  assert.equal(m.state, "in_funzione");
  assert.equal(m.statusLine, "In pulizia");
  assert.equal(m.battery, 64);
  assert.equal(m.room, "Cucina");
  assert.equal(m.area, 14);
  assert.equal(m.minutes, 18);
  assert.deepEqual(m.lowConsumables, ["Filtro"]);
  assert.deepEqual([m.canStart, m.canPause, m.canStop, m.canHome], [false, true, true, true]);
  const c = consumables(ROBOT(), states);
  assert.deepEqual(c.map((x) => [x.label, x.pct, x.hoursLeft, x.low]), [["Spazzola principale", 83, null, false], ["Filtro", 8, 12, true]]);
});

test("robot: alla base, in errore, non disponibile", () => {
  const docked = robotModel(ROBOT(), { states: { "vacuum.r": st("docked"), "sensor.bat": st("100"), "binary_sensor.chg": st("on"), "sensor.room": st("Cucina") } });
  assert.equal(docked.state, "spento");
  assert.equal(docked.charging, true);
  assert.equal(docked.room, "");
  assert.deepEqual([docked.canStart, docked.canPause, docked.canStop, docked.canHome], [true, false, false, false]);
  const err = robotModel(ROBOT(), { states: { "vacuum.r": st("error"), "sensor.err": st("cliff", { description: "Sensori anticaduta sporchi" }) } });
  assert.equal(err.tone, "bad");
  assert.match(err.statusLine, /Errore · Sensori anticaduta sporchi/);
  const gone = robotModel(ROBOT(), { states: {} });
  assert.equal(gone.state, "non_disponibile");
  assert.equal(gone.statusLine, "Non disponibile");
  assert.equal(gone.canStart, false);
});

test("robot: stanze, scorciatoie, testo tradotto e validazione", () => {
  const v = st("docked", {
    rooms: { "Mappa 1": [{ id: 1, name: "Soggiorno", icon: "mdi:sofa" }, { id: 2, name: "Cucina" }], "Mappa 2": [{ id: 9, name: "Piano di sopra" }] },
    shortcuts: { "32": { id: 32, name: "Mocio", running: true } },
  });
  assert.deepEqual(robotRooms(v, "Mappa 1").map((r) => r.name), ["Soggiorno", "Cucina"]);
  assert.deepEqual(robotRooms(v, "Mappa 2").map((r) => r.id), [9]);
  assert.deepEqual(robotRooms(v, "boh").map((r) => r.id), [1, 2]);
  assert.deepEqual(robotShortcuts(v), [{ id: 32, name: "Mocio", running: true }]);
  assert.deepEqual(robotRooms(undefined, ""), []);
  assert.equal(robotText({ states: { "select.x": st("slightly_dry") } }, "select.x"), "Slightly dry");
  assert.equal(robotText({ states: { "select.x": st("slightly_dry") }, formatEntityState: (_s, o) => `T:${o ?? "stato"}` }, "select.x", "wet"), "T:wet");
  assert.equal(robotText({ states: { "select.x": st("unavailable") } }, "select.x"), "");
  const base = { type: "aspirapolvere", name: "R", stop_w: 0, start_w: 0 };
  assert.match(appliancesError([{ ...base, entity: "sensor.x" } as never]) ?? "", /vacuum/);
  assert.equal(appliancesError([{ ...base, entity: "vacuum.x" } as never]), null);
});

test("robot: piano di avvio (tutto, una stanza, più stanze, passate)", () => {
  const rooms = [{ id: 1, name: "Soggiorno", icon: "x" }, { id: 2, name: "Cucina", icon: "x" }, { id: 3, name: "Camera", icon: "x" }];
  assert.deepEqual(robotPlan(rooms, [], 1, true), { label: "Pulisci tutta la casa", segments: null, repeats: 1 });
  assert.deepEqual(robotPlan(rooms, [], 2, true), { label: "Pulisci tutta la casa · 2 passate", segments: [1, 2, 3], repeats: 2 });
  assert.deepEqual(robotPlan(rooms, [2], 1, true), { label: "Pulisci Cucina", segments: [2], repeats: 1 });
  assert.deepEqual(robotPlan(rooms, [3, 1], 1, true), { label: "Pulisci Camera e Soggiorno", segments: [3, 1], repeats: 1 });
  assert.equal(robotPlan(rooms, [1, 2, 3], 3, true).label, "Pulisci 3 stanze · 3 passate");
  assert.deepEqual(robotPlan(rooms, [9, 2, 2], 1, true).segments, [2]);
  assert.deepEqual(robotPlan(rooms, [9], 1, true).segments, null);
  assert.deepEqual(robotPlan(rooms, [2], 2, false), { label: "Pulisci tutta la casa", segments: null, repeats: 1 });
  assert.deepEqual(robotPlan([], [], 2, true).segments, null);
});

// ---- umidostato
import { humError, humModel, waitPhrase } from "../src/cards/elettrodomestici/card-logic";
import type { HumInfo } from "../src/cards/elettrodomestici/types";

const HUM_CFG = { enabled: true, on_above: 70, on_delay: 2, off_below: 60, off_delay: 3, min_on: 5, max_on: 60, min_off: 0, light_max: 10 };
function humInfo(over: Partial<HumInfo> = {}, status: Partial<HumInfo["status"]> = {}): HumInfo {
  return {
    id: "bagno_verde", type: "umidostato", name: "Bagno verde", entity: "sensor.umidita", fan_entity: "switch.ventilatore", energy_entity: null,
    start_w: 0, stop_w: 0, start_delay: 0, end_delay: 1, min_cycle: 0, heat_w: 1, maint_cycles: 0, alert_minutes: 0, notify: false, extras: [],
    maker: null, maker_device: null, key: "bagno_verde", kind: "humidistat", hum: { ...HUM_CFG },
    status: { phase: "off", wait_s: null, on_for_s: null, ...status }, ...over,
  } as HumInfo;
}
const hs = (hum: string, fan: string) => ({ states: { "sensor.umidita": { state: hum, attributes: {} }, "switch.ventilatore": { state: fan, attributes: {} } } });

test("umidostato: spento, in attesa di accendersi, con il conto alla rovescia", () => {
  assert.equal(humModel(humInfo(), hs("55", "off")).statusLine, "Spento");
  const w = humModel(humInfo({}, { phase: "opening", wait_s: 90 }), hs("75", "off"));
  assert.equal(w.statusLine, "In attesa");
  assert.match(w.waitText, /si accende tra 2 min se resta sopra 70 %/);
  assert.match(humModel(humInfo({}, { phase: "opening", wait_s: 90 }), hs("75", "off"), 60).waitText, /tra 30 s/);   // l'attesa scala il tempo passato dal caricamento
});

test("umidostato: acceso, in chiusura, limite di tempo, automatico spento", () => {
  const on = humModel(humInfo({}, { phase: "on", wait_s: 1800, on_for_s: 100, until: "tempo_massimo" }), hs("80", "on"));
  assert.equal(on.tone, "run");
  assert.match(on.waitText, /si spegne comunque tra 30 min/);
  assert.match(humModel(humInfo({}, { phase: "closing", wait_s: 120, until: "umidita_bassa" }), hs("50", "on")).waitText, /sotto 60 %/);
  const manual = humModel(humInfo({ hum: { ...HUM_CFG, enabled: false } }), hs("80", "on"));
  assert.equal(manual.auto, false);
  assert.equal(manual.statusLine, "Acceso · automatico spento");
  assert.equal(manual.waitText, "");
});

test("umidostato: temperatura dal sensore scelto", () => {
  const st = { ...hs("55", "off").states, "sensor.temp": { state: "23.46", attributes: { unit_of_measurement: "°C" } } };
  const m = humModel(humInfo({ temp_entity: "sensor.temp" }), { states: st });
  assert.equal(m.temperature, 23.46);
  assert.equal(m.tempUnit, "°C");
  assert.equal(humModel(humInfo(), hs("55", "off")).temperature, null);                                         // nessun sensore scelto
  assert.equal(humModel(humInfo({ temp_entity: "sensor.temp" }), { states: { ...st, "sensor.temp": { state: "unavailable", attributes: {} } } }).temperature, null);
});

test("umidostato: non disponibile e valori letti dal vivo", () => {
  assert.equal(humModel(humInfo(), hs("unavailable", "off")).state, "non_disponibile");
  assert.equal(humModel(humInfo(), hs("55", "unavailable")).tone, "bad");
  assert.equal(humModel(humInfo(), hs("55.4", "off")).humidity, 55.4);
  assert.equal(waitPhrase(30), "30 s");
  assert.equal(waitPhrase(61), "2 min");
});

test("umidostato: controlli di validità delle preferenze", () => {
  assert.equal(humError(humInfo()), null);
  assert.match(humError(humInfo({ fan_entity: null }))!, /ventilatore/);
  assert.match(humError(humInfo({ entity: "binary_sensor.x" }))!, /sensore di umidità/);
  assert.match(humError(humInfo({ hum: { ...HUM_CFG, off_below: 80 } }))!, /più alta/);
  assert.match(humError(humInfo({ hum: { ...HUM_CFG, min_on: 90, max_on: 60 } }))!, /minimo/);
});

test("umidostato: acceso con la luce e controlli sulla luce", () => {
  const m = humModel(humInfo({ light_entity: "light.bagno" }, { phase: "light", wait_s: 420, until: "timer_luce" }), hs("50", "on"));
  assert.equal(m.statusLine, "Acceso con la luce");
  assert.match(m.waitText, /tra 7 min decide l'umidità: si spegne se è sotto 60 %/);
  assert.equal(humError(humInfo({ light_entity: "light.bagno" })), null);
  assert.match(humError(humInfo({ light_entity: "switch.ventilatore" }))!, /diversi/);
  assert.match(humError(humInfo({ light_entity: "sensor.luce" }))!, /luce del bagno/);
  assert.match(humError(humInfo({ light_entity: "light.bagno", hum: { ...HUM_CFG, light_max: 0 } }))!, /almeno 1 minuto/);
});

// ---- griglia e dimensioni nella dashboard
import { cardSizeFor, effectiveColumns, gridTemplate as gridTpl } from "../src/cards/elettrodomestici/card-logic";

test("colonne: scelte come massimo, ridotte se la scheda è stretta", () => {
  assert.equal(effectiveColumns(1200, 4), 4);
  assert.equal(effectiveColumns(560, 4), 2);                 // 560 px = due tessere da 260
  assert.equal(effectiveColumns(300, 4), 1);
  assert.equal(effectiveColumns(0, 3), 3);                   // larghezza non ancora misurata: vale la scelta
  assert.equal(effectiveColumns(900, 0), null);              // 0 = automatico
  assert.equal(effectiveColumns(900, "x"), null);
  assert.equal(effectiveColumns(2000, 20), 7);               // massimo 8 colonne, e 2000 px ne ospitano 7
});

test("griglia CSS e altezza stimata per la vista masonry", () => {
  assert.equal(gridTpl(3, 1000), "repeat(3, minmax(0, 1fr))");
  assert.equal(gridTpl(3, 420), "repeat(1, minmax(0, 1fr))");
  assert.match(gridTpl(0, 1000), /auto-fill/);
  assert.equal(cardSizeFor(6, 3, true), 7);                  // intestazione + 2 righe di tessere
  assert.equal(cardSizeFor(1, 3, false), 3);
  assert.equal(cardSizeFor(0, 0, true), 4);                  // senza elementi comunque una riga
});

test("grafico umidostato: il valore resta valido finche' non cambia o il sensore non e' disponibile", () => {
  const H = 3600 * 1000;
  const B = 1_790_000_000_000;
  const raw = [{ s: "80", lu: B }, { s: "unavailable", lu: B + 5 * H }, { s: "70", lu: B + 7 * H }];
  const pts = parseNumeric(raw as never, true);
  assert.equal(pts.length, 3);
  assert.equal(pts[1].off, true);
  const out = resample(pts, B, B + 10 * H, 10, Number.POSITIVE_INFINITY);
  assert.deepEqual(out.map((v) => (v === null ? null : Math.round(v))), [80, 80, 80, 80, 80, null, null, 70, 70, 70]);
  // con il limite di 30 minuti di prima il valore dopo mezz'ora spariva
  const old = resample(parseNumeric(raw as never), B, B + 10 * H, 10, 30 * 60000);
  assert.equal(old[3], null);
});

test("editor: il modulo cambia solo le sue chiavi, le altre restano (dimensioni del Layout, card_mod, entry_id)", () => {
  const cfg: CardFormConfig = { type: "custom:elettrodomestici-card", entry_id: "abc", columns: 3, grid_options: { columns: 12, rows: 6 }, view_layout: { x: 1 }, card_mod: { style: "x" } };
  const form = { title: "", header: true, columns: 3, color: "", appliances: [] };
  assert.deepEqual(applyCardForm(cfg, form), cfg);
  const next = applyCardForm(cfg, { ...form, title: "Cucina", color: "orange" });
  assert.deepEqual(next, { ...cfg, title: "Cucina", color: "orange" });
  assert.deepEqual(next.grid_options, { columns: 12, rows: 6 });
});

test("editor: quello che vale come il comportamento normale non si scrive", () => {
  const base: CardFormConfig = { type: "custom:elettrodomestici-card", title: "T", header: false, columns: 4, color: "blue", appliances: ["a"] };
  assert.deepEqual(applyCardForm(base, { title: "  ", header: true, columns: 0, color: "none", appliances: [] }), { type: "custom:elettrodomestici-card" });
  assert.deepEqual(applyCardForm(base, { title: "T", header: false, columns: 12, color: " blue ", appliances: ["a", 2] }), { type: "custom:elettrodomestici-card", title: "T", header: false, columns: 8, color: "blue", appliances: ["a", "2"] });
  // il selettore del colore, svuotato, non manda la chiave
  assert.equal("color" in applyCardForm(base, { title: "T", header: false, columns: 4, appliances: ["a"] }), false);
});
