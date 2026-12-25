import { LitElement, html, css, svg, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import type { HomeAssistant } from "./types";
import type { ImpiantoSettingsDialog } from "./settings-dialog";
import "./settings-dialog";
import type { ImpiantoInfoDialog } from "./info-dialog";
import "./info-dialog";
import type { DetailGroup, ImpiantoDetailsDialog } from "./details-dialog";
import "./details-dialog";
import type { ImpiantoChartsDialog } from "./charts-dialog";
import { parseNumeric, type Pt, type RawState } from "./charts-logic";
import "./charts-dialog";
import "./rooms-card";
import { DEFAULT_ROOMS, normalizeRooms, roomExists } from "./rooms-logic";
import { HOPPER, ROLLING_DAYS, afterBags, consumptionPerDay, daysLeft, kgAtDepth, remainingKg, rollingPerDay, type ChangeRow } from "./hopper-logic";
import { hopperShape } from "./hopper-svg";
import type { ImpiantoPelletDialog, PelletInfo } from "./pellet-dialog";
import "./pellet-dialog";
import type { ImpiantoPelletChartsDialog } from "./pellet-charts-dialog";
import "./pellet-charts-dialog";
import type { ImpiantoCardDialog } from "./card-dialog";
import "./card-dialog";
import type { ImpiantoConfirmDialog } from "./confirm-dialog";
import "./confirm-dialog";
import { SECTION_KEYS, defaultSections, visibleKeys, type SectionKey, type Sections } from "./sections-logic";
import "./card-editor";
import { DEFAULT_ENTITIES, type PlantEntities } from "./plant-entities";
import { summarize, type SummaryLine } from "./summary-logic";
import { CURVE_CHECK_TIME, CURVE_STEPS, curveNumber, curveSentence, curveSummaryText, curveTileNote, curveView, stepLabel, type CurveView } from "./curve-logic";
import { tintColor } from "./color-logic";
import { CLESS_MASK, CLESS_RENDER } from "./cless-render";
import { ashStatus, DEFAULT_MODEL, minimaStatus, type MinimaStatus, SEASON_LABEL, seasonKey, dhwTodayText, kwhTodayText, trendOf, TREND_WINDOW_MIN, type Trend, fmt, panelColor, panelModel, pelletStatus, showersFromZones, sinceText, stoveLook, stovePumpRunning, heatingPumpRunning, pumpWattsText, stufaButton, stufaKey, STUFA_LABEL, STUFA_MODE_LABEL, tempColor, toNumber, type BoilerModel, type PanelModel, type StoveLook } from "./plant-logic";

const CARD_TAG = "impianto-overview-card";

/** Quello che serve della stufa (risposta di stufa_pellet/info, dal modulo Riscaldamento di Home Hubcasale). */
interface StufaInfoLite {
  title: string;
  entities: Record<string, string>;
  sources: { power_sensor: string; switch: string | null };
}

export { DEFAULT_ENTITIES, type PlantEntities } from "./plant-entities";

/** Un numero oppure l'id di un'entità numerica. */
type NumOrEntity = number | string;

export interface PlantCardConfig {
  type: string;
  title?: string;
  /** false per nascondere il pulsante delle preferenze */
  settings?: boolean;
  /** false per nascondere il pulsante "Stato" */
  summary?: boolean;
  /** false per nascondere il pulsante "Grafici" */
  charts?: boolean;
  /**
   * "classic" (predefinito): accumulo a sinistra, caldaia e termostato a destra.
   * "split" (prova): accumulo piu' piccolo a sinistra, caldaia e stufa a pellet affiancate della stessa larghezza a destra,
   * termostato in basso a tutta larghezza e, nella caldaia, il disegno del serbatoio con il pellet rimasto.
   */
  layout?: "classic" | "split";
  /**
   * Colore proprio della scheda: lo sfondo ne prende una tinta e il bordo lo segue, come un blocco colorato della plancia;
   * i pannelli interni restano come sono. Un nome della tavolozza di Home Assistant ("deep-orange", "blue"…) o un colore CSS.
   */
  color?: string;
  /** false per nascondere il pulsante «Programmazione» della scheda della caldaia; un oggetto passa le opzioni alla scheda della programmazione (prefix, master, status, presets) */
  schedule?: boolean | Record<string, unknown>;
  /**
   * Prova: sintesi della stufa a pellet (modulo Riscaldamento) accanto al termostato, con l'accensione manuale e un
   * pulsante che apre la scheda completa in un popup. `true`, oppure `{ entry_id, title }` se hai più stufe.
   */
  stufa?: boolean | { entry_id?: string; title?: string };
  /**
   * Quali sezioni mostrare (si sceglie dall'editor della scheda): elenco di
   * "boiler", "caldaia", "stufa", "termostato". Se manca, sono tutte visibili.
   */
  show?: SectionKey[];
  /** false per nascondere il termostato ambiente (compare se il modulo Riscaldamento di Home Hubcasale ha un termostato); entry_id se hai più termostati */
  thermostat?: boolean | { entry_id?: string; title?: string };
  /**
   * Scheda «Stanze» (temperatura e umidità) accanto al termostato; false per nasconderla.
   * `rooms`: elenco di { name, temperature, humidity, short?, id? } al posto delle stanze di partenza.
   */
  rooms?: boolean | { title?: string; rooms?: unknown; target_entity?: string };
  entities?: Partial<PlantEntities>;
  model?: {
    /** litri dell'accumulo (predefinito: input_number.boiler_solare_volume) */
    volume?: NumOrEntity;
    /** quota di volume rappresentata dalla sonda alta, in % (o 0..1) */
    top_share?: NumOrEntity;
    /** temperatura dell'acqua di rete, °C */
    mains_temp?: NumOrEntity;
    shower_volume?: NumOrEntity;
    shower_temp?: NumOrEntity;
  };
}

const DEFAULT_MODEL_ENTITIES = {
  volume: "input_number.boiler_solare_volume",
  top_share: "input_number.boiler_solare_peso_alto",
  mains_temp: "input_number.boiler_solare_t_rete",
  zone_min: "input_number.boiler_solare_t_minima_zona",
};

const FLAME_PATH =
  "M0,-100 C10,-70 45,-50 45,-15 C45,12 25,25 0,25 C-25,25 -45,12 -45,-15 C-45,-32 -35,-45 -25,-58 C-22,-40 -12,-32 -6,-34 C-14,-60 -8,-82 0,-100 Z";

const HOPPER_FILL: Record<string, string> = {
  ok: "#15803d",
  riserva: "#d97706",
  vuoto: "#dc2626",
  aperto: "#2563eb",
  nd: "#475569",
};

const LOOK_LABEL: Record<StoveLook, string> = {
  off: "spenta",
  wait: "in attesa",
  start: "accensione",
  work: "in lavoro",
  standby: "stand-by",
  stopping: "spegnimento",
};

export class ImpiantoOverviewCard extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @state() private _config!: PlantCardConfig;
  @state() private _narrow = false;
  /** scheda larga almeno 1150 px (layout split a colonne) */
  @state() private _wide = false;
  private _confirm?: ImpiantoConfirmDialog;
  private _ro?: ResizeObserver;
  private _dialog?: ImpiantoSettingsDialog;
  private _info?: ImpiantoInfoDialog;
  private _charts?: ImpiantoChartsDialog;
  private _details?: ImpiantoDetailsDialog;
  /** che cosa mostra la finestra dei dettagli: «Altri dati» o la curva climatica */
  private _detailsKind: "altri" | "curva" = "altri";
  private _stufaDlg?: ImpiantoCardDialog;
  private _scheduleDlg?: ImpiantoCardDialog;
  private _pelletDlg?: ImpiantoPelletDialog;
  private _pelletChartsDlg?: ImpiantoPelletChartsDialog;
  private _stufaCard?: HTMLElement & { hass: HomeAssistant; setConfig(c: Record<string, unknown>): void };
  private _stufaCardKey = "";
  private _fit = 1;
  private _fitRO?: ResizeObserver;
  private _fitTargets: Element[] = [];
  @state() private _sections: Sections = defaultSections();
  @state() private _stufa: StufaInfoLite | null = null;
  private _stufaLoadedAt = 0;
  private _stufaLoading = false;
  private _thermo?: HTMLElement & { hass: HomeAssistant; setConfig(c: Record<string, unknown>): void };
  private _thermoKey = "";
  private _roomsEl?: HTMLElement & { hass: HomeAssistant; setConfig(c: Record<string, unknown>): void };
  private _roomsKey = "";
  /** passati alcuni secondi dall'avvio: se una scheda collegata non si e' ancora caricata lo si dice (sul tablet non c'e' la console) */
  @state() private _waited = false;
  private _waitTimer?: number;
  private _importTimer?: number;
  /** esito del caricamento diretto dei file delle schede collegate (elemento -> messaggio), mostrato nel segnaposto */
  @state() private _loadInfo: Record<string, string> = {};
  /** storia recente delle sonde del CLESS (per le frecce della tendenza), ricaricata ogni 5 minuti */
  @state() private _trendPts: Record<string, Pt[]> = {};
  private _trendTimer?: number;
  private _trendLoadedAt = 0;
  /** consumo medio degli ultimi 7 giorni (kg al giorno), dalle statistiche del totale stimato; null finche' non c'e' */
  @state() private _pelletRolling: number | null = null;
  private _pelletRollingAt = 0;

  connectedCallback(): void {
    super.connectedCallback();
    // su schermi stretti (telefono) lo schema dell'accumulo ingrandisce le scritte per restare leggibile
    this._ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 1000;
      const narrow = w < 560;
      if (narrow !== this._narrow) this._narrow = narrow;
      const wide = w >= 1150;
      if (wide !== this._wide) this._wide = wide;
    });
    this._ro.observe(this);
    // il termostato arriva da un'altra integrazione: se il suo file si carica dopo la scheda, ridisegna
    this._waitTimer = window.setTimeout(() => (this._waited = true), 4000);
    this._importTimer = window.setTimeout(() => void this._loadLinkedCards(), 1500);
    this._trendTimer = window.setInterval(() => void this._loadTrends(), 5 * 60000);
    void customElements.whenDefined("termostato-card").then(() => this.requestUpdate());
    // la scheda della stufa arriva anch'essa da un'altra integrazione e puo' caricarsi dopo questa: senza questo la stufa
    // restava assente finche' non si ricaricava la pagina
    void customElements.whenDefined("stufa-pellet-card").then(() => this.requestUpdate());
  }

  /** Apre la finestra delle preferenze (si aggiunge alla pagina, non sta dentro la scheda). */
  private _openSettings(): void {
    if (this._dialog) return;
    const d = document.createElement("impianto-settings-dialog") as ImpiantoSettingsDialog;
    d.hass = this.hass;
    d.addEventListener("closed", () => {
      this._dialog = undefined;
    });
    document.body.appendChild(d);
    this._dialog = d;
  }

  /** Le sezioni che questa scheda puo' mostrare (la stufa e il termostato dipendono dalla configurazione). */
  private _availableSections(): SectionKey[] {
    return SECTION_KEYS.filter((k) => (k === "stufa" ? !!this._config.stufa : k === "termostato" ? this._config.thermostat !== false : true));
  }

  /** Sezioni della configurazione limitate a quelle disponibili; ne resta sempre almeno una. */
  private _effectiveSections(): Sections {
    const av = this._availableSections();
    const eff = { ...this._sections };
    for (const k of SECTION_KEYS) if (!av.includes(k)) eff[k] = false;
    if (!visibleKeys(eff).length) eff.boiler = true;
    return eff;
  }

  protected updated(changed: Map<string, unknown>): void {
    // la finestra aperta segue gli stati di Home Assistant (interruttori e numeri si aggiornano subito)
    if (changed.has("hass") && this._dialog) this._dialog.hass = this.hass;
    if (changed.has("hass") && this._info) this._info.lines = this._summaryLines();
    if (changed.has("hass") && this._charts) this._charts.hass = this.hass;
    if (changed.has("hass") && this._details) {
      if (this._detailsKind === "curva") Object.assign(this._details, this._curveDialog());
      else this._details.groups = this._detailGroups();
    }
    if (changed.has("hass") && this._thermo) this._thermo.hass = this.hass;
    if (changed.has("hass") && this._roomsEl) this._roomsEl.hass = this.hass;
    if (changed.has("hass") && this._stufaDlg) this._stufaDlg.hass = this.hass;
    if (changed.has("hass") && this._scheduleDlg) this._scheduleDlg.hass = this.hass;
    if (changed.has("hass") && this._pelletDlg) this._pelletDlg.info = this._pelletInfo();
    if (changed.has("hass") && this._pelletChartsDlg) {
      this._pelletChartsDlg.hass = this.hass;
      this._pelletChartsDlg.perDay = this._pelletPerDay();
    }
    if (this._config?.layout === "split") this._observeFit();
    if (changed.has("hass") && this.hass && this._trendLoadedAt === 0) void this._loadTrends();
    if (changed.has("hass") && this.hass && Date.now() - this._pelletRollingAt > 30 * 60000) void this._loadPelletRolling();
    if (this._config?.stufa && this._sections.stufa && this.hass && !this._stufaLoading && Date.now() - this._stufaLoadedAt > 5 * 60000) void this._loadStufa();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._waitTimer) window.clearTimeout(this._waitTimer);
    if (this._importTimer) window.clearTimeout(this._importTimer);
    if (this._trendTimer) window.clearInterval(this._trendTimer);
    this._dialog?.remove();
    this._dialog = undefined;
    this._info?.remove();
    this._info = undefined;
    this._charts?.remove();
    this._charts = undefined;
    this._details?.remove();
    this._details = undefined;
    this._stufaDlg?.remove();
    this._stufaDlg = undefined;
    this._scheduleDlg?.remove();
    this._scheduleDlg = undefined;
    this._pelletDlg?.remove();
    this._pelletChartsDlg?.remove();
    this._pelletChartsDlg = undefined;
    this._pelletDlg = undefined;
    this._fitRO?.disconnect();
    this._fitTargets = [];
    this._confirm?.remove();
    this._confirm = undefined;
    this._ro?.disconnect();
  }

  /** Finestra di conferma: il comando parte solo se la si conferma (un tocco inavvertito non accende niente). */
  private _ask(heading: string, lines: string[], confirmLabel: string, danger: boolean, onYes: () => void): void {
    if (this._confirm) return;
    const d = document.createElement("impianto-confirm-dialog") as ImpiantoConfirmDialog;
    d.heading = heading;
    d.lines = lines;
    d.confirmLabel = confirmLabel;
    d.danger = danger;
    d.addEventListener("confirmed", onYes);
    d.addEventListener("closed", () => {
      this._confirm = undefined;
    });
    document.body.appendChild(d);
    this._confirm = d;
  }

  /** Ripristino dopo un allarme: chiede conferma, poi lancia lo script che fa azzerare l'allarme alla centralina del locale
   * caldaia (dal 17/12/2026); la centralina riaccende la caldaia quando serve calore, se prima era accesa. */
  private _restore(): void {
    const script = this._e.restore_script;
    this._ask(
      "Ripristinare la caldaia?",
      ["Azzera l'allarme della caldaia. Dopo, la caldaia resta spenta finché serve calore: se prima era accesa la riaccende la centralina del locale caldaia.", "Se l'allarme non è un semplice black-out, controlla prima la caldaia."],
      "Ripristina",
      false,
      () => void this.hass.callService("script", "turn_on", { entity_id: script }),
    );
  }

  setConfig(config: PlantCardConfig): void {
    if (!config || typeof config !== "object") throw new Error("impianto-overview-card: configurazione non valida");
    this._config = config;
    this._sections = defaultSections(config.show);
    // il colore sta sull'elemento della scheda: vale per tutte le disposizioni senza toccare i modelli
    const tint = tintColor(config.color);
    this.toggleAttribute("tinted", tint !== undefined);
    if (tint !== undefined) this.style.setProperty("--ir-tint", tint);
    else this.style.removeProperty("--ir-tint");
  }

  getCardSize(): number {
    return 12;
  }

  static getStubConfig(): PlantCardConfig {
    return { type: `custom:${CARD_TAG}` };
  }

  /** Editor visuale: cosa mostrare, disposizione e stanze si scelgono da «Modifica scheda». */
  static getConfigElement(): HTMLElement {
    return document.createElement("impianto-overview-card-editor");
  }

  // ---- lettura -------------------------------------------------------------

  private get _e(): PlantEntities {
    return { ...DEFAULT_ENTITIES, ...(this._config.entities ?? {}) };
  }

  private _s(id: string | undefined): string | undefined {
    return id ? this.hass.states[id]?.state : undefined;
  }

  private _n(id: string | undefined): number | null {
    if (!id) return null;
    const st = this.hass.states[id];
    if (!st) return null;
    if (id.startsWith("climate.")) return toNumber(String(st.attributes.temperature ?? ""));
    return toNumber(st.state);
  }

  private _val(v: NumOrEntity | undefined, fallbackEntity?: string): number | null {
    if (typeof v === "number") return v;
    if (typeof v === "string") return this._n(v);
    return fallbackEntity ? this._n(fallbackEntity) : null;
  }

  private _model(): BoilerModel {
    const m = this._config.model ?? {};
    const vol = this._val(m.volume, DEFAULT_MODEL_ENTITIES.volume);
    let share = this._val(m.top_share, DEFAULT_MODEL_ENTITIES.top_share);
    if (share !== null && share > 1) share = share / 100;
    return {
      volume: vol ?? DEFAULT_MODEL.volume,
      topShare: share ?? DEFAULT_MODEL.topShare,
      mainsTemp: this._val(m.mains_temp, DEFAULT_MODEL_ENTITIES.mains_temp) ?? DEFAULT_MODEL.mainsTemp,
      showerVolume: this._val(m.shower_volume) ?? DEFAULT_MODEL.showerVolume,
      showerTemp: this._val(m.shower_temp) ?? DEFAULT_MODEL.showerTemp,
      // le docce si contano sopra la temperatura minima della zona (la serpentina non scende sotto)
      coilMin: this._val(undefined, DEFAULT_MODEL_ENTITIES.zone_min) ?? 43,
    };
  }

  private _yes(id: string): boolean | null {
    const s = this._s(id);
    return s === "on" ? true : s === "off" ? false : null;
  }

  // ---- accumulo CLESS (SVG) -------------------------------------------------

  private _renderBoiler() {
    const e = this._e;
    const m = this._model();
    const top = this._n(e.boiler_top);
    const bottom = this._n(e.boiler_bottom);
    // le docce si contano su quattro zone, una per sonda: la doccia raffredda soprattutto le zone basse (b e c)
    const showers = showersFromZones([top, this._n(e.puffer), this._n(e.coil_integ_out), this._n(e.coil_integ_in)], m);
    const solarKw = this._n(e.solar_power);
    const collector = this._n(e.collector_temp);
    const cTop = tempColor(top);
    const cBot = tempColor(bottom);
    const cMid = tempColor(top !== null && bottom !== null ? m.topShare * top + (1 - m.topShare) * bottom : top ?? bottom);
    const collectorOn = this._yes(e.collector_pump) === true;
    const panel = panelModel(
      this._yes(e.collector_pump),
      this._n(e.coil_solar_in),
      collector,
      this._n(e.panel_max),
      this._n(e.panel_max_today),
    );
    const panelFill = panelColor(panel.value);
    const solarIn = this._n(e.coil_solar_in);
    const solarOut = this._n(e.coil_solar_out);
    const integIn = this._n(e.coil_integ_in);
    const integOut = this._n(e.coil_integ_out);
    const consent = this._n(e.consent_probe);
    // layout split a schede larghe: dati a sinistra piu' grandi (la grafica resta com'e')
    const fs = this._config.layout === "split" && this._wide && !this._narrow ? 1.22 : 1;
    const viewBox = this._narrow ? "0 0 640 772" : "0 0 700 772";
    // acqua sanitaria: le sonde sui tubi dicono qualcosa solo mentre l'acqua scorre
    const dhwDraw = this._yes(e.dhw_draw) === true;
    const dhwHot = this._n(e.dhw_hot);
    const dhwCold = this._n(e.dhw_cold);
    const dhwFlow = this._n(e.dhw_flow);
    const dhwKw = this._n(e.dhw_power);
    // la potenza solare sta a destra, sopra S2; S2 e' all'altezza della sonda nel pozzetto d
    const s2y = 614;
    const panIn = "M536 548 H456";
    const panOut = "M456 636 H532";

    return html`
      <svg class=${this._narrow ? "boiler narrow" : "boiler"} viewBox=${viewBox} role="img" aria-label="Accumulo CLESS">
        <!-- tubi -->
        <path d="M186 56 H305 V108" class="pipe cold" />
        <path d="M335 108 V56 H484" class="pipe hot" />
        ${dhwDraw ? svg`<path d="M186 56 H305 V108" class="coilflow" /><path d="M335 108 V56 H484" class="coilflow" />` : nothing}

        <!-- accumulo -->
        ${this._clessSection({
          cTop, cMid, cBot, solarOn: collectorOn, boilerOn: stovePumpRunning(this._s(e.pump)) === true,
          heatingOn: heatingPumpRunning(this._n(e.heating_pump_power), this._yes(e.heat_call) === true),
          heatingPumpW: this._n(e.heating_pump_power),
          heatFlow: this._n(e.heating_flow_temp), heatReturn: this._n(e.heating_return_temp),
          minProbe: consent, rightB: integOut, genProbe: integIn, minPocket: this._pocketOf(e.consent_probe), boilerProbe: this._n(e.puffer),
          minima: minimaStatus(
            { below: this._n(e.consent_below), above: this._n(e.consent_above), state: this._s(e.consent_state) ?? null },
          ), showers,
          solarKw, heatingKw: this._n(e.heating_power), dhwKw: this._n(e.dhw_power),
          dhwDraw: this._yes(e.dhw_draw) === true, dhwKwhToday: this._n(e.dhw_energy_today), dhwLitresToday: this._n(e.dhw_litres_today),
          solarKwhToday: this._n(e.solar_energy_today), heatingKwhToday: this._n(e.heating_energy_today),
        })}

        <!-- sonde -->
        <circle cx="222" cy="168" r="8" class="probe" />
        <polyline points="150,128 184,128 214,168" class="lead" fill="none" />
        <rect x="14" y="96" width="136" height="64" rx="14" class="card hi" />
        <text x="82" y="116" class="t2" font-size=${Math.round(14 * fs)} text-anchor="middle">a-sol${this._trendMark(e.boiler_top)}</text>
        <text x="82" y="148" class="b" font-size=${Math.round(26 * fs)} text-anchor="middle" fill="#ef4444">${fmt(top, 1)} °C</text>

        <circle cx="222" cy="650" r="8" class="probe" />
        <line x1="214" y1="650" x2="150" y2="650" class="lead" />
        <rect x="14" y=${s2y} width="136" height="72" rx="14" class="card lo" />
        <text x="82" y=${s2y + 24} class="t2" font-size=${Math.round(14 * fs)} text-anchor="middle">d-sol${this._trendMark(e.boiler_bottom)}</text>
        <text x="82" y=${s2y + 58} class="b" font-size=${Math.round(27 * fs)} text-anchor="middle" fill="#3b82f6">${fmt(bottom, 1)} °C</text>

        ${this._pufferEnergy(e.puffer_energy)}

        <!-- acqua calda (sonda S. BOILER) e pozzetti del lato riscaldamento -->
        <polyline points="150,214 184,214 214,280" class="lead" fill="none" />
        <circle cx="222" cy="280" r="8" class="probe" />
        <rect x="14" y="170" width="136" height="88" rx="14" class="card eta" />
        <text x="82" y="190" class="t2" font-size=${Math.round(13 * fs)} text-anchor="middle">a-acs${this._trendMark(e.puffer)}</text>
        <text x="82" y="226" class="t1 b" font-size=${Math.round(28 * fs)} text-anchor="middle">${this._n(e.puffer) === null ? "–" : `${fmt(this._n(e.puffer), 1)} °C`}</text>
        <text x="82" y="248" class="t1 b" font-size=${Math.round(13 * fs)} text-anchor="middle">${showers === null ? "(–)" : `≈ ${showers} ${showers === 1 ? "doccia" : "docce"}`}</text>
        ${this._clessProbeLeft("b-sx", this._n(e.puffer_left_b), 400, 304, 200, e.puffer_left_b)}
        ${this._clessProbeLeft("c-sx", this._n(e.puffer_left_c), 429, 338, 180, e.puffer_left_c)}

        <!-- acqua sanitaria: la fredda arriva da sinistra, la calda esce a destra; durante un prelievo, sopra le scritte
             le temperature dei due tubi e, sotto, la portata e la potenza -->
        <g class="dhwin">
          <path d="M168 44 C174 52 177 56 177 60 A9 9 0 0 1 159 60 C159 56 162 52 168 44 Z" fill="#3b82f6" />
          ${dhwDraw && dhwCold !== null ? svg`<text x="146" y="28" class="b s15" text-anchor="end" fill="#3b82f6">${fmt(dhwCold, 1)} °C</text>` : nothing}
          <text x="146" y="46" class="b s14" text-anchor="end" fill="#3b82f6">Acqua fredda</text>
          <text x="146" y="62" class="t2 s13" text-anchor="end">dalla rete</text>
          ${dhwDraw && dhwFlow !== null ? svg`<text x="146" y="80" class="t1 b s13" text-anchor="end">${fmt(dhwFlow, 1)} L/min</text>` : nothing}
        </g>
        <g class="dhwout">
          <path d="M490 56 H506 Q514 56 514 64 V68" fill="none" stroke="#ef4444" stroke-width="6" stroke-linecap="round" />
          <path d="M500 52 V44 M494 44 H506" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round" />
          ${dhwDraw ? svg`<path d="M514 73 C516 76 517 77.5 517 79 A3 3 0 0 1 511 79 C511 77.5 512 76 514 73 Z" fill="#ef4444" />` : nothing}
          ${dhwDraw && dhwHot !== null ? svg`<text x="528" y="28" class="b s15" fill="#ef4444">${fmt(dhwHot, 1)} °C</text>` : nothing}
          <text x="528" y="46" class="b s14" fill="#ef4444">Acqua calda</text>
          <text x="528" y="62" class="t2 s13">verso utenze</text>
          ${dhwDraw && dhwKw !== null ? svg`<text x="528" y="80" class="t1 b s13">${fmt(dhwKw, 1)} kW</text>` : nothing}
        </g>

        <!-- pannello solare e circuito del collettore -->
        <g class="pannello">
          <path d=${panIn} class="pipe hot thin" />
          <path d=${panOut} class="pipe cold thin" />
          ${collectorOn ? svg`<path d=${panIn} class="coilflow" /><path d=${panOut} class="coilflow" />` : nothing}
          <text x="462" y="540" class="tv">${solarIn !== null ? `${fmt(solarIn, 1)} °C` : ""}</text>
          <text x="462" y="656" class="tv">${solarOut !== null ? `${fmt(solarOut, 1)} °C` : ""}</text>
          <g transform="translate(0 0)">${this._panelShape(panel, panelFill)}</g>
        </g>
      </svg>
    `;
  }

  /**
   * Percorso lungo le spire della serpentina (elica vista di lato, coordinate del render): parte a destra in alto
   * e gira verso sinistra passando davanti, poi dietro. `front` = solo i tratti davanti, altrimenti solo quelli dietro.
   */
  private _coilPath(cx: number, r: number, ry: number, y0: number, pitch: number, turns: number, front: boolean): string {
    const parts: string[] = [];
    const n = 24;
    for (let k = 0; k < turns; k++) {
      for (let half = 0; half < 2; half++) {
        if ((half === 0) !== front) continue;
        const pts: string[] = [];
        for (let i = 0; i <= n; i++) {
          const t = (k + (half * 0.5 + (i / n) * 0.5)) * 2 * Math.PI;
          const x = cx + r * Math.cos(t);
          const y = y0 + (t / (2 * Math.PI)) * pitch + ry * Math.sin(t);
          pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
        }
        parts.push(pts.join(" "));
      }
    }
    return parts.join(" ");
  }

  /**
   * Il CLESS in sezione: un render fisso come sfondo e, sopra, un SVG che lo colora con le temperature delle sonde
   * e anima i flussi. Le coordinate del gruppo sono quelle del render (730 x 1710), poi ridotte nel disegno.
   */
  private _clessSection(o: {
    cTop: string;
    cMid: string;
    cBot: string;
    solarOn: boolean;
    boilerOn: boolean;
    /** la pompa del riscaldamento gira (dai suoi watt; senza misura, il termostato ambiente chiama calore) */
    heatingOn: boolean;
    /** watt assorbiti dalla pompa del riscaldamento, scritti sopra il suo disegno (null = niente scritta) */
    heatingPumpW: number | null;
    /** temperature dei tubi dei termosifoni (sonde della centralina), scritte accanto alla mandata e al ritorno */
    heatFlow: number | null;
    heatReturn: number | null;
    /** sonda del consenso della pompa (riquadro «Minima») e sonda nel pozzetto c-dx */
    minProbe: number | null;
    /** sonda nel pozzetto b di destra (b-dx) e nome del pozzetto della sonda del consenso */
    rightB: number | null;
    minPocket: string | null;
    genProbe: number | null;
    boilerProbe: number | null;
    /** riga del riquadro «Minima» (blocco della centralina o del termostato) */
    minima: MinimaStatus;
    /** stima delle docce disponibili */
    showers: number | null;
    /** potenza entrata dal solare e potenza ceduta ai termosifoni (kW) */
    solarKw: number | null;
    heatingKw: number | null;
    dhwKw: number | null;
    /** prelievo di acqua calda in corso, e acqua calda di oggi (kWh, litri) da mostrare quando non c'e' prelievo */
    dhwDraw: boolean;
    dhwKwhToday: number | null;
    dhwLitresToday: number | null;
    /** energia di oggi del solare e dei termosifoni (kWh), da mostrare quando sono fermi */
    solarKwhToday: number | null;
    heatingKwhToday: number | null;
  }) {
    const water = "M195 112 H477 A95 95 0 0 1 572 207 V1395 A95 95 0 0 1 477 1490 H195 A95 95 0 0 1 100 1395 V207 A95 95 0 0 1 195 112 Z";
    const silhouette =
      "M25 110 Q25 20 130 20 H540 Q645 20 645 110 V1470 Q645 1495 600 1502 V1640 Q600 1662 560 1662 H110 Q70 1662 70 1640 V1502 Q25 1495 25 1470 Z";
    const stubs = "M640 146 h36 v46 h-36 Z M640 372 h36 v26 h-36 Z M640 590 h36 v45 h-36 Z M640 700 h36 v200 h-36 Z";
    const minTxt = o.minProbe === null ? "–" : `${fmt(o.minProbe, 1)} °C`;
    const tooCold = o.minima.waiting;
    const tag = tooCold ? "#f59e0b" : "#22c55e";
    // se la sonda del consenso e' in un pozzetto di sinistra, il riquadro «Minima» prende il posto del suo richiamo:
    // la riga parte dal riquadro e arriva al puntino del pozzetto
    const leftDotY = o.minPocket === "b-sx" ? 400 : o.minPocket === "c-sx" ? 429 : null;
    return svg`
      <g transform="translate(190.3 100) scale(0.387)">
        <defs>
          <clipPath id="clessSil"><path d=${silhouette} /><path d=${stubs} /></clipPath>
          <clipPath id="clessWater"><path d=${water} /></clipPath>
          <clipPath id="clessSides"><rect x="100" y="1080" width="130" height="380" /><rect x="440" y="1080" width="132" height="380" /></clipPath>
          <mask id="clessMask" maskUnits="userSpaceOnUse" x="0" y="0" width="730" height="1710">
            <image href=${CLESS_MASK} x="0" y="0" width="730" height="1710" />
          </mask>
          <linearGradient id="clessTint" gradientUnits="userSpaceOnUse" x1="0" y1="112" x2="0" y2="1490">
            <stop offset="0" stop-color=${o.cTop} />
            <stop offset="0.43" stop-color=${o.cTop} />
            <stop offset="0.52" stop-color=${o.cMid} />
            <stop offset="0.65" stop-color=${o.cMid} />
            <stop offset="0.70" stop-color=${o.cBot} />
            <stop offset="1" stop-color=${o.cBot} />
          </linearGradient>
        </defs>
        <image href=${CLESS_RENDER} x="0" y="0" width="730" height="1710" clip-path="url(#clessSil)" />
        <rect x="100" y="112" width="472" height="1378" fill="url(#clessTint)" class="clesstint" clip-path="url(#clessWater)" mask="url(#clessMask)" />
        ${o.solarOn
          ? svg`<path d=${this._coilPath(335, 200, 35, 1150, 40, 6, true)} class="clessflow" />
              <path d=${this._coilPath(335, 200, 35, 1150, 40, 6, false)} class="clessflow" clip-path="url(#clessSides)" />`
          : nothing}
      </g>

      <!-- attacchi del solare: mandata dal pannello in alto sulla serpentina, ritorno in basso -->
      <rect x="436" y="542" width="20" height="12" rx="2" class="stub" />
      <rect x="436" y="630" width="20" height="12" rx="2" class="stub" />

      <!-- acqua sanitaria: i due tubi escono dalla flangia in alto -->
      <rect x="298" y="98" width="14" height="12" rx="2" class="stub" />
      <rect x="328" y="98" width="14" height="12" rx="2" class="stub" />

      <!-- attacchi della caldaia, a destra: mandata (entra) e ritorno (esce); il tratteggio segue il verso dell'acqua: la mandata va dalla caldaia verso l'accumulo -->
      <path d="M456 396 H572" class="pipe hot thin" />
      <path d="M456 426 H572" class="pipe cold thin" />
      <polygon points="486,389 470,396 486,403" fill="#ef4444" />
      <polygon points="470,419 486,426 470,433" fill="#3b82f6" />
      ${o.boilerOn
        ? svg`<path d="M572 396 H456" class="coilflow" /><path d="M456 426 H572" class="coilflow" />`
        : nothing}
      <text x="580" y="416" class="b" font-size="14" fill="#fb923c">Caldaia</text>
      ${this._config.summary === false
        ? nothing
        : svg`<g class="btn info" role="button" tabindex="0" aria-label="Stato dell'impianto" @click=${() => this._openInfo()}
            @keydown=${(ev: KeyboardEvent) => (ev.key === "Enter" || ev.key === " ") && this._openInfo()}>
            <rect x="491" y="88" width="66" height="62" rx="14" class="infobg" />
            <circle cx="505" cy="119" r="7" class="infoc" />
            <text x="505" y="122.5" class="b" font-size="10" text-anchor="middle">i</text>
            <text x="516" y="124" class="b" font-size="12">Stato</text>
          </g>`}
      ${this._config.charts === false
        ? nothing
        : svg`<g class="btn info" role="button" tabindex="0" aria-label="Grafici" @click=${() => this._openCharts()}
            @keydown=${(ev: KeyboardEvent) => (ev.key === "Enter" || ev.key === " ") && this._openCharts()}>
            <rect x="561" y="88" width="66" height="62" rx="14" class="infobg" />
            <polyline points="567,125 572,116 576,121 582,111" class="infoc" />
            <text x="585" y="124" class="b" font-size="11">Grafici</text>
          </g>`}

      <!-- potenze: solare (entra nell'accumulo), riscaldamento (esce verso i termosifoni) e acqua calda (esce dalla serpentina sanitaria) -->
      ${this._kwOrTodayBox(156, "Solare", o.solarKw, o.solarKwhToday, "#22c55e", "sun")}
      ${this._kwOrTodayBox(200, "Riscaldamento", o.heatingKw, o.heatingKwhToday, "#ef4444", "hi")}
      ${this._dhwBox(244, o)}

      <!-- compensatore: le sonde dei pozzetti b e c (quelle che mancano non compaiono) -->
      ${this._clessProbe("b-dx", o.rightB, 400, 304, 441, this._e.coil_integ_out)}
      ${this._clessProbe("c-dx", o.genProbe, 429, 338, 461, this._e.coil_integ_in)}

      <!-- impianto di riscaldamento, a sinistra: la pompa spinge l'acqua nella mandata (esce), il ritorno entra -->
      <rect x="188" y="390" width="16" height="12" rx="2" class="stub" />
      <rect x="188" y="420" width="16" height="12" rx="2" class="stub" />
      <path d="M188 396 H64" class="pipe hot thin" />
      <path d="M64 426 H188" class="pipe cold thin" />
      ${o.heatingOn
        ? svg`<path d="M188 396 H64" class="coilflow" /><path d="M64 426 H188" class="coilflow" />`
        : nothing}
      <polygon points="112,389 96,396 112,403" fill="#ef4444" />
      <polygon points="104,419 120,426 104,433" fill="#3b82f6" />
      ${this._pumpIcon(152, 396, 11, o.heatingOn)}
      ${pumpWattsText(o.heatingPumpW) === null ? nothing : svg`<text x="152" y="379" class=${o.heatingOn ? "t1 b" : "t2"} font-size="13" text-anchor="middle">${pumpWattsText(o.heatingPumpW)}</text>`}
      ${o.heatFlow === null ? nothing : svg`<text x="96" y="383" class="b" font-size="13" text-anchor="middle" fill="#f87171">${fmt(o.heatFlow, 1)} °C</text>`}
      ${o.heatReturn === null ? nothing : svg`<text x="112" y="449" class="b" font-size="13" text-anchor="middle" fill="#60a5fa">${fmt(o.heatReturn, 1)} °C</text>`}
      <g class="radiator">
        <rect x="22" y="380" width="42" height="62" rx="7" class="radbody" />
        ${[32, 41, 50, 59].map((x) => svg`<line x1=${x} y1="386" x2=${x} y2="436" class="radfin" />`)}
      </g>
      <text x="43" y="370" class="t1 b" font-size="14" text-anchor="middle">Impianto</text>
      <!-- consenso del riscaldamento: la sonda del consenso (consent_probe) deve superare la soglia perche' la pompa parta -->
      ${leftDotY === null
        ? nothing
        : svg`<polyline points="150,472 232,472 275,${leftDotY}" class="lead" fill="none" stroke="#cbd5e1" />
              <circle cx="275" cy=${leftDotY} r="6" class="probe" />`}
      <rect x="14" y="456" width="136" height="84" rx="14" class="card eta" />
      <text x="82" y="476" class="t2" font-size="13" text-anchor="middle">${o.minPocket ? `Minima (${o.minPocket})` : "Minima"}${this._trendMark(this._e.consent_probe)}</text>
      <text x="82" y="506" class="t1 b" font-size="24" text-anchor="middle">${minTxt}</text>
      <text x="82" y="529" class="b" font-size="13" text-anchor="middle" fill=${tag}>${o.minima.text}</text>
    `;
  }

  /** Il nome del pozzetto (b-sx, c-sx, b-dx, c-dx) in cui sta l'entita', se e' una di quelle dei pozzetti. */
  private _pocketOf(id: string | undefined): string | null {
    if (!id) return null;
    const e = this._e;
    const pockets: [string, string][] = [[e.puffer_left_b, "b-sx"], [e.puffer_left_c, "c-sx"], [e.coil_integ_out, "b-dx"], [e.coil_integ_in, "c-dx"]];
    return pockets.find(([ent]) => ent === id)?.[1] ?? null;
  }

  /** Le sonde che hanno la freccia della tendenza: quelle del CLESS e il collettore solare. */
  private _trendIds(): string[] {
    const e = this._e;
    const ids = [e.boiler_top, e.boiler_bottom, e.puffer, e.puffer_left_b, e.puffer_left_c, e.coil_integ_out, e.coil_integ_in, e.consent_probe, e.puffer_energy, e.collector_temp];
    return [...new Set(ids)].filter((id): id is string => !!id && this.hass?.states[id] !== undefined);
  }

  /** Carica gli ultimi minuti di storia delle sonde, per la tendenza. */
  private async _loadTrends(): Promise<void> {
    if (!this.hass) return;
    this._trendLoadedAt = Date.now();
    const ids = this._trendIds();
    if (!ids.length) return;
    const now = Date.now();
    try {
      const cw = this.hass.callWS as unknown as (m: Record<string, unknown>) => Promise<Record<string, RawState[]>>;
      const raw = await cw.call(this.hass, {
        type: "history/history_during_period",
        start_time: new Date(now - (TREND_WINDOW_MIN + 5) * 60000).toISOString(),
        end_time: new Date(now).toISOString(),
        entity_ids: ids,
        include_start_time_state: true,
        significant_changes_only: false,
        minimal_response: true,
        no_attributes: true,
      });
      const out: Record<string, Pt[]> = {};
      for (const id of ids) out[id] = parseNumeric(raw[id]);
      this._trendPts = out;
    } catch {
      // senza storia niente frecce: la scheda funziona lo stesso
    }
  }

  /** Freccia della tendenza dopo il nome di una sonda (▲ sale, ▼ scende, = stabile, niente se non si sa). */
  private _trendMark(id: string | undefined) {
    if (!id) return nothing;
    const t: Trend = trendOf(this._trendPts[id] ?? [], Date.now(), this._n(id));
    if (!t) return nothing;
    if (t === "flat") return svg`<tspan class="trend flat" dx="4">=</tspan>`;
    return svg`<tspan class="trend" fill=${t === "up" ? "#ef4444" : "#3b82f6"} dx="4">${t === "up" ? "▲" : "▼"}</tspan>`;
  }

  /** Riquadro di una potenza (kW) nella colonna di destra, alto 40, in cima a `y`. */
  private _kwBox(y: number, label: string, kw: number | null, color: string, cls: string) {
    return svg`
      <rect x="491" y=${y} width="136" height="40" rx="14" class="card ${cls}" />
      <text x="505" y=${y + 16} class="t2" font-size="12">${label}</text>
      <text x="613" y=${y + 34} class="b" font-size="18" text-anchor="end" fill=${color}>${kw === null ? "–" : `${fmt(kw, 1)} kW`}</text>`;
  }

  /**
   * Riquadro di una potenza che, quando e' ferma (0 kW), mostra al suo posto l'energia di oggi: «Solare oggi · 3,2 kWh».
   * Senza il contatore di oggi resta la potenza.
   */
  private _kwOrTodayBox(y: number, label: string, kw: number | null, kwhToday: number | null, color: string, cls: string) {
    const today = kwhTodayText(kw, kwhToday);
    if (today === null) return this._kwBox(y, label, kw, color, cls);
    return svg`
      <rect x="491" y=${y} width="136" height="40" rx="14" class="card ${cls}" />
      <text x="505" y=${y + 16} class="t2" font-size="12">${label} oggi</text>
      <text x="613" y=${y + 34} class="b" font-size="15" text-anchor="end" fill=${color}>${today}</text>`;
  }

  /**
   * Riquadro dell'acqua calda: durante un prelievo la potenza (kW); altrimenti, al posto di uno 0, quanta acqua calda
   * si e' usata oggi (litri e kWh). Senza i contatori di oggi resta la potenza.
   */
  private _dhwBox(y: number, o: { dhwKw: number | null; dhwDraw: boolean; dhwKwhToday: number | null; dhwLitresToday: number | null }) {
    const today = dhwTodayText(o.dhwKwhToday, o.dhwLitresToday);
    if (o.dhwDraw || (o.dhwKw !== null && o.dhwKw > 0) || today === null) return this._kwBox(y, "Acqua calda", o.dhwKw, "#f59e0b", "eta");
    return svg`
      <rect x="491" y=${y} width="136" height="40" rx="14" class="card eta" />
      <text x="505" y=${y + 16} class="t2" font-size="12">Acqua calda oggi</text>
      <text x="613" y=${y + 34} class="b" font-size="15" text-anchor="end" fill="#f59e0b">${today}</text>`;
  }

  /**
   * Richiamo di una sonda nel compensatore del CLESS: puntino a un quarto della larghezza dal lato destro, all'altezza `y`, riga spezzata
   * (un tratto inclinato fino a `bendX`, poi dritto) ed etichetta fuori dall'accumulo, a destra, all'altezza `boxY`.
   */
  private _clessProbe(name: string, value: number | null, y: number, boxY: number, bendX: number, id?: string) {
    if (value === null) return nothing;
    return svg`
      <polyline points="366,${y} ${bendX},${boxY} 491,${boxY}" class="lead" fill="none" stroke="#cbd5e1" />
      <circle cx="366" cy=${y} r="6" class="probe" />
      <rect x="491" y=${boxY - 14} width="136" height="28" rx="14" class="card eta" />
      <text x="507" y=${boxY + 5} class="t2 b" font-size="13">${name}${this._trendMark(id)}</text>
      <text x="613" y=${boxY + 6} class="t1 b" font-size="17" text-anchor="end">${fmt(value, 1)} °C</text>`;
  }

  /**
   * Richiamo di un pozzetto del compensatore sul lato sinistro (riscaldamento): riquadro nella colonna di sinistra
   * all'altezza `boxY`, riga dritta fino a `bendX` e poi inclinata fino al puntino. Senza entita' non compare; con l'entita' senza valore resta il trattino.
   */
  /** Riquadro «Energia utile» sotto «Minima»: il calore nel puffer che i termosifoni possono ancora usare (kWh). */
  private _pufferEnergy(id: string) {
    if (!id || this.hass?.states[id] === undefined) return nothing;
    const kwh = this._n(id);
    return svg`
      <rect x="14" y="548" width="136" height="58" rx="14" class="card eta" />
      <text x="82" y="567" class="t2" font-size="13" text-anchor="middle">Energia utile${this._trendMark(id)}</text>
      <text x="82" y="595" class="t1 b" font-size="21" text-anchor="middle">${kwh === null ? "–" : `${fmt(kwh, kwh < 10 ? 2 : 1)} kWh`}</text>`;
  }

  private _clessProbeLeft(name: string, value: number | null, y: number, boxY: number, bendX: number, id?: string) {
    if (!id || this.hass?.states[id] === undefined) return nothing;
    // la sonda del consenso ha gia' il riquadro «Minima», collegato allo stesso puntino: niente doppione
    if (id === this._e.consent_probe) return nothing;
    return svg`
      <polyline points="150,${boxY} ${bendX},${boxY} 275,${y}" class="lead" fill="none" stroke="#cbd5e1" />
      <circle cx="275" cy=${y} r="6" class="probe" />
      <rect x="14" y=${boxY - 14} width="136" height="28" rx="14" class="card eta" />
      <text x="30" y=${boxY + 5} class="t2 b" font-size="13">${name}${this._trendMark(id)}</text>
      <text x="136" y=${boxY + 6} class="t1 b" font-size="17" text-anchor="end">${value === null ? "–" : `${fmt(value, 1)} °C`}</text>`;
  }

  /** La sagoma del pannello solare accanto al CLESS (anche su telefono): titolo, temperatura del collettore, pannello ridotto, massime. */
  private _panelShape(panel: PanelModel, fill: string) {
    const body = svg`
      <polygon points="616,462 692,462 676,568 592,568" fill=${fill} class="outline panelbody" />
      <g class="panelgrid">
        <line x1="641" y1="462" x2="634" y2="568" /><line x1="667" y1="462" x2="655" y2="568" />
        <line x1="604" y1="515" x2="684" y2="515" /><line x1="610" y1="541" x2="680" y2="541" /><line x1="610" y1="489" x2="688" y2="489" />
      </g>
      <polygon points="616,462 640,462 612,568 592,568" fill="#fff" opacity="0.16" />
      <line x1="618" y1="568" x2="612" y2="586" class="panelleg" /><line x1="666" y1="568" x2="672" y2="586" class="panelleg" />`;
    return svg`
      <text x="560" y="474" class="t1 b s15" text-anchor="middle">Pannello solare${this._trendMark(this._e.collector_temp)}</text>
      <text x="560" y="502" class="t1 b" font-size="24" text-anchor="middle">${panel.value === null ? "–" : `${fmt(panel.value, 1)} °C`}</text>
      <text x="560" y="519" class="t2 s13" text-anchor="middle">${panel.caption}</text>
      <g transform="translate(560 582) scale(0.78) translate(-642 -524)">${body}</g>
      ${panel.maxPredicted !== null
        ? svg`<text x="560" y="676" class="b s13" text-anchor="middle" fill="#f59e0b">max prevista ${fmt(panel.maxPredicted, 0)} °C</text>`
        : nothing}
      ${panel.maxToday !== null
        ? svg`<text x="560" y="694" class="t2 s13" text-anchor="middle">raggiunta oggi ${fmt(panel.maxToday, 0)} °C</text>`
        : nothing}`;
  }

  // ---- caldaia -----------------------------------------------------------

  private _flame(cx: number, cy: number, k: number, opacity = 1) {
    return svg`<g transform="translate(${cx},${cy}) scale(${k})" opacity=${opacity}>
      <path d=${FLAME_PATH} fill="url(#fiamma)" />
      <path d=${FLAME_PATH} fill="#fde047" transform="translate(0,6) scale(0.52)" />
    </g>`;
  }

  /**
   * Circolatore della caldaia: un girante a tre palette dentro un cerchio. In marcia e' verde e gira; fermo e' grigio e
   * sbiadito (cosi' si vede sempre dove sta); con il sensore che non risponde non compare.
   */
  private _pumpIcon(cx: number, cy: number, r: number, running: boolean | null) {
    if (running === null) return nothing;
    const vane = (a: number) => svg`<path d="M0,0 Q${r * 0.55},${-r * 0.1} ${r * 0.78},${-r * 0.72}" transform="rotate(${a})" />`;
    return svg`<g class=${running ? "pump on" : "pump"} transform="translate(${cx},${cy})">
      <title>${running ? "Circolatore acceso" : "Circolatore fermo"}</title>
      <circle class="pumpring" r=${r} />
      <g class="pumprotor">${vane(0)}${vane(120)}${vane(240)}</g>
      <circle class="pumphub" r="1.4" />
    </g>`;
  }

  private _renderStoveImage(look: StoveLook, pellet: ReturnType<typeof pelletStatus>, pump: boolean | null = null) {
    const flame =
      look === "work"
        ? this._flame(90, 168, 1.0)
        : look === "start"
          ? this._flame(90, 168, 0.4)
          : look === "stopping"
            ? this._flame(90, 168, 0.22, 0.55)
            : nothing;
    const glow = look === "work" ? 0.55 : look === "start" ? 0.3 : 0;
    return html`
      <svg class="stoveimg ${look}" viewBox="0 0 180 250" role="img" aria-label="Caldaia a pellet">
        <defs>
          <linearGradient id="fiamma" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stop-color="#f59e0b" /><stop offset="0.55" stop-color="#f97316" /><stop offset="1" stop-color="#dc2626" />
          </linearGradient>
          <linearGradient id="vetro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#05080f" /><stop offset="1" stop-color="#1e293b" /></linearGradient>
          <radialGradient id="bagliore" cx="0.5" cy="0.85" r="0.6">
            <stop offset="0" stop-color="#f97316" stop-opacity=${glow} /><stop offset="1" stop-color="#f97316" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect x="20" y="4" width="140" height="26" rx="6" fill=${HOPPER_FILL[pellet.key]} />
        <text x="90" y="22" font-size="12" font-weight="700" text-anchor="middle" fill="#ffffff">${pellet.key === "nd" ? "pellet" : `pellet ${pellet.label.toLowerCase()}`}</text>
        <rect x="0" y="30" width="180" height="214" rx="16" fill="#1f2937" stroke="#64748b" stroke-width="2" />
        <rect x="20" y="52" width="140" height="130" rx="12" fill="url(#vetro)" stroke="#94a3b8" stroke-width="3" />
        <rect x="20" y="52" width="140" height="130" rx="12" fill="url(#bagliore)" />
        <g class="flicker">${flame}</g>
        <rect x="20" y="190" width="140" height="8" rx="4" fill="#374151" />
        <circle cx="22" cy="222" r="5" fill="#64748b" /><circle cx="42" cy="222" r="5" fill="#64748b" />
        ${this._pumpIcon(152, 220, 8, pump)}
      </svg>
    `;
  }

  private _tile(label: string, value: string, color?: string) {
    return html`<div class="tile"><span class="tl">${label}</span><span class="tv" style=${color ? `color:${color}` : ""}>${value}</span></div>`;
  }

  /** Lo stato della curva climatica del set puffer (interruttore assente = curva non installata). */
  private _curve(): CurveView {
    const e = this._e;
    const sw = e.curve_switch && this.hass.states[e.curve_switch] ? this._yes(e.curve_switch) : null;
    const n = (id?: string) => (id ? this._n(id) : null);
    return curveView({ on: sw, calc: n(e.curve_calc), min: n(e.curve_min), mean: n(e.curve_mean), wind: n(e.curve_wind), current: this._n(e.set_puffer) });
  }

  /** Il Set puffer: con la curva installata si tocca per aprirne la finestra; con la curva accesa lo dice sotto il valore. */
  private _setPufferTile() {
    const value = `${fmt(this._n(this._e.set_puffer), 0)} °C`;
    const c = this._curve();
    if (!c.present) return this._tile("Set puffer", value);
    const note = curveTileNote(c);
    return html`<button class="tile tilebtn" @click=${() => this._openCurve()} aria-label="Set puffer e curva climatica">
      <span class="tl">Set puffer ▸</span><span class="tv">${value}</span>${note ? html`<span class="tsub">${note}</span>` : nothing}
    </button>`;
  }

  /** Gruppi e frasi della finestra della curva climatica. */
  private _curveDialog(): { heading: string; notes: string[]; groups: DetailGroup[] } {
    const e = this._e;
    const c = this._curve();
    const cur = this._n(e.set_puffer);
    const t = (id?: string, unit = "°C") => {
      const v = id ? this._n(id) : null;
      return v === null ? "–" : `${curveNumber(v)} ${unit}`;
    };
    const changed = this.hass.states[e.set_puffer]?.last_changed;
    const when = changed ? new Date(changed).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "–";
    return {
      heading: "Curva climatica del set puffer",
      notes: [
        curveSentence(c, cur),
        `Ogni giorno alle ${CURVE_CHECK_TIME} la curva sceglie il set puffer dalla temperatura di calcolo: la via di mezzo tra la minima e la media delle ultime 24 ore della stazione sul tetto, meno fino a 3 °C se c'è stato vento (oltre 10 km/h di media). Vicino a un confine il set non cambia per pochi decimi (margine di 1 °C) e la caldaia riceve al massimo una scrittura al giorno.`,
      ],
      groups: [
        {
          title: "Ultime 24 ore (stazione sul tetto)", cols: 2,
          tiles: [
            { label: "Minima", value: t(e.curve_min) },
            { label: "Media", value: t(e.curve_mean) },
            { label: "Vento medio", value: t(e.curve_wind, "km/h") },
            { label: "Temperatura di calcolo", value: t(e.curve_calc), color: "#f59e0b" },
          ],
        },
        {
          title: "Gradini della curva", cols: 2,
          tiles: CURVE_STEPS.map((st, i) => ({ label: stepLabel(i), value: `set ${st.set} °C`, active: c.step === i })),
        },
        {
          title: "Adesso", cols: 2,
          tiles: [
            { label: "Curva", value: c.on ? "accesa" : "spenta", color: c.on ? "#22c55e" : undefined },
            { label: "Set puffer", value: `${fmt(cur, 0)} °C` },
            { label: "Sceglierebbe", value: c.choice === null ? "–" : `${c.choice} °C`, color: c.differs ? "#f59e0b" : undefined },
            { label: "Set cambiato il", value: when },
          ],
        },
      ],
    };
  }

  /** Apre la finestra della curva climatica (la stessa finestra di «Altri dati», con altri contenuti). */
  private _openCurve(): void {
    if (this._details) return;
    const d = document.createElement("impianto-details-dialog") as ImpiantoDetailsDialog;
    Object.assign(d, this._curveDialog());
    d.addEventListener("closed", () => {
      this._details = undefined;
    });
    this._detailsKind = "curva";
    document.body.appendChild(d);
    this._details = d;
  }

  private _chip(label: string, v: boolean | null) {
    return html`<div class="chip ${v ? "yes" : ""}"><span>${label}</span><b>${v === null ? "–" : v ? "SÌ" : "NO"}</b></div>`;
  }

  /** Stagione impostata sulla caldaia («Estate»/«Inverno»); non compare se il sensore non c'è. */
  private _seasonChip() {
    const id = this._e.season;
    if (!id || !this.hass.states[id]) return nothing;
    const key = seasonKey(this._s(id));
    return html`<div class="chip season ${key ?? ""}"><span>Stagione</span><b>${key ? SEASON_LABEL[key] : "–"}</b></div>`;
  }

  private _renderStove() {
    const e = this._e;
    const stateRaw = this._s(e.stove_state);
    const look = stoveLook(stateRaw);
    const changed = this.hass.states[e.stove_state]?.last_changed;
    const since = changed ? new Date(changed).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }) : null;
    const alarmRaw = (this._s(e.alarm) ?? "").trim();
    const noAlarm = alarmRaw === "" || /^[_\-\s0]+$/.test(alarmRaw) || alarmRaw.toLowerCase() === "unknown";
    // dopo un allarme: pulsante che azzera l'allarme e rimette tutto com'era (solo se interruttore e script esistono)
    const restore = this._yes(e.restore_pending) && !!this.hass.states[e.restore_script];
    const work = this._n(e.work_hours_today);
    const pellet = pelletStatus(this._yes(e.pellet_reserve), this._yes(e.pellet_empty), this._yes(e.pellet_open));
    // layout split con il conteggio del pellet: stato e acqua nella figura, ultimo cambio in alto, pellet sul serbatoio
    const inline = this._config.layout === "split" && this._pelletEnabled();

    return html`
      <section class="stove">
        <div class="shead">
          <h3>Caldaia a pellet (Polygon)</h3>
          ${this._config.schedule === false && this._config.settings === false
            ? nothing
            : html`<div class="hbtns">
                ${this._config.schedule === false
                  ? nothing
                  : html`<button class="progbtn" @click=${() => this._openSchedule()} aria-label="Programmazione settimanale della caldaia">
                      <ha-icon icon="mdi:calendar-clock"></ha-icon><span>Programma</span>
                    </button>`}
                ${this._config.settings === false
                  ? nothing
                  : html`<button class="gearbtn" title="Preferenze impianto" aria-label="Preferenze impianto" @click=${() => this._openSettings()}>
                      <ha-icon icon="mdi:cog-outline"></ha-icon>
                    </button>`}
              </div>`}
        </div>
        <div class=${inline ? "top figure" : "top"}>
          ${inline
            ? this._renderPolygonFigure(look, pellet, { state: stateRaw ?? "–", water: this._n(e.stove_water), since, pump: stovePumpRunning(this._s(e.pump)) })
            : html`${this._renderStoveImage(look, pellet, stovePumpRunning(this._s(e.pump)))}
                <div class="statecard">
                  <span class="scp"><span class="tl">Stato caldaia</span><span class="statepill ${look}">${stateRaw ?? "–"}</span></span>
                  <span class="scp"><span class="tl">Acqua caldaia</span><span class="water">${fmt(this._n(e.stove_water), 1)}<small> °C</small></span></span>
                  <span class="scp"><span class="tl">Ultimo cambio stato</span><span class="since">${since ? `alle ${since}` : "–"}</span></span>
                  <span class="scp"><span class="tl">Pellet</span><span class="pelletpill ${pellet.key}">${pellet.label}</span></span>
                </div>`}
        </div>
        ${noAlarm && !restore
          ? nothing
          : html`<div class="alarmbar" role="alert">
              <b>${noAlarm ? "Dopo l'allarme" : "Allarme"}</b><span>${noAlarm ? "caldaia da ripristinare" : alarmRaw}</span>
              ${restore
                ? html`<button class="restorebtn" @click=${() => this._restore()}><ha-icon icon="mdi:restore-alert"></ha-icon><span>Ripristina</span></button>`
                : nothing}
            </div>`}
        ${this._ashBar()}
        <div class="tiles">
          ${this._tile("Sonda S. BOILER", `${fmt(this._n(this.hass.states[e.puffer_effective] ? e.puffer_effective : e.puffer), 1)} °C${this.hass.states[e.puffer_effective]?.attributes?.fonte === "sonda pozzetto" ? " (stima)" : ""}`, "#f59e0b")}
          ${this._tile("Set boiler", `${fmt(this._n(e.set_boiler), 0)} °C`)}
          ${this._n(e.set_puffer) !== null || this._n(e.set_water) === null
            ? this._setPufferTile()
            : this._tile("Set acqua", `${fmt(this._n(e.set_water), 0)} °C`)}
          ${this._tile("Potenza reale", `${fmt(this._n(e.power), 0)} %`)}
        </div>
        <div class="counters">
          <span class="tl">Oggi</span>
          <div>
            <b>${fmt(this._n(e.starts_today), 0)} accensioni</b>
            <b>${fmt(work, 1)} h in lavoro</b>
            <b>${fmt(this._n(e.standby_today), 0)} stand-by</b>
          </div>
          <button class="more" @click=${() => this._openDetails()} aria-label="Altri dati della caldaia">Altri dati ▸</button>
        </div>
        <div class="chips">
          ${this._chip("Riscaldamento", this._yes(e.request_heating))}
          ${this._seasonChip()}
        </div>
        <p class="look">${LOOK_LABEL[look]}</p>
      </section>
    `;
  }

  /** Il vano compattatori cenere: avviso (con «Fatto») quando manca poco o è ora di svuotarlo; niente senza le entità. */
  private _ashStatus() {
    const e = this._e;
    if (!this.hass.states[e.ash_kg] || !this.hass.states[e.ash_limit]) return null;
    return ashStatus(this._n(e.ash_kg), this._n(e.ash_limit), this._yes(e.ash_alert));
  }

  private _ashBar() {
    const a = this._ashStatus();
    if (!a || a.level === "ok") return nothing;
    const can = !!this.hass.states[this._e.ash_done];
    return html`<div class="ashbar ${a.level}" role=${a.level === "due" ? "alert" : "status"}>
      <ha-icon icon="mdi:delete-alert"></ha-icon><span>${a.text}</span>
      ${can
        ? html`<button class="ashbtn" @click=${() => this._ashDone()}><ha-icon icon="mdi:check-bold"></ha-icon><span>Fatto</span></button>`
        : nothing}
    </div>`;
  }

  /** «Fatto»: chiede conferma, poi azzera il conteggio dei chili dall'ultima pulizia. */
  private _ashDone(): void {
    const id = this._e.ash_done;
    this._ask(
      "Vano cenere svuotato?",
      ["Il conteggio dei chili di pellet dall'ultima pulizia riparte da zero.", "Segna «Fatto» solo dopo aver svuotato il vano compattatori cenere, a caldaia spenta e fredda."],
      "Fatto",
      false,
      () => void this.hass.callService("input_button", "press", { entity_id: id }),
    );
  }

  /** Tutti i valori che non stanno nella colonna principale della caldaia. */
  private _detailGroups(): DetailGroup[] {
    const e = this._e;
    const pump = this._s(e.pump);
    const pumpOn = pump !== undefined && pump !== "OFF" && pump !== "unknown" && pump !== "unavailable";
    const alarmRaw = (this._s(e.alarm) ?? "").trim();
    const noAlarm = alarmRaw === "" || /^[_\-\s0]+$/.test(alarmRaw) || alarmRaw.toLowerCase() === "unknown";
    const groups: DetailGroup[] = [
      {
        title: "Combustione",
        tiles: [
          { label: "Fumi", value: `${fmt(this._n(e.smoke), 0)} °C` },
          { label: "Fiamma", value: `${fmt(this._n(e.flame), 0)} °C` },
          { label: "Estrattore fumi", value: `${fmt(this._n(e.extractor), 0)} giri` },
          { label: "Pressione braciere", value: fmt(this._n(e.brazier_pressure), 1) },
        ],
      },
      {
        title: "Acqua e circolatore",
        tiles: [
          { label: "Pressione acqua", value: `${fmt(this._n(e.water_pressure), 1)} bar` },
          { label: "Circolatore", value: pump === undefined ? "–" : pumpOn ? "ON" : "OFF", color: pumpOn ? "#22c55e" : undefined },
          { label: "Accensioni ieri", value: fmt(this._n(e.starts_yesterday), 0) },
          { label: "Allarme", value: noAlarm ? "nessuno" : alarmRaw, color: noAlarm ? "#22c55e" : "#ef4444" },
        ],
      },
    ];
    if ([e.pellet_today, e.pellet_week, e.pellet_month].some((id) => this.hass.states[id])) {
      groups.push({
        title: "Pellet (stima dal modello di consumo)",
        tiles: [
          { label: "Oggi", value: `${fmt(this._n(e.pellet_today), 1)} kg` },
          { label: "Settimana", value: `${fmt(this._n(e.pellet_week), 1)} kg` },
          { label: "Mese", value: `${fmt(this._n(e.pellet_month), 0)} kg` },
        ],
      });
    }
    const ash = this._ashStatus();
    if (ash) {
      const last = this.hass.states[this._e.ash_last]?.state;
      const lastText = last && !last.startsWith("1970") && !Number.isNaN(Date.parse(last.replace(" ", "T"))) ? new Date(last.replace(" ", "T")).toLocaleDateString("it-IT", { day: "numeric", month: "short" }) : "–";
      groups.push({
        title: "Manutenzione: vano cenere",
        tiles: [
          { label: "Dall'ultima pulizia", value: `${fmt(ash.kg, 0)} kg`, color: ash.level === "due" ? "#ef4444" : ash.level === "soon" ? "#f59e0b" : undefined },
          { label: "Avviso a", value: `${fmt(ash.limit, 0)} kg` },
          { label: "Ultima pulizia", value: lastText },
        ],
      });
    }
    return groups;
  }

  /** Apre la finestra "Altri dati" (si aggiunge alla pagina, come le altre). */
  private _openDetails(): void {
    if (this._details) return;
    const d = document.createElement("impianto-details-dialog") as ImpiantoDetailsDialog;
    d.groups = this._detailGroups();
    this._detailsKind = "altri";
    d.addEventListener("closed", () => {
      this._details = undefined;
    });
    document.body.appendChild(d);
    this._details = d;
  }

  /**
   * Le schede della stufa e del termostato le registra il caricatore di Home Hubcasale (modulo Riscaldamento):
   * se mancano, il segnaposto lo dice. Qui resta solo la nota per il segnaposto.
   */
  private async _loadLinkedCards(): Promise<void> {
    for (const element of ["stufa-pellet-card", "termostato-card"]) {
      if (customElements.get(element)) continue;
      this._loadInfo = { ...this._loadInfo, [element]: "il modulo Riscaldamento di Home Hubcasale non è acceso" };
    }
  }

  /** Segnaposto quando una scheda collegata non si e' caricata: dice cosa manca e permette di ricaricare con un tocco. */
  private _missingBox(title: string, element: string) {
    return html`<div class="missingbox" role="alert">
      <b>${title}: scheda non caricata</b>
      <span>Il browser non ha ancora caricato «${element}». Controlla che il modulo Riscaldamento di Home Hubcasale sia acceso, poi ricarica la pagina; se resta così svuota la cache del browser.</span>
      <span class="missingdiag">${this._loadInfo[element] ?? "provo a caricarla…"} · ${(navigator.userAgent.match(/Chrome\/[\d.]+/) ?? ["?"])[0]}</span>
      <button @click=${() => location.reload()}>Ricarica la pagina</button>
    </div>`;
  }

  /** Il termostato ambiente (modulo Riscaldamento di Home Hubcasale): sotto la caldaia, solo se c'è. */
  private _renderThermostat() {
    const opt = this._config.thermostat;
    if (opt === false) return nothing;
    if (!customElements.get("termostato-card")) {
      const comps = (this.hass as unknown as { config?: { components?: string[] } }).config?.components ?? [];
      const installed = comps.includes("home_hubcasale");
      return this._waited && installed ? this._missingBox("Termostato", "termostato-card") : nothing;
    }
    const cfg = typeof opt === "object" && opt !== null ? opt : {};
    const key = JSON.stringify(cfg);
    if (!this._thermo || this._thermoKey !== key) {
      const el = document.createElement("termostato-card") as HTMLElement & { hass: HomeAssistant; setConfig(c: Record<string, unknown>): void };
      el.setConfig({ type: "custom:termostato-card", embedded: true, ...(cfg.entry_id ? { entry_id: cfg.entry_id } : {}), ...(cfg.title ? { title: cfg.title } : {}) });
      this._thermo = el;
      this._thermoKey = key;
    }
    this._thermo.hass = this.hass;
    return html`<div class="thermo">${this._thermo}</div>`;
  }

  /** La scheda «Stanze» accanto al termostato: compare se almeno un sensore delle stanze esiste. */
  private _renderRooms() {
    const opt = this._config.rooms;
    if (opt === false) return nothing;
    const cfg = typeof opt === "object" && opt !== null ? opt : {};
    const rooms = cfg.rooms === undefined ? DEFAULT_ROOMS : normalizeRooms(cfg.rooms);
    const exists = (id: string) => !!id && this.hass.states[id] !== undefined;
    if (!rooms.some((r) => roomExists(r, exists))) return nothing;
    const key = JSON.stringify(cfg);
    if (!this._roomsEl || this._roomsKey !== key) {
      const el = document.createElement("impianto-rooms-card") as HTMLElement & { hass: HomeAssistant; setConfig(c: Record<string, unknown>): void };
      el.setConfig({ type: "custom:impianto-rooms-card", embedded: true, stove_state: this._e.stove_state, ...cfg });
      this._roomsEl = el;
      this._roomsKey = key;
    }
    this._roomsEl.hass = this.hass;
    return html`<div class="roomsbox">${this._roomsEl}</div>`;
  }

  /** Il termostato di casa chiede calore? Dall'azione del termostato (attributo del sensore della modalità); null se non c'è. */
  private _heatCall(): boolean | null {
    const azione = this.hass.states[this._e.thermo_mode]?.attributes?.azione_termostato;
    return typeof azione === "string" ? azione === "heating" : null;
  }

  /** Le righe della finestra "Stato": poche frasi sul momento dell'impianto. */
  private _summaryLines(): SummaryLine[] {
    const e = this._e;
    const alarmRaw = (this._s(e.alarm) ?? "").trim();
    const noAlarm = alarmRaw === "" || /^[_\-\s0]+$/.test(alarmRaw) || alarmRaw.toLowerCase() === "unknown" || alarmRaw.toLowerCase() === "unavailable";
    const pufferId = this.hass.states[e.puffer_effective] ? e.puffer_effective : e.puffer;
    const awaySince = this.hass.states[e.away]?.last_changed;
    return summarize({
      stoveState: this._s(e.stove_state),
      alarm: noAlarm ? null : alarmRaw,
      power: this._n(e.power),
      setWater: this._n(e.set_water),
      setPuffer: this._n(e.set_puffer),
      pufferRestartDelta: this._n(e.puffer_restart_delta),
      pufferLowThreshold: e.puffer_low_threshold ? this._n(e.puffer_low_threshold) : null,
      boilerRestartDelta: e.boiler_restart_delta ? this._n(e.boiler_restart_delta) : null,
      setBoiler: this._n(e.set_boiler),
      puffer: this._n(pufferId),
      pufferEstimated: this.hass.states[pufferId]?.attributes?.fonte === "sonda pozzetto",
      collector: this._n(e.collector_temp),
      collectorPumpOn: this._yes(e.collector_pump),
      cronoOn: this._yes(e.crono_master),
      programActive: this._yes(e.program_active),
      nobodyHome: this._yes(e.away),
      nobodyHomeMinutes: awaySince ? Math.max(0, (Date.now() - new Date(awaySince).getTime()) / 60000) : null,
      awayEnabled: this._yes(e.away_enabled),
      awayFlag: this._yes(e.away_flag),
      guests: this._yes(e.away_guests),
      awayMinutes: this._n(e.away_minutes),
      pelletEmpty: this._yes(e.pellet_empty),
      pelletReserve: this._yes(e.pellet_reserve),
      allskyOk: this.hass.states[e.allsky_analysis]?.attributes?.ok === true ? true : this.hass.states[e.allsky_analysis] ? false : null,
      sunFree: this._yes(e.allsky_sun_free),
      allskyCloud: this._n(e.allsky_cloud),
      sunAboveHorizon: this._yes(e.sun_above_horizon),
      horizonElev: this._n(e.horizon_elevation),
      sunElevation: toNumber(String(this.hass.states[e.sun]?.attributes?.elevation ?? "")),
      consentState: this.hass.states[e.consent_state] ? (this._s(e.consent_state) ?? null) : null,
      consentBelow: this._n(e.consent_below),
      consentAbove: this._n(e.consent_above),
      heatCall: this._heatCall(),
      curveText: curveSummaryText(this._curve(), this._n(e.set_puffer)),
    });
  }

  /** Apre la finestra "Grafici" (storico dei valori principali). */
  private _openCharts(): void {
    if (this._charts) return;
    const d = document.createElement("impianto-charts-dialog") as ImpiantoChartsDialog;
    d.hass = this.hass;
    d.entities = this._e;
    d.addEventListener("closed", () => {
      this._charts = undefined;
    });
    document.body.appendChild(d);
    this._charts = d;
  }

  /** Apre la finestra "Stato" (si aggiunge alla pagina, come quella delle preferenze). */
  private _openInfo(): void {
    if (this._info) return;
    const d = document.createElement("impianto-info-dialog") as ImpiantoInfoDialog;
    d.lines = this._summaryLines();
    d.addEventListener("closed", () => {
      this._info = undefined;
    });
    document.body.appendChild(d);
    this._info = d;
  }

  // ---- pellet nel serbatoio: chili del riferimento meno il consumo stimato da allora --------------------------------

  /** Il conteggio del serbatoio c'e' solo con i due valori di riferimento e il totale stimato. */
  private _pelletEnabled(): boolean {
    const e = this._e;
    return !!(this.hass.states[e.pellet_ref_kg] && this.hass.states[e.pellet_ref_total] && this.hass.states[e.pellet_total]);
  }

  private _pelletKg(): number | null {
    const e = this._e;
    if (!this._pelletEnabled()) return null;
    return remainingKg(this._n(e.pellet_ref_kg), this._n(e.pellet_total), this._n(e.pellet_ref_total));
  }

  /**
   * Consumo medio al giorno: la media mobile degli ultimi 7 giorni (rollingPerDay). Finche' le statistiche non sono arrivate
   * o lo storico e' troppo corto, i contatori della settimana e del mese (consumptionPerDay).
   */
  private _pelletPerDay(): number {
    return this._pelletRolling ?? consumptionPerDay(this._n(this._e.pellet_week), this._n(this._e.pellet_month), new Date());
  }

  /** Legge le variazioni orarie del totale stimato degli ultimi 7 giorni; si ripete ogni mezz'ora. */
  private async _loadPelletRolling(): Promise<void> {
    if (!this.hass) return;
    const id = this._e.pellet_total;
    if (!id || !this.hass.states[id]) return;
    this._pelletRollingAt = Date.now();
    const now = Date.now();
    try {
      const cw = this.hass.callWS as unknown as (m: Record<string, unknown>) => Promise<Record<string, ChangeRow[]>>;
      const st = await cw.call(this.hass, {
        type: "recorder/statistics_during_period",
        start_time: new Date(now - ROLLING_DAYS * 86400000).toISOString(),
        end_time: new Date(now).toISOString(),
        statistic_ids: [id],
        period: "hour",
        types: ["change"],
      });
      this._pelletRolling = rollingPerDay(st[id], now);
    } catch {
      // senza statistiche restano i contatori di settimana e mese
    }
  }

  private _pelletInfo(): PelletInfo {
    return { kg: this._pelletKg(), perDay: this._pelletPerDay(), bagKg: this._n(this._e.pellet_bag) ?? HOPPER.bagKg };
  }

  /** Scrive il nuovo riferimento: i chili che ci sono adesso e il totale stimato di adesso. */
  private async _pelletSetReference(kg: number): Promise<void> {
    const e = this._e;
    const total = this._n(e.pellet_total);
    if (total === null) return;
    const refMax = Number(this.hass.states[e.pellet_ref_kg]?.attributes?.max ?? 130);
    await Promise.all([
      this.hass.callService("input_number", "set_value", { entity_id: e.pellet_ref_kg, value: Math.round(Math.min(refMax, kg) * 10) / 10 }),
      this.hass.callService("input_number", "set_value", { entity_id: e.pellet_ref_total, value: Math.round(total * 100) / 100 }),
    ]);
  }

  /** Popup con i grafici del pellet: chili rimasti, caricamenti, letture del livello, consumo per giorno. */
  private _openPelletCharts(): void {
    if (this._pelletChartsDlg || !this._pelletEnabled()) return;
    const d = document.createElement("impianto-pellet-charts-dialog") as ImpiantoPelletChartsDialog;
    d.hass = this.hass;
    d.ids = { remaining: "sensor.caldaia_pellet_serbatoio", total: this._e.pellet_total, factor: "input_number.caldaia_pellet_fattore" };
    d.bagKg = this._pelletInfo().bagKg;
    d.perDay = this._pelletPerDay();
    d.addEventListener("closed", () => {
      this._pelletChartsDlg = undefined;
    });
    document.body.appendChild(d);
    this._pelletChartsDlg = d;
  }

  private _openPellet(): void {
    if (this._pelletDlg || !this._pelletEnabled()) return;
    const d = document.createElement("impianto-pellet-dialog") as ImpiantoPelletDialog;
    d.info = this._pelletInfo();
    d.addEventListener("bags", (ev) => {
      const kg = this._pelletKg();
      const bag = this._pelletInfo().bagKg;
      if (kg !== null) void this._pelletSetReference(afterBags(kg, (ev as CustomEvent<number>).detail, bag));
    });
    d.addEventListener("level", (ev) => void this._pelletSetReference(kgAtDepth((ev as CustomEvent<number>).detail)));
    d.addEventListener("closed", () => {
      this._pelletDlg = undefined;
    });
    document.body.appendChild(d);
    this._pelletDlg = d;
  }

  /**
   * Layout split: la caldaia Polygon come nella foto (armadio del serbatoio a sinistra, corpo della caldaia a destra).
   * Nell'armadio il serbatoio del pellet riempito fino ai chili rimasti (si tocca per aggiornare il conteggio); nel corpo la
   * finestra con la fiamma, in alto l'ultimo cambio di stato, in basso lo stato e la temperatura dell'acqua.
   */
  private _renderPolygonFigure(look: StoveLook, pellet: ReturnType<typeof pelletStatus>, d: { state: string; water: number | null; since: string | null; pump: boolean | null }) {
    const kg = this._pelletKg();
    const days = daysLeft(kg, this._pelletPerDay());
    // quanto durerebbe un carico completo (120 kg) al consumo medio attuale
    const fullDays = daysLeft(HOPPER.capacityKg, this._pelletPerDay());
    const dayText = (n: number) => `${n < 10 ? fmt(n, 1) : fmt(n, 0)} giorni`;
    const glow = look === "work" ? 0.55 : look === "start" ? 0.3 : 0;
    const flame =
      look === "work"
        ? this._flame(272, 156, 0.82)
        : look === "start"
          ? this._flame(272, 156, 0.32)
          : look === "stopping"
            ? this._flame(272, 156, 0.18, 0.55)
            : nothing;
    const pelletFill = HOPPER_FILL[pellet.key];
    const stateFont = d.state.length > 5 ? 10.5 : 14;
    return html`
      <svg class="polyfig ${look}" viewBox="0 0 360 262" role="img" aria-label="Caldaia a pellet Polygon">
        <defs>
          <linearGradient id="pf-corpo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b2b31" /><stop offset="0.6" stop-color="#1c1c21" /><stop offset="1" stop-color="#141418" /></linearGradient>
          <linearGradient id="pf-armadio" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#26262b" /><stop offset="1" stop-color="#1a1a1f" /></linearGradient>
          <linearGradient id="pf-vetro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#05080f" /><stop offset="1" stop-color="#1e293b" /></linearGradient>
          <radialGradient id="pf-bagliore" cx="0.5" cy="0.9" r="0.7"><stop offset="0" stop-color="#f97316" stop-opacity=${glow} /><stop offset="1" stop-color="#f97316" stop-opacity="0" /></radialGradient>
          <linearGradient id="fiamma" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f59e0b" /><stop offset="0.55" stop-color="#f97316" /><stop offset="1" stop-color="#dc2626" /></linearGradient>
        </defs>
        <!-- corpo della caldaia (a destra, piu' alto) -->
        <rect x="196" y="6" width="152" height="224" rx="5" fill="url(#pf-corpo)" stroke="#3b3b44" stroke-width="1.5" />
        <rect x="206" y="14" width="132" height="22" rx="11" fill="#334155" />
        <text x="272" y="29.5" font-size="11.5" font-weight="700" text-anchor="middle" fill="#e2e8f0">${d.since ? `ultimo cambio ${d.since}` : "ultimo cambio –"}</text>
        <rect x="212" y="48" width="120" height="126" rx="10" fill="url(#pf-vetro)" stroke="#94a3b8" stroke-width="2.5" />
        <rect x="212" y="48" width="120" height="126" rx="10" fill="url(#pf-bagliore)" />
        <g class="flicker">${flame}</g>
        <rect class="sp ${look}" x="206" y="188" width="62" height="28" rx="14" />
        <text class="spt ${look}" x="237" y="207" font-size=${stateFont} font-weight="700" text-anchor="middle">${d.state}</text>
        <text x="342" y="208" font-size="19" font-weight="700" text-anchor="end" fill="#f1f5f9">${fmt(d.water, 1)}<tspan font-size="11" font-weight="500" fill="#94a3b8"> °C</tspan></text>
        ${d.pump === null ? nothing : svg`${this._pumpIcon(215, 223, 6, d.pump)}<text class=${d.pump ? "pumplab on" : "pumplab"} x="225" y="226.3" font-size="9.5">circolatore</text>`}
        <!-- armadio del serbatoio (a sinistra) -->
        <g class="cabinet" role="button" tabindex="0" aria-label="Pellet nel serbatoio: aggiorna il conteggio" @click=${() => this._openPellet()} @keydown=${(ev: KeyboardEvent) => (ev.key === "Enter" || ev.key === " ") && this._openPellet()}>
          <rect x="10" y="56" width="178" height="174" rx="4" fill="url(#pf-armadio)" stroke="#3b3b44" stroke-width="1.5" />
          <rect x="10" y="56" width="178" height="9" rx="3" fill="#0f0f13" />
          <polygon points="22,72 96,72 60,120" fill="rgba(148,163,184,0.07)" /><polygon points="96,72 176,72 140,128 60,120" fill="rgba(148,163,184,0.04)" />
          <polygon points="22,72 60,120 28,176" fill="rgba(148,163,184,0.05)" /><polygon points="60,120 140,128 100,190 28,176" fill="rgba(148,163,184,0.08)" />
          <polygon points="140,128 176,72 176,180 100,190" fill="rgba(148,163,184,0.05)" /><polygon points="28,176 100,190 70,222 24,222" fill="rgba(148,163,184,0.06)" />
          <g transform="translate(26 74) scale(1.46)">${hopperShape(kg, "pf-clip")}</g>
          <g class="chartbtn" role="button" tabindex="0" aria-label="Grafici del pellet" @click=${(ev: Event) => { ev.stopPropagation(); this._openPelletCharts(); }}
            @keydown=${(ev: KeyboardEvent) => { if (ev.key === "Enter" || ev.key === " ") { ev.stopPropagation(); ev.preventDefault(); this._openPelletCharts(); } }}>
            <rect x="114" y="69" width="68" height="24" rx="12" />
            <polyline points="122,86 128,79 133,83 140,75" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            <text x="144" y="85" font-size="11" font-weight="700">Grafici</text>
          </g>
          <text x="104" y="138" font-size="28" font-weight="700" fill="#f1f5f9">${kg === null ? "–" : fmt(kg, 0)}<tspan font-size="13" font-weight="500" fill="#94a3b8"> kg</tspan></text>
          <text x="92" y="155" font-size="13" fill="#94a3b8">${days === null ? "" : dayText(days)}</text>
          <text x="76" y="171" font-size="9.5" fill="#94a3b8">${fullDays === null ? "" : `(100% pellet ${dayText(fullDays)})`}</text>
          <text x="72" y="192" font-size="10.5" fill="#94a3b8">pellet</text>
          <rect x="72" y="197" width="58" height="20" rx="10" fill=${pelletFill} />
          <text x="101" y="211.5" font-size="11" font-weight="700" text-anchor="middle" fill="#ffffff">${pellet.label}</text>
        </g>
        <rect x="14" y="230" width="22" height="8" rx="2" fill="#0f0f13" /><rect x="320" y="230" width="22" height="8" rx="2" fill="#0f0f13" />
      </svg>
    `;
  }

  /**
   * Layout split a schede larghe: l'altezza della riga la decide la scheda della caldaia. La scheda completa della stufa, se e'
   * piu' alta, si rimpicciolisce in proporzione (non sotto il 60 %) invece di allungare la riga.
   */
  private _fitStufa = (): void => {
    const panel = this.renderRoot.querySelector<HTMLElement>(".stufapanel.fit");
    const box = panel?.querySelector<HTMLElement>(".stufafull");
    const card = this._stufaCard;
    if (!panel || !box || !card) return;
    const avail = panel.clientHeight;
    // altezza del contenuto: se sta nel pannello e' uguale all'altezza del pannello (le sezioni si distribuiscono), altrimenti e' maggiore
    const pad = this._stufaPad();
    // si rimisura solo se cambia qualcosa: larghezza, altezza disponibile o le sezioni della scheda (righe che vanno e vengono)
    const key = () => `${avail}|${panel.clientWidth}|${pad ? Array.from(pad.children, (c) => (c as HTMLElement).offsetHeight).join(",") : card.offsetHeight}`;
    if (!avail || key() === this._fitKey) return;
    // la misura si fa a grandezza vera, altrimenti la scala non potrebbe piu' tornare a 1
    this._fit = 1;
    box.style.setProperty("--fit", "1");
    const natural = pad ? pad.scrollHeight : card.offsetHeight;
    if (!natural) return;
    const fit = Math.max(0.6, Math.min(1, avail / natural));
    if (Math.abs(fit - this._fit) > 0.005) {
      this._fit = fit;
      box.style.setProperty("--fit", String(fit));
    }
    this._fitKey = key();
  };
  private _fitKey = "";

  /** Il contenuto della scheda della stufa: l'elemento messo nella pagina e' il segnaposto del caricatore, la scheda vera e' dentro. */
  private _stufaPad(): HTMLElement | null {
    const card = this._stufaCard;
    const real = card?.shadowRoot ? card : (card?.firstElementChild as HTMLElement | null | undefined);
    return real?.shadowRoot?.querySelector<HTMLElement>(".pad") ?? null;
  }

  /** Rimisura quando cambiano la scheda della caldaia, la scheda della stufa o il pannello. */
  private _observeFit(): void {
    const targets = [this.renderRoot.querySelector(".stove"), this.renderRoot.querySelector(".stufapanel.fit"), this._stufaCard, ...Array.from(this._stufaPad()?.children ?? [])].filter((x): x is Element => !!x);
    const same = targets.length === this._fitTargets.length && targets.every((t, i) => t === this._fitTargets[i]);
    if (!same) {
      this._fitRO?.disconnect();
      this._fitRO = new ResizeObserver(() => this._fitStufa());
      for (const t of targets) this._fitRO.observe(t);
      this._fitTargets = targets;
    }
    this._fitStufa();
  }

  /** Legge dal modulo Riscaldamento gli id delle entità della stufa; se non c'è la sintesi non compare. */
  private async _loadStufa(): Promise<void> {
    this._stufaLoading = true;
    try {
      const opt = this._config.stufa;
      const cfg = typeof opt === "object" && opt !== null ? opt : {};
      const msg: Record<string, unknown> = { type: "stufa_pellet/info", ...(cfg.entry_id ? { entry_id: cfg.entry_id } : {}) };
      const info = (await (this.hass as unknown as { callWS(m: Record<string, unknown>): Promise<unknown> }).callWS(msg)) as StufaInfoLite | null;
      this._stufa = info && info.entities && info.sources ? info : null;
    } catch {
      this._stufa = null;
    } finally {
      this._stufaLoadedAt = Date.now();
      this._stufaLoading = false;
    }
  }

  /** Accensione o spegnimento della stufa: chiede conferma in una finestra e poi comanda l'interruttore. */
  private _stufaPress(): void {
    const sw = this._stufa?.sources.switch;
    if (!sw) return;
    const on = this.hass.states[sw]?.state === "on" ? true : this.hass.states[sw]?.state === "off" ? false : null;
    const btn = stufaButton(on, false);
    if (btn.action === "none") return;
    const run = () => void this.hass.callService("homeassistant", btn.action === "on" ? "turn_on" : "turn_off", { entity_id: sw });
    if (btn.action === "on") this._ask("Accendere la stufa?", ["Chiude l'interruttore: la stufa a pellet si accende e parte la sua sequenza di accensione."], "Accendi", false, run);
    else this._ask("Spegnere la stufa?", ["Apre l'interruttore: la stufa a pellet inizia lo spegnimento."], "Spegni", true, run);
  }

  /** Popup con la programmazione settimanale della caldaia (caldaia-schedule-card), senza passare da altri pop-up della dashboard. */
  private _openSchedule(): void {
    if (this._scheduleDlg) return;
    const opt = this._config.schedule;
    const d = document.createElement("impianto-card-dialog") as ImpiantoCardDialog;
    d.hass = this.hass;
    d.tag = "caldaia-schedule-card";
    d.label = "Programmazione caldaia";
    d.wide = true;
    d.config = typeof opt === "object" && opt !== null ? opt : {};
    d.addEventListener("closed", () => {
      this._scheduleDlg = undefined;
    });
    document.body.appendChild(d);
    this._scheduleDlg = d;
  }

  /** Popup con la scheda completa della stufa (stufa-pellet-card, del modulo Riscaldamento). */
  private _openStufa(): void {
    if (this._stufaDlg || !customElements.get("stufa-pellet-card")) return;
    const opt = this._config.stufa;
    const cfg = typeof opt === "object" && opt !== null ? opt : {};
    const d = document.createElement("impianto-card-dialog") as ImpiantoCardDialog;
    d.hass = this.hass;
    d.tag = "stufa-pellet-card";
    d.label = "Stufa a pellet";
    d.config = { ...(cfg.entry_id ? { entry_id: cfg.entry_id } : {}), ...(cfg.title ? { title: cfg.title } : {}) };
    d.addEventListener("closed", () => {
      this._stufaDlg = undefined;
    });
    document.body.appendChild(d);
    this._stufaDlg = d;
  }

  /** Sintesi della stufa a pellet: stato, modo, potenza, accensione manuale e pulsante della scheda completa. */
  /** Layout split: la scheda completa della stufa (stufa-pellet-card) incorporata, senza pulsante e popup. */
  private _stufaEmbedded() {
    if (!customElements.get("stufa-pellet-card")) return this._waited ? this._missingBox("Stufa a pellet", "stufa-pellet-card") : nothing;
    const opt = this._config.stufa;
    const cfg = typeof opt === "object" && opt !== null ? opt : {};
    const key = JSON.stringify(cfg) + this._config.layout;
    if (!this._stufaCard || this._stufaCardKey !== key) {
      const el = document.createElement("stufa-pellet-card") as HTMLElement & { hass: HomeAssistant; setConfig(c: Record<string, unknown>): void };
      // nel layout split la scheda sta accanto a boiler e caldaia, della stessa altezza: versione compatta
      el.setConfig({ type: "custom:stufa-pellet-card", ...(this._config.layout === "split" ? { compact: true } : {}), ...(cfg.entry_id ? { entry_id: cfg.entry_id } : {}), ...(cfg.title ? { title: cfg.title } : {}) });
      this._stufaCard = el;
      this._stufaCardKey = key;
    }
    this._stufaCard.hass = this.hass;
    return html`<div class=${this._config.layout === "split" && this._wide && this._sections.caldaia ? "stufapanel fit" : "stufapanel"}><div class="stufafull">${this._stufaCard}</div></div>`;
  }

  private _renderStufa() {
    if (this._config.stufa && this._config.layout === "split") return this._stufaEmbedded();
    const info = this._stufa;
    if (!this._config.stufa || !info) return nothing;
    const st = info.entities.stato ? this.hass.states[info.entities.stato] : undefined;
    const key = stufaKey(st?.state);
    const attrs = (st?.attributes ?? {}) as Record<string, unknown>;
    const power = toNumber(String(attrs.potenza ?? "")) ?? toNumber(this.hass.states[info.sources.power_sensor]?.state);
    const sinceRaw = attrs.da as string | null | undefined;
    const since = sinceRaw && key !== "non_disponibile" ? sinceText(Date.now() - Date.parse(sinceRaw)) : "";
    const modeRaw = info.entities.modo ? this.hass.states[info.entities.modo]?.state : undefined;
    const sw = info.sources.switch;
    const swRaw = sw ? this.hass.states[sw]?.state : undefined;
    const btn = stufaButton(swRaw === "on" ? true : swRaw === "off" ? false : null, false);
    const cls = btn.action === "none" ? "sbtn off" : swRaw === "on" ? "sbtn stop" : "sbtn";
    return html`
      <section class="stufa">
        <h3>${(typeof this._config.stufa === "object" && this._config.stufa.title) || info.title || "Stufa a pellet"}</h3>
        <div class="mid">
          <div class="sumstate">
            <span class="statepill st-${key}">${STUFA_LABEL[key]}</span>
            <span class="since">${since}</span>
          </div>
          ${modeRaw && STUFA_MODE_LABEL[modeRaw] ? html`<div class="sumrow"><span class="tl">Modo</span><b>${STUFA_MODE_LABEL[modeRaw]}</b></div>` : nothing}
          <div class="sumrow"><span class="tl">Potenza</span><b>${power === null ? "–" : `${fmt(power, power % 1 ? 1 : 0)} W`}</b></div>
        </div>
        ${sw
          ? html`<button class=${cls} ?disabled=${btn.action === "none"} @click=${() => this._stufaPress()}>
              <span>${btn.label}</span>${btn.sub ? html`<small>${btn.sub}</small>` : nothing}
            </button>`
          : nothing}
        ${customElements.get("stufa-pellet-card")
          ? html`<button class="more full" @click=${() => this._openStufa()} aria-label="Apri la scheda completa della stufa">Scheda completa ▸</button>`
          : nothing}
      </section>
    `;
  }

  render() {
    if (!this._config || !this.hass) return nothing;
    const sec = this._effectiveSections();
    const thermo = sec.termostato ? this._renderThermostat() : nothing;
    // le stanze hanno il loro interruttore (rooms: false), non seguono piu' il termostato
    const rooms = this._renderRooms();
    const stufa = sec.stufa ? this._renderStufa() : nothing;
    const split = this._config.layout === "split";
    // senza la scheda della caldaia (dove sta l'ingranaggio) le preferenze restano raggiungibili da una barra in alto
    const gear = !sec.caldaia && this._config.settings !== false;
    const head = html`${this._config.title || gear
      ? html`<div class="topbar">
          <div class="ctitle">${this._config.title ?? ""}</div>
          ${gear
            ? html`<button class="gearbtn" title="Preferenze impianto" aria-label="Preferenze impianto" @click=${() => this._openSettings()}>
                <ha-icon icon="mdi:cog-outline"></ha-icon>
              </button>`
            : nothing}
        </div>`
      : nothing}`;
    if (split) {
      // colonne: una per ogni scheda mostrata (boiler, caldaia, stufa), con le stesse proporzioni di prima
      const cols = [sec.boiler ? "minmax(0,1fr)" : "", sec.caldaia ? "minmax(0,1.15fr)" : "", sec.stufa && stufa !== nothing ? "minmax(0,1fr)" : ""].filter(Boolean);
      const cards = cols.length > 0;
      return html`
        <ha-card>
          ${head}
          <div class="layout split" style=${cards ? `--cols: ${cols.join(" ")}` : ""}>
            ${sec.boiler ? html`<section class="boilerpanel">${this._renderBoiler()}</section>` : nothing}
            ${sec.caldaia ? this._renderStove() : nothing}
            ${stufa}
            ${thermo === nothing && rooms === nothing
              ? nothing
              : html`<div class=${thermo !== nothing && rooms !== nothing ? "splitthermo two" : "splitthermo"}>${thermo}${rooms}</div>`}
          </div>
        </ha-card>
      `;
    }
    const right = html`${sec.caldaia ? (stufa === nothing ? this._renderStove() : html`<div class="stoverow">${this._renderStove()}${stufa}</div>`) : stufa}${thermo}${rooms}`;
    const hasRight = sec.caldaia || stufa !== nothing || thermo !== nothing || rooms !== nothing;
    const two = sec.boiler && hasRight;
    return html`
      <ha-card>
        ${head}
        <div class=${two ? "layout" : "layout solo"}>${sec.boiler ? this._renderBoiler() : nothing}${hasRight ? html`<div class="rightcol">${right}</div>` : nothing}</div>
      </ha-card>
    `;
  }

  static styles = css`
    :host {
      display: block;
      container-type: inline-size;
    }
    ha-card {
      padding: 12px;
      color: var(--primary-text-color);
      position: relative;
    }
    /* opzione color: la tinta si mescola allo sfondo della scheda del tema (vale uguale su tema chiaro e scuro); i pannelli dentro hanno il loro sfondo e non cambiano */
    :host([tinted]) ha-card {
      background: color-mix(in srgb, var(--ir-tint) 30%, var(--ha-card-background, var(--card-background-color, #fff)));
      border: 1px solid color-mix(in srgb, var(--ir-tint) 55%, transparent);
    }
    /* layout split: la scheda della caldaia in versione compatta (tessere in una riga, contatori e richieste piu' stretti) */
    .layout.split .stove {
      padding: 10px 12px;
      border-radius: 20px;
    }
    .layout.split .stove h3 {
      font-size: 15px;
    }
    .layout.split .shead {
      margin: 0 0 6px;
    }
    .layout.split .tiles {
      grid-template-columns: repeat(4, 1fr);
      gap: 4px;
      margin-top: 6px;
    }
    .layout.split .tile {
      padding: 3px 7px;
      border-radius: 8px;
    }
    .layout.split .tile .tl {
      font-size: 10.5px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .layout.split .tile .tv {
      font-size: 14px;
    }
    .layout.split .counters {
      margin-top: 6px;
      padding: 3px 10px;
      display: flex;
      align-items: baseline;
      gap: 10px;
    }
    .layout.split .counters > div {
      font-size: 13px;
      gap: 2px 14px;
    }
    .layout.split .chips {
      margin-top: 6px;
      gap: 6px;
    }
    .layout.split .chip {
      flex-direction: row;
      justify-content: center;
      gap: 6px;
      padding: 2px 4px;
      border-radius: 14px;
    }
    .layout.split .chip b {
      font-size: 13px;
    }
    /* pulsanti nel titolo della scheda della caldaia: programmazione e preferenze */
    .hbtns {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: none;
    }
    .gearbtn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      min-height: 36px;
      margin: -10px 0;
      padding: 0;
      border-radius: 12px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--secondary-text-color);
      cursor: pointer;
    }
    .gearbtn ha-icon {
      --mdc-icon-size: 20px;
    }
    .gearbtn:hover {
      border-color: var(--primary-color, #03a9f4);
      color: var(--primary-text-color);
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ctitle {
      font-size: 20px;
      font-weight: 700;
      margin: 4px 4px 8px;
    }
    .topbar .gearbtn {
      margin: 0 0 4px auto;
    }
    .layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
      align-items: start;
    }
    @container (min-width: 900px) {
      .layout {
        grid-template-columns: 7fr 6fr;
      }
      .layout.solo {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    svg.boiler {
      width: 100%;
      height: auto;
      display: block;
      max-width: 700px;
      margin: 0 auto;
    }
    svg.narrow .s13 {
      font-size: 15px;
    }
    svg.narrow .s14 {
      font-size: 16px;
    }
    /* testi e forme dell'SVG, colori dal tema di Home Assistant */
    .t1 {
      fill: var(--primary-text-color);
    }
    .t2 {
      fill: var(--secondary-text-color);
    }
    .b {
      font-weight: 700;
    }
    .s13 {
      font-size: 13px;
    }
    .s14 {
      font-size: 14px;
    }
    .s15 {
      font-size: 15px;
    }
    .tv {
      font-size: 17px;
      font-weight: 600;
      fill: var(--secondary-text-color);
    }
    .outline {
      stroke: var(--divider-color);
      stroke-width: 3;
    }
    .card {
      fill: var(--secondary-background-color);
      stroke-width: 2;
    }
    .card.hi {
      stroke: #ef4444;
    }
    .card.lo {
      stroke: #3b82f6;
    }
    .card.sun {
      stroke: #22c55e;
    }
    .card.eta {
      stroke: var(--divider-color);
    }
    .btn {
      cursor: pointer;
      outline: none;
    }
    .btn text {
      fill: var(--text-primary-color, #fff);
    }
    .btn.info .infobg {
      fill: var(--secondary-background-color);
      stroke: var(--divider-color);
      stroke-width: 2;
    }
    .btn.info:hover .infobg {
      stroke: var(--primary-color);
    }
    .btn.info text {
      fill: var(--primary-text-color);
    }
    .btn.info .infoc {
      fill: none;
      stroke: var(--primary-color);
      stroke-width: 2;
    }
    .btn.info text:nth-of-type(1) {
      fill: var(--primary-color);
    }
    .probe {
      fill: var(--card-background-color);
      stroke: var(--primary-text-color);
      stroke-width: 3;
    }
    .trend {
      font-size: 0.8em;
    }
    .trend.flat {
      fill: var(--primary-text-color);
      font-size: 1.25em;
      font-weight: 800;
    }
    .lead {
      stroke: var(--secondary-text-color);
      stroke-width: 2;
    }
    .pipe {
      fill: none;
      stroke-width: 10;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .pipe.thin {
      stroke-width: 8;
    }
    /* acqua che scorre dentro la serpentina: tratteggio chiaro che si muove */
    .panelbody {
      stroke-width: 3;
    }
    .panelgrid line {
      stroke: #ffffff;
      stroke-opacity: 0.5;
      stroke-width: 1.5;
    }
    .panelleg {
      stroke: #64748b;
      stroke-width: 4;
      stroke-linecap: round;
    }
    .clesstint { mix-blend-mode: color; opacity: 0.85; }
    .clessflow { fill: none; stroke: #ffffff; stroke-opacity: 0.85; stroke-width: 7; stroke-linecap: round; stroke-dasharray: 14 30; animation: clessflow 1s linear infinite; }
    @keyframes clessflow { to { stroke-dashoffset: -44; } }
    .cutpipe { fill: var(--card-background-color, #fff); stroke-width: 2.6; }
    .plate { fill: #64748b; }
    .radbody { fill: var(--secondary-background-color, #e5e5e5); stroke: var(--secondary-text-color, #727272); stroke-width: 2; }
    .radfin { stroke: var(--secondary-text-color, #727272); stroke-width: 2; opacity: 0.6; }
    .stub { fill: #334155; stroke: #64748b; stroke-width: 1.5; }
    .tube { fill: none; stroke: #94a3b8; stroke-width: 3; }
    .tubefill { fill: rgba(255, 255, 255, 0.2); }
    .inpipe { fill: none; stroke-width: 4; stroke-linecap: round; }
    .inpipe.hot { stroke: #ef4444; }
    .inpipe.cold { stroke: #3b82f6; }
    .coilflow {
      fill: none;
      stroke: #ffffff;
      stroke-opacity: 0.9;
      stroke-width: 2.5;
      stroke-linecap: round;
      stroke-dasharray: 5 11;
      animation: coilflow 0.8s linear infinite;
    }
    @keyframes coilflow {
      to {
        stroke-dashoffset: -16;
      }
    }
    .pumpring {
      fill: rgba(100, 116, 139, 0.12);
      stroke: #64748b;
      stroke-width: 1.4;
    }
    .pumprotor path {
      fill: none;
      stroke: #64748b;
      stroke-width: 1.6;
      stroke-linecap: round;
    }
    .pumphub {
      fill: #64748b;
    }
    .pump.on .pumpring {
      fill: rgba(34, 197, 94, 0.16);
      stroke: #22c55e;
    }
    .pump.on .pumprotor path {
      stroke: #22c55e;
    }
    .pump.on .pumphub {
      fill: #22c55e;
    }
    .pump.on .pumprotor {
      transform-origin: 0 0;
      animation: pumpspin 0.9s linear infinite;
    }
    @keyframes pumpspin {
      to {
        transform: rotate(360deg);
      }
    }
    .pumplab {
      fill: #64748b;
    }
    .pumplab.on {
      fill: #86efac;
    }
    @media (prefers-reduced-motion: reduce) {
      .coilflow,
      .pump.on .pumprotor {
        animation: none;
      }
    }
    .pipe.hot {
      stroke: #dc2626;
    }
    .pipe.cold {
      stroke: #2563eb;
    }
    /* pannello caldaia */
    .stove {
      background: var(--secondary-background-color);
      border-radius: 20px;
      padding: 14px;
      border: 1px solid var(--divider-color);
      /* le regole di larghezza (tessere su due colonne) guardano la scheda della caldaia, non l'intera scheda */
      container-type: inline-size;
    }
    .stove h3 {
      margin: 0;
      font-size: 17px;
    }
    .shead {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin: 0 0 12px;
    }
    .shead:has(.hbtns) {
      justify-content: space-between;
    }
    /* pulsante alto 36 px senza alzare la riga del titolo */
    .progbtn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex: none;
      min-height: 36px;
      margin: -10px 0;
      padding: 4px 12px;
      border-radius: 12px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .progbtn ha-icon {
      --mdc-icon-size: 18px;
      color: var(--primary-color, #03a9f4);
    }
    .progbtn:hover {
      border-color: var(--primary-color, #03a9f4);
    }
    .top {
      display: grid;
      grid-template-columns: minmax(120px, 1fr) minmax(150px, 1fr);
      gap: 12px;
    }
    .stoveimg {
      width: 100%;
      max-width: 200px;
      height: auto;
      justify-self: center;
    }
    .flicker {
      transform-origin: 90px 168px;
    }
    .stoveimg.work .flicker,
    .stoveimg.start .flicker {
      animation: flicker 1.6s ease-in-out infinite;
    }
    @keyframes flicker {
      0%,
      100% {
        transform: scale(1, 1);
      }
      50% {
        transform: scale(1.03, 1.06);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .stoveimg .flicker {
        animation: none !important;
      }
    }
    .statecard {
      display: flex;
      flex-direction: column;
      gap: 4px;
      align-items: center;
      justify-content: center;
      background: var(--card-background-color);
      border-radius: 16px;
      padding: 12px;
      text-align: center;
    }
    .tl {
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .statepill {
      font-weight: 700;
      font-size: 20px;
      border-radius: 20px;
      padding: 4px 18px;
      margin-bottom: 8px;
      background: var(--divider-color);
    }
    .statepill.work {
      background: color-mix(in srgb, #22c55e 28%, transparent);
      color: #22c55e;
    }
    .statepill.start {
      background: color-mix(in srgb, #f59e0b 28%, transparent);
      color: #f59e0b;
    }
    .statepill.standby {
      background: color-mix(in srgb, #ef4444 28%, transparent);
      color: #ef4444;
    }
    .pelletpill {
      font-weight: 700;
      font-size: 15px;
      border-radius: 14px;
      padding: 2px 14px;
      background: var(--divider-color);
    }
    .pelletpill.ok {
      background: color-mix(in srgb, #22c55e 25%, transparent);
      color: #22c55e;
    }
    .pelletpill.riserva {
      background: color-mix(in srgb, #f59e0b 28%, transparent);
      color: #f59e0b;
    }
    .pelletpill.vuoto {
      background: color-mix(in srgb, #ef4444 28%, transparent);
      color: #ef4444;
    }
    .pelletpill.aperto {
      background: color-mix(in srgb, #3b82f6 28%, transparent);
      color: #3b82f6;
    }
    .water {
      font-size: 32px;
      font-weight: 700;
      margin-bottom: 8px;
    }
    .water small {
      font-size: 16px;
    }
    .since {
      font-weight: 600;
    }
    .legendbar {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-top: 12px;
      padding: 8px;
      background: var(--card-background-color);
      border-radius: 12px;
      font-size: 12px;
    }
    .legendbar > div {
      display: grid;
      grid-template-columns: 30px 1fr;
      grid-template-rows: auto auto;
      column-gap: 6px;
      align-items: center;
    }
    .legendbar .lg,
    .legendbar .dot {
      grid-row: 1 / span 2;
      width: 28px;
      height: 28px;
    }
    .legendbar .dot {
      border-radius: 50%;
      background: var(--divider-color);
      border: 2px solid var(--secondary-text-color);
      box-sizing: border-box;
    }
    .legendbar small {
      color: var(--secondary-text-color);
      font-size: 11px;
    }
    .legendbar .amber {
      color: #f59e0b;
    }
    .legendbar .red {
      color: #ef4444;
    }
    .rightcol {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    /* prova: layout "split": boiler, caldaia e stufa in tre schede alte uguali, termostato in una striscia sotto */
    .layout.split {
      grid-template-columns: 1fr;
    }
    .boilerpanel {
      background: var(--secondary-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 20px;
      padding: 8px 6px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-width: 0;
    }
    .splitthermo {
      min-width: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 12px;
    }
    .roomsbox {
      min-width: 0;
    }
    .missingbox {
      background: var(--secondary-background-color);
      border: 1px dashed var(--divider-color);
      border-radius: 20px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      align-items: flex-start;
      justify-content: center;
      font-size: 14px;
      color: var(--secondary-text-color);
      min-width: 0;
    }
    .missingbox b {
      color: var(--primary-text-color);
      font-size: 15px;
    }
    .missingbox .missingdiag {
      font-size: 12px;
      font-family: monospace;
      word-break: break-word;
    }
    .missingbox button {
      min-height: 44px;
      border-radius: 22px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      padding: 0 18px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    /* scheda completa della stufa: stesso sfondo, bordo e angoli delle altre schede; le tessere prendono il colore delle tessere della caldaia */
    .stufapanel {
      background: var(--secondary-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 20px;
      overflow: hidden;
      min-width: 0;
    }
    .stufapanel.fit {
      position: relative;
    }
    /* a schede larghe la scheda della stufa non allunga la riga: sta nel pannello, scalata se serve (--fit) */
    .stufapanel.fit .stufafull {
      position: absolute;
      top: 0;
      left: 0;
      width: calc(100% / var(--fit, 1));
      height: calc(100% / var(--fit, 1));
      transform: scale(var(--fit, 1));
      transform-origin: top left;
    }
    .stufafull {
      min-width: 0;
      --ha-card-background: transparent;
      --ha-card-box-shadow: none;
      --ha-card-border-width: 0px;
      --secondary-background-color: var(--card-background-color);
    }
    @container (min-width: 1150px) {
      .layout.split {
        grid-template-columns: var(--cols, minmax(0, 1fr) minmax(0, 1.15fr) minmax(0, 1fr));
        align-items: stretch;
      }
      .layout.split > .splitthermo {
        grid-column: 1 / -1;
      }
      /* con le stanze il termostato sta su meta' riga e la scheda delle stanze sull'altra meta' */
      .layout.split > .splitthermo.two {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        align-items: stretch;
      }
      .layout.split svg.boiler {
        margin: 0 auto;
      }
      .layout.split svg.boiler .tv {
        font-size: 19px;
      }
    }
    /* le coppie etichetta/valore dello stato: nel layout normale restano figli diretti della griglia */
    .scp {
      display: contents;
    }
    /* figura Polygon del layout split */
    .top.figure {
      display: block;
    }
    .polyfig {
      display: block;
      width: 100%;
      max-width: 520px;
      margin: 0 auto;
      height: auto;
    }
    .polyfig .cabinet {
      cursor: pointer;
      outline: none;
    }
    .polyfig .chartbtn {
      cursor: pointer;
    }
    .polyfig .chartbtn rect {
      fill: #334155;
      stroke: #64748b;
      stroke-width: 1;
    }
    .polyfig .chartbtn polyline {
      stroke: #fbbf24;
    }
    .polyfig .chartbtn text {
      fill: #e2e8f0;
    }
    .polyfig .chartbtn:hover rect,
    .polyfig .chartbtn:focus-visible rect {
      fill: #475569;
      stroke: #fbbf24;
    }
    .polyfig .cabinet:hover > rect:first-child,
    .polyfig .cabinet:focus-visible > rect:first-child {
      stroke: var(--primary-color, #03a9f4);
    }
    .polyfig .flicker {
      transform-origin: 272px 156px;
    }
    .polyfig.work .flicker,
    .polyfig.start .flicker {
      animation: flicker 1.6s ease-in-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      .polyfig .flicker {
        animation: none !important;
      }
    }
    .sp {
      fill: rgba(148, 163, 184, 0.28);
    }
    .sp.work {
      fill: rgba(34, 197, 94, 0.28);
    }
    .sp.start,
    .sp.wait {
      fill: rgba(245, 158, 11, 0.3);
    }
    .sp.stopping {
      fill: rgba(96, 165, 250, 0.3);
    }
    .spt {
      fill: #cbd5e1;
    }
    .spt.work {
      fill: #4ade80;
    }
    .spt.start,
    .spt.wait {
      fill: #fbbf24;
    }
    .spt.stopping {
      fill: #93c5fd;
    }
    /* prova: sintesi della stufa a pellet a destra della scheda della caldaia (sotto 1150 px una sopra l'altra) */
    .stoverow {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    @container (min-width: 1150px) {
      .stoverow {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 164px;
        align-items: stretch;
      }
    }
    .stufa {
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: var(--secondary-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 20px;
      padding: 14px;
    }
    .stufa h3 {
      margin: 0;
      text-align: center;
      font-size: 17px;
    }
    .sumstate {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .statepill.st-spenta {
      background: rgba(107, 114, 128, 0.25);
    }
    .statepill.st-accensione {
      background: rgba(245, 158, 11, 0.25);
      color: #f59e0b;
    }
    .statepill.st-accesa {
      background: rgba(239, 68, 68, 0.22);
      color: #ef4444;
    }
    .statepill.st-spegnimento {
      background: rgba(96, 165, 250, 0.25);
      color: #60a5fa;
    }
    .statepill.st-non_disponibile {
      background: rgba(220, 38, 38, 0.2);
      color: #dc2626;
    }
    .sumrow {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .stufa .statepill {
      white-space: nowrap;
      font-size: 15px;
      padding: 3px 12px;
    }
    .stufa .mid {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 10px;
    }
    @container (min-width: 1150px) {
      .stufa .sumrow {
        flex-direction: column;
        gap: 0;
        text-align: center;
      }
      .stufa .sumrow b {
        font-size: 15px;
      }
    }
    .sbtn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-height: 52px;
      padding: 8px 12px;
      border: none;
      border-radius: 14px;
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      font: inherit;
      font-size: 17px;
      font-weight: 700;
      cursor: pointer;
    }
    .sbtn small {
      font-size: 12.5px;
      font-weight: 400;
      opacity: 0.9;
    }
    .sbtn.stop {
      background: #ef4444;
    }
    .sbtn.armed {
      background: #f59e0b;
    }
    .sbtn.off,
    .sbtn:disabled {
      background: var(--secondary-background-color);
      color: var(--secondary-text-color);
      border: 1px solid var(--divider-color);
      cursor: default;
    }
    .more.full {
      width: 100%;
      min-height: 44px;
    }
    .more {
      white-space: nowrap;
    }
    .restorebtn {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 40px;
      padding: 0 14px;
      border: 0;
      border-radius: 10px;
      background: #ef4444;
      color: #fff;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .restorebtn ha-icon {
      --mdc-icon-size: 20px;
    }
    .ashbar {
      display: flex;
      gap: 10px;
      align-items: center;
      margin-top: 8px;
      padding: 6px 12px;
      border-radius: 10px;
      background: rgba(245, 158, 11, 0.16);
      color: var(--primary-text-color);
      font-size: 14px;
    }
    .ashbar.due {
      background: rgba(245, 158, 11, 0.3);
      font-weight: 600;
    }
    .ashbar ha-icon {
      --mdc-icon-size: 22px;
      color: #f59e0b;
    }
    .ashbtn {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 40px;
      padding: 0 14px;
      border: 0;
      border-radius: 10px;
      background: #f59e0b;
      color: #fff;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .ashbtn ha-icon {
      --mdc-icon-size: 20px;
    }
    .alarmbar {
      display: flex;
      gap: 10px;
      align-items: center;
      margin-top: 8px;
      padding: 6px 12px;
      border-radius: 10px;
      background: rgba(239, 68, 68, 0.16);
      color: #ef4444;
      font-size: 14px;
    }
    .more {
      margin-left: auto;
      min-height: 36px;
      padding: 4px 12px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font-size: 13px;
      cursor: pointer;
    }
    .counters {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .tiles {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-top: 12px;
    }
    /* scheda della caldaia stretta: le quattro tessere restano in una riga, con carattere piu' piccolo */
    @container (max-width: 520px) {
      .tiles {
        gap: 6px;
      }
      .tile {
        padding: 6px 8px;
      }
      .tile .tl {
        font-size: 10.5px;
      }
      .tile .tv {
        font-size: 15px;
      }
    }
    .tile {
      background: var(--card-background-color);
      border-radius: 10px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .tilebtn {
      font: inherit;
      color: inherit;
      text-align: left;
      border: none;
      cursor: pointer;
    }
    .tsub {
      font-size: 11px;
      color: #f59e0b;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tv {
      font-size: 18px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .counters {
      margin-top: 12px;
      padding: 8px 12px;
      border-radius: 10px;
      background: color-mix(in srgb, #f59e0b 14%, transparent);
    }
    .counters > div {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 18px;
      font-size: 15px;
    }
    .chips {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-top: 12px;
    }
    .chip {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 6px 4px;
      border-radius: 18px;
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      font-size: 11px;
      color: var(--secondary-text-color);
      text-align: center;
    }
    .chip b {
      font-size: 14px;
      color: var(--primary-text-color);
    }
    .chip.yes {
      border-color: #22c55e;
    }
    .chip.yes b {
      color: #22c55e;
    }
    .look {
      display: none;
    }
  `;
}

// Il nome `impianto-overview-card` e l'elenco delle schede li gestisce Home Hubcasale (src/cards.ts).
