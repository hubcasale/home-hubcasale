import { test } from "node:test";
import assert from "node:assert/strict";
import { changes, clamp, decimals, format, parseNumber } from "../src/cards/stazione/card-logic";
import type { SettingInfo, StazioneInfo } from "../src/cards/stazione/types";

const s = (over: Partial<SettingInfo>): SettingInfo => ({
  key: "k", kind: "number", label: "L", help: "", icon: "mdi:x", unit: null, min: -5, max: 5, step: 0.01, default: 0, value: 0, ...over,
});

test("cifre decimali del passo", () => {
  assert.equal(decimals(0.01), 2);
  assert.equal(decimals(0.1), 1);
  assert.equal(decimals(1), 0);
});

test("clamp porta nei limiti e al passo", () => {
  assert.equal(clamp(s({}), 0.123456), 0.12);
  assert.equal(clamp(s({}), 99), 5);
  assert.equal(clamp(s({ step: 1, min: 0, max: 359 }), -4), 0);
});

test("formato con la virgola e lettura di virgola o punto", () => {
  assert.equal(format(s({}), 0.3), "0,30");
  assert.equal(parseNumber("21,6"), 21.6);
  assert.equal(parseNumber("21.6"), 21.6);
  assert.equal(parseNumber(""), null);
  assert.equal(parseNumber("boh"), null);
});

test("changes contiene solo cio' che e' diverso dal salvato", () => {
  const info: StazioneInfo = { groups: [{ key: "g", title: "G", icon: "x", settings: [s({ key: "a", value: 1 }), s({ key: "b", value: 2 })] }], entity_ids: {} };
  assert.deepEqual(changes(info, { a: 1, b: 3 }), { b: 3 });
  assert.deepEqual(changes(info, {}), {});
});
