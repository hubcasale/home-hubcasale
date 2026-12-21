import { LitElement, html, css, nothing } from "lit";
import { property } from "lit/decorators.js";
import { MODI, MODO_AIUTO, NUMERI, clampNumero, descriviMargine, leggi, modoValido, risolvi } from "./cupola-logic";
import type { CupolaNumero } from "./cupola-logic";

interface Stato { state: string }
interface Hass {
  states: Record<string, Stato | undefined>;
  callService(domain: string, service: string, data: Record<string, unknown>): Promise<unknown>;
}

/** Riscaldatore e ventola della cupola: i parametri stanno nell'ESP32, le modifiche valgono subito. */
export class StazioneCupolaPanel extends LitElement {
  @property({ attribute: false }) hass!: Hass;

  private async _modo(v: string): Promise<void> {
    await this.hass.callService("select", "select_option", { entity_id: risolvi(this.hass.states, "select", "cupola_modalita"), option: v });
  }
  private async _num(n: CupolaNumero, v: number): Promise<void> {
    await this.hass.callService("number", "set_value", { entity_id: risolvi(this.hass.states, "number", n.slug), value: clampNumero(n, v) });
  }

  private _numero(n: CupolaNumero) {
    const v = leggi(this.hass.states[risolvi(this.hass.states, "number", n.slug)]);
    if (v === null) return nothing;
    const fmt = (x: number) => x.toFixed(n.step < 1 ? 1 : 0).replace(".", ",");
    return html`<div class="row">
      <ha-icon icon=${n.icon}></ha-icon>
      <div class="tx"><div class="n">${n.label}</div><div class="h">${n.help}${v !== n.def ? html` <button class="reset" @click=${() => void this._num(n, n.def)}>Valore di partenza (${fmt(n.def)})</button>` : nothing}</div></div>
      <div class="num">
        <button class="pm" aria-label="Diminuisci" ?disabled=${v <= n.min} @click=${() => void this._num(n, v - n.step)}>−</button>
        <input inputmode="decimal" aria-label=${n.label} .value=${fmt(v)} @change=${(e: Event) => {
          const el = e.target as HTMLInputElement;
          const p = Number(el.value.replace(",", "."));
          if (Number.isFinite(p)) void this._num(n, p);
          else el.value = fmt(v);
        }} />
        <button class="pm" aria-label="Aumenta" ?disabled=${v >= n.max} @click=${() => void this._num(n, v + n.step)}>+</button>
        <span class="u">${n.unit}</span>
      </div>
    </div>`;
  }

  render() {
    if (!this.hass) return nothing;
    const modo = modoValido(this.hass.states[risolvi(this.hass.states, "select", "cupola_modalita")]?.state);
    if (!modo) return html`<section><div class="gh"><ha-icon icon="mdi:radiator"></ha-icon>Cupola: riscaldatore e ventola</div><div class="muted">Il firmware della stazione non ha ancora la modalità automatica della cupola: appare dopo il caricamento del firmware aggiornato.</div></section>`;
    const interno = leggi(this.hass.states[risolvi(this.hass.states, "sensor", "cupola_margine_interno")]);
    const esterno = leggi(this.hass.states[risolvi(this.hass.states, "sensor", "cupola_margine_esterno")]);
    const regola = leggi(this.hass.states[risolvi(this.hass.states, "sensor", "cupola_margine_regolazione")]);
    const soglia = leggi(this.hass.states[risolvi(this.hass.states, "number", "cupola_soglia_margine")]) ?? 4;
    const potenza = leggi(this.hass.states[risolvi(this.hass.states, "sensor", "cupola_potenza_attuale")]);
    const risc = this.hass.states[risolvi(this.hass.states, "switch", "riscaldatore_cupola")]?.state === "on";
    const vent = this.hass.states[risolvi(this.hass.states, "switch", "ventola_cupola")]?.state === "on";
    return html`<section>
      <div class="gh"><ha-icon icon="mdi:radiator"></ha-icon>Cupola: riscaldatore e ventola</div>
      <div class="modes" role="radiogroup" aria-label="Modalità">
        ${MODI.map((m) => html`<button class="mode ${m === modo ? "on" : ""}" role="radio" aria-checked=${m === modo ? "true" : "false"} @click=${() => void this._modo(m)}>${m}</button>`)}
      </div>
      <div class="h pad">${MODO_AIUTO[modo]}</div>
      <div class="state">
        <span class="chip ${risc ? "hot" : ""}">Riscaldatore ${risc ? "acceso" : "spento"}${risc && potenza !== null ? ` al ${Math.round(potenza)} %` : ""}</span>
        <span class="chip ${vent ? "hot" : ""}">Ventola ${vent ? "accesa" : "spenta"}</span>
        <span class="chip">${descriviMargine(regola ?? interno, regola === null ? esterno : null, soglia)}</span>
      </div>
      <div class="h pad">Margine interno ${interno === null ? "—" : interno.toFixed(1).replace(".", ",")} °C (temperatura esterna meno punto di rugiada della cupola) · esterno ${esterno === null ? "—" : esterno.toFixed(1).replace(".", ",")} °C (con l'offset di irraggiamento).${regola === null ? "" : html` Margine che regola ora: ${regola.toFixed(1).replace(".", ",")} °C (di notte il più basso dei due; di giorno aria della cupola meno punto di rugiada meno scarto del vetro).`}</div>
      ${NUMERI.map((n) => this._numero(n))}
    </section>`;
  }

  static styles = css`
    :host { display: block; color: var(--primary-text-color, #212121); }
    section { margin-top: 14px; }
    .gh { display: flex; align-items: center; gap: 8px; font-weight: 600; padding-bottom: 6px; border-bottom: 1px solid var(--divider-color, #ddd); }
    .muted { color: var(--secondary-text-color, #727272); font-size: 0.85rem; margin: 8px 0; line-height: 1.35; }
    .modes { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0 4px; }
    .mode { min-height: 44px; padding: 0 16px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font: inherit; cursor: pointer; }
    .mode.on { background: var(--primary-color, #03a9f4); border-color: transparent; color: #fff; font-weight: 600; }
    .state { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }
    .chip { padding: 6px 12px; border-radius: 16px; background: var(--secondary-background-color, #f0f0f0); font-size: 0.85rem; }
    .chip.hot { background: rgba(245, 158, 11, 0.2); }
    .pad { margin: 2px 0 6px; }
    .row { display: flex; align-items: center; gap: 12px; padding: 10px 4px; border-bottom: 1px solid var(--divider-color, #eee); }
    .row > ha-icon { flex: none; color: var(--secondary-text-color, #727272); }
    .tx { flex: 1; min-width: 0; }
    .n { font-size: 0.98rem; font-weight: 500; }
    .h { font-size: 0.8rem; color: var(--secondary-text-color, #727272); margin-top: 2px; line-height: 1.3; }
    .reset { border: 0; background: none; padding: 0; font: inherit; color: var(--primary-color, #03a9f4); cursor: pointer; text-decoration: underline; }
    .num { display: flex; align-items: center; gap: 6px; flex: none; }
    .num input { width: 78px; min-height: 44px; box-sizing: border-box; text-align: center; font: inherit; font-size: 1rem; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; }
    .pm { width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.3rem; cursor: pointer; }
    .pm:disabled { opacity: 0.4; cursor: default; }
    .u { min-width: 36px; font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
    ha-icon { --mdc-icon-size: 22px; }
  `;
}

if (!customElements.get("stazione-cupola-panel")) customElements.define("stazione-cupola-panel", StazioneCupolaPanel);
