import { test } from "node:test";
import assert from "node:assert/strict";
import { NUMERI, MODI, clampNumero, descriviMargine, entityId, leggi, modoValido, risolvi } from "../src/cards/stazione/cupola-logic";

test("entity id dai nomi dell'ESP32", () => {
  assert.equal(entityId("select", "cupola_modalita"), "select.stazione_meteo_sqm_cupola_modalita");
  assert.equal(entityId("number", "ventola_cupola_velocita"), "number.stazione_meteo_sqm_ventola_cupola_velocita");
  assert.equal(entityId("sensor", "x", "altro"), "sensor.altro_x");
});

test("valori portati nei limiti e al passo", () => {
  const soglia = NUMERI.find((n) => n.slug === "cupola_soglia_margine")!;
  assert.equal(clampNumero(soglia, 4.3), 4.5);
  assert.equal(clampNumero(soglia, -3), 0);
  assert.equal(clampNumero(soglia, 99), 15);
  const pot = NUMERI.find((n) => n.slug === "cupola_potenza_minima")!;
  assert.equal(clampNumero(pot, 12), 10);
  assert.equal(clampNumero(pot, 13), 15);
  assert.equal(clampNumero(pot, 500), 100);
});

test("ogni numero ha il valore di partenza dentro i suoi limiti", () => {
  for (const n of NUMERI) assert.ok(n.def >= n.min && n.def <= n.max, n.slug);
});

test("lettura degli stati", () => {
  assert.equal(leggi(undefined), null);
  assert.equal(leggi({ state: "unavailable" }), null);
  assert.equal(leggi({ state: "unknown" }), null);
  assert.equal(leggi({ state: "abc" }), null);
  assert.equal(leggi({ state: "3.5" }), 3.5);
});

test("modalità valide", () => {
  assert.deepEqual([...MODI], ["Automatico", "indi-allsky", "Manuale", "Spento"]);
  assert.equal(modoValido("Manuale"), "Manuale");
  assert.equal(modoValido("boh"), null);
  assert.equal(modoValido(undefined), null);
});

test("frase sul margine", () => {
  assert.match(descriviMargine(null, null, 4), /non disponibili/);
  assert.match(descriviMargine(2, 6, 4), /sotto la soglia/);
  assert.match(descriviMargine(5, 9, 4), /vicino alla soglia/);
  assert.match(descriviMargine(9, 10, 4), /nessun rischio/);
  assert.match(descriviMargine(2.5, null, 4), /2,5 °C/);
});

test("trova l'entità con il prefisso dell'area o senza", () => {
  assert.equal(risolvi({ "select.terrazzone_stazione_meteo_sqm_cupola_modalita": 1 }, "select", "cupola_modalita"), "select.terrazzone_stazione_meteo_sqm_cupola_modalita");
  assert.equal(risolvi({ "select.stazione_meteo_sqm_cupola_modalita": 1 }, "select", "cupola_modalita"), "select.stazione_meteo_sqm_cupola_modalita");
  assert.equal(risolvi({}, "number", "x"), "number.stazione_meteo_sqm_x");
});
