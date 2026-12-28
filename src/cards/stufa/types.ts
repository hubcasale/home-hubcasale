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

export interface StufaSettings {
  off_below: number;
  ignition_above: number;
  shutdown_min: number;
  shutdown_max: number;
  shutdown_needs_switch_off: boolean;
  confirm_seconds: number;
  grace_seconds: number;
  off_confirm_seconds: number;
  restore_delay_seconds: number;
  sync_switch_on: boolean;
  sync_switch_off: boolean;
  notify_events: boolean;
  notify_sensor_problem: boolean;
  notify_service: string;
  tile_color: "rosso" | "arancio" | "avorio";
  show_switch_button: boolean;
  /** sensore «casa vuota»: il timer con partenza programmata non accende la stufa se non c'è nessuno */
  away_entity: string;
  /** interruttore «ospiti in casa»: acceso, la casa non conta come vuota */
  guests_entity: string;
  /** il programma settimanale non accende la stufa a casa vuota */
  program_needs_home: boolean;
  /** a casa vuota chiede sui telefoni se accendere (dalla 0.18.0) */
  empty_ask?: boolean;
  p1_min: number;
  p1_max: number;
  p2_min: number;
  p2_max: number;
  p3_min: number;
  p3_max: number;
}

export interface StufaInfo {
  entry_id: string;
  title: string;
  state: StufaState;
  power: number | null;
  since: string | null;
  sources: { power_sensor: string; switch: string | null; plug: string | null; energy_sensor: string | null };
  settings: StufaSettings;
  entities: Record<string, string>;
  schedule: ScheduleData;
  mode: StufaMode;
  timer_until: string | null;
  /** timer prenotato o in corso, con la partenza e il «dopo» */
  timer?: PlanInfo | null;
  /** perché la fascia di adesso non è partita (blocco a casa vuota); null se non aspetta */
  waiting_home?: "vuota" | "sensore" | "rientro" | "tardi" | "timer" | null;
  /** la domanda «accendo a casa vuota?»: «aperta» o la risposta */
  question?: "aperta" | "accendi" | "aspetta" | null;
  /** c'è almeno un telefono a cui chiedere */
  can_ask?: boolean;
  next_event: { kind: "on" | "off"; time: string } | null;
  last_action: { azione: string; motivo: string; quando: string } | null;
}

export type StufaMode = "programma" | "manuale" | "fuori_programma" | "timer";

/** Una fascia: giorni (0 = lunedì), "HH:MM" di inizio e fine; se la fine non segue l'inizio finisce il giorno dopo. */
export interface SlotData {
  days: number[];
  start: string;
  end: string;
}

export interface ScheduleData {
  enabled: boolean;
  slots: SlotData[];
}

export type StufaState = "spenta" | "accensione" | "accesa" | "spegnimento" | "non_disponibile";

export interface RawState {
  s?: string;
  state?: string;
  lu?: number | string;
  lc?: number | string;
  last_updated?: number | string;
  last_changed?: number | string;
}
