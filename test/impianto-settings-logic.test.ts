import { test } from "node:test";
import assert from "node:assert/strict";
import { E, SETTINGS_GROUPS, SETTINGS_SECTIONS, applyPending, buildSettingsView, choiceLabel, clampValue, selectService, stepValue, toggleService, valueText, writeService } from "../src/cards/impianto/settings-logic";
import { seasonKey } from "../src/cards/impianto/plant-logic";

const st = (state: string, attributes: Record<string, unknown> = {}) => ({ state, attributes });
const T = (v: string, extra: Record<string, unknown> = {}) => st(v, { min: 0, max: 90, step: 1, unit_of_measurement: "°C", ...extra });

test("passi: restano nei limiti e senza errori di arrotondamento", () => {
  assert.equal(stepValue(4, 1, 0, 15, 0.5), 4.5);
  assert.equal(stepValue(4.5, -1, 0, 15, 0.5), 4);
  assert.equal(stepValue(15, 1, 0, 15, 0.5), 15);
  assert.equal(stepValue(0, -1, 0, 15, 0.5), 0);
  assert.equal(stepValue(null, 1, 40, 70, 1), 41);
  assert.equal(stepValue(0.1, 1, 0, 1, 0.1), 0.2);
});

test("valore digitato: dentro i limiti", () => {
  assert.equal(clampValue(99, 40, 70, 1), 70);
  assert.equal(clampValue(10, 40, 70, 1), 40);
  assert.equal(clampValue(55.26, 40, 70, 0.5), 55.5);
  assert.equal(clampValue(55.2, 40, 70, 0.5), 55);
});

test("testo del valore", () => {
  assert.equal(valueText({ value: 4, unit: "°C", step: 0.5 }), "4.0 °C");
  assert.equal(valueText({ value: 55, unit: "°C", step: 1 }), "55 °C");
  assert.equal(valueText({ value: null, unit: "W", step: 1 }), "–");
});

test("servizio di scrittura per dominio", () => {
  assert.deepEqual(writeService({ domain: "climate", entity: "climate.casale_acqua" }, 66), { domain: "climate", service: "set_temperature", data: { entity_id: "climate.casale_acqua", temperature: 66 } });
  assert.deepEqual(writeService({ domain: "number", entity: "number.casale_setpoint_boiler" }, 50), { domain: "number", service: "set_value", data: { entity_id: "number.casale_setpoint_boiler", value: 50 } });
  assert.deepEqual(writeService({ domain: "input_number", entity: "input_number.x" }, 3), { domain: "input_number", service: "set_value", data: { entity_id: "input_number.x", value: 3 } });
});

test("attesa di conferma: mostra il valore scelto finché la caldaia non risponde", () => {
  const v = buildSettingsView({ "number.casale_setpoint_boiler": st("45", { min: 45, max: 70, step: 1 }) });
  const r = applyPending(v, { "number.casale_setpoint_boiler": { value: 47, until: 1000 } }, 500);
  assert.equal(r.sections[0].rows[0].value, 47);
  assert.equal(r.sections[0].rows[0].saving, true);
  assert.deepEqual(r.settled, []);
});

test("attesa di conferma: finita quando il valore reale coincide o scade", () => {
  const v = buildSettingsView({ "number.casale_setpoint_boiler": st("47", { min: 45, max: 70, step: 1 }) });
  const conferma = applyPending(v, { "number.casale_setpoint_boiler": { value: 47, until: 1000 } }, 500);
  assert.deepEqual(conferma.settled, ["number.casale_setpoint_boiler"]);
  assert.equal(conferma.sections[0].rows[0].saving, undefined);
  const scaduta = applyPending(v, { "number.casale_setpoint_boiler": { value: 50, until: 1000 } }, 1500);
  assert.deepEqual(scaduta.settled, ["number.casale_setpoint_boiler"]);
  assert.equal(scaduta.sections[0].rows[0].value, 47);
});

test("preferenze: sezione del consumo di pellet, ripiegata e con i decimali del passo", () => {
  const v = buildSettingsView({
    "input_number.caldaia_pellet_fattore": st("1.0", { min: 0.5, max: 2, step: 0.01 }),
    "input_number.caldaia_pellet_kg_h_max": st("5.5", { min: 1, max: 10, step: 0.1, unit_of_measurement: "kg/h" }),
  });
  assert.equal(v[0].title, "Consumo di pellet");
  assert.equal(v[0].advanced, true);
  assert.deepEqual(v[0].rows.map((r) => r.entity), ["input_number.caldaia_pellet_kg_h_max", "input_number.caldaia_pellet_fattore"]);
  assert.equal(stepValue(1, 1, 0.5, 2, 0.01), 1.01);
  assert.equal(valueText(v[0].rows[0]), "5.5 kg/h");
});

