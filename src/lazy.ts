/**
 * Schede caricate solo quando servono.
 *
 * Il caricatore (home-hubcasale.js, piccolo) registra per ogni scheda un elemento
 * «segnaposto» con il nome definitivo (es. `luci-timer-card`). Quando Lovelace lo usa
 * davvero, il segnaposto scarica il codice della scheda (un file a parte), crea la
 * scheda vera al suo interno e le passa configurazione e `hass`.
 *
 * Se lo stesso nome è già registrato (per esempio dalla vecchia integrazione ancora
 * installata durante il trasloco) il segnaposto non viene registrato.
 */

export interface LazyCard {
  /** nome dell'elemento, senza `custom:` */
  tag: string;
  /** modulo di Home Hubcasale a cui appartiene */
  module: string;
  name: string;
  description: string;
  /** scarica il codice e restituisce la classe della scheda vera */
  load: () => Promise<CustomElementConstructor>;
  /** configurazione proposta se la scheda vera non ne ha una (o non si scarica) */
  stub?: Record<string, unknown>;
  /** altezza indicativa finché la scheda vera non è pronta */
  size?: number;
  /** dimensioni nella vista a sezioni finché la scheda vera non è pronta (le stesse della scheda, dalla sua configurazione) */
  grid?: (config: Record<string, unknown>) => unknown;
  /** altre proprietà da passare alla scheda vera (oltre a configurazione e `hass`) */
  props?: readonly string[];
  /** metodi della scheda vera; chiamati prima che sia pronta, aspettano che lo sia */
  methods?: readonly string[];
  /** da avviare in ogni pagina quando la scheda è registrata (es. il controllo del campanello) */
  startup?: () => void;
}

export interface Registry {
  get(name: string): CustomElementConstructor | undefined;
  define(name: string, ctor: CustomElementConstructor): void;
}

export interface CustomCardInfo {
  type: string;
  name: string;
  description: string;
  preview: boolean;
}

/** nome con cui si registra la classe vera della scheda */
export const implTag = (tag: string): string => `${tag}--hubcasale`;

/** Moduli accesi, letti dall'indirizzo del caricatore (`...home-hubcasale.js?v=0.2.0&m=schede,luci`). */
export function enabledModules(url: string): Set<string> {
  try {
    const m = new URL(url).searchParams.get("m") ?? "";
    return new Set(m.split(",").map((k) => k.trim()).filter(Boolean));
  } catch {
    return new Set();
  }
}

/** Schede da registrare: quelle dei moduli accesi il cui nome non è già preso. */
export function cardsToDefine(cards: readonly LazyCard[], registry: Pick<Registry, "get">, modules?: ReadonlySet<string>): LazyCard[] {
  const seen = new Set<string>();
  return cards.filter((card) => {
    if (modules && !modules.has(card.module)) return false;
    if (seen.has(card.tag) || registry.get(card.tag)) return false;
    seen.add(card.tag);
    return true;
  });
}

/** Voci per l'elenco «Aggiungi scheda» di Lovelace, senza doppioni. */
export function pickerEntries(cards: readonly LazyCard[], existing: readonly CustomCardInfo[]): CustomCardInfo[] {
  const known = new Set(existing.map((c) => c.type));
  return cards
    .filter((card) => !known.has(card.tag))
    .map((card) => ({ type: card.tag, name: card.name, description: card.description, preview: false }));
}

/** Carica la classe vera una volta sola e la registra con il nome interno. */
export function makeLoader(card: LazyCard, registry: Registry): () => Promise<CustomElementConstructor> {
  let pending: Promise<CustomElementConstructor> | undefined;
  return () => {
    if (!pending) {
      pending = card.load().then((ctor) => {
        const name = implTag(card.tag);
        if (!registry.get(name)) registry.define(name, ctor);
        return registry.get(name) ?? ctor;
      });
      pending.catch(() => {
        pending = undefined; // al prossimo tentativo riprova
      });
    }
    return pending;
  };
}

type CardLike = HTMLElement & {
  setConfig?(config: unknown): void;
  hass?: unknown;
  getCardSize?(): number | Promise<number>;
  getGridOptions?(): unknown;
  getLayoutOptions?(): unknown;
};

