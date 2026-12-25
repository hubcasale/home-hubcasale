import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { afterProgramText, minutesLabel, planSentence, planWhen, hmOf, proposeStart, shiftHm, startTime, type PlanAfter, type PlanInfo, type PlanKind, type PlanSlot } from "./plan-logic";

export interface PlanRequest {
  minutes: number;
  start: string | null;
  after: PlanAfter | null;
  temp: number | null;
}

/** Il modulo del timer, uguale per termostato e stufa: quando, per quanto, temperatura, e dopo. Un solo pulsante conferma. */
export class HhTimerForm extends LitElement {
  @property() kind: PlanKind = "termostato";
  @property({ attribute: false }) slots: PlanSlot[] = [];
  @property({ attribute: false }) scheduleEnabled = false;
  @property({ attribute: false }) presets: number[] = [30, 60, 120, 180, 240, 360];
  @property({ attribute: false }) minMinutes = 30;
  @property({ attribute: false }) maxMinutes = 720;
  /** null = senza temperatura (stufa) */
  @property({ attribute: false }) temp: number | null = null;
  @property({ attribute: false }) tempRange: [number, number] = [10, 23];
  @property({ attribute: false }) antigelo = 5;
  /** partenza e «dopo» disponibili (falso col firmware vecchio del termostato a muro) */
  @property({ attribute: false }) planned = true;
  @property({ attribute: false }) existing: PlanInfo | null = null;
  @property({ attribute: false }) busy = false;
  @property({ attribute: false }) note = "";
  /** errore dell'ultimo invio: sta nella parte fissa, sopra il pulsante, così si vede sempre */
  @property({ attribute: false }) error = "";
  @property({ attribute: false }) now = Date.now();

  @state() private _start: string | null = null;
  @state() private _minutes = 120;
  @state() private _after: PlanAfter | null = null;
  private _ready = false;

  willUpdate(): void {
    if (this._ready) return;
    this._ready = true;
    // «Programma» è già scelto solo se l'apparecchio lo sta seguendo: un programma fermo non deve ripartire a sorpresa
    if (this.slots.length === 0) this._after = "riposo";
    else if (this.scheduleEnabled) this._after = "programma";
    this._minutes = Math.min(this.maxMinutes, 120);
    // con un timer che c'è già si parte dai suoi valori: «Sostituisci» cambia solo quello che si tocca
    const t = this.existing;
    if (t && this.planned) {
      if (t.after === "riposo" || (t.after === "programma" && this.slots.length)) this._after = t.after;
      if (!t.running) {
        this._start = hmOf(Date.parse(t.start));
        this._minutes = Math.min(this.maxMinutes, Math.max(this.minMinutes, t.minutes));
      }
    }
  }

  private _fmt(t: number): string {
    return t.toLocaleString("it-IT", { minimumFractionDigits: Number.isInteger(t) ? 0 : 1, maximumFractionDigits: 1 });
  }

  private _bumpMinutes(by: number): void {
    const next = by > 0 ? Math.floor(this._minutes / 15) * 15 + 15 : Math.ceil(this._minutes / 15) * 15 - 15;
    this._minutes = Math.min(this.maxMinutes, Math.max(this.minMinutes, next));
  }

  private _bumpTemp(by: number): void {
    if (this.temp === null) return;
    this.temp = Math.min(this.tempRange[1], Math.max(this.tempRange[0], Math.round((this.temp + by) * 2) / 2));
  }

  private _confirm(): void {
    const detail: PlanRequest = { minutes: this._minutes, start: this.planned ? this._start : null, after: this.planned ? this._after : null, temp: this.temp };
    this.dispatchEvent(new CustomEvent<PlanRequest>("conferma", { detail }));
  }

  private _choice(value: PlanAfter, title: string, sub: string) {
    const on = this._after === value;
    return html`<button class=${on ? "opt on" : "opt"} role="radio" aria-checked=${on ? "true" : "false"} @click=${() => (this._after = value)}>
      <b>${title}</b><span>${sub}</span>
    </button>`;
  }

