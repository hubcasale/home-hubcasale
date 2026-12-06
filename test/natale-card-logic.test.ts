import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addableEntities,
  applyCardForm,
  cardFormValues,
  daysLabel,
  lightsCount,
  lightsLabel,
  mdText,
  momentLabel,
  momentText,
  newTimer,
  parseMd,
  parseMoment,
  periodLabel,
  settingsError,
  statusLine,
  periodSummary,
  zoneLine,
  allEntities,
  timerError,
  timerLabel,
  toggleDay,
  validEntityId,
  whenLabel,
  withKind,
} from "../src/cards/natale/card-logic";
import type { HassEntity, NataleInfo, NataleSettings } from "../src/cards/natale/types";

const st = (entity_id: string, state: string, attributes: Record<string, unknown> = {}): HassEntity => ({ entity_id, state, attributes });
const ALL = [0, 1, 2, 3, 4, 5, 6];

type StateOver = Partial<NataleInfo["state"]>;
const stateOf = (state: StateOver = {}): NataleInfo["state"] => ({ status: "in_attesa", on_now: false, in_period: true, next: null, next_action: null, ...state });
const TIMERS = [{ on: "17:00", off: "23:30", days: ALL }];

/** `over` cambia dentro casa (e lo stato di tutto il modulo); `outdoor` la zona di fuori, che di norma è vuota. */
function info(over: { enabled?: boolean; entities?: string[]; timers?: NataleInfo["zones"]["indoor"]["timers"] } = {}, state: StateOver = {}, outdoor?: { entities: string[]; timers: NataleInfo["zones"]["indoor"]["timers"]; state?: StateOver }): NataleInfo {
  return {
    title: "Luci di Natale",
    enabled: over.enabled ?? true,
    start: "12-08",
    end: "01-06",
    entity_ids: {},
    state: stateOf(state),
    zones: {
      indoor: { entities: over.entities ?? ["light.albero"], timers: over.timers ?? TIMERS, state: stateOf(state) },
      outdoor: { entities: outdoor?.entities ?? [], timers: outdoor?.timers ?? [], state: stateOf(outdoor?.state) },
    },
  };
}

test("momenti: ora, tramonto e alba con scostamento", () => {
  assert.deepEqual(parseMoment("17:00"), { kind: "time", minutes: 1020 });
  assert.deepEqual(parseMoment(" 7:05 "), { kind: "time", minutes: 425 });
  assert.deepEqual(parseMoment("Sunset-30"), { kind: "sunset", minutes: -30 });
  assert.deepEqual(parseMoment("sunrise"), { kind: "sunrise", minutes: 0 });
  for (const bad of ["24:00", "12:60", "tramonto", "sunset-999", "sunset+", "", null, 17]) assert.equal(parseMoment(bad), null, String(bad));
  assert.equal(momentText({ kind: "time", minutes: 425 }), "07:05");
  assert.equal(momentText({ kind: "sunset", minutes: 0 }), "sunset");
  assert.equal(momentText({ kind: "sunset", minutes: -30 }), "sunset-30");
  assert.equal(momentText({ kind: "sunrise", minutes: 15 }), "sunrise+15");
});

test("momenti: come si leggono", () => {
  assert.equal(momentLabel("17:00"), "17:00");
  assert.equal(momentLabel("sunset"), "al tramonto");
  assert.equal(momentLabel("sunrise"), "all'alba");
  assert.equal(momentLabel("sunset-30"), "30 min prima del tramonto");
  assert.equal(momentLabel("sunrise+15"), "15 min dopo l'alba");
  assert.equal(momentLabel("sunrise-10"), "10 min prima dell'alba");
  assert.equal(momentLabel("sunset+20"), "20 min dopo il tramonto");
  assert.equal(momentLabel("boh"), "?");
});

