export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  callWS<T = unknown>(msg: Record<string, unknown>): Promise<T>;
  [key: string]: unknown;
}

export type Status = "programma_spento" | "fuori_periodo" | "in_attesa" | "in_orario";

/** Un orario: accensione e spegnimento (`17:00`, `sunset-30`, `sunrise+15`) e giorni della settimana (0 = lunedì). */
export interface TimerCfg {
  on: string;
  off: string;
  days: number[];
}

export interface NataleSettings {
  enabled: boolean;
  entities: string[];
  /** primo giorno del periodo, `MM-GG` */
  start: string;
  /** ultimo giorno del periodo (compreso), `MM-GG` */
  end: string;
  timers: TimerCfg[];
}

export interface NataleInfo extends NataleSettings {
  title: string;
  state: {
    status: Status;
    on_now: boolean;
    in_period: boolean;
    next: string | null;
    next_action: "on" | "off" | null;
  };
  entity_ids: { stato?: string | null; prossimo_cambio?: string | null; programma?: string | null };
}
