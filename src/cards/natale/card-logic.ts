/**
 * Logica della scheda «Luci di Natale», senza interfaccia: testi, controlli delle preferenze, elenchi.
 * Le regole vere (periodo, orari, accensione) stanno nell'integrazione: qui si prepara solo quello che si mostra.
 */
import { ZONE_KEYS, type StateInfo, type HassEntity, type NataleInfo, type NataleSettings, type TimerCfg, type ZoneKey } from "./types";

export const DOMAINS = ["light", "switch", "input_boolean"];
export const MAX_TIMERS = 8;
export const MAX_OFFSET = 240;
export const MONTHS = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
/** Nome della zona: titoli delle sezioni, bottoni e frasi. */
export const ZONE_NAMES: Record<ZoneKey, { title: string; short: string; lights: string }> = {
  indoor: { title: "Dentro casa", short: "Dentro", lights: "le luci di dentro" },
  outdoor: { title: "Fuori", short: "Fuori", lights: "le luci di fuori" },
};
export const DAY_LETTERS = ["L", "M", "M", "G", "V", "S", "D"];
export const DAY_NAMES = ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"];
const DAY_SHORT = ["lun", "mar", "mer", "gio", "ven", "sab", "dom"];
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** scostamenti proposti rispetto a tramonto e alba, in minuti */
export const OFFSETS = [-120, -90, -60, -45, -30, -15, 0, 15, 30, 45, 60, 90, 120];

export type MomentKind = "time" | "sunset" | "sunrise";
export interface Moment {
  kind: MomentKind;
  /** ora: minuti dalla mezzanotte; sole: scostamento in minuti (negativo = prima) */
  minutes: number;
}

// ---------------------------------------------------------------- momenti (ora, tramonto, alba)

export function parseMoment(value: unknown): Moment | null {
  if (typeof value !== "string") return null;
  const text = value.trim().toLowerCase();
  const t = /^(\d{1,2}):(\d{2})$/.exec(text);
  if (t) {
    const h = Number(t[1]);
    const m = Number(t[2]);
    return h < 24 && m < 60 ? { kind: "time", minutes: h * 60 + m } : null;
  }
  const s = /^(sunset|sunrise)([+-]\d{1,3})?$/.exec(text);
  if (s) {
    const offset = Number(s[2] ?? 0);
    return Math.abs(offset) <= MAX_OFFSET ? { kind: s[1] as MomentKind, minutes: offset } : null;
  }
  return null;
}

const two = (n: number): string => String(n).padStart(2, "0");

/** La forma salvata: `17:00`, `sunset`, `sunset-30`, `sunrise+15`. */
export function momentText(m: Moment): string {
  if (m.kind === "time") return `${two(Math.floor(m.minutes / 60))}:${two(m.minutes % 60)}`;
  return m.minutes === 0 ? m.kind : `${m.kind}${m.minutes > 0 ? "+" : "-"}${Math.abs(m.minutes)}`;
}

export function offsetLabel(minutes: number): string {
  if (minutes === 0) return "esatto";
  return `${Math.abs(minutes)} min ${minutes < 0 ? "prima" : "dopo"}`;
}

/** Come si legge: «17:00», «al tramonto», «30 min prima del tramonto», «15 min dopo l'alba». */
export function momentLabel(value: string): string {
  const m = parseMoment(value);
  if (!m) return "?";
  if (m.kind === "time") return momentText(m);
  const sunset = m.kind === "sunset";
  if (m.minutes === 0) return sunset ? "al tramonto" : "all'alba";
  const before = m.minutes < 0;
  const what = sunset ? (before ? "del tramonto" : "il tramonto") : before ? "dell'alba" : "l'alba";
  return `${Math.abs(m.minutes)} min ${before ? "prima" : "dopo"} ${what}`;
}

/** Cambia il tipo di un momento tenendo un valore sensato: un'ora predefinita, oppure nessuno scostamento. */
export function withKind(value: string, kind: MomentKind, fallbackTime: string): string {
  const m = parseMoment(value);
  if (m && m.kind === kind) return momentText(m);
  if (kind === "time") return fallbackTime;
  return momentText({ kind, minutes: m && m.kind !== "time" ? m.minutes : 0 });
}

// ---------------------------------------------------------------- periodo

export interface MonthDay {
  month: number;
  day: number;
}

export function parseMd(value: unknown): MonthDay | null {
  const m = typeof value === "string" ? /^(\d{1,2})-(\d{1,2})$/.exec(value.trim()) : null;
  if (!m) return null;
  const month = Number(m[1]);
  const day = Number(m[2]);
  return month >= 1 && month <= 12 && day >= 1 && day <= DAYS_IN_MONTH[month - 1] ? { month, day } : null;
}

export function daysInMonth(month: number): number {
  return DAYS_IN_MONTH[month - 1] ?? 31;
}

/** `MM-GG`, con il giorno riportato dentro il mese (31 → 30 a novembre). */
export function mdText(month: number, day: number): string {
  return `${two(month)}-${two(Math.min(Math.max(1, day), daysInMonth(month)))}`;
}

