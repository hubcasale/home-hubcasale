import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import type { HomeAssistant } from "./types";
import type { ImpiantoConfirmDialog } from "./confirm-dialog";
import "./confirm-dialog";
import { alertsSummary, closeText, peopleSummary, personHint, stuckText, nudge, openFor, toggled, toggledWindow, windowName, unlinked, wifiChoices, windowsSummary, withWifi, type CasaInfo, type CasaSettings } from "./casa-logic";
import { PENDING_MS, SETTINGS_GROUPS, applyPending, buildSettingsView, clampValue, selectService, stepValue, toggleService, writeService, type HelpDef, type PendingMap, type RowView, type SectionView } from "./settings-logic";

const TAG = "impianto-settings-dialog";

/**
 * Finestra delle preferenze: si aggiunge a document.body (non sta dentro la scheda), così nessun contenitore
 * della dashboard può tagliarla o nasconderla. Gli interruttori e i numeri sono gli helper di Home Assistant
 * (input_boolean e input_number): ogni modifica è subito attiva e resta anche dopo un riavvio.
 */
export class ImpiantoSettingsDialog extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @state() private _open: string | null = null;
  @state() private _help: { title: string; help: HelpDef } | null = null;
  @state() private _thermoBusy = false;
  /** la finestra delle preferenze del termostato aperta da qui: le si passa `hass` a ogni aggiornamento */
  private _thermoDialog?: HTMLElement & { hass: HomeAssistant };
  @state() private _error = "";
  /** persone, finestre e avvisi: li tiene Home Hubcasale (null = versione senza, o modulo spento) */
  @state() private _casa: CasaInfo | null = null;
  @state() private _casaTest = "";
  @state() private _casaEdits: Partial<CasaSettings> = {};
  private _casaTimer?: number;
  private _pending: PendingMap = {};
  /** voce di un select appena scelta e non ancora confermata dalla caldaia (arriva dopo parecchi secondi) */
  @state() private _choicePending: Record<string, { option: string; until: number }> = {};
  private _confirm?: ImpiantoConfirmDialog;
  private _timers = new Map<string, number>();
  private _expiry?: number;
  private _onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (this._help) this._help = null;
    else this._close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKey);
    void this._casaCall({ type: "riscaldamento_casa/info" }, true);
  }

  /** Comando alla parte «Casa» di Home Hubcasale; la risposta sono i dati aggiornati. */
  private async _casaCall(msg: Record<string, unknown>, quiet = false): Promise<boolean> {
    const cw = this.hass?.callWS as unknown as ((m: Record<string, unknown>) => Promise<unknown>) | undefined;
    if (!cw) return false;
    try {
      this._casa = (await cw.call(this.hass, msg)) as CasaInfo;
      this._error = "";
      return true;
    } catch (err) {
      const m = err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err);
      if (!quiet) this._error = `Impossibile salvare: ${m}`;
      return false;
    }
  }

  /**
   * Una modifica: si vede subito e parte dopo una breve pausa, così i tocchi veloci diventano una richiesta sola. Finché non
   * è confermata sta sopra ai dati ricevuti; se non riesce si torna a quello che ha il server, e l'errore si dice.
   */
  private _casaSet(settings: Partial<CasaSettings>): void {
    this._casaEdits = { ...this._casaEdits, ...settings };
    if (this._casaTimer) window.clearTimeout(this._casaTimer);
    this._casaTimer = window.setTimeout(() => void this._casaFlush(), 500);
  }

  private async _casaFlush(): Promise<void> {
    if (this._casaTimer) window.clearTimeout(this._casaTimer);
    this._casaTimer = undefined;
    const sent = this._casaEdits;
    if (!Object.keys(sent).length) return;
    const ok = await this._casaCall({ type: "riscaldamento_casa/update", settings: sent });
    // via solo quello che è partito: un tocco arrivato intanto resta in attesa
    this._casaEdits = Object.fromEntries(Object.entries(this._casaEdits).filter(([k, v]) => ok && (sent as Record<string, unknown>)[k] !== v)) as Partial<CasaSettings>;
    if (!ok) {
      const err = this._error;
      await this._casaCall({ type: "riscaldamento_casa/info" }, true);
      this._error = err;
    }
  }

  /** I dati della casa con sopra le modifiche non ancora confermate. */
  private _casaView(): CasaInfo | null {
    return this._casa ? { ...this._casa, settings: { ...this._casa.settings, ...this._casaEdits } } : null;
  }

  /** Solo un amministratore può cambiare le preferenze (il tablet a muro di solito non lo è). */
  private get _readOnly(): boolean {
    return (this.hass as unknown as { user?: { is_admin?: boolean } }).user?.is_admin === false;
  }

  /** Termostato e stufa prendono «Nessuno in casa» come casa vuota: Home Hubcasale si ricarica, poi si rileggono i dati. */
  private async _casaLink(): Promise<void> {
    try {
      const cw = this.hass.callWS as unknown as (m: Record<string, unknown>) => Promise<unknown>;
      await cw.call(this.hass, { type: "riscaldamento_casa/link" });
      window.setTimeout(() => void this._casaCall({ type: "riscaldamento_casa/info" }, true), 5000);
    } catch (err) {
      this._error = `Non collegato: ${err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err)}`;
    }
  }

  private async _testAlert(): Promise<void> {
    this._casaTest = "Invio…";
    try {
      const cw = this.hass.callWS as unknown as (m: Record<string, unknown>) => Promise<{ telefoni: string[] }>;
      await this._casaFlush();
      const res = await cw.call(this.hass, { type: "riscaldamento_casa/test" });
      this._casaTest = res.telefoni.length ? `Mandata a ${res.telefoni.length === 1 ? "un telefono" : `${res.telefoni.length} telefoni`}: controllate che arrivi.` : "Nessun telefono: scegli almeno una persona con l'app di Home Assistant.";
    } catch (err) {
      this._casaTest = `Non riuscita: ${err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err)}`;
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
    void this._casaFlush();
    this._confirm?.remove();
    for (const t of this._timers.values()) window.clearTimeout(t);
    this._timers.clear();
    if (this._expiry) window.clearTimeout(this._expiry);
  }

  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
    this.remove();
  }

  private async _call(domain: string, service: string, data: Record<string, unknown>): Promise<void> {
    try {
      this._error = "";
      await this.hass.callService(domain, service, data);
    } catch (err) {
      this._error = `Impossibile salvare: ${err instanceof Error ? err.message : String(err)}`;
    }
  }

  /** Scelta di una voce (stagione): chiede conferma, perché scrive nella memoria della caldaia. */
  private _choose(row: RowView, option: { value: string; label: string }): void {
    if (this._confirm || row.choice === option.value) return;
    const d = document.createElement("impianto-confirm-dialog") as ImpiantoConfirmDialog;
    d.heading = `Passare a ${option.label}?`;
    d.lines = [`Cambia la stagione sulla caldaia, come dal display. Il cambio viene scritto nella memoria della caldaia (EEPROM, al massimo 20 scritture al giorno).`];
    d.confirmLabel = "Cambia";
    d.addEventListener("confirmed", () => {
      this._choicePending = { ...this._choicePending, [row.entity]: { option: option.value, until: Date.now() + PENDING_MS } };
      if (this._expiry) window.clearTimeout(this._expiry);
      this._expiry = window.setTimeout(() => this.requestUpdate(), PENDING_MS + 100);
      const w = selectService(row, option.value);
      void this._call(w.domain, w.service, w.data).then(() => {
        if (this._error) {
          const { [row.entity]: _gone, ...rest } = this._choicePending;
          this._choicePending = rest;
        }
      });
    });
    d.addEventListener("closed", () => {
      this._confirm = undefined;
    });
    document.body.appendChild(d);
    this._confirm = d;
  }

  private _toggle(row: RowView): void {
    const w = toggleService(row);
    void this._call(w.domain, w.service, w.data);
  }

  /**
   * Il valore scelto si vede subito; la scrittura parte dopo una breve pausa, così più pressioni di + o − diventano
   * una sola richiesta (la caldaia conferma via cloud dopo parecchi secondi).
   */
  private _setNumber(row: RowView, value: number): void {
    this._pending[row.entity] = { value, until: Date.now() + PENDING_MS };
    this.requestUpdate();
    if (this._expiry) window.clearTimeout(this._expiry);
    this._expiry = window.setTimeout(() => this.requestUpdate(), PENDING_MS + 100);
    const old = this._timers.get(row.entity);
    if (old) window.clearTimeout(old);
    this._timers.set(
      row.entity,
      window.setTimeout(() => {
        this._timers.delete(row.entity);
        const w = writeService(row, this._pending[row.entity]?.value ?? value);
        void this._call(w.domain, w.service, w.data).then(() => {
          if (this._error) delete this._pending[row.entity];
        });
      }, 600),
    );
  }

  private _step(row: RowView, dir: 1 | -1): void {
    this._setNumber(row, stepValue(row.value, dir, row.min, row.max, row.step));
  }

  private _typed(row: RowView, ev: Event): void {
    const raw = (ev.target as HTMLInputElement).value.replace(",", ".");
    const n = Number(raw);
    if (raw.trim() === "" || !Number.isFinite(n)) {
      (ev.target as HTMLInputElement).value = row.value === null ? "" : String(row.value);
      return;
    }
    this._setNumber(row, clampValue(n, row.min, row.max, row.step));
  }

  private _toggleBlock(id: string): void {
    this._open = this._open === id ? null : id;
    if (this._open) void this.updateComplete.then(() => this.renderRoot.querySelector(".block.open")?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  }

  /** Link "Quando serve": apre la spiegazione completa (cosa fa, quando serve, valore consigliato). */
  private _helpBtn(title: string, help?: HelpDef) {
    if (!help) return nothing;
    return html`<button class="why" aria-label="Quando serve: ${title}" @click=${(e: Event) => { e.stopPropagation(); this._help = { title, help }; }}>Quando serve?</button>`;
  }

  private _renderRow(row: RowView) {
    const text = html`
      <div class="txt">
        <div class="lab">${row.label}</div>
        <div class="hint">${row.hint ?? row.help?.what ?? ""} ${this._helpBtn(row.label, row.help)}</div>
      </div>
    `;
    if (row.kind === "toggle") {
      return html`
        <div class="row tog">
          ${text}
          <button
            class=${row.on ? "sw on" : "sw"}
            role="switch"
            aria-checked=${row.on ? "true" : "false"}
            aria-label=${row.label}
            ?disabled=${row.unavailable}
            @click=${() => this._toggle(row)}
          ><span class="knob"></span></button>
        </div>
      `;
    }
    if (row.kind === "select") {
      const p = this._choicePending[row.entity];
      const waiting = !!p && Date.now() < p.until && row.choice !== p.option;
      const shown = waiting ? p.option : row.choice;
      return html`
        <div class="row">
          ${text}
          <div class="seg" role="radiogroup" aria-label=${row.label}>
            ${(row.choices ?? []).map(
              (c) => html`<button
                class=${shown === c.value ? "on" : ""}
                role="radio"
                aria-checked=${shown === c.value ? "true" : "false"}
                ?disabled=${row.unavailable || waiting}
                @click=${() => this._choose(row, c)}
              >${c.label}${waiting && shown === c.value ? " …" : ""}</button>`,
            )}
          </div>
        </div>
      `;
    }
    return html`
      <div class="row">
        ${text}
        <div class="num">
          <button class="st" aria-label="Diminuisci" ?disabled=${row.unavailable || (row.value !== null && row.value <= row.min)} @click=${() => this._step(row, -1)}>−</button>
          <input
            type="text"
            inputmode="decimal"
            class=${row.saving ? "saving" : ""}
            .value=${row.value === null ? "" : String(row.value)}
            ?disabled=${row.unavailable}
            aria-label=${row.label}
            @change=${(e: Event) => this._typed(row, e)}
          />
          <span class="unit">${row.unit}</span>
          <button class="st" aria-label="Aumenta" ?disabled=${row.unavailable || (row.value !== null && row.value >= row.max)} @click=${() => this._step(row, 1)}>+</button>
        </div>
      </div>
    `;
  }

  private _renderBlock(sec: SectionView) {
    const open = this._open === sec.id;
    const m = sec.master;
    return html`
      <section class="block ${open ? "open" : ""}">
        <div class="bh" role="button" tabindex="0" aria-expanded=${open ? "true" : "false"} @click=${() => this._toggleBlock(sec.id)} @keydown=${(e: KeyboardEvent) => { if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); this._toggleBlock(sec.id); } }}>
          <ha-icon icon=${sec.icon}></ha-icon>
          <div class="bt"><div class="bn">${sec.title}</div><div class="bs">${sec.summary}</div></div>
          ${m
            ? html`<button
                class=${m.on ? "sw on" : "sw"}
                role="switch"
                aria-checked=${m.on ? "true" : "false"}
                aria-label=${m.label}
                title=${m.label}
                ?disabled=${m.unavailable}
                @click=${(e: Event) => { e.stopPropagation(); this._toggle(m); }}
              ><span class="knob"></span></button>`
            : nothing}
          <span class="chev">${open ? "▾" : "▸"}</span>
        </div>
        ${open
          ? html`<div class="bb">
              <p class="intro">${m?.hint ?? sec.help.what} ${this._helpBtn(sec.title, sec.help)}</p>
              ${sec.warnings.map((w) => html`<p class="note warn">${w}</p>`)}
              ${sec.notes.map((n) => html`<p class="note">${n}</p>`)}
              ${sec.rows.map((r) => this._renderRow(r))}
            </div>`
          : nothing}
      </section>
    `;
  }

  /** Le preferenze del termostato stanno nell'altra integrazione: si apre la sua finestra. */
  private async _openThermostat(): Promise<void> {
    this._thermoBusy = true;
    this._error = "";
    try {
      const cw = this.hass.callWS as unknown as ((m: Record<string, unknown>) => Promise<unknown>) | undefined;
      if (!cw) throw new Error("callWS non disponibile");
      const info = await cw.call(this.hass, { type: "termostato_riscaldamento/info" });
      const d = document.createElement("termostato-settings-dialog") as HTMLElement & { hass: HomeAssistant; info: unknown };
      d.hass = this.hass;
      d.info = info;
      document.body.appendChild(d);
      this._thermoDialog = d;
    } catch (err) {
      this._error = `Termostato non raggiungibile: ${err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err)}`;
    } finally {
      this._thermoBusy = false;
    }
  }

  private _renderThermostatBlock() {
    if (!customElements.get("termostato-settings-dialog")) return nothing;
    const id = "termostato";
    const open = this._open === id;
    const help: HelpDef = {
      what: "Antigelo, limiti dell'obiettivo, durata del timer, casa vuota, annunci vocali, sensore delle stanze e collegamenti del termostato ambiente. Stanno in una finestra a parte.",
      when: "Per cambiare come il termostato scalda quando non c'è il programma, quando la casa è vuota o quanto deve scendere la casa prima di ripartire.",
    };
    return html`
      <section class="block ${open ? "open" : ""}">
        <div class="bh" role="button" tabindex="0" aria-expanded=${open ? "true" : "false"} @click=${() => this._toggleBlock(id)} @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") this._toggleBlock(id); }}>
          <ha-icon icon="mdi:thermostat"></ha-icon>
          <div class="bt"><div class="bn">Termostato ambiente</div><div class="bs">Antigelo, timer, casa vuota, sensore delle stanze</div></div>
          <span class="chev">${open ? "▾" : "▸"}</span>
        </div>
        ${open
          ? html`<div class="bb">
              <p class="intro">${help.what} ${this._helpBtn("Termostato ambiente", help)}</p>
              <div class="row"><div class="txt"><div class="lab">Preferenze del termostato</div><div class="hint">Si apre la sua finestra.</div></div><button class="btn" ?disabled=${this._thermoBusy} @click=${() => void this._openThermostat()}>Apri</button></div>
            </div>`
          : nothing}
      </section>
    `;
  }

  private _casaToggle(label: string, hint: unknown, on: boolean, act: () => void, free = false) {
    return html`<div class="row tog">
      <div class="txt"><div class="lab">${label}</div>${hint ? html`<div class="hint">${hint}</div>` : nothing}</div>
      <button class=${on ? "sw on" : "sw"} role="switch" aria-checked=${on ? "true" : "false"} aria-label=${label} ?disabled=${!free && this._readOnly} @click=${act}><span class="knob"></span></button>
    </div>`;
  }

  private _casaNumber(label: string, hint: string, key: "empty_minutes" | "window_minutes" | "window_delta", unit: string, min: number, max: number, step: number) {
    const v = this._casaView()!.settings[key];
    const typed = (n: number) => this._casaSet({ [key]: Math.min(max, Math.max(min, Math.round(n))) });
    return html`<div class="row">
      <div class="txt"><div class="lab">${label}</div><div class="hint">${hint}</div></div>
      <div class="num">
        <button class="st" aria-label="Diminuisci" ?disabled=${v <= min || this._readOnly} @click=${() => this._casaSet({ [key]: nudge(this._casaView()!.settings[key], -1, step, min, max) })}>−</button>
        <input type="text" inputmode="decimal" .value=${live(String(v))} ?disabled=${this._readOnly} aria-label=${label} @change=${(e: Event) => { const el = e.target as HTMLInputElement; const n = Number(el.value.replace(",", ".")); if (el.value.trim() && Number.isFinite(n)) typed(n); this.requestUpdate(); }} />
        <span class="unit">${unit}</span>
        <button class="st" aria-label="Aumenta" ?disabled=${v >= max || this._readOnly} @click=${() => this._casaSet({ [key]: nudge(this._casaView()!.settings[key], 1, step, min, max) })}>+</button>
      </div>
    </div>`;
  }

  private _casaBlock(id: string, icon: string, title: string, summary: string, help: HelpDef, body: () => unknown) {
    const open = this._open === id;
    return html`<section class="block ${open ? "open" : ""}">
      <div class="bh" role="button" tabindex="0" aria-expanded=${open ? "true" : "false"} @click=${() => this._toggleBlock(id)} @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this._toggleBlock(id); } }}>
        <ha-icon icon=${icon}></ha-icon>
        <div class="bt"><div class="bn">${title}</div><div class="bs">${summary}</div></div>
        <span class="chev">${open ? "▾" : "▸"}</span>
      </div>
      ${open ? html`<div class="bb"><p class="intro">${help.what} ${this._helpBtn(title, help)}</p>${body()}</div>` : nothing}
    </section>`;
  }

  /** «Casa»: chi conta per dire che non c'è nessuno, e le finestre. */
  private _renderCasaBlocks() {
    const c = this._casaView();
    if (!c) return nothing;
    const s = c.settings;
    const now = Date.now();
    const since = (id: string) => { const t = this.hass.states[id]?.last_changed; return t ? ` da ${openFor(t, now)}` : ""; };
    const nameOf = (id: string) => String(this.hass.states[id]?.attributes?.friendly_name ?? id);
    // ordine fisso per nome: se cambiasse a ogni scelta la tendina mostrerebbe un'altra voce
    const outdoors = Object.keys(this.hass.states)
      .filter((id) => id.startsWith("sensor.") && this.hass.states[id].attributes?.device_class === "temperature")
      .concat(s.outdoor && this.hass.states[s.outdoor]?.attributes?.device_class !== "temperature" ? [s.outdoor] : [])
      .sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
    const loose = unlinked(c);
    const others = c.finestre.filter((w) => !w.manca && !s.windows.some((x) => x.entity === w.entity));
    const admin = this._readOnly ? html`<p class="note">Per cambiare queste preferenze serve un utente amministratore di Home Assistant.</p>` : nothing;
    const late = closeText(c.aperte, now);
    return html`
      ${this._casaBlock("persone", "mdi:account-group-outline", "Persone in casa", peopleSummary(c, this.hass.states), {
        what: "Chi conta per capire se in casa non c'è nessuno. A casa vuota il termostato va in antigelo e la stufa a pellet non parte col timer (e col programma, se lo scegli nelle sue preferenze), oppure lo chiedono prima sui telefoni, se lo scegli nelle loro preferenze.",
        when: "Scegli chi porta sempre con sé il telefono. La posizione la dà l'app di Home Assistant su ogni telefono, che deve avere il permesso «Sempre». Se il router di casa è in Home Assistant puoi dare a ognuno anche il suo telefono sul Wi-Fi: quando è collegato la persona è in casa di sicuro. Sugli iPhone metti «Indirizzo Wi-Fi privato» su «Fisso» per la rete di casa. Se di qualcuno non si sa dov'è, la casa conta come occupata.",
      }, () => html`
        ${admin}
        ${s.people.length && loose.length
          ? html`<p class="note warn">Non usa ancora queste persone: ${loose.join(", ")}. ${this._readOnly ? "" : html`<button class="why" @click=${() => void this._casaLink()}>Collega</button>`}</p>`
          : nothing}
        ${c.persone.filter((p) => s.people.includes(p.entity)).map((p) => stuckText(p, now)).filter(Boolean).map((t) => html`<p class="note warn">${t} Apri l'app di Home Assistant su quel telefono e controlla che la posizione sia su «Sempre».</p>`)}
        ${c.persone.length === 0 ? html`<p class="note">Nessuna persona in Home Assistant: si creano in Impostazioni → Persone.</p>` : nothing}
        ${c.persone.map((p) => {
          const phones = wifiChoices(c, p.entity);
          return html`${this._casaToggle(p.nome, personHint(p, this.hass.states[p.entity], now), s.people.includes(p.entity), () => this._casaSet({ people: toggled(s.people, p.entity) }))}
            ${s.people.includes(p.entity) && !p.manca && phones.length
              ? html`<div class="row sub"><div class="txt"><div class="hint">Telefono sul Wi-Fi</div></div>
                  <select aria-label="Telefono sul Wi-Fi di ${p.nome}" .value=${live(s.wifi?.[p.entity] ?? "")} ?disabled=${this._readOnly} @change=${(e: Event) => this._casaSet({ wifi: withWifi(this._casaView()!.settings.wifi, p.entity, (e.target as HTMLSelectElement).value) })}>
                    <option value="" ?selected=${!s.wifi?.[p.entity]}>Solo l'app</option>
                    ${phones.map((r) => html`<option value=${r.entity} ?selected=${s.wifi?.[p.entity] === r.entity}>${r.label}</option>`)}
                  </select></div>`
              : nothing}`;
        })}
        ${this._casaToggle("Ospiti in casa", "Acceso: la casa non conta mai come vuota, anche se uscite tutti.", c.ospiti, () => void this._casaCall({ type: "riscaldamento_casa/guests", on: !c.ospiti }), true)}
        ${this._casaNumber("Vuota dopo", "Minuti da quando è uscito l'ultimo. Al primo rientro torna subito occupata.", "empty_minutes", "min", 0, 120, 5)}
      `)}
      ${this._casaBlock("finestre", "mdi:window-open", "Finestre", windowsSummary(c), {
        what: "Le finestre da tenere d'occhio e la stanza in cui mostrarle. Nella scheda «Stanze» compare un'icona sulla stanza con la finestra aperta, e una riga che dice di chiuderla quando resta aperta troppo.",
        when: "Quando aggiungi un sensore a una finestra. Per togliere una stanza dal calcolo della temperatura mentre la finestra è aperta usa le preferenze del termostato.",
      }, () => html`
        ${admin}
        ${late ? html`<p class="note warn">${late}</p>` : nothing}
        ${c.finestre.length === 0 ? html`<p class="note">Nessun sensore di finestra o porta in Home Assistant («Mostra come» deve essere Finestra o Porta).</p>` : nothing}
        ${this._casaNumber("Da chiudere dopo", "Minuti di apertura. La riga non compare se fuori fa più caldo che in casa.", "window_minutes", "min", 1, 240, 5)}
        ${c.finestre.filter((w) => s.windows.some((x) => x.entity === w.entity)).map((w) => {
          const chosen = s.windows.find((x) => x.entity === w.entity);
          const st = this.hass.states[w.entity]?.state;
          const hint = w.manca ? "Il sensore non esiste più in Home Assistant: toglilo." : `${st === "on" ? "aperta" : st === "off" ? "chiusa" : "sensore non disponibile"}${since(w.entity)}`;
          return html`${this._casaToggle(windowName(w.nome), hint, !!chosen, () => this._casaSet({ windows: toggledWindow(s.windows, w) }))}
            ${chosen
              ? html`<div class="row sub"><div class="txt"><div class="hint">Mostrala nella stanza</div></div>
                  <select aria-label="Stanza di ${w.nome}" .value=${live(chosen.room)} ?disabled=${this._readOnly} @change=${(e: Event) => { const room = (e.target as HTMLSelectElement).value; this._casaSet({ windows: s.windows.map((x) => (x.entity === w.entity ? { ...x, room } : x)) }); }}>
                    <option value="" ?selected=${!chosen.room}>Nessuna: solo nella riga</option>
                    ${c.stanze.map((r) => html`<option value=${r.entity} ?selected=${chosen.room === r.entity}>${r.nome}</option>`)}
                  </select></div>`
              : nothing}`;
        })}
        ${others.length
          ? html`<div class="row sub"><div class="txt"><div class="lab">Aggiungi una finestra</div><div class="hint">Fra i sensori di finestra e porta di Home Assistant.</div></div>
              <select aria-label="Aggiungi una finestra" .value=${live("")} ?disabled=${this._readOnly} @change=${(e: Event) => { const w = others.find((x) => x.entity === (e.target as HTMLSelectElement).value); if (w) this._casaSet({ windows: toggledWindow(s.windows, w) }); }}>
                <option value="">Scegli…</option>
                ${others.map((w) => html`<option value=${w.entity}>${w.nome}</option>`)}
              </select></div>`
          : nothing}
        <div class="row sub"><div class="txt"><div class="lab">Temperatura esterna</div><div class="hint">${c.fuori === null ? "Non impostata: la riga e gli avvisi non ne tengono conto." : `Adesso ${String(c.fuori).replace(".", ",")} °C.`}</div></div>
          <select aria-label="Temperatura esterna" .value=${live(s.outdoor)} ?disabled=${this._readOnly} @change=${(e: Event) => this._casaSet({ outdoor: (e.target as HTMLSelectElement).value })}>
            <option value="" ?selected=${!s.outdoor}>Nessuna</option>
            ${outdoors.map((id) => html`<option value=${id} ?selected=${s.outdoor === id}>${nameOf(id)}</option>`)}
          </select></div>
      `)}
    `;
  }

  /** «Avvisi»: chi riceve sul telefono gli avvisi di finestre, timer e stufa. */
  private _renderCasaAlerts() {
    const c = this._casaView();
    if (!c) return nothing;
    const s = c.settings;
    return this._casaBlock("avvisi_casa", "mdi:cellphone-message", "Finestre, telefoni, timer e stufa", alertsSummary(c), {
      what: "Chi riceve sul telefono gli avvisi delle finestre aperte, dei telefoni che non mandano più la posizione, dei timer saltati e della stufa a pellet che non parte o non si spegne.",
      when: "Serve l'app di Home Assistant sul telefono della persona. Quelli delle finestre arrivano a chi è in casa (a tutti gli scelti se non c'è nessuno), gli altri a tutti gli scelti, anche fuori casa.",
    }, () => html`
      ${this._readOnly ? html`<p class="note">Per cambiare queste preferenze serve un utente amministratore di Home Assistant.</p>` : nothing}
      ${c.persone.map((p) => this._casaToggle(p.nome, p.manca ? "Non esiste più in Home Assistant: toglila." : p.telefoni.length ? "" : "Nessun telefono con l'app: non può riceverli.", s.alert_people.includes(p.entity), () => this._casaSet({ alert_people: toggled(s.alert_people, p.entity) })))}
      ${this._casaToggle("Finestre aperte da troppo", "Solo quando conta: col riscaldamento acceso, o se fuori fa molto più freddo che in casa.", s.alert_windows, () => this._casaSet({ alert_windows: !s.alert_windows }))}
      ${s.alert_windows ? this._casaNumber("Differenza con l'esterno", "Avvisa se fuori ci sono almeno tanti gradi in meno che in casa.", "window_delta", "°C", 1, 30, 1) : nothing}
      ${this._casaToggle("Telefono fermo", "Quando un telefono non manda più la posizione: 36 ore senza segnali, o 6 se la casa conta come occupata solo per lui.", s.alert_phones !== false, () => this._casaSet({ alert_phones: s.alert_phones === false }))}
      ${this._casaToggle("Timer e stufa a pellet", "Timer saltato o interrotto, stufa non partita o non spenta.", s.alert_faults, () => this._casaSet({ alert_faults: !s.alert_faults }))}
      <div class="row"><div class="txt"><div class="lab">Prova</div><div class="hint">${this._casaTest || "Manda subito un avviso di prova alle persone scelte."}</div></div><button class="btn" ?disabled=${this._readOnly} @click=${() => void this._testAlert()}>Manda</button></div>
    `);
  }

  private _renderHelp() {
    if (!this._help) return nothing;
    const { title, help } = this._help;
    return html`
      <div class="hback" @click=${(e: Event) => e.target === e.currentTarget && (this._help = null)}>
        <div class="hbox" role="dialog" aria-modal="true" aria-label=${title}>
          <div class="ht">${title}</div>
          <div class="hs">Cosa fa</div><p>${help.what}</p>
          <div class="hs">Quando serve</div><p>${help.when}</p>
          ${help.suggested ? html`<div class="hs">Valore consigliato</div><p>${help.suggested}</p>` : nothing}
          <button class="btn primary" @click=${() => (this._help = null)}>Ho capito</button>
        </div>
      </div>
    `;
  }

  protected updated(changed: Map<string, unknown>): void {
    if (changed.has("hass") && this._thermoDialog?.isConnected) this._thermoDialog.hass = this.hass;
  }

  render() {
    if (!this.hass) return nothing;
    const built = applyPending(buildSettingsView(this.hass.states), this._pending, Date.now());
    for (const e of built.settled) delete this._pending[e];
    const thermo = this._renderThermostatBlock();
    const groups = SETTINGS_GROUPS.map((g) => ({ g, secs: built.sections.filter((x) => x.group === g.id), extra: g.id === "termostato" ? thermo : g.id === "casa" ? this._renderCasaBlocks() : g.id === "avvisi" ? this._renderCasaAlerts() : nothing })).filter(
      (x) => x.secs.length || x.extra !== nothing,
    );
    return html`
      <div class="backdrop" @click=${(e: Event) => e.target === e.currentTarget && this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze impianto">
          <div class="head">
            <div class="title">Preferenze impianto</div>
            <button class="x" aria-label="Chiudi" @click=${() => this._close()}>✕</button>
          </div>
          <div class="body">
            ${groups.length === 0
              ? html`<div class="empty">Nessuna impostazione trovata: installa i pacchetti Home Assistant del progetto (cartella ha-packages).</div>`
              : html`
                  <p class="lead">Tocca un blocco per aprirlo. Ogni modifica vale subito: quelle della caldaia arrivano dopo qualche secondo, intanto il valore resta in corsivo.</p>
                  ${groups.map(
                    ({ g, secs, extra }) => html`
                      <h3 class="grp">${g.title}</h3>
                      ${g.note ? html`<div class="gnote ${g.warn ? "warn" : ""}">${g.note}</div>` : nothing}
                      ${secs.map((sec) => this._renderBlock(sec))}
                      ${extra}
                    `,
                  )}
                `}
          </div>
          ${this._error ? html`<div class="err bar" role="alert">${this._error}</div>` : nothing}
          ${this._renderHelp()}
        </div>
      </div>
    `;
  }

  static styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 10000;
      color: var(--primary-text-color, #212121);
      font-family: var(--paper-font-body1_-_font-family, Roboto, Helvetica, Arial, sans-serif);
    }
    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      box-sizing: border-box;
    }
    .panel {
      position: relative;
      background: var(--card-background-color, #fff);
      border-radius: 16px;
      width: 100%;
      max-width: 560px;
      max-height: min(86vh, 760px);
      display: flex;
      flex-direction: column;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
      overflow: hidden;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .title {
      font-size: 19px;
      font-weight: 700;
    }
    .x {
      background: none;
      border: none;
      color: inherit;
      font-size: 20px;
      cursor: pointer;
      padding: 6px 10px;
      border-radius: 8px;
    }
    .x:hover {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
    .body {
      overflow-y: auto;
      padding: 4px 18px 18px;
    }
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 9px 0;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
    }
    .txt {
      min-width: 0;
      flex: 1;
    }
    .lab {
      font-size: 15px;
      font-weight: 500;
    }
    .hint {
      font-size: 12.5px;
      line-height: 1.35;
      color: var(--secondary-text-color, #727272);
      margin-top: 2px;
    }
    .why {
      background: none;
      border: none;
      padding: 4px 2px;
      font: inherit;
      font-size: 12.5px;
      color: var(--primary-color, #03a9f4);
      cursor: pointer;
      white-space: nowrap;
    }
    .lead {
      margin: 14px 0 0;
      font-size: 13.5px;
      line-height: 1.4;
      color: var(--secondary-text-color, #727272);
    }
    .grp {
      margin: 20px 2px 0;
      font-size: 12.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--primary-color, #03a9f4);
    }
    .gnote {
      margin: 2px 2px 0;
      font-size: 12.5px;
      color: var(--secondary-text-color, #727272);
    }
    .gnote.warn {
      margin: 4px 0 2px;
      padding: 8px 10px;
      border-radius: 10px;
      border-left: 4px solid var(--warning-color, #ff9800);
      background: rgba(255, 152, 0, 0.12);
      color: var(--primary-text-color, #212121);
      line-height: 1.4;
    }
    .intro {
      margin: 10px 0 2px;
      font-size: 14px;
      line-height: 1.4;
    }
    .note {
      margin: 10px 0 2px;
      padding: 8px 10px;
      border-radius: 10px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      font-size: 13px;
      line-height: 1.4;
    }
    .note.warn {
      border-left: 4px solid var(--warning-color, #ff9800);
      background: rgba(255, 152, 0, 0.12);
    }
    .sw {
      flex: none;
      width: 54px;
      height: 30px;
      border-radius: 15px;
      border: none;
      padding: 0;
      background: var(--disabled-text-color, #9e9e9e);
      position: relative;
      cursor: pointer;
      transition: background 0.15s;
    }
    .sw.on {
      background: var(--primary-color, #03a9f4);
    }
    .sw .knob {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #fff;
      transition: transform 0.15s;
    }
    .sw.on .knob {
      transform: translateX(24px);
    }
    .row.sub {
      padding-top: 2px;
    }
    select {
      min-height: 44px;
      max-width: 260px;
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      background: var(--card-background-color, #fff);
      color: inherit;
      font: inherit;
      font-size: 15px;
    }
    .sw:disabled,
    .st:disabled,
    input:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .seg {
      flex: none;
      display: flex;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      border-radius: 12px;
      overflow: hidden;
    }
    .seg button {
      min-height: 44px;
      min-width: 92px;
      padding: 8px 16px;
      border: 0;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: inherit;
      font-size: 15px;
      cursor: pointer;
    }
    .seg button.on {
      background: var(--primary-color, #03a9f4);
      color: #fff;
      font-weight: 600;
    }
    .seg button:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .num {
      flex: none;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .st {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: inherit;
      font-size: 20px;
      line-height: 1;
      cursor: pointer;
      padding: 0;
    }
    input {
      width: 66px;
      min-height: 44px;
      text-align: center;
      font-size: 16px;
      font-weight: 600;
      padding: 6px 4px;
      border-radius: 8px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      background: var(--card-background-color, #fff);
      color: inherit;
      box-sizing: border-box;
    }
    input.saving {
      border-color: var(--primary-color, #03a9f4);
      font-style: italic;
    }
    .unit {
      min-width: 22px;
      font-size: 13px;
      color: var(--secondary-text-color, #727272);
    }
    .block {
      margin-top: 10px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 14px;
      overflow: hidden;
    }
    .block.open {
      border-color: var(--primary-color, #03a9f4);
    }
    .bh {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 58px;
      padding: 6px 12px;
      cursor: pointer;
    }
    .bh ha-icon {
      --mdc-icon-size: 26px;
      flex: none;
      color: var(--secondary-text-color, #727272);
    }
    .bt {
      flex: 1;
      min-width: 0;
    }
    .bn {
      font-size: 16px;
      font-weight: 600;
    }
    .bs {
      font-size: 12.5px;
      line-height: 1.35;
      color: var(--secondary-text-color, #727272);
    }
    .chev {
      width: 18px;
      text-align: center;
      color: var(--secondary-text-color, #727272);
    }
    .bb {
      padding: 0 12px 8px;
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
    }
    .bb .row:last-child {
      border-bottom: none;
    }
    .btn {
      min-height: 44px;
      padding: 8px 18px;
      border-radius: 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: inherit;
      font-size: 15px;
      cursor: pointer;
    }
    .btn.primary {
      background: var(--primary-color, #03a9f4);
      color: #fff;
      border-color: transparent;
    }
    .hback {
      position: absolute;
      inset: 0;
      z-index: 2;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 14px;
    }
    .hbox {
      background: var(--card-background-color, #fff);
      border-radius: 16px;
      padding: 16px 18px;
      max-width: 420px;
      max-height: 90%;
      overflow-y: auto;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4);
    }
    .ht {
      font-size: 17px;
      font-weight: 700;
      margin-bottom: 6px;
    }
    .hs {
      margin-top: 8px;
      font-size: 11.5px;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--secondary-text-color, #727272);
    }
    .hbox p {
      margin: 2px 0 0;
      font-size: 15px;
      line-height: 1.4;
    }
    .hbox .btn {
      margin-top: 14px;
      width: 100%;
    }
    .empty,
    .err {
      margin-top: 16px;
      font-size: 14px;
    }
    .err {
      color: var(--error-color, #db4437);
    }
    /* sotto al corpo che scorre: si vede sempre */
    .err.bar {
      margin: 0;
      padding: 10px 18px;
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      background: rgba(219, 68, 55, 0.16);
      color: var(--primary-text-color, #212121);
    }
    @media (max-width: 480px) {
      .row:not(.tog) {
        flex-direction: column;
        align-items: stretch;
        gap: 8px;
      }
      .num {
        justify-content: flex-end;
      }
    }
  `;
}

if (!customElements.get(TAG)) customElements.define(TAG, ImpiantoSettingsDialog);
