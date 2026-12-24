// Le entità dell'impianto raggruppate e con un nome leggibile, per l'editor della scheda.
// Logica pura (nessuna dipendenza da Lit o da Home Assistant), si prova con node:test.
import { DEFAULT_ENTITIES, type PlantEntities } from "./plant-entities";

export type EntityKey = keyof PlantEntities;

export interface EntityGroup {
  id: string;
  title: string;
  icon: string;
  items: Array<{ key: EntityKey; label: string }>;
}

export const ENTITY_GROUPS: EntityGroup[] = [
  {
    id: "accumulo",
    title: "Accumulo CLESS",
    icon: "mdi:water-boiler",
    items: [
      { key: "boiler_top", label: "a-sol: pozzetto a lato solare (S3)" },
      { key: "boiler_bottom", label: "d-sol: pozzetto d lato solare (S2)" },
      { key: "puffer", label: "a-acs: S. BOILER della caldaia (acqua calda)" },
      { key: "puffer_effective", label: "a-acs: temperatura effettiva" },
      { key: "coil_integ_in", label: "c-dx: pozzetto c lato caldaia (PUF.L della caldaia)" },
      { key: "coil_integ_out", label: "b-dx: pozzetto b lato caldaia (PUF.H della caldaia)" },
      { key: "puffer_left_b", label: "b-sx: pozzetto b lato riscaldamento (sonda della centralina)" },
      { key: "puffer_left_c", label: "c-sx: pozzetto c lato riscaldamento" },
      { key: "consent_probe", label: "Sonda del consenso della pompa (riquadro «Minima»)" },
      { key: "consent_below", label: "Centralina: pompa bloccata sotto (°C)" },
      { key: "consent_above", label: "Centralina: pompa libera sopra (°C)" },
      { key: "consent_state", label: "Centralina: stato del consenso della pompa" },
      { key: "puffer_energy", label: "Energia utile nel puffer (kWh, riquadro sotto «Minima»)" },
      { key: "dhw_hot", label: "Acqua calda verso le utenze (tubo, miscelata)" },
      { key: "dhw_cold", label: "Acqua fredda dalla rete (tubo)" },
      { key: "dhw_draw", label: "Prelievo di acqua calda in corso" },
      { key: "dhw_drop", label: "Calo della fredda nell'ultimo prelievo" },
      { key: "dhw_flow", label: "Portata dell'acqua calda (L/min)" },
      { key: "dhw_power", label: "Potenza dell'acqua calda (kW)" },
      { key: "dhw_energy_today", label: "Acqua calda di oggi (kWh)" },
      { key: "dhw_litres_today", label: "Acqua calda di oggi (litri)" },
    ],
  },
  {
    id: "solare",
    title: "Solare termico",
    icon: "mdi:solar-power-variant",
    items: [
      { key: "collector_temp", label: "Temperatura del collettore" },
      { key: "solar_power", label: "Potenza solare" },
      { key: "solar_energy_today", label: "Solare di oggi (kWh)" },
      { key: "heating_power", label: "Potenza del riscaldamento (termosifoni)" },
      { key: "heating_energy_today", label: "Riscaldamento di oggi (kWh)" },
      { key: "heating_flow_temp", label: "Termosifoni: mandata" },
      { key: "heating_return_temp", label: "Termosifoni: ritorno" },
      { key: "coil_solar_in", label: "Serpentina solare: ingresso (mandata dal collettore)" },
      { key: "coil_solar_out", label: "Serpentina solare: uscita (ritorno al collettore, S4)" },
      { key: "collector_pump", label: "Pompa del collettore in funzione" },
      { key: "collector_power", label: "Potenza della centralina solare (W)" },
      { key: "panel_max", label: "Massima prevista del collettore oggi" },
      { key: "panel_max_today", label: "Massima raggiunta oggi" },
    ],
  },
  {
    id: "caldaia",
    title: "Caldaia a pellet",
    icon: "mdi:fire",
    items: [
      { key: "stove_state", label: "Stato" },
      { key: "alarm", label: "Allarme" },
      { key: "restore_pending", label: "Ripristino dopo allarme in attesa (interruttore)" },
      { key: "restore_script", label: "Script di ripristino dopo allarme" },
      { key: "season", label: "Stagione (Estate/Inverno)" },
      { key: "stove_water", label: "Temperatura dell'acqua" },
      { key: "smoke", label: "Temperatura dei fumi" },
      { key: "flame", label: "Temperatura della fiamma" },
      { key: "power", label: "Potenza reale" },
      { key: "water_pressure", label: "Pressione dell'acqua" },
      { key: "brazier_pressure", label: "Pressione del braciere" },
      { key: "extractor", label: "Estrattore dei fumi" },
      { key: "pump", label: "Pompa dell'acqua" },
      { key: "set_boiler", label: "Set boiler" },
      { key: "set_water", label: "Set acqua (climate)" },
      { key: "set_puffer", label: "Set puffer (schema 03): ECO STOP con c-dx (PUF.L) al set" },
      { key: "curve_switch", label: "Curva climatica del set puffer: interruttore" },
      { key: "curve_calc", label: "Curva climatica: temperatura di calcolo" },
      { key: "curve_min", label: "Curva climatica: minima delle 24 ore" },
      { key: "curve_mean", label: "Curva climatica: media delle 24 ore" },
      { key: "curve_wind", label: "Curva climatica: vento medio delle 24 ore" },
      { key: "puffer_restart_delta", label: "Delta del puffer, PRT 87: riparte con b-dx (PUF.H) a set − delta" },
      { key: "puffer_low_threshold", label: "Pedesoglia del puffer, PRT 88: riparte con c-dx (PUF.L) a questa temperatura" },
      { key: "boiler_restart_delta", label: "Delta dell'acqua calda, PRT 86: riparte con S. BOILER a set − delta" },
      { key: "crono_master", label: "Cronotermostato settimanale" },
      { key: "program_active", label: "Programma attivo adesso" },
    ],
  },
  {
    id: "richieste",
    title: "Richieste e conteggi",
    icon: "mdi:counter",
    items: [
      { key: "request_heating", label: "Richiesta riscaldamento" },
      { key: "thermo_mode", label: "Termostato: modalità" },
      { key: "heat_call", label: "Termostato: sta scaldando" },
      { key: "heating_pump_power", label: "Pompa dei termosifoni: watt (sopra il disegno della pompa)" },
      { key: "starts_today", label: "Accensioni oggi" },
      { key: "starts_yesterday", label: "Accensioni ieri" },
      { key: "standby_today", label: "Stand-by oggi" },
      { key: "work_hours_today", label: "Ore in lavoro oggi" },
    ],
  },
  {
    id: "pellet",
    title: "Pellet",
    icon: "mdi:sack",
    items: [
      { key: "pellet_reserve", label: "Riserva (sta per finire)" },
      { key: "pellet_empty", label: "Pellet esaurito" },
      { key: "pellet_open", label: "Coperchio del serbatoio aperto" },
      { key: "pellet_today", label: "Consumo di oggi (kg)" },
      { key: "pellet_week", label: "Consumo della settimana (kg)" },
      { key: "pellet_month", label: "Consumo del mese (kg)" },
      { key: "pellet_total", label: "Totale stimato (kg)" },
      { key: "pellet_ref_kg", label: "Riferimento: chili nel serbatoio" },
      { key: "pellet_ref_total", label: "Riferimento: totale stimato" },
      { key: "pellet_bag", label: "Peso di un sacco (kg)" },
      { key: "ash_kg", label: "Cenere: kg di pellet dall'ultima pulizia" },
      { key: "ash_alert", label: "Cenere: da svuotare" },
      { key: "ash_limit", label: "Cenere: avviso ogni (kg)" },
      { key: "ash_done", label: "Cenere: pulsante «Fatto»" },
      { key: "ash_last", label: "Cenere: data dell'ultima pulizia" },
    ],
  },
  {
    id: "assenza",
    title: "Assenza",
    icon: "mdi:home-export-outline",
    items: [
      { key: "away", label: "Nessuno in casa" },
      { key: "away_enabled", label: "Spegnimento per assenza attivo" },
      { key: "away_flag", label: "L'assenza ha spento la caldaia" },
      { key: "away_guests", label: "Ospiti in casa" },
      { key: "away_minutes", label: "Minuti di attesa" },
    ],
  },
  {
    id: "meteo",
    title: "Sole e irraggiamento",
    icon: "mdi:weather-sunny",
    items: [
      { key: "gti_station", label: "Irraggiamento sul piano: stazione" },
      { key: "gti_forecast", label: "Irraggiamento sul piano: previsto" },
      { key: "gti_satellite", label: "Irraggiamento sul piano: satellite" },
      { key: "cloud_forecast", label: "Nuvolosità prevista" },
      { key: "irr_station_raw", label: "Irraggiamento stazione (originale)" },
      { key: "irr_station_corrected", label: "Irraggiamento stazione (corretto)" },
      { key: "allsky_irradiance", label: "AllSky: irraggiamento stimato" },
      { key: "allsky_cloud", label: "AllSky: copertura nuvolosa" },
      { key: "allsky_sun_free", label: "AllSky: sole libero" },
      { key: "allsky_analysis", label: "AllSky: analisi" },
      { key: "sun_above_horizon", label: "Sole sopra l'orizzonte del terreno" },
      { key: "horizon_elevation", label: "Elevazione dell'orizzonte" },
      { key: "sun", label: "Sole (sun.sun)" },
    ],
  },
];

