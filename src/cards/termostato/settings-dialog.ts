import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { dialogStyles } from "./dialog-style";
import { clampStep, externalPumpBlock, externalPumpBlockText, fmtTemp, parseWatts, ROOMS_CALCS, roomsCalcLabel, validateSettings, valveRoomsText } from "./card-logic";
import { HELP } from "./help";
import "../sensori-comune/hh-sensore";
import { rimandoSensori } from "../sensori-comune/hh-sensore";
import type { Tipo } from "../sensori-comune/sensori-logic";
import type { HomeAssistant, RoomSetting, TermoInfo, TermoSettings } from "./types";

type ValvesKey = "valves_rooms" | "valves_start" | "valves_single" | "valves_stop" | "valves_min_on" | "valves_min_off";
type NumKey = "antigelo" | "min_target" | "max_target" | "default_target" | "timer_max_hours" | "away_minutes" | "room_hysteresis" | "room_confirm_minutes" | "floor_day" | "floor_night" | "floor_hysteresis" | ValvesKey;
type BoolKey = "frost_keep_heat" | "away_setback" | "away_ask" | "notify_enabled" | "boiler_program_pause" | "boiler_stop_after_timer" | "room_sensor_control" | "floor_enabled" | "valves_ask" | "valves_rest";
type TimeKey = "floor_night_start" | "floor_night_end";
type BoilerKey = "boiler_program_switch" | "boiler_climate" | "pump_block_entity";
type SrcKey = "climate" | "temperature_sensor" | "away_entity" | "guests_entity";

interface NumField { key: NumKey; label: string; unit: string; min: number; max: number; step: number }

const NUMS: Record<NumKey, NumField> = {
  antigelo: { key: "antigelo", label: "Temperatura antigelo", unit: "°C", min: 5, max: 15, step: 0.5 },
  min_target: { key: "min_target", label: "Obiettivo minimo", unit: "°C", min: 5, max: 35, step: 0.5 },
  max_target: { key: "max_target", label: "Obiettivo massimo", unit: "°C", min: 5, max: 35, step: 0.5 },
  default_target: { key: "default_target", label: "Obiettivo predefinito", unit: "°C", min: 5, max: 35, step: 0.5 },
  timer_max_hours: { key: "timer_max_hours", label: "Durata massima del timer", unit: "h", min: 1, max: 24, step: 1 },
  away_minutes: { key: "away_minutes", label: "Minuti di casa vuota prima di abbassare", unit: "min", min: 0, max: 1440, step: 5 },
  room_hysteresis: { key: "room_hysteresis", label: "Riparte quando la stanza scende di", unit: "°C", min: 0.1, max: 3, step: 0.1 },
  room_confirm_minutes: { key: "room_confirm_minutes", label: "Conferma prima di ripartire", unit: "min", min: 0, max: 30, step: 1 },
  floor_day: { key: "floor_day", label: "Minima di giorno", unit: "°C", min: 5, max: 25, step: 0.5 },
  floor_night: { key: "floor_night", label: "Minima di notte", unit: "°C", min: 5, max: 25, step: 0.5 },
  floor_hysteresis: { key: "floor_hysteresis", label: "Quando scatta, scalda fino a minima +", unit: "°C", min: 0.3, max: 3, step: 0.1 },
  valves_rooms: { key: "valves_rooms", label: "Parte con almeno", unit: "st.", min: 1, max: 6, step: 1 },
  valves_start: { key: "valves_start", label: "… sotto l'obiettivo di", unit: "°C", min: 0.2, max: 1.5, step: 0.1 },
  valves_single: { key: "valves_single", label: "Oppure una sola, sotto di", unit: "°C", min: 0.2, max: 3, step: 0.1 },
  valves_stop: { key: "valves_stop", label: "Una stanza è arrivata a meno di", unit: "°C", min: 0, max: 1, step: 0.1 },
  valves_min_on: { key: "valves_min_on", label: "Pompa accesa almeno", unit: "min", min: 0, max: 60, step: 1 },
  valves_min_off: { key: "valves_min_off", label: "Pompa ferma almeno", unit: "min", min: 0, max: 60, step: 1 },
};
/** Per le schede davanti a un'integrazione più vecchia, che non manda queste preferenze. */
const VALVES_DEFAULT: Record<ValvesKey, number> = { valves_rooms: 2, valves_start: 0.3, valves_single: 1, valves_stop: 0.1, valves_min_on: 10, valves_min_off: 10 };

interface Block {
  id: string;
  icon: string;
  title: string;
  helpId: string;
}

