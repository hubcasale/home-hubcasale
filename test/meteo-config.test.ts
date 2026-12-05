import { test } from "node:test";
import assert from "node:assert/strict";
import { EDITOR_LABELS, EDITOR_SCHEMA, fromEditorData, hasFixedRows, normalize, resolveSettings, toEditorData } from "../src/cards/meteo/config";
import { ENTITY_KEYS } from "../src/cards/meteo/types";

const saved = {
  type: "custom:weather-hubcasale-card", title: "HubCasale meteo", tablet: true, pressure_altitude: 579,
  entities: { temperature: "sensor.t", humidity: "sensor.h", wind_speed: "sensor.w", weather: "weather.casale" },
  map: { enabled: true, zoom: 9 }, forecast: { enabled: true },
};

test("normalize: valori mancanti o fuori misura tornano validi", () => {
  const s = normalize({ pressure_altitude: 99999, map: { enabled: true, zoom: 40 }, entities: { temperature: "  sensor.t  " } as any });
  assert.equal(s.pressure_altitude, 5000);
  assert.equal(s.map.zoom, 7);
  assert.equal(s.entities.temperature, "sensor.t");
  assert.equal(s.entities.pressure, "");
  assert.equal(s.tablet, false);
  assert.equal(normalize(null).map.enabled, true);
});

test("vale solo la configurazione della scheda; senza `entities` la scheda e' vuota, come una nuova", () => {
  const s = resolveSettings({ entities: { temperature: "sensor.nuovo" } });
  assert.equal(s.entities.temperature, "sensor.nuovo");
  assert.equal(s.entities.humidity, "");
  assert.equal(s.tablet, false);
  assert.equal(s.title, "");
  assert.equal(s.pressure_altitude, 0);
  const full = resolveSettings(saved);
  assert.equal(full.title, "HubCasale meteo");
  assert.equal(full.tablet, true);
  assert.equal(full.map.zoom, 9);
  // senza `entities` (anche con un valore sbagliato) niente errori: titolo e opzioni restano, i sensori sono vuoti
  const empty = resolveSettings({ type: "custom:weather-hubcasale-card", title: "Altro", tablet: true, fill_height: true });
  assert.deepEqual(empty, { ...resolveSettings({ entities: {} }), title: "Altro", tablet: true });
  assert.deepEqual(resolveSettings({ entities: "boh" as any }), resolveSettings({ entities: {} }));
  assert.deepEqual(resolveSettings(null), resolveSettings({ entities: {} }));
});

test("editor: dalla configurazione al modulo e ritorno, senza valori predefiniti e senza perdere le chiavi extra", () => {
  const base = { ...saved, fill_height: true, grid_options: { columns: 12 } };
  const data = toEditorData(resolveSettings(base), base);
  assert.equal(data.temperature, "sensor.t");
  assert.equal(data.map_zoom, 9);
  assert.equal(data.fill_height, true);
  const cfg = fromEditorData({ ...data, humidity: "sensor.altra_umidita" }, base);
  assert.equal(cfg.type, "custom:weather-hubcasale-card");
  assert.deepEqual(cfg.grid_options, { columns: 12 });
  assert.equal(cfg.fill_height, true);
  assert.equal(cfg.tablet, true);
  assert.equal(cfg.pressure_altitude, 579);
  assert.deepEqual(cfg.entities, { temperature: "sensor.t", humidity: "sensor.altra_umidita", wind_speed: "sensor.w", weather: "weather.casale" });
  assert.deepEqual(cfg.map, { enabled: true, zoom: 9 });
  assert.equal(cfg.forecast, undefined);
});

test("editor: i valori predefiniti non finiscono nello YAML, un sensore svuotato sparisce", () => {
  const cfg = fromEditorData({ title: "", tablet: false, fill_height: false, pressure_altitude: 0, show_map: true, show_forecast: true, map_zoom: 7, temperature: "sensor.t", humidity: undefined }, { type: "custom:weather-hubcasale-card" });
  assert.deepEqual(cfg, { type: "custom:weather-hubcasale-card", entities: { temperature: "sensor.t" } });
  const off = fromEditorData({ show_map: false, show_forecast: false, map_zoom: 7 });
  assert.deepEqual(off.map, { enabled: false, zoom: 7 });
  assert.deepEqual(off.forecast, { enabled: false });
  assert.deepEqual(off.entities, {});
});

test("righe fisse nella griglia: solo se grid_options.rows e' un numero", () => {
  assert.equal(hasFixedRows({ grid_options: { columns: 12, rows: 8 } }), true);
  assert.equal(hasFixedRows({ grid_options: { columns: 12, rows: "auto" } }), false);
  assert.equal(hasFixedRows({ grid_options: { columns: 6 } }), false);
  assert.equal(hasFixedRows({}), false);
  assert.equal(hasFixedRows(null), false);
});

test("schema dell'editor: ogni sensore e ogni opzione c'e' ed ha l'etichetta", () => {
  const names = (items: any[]): string[] => items.flatMap((i) => (i.schema ? names(i.schema) : [i.name]));
  const found = names(EDITOR_SCHEMA as any[]);
  for (const k of ENTITY_KEYS) assert.ok(found.includes(k), `manca ${k}`);
  for (const k of ["title", "tablet", "fill_height", "pressure_altitude", "show_forecast", "show_map", "map_zoom"]) assert.ok(found.includes(k), `manca ${k}`);
  for (const n of found) assert.ok(EDITOR_LABELS[n], `etichetta mancante per ${n}`);
});

test("editor: il colore della scheda si scrive solo se scelto e le chiavi degli altri restano", () => {
  const base = { type: "custom:weather-hubcasale-card", entities: { temperature: "sensor.t" }, grid_options: { rows: 8 } };
  const data = toEditorData(resolveSettings(base), base);
  assert.equal(data.color, "");
  const on = fromEditorData({ ...data, color: "indigo" }, base);
  assert.equal(on.color, "indigo");
  assert.deepEqual(on.grid_options, { rows: 8 });
  assert.equal(toEditorData(resolveSettings(on), on).color, "indigo");
  assert.equal("color" in fromEditorData({ ...toEditorData(resolveSettings(on), on), color: "none" }, on), false);
  // il selettore del colore, svuotato, non manda la chiave
  const cleared = { ...toEditorData(resolveSettings(on), on) };
  delete cleared.color;
  assert.equal("color" in fromEditorData(cleared, on), false);
  // uno YAML con `color: none` scritto a mano si legge come «nessun colore»
  assert.equal(toEditorData(resolveSettings({ ...base, color: "none" }), { ...base, color: "none" }).color, "");
});