test("momenti: cambiando tipo resta un valore sensato", () => {
  assert.equal(withKind("17:00", "sunset", "17:00"), "sunset");
  assert.equal(withKind("sunset-30", "sunrise", "17:00"), "sunrise-30");
  assert.equal(withKind("sunset-30", "time", "23:00"), "23:00");
  assert.equal(withKind("18:15", "time", "23:00"), "18:15");
  assert.equal(withKind("boh", "time", "23:00"), "23:00");
});

test("periodo: giorno dell'anno e testo", () => {
  assert.deepEqual(parseMd("12-08"), { month: 12, day: 8 });
  assert.deepEqual(parseMd("1-6"), { month: 1, day: 6 });
  for (const bad of ["13-01", "02-30", "00-10", "12/08", "", null]) assert.equal(parseMd(bad), null, String(bad));
  assert.equal(mdText(12, 8), "12-08");
  assert.equal(mdText(11, 31), "11-30");
  assert.equal(mdText(2, 31), "02-29");
  assert.equal(periodLabel("12-08", "01-06"), "dall'8 dicembre al 6 gennaio");
  assert.equal(periodLabel("12-01", "01-11"), "dall'1 dicembre all'11 gennaio");
  assert.equal(periodLabel("12-20", "12-26"), "dal 20 dicembre al 26 dicembre");
  assert.equal(periodLabel("boh", "01-06"), "");
});

test("orari: giorni, etichetta, controlli", () => {
  assert.equal(daysLabel(ALL), "tutti i giorni");
  assert.equal(daysLabel([]), "tutti i giorni");
  assert.equal(daysLabel([4, 0, 1, 2, 3]), "dal lunedì al venerdì");
  assert.equal(daysLabel([5, 6]), "sabato e domenica");
  assert.equal(daysLabel([6]), "domenica");
  assert.equal(daysLabel([0, 2, 4]), "lun, mer, ven");
  assert.equal(timerLabel({ on: "sunset-30", off: "23:30", days: ALL }), "30 min prima del tramonto → 23:30 · tutti i giorni");
  assert.deepEqual(newTimer(), { on: "17:00", off: "23:00", days: ALL });
  assert.deepEqual(toggleDay([0, 1], 1), [0]);
  assert.deepEqual(toggleDay([5], 0), [0, 5]);
  assert.equal(timerError({ on: "17:00", off: "23:00", days: ALL }), null);
  assert.equal(timerError({ on: "x", off: "23:00", days: ALL }), "L'accensione non è un orario valido.");
  assert.equal(timerError({ on: "17:00", off: "", days: ALL }), "Lo spegnimento non è un orario valido.");
  assert.equal(timerError({ on: "17:00", off: "17:00", days: ALL }), "Accensione e spegnimento coincidono.");
  assert.equal(timerError({ on: "17:00", off: "23:00", days: [] }), "Scegli almeno un giorno della settimana.");
});

test("preferenze: il primo problema, oppure niente", () => {
  const zone = (entities: string[], timers = [newTimer()]) => ({ entities, timers });
  const ok: NataleSettings = { enabled: true, start: "12-08", end: "01-06", zones: { indoor: zone(["light.albero"]), outdoor: zone(["switch.giardino"], [{ on: "18:00", off: "22:00", days: ALL }]) } };
  assert.equal(settingsError(ok), null);
  assert.equal(settingsError({ ...ok, zones: { indoor: zone([], []), outdoor: zone([], []) } }), null);
  assert.equal(settingsError({ ...ok, start: "boh" }), "Il primo giorno non è valido.");
  assert.equal(settingsError({ ...ok, end: "02-30" }), "L'ultimo giorno non è valido.");
  const indoor = (timers: NataleSettings["zones"]["indoor"]["timers"]): NataleSettings => ({ ...ok, zones: { ...ok.zones, indoor: zone(["light.albero"], timers) } });
  assert.equal(settingsError(indoor([newTimer(), { on: "17:00", off: "17:00", days: ALL }])), "Dentro casa: Orario 2: Accensione e spegnimento coincidono.");
  assert.equal(settingsError(indoor([newTimer(), newTimer()])), "Dentro casa: Due orari sono uguali.");
  assert.equal(settingsError(indoor(Array.from({ length: 9 }, (_, i) => ({ on: `0${i}:00`, off: "23:00", days: ALL })))), "Dentro casa: Al massimo 8 orari.");
  // gli orari di fuori si controllano a parte, e una luce non può stare in due zone
  assert.equal(settingsError({ ...ok, zones: { ...ok.zones, outdoor: zone(["switch.giardino"], [{ on: "x", off: "22:00", days: ALL }]) } }), "Fuori: Orario 1: L'accensione non è un orario valido.");
  assert.equal(
    settingsError({ ...ok, zones: { ...ok.zones, outdoor: zone(["switch.giardino", "light.albero"]) } }),
    "light.albero è sia in «Dentro casa» sia in «Fuori»: una luce sta in una zona sola.",
  );
});

