import { LitElement, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import { customElementOnce } from "../../define";
import { leggiElenco, voci, type Elenco, type Tipo } from "./sensori-logic";

interface Hass {
  states: Record<string, { state: string; attributes: Record<string, unknown> }>;
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
}

/**
 * Tendina per scegliere un sensore fra quelli di «Configura → Sensori». Manda `scelto` con `detail` = entity_id o "".
 * Senza shadow DOM: prende lo stile `.txt` della finestra in cui sta.
 */
@customElementOnce("hh-sensore")
export class HhSensore extends LitElement {
  @property({ attribute: false }) hass!: Hass;
  @property({ attribute: false }) tipi: Tipo[] = [];
  @property({ attribute: false }) esclusi: string[] = [];
  @property({ attribute: false }) domini?: string[];
  @property() value = "";
  @property() etichetta = "";
  /** classe di stile della finestra che la ospita */
  @property() classe = "txt";
  /** testo della voce vuota */
  @property() vuoto = "Nessuno";
  @property({ type: Boolean }) disabled = false;
  @state() private _elenco: Elenco | null = null;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.style.display = "block";
    this.style.minWidth = "0";
    if (this.classe) this.style.flex = "1";
    void leggiElenco(this.hass).then((e) => (this._elenco = e));
  }

  protected updated(): void {
    // le voci si disegnano dopo il valore: se sono cambiate, il browser può averne scelta un'altra
    const s = this.querySelector("select");
    if (s && s.value !== this.value) s.value = this.value;
  }

  render() {
    if (!this.hass) return nothing;
    const lista = voci(this.tipi, this._elenco, this.hass.states, this.value, this.esclusi, this.domini);
    return html`<select class=${this.classe} aria-label=${this.etichetta} .value=${live(this.value)} ?disabled=${this.disabled} @change=${(e: Event) => {
      e.stopPropagation();
      this.dispatchEvent(new CustomEvent("scelto", { detail: (e.target as HTMLSelectElement).value }));
    }}>
      <option value="" ?selected=${!this.value}>${this.vuoto}</option>
      ${lista.map((v) => html`<option value=${v.id} ?selected=${v.id === this.value}>${v.nome}</option>`)}
    </select>`;
  }
}

/** Home Assistant cambia pagina senza ricaricare: la finestra delle preferenze, attaccata al body, va chiusa da qui. */
function chiudiFinestra(e: Event): void {
  const host = ((e.currentTarget as HTMLElement).getRootNode() as ShadowRoot).host;
  if (host?.parentElement === document.body) window.setTimeout(() => host.remove());
}

/** La riga da mettere una volta per gruppo di tendine. */
export const rimandoSensori = (salva = true) => html`<div style="font-size: 0.8rem; line-height: 1.35; padding: 8px 0; color: var(--secondary-text-color, #727272)">Non trovi un sensore? ${salva ? "Salva, poi aggiungilo" : "Aggiungilo"} in <a href="/config/integrations/integration/home_hubcasale" @click=${chiudiFinestra} style="color: var(--primary-color, #03a9f4)">Impostazioni → Home Hubcasale</a> → Configura → Sensori.</div>`;
