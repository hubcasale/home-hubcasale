export interface HomeAssistant {
  callWS<T = unknown>(msg: Record<string, unknown>): Promise<T>;
  [key: string]: unknown;
}

export interface SettingInfo {
  key: string;
  kind: "number" | "switch";
  label: string;
  help: string;
  icon: string;
  unit: string | null;
  min: number;
  max: number;
  step: number;
  default: number | boolean;
  value: number | boolean;
}

export interface GroupInfo {
  key: string;
  title: string;
  icon: string;
  settings: SettingInfo[];
}

export interface StazioneInfo {
  groups: GroupInfo[];
  entity_ids: Record<string, string | null>;
}

export type Draft = Record<string, number | boolean>;
