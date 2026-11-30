import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cardsToDefine,
  createLazyCardClass,
  defineLazyCards,
  enabledModules,
  implTag,
  makeLoader,
  pickerEntries,
  type CustomCardInfo,
  type LazyCard,
  type Registry,
} from "../src/lazy";

// --- un DOM minimo per provare il segnaposto in node ---------------------------------
class FakeElement {
  children: unknown[] = [];
  textContent = "";
  replaceChildren(...nodes: unknown[]): void {
    this.children = nodes;
  }
}

class FakeRegistry implements Registry {
  map = new Map<string, CustomElementConstructor>();
  get(name: string) {
    return this.map.get(name);
  }
  define(name: string, ctor: CustomElementConstructor) {
    if (this.map.has(name)) throw new Error(`già definito: ${name}`);
    this.map.set(name, ctor);
  }
}

class RealCard extends FakeElement {
  config: unknown;
  hass: unknown;
  static getConfigElement() {
    return "editor";
  }
  setConfig(c: unknown) {
    this.config = c;
  }
  getCardSize() {
    return 7;
  }
  getGridOptions() {
    return { columns: 6 };
  }
}

function card(tag = "prova-card", load?: () => Promise<CustomElementConstructor>): LazyCard & { calls: number } {
  const c = {
    tag,
    module: "prova",
    name: "Prova",
    description: "Scheda di prova",
    stub: { titolo: "x" },
    size: 4,
    calls: 0,
    load: async () => {
      c.calls++;
      return load ? load() : (RealCard as unknown as CustomElementConstructor);
    },
  };
  return c;
}

const tick = () => new Promise((r) => setTimeout(r, 0));

function lazy(c: LazyCard, registry = new FakeRegistry()) {
  const create = (tag: string) => {
    const Ctor = registry.get(tag) as unknown as new () => HTMLElement;
    return new Ctor();
  };
  const Cls = createLazyCardClass(c, makeLoader(c, registry), FakeElement as unknown as typeof HTMLElement, create);
  return { registry, Cls, el: new (Cls as unknown as new () => any)() };
}

test("non registra un nome già preso né i doppioni", () => {
  const reg = new FakeRegistry();
  reg.define("vecchia-card", RealCard as unknown as CustomElementConstructor);
  const todo = cardsToDefine([card("vecchia-card"), card("nuova-card"), card("nuova-card")], reg);
  assert.deepEqual(todo.map((c) => c.tag), ["nuova-card"]);
});

test("voci dell'elenco delle schede senza doppioni", () => {
  const existing: CustomCardInfo[] = [{ type: "a-card", name: "A", description: "", preview: false }];
  const out = pickerEntries([card("a-card"), card("b-card")], existing);
  assert.deepEqual(out, [{ type: "b-card", name: "Prova", description: "Scheda di prova", preview: false }]);
});

test("il segnaposto scarica la scheda una volta sola e le passa configurazione e hass", async () => {
  const c = card();
  const { el, registry } = lazy(c);
  el.hass = { stato: 1 };
  el.setConfig({ a: 1 });
  el.setConfig({ a: 2 });
  assert.equal(el.getCardSize(), 4); // finché la scheda vera non c'è
  await tick();
  assert.equal(c.calls, 1);
  assert.ok(registry.get(implTag("prova-card")));
  const inner = el.children[0] as RealCard;
  assert.ok(inner instanceof RealCard);
  assert.deepEqual(inner.config, { a: 2 });
  assert.deepEqual(inner.hass, { stato: 1 });
  el.hass = { stato: 2 };
  el.setConfig({ a: 3 });
  assert.deepEqual(inner.hass, { stato: 2 });
  assert.deepEqual(inner.config, { a: 3 });
  assert.equal(el.getCardSize(), 7);
  assert.deepEqual(el.getGridOptions(), { columns: 6 });
});

test("editor e configurazione proposta", async () => {
  const c = card();
  const { Cls } = lazy(c);
  const S = Cls as unknown as { getConfigElement(): Promise<unknown>; getStubConfig(...a: unknown[]): Promise<unknown> };
  assert.equal(await S.getConfigElement(), "editor");
  // la scheda vera non propone niente: si usa quella di riserva
  assert.deepEqual(await S.getStubConfig(), { titolo: "x" });
});

test("configurazione proposta dalla scheda vera, con gli argomenti di Home Assistant", async () => {
  class ConProposta extends RealCard {
    static getStubConfig(hass: { lingua: string }) {
      return { type: "custom:prova-card", lingua: hass.lingua };
    }
  }
  const c = card("prova-card", async () => ConProposta as unknown as CustomElementConstructor);
  const { Cls } = lazy(c);
  const S = Cls as unknown as { getStubConfig(...a: unknown[]): Promise<unknown> };
  assert.deepEqual(await S.getStubConfig({ lingua: "it" }), { type: "custom:prova-card", lingua: "it" });
});

