import type { Draft, GroupInfo, SettingInfo, StazioneInfo } from "./types";

/** Cifre decimali di un passo (0.01 → 2, 1 → 0). */
export function decimals(step: number): number {
  const text = step.toFixed(6).replace(/0+$/, "");
  const dot = text.indexOf(".");
  return dot < 0 ? 0 : text.length - dot - 1;
}

/** Il valore portato nei limiti e al passo, come fa l'integrazione. */
export function clamp(s: SettingInfo, raw: number): number {
  const stepped = Math.round(raw / s.step) * s.step;
  const bounded = Math.min(Math.max(stepped, s.min), s.max);
  return Number(bounded.toFixed(decimals(s.step)));
}

/** Testo di un numero con le cifre del suo passo e la virgola italiana. */
export function format(s: SettingInfo, value: number): string {
  return value.toFixed(decimals(s.step)).replace(".", ",");
}

/** Legge quello che l'utente ha scritto (virgola o punto); null se non è un numero. */
export function parseNumber(text: string): number | null {
  const n = Number(text.trim().replace(",", "."));
  return text.trim() !== "" && Number.isFinite(n) ? n : null;
}

export function allSettings(info: StazioneInfo): SettingInfo[] {
  return info.groups.flatMap((g: GroupInfo) => g.settings);
}

/** Valori mostrati: quelli salvati con sopra le modifiche non ancora salvate. */
export function current(s: SettingInfo, draft: Draft): number | boolean {
  return s.key in draft ? draft[s.key] : s.value;
}

/** Solo ciò che è cambiato rispetto ai valori salvati. */
export function changes(info: StazioneInfo, draft: Draft): Draft {
  const out: Draft = {};
  for (const s of allSettings(info)) if (s.key in draft && draft[s.key] !== s.value) out[s.key] = draft[s.key];
  return out;
}

export function isDefault(s: SettingInfo, draft: Draft): boolean {
  return current(s, draft) === s.default;
}
