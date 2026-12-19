import { LitElement, html } from "lit";
import { property } from "lit/decorators.js";
import { dialogStyles } from "../natale/dialog-style";
import "./stazione-meteo-form";
import type { HomeAssistant } from "./types";

/** Pop-up con le preferenze della centralina dati meteo: si aggiunge a document.body, ad esempio dall'ingranaggio della scheda meteo. */
export class StazioneMeteoDialog extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  private _onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") this._close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKey);
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
  }
  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
    this.remove();
  }

  render() {
    return html`
      <div class="backdrop" @click=${(e: Event) => e.target === e.currentTarget && this._close()}>
        <div class="panel wide" role="dialog" aria-modal="true" aria-label="Preferenze della stazione meteo">
          <div class="head"><div class="title">Preferenze della stazione meteo</div><button class="x" aria-label="Chiudi" @click=${() => this._close()}>✕</button></div>
          <div class="body"><stazione-meteo-form .hass=${this.hass}></stazione-meteo-form></div>
        </div>
      </div>`;
  }

  static styles = dialogStyles;
}

if (!customElements.get("stazione-meteo-dialog")) customElements.define("stazione-meteo-dialog", StazioneMeteoDialog);
