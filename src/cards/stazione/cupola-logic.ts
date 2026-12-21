/** Preferenze della cupola (riscaldatore e ventola): stanno nell'ESP32 della stazione, qui si leggono e si cambiano al volo. */

export const CUPOLA_PREFIX = "stazione_meteo_sqm";

export const MODI = ["Automatico", "indi-allsky", "Manuale", "Spento"] as const;
export type Modo = (typeof MODI)[number];

export const MODO_AIUTO: Record<Modo, string> = {
  Automatico: "Decide l'ESP32 dai margini sul punto di rugiada (anche se Raspberry o Home Assistant sono spenti).",
  "indi-allsky": "Come prima: comanda indi-allsky dal Raspberry.",
  Manuale: "Restano come li accendi tu con gli interruttori e la potenza manuale.",
  Spento: "Riscaldatore e ventola sempre spenti.",
};

export interface CupolaNumero {
  slug: string;
  label: string;
  help: string;
  icon: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  def: number;
}

/** Valori di partenza uguali a quelli del firmware. */
export const NUMERI: readonly CupolaNumero[] = [
  { slug: "cupola_soglia_margine", label: "Soglia di margine", help: "Sotto questo margine dal punto di rugiada il riscaldatore parte (alla potenza minima).", icon: "mdi:thermometer-water", unit: "°C", min: 0, max: 15, step: 0.5, def: 4 },
  { slug: "cupola_banda_regolazione", label: "Banda di regolazione", help: "Quanti gradi sotto la soglia servono per arrivare alla potenza massima.", icon: "mdi:arrow-expand-vertical", unit: "°C", min: 1, max: 10, step: 0.5, def: 4 },
  { slug: "cupola_offset_irraggiamento", label: "Offset di irraggiamento", help: "Di quanto il guscio sta sotto l'aria nelle notti serene (condensa fuori).", icon: "mdi:weather-night", unit: "°C", min: 0, max: 6, step: 0.5, def: 2 },
  { slug: "cupola_scarto_vetro", label: "Scarto del vetro (di giorno)", help: "Di giorno la regola usa l'aria della cupola meno questo scarto: il vetro sta un po' sotto l'aria interna. Più alto = scalda di più.", icon: "mdi:window-closed-variant", unit: "°C", min: 1, max: 10, step: 0.5, def: 3 },
  { slug: "cupola_luce_notte", label: "Luce sotto cui è notte", help: "Sotto questa luce vale la regola di notte (aria esterna e offset di irraggiamento); sopra, quella di giorno (aria della cupola e scarto del vetro).", icon: "mdi:weather-night", unit: "lx", min: 1, max: 2000, step: 10, def: 100 },
  { slug: "cupola_potenza_minima", label: "Potenza minima", help: "Potenza del riscaldatore quando parte.", icon: "mdi:radiator", unit: "%", min: 10, max: 100, step: 5, def: 10 },
  { slug: "cupola_potenza_massima", label: "Potenza massima", help: "Il riscaldatore non supera questa potenza.", icon: "mdi:radiator", unit: "%", min: 10, max: 100, step: 5, def: 100 },
  { slug: "ventola_cupola_velocita", label: "Velocità della ventola", help: "Gira con il riscaldatore acceso e 2 minuti dopo.", icon: "mdi:fan", unit: "%", min: 20, max: 100, step: 5, def: 100 },
  { slug: "cupola_temperatura_massima", label: "Temperatura massima della cupola", help: "Sicurezza: sopra questa temperatura il riscaldatore si spegne.", icon: "mdi:thermometer-alert", unit: "°C", min: 30, max: 45, step: 1, def: 40 },
];

/** Prefissi con cui Home Assistant può aver chiamato le entità dell'ESP32 (dipende dall'area del dispositivo). */
export const PREFISSI = [CUPOLA_PREFIX, `terrazzone_${CUPOLA_PREFIX}`] as const;

export function entityId(domain: "number" | "select" | "sensor" | "switch", slug: string, prefix = CUPOLA_PREFIX): string {
  return `${domain}.${prefix}_${slug}`;
}

/** L'entity_id che esiste davvero tra i prefissi possibili (il primo se nessuno c'è). */
export function risolvi(states: Record<string, unknown>, domain: "number" | "select" | "sensor" | "switch", slug: string): string {
  for (const p of PREFISSI) {
    const id = entityId(domain, slug, p);
    if (id in states) return id;
  }
  return entityId(domain, slug, PREFISSI[0]);
}

export function clampNumero(n: CupolaNumero, raw: number): number {
  const stepped = Math.round(raw / n.step) * n.step;
  const bounded = Math.min(Math.max(stepped, n.min), n.max);
  return Number(bounded.toFixed(n.step < 1 ? 1 : 0));
}

/** Numero da uno stato di Home Assistant, o null se manca o non è leggibile. */
export function leggi(state: { state: string } | undefined): number | null {
  if (!state || state.state === "unknown" || state.state === "unavailable" || state.state === "") return null;
  const v = Number(state.state);
  return Number.isFinite(v) ? v : null;
}

export function modoValido(s: string | undefined): Modo | null {
  return (MODI as readonly string[]).includes(s ?? "") ? (s as Modo) : null;
}

/** Frase sul rischio dal più basso dei due margini (gradi). */
export function descriviMargine(interno: number | null, esterno: number | null, soglia: number): string {
  const m = [interno, esterno].filter((v): v is number => v !== null);
  if (m.length === 0) return "Margini non disponibili";
  const min = Math.min(...m);
  const txt = `${min.toFixed(1).replace(".", ",")} °C`;
  if (min < soglia) return `Margine ${txt}: sotto la soglia, il riscaldatore lavora`;
  if (min < soglia + 2) return `Margine ${txt}: vicino alla soglia`;
  return `Margine ${txt}: nessun rischio di condensa`;
}
