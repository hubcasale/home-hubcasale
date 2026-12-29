import test from "node:test";
import assert from "node:assert/strict";
import { corrisponde, leggiElenco, voci } from "../src/cards/sensori-comune/sensori-logic";

const st = (attributes: Record<string, unknown> = {}) => ({ state: "1", attributes });
const S = {
  "sensor.cucina_t": st({ device_class: "temperature", friendly_name: "Cucina" }),
  "sensor.bagno_t": st({ unit_of_measurement: "°C", friendly_name: "Bagno" }),
  "sensor.cucina_t2": st({ device_class: "temperature", friendly_name: "Cucina" }),
  "sensor.presa_w": st({ device_class: "power", friendly_name: "Presa" }),
  "binary_sensor.finestra": st({ device_class: "window", friendly_name: "Finestra" }),
  "binary_sensor.pir": st({ device_class: "motion", friendly_name: "PIR" }),
  "binary_sensor.vuota": st({ friendly_name: "Nessuno in casa" }),
  "switch.ospiti_in_casa": st({ friendly_name: "Ospiti" }),
  "switch.stufa": st({ friendly_name: "Stufa" }),
  "light.bagno": st({ friendly_name: "Luce bagno" }),
  "sensor.umidita_bagno": st({ unit_of_measurement: "%", friendly_name: "Umidità bagno" }),
  "sensor.batteria": st({ unit_of_measurement: "%", friendly_name: "Batteria" }),
  "device_tracker.app": st({ source_type: "gps" }),
  "device_tracker.wifi": st({ source_type: "router", friendly_name: "Telefono" }),
};
const ids = (v: { id: string }[]) => v.map((x) => x.id);

test("tipi: classe, unità, router, casa vuota", () => {
  const di = (tipo: Parameters<typeof corrisponde>[0]) => Object.keys(S).filter((id) => corrisponde(tipo, id, S[id as keyof typeof S]));
  assert.deepEqual(di("temperature"), ["sensor.cucina_t", "sensor.bagno_t", "sensor.cucina_t2"]);
  assert.deepEqual(di("power"), ["sensor.presa_w"]);
  assert.deepEqual(di("window"), ["binary_sensor.finestra"]);
  assert.deepEqual(di("switch"), ["switch.ospiti_in_casa", "switch.stufa", "light.bagno"]);
  assert.deepEqual(di("humidity"), ["sensor.umidita_bagno"]);
  assert.deepEqual(di("phone"), ["device_tracker.wifi"]);
  assert.deepEqual(di("presence"), ["binary_sensor.vuota", "switch.ospiti_in_casa"]);
});

test("tendina: solo l'elenco, in ordine di nome; tutto se l'elenco è vuoto o manca", () => {
  assert.deepEqual(ids(voci(["temperature"], { temperature: ["sensor.cucina_t", "sensor.bagno_t"] }, S)), ["sensor.bagno_t", "sensor.cucina_t"]);
  assert.equal(voci(["temperature"], { temperature: [] }, S).length, 3);
  assert.equal(voci(["temperature"], null, S).length, 3);
  assert.deepEqual(ids(voci(["motion", "window"], { motion: ["binary_sensor.pir"], window: ["binary_sensor.finestra"] }, S)), ["binary_sensor.finestra", "binary_sensor.pir"]);
  assert.deepEqual(ids(voci(["switch"], { switch: ["switch.stufa", "light.bagno"] }, S, "", [], ["switch"])), ["switch.stufa"]);
});

test("tendina: esclusi, nomi uguali, scelta fuori elenco o sparita", () => {
  const E = { temperature: ["sensor.cucina_t", "sensor.cucina_t2", "sensor.vecchio"] };
  assert.deepEqual(ids(voci(["temperature"], E, S, "", ["sensor.cucina_t2", "sensor.vecchio"])), ["sensor.cucina_t"]);
  assert.deepEqual(voci(["temperature"], E, S).map((v) => v.nome), ["Cucina · sensor.cucina_t", "Cucina · sensor.cucina_t2", "sensor.vecchio (non esiste più)"]);
  assert.equal(voci(["temperature"], E, S, "sensor.bagno_t").find((v) => v.id === "sensor.bagno_t")!.nome, "Bagno (non in elenco)");
  assert.equal(voci(["power"], { power: ["sensor.presa_w"] }, S, "sensor.sparito").at(-1)!.nome, "sensor.sparito (non esiste più)");
  assert.deepEqual(ids(voci(["temperature"], E, S, "sensor.cucina_t", ["sensor.cucina_t"])).includes("sensor.cucina_t"), true);
});

test("elenco dal server: una richiesta sola, e niente elenco con l'integrazione vecchia", async () => {
  let n = 0;
  const hass = { callWS: async <T,>() => (n++, (n === 1 ? { sensori: { power: ["sensor.presa_w"] } } : {}) as T) };
  const [a, b] = await Promise.all([leggiElenco(hass, 1000), leggiElenco(hass, 2000)]);
  assert.deepEqual([a, b, n], [{ power: ["sensor.presa_w"] }, { power: ["sensor.presa_w"] }, 1]);
  assert.equal(await leggiElenco(hass, 9000), null);
  assert.equal(await leggiElenco({ callWS: async () => { throw new Error("no"); } }, 20000), null);
});
