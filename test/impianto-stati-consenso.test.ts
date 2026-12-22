// Contratto con il firmware della centralina: i testi di «Consenso pompa: stato» che la scheda impianto interpreta.
// test/fixtures/stati_consenso.json e' la copia di hubcasale-impianto/tests/stati_consenso.json: la' si prova che il
// firmware produce davvero questi testi, qui che la scheda li legge nel modo giusto. Un esempio nuovo senza la sua
// attesa qui sotto fa fallire la prova. (Le prove partono dalla radice del repository: `npm test`.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { minimaStatus } from "../src/cards/impianto/plant-logic";

const elenco = JSON.parse(readFileSync("test/fixtures/stati_consenso.json", "utf8")) as { esempi: Record<string, string> };
const leggi = (state: string) => minimaStatus({ below: 45, above: 47, state });

const ATTESE: Record<string, { text: string; waiting: boolean }> = {
  libera: { text: "ferma sotto 45 °C", waiting: false },
  bloccata_puffer: { text: "attende 47 °C", waiting: true },
  libera_in_carica: { text: "caldaia in carica", waiting: false },
  bloccata_sanitario: { text: "ferma: sanitario", waiting: true },
  libera_sanitario_oltre_il_massimo: { text: "ferma sotto 45 °C", waiting: false },
  libera_sanitario_quasi_finito: { text: "ferma sotto 45 °C", waiting: false },
  bloccata_sanitario_sonda_assente: { text: "ferma: sanitario", waiting: true },
  manuale_bloccata: { text: "bloccata a mano", waiting: true },
  manuale_libera: { text: "libera a mano", waiting: false },
  // attesa del puffer spenta sulla centralina: le soglie non valgono
  libera_senza_attesa: { text: "parte subito", waiting: false },
  // senza sonda la centralina non blocca mai per il puffer: «ferma sotto 45 °C» non e' vero
  libera_sonda_assente: { text: "sonda assente", waiting: false },
  // lo Shelly non risponde in rete ma il blocco gli arriva dal filo (dal 22/12/2026): vale il resto del testo
  bloccata_puffer_shelly_irraggiungibile: { text: "attende 47 °C", waiting: true },
  // il filo verso lo Shelly va controllato: la pompa intanto e' libera come dice il testo
  libera_filo_da_controllare: { text: "ferma sotto 45 °C", waiting: false },
  // la caldaia e' appena ripartita: la pompa aspetta che carichi il puffer
  bloccata_ripartenza: { text: "attende la carica", waiting: true },
  // fuori dalla ripartenza la pompa segue il termostato
  libera_attesa_ripartenza: { text: "parte subito", waiting: false },
};

test("stati del consenso: ogni esempio del firmware ha la sua attesa", () => {
  assert.deepEqual(Object.keys(elenco.esempi).sort(), Object.keys(ATTESE).sort());
});

for (const [nome, attesa] of Object.entries(ATTESE)) {
  test(`stati del consenso: ${nome}`, () => assert.deepEqual(leggi(elenco.esempi[nome]), attesa));
}
