import { test } from "node:test";
import assert from "node:assert/strict";
import { ashStatus, DEFAULT_MODEL, minimaStatus, heatingPumpRunning, pumpWattsText, dhwTodayText, kwhTodayText, trendOf, stovePumpRunning, panelColor, panelModel, fmt, pelletStatus, showersFromZones, stoveLook, tempColor, toNumber, sinceText, stufaButton, stufaKey, STUFA_LABEL } from "../src/cards/impianto/plant-logic";

test("stato della stufa", () => {
  assert.equal(stoveLook("WORK"), "work");
  assert.equal(stoveLook("START"), "start");
  assert.equal(stoveLook("ECO STOP"), "off");
  assert.equal(stoveLook("OFF"), "off");
  assert.equal(stoveLook("STAND BY"), "standby");
  assert.equal(stoveLook("WAIT"), "wait");
  assert.equal(stoveLook(undefined), "off");
});

test("formattazione", () => {
  assert.equal(fmt(55.6, 1), "55,6");
  assert.equal(fmt(null), "–");
  assert.equal(toNumber("12.5"), 12.5);
  assert.equal(toNumber("unavailable"), null);
  assert.equal(toNumber(""), null);
});

test("colore: freddo blu, caldo rosso", () => {
  assert.equal(tempColor(15), "rgb(59, 130, 246)");
  assert.equal(tempColor(10), "rgb(59, 130, 246)");
  assert.equal(tempColor(65), "rgb(239, 68, 68)");
  assert.equal(tempColor(80), "rgb(239, 68, 68)");
  assert.equal(tempColor(42), "rgb(252, 211, 77)");
  assert.equal(tempColor(null), "#94a3b8");
});

test("pellet: priorita tra vuoto, riserva e aperto", () => {
  assert.deepEqual(pelletStatus(false, false, false), { key: "ok", label: "OK" });
  assert.equal(pelletStatus(true, false, false).key, "riserva");
  assert.equal(pelletStatus(true, true, true).key, "vuoto");
  assert.equal(pelletStatus(false, false, true).key, "aperto");
  assert.equal(pelletStatus(true, null, true).key, "riserva");
});

test("pellet: segnali mancanti", () => {
  assert.equal(pelletStatus(null, null, null).key, "nd");
  assert.equal(pelletStatus(false, null, null).key, "ok");
});

test("pannello: la sonda del collettore, la misurata in ingresso solo se manca", () => {
  assert.equal(panelModel(true, 38.9, 46.4, 60, 47).value, 46.4);                 // pompa in marcia: non si mostra il fluido in ingresso
  assert.equal(panelModel(true, 38.9, 46.4, 60, 47).source, "collettore");
  assert.equal(panelModel(true, 38.9, 46.4, 60, 47).caption, "collettore · pompa in marcia");
  assert.equal(panelModel(false, 33.5, 41.6, 60, 42).value, 41.6);
  assert.equal(panelModel(false, 33.5, 41.6, 60, 42).caption, "collettore");
  assert.equal(panelModel(null, null, 41.6, 60, 42).caption, "collettore");
  assert.equal(panelModel(true, 33.5, null, 60, 42).value, 33.5);                  // senza stima, a pompa in marcia: la misurata
  assert.equal(panelModel(true, 33.5, null, 60, 42).source, "misurata");
  assert.equal(panelModel(false, 33.5, null, 60, 42).source, "nd");
  assert.equal(panelModel(null, null, null, null, null).source, "nd");
  assert.equal(panelModel(null, null, null, null, null).value, null);
});

test("pannello: la massima prevista non scende sotto quella di oggi", () => {
  assert.equal(panelModel(false, null, 40, 55, 58).maxPredicted, 58);
  assert.equal(panelModel(false, null, 40, 70, 58).maxPredicted, 70);
  assert.equal(panelModel(false, null, 40, null, 58).maxPredicted, null);
});

test("pannello: colore sull'acqua fino a 65 gradi, poi piu' scuro", () => {
  assert.equal(panelColor(30), tempColor(30));
  assert.equal(panelColor(65), tempColor(65));
  assert.notEqual(panelColor(90), tempColor(65));
  assert.equal(panelColor(null), "#94a3b8");
  assert.equal(panelColor(100), "rgb(127, 29, 29)");
});

