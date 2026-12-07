// Calcoli per la scheda dell'impianto. Nessuna dipendenza da Home Assistant né dal DOM.

export interface BoilerModel {
  /** litri del serbatoio */
  volume: number;
  /** quota di volume rappresentata dalla sonda alta (0..1) */
  topShare: number;
  /** temperatura dell'acqua di rete, °C */
  mainsTemp: number;
  /** litri per doccia */
  showerVolume: number;
  /** temperatura della doccia, °C */
  showerTemp: number;
  /**
   * Accumulo con serpentina sanitaria (CLESS): l'acqua esce dalla serpentina piu' fredda dell'accumulo, quindi una zona conta solo
   * da questa temperatura in su e l'energia si conta sopra di essa (non fino all'acqua di rete). Assente = CLESS_ZONE_MIN.
   */
  coilMin?: number | null;
}

export const DEFAULT_MODEL: BoilerModel = {
  volume: 190,
  topShare: 0.5,
  mainsTemp: 15,
  showerVolume: 40,
  showerTemp: 38,
};

/**
 * Docce con l'accumulo CLESS: quattro zone di volume uguale, una per sonda (S3 in alto, S. BOILER, b, c in basso).
 * Ogni zona fornisce energia sopra la temperatura minima `coilMin` (sotto, la serpentina sanitaria non riesce piu' a
 * prelevare calore): litri a temperatura doccia = volume zona x (T - T minima) / (T doccia - T rete).
 * Tarato il 19/11/2026 su una doccia (le sonde b e c scendono di 5-8 K, S3 e S2 quasi niente) e su una vasca da circa 55 L
 * (S3 -1,7, S. BOILER -5,5 K): il calore si preleva dalle zone piu' calde. Una sonda mancante prende la media delle altre.
 */
export const CLESS_ZONE_MIN = 43;

export function showersFromZones(temps: (number | null)[], m: BoilerModel): number | null {
  const known = temps.filter((t): t is number => t !== null && Number.isFinite(t));
  if (!known.length) return null;
  const span = m.showerTemp - m.mainsTemp;
  if (span <= 0 || m.showerVolume <= 0) return null;
  const mean = known.reduce((s, t) => s + t, 0) / known.length;
  const floor = m.coilMin ?? CLESS_ZONE_MIN;
  const vol = m.volume / temps.length;
  let liters = 0;
  for (const t of temps) {
    const v = t !== null && Number.isFinite(t) ? t : mean;
    if (v > floor) liters += (vol * (v - floor)) / span;
  }
  return Math.floor(liters / m.showerVolume);
}

/** Aspetto della stufa in base allo stato letto dalla Polygon. */
export type StoveLook = "off" | "wait" | "start" | "work" | "standby" | "stopping";

export function stoveLook(state: string | undefined): StoveLook {
  const s = (state ?? "").trim().toUpperCase();
  if (["WORK", "LAVORO", "WORKING"].includes(s)) return "work";
  if (["START", "AVVIO", "ACCENSIONE", "IGNITION"].includes(s)) return "start";
  if (["WAIT", "ATTESA", "PRE-START"].includes(s)) return "wait";
  if (["STAND BY", "STANDBY", "STAND-BY"].includes(s)) return "standby";
  if (["STOP", "SPEGNIMENTO", "CLEANING", "PULIZIA"].includes(s)) return "stopping";
  return "off";
}

const COLOR_STOPS: [number, [number, number, number]][] = [
  [15, [59, 130, 246]], // blu
  [30, [147, 197, 253]], // azzurro chiaro
  [42, [252, 211, 77]], // giallo
  [55, [249, 115, 22]], // arancione
  [65, [239, 68, 68]], // rosso
];

