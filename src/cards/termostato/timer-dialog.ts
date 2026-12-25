import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { dialogStyles } from "./dialog-style";
import "../timer-comune/plan-form";
import type { PlanRequest } from "../timer-comune/plan-form";
import { liveTimer, scheduleActive, thenText, waitingText, type PlanInfo } from "../timer-comune/plan-logic";
import { TIMER_PRESETS, clampStep, fmtTemp, whenText } from "./card-logic";
import type { HomeAssistant, TermoInfo } from "./types";

/** Finestra "Timer": scalda adesso o a un orario, per il tempo e alla temperatura scelti, poi torna al programma o all'antigelo. */
export class TermostatoTimerDialog extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) info!: TermoInfo;
  @state() private _temp = 20.5;
  @state() private _busy = false;
  @state() private _error = "";
  private _onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") this._close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKey);
    const s = this.info.settings;
    const heating = this.info.target !== null && this.info.target > s.antigelo + 0.01 && this.info.hvac_mode !== "off";
    const booked = this._timer();
    const start = booked && !booked.running && booked.temp != null ? booked.temp : this._running() && this.info.timer_temp !== null ? this.info.timer_temp : heating && this.info.target !== null ? this.info.target : s.default_target;
    this._temp = clampStep(start, s.min_target, s.max_target, 0.5);
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
  }
  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
    this.remove();
  }

  private _attrs(): Record<string, unknown> | undefined {
    return this.info.entities.modo ? (this.hass.states[this.info.entities.modo]?.attributes as Record<string, unknown> | undefined) : undefined;
  }
  private _timer(): PlanInfo | null {
    return liveTimer(this._attrs(), this.info.timer);
  }
  /** Fine e temperatura del timer in corso, aggiornate anche a finestra aperta. */
  private _now(): { until: number | null; temp: number | null } {
    const a = this._attrs();
    const live = a !== undefined && "timer_fino" in a;
    const until = (live ? (a.timer_fino as string | null) : this.info.timer_until) ?? null;
    const temp = live ? (typeof a.temperatura_timer === "number" ? a.temperatura_timer : null) : this.info.timer_temp;
    return { until: until ? Date.parse(until) : null, temp };
  }
  /** C'è un timer che non è ancora scaduto. */
  private _running(): boolean {
    const { until } = this._now();
    return until !== null && until > Date.now();
  }

  /** Col timer in corso cambia solo la temperatura: la scadenza resta quella. */
  private async _applyTemp(): Promise<void> {
    this._busy = true;
    this._error = "";
    try {
      await this.hass.callWS({ type: "termostato_riscaldamento/target", entry_id: this.info.entry_id, temperature: this._temp });
      this.dispatchEvent(new CustomEvent("saved"));
      this._close();
    } catch (err) {
      this._error = `Impossibile cambiare la temperatura: ${err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err)}`;
      if (!this.isConnected) this.dispatchEvent(new CustomEvent("failed", { detail: this._error }));
    } finally {
      this._busy = false;
    }
  }

  private async _send(msg: { minutes: number; temperature?: number; start?: string | null; after?: string | null; only_booked?: boolean }): Promise<void> {
    this._busy = true;
    this._error = "";
    try {
      await this.hass.callWS({ type: "termostato_riscaldamento/timer", entry_id: this.info.entry_id, ...msg });
      this.dispatchEvent(new CustomEvent("saved"));
      this._close();
    } catch (err) {
      this._error = `Timer non impostato: ${err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err)}`;
      if (!this.isConnected) this.dispatchEvent(new CustomEvent("failed", { detail: this._error }));
    } finally {
      this._busy = false;
    }
  }

  private _conferma(r: PlanRequest): void {
    const planned = this.info.timer_plan === true;
    void this._send({ minutes: r.minutes, ...(r.temp !== null ? { temperature: r.temp } : {}), ...(planned ? { start: r.start, after: r.after } : {}) });
  }

  private _bump(dir: 1 | -1): void {
    const s = this.info.settings;
    this._temp = clampStep(this._temp + dir * 0.5, s.min_target, s.max_target, 0.5);
  }

  render() {
    if (!this.info) return nothing;
    const now = Date.now();
    const s = this.info.settings;
    const { until, temp: timerTemp } = this._now();
    const running = this._running();
    const t = this._timer();
    const enabled = scheduleActive(this._attrs(), this.info.schedule.enabled);
    const waiting = t && !t.running ? t : null;
    const then = (p: PlanInfo | null) => (p ? thenText("termostato", p, enabled, this.info.schedule.slots, now) : "");
    const sameTemp = timerTemp !== null && Math.abs(this._temp - timerTemp) < 0.01;
    return html`
      <div class="backdrop" @click=${(e: Event) => e.target === e.currentTarget && this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Timer del riscaldamento">
          <div class="head">
            <div class="title">Timer del riscaldamento</div>
            <button class="x" aria-label="Chiudi" @click=${() => this._close()}>✕</button>
          </div>
          <div class="body">
            ${running
              ? html`<div class="active">
                    <span>In corso: ${fmtTemp(timerTemp)} °C fino a ${whenText(until!, now)}.${then(t)}</span>
                    <button class="btn big" ?disabled=${this._busy} @click=${() => void this._send({ minutes: 0 })}>Ferma adesso</button>
                  </div>
                  <div class="tmp">
                    <button class="st" aria-label="Meno caldo" @click=${() => this._bump(-1)}>−</button>
                    <button class="btn primary apply" ?disabled=${this._busy || sameTemp} @click=${() => void this._applyTemp()}>${sameTemp ? `${fmtTemp(this._temp)} °C` : `Cambia a ${fmtTemp(this._temp)} °C`}</button>
                    <button class="st" aria-label="Più caldo" @click=${() => this._bump(1)}>+</button>
                  </div>
                  <div class="again">Oppure imposta un timer nuovo</div>`
              : waiting
                ? html`<div class="active">
                    <span>${waitingText("termostato", waiting, now, waiting.temp != null ? fmtTemp(waiting.temp) : null)}.${then(waiting)}${waiting.stale ? " Il termostato a muro ora non risponde." : ""}</span>
                    <button class="btn big" ?disabled=${this._busy} @click=${() => void this._send({ minutes: 0, only_booked: true })}>Annulla</button>
                  </div>`
                : nothing}
            <hh-timer-form
              kind="termostato"
              .slots=${this.info.schedule.slots}
              .scheduleEnabled=${enabled}
              .presets=${TIMER_PRESETS}
              .minMinutes=${15}
              .maxMinutes=${s.timer_max_hours * 60}
              .temp=${this._temp}
              .tempRange=${[s.min_target, s.max_target]}
              .antigelo=${s.antigelo}
              .planned=${this.info.timer_plan === true}
              .existing=${running || waiting ? t ?? { start: "", end: "", minutes: 0, after: "prima", running: true } : null}
              .busy=${this._busy}
              .error=${this._error}
              .now=${now}
              @conferma=${(e: CustomEvent<PlanRequest>) => this._conferma(e.detail)}
            ></hh-timer-form>
            ${this.info.timer_plan !== true
              ? html`<div class="hint">Finito il tempo il termostato torna al programma, se è attivo, altrimenti all'antigelo (${fmtTemp(s.antigelo)} °C).${this.info.panel ? " Per scegliere l'orario di partenza e cosa fare dopo aggiorna il termostato a muro." : ""}</div>`
              : nothing}
          </div>
        </div>
      </div>
    `;
  }

  static styles = [
    dialogStyles,
    css`
      .hint { margin-top: 28px; }
      .active { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; margin-bottom: 14px; border-radius: 14px; background: rgba(96, 165, 250, 0.16); font-size: 0.95rem; line-height: 1.35; }
      .big { flex: none; min-height: 52px; padding: 8px 16px; font-size: 1rem; }
      .tmp { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 14px; }
      .st { flex: none; width: 52px; height: 52px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.6rem; line-height: 1; cursor: pointer; }
      .apply { min-width: 170px; min-height: 52px; font-size: 1rem; }
      .apply:disabled { background: transparent; color: inherit; opacity: 1; font-size: 1.4rem; font-weight: 700; }
      .again { margin: 0 0 12px; padding-top: 12px; border-top: 1px solid var(--divider-color, #e0e0e0); font-size: 0.9rem; color: var(--secondary-text-color, #727272); }
      .hint { margin-top: 10px; font-size: 0.8rem; color: var(--secondary-text-color, #727272); line-height: 1.35; }
    `,
  ];
}

if (!customElements.get("termostato-timer-dialog")) customElements.define("termostato-timer-dialog", TermostatoTimerDialog);
