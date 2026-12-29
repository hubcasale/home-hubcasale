// Logica pura della scheda del termostato: nessuna dipendenza da Lit o da Home Assistant, si prova con node:test.
import type { FloorInfo, ScheduleData, SlotData, TermoMode, TermoSettings, RoomsCalc, ValveRoomInfo } from "./types";

export const MODE_LABEL: Record<TermoMode, string> = {
  programma: "Programma",
  fuori_programma: "Fuori programma",
  manuale: "Manuale",
  timer: "Timer",
  spento: "Spento",
};

export function toNumber(v: unknown): number | null {
  if (v === null || v === undefined || v === "" || typeof v === "boolean") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** "20,5" (una cifra decimale solo se serve), "–" se manca. */
export function fmtTemp(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "–";
  const r = Math.round(n * 10) / 10;
  return r.toLocaleString("it-IT", { minimumFractionDigits: Number.isInteger(r) ? 0 : 1, maximumFractionDigits: 1 });
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} min`;
  return `${h} h ${String(m).padStart(2, "0")} min`;
}

/** "oggi alle 17:00", "domani alle 07:00", "sab 24 alle 07:00". */
export function whenText(t: number, now: number): string {
  const d = new Date(t);
  const n = new Date(now);
  const midnight = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((midnight(d) - midnight(n)) / 86400000);
  const hm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const names = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
  if (days === 0) return `oggi alle ${hm}`;
  if (days === 1) return `domani alle ${hm}`;
  return `${names[d.getDay()]} ${d.getDate()} alle ${hm}`;
}

/**
 * Il + e il − cambiano l'obiettivo e accendono il termostato: da Spento non si può, bisogna scegliere prima Manuale
 * (che riporta l'obiettivo predefinito).
 */
export function canAdjustTarget(mode: TermoMode, available: boolean): boolean {
  return available && mode !== "spento";
}

export function clampStep(v: number, min: number, max: number, step: number): number {
  const c = Math.min(max, Math.max(min, v));
  const decimals = (String(step).split(".")[1] ?? "").length;
  return Number((Math.round(c / step) * step).toFixed(decimals));
}

// ---- il quadrante (gauge)
export interface GaugeArc {
  from: number;   // 0..1 sulla scala
  to: number;
  color: string;
}
export interface GaugeModel {
  min: number;
  max: number;
  arcs: GaugeArc[];
  /** posizione dell'ago (temperatura ambiente) e del segno dell'obiettivo, 0..1; null se manca il dato */
  needle: number | null;
  mark: number | null;
  idle: boolean;
}

export const GAUGE_MIN = 10;
export const GAUGE_MAX = 28;
export const COLD = "#3b82f6";
export const OK = "#22c55e";
export const WARM = "#f59e0b";
export const NEUTRAL = "#9ca3af";

export function gaugeModel(current: number | null, target: number | null, s: Pick<TermoSettings, "antigelo">): GaugeModel {
  const pos = (v: number) => Math.min(1, Math.max(0, (v - GAUGE_MIN) / (GAUGE_MAX - GAUGE_MIN)));
  const idle = target === null || target <= s.antigelo + 0.01;
  const arcs: GaugeArc[] = [];
  if (idle) arcs.push({ from: 0, to: 1, color: NEUTRAL });
  else {
    const lo = pos(target - 1);
    const hi = pos(target + 1);
    if (lo > 0) arcs.push({ from: 0, to: lo, color: COLD });
    arcs.push({ from: lo, to: hi, color: OK });
    if (hi < 1) arcs.push({ from: hi, to: 1, color: WARM });
  }
  return { min: GAUGE_MIN, max: GAUGE_MAX, arcs, needle: current === null ? null : pos(current), mark: idle || target === null ? null : pos(target), idle };
}

// ---- modalità e frasi
/** Da aggiungere alla riga di stato quando a casa vuota si è chiesto sui telefoni; "" se non serve. */
export function questionNote(question: string | null | undefined): string {
  if (question === "aperta") return " · Casa vuota: chiesto sui telefoni";
  return question === "continua" ? " · Casa vuota, continua" : "";
}

export interface ModeLine {
  icon: string;
  text: string;
  tone: "neutral" | "success" | "warning" | "accent";
}

export function modeLine(
  mode: TermoMode,
  info: { target: number | null; expected: number | null; timerUntil: number | null; timerTemp: number | null; next: { kind: "set" | "idle"; time: number; temp: number | null } | null; awayApplied: boolean; antigelo: number; floor?: FloorInfo | null },
  now: number,
): ModeLine {
  const floor = info.floor ?? null;
  const nextText = info.next
    ? info.next.kind === "set"
      ? `${whenText(info.next.time, now)} a ${fmtTemp(info.next.temp)} °C`
      : floor
        ? `${whenText(info.next.time, now)} a riposo (resta la minima)`
        : `${whenText(info.next.time, now)} antigelo ${fmtTemp(info.antigelo)} °C`
    : "";
  if (info.awayApplied && mode !== "timer")
    return { icon: "mdi:home-off", text: `Casa vuota: antigelo ${fmtTemp(info.antigelo)} °C. Puoi comunque scaldare a mano.`, tone: "accent" };
  if (floor?.calling && mode !== "timer")
    return { icon: "mdi:thermometer-chevron-up", text: `Minima di ${floor.kind}: la casa è sotto ${fmtTemp(floor.temp)} °C, scalda fino a ${fmtTemp(floor.until)} °C`, tone: "accent" };
  const resting = info.target === null || info.target <= info.antigelo + 0.01;
  const floorNote = floor && resting ? ` · minima ${fmtTemp(floor.temp)} °C` : "";
  switch (mode) {
    case "timer":
      return {
        icon: "mdi:timer-outline",
        text: `Timer: ${fmtTemp(info.timerTemp ?? info.target)} °C${info.timerUntil !== null ? ` fino a ${whenText(info.timerUntil, now)} (tra ${formatDuration(info.timerUntil - now)})` : ""}`,
        tone: "accent",
      };
    case "programma":
      return { icon: "mdi:calendar-check", text: `${nextText ? `Prossimo cambio: ${nextText}` : "Programma attivo, senza altri cambi nella settimana"}${floorNote}`, tone: "success" };
    case "fuori_programma":
      return { icon: "mdi:hand-back-right", text: `Cambiato a mano${nextText ? `: il programma riprende ${nextText}` : ""}`, tone: "warning" };
    case "manuale":
      return { icon: "mdi:hand-back-right-outline", text: `Manuale: mantiene ${fmtTemp(info.target)} °C finché non lo cambi`, tone: "neutral" };
    default:
      return floor
        ? { icon: "mdi:thermometer-low", text: `Spento: tiene almeno ${fmtTemp(floor.temp)} °C (minima di ${floor.kind})`, tone: "neutral" }
        : { icon: "mdi:snowflake-thermometer", text: `Spento: resta l'antigelo a ${fmtTemp(info.antigelo)} °C`, tone: "neutral" };
  }
}

