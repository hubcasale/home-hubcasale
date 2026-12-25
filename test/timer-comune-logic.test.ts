import test from "node:test";
import assert from "node:assert/strict";
import { afterProgramText, liveTimer, minutesLabel, planSentence, programAt, proposeStart, scheduleActive, shiftHm, startTime, staysOnText, thenText } from "../src/cards/timer-comune/plan-logic";

const at = (d: number, h: number, m = 0) => new Date(2030, 9, d, h, m).getTime(); // il 21/10/2030 è lunedì
const EVERY = [{ days: [0, 1, 2, 3, 4, 5, 6], start: "20:00", end: "01:00" }];

test("orario di partenza: oggi, domani, o adesso se appena passato", () => {
  const now = at(21, 16, 30);
  assert.equal(startTime(null, now), now);
  assert.equal(startTime("18:00", now), at(21, 18));
  assert.equal(startTime("06:00", now), at(22, 6));
  assert.equal(startTime("16:27", now), now);
  assert.equal(startTime("16:20", now), at(22, 16, 20));
  assert.equal(startTime("boh", now), null);
});

test("proposta e passi dell'orario", () => {
  assert.equal(proposeStart(at(21, 16, 5)), "17:00");
  assert.equal(proposeStart(at(21, 23, 20)), "00:00");
  assert.equal(shiftHm("17:00", 15), "17:15");
  assert.equal(shiftHm("17:05", 15), "17:15");
  assert.equal(shiftHm("17:05", -15), "17:00");
  assert.equal(shiftHm("00:00", -15), "23:45");
});

test("cosa vuole il programma alla fine del timer", () => {
  assert.deepEqual(programAt(EVERY, at(21, 21)), { on: true, next: at(22, 1) });
  assert.deepEqual(programAt(EVERY, at(21, 18)), { on: false, next: at(21, 20) });
  assert.deepEqual(programAt([], at(21, 18)), { on: false, next: null });
  assert.equal(afterProgramText("termostato", EVERY, at(21, 18), at(21, 16)), "prossima fascia oggi alle 20:00");
  assert.equal(afterProgramText("stufa", EVERY, at(21, 21), at(21, 16)), "è in fascia: resta accesa fino a domani alle 01:00");
  assert.equal(afterProgramText("stufa", [{ days: [0], start: "20:00", end: "22:00" }], at(21, 21), at(21, 16)), "è in fascia: resta accesa fino alle 22:00");
});

test("frase di riepilogo", () => {
  const now = at(21, 16);
  assert.equal(planSentence({ kind: "termostato", start: null, minutes: 120, temp: "20,5", after: "programma" }, now), "Scalda adesso a 20,5 °C fino alle 18:00. Poi torna al programma.");
  assert.equal(planSentence({ kind: "termostato", start: "06:00", minutes: 90, temp: "21", after: "riposo" }, now), "Scalda domani alle 06:00 a 21 °C fino alle 07:30. Poi resta in antigelo.");
  assert.equal(planSentence({ kind: "stufa", start: "23:00", minutes: 120, temp: null, after: "riposo" }, now), "La stufa si accende oggi alle 23:00 e si spegne alle 01:00 di domani. Poi resta spenta.");
  assert.equal(planSentence({ kind: "stufa", start: null, minutes: 60, temp: null, after: null }, now), "La stufa si accende adesso e si spegne alle 17:00.");
  assert.deepEqual([30, 60, 90, 720].map(minutesLabel), ["30 min", "1 h", "1 h 30 min", "12 h"]);
});

test("se alla fine si è in fascia non si dice che si spegne", () => {
  const now = at(21, 19);
  assert.equal(planSentence({ kind: "stufa", start: null, minutes: 120, temp: null, after: "programma", slots: EVERY }, now), "La stufa si accende adesso e il timer finisce alle 21:00. Poi resta accesa col programma fino a domani alle 01:00.");
  assert.equal(planSentence({ kind: "stufa", start: null, minutes: 120, temp: null, after: "riposo", slots: EVERY }, now), "La stufa si accende adesso e si spegne alle 21:00. Poi resta spenta.");
  assert.equal(staysOnText("stufa", "prima", false, EVERY, at(21, 21), now), null);
  assert.equal(staysOnText("termostato", "prima", true, EVERY, at(21, 21), now), "continua col programma fino a domani alle 01:00");
  const t = { start: new Date(now).toISOString(), end: new Date(at(21, 19, 30)).toISOString(), minutes: 30, after: "programma" as const, running: true };
  assert.equal(thenText("stufa", t, true, EVERY, now), " Poi torna al programma.");
});

test("timer e programma dal sensore, anche quando non è disponibile", () => {
  const t = { start: "", end: "", minutes: 1, after: "prima" as const, running: true };
  assert.equal(liveTimer({ timer: null }, t), null);
  assert.equal(liveTimer({}, t), t);
  assert.equal(liveTimer(undefined, undefined), null);
  assert.equal(scheduleActive({}, true), true);
  assert.equal(scheduleActive({ programmazione_attiva: false }, true), false);
});
