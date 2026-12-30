import { test } from "node:test";
import assert from "node:assert/strict";
import { canAdjustTarget, clampStep, externalPumpBlock, externalPumpBlockText, crossesMidnight, dayIntervals, defaultSlot, describeDays, fmtTemp, formatDuration, gaugeModel, modeLine, scheduleErrors, slotError, statusPill, roomRate, roomRateText, tempColor, toNumber, parseWatts, validateSettings, whenText } from "../src/cards/termostato/card-logic";
import { gaugeSvg } from "../src/cards/termostato/gauge";
import { HELP } from "../src/cards/termostato/help";
import type { SlotData, TermoSettings } from "../src/cards/termostato/types";

const S: TermoSettings = { antigelo: 5, min_target: 10, max_target: 23, default_target: 20.5, timer_max_hours: 6, frost_keep_heat: true, away_setback: true, away_minutes: 30, notify_enabled: true, notify_service: "", notify_targets: [], boiler_program_pause: false, boiler_program_switch: "", boiler_climate: "", boiler_stop_after_timer: true, pump_block_entity: "", room_sensor_control: false, room_hysteresis: 0.3, room_confirm_minutes: 5, floor_enabled: false, floor_day: 17, floor_night: 16, floor_night_start: "22:00", floor_night_end: "05:00", floor_hysteresis: 1 };

test("fmtTemp e toNumber", () => {
  assert.equal(fmtTemp(20.5), "20,5");
  assert.equal(fmtTemp(21), "21");
  assert.equal(fmtTemp(null), "–");
  assert.equal(toNumber("20,5"), 20.5);
  assert.equal(toNumber("unknown"), null);
  assert.equal(toNumber(true), null);
});

test("clampStep porta sul passo e nei limiti", () => {
  assert.equal(clampStep(20.3, 10, 23, 0.5), 20.5);
  assert.equal(clampStep(30, 10, 23, 0.5), 23);
  assert.equal(clampStep(2, 10, 23, 0.5), 10);
});

test("gaugeModel: fasce attorno all'obiettivo, grigio all'antigelo", () => {
  const g = gaugeModel(19.4, 20.5, S);
  assert.equal(g.arcs.length, 3);
  assert.ok(g.needle! > 0 && g.needle! < g.mark!);
  const flat = gaugeModel(19.4, 5, S);
  assert.equal(flat.idle, true);
  assert.equal(flat.arcs.length, 1);
  assert.equal(flat.mark, null);
  assert.equal(gaugeModel(null, 20, S).needle, null);
  assert.equal(gaugeModel(40, 20, S).needle, 1);        // fuori scala: l'ago si ferma in fondo
});

test("gaugeSvg: SVG valido con ago e segno", () => {
  const svg = gaugeSvg(gaugeModel(19.4, 20.5, S));
  assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"));
  assert.ok(svg.includes("<line"));
  assert.ok(!gaugeSvg(gaugeModel(null, null, S)).includes("<line"));
});

test("modeLine: una frase per modalità", () => {
  const now = Date.parse("2026-10-19T08:00:00");
  const base = { target: 20.5, expected: 20.5, timerUntil: null, timerTemp: null, next: { kind: "set" as const, time: Date.parse("2026-10-19T17:00:00"), temp: 21 }, awayApplied: false, antigelo: 5 };
  assert.match(modeLine("programma", base, now).text, /oggi alle 17:00 a 21 °C/);
  assert.equal(modeLine("fuori_programma", base, now).tone, "warning");
  assert.match(modeLine("manuale", base, now).text, /mantiene 20,5/);
  assert.match(modeLine("spento", base, now).text, /antigelo a 5/);
  const t = modeLine("timer", { ...base, timerUntil: now + 72 * 60000, timerTemp: 21.5 }, now);
  assert.match(t.text, /21,5 °C fino a oggi alle 09:12 \(tra 1 h 12 min\)/);
  assert.match(modeLine("programma", { ...base, awayApplied: true }, now).text, /Casa vuota/);
  assert.match(modeLine("programma", { ...base, next: { kind: "idle", time: now + 3600000, temp: null } }, now).text, /antigelo 5/);
});

