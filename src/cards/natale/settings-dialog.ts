import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { dialogStyles } from "./dialog-style";
import {
  DAY_LETTERS,
  DAY_NAMES,
  MAX_TIMERS,
  MONTHS,
  OFFSETS,
  addableEntities,
  daysInMonth,
  friendlyName,
  mdText,
  momentText,
  newTimer,
  offsetLabel,
  parseMd,
  parseMoment,
  periodLabel,
  settingsError,
  timerLabel,
  toggleDay,
  validEntityId,
  withKind,
  type MomentKind,
} from "./card-logic";
import type { HomeAssistant, NataleInfo, TimerCfg } from "./types";

const KINDS: { kind: MomentKind; label: string }[] = [
  { kind: "time", label: "Ora" },
  { kind: "sunset", label: "Tramonto" },
  { kind: "sunrise", label: "Alba" },
];

/** Preferenze: programma attivo, periodo dell'anno, luci e prese, orari di accensione e spegnimento. */
export class LuciNataleSettingsDialog extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) info!: NataleInfo;
  @state() private _enabled = true;
  @state() private _entities: string[] = [];
  @state() private _start = "12-08";
  @state() private _end = "01-06";
  @state() private _timers: TimerCfg[] = [];
  @state() private _add = "";
  @state() private _busy = false;
  @state() private _error = "";
  private _onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") this._close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKey);
    this._enabled = this.info.enabled;
    this._entities = [...this.info.entities];
    this._start = this.info.start;
    this._end = this.info.end;
    this._timers = this.info.timers.map((t) => ({ on: t.on, off: t.off, days: [...t.days] }));
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
  }
  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
    this.remove();
  }

  private _settings() {
    return { enabled: this._enabled, entities: this._entities, start: this._start, end: this._end, timers: this._timers };
  }

  private _addEntity(): void {
    const id = this._add.trim();
    if (!id) return;
    if (this._entities.includes(id)) {
      this._error = "È già nell'elenco.";
      return;
    }
    if (!validEntityId(id)) {
      this._error = "Scegli una luce, una presa o un interruttore dall'elenco.";
      return;
    }
    this._entities = [...this._entities, id];
    this._add = "";
    this._error = "";
  }

  private _patchTimer(index: number, p: Partial<TimerCfg>): void {
    this._timers = this._timers.map((t, i) => (i === index ? { ...t, ...p } : t));
  }

  private async _save(): Promise<void> {
    const err = settingsError(this._settings());
    if (err) {
      this._error = err;
      return;
    }
    this._busy = true;
    this._error = "";
    try {
      const saved = await this.hass.callWS<NataleInfo>({ type: "home_hubcasale/natale/update", ...this._settings() });
      this.dispatchEvent(new CustomEvent("saved", { detail: saved }));
      this._close();
    } catch (e) {
      const m = e instanceof Error ? e.message : (e as { message?: string })?.message ?? String(e);
      this._error = `Impossibile salvare: ${m}`;
    } finally {
      this._busy = false;
    }
  }

  /** Giorno e mese di un estremo del periodo: due elenchi, comodi anche con il tocco. */
  private _dayPicker(label: string, value: string, set: (v: string) => void) {
    const md = parseMd(value) ?? { month: 12, day: 8 };
    const days = Array.from({ length: daysInMonth(md.month) }, (_, i) => i + 1);
    return html`<label class="f">${label}
      <span class="md">
        <select class="sel" aria-label=${`${label}: giorno`} @change=${(e: Event) => set(mdText(md.month, Number((e.target as HTMLSelectElement).value)))}>
          ${days.map((d) => html`<option value=${d} .selected=${d === md.day}>${d}</option>`)}
        </select>
        <select class="sel grow" aria-label=${`${label}: mese`} @change=${(e: Event) => set(mdText(Number((e.target as HTMLSelectElement).value), md.day))}>
          ${MONTHS.map((m, i) => html`<option value=${i + 1} .selected=${i + 1 === md.month}>${m}</option>`)}
        </select>
      </span>
    </label>`;
  }

  /** Accensione o spegnimento di un orario: un'ora precisa, oppure tramonto o alba con uno scostamento. */
  private _momentPicker(label: string, value: string, fallback: string, set: (v: string) => void) {
    const m = parseMoment(value) ?? { kind: "time" as MomentKind, minutes: 0 };
    const offsets = m.kind !== "time" && !OFFSETS.includes(m.minutes) ? [...OFFSETS, m.minutes].sort((a, b) => a - b) : OFFSETS;
    return html`<div class="f">${label}
      <div class="chips">
        ${KINDS.map((k) => html`<button class=${m.kind === k.kind ? "chip on" : "chip"} aria-pressed=${m.kind === k.kind ? "true" : "false"} @click=${() => set(withKind(value, k.kind, fallback))}>${k.label}</button>`)}
        ${m.kind === "time"
          ? html`<input class="txt time" type="time" aria-label=${`${label}: ora`} .value=${momentText(m)} @change=${(e: Event) => {
              const v = (e.target as HTMLInputElement).value;
              if (parseMoment(v)) set(v);
            }} />`
          : html`<select class="sel" aria-label=${`${label}: scostamento`} @change=${(e: Event) => set(momentText({ kind: m.kind, minutes: Number((e.target as HTMLSelectElement).value) }))}>
              ${offsets.map((o) => html`<option value=${o} .selected=${o === m.minutes}>${offsetLabel(o)}</option>`)}
            </select>`}
      </div>
    </div>`;
  }

  private _timer(t: TimerCfg, index: number) {
    return html`<div class="item">
      <div class="ihead"><span class="nm">${timerLabel(t)}</span>
        <button class="btn del" aria-label=${`Togli l'orario ${index + 1}`} @click=${() => (this._timers = this._timers.filter((_, i) => i !== index))}>Togli</button></div>
      <div class="ed">
        ${this._momentPicker("Accendi", t.on, "17:00", (v) => this._patchTimer(index, { on: v }))}
        ${this._momentPicker("Spegni", t.off, "23:00", (v) => this._patchTimer(index, { off: v }))}
        <div class="f">Giorni
          <div class="chips">
            ${DAY_LETTERS.map((d, i) => html`<button class=${t.days.includes(i) ? "chip day on" : "chip day"} aria-pressed=${t.days.includes(i) ? "true" : "false"} aria-label=${DAY_NAMES[i]} @click=${() => this._patchTimer(index, { days: toggleDay(t.days, i) })}>${d}</button>`)}
          </div>
        </div>
      </div>
    </div>`;
  }

  render() {
    if (!this.info) return nothing;
    const err = settingsError(this._settings());
    const addable = addableEntities(this.hass.states, this._entities);
    return html`
      <div class="backdrop" @click=${(e: Event) => e.target === e.currentTarget && this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze delle luci di Natale">
          <div class="head"><div class="title">Preferenze delle luci di Natale</div><button class="x" aria-label="Chiudi" @click=${() => this._close()}>✕</button></div>
          <div class="body">
            <div class="row"><div class="t"><div class="lab">Programma attivo</div><div class="hint">Spento, le luci non si accendono e non si spengono più da sole.</div></div>
              <button class=${this._enabled ? "sw on" : "sw"} role="switch" aria-checked=${this._enabled ? "true" : "false"} aria-label="Programma attivo" @click=${() => (this._enabled = !this._enabled)}><span class="knob"></span></button></div>

            <div class="sec">Periodo</div>
            <div class="two">
              ${this._dayPicker("Primo giorno", this._start, (v) => (this._start = v))}
              ${this._dayPicker("Ultimo giorno", this._end, (v) => (this._end = v))}
            </div>
            <div class="hint">Le luci seguono gli orari ${periodLabel(this._start, this._end)}, estremi compresi. Fuori da questi giorni il programma non le tocca.</div>

            <div class="sec">Luci e prese</div>
            <div class="chips">
              ${this._entities.map((id) => html`<span class="tag">${friendlyName(this.hass.states, id)}<button aria-label=${`Togli ${id}`} @click=${() => (this._entities = this._entities.filter((x) => x !== id))}>✕</button></span>`)}
              ${this._entities.length === 0 ? html`<span class="hint">Nessuna: aggiungine una qui sotto.</span>` : nothing}
            </div>
            <div class="addrow">
              <input class="txt" list="dl-natale-add" placeholder="light.nome, switch.nome…" .value=${this._add} @input=${(e: Event) => (this._add = (e.target as HTMLInputElement).value)} />
              <datalist id="dl-natale-add">${addable.map((a) => html`<option value=${a.id}>${a.name}</option>`)}</datalist>
              <button class="btn primary" ?disabled=${!this._add.trim()} @click=${() => this._addEntity()}>Aggiungi</button>
            </div>

            <div class="sec">Orari</div>
            ${this._timers.length === 0 ? html`<div class="empty">Nessun orario: senza orari le luci non si accendono da sole.</div>` : nothing}
            ${this._timers.map((t, i) => this._timer(t, i))}
            <button class="btn" ?disabled=${this._timers.length >= MAX_TIMERS} @click=${() => (this._timers = [...this._timers, newTimer()])}>Aggiungi un orario</button>
            <div class="hint">Se lo spegnimento viene prima dell'accensione si intende il giorno dopo. Una luce spenta a mano durante un orario resta spenta fino all'orario successivo.</div>

            ${err ? html`<div class="err">${err}</div>` : nothing}
            ${this._error && this._error !== err ? html`<div class="err">${this._error}</div>` : nothing}
          </div>
          <div class="foot">
            <button class="btn" @click=${() => this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy || !!err} @click=${() => void this._save()}>Salva</button>
          </div>
        </div>
      </div>`;
  }

  static styles = [
    dialogStyles,
    css`
      .sec { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 18px 0 8px; }
      .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0; }
      .t { flex: 1; min-width: 0; } .lab { font-size: 0.95rem; }
      .hint { font-size: 0.8rem; color: var(--secondary-text-color, #727272); margin-top: 6px; line-height: 1.35; }
      .sw { flex: none; width: 52px; height: 30px; border-radius: 15px; border: 0; background: var(--disabled-color, #bdbdbd); position: relative; cursor: pointer; transition: background 0.2s; }
      .sw.on { background: var(--primary-color, #03a9f4); }
      .sw .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
      .sw.on .knob { transform: translateX(22px); }
      .two { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
      .f { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; font-size: 0.85rem; color: var(--secondary-text-color, #727272); }
      .two .f { margin-top: 0; }
      .md { display: flex; gap: 8px; }
      .sel, .txt { box-sizing: border-box; min-height: 44px; padding: 0 12px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); font-size: 0.95rem; }
      .sel.grow { flex: 1; min-width: 0; }
      .txt { width: 100%; }
      .txt.time { width: auto; min-width: 110px; }
      .chips { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
      .chip { min-height: 44px; padding: 0 14px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: var(--primary-text-color, #212121); font-size: 0.9rem; cursor: pointer; }
      .chip.day { min-width: 44px; padding: 0; }
      .chip.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .item { border: 1px solid var(--divider-color, #ddd); border-radius: 12px; margin-bottom: 10px; overflow: hidden; }
      .ihead { display: flex; align-items: center; gap: 10px; padding: 8px 8px 8px 14px; background: var(--secondary-background-color, #f2f2f2); }
      .nm { flex: 1; min-width: 0; font-weight: 500; font-size: 0.92rem; }
      .ed { padding: 2px 14px 14px; }
      .del { color: #b91c1c; }
      .addrow { display: flex; gap: 8px; margin-top: 10px; } .addrow .txt { flex: 1; }
      .tag { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 6px 0 12px; border-radius: 20px; background: var(--secondary-background-color, #eee); color: var(--primary-text-color, #212121); font-size: 0.88rem; }
      .tag button { border: 0; background: transparent; color: inherit; width: 36px; height: 36px; border-radius: 18px; cursor: pointer; }
      .empty { padding: 12px 8px; }
    `,
  ];
}

if (!customElements.get("luci-natale-settings-dialog")) customElements.define("luci-natale-settings-dialog", LuciNataleSettingsDialog);
