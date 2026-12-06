import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { applyCardForm, cardFormValues, type CardFormConfig } from "./card-logic";
import type { HomeAssistant } from "./types";

const LABELS: Record<string, string> = {
  title: "Titolo",
  color: "Colore della scheda",
};
const HELP: Record<string, string> = {
  title: "Vuoto = «Luci di Natale».",
  color: "Tinge lo sfondo e il bordo della scheda, come un blocco colorato della plancia. Nessuno lascia l'aspetto del tema.",
};
const SCHEMA = [
  { name: "title", selector: { text: {} } },
  { name: "color", selector: { ui_color: { include_none: true } } },
];

/** Editor della scheda («Modifica scheda»): solo titolo e colore. Luci, periodo e orari stanno nell'ingranaggio della scheda. */
export class LuciNataleCardEditor extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @state() private _config: CardFormConfig = { type: "custom:luci-natale-card" };

  setConfig(config: CardFormConfig): void {
    this._config = { ...config };
  }

  private _onForm(ev: CustomEvent<{ value: Record<string, unknown> }>): void {
    ev.stopPropagation();
    const config = applyCardForm(this._config, ev.detail.value);
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }

  render() {
    if (!this.hass) return nothing;
    return html`<ha-form
      .hass=${this.hass}
      .data=${cardFormValues(this._config)}
      .schema=${SCHEMA}
      .computeLabel=${(s: { name: string }) => LABELS[s.name] ?? s.name}
      .computeHelper=${(s: { name: string }) => HELP[s.name] ?? ""}
      @value-changed=${(e: CustomEvent<{ value: Record<string, unknown> }>) => this._onForm(e)}
    ></ha-form>`;
  }

  static styles = css`
    :host { display: block; }
  `;
}

if (!customElements.get("luci-natale-card-editor")) customElements.define("luci-natale-card-editor", LuciNataleCardEditor);
