// Logica pura della curva climatica del set puffer: gli stessi gradini e lo stesso margine dell'automazione
// «Riscaldamento - curva climatica del set puffer» di Home Assistant, per mostrarli nella scheda.
// Nessuna dipendenza da Lit o da Home Assistant, così si prova con node:test.

/** Un gradino della curva: sotto `below` °C di temperatura di calcolo il set puffer è `set`. */
export interface CurveStep {
  below: number;
  set: number;
}

/** I gradini dell'automazione (24/12/2026): sotto 5 °C 70, 5–10 65, 10–15 60, sopra 15 55. */
export const CURVE_STEPS: CurveStep[] = [
  { below: 5, set: 70 },
  { below: 10, set: 65 },
  { below: 15, set: 60 },
  { below: Infinity, set: 55 },
];

/** Margine sui confini: il set resta com'è se basterebbe 1 °C di differenza per tenerlo. */
export const CURVE_MARGIN = 1;

/** Ora del controllo quotidiano dell'automazione. */
export const CURVE_CHECK_TIME = "16:00";

/** Indice del gradino in cui cade la temperatura di calcolo. */
export function curveStepIndex(t: number, steps: CurveStep[] = CURVE_STEPS): number {
  const i = steps.findIndex((s) => t < s.below);
  return i < 0 ? steps.length - 1 : i;
}

/** Il set della curva, senza margine. */
export function curveSet(t: number, steps: CurveStep[] = CURVE_STEPS): number {
  return steps[curveStepIndex(t, steps)]!.set;
}

/**
 * Il set che sceglierebbe l'automazione: quello attuale se sta tra il set di 1 °C più caldo e quello di 1 °C più
 * freddo (vicino a un confine non cambia per pochi decimi), altrimenti quello della curva.
 */
export function curveChoice(t: number, current: number | null, steps: CurveStep[] = CURVE_STEPS): number {
  const target = curveSet(t, steps);
  if (current === null) return target;
  const warmer = curveSet(t + CURVE_MARGIN, steps);
  const colder = curveSet(t - CURVE_MARGIN, steps);
  return warmer <= current && current <= colder ? current : target;
}

/** Numero all'italiana con un decimale al massimo (3, 3,5, −2,1). */
function n(v: number): string {
  return (Math.round(v * 10) / 10).toString().replace(".", ",").replace("-", "−");
}

/** Testo del gradino: «sotto 5 °C», «da 5 a 10 °C», «da 15 °C in su». */
export function stepLabel(i: number, steps: CurveStep[] = CURVE_STEPS): string {
  const s = steps[i]!;
  const from = i > 0 ? steps[i - 1]!.below : null;
  if (from === null) return `sotto ${n(s.below)}\u00a0°C`;
  if (!Number.isFinite(s.below)) return `da ${n(from)}\u00a0°C in su`;
  return `da ${n(from)} a ${n(s.below)}\u00a0°C`;
}

export interface CurveInput {
  /** interruttore della curva; null = non c'è (la curva non è installata) */
  on: boolean | null;
  /** temperatura di calcolo (media tra minima e media delle 24 ore, meno il vento) */
  calc: number | null;
  /** minima, media e vento medio delle ultime 24 ore (stazione sul tetto) */
  min: number | null;
  mean: number | null;
  wind: number | null;
  /** set puffer attuale della caldaia */
  current: number | null;
}

export interface CurveView {
  /** la curva è installata (c'è l'interruttore) */
  present: boolean;
  on: boolean;
  calc: number | null;
  /** set che sceglierebbe adesso (con il margine); null senza temperatura di calcolo */
  choice: number | null;
  /** gradino in cui cade la temperatura di calcolo */
  step: number | null;
  /** il set attuale è diverso da quello che sceglierebbe la curva (cambierà al prossimo controllo, se accesa) */
  differs: boolean;
}

export function curveView(i: CurveInput): CurveView {
  const present = i.on !== null;
  const on = i.on === true;
  if (i.calc === null) return { present, on, calc: null, choice: null, step: null, differs: false };
  const choice = curveChoice(i.calc, i.current);
  return { present, on, calc: i.calc, choice, step: curveStepIndex(i.calc), differs: i.current !== null && choice !== i.current };
}

/** Riga piccola sotto il valore del Set puffer: solo con la curva accesa. */
export function curveTileNote(v: CurveView): string | null {
  if (!v.on) return null;
  return v.calc === null ? "curva climatica" : `curva · ${n(v.calc)}\u00a0°C fuori`;
}

/** Frase della finestra della curva e delle preferenze: che cosa fa adesso. */
export function curveSentence(v: CurveView, current: number | null): string {
  if (!v.present) return "";
  if (v.calc === null || v.choice === null) {
    return v.on ? "Curva accesa, ma la temperatura di calcolo non c'è: il set puffer resta com'è." : "Curva spenta.";
  }
  const base = `Temperatura di calcolo ${n(v.calc)}\u00a0°C → set ${n(v.choice)}\u00a0°C`;
  if (!v.on) return `Curva spenta: il set puffer si cambia solo a mano. Se fosse accesa: ${base.charAt(0).toLowerCase()}${base.slice(1)}.`;
  if (v.differs && current !== null) return `${base}: alle ${CURVE_CHECK_TIME} il set passa da ${n(current)} a ${n(v.choice)}\u00a0°C.`;
  return `${base}: il set resta così, prossimo controllo alle ${CURVE_CHECK_TIME}.`;
}

/** Riga per la finestra «Stato» (solo con la curva accesa). */
export function curveSummaryText(v: CurveView, current: number | null): string | null {
  if (!v.on) return null;
  if (v.calc === null || v.choice === null) return "Curva climatica accesa, ma senza la temperatura di calcolo: il set puffer resta com'è.";
  if (v.differs && current !== null) return `Curva climatica: temperatura di calcolo ${n(v.calc)}\u00a0°C, alle ${CURVE_CHECK_TIME} il set puffer passa da ${n(current)} a ${n(v.choice)}\u00a0°C.`;
  return `Curva climatica: temperatura di calcolo ${n(v.calc)}\u00a0°C, set puffer ${n(v.choice)}\u00a0°C.`;
}

/** Il numero all'italiana, esportato per la scheda. */
export const curveNumber = n;