test("proprietà in più e metodi chiamati prima che la scheda sia pronta", async () => {
  class ConSuonata extends RealCard {
    overlay = false;
    suonate: unknown[] = [];
    ring(x: unknown) {
      this.suonate.push([x, this.overlay, this.config]);
      return "ok";
    }
  }
  const c = { ...card("prova-card", async () => ConSuonata as unknown as CustomElementConstructor), props: ["overlay"], methods: ["ring"] };
  const { el } = lazy(c);
  el.overlay = true;
  assert.equal(el.overlay, true);
  el.setConfig({ a: 1 });
  assert.equal(el.ring("prima"), undefined); // in coda
  await tick();
  const inner = el.children[0] as ConSuonata;
  assert.deepEqual(inner.suonate, [["prima", true, { a: 1 }]]);
  assert.equal(el.ring("dopo"), "ok");
  el.overlay = false;
  assert.equal(inner.overlay, false);
  assert.equal(el.overlay, false);
});

test("un metodo chiamato senza configurazione fa partire lo scaricamento", async () => {
  class ConSuonata extends RealCard {
    n = 0;
    ring() {
      this.n++;
    }
  }
  const c = { ...card("prova-card", async () => ConSuonata as unknown as CustomElementConstructor), methods: ["ring"] };
  const { el } = lazy(c);
  el.ring();
  await tick();
  assert.equal((el.children[0] as ConSuonata).n, 1);
});

test("moduli accesi letti dall'indirizzo del caricatore", () => {
  assert.deepEqual([...enabledModules("http://ha:8123/home_hubcasale_static/home-hubcasale.js?v=0.2.0&m=schede,luci")], ["schede", "luci"]);
  assert.deepEqual([...enabledModules("http://ha:8123/home_hubcasale_static/home-hubcasale.js?v=0.2.0")], []);
  assert.deepEqual([...enabledModules("http://ha/x.js?m=")], []);
  assert.deepEqual([...enabledModules("non un indirizzo")], []);
});

test("solo le schede dei moduli accesi; l'avvio solo per quelle registrate", () => {
  const reg = new FakeRegistry();
  reg.define("vecchia-card", RealCard as unknown as CustomElementConstructor);
  const avviate: string[] = [];
  const mk = (tag: string, module: string) => ({ ...card(tag), module, startup: () => void avviate.push(tag) });
  const names = defineLazyCards(
    [mk("a-card", "schede"), mk("b-card", "luci"), mk("vecchia-card", "schede"), { ...mk("c-card", "schede"), startup: () => { throw new Error("rotto"); } }, mk("d-card", "schede")],
    reg,
    FakeElement as unknown as typeof HTMLElement,
    () => new FakeElement() as unknown as HTMLElement,
    [],
    new Set(["schede"]),
  );
  assert.deepEqual(names, ["a-card", "c-card", "d-card"]);
  assert.deepEqual(avviate, ["a-card", "d-card"]); // un avvio che fallisce non ferma gli altri
});

test("se il codice non si scarica mostra un messaggio e al prossimo setConfig riprova", async () => {
  let fail = true;
  const c = card("prova-card", async () => {
    if (fail) throw new Error("rete assente");
    return RealCard as unknown as CustomElementConstructor;
  });
  const { el } = lazy(c);
  el.setConfig({ a: 1 });
  await tick();
  assert.match(el.textContent, /Prova non si è caricata.*rete assente/);
  fail = false;
  el.setConfig({ a: 2 });
  await tick();
  assert.ok(el.children[0] instanceof RealCard);
  assert.equal(c.calls, 2);
});

test("defineLazyCards registra segnaposto ed elenco", () => {
  const reg = new FakeRegistry();
  const picker: CustomCardInfo[] = [];
  const names = defineLazyCards([card("x-card"), card("y-card")], reg, FakeElement as unknown as typeof HTMLElement, () => new FakeElement() as unknown as HTMLElement, picker);
  assert.deepEqual(names, ["x-card", "y-card"]);
  assert.ok(reg.get("x-card") && reg.get("y-card"));
  assert.deepEqual(picker.map((p) => p.type), ["x-card", "y-card"]);
  // una seconda volta non fa nulla (nomi già presi)
  assert.deepEqual(defineLazyCards([card("x-card")], reg, FakeElement as unknown as typeof HTMLElement, () => new FakeElement() as unknown as HTMLElement, picker), []);
});

test("dimensioni nella vista a sezioni prima e dopo lo scaricamento", async () => {
  const c = { ...card(), grid: (cfg: Record<string, unknown>) => ({ columns: cfg.piccola ? 3 : 12 }) };
  const { el } = lazy(c);
  el.setConfig({ piccola: true });
  assert.deepEqual(el.getGridOptions(), { columns: 3 }); // dalla configurazione, finché la scheda vera non c'è
  await tick();
  assert.deepEqual(el.getGridOptions(), { columns: 6 }); // poi quelle della scheda vera
});