const elided = (day: number): boolean => day === 1 || day === 8 || day === 11;

/** «dall'8 dicembre al 6 gennaio». */
export function periodLabel(start: string, end: string): string {
  const a = parseMd(start);
  const b = parseMd(end);
  if (!a || !b) return "";
  return `${elided(a.day) ? "dall'" : "dal "}${a.day} ${MONTHS[a.month - 1]} ${elided(b.day) ? "all'" : "al "}${b.day} ${MONTHS[b.month - 1]}`;
}

// ---------------------------------------------------------------- orari

export function daysLabel(days: readonly number[]): string {
  const d = [...new Set(days.filter((x) => Number.isInteger(x) && x >= 0 && x <= 6))].sort((a, b) => a - b);
  if (d.length === 0 || d.length === 7) return "tutti i giorni";
  const key = d.join("");
  if (key === "01234") return "dal lunedì al venerdì";
  if (key === "56") return "sabato e domenica";
  if (d.length === 1) return DAY_NAMES[d[0]];
  return d.map((x) => DAY_SHORT[x]).join(", ");
}

/** «17:00 → 23:30 · tutti i giorni». */
export function timerLabel(t: TimerCfg): string {
  return `${momentLabel(t.on)} → ${momentLabel(t.off)} · ${daysLabel(t.days)}`;
}

export function newTimer(): TimerCfg {
  return { on: "17:00", off: "23:00", days: [0, 1, 2, 3, 4, 5, 6] };
}

export function toggleDay(days: readonly number[], day: number): number[] {
  const set = new Set(days);
  if (set.has(day)) set.delete(day);
  else set.add(day);
  return [...set].sort((a, b) => a - b);
}

export function timerError(t: TimerCfg): string | null {
  const on = parseMoment(t.on);
  const off = parseMoment(t.off);
  if (!on) return "L'accensione non è un orario valido.";
  if (!off) return "Lo spegnimento non è un orario valido.";
  if (momentText(on) === momentText(off)) return "Accensione e spegnimento coincidono.";
  if (t.days.length === 0) return "Scegli almeno un giorno della settimana.";
  return null;
}

/** Il primo problema degli orari di una zona (niente = vanno bene). */
export function timersError(timers: readonly TimerCfg[]): string | null {
  if (timers.length > MAX_TIMERS) return `Al massimo ${MAX_TIMERS} orari.`;
  for (let i = 0; i < timers.length; i++) {
    const err = timerError(timers[i]);
    if (err) return `Orario ${i + 1}: ${err}`;
  }
  const seen = new Set<string>();
  for (const t of timers) {
    const key = `${t.on}|${t.off}|${[...t.days].sort().join("")}`;
    if (seen.has(key)) return "Due orari sono uguali.";
    seen.add(key);
  }
  return null;
}

/** Il primo problema delle preferenze, da mostrare prima di salvare (niente = si può salvare). */
export function settingsError(s: NataleSettings): string | null {
  if (!parseMd(s.start)) return "Il primo giorno non è valido.";
  if (!parseMd(s.end)) return "L'ultimo giorno non è valido.";
  const owner = new Map<string, ZoneKey>();
  for (const key of ZONE_KEYS) {
    const err = timersError(s.zones[key].timers);
    if (err) return `${ZONE_NAMES[key].title}: ${err}`;
    for (const id of s.zones[key].entities) {
      const other = owner.get(id);
      if (other && other !== key) return `${id} è sia in «${ZONE_NAMES[other].title}» sia in «${ZONE_NAMES[key].title}»: una luce sta in una zona sola.`;
      owner.set(id, key);
    }
  }
  return null;
}

// ---------------------------------------------------------------- luci

export function entityDomain(id: string): string {
  return id.split(".")[0] ?? "";
}

export function friendlyName(states: Record<string, HassEntity>, id: string): string {
  const name = states[id]?.attributes.friendly_name;
  return typeof name === "string" && name ? name : id;
}

/** Luci, prese e interruttori che si possono ancora aggiungere, in ordine di nome. */
export function addableEntities(states: Record<string, HassEntity>, already: readonly string[]): { id: string; name: string }[] {
  const taken = new Set(already);
  return Object.keys(states)
    .filter((id) => DOMAINS.includes(entityDomain(id)) && !taken.has(id))
    .map((id) => ({ id, name: friendlyName(states, id) }))
    .sort((a, b) => a.name.localeCompare(b.name, "it"));
}

export function validEntityId(id: string): boolean {
  return /^[a-z_]+\.[a-z0-9_]+$/.test(id) && DOMAINS.includes(entityDomain(id));
}

export interface LightsCount {
  total: number;
  on: number;
  unavailable: number;
}

export function lightsCount(entities: readonly string[], states: Record<string, HassEntity>): LightsCount {
  let on = 0;
  let unavailable = 0;
  for (const id of entities) {
    const state = states[id]?.state;
    if (state === "on") on++;
    else if (state !== "off") unavailable++;
  }
  return { total: entities.length, on, unavailable };
}