test("slotError e scheduleErrors", () => {
  const ok: SlotData = { days: [0], start: "07:00", end: "09:00", temp: 21 };
  assert.equal(slotError(ok), null);
  assert.match(slotError({ ...ok, days: [] })!, /giorno/);
  assert.match(slotError({ ...ok, end: "07:00" })!, /coincidere/);
  assert.match(slotError({ ...ok, start: "25:00" })!, /non valido/);
  assert.match(slotError({ ...ok, temp: 40 })!, /tra 5 e 35/);
  assert.equal(scheduleErrors({ enabled: true, slots: [ok, { ...ok, temp: 2 }] }).length, 1);
  assert.equal(crossesMidnight({ ...ok, start: "22:00", end: "02:00" }), true);
  assert.equal(defaultSlot(21).temp, 21);
});

test("dayIntervals: stessa logica del server (la temperatura più alta vince, fasce unite)", () => {
  const d = dayIntervals([
    { days: [1], start: "08:00", end: "12:00", temp: 19 },
    { days: [1], start: "10:00", end: "14:00", temp: 22 },
  ]);
  assert.deepEqual(d[1], [{ from: 480, to: 600, temp: 19 }, { from: 600, to: 840, temp: 22 }]);
  const wrap = dayIntervals([{ days: [6], start: "22:00", end: "02:00", temp: 20 }]);
  assert.deepEqual(wrap[6], [{ from: 1320, to: 1440, temp: 20 }]);
  assert.deepEqual(wrap[0], [{ from: 0, to: 120, temp: 20 }]);
  assert.deepEqual(dayIntervals([])[3], []);
});

test("describeDays, whenText, formatDuration, tempColor", () => {
  assert.equal(describeDays([0, 1, 2, 3, 4]), "Lun–Ven");
  assert.equal(describeDays([6, 5]), "Sab–Dom");
  assert.equal(describeDays([0, 1, 2, 3, 4, 5, 6]), "Tutti i giorni");
  const now = Date.parse("2026-10-19T08:00:00");
  assert.equal(whenText(Date.parse("2026-10-20T07:00:00"), now), "domani alle 07:00");
  assert.equal(formatDuration(95 * 60000), "1 h 35 min");
  assert.notEqual(tempColor(16), tempColor(23));
});

test("validateSettings", () => {
  assert.deepEqual(validateSettings(S), []);
  assert.match(validateSettings({ ...S, antigelo: 12, min_target: 10 })[0], /antigelo/);
  assert.match(validateSettings({ ...S, min_target: 23, max_target: 20 })[0], /minimo/);
  assert.match(validateSettings({ ...S, default_target: 30 })[0], /predefinito/);
  assert.match(validateSettings({ ...S, notify_service: "alexa" })[0], /notify/);
});

test("programma della caldaia: l'interruttore serve solo se la sospensione è accesa", () => {
  assert.deepEqual(validateSettings({ ...S, boiler_program_pause: false }), []);
  assert.match(validateSettings({ ...S, boiler_program_pause: true })[0], /interruttore/);
  assert.deepEqual(validateSettings({ ...S, boiler_program_pause: true, boiler_program_switch: "switch.casale_cronotermostato_settimanale" }), []);
  assert.match(validateSettings({ ...S, boiler_program_pause: true, boiler_program_switch: "casale" })[0], /switch/);
  assert.match(validateSettings({ ...S, boiler_climate: "caldaia" })[0], /climate/);
  assert.deepEqual(validateSettings({ ...S, boiler_climate: "climate.casale_acqua" }), []);
});

