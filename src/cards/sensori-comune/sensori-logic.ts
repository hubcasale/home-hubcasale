// Elenco dei sensori scelto in «Configura → Sensori» di Home Hubcasale: quali proporre in ogni tendina delle preferenze.
// Logica pura, si prova con node:test.

/** I tipi dell'elenco (gli stessi di sensori.py), più tre che non hanno elenco e propongono tutto. */
export type Tipo = "window" | "motion" | "temperature" | "humidity" | "power" | "energy" | "switch" | "phone" | "climate" | "vacuum" | "presence";
export type Elenco = Partial<Record<Tipo, string[]>>;

interface StateLike {
  state?: string;
  attributes: Record<string, unknown>;
}

const TIPI: Record<Tipo, { domini: string[]; classi?: string[]; unita?: string[]; router?: boolean }> = {
  window: { domini: ["binary_sensor"], classi: ["window", "door", "opening", "garage_door"] },
  motion: { domini: ["binary_sensor", "input_boolean"], classi: ["motion", "occupancy", "presence", "light"] },
  temperature: { domini: ["sensor"], classi: ["temperature"], unita: ["°C", "°F"] },
  humidity: { domini: ["sensor"], classi: ["humidity"] },
  power: { domini: ["sensor"], classi: ["power"], unita: ["W", "kW"] },
  energy: { domini: ["sensor"], classi: ["energy"], unita: ["Wh", "kWh", "MWh"] },
  switch: { domini: ["switch", "light", "fan", "input_boolean"] },
  phone: { domini: ["device_tracker"], router: true },
  climate: { domini: ["climate"] },
  vacuum: { domini: ["vacuum"] },
  // «casa vuota» e «ospiti»: un aiutante, o un sensore che non è di un altro tipo (movimento, finestra…)
  presence: { domini: ["input_boolean", "binary_sensor", "switch"], classi: ["occupancy", "presence", ""] },
};

const dominio = (id: string) => id.split(".")[0];

export function corrisponde(tipo: Tipo, id: string, st: StateLike | undefined): boolean {
  const t = TIPI[tipo];
  if (!t.domini.includes(dominio(id))) return false;
  const a = st?.attributes ?? {};
  if (t.router) return a.source_type === "router";
  if (tipo === "presence") return dominio(id) === "input_boolean" || (dominio(id) === "binary_sensor" && t.classi!.includes(String(a.device_class ?? ""))) || /ospiti|guest/.test(id);
  if (tipo === "humidity" && a.unit_of_measurement === "%" && /umid|humid/.test(id)) return true; // senza classe, ma dal nome si capisce
  if (!t.classi && !t.unita) return true;
  return !!t.classi?.includes(String(a.device_class ?? "")) || !!t.unita?.includes(String(a.unit_of_measurement ?? ""));
}

export interface Voce {
  id: string;
  nome: string;
}

/**
 * Le voci di una tendina: i sensori in elenco dei tipi chiesti (tutti quelli del tipo se l'elenco è vuoto), senza gli
 * esclusi. La scelta attuale c'è sempre, con una nota se non è in elenco o non esiste più.
 */
export function voci(tipi: Tipo[], elenco: Elenco | null, states: Record<string, StateLike | undefined>, valore = "", esclusi: string[] = [], domini?: string[]): Voce[] {
  const ids = new Set<string>();
  for (const tipo of tipi) {
    const scelti = elenco?.[tipo];
    for (const id of scelti?.length ? scelti : Object.keys(states).filter((x) => corrisponde(tipo, x, states[x]))) {
      if (!esclusi.includes(id) && (!domini || domini.includes(dominio(id)))) ids.add(id);
    }
  }
  const fuori = !!valore && !ids.has(valore);
  if (valore) ids.add(valore);
  const nomi = [...ids].map((id) => ({ id, nome: String(states[id]?.attributes.friendly_name || id) }));
  const doppi = new Set(nomi.filter((v, i) => nomi.findIndex((w) => w.nome === v.nome) !== i).map((v) => v.nome));
  return nomi
    .map(({ id, nome }) => {
      const nota = !states[id] ? " (non esiste più)" : id === valore && fuori ? " (non in elenco)" : "";
      return { id, nome: `${nome}${doppi.has(nome) ? ` · ${id}` : ""}${nota}` };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "it"));
}

interface WsHass {
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
}
let letto: { quando: number; elenco: Promise<Elenco | null> } | null = null;

/** L'elenco dal server, con una sola richiesta per tutte le tendine aperte insieme; null se l'integrazione non lo ha ancora. */
export function leggiElenco(hass: WsHass, adesso = Date.now()): Promise<Elenco | null> {
  if (!letto || adesso - letto.quando > 5000) {
    letto = { quando: adesso, elenco: hass.callWS<{ sensori?: Elenco }>({ type: "home_hubcasale/info" }).then((i) => i?.sensori ?? null).catch(() => null) };
  }
  return letto.elenco;
}
