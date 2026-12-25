// Timer con partenza e «dopo», uguale per termostato e stufa a pellet: logica pura, si prova con node:test.
// Gli orari li decide il server (HH:MM nell'ora di Home Assistant): qui si calcolano solo per mostrarli prima di confermare.

export type PlanAfter = "programma" | "riposo";

/** Il timer come lo dà il server: prenotato (running falso) o in corso. */
export interface PlanInfo {
  start: string;
  end: string;
  minutes: number;
  after: PlanAfter | "prima";
  running: boolean;
  temp?: number | null;
  /** ultima cosa saputa: il termostato a muro adesso non risponde */
  stale?: boolean;
}

export interface PlanSlot {
  days: number[];
  start: string;
  end: string;
}

const DAY = 86400000;
/** Un orario passato da non più di 5 minuti vuol dire «adesso» (come sul server). */
export const JUST_PASSED = 5 * 60000;

function hm(v: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
  if (!m) return null;
  const n = Number(m[1]) * 60 + Number(m[2]);
  return Number(m[2]) < 60 && n <= 1440 ? n : null;
}

/** «HH:MM» con mezz'ora tonda, ad almeno 30 minuti da adesso: la proposta quando si tocca «A un orario». */
export function proposeStart(now: number): string {
  const d = new Date(now + 30 * 60000);
  const min = Math.ceil((d.getHours() * 60 + d.getMinutes()) / 30) * 30;
  const m = min % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** Sposta un orario di tanti minuti, girando a mezzanotte e fermandosi ai quarti d'ora. */
export function shiftHm(v: string, by: number): string {
  const cur = hm(v) ?? 0;
  const step = Math.abs(by);
  const snapped = by > 0 ? Math.floor(cur / step) * step + step : Math.ceil(cur / step) * step - step;
  const m = ((snapped % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** L'istante di partenza: oggi, o domani se l'orario è già passato; null = orario non valido. */
export function startTime(start: string | null, now: number): number | null {
  if (start === null) return now;
  const m = hm(start);
  if (m === null || m === 1440) return null;
  const d = new Date(now);
  const at = (days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, Math.floor(m / 60), m % 60).getTime();
  const today = at(0);
  if (now - today > JUST_PASSED) return at(1);
  return Math.max(today, now);
}

/** Cosa vuole il programma in quell'istante e quando cambia la prossima volta (null = mai). */
export function programAt(slots: PlanSlot[], t: number): { on: boolean; next: number | null } {
  const week = 7 * 1440;
  const mask = new Uint8Array(week);
  for (const s of slots) {
    const a = hm(s.start);
    const b = hm(s.end);
    if (a === null || b === null || a === b) continue;
    const len = b > a ? b - a : 1440 - a + b;
    for (const day of s.days) for (let i = 0; i < len; i++) mask[(day * 1440 + a + i) % week] = 1;
  }
  const d = new Date(t);
  const base = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const m0 = ((d.getDay() + 6) % 7) * 1440 + d.getHours() * 60 + d.getMinutes();
  const on = mask[m0 % week] === 1;
  for (let i = 1; i < week; i++) {
    if ((mask[(m0 + i) % week] === 1) !== on) {
      const min = d.getHours() * 60 + d.getMinutes() + i;
      const days = Math.floor(min / 1440);
      const x = new Date(base + days * DAY + 12 * 3600000);        // mezzogiorno: al riparo dal cambio dell'ora
      return { on, next: new Date(x.getFullYear(), x.getMonth(), x.getDate(), Math.floor((min % 1440) / 60), min % 60).getTime() };
    }
  }
  return { on, next: null };
}

export function hmOf(t: number): string {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** "oggi alle 17:00", "domani alle 07:00", "sab 24 alle 07:00". */
export function planWhen(t: number, now: number): string {
  const a = new Date(t);
  const b = new Date(now);
  const days = Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime() - new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime()) / DAY);
  if (days === 0) return `oggi alle ${hmOf(t)}`;
  if (days === 1) return `domani alle ${hmOf(t)}`;
  return `${["dom", "lun", "mar", "mer", "gio", "ven", "sab"][a.getDay()]} ${a.getDate()} alle ${hmOf(t)}`;
}

export function minutesLabel(m: number): string {
  if (m < 60) return `${m} min`;
  return m % 60 === 0 ? `${m / 60} h` : `${Math.floor(m / 60)} h ${m % 60} min`;
}

export type PlanKind = "termostato" | "stufa";

/** Il testo sotto «Torna al programma»: cosa succede davvero alla fine, così un programma vecchio non sorprende. */
export function afterProgramText(kind: PlanKind, slots: PlanSlot[], end: number, now: number): string {
  const p = programAt(slots, end);
  const what = kind === "stufa" ? "resta accesa" : "continua a scaldare";
  if (p.on) {
    if (p.next === null) return what;
    const w = planWhen(p.next, now);
    return `è in fascia: ${what} fino ${w.startsWith("oggi ") ? w.slice(5) : `a ${w}`}`;
  }
  return p.next === null ? "nessuna fascia nella settimana" : `prossima fascia ${planWhen(p.next, now)}`;
}

/** Alla fine il programma vuole l'apparecchio acceso? Allora «resta accesa fino a…», altrimenti null. */
export function staysOnText(kind: PlanKind, after: PlanAfter | "prima" | null, enabled: boolean, slots: PlanSlot[], end: number, now: number): string | null {
  if (after !== "programma" && !(after === "prima" && enabled)) return null;
  const p = programAt(slots, end);
  if (!p.on) return null;
  const what = kind === "stufa" ? "resta accesa col programma" : "continua col programma";
  if (p.next === null) return what;
  const w = planWhen(p.next, now);
  return `${what} fino ${w.startsWith("oggi ") ? w.slice(5) : `a ${w}`}`;
}

/** Cosa succede alla fine di un timer, in una frase che comincia con lo spazio («» se non lo si sa). */
export function thenText(kind: PlanKind, t: PlanInfo, enabled: boolean, slots: PlanSlot[], now: number): string {
  const on = staysOnText(kind, t.after, enabled, slots, Date.parse(t.end), now);
  if (on) return ` Poi ${on}.`;
  if (t.after === "riposo") return kind === "stufa" ? " Poi resta spenta." : " Poi resta in antigelo.";
  return t.after === "programma" ? " Poi torna al programma." : "";
}

/** Il timer dal sensore «modo», che si aggiorna da solo; altrimenti quello letto quando si è aperta la finestra. */
export function liveTimer(attrs: Record<string, unknown> | undefined, fallback: PlanInfo | null | undefined): PlanInfo | null {
  return ((attrs && "timer" in attrs ? attrs.timer : fallback) ?? null) as PlanInfo | null;
}

/** Il programma è attivo? Un sensore non disponibile non ha l'attributo: vale l'ultima cosa letta. */
export function scheduleActive(attrs: Record<string, unknown> | undefined, fallback: boolean): boolean {
  return typeof attrs?.programmazione_attiva === "boolean" ? attrs.programmazione_attiva : fallback;
}

/** La frase di riepilogo prima di confermare. */
export function planSentence(
  p: { kind: PlanKind; start: string | null; minutes: number; temp: string | null; after: PlanAfter | null; slots?: PlanSlot[] },
  now: number,
): string {
  const from = startTime(p.start, now);
  if (from === null) return "Scegli un orario valido.";
  const end = from + p.minutes * 60000;
  const verb = p.kind === "stufa" ? "La stufa si accende" : "Scalda";
  const when = p.start === null || from === now ? "adesso" : planWhen(from, now);
  const days = planWhen(end, now).replace(/ alle .*/, "");
  const sameDay = planWhen(from, now).replace(/ alle .*/, "") === days;
  const stays = p.slots ? staysOnText(p.kind, p.after, false, p.slots, end, now) : null;
  const until = p.kind === "stufa" ? `${stays ? "il timer finisce" : "si spegne"} alle ${hmOf(end)}` : `fino alle ${hmOf(end)}`;
  const then =
    stays ? ` Poi ${stays}.` : p.after === null ? "" : p.after === "programma" ? " Poi torna al programma." : p.kind === "stufa" ? " Poi resta spenta." : " Poi resta in antigelo.";
  const head = p.kind === "stufa" ? `${verb} ${when} e ${until}` : `${verb} ${when}${p.temp ? ` a ${p.temp} °C` : ""} ${until}`;
  return `${head}${sameDay ? "" : days === "domani" ? " di domani" : ` (${days})`}.${then}`;
}

/** La riga per una prenotazione in attesa. */
export function waitingText(kind: PlanKind, t: PlanInfo, now: number, temp: string | null): string {
  const s = Date.parse(t.start);
  return `Timer ${planWhen(s, now)}${kind === "termostato" && temp ? ` a ${temp} °C` : ""} per ${minutesLabel(t.minutes)}`;
}