/** «Tutte accese», «2 di 3 accese», «Spente». */
export function lightsLabel(c: LightsCount): string {
  if (c.total === 0) return "Nessuna luce scelta";
  const tail = c.unavailable > 0 ? ` · ${c.unavailable} non ${c.unavailable === 1 ? "raggiungibile" : "raggiungibili"}` : "";
  if (c.on === 0) return `${c.total === 1 ? "Spenta" : "Spente"}${tail}`;
  if (c.on === c.total) return `${c.total === 1 ? "Accesa" : "Tutte accese"}${tail}`;
  return `${c.on} di ${c.total} accese${tail}`;
}

// ---------------------------------------------------------------- stato del programma

const sameDay = (a: Date, b: Date): boolean => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** «alle 17:00», «domani alle 17:00», «l'8 dicembre alle 17:00». */
export function whenLabel(iso: string, now: Date): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const time = `alle ${two(d.getHours())}:${two(d.getMinutes())}`;
  if (sameDay(d, now)) return time;
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (sameDay(d, tomorrow)) return `domani ${time}`;
  return `${elided(d.getDate()) ? "l'" : "il "}${d.getDate()} ${MONTHS[d.getMonth()]} ${time}`;
}

/** Cosa dice una zona (o tutto il modulo) di sé: «Si accendono alle 17:00», «In orario: si spengono alle 23:30»… */
export function stateLine(
  enabled: boolean,
  period: string,
  entities: readonly string[],
  timers: readonly TimerCfg[],
  state: StateInfo,
  now: Date,
): string {
  const { status, next } = state;
  if (entities.length === 0) return "Nessuna luce scelta: aggiungile dalle preferenze";
  if (!enabled || status === "programma_spento") return "Programma spento: le luci si comandano solo a mano";
  if (timers.length === 0) return "Nessun orario: aggiungine uno dalle preferenze";
  const when = next ? whenLabel(next, now) : "";
  if (status === "in_orario") return when ? `In orario: si spengono ${when}` : "In orario";
  if (status === "fuori_periodo") return when ? `Fuori periodo (${period}): si riaccendono ${when}` : `Fuori periodo (${period})`;
  return when ? `Si accendono ${when}` : "In attesa del prossimo orario";
}

/** La riga di una zona. */
export function zoneLine(info: NataleInfo, key: ZoneKey, now: Date): string {
  const z = info.zones[key];
  return stateLine(info.enabled, periodLabel(info.start, info.end), z.entities, z.timers, z.state, now);
}

/** Le luci di tutte le zone, nell'ordine delle zone. */
export function allEntities(s: Pick<NataleSettings, "zones">): string[] {
  return ZONE_KEYS.flatMap((k) => s.zones[k].entities);
}

/** La riga sotto il titolo: cosa sta facendo il programma in tutto. Se le zone hanno orari diversi ognuna ha la sua riga. */
export function statusLine(info: NataleInfo, now: Date): string {
  const used = ZONE_KEYS.filter((k) => info.zones[k].entities.length > 0);
  if (used.length === 0) return "Nessuna luce scelta: aggiungile dalle preferenze";
  if (!info.enabled || info.state.status === "programma_spento") return "Programma spento: le luci si comandano solo a mano";
  const lines = used.map((k) => zoneLine(info, k, now));
  const same = lines.every((l) => l === lines[0]);
  if (same || used.length === 1) return lines[0];
  return used.map((k, i) => `${ZONE_NAMES[k].short}: ${lines[i].charAt(0).toLowerCase()}${lines[i].slice(1)}`).join(" · ");
}

/** Con due zone in uso, sotto il titolo si dice solo del periodo: ogni zona racconta i suoi orari nella sua sezione. */
export function periodSummary(info: NataleInfo): string {
  if (!info.enabled || info.state.status === "programma_spento") return "Programma spento: le luci si comandano solo a mano";
  const period = periodLabel(info.start, info.end);
  return info.state.in_period ? `In periodo: ${period}` : `Fuori periodo (${period})`;
}

// ---------------------------------------------------------------- opzioni della scheda («Modifica scheda»)

export interface CardFormConfig {
  type: string;
  title?: string;
  color?: string;
  [key: string]: unknown;
}

export function cardFormValues(config: CardFormConfig): Record<string, unknown> {
  return {
    title: typeof config.title === "string" ? config.title : "",
    color: typeof config.color === "string" && config.color !== "none" ? config.color : "",
  };
}

/** Applica i valori del modulo alla configurazione: i campi vuoti si tolgono, il resto dello YAML resta com'è. */
export function applyCardForm(config: CardFormConfig, values: Record<string, unknown>): CardFormConfig {
  const out: CardFormConfig = { ...config };
  const title = typeof values.title === "string" ? values.title.trim() : "";
  if (title) out.title = title;
  else delete out.title;
  const color = typeof values.color === "string" ? values.color.trim() : "";
  if (color && color !== "none" && color !== "default") out.color = color;
  else delete out.color;
  return out;
}