test("luci: quali si possono aggiungere e quante sono accese", () => {
  const states = {
    "light.albero": st("light.albero", "on", { friendly_name: "Albero" }),
    "switch.presepe": st("switch.presepe", "off", { friendly_name: "Presepe" }),
    "light.balcone": st("light.balcone", "unavailable"),
    "input_boolean.finta": st("input_boolean.finta", "off", { friendly_name: "Finta" }),
    "sensor.temperatura": st("sensor.temperatura", "20"),
  };
  assert.deepEqual(
    addableEntities(states, ["light.albero"]).map((e) => e.id),
    ["input_boolean.finta", "light.balcone", "switch.presepe"],
  );
  assert.ok(validEntityId("switch.presepe") && validEntityId("light.luci_albero_natale"));
  assert.ok(!validEntityId("sensor.temperatura") && !validEntityId("presepe") && !validEntityId("light.Albero"));
  const count = lightsCount(["light.albero", "switch.presepe", "light.balcone"], states);
  assert.deepEqual(count, { total: 3, on: 1, unavailable: 1 });
  assert.equal(lightsLabel(count), "1 di 3 accese · 1 non raggiungibile");
  assert.equal(lightsLabel({ total: 2, on: 2, unavailable: 0 }), "Tutte accese");
  assert.equal(lightsLabel({ total: 1, on: 1, unavailable: 0 }), "Accesa");
  assert.equal(lightsLabel({ total: 2, on: 0, unavailable: 0 }), "Spente");
  assert.equal(lightsLabel({ total: 1, on: 0, unavailable: 0 }), "Spenta");
  assert.equal(lightsLabel({ total: 0, on: 0, unavailable: 0 }), "Nessuna luce scelta");
});

test("stato: quando cambia, detto con le parole di tutti i giorni", () => {
  const now = new Date(2026, 11, 10, 12, 0);
  const iso = (d: Date) => d.toISOString();
  assert.equal(whenLabel(iso(new Date(2026, 11, 10, 17, 0)), now), "alle 17:00");
  assert.equal(whenLabel(iso(new Date(2026, 11, 11, 7, 5)), now), "domani alle 07:05");
  assert.equal(whenLabel(iso(new Date(2026, 11, 19, 8, 0)), now), "il 19 dicembre alle 08:00");
  assert.equal(whenLabel(iso(new Date(2027, 11, 8, 17, 0)), now), "l'8 dicembre alle 17:00");
  assert.equal(whenLabel("boh", now), "");

  assert.equal(statusLine(info({}, { next: iso(new Date(2026, 11, 10, 17, 0)), next_action: "on" }), now), "Si accendono alle 17:00");
  assert.equal(statusLine(info({}, { status: "in_orario", on_now: true, next: iso(new Date(2026, 11, 10, 23, 30)), next_action: "off" }), now), "In orario: si spengono alle 23:30");
  assert.equal(
    statusLine(info({}, { status: "fuori_periodo", in_period: false, next: iso(new Date(2027, 11, 8, 17, 0)), next_action: "on" }), new Date(2027, 6, 1, 12, 0)),
    "Fuori periodo (dall'8 dicembre al 6 gennaio): si riaccendono l'8 dicembre alle 17:00",
  );
  assert.equal(statusLine(info({ enabled: false }, { status: "programma_spento" }), now), "Programma spento: le luci si comandano solo a mano");
  assert.equal(statusLine(info({ timers: [] }), now), "Nessun orario: aggiungine uno dalle preferenze");
  assert.equal(statusLine(info({ entities: [] }), now), "Nessuna luce scelta: aggiungile dalle preferenze");
  assert.equal(statusLine(info(), now), "In attesa del prossimo orario");
});

