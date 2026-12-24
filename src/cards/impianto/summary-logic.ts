// Logica pura del riquadro "In breve": poche righe che dicono che cosa sta succedendo all'impianto.
// Nessuna dipendenza da Lit o da Home Assistant, così si prova con node:test.

import { fmt, stoveLook } from "./plant-logic";

export type SummaryTone = "ok" | "info" | "warn" | "bad";

export interface SummaryLine {
  icon: string;
  text: string;
  tone: SummaryTone;
}

/** Di quanto la sonda S. BOILER (il «puffer» della caldaia) deve scendere sotto il Set boiler perché la Polygon riparta da ECO STOP (ricavato dallo storico). */
export const RESTART_BELOW_SETPOINT = 4;
/** Delta di b-dx (sonda PUF.H della caldaia; PRT 87 «Delta acc. h2o tecnica», schema 03) se la caldaia non lo comunica: 10 è il valore di fabbrica. */
export const PUFFER_RESTART_DELTA = 10;
/** Di quanto la sonda S. BOILER deve scendere sotto il Set boiler perché riparta con lo schema 03, se PRT 86 «Delta acc. h2o sani» non si legge (5 di fabbrica). */
export const BOILER_RESTART_DELTA = 5;

export interface SummaryInput {
  /** stato della caldaia come lo legge l'integrazione (WORK, ECO STOP, OFF ...) */
  stoveState?: string;
  /** testo dell'allarme; vuoto o null se non c'è */
  alarm: string | null;
  power: number | null;
  setWater: number | null;
  /** set del puffer (schema 03): quando c'è, la caldaia scalda il puffer e non l'acqua */
  setPuffer?: number | null;
  /** delta di b-dx (PUF.H) letto dalla caldaia (PRT 87, EEPROM 32924); null = non disponibile, si usa PUFFER_RESTART_DELTA */
  pufferRestartDelta?: number | null;
  /** soglia fissa di c-dx (PUF.L) letta dalla caldaia (PRT 88 «Pedesoglia h2o tecnica», EEPROM 32926); null = non la si nomina */
  pufferLowThreshold?: number | null;
  /** delta di S. BOILER letto dalla caldaia (PRT 86 «Delta acc. h2o sani»); null = non disponibile, si usa BOILER_RESTART_DELTA */
  boilerRestartDelta?: number | null;
  setBoiler: number | null;
  puffer: number | null;
  /** il puffer non viene dalla caldaia ma dalla stima con la sonda */
  pufferEstimated: boolean;
  collector: number | null;
  collectorPumpOn: boolean | null;
  cronoOn: boolean | null;
  programActive: boolean | null;
  /** nessuno in casa (iCloud3 + Wi-Fi) */
  nobodyHome: boolean | null;
  nobodyHomeMinutes: number | null;
  awayEnabled: boolean | null;
  awayFlag: boolean | null;
  guests: boolean | null;
  awayMinutes: number | null;
  pelletEmpty: boolean | null;
  pelletReserve: boolean | null;
  /** foto dell'allsky analizzata (null = non disponibile, per esempio di notte) */
  allskyOk: boolean | null;
  /** il disco del sole e' libero dalle nuvole (dalla foto) */
  sunFree: boolean | null;
  /** copertura nuvolosa equivalente in % (dalla foto) */
  allskyCloud: number | null;
  /** il sole e' sopra il terreno (colline, alberi) e puo' dare luce diretta */
  sunAboveHorizon: boolean | null;
  /** elevazione del terreno nella direzione del sole, gradi */
  horizonElev: number | null;
  /** elevazione del sole, gradi */
  sunElevation: number | null;
  /** «Consenso pompa: stato» della centralina, in parole (vedi test/fixtures/stati_consenso.json); null o assente = nessuna centralina */
  consentState?: string | null;
  /** soglie della centralina: pompa dei termosifoni ferma sotto / libera sopra */
  consentBelow?: number | null;
  consentAbove?: number | null;
  /** il termostato di casa sta chiedendo calore; null = non si sa */
  heatCall?: boolean | null;
  /** frase della curva climatica del set puffer (vedi curve-logic); null o assente = curva spenta o non installata */
  curveText?: string | null;
}

const consent = (i: SummaryInput): string => (i.consentState ?? "").trim().toLowerCase();
/** La caldaia sta ricaricando l'acqua calda: lo dice la centralina, anche quando ha già liberato la pompa. */
const dhwCharging = (i: SummaryInput): boolean => consent(i).includes("sanitario");

