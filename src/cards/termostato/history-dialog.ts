import { LitElement, html, css, nothing, svg } from "lit";
import { property, state } from "lit/decorators.js";
import { dialogStyles } from "./dialog-style";
import { fmtTemp } from "./card-logic";
import { parseNumeric, parseStates, type Pt, type RawState, type StatePt } from "../impianto/charts-logic";
import { HISTORY_RANGES, floorAt, futureMs, onBands, scheduleTargetAt, segAt, stepSegments, timeTicks, valueAt, yRange, type Seg } from "./history-logic";
import type { HomeAssistant, TermoInfo } from "./types";

const W_MAX = 720;
const H = 300;
const ML = 40;
const MR = 12;
const MT = 12;
const MB = 34;
const BAND_H = 8;
const COL = { temp: "#4FC3F7", prog: "#FF9800", day: "#FFD54F", night: "#9FA8DA", heat: "#EF5350" };
const RANGE_KEY = "home-hubcasale-termostato-grafico-ore";

/** Finestra «Grafico»: temperatura della casa nelle ultime ore, fascia del programma, minime di giorno e di notte e
 * periodi in cui il riscaldamento chiedeva calore. Programma e minime sono quelli impostati adesso. */
export class TermostatoHistoryDialog extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) info!: TermoInfo;
  @state() private _hours = 24;
  @state() private _temp: Pt[] = [];
  @state() private _heat: StatePt[] = [];
  @state() private _busy = false;
  @state() private _error = "";
  @state() private _cursor: number | null = null;
  /** larghezza vera del grafico in pixel: le scritte restano della stessa misura anche sul telefono */
  @state() private _w = 640;
  private _ro?: ResizeObserver;
  private _now = Date.now();
  private _onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") this._close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKey);
    try {
      const h = Number(localStorage.getItem(RANGE_KEY));
      if (HISTORY_RANGES.some((r) => r.hours === h)) this._hours = h;
    } catch {
      /* niente memoria del browser: si parte da 24 ore */
    }
    void this._load();
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
    this._ro?.disconnect();
  }
  firstUpdated(): void {
    const box = this.renderRoot.querySelector(".chart");
    if (!box || typeof ResizeObserver === "undefined") return;
    this._ro = new ResizeObserver((e) => {
      const w = Math.round(Math.min(W_MAX, Math.max(280, e[0].contentRect.width)));
      if (Math.abs(w - this._w) > 4) this._w = w;
    });
    this._ro.observe(box);
  }
  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
    this.remove();
  }

  private _setHours(h: number): void {
    this._hours = h;
    try {
      localStorage.setItem(RANGE_KEY, String(h));
    } catch {
      /* va bene lo stesso */
    }
    void this._load();
  }

  /** L'entità della temperatura: il sensore delle stanze se c'è, altrimenti la sonda del termostato (attributo). */
  private async _load(): Promise<void> {
    const temp = this.info.sources.temperature_sensor;
    const heat = this.info.entities?.sta_scaldando;
    this._busy = true;
    this._error = "";
    this._now = Date.now();
    const ids = [temp ?? this.info.sources.climate, heat].filter((x): x is string => !!x);
    try {
      const cw = this.hass.callWS as unknown as (m: Record<string, unknown>) => Promise<Record<string, RawState[]>>;
      const raw = await cw.call(this.hass, {
        type: "history/history_during_period",
        start_time: new Date(this._now - this._hours * 3600000).toISOString(),
        end_time: new Date(this._now).toISOString(),
        entity_ids: ids,
        include_start_time_state: true,
        significant_changes_only: false,
        minimal_response: !!temp,
        no_attributes: !!temp,
      });
      if (temp) this._temp = parseNumeric(raw[temp]);
      else {
        // senza sensore: la sonda del termostato sta negli attributi
        const rows = (raw[this.info.sources.climate] ?? []) as (RawState & { a?: Record<string, unknown>; attributes?: Record<string, unknown> })[];
        this._temp = parseNumeric(rows.map((r) => ({ ...r, s: String((r.a ?? r.attributes ?? {}).current_temperature ?? "") })));
      }
      this._heat = heat ? parseStates(raw[heat]) : [];
    } catch (err) {
      this._error = `Storico non disponibile: ${err instanceof Error ? err.message : String(err)}`;
      this._temp = [];
      this._heat = [];
    } finally {
      this._busy = false;
    }
  }

  private _pointer(ev: PointerEvent, x0: number, x1: number, from: number, to: number): void {
    const svgEl = ev.currentTarget as SVGSVGElement;
    const r = svgEl.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * this._w;
    if (x < x0 || x > x1) {
      this._cursor = null;
      return;
    }
    this._cursor = from + ((x - x0) / (x1 - x0)) * (to - from);
  }

  private _chart() {
    const s = this.info.settings;
    const now = this._now;
    const from = now - this._hours * 3600000;
    const to = now + futureMs(this._hours);
    const prog = stepSegments(from, to, (d) => scheduleTargetAt(this.info.schedule, d));
    const floors = stepSegments(from, to, (d) => floorAt(s, d)?.v ?? null);
    const kindAt = (t: number) => floorAt(s, new Date(t))?.kind;
    const day = floors.filter((g) => kindAt(g.t0) === "giorno");
    const night = floors.filter((g) => kindAt(g.t0) === "notte");
    const bands = onBands(this._heat, from, now);
    const vals = [...this._temp.filter((p) => p.t >= from - 3600000).map((p) => p.v), ...prog.map((g) => g.v), ...floors.map((g) => g.v)];
    const { lo, hi } = yRange(vals);
    const x0 = ML;
    const W = this._w;
    const x1 = W - MR;
    const yb = H - MB;
    const xOf = (t: number) => x0 + ((t - from) / (to - from)) * (x1 - x0);
    const yOf = (v: number) => yb - BAND_H - 4 - ((v - lo) / (hi - lo)) * (yb - BAND_H - 4 - MT);
    const step = (segs: Seg[]) => segs.map((g) => `M${xOf(g.t0).toFixed(1)},${yOf(g.v).toFixed(1)}H${xOf(g.t1).toFixed(1)}`).join("");
    // temperatura: dal valore all'inizio della finestra fino ad adesso
    const pts = this._temp.filter((p) => p.t <= now);
    const start = valueAt(pts, from);
    const inside = pts.filter((p) => p.t > from);
    const line = [...(start !== null ? [{ t: from, v: start }] : []), ...inside, ...(pts.length ? [{ t: now, v: pts[pts.length - 1].v }] : [])];
    const tPath = line.map((p, i) => `${i ? "L" : "M"}${xOf(p.t).toFixed(1)},${yOf(p.v).toFixed(1)}`).join("");
    const yTicks: number[] = [];
    const every = hi - lo > 6 ? 2 : 1;
    for (let v = Math.ceil(lo); v <= hi; v += every) yTicks.push(v);
    const ticks = timeTicks(from, to, this._hours, Math.max(3, Math.floor((x1 - x0) / 46)));
    const hhmm = (t: number) => new Date(t).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
    const dayLabel = (t: number) => new Date(t).toLocaleDateString("it-IT", { weekday: "short" });
    const c = this._cursor;
    const cv = c === null ? null : { t: c <= now ? valueAt(pts, c) : null, p: segAt(prog, c), f: segAt(floors, c), k: kindAt(c ?? 0), h: bands.some((b) => c >= b.t0 && c < b.t1) };
    return html`
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafico della temperatura della casa"
        @pointermove=${(e: PointerEvent) => this._pointer(e, x0, x1, from, to)} @pointerdown=${(e: PointerEvent) => this._pointer(e, x0, x1, from, to)}
        @pointerleave=${() => (this._cursor = null)}>
        <rect class="future" x=${xOf(now)} y=${MT} width=${x1 - xOf(now)} height=${yb - MT} />
        ${yTicks.map((v) => svg`<line class="grid" x1=${x0} x2=${x1} y1=${yOf(v)} y2=${yOf(v)} /><text class="ax" x=${x0 - 6} y=${yOf(v) + 4} text-anchor="end">${v}°</text>`)}
        ${ticks.map((t) => svg`<line class="vgrid" x1=${xOf(t)} x2=${xOf(t)} y1=${MT} y2=${yb} />
          <text class="ax" x=${xOf(t)} y=${yb + 14} text-anchor="middle">${hhmm(t)}</text>
          ${new Date(t).getHours() === 0 ? svg`<text class="ax day" x=${xOf(t)} y=${yb + 27} text-anchor="middle">${dayLabel(t)}</text>` : nothing}`)}
        ${bands.map((b) => svg`<rect class="heat" x=${xOf(b.t0)} y=${MT} width=${Math.max(1, xOf(b.t1) - xOf(b.t0))} height=${yb - MT - BAND_H - 2} />
          <rect x=${xOf(b.t0)} y=${yb - BAND_H} width=${Math.max(1, xOf(b.t1) - xOf(b.t0))} height=${BAND_H} rx="2" fill=${COL.heat} />`)}
        <path class="set" d=${step(night)} stroke=${COL.night} stroke-dasharray="6 4" />
        <path class="set" d=${step(day)} stroke=${COL.day} stroke-dasharray="6 4" />
        <path class="set prog" d=${step(prog)} stroke=${COL.prog} />
        <path class="temp" d=${tPath} stroke=${COL.temp} />
        <line class="now" x1=${xOf(now)} x2=${xOf(now)} y1=${MT} y2=${yb} />
        <text class="ax now-l" x=${xOf(now) + 4} y=${MT + 10}>adesso</text>
        ${c !== null ? svg`<line class="cursor" x1=${xOf(c)} x2=${xOf(c)} y1=${MT} y2=${yb} />
          ${cv?.t != null ? svg`<circle cx=${xOf(c)} cy=${yOf(cv.t)} r="4" fill=${COL.temp} />` : nothing}` : nothing}
      </svg>
      <div class="readout">
        ${c === null || !cv
          ? html`<span class="muted">Tocca il grafico per leggere i valori.</span>`
          : html`<b>${new Date(c).toLocaleString("it-IT", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</b>
              ${cv.t !== null ? html`<span>casa <b>${fmtTemp(cv.t)} °C</b></span>` : nothing}
              <span>programma <b>${cv.p === null ? "fuori fascia" : `${fmtTemp(cv.p)} °C`}</b></span>
              ${cv.f !== null ? html`<span>minima di ${cv.k} <b>${fmtTemp(cv.f)} °C</b></span>` : nothing}
              ${c <= now ? html`<span>${cv.h ? "chiedeva calore" : "fermo"}</span>` : html`<span class="muted">previsto</span>`}`}
      </div>
      <div class="legend">
        <span><i style="background:${COL.temp}"></i>Casa</span>
        <span><i style="background:${COL.prog}"></i>Programma</span>
        ${s.floor_enabled
          ? html`<span><i class="dash" style="border-color:${COL.day}"></i>Minima di giorno ${fmtTemp(s.floor_day)} °C</span>
              <span><i class="dash" style="border-color:${COL.night}"></i>Minima di notte ${fmtTemp(s.floor_night)} °C (${s.floor_night_start}–${s.floor_night_end})</span>`
          : html`<span class="muted">Minime spente</span>`}
        <span><i style="background:${COL.heat}"></i>Chiedeva calore</span>
      </div>
      ${this.info.schedule.enabled ? nothing : html`<div class="note">Programma spento: nessuna fascia.</div>`}
      <div class="note">Programma e minime sono quelli impostati adesso, anche per le ore passate. A destra di «adesso» quelli previsti.</div>`;
  }

  render() {
    if (!this.hass || !this.info) return nothing;
    return html`
      <div class="backdrop" @click=${(e: Event) => e.target === e.currentTarget && this._close()}>
        <div class="panel wide" role="dialog" aria-modal="true" aria-label="Grafico della temperatura">
          <div class="head">
            <div class="title">Temperatura della casa</div>
            <button class="x" aria-label="Chiudi" @click=${() => this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="chips" role="group" aria-label="Periodo">
              ${HISTORY_RANGES.map((r) => html`<button class=${r.hours === this._hours ? "chip on" : "chip"} aria-pressed=${r.hours === this._hours ? "true" : "false"} @click=${() => this._setHours(r.hours)}>${r.label}</button>`)}
            </div>
            ${this._error ? html`<div class="err">${this._error}</div>` : nothing}
            <div class="chart ${this._busy ? "busy" : ""}">${this._chart()}</div>
          </div>
        </div>
      </div>`;
  }

  static styles = [
    dialogStyles,
    css`
      .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
      .chip { min-height: 44px; padding: 8px 16px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; font-size: 0.95rem; cursor: pointer; }
      .chip.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .chart { position: relative; }
      .chart.busy { opacity: 0.5; }
      svg { width: 100%; height: auto; display: block; touch-action: pan-y; user-select: none; }
      .grid { stroke: var(--divider-color, #444); stroke-width: 1; opacity: 0.6; }
      .vgrid { stroke: var(--divider-color, #444); stroke-width: 1; opacity: 0.35; }
      .ax { fill: var(--secondary-text-color, #9aa4b1); font-size: 11px; }
      .ax.day { font-weight: 600; }
      .future { fill: var(--secondary-text-color, #888); opacity: 0.07; }
      .heat { fill: #ef5350; opacity: 0.1; }
      .set { fill: none; stroke-width: 2; }
      .set.prog { stroke-width: 3; }
      .temp { fill: none; stroke-width: 2.5; stroke-linejoin: round; }
      .now { stroke: var(--primary-text-color, #ddd); stroke-width: 1; stroke-dasharray: 2 3; opacity: 0.7; }
      .now-l { fill: var(--secondary-text-color, #9aa4b1); font-size: 10px; }
      .cursor { stroke: var(--primary-text-color, #ddd); stroke-width: 1; opacity: 0.6; }
      .readout { display: flex; flex-wrap: wrap; gap: 4px 14px; min-height: 24px; padding: 6px 2px; font-size: 0.9rem; }
      .legend { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 0.82rem; color: var(--secondary-text-color, #9aa4b1); padding: 4px 2px; }
      .legend i { display: inline-block; width: 16px; height: 4px; border-radius: 2px; vertical-align: middle; margin-right: 6px; }
      .legend i.dash { height: 0; border-top: 3px dashed; border-radius: 0; background: none; }
      .muted { color: var(--secondary-text-color, #9aa4b1); }
      .note { font-size: 0.78rem; color: var(--secondary-text-color, #9aa4b1); padding-top: 4px; }
      .err { color: #ef5350; font-size: 0.85rem; padding: 6px 0; }
    `,
  ];
}

if (!customElements.get("termostato-history-dialog")) customElements.define("termostato-history-dialog", TermostatoHistoryDialog);