test("zone: dentro e fuori hanno ciascuna la sua riga e i suoi orari", () => {
  const now = new Date(2026, 11, 10, 12, 0);
  const iso = (d: Date) => d.toISOString();
  const both = info(
    {},
    { next: iso(new Date(2026, 11, 10, 17, 0)), next_action: "on" },
    { entities: ["switch.giardino"], timers: [{ on: "18:00", off: "22:00", days: ALL }], state: { status: "in_attesa", next: iso(new Date(2026, 11, 10, 18, 0)), next_action: "on" } },
  );
  assert.equal(zoneLine(both, "indoor", now), "Si accendono alle 17:00");
  assert.equal(zoneLine(both, "outdoor", now), "Si accendono alle 18:00");
  assert.equal(statusLine(both, now), "Dentro: si accendono alle 17:00 · Fuori: si accendono alle 18:00");
  assert.equal(periodSummary(both), "In periodo: dall'8 dicembre al 6 gennaio");
  assert.equal(periodSummary(info({}, { in_period: false })), "Fuori periodo (dall'8 dicembre al 6 gennaio)");
  assert.equal(periodSummary(info({ enabled: false })), "Programma spento: le luci si comandano solo a mano");
  // la zona di fuori vuota non conta; quella di dentro vuota nemmeno
  assert.equal(statusLine(info({}, {}, { entities: [], timers: [] }), now), "In attesa del prossimo orario");
  assert.equal(zoneLine(info(), "outdoor", now), "Nessuna luce scelta: aggiungile dalle preferenze");
  const onlyOutdoor = info({ entities: [] }, {}, { entities: ["switch.giardino"], timers: TIMERS });
  assert.equal(statusLine(onlyOutdoor, now), "In attesa del prossimo orario");
  assert.deepEqual(allEntities(both), ["light.albero", "switch.giardino"]);
  // stesse parole in tutte e due: una riga sola
  const same = info({}, {}, { entities: ["switch.giardino"], timers: TIMERS });
  assert.equal(statusLine(same, now), "In attesa del prossimo orario");
});

test("editor della scheda: titolo e colore, il resto dello YAML resta", () => {
  assert.deepEqual(cardFormValues({ type: "custom:luci-natale-card" }), { title: "", color: "" });
  assert.deepEqual(cardFormValues({ type: "custom:luci-natale-card", title: "Albero", color: "green" }), { title: "Albero", color: "green" });
  const base = { type: "custom:luci-natale-card", title: "Vecchio", color: "red", grid_options: { columns: 6 } };
  assert.deepEqual(applyCardForm(base, { title: " Albero ", color: "green" }), { type: "custom:luci-natale-card", title: "Albero", color: "green", grid_options: { columns: 6 } });
  assert.deepEqual(applyCardForm(base, { title: "", color: "none" }), { type: "custom:luci-natale-card", grid_options: { columns: 6 } });
  assert.deepEqual(applyCardForm(base, {}), { type: "custom:luci-natale-card", grid_options: { columns: 6 } });
});