const BLOCKS: Block[] = [
  { id: "temperature", icon: "mdi:thermometer", title: "Temperature", helpId: "block_temperature" },
  { id: "rooms", icon: "mdi:home-thermometer-outline", title: "Stanze", helpId: "block_rooms" },
  { id: "valves", icon: "mdi:radiator", title: "Stanze e pompa", helpId: "block_valves" },
  { id: "floor", icon: "mdi:thermometer-low", title: "Temperature minime", helpId: "block_floor" },
  { id: "timer", icon: "mdi:timer-outline", title: "Timer", helpId: "block_timer" },
  { id: "away", icon: "mdi:home-off", title: "Casa vuota", helpId: "block_away" },
  { id: "notify", icon: "mdi:bullhorn-outline", title: "Annunci vocali", helpId: "block_notify" },
  { id: "boiler", icon: "mdi:fireplace", title: "Programma della caldaia", helpId: "block_boiler" },
  { id: "puffer", icon: "mdi:pump", title: "Pompa dei termosifoni", helpId: "block_puffer" },
  { id: "links", icon: "mdi:link-variant", title: "Collegamenti", helpId: "block_links" },
];

/** Finestra "Preferenze": blocchi per funzione, ognuno con la sua spiegazione (tocca la "i"). Salva con `termostato_riscaldamento/update`. */
export class TermostatoSettingsDialog extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) info!: TermoInfo;
  @state() private _s!: TermoSettings;
  @state() private _src!: Record<SrcKey, string>;
  @state() private _open: string | null = "temperature";
  @state() private _help: string | null = null;
  @state() private _busy = false;
  @state() private _error = "";
  /** interruttore della centralina appena toccato: si mostra subito il nuovo stato, anche se `hass` non viene aggiornato */
  private _onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (this._help) this._help = null;
    else this._close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKey);
    this._s = { ...VALVES_DEFAULT, ...this.info.settings, notify_targets: [...this.info.settings.notify_targets] };
    this._src = {
      climate: this.info.sources.climate ?? "",
      temperature_sensor: this.info.sources.temperature_sensor ?? "",
      away_entity: this.info.sources.away_entity ?? "",
      guests_entity: this.info.sources.guests_entity ?? "",
    };
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
  }
  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
    this.remove();
  }

  private _set<K extends keyof TermoSettings>(key: K, value: TermoSettings[K]): void {
    this._s = { ...this._s, [key]: value };
  }

  private _step(f: NumField, dir: 1 | -1): void {
    this._set(f.key, clampStep(this._s[f.key]! + dir * f.step, f.min, f.max, f.step));
  }

  private _typed(f: NumField, ev: Event): void {
    const raw = (ev.target as HTMLInputElement).value.replace(",", ".");
    const n = Number(raw);
    if (raw.trim() === "" || !Number.isFinite(n)) {
      (ev.target as HTMLInputElement).value = String(this._s[f.key]).replace(".", ",");
      return;
    }
    this._set(f.key, clampStep(n, f.min, f.max, f.step));
  }

  private _toggleTarget(id: string): void {
    const cur = this._s.notify_targets;
    this._set("notify_targets", cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  }

  private async _save(): Promise<void> {
    const errs = validateSettings(this._s);
    if (errs.length) {
      this._error = errs[0];
      return;
    }
    if (!this._src.climate) {
      this._error = "Il termostato è obbligatorio.";
      return;
    }
    this._busy = true;
    this._error = "";
    try {
      await this.hass.callWS({ type: "termostato_riscaldamento/update", entry_id: this.info.entry_id, settings: this._s, sources: this._src });
      this.dispatchEvent(new CustomEvent("saved"));
      this._close();
    } catch (err) {
      this._error = `Impossibile salvare: ${err instanceof Error ? err.message : (err as { message?: string })?.message ?? String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private _helpBtn(id: string) {
    return html`<button class="i" aria-label="Spiegazione: ${HELP[id]?.title ?? id}" @click=${(e: Event) => { e.stopPropagation(); this._help = id; }}>i</button>`;
  }

  private _numRow(key: NumKey) {
    const f = NUMS[key];
    return html`
      <div class="row">
        <div class="t"><span class="lab">${f.label}</span>${this._helpBtn(key)}</div>
        <div class="num">
          <button class="st" aria-label="Diminuisci" @click=${() => this._step(f, -1)}>−</button>
          <input type="text" inputmode="decimal" .value=${String(this._s[key]).replace(".", ",")} aria-label=${f.label} @change=${(e: Event) => this._typed(f, e)} />
          <span class="unit">${f.unit}</span>
          <button class="st" aria-label="Aumenta" @click=${() => this._step(f, 1)}>+</button>
        </div>
      </div>`;
  }

  private _boolRow(key: BoolKey, label: string) {
    const on = this._s[key];
    return html`
      <div class="row">
        <div class="t"><span class="lab">${label}</span>${this._helpBtn(key)}</div>
        <button class=${on ? "sw on" : "sw"} role="switch" aria-checked=${on ? "true" : "false"} aria-label=${label} @click=${() => this._set(key, !on)}><span class="knob"></span></button>
      </div>`;
  }

  private _timeRow(key: TimeKey, label: string) {
    return html`
      <div class="row">
        <div class="t"><span class="lab">${label}</span>${this._helpBtn("floor_night_window")}</div>
        <input class="tm" type="time" .value=${this._s[key]} aria-label=${label} @change=${(e: Event) => { const v = (e.target as HTMLInputElement).value; if (v) this._set(key, v); }} />
      </div>`;
  }

  private _entityRow(key: SrcKey, label: string, tipi: Tipo[], required: boolean) {
    return html`
      <div class="row col">
        <div class="t"><span class="lab">${label}</span> <span class="opt">${required ? "obbligatorio" : "facoltativo"}</span>${this._helpBtn(key)}</div>
        <hh-sensore .hass=${this.hass} .tipi=${tipi} .value=${this._src[key]} etichetta=${label} vuoto=${required ? "Scegli…" : "Nessuno"} @scelto=${(e: CustomEvent<string>) => { this._src = { ...this._src, [key]: e.detail }; }}></hh-sensore>
      </div>`;
  }

  private _boilerRow(key: BoilerKey, label: string, tipo: Tipo, required: boolean, needed = "serve se la sospensione è accesa") {
    return html`
      <div class="row col">
        <div class="t"><span class="lab">${label}</span> <span class="opt">${required ? needed : "facoltativo"}</span>${this._helpBtn(key)}</div>
        <hh-sensore .hass=${this.hass} .tipi=${[tipo]} .domini=${[tipo]} .value=${this._s[key]} etichetta=${label} @scelto=${(e: CustomEvent<string>) => this._set(key, e.detail)}></hh-sensore>
      </div>`;
  }

  private _summary(id: string): string {
    const s = this._s;
    switch (id) {
      case "rooms": {
        const n = (s.rooms ?? []).length;
        const t = this.info.panel?.rooms_temp;
        return n === 0 ? "Nessuna stanza: il pannello usa la casa da Home Assistant" : `${n} ${n === 1 ? "stanza" : "stanze"}${t != null ? ` · casa ${fmtTemp(t)} °C` : ""}${` · ${roomsCalcLabel(s.rooms_calc)}`}`;
      }
      case "valves": return s.valves_ask ? "Dentro le fasce decidono le stanze" : "Decide la temperatura della casa";
      case "temperature": return `Antigelo ${fmtTemp(s.antigelo)} °C · da ${fmtTemp(s.min_target)} a ${fmtTemp(s.max_target)} °C`;
      case "floor": return s.floor_enabled ? `Giorno ${fmtTemp(s.floor_day)} °C · notte ${fmtTemp(s.floor_night)} °C (${s.floor_night_start}–${s.floor_night_end})` : "Spente: fuori fascia resta l'antigelo";
      case "timer": return `Al massimo ${s.timer_max_hours} h`;
      case "away": return !s.away_setback ? "Disattivato" : s.away_ask ? `Chiede dopo ${s.away_minutes} min` : `Abbassa dopo ${s.away_minutes} min`;
      case "notify": return !s.notify_enabled || !s.notify_service ? "Nessun annuncio" : s.notify_targets.length ? `${s.notify_targets.length} altoparlanti` : s.notify_service;
      case "boiler": return s.boiler_program_pause ? "Sospeso durante il timer" : "Non gestito";
      case "puffer": {
        const real = externalPumpBlock(this.hass.states, s.pump_block_entity);
        if (!real) return "Non gestito";
        const ext = real;
        if (ext.restartWait) return "Dalla centralina: aspetta solo alla ripartenza della caldaia";
        if (!ext.waitOn) return "Dalla centralina: parte subito";
        return ext.below === null ? "Gestito da un altro dispositivo" : `Dalla centralina: sotto ${fmtTemp(ext.below)} °C`;
      }
      default: return this.info.panel ? "Termostato a muro" : s.room_sensor_control && this._src.temperature_sensor ? "Regola il sensore di temperatura" : "Termostato e sensori";
    }
  }

  /** Le stanze del termostato a muro: nome, sensore, peso e tipo; il pannello le legge da MQTT. */
  private _rooms(): RoomSetting[] {
    return this._s.rooms ?? [];
  }

  private _setRoom(i: number, patch: Partial<RoomSetting>): void {
    const rooms = this._rooms().map((r, k) => (k === i ? { ...r, ...patch } : r));
    this._s = { ...this._s, rooms };
  }

  /** La finestra della stanza: aperta, la stanza esce dal calcolo. */
  private _roomWindow(r: RoomSetting, i: number, saved: NonNullable<TermoInfo["rooms"]>[number] | undefined) {
    const st = r.window ? this.hass.states[r.window] : undefined;
    const unread = !!r.window && saved?.window === r.window && saved?.window_topic === null;
    return html`
      <div class="rf">
        <div class="t"><span class="lab">Finestra</span>${!r.window ? nothing : st && !unread ? html`<span class="opt">adesso ${st.state === "on" ? "aperta" : st.state === "off" ? "chiusa" : "sconosciuta"}</span>` : nothing}${this._helpBtn("room_window")}</div>
        <hh-sensore .hass=${this.hass} .tipi=${["window"]} .value=${r.window ?? ""} etichetta="Sensore della finestra" @scelto=${(e: CustomEvent<string>) => this._setRoom(i, { window: e.detail || undefined })}></hh-sensore>
        ${!r.window ? nothing : !st ? html`<span class="warn">Sensore non trovato.</span>` : unread ? html`<span class="warn">Non è un sensore di apertura Zigbee2MQTT: il pannello non lo può leggere.</span>` : nothing}
      </div>`;
  }

  /** La presa Shelly con la stufetta: sopra la soglia la stanza esce dal calcolo. */
  private _roomPlug(r: RoomSetting, i: number, saved: NonNullable<TermoInfo["rooms"]>[number] | undefined) {
    const st = r.plug ? this.hass.states[r.plug] : undefined;
    const unread = !!r.plug && saved?.plug === r.plug && saved?.plug_url === null;
    const watts = r.plug_watts ?? 950;
    const set = (v: number) => this._setRoom(i, { plug_watts: Math.min(5000, Math.max(50, Math.round(v / 10) * 10)) });
    return html`
      <div class="rf">
        <div class="t"><span class="lab">Presa della stufetta</span>${this._helpBtn("room_plug")}</div>
        <hh-sensore .hass=${this.hass} .tipi=${["power"]} .value=${r.plug ?? ""} etichetta="Sensore di potenza della presa" @scelto=${(e: CustomEvent<string>) => { const plug = e.detail || undefined; this._setRoom(i, { plug, plug_watts: plug ? watts : undefined }); }}></hh-sensore>
        ${!r.plug ? nothing : html`
          <div class="rl">
            <span class="opt rs rk">${!st ? html`<span class="warn">Sensore non trovato.</span>` : unread ? html`<span class="warn">Il pannello legge solo la potenza di uno Shelly (se è di prima generazione, solo del primo canale).</span>` : html`Adesso ${st.state} W · accesa sopra`}</span>
            <div class="num">
              <button class="st" aria-label="Abbassa la soglia" @click=${() => set(watts - 50)}>−</button>
              <input type="text" inputmode="numeric" .value=${String(watts)} aria-label="Soglia in watt" @change=${(e: Event) => { const el = e.target as HTMLInputElement; const n = parseWatts(el.value); el.value = String(n ?? watts); if (n !== null) set(n); }} />
              <button class="st" aria-label="Alza la soglia" @click=${() => set(watts + 50)}>+</button>
              <span class="unit">W</span>
            </div>
          </div>`}
      </div>`;
  }

  private _roomsBody() {
    const rooms = this._rooms();
    const calc = this._s.rooms_calc ?? "estremi";
    const known = new Map((this.info.rooms ?? []).filter((r) => !r.manual).map((r) => [r.entity, r.topic]));
    const saved = new Map((this.info.rooms ?? []).map((r) => [r.entity, r]));
    const KINDS: [RoomSetting["kind"], string][] = [["giorno", "Giorno"], ["notte", "Notte"], ["bagno", "Bagno"], ["altro", "Altro"]];
    return html`
      ${this.info.panel?.rooms ? html`<div class="note">Adesso: ${this.info.panel.rooms}</div>` : nothing}
      ${this.info.panel && this.info.panel.rooms_modes === false ? html`<div class="warn">Il termostato a muro ha un firmware precedente: finestre e stufetta non valgono, e la mediana diventa «senza estremi».</div>` : nothing}
      <div class="row col">
        <div class="t"><span class="lab">Temperatura della casa</span>${this._helpBtn("rooms_calc")}</div>
        <div class="chips" role="radiogroup" aria-label="Come calcola la temperatura della casa">
          ${ROOMS_CALCS.map(([k, l]) => html`<button class=${calc === k ? "chip on" : "chip"} role="radio" aria-checked=${calc === k ? "true" : "false"} @click=${() => (this._s = { ...this._s, rooms_calc: k })}>${l}</button>`)}
        </div>
        <div class="opt rs">${ROOMS_CALCS.find(([k]) => k === calc)![2]}</div>
      </div>
      ${rooms.map((r, i) => {
        const topic = known.get(r.entity);
        const t = this.hass.states[r.entity]?.state;
        return html`
          <div class="room">
            <div class="rl">
              <input class="txt rn" .value=${r.name} placeholder="Nome (es. Cucina)" aria-label="Nome della stanza" @change=${(e: Event) => this._setRoom(i, { name: (e.target as HTMLInputElement).value.trim() })} />
              <button class="x rx" aria-label="Togli la stanza" @click=${() => (this._s = { ...this._s, rooms: rooms.filter((_r, k) => k !== i) })}>✕</button>
            </div>
            <hh-sensore .hass=${this.hass} .tipi=${["temperature"]} .value=${r.entity} .esclusi=${rooms.filter((_r, k) => k !== i).map((x) => x.entity)} etichetta="Sensore della stanza" vuoto="Scegli il sensore…" @scelto=${(e: CustomEvent<string>) => this._setRoom(i, { entity: e.detail })}></hh-sensore>
            <div class="rl">
              <select class="txt rk" aria-label="Tipo di stanza" @change=${(e: Event) => { const kind = (e.target as HTMLSelectElement).value as RoomSetting["kind"]; this._setRoom(i, kind === "bagno" && r.kind !== "bagno" ? { kind, weight: 0 } : { kind }); }}>
                ${KINDS.map(([k, l]) => html`<option value=${k} ?selected=${r.kind === k}>${l}</option>`)}
              </select>
              <div class="num">
                <span class="unit">peso</span>
                <button class="st" aria-label="Diminuisci il peso" @click=${() => this._setRoom(i, { weight: Math.max(0, r.weight - 0.5) })}>−</button>
                <input type="text" inputmode="decimal" .value=${String(r.weight).replace(".", ",")} aria-label="Peso" @change=${(e: Event) => { const n = Number((e.target as HTMLInputElement).value.replace(",", ".")); if (Number.isFinite(n)) this._setRoom(i, { weight: Math.min(10, Math.max(0, Math.round(n * 2) / 2)) }); }} />
                <button class="st" aria-label="Aumenta il peso" @click=${() => this._setRoom(i, { weight: Math.min(10, r.weight + 0.5) })}>+</button>
              </div>
            </div>
            ${topic === null || r.topic
              ? html`<input class="txt" .value=${r.topic ?? ""} placeholder="argomento MQTT, es. shelly-bagno-verde/status/temperature:100" aria-label="Argomento MQTT del sensore" @change=${(e: Event) => this._setRoom(i, { topic: (e.target as HTMLInputElement).value.trim() || undefined })} />`
              : nothing}
            <div class="opt rs">${!r.entity ? "" : !this.hass.states[r.entity] ? html`<span class="warn">Sensore non trovato.</span>` : r.topic ? html`${t ?? "–"} °C · ${r.topic} (scritto a mano)` : topic === null ? html`<span class="warn">Non è un sensore Zigbee2MQTT: scrivi sopra l'argomento MQTT su cui pubblica la temperatura (uno Shelly: prefisso/status/temperature:100, con lo stato su MQTT acceso).</span>` : html`${t ?? "–"} °C${topic ? ` · ${topic}` : ""}`}</div>
            ${r.window === undefined ? nothing : this._roomWindow(r, i, saved.get(r.entity))}
            ${r.plug === undefined ? nothing : this._roomPlug(r, i, saved.get(r.entity))}
            ${r.window === undefined || r.plug === undefined ? html`<div class="rl">
              ${r.window === undefined ? html`<button class="chip" @click=${() => this._setRoom(i, { window: "" })}>+ Finestra</button>` : nothing}
              ${r.plug === undefined ? html`<button class="chip" @click=${() => this._setRoom(i, { plug: "", plug_watts: 950 })}>+ Stufetta</button>` : nothing}
            </div>` : nothing}
          </div>`;
      })}
      ${rooms.length < 10 ? html`<button class="btn add" @click=${() => (this._s = { ...this._s, rooms: [...rooms, { name: "", entity: "", weight: 1, kind: "giorno" }] })}>+ Aggiungi stanza</button>` : nothing}
      ${rimandoSensori()}
      <div class="note">Il pannello fa il calcolo da solo, leggendo i sensori da MQTT. Tra parentesi le stanze che adesso non contano. Se più di metà delle stanze sono fuori insieme tiene l'ultima temperatura buona, al massimo per 3 ore. Se i sensori che rispondono sono troppo pochi usa la temperatura della casa da Home Assistant, e se manca anche quella la sua sonda.</div>`;
  }

  /** Le stanze con le valvole decidono quanto gira la pompa. */
  private _valvesBody() {
    const v = this.info.valves;
    const s = this._s;
    return html`
      ${this._boolRow("valves_ask", "Le stanze comandano la pompa")}
      ${v && !v.ready ? html`<div class="warn">Il termostato a muro ha un firmware precedente: per ora decide sempre la temperatura della casa.</div>` : nothing}
      ${v ? html`<div class="note">Adesso. ${v.resting ? "Valvole a riposo. " : ""}${valveRoomsText(v.rooms, s.valves_skip)}</div>` : nothing}
      ${this._boolRow("valves_rest", "Valvole a riposo fuori dalle fasce")}
      ${s.valves_ask ? html`${this._numRow("valves_rooms")}${this._numRow("valves_start")}${this._numRow("valves_single")}${this._numRow("valves_stop")}${this._numRow("valves_min_on")}${this._numRow("valves_min_off")}
        <div class="row col">
          <div class="t"><span class="lab">Stanze che decidono</span>${this._helpBtn("valves_skip")}</div>
          <div class="chips">
            ${(v?.rooms ?? []).map((r) => { const on = !(s.valves_skip ?? []).includes(r.entity); return html`<button class=${on ? "chip on" : "chip"} aria-pressed=${on ? "true" : "false"} @click=${() => this._set("valves_skip", on ? [...(s.valves_skip ?? []), r.entity] : (s.valves_skip ?? []).filter((x) => x !== r.entity))}>${r.name}</button>`; })}
          </div>
        </div>
        <div class="note">Vale nelle fasce del programma e anche col timer, in manuale o se cambi l'obiettivo a mano, da 19 °C in su. Con una temperatura più bassa decide quella della casa. Se Home Assistant si ferma, dopo 10 minuti il termostato a muro torna da solo alla temperatura della casa.</div>` : nothing}`;
  }

  private _blockBody(id: string) {
    switch (id) {
      case "valves":
        return this._valvesBody();
      case "rooms":
        return this._roomsBody();
      case "temperature":
        return html`${this._numRow("antigelo")}${this._numRow("min_target")}${this._numRow("max_target")}${this._numRow("default_target")}${this.info.panel ? nothing : this._boolRow("frost_keep_heat", "Fuori programma resta acceso all'antigelo")}`;
      case "floor": {
        const ready = !!this.info.panel || (!!this._src.temperature_sensor && this._s.room_sensor_control);
        return html`${this._boolRow("floor_enabled", "Non scendere sotto una minima")}${this._s.floor_enabled
          ? html`${this._numRow("floor_day")}${this._numRow("floor_night")}${this._timeRow("floor_night_start", "La notte comincia alle")}${this._timeRow("floor_night_end", "La notte finisce alle")}${this._numRow("floor_hysteresis")}
            <div class="note">Se la casa scende sotto ${fmtTemp(this._s.floor_day)} °C di giorno o ${fmtTemp(this._s.floor_night)} °C di notte, scalda fino a ${fmtTemp(this._s.floor_day + this._s.floor_hysteresis)} °C di giorno o ${fmtTemp(this._s.floor_night + this._s.floor_hysteresis)} °C di notte, poi torna a riposo. Vale solo fuori dalle fasce, mai a casa vuota né col timer.</div>
            ${ready ? nothing : html`<div class="warn">Serve il sensore di temperatura nei collegamenti, con «Il riscaldamento segue questo sensore» acceso.</div>`}`
          : nothing}`;
      }
      case "timer":
        return html`${this._numRow("timer_max_hours")}`;
      case "away":
        return html`${this._boolRow("away_setback", "Abbassa a casa vuota")}${this._s.away_setback && this.info.can_ask !== undefined ? this._boolRow("away_ask", "Prima chiedi sui telefoni") : nothing}${this._numRow("away_minutes")}${this._s.away_setback && this._s.away_ask && this.info.can_ask === false ? html`<div class="warn">Non c'è nessun telefono a cui chiedere: scegli chi riceve gli avvisi in Preferenze impianto → Avvisi. Finché manca, a casa vuota il riscaldamento continua.</div>` : nothing}${!this._src.away_entity ? html`<div class="warn">Indica il sensore «Casa vuota» tra i collegamenti perché funzioni.</div>` : nothing}`;
      case "notify": {
        const players = Object.values(this.hass.states).filter((e) => e.entity_id.startsWith("media_player."));
        return html`
          ${this._boolRow("notify_enabled", "Annunci attivi")}
          <div class="row col">
            <div class="t"><span class="lab">Servizio di annuncio</span>${this._helpBtn("notify_service")}</div>
            <input class="txt" .value=${this._s.notify_service} placeholder="notify.alexa_media" @change=${(e: Event) => this._set("notify_service", (e.target as HTMLInputElement).value.trim())} />
          </div>
          <div class="row col">
            <div class="t"><span class="lab">Altoparlanti</span>${this._helpBtn("notify_targets")}</div>
            <div class="chips">
              ${players.length === 0 ? html`<span class="opt">Nessun media player trovato.</span>` : nothing}
              ${players.map((p) => html`<button class=${this._s.notify_targets.includes(p.entity_id) ? "chip on" : "chip"} aria-pressed=${this._s.notify_targets.includes(p.entity_id) ? "true" : "false"} @click=${() => this._toggleTarget(p.entity_id)}>${String(p.attributes.friendly_name ?? p.entity_id)}</button>`)}
            </div>
          </div>`;
      }
      case "boiler":
        return html`${this._boolRow("boiler_program_pause", "Sospendi il programma col timer")}${this._boilerRow("boiler_program_switch", "Interruttore del programma", "switch", true)}${this._boilerRow("boiler_climate", "Caldaia da accendere", "climate", false)}${this._boolRow("boiler_stop_after_timer", "A fine timer spegni la caldaia")}${rimandoSensori()}`;
      case "puffer": {
        // il blocco col puffer freddo lo fa la centralina: qui si vedono le sue soglie e il suo interruttore
        const real = externalPumpBlock(this.hass.states, this._s.pump_block_entity);
        const ext = real;
        return html`${ext
            ? html`<div class="note">${externalPumpBlockText(ext)}${ext.origin && ext.waitOn && !ext.restartWait ? html`<div class="orig">${ext.origin}</div>` : nothing}<div class="orig">Si cambia in Preferenze impianto › Pompa dei termosifoni.</div></div>`
            : html`<div class="note">Nessun blocco: la pompa dei radiatori segue il termostato.</div>`}
          ${this._boilerRow("pump_block_entity", "Pompa bloccata da un altro dispositivo", "switch", false)}${rimandoSensori()}`;
      }
      default:
        if (this.info.panel)
          // termostato a muro: regola da sé con la temperatura della casa; isteresi e conferma valgono nel pannello
          return html`${this._entityRow("climate", "Termostato", ["climate"], true)}
            <div class="note">È il termostato a muro: il programma e la regolazione stanno nel pannello, che va anche senza Home Assistant. Isteresi, conferma, antigelo e minime scelti qui vengono copiati nel pannello.</div>
            ${this._numRow("room_hysteresis")}${this._numRow("room_confirm_minutes")}${this._entityRow("away_entity", "Casa vuota", ["presence"], false)}${this._entityRow("guests_entity", "Ospiti in casa", ["presence"], false)}`;
        return html`${this._entityRow("climate", "Termostato", ["climate"], true)}${this._entityRow("temperature_sensor", "Sensore di temperatura", ["temperature"], false)}${this._src.temperature_sensor ? this._boolRow("room_sensor_control", "Il riscaldamento segue questo sensore") : nothing}${this._src.temperature_sensor && this._s.room_sensor_control ? html`${this._numRow("room_hysteresis")}${this._numRow("room_confirm_minutes")}` : nothing}${this._entityRow("away_entity", "Casa vuota", ["presence"], false)}${this._entityRow("guests_entity", "Ospiti in casa", ["presence"], false)}${rimandoSensori()}`;
    }
  }

  private _helpOverlay() {
    const h = this._help ? HELP[this._help] : undefined;
    if (!h) return nothing;
    return html`
      <div class="hback" @click=${(e: Event) => e.target === e.currentTarget && (this._help = null)}>
        <div class="hbox" role="dialog" aria-modal="true" aria-label=${h.title}>
          <div class="ht">${h.title}</div>
          <div class="hs">Cosa fa</div><p>${h.what}</p>
          <div class="hs">Quando serve</div><p>${h.when}</p>
          ${h.suggested ? html`<div class="hs">Valore consigliato</div><p>${h.suggested}</p>` : nothing}
          <button class="btn primary" @click=${() => (this._help = null)}>Ho capito</button>
        </div>
      </div>`;
  }

  render() {
    if (!this.hass || !this._s) return nothing;
    const errs = validateSettings(this._s);
    return html`
      <div class="backdrop" @click=${(e: Event) => e.target === e.currentTarget && this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze termostato">
          <div class="head">
            <div class="title">Preferenze del termostato</div>
            <button class="x" aria-label="Chiudi" @click=${() => this._close()}>✕</button>
          </div>
          <div class="body">
            ${BLOCKS.filter((b) => (b.id !== "rooms" || !!this.info.panel) && (b.id !== "valves" || !!this.info.valves?.rooms.length)).map((b) => {
              const open = this._open === b.id;
              return html`
                <section class="block ${open ? "open" : ""}">
                  <div class="bh" role="button" tabindex="0" aria-expanded=${open ? "true" : "false"} @click=${() => (this._open = open ? null : b.id)} @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") this._open = open ? null : b.id; }}>
                    <ha-icon icon=${b.icon}></ha-icon>
                    <div class="bt"><div class="bn">${b.title}</div><div class="bs">${this._summary(b.id)}</div></div>
                    ${this._helpBtn(b.helpId)}
                    <span class="chev">${open ? "▾" : "▸"}</span>
                  </div>
                  ${open ? html`<div class="bb">${this._blockBody(b.id)}</div>` : nothing}
                </section>`;
            })}
            ${errs.length ? html`<div class="err">${errs[0]}</div>` : nothing}
            ${this._error ? html`<div class="err">${this._error}</div>` : nothing}
          </div>
          <div class="foot">
            <button class="btn" @click=${() => this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy || errs.length > 0} @click=${() => void this._save()}>Salva</button>
          </div>
          ${this._helpOverlay()}
        </div>
      </div>
    `;
  }

  static styles = [
    dialogStyles,
    css`
      .panel { position: relative; }
      .block { border: 1px solid var(--divider-color, #ddd); border-radius: 14px; margin-bottom: 8px; overflow: hidden; }
      .block.open { border-color: var(--primary-color, #03a9f4); }
      .bh { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 6px 12px; cursor: pointer; }
      .bh ha-icon { --mdc-icon-size: 24px; color: var(--secondary-text-color, #727272); flex: none; }
      .bt { flex: 1; min-width: 0; }
      .bn { font-size: 1rem; font-weight: 600; }
      .bs { font-size: 0.78rem; color: var(--secondary-text-color, #727272); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .chev { width: 18px; text-align: center; color: var(--secondary-text-color, #727272); }
      .bb { padding: 0 12px 8px; border-top: 1px solid var(--divider-color, #eee); }
      .i { flex: none; width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: transparent; color: var(--secondary-text-color, #727272); font-size: 0.95rem; font-style: italic; font-family: Georgia, serif; cursor: pointer; margin-left: 6px; }
      .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 0; border-top: 1px solid var(--divider-color, #eee); }
      .row:first-child { border-top: 0; }
      .row.col { flex-direction: column; align-items: stretch; gap: 6px; }
      .room { display: flex; flex-direction: column; gap: 6px; padding: 10px 0; border-top: 1px solid var(--divider-color, #eee); }
      .room:first-of-type { border-top: 0; }
      .rl { display: flex; align-items: center; gap: 8px; }
      .rn { flex: 1; }
      .rk { flex: 1; min-width: 0; }
      .rx { flex: 0 0 auto; }
      .rs { margin-left: 0; }
      .rf { display: flex; flex-direction: column; gap: 4px; }
      .add { margin: 8px 0; width: 100%; }
      .t { flex: 1; min-width: 0; display: flex; align-items: center; flex-wrap: wrap; }
      .lab { font-size: 0.93rem; }
      .opt { font-size: 0.7rem; color: var(--secondary-text-color, #727272); margin-left: 6px; }
      .warn { font-size: 0.78rem; color: #d97706; padding: 6px 0; }
      .note { font-size: 0.85rem; padding: 10px 0; }
      .note .orig { font-size: 0.75rem; color: var(--secondary-text-color, #727272); padding-top: 3px; }
      .txt { width: 100%; box-sizing: border-box; min-height: 44px; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.95rem; }
      .num { display: flex; align-items: center; gap: 4px; flex: none; }
      .num input { width: 66px; min-height: 44px; box-sizing: border-box; text-align: center; padding: 6px 4px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 1rem; }
      .tm { min-height: 44px; box-sizing: border-box; padding: 6px 10px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 1rem; }
      .unit { width: 28px; font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
      .st { width: 44px; height: 44px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.3rem; cursor: pointer; }
      .sw { flex: none; width: 52px; height: 30px; border-radius: 15px; border: 0; background: var(--disabled-color, #bdbdbd); position: relative; cursor: pointer; transition: background 0.2s; }
      .sw.on { background: var(--primary-color, #03a9f4); }
      .sw .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
      .sw.on .knob { transform: translateX(22px); }
      .chips { display: flex; flex-wrap: wrap; gap: 8px; }
      .chip { min-height: 44px; padding: 8px 14px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; font-size: 0.9rem; cursor: pointer; }
      .chip.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .hback { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; padding: 14px; z-index: 2; }
      .hbox { background: var(--card-background-color, #fff); border-radius: 16px; padding: 16px 18px; max-width: 420px; max-height: 90%; overflow: auto; box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4); }
      .ht { font-size: 1.05rem; font-weight: 600; margin-bottom: 6px; }
      .hs { font-size: 0.72rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin-top: 8px; }
      .hbox p { margin: 2px 0 0; font-size: 0.92rem; line-height: 1.4; }
      .hbox .btn { margin-top: 14px; min-height: 44px; width: 100%; }
    `,
  ];
}

if (!customElements.get("termostato-settings-dialog")) customElements.define("termostato-settings-dialog", TermostatoSettingsDialog);