const OFF_STATES = ["OFF", "SPENTO", "STOP", "ARRESTO", "UNKNOWN", "UNAVAILABLE", ""];

function stoveLine(i: SummaryInput): SummaryLine {
  const raw = (i.stoveState ?? "").trim().toUpperCase();
  const look = stoveLook(i.stoveState);
  if (raw === "UNAVAILABLE" || raw === "UNKNOWN" || raw === "") {
    return {
      icon: "mdi:lan-disconnect",
      text: i.pufferEstimated
        ? "Caldaia non raggiungibile: per il puffer uso la stima dalla sonda."
        : "Caldaia non raggiungibile.",
      tone: "warn",
    };
  }
  if (raw === "ECO STOP") {
    if (i.setPuffer != null) {
      const delta = i.pufferRestartDelta != null && i.pufferRestartDelta > 0 ? i.pufferRestartDelta : PUFFER_RESTART_DELTA;
      const dBoiler = i.boilerRestartDelta != null && i.boilerRestartDelta > 0 ? i.boilerRestartDelta : BOILER_RESTART_DELTA;
      return {
        icon: "mdi:pause-circle-outline",
        text: `Caldaia ferma in ECO STOP: c-dx (PUF.L) ha raggiunto il set puffer di ${fmt(i.setPuffer)} °C. Riparte quando b-dx (PUF.H) scende a circa ${fmt(i.setPuffer - delta)} °C${
          i.pufferLowThreshold != null && i.pufferLowThreshold > 0 ? `, c-dx a circa ${fmt(i.pufferLowThreshold)} °C` : ""
        } o S.\u00a0BOILER a circa ${i.setBoiler !== null ? fmt(i.setBoiler - dBoiler) : "–"} °C.`,
        tone: "info",
      };
    }
    const dove =
      i.setBoiler !== null
        ? ` Riparte quando la sonda S. BOILER dell'accumulo scende a circa ${fmt(i.setBoiler - RESTART_BELOW_SETPOINT)} °C${
            i.puffer !== null ? ` (ora ${fmt(i.puffer)} °C)` : ""
          }.`
        : "";
    return { icon: "mdi:pause-circle-outline", text: `Caldaia ferma in ECO STOP: l'acqua ha raggiunto la temperatura.${dove}`, tone: "info" };
  }
  if (look === "work")
    return {
      icon: "mdi:fire",
      text: `Caldaia in lavoro${i.power !== null ? ` al ${fmt(i.power)} %` : ""}${
        dhwCharging(i)
          ? `: sta ricaricando l'acqua calda${i.puffer !== null ? ` (S. BOILER a ${fmt(i.puffer)} °C` : ""}${
              i.setBoiler !== null ? `${i.puffer !== null ? "," : " ("} fino a ${fmt(i.setBoiler)} °C)` : i.puffer !== null ? ")" : ""
            }, poi torna a scaldare il puffer`
          : i.setPuffer != null
          ? `: scalda il puffer fino a ${fmt(i.setPuffer)} °C, poi va in ECO STOP`
          : i.setWater !== null
            ? `: scalda l'acqua fino a ${fmt(i.setWater)} °C, poi va in ECO STOP`
            : ""
      }.`,
      tone: "ok",
    };
  if (look === "start" || look === "wait")
    return { icon: "mdi:fire-circle", text: "Caldaia in accensione: servono circa 15 minuti prima che scaldi.", tone: "info" };
  if (look === "standby") return { icon: "mdi:sleep", text: "Caldaia in stand-by: aspetta una richiesta di calore.", tone: "info" };
  if (raw === "STOP" || look === "stopping")
    return { icon: "mdi:fire-off", text: "Caldaia in spegnimento.", tone: "info" };
  return { icon: "mdi:fire-off", text: "Caldaia spenta.", tone: "info" };
}

/**
 * I termosifoni: girano, aspettano (e che cosa), o nessuno chiede calore. Solo con la centralina che fa il consenso alla pompa.
 * Dal 22/12/2026 il blocco arriva allo Shelly anche da un filo: se lo Shelly non risponde in rete, o se il filo va
 * controllato, la riga dice anche questo.
 */
function heatingLine(i: SummaryInput): SummaryLine | null {
  const st = consent(i);
  if (!st || st === "unknown" || st === "unavailable") return null;
  const riga = heatingState(i, st);
  let nota = "";
  if (st.includes("shelly non raggiungibile"))
    nota = "Lo Shelly della pompa non risponde in rete: i blocchi della centralina gli arrivano dal filo.";
  else if (st.includes("filo della pompa da controllare"))
    nota = "Il filo tra la centralina e lo Shelly della pompa va controllato: se cade la rete i blocchi non arrivano.";
  if (!nota) return riga;
  if (!riga) return { icon: "mdi:lan-disconnect", text: nota, tone: "warn" };
  return { ...riga, text: `${riga.text} ${nota}`, tone: "warn" };
}

function heatingState(i: SummaryInput, st: string): SummaryLine | null {
  const t = /puffer b ([\d.]+)/.exec(st);
  const puffer = t ? `${fmt(Number(t[1]))} °C` : null;
  const min = /da (\d+) min/.exec(st);
  if (st.startsWith("manuale"))
    return st.includes("bloccata")
      ? { icon: "mdi:pump-off", text: "Pompa dei termosifoni bloccata a mano dalla centralina: i termosifoni non scaldano anche se il termostato chiede calore.", tone: "warn" }
      : { icon: "mdi:pump", text: "Consenso alla pompa dei termosifoni in manuale (libera): i blocchi automatici non intervengono.", tone: "info" };
  if (st.includes("bloccata: caldaia in sanitario")) {
    const da = min ? ` (da ${min[1]} min)` : "";
    return i.heatCall === false
      ? { icon: "mdi:pump-off", text: `Pompa dei termosifoni ferma mentre la caldaia ricarica l'acqua calda${da}. Il termostato ora non chiede calore.`, tone: "info" }
      : { icon: "mdi:pump-off", text: `Termosifoni in attesa: la pompa è ferma mentre la caldaia ricarica l'acqua calda${da}. Riparte da sola a fine ricarica.`, tone: "warn" };
  }
  if (st.includes("bloccata: puffer")) {
    const sopra = i.consentAbove != null ? ` finché non supera ${fmt(i.consentAbove)} °C` : "";
    return i.heatCall === false
      ? { icon: "mdi:pump-off", text: `Puffer freddo${puffer ? ` (${puffer})` : ""}: la pompa dei termosifoni resta ferma${sopra}.`, tone: "info" }
      : { icon: "mdi:pump-off", text: `Termosifoni in attesa: il puffer è freddo${puffer ? ` (${puffer})` : ""} e la pompa resta ferma${sopra}.`, tone: "warn" };
  }
  if (i.heatCall === true) {
    if (st.includes("sanitario quasi finito"))
      return { icon: "mdi:radiator", text: "Termosifoni accesi: la ricarica dell'acqua calda è quasi finita e la pompa è già libera.", tone: "ok" };
    if (st.includes("caldaia in carica"))
      return { icon: "mdi:radiator", text: `Termosifoni accesi: il puffer è sotto la soglia${puffer ? ` (${puffer})` : ""}, ma la caldaia lo sta caricando e la pompa resta in moto.`, tone: "ok" };
    const sotto = i.consentBelow != null ? `si ferma sotto ${fmt(i.consentBelow)} °C` : "";
    const dove = [puffer ? `puffer a ${puffer}` : "", sotto].filter(Boolean).join("; ");
    return { icon: "mdi:radiator", text: `Termosifoni accesi: la pompa gira${dove ? ` (${dove})` : ""}.`, tone: "ok" };
  }
  if (i.heatCall === false) return { icon: "mdi:radiator-off", text: "Termosifoni spenti: il termostato non chiede calore.", tone: "info" };
  return null;
}

