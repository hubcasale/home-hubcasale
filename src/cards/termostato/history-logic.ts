// Logica pura del grafico del termostato (13/12/2026): la temperatura della casa nelle ultime ore, con la fascia del
// programma e le temperature minime di giorno e di notte, e i periodi in cui il riscaldamento chiedeva calore.
// Nessuna dipendenza da Lit o da Home Assistant, così si prova con node:test.

import type { ScheduleData, SlotData, TermoSettings } from "./types";

/** Le finestre di tempo che si possono scegliere (ore). */
export const HISTORY_RANGES: { hours: number; label: string }[] = [
  { hours: 6, label: "6 ore" },
  { hours: 12, label: "12 ore" },
  { hours: 24, label: "24 ore" },
  { hours: 48, label: "2 giorni" },
];

/** Quanto si guarda avanti, oltre adesso, per vedere programma e minime previsti: un quarto della finestra. */
export function futureMs(hours: number): number {
  return (hours * 3600000) / 4;
}

const WEEK = 7 * 1440;

function hm(v: string, allow24 = false): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(v).trim());
  if (!m || Number(m[2]) > 59) return null;
  const n = Number(m[1]) * 60 + Number(m[2]);
  return n >= 0 && n <= (allow24 ? 1440 : 1439) ? n : null;
}

/** Minuto della settimana nell'ora locale (lunedì 00:00 = 0). */
export function minuteOfWeek(d: Date): number {
  return ((d.getDay() + 6) % 7) * 1440 + d.getHours() * 60 + d.getMinutes();
}

/** La temperatura che il programma prevede in quell'istante (la più alta fra le fasce che si sovrappongono), null fuori
 * fascia o col programma spento. Stesse regole del programma dell'integrazione: fine <= inizio = finisce il giorno dopo. */
export function scheduleTargetAt(sch: ScheduleData | null | undefined, d: Date): number | null {
  if (!sch || !sch.enabled) return null;
  const mow = minuteOfWeek(d);
  let best: number | null = null;
  for (const slot of sch.slots as SlotData[]) {
    const start = hm(slot.start);
    const end = hm(slot.end, true);
    if (start === null || end === null || start === end) continue;
    const length = end > start ? end - start : 1440 - start + end;
    for (const day of slot.days) {
      const a = day * 1440 + start;
      if ((((mow - a) % WEEK) + WEEK) % WEEK < length && (best === null || slot.temp > best)) best = slot.temp;
    }
  }
  return best;
}

/** La minima che vale in quell'istante, «giorno» o «notte»; null se le minime sono spente. */
export function floorAt(s: Pick<TermoSettings, "floor_enabled" | "floor_day" | "floor_night" | "floor_night_start" | "floor_night_end">, d: Date): { v: number; kind: "giorno" | "notte" } | null {
  if (!s.floor_enabled) return null;
  const start = hm(s.floor_night_start);
  const end = hm(s.floor_night_end);
  const m = d.getHours() * 60 + d.getMinutes();
  const night = start !== null && end !== null && start !== end && (start < end ? m >= start && m < end : m >= start || m < end);
  return night ? { v: s.floor_night, kind: "notte" } : { v: s.floor_day, kind: "giorno" };
}

/** Un tratto orizzontale: dal tempo t0 al tempo t1 (ms) vale v. */
export interface Seg {
  t0: number;
  t1: number;
  v: number;
}

/** Tratti a gradini di una funzione del tempo, provata ogni minuto (allineato al minuto): valori uguali consecutivi si
 * uniscono, null interrompe. */
export function stepSegments(from: number, to: number, fn: (d: Date) => number | null, stepMs = 60000): Seg[] {
  const out: Seg[] = [];
  let t = Math.floor(from / stepMs) * stepMs;
  let cur: Seg | null = null;
  for (; t < to; t += stepMs) {
    const v = fn(new Date(t));
    const t0 = Math.max(t, from);
    const t1 = Math.min(t + stepMs, to);
    if (v === null) {
      cur = null;
      continue;
    }
    if (cur && Math.abs(cur.v - v) < 0.001) cur.t1 = t1;
    else {
      cur = { t0, t1, v };
      out.push(cur);
    }
  }
  return out;
}

/** Periodi in cui il riscaldamento chiedeva calore, dagli stati (on/off) del sensore «sta scaldando»; chi c'era
 * all'inizio della finestra vale dall'inizio, l'ultimo stato vale fino a `to`. */
export function onBands(states: { t: number; s: string }[], from: number, to: number): { t0: number; t1: number }[] {
  const out: { t0: number; t1: number }[] = [];
  const sorted = [...states].sort((a, b) => a.t - b.t);
  let since: number | null = null;
  for (const p of sorted) {
    const t = Math.min(Math.max(p.t, from), to);
    if (p.s === "on" && since === null) since = t;
    else if (p.s !== "on" && since !== null) {
      if (t > since) out.push({ t0: since, t1: t });
      since = null;
    }
  }
  if (since !== null && to > since) out.push({ t0: since, t1: to });
  return out;
}

/** Scala verticale: tutti i valori dentro, mezzo grado di margine, estremi al mezzo grado, almeno 3 °C di escursione. */
export function yRange(values: number[]): { lo: number; hi: number } {
  const ok = values.filter((v) => Number.isFinite(v));
  if (ok.length === 0) return { lo: 15, hi: 22 };
  let lo = Math.floor((Math.min(...ok) - 0.5) * 2) / 2;
  let hi = Math.ceil((Math.max(...ok) + 0.5) * 2) / 2;
  if (hi - lo < 3) {
    const mid = (hi + lo) / 2;
    lo = Math.floor((mid - 1.5) * 2) / 2;
    hi = lo + 3;
  }
  return { lo, hi };
}

/** Le tacche del tempo, sull'ora locale intera: ogni ora (6 ore), 2 ore (12), 3 ore (24), 6 ore (2 giorni); se non
 * ci stanno in `maxCount` (grafico stretto) si allargano a 2, 3, 4, 6, 12 ore. */
export function timeTicks(from: number, to: number, hours: number, maxCount = Infinity): number[] {
  let every = hours <= 6 ? 1 : hours <= 12 ? 2 : hours <= 24 ? 3 : 6;
  const steps = [1, 2, 3, 4, 6, 12, 24];
  while ((to - from) / (every * 3600000) > maxCount && every < 24) every = steps[steps.indexOf(every) + 1] ?? 24;
  const d = new Date(from);
  d.setMinutes(0, 0, 0);
  const out: number[] = [];
  for (let i = 0; i < 24 * 4 && d.getTime() <= to; i++) {
    if (d.getTime() >= from && d.getHours() % every === 0) out.push(d.getTime());
    d.setHours(d.getHours() + 1);
  }
  return out;
}

/** Il valore di una serie di punti (ultimo valore noto, «a gradini») in quell'istante; null prima del primo punto. */
export function valueAt(points: { t: number; v: number }[], t: number): number | null {
  let v: number | null = null;
  for (const p of points) {
    if (p.t > t) break;
    v = p.v;
  }
  return v;
}

/** Il tratto che contiene quell'istante, null se nessuno. */
export function segAt(segs: Seg[], t: number): number | null {
  const s = segs.find((x) => t >= x.t0 && t < x.t1);
  return s ? s.v : null;
}