test("blocchi: ognuno ha identificativo, icona e spiegazione; ogni voce ha la sua", () => {
  const ids = SETTINGS_SECTIONS.map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const sec of SETTINGS_SECTIONS) {
    assert.match(sec.icon, /^mdi:/, sec.id);
    assert.ok(sec.help.what.length > 20 && sec.help.when.length > 10, sec.id);
    for (const f of sec.fields) {
      assert.ok(f.help && f.help.what.length > 10 && f.help.when.length > 5, `${sec.id}: ${f.entity}`);
    }
  }
});

test("gruppi: ogni blocco sta in un gruppo che esiste", () => {
  const ids = SETTINGS_GROUPS.map((g) => g.id);
  for (const sec of SETTINGS_SECTIONS) assert.ok(ids.includes(sec.group), sec.id);
});

test("stagione: voci tradotte, voce attuale e servizio di scrittura", () => {
  const v = buildSettingsView({
    "select.garage_casale_stagione": { state: "summer", attributes: { options: ["summer", "winter"] } },
    "climate.casale_acqua": { state: "heat", attributes: { temperature: 65 } },
  });
  const sec = v.find((s) => s.id === "caldaia")!;
  const row = sec.rows.find((r) => r.entity === "select.garage_casale_stagione")!;
  assert.deepEqual(row.choices, [
    { value: "summer", label: "Estate" },
    { value: "winter", label: "Inverno" },
  ]);
  assert.equal(row.choice, "summer");
  assert.equal(choiceLabel(row), "Estate");
  assert.match(sec.summary, /Estate$/);
  assert.deepEqual(selectService(row, "winter"), { domain: "select", service: "select_option", data: { entity_id: "select.garage_casale_stagione", option: "winter" } });
});

test("stagione: stati in inglese con la maiuscola e stato non disponibile", () => {
  const v = buildSettingsView({ "select.garage_casale_stagione": { state: "unavailable", attributes: { options: ["Summer", "Winter"] } } });
  const row = v[0].rows[0];
  assert.equal(row.choice, null);
  assert.equal(row.unavailable, true);
  assert.deepEqual(row.choices?.map((c) => c.label), ["Estate", "Inverno"]);
  assert.equal(seasonKey("Winter"), "winter");
  assert.equal(seasonKey("Estate"), "summer");
  assert.equal(seasonKey("unknown"), null);
});

test("preferenze: la misura delle pompe dell'Elios non c'è più", () => {
  const v = buildSettingsView({ "input_number.centralina_pompe_w_ferme": st("15", { min: 0, max: 40, step: 0.5 }) });
  assert.equal(v.some((s) => s.title === "Misura delle pompe"), false);
});


// ---------------------------------------------------------------- impianto del 7/12/2026
const IMPIANTO = {
  [E.setPuffer]: T("65", { min: 55, max: 75 }),
  [E.setBoiler]: T("50", { min: 45, max: 70 }),
  [E.stagione]: st("winter", { options: ["summer", "winter"] }),
  [E.prt87]: T("20", { min: 5, max: 20 }),
  [E.prt88]: T("40", { min: 30, max: 55 }),
  [E.prt86]: T("5", { min: 2, max: 15 }),
  [E.attende]: st("off"),
  [E.soglieCaldaia]: st("on"),
  [E.blocco]: T("45", { step: 0.5 }),
  [E.libera]: T("47", { step: 0.5 }),
  [E.carica]: T("50"),
  [E.fermaSanit]: st("on"),
  [E.sanitMargine]: T("2", { min: 0, max: 10 }),
  [E.avviso]: st("on"),
  [E.avvisoMin]: st("20", { min: 5, max: 240, step: 5, unit_of_measurement: "min" }),
  [E.cenere]: st("650", { min: 20, max: 3000, step: 10, unit_of_measurement: "kg" }),
  [E.zona]: T("43", { min: 30, max: 60 }),
  // pacchetti ancora caricati in Home Assistant ma tolti dalle preferenze
  "input_boolean.caldaia_accumulo_attivo": st("off"),
  "input_number.caldaia_accumulo_t_spegni": T("55"),
  "input_boolean.caldaia_assenza_attiva": st("off"),
  "input_number.caldaia_assenza_minuti": st("60", { min: 15, max: 480, step: 5, unit_of_measurement: "min" }),
};
const view = (extra: Record<string, ReturnType<typeof st>> = {}) => buildSettingsView({ ...IMPIANTO, ...extra });
const sec = (id: string, extra: Record<string, ReturnType<typeof st>> = {}) => view(extra).find((x) => x.id === id)!;

