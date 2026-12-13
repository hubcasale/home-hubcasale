import { test } from "node:test";
import assert from "node:assert/strict";
import { HISTORY_RANGES, floorAt, futureMs, minuteOfWeek, onBands, scheduleTargetAt, segAt, stepSegments, timeTicks, valueAt, yRange } from "../src/cards/termostato/history-logic";
import type { ScheduleData } from "../src/cards/termostato/types";

// lunedì 14/12/2026 (ora locale del banco)
const L = (h: number, m = 0, giorno = 14) => new Date(2026, 11, giorno, h, m, 0, 0);
const SCH: ScheduleData = { enabled: true, slots: [
  { days: [0, 1, 2, 3, 4], start: "06:00", end: "09:00", temp: 19.5 },
  { days: [0], start: "20:00", end: "22:30", temp: 20 },
  { days: [0], start: "21:00", end: "01:00", temp: 18 },          // si sovrappone e passa la mezzanotte
] };
const FL = { floor_enabled: true, floor_day: 18, floor_night: 16.5, floor_night_start: "22:00", floor_night_end: "06:00" };

test("finestre del grafico", () => {
  assert.deepEqual(HISTORY_RANGES.map((r) => r.hours), [6, 12, 24, 48]);
  assert.equal(futureMs(24), 6 * 3600000);
  assert.equal(minuteOfWeek(L(0)), 0);
  assert.equal(minuteOfWeek(L(6, 30, 15)), 1440 + 390);
});

test("temperatura del programma nel tempo, come l'integrazione", () => {
  assert.equal(scheduleTargetAt(SCH, L(5, 59)), null);
  assert.equal(scheduleTargetAt(SCH, L(6)), 19.5);
  assert.equal(scheduleTargetAt(SCH, L(9)), null);
  assert.equal(scheduleTargetAt(SCH, L(21, 30)), 20);                 // sovrapposte: la più alta
  assert.equal(scheduleTargetAt(SCH, L(22, 45)), 18);
  assert.equal(scheduleTargetAt(SCH, L(0, 30, 15)), 18);               // martedì notte: la fascia del lunedì continua
  assert.equal(scheduleTargetAt(SCH, L(1, 0, 15)), null);
  assert.equal(scheduleTargetAt({ ...SCH, enabled: false }, L(7)), null);
});

test("minime di giorno e di notte", () => {
  assert.deepEqual(floorAt(FL, L(21, 59)), { v: 18, kind: "giorno" });
  assert.deepEqual(floorAt(FL, L(22)), { v: 16.5, kind: "notte" });
  assert.deepEqual(floorAt(FL, L(5, 59)), { v: 16.5, kind: "notte" });
  assert.deepEqual(floorAt(FL, L(6)), { v: 18, kind: "giorno" });
  assert.equal(floorAt({ ...FL, floor_enabled: false }, L(3)), null);
  assert.equal(floorAt({ ...FL, floor_night_start: "23:00", floor_night_end: "23:00" }, L(23, 30))?.kind, "giorno");
});

test("tratti a gradini, bande del riscaldamento, scale e tacche", () => {
  const segs = stepSegments(L(5).getTime(), L(10).getTime(), (d) => scheduleTargetAt(SCH, d));
  assert.deepEqual(segs, [{ t0: L(6).getTime(), t1: L(9).getTime(), v: 19.5 }]);
  const f = stepSegments(L(20).getTime(), L(23).getTime(), (d) => floorAt(FL, d)?.v ?? null);
  assert.deepEqual(f.map((g) => g.v), [18, 16.5]);
  assert.equal(f[0].t1, L(22).getTime());
  assert.equal(segAt(f, L(22, 30).getTime()), 16.5);
  assert.equal(segAt(f, L(23, 30).getTime()), null);
  const b = onBands([{ t: L(4).getTime(), s: "on" }, { t: L(6).getTime(), s: "off" }, { t: L(7).getTime(), s: "on" }], L(5).getTime(), L(8).getTime());
  assert.deepEqual(b, [{ t0: L(5).getTime(), t1: L(6).getTime() }, { t0: L(7).getTime(), t1: L(8).getTime() }]);
  assert.deepEqual(yRange([18.2, 19.4, 19.5]), { lo: 17, hi: 20 });              // meno di 3 °C: allargata attorno al centro
  assert.deepEqual(yRange([16.5, 21.2]), { lo: 16, hi: 22 });
  assert.deepEqual(yRange([]), { lo: 15, hi: 22 });
  assert.deepEqual(timeTicks(L(5, 30).getTime(), L(11, 30).getTime(), 6).map((t) => new Date(t).getHours()), [6, 7, 8, 9, 10, 11]);
  assert.deepEqual(timeTicks(L(0, 10).getTime(), L(23, 50).getTime(), 24).map((t) => new Date(t).getHours()), [3, 6, 9, 12, 15, 18, 21]);
  // grafico stretto: al massimo 5 tacche in 30 ore -> ogni 6 ore
  assert.deepEqual(timeTicks(L(0, 10).getTime(), L(6, 0, 15).getTime(), 24, 5).map((t) => new Date(t).getHours()), [6, 12, 18, 0, 6]);
  assert.equal(valueAt([{ t: 1, v: 18 }, { t: 5, v: 19 }], 4), 18);
  assert.equal(valueAt([{ t: 1, v: 18 }], 0), null);
});
