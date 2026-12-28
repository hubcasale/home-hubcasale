import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { dialogStyles } from "./dialog-style";
import "../timer-comune/plan-form";
import type { PlanRequest } from "../timer-comune/plan-form";
import { liveTimer, planWhen, scheduleActive, thenText, waitingText } from "../timer-comune/plan-logic";
import { TIMER_PRESETS } from "./card-logic";
import type { HomeAssistant, StufaInfo } from "./types";

/** Finestra "Timer": accende adesso o a un orario, spegne dopo il tempo scelto, poi torna al programma o resta spenta. */
export class StufaTimerDialog extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) info!: StufaInfo;
  @state() private _busy = false;
  @state() private _error = "";
  private _onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") this._close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKey);
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
  }
  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
    this.remove();
  }

  private async _send(msg: { minutes: number; start?: string | null; after?: string | null; only_booked?: boolean }): Promise<void> {
    this._busy = true;
    this._error = "";
    try {
      await this.hass.callWS({ type: "stufa_pellet/timer", entry_id: this.info.entry_id, ...msg });
      this.dispatchEvent(new CustomEvent("saved"));
      this._close();
    } catch (err) {
      const m = err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err);
      this._error = `Timer non impostato: ${m}`;
      if (!this.isConnected) this.dispatchEvent(new CustomEvent("failed", { detail: this._error }));
    } finally {
      this._busy = false;
    }
  }

  render() {
    if (!this.info) return nothing;
    const now = Date.now();
    const attrs = this.info.entities.modo ? this.hass.states[this.info.entities.modo]?.attributes as Record<string, unknown> | undefined : undefined;
    const t = liveTimer(attrs, this.info.timer);
    const enabled = scheduleActive(attrs, this.info.schedule.enabled);
    const s = this.info.settings;
    return html`
      <div class="backdrop" @click=${(e: Event) => e.target === e.currentTarget && this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Timer della stufa a pellet">
          <div class="head">
            <div class="title">Timer della stufa a pellet</div>
            <button class="x" aria-label="Chiudi" @click=${() => this._close()}>✕</button>
          </div>
          <div class="body">
            ${t
              ? html`<div class="active">
                  <span>${t.running
                    ? html`In corso: il timer finisce ${planWhen(Date.parse(t.end), now)}.${thenText("stufa", t, enabled, this.info.schedule.slots, now)}`
                    : html`${waitingText("stufa", t, now, null)}.${thenText("stufa", t, enabled, this.info.schedule.slots, now)}`}</span>
                  <button class="btn big" ?disabled=${this._busy} @click=${() => void this._send(t.running ? { minutes: 0 } : { minutes: 0, only_booked: true })}>${t.running ? "Ferma adesso" : "Annulla"}</button>
                </div>`
              : nothing}
            <hh-timer-form
              kind="stufa"
              .slots=${this.info.schedule.slots}
              .scheduleEnabled=${enabled}
              .presets=${TIMER_PRESETS}
              .minMinutes=${30}
              .maxMinutes=${1440}
              .existing=${t}
              .busy=${this._busy}
              .error=${this._error}
              .now=${now}
              .note=${s.away_entity && s.empty_ask ? "Se in casa non c'è nessuno chiede sui telefoni; senza risposta aspetta che rientri qualcuno." : s.away_entity ? "Se a quell'ora in casa non c'è nessuno la stufa non parte, e ricevi un avviso." : "Per non accenderla a casa vuota scegli il sensore «Casa vuota» nelle Preferenze della stufa."}
              @conferma=${(e: CustomEvent<PlanRequest>) => void this._send({ minutes: e.detail.minutes, start: e.detail.start, after: e.detail.after })}
            ></hh-timer-form>
          </div>
        </div>
      </div>
    `;
  }

  static styles = [
    dialogStyles,
    css`
      .active { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; margin-bottom: 14px; border-radius: 14px; background: rgba(96, 165, 250, 0.16); font-size: 0.95rem; line-height: 1.35; }
      .big { flex: none; min-height: 52px; padding: 8px 16px; font-size: 1rem; }
    `,
  ];
}

if (!customElements.get("stufa-timer-dialog")) customElements.define("stufa-timer-dialog", StufaTimerDialog);