/** Perché la caldaia è spenta, se lo sappiamo. */
function whyOffLine(i: SummaryInput): SummaryLine | null {
  const raw = (i.stoveState ?? "").trim().toUpperCase();
  if (!OFF_STATES.includes(raw) || raw === "UNAVAILABLE" || raw === "UNKNOWN" || raw === "") return null;
  if (i.awayFlag) return { icon: "mdi:home-off", text: "È spenta perché nessuno era in casa: riparte al rientro se c'è un programma attivo.", tone: "info" };
  if (i.cronoOn === false)
    return { icon: "mdi:fire-alert", text: "Caldaia spenta: con il CLESS dovrebbe restare sempre accesa per produrre l'acqua calda.", tone: "warn" };
  if (i.cronoOn && i.programActive === false)
    return { icon: "mdi:calendar-clock", text: "Fuori dalle fasce del cronotermostato: riparte al prossimo programma.", tone: "info" };
  if (i.cronoOn && i.programActive)
    return { icon: "mdi:calendar-check", text: "C'è un programma attivo: la caldaia dovrebbe partire da sola.", tone: "info" };
  return null;
}

function solarLine(i: SummaryInput): SummaryLine | null {
  if (i.collectorPumpOn === true)
    return {
      icon: "mdi:solar-power",
      text: `Il solare sta scaldando l'accumulo${i.collector !== null ? ` (collettore a ${fmt(i.collector)} °C)` : ""}.`,
      tone: "ok",
    };
  if (i.collectorPumpOn === false && i.collector !== null)
    return { icon: "mdi:weather-sunny-off", text: `Il solare è fermo (collettore a ${fmt(i.collector)} °C).`, tone: "info" };
  return null;
}