/** Classe del segnaposto: inoltra tutto alla scheda vera appena è pronta. */
export function createLazyCardClass(
  card: LazyCard,
  load: () => Promise<CustomElementConstructor>,
  Base: typeof HTMLElement,
  create: (tag: string) => HTMLElement,
): CustomElementConstructor {
  class LazyHubcasaleCard extends Base {
    private _config?: unknown;
    private _hass?: unknown;
    private _props: Record<string, unknown> = {};
    private _queue: [string, unknown[]][] = [];
    private _inner?: CardLike;
    private _started = false;

    static async getConfigElement(): Promise<HTMLElement | undefined> {
      const ctor = (await load()) as unknown as { getConfigElement?: () => HTMLElement | Promise<HTMLElement> };
      return ctor.getConfigElement ? await ctor.getConfigElement() : undefined;
    }

    /** Home Assistant aspetta il risultato: si usa la configurazione proposta dalla scheda vera. */
    static async getStubConfig(...args: unknown[]): Promise<Record<string, unknown>> {
      try {
        const ctor = (await load()) as unknown as { getStubConfig?: (...a: unknown[]) => Record<string, unknown> | Promise<Record<string, unknown>> };
        if (ctor.getStubConfig) return await ctor.getStubConfig(...args);
      } catch {
        /* codice non scaricato: si usa la configurazione di riserva */
      }
      return { ...(card.stub ?? {}) };
    }

    connectedCallback(): void {
      // il segnaposto non deve cambiare l'impaginazione della scheda vera
      if (this.style && !this.style.display) {
        this.style.display = "block";
        this.style.height = "100%";
      }
    }

    setConfig(config: unknown): void {
      this._config = config;
      if (this._inner?.setConfig) this._inner.setConfig(config);
      this._start();
    }

    set hass(hass: unknown) {
      this._hass = hass;
      if (this._inner) this._inner.hass = hass;
    }

    get hass(): unknown {
      return this._hass;
    }

    getCardSize(): number | Promise<number> {
      return this._inner?.getCardSize ? this._inner.getCardSize() : (card.size ?? 3);
    }

    getGridOptions(): unknown {
      if (this._inner) return this._inner.getGridOptions?.();
      return card.grid?.((this._config ?? {}) as Record<string, unknown>);
    }

    getLayoutOptions(): unknown {
      return this._inner?.getLayoutOptions?.();
    }

    _setProp(name: string, value: unknown): void {
      this._props[name] = value;
      if (this._inner) (this._inner as unknown as Record<string, unknown>)[name] = value;
    }

    _getProp(name: string): unknown {
      return this._inner ? (this._inner as unknown as Record<string, unknown>)[name] : this._props[name];
    }

    _call(name: string, args: unknown[]): unknown {
      const fn = this._inner && (this._inner as unknown as Record<string, unknown>)[name];
      if (typeof fn === "function") return (fn as (...a: unknown[]) => unknown).apply(this._inner, args);
      this._queue.push([name, args]);
      this._start();
      return undefined;
    }

    private _start(): void {
      if (this._started) return;
      this._started = true;
      load().then(
        () => {
          const inner = create(implTag(card.tag)) as CardLike;
          const fields = inner as unknown as Record<string, unknown>;
          for (const [name, value] of Object.entries(this._props)) fields[name] = value;
          if (this._config !== undefined) inner.setConfig?.(this._config);
          if (this._hass !== undefined) inner.hass = this._hass;
          this._inner = inner;
          this.replaceChildren(inner);
          const queue = this._queue.splice(0);
          for (const [name, args] of queue) this._call(name, args);
        },
        (err: unknown) => {
          this._started = false;
          this.textContent = `Home Hubcasale: la scheda ${card.name} non si è caricata (${String(err)}).`;
        },
      );
    }
  }
  for (const name of card.props ?? []) {
    Object.defineProperty(LazyHubcasaleCard.prototype, name, {
      configurable: true,
      get(this: LazyHubcasaleCard) {
        return this._getProp(name);
      },
      set(this: LazyHubcasaleCard, value: unknown) {
        this._setProp(name, value);
      },
    });
  }
  for (const name of card.methods ?? []) {
    Object.defineProperty(LazyHubcasaleCard.prototype, name, {
      configurable: true,
      writable: true,
      value(this: LazyHubcasaleCard, ...args: unknown[]) {
        return this._call(name, args);
      },
    });
  }
  return LazyHubcasaleCard;
}

/** Registra i segnaposto e le voci dell'elenco delle schede. Restituisce i nomi registrati. */
export function defineLazyCards(
  cards: readonly LazyCard[],
  registry: Registry,
  Base: typeof HTMLElement,
  create: (tag: string) => HTMLElement,
  picker: CustomCardInfo[],
  modules?: ReadonlySet<string>,
): string[] {
  const todo = cardsToDefine(cards, registry, modules);
  for (const card of todo) {
    registry.define(card.tag, createLazyCardClass(card, makeLoader(card, registry), Base, create));
  }
  picker.push(...pickerEntries(todo, picker));
  for (const card of todo) {
    try {
      card.startup?.();
    } catch (err) {
      console.error(`Home Hubcasale: avvio di ${card.name} non riuscito`, err);
    }
  }
  return todo.map((c) => c.tag);
}
