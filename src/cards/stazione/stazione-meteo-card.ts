import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { changes, clamp, current, format, isDefault, parseNumber } from "./card-logic";
import type { Draft, HomeAssistant, SettingInfo, StazioneInfo } from "./types";

interface CardConfig {
  type: string;
  title?: string;
}

/** Preferenze della centralina dati meteo: SQM, vento, pubblicazione. Si modifica e si salva con un pulsante solo. */
export class StazioneMeteoCard extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @state() private _config: CardConfig = { type: "custom:stazione-meteo-card" };
  @state() private _info: StazioneInfo | null = null;
  @state() private _draft: Draft = {};
  @state() private _error = "";
  @state() private _busy = false;
  @state() private _saved = false;
  private _asked = false;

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

  protected updated(): void {
    if (this.hass && !this._asked) {
      this._asked = true;
      void this._load();
    }
  }

  private async _load(): Promise<void> {
    try {
      this._info = await this.hass.callWS<StazioneInfo>({ type: "home_hubcasale/stazione/info" });
      this._draft = {};
      this._error = "";
    } catch (err) {
      const m = err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err);
      this._error = `Modulo Stazione meteo di Home Hubcasale spento o non caricato (${m}).`;
    }
  }

  private async _save(): Promise<void> {
    if (!this._info || this._busy) return;
    const values = changes(this._info, this._draft);
    if (Object.keys(values).length === 0) return;
    this._busy = true;
    try {
      this._info = await this.hass.callWS<StazioneInfo>({ type: "home_hubcasale/stazione/update", values });
      this._draft = {};
      this._error = "";
      this._saved = true;
      window.setTimeout(() => (this._saved = false), 2500);
    } catch (err) {
      this._error = err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err);
    } finally {
      this._busy = false;
    }
  }

  private _set(key: string, value: number | boolean): void {
    this._draft = { ...this._draft, [key]: value };
    this._saved = false;
  }

  private _field(s: SettingInfo) {
    const value = current(s, this._draft);
    const dirty = s.key in this._draft && this._draft[s.key] !== s.value;
    if (s.kind === "switch") {
      const on = value === true;
      return html`<div class="row ${dirty ? "dirty" : ""}">
        <ha-icon icon=${s.icon}></ha-icon>
        <div class="tx"><div class="n">${s.label}</div><div class="h">${s.help}</div></div>
        <button class="sw ${on ? "on" : ""}" role="switch" aria-checked=${on ? "true" : "false"} aria-label=${s.label} @click=${() => this._set(s.key, !on)}><span></span></button>
      </div>`;
    }
    const num = Number(value);
    const step = (dir: number) => this._set(s.key, clamp(s, num + dir * s.step));
    return html`<div class="row ${dirty ? "dirty" : ""}">
      <ha-icon icon=${s.icon}></ha-icon>
      <div class="tx">
        <div class="n">${s.label}</div>
        <div class="h">${s.help}${isDefault(s, this._draft) ? nothing : html` <button class="reset" @click=${() => this._set(s.key, s.default as number)}>Valore di partenza (${format(s, Number(s.default))})</button>`}</div>
      </div>
      <div class="num">
        <button class="pm" aria-label="Diminuisci" ?disabled=${num <= s.min} @click=${() => step(-1)}>−</button>
        <input
          inputmode="decimal"
          aria-label=${s.label}
          .value=${format(s, num)}
          @change=${(e: Event) => {
            const el = e.target as HTMLInputElement;
            const parsed = parseNumber(el.value);
            const next = parsed === null ? num : clamp(s, parsed);
            el.value = format(s, next);
            this._set(s.key, next);
          }}
        />
        <button class="pm" aria-label="Aumenta" ?disabled=${num >= s.max} @click=${() => step(1)}>+</button>
        <span class="u">${s.unit ?? ""}</span>
      </div>
    </div>`;
  }

  render() {
    if (!this.hass) return nothing;
    const title = this._config.title ?? "Stazione meteo";
    if (this._error && !this._info) return html`<ha-card><div class="pad"><div class="title">${title}</div><div class="errbox">${this._error}</div></div></ha-card>`;
    if (!this._info) return html`<ha-card><div class="pad"><div class="title">${title}</div><div class="muted">Carico…</div></div></ha-card>`;
    const pending = Object.keys(changes(this._info, this._draft)).length;
    return html`<ha-card>
      <div class="pad">
        <div class="head"><ha-icon icon="mdi:weather-cloudy-clock"></ha-icon><div class="title">${title}</div></div>
        <div class="intro">Valori usati dai flussi di Node-RED (SQM, vento, pubblicazione). Si leggono dalle entità «number» e «switch» di Home Hubcasale.</div>
        ${this._error ? html`<div class="errbox">${this._error}</div>` : nothing}
        ${this._info.groups.map(
          (g) => html`<section>
            <div class="gh"><ha-icon icon=${g.icon}></ha-icon>${g.title}</div>
            ${g.settings.map((s) => this._field(s))}
          </section>`,
        )}
        <div class="bar">
          <span class="status">${this._saved ? "Salvato." : pending > 0 ? `${pending} ${pending === 1 ? "modifica" : "modifiche"} da salvare` : ""}</span>
          <button class="a" ?disabled=${pending === 0 || this._busy} @click=${() => (this._draft = {})}>Annulla</button>
          <button class="a go" ?disabled=${pending === 0 || this._busy} @click=${() => void this._save()}>${this._busy ? "Salvo…" : "Salva"}</button>
        </div>
      </div>
    </ha-card>`;
  }

  static styles = css`
    :host { display: block; color: var(--primary-text-color, #212121); }
    .pad { padding: 14px 16px 16px; }
    .head { display: flex; align-items: center; gap: 10px; }
    .title { font-size: 1.15rem; font-weight: 600; }
    .intro, .muted { color: var(--secondary-text-color, #727272); font-size: 0.85rem; margin: 4px 0 10px; line-height: 1.35; }
    .errbox { margin: 8px 0; padding: 10px; border-radius: 10px; background: rgba(220, 38, 38, 0.1); color: #b91c1c; font-size: 0.9rem; }
    section { margin-top: 14px; }
    .gh { display: flex; align-items: center; gap: 8px; font-weight: 600; padding-bottom: 6px; border-bottom: 1px solid var(--divider-color, #ddd); }
    .row { display: flex; align-items: center; gap: 12px; padding: 10px 4px; border-bottom: 1px solid var(--divider-color, #eee); }
    .row.dirty { background: rgba(245, 158, 11, 0.1); border-radius: 8px; }
    .row > ha-icon { flex: none; color: var(--secondary-text-color, #727272); }
    .tx { flex: 1; min-width: 0; }
    .n { font-size: 0.98rem; font-weight: 500; }
    .h { font-size: 0.8rem; color: var(--secondary-text-color, #727272); margin-top: 2px; line-height: 1.3; }
    .reset { border: 0; background: none; padding: 0; font: inherit; color: var(--primary-color, #03a9f4); cursor: pointer; text-decoration: underline; }
    .num { display: flex; align-items: center; gap: 6px; flex: none; }
    .num input { width: 78px; min-height: 44px; box-sizing: border-box; text-align: center; font: inherit; font-size: 1rem; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; }
    .pm { width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.3rem; cursor: pointer; }
    .pm:disabled { opacity: 0.4; cursor: default; }
    .u { min-width: 44px; font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
    .sw { flex: none; width: 56px; height: 32px; border-radius: 16px; border: 0; padding: 3px; background: rgba(127, 127, 127, 0.4); cursor: pointer; }
    .sw span { display: block; width: 26px; height: 26px; border-radius: 13px; background: #fff; transition: transform 0.15s; }
    .sw.on { background: #16a34a; }
    .sw.on span { transform: translateX(24px); }
    .bar { display: flex; align-items: center; gap: 8px; margin-top: 14px; }
    .status { flex: 1; font-size: 0.88rem; color: var(--secondary-text-color, #727272); }
    .a { min-height: 44px; padding: 0 18px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.92rem; cursor: pointer; }
    .a.go { background: #16a34a; border-color: transparent; color: #fff; }
    .a:disabled { opacity: 0.45; cursor: default; }
    ha-icon { --mdc-icon-size: 22px; }
  `;
}