/** Colore da blu (freddo) a rosso (caldo) per una temperatura dell'acqua, senza passare dal verde. */
export function tempColor(t: number | null): string {
  if (t === null || Number.isNaN(t)) return "#94a3b8";
  const first = COLOR_STOPS[0];
  const last = COLOR_STOPS[COLOR_STOPS.length - 1];
  let rgb = t <= first[0] ? first[1] : last[1];
  if (t > first[0] && t < last[0]) {
    for (let i = 1; i < COLOR_STOPS.length; i++) {
      const [t1, c1] = COLOR_STOPS[i];
      if (t <= t1) {
        const [t0, c0] = COLOR_STOPS[i - 1];
        const k = (t - t0) / (t1 - t0);
        rgb = [0, 1, 2].map((j) => Math.round(c0[j] + (c1[j] - c0[j]) * k)) as [number, number, number];
        break;
      }
    }
  }
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

/** Numero con virgola decimale all'italiana. */
export function fmt(n: number | null | undefined, decimals = 0): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "–";
  return n.toLocaleString("it-IT", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/**
 * Acqua calda usata oggi, per il riquadro quando non c'e' un prelievo: «23 L · 0,52 kWh», o solo una delle due.
 * null se non c'e' nessuno dei due contatori.
 */
export function dhwTodayText(kwh: number | null, litres: number | null): string | null {
  const parts: string[] = [];
  if (litres !== null) parts.push(`${fmt(litres, 0)} L`);
  if (kwh !== null) parts.push(`${fmt(kwh, kwh < 10 ? 2 : 1)} kWh`);
  return parts.length ? parts.join(" · ") : null;
}

/**
 * Testo dell'energia di oggi da mostrare al posto della potenza quando e' ferma (0 kW o assente):
 * null se la potenza c'e' (va mostrata quella) o se il contatore di oggi manca.
 */
export function kwhTodayText(kw: number | null, kwhToday: number | null): string | null {
  if (kw !== null && kw > 0) return null;
  if (kwhToday === null) return null;
  return `${fmt(kwhToday, kwhToday < 10 ? 2 : 1)} kWh`;
}

/** Tendenza di una sonda: sale, scende, stabile, oppure (null) non nota. */
export type Trend = "up" | "down" | "flat" | null;
/** finestra in cui si guarda la tendenza (minuti) e variazione minima perche' conti (°C) */
export const TREND_WINDOW_MIN = 15;
export const TREND_MIN_DELTA = 0.5;

/**
 * Tendenza dal valore di adesso rispetto a quello di `windowMin` minuti fa (l'ultimo punto non piu' recente di
 * allora, oppure il piu' vecchio che c'e'). Sotto `minDelta` di differenza la sonda e' stabile ("flat").
 */
export function trendOf(
  points: { t: number; v: number }[],
  now: number,
  current: number | null,
  windowMin = TREND_WINDOW_MIN,
  minDelta = TREND_MIN_DELTA,
): Trend {
  if (current === null || !points.length) return null;
  const from = now - windowMin * 60000;
  let ref: number | null = null;
  for (const p of points) {
    if (p.t <= from) ref = p.v;
    else break;
  }
  if (ref === null) ref = points[0].v;
  const d = current - ref;
  if (d >= minDelta) return "up";
  if (d <= -minDelta) return "down";
  return "flat";
}

/** Numero da uno stato testuale di entità; null se non numerico. */
export function toNumber(state: string | undefined | null): number | null {
  if (state === undefined || state === null || state === "" || state === "unknown" || state === "unavailable") return null;
  const n = Number(state);
  return Number.isFinite(n) ? n : null;
}

/** Stato del pellet ricavato dai segnali della caldaia (null = segnale non disponibile). */
export type PelletKey = "ok" | "riserva" | "vuoto" | "aperto" | "nd";

export interface PelletStatus {
  key: PelletKey;
  label: string;
}

/**
 * Priorità: pellet vuoto, riserva (sta per finire), serbatoio aperto, altrimenti ok.
 * Se nessun segnale è disponibile lo stato è "nd".
 */
export function pelletStatus(reserve: boolean | null, empty: boolean | null, open: boolean | null): PelletStatus {
  if (empty) return { key: "vuoto", label: "Vuoto" };
  if (reserve) return { key: "riserva", label: "In riserva" };
  if (open) return { key: "aperto", label: "Aperto" };
  if (reserve === null && empty === null && open === null) return { key: "nd", label: "–" };
  return { key: "ok", label: "OK" };
}

/** Sotto questi watt la pompa dei termosifoni è ferma (a riposo l'elettronica assorbe 1-2 W). */
export const HEATING_PUMP_MIN_W = 3;

/**
 * La pompa dei termosifoni gira? Se c'è la misura dei watt vale quella (la centralina può tenerla ferma anche col
 * termostato che chiama); senza misura vale il termostato.
 */
export function heatingPumpRunning(watts: number | null, thermostatCalls: boolean): boolean {
  return watts === null ? thermostatCalls : watts >= HEATING_PUMP_MIN_W;
}

/** I watt della pompa da scrivere sopra il suo disegno: «15 W», «2,4 W» sotto i 10; null = niente scritta. */
export function pumpWattsText(watts: number | null): string | null {
  if (watts === null || watts < 0) return null;
  return `${fmt(watts, watts < 10 ? 1 : 0)} W`;
}

/** Circolatore della caldaia (sensore con testo ON/OFF): in marcia se non e' OFF, null se il sensore manca o non risponde. */
export function stovePumpRunning(state: string | undefined | null): boolean | null {
  if (state === undefined || state === null) return null;
  const s = state.trim();
  if (s === "" || s === "unknown" || s === "unavailable") return null;
  return s.toUpperCase() !== "OFF";
}

/** Cosa mostra la sagoma del pannello solare. */
export interface PanelModel {
  /** temperatura da mostrare (la sonda del collettore; la misurata in ingresso solo se manca) */
  value: number | null;
  source: "misurata" | "collettore" | "nd";
  /** descrizione breve sotto il valore */
  caption: string;
  /** massima prevista di oggi, solo se ha senso mostrarla */
  maxPredicted: number | null;
  /** massima gia' raggiunta oggi */
  maxToday: number | null;
}

/**
 * Pannello: si mostra la stima del collettore (ritarata sulle letture reali del display del regolatore, vale sia a
 * pompa ferma sia in marcia). La temperatura misurata in ingresso alla serpentina e' il fluido dopo i tubi, circa 6-7 gradi
 * sotto il collettore: resta sui tubi e si usa come valore solo se la stima manca. La massima prevista non scende mai
 * sotto quella gia' raggiunta oggi.
 */
export function panelModel(
  pumpOn: boolean | null,
  measured: number | null,
  estimated: number | null,
  maxPredicted: number | null,
  maxToday: number | null,
): PanelModel {
  let value: number | null = null;
  let source: PanelModel["source"] = "nd";
  // dal 29/11/2026 il terzo valore e' la sonda vera del collettore (S1 del regolatore solare), non piu' una stima
  if (estimated !== null) {
    value = estimated;
    source = "collettore";
  } else if (pumpOn === true && measured !== null) {
    value = measured;
    source = "misurata";
  }
  const caption =
    source === "misurata" ? "misurata (ingresso)" : source === "collettore" ? (pumpOn === true ? "collettore · pompa in marcia" : "collettore") : "non disponibile";
  const pred = maxPredicted !== null && maxToday !== null ? Math.max(maxPredicted, maxToday) : maxPredicted;
  return { value, source, caption, maxPredicted: pred, maxToday };
}

/** Colore del pannello: scala dell'acqua fino a 65 °C, poi scurisce verso il rosso profondo fino a 100 °C. */
export function panelColor(t: number | null): string {
  if (t === null || Number.isNaN(t)) return "#94a3b8";
  if (t <= 65) return tempColor(t);
  const k = Math.min(1, (t - 65) / 35);
  const rgb = [239, 68, 68].map((c, i) => Math.round(c + ([127, 29, 29][i] - c) * k));
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

/** Stato della stufa a pellet come lo dà il modulo Riscaldamento (comando stufa_pellet/info). */
export type StufaKey = "spenta" | "accensione" | "accesa" | "spegnimento" | "non_disponibile";

export const STUFA_LABEL: Record<StufaKey, string> = {
  spenta: "Spenta",
  accensione: "Accensione",
  accesa: "In funzione",
  spegnimento: "Spegnimento",
  non_disponibile: "Non disponibile",
};

export const STUFA_MODE_LABEL: Record<string, string> = {
  programma: "Programma attivo",
  manuale: "Manuale",
  fuori_programma: "Fuori programma",
  timer: "Timer",
};

export function stufaKey(raw: string | undefined): StufaKey {
  return raw === "spenta" || raw === "accensione" || raw === "accesa" || raw === "spegnimento" ? raw : "non_disponibile";
}

export interface StufaButtonModel {
  label: string;
  sub: string;
  /** on/off: comando da dare all'interruttore; none: niente da fare */
  action: "on" | "off" | "none";
}

/**
 * Pulsante di accensione manuale: segue l'interruttore (Shelly) della stufa. Il primo tocco chiede conferma
 * (come il ripristino della caldaia dopo un allarme), il secondo esegue.
 */
export function stufaButton(switchOn: boolean | null, armed: boolean): StufaButtonModel {
  if (switchOn === null) return { label: "Interruttore non disponibile", sub: "", action: "none" };
  if (switchOn) return armed ? { label: "Conferma?", sub: "tocca ancora per spegnere", action: "off" } : { label: "Spegni la stufa", sub: "interruttore acceso", action: "off" };
  return armed ? { label: "Conferma?", sub: "tocca ancora per accendere", action: "on" } : { label: "Accendi la stufa", sub: "interruttore spento", action: "on" };
}

/** Da quanto tempo dura lo stato: "7 min", "1 h 35 min", "2 giorni". */
export function sinceText(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms) || ms < 0) return "";
  const min = Math.floor(ms / 60000);
  if (min < 1) return "da meno di 1 min";
  if (min < 60) return `da ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `da ${h} h ${String(min % 60).padStart(2, "0")} min`;
  const d = Math.floor(h / 24);
  return `da ${d} ${d === 1 ? "giorno" : "giorni"}`;
}

/** Stagione impostata sulla caldaia (registro Estate/Inverno della Polygon). */
export type SeasonKey = "summer" | "winter";

export const SEASON_LABEL: Record<SeasonKey, string> = { summer: "Estate", winter: "Inverno" };

/** Stagione da uno stato di Home Assistant: «summer»/«winter» (anche «Summer», «Estate»…); `null` se manca o non si capisce. */
export function seasonKey(state: string | null | undefined): SeasonKey | null {
  const s = (state ?? "").trim().toLowerCase();
  if (s === "summer" || s === "estate") return "summer";
  if (s === "winter" || s === "inverno") return "winter";
  return null;
}

/** Cosa mostra il riquadro «Minima» sotto la temperatura della sonda del consenso. */
export interface MinimaStatus {
  /** testo della riga sotto la temperatura */
  text: string;
  /** arancione: la pompa aspetta che il puffer si scaldi */
  waiting: boolean;
}

/**
 * Riga del riquadro «Minima». Dal 3/12/2026 il blocco del puffer lo fa la centralina (soglie «blocco sotto» e «libera sopra»,
 * stato del consenso in parole). Senza le sue entità non c'è nessun blocco.
 */
export function minimaStatus(
  central: { below: number | null; above: number | null; state: string | null },
): MinimaStatus {
  const f = (v: number) => `${v}`.replace(".", ",");
  if (central.below !== null) {
    const st = (central.state ?? "").toLowerCase();
    if (st.startsWith("manuale")) return { text: st.includes("bloccata") ? "bloccata a mano" : "libera a mano", waiting: st.includes("bloccata") };
    // lo Shelly non riceve il blocco: la pompa segue il termostato, qualunque cosa chieda la centralina
    if (st.includes("shelly non raggiungibile")) return { text: "Shelly non risponde", waiting: false };
    // senza sonda la centralina non blocca mai per il puffer freddo
    if (st.includes("sonda puffer b assente") && !st.includes("bloccata")) return { text: "sonda assente", waiting: false };
    if (st.includes("bloccata: puffer")) return { text: `attende ${f(central.above ?? central.below)} °C`, waiting: true };
    if (st.includes("bloccata: caldaia in sanitario")) return { text: "ferma: sanitario", waiting: true };
    // «Pompa: attende la carica dopo la ripartenza»: ferma finché la caldaia appena ripartita non ha caricato il puffer
    if (st.includes("attende la carica")) return { text: "attende la carica", waiting: true };
    if (st.includes("attesa solo alla ripartenza")) return { text: "parte subito", waiting: false };
    // «Pompa: attende il puffer caldo» spento sulla centralina: le soglie non valgono
    if (st.includes("senza attesa del puffer")) return { text: "parte subito", waiting: false };
    if (st.includes("caldaia in carica")) return { text: "caldaia in carica", waiting: false };
    return { text: `ferma sotto ${f(central.below)} °C`, waiting: false };
  }
  return { text: "blocco spento", waiting: false };
}


export type AshLevel = "ok" | "soon" | "due";
export interface AshStatus {
  level: AshLevel;
  kg: number;
  limit: number;
  /** la frase da mostrare */
  text: string;
}

/**
 * Il vano compattatori cenere della caldaia: chili di pellet dall'ultima pulizia contro il limite scelto.
 * Da 80 % del limite («tra poco») compare l'avviso nella scheda; al limite (o con l'avviso acceso) diventa «da svuotare».
 * Senza i dati (entità assenti) non c'è niente da dire.
 */
export function ashStatus(kg: number | null, limit: number | null, alert: boolean | null): AshStatus | null {
  if (kg === null || limit === null || !(limit > 0)) return null;
  const due = alert === true || kg >= limit;
  const level: AshLevel = due ? "due" : kg >= limit * 0.8 ? "soon" : "ok";
  const k = Math.round(kg);
  const l = Math.round(limit);
  const text =
    level === "due"
      ? `Svuota il vano della cenere: ${k} kg di pellet dall'ultima pulizia (avviso a ${l})`
      : level === "soon"
        ? `Cenere: ${k} kg su ${l}, tra poco da svuotare`
        : `Cenere: ${k} kg su ${l}`;
  return { level, kg, limit, text };
}