// ---- programma settimanale e timer
export const DAY_LABELS = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
export const DAY_INITIALS = ["L", "M", "M", "G", "V", "S", "D"];
export const TIMER_PRESETS = [30, 60, 120, 180, 240, 360];

export function parseHm(v: string, allow24 = false): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
  if (!m || Number(m[2]) > 59) return null;
  const n = Number(m[1]) * 60 + Number(m[2]);
  return n >= 0 && n <= (allow24 ? 1440 : 1439) ? n : null;
}

export function fmtHm(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Errore di una fascia (testo) oppure null se è valida. */
export function slotError(s: SlotData): string | null {
  if (s.days.length === 0) return "Scegli almeno un giorno.";
  const a = parseHm(s.start);
  const b = parseHm(s.end, true);
  if (a === null || b === null) return "Orario non valido.";
  if (a === b) return "Inizio e fine non possono coincidere.";
  if (!Number.isFinite(s.temp) || s.temp < 5 || s.temp > 35) return "La temperatura deve stare tra 5 e 35 °C.";
  return null;
}

export function crossesMidnight(s: SlotData): boolean {
  const a = parseHm(s.start);
  const b = parseHm(s.end, true);
  return a !== null && b !== null && b <= a;
}

export interface DaySegment {
  from: number;
  to: number;
  temp: number;
}

/** Intervalli con temperatura per ogni giorno (lunedì..domenica), già uniti: stessa logica del server (vale la più alta). */
export function dayIntervals(slots: SlotData[]): DaySegment[][] {
  const week = 7 * 1440;
  const mask: (number | null)[] = new Array(week).fill(null);
  for (const s of slots) {
    const a = parseHm(s.start);
    const b = parseHm(s.end, true);
    if (a === null || b === null || a === b) continue;
    const len = b > a ? b - a : 1440 - a + b;
    for (const d of s.days) {
      if (d < 0 || d > 6) continue;
      for (let i = 0; i < len; i++) {
        const k = (d * 1440 + a + i) % week;
        const cur = mask[k];
        if (cur === null || s.temp > cur) mask[k] = s.temp;
      }
    }
  }
  const out: DaySegment[][] = [];
  for (let d = 0; d < 7; d++) {
    const segs: DaySegment[] = [];
    let start = 0;
    let cur: number | null = null;
    for (let i = 0; i <= 1440; i++) {
      const val = i < 1440 ? mask[d * 1440 + i] : null;
      if (val !== cur) {
        if (cur !== null) segs.push({ from: start, to: i, temp: cur });
        start = i;
        cur = val;
      }
    }
    out.push(segs);
  }
  return out;
}

export function describeDays(days: number[]): string {
  const d = [...new Set(days)].sort((a, b) => a - b);
  if (d.length === 7) return "Tutti i giorni";
  if (d.length === 5 && d.join() === "0,1,2,3,4") return "Lun–Ven";
  if (d.length === 2 && d.join() === "5,6") return "Sab–Dom";
  return d.map((x) => DAY_LABELS[x]).join(" ");
}

export function emptySchedule(): ScheduleData {
  return { enabled: false, slots: [] };
}

export function defaultSlot(temp = 20.5): SlotData {
  return { days: [0, 1, 2, 3, 4], start: "07:00", end: "09:00", temp };
}

export function scheduleErrors(sch: ScheduleData): string[] {
  const errs: string[] = [];
  sch.slots.forEach((s, i) => {
    const e = slotError(s);
    if (e) errs.push(`Fascia ${i + 1}: ${e}`);
  });
  if (sch.slots.length > 30) errs.push("Al massimo 30 fasce.");
  return errs;
}

/** Colore di una fascia dalla temperatura: più caldo, più acceso (scala da 15 a 24 °C). */
export function tempColor(temp: number): string {
  const t = Math.min(1, Math.max(0, (temp - 15) / 9));
  const hue = 45 - t * 40;             // dall'arancio chiaro al rosso
  return `hsl(${hue.toFixed(0)} 85% ${(58 - t * 8).toFixed(0)}%)`;
}

// ---- preferenze
/** I modi di calcolo delle stanze, nell'ordine dei bottoni. */
export const ROOMS_CALCS: [RoomsCalc, string, string][] = [
  ["mediana", "Mediana", "La stanza di mezzo: metà delle stanze è più calda, metà più fredda."],
  ["estremi", "Senza estremi", "La media senza la stanza più calda e la più fredda (con almeno 4 sensori validi)."],
  ["media", "Media", "La media di tutte le stanze."],
];

/** La soglia scritta a mano, da 50 a 5000 W a passi di 10 («1.100» = 1100); null se non è un numero: resta quella di prima. */
export function parseWatts(text: string): number | null {
  const t = text.trim().replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const n = Number(t);
  if (t === "" || !Number.isFinite(n)) return null;
  return Math.min(5000, Math.max(50, Math.round(n / 10) * 10));
}

export function roomsCalcLabel(c: RoomsCalc | undefined): string {
  return c === "mediana" ? "mediana" : c === "media" ? "media di tutte" : "media senza estremi";
}

export function validateSettings(s: TermoSettings): string[] {
  const errs: string[] = [];
  if (!(s.antigelo < s.min_target)) errs.push("L'antigelo deve stare sotto l'obiettivo minimo.");
  if (!(s.min_target < s.max_target)) errs.push("L'obiettivo minimo deve stare sotto il massimo.");
  if (s.default_target < s.min_target || s.default_target > s.max_target) errs.push("L'obiettivo predefinito deve stare tra minimo e massimo.");
  if (s.notify_enabled && s.notify_service.trim() !== "" && !s.notify_service.includes(".")) errs.push("Il servizio di annuncio va scritto come notify.nome.");
  if (s.boiler_program_pause && !/^switch\.[a-z0-9_]+$/.test(s.boiler_program_switch.trim())) errs.push("Per sospendere il programma della caldaia indica il suo interruttore (switch.nome).");
  if (s.pump_block_entity.trim() !== "" && !/^(switch|binary_sensor|input_boolean)\.[a-z0-9_]+$/.test(s.pump_block_entity.trim())) errs.push("Il blocco della pompa va scritto come switch.nome (o binary_sensor.nome).");
  if (s.boiler_climate.trim() !== "" && !/^climate\.[a-z0-9_]+$/.test(s.boiler_climate.trim())) errs.push("La caldaia da accendere va scritta come climate.nome.");
  if (s.rooms) {
    if (s.rooms.length > 10) errs.push("Il termostato a muro tiene al massimo 10 stanze.");
    s.rooms.forEach((r, i) => {
      if (!r.name.trim()) errs.push(`Stanza ${i + 1}: manca il nome.`);
      else if (r.name.includes("|")) errs.push(`Stanza «${r.name}»: il nome non può contenere «|».`);
      if (!/^sensor\.[a-z0-9_]+$/.test(r.entity.trim())) errs.push(`Stanza «${r.name || i + 1}»: il sensore va scritto come sensor.nome.`);
      if (r.topic && /[+#]/.test(r.topic)) errs.push(`Stanza «${r.name || i + 1}»: l'argomento MQTT non può contenere + o #.`);
      if (r.window && !/^binary_sensor\.[a-z0-9_]+$/.test(r.window)) errs.push(`Stanza «${r.name || i + 1}»: la finestra va scritta come binary_sensor.nome.`);
      if (r.plug && !/^sensor\.[a-z0-9_]+$/.test(r.plug)) errs.push(`Stanza «${r.name || i + 1}»: la presa va scritta come sensor.nome (il sensore della potenza).`);
    });
  }
  if (s.valves_ask) {
    if ((s.valves_stop ?? 0.1) >= (s.valves_start ?? 0.3)) errs.push("Stanze e pompa: «è arrivata» deve stare sotto lo scarto che fa partire la pompa.");
    if ((s.valves_single ?? 1) < (s.valves_start ?? 0.3)) errs.push("Stanze e pompa: lo scarto di una stanza sola non può essere più piccolo di quello di più stanze.");
  }
  if (s.floor_enabled) {
    if (s.floor_day < s.antigelo || s.floor_night < s.antigelo) errs.push("Le temperature minime non possono stare sotto l'antigelo.");
    if (s.floor_day + s.floor_hysteresis > s.max_target || s.floor_night + s.floor_hysteresis > s.max_target) errs.push("Minima più isteresi deve restare sotto l'obiettivo massimo.");
    if (parseHm(s.floor_night_start) === null || parseHm(s.floor_night_end) === null) errs.push("Gli orari della notte vanno scritti come 22:00.");
  }
  return errs;
}

/** Cosa chiedono adesso le stanze con le valvole, per le preferenze: «Bagno Verde 18,6 su 20 (84 %)», dalla più fredda. */
export function valveRoomsText(all: ValveRoomInfo[], skip: string[] = []): string {
  const rooms = all.filter((r) => !skip.includes(r.entity));
  if (!all.length) return "Nessuna stanza di Better Thermostat trovata.";
  const below = (r: ValveRoomInfo) => (r.readable && !r.out ? r.target! - r.temp! : 0);
  const one = (r: ValveRoomInfo) => `${r.name} ${fmtTemp(r.temp!)} su ${fmtTemp(r.target!)}${r.opening === null ? "" : ` (${Math.round(r.opening)} %)`}`;
  const cold = rooms.filter((r) => below(r) > 0.001).sort((a, b) => below(b) - below(a));
  const out = rooms.filter((r) => r.out).map((r) => r.name);
  const lost = rooms.filter((r) => !r.readable).map((r) => r.name);
  const parts = [cold.length ? `Sotto l'obiettivo: ${cold.map(one).join(", ")}.` : lost.length + out.length === 0 ? "Tutte le stanze sono arrivate." : "Le altre stanze sono arrivate."];
  if (lost.length === rooms.length && rooms.length) parts.shift();
  if (out.length) parts.push(`Spente o con la finestra aperta: ${out.join(", ")}.`);
  if (lost.length) parts.push(`Non si leggono: ${lost.join(", ")}.`);
  return parts.join(" ");
}

/** Le soglie con cui un altro dispositivo (la centralina) blocca la pompa dei radiatori, per mostrarle nelle preferenze. */
export interface ExternalPumpBlock {
  below: number | null;
  above: number | null;
  /** Da dove vengono le soglie, come lo scrive il dispositivo (per esempio «dalla caldaia: set 60 - isteresi 20 ...»). */
  origin: string;
  /** L'interruttore della centralina che accende o spegne l'attesa del puffer caldo; null se non c'è. */
  waitEntity: string | null;
  /** Falso solo se quell'interruttore c'è ed è spento: la pompa parte appena il termostato chiama. */
  waitOn: boolean;
  /** Attesa della carica dopo la ripartenza della caldaia accesa sulla centralina: le soglie del puffer non contano. */
  restartWait?: { bdx: number | null; cdxMargin: number | null };
}

/**
 * Trova le soglie accanto all'entità «pompa bloccata». Vale la convenzione dei nomi della centralina:
 * `switch.<nome>_pompa_bloccata` ha vicino `number.<nome>_pompa_blocco_sotto`, `number.<nome>_pompa_libera_sopra`,
 * `sensor.<nome>_pompa_soglie` e `switch.<nome>_pompa_attende_il_puffer_caldo`. Con un altro nome, o senza quelle entità, i valori restano vuoti.
 */
export function externalPumpBlock(states: Record<string, { state: string } | undefined>, pumpBlockEntity: string): ExternalPumpBlock | null {
  const id = pumpBlockEntity.trim();
  if (!id) return null;
  const empty: ExternalPumpBlock = { below: null, above: null, origin: "", waitEntity: null, waitOn: true };
  const m = /^[a-z_]+\.(.+)_pompa_bloccata$/.exec(id);
  if (!m) return empty;
  const num = (entity: string): number | null => {
    const v = Number.parseFloat(states[entity]?.state ?? "");
    return Number.isFinite(v) ? v : null;
  };
  const origin = states[`sensor.${m[1]}_pompa_soglie`]?.state ?? "";
  const wait = `switch.${m[1]}_pompa_attende_il_puffer_caldo`;
  const restart = states[`switch.${m[1]}_pompa_attende_la_carica_dopo_la_ripartenza`]?.state === "on";
  return {
    below: num(`number.${m[1]}_pompa_blocco_sotto`),
    above: num(`number.${m[1]}_pompa_libera_sopra`),
    origin: ["unknown", "unavailable"].includes(origin) ? "" : origin,
    waitEntity: states[wait] ? wait : null,
    waitOn: states[wait]?.state !== "off",
    ...(restart ? { restartWait: { bdx: num(`number.${m[1]}_pompa_dopo_la_ripartenza_libera_con_b_dx_da`), cdxMargin: num(`number.${m[1]}_pompa_dopo_la_ripartenza_c_dx_prima_del_set`) } } : {}),
  };
}

/** Riga di sola lettura delle preferenze quando il blocco del puffer lo fa un altro dispositivo. */
export function externalPumpBlockText(b: ExternalPumpBlock): string {
  if (b.restartWait) {
    const t = b.restartWait.bdx === null ? "" : ` finché b-dx (PUF.H) arriva a ${fmtTemp(b.restartWait.bdx)} °C`;
    const c = b.restartWait.cdxMargin === null ? "" : ` (parte comunque quando a c-dx, PUF.L, mancano ${fmtTemp(b.restartWait.cdxMargin)} °C al set puffer)`;
    return `La centralina ferma la pompa solo quando la caldaia riparte,${t}${c}, e mentre la caldaia scalda l'acqua calda. Il resto del tempo la pompa parte appena il termostato chiama.`;
  }
  if (!b.waitOn) return "Attesa del puffer spenta sulla centralina: la pompa parte appena il termostato chiama (resta ferma solo durante il sanitario).";
  if (b.below === null) return "Il blocco del puffer lo fa un altro dispositivo.";
  const above = b.above === null ? "" : `, libera sopra ${fmtTemp(b.above)} °C`;
  return `Il blocco del puffer lo fa la centralina: pompa ferma sotto ${fmtTemp(b.below)} °C${above}.`;
}

/**
 * La scritta in alto a destra della scheda. Con l'obiettivo all'antigelo (programma finito, fuori programma, spento,
 * casa vuota) il termostato di fatto è spento: «A temperatura» sarebbe vero ma fuorviante (8/12/2026).
 */
export function statusPill(
  lv: { available: boolean; waitPuffer: boolean; heating: boolean; mode: string; target: number | null },
  antigelo: number,
  floor: FloorInfo | null = null,
): [string, "bad" | "warn" | "idle" | "ok"] {
  if (!lv.available) return ["Non disponibile", "bad"];
  if (lv.waitPuffer) return ["Attende il puffer", "warn"];
  if (lv.heating) return ["Sta scaldando", "warn"];
  if (lv.mode === "spento" || lv.target === null || lv.target <= antigelo + 0.01)
    return floor ? [`Minima ${fmtTemp(floor.temp)} °C`, "idle"] : ["Termostato spento", "idle"];
  return ["A temperatura", "ok"];
}

/**
 * Quanto cambia la temperatura della casa, in gradi all'ora (8/12/2026): retta dei minimi quadrati sui valori di un
 * minuto in un minuto (il valore resta quello dell'ultimo cambio) dalla più recente fra `windowMin` minuti fa e
 * l'ultimo passaggio fra «scalda» e «fermo» (`since`), ma su almeno `minMin` minuti. Il valore di adesso chiude la
 * serie. Sotto `flatRate` °C/h è stabile. Senza almeno due cambi o con meno di `minMin` minuti di storia: niente.
 */
export interface RoomRate {
  /** °C all'ora, positivo se sale */
  rate: number;
  trend: "up" | "down" | "flat";
}

export function roomRate(
  points: { t: number; v: number }[],
  now: number,
  current: number | null,
  since: number | null = null,
  windowMin = 30,
  minMin = 10,
  flatRate = 0.1,
): RoomRate | null {
  const pts = points.filter((p) => Number.isFinite(p.v) && p.t <= now).sort((a, b) => a.t - b.t);
  if (current !== null && Number.isFinite(current)) pts.push({ t: now, v: current });
  if (pts.length < 2) return null;
  let start = now - windowMin * 60000;
  if (since !== null && since > start) start = Math.min(since, now - minMin * 60000);
  if (pts[0].t > now - minMin * 60000) return null; // storia troppo corta
  start = Math.max(start, pts[0].t);
  // campioni di un minuto in un minuto: vale l'ultimo valore non più recente del campione
  const xs: number[] = [];
  const ys: number[] = [];
  let i = 0;
  let v = pts[0].v;
  for (let t = start; t <= now; t += 60000) {
    while (i < pts.length && pts[i].t <= t) v = pts[i++].v;
    xs.push((t - start) / 3600000);
    ys.push(v);
  }
  if (xs.length < 3) return null;
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (let k = 0; k < n; k++) {
    sxy += (xs[k] - mx) * (ys[k] - my);
    sxx += (xs[k] - mx) ** 2;
  }
  if (sxx === 0) return null;
  const rate = sxy / sxx;
  return { rate, trend: rate >= flatRate ? "up" : rate <= -flatRate ? "down" : "flat" };
}

/** Riga sotto la temperatura: «sale di 0,6 °C/h», «perde 0,3 °C/h», «stabile». */
export function roomRateText(r: RoomRate | null): string {
  if (!r) return "";
  if (r.trend === "flat") return "stabile";
  const v = Math.abs(r.rate).toFixed(1).replace(".", ",");
  return r.trend === "up" ? `sale di ${v} °C/h` : `perde ${v} °C/h`;
}

/** Il sensore della temperatura che conta: col termostato a muro quello con cui regola lui (le sue stanze), non quello
 *  scelto nelle preferenze al tempo del Beca: mostrare l'altro fa sembrare che scaldi oltre l'obiettivo. */
export function roomSensor(info: { panel?: { entities: Record<string, string> } | null; sources: { temperature_sensor: string | null } }): string | null {
  return info.panel ? info.panel.entities.casa_stanze ?? null : info.sources.temperature_sensor;
}
