import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { unsafeSVG } from "lit/directives/unsafe-svg.js";
import { MODE_LABEL, canAdjustTarget, clampStep, fmtTemp, gaugeModel, modeLine, questionNote, roomRate, roomRateText, roomSensor, statusPill, toNumber } from "./card-logic";
import { parseNumeric, type Pt, type RawState } from "../impianto/charts-logic";
import { gaugeSvg } from "./gauge";
import "./schedule-dialog";
import "./timer-dialog";
import { liveTimer, scheduleActive, waitingText } from "../timer-comune/plan-logic";
import "./settings-dialog";
import "./history-dialog";
import type { HomeAssistant, TermoInfo, TermoMode } from "./types";

interface CardConfig {
  type: string;
  title?: string;
  entry_id?: string;
  /** senza cornice, per metterla dentro un'altra scheda */
  embedded?: boolean;
}

type DialogTag = "termostato-schedule-dialog" | "termostato-timer-dialog" | "termostato-settings-dialog" | "termostato-history-dialog";

const STEP = 0.5;

/** Scheda del termostato: quadrante, obiettivo, modalità (programma, manuale, timer, spento) e preferenze. */
export class TermostatoCard extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ type: Boolean, reflect: true }) embedded = false;
  @state() private _config: CardConfig = { type: "custom:termostato-card" };
  @state() private _info: TermoInfo | null = null;
  @state() private _error = "";
  @state() private _now = Date.now();
  @state() private _pending: { value: number; until: number } | null = null;
  /** ultimi 40 minuti del sensore delle stanze, per la freccia e i gradi all'ora (ricaricati ogni 3 minuti) */
  @state() private _ratePts: Pt[] = [];
  private _rateAt = 0;
  private _rateBusy = false;
  private _loadedAt = 0;
  private _loading = false;
  private _tick?: number;
  private _writeTimer?: number;
  private _syncers = new Set<() => void>();
  /** errore dell'ultimo comando: la rilettura delle info non lo cancella, sparisce da solo dopo un minuto */
  @state() private _cmdError: { text: string; until: number } | null = null;
  @state() private _cancelling = false;

  setConfig(config: CardConfig): void {
    this._config = { ...config };
    this.embedded = config.embedded === true;
    this._info = null;
    this._loadedAt = 0;
  }

  getCardSize(): number {
    return 5;
  }

  static getStubConfig(): CardConfig {
    return { type: "custom:termostato-card" };
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._tick = window.setInterval(() => (this._now = Date.now()), 15000);
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._tick) window.clearInterval(this._tick);
    if (this._writeTimer) window.clearTimeout(this._writeTimer);
  }

  protected willUpdate(): void {
    for (const s of this._syncers) s();
  }

  protected updated(): void {
    if (this.hass && !this._loading && (!this._info || Date.now() - this._loadedAt > 5 * 60000)) void this._loadInfo();
    if (this.hass && this._info && roomSensor(this._info) && !this._rateBusy && Date.now() - this._rateAt > 3 * 60000) void this._loadRate();
  }

  /** Storia recente del sensore delle stanze: senza storia niente freccia, la scheda funziona lo stesso. */
  private async _loadRate(): Promise<void> {
    const id = this._info ? roomSensor(this._info) : null;
    if (!id) return;
    this._rateBusy = true;
    this._rateAt = Date.now();
    try {
      const now = Date.now();
      const cw = this.hass.callWS as unknown as (m: Record<string, unknown>) => Promise<Record<string, RawState[]>>;
      const raw = await cw.call(this.hass, {
        type: "history/history_during_period",
        start_time: new Date(now - 40 * 60000).toISOString(),
        end_time: new Date(now).toISOString(),
        entity_ids: [id],
        include_start_time_state: true,
        significant_changes_only: false,
        minimal_response: true,
        no_attributes: true,
      });
      this._ratePts = parseNumeric(raw[id]);
    } catch {
      this._ratePts = [];
    } finally {
      this._rateBusy = false;
    }
  }

  private async _loadInfo(): Promise<void> {
    this._loading = true;
    try {
      const msg: Record<string, unknown> = { type: "termostato_riscaldamento/info" };
      if (this._config.entry_id) msg.entry_id = this._config.entry_id;
      this._info = await this.hass.callWS<TermoInfo>(msg);
      this._error = "";
    } catch (err) {
      const m = err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err);
      this._error = `Termostato non configurato o integrazione non caricata (${m}).`;
    } finally {
      this._loadedAt = Date.now();
      this._loading = false;
    }
  }

  private _refreshSoon(): void {
    this._loadedAt = 0;
    void this._loadInfo();
  }

  private async _ws(msg: Record<string, unknown>): Promise<boolean> {
    try {
      await this.hass.callWS({ ...msg, entry_id: this._info?.entry_id });
      this._cmdError = null;
      return true;
    } catch (err) {
      const m = err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err);
      this._cmdError = { text: `Comando non riuscito: ${m}`, until: Date.now() + 60000 };
      return false;
    } finally {
      this._refreshSoon();
    }
  }

  /** «Annulla» toglie solo la prenotazione: se intanto è partita, il server lo dice. */
  private async _cancelPlan(): Promise<void> {
    this._cancelling = true;
    await this._ws({ type: "termostato_riscaldamento/timer", minutes: 0, only_booked: true });
    this._cancelling = false;
  }

  private async _open(tag: DialogTag): Promise<void> {
    if (!this._info) return;
    while (this._loading) await new Promise((r) => setTimeout(r, 50));
    await this._loadInfo();
    if (!this._info) return;
    const el = document.createElement(tag) as HTMLElement & { hass: HomeAssistant; info: TermoInfo };
    el.hass = this.hass;
    el.info = this._info;
    el.addEventListener("saved", () => this._refreshSoon());
    // finestra chiusa mentre si aspettava la conferma: l'errore si dice qui
    el.addEventListener("failed", (e) => {
      this._cmdError = { text: (e as CustomEvent<string>).detail, until: Date.now() + 60000 };
      this._refreshSoon();
    });
    document.body.appendChild(el);
    const sync = () => {
      if (el.isConnected) el.hass = this.hass;
    };
    this._syncers.add(sync);
    el.addEventListener("closed", () => this._syncers.delete(sync));
  }

  // ---- lettura dal vivo: i valori vengono dal termostato stesso (si aggiornano senza ricaricare le info)
  private _live() {
    const info = this._info!;
    const st = this.hass.states[info.sources.climate];
    const a = (st?.attributes ?? {}) as Record<string, unknown>;
    const available = !!st && st.state !== "unavailable" && st.state !== "unknown";
    const mo = info.entities.modo ? this.hass.states[info.entities.modo] : undefined;
    const ma = (mo?.attributes ?? {}) as Record<string, unknown>;
    const modeNow = (["programma", "fuori_programma", "manuale", "timer", "spento"].includes(String(mo?.state)) ? mo!.state : info.mode) as TermoMode;
    let current = toNumber(a.current_temperature);
    // col termostato a muro la temperatura giusta è già quella del suo climate (quella con cui regola)
    const ts = !info.panel && info.sources.temperature_sensor ? toNumber(this.hass.states[info.sources.temperature_sensor]?.state) : null;
    if (ts !== null) current = ts;
    const nextRaw = (ma.prossimo_evento as string | null | undefined) ?? info.next_event?.time ?? null;
    const nextKind = ma.prossima_azione ? (ma.prossima_azione === "riscaldamento" ? "set" : "idle") : info.next_event?.kind ?? "idle";
    const timerRaw = (ma.timer_fino as string | null | undefined) ?? info.timer_until;
    // col sensore collegato che regola, obiettivo e «sta scaldando» sono quelli dell'integrazione: sul termostato c'è
    // solo l'obiettivo che lo fa scaldare o fermare
    const room = ma.regola_col_sensore === true || (mo === undefined && info.room_control?.active === true);
    return {
      available,
      mode: modeNow,
      hvac: st?.state ?? info.hvac_mode,
      action: (room ? (ma.azione_termostato as string | undefined) : undefined) ?? (a.hvac_action as string | undefined) ?? info.hvac_action,
      target: (room ? toNumber(ma.obiettivo) : null) ?? toNumber(a.temperature) ?? info.target,
      current: current ?? info.current,
      next: nextRaw ? { kind: nextKind as "set" | "idle", time: Date.parse(nextRaw), temp: toNumber(ma.prossima_temperatura) ?? info.next_event?.temp ?? null } : null,
      timerUntil: timerRaw ? Date.parse(timerRaw) : null,
      timerTemp: toNumber(ma.temperatura_timer) ?? info.timer_temp,
      plan: liveTimer(ma, info.timer),
      scheduleOn: scheduleActive(ma, info.schedule.enabled),
      question: (mo === undefined ? info.question : ma.domanda) as string | null | undefined,
      away: ma.assenza_attiva === true || (mo === undefined && info.away_applied),
      waitPuffer: ma.puffer_in_attesa === true || (mo === undefined && info.puffer?.waiting === true),
      // la temperatura minima di adesso (dal sensore «modo», che si aggiorna da solo; altrimenti da `info`)
      floor: mo !== undefined
        ? toNumber(ma.minima) === null
          ? null
          : { temp: toNumber(ma.minima)!, kind: (ma.minima_tipo === "notte" ? "notte" : "giorno") as "giorno" | "notte", until: toNumber(ma.minima_fino_a) ?? toNumber(ma.minima)!, calling: ma.minima_scalda === true }
        : info.floor ?? null,
    };
  }

  // ---- obiettivo con + e −: il valore scelto si vede subito, la scrittura parte dopo una breve pausa
  private _bump(dir: 1 | -1, base: number): void {
    const s = this._info!.settings;
    const cur = this._pending && this._pending.until > Date.now() ? this._pending.value : base;
    const value = clampStep(cur + dir * STEP, s.min_target, s.max_target, STEP);
    this._pending = { value, until: Date.now() + 8000 };
    if (this._writeTimer) window.clearTimeout(this._writeTimer);
    this._writeTimer = window.setTimeout(() => {
      const v = this._pending?.value ?? value;
      void this._ws({ type: "termostato_riscaldamento/target", temperature: v });
    }, 600);
  }

  private async _setMode(mode: "programma" | "manuale" | "spento"): Promise<void> {
    if (mode === "programma" && this._info && this._info.schedule.slots.length === 0) {
      void this._open("termostato-schedule-dialog");
      return;
    }
    await this._ws({ type: "termostato_riscaldamento/mode", mode });
  }

  private _modeButton(label: string, icon: string, active: boolean, onClick: () => void, warn = false) {
    return html`<button class=${active ? (warn ? "mb on warn" : "mb on") : "mb"} aria-pressed=${active ? "true" : "false"} aria-label=${label} title=${label} @click=${onClick}>
      <ha-icon icon=${icon}></ha-icon><span>${label}</span>
    </button>`;
  }

  render() {
    if (!this.hass) return nothing;
    const title = this._config.title ?? this._info?.title ?? "Termostato";
    if (this._error && !this._info) return this._wrap(html`<div class="pad"><div class="title">${title}</div><div class="errbox">${this._error}</div></div>`);
    if (!this._info) return this._wrap(html`<div class="pad"><div class="title">${title}</div><div class="muted">Carico…</div></div>`);

    const info = this._info;
    const s = info.settings;
    const lv = this._live();
    const pend = this._pending && this._pending.until > this._now ? this._pending.value : null;
    const shownTarget = pend ?? lv.target;
    const g = gaugeModel(lv.current, shownTarget, s);
    const line = modeLine(lv.mode, { target: shownTarget, expected: info.expected, timerUntil: lv.timerUntil, timerTemp: lv.timerTemp, next: lv.next, awayApplied: lv.away, antigelo: s.antigelo, floor: lv.floor }, this._now);
    if (!lv.away) line.text += questionNote(lv.question);
    const heating = lv.action === "heating";
    // gradi all'ora: dall'ultimo passaggio fra «scalda» e «fermo» (o dagli ultimi 30 minuti)
    const sw = info.entities.sta_scaldando ? this.hass.states[info.entities.sta_scaldando] : undefined;
    const since = sw?.last_changed ? Date.parse(sw.last_changed) : null;
    const rate = roomSensor(info) ? roomRate(this._ratePts, this._now, lv.current, Number.isFinite(since) ? since : null) : null;
    const pill = statusPill({ available: lv.available, waitPuffer: lv.waitPuffer, heating, mode: lv.mode, target: lv.target }, s.antigelo, lv.floor);
    const isProgram = lv.mode === "programma" || lv.mode === "fuori_programma";
    const canAdjust = canAdjustTarget(lv.mode, lv.available);

    return this._wrap(html`
      <div class="pad">
        <div class="top">
          <div class="title">${title}<span class="clock">${new Date(this._now).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}</span></div>
          <div class="pill ${pill[1]}"><i></i>${pill[0]}</div>
        </div>

        <div class="cols">
          <div class="left">
            <div class="gauge" role="button" tabindex="0" aria-label="Grafico della temperatura della casa"
              @click=${() => void this._open("termostato-history-dialog")}
              @keydown=${(e: KeyboardEvent) => (e.key === "Enter" || e.key === " ") && void this._open("termostato-history-dialog")}>
              ${unsafeSVG(gaugeSvg(g))}
              <div class="read">
                <div class="big">${fmtTemp(lv.current)}<span> °C</span>${rate ? html`<b class="arr ${rate.trend}" aria-hidden="true">${rate.trend === "up" ? "▲" : rate.trend === "down" ? "▼" : "="}</b>` : nothing}</div>
                ${rate ? html`<div class="rate ${rate.trend}">${roomRateText(rate)}</div>` : nothing}
              </div>
            </div>
          </div>
          <div class="right">
            <div class="stepper" role="group" aria-label="Obiettivo">
              <button class="st" aria-label="Diminuisci l'obiettivo" ?disabled=${!canAdjust} @click=${() => this._bump(-1, shownTarget ?? s.default_target)}>−</button>
              <div class="tv">${fmtTemp(shownTarget ?? s.default_target)}<span> °C</span></div>
              <button class="st" aria-label="Aumenta l'obiettivo" ?disabled=${!canAdjust} @click=${() => this._bump(1, shownTarget ?? s.default_target)}>+</button>
            </div>
            ${lv.available && !canAdjust ? html`<div class="hintline">Spento: scegli Manuale per regolare la temperatura</div>` : nothing}
            <div class="modes" role="group" aria-label="Modalità">
              ${this._modeButton(MODE_LABEL.programma, "mdi:calendar-clock", isProgram, () => void this._setMode("programma"), lv.mode === "fuori_programma")}
              ${this._modeButton(MODE_LABEL.manuale, "mdi:hand-back-right-outline", lv.mode === "manuale", () => void this._setMode("manuale"))}
              ${this._modeButton(MODE_LABEL.timer, "mdi:timer-outline", lv.mode === "timer", () => void this._open("termostato-timer-dialog"))}
              ${this._modeButton(MODE_LABEL.spento, "mdi:snowflake", lv.mode === "spento", () => void this._setMode("spento"))}
            </div>
          </div>
        </div>

        <div class="lrow">
          <div class="line ${line.tone}"><ha-icon icon=${line.icon}></ha-icon><span>${line.text}</span></div>
          <button class="btn icon" aria-label="Modifica il programma settimanale" @click=${() => void this._open("termostato-schedule-dialog")}><ha-icon icon="mdi:calendar-edit"></ha-icon></button>
          <button class="btn icon" aria-label="Preferenze del termostato" @click=${() => void this._open("termostato-settings-dialog")}><ha-icon icon="mdi:cog"></ha-icon></button>
        </div>
        <div class="rows">
        ${lv.plan && !lv.plan.running
          ? html`<div class="plan"><ha-icon icon="mdi:timer-outline"></ha-icon><span>${waitingText("termostato", lv.plan, this._now, lv.plan.temp != null ? fmtTemp(lv.plan.temp) : null)}${lv.plan.stale ? " · il termostato a muro non risponde" : ""}</span>
              <button class="btn" ?disabled=${this._cancelling} @click=${() => void this._cancelPlan()}>${this._cancelling ? "Aspetto la conferma…" : "Annulla"}</button></div>`
          : nothing}
        ${lv.available && lv.mode === "spento" && !lv.scheduleOn && info.schedule.slots.length
          ? html`<div class="plan warn"><ha-icon icon="mdi:calendar-remove"></ha-icon><span>Antigelo: il programma è fermo, le fasce non partono.</span>
              <button class="btn" @click=${() => void this._setMode("programma")}>Riprendi il programma</button></div>`
          : nothing}
        ${this._cmdError && this._cmdError.until > this._now ? html`<div class="errbox" role="alert">${this._cmdError.text}</div>` : this._error ? html`<div class="errbox">${this._error}</div>` : nothing}
        </div>
      </div>
    `);
  }

  private _wrap(content: unknown) {
    return this.embedded ? html`<div class="embed">${content}</div>` : html`<ha-card>${content}</ha-card>`;
  }

  static styles = css`
    :host { display: block; container-type: inline-size; }
    ha-card { overflow: hidden; }
    .embed { border-radius: 14px; background: var(--secondary-background-color, rgba(127, 127, 127, 0.1)); }
    .pad { padding: 12px 14px 14px; }
    .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .title { font-size: 1.05rem; font-weight: 600; }
    /* ora attuale accanto al titolo (si aggiorna col battito della scheda, ogni 15 s) */
    .clock { margin-left: 10px; font-weight: 500; font-variant-numeric: tabular-nums; color: var(--secondary-text-color, #727272); }
    .muted { color: var(--secondary-text-color, #727272); font-size: 0.82rem; }
    .errbox { margin-top: 8px; padding: 8px 10px; border-radius: 10px; background: rgba(220, 38, 38, 0.12); color: #ef4444; font-size: 0.85rem; }
    .pill { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px; font-size: 0.82rem; font-weight: 600; background: rgba(127, 127, 127, 0.18); }
    .pill i { width: 9px; height: 9px; border-radius: 50%; background: #9aa1ad; }
    .pill.ok i { background: #22c55e; } .pill.warn i { background: #f59e0b; } .pill.bad i { background: #ef4444; }
    .cols { display: block; }
    .gauge { max-width: 230px; margin: 2px auto 0; color: var(--primary-text-color, #212121); cursor: pointer; border-radius: 16px; }
    .gauge svg { display: block; width: 100%; height: auto; }
    .read { text-align: center; line-height: 1.1; margin-top: 2px; }
    .big { font-size: 2.1rem; font-weight: 700; }
    .arr { margin-left: 6px; font-size: 1.1rem; vertical-align: 0.35em; }
    .arr.up, .rate.up { color: #ef4444; } .arr.down, .rate.down { color: #3b82f6; } .arr.flat, .rate.flat { color: var(--secondary-text-color, #727272); }
    .rate { font-size: 0.85rem; font-weight: 600; margin-top: 1px; font-variant-numeric: tabular-nums; }
    .big span, .tv span { font-size: 0.95rem; font-weight: 500; color: var(--secondary-text-color, #727272); }
    .stepper { display: flex; align-items: center; justify-content: center; gap: 18px; margin: 6px 0 10px; }
    .tv { min-width: 96px; text-align: center; font-size: 1.5rem; font-weight: 600; }
    .st { width: 48px; height: 48px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 1.6rem; line-height: 1; cursor: pointer; }
    .st:disabled { opacity: 0.4; cursor: not-allowed; }
    .hintline { margin: -4px 0 8px; text-align: center; font-size: 0.78rem; color: var(--secondary-text-color, #727272); }
    /* modalita': quattro pulsanti rotondi, solo icona, tutti su una riga (il nome sta nel titolo e nella riga di stato) */
    .modes { display: flex; align-items: center; justify-content: center; gap: 12px; }
    .mb { position: relative; flex: none; width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; padding: 0; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; cursor: pointer; }
    .mb span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    .mb ha-icon { --mdc-icon-size: 24px; }
    .mb.on { background: rgba(96, 165, 250, 0.2); border-color: #60a5fa; font-weight: 600; }
    .mb.on.warn { background: rgba(245, 158, 11, 0.2); border-color: #f59e0b; }
    .plan { display: flex; align-items: center; gap: 10px; margin-top: 8px; padding: 6px 8px 6px 12px; border-radius: 12px; background: rgba(96, 165, 250, 0.16); font-size: 0.88rem; line-height: 1.3; }
    .rows { display: flex; flex-wrap: wrap; gap: 0 8px; }
    .rows > * { flex: 1 1 340px; min-width: 0; box-sizing: border-box; }
    .rows > .errbox { flex-basis: 100%; }
    .plan.warn { background: rgba(245, 158, 11, 0.18); }
    .plan span { flex: 1; min-width: 0; }
    .plan ha-icon { flex: none; --mdc-icon-size: 20px; }
    .plan .btn { flex: none; min-height: 48px; padding: 6px 14px; border: 1px solid var(--divider-color, #ccc); border-radius: 12px; background: var(--card-background-color, #fff); color: inherit; font-size: 0.9rem; font-weight: 600; cursor: pointer; }
    .lrow { display: flex; align-items: stretch; gap: 6px; margin-top: 10px; }
    .line { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 10px; font-size: 0.85rem; line-height: 1.25; background: rgba(127, 127, 127, 0.1); }
    .line ha-icon { --mdc-icon-size: 18px; flex: none; }
    .line.success { background: rgba(34, 197, 94, 0.14); } .line.warning { background: rgba(245, 158, 11, 0.16); } .line.accent { background: rgba(96, 165, 250, 0.16); }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; min-width: 44px; box-sizing: border-box; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, rgba(127, 127, 127, 0.08)); color: inherit; border-radius: 12px; padding: 4px 10px; font-size: 0.88rem; cursor: pointer; }
    .btn ha-icon { --mdc-icon-size: 20px; }
    /* con spazio in larghezza (colonna di una scheda più grande, tablet): quadrante a sinistra, controlli a destra */
    @container (min-width: 430px) and (max-width: 899.98px) {
      /* meta' riga (tablet): quadrante | obiettivo in verticale | pulsanti rotondi e riga di stato, tutto su un'unica fascia bassa */
      .pad {
        display: grid;
        grid-template-columns: minmax(120px, 150px) 78px minmax(0, 1fr);
        grid-template-areas:
          "titolo titolo stato"
          "quadrante passo modi"
          "quadrante passo riga"
          "errore errore errore";
        gap: 4px 12px;
        align-items: center;
        padding: 8px 14px 10px;
      }
      .top, .cols, .right { display: contents; }
      .title { grid-area: titolo; }
      .pill { grid-area: stato; justify-self: end; }
      .left { grid-area: quadrante; }
      .gauge { max-width: 150px; margin: 0 auto; }
      .big { font-size: 1.5rem; }
      .stepper { grid-area: passo; flex-direction: column-reverse; gap: 4px; margin: 0; }
      .st { width: 44px; height: 44px; }
      .tv { min-width: 0; font-size: 1.25rem; }
      .hintline { display: none; }
      .modes { grid-area: modi; justify-content: flex-start; }
      .lrow { grid-area: riga; margin-top: 0; }
      .rows { grid-area: errore; }
    }
    /* striscia larga (sotto le altre schede): tre colonne - quadrante | obiettivo e modalita' | stato, calendario e preferenze */
    @container (min-width: 900px) {
      .pad {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr) minmax(0, 1fr);
        grid-template-areas:
          "titolo comandi stato"
          "quadrante comandi riga"
          "errore errore errore";
        gap: 2px 24px;
        align-items: center;
        padding: 6px 14px 8px;
      }
      .top { display: contents; }
      .title { grid-area: titolo; font-size: 0.98rem; }
      .pill { grid-area: stato; justify-self: end; padding: 3px 10px; font-size: 0.78rem; }
      .cols { display: contents; }
      .left { grid-area: quadrante; }
      .right { grid-area: comandi; }
      .lrow { grid-area: riga; margin-top: 0; flex-wrap: wrap; justify-content: flex-end; gap: 4px; }
      .lrow .line { flex: 1 1 100%; padding: 4px 10px; font-size: 0.8rem; }
      .lrow .btn { min-height: 38px; min-width: 38px; padding: 2px 8px; }
      .rows { grid-area: errore; }
      .modes { gap: 10px; }
      .mb { width: 40px; height: 40px; }
      .mb ha-icon { --mdc-icon-size: 20px; }
      .gauge { max-width: 140px; margin-top: 0; }
      .big { font-size: 1.3rem; }
      .read { margin-top: 0; }
      .stepper { margin: 0 0 4px; gap: 14px; }
      .st { width: 40px; height: 40px; font-size: 1.4rem; }
      .tv { font-size: 1.3rem; }
      .hintline { margin: 0 0 4px; }
    }
  `;
}

// Il nome `termostato-card` e l'elenco delle schede li gestisce Home Hubcasale (src/cards.ts).