/** Il sole e le nuvole: dietro il terreno, libero con cielo nuvoloso, coperto o libero con cielo sereno. */
function sunLine(i: SummaryInput): SummaryLine | null {
  if (i.sunElevation !== null && i.sunElevation > 0 && i.sunAboveHorizon === false) {
    const h = i.horizonElev !== null ? ` (da quella parte il terreno arriva a ${fmt(i.horizonElev)}°)` : "";
    return { icon: "mdi:image-filter-hdr", text: `Il sole è dietro le colline${h}: niente luce diretta sul collettore.`, tone: "info" };
  }
  if (i.allskyOk !== true || i.sunFree === null || i.allskyCloud === null) return null;
  const c = `${fmt(i.allskyCloud)} %`;
  if (i.sunFree && i.allskyCloud >= 50)
    return {
      icon: "mdi:weather-partly-cloudy",
      text: `Cielo molto nuvoloso (${c}) ma il sole è libero: il collettore lavora con luce diretta. La temperatura esterna può calare lo stesso.`,
      tone: "ok",
    };
  if (i.sunFree) return { icon: "mdi:white-balance-sunny", text: `Il sole è libero (nuvolosità ${c}).`, tone: "ok" };
  if (i.allskyCloud < 30)
    return { icon: "mdi:weather-sunny-off", text: `Poche nuvole (${c}), ma una copre il sole: il collettore rende meno.`, tone: "warn" };
  return { icon: "mdi:weather-cloudy", text: `Il sole è coperto (nuvolosità ${c}): il collettore riceve solo luce diffusa.`, tone: "info" };
}

function awayLine(i: SummaryInput): SummaryLine | null {
  if (i.guests) return { icon: "mdi:account-multiple", text: "Modalità ospiti: la caldaia non si spegne per assenza.", tone: "info" };
  if (i.nobodyHome !== true) return null;
  const min = i.nobodyHomeMinutes !== null ? Math.round(i.nobodyHomeMinutes) : null;
  const da = min !== null ? ` da ${min} min` : "";
  if (i.awayEnabled === false) return { icon: "mdi:home-off", text: `Nessuno in casa${da} (lo spegnimento per assenza è disattivato).`, tone: "info" };
  const raw = (i.stoveState ?? "").trim().toUpperCase();
  const accesa = !OFF_STATES.includes(raw);
  if (accesa && min !== null && i.awayMinutes !== null) {
    const left = Math.max(0, Math.round(i.awayMinutes - min));
    return {
      icon: "mdi:home-off",
      text: left > 0 ? `Nessuno in casa${da}: la caldaia si spegne tra circa ${left} min.` : `Nessuno in casa${da}: sto per spegnere la caldaia.`,
      tone: "warn",
    };
  }
  return { icon: "mdi:home-off", text: `Nessuno in casa${da}.`, tone: "info" };
}

/** Le righe del riquadro, dalla più importante: avvisi, caldaia, perché, termosifoni, solare, sole, presenza. */
export function summarize(i: SummaryInput): SummaryLine[] {
  const lines: SummaryLine[] = [];
  const alarm = (i.alarm ?? "").trim();
  if (alarm) lines.push({ icon: "mdi:alert-octagon", text: `Allarme della caldaia: ${alarm}.`, tone: "bad" });
  if (i.pelletEmpty) lines.push({ icon: "mdi:grain", text: "Pellet esaurito: ricarica il serbatoio.", tone: "bad" });
  else if (i.pelletReserve) lines.push({ icon: "mdi:grain", text: "Il pellet sta per finire.", tone: "warn" });

  lines.push(stoveLine(i));
  const curve: SummaryLine | null = i.curveText ? { icon: "mdi:chart-line-variant", text: i.curveText, tone: "info" } : null;
  for (const l of [whyOffLine(i), heatingLine(i), curve, solarLine(i), sunLine(i), awayLine(i)]) if (l) lines.push(l);

  return lines;
}