  render() {
    const from = startTime(this._start, this.now);
    const end = from === null ? null : from + this._minutes * 60000;
    const stove = this.kind === "stufa";
    const missing = this.planned && this._after === null;
    const ready = from !== null && !missing && !this.busy;
    const label = missing
      ? "Scegli cosa fare dopo"
      : this.existing
        ? `Sostituisci: ${from === null ? "…" : this._start === null || from <= this.now ? "adesso" : planWhen(from, this.now)}`
        : this._start === null
          ? stove ? "Accendi adesso" : "Scalda adesso"
          : `Programma per ${from === null ? "…" : planWhen(from, this.now)}`;
    return html`
      ${this.planned
        ? html`<div class="lab">Quando</div>
            <div class="two" role="radiogroup" aria-label="Quando">
              <button class=${this._start === null ? "opt on" : "opt"} role="radio" aria-checked=${this._start === null ? "true" : "false"} @click=${() => (this._start = null)}><b>Adesso</b></button>
              <button class=${this._start !== null ? "opt on" : "opt"} role="radio" aria-checked=${this._start !== null ? "true" : "false"} @click=${() => (this._start = this._start ?? proposeStart(this.now))}><b>A un orario</b></button>
            </div>
            ${this._start === null
              ? nothing
              : html`<div class="step">
                    <button class="st" aria-label="Un quarto d'ora prima" @click=${() => (this._start = shiftHm(this._start!, -15))}>−</button>
                    <input type="time" .value=${this._start} aria-label="Orario di partenza" @change=${(e: Event) => { const v = (e.target as HTMLInputElement).value; if (v) this._start = v; }} />
                    <button class="st" aria-label="Un quarto d'ora dopo" @click=${() => (this._start = shiftHm(this._start!, 15))}>+</button>
                  </div>
                  <div class="sub">${from === null ? "" : planWhen(from, this.now).replace(/ alle .*/, "")}</div>`}`
        : nothing}

      <div class="lab">Per quanto</div>
      <div class="chips">
        ${this.presets.filter((m) => m >= this.minMinutes && m <= this.maxMinutes).map((m) => html`<button class=${this._minutes === m ? "chip on" : "chip"} aria-pressed=${this._minutes === m ? "true" : "false"} @click=${() => (this._minutes = m)}>${minutesLabel(m)}</button>`)}
      </div>
      <div class="step">
        <button class="st" aria-label="Un quarto d'ora in meno" ?disabled=${this._minutes <= this.minMinutes} @click=${() => this._bumpMinutes(-1)}>−</button>
        <b class="val">${minutesLabel(this._minutes)}</b>
        <button class="st" aria-label="Un quarto d'ora in più" ?disabled=${this._minutes >= this.maxMinutes} @click=${() => this._bumpMinutes(1)}>+</button>
      </div>

      ${this.temp === null
        ? nothing
        : html`<div class="lab">Temperatura</div>
            <div class="step">
              <button class="st" aria-label="Meno caldo" @click=${() => this._bumpTemp(-0.5)}>−</button>
              <b class="val">${this._fmt(this.temp)} °C</b>
              <button class="st" aria-label="Più caldo" @click=${() => this._bumpTemp(0.5)}>+</button>
            </div>`}

      ${this.planned
        ? html`<div class="lab">E dopo?</div>
            <div class="two" role="radiogroup" aria-label="E dopo?">
              ${this.slots.length ? this._choice("programma", "Torna al programma", end === null ? "" : afterProgramText(this.kind, this.slots, end, this.now)) : nothing}
              ${this._choice("riposo", stove ? "Resta spenta" : "Antigelo", stove ? "finché non la riaccendi tu" : `${this._fmt(this.antigelo)} °C, finché non lo cambi tu`)}
            </div>`
        : nothing}

      <div class="sum">${planSentence({ kind: this.kind, start: this.planned ? this._start : null, minutes: this._minutes, temp: this.temp === null ? null : this._fmt(this.temp), after: this.planned ? this._after : null, slots: this.slots }, this.now)}${this.existing?.running && this._start !== null ? html`<div class="note">Il timer in corso finisce subito.</div>` : nothing}${this.note && this._start !== null ? html`<div class="note">${this.note}</div>` : nothing}</div>
      <div class="foot">
        ${this.error ? html`<div class="err" role="alert">${this.error}</div>` : nothing}
        <button class="go" ?disabled=${!ready} @click=${() => this._confirm()}>${this.busy ? "Aspetto la conferma…" : label}</button>
      </div>
    `;
  }

  static styles = css`
    :host { display: block; }
    button { font-family: inherit; }
    .lab { font-size: 0.95rem; font-weight: 600; margin: 14px 0 8px; }
    .lab:first-child { margin-top: 0; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .two > :only-child { grid-column: 1 / -1; }
    .opt { min-height: 56px; padding: 8px 12px; border-radius: 14px; border: 2px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; cursor: pointer; text-align: center; }
    .opt b { display: block; font-size: 1rem; font-weight: 600; }
    .opt span { display: block; margin-top: 2px; font-size: 0.8rem; line-height: 1.25; color: var(--secondary-text-color, #727272); }
    .opt.on, .chip.on { border-color: var(--primary-color, #03a9f4); background: rgba(3, 169, 244, 0.16); }
    .chips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .chip { min-height: 52px; padding: 8px 6px; border-radius: 14px; border: 2px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1rem; cursor: pointer; }
    .step { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 10px; }
    .st { flex: none; width: 52px; height: 52px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.6rem; line-height: 1; cursor: pointer; }
    .st:disabled { opacity: 0.4; cursor: default; }
    .val { min-width: 130px; text-align: center; font-size: 1.5rem; }
    input[type="time"] { min-width: 130px; min-height: 52px; box-sizing: border-box; padding: 6px 10px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; color-scheme: light dark; font-family: inherit; font-size: 1.5rem; font-weight: 700; text-align: center; }
    input[type="time"]::-webkit-calendar-picker-indicator { display: none; }
    .sub { text-align: center; margin-top: 4px; font-size: 0.85rem; color: var(--secondary-text-color, #727272); }
    .sum { margin: 16px 0 10px; padding: 12px 14px; border-radius: 14px; background: rgba(127, 127, 127, 0.12); font-size: 0.95rem; line-height: 1.4; }
    .note { margin-top: 6px; font-size: 0.82rem; color: var(--secondary-text-color, #727272); }
    /* arriva al bordo della finestra: sotto il pulsante non deve spuntare quello che scorre */
    .foot { position: sticky; bottom: -18px; margin: 0 -2px -18px; padding: 8px 2px 18px; background: var(--card-background-color, #fff); }
    .err { margin-bottom: 8px; padding: 10px 12px; border-radius: 12px; background: rgba(220, 38, 38, 0.16); border: 1px solid rgba(220, 38, 38, 0.6); font-size: 0.95rem; line-height: 1.35; }
    .go { width: 100%; min-height: 58px; padding: 10px 14px; border: 0; border-radius: 14px; background: var(--primary-color, #03a9f4); color: #fff; font-size: 1.05rem; font-weight: 600; cursor: pointer; }
    .go:disabled { background: var(--disabled-color, #9aa1ad); cursor: default; }
  `;
}

if (!customElements.get("hh-timer-form")) customElements.define("hh-timer-form", HhTimerForm);
