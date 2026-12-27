import test from "node:test";
import assert from "node:assert/strict";
import { alertsSummary, closeText, nudge, openFor, openWindows, peopleSummary, personWhere, stuckText, toggled, toggledWindow, unlinked, windowName, windowsSummary, type CasaInfo, type OpenWindow } from "../src/cards/impianto/casa-logic";

const now = Date.parse("2030-01-01T12:00:00Z");
const win = (nome: string, min: number, late: boolean): OpenWindow => ({ entity: `binary_sensor.${nome}`, nome, stanza: "", da: new Date(now - min * 60000).toISOString(), da_chiudere: late });
const info = (p: Partial<CasaInfo> = {}, s: Partial<CasaInfo["settings"]> = {}): CasaInfo => ({
  settings: { people: ["person.a", "person.b"], empty_minutes: 5, windows: [], window_minutes: 10, outdoor: "", alert_people: [], alert_windows: true, alert_faults: true, window_delta: 8, ...s },
  vuota: false, ospiti: false, finestre: [], stanze: [], aperte: [], fuori: null, in_casa: null,
  persone: [{ entity: "person.a", nome: "Anna", fonte: null, telefoni: [] }, { entity: "person.b", nome: "Luca", fonte: null, telefoni: [] }], ...p,
});

test("finestre: durata, nomi e riga da chiudere", () => {
  assert.deepEqual([0, 25, 60, 135, 700, 4000].map((m) => openFor(new Date(now - m * 60000).toISOString(), now)), ["0 min", "25 min", "1 h", "2 h 15 min", "11 h", "2 giorni"]);
  assert.equal(windowName("Porta Finestra Camera Matrimoniale"), "Camera Matrimoniale");
  assert.equal(windowName("Finestra"), "Finestra");
  assert.equal(closeText([win("Finestra Cucina", 5, false)], now), null);
  assert.equal(closeText([win("Finestra Bagno Verde", 130, true), win("Finestra Cucina", 5, false)], now), "Chiudi la finestra: Bagno Verde (aperta da 2 h 10 min)");
  assert.equal(closeText([win("Finestra A", 30, true), win("Finestra B", 20, true)], now), "Chiudi le finestre: A (aperta da 30 min), B (aperta da 20 min)");
  assert.deepEqual(openWindows(undefined), []);
  assert.equal(openWindows({ state: "on", attributes: { finestre_aperte: [win("x", 1, false), null] } }).length, 1);
});

test("riassunti dei blocchi", () => {
  const st = (a: string, b: string) => ({ "person.a": { state: a }, "person.b": { state: b } });
  assert.equal(peopleSummary(info(), st("home", "home")), "In casa: tutti");
  assert.equal(peopleSummary(info(), st("home", "Lavoro")), "In casa: Anna");
  assert.equal(peopleSummary(info(), st("not_home", "Lavoro")), "Tutti fuori, fra poco conta come vuota");
  assert.equal(peopleSummary(info(), st("not_home", "unknown")), "Non si sa dov'è qualcuno: conta come occupata");
  assert.equal(peopleSummary(info({ vuota: true }), st("not_home", "not_home")), "Casa vuota");
  assert.match(peopleSummary(info({}, { people: [] }), {}), /Nessuna persona/);
  assert.equal(personWhere("Nonna Gabriella"), "fuori, Nonna Gabriella");
  assert.equal(windowsSummary(info({ aperte: [win("Finestra Cucina", 1, false)] }, { windows: [{ entity: "binary_sensor.x", room: "" }] })), "Aperta: Cucina");
  assert.equal(alertsSummary(info({}, { alert_people: ["person.b"] })), "A Luca");
  assert.equal(alertsSummary(info()), "Nessuno li riceve");
});

test("scelte", () => {
  assert.deepEqual(toggled(["a"], "b"), ["a", "b"]);
  assert.deepEqual(toggled(["a", "b"], "a"), ["b"]);
  const w = { entity: "binary_sensor.f", stanza: "sensor.t" };
  assert.deepEqual(toggledWindow([], w), [{ entity: "binary_sensor.f", room: "sensor.t" }]);
  assert.deepEqual(toggledWindow([{ entity: "binary_sensor.f", room: "" }], w), []);
});

test("passi dei numeri e parti da collegare", () => {
  assert.deepEqual([nudge(10, 1, 5, 1, 240), nudge(15, -1, 5, 1, 240), nudge(12, 1, 5, 1, 240), nudge(12, -1, 5, 1, 240), nudge(5, -1, 5, 1, 240), nudge(1, 1, 5, 1, 240), nudge(240, 1, 5, 1, 240)], [15, 10, 15, 10, 1, 5, 240]);
  assert.deepEqual(unlinked(info({ collegati: { Termostato: false, Stufa: true } })), ["Termostato"]);
  assert.deepEqual(unlinked(info()), []);
});

test("telefono fermo", () => {
  const p = { entity: "person.a", nome: "Anna", fonte: null, telefoni: [], visto: new Date(now - 7 * 3600000).toISOString() };
  assert.equal(stuckText({ ...p, fermo: null }, now), null);
  assert.equal(stuckText({ ...p, fermo: "solo" }, now), "La casa conta come occupata solo per Anna, ma il suo telefono non si aggiorna da 7 h.");
  assert.equal(stuckText({ ...p, fermo: "fermo" }, now), "Il telefono di Anna non si aggiorna da 7 h.");
});