test("blocco della pompa fatto da un altro dispositivo: solo interruttori o sensori", () => {
  assert.deepEqual(validateSettings({ ...S, pump_block_entity: "switch.centralina_pompa_bloccata" }), []);
  assert.deepEqual(validateSettings({ ...S, pump_block_entity: "binary_sensor.pompa_ferma" }), []);
  assert.match(validateSettings({ ...S, pump_block_entity: "sensor.consenso_stato" })[0], /switch\.nome/);
});

test("ogni preferenza ha la sua spiegazione completa", () => {
  const ids = ["block_temperature", "antigelo", "min_target", "max_target", "default_target", "frost_keep_heat", "block_timer", "timer_max_hours", "block_away", "away_setback", "away_ask", "away_minutes", "block_notify", "notify_enabled", "notify_service", "notify_targets", "block_boiler", "boiler_program_pause", "boiler_program_switch", "boiler_climate", "boiler_stop_after_timer", "block_puffer", "central_wait", "pump_block_entity", "block_links", "climate", "temperature_sensor", "away_entity", "guests_entity"];
  for (const id of ids) {
    const h = HELP[id];
    assert.ok(h, id);
    assert.ok(h.title.length > 2 && h.what.length > 20 && h.when.length > 10, id);
  }
});

test("obiettivo: da Spento il + e il − sono disattivati, negli altri modi no", () => {
  assert.equal(canAdjustTarget("spento", true), false);
  assert.equal(canAdjustTarget("manuale", true), true);
  assert.equal(canAdjustTarget("programma", true), true);
  assert.equal(canAdjustTarget("fuori_programma", true), true);
  assert.equal(canAdjustTarget("timer", true), true);
  assert.equal(canAdjustTarget("manuale", false), false);
});

// ---------------------------------------------------------------- blocco del puffer fatto dalla centralina
const CENTRALINA = {
  "switch.locale_centralina_pompa_bloccata": { state: "off" },
  "number.locale_centralina_pompa_blocco_sotto": { state: "40.0" },
  "number.locale_centralina_pompa_libera_sopra": { state: "42.0" },
  "sensor.locale_centralina_pompa_soglie": { state: "dalla caldaia: set 60 - isteresi 20 = blocco 40.0, libera 42.0" },
};

test("externalPumpBlock: senza entita' della pompa bloccata non c'e' niente da mostrare", () => {
  assert.equal(externalPumpBlock(CENTRALINA, ""), null);
  assert.equal(externalPumpBlock(CENTRALINA, "   "), null);
});

test("externalPumpBlock: trova le soglie accanto a «pompa bloccata»", () => {
  const b = externalPumpBlock(CENTRALINA, "switch.locale_centralina_pompa_bloccata");
  assert.deepEqual(b, { below: 40, above: 42, origin: "dalla caldaia: set 60 - isteresi 20 = blocco 40.0, libera 42.0", waitEntity: null, waitOn: true });
  assert.equal(externalPumpBlockText(b!), "Il blocco del puffer lo fa la centralina: pompa ferma sotto 40 °C, libera sopra 42 °C.");
});

test("externalPumpBlock: un altro nome o entita' mancanti lasciano i valori vuoti", () => {
  const vuoto = { below: null, above: null, origin: "", waitEntity: null, waitOn: true };
  assert.deepEqual(externalPumpBlock(CENTRALINA, "binary_sensor.pompa_ferma"), vuoto);
  assert.deepEqual(externalPumpBlock({}, "switch.locale_centralina_pompa_bloccata"), vuoto);
  assert.equal(externalPumpBlockText(vuoto), "Il blocco del puffer lo fa un altro dispositivo.");
});

test("externalPumpBlock: valori non disponibili non diventano numeri", () => {
  const stati = { ...CENTRALINA, "number.locale_centralina_pompa_libera_sopra": { state: "unavailable" }, "sensor.locale_centralina_pompa_soglie": { state: "unavailable" } };
  const b = externalPumpBlock(stati, "switch.locale_centralina_pompa_bloccata")!;
  assert.deepEqual(b, { below: 40, above: null, origin: "", waitEntity: null, waitOn: true });
  assert.equal(externalPumpBlockText(b), "Il blocco del puffer lo fa la centralina: pompa ferma sotto 40 °C.");
});