test("preferenze: ordine dei blocchi e dei gruppi, superflui tolti", () => {
  assert.deepEqual(view().map((x) => x.id), ["caldaia", "installatore", "pompa", "avvisi", "docce"]);
  assert.deepEqual(SETTINGS_GROUPS.map((g) => g.id), ["caldaia", "casa", "ripartenze", "pompa", "avvisi", "termostato", "taratura"]);
  assert.equal(SETTINGS_SECTIONS.some((x) => x.id === "accumulo" || x.id === "assenza" || x.id === "cless"), false);
  const tutte = SETTINGS_SECTIONS.flatMap((x) => x.fields.map((f) => f.entity));
  for (const e of ["input_boolean.caldaia_accumulo_attivo", "input_boolean.caldaia_assenza_attiva", "number.locale_caldaia_centralina_caldaia_pompa_sanitario_blocco_massimo"]) assert.ok(!tutte.includes(e), e);
  assert.equal(new Set(tutte).size, tutte.length);
});

test("preferenze: entità mancanti nascoste, sezioni vuote sparite, non disponibile", () => {
  const v = buildSettingsView({ [E.avvisoMin]: st("unavailable", { min: 5, max: 240 }) });
  assert.deepEqual(v.map((x) => x.id), ["avvisi"]);
  assert.equal(v[0].rows[0].unavailable, true);
  assert.equal(v[0].rows[0].value, null);
  assert.equal(buildSettingsView({}).length, 0);
});

test("caldaia: set puffer, set acqua calda e stagione con riepilogo", () => {
  const v = sec("caldaia");
  assert.deepEqual(v.rows.map((r) => r.label), ["Set puffer", "Set acqua calda (S. BOILER)", "Stagione"]);
  assert.equal(v.rows[0].value, 65);
  assert.equal(v.rows[0].min, 55);
  assert.equal(v.summary, "Puffer 65 °C · acqua calda 50 °C · Inverno");
  assert.deepEqual(v.warnings, []);
  assert.match(v.rows[0].hint ?? "", /ECO STOP/);
  assert.doesNotMatch(JSON.stringify(SETTINGS_SECTIONS), /[Gg]estione dall.accumulo/);
});

test("caldaia: avvisa se l'acqua calda è sopra il set puffer", () => {
  const v = sec("caldaia", { [E.setBoiler]: T("68") });
  assert.equal(v.warnings.length, 1);
  assert.match(v.warnings[0], /sopra il set puffer/);
});

test("ripartenze: gruppo con avviso, soglie calcolate col set e frase completa", () => {
  const g = SETTINGS_GROUPS.find((x) => x.id === "ripartenze")!;
  assert.ok(g.warn);
  assert.match(g.note ?? "", /20 scritture/);
  const v = sec("installatore");
  assert.equal(v.group, "ripartenze");
  assert.deepEqual(v.rows.map((r) => r.entity), [E.prt87, E.prt88, E.prt86]);
  assert.equal(v.summary, "Riparte a b-dx 45 °C · c-dx 40 °C · S. BOILER 45 °C");
  assert.match(v.notes[0], /PUF\.H\) scende a 45 °C \(set 65 − 20\)/);
  assert.match(v.notes[0], /basta una delle tre/);
  assert.deepEqual(v.warnings, []);
  // senza il set puffer il riepilogo resta per differenza
  const senza = buildSettingsView({ [E.prt87]: T("15") })[0];
  assert.equal(senza.summary, "Riparte a b-dx set − 15 °C");
});

test("ripartenze: avvisa se set − delta va sotto la pedesoglia", () => {
  const v = sec("installatore", { [E.prt88]: T("50") });
  assert.match(v.warnings[0], /sotto la pedesoglia/);
});

test("pompa: senza attesa del puffer mostra solo le voci che contano", () => {
  const v = sec("pompa");
  assert.deepEqual(v.rows.map((r) => r.entity), [E.attende, E.fermaSanit, E.sanitMargine]);
  assert.equal(v.summary, "Parte subito · ferma durante l'acqua calda");
  assert.match(v.notes[0], /parte appena il termostato chiama/);
  assert.match(v.notes[1], /da quando S\. BOILER scende a 45 °C/);
  assert.match(v.notes[1], /riparte quando S\. BOILER arriva a 48 °C/);
});

test("pompa: con attesa e soglie dalla caldaia le soglie a mano restano nascoste", () => {
  const v = sec("pompa", { [E.attende]: st("on") });
  assert.deepEqual(v.rows.map((r) => r.entity), [E.attende, E.soglieCaldaia, E.carica, E.fermaSanit, E.sanitMargine]);
  assert.equal(v.summary, "Ferma sotto 45 °C, riparte sopra 47 °C · ferma durante l'acqua calda");
  assert.match(v.notes[0], /set puffer 65 − delta 20 = 45 °C/);
  const mano = sec("pompa", { [E.attende]: st("on"), [E.soglieCaldaia]: st("off") });
  assert.ok(mano.rows.some((r) => r.entity === E.blocco) && mano.rows.some((r) => r.entity === E.libera));
  assert.doesNotMatch(mano.notes[0], /seguono la caldaia/);
});

