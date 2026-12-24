import { test } from "node:test";
// le frasi usano lo spazio indivisibile prima di °C: nei confronti si torna allo spazio normale
const sp = (x: string | null) => (x === null ? null : x.replace(/\u00a0/g, " "));
import assert from "node:assert/strict";
import { curveChoice, curveSet, curveStepIndex, curveSummaryText, curveTileNote, curveView, curveSentence, stepLabel } from "../src/cards/impianto/curve-logic";

test("i gradini sono quelli dell'automazione", () => {
  assert.equal(curveSet(-5), 70);
  assert.equal(curveSet(4.9), 70);
  assert.equal(curveSet(5), 65);
  assert.equal(curveSet(9.9), 65);
  assert.equal(curveSet(10), 60);
  assert.equal(curveSet(14.9), 60);
  assert.equal(curveSet(15), 55);
  assert.equal(curveSet(30), 55);
  assert.equal(curveStepIndex(3), 0);
  assert.equal(curveStepIndex(20), 3);
});

test("margine di 1 °C: vicino a un confine il set non cambia", () => {
  // come le prove fatte con eval_template il 24/12/2026
  assert.equal(curveChoice(5.5, 70), 70); // da 70, 5,5 °C: basta 1 °C più freddo per restare a 70
  assert.equal(curveChoice(6.2, 70), 65);
  assert.equal(curveChoice(4.5, 65), 65);
  assert.equal(curveChoice(3.8, 65), 70);
  assert.equal(curveChoice(3, 70), 70);
  assert.equal(curveChoice(3, 55), 70); // salto di più gradini
  assert.equal(curveChoice(3, null), 70);
});

test("gradini a parole", () => {
  assert.equal(sp(stepLabel(0)), "sotto 5 °C");
  assert.equal(sp(stepLabel(1)), "da 5 a 10 °C");
  assert.equal(sp(stepLabel(3)), "da 15 °C in su");
});

test("vista: spenta, accesa, senza dati, set da cambiare", () => {
  const spenta = curveView({ on: false, calc: 3, min: 2.2, mean: 3.8, wind: 2.6, current: 70 });
  assert.equal(spenta.present, true);
  assert.equal(curveTileNote(spenta), null);
  assert.equal(curveSummaryText(spenta, 70), null);
  assert.match(curveSentence(spenta, 70), /^Curva spenta/);

  const accesa = curveView({ on: true, calc: 3, min: 2.2, mean: 3.8, wind: 2.6, current: 70 });
  assert.equal(accesa.choice, 70);
  assert.equal(accesa.differs, false);
  assert.equal(sp(curveTileNote(accesa)), "curva · 3 °C fuori");
  assert.equal(sp(curveSummaryText(accesa, 70)), "Curva climatica: temperatura di calcolo 3 °C, set puffer 70 °C.");
  assert.match(curveSentence(accesa, 70), /prossimo controllo alle 16:00/);

  const cambia = curveView({ on: true, calc: 11.4, min: 8, mean: 14.8, wind: 4, current: 70 });
  assert.equal(cambia.choice, 60);
  assert.equal(cambia.differs, true);
  assert.equal(sp(curveSummaryText(cambia, 70)), "Curva climatica: temperatura di calcolo 11,4 °C, alle 16:00 il set puffer passa da 70 a 60 °C.");

  const senza = curveView({ on: true, calc: null, min: null, mean: null, wind: null, current: 70 });
  assert.equal(sp(curveTileNote(senza)), "curva climatica");
  assert.match(sp(curveSummaryText(senza, 70))!, /senza la temperatura di calcolo/);

  const assente = curveView({ on: null, calc: 3, min: null, mean: null, wind: null, current: 70 });
  assert.equal(assente.present, false);
  assert.equal(curveSentence(assente, 70), "");
});

test("temperature sotto zero con il segno meno tipografico", () => {
  const v = curveView({ on: true, calc: -2.4, min: -5, mean: 0, wind: 0, current: 70 });
  assert.equal(sp(curveTileNote(v)), "curva · −2,4 °C fuori");
});
