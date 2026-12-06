import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { ZONE_NAMES, friendlyName, lightsCount, lightsLabel, periodSummary, statusLine, zoneLine } from "./card-logic";
import { tintColor } from "./color-logic";
import "./card-editor";
import "./settings-dialog";
import { ZONE_KEYS, type HomeAssistant, type NataleInfo, type ZoneKey } from "./types";

interface CardConfig {
  type: string;
  title?: string;
  /** colore proprio della scheda: lo sfondo ne prende una tinta e il bordo lo segue; nome della tavolozza di Home Assistant o colore CSS */
  color?: string;
}

/** Scheda delle luci di Natale: stato del programma, accendi/spegni tutte, una tessera per luce. Pensata per il tablet (tocco). */
export class LuciNataleCard extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @state() private _config: CardConfig = { type: "custom:luci-natale-card" };
  @state() private _info: NataleInfo | null = null;
  @state() private _error = "";
  @state() private _now = Date.now();
  private _loadedAt = 0;
  private _loading = false;
  private _seen = "";
  private _tick?: number;
  private _recheck?: number;
  private _syncers = new Set<() => void>();

  setConfig(config: CardConfig): void {
    this._config = { ...config };
    const tint = tintColor(config.color);
    this.toggleAttribute("tinted", tint !== undefined);
    if (tint !== undefined) this.style.setProperty("--ln-tint", tint);
    else this.style.removeProperty("--ln-tint");
  }
  getCardSize(): number {
    return 3;
  }
  getGridOptions(): Record<string, number | string> {
    return { columns: 12, rows: "auto", min_columns: 4 };
  }
  static getStubConfig(): CardConfig {
    return { type: "custom:luci-natale-card" };
  }
  /** Editor visuale: titolo e colore. Luci, periodo e orari si scelgono dall'ingranaggio e restano nell'integrazione. */
  static getConfigElement(): HTMLElement {
    return document.createElement("luci-natale-card-editor");
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._tick = window.setInterval(() => (this._now = Date.now()), 30000);
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._tick) window.clearInterval(this._tick);
    if (this._recheck) window.clearTimeout(this._recheck);
    this._recheck = undefined;
  }

  protected willUpdate(): void {
    for (const s of this._syncers) s();
  }

  /** Lo stato del programma cambia nelle entità: quando succede si rileggono anche i dati della scheda. */
  private _signature(): string {
    const ids = this._info?.entity_ids;
    if (!ids || !this.hass) return "";
    return [ids.stato, ids.prossimo_cambio, ids.stato_interno, ids.stato_esterno, ids.programma].map((id) => (id ? this.hass.states[id]?.state ?? "" : "")).join("|");
  }

  protected updated(): void {
    if (!this.hass || this._loading) return;
    const age = Date.now() - this._loadedAt;
    // senza dati si riprova ogni pochi secondi; con i dati si rilegge ogni 5 minuti o quando le entità cambiano
    const changed = this._info !== null && this._signature() !== this._seen;
    const stale = !this._info ? age > 5000 : age > 5 * 60000 || (changed && age > 1500);
    if (stale) void this._loadInfo();
    // cambio arrivato subito dopo una lettura: si rilegge appena passata la pausa, senza aspettare un altro aggiornamento
    else if (changed && !this._recheck)
      this._recheck = window.setTimeout(() => {
        this._recheck = undefined;
        this.requestUpdate();
      }, 1600 - age);
  }

  private async _loadInfo(): Promise<void> {
    this._loading = true;
    try {
      this._info = await this.hass.callWS<NataleInfo>({ type: "home_hubcasale/natale/info" });
      this._error = "";
    } catch (err) {
      const m = err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err);
      this._error = `Modulo Luci di Natale di Home Hubcasale spento o non caricato (${m}).`;
    } finally {
      this._loadedAt = Date.now();
      this._loading = false;
      this._seen = this._signature();
    }
  }

  private async _openSettings(): Promise<void> {
    if (!this._info) return;
    while (this._loading) await new Promise((r) => setTimeout(r, 50));
    await this._loadInfo();
    if (!this._info) return;
    const el = document.createElement("luci-natale-settings-dialog") as HTMLElement & { hass: HomeAssistant; info: NataleInfo };
    el.hass = this.hass;
    el.info = this._info;
    el.addEventListener("saved", (e) => {
      const info = (e as CustomEvent<NataleInfo | undefined>).detail;
      if (info) this._info = info;
      this._loadedAt = 0;
    });
    document.body.appendChild(el);
    const sync = () => {
      if (el.isConnected) el.hass = this.hass;
    };
    this._syncers.add(sync);
    el.addEventListener("closed", () => this._syncers.delete(sync));
  }

  private _all(action: "on" | "off", zone: ZoneKey): void {
    void this.hass.callWS({ type: "home_hubcasale/natale/action", action, zone });
  }
  private _toggle(entity: string): void {
    void this.hass.callService("homeassistant", "toggle", { entity_id: entity });
  }
  private _toggleProgram(on: boolean): void {
    const eid = this._info?.entity_ids.programma;
    if (eid) void this.hass.callService("switch", on ? "turn_off" : "turn_on", { entity_id: eid });
  }

  private _tile(entity: string) {
    const st = this.hass.states[entity]?.state;
    const on = st === "on";
    const bad = st !== "on" && st !== "off";
    const name = friendlyName(this.hass.states, entity);
    return html`<button class="tile ${on ? "on" : ""} ${bad ? "bad" : ""}" aria-pressed=${on ? "true" : "false"} aria-label=${on ? `Spegni ${name}` : `Accendi ${name}`} ?disabled=${bad} @click=${() => this._toggle(entity)}>
      <span class="bulb"><ha-icon icon=${on ? "mdi:string-lights" : "mdi:string-lights-off"}></ha-icon></span>
      <span class="tx"><span class="n">${name}</span><span class="s">${bad ? "Non raggiungibile" : on ? "Accesa" : "Spenta"}</span></span>
    </button>`;
  }

  render() {
    if (!this.hass) return nothing;
    const title = this._config.title ?? this._info?.title ?? "Luci di Natale";
    if (this._error && !this._info)
      return html`<ha-card><div class="pad"><div class="title">${title}</div><div class="errbox">${this._error}</div></div></ha-card>`;
    if (!this._info) return html`<ha-card><div class="pad"><div class="title">${title}</div><div class="muted">Carico…</div></div></ha-card>`;

    const info = this._info;
    const programId = info.entity_ids.programma ?? "";
    const program = programId && this.hass.states[programId] ? this.hass.states[programId].state !== "off" : info.enabled;
    // l'interruttore del programma può cambiare prima che i dati della scheda siano riletti
    const shown: NataleInfo = program === info.enabled ? info : { ...info, enabled: program, state: { ...info.state, status: program ? info.state.status : "programma_spento" } };
    const used = ZONE_KEYS.filter((k) => info.zones[k].entities.length > 0);
    const anyOn = used.some((k) => lightsCount(info.zones[k].entities, this.hass.states).on > 0);
    const now = new Date(this._now);
    // una zona sola in uso: la riga sotto il titolo è la sua; due zone: sotto il titolo solo il periodo, ogni zona dice i suoi orari
    const summary = used.length > 1 ? periodSummary(shown) : statusLine(shown, now);
    return html`
      <ha-card>
        <div class="pad">
          <div class="head">
            <div class="who">
              <span class=${anyOn ? "tree on" : "tree"}><ha-icon icon="mdi:pine-tree"></ha-icon></span>
              <div>
                <div class="title">${title}</div>
                <div class="sum">${summary}</div>
              </div>
            </div>
            <div class="tools">
              <button class=${program ? "mst on" : "mst"} role="switch" aria-checked=${program ? "true" : "false"} @click=${() => this._toggleProgram(program)}>
                <ha-icon icon=${program ? "mdi:calendar-check" : "mdi:calendar-remove"}></ha-icon>${program ? "Programma attivo" : "Programma spento"}
              </button>
              <button class="ib" aria-label="Preferenze" @click=${() => void this._openSettings()}><ha-icon icon="mdi:cog"></ha-icon></button>
            </div>
          </div>
          ${used.length === 0 ? html`<button class="a wide" @click=${() => void this._openSettings()}>Scegli le luci</button>` : nothing}
          ${used.map((k) => this._zone(shown, k, used.length > 1, now))}
          ${used.length === 1
            ? html`<button class="a wide add" @click=${() => void this._openSettings()}>Aggiungi luci ${used[0] === "indoor" ? "di fuori" : "di dentro"}</button>`
            : nothing}
        </div>
      </ha-card>`;
  }

  /** Una zona: titolo (se ce n'è più d'una), quando cambia, accendi/spegni tutte, una tessera per luce. */
  private _zone(info: NataleInfo, key: ZoneKey, titled: boolean, now: Date) {
    const entities = info.zones[key].entities;
    const count = lightsCount(entities, this.hass.states);
    return html`<section class="zone">
      ${titled
        ? html`<div class="zhead"><ha-icon icon=${key === "indoor" ? "mdi:home-lightbulb" : "mdi:tree"}></ha-icon><span class="zt">${ZONE_NAMES[key].title}</span></div>
            <div class="zline">${zoneLine(info, key, now)}</div>`
        : nothing}
      <div class="all">
        <span class="cnt">${lightsLabel(count)}</span>
        <button class="a go" aria-label=${`Accendi ${ZONE_NAMES[key].lights}`} @click=${() => this._all("on", key)}>Accendi tutte</button>
        <button class="a off" aria-label=${`Spegni ${ZONE_NAMES[key].lights}`} @click=${() => this._all("off", key)}>Spegni tutte</button>
      </div>
      <div class="grid">${entities.map((e) => this._tile(e))}</div>
    </section>`;
  }

  static styles = css`
    :host { display: block; color: var(--primary-text-color, #212121); }
    ha-card { overflow: hidden; }
    /* opzione color: la tinta si mescola allo sfondo della scheda del tema */
    :host([tinted]) ha-card { background: color-mix(in srgb, var(--ln-tint) 30%, var(--ha-card-background, var(--card-background-color, #fff))); border: 1px solid color-mix(in srgb, var(--ln-tint) 55%, transparent); }
    :host([tinted]) .tile { background: var(--card-background-color, #fff); }
    .pad { padding: 14px 16px 16px; }
    .head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
    .who { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1 1 220px; }
    .tree { flex: none; width: 48px; height: 48px; border-radius: 24px; display: inline-flex; align-items: center; justify-content: center; background: rgba(127, 127, 127, 0.2); color: var(--secondary-text-color, #727272); }
    .tree.on { background: #16a34a; color: #fff; }
    .tree ha-icon { --mdc-icon-size: 28px; }
    .title { font-size: 1.15rem; font-weight: 600; }
    .sum { font-size: 0.88rem; color: var(--secondary-text-color, #727272); margin-top: 2px; line-height: 1.3; }
    .muted { color: var(--secondary-text-color, #727272); font-size: 0.85rem; }
    .errbox { margin-top: 8px; padding: 10px; border-radius: 10px; background: rgba(220, 38, 38, 0.1); color: #b91c1c; font-size: 0.9rem; }
    .tools { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .mst { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 0.88rem; cursor: pointer; }
    /* velatura verde sopra lo sfondo della scheda: il testo resta quello del tema, leggibile anche al buio e sulla scheda colorata */
    .mst.on { background: linear-gradient(rgba(22, 163, 74, 0.16), rgba(22, 163, 74, 0.16)), var(--card-background-color, #fff); border-color: #16a34a; }
    .mst.on ha-icon { color: #16a34a; }
    .ib { width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    ha-icon { --mdc-icon-size: 22px; }
    .zone + .zone, .zone + .add { margin-top: 16px; }
    .zhead { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 1rem; }
    .zhead ha-icon { --mdc-icon-size: 22px; color: var(--secondary-text-color, #727272); }
    .zline { font-size: 0.85rem; color: var(--secondary-text-color, #727272); margin: 2px 0 8px; line-height: 1.3; }
    .all { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
    .cnt { flex: 1 1 120px; font-size: 0.92rem; font-weight: 500; }
    .a { min-height: 48px; padding: 0 18px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.92rem; cursor: pointer; }
    .a.go { background: #16a34a; border-color: transparent; color: #fff; }
    .a.off { color: #b91c1c; }
    .a.wide { width: 100%; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(200px, 100%), 1fr)); gap: 10px; }
    .tile { display: flex; align-items: center; gap: 10px; min-height: 64px; padding: 8px 12px; border-radius: 14px; border: 1px solid transparent; background: var(--secondary-background-color, #f2f2f2); color: inherit; cursor: pointer; text-align: left; font: inherit; }
    .tile.on { border-color: rgba(245, 158, 11, 0.7); background: linear-gradient(rgba(245, 158, 11, 0.12), rgba(245, 158, 11, 0.12)), var(--card-background-color, #fff); }
    .tile.bad { opacity: 0.6; cursor: default; }
    .bulb { flex: none; width: 44px; height: 44px; border-radius: 22px; display: inline-flex; align-items: center; justify-content: center; background: rgba(127, 127, 127, 0.2); color: var(--secondary-text-color, #727272); }
    .tile.on .bulb { background: #f59e0b; color: #fff; }
    .tx { display: flex; flex-direction: column; min-width: 0; }
    .n { font-size: 0.98rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .s { font-size: 0.82rem; color: var(--secondary-text-color, #727272); }
  `;
}

// Il nome `luci-natale-card` e l'elenco delle schede li gestisce Home Hubcasale (src/cards.ts).