test("pompa: senza fermarsi per l'acqua calda il margine sparisce", () => {
  const v = sec("pompa", { [E.fermaSanit]: st("off") });
  assert.ok(!v.rows.some((r) => r.entity === E.sanitMargine));
  assert.match(v.summary, /gira anche durante l'acqua calda/);
  assert.match(v.notes[1], /più piano/);
});

test("interruttori: helper e interruttori della centralina usano il servizio giusto", () => {
  const v = sec("pompa");
  const att = v.rows.find((r) => r.entity === E.attende)!;
  assert.deepEqual(toggleService(att), { domain: "switch", service: "turn_on", data: { entity_id: E.attende } });
  const av = sec("avvisi").rows.find((r) => r.entity === E.avviso)!;
  assert.deepEqual(toggleService(av), { domain: "input_boolean", service: "turn_off", data: { entity_id: E.avviso } });
});

test("avvisi: caldaia spenta e cenere; i minuti spariscono con l'avviso spento", () => {
  const v = sec("avvisi");
  assert.deepEqual(v.rows.map((r) => r.entity), [E.avviso, E.avvisoMin, E.cenere]);
  assert.equal(v.summary, "Caldaia spenta da 20 min · cenere ogni 650 kg");
  const off = sec("avvisi", { [E.avviso]: st("off") });
  assert.deepEqual(off.rows.map((r) => r.entity), [E.avviso, E.cenere]);
  assert.match(off.summary, /nessun avviso/);
});

test("taratura: docce, pellet e collettore stanno in fondo", () => {
  const v = view({
    "input_number.solare_termico_k": st("0.078", { min: 0.01, max: 0.3, step: 0.001 }),
    "input_number.solare_termico_tau": st("120", { min: 1, max: 360, step: 5, unit_of_measurement: "min" }),
    "input_number.solare_termico_inclinazione": st("22", { min: 0, max: 90, step: 1 }),
    "input_number.solare_termico_orientamento": st("270", { min: 0, max: 360, step: 1 }),
  });
  const by = (id: string) => v.find((x) => x.id === id)!;
  assert.equal(by("docce").summary, "Conta il calore sopra 43 °C");
  assert.equal(by("solare").summary, "k 0,078 · inerzia 120 min · 22° verso 270°");
  for (const id of ["docce", "solare"]) assert.equal(by(id).group, "taratura");
});

test("attesa di conferma: il riepilogo delle ripartenze segue il set puffer appena scelto", () => {
  const r = applyPending(view(), { [E.setPuffer]: { value: 58, until: 1000 } }, 0);
  const inst = r.sections.find((x) => x.id === "installatore")!;
  assert.match(inst.summary, /b-dx 38 °C/);
  assert.match(r.sections.find((x) => x.id === "caldaia")!.summary, /Puffer 58 °C/);
  assert.match(inst.warnings[0] ?? "", /sotto la pedesoglia/);
});

test("attesa di conferma: gli interruttori non sono toccati", () => {
  const r = applyPending(view(), { [E.avviso]: { value: 1, until: 1000 } }, 500);
  assert.equal(r.sections.find((x) => x.id === "avvisi")!.rows[0].saving, undefined);
  assert.deepEqual(r.settled, []);
});

test("pompa: con l'attesa dopo la ripartenza la vecchia attesa del puffer sparisce", () => {
  const v = sec("pompa", {
    [E.ripartenza]: st("on"),
    [E.ripB]: T("50", { min: 35, max: 70 }),
    [E.ripMin]: st("3", { min: 0, max: 15, step: 1, unit_of_measurement: "min" }),
    [E.ripC]: T("5", { min: 1, max: 20 }),
    [E.attende]: st("on"),
  });
  assert.deepEqual(v.rows.map((r) => r.entity), [E.ripartenza, E.ripB, E.ripMin, E.ripC, E.fermaSanit, E.sanitMargine]);
  assert.equal(v.summary, "Alla ripartenza aspetta b-dx 50 °C · ferma durante l'acqua calda");
  assert.match(v.notes[0], /b-dx arriva a 50 °C con il circolatore della caldaia acceso da 3 minuti o con c-dx a 60 °C \(set 65 − 5\)/);
  const off = sec("pompa", { [E.ripartenza]: st("off") });
  assert.ok(off.rows.some((r) => r.entity === E.attende) && !off.rows.some((r) => r.entity === E.ripB));
});