test("stufa: stato sconosciuto diventa non disponibile", () => {
  assert.equal(stufaKey("accesa"), "accesa");
  assert.equal(stufaKey("spenta"), "spenta");
  assert.equal(stufaKey("boh"), "non_disponibile");
  assert.equal(stufaKey(undefined), "non_disponibile");
  assert.equal(STUFA_LABEL[stufaKey("accesa")], "In funzione");
});

test("stufa: accensione manuale con conferma al secondo tocco", () => {
  assert.deepEqual(stufaButton(false, false), { label: "Accendi la stufa", sub: "interruttore spento", action: "on" });
  assert.deepEqual(stufaButton(false, true), { label: "Conferma?", sub: "tocca ancora per accendere", action: "on" });
  assert.deepEqual(stufaButton(true, false), { label: "Spegni la stufa", sub: "interruttore acceso", action: "off" });
  assert.deepEqual(stufaButton(true, true), { label: "Conferma?", sub: "tocca ancora per spegnere", action: "off" });
  assert.equal(stufaButton(null, false).action, "none");
});

test("stufa: da quanto dura lo stato", () => {
  assert.equal(sinceText(null), "");
  assert.equal(sinceText(-5), "");
  assert.equal(sinceText(20000), "da meno di 1 min");
  assert.equal(sinceText(7 * 60000), "da 7 min");
  assert.equal(sinceText(95 * 60000), "da 1 h 35 min");
  assert.equal(sinceText(125 * 60000), "da 2 h 05 min");
  assert.equal(sinceText(24 * 3600000), "da 1 giorno");
  assert.equal(sinceText(50 * 3600000), "da 2 giorni");
});

test("circolatore della caldaia: in marcia se non e' OFF, sconosciuto se il sensore non risponde", () => {
  assert.equal(stovePumpRunning("ON"), true);
  assert.equal(stovePumpRunning("OFF"), false);
  assert.equal(stovePumpRunning("off"), false);
  assert.equal(stovePumpRunning(undefined), null);
  assert.equal(stovePumpRunning("unavailable"), null);
  assert.equal(stovePumpRunning("unknown"), null);
});

test("docce CLESS: quattro zone, tarate sulla doccia e sulla vasca del 19/11/2026", () => {
  const m = { volume: 510, topShare: 0.45, mainsTemp: 15, showerVolume: 40, showerTemp: 38, coilMin: 43 };
  // prima e dopo la doccia delle 7:30 (sonde S3, S. BOILER, b, c)
  assert.equal(showersFromZones([61.4, 58.5, 52.3, 55.8], m), 7);
  assert.equal(showersFromZones([60.7, 55.5, 47.7, 48.2], m), 5);
  // prima e dopo la vasca da circa 55 L delle 12:00
  assert.equal(showersFromZones([58.2, 54.0, 44.6, 46.1], m), 4);
  assert.equal(showersFromZones([56.5, 48.5, 42.9, 44.9], m), 2);
  // la sera, con l'accumulo scarico in basso
  assert.equal(showersFromZones([50.2, 45.0, 37.4, 38.5], m), 1);
});

test("docce CLESS: una sonda mancante prende la media delle altre, nessuna sonda = nessuna stima", () => {
  const m = { volume: 510, topShare: 0.45, mainsTemp: 15, showerVolume: 40, showerTemp: 38, coilMin: 43 };
  assert.equal(showersFromZones([58.2, 54.0, null, 46.1], m), showersFromZones([58.2, 54.0, 52.8, 46.1], m));
  assert.equal(showersFromZones([null, null, null, null], m), null);
  assert.equal(showersFromZones([40, 40, 40, 40], m), 0);
});

test("acqua calda di oggi", () => {
  assert.equal(dhwTodayText(0.522, 22.9), "23 L · 0,52 kWh");
  assert.equal(dhwTodayText(12.34, null), "12,3 kWh");
  assert.equal(dhwTodayText(null, 0), "0 L");
  assert.equal(dhwTodayText(null, null), null);
});

