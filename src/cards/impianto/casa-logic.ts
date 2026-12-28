// Casa: chi c'è, finestre e avvisi (blocchi di «Preferenze impianto») e finestre aperte nella scheda «Stanze».
// Logica pura, si prova con node:test. I dati li dà Home Hubcasale (riscaldamento_casa/info).

export interface CasaSettings {
  people: string[];
  empty_minutes: number;
  /** persona → il suo telefono visto dal router (dalla 0.18.0) */
  wifi?: Record<string, string>;
  windows: { entity: string; room: string }[];
  window_minutes: number;
  outdoor: string;
  alert_people: string[];
  alert_windows: boolean;
  alert_faults: boolean;
  alert_phones?: boolean;
  window_delta: number;
}

export interface CasaInfo {
  settings: CasaSettings;
  /** null = nessuna persona scelta */
  vuota: boolean | null;
  ospiti: boolean;
  /** `manca`: scelta nelle preferenze ma non esiste più in Home Assistant */
  persone: {
    entity: string;
    nome: string;
    fonte: string | null;
    telefoni: string[];
    manca?: boolean;
    visto?: string | null;
    fermo?: string | null;
    /** dov'è mettendo insieme app e Wi-Fi */
    dove?: string | null;
    wifi?: { collegato: boolean; da: string } | null;
  }[];
  /** i telefoni e gli altri dispositivi visti dal router */
  router?: { entity: string; nome: string; rete: string | null; manca?: boolean }[];
  finestre: { entity: string; nome: string; stanza: string; manca?: boolean }[];
  /** quali parti (termostato, stufa) usano «Nessuno in casa» come casa vuota */
  collegati?: Record<string, boolean>;
  stanze: { entity: string; nome: string }[];
  aperte: OpenWindow[];
  fuori: number | null;
  in_casa: number | null;
}

/** Una finestra aperta, come la dà il sensore «Finestre da chiudere». */
export interface OpenWindow {
  entity: string;
  nome: string;
  /** sensore di temperatura della stanza in cui mostrarla, "" se nessuna */
  stanza: string;
  da: string;
  da_chiudere: boolean;
}

interface StateLike {
  state: string;
  attributes?: Record<string, unknown>;
  last_changed?: string;
}

/** «25 min», «2 h 15 min», «11 h», «2 giorni». */
export function openFor(from: string, now: number): string {
  const m = Math.max(0, Math.floor((now - Date.parse(from)) / 60000));
  if (!Number.isFinite(m)) return "";
  if (m < 60) return `${m} min`;
  if (m < 2880) return m >= 600 || m % 60 === 0 ? `${Math.floor(m / 60)} h` : `${Math.floor(m / 60)} h ${m % 60} min`;
  return `${Math.floor(m / 1440)} giorni`;
}

/** «Finestra Bagno Verde» → «Bagno Verde»: nella riga si parla già di finestre. */
export function windowName(name: string): string {
  const short = name.replace(/^(porta[ -]?finestra|finestra|finestre)\s+(del |della |di |in )?/i, "").trim();
  return short ? short[0].toUpperCase() + short.slice(1) : name;
}

/** La riga che dice di chiudere, solo per le finestre aperte da troppo; null se non serve. */
export function closeText(open: OpenWindow[], now: number): string | null {
  const late = open.filter((w) => w.da_chiudere);
  if (!late.length) return null;
  return `${late.length === 1 ? "Chiudi la finestra" : "Chiudi le finestre"}: ${late.map((w) => `${windowName(w.nome)} (aperta da ${openFor(w.da, now)})`).join(", ")}`;
}

/** Le finestre aperte dal sensore di Home Hubcasale; il sensore si riconosce dall'attributo `finestre_aperte`. */
export function openWindows(state: StateLike | undefined): OpenWindow[] {
  const raw = state?.attributes?.finestre_aperte;
  return Array.isArray(raw) ? (raw as OpenWindow[]).filter((w) => w && typeof w.entity === "string" && typeof w.da === "string") : [];
}

export function personWhere(state: string | undefined): string {
  if (state === "home") return "in casa";
  if (state === undefined || state === "unknown" || state === "unavailable") return "posizione sconosciuta";
  return state === "not_home" ? "fuori" : `fuori, ${state}`;
}

/** La riga sotto il nome: dov'è, da quanto, e che cosa dicono app e Wi-Fi. */
export function personHint(p: CasaInfo["persone"][number], state: StateLike | undefined, now: number): string {
  if (p.manca) return "Non esiste più in Home Assistant: toglila.";
  const app = personWhere(state?.state);
  const place = p.wifi ? personWhere(p.dove ?? undefined) : app;
  const agree = place === app;
  const since = agree && state?.last_changed ? ` da ${openFor(state.last_changed, now)}` : "";
  const wifi = p.wifi ? ` · Wi-Fi ${p.wifi.collegato ? "collegato" : "staccato"} da ${openFor(p.wifi.da, now)}` : "";
  return `${place}${since}${wifi}${agree ? "" : ` · l'app dice: ${app}`}${p.fonte ? ` · ${p.fonte}` : " · nessun telefono collegato"}`;
}

