import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import "./stazione-meteo-form";
import type { HomeAssistant } from "./types";

interface CardConfig {
  type: string;
  title?: string;
}

/** Scheda con le preferenze della centralina dati meteo (SQM, vento, pubblicazione). */
export class StazioneMeteoCard extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @state() private _config: CardConfig = { type: "custom:stazione-meteo-card" };

  setConfig(config: CardConfig): void {
    this._config = { ...config };
  }
  getCardSize(): number {
    return 8;
  }
  getGridOptions(): Record<string, number | string> {
    return { columns: 12, rows: "auto", min_columns: 4 };
  }
  static getStubConfig(): CardConfig {
    return { type: "custom:stazione-meteo-card" };
  }

  render() {
    if (!this.hass) return nothing;
    return html`<ha-card>
      <div class="pad">
        <div class="head"><ha-icon icon="mdi:weather-cloudy-clock"></ha-icon><div class="title">${this._config.title ?? "Stazione meteo"}</div></div>
        <stazione-meteo-form .hass=${this.hass}></stazione-meteo-form>
      </div>
    </ha-card>`;
  }

  static styles = css`
    :host { display: block; color: var(--primary-text-color, #212121); }
    .pad { padding: 14px 16px 16px; }
    .head { display: flex; align-items: center; gap: 10px; }
    .title { font-size: 1.15rem; font-weight: 600; }
  `;
}
