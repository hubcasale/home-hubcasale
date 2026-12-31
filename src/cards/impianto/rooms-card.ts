import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import type { HomeAssistant } from "./types";
import type { ImpiantoChartsDialog } from "./charts-dialog";
import "./goals-dialog";
import type { ImpiantoGoalsDialog } from "./goals-dialog";
import { parseNumeric, type Pt, type RawState } from "./charts-logic";
import { trendOf, type Trend } from "./plant-logic";
import type { PlantEntities } from "./plant-card";
import {
  BAR_MAX,
  BAR_MIN,
  TEMP_COLOR,
  barFraction,
  fmtNum,
  humClass,
  normalizeRooms,
  roomExists,
  roomGoal,
  roomValues,
  shortName,
  summarize,
  tempClass,
  toNum,
  type RoomGoal,
  type HumClass,
  type RoomValue,
} from "./rooms-logic";
import { closeText, openFor, openWindows, windowName, type OpenWindow } from "./casa-logic";

// nome della scheda: impianto-rooms-card (registrata da Home Hubcasale, src/cards.ts)

interface RoomsConfig {
  type?: string;
  /** titolo della scheda (predefinito «Stanze») */
  title?: string;
  /** stanze con i loro sensori (predefinito: soggiorno, cucina, 3 camere e 2 bagni) */
  rooms?: unknown;
  /** termostato di cui mostrare l'obiettivo come linea tratteggiata (predefinito climate.termostato) */
  target_entity?: string;
  /** dentro un'altra scheda (senza riquadro proprio) */
  embedded?: boolean;
  /** sensore dello stato della caldaia, per la striscia di stato dei grafici */
  stove_state?: string;
}

/** Tendenza delle stanze: si guarda l'ultima ora, e conta da 0,2 °C (le stanze cambiano piano, le sonde del puffer no). */
export const ROOM_TREND_WINDOW_MIN = 60;
export const ROOM_TREND_MIN_DELTA = 0.2;

const HUM_COLOR: Record<HumClass, string> = { bad: "#f87171", amber: "#fbbf24", ok: "#4ade80", dry: "#60a5fa" };

/**
 * Scheda «Stanze»: temperatura e umidità di ogni stanza in colonne affiancate, con la linea dell'obiettivo del termostato,
 * tre chip di sintesi (più calda, più fredda, umidità alta). Un tocco su una stanza apre i grafici delle ultime ore.
 */
