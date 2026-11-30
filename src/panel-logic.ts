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
  /** integrazione esterna che fa il lavoro di questo modulo (oggi la caldaia) */
  external?: ExternalInfo | null;
}

export interface ExternalInfo {
  domain: string;
  installed: boolean;
  title: string | null;
  /** stato della voce: loaded, setup_retry, setup_error, not_loaded, ... */
  state: string | null;
  disabled: boolean;
}

export interface HubInfo {
  version: string;
  entry_id: string;
  loaded: boolean;
  modules: ModuleInfo[];
}

export type Control = "switch" | "always" | "soon" | "external";

export interface Row {
  key: string;
  name: string;
  icon: string;
  description: string;
  control: Control;
  checked: boolean;
  chip: { text: string; tone: "ok" | "off" | "error" | "soon" };
  error: string | null;
  /** pagina dell'integrazione esterna */
  link?: string;
}

function externalChip(e: ExternalInfo): Row["chip"] {
  if (!e.installed) return { text: "Non installata", tone: "off" };
  if (e.disabled) return { text: "Disattivata", tone: "off" };
  if (e.state === "loaded") return { text: "Integrazione esterna · attiva", tone: "ok" };
  if (e.state === "setup_retry" || e.state === "setup_error" || e.state === "migration_error" || e.state === "failed_unload")
    return { text: "Integrazione esterna · errore", tone: "error" };
  return { text: "Integrazione esterna · non caricata", tone: "off" };
}

export function rowFor(m: ModuleInfo): Row {
  if (m.external) {
    return {
      key: m.key,
      name: m.name,
      icon: m.icon,
      description: m.description,
      control: "external",
      checked: false,
      chip: externalChip(m.external),
      error: null,
      link: `/config/integrations/integration/${m.external.domain}`,
    };
  }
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

/** Disponibili prima (nell'ordine del catalogo), poi le integrazioni esterne e quelli in arrivo. */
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
  const external = info.modules.filter((m) => m.external).length;
  const soon = info.modules.filter((m) => !m.available && !m.external).length;
  const parts = [`${active} ${active === 1 ? "modulo attivo" : "moduli attivi"}`];
  if (errors) parts.push(`${errors} in errore`);
  if (external) parts.push(`${external} ${external === 1 ? "esterno" : "esterni"}`);
  if (soon) parts.push(`${soon} in arrivo`);
  return parts.join(" · ");
}