test("externalPumpBlock: l'interruttore dell'attesa del puffer della centralina", () => {
  const id = "switch.locale_centralina_pompa_attende_il_puffer_caldo";
  const acceso = externalPumpBlock({ ...CENTRALINA, [id]: { state: "on" } }, "switch.locale_centralina_pompa_bloccata")!;
  assert.equal(acceso.waitEntity, id);
  assert.equal(acceso.waitOn, true);
  assert.match(externalPumpBlockText(acceso), /pompa ferma sotto 40 °C/);
  const spento = externalPumpBlock({ ...CENTRALINA, [id]: { state: "off" } }, "switch.locale_centralina_pompa_bloccata")!;
  assert.equal(spento.waitOn, false);
  assert.match(externalPumpBlockText(spento), /parte appena il termostato chiama/);
  // non raggiungibile: non si sa, si mostra come acceso (le soglie restano visibili)
  assert.equal(externalPumpBlock({ ...CENTRALINA, [id]: { state: "unavailable" } }, "switch.locale_centralina_pompa_bloccata")!.waitOn, true);
});

test("externalPumpBlock: con l'attesa dopo la ripartenza la frase la spiega e le soglie del puffer non contano", () => {
  const st = {
    ...CENTRALINA,
    "switch.locale_centralina_pompa_attende_il_puffer_caldo": { state: "off" },
    "switch.locale_centralina_pompa_attende_la_carica_dopo_la_ripartenza": { state: "on" },
    "number.locale_centralina_pompa_dopo_la_ripartenza_libera_con_b_dx_da": { state: "50" },
    "number.locale_centralina_pompa_dopo_la_ripartenza_c_dx_prima_del_set": { state: "5" },
  };
  const b = externalPumpBlock(st, "switch.locale_centralina_pompa_bloccata")!;
  assert.deepEqual(b.restartWait, { bdx: 50, cdxMargin: 5 });
  assert.match(externalPumpBlockText(b), /solo quando la caldaia riparte, finché b-dx \(PUF\.H\) arriva a 50 °C/);
  assert.doesNotMatch(externalPumpBlockText(b), /resta ferma solo durante il sanitario/);
});

test("statusPill: con l'obiettivo all'antigelo il termostato è spento, non «a temperatura»", () => {
  const base = { available: true, waitPuffer: false, heating: false, mode: "programma", target: 20.5 };
  assert.deepEqual(statusPill(base, 5), ["A temperatura", "ok"]);
  assert.deepEqual(statusPill({ ...base, target: 5 }, 5), ["Termostato spento", "idle"]);          // programma finito: antigelo
  assert.deepEqual(statusPill({ ...base, mode: "spento", target: 5 }, 5), ["Termostato spento", "idle"]);
  assert.deepEqual(statusPill({ ...base, target: 5, heating: true }, 5), ["Sta scaldando", "warn"]); // l'antigelo che scalda si vede
  assert.deepEqual(statusPill({ ...base, waitPuffer: true }, 5), ["Attende il puffer", "warn"]);
  assert.deepEqual(statusPill({ ...base, available: false }, 5), ["Non disponibile", "bad"]);
});

