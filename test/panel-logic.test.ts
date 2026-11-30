import { test } from "node:test";
import assert from "node:assert/strict";
import { rowFor, rows, summary, toggled, type HubInfo, type ModuleInfo } from "../src/panel-logic";

function mod(key: string, extra: Partial<ModuleInfo> = {}): ModuleInfo {
  return {
    key,
    name: key,
    icon: "mdi:x",
    description: "",
    available: true,
    selectable: true,
    always_on: false,
    enabled: false,
    status: "spento",
    error: null,
    ...extra,
  };
}

const info = (modules: ModuleInfo[]): HubInfo => ({ version: "0.1.0", entry_id: "e", loaded: true, modules });

test("righe: controllo e stato", () => {
  assert.equal(rowFor(mod("sistema", { always_on: true, selectable: false, status: "attivo" })).control, "always");
  assert.deepEqual(rowFor(mod("futuro", { available: false, selectable: false })).chip, { text: "In arrivo", tone: "soon" });
  const err = rowFor(mod("caldaia", { enabled: true, status: "errore", error: "RuntimeError: x" }));
  assert.deepEqual(err.chip, { text: "Errore", tone: "error" });
  assert.equal(err.error, "RuntimeError: x");
  assert.equal(err.checked, true);
  assert.deepEqual(rowFor(mod("luci", { enabled: true, status: "spento" })).chip.text, "Non avviato");
  assert.deepEqual(rowFor(mod("luci")).chip.text, "Spento");
});

test("i moduli in arrivo vanno in fondo", () => {
  const r = rows(info([mod("a", { available: false, selectable: false }), mod("b"), mod("c", { available: false, selectable: false }), mod("d")]));
  assert.deepEqual(r.map((x) => x.key), ["b", "d", "a", "c"]);
});

test("interruttori: nuovo elenco nell'ordine del catalogo, solo moduli selezionabili", () => {
  const i = info([
    mod("sistema", { always_on: true, selectable: false, enabled: true }),
    mod("luci", { enabled: true }),
    mod("meteo"),
    mod("energia", { enabled: true }),
    mod("futuro", { available: false, selectable: false }),
  ]);
  assert.deepEqual(toggled(i, "meteo", true), ["luci", "meteo", "energia"]);
  assert.deepEqual(toggled(i, "luci", false), ["energia"]);
  assert.deepEqual(toggled(i, "futuro", true), ["luci", "energia"]);
  assert.deepEqual(toggled(i, "sistema", false), ["luci", "energia"]);
});

test("riassunto", () => {
  assert.equal(summary(info([mod("s", { status: "attivo" })])), "1 modulo attivo");
  assert.equal(
    summary(info([mod("s", { status: "attivo" }), mod("a", { status: "attivo" }), mod("b", { status: "errore" }), mod("c", { available: false })])),
    "2 moduli attivi · 1 in errore · 1 in arrivo",
  );
});

test("integrazione esterna: stato e collegamento, nessun interruttore", () => {
  const ext = (e: Partial<ModuleInfo["external"] & object>) =>
    mod("caldaia", { available: false, selectable: false, external: { domain: "aguaiot_hubcasale", installed: true, title: "Nobis-Fi", state: "loaded", disabled: false, ...e } });
  const r = rowFor(ext({}));
  assert.equal(r.control, "external");
  assert.equal(r.link, "/config/integrations/integration/aguaiot_hubcasale");
  assert.deepEqual(r.chip, { text: "Integrazione esterna · attiva", tone: "ok" });
  assert.equal(rowFor(ext({ state: "setup_retry" })).chip.tone, "error");
  assert.equal(rowFor(ext({ disabled: true, state: "not_loaded" })).chip.text, "Disattivata");
  assert.equal(rowFor(ext({ installed: false, title: null, state: null })).chip.text, "Non installata");
  // nel riassunto conta come esterno, non «in arrivo»; gli interruttori non lo toccano
  const i = info([mod("s", { status: "attivo" }), ext({}), mod("futuro", { available: false, selectable: false })]);
  assert.equal(summary(i), "1 modulo attivo · 1 esterno · 1 in arrivo");
  assert.deepEqual(toggled(i, "caldaia", true), []);
  assert.deepEqual(rows(i).map((x) => x.key), ["s", "caldaia", "futuro"]);
});
