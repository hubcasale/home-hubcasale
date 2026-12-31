import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { dialogStyles } from "../termostato/dialog-style";
import { fmtNum, roomGoal, stepGoal, toNum, type RoomDef, type RoomGoal } from "./rooms-logic";
import type { HomeAssistant } from "./types";

const TAG = "impianto-goals-dialog";
/** quanto si aspetta dopo l'ultimo tocco prima di mandare il valore: tre tocchi su + sono un comando solo */
const SEND_MS = 700;
/** quanto si mostra il valore mandato se il termostato non lo conferma */
const CONFIRM_MS = 10000;

interface Pending { value: number; timer: number; sent: boolean }

/** Finestra «Obiettivi delle stanze»: per ogni stanza con un termostato suo, la temperatura da raggiungere con − e +. */
export class ImpiantoGoalsDialog extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) rooms: RoomDef[] = [];
  @state() private _pending: Record<string, Pending> = {};
  @state() private _error = "";

  private _onKey = (e: KeyboardEvent) => e.key === "Escape" && this.close();

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKey);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
    // chiusa prima dell'invio: il valore scelto si manda lo stesso
    for (const [id, p] of Object.entries(this._pending)) {
      window.clearTimeout(p.timer);
      if (!p.sent) void this._send(id, p.value);
    }
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (!changed.has("hass")) return;
    for (const [id, p] of Object.entries(this._pending)) {
      if (p.sent && roomGoal(this.hass.states[id])?.target === p.value) this._forget(id);
    }
  }

  close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
    this.remove();
  }

  private _forget(id: string): void {
    const p = this._pending[id];
    if (!p) return;
    window.clearTimeout(p.timer);
    const rest = { ...this._pending };
    delete rest[id];
    this._pending = rest;
  }

  private async _send(id: string, value: number): Promise<void> {
    try {
      await this.hass.callService("climate", "set_temperature", { entity_id: id, temperature: value });
    } catch (err) {
      this._forget(id);
      this._error = `Non sono riuscito a cambiare la temperatura: ${(err as { message?: string })?.message ?? String(err)}`;
    }
  }

  private _press(id: string, goal: RoomGoal, dir: 1 | -1): void {
    const old = this._pending[id];
    if (old) window.clearTimeout(old.timer);
    const value = stepGoal(old?.value ?? goal.target, dir, goal);
    this._error = "";
    const timer = window.setTimeout(() => {
      const again = window.setTimeout(() => this._forget(id), CONFIRM_MS);
      this._pending = { ...this._pending, [id]: { value, timer: again, sent: true } };
      void this._send(id, value);
    }, SEND_MS);
    this._pending = { ...this._pending, [id]: { value, timer, sent: false } };
  }

  private _row(r: RoomDef) {
    const id = r.climate!;
    const st = this.hass.states[id];
    const goal = roomGoal(st);
    const now = toNum(this.hass.states[r.temperature]?.state);
    const shown = this._pending[id]?.value ?? goal?.target ?? null;
    const missing = now !== null && shown !== null ? shown - now : 0;
    const why = !st ? "termostato non trovato" : st.state === "off" ? "spento" : !goal ? "non risponde" : "";
    return html`
      <div class="r">
        <div class="n"><b>${r.name}</b><small>${why || html`adesso ${fmtNum(now)}°${missing >= 0.3 ? html` <span class="cold" title="gradi che mancano">−${fmtNum(missing)}°</span>` : nothing}`}</small></div>
        <button class="st" aria-label=${`Abbassa ${r.name}`} ?disabled=${!goal || !!why || shown! <= goal.min} @click=${() => this._press(id, goal!, -1)}>−</button>
        <span class=${this._pending[id] ? "v wait" : "v"} aria-live="polite">${fmtNum(shown)}°</span>
        <button class="st" aria-label=${`Alza ${r.name}`} ?disabled=${!goal || !!why || shown! >= goal.max} @click=${() => this._press(id, goal!, 1)}>+</button>
      </div>`;
  }

  render() {
    if (!this.hass) return nothing;
    return html`
      <div class="backdrop" @click=${(e: Event) => e.target === e.currentTarget && this.close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Obiettivi delle stanze">
          <div class="head"><div class="title">Obiettivi delle stanze</div><button class="x" aria-label="Chiudi" @click=${() => this.close()}>✕</button></div>
          <div class="body">
            ${this.rooms.filter((r) => r.climate).map((r) => this._row(r))}
            ${this._error ? html`<div class="err" role="alert">${this._error}</div>` : nothing}
            <p>Ogni valore resta finché non lo cambi.</p>
          </div>
        </div>
      </div>`;
  }

  static styles = [
    dialogStyles,
    css`
      .body { padding: 4px 16px 12px; }
      .r { display: flex; align-items: center; gap: 8px; padding: 7px 0; border-top: 1px solid var(--divider-color, #eee); }
      .r:first-child { border-top: 0; }
      .n { flex: 1; min-width: 0; }
      .n b { display: block; font-size: 1rem; font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
      small { font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
      .cold { color: #60a5fa; font-weight: 600; }
      .v { width: 64px; text-align: center; font-size: 1.25rem; font-weight: 700; font-variant-numeric: tabular-nums; }
      .v.wait { color: var(--primary-color, #03a9f4); }
      .st { flex: none; width: 48px; height: 46px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.4rem; cursor: pointer; touch-action: manipulation; }
      .st:active { background: var(--divider-color, #ddd); }
      .st:disabled { opacity: 0.4; cursor: default; }
      p { margin: 10px 0 0; font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
    `,
  ];
}

if (!customElements.get(TAG)) customElements.define(TAG, ImpiantoGoalsDialog);