test("roomRate: retta sugli ultimi 30 minuti, ripartendo dal cambio fra scalda e fermo", () => {
  const now = 10 * 3600000;
  const min = (m: number) => now - m * 60000;
  // scende di 0,3 °C/h da un'ora: un punto ogni 10 minuti
  const giu = [60, 50, 40, 30, 20, 10].map((m) => ({ t: min(m), v: 20 - (60 - m) * 0.005 }));
  const r1 = roomRate(giu, now, 19.7)!;
  assert.equal(r1.trend, "down");
  assert.ok(Math.abs(r1.rate + 0.3) < 0.08, String(r1.rate));
  assert.equal(roomRateText(r1), `perde ${Math.abs(r1.rate).toFixed(1).replace(".", ",")} °C/h`);
  // il termostato e' partito 15 minuti fa: conta solo da li', e adesso sale
  const misto = [...giu.filter((p) => p.t <= min(15)), { t: min(10), v: 19.78 }, { t: min(5), v: 19.85 }];
  const r2 = roomRate(misto, now, 19.93, min(15))!;
  assert.equal(r2.trend, "up");
  assert.match(roomRateText(r2), /^sale di \d,\d °C\/h$/);
  // stabile, troppo pochi dati, storia troppo corta
  assert.equal(roomRate([{ t: min(40), v: 20 }, { t: min(20), v: 20.02 }], now, 20.01)!.trend, "flat");
  assert.equal(roomRateText(roomRate([{ t: min(40), v: 20 }], now, 20)), "stabile");
  assert.equal(roomRate([], now, null), null);
  assert.equal(roomRate([{ t: min(5), v: 20 }], now, 20.1), null);
  assert.equal(roomRateText(null), "");
});

test("temperature minime: riga della modalità, scritta in alto e controlli (12/12/2026)", () => {
  const now = Date.parse("2030-10-21T12:00:00");
  const base = { target: 5, expected: null, timerUntil: null, timerTemp: null, next: null, awayApplied: false, antigelo: 5 };
  const fl = { temp: 17, kind: "giorno" as const, until: 18, calling: false };
  assert.match(modeLine("spento", { ...base, floor: fl }, now).text, /tiene almeno 17 °C \(minima di giorno\)/);
  assert.match(modeLine("programma", { ...base, floor: fl }, now).text, /minima 17 °C/);
  assert.doesNotMatch(modeLine("programma", { ...base, target: 20, floor: fl }, now).text, /minima/);      // in fascia: niente nota
  assert.match(modeLine("programma", { ...base, floor: fl, next: { kind: "idle", time: now + 3600000, temp: null } }, now).text, /a riposo \(resta la minima\)/);
  const hot = modeLine("spento", { ...base, floor: { ...fl, kind: "notte", temp: 16, until: 17, calling: true } }, now);
  assert.equal(hot.tone, "accent");
  assert.match(hot.text, /Minima di notte: la casa è sotto 16 °C, scalda fino a 17 °C/);
  assert.match(modeLine("spento", { ...base, awayApplied: true, floor: { ...fl, calling: true } }, now).text, /Casa vuota/);
  const lv = { available: true, waitPuffer: false, heating: false, mode: "spento", target: 5 };
  assert.deepEqual(statusPill(lv, 5, fl), ["Minima 17 °C", "idle"]);
  assert.deepEqual(statusPill(lv, 5), ["Termostato spento", "idle"]);
  assert.deepEqual(statusPill({ ...lv, heating: true }, 5, { ...fl, calling: true }), ["Sta scaldando", "warn"]);
  const on = { ...S, floor_enabled: true };
  assert.deepEqual(validateSettings(on), []);
  assert.match(validateSettings({ ...on, floor_night: 4 })[0], /antigelo/);
  assert.match(validateSettings({ ...on, floor_day: 22.5 })[0], /obiettivo massimo/);
  assert.match(validateSettings({ ...on, floor_night_start: "25:00" })[0], /22:00/);
  assert.deepEqual(validateSettings({ ...S, floor_night: 4 }), []);                                      // spente: non si controlla
  for (const k of ["block_floor", "floor_enabled", "floor_day", "floor_night", "floor_night_window", "floor_hysteresis"]) assert.ok(HELP[k]?.what, k);
});

