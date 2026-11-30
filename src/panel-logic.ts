/** Logica pura del pannello (provata senza browser). */

export interface ModuleInfo {
  key: string;
  name: string;
  icon: string;
  description: string;
  available: boolean;
  selectable: boolean;
  always_on: boolean;
  enabled: boolean;
  status: "attivo" | "spento" | "errore";
  error: string | null;
}

export interface HubInfo {
  version: string;
  entry_id: string;
  loaded: boolean;
  modules: ModuleInfo[];
}

export type Control = "switch" | "always" | "soon";

export interface Row {
  key: string;
  name: string;
  icon: string;
  description: string;
  control: Control;
  checked: boolean;
  chip: { text: string; tone: "ok" | "off" | "error" | "soon" };
  error: string | null;
}

export function rowFor(m: ModuleInfo): Row {
  const control: Control = !m.available ? "soon" : m.always_on ? "always" : "switch";
  let chip: Row["chip"];
  if (!m.available) chip = { text: "In arrivo", tone: "soon" };
  else if (m.status === "errore") chip = { text: "Errore", tone: "error" };
  else if (m.status === "attivo") chip = { text: "Attivo", tone: "ok" };
  else if (m.enabled) chip = { text: "Non avviato", tone: "error" };
  else chip = { text: "Spento", tone: "off" };
  return {
    key: m.key,
    name: m.name,
    icon: m.icon,
    description: m.description,
    control,
    checked: m.always_on || m.enabled,
    chip,
    error: m.status === "errore" ? m.error : null,
  };
}

/** Disponibili prima (nell'ordine del catalogo), poi quelli in arrivo. */
export function rows(info: HubInfo): Row[] {
  const all = info.modules.map(rowFor);
  return [...all.filter((r) => r.control !== "soon"), ...all.filter((r) => r.control === "soon")];
}

/** Nuovo elenco dei moduli accesi dopo aver mosso un interruttore. */
export function toggled(info: HubInfo, key: string, on: boolean): string[] {
  const current = info.modules.filter((m) => m.selectable && m.enabled).map((m) => m.key);
  const next = on ? [...new Set([...current, key])] : current.filter((k) => k !== key);
  const order = info.modules.map((m) => m.key);
  return next.filter((k) => info.modules.some((m) => m.key === k && m.selectable)).sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

export function summary(info: HubInfo): string {
  const active = info.modules.filter((m) => m.status === "attivo").length;
  const errors = info.modules.filter((m) => m.status === "errore").length;
  const soon = info.modules.filter((m) => !m.available).length;
  const parts = [`${active} ${active === 1 ? "modulo attivo" : "moduli attivi"}`];
  if (errors) parts.push(`${errors} in errore`);
  if (soon) parts.push(`${soon} in arrivo`);
  return parts.join(" · ");
}