type Cfg = { type: string } & Record<string, unknown>;

function overrides(config: Cfg): Record<string, string> {
  const raw = config.entities;
  const out: Record<string, string> = {};
  if (raw && typeof raw === "object") for (const [k, v] of Object.entries(raw as Record<string, unknown>)) if (typeof v === "string" && v.trim()) out[k] = v.trim();
  return out;
}

/** L'entità in uso per ogni chiave del gruppo: quella della configurazione oppure quella di partenza. */
export function groupValues(config: Cfg, group: EntityGroup): Record<string, string> {
  const ov = overrides(config);
  const def = DEFAULT_ENTITIES as unknown as Record<string, string | undefined>;
  return Object.fromEntries(group.items.map((it) => [it.key, ov[it.key] ?? def[it.key] ?? ""]));
}

/** Quante entità del gruppo sono diverse da quelle di partenza. */
export function groupChanged(config: Cfg, group: EntityGroup): number {
  const ov = overrides(config);
  const def = DEFAULT_ENTITIES as unknown as Record<string, string | undefined>;
  return group.items.filter((it) => ov[it.key] !== undefined && ov[it.key] !== def[it.key]).length;
}

/** Quante entità del gruppo non esistono in Home Assistant (le facoltative vuote non contano). */
export function groupMissing(config: Cfg, group: EntityGroup, exists: (id: string) => boolean): number {
  return Object.values(groupValues(config, group)).filter((id) => id && !exists(id)).length;
}

/**
 * Scrive i valori di un gruppo: nella configurazione restano solo le entità diverse da quelle di partenza
 * (un campo svuotato torna a quella di partenza). Le chiavi degli altri gruppi non si toccano.
 */
export function applyGroup(config: Cfg, group: EntityGroup, values: Record<string, unknown>): Cfg {
  const ov = overrides(config);
  const def = DEFAULT_ENTITIES as unknown as Record<string, string | undefined>;
  for (const it of group.items) {
    const v = typeof values[it.key] === "string" ? (values[it.key] as string).trim() : "";
    if (!v || v === def[it.key]) delete ov[it.key];
    else ov[it.key] = v;
  }
  const next: Cfg = { ...config };
  if (Object.keys(ov).length) next.entities = ov;
  else delete next.entities;
  return next;
}

/** Dominio dell'entità di partenza, per filtrare il selettore (sensor, binary_sensor, input_boolean...). */
export function keyDomain(key: EntityKey): string | null {
  const def = (DEFAULT_ENTITIES as unknown as Record<string, string | undefined>)[key];
  return def ? def.split(".")[0] : null;
}
