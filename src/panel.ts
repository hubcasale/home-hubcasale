/**
 * Pannello «Home Hubcasale» nella barra laterale (solo amministratori):
 * i moduli con il loro stato e l'interruttore per accenderli o spegnerli.
 * Le preferenze dei singoli moduli arriveranno qui insieme ai moduli.
 */
import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { rows, summary, toggled, type HubInfo, type Row } from "./panel-logic";

interface Hass {
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
}

class HomeHubcasalePanel extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ type: Boolean }) narrow = false;
  @state() private _info?: HubInfo;
  @state() private _error?: string;
  @state() private _busy = false;
  private _asked = false;

  protected updated(): void {
    if (this.hass && !this._asked) {
      this._asked = true;
      void this._load();
    }
  }

  private async _load(): Promise<void> {
    try {
      this._info = await this.hass!.callWS<HubInfo>({ type: "home_hubcasale/info" });
      this._error = undefined;
    } catch (err) {
      this._error = _message(err);
    }
  }

  private async _toggle(row: Row, on: boolean): Promise<void> {
    if (!this._info || this._busy) return;
    this._busy = true;
    try {
      this._info = await this.hass!.callWS<HubInfo>({
        type: "home_hubcasale/set_modules",
        modules: toggled(this._info, row.key, on),
      });
      this._error = undefined;
    } catch (err) {
      this._error = _message(err);
      await this._load();
    } finally {
      this._busy = false;
    }
  }

  protected render() {
    return html`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Home Hubcasale</div>
        ${this._info ? html`<div class="version">v${this._info.version}</div>` : nothing}
      </div>
      <div class="content">
        ${this._error ? html`<div class="banner error">${this._error}</div>` : nothing}
        ${this._info ? this._renderInfo(this._info) : this._error ? nothing : html`<div class="loading">Caricamento…</div>`}
      </div>
    `;
  }

  private _renderInfo(info: HubInfo) {
    if (!info.loaded) return html`<div class="banner error">L'integrazione non è caricata: controlla il registro di Home Assistant.</div>`;
    return html`
      <div class="intro">
        <div class="summary">${summary(info)}</div>
        <div class="hint">Un modulo spento non crea entità, ma i suoi dati salvati restano. Un modulo in errore non ferma gli altri. Dopo aver acceso o spento un modulo con delle schede, ricarica la pagina.</div>
      </div>
      <div class="card">
        ${rows(info).map((row) => this._renderRow(row))}
      </div>
      ${this._busy ? html`<div class="busy">Applico le modifiche…</div>` : nothing}
    `;
  }

  private _renderRow(row: Row) {
    return html`
      <div class="row ${row.control === "soon" ? "soon" : ""}">
        <ha-icon .icon=${row.icon}></ha-icon>
        <div class="text">
          <div class="name">${row.name} <span class="chip ${row.chip.tone}">${row.chip.text}</span></div>
          <div class="desc">${row.description}</div>
          ${row.error ? html`<div class="err">${row.error}</div>` : nothing}
        </div>
        <div class="control">
          ${row.control === "switch"
            ? html`<ha-switch
                .checked=${row.checked}
                .disabled=${this._busy}
                @change=${(e: Event) => this._toggle(row, (e.target as HTMLInputElement).checked)}
              ></ha-switch>`
            : row.control === "always"
              ? html`<span class="always">Sempre acceso</span>`
              : row.control === "external" && row.link
                ? html`<button class="open" @click=${() => _navigate(row.link!)}>Apri</button>`
                : nothing}
        </div>
      </div>
    `;
  }

  static styles = css`
    :host {
      display: block;
      min-height: 100vh;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
    }
    .toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      height: var(--header-height, 56px);
      padding: 0 12px;
      background: var(--app-header-background-color, var(--primary-color));
      color: var(--app-header-text-color, #fff);
      box-sizing: border-box;
    }
    .title { font-size: 20px; flex: 1; }
    .version { font-size: 14px; opacity: 0.8; }
    .content { max-width: 760px; margin: 0 auto; padding: 16px; box-sizing: border-box; }
    .intro { margin: 4px 4px 16px; }
    .summary { font-size: 18px; font-weight: 500; }
    .hint { color: var(--secondary-text-color); font-size: 14px; margin-top: 4px; }
    .card {
      background: var(--ha-card-background, var(--card-background-color, #fff));
      border-radius: var(--ha-card-border-radius, 12px);
      border: 1px solid var(--divider-color, #e0e0e0);
      overflow: hidden;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 16px;
      min-height: 56px;
      border-bottom: 1px solid var(--divider-color, #e0e0e0);
    }
    .row:last-child { border-bottom: none; }
    .row.soon { opacity: 0.6; }
    ha-icon { color: var(--state-icon-color, var(--primary-color)); flex: none; }
    .text { flex: 1; min-width: 0; }
    .name { font-size: 16px; font-weight: 500; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .desc { color: var(--secondary-text-color); font-size: 14px; margin-top: 2px; }
    .err { color: var(--error-color, #db4437); font-size: 13px; margin-top: 4px; word-break: break-word; }
    .control { flex: none; }
    .always { color: var(--secondary-text-color); font-size: 13px; }
    .open {
      font: inherit; font-size: 14px; font-weight: 500; min-height: 40px; padding: 0 16px; border-radius: 20px; cursor: pointer;
      border: 1px solid var(--divider-color, #ccc); background: transparent; color: var(--primary-color);
    }
    .chip { font-size: 12px; font-weight: 500; padding: 2px 8px; border-radius: 10px; }
    .chip.ok { background: rgba(var(--rgb-success-color, 67, 160, 71), 0.15); color: var(--success-color, #43a047); }
    .chip.off { background: rgba(127, 127, 127, 0.15); color: var(--secondary-text-color); }
    .chip.error { background: rgba(var(--rgb-error-color, 219, 68, 55), 0.15); color: var(--error-color, #db4437); }
    .chip.soon { background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12); color: var(--primary-color); }
    .banner { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; }
    .banner.error { background: rgba(var(--rgb-error-color, 219, 68, 55), 0.12); color: var(--error-color, #db4437); }
    .loading, .busy { color: var(--secondary-text-color); padding: 16px 4px; }
  `;
}

/** Va a una pagina di Home Assistant senza ricaricare (come i collegamenti interni di Home Assistant). */
function _navigate(path: string): void {
  history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
}

function _message(err: unknown): string {
  if (err && typeof err === "object" && "message" in err) return String((err as { message: unknown }).message);
  return String(err);
}

if (!customElements.get("home-hubcasale-panel")) customElements.define("home-hubcasale-panel", HomeHubcasalePanel);