export class ImpiantoRoomsCard extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @state() private _config: RoomsConfig = {};
  private _dialog?: ImpiantoChartsDialog;
  private _goals?: ImpiantoGoalsDialog;
  @state() private _trendPts: Record<string, Pt[]> = {};
  private _trendTimer?: number;
  private _trendLoadedAt = 0;

  connectedCallback(): void {
    super.connectedCallback();
    this._trendTimer = window.setInterval(() => void this._loadTrends(), 5 * 60000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._trendTimer) window.clearInterval(this._trendTimer);
    this._trendTimer = undefined;
  }

  protected updated(changed: Map<string, unknown>): void {
    if (changed.has("hass") && this._goals) this._goals.hass = this.hass;
    if (changed.has("hass") && this.hass && this._trendLoadedAt === 0) void this._loadTrends();
  }

  /** Carica l'ultima ora di temperature delle stanze, per la freccia della tendenza. */
  private async _loadTrends(): Promise<void> {
    if (!this.hass) return;
    this._trendLoadedAt = Date.now();
    const ids = [...new Set(this._rooms.map((r) => r.temperature))].filter((id) => !!id && this.hass.states[id] !== undefined);
    if (!ids.length) return;
    const now = Date.now();
    try {
      const cw = this.hass.callWS as unknown as (m: Record<string, unknown>) => Promise<Record<string, RawState[]>>;
      const raw = await cw.call(this.hass, {
        type: "history/history_during_period",
        start_time: new Date(now - (ROOM_TREND_WINDOW_MIN + 10) * 60000).toISOString(),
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

  /** Freccia sopra la colonna: ▲ sale, ▼ scende, = stabile nell'ultima ora; niente se non si sa. */
  private _trendMark(v: RoomValue, bottom: string) {
    const t: Trend = trendOf(this._trendPts[v.room.temperature] ?? [], Date.now(), v.t, ROOM_TREND_WINDOW_MIN, ROOM_TREND_MIN_DELTA);
    if (!t) return nothing;
    if (t === "flat") return html`<span class="trend flat" style="bottom:${bottom}" title="stabile nell'ultima ora">=</span>`;
    return html`<span class="trend" style="bottom:${bottom};color:${t === "up" ? "#ef4444" : "#3b82f6"}" title=${t === "up" ? "sale nell'ultima ora" : "scende nell'ultima ora"}>${t === "up" ? "▲" : "▼"}</span>`;
  }

  setConfig(config: RoomsConfig): void {
    this._config = { ...config };
  }

  getCardSize(): number {
    return 5;
  }

  private get _rooms() {
    return normalizeRooms(this._config.rooms);
  }

  /** Le stanze da mostrare: tutte quelle della configurazione, ma solo se almeno un sensore esiste in Home Assistant. */
  private _values(): RoomValue[] | null {
    if (!this.hass) return null;
    const rooms = this._rooms;
    const exists = (id: string) => !!id && this.hass.states[id] !== undefined;
    if (!rooms.some((r) => roomExists(r, exists))) return null;
    return roomValues(rooms, (id) => this.hass.states[id]?.state);
  }

  private _target(): number | null {
    const id = this._config.target_entity ?? "climate.termostato";
    // se il riscaldamento segue un sensore delle stanze, sul termostato cè solo lobiettivo che lo fa scaldare o
    // fermare: quello voluto lo dice il sensore «Modalità» del termostato di Home Hubcasale
    const mode = this._modeSensor();
    if (mode) {
      const wanted = toNum(String(mode.attributes?.obiettivo ?? ""));
      if (wanted !== null) return wanted;
    }
    return toNum(String(this.hass?.states[id]?.attributes?.temperature ?? ""));
  }

  private _modeId = "";
  private _modeSought = 0;
  /** Il sensore «Modalità» del termostato, solo mentre regola col sensore collegato (cercato una volta, poi ricordato). */
  private _modeSensor() {
    const states = this.hass?.states ?? {};
    if (!this._modeId && Date.now() - this._modeSought > 30000) {
      // non trovato (ancora): si riprova ogni tanto, l'integrazione può caricarsi dopo la scheda
      this._modeSought = Date.now();
      this._modeId = Object.keys(states).find((k) => k.startsWith("sensor.") && states[k].attributes?.regola_col_sensore !== undefined) ?? "";
    }
    const st = this._modeId ? states[this._modeId] : undefined;
    return st && st.attributes?.regola_col_sensore === true ? st : undefined;
  }

  private _winId = "";
  private _winSought = 0;
  /** Le finestre aperte: dal sensore «Finestre da chiudere» di Home Hubcasale (cercato una volta, poi ricordato). */
  private _windows(): OpenWindow[] {
    const states = this.hass?.states ?? {};
    if ((!this._winId || !states[this._winId]) && Date.now() - this._winSought > 30000) {
      this._winSought = Date.now();
      this._winId = Object.keys(states).find((k) => k.startsWith("binary_sensor.") && Array.isArray(states[k].attributes?.finestre_aperte)) ?? "";
    }
    return openWindows(this._winId ? states[this._winId] : undefined);
  }

  /** Icona sulla stanza con una finestra aperta: arancione quando va chiusa. */
  private _windowMark(wins: OpenWindow[]) {
    if (!wins.length) return nothing;
    const late = wins.some((w) => w.da_chiudere);
    const text = wins.map((w) => `${windowName(w.nome)}: finestra aperta da ${openFor(w.da, Date.now())}`).join(", ");
    return html`<span class=${late ? "win late" : "win"} title=${text} role="img" aria-label=${text}><ha-icon icon="mdi:window-open"></ha-icon></span>`;
  }

  private _open(roomId: string): void {
    if (this._dialog) return;
    const d = document.createElement("impianto-charts-dialog") as ImpiantoChartsDialog;
    d.hass = this.hass;
    d.entities = { stove_state: this._config.stove_state ?? "sensor.casale_stato" } as unknown as PlantEntities;
    d.rooms = this._rooms;
    d.focusRoom = roomId;
    d.addEventListener("closed", () => {
      this._dialog = undefined;
    });
    document.body.appendChild(d);
    this._dialog = d;
  }

  /** Finestra con gli obiettivi delle stanze che hanno un termostato loro. */
  private _openGoals(): void {
    if (this._goals) return;
    const d = document.createElement("impianto-goals-dialog") as ImpiantoGoalsDialog;
    d.hass = this.hass;
    d.rooms = this._rooms;
    d.addEventListener("closed", () => {
      this._goals = undefined;
    });
    document.body.appendChild(d);
    this._goals = d;
  }

  /** Lineetta dell'obiettivo sulla colonna della stanza. */
  private _goalTick(g: RoomGoal | null) {
    if (!g) return nothing;
    return html`<div class="goal" style="bottom:${(barFraction(g.target) * 100).toFixed(1)}%" title=${`obiettivo ${fmtNum(g.target)} °C`}></div>`;
  }

  /** Apertura della valvola termostatica: arancione se passa acqua, grigia se è chiusa. */
  private _valve(v: RoomValue) {
    if (v.v === undefined) return html`<div class="valve none"></div>`;
    const open = v.v !== null && v.v >= 0.5;
    return html`<div class=${open ? "valve open" : "valve"}><ha-icon icon=${v.v === null || open ? "mdi:radiator" : "mdi:radiator-disabled"}></ha-icon><span>${v.v === null ? "–" : html`${Math.round(v.v)}<span class="pc"> %</span>`}</span></div>`;
  }

  private _column(v: RoomValue, wins: OpenWindow[], valves: boolean) {
    const missing = v.t === null && v.h === null;
    const color = v.t === null ? "var(--secondary-text-color)" : TEMP_COLOR[tempClass(v.t)];
    const frac = v.t === null ? 0.04 : Math.max(0.1, barFraction(v.t));
    const goal = v.room.climate ? roomGoal(this.hass.states[v.room.climate]) : null;
    // la freccia sta sopra la colonna e sopra la lineetta dell'obiettivo, se è più in alto
    const top = `calc(max(${(Math.max(frac, goal ? barFraction(goal.target) : 0) * 100).toFixed(1)}%, 26px) + ${goal ? 4 : 2}px)`;
    const hcol = v.h === null ? "var(--secondary-text-color)" : HUM_COLOR[humClass(v.h)];
    const vtext = v.v === undefined ? "" : v.v === null ? ", valvola sconosciuta" : v.v < 0.5 ? ", valvola chiusa" : `, valvola aperta al ${Math.round(v.v)} %`;
    const title = missing ? `${v.room.name}: sensore non disponibile` : `${v.room.name}: ${fmtNum(v.t)} °C, umidità ${v.h === null ? "–" : `${Math.round(v.h)} %`}${vtext}`;
    return html`
      <div class=${missing ? "col off" : "col"} role=${missing ? "presentation" : "button"} tabindex=${missing ? "-1" : "0"} title=${title}
        @click=${() => !missing && this._open(v.room.id)}
        @keydown=${(e: KeyboardEvent) => !missing && (e.key === "Enter" || e.key === " ") && this._open(v.room.id)}>
        <div class=${goal ? "plot wgoal" : "plot"}>
          ${missing ? nothing : this._trendMark(v, top)}
          <div class="bar" style="height:${(frac * 100).toFixed(1)}%;background:${missing ? "var(--divider-color)" : color}">
            <span>${fmtNum(v.t)}</span>
            ${this._windowMark(wins)}
          </div>
          ${this._goalTick(goal)}
        </div>
        <div class="hum" style="color:${hcol}">${valves && v.h !== null ? html`<ha-icon icon="mdi:water"></ha-icon>` : nothing}<span>${v.h === null ? "–" : `${Math.round(v.h)} %`}</span></div>
        ${valves ? this._valve(v) : nothing}
        <div class="nm">${shortName(v.room)}</div>
      </div>
    `;
  }

  render() {
    const values = this._values();
    if (!values) return nothing;
    const sum = summarize(values);
    const target = this._target();
    const embedded = this._config.embedded === true;
    const wins = this._windows();
    const valves = values.some((v) => v.v !== undefined);
    const shown = new Set(values.map((v) => v.room.temperature));
    // aperte da poco in stanze che qui non ci sono (o senza stanza): si dicono con un'etichetta
    const elsewhere = wins.filter((w) => !w.da_chiudere && !shown.has(w.stanza));
    const close = closeText(wins, Date.now());
    const goals = this._rooms.some((r) => r.climate && this.hass.states[r.climate]);
    // con un obiettivo per stanza la linea unica della casa non dice più niente
    const targetFrac = goals || target === null || target < BAR_MIN || target > BAR_MAX ? null : barFraction(target);
    const body = html`
      <div class="rooms ${valves ? "valves" : ""} ${values.length > 8 ? "many" : ""}">
        <div class="head">
          <h3>${this._config.title ?? "Stanze"}</h3>
          <div class="sum">
          ${sum.warmest ? html`<div class="chip">Calda: <b style="color:${TEMP_COLOR.warm}">${shortName(sum.warmest.room)} ${fmtNum(sum.warmest.t)} °C</b></div>` : nothing}
          ${sum.coolest && sum.coolest !== sum.warmest
            ? html`<div class="chip">Fredda: <b style="color:${TEMP_COLOR.cool}">${shortName(sum.coolest.room)} ${fmtNum(sum.coolest.t)} °C</b></div>`
            : nothing}
          ${sum.humid.map((h) => html`<div class="chip bad">Umidità: <b>${shortName(h.room)} ${Math.round(h.h as number)} %</b></div>`)}
          ${elsewhere.map((w) => html`<div class="chip">Aperta: <b>${windowName(w.nome)}</b></div>`)}
          </div>
          ${goals ? html`<button class="goals" @click=${() => this._openGoals()}><ha-icon icon="mdi:thermostat"></ha-icon><span>Obiettivi</span></button>` : nothing}
        </div>
        ${close ? html`<div class="close" role="alert"><ha-icon icon="mdi:window-open"></ha-icon><span>${close}</span></div>` : nothing}
        <div class="area" style="--n:${values.length}">
          ${targetFrac === null
            ? nothing
            : html`<div class="tline" style="bottom:calc(var(--below) + (100% - var(--below)) * ${targetFrac.toFixed(4)})"><span>obiettivo ${fmtNum(target)}</span></div>`}
          ${values.map((v) => this._column(v, wins.filter((w) => w.stanza && w.stanza === v.room.temperature), valves))}
        </div>
      </div>
    `;
    return embedded ? html`<div class="embed">${body}</div>` : html`<ha-card>${body}</ha-card>`;
  }

  static styles = css`
    :host {
      display: block;
      container-type: inline-size;
    }
    ha-card {
      overflow: hidden;
    }
    .embed {
      background: var(--secondary-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 20px;
      height: 100%;
      box-sizing: border-box;
    }
    .rooms {
      padding: 10px 14px 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      height: 100%;
      box-sizing: border-box;
      /* spazio sotto le colonne: umidità (6 + 20) e nome su due righe (3 + 27) */
      --below: 56px;
    }
    /* una riga in più per l'apertura delle valvole (3 + 20) */
    .rooms.valves {
      --below: 79px;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px 10px;
      min-width: 0;
    }
    h3 {
      flex: none;
    }
    h3 {
      margin: 0;
      font-size: 17px;
      font-weight: 700;
      color: var(--primary-text-color);
    }
    .sum {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 4px 6px;
    }
    .goals {
      flex: none;
      display: flex;
      align-items: center;
      gap: 5px;
      min-height: 40px;
      padding: 0 12px;
      border-radius: 12px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .goals ha-icon {
      display: flex;
      --mdc-icon-size: 18px;
      color: #fb923c;
    }
    .chip {
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 12px;
      padding: 2px 9px;
      font-size: 11.5px;
      white-space: nowrap;
      color: var(--primary-text-color);
    }
    .chip.bad {
      background: rgba(248, 113, 113, 0.14);
      border-color: rgba(248, 113, 113, 0.55);
    }
    /* finestra aperta da troppo: una riga sola sopra le colonne */
    .close {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 5px 10px;
      border-radius: 10px;
      background: rgba(251, 146, 60, 0.18);
      border: 1px solid rgba(251, 146, 60, 0.6);
      font-size: 13px;
      font-weight: 600;
      line-height: 1.3;
      color: var(--primary-text-color);
    }
    .close ha-icon {
      flex: none;
      --mdc-icon-size: 18px;
      color: #fb923c;
    }
    /* finestra aperta: bollino sopra la colonna, accanto alla freccia (dentro coprirebbe il numero delle stanze fredde) */
    .win {
      position: absolute;
      bottom: calc(100% + 1px);
      right: -9px;
      width: 20px;
      height: 20px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: #e2e8f0;
      color: #1e293b;
      box-shadow: 0 0 0 2px var(--secondary-background-color);
      z-index: 2;
    }
    .win.late {
      background: #fb923c;
      color: #111;
    }
    .win ha-icon {
      --mdc-icon-size: 14px;
      display: flex;
    }
    .area {
      position: relative;
      display: grid;
      grid-template-columns: repeat(var(--n), minmax(0, 1fr));
      gap: 6px;
      flex: 1;
      min-height: 112px;
      /* spazio per la scritta «obiettivo» quando la linea è in cima */
      margin-top: 20px;
    }
    .col {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: 1fr;
      grid-auto-rows: auto;
      align-items: end;
      justify-items: center;
      cursor: pointer;
      outline: none;
      border-radius: 10px;
      min-width: 0;
    }
    .col.off {
      cursor: default;
      opacity: 0.7;
    }
    .col:focus-visible {
      box-shadow: 0 0 0 2px var(--primary-color);
    }
    .plot {
      width: 100%;
      height: 100%;
      min-height: 70px;
      position: relative;
      display: flex;
      align-items: flex-end;
      justify-content: center;
    }
    .bar {
      width: min(46px, 78%);
      border-radius: 8px 8px 4px 4px;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding-top: 6px;
      box-sizing: border-box;
      color: #111;
      font-weight: 700;
      font-size: 13px;
      /* anche la colonna più bassa contiene il suo numero */
      min-height: 26px;
      position: relative;
      z-index: 1;
    }
    /* con la lineetta dell'obiettivo il numero sta in fondo alla colonna, dove non lo copre */
    .wgoal .bar {
      align-items: flex-end;
      padding: 0 0 5px;
    }
    /* obiettivo della stanza: lineetta appena più larga della colonna */
    .goal {
      position: absolute;
      left: 50%;
      width: min(56px, 92%);
      height: 3px;
      margin-bottom: -1.5px;
      transform: translateX(-50%);
      border-radius: 2px;
      background: var(--primary-text-color);
      box-shadow: 0 0 0 1px var(--secondary-background-color);
      z-index: 2;
      pointer-events: none;
    }
    /* freccia della tendenza appena sopra la colonna */
    .trend {
      position: absolute;
      left: 0;
      right: 0;
      text-align: center;
      font-size: 13px;
      line-height: 15px;
      font-weight: 700;
    }
    .trend.flat {
      color: var(--secondary-text-color);
      font-size: 16px;
    }
    .hum,
    .valve {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2px;
    }
    .hum ha-icon,
    .valve ha-icon {
      flex: none;
      display: flex;
      --mdc-icon-size: 12px;
    }
    .valve {
      margin-top: 3px;
      height: 20px;
      font-size: 12.5px;
      font-weight: 700;
      line-height: 16px;
      white-space: nowrap;
      max-width: 100%;
      color: var(--secondary-text-color);
    }
    .valve ha-icon {
      --mdc-icon-size: 15px;
    }
    .valve.open {
      color: #fb923c;
    }
    .hum {
      margin-top: 6px;
      font-size: 12.5px;
      font-weight: 700;
      background: var(--card-background-color);
      border-radius: 10px;
      padding: 2px 9px;
      height: 20px;
      line-height: 16px;
      box-sizing: border-box;
      white-space: nowrap;
      max-width: 100%;
    }
    /* nome: sempre due righe di spazio (così le colonne restano allineate) e a capo anche dentro una parola lunga */
    .nm {
      margin: 3px -3px 0;
      width: calc(100% + 6px);
      height: 27px;
      font-size: 11.5px;
      line-height: 13.5px;
      text-align: center;
      color: var(--secondary-text-color);
      overflow-wrap: anywhere;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
    .tline {
      position: absolute;
      left: 0;
      right: 0;
      border-top: 2px dashed var(--secondary-text-color);
      opacity: 0.8;
      pointer-events: none;
      z-index: 0;
    }
    .tline span {
      position: absolute;
      right: 0;
      top: -19px;
      font-size: 11px;
      color: var(--secondary-text-color);
      background: var(--secondary-background-color);
      padding: 0 4px;
    }
    /* tante stanze in poco spazio: niente goccia e testi un po' più piccoli */
    @container (max-width: 760px) {
      .many .hum {
        padding: 2px 6px;
        font-size: 12px;
      }
      .many .hum ha-icon {
        display: none;
      }
      .many .valve {
        font-size: 11.5px;
        letter-spacing: -0.2px;
      }
      .many .valve ha-icon {
        --mdc-icon-size: 13px;
      }
      .many .nm {
        font-size: 10.5px;
      }
    }
    /* su schermi stretti (telefono) i testi si riducono per non spezzare i nomi */
    @container (max-width: 480px) {
      .rooms {
        padding: 12px 10px 8px;
        --below: 49px;
      }
      .rooms.valves {
        --below: 69px;
      }
      .valve {
        margin-top: 2px;
        height: 18px;
        font-size: 10.5px;
        letter-spacing: -0.3px;
      }
      .valve ha-icon {
        --mdc-icon-size: 12px;
      }
      .hum ha-icon {
        display: none;
      }
      .many .hum {
        font-size: 10.5px;
        padding: 1px 3px;
      }
      .many .nm {
        font-size: 8.5px;
      }
      .many .valve {
        font-size: 10.5px;
        gap: 1px;
      }
      .many .valve ha-icon {
        --mdc-icon-size: 11px;
      }
      /* il segno % non ci sta: lo dice l'icona del termosifone */
      .many .valve .pc {
        display: none;
      }
      .area {
        gap: 3px;
      }
      .nm {
        font-size: 9px;
        letter-spacing: -0.3px;
        height: 22px;
        line-height: 11px;
      }
      .hum {
        font-size: 11px;
        padding: 1px 4px;
        height: 18px;
      }
      .bar {
        font-size: 11px;
        width: 84%;
        min-height: 24px;
      }
      .chip {
        font-size: 12px;
        padding: 4px 10px;
      }
    }
  `;
}

// Il nome `impianto-rooms-card` e l'elenco delle schede li gestisce Home Hubcasale (src/cards.ts).
