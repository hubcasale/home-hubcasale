import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cardsToDefine,
  createLazyCardClass,
  defineLazyCards,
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
  const S = Cls as unknown as { getConfigElement(): Promise<unknown>; getStubConfig(): unknown };
  assert.equal(await S.getConfigElement(), "editor");
  assert.deepEqual(S.getStubConfig(), { titolo: "x" });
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