/** Le voci della tendina «Telefono sul Wi-Fi»: senza quelli già dati alle altre persone scelte. */
export function wifiChoices(info: CasaInfo, person: string): { entity: string; label: string }[] {
  const taken = Object.entries(info.settings.wifi ?? {}).filter(([p]) => p !== person && info.settings.people.includes(p)).map(([, t]) => t);
  return (info.router ?? [])
    .filter((r) => !taken.includes(r.entity) || r.entity === info.settings.wifi?.[person])
    .map((r) => ({ entity: r.entity, label: r.manca ? `${r.nome} (non esiste più)` : r.rete ? `${r.nome} · ${r.rete}` : r.nome }));
}

/** Sceglie il telefono sul Wi-Fi di una persona (togliendolo a chi l'aveva prima); "" lo toglie. */
export function withWifi(wifi: Record<string, string> | undefined, person: string, tracker: string): Record<string, string> {
  const rest = Object.fromEntries(Object.entries(wifi ?? {}).filter(([p, t]) => p !== person && t !== tracker));
  return tracker ? { ...rest, [person]: tracker } : rest;
}

/** Il telefono che forse non manda più la posizione, detto a parole; null se va tutto bene. */
export function stuckText(p: CasaInfo["persone"][number], now: number): string | null {
  if (!p.fermo || !p.visto) return null;
  const since = `non si aggiorna da ${openFor(p.visto, now)}`;
  return p.fermo === "solo" ? `La casa conta come occupata solo per ${p.nome}, ma il suo telefono ${since}.` : `Il telefono di ${p.nome} ${since}.`;
}

/** Il riassunto del blocco «Persone in casa», senza aprirlo. */
export function peopleSummary(info: CasaInfo, states: Record<string, StateLike | undefined>): string {
  const chosen = info.persone.filter((p) => !p.manca && info.settings.people.includes(p.entity));
  if (!chosen.length) return "Nessuna persona scelta: la casa conta sempre come occupata";
  if (info.vuota) return "Casa vuota";
  if (info.ospiti) return "Ospiti in casa";
  const at = (p: CasaInfo["persone"][number]) => (p.wifi ? p.dove ?? undefined : states[p.entity]?.state);
  const home = chosen.filter((p) => at(p) === "home").map((p) => p.nome);
  if (home.length) return home.length === chosen.length && chosen.length > 1 ? "In casa: tutti" : `In casa: ${home.join(", ")}`;
  return chosen.some((p) => personWhere(at(p)) === "posizione sconosciuta") ? "Non si sa dov'è qualcuno: conta come occupata" : "Tutti fuori, fra poco conta come vuota";
}

export function windowsSummary(info: CasaInfo): string {
  if (!info.settings.windows.length) return "Nessuna finestra scelta";
  if (!info.aperte.length) return `${info.settings.windows.length} finestre, tutte chiuse`;
  return `${info.aperte.length === 1 ? "Aperta" : "Aperte"}: ${info.aperte.map((w) => windowName(w.nome)).join(", ")}`;
}

export function alertsSummary(info: CasaInfo): string {
  const who = info.persone.filter((p) => info.settings.alert_people.includes(p.entity)).map((p) => p.nome);
  if (!who.length) return "Nessuno li riceve";
  if (!info.settings.alert_windows && !info.settings.alert_faults && !info.settings.alert_phones) return "Tutti spenti";
  return `A ${who.join(", ")}`;
}

/** Valore dopo un tocco su − o +: al multiplo di `step` più vicino in quella direzione (da 1 a 5, a 10…). */
export function nudge(v: number, dir: 1 | -1, step: number, min: number, max: number): number {
  const next = dir > 0 ? Math.floor(v / step) * step + step : Math.ceil(v / step) * step - step;
  return Math.min(max, Math.max(min, next));
}

/** Le parti che non usano ancora il sensore «Nessuno in casa». */
export function unlinked(info: CasaInfo): string[] {
  return Object.entries(info.collegati ?? {}).filter(([, on]) => !on).map(([name]) => name);
}

/** Aggiunge o toglie un elemento da una lista (persone). */
export function toggled(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

/** Aggiunge o toglie una finestra; quando si aggiunge prende la stanza già collegata nel termostato. */
export function toggledWindow(windows: CasaSettings["windows"], w: { entity: string; stanza: string }): CasaSettings["windows"] {
  return windows.some((x) => x.entity === w.entity) ? windows.filter((x) => x.entity !== w.entity) : [...windows, { entity: w.entity, room: w.stanza }];
}