test("solare e riscaldamento fermi: energia di oggi al posto di 0 kW", () => {
  assert.equal(kwhTodayText(0, 3.21), "3,21 kWh");
  assert.equal(kwhTodayText(null, 12.34), "12,3 kWh");
  assert.equal(kwhTodayText(5.4, 3.21), null);
  assert.equal(kwhTodayText(0, null), null);
});

test("tendenza delle sonde: rispetto a 15 minuti fa, con mezzo grado di soglia", () => {
  const now = 1_000_000_000;
  const m = (min: number) => now - min * 60000;
  const pts = [{ t: m(20), v: 50 }, { t: m(10), v: 51 }, { t: m(2), v: 52 }];
  assert.equal(trendOf(pts, now, 52), "up");     // da 50 (valore di 15 minuti fa) a 52
  assert.equal(trendOf(pts, now, 50.3), "flat"); // meno di mezzo grado: stabile
  assert.equal(trendOf(pts, now, 48), "down");
  assert.equal(trendOf([{ t: m(5), v: 60 }], now, 59), "down"); // solo punti recenti: si usa il piu' vecchio
  assert.equal(trendOf([], now, 50), null);
  assert.equal(trendOf(pts, now, null), null);
});

test("pompa dei termosifoni: gira secondo i watt, e la scritta sopra il disegno", () => {
  assert.equal(heatingPumpRunning(15.2, false), true);      // gira anche se il termostato non risulta in chiamata
  assert.equal(heatingPumpRunning(1.4, true), false);       // il termostato chiama ma la centralina la tiene ferma
  assert.equal(heatingPumpRunning(3, true), true);
  assert.equal(heatingPumpRunning(null, true), true);       // senza misura vale il termostato
  assert.equal(heatingPumpRunning(null, false), false);
  assert.equal(pumpWattsText(15.2), "15 W");
  assert.equal(pumpWattsText(2.44), "2,4 W");
  assert.equal(pumpWattsText(0), "0,0 W");
  assert.equal(pumpWattsText(null), null);
});

test("minimaStatus: blocco della centralina", () => {
  const c = (state: string) => minimaStatus({ below: 45, above: 47, state });
  assert.deepEqual(c("pompa libera (puffer b 53.0 °C)"), { text: "ferma sotto 45 °C", waiting: false });
  assert.deepEqual(c("pompa bloccata: puffer b 43.4 °C"), { text: "attende 47 °C", waiting: true });
  assert.deepEqual(c("pompa libera: caldaia in carica (puffer b 44.0 °C)"), { text: "caldaia in carica", waiting: false });
  assert.deepEqual(c("pompa bloccata: caldaia in sanitario da 3 min"), { text: "ferma: sanitario", waiting: true });
  assert.deepEqual(c("manuale: pompa bloccata"), { text: "bloccata a mano", waiting: true });
  assert.deepEqual(c("pompa libera: senza attesa del puffer (puffer b 30.0 °C)"), { text: "parte subito", waiting: false });
  assert.deepEqual(minimaStatus({ below: 40.5, above: 42, state: null }), { text: "ferma sotto 40,5 °C", waiting: false });
  const none = { below: null, above: null, state: null };
  assert.deepEqual(minimaStatus(none), { text: "blocco spento", waiting: false });
});


test("vano cenere: sotto l'80 % niente avviso, poi «tra poco», poi «da svuotare»", () => {
  assert.equal(ashStatus(null, 150, false), null);
  assert.equal(ashStatus(40, null, false), null);
  assert.equal(ashStatus(40, 0, false), null);
  assert.deepEqual(ashStatus(40, 150, false), { level: "ok", kg: 40, limit: 150, text: "Cenere: 40 kg su 150" });
  assert.equal(ashStatus(119, 150, false)?.level, "ok");
  const soon = ashStatus(120, 150, false);
  assert.equal(soon?.level, "soon");
  assert.equal(soon?.text, "Cenere: 120 kg su 150, tra poco da svuotare");
  const due = ashStatus(151.4, 150, false);
  assert.equal(due?.level, "due");
  assert.equal(due?.text, "Svuota il vano della cenere: 151 kg di pellet dall'ultima pulizia (avviso a 150)");
  // l'avviso di Home Assistant vale anche se il conteggio non ha ancora raggiunto il limite
  assert.equal(ashStatus(100, 150, true)?.level, "due");
});
