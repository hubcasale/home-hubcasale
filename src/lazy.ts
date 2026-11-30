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
  /** configurazione proposta quando si aggiunge la scheda dall'elenco */
  stub?: Record<string, unknown>;
  /** altezza indicativa finché la scheda vera non è pronta */
  size?: number;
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

/** Schede da registrare: quelle il cui nome non è già preso. */
export function cardsToDefine(cards: readonly LazyCard[], registry: Pick<Registry, "get">): LazyCard[] {
  const seen = new Set<string>();
  return cards.filter((card) => {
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
  return class LazyHubcasaleCard extends Base {
    private _config?: unknown;
    private _hass?: unknown;
    private _inner?: CardLike;
    private _started = false;

    static async getConfigElement(): Promise<HTMLElement | undefined> {
      const ctor = (await load()) as unknown as { getConfigElement?: () => HTMLElement | Promise<HTMLElement> };
      return ctor.getConfigElement ? await ctor.getConfigElement() : undefined;
    }

    static getStubConfig(): Record<string, unknown> {
      return { ...(card.stub ?? {}) };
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
      return this._inner?.getGridOptions?.();
    }

    getLayoutOptions(): unknown {
      return this._inner?.getLayoutOptions?.();
    }

    private _start(): void {
      if (this._started) return;
      this._started = true;
      load().then(
        () => {
          const inner = create(implTag(card.tag)) as CardLike;
          if (this._config !== undefined) inner.setConfig?.(this._config);
          if (this._hass !== undefined) inner.hass = this._hass;
          this._inner = inner;
          this.replaceChildren(inner);
        },
        (err: unknown) => {
          this._started = false;
          this.textContent = `Home Hubcasale: la scheda ${card.name} non si è caricata (${String(err)}).`;
        },
      );
    }
  };
}

/** Registra i segnaposto e le voci dell'elenco delle schede. Restituisce i nomi registrati. */
export function defineLazyCards(
  cards: readonly LazyCard[],
  registry: Registry,
  Base: typeof HTMLElement,
  create: (tag: string) => HTMLElement,
  picker: CustomCardInfo[],
): string[] {
  const todo = cardsToDefine(cards, registry);
  for (const card of todo) {
    registry.define(card.tag, createLazyCardClass(card, makeLoader(card, registry), Base, create));
  }
  picker.push(...pickerEntries(todo, picker));
  return todo.map((c) => c.tag);
}
