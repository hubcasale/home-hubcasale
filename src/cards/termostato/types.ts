import type { PlanInfo } from "../timer-comune/plan-logic";

export interface HassEntity {
  entity_id: string;
  state: string;
  last_changed?: string;
  attributes: Record<string, unknown>;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  callWS<T = unknown>(msg: Record<string, unknown>): Promise<T>;
  [key: string]: unknown;
}

export type TermoMode = "programma" | "fuori_programma" | "manuale" | "timer" | "spento";

/** Una stanza del termostato a muro (17/12/2026): il pannello legge il sensore da MQTT e fa la media della casa. */
export interface RoomSetting {
  name: string;
  entity: string;
  weight: number;
  kind: "giorno" | "notte" | "bagno" | "altro";
  /** argomento MQTT scritto a mano, per i sensori che non sono Zigbee2MQTT (per esempio uno Shelly) */
  topic?: string;
  /** sensore della finestra (Zigbee2MQTT): aperta, la stanza esce dal calcolo */
  window?: string;
  /** sensore di potenza di una presa Shelly con un riscaldatore: sopra `plug_watts` la stanza esce dal calcolo */
  plug?: string;
  plug_watts?: number;
}

/** Come il termostato a muro calcola la temperatura della casa dalle stanze. */
export type RoomsCalc = "media" | "estremi" | "mediana";

export interface TermoSettings {
  antigelo: number;
  min_target: number;
  max_target: number;
  default_target: number;
  timer_max_hours: number;
  frost_keep_heat: boolean;
  away_setback: boolean;
  away_minutes: number;
  /** a casa vuota chiede sui telefoni invece di andare da solo all'antigelo (dalla 0.18.0) */
  away_ask?: boolean;
  notify_enabled: boolean;
  notify_service: string;
  notify_targets: string[];
  boiler_program_pause: boolean;
  boiler_program_switch: string;
  boiler_climate: string;
  boiler_stop_after_timer: boolean;
  pump_block_entity: string;
  room_sensor_control: boolean;
  room_hysteresis: number;
  room_confirm_minutes: number;
  /** temperature minime (12/12/2026): a riposo il sensore collegato non scende sotto la minima di giorno o di notte */
  floor_enabled: boolean;
  /** stanze del termostato a muro e come se ne ricava la temperatura della casa */
  rooms?: RoomSetting[];
  rooms_calc?: RoomsCalc;
  /** le stanze con le valvole decidono quanto gira la pompa dentro le fasce (dalla 0.21.0) */
  valves_ask?: boolean;
  valves_rooms?: number;
  valves_start?: number;
  valves_single?: number;
  valves_stop?: number;
  valves_min_on?: number;
  valves_min_off?: number;
  /** fuori dalle fasce, a pompa ferma, le valvole restano ferme dove sono (dalla 0.22.0) */
  valves_rest?: boolean;
  /** stanze (climate.*) che si vedono ma non decidono */
  valves_skip?: string[];
  floor_day: number;
  floor_night: number;
  floor_night_start: string;
  floor_night_end: string;
  floor_hysteresis: number;
}

/** Una stanza con la valvola termostatica: quanto le manca (0 se non conta) e quanto è aperta la valvola in %. */
export interface ValveRoomInfo {
  entity: string;
  /** esclusa nelle preferenze */
  skip: boolean;
  /** falso se il suo termometro o Better Thermostat non rispondono */
  readable: boolean;
  name: string;
  temp: number | null;
  target: number | null;
  opening: number | null;
  /** spenta o con la finestra aperta: adesso non conta */
  out: boolean;
  missing: number;
}

/** La minima che vale adesso (null = spente o non applicabili: senza sensore che regola, casa vuota, timer). */
export interface FloorInfo {
  temp: number;
  kind: "giorno" | "notte";
  /** fin dove scalda: minima + isteresi */
  until: number;
  calling: boolean;
}

/** Una fascia: giorni (0 = lunedì), "HH:MM" di inizio e fine e temperatura; se la fine non segue l'inizio finisce il giorno dopo. */
export interface SlotData {
  days: number[];
  start: string;
  end: string;
  temp: number;
}

export interface ScheduleData {
  enabled: boolean;
  slots: SlotData[];
}

export interface TermoInfo {
  entry_id: string;
  title: string;
  mode: TermoMode;
  available: boolean;
  hvac_mode: string | null;
  hvac_action: string | null;
  target: number | null;
  current: number | null;
  expected: number | null;
  sources: { climate: string; temperature_sensor: string | null; away_entity: string | null; guests_entity: string | null };
  settings: TermoSettings;
  schedule: ScheduleData;
  timer_until: string | null;
  timer_temp: number | null;
  /** timer prenotato o in corso, con la partenza e il «dopo» */
  timer?: PlanInfo | null;
  /** il termostato sa programmare la partenza e il «dopo» (firmware del termostato a muro dal 25/12/2026) */
  timer_plan?: boolean;
  next_event: { kind: "set" | "idle"; time: string; temp: number | null } | null;
  away_applied: boolean;
  /** la domanda sui telefoni a casa vuota: «aperta» o la risposta */
  question?: "aperta" | "riposo" | "continua" | null;
  /** c'è almeno un telefono a cui chiedere */
  can_ask?: boolean;
  boiler_program_paused?: boolean;
  puffer?: { waiting: boolean };
  room_control?: { active: boolean; calling: boolean; setpoint: number | null };
  floor?: FloorInfo | null;
  last_action: { azione: string; motivo: string; quando: string; temperatura: number | null } | null;
  entities: Record<string, string>;
  /** Il termostato collegato è il termostato a muro (pannello ESPHome): programma e regolazione stanno nel pannello. */
  panel?: { entities: Record<string, string>; state: string | null; reason: string | null; rooms?: string | null; rooms_temp?: number | null; rooms_modes?: boolean } | null;
  /** le stanze con l'argomento MQTT trovato (null = il pannello non può leggere quel sensore) */
  rooms?: (Omit<RoomSetting, "topic"> & { topic: string | null; manual?: boolean; window_topic?: string | null; plug_url?: string | null })[];
  /** le stanze con le valvole: `ready` = il firmware del termostato a muro sa usarle, `asking` = chiedono calore (null = non si sa) */
  valves?: { ready: boolean; asking: boolean | null; resting?: boolean; rooms: ValveRoomInfo[] } | null;
}