test("validateSettings: stanze del termostato a muro", () => {
  const room = { name: "Cucina", entity: "sensor.sensore_cucina_temperature", weight: 1, kind: "giorno" as const };
  assert.deepEqual(validateSettings({ ...S, rooms: [room] }), []);
  assert.match(validateSettings({ ...S, rooms: [{ ...room, name: " " }] })[0], /manca il nome/);
  assert.match(validateSettings({ ...S, rooms: [{ ...room, name: "A|B" }] })[0], /non può contenere/);
  assert.match(validateSettings({ ...S, rooms: [{ ...room, entity: "light.cucina" }] })[0], /sensor\.nome/);
  assert.deepEqual(validateSettings({ ...S, rooms: [{ ...room, window: "binary_sensor.f", plug: "sensor.p", plug_watts: 950 }] }), []);
  assert.match(validateSettings({ ...S, rooms: [{ ...room, window: "sensor.f" }] })[0], /binary_sensor\.nome/);
  assert.match(validateSettings({ ...S, rooms: [{ ...room, plug: "switch.p" }] })[0], /sensore della potenza/);
  assert.match(validateSettings({ ...S, rooms: Array.from({ length: 11 }, (_, i) => ({ ...room, name: `S${i}` })) })[0], /al massimo 10/);
});

test("soglia della stufetta scritta a mano", () => {
  assert.deepEqual(["950", "1.100", "1100,4", " 2000 ", "20", "9999"].map(parseWatts), [950, 1100, 1100, 2000, 50, 5000]);
  assert.deepEqual(["", "  ", "abc"].map(parseWatts), [null, null, null]);
});

import { roomSensor } from "../src/cards/termostato/card-logic";
test("col termostato a muro conta la temperatura con cui regola lui", () => {
  const sources = { temperature_sensor: "sensor.media_vecchia" };
  assert.equal(roomSensor({ sources }), "sensor.media_vecchia");
  assert.equal(roomSensor({ panel: null, sources }), "sensor.media_vecchia");
  assert.equal(roomSensor({ panel: { entities: { casa_stanze: "sensor.muro_casa" } }, sources }), "sensor.muro_casa");
  assert.equal(roomSensor({ panel: { entities: {} }, sources }), null);
});

import { valveRoomsText } from "../src/cards/termostato/card-logic";
test("stanze e pompa: testo e controlli delle preferenze", () => {
  const r = (name: string, temp: number, opening: number | null = 0, altro = {}) => ({ entity: `climate.${name}`, skip: false, readable: true, name, temp, target: 20, opening, out: false, missing: 0, ...altro });
  const muta = r("Studio", 0, null, { temp: null, target: null, readable: false });
  const verde = `Bagno Verde ${fmtTemp(18.6)} su ${fmtTemp(20)} (84 %)`;
  assert.equal(valveRoomsText([]), "Nessuna stanza di Better Thermostat trovata.");
  assert.equal(valveRoomsText([r("Cucina", 20.5)]), "Tutte le stanze sono arrivate.");
  assert.equal(valveRoomsText([r("Matilde", 19.8, 12), r("Bagno Verde", 18.6, 84), r("Ingresso", 17, 0, { out: true })]),
    `Sotto l'obiettivo: ${verde}, Matilde ${fmtTemp(19.8)} su ${fmtTemp(20)} (12 %). Spente o con la finestra aperta: Ingresso.`);
  assert.equal(valveRoomsText([r("Cucina", 20.5), muta]), "Le altre stanze sono arrivate. Non si leggono: Studio.");
  assert.equal(valveRoomsText([muta]), "Non si leggono: Studio.");
  assert.equal(valveRoomsText([r("Cucina", 20.5), r("Bagno Verde", 18.6, 84)], ["climate.Bagno Verde"]), "Tutte le stanze sono arrivate.");
  assert.equal(validateSettings({ ...S, valves_ask: true }).length, 0);
  assert.equal(validateSettings({ ...S, valves_ask: true, valves_start: 0.3, valves_stop: 0.3 }).length, 1);
  assert.equal(validateSettings({ ...S, valves_ask: true, valves_start: 0.5, valves_single: 0.4 }).length, 1);
  for (const k of ["block_valves", "valves_ask", "valves_rooms", "valves_start", "valves_single", "valves_stop", "valves_skip", "valves_rest", "valves_min_on", "valves_min_off"]) assert.ok(HELP[k], k);
});
