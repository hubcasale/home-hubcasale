import { defineOnce } from "../../define";
import { LitElement, html, nothing } from "lit";
import { EDITOR_HELPERS, EDITOR_LABELS, EDITOR_SCHEMA, fromEditorData, resolveSettings, toEditorData } from "./config";
import type { CardConfig } from "./config";
import type { Hass } from "./types";

/** Editor visuale della scheda: un modulo ha-form i cui valori diventano la configurazione della scheda. */
export class WeatherHubcasaleCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true } };
  declare hass: Hass;
  declare _config: CardConfig | null;

  constructor() { super(); this._config = null; }

  setConfig(config: CardConfig) { this._config = config ?? {}; }

  private _changed = (ev: CustomEvent) => {
    ev.stopPropagation();
    const config = fromEditorData(ev.detail.value as Record<string, unknown>, this._config);
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  };

  render() {
    if (!this.hass || !this._config) return nothing;
    const data = toEditorData(resolveSettings(this._config), this._config);
    return html`<ha-form
      .hass=${this.hass}
      .data=${data}
      .schema=${EDITOR_SCHEMA}
      .computeLabel=${(s: { name: string }) => EDITOR_LABELS[s.name] ?? s.name}
      .computeHelper=${(s: { name: string }) => EDITOR_HELPERS[s.name]}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
}
defineOnce("weather-hubcasale-card-editor", WeatherHubcasaleCardEditor);
