import test from "node:test";
import assert from "node:assert/strict";
import { tintColor } from "../src/cards/natale/color-logic";

test("colore: un nome della tavolozza di Home Assistant segue il tema", () => {
  assert.equal(tintColor("green"), "var(--green-color, #4caf50)");
  assert.equal(tintColor("Red"), "var(--red-color, #f44336)");
  assert.equal(tintColor("primary"), "var(--primary-color)");
  assert.equal(tintColor("accent"), "var(--accent-color)");
});

test("colore: un colore CSS scritto a mano passa com'è", () => {
  assert.equal(tintColor("#0F7A3A"), "#0f7a3a");
  assert.equal(tintColor(" rgb(15, 122, 58) "), "rgb(15, 122, 58)");
});

test("colore: senza colore, o con «nessuno», la scheda resta com'è", () => {
  for (const none of [undefined, null, "", "  ", "none", "default"]) assert.equal(tintColor(none), undefined, String(none));
});

test("colore: quello che non è un colore non tinge niente", () => {
  for (const bad of [42, ["green"], "verdino", "red; background: url(x)", "var(--x)", "#12", "rgb(1,2,3); x"]) assert.equal(tintColor(bad), undefined, String(bad));
});
