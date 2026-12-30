import type { LazyCard } from "./lazy";
import { startWatcher } from "./cards/videocitofono/overlay";

/**
 * Le schede di Home Hubcasale. Ogni voce diventa un file JS a parte, scaricato
 * solo quando una dashboard usa la scheda. Una scheda viene registrata solo se il
 * suo modulo è acceso.
 *
 * `startup` gira in ogni pagina appena la scheda è registrata: deve restare piccolo
 * perché finisce nel caricatore.
 */
export const CARDS: LazyCard[] = [
  {
    tag: "impianto-overview-card",
    module: "riscaldamento",
    name: "Impianto: accumulo CLESS e caldaia",
    description: "Accumulo CLESS con le temperature delle sonde, docce stimate, pannello solare e caldaia a pellet con i dati principali.",
    size: 12,
    load: () => import("./cards/impianto/plant-card").then((m) => m.ImpiantoOverviewCard),
  },
  {
    tag: "impianto-rooms-card",
    module: "riscaldamento",
    name: "Stanze: temperatura e umidità",
    description: "Temperatura e umidità di ogni stanza in colonne affiancate, con l'obiettivo del termostato e i grafici al tocco.",
    size: 4,
    load: () => import("./cards/impianto/rooms-card").then((m) => m.ImpiantoRoomsCard),
  },
  {
    tag: "caldaia-schedule-card",
    module: "riscaldamento",
    name: "Caldaia: programmazione settimanale",
    description: "4 programmi, giorni, orari e temperature, vista settimanale, avviso di sovrapposizione e preset.",
    size: 8,
    load: () => import("./cards/impianto/schedule-card").then((m) => m.CaldaiaScheduleCard),
  },
  {
    tag: "stufa-pellet-card",
    module: "riscaldamento",
    name: "Stufa a pellet",
    description: "Stato della stufa, potenza con le soglie, cronologia, grafici e preferenze.",
    size: 6,
    load: () => import("./cards/stufa/stufa-pellet-card").then((m) => m.StufaPelletCard),
  },
  {
    tag: "termostato-card",
    module: "riscaldamento",
    name: "Termostato riscaldamento",
    description: "Quadrante, obiettivo, programma settimanale, timer e preferenze del termostato ambiente.",
    size: 5,
    load: () => import("./cards/termostato/termostato-card").then((m) => m.TermostatoCard),
  },
  {
    tag: "consumi-elettrici-card",
    module: "energia",
    name: "Consumi elettrici",
    description: "Potenza di adesso, classifica dei consumatori, energia e costo per periodo, bolletta stimata.",
    size: 8,
    grid: () => ({ columns: 12, rows: "auto", min_columns: 6, min_rows: 3 }),
    load: () => import("./cards/energia/consumi-elettrici-card").then((m) => m.ConsumiElettriciCard),
  },
  {
    tag: "weather-hubcasale-card",
    module: "meteo",
    name: "Weather Hubcasale",
    description: "Stazione meteo personale: blocchi con barra temporale, mappa radar e grafici in popup.",
    size: 9,
    grid: () => ({ columns: 12, rows: "auto", min_columns: 4, max_columns: 12, min_rows: 5, max_rows: 40 }),
    load: () => import("./cards/meteo/weather-hubcasale-card").then((m) => m.WeatherHubcasaleCard),
  },
  {
    tag: "stazione-meteo-card",
    module: "stazione",
    name: "Stazione meteo: preferenze",
    description: "Preferenze della centralina dati meteo: correzione e soglie SQM, taratura del vento, pubblicazione dei dati.",
    size: 8,
    grid: () => ({ columns: 12, rows: "auto", min_columns: 4 }),
    load: () => import("./cards/stazione/stazione-meteo-card").then((m) => m.StazioneMeteoCard),
  },
  {
    tag: "elettrodomestici-card",
    module: "elettrodomestici",
    name: "Elettrodomestici",
    description: "Lavatrice, lavastoviglie, asciugatrice, forno, frigorifero, microonde, friggitrice ad aria, robot aspirapolvere e umidostato: stato, consumi, costi, statistiche, grafici e controllo.",
    size: 6,
    grid: () => ({ columns: 12, rows: "auto", min_columns: 3, min_rows: 2 }),
    load: () => import("./cards/elettrodomestici/elettrodomestici-card").then((m) => m.ElettrodomesticiCard),
  },
  {
    tag: "luci-timer-card",
    module: "luci",
    name: "Timer luci",
    description: "Luci con timer di spegnimento: conto alla rovescia, +5 minuti, tieni accesa, statistiche e preferenze.",
    size: 4,
    // come LuciTimerCard.getGridOptions: senza intestazione e in modo «pulsante» è piccola
    grid: (c) =>
      c.header === false && (c.display ?? "button") === "button" ? { columns: 3, rows: 1, min_columns: 1, min_rows: 1 } : { columns: 12, min_columns: 4 },
    load: () => import("./cards/luci-timer/luci-timer-card").then((m) => m.LuciTimerCard),
  },
  {
    tag: "luci-natale-card",
    module: "natale",
    name: "Luci di Natale",
    description: "Luci di Natale: stato del programma, accendi e spegni tutte, periodo e orari dalle preferenze.",
    size: 3,
    grid: () => ({ columns: 12, rows: "auto", min_columns: 4 }),
    load: () => import("./cards/natale/luci-natale-card").then((m) => m.LuciNataleCard),
  },
  {
    tag: "ev-charge-flow-card",
    module: "schede",
    name: "EV Charge Flow Card",
    description: "Ricarica dell'auto: anello della potenza, flusso dell'energia e dati della sessione.",
    size: 6,
    load: () => import("./cards/ev-charge-flow/ev-charge-flow-card").then((m) => m.EvChargeFlowCard),
  },
  {
    tag: "videocitofono-card",
    module: "schede",
    name: "Videocitofono",
    description: "Video e audio bidirezionale del videocitofono, apertura automatica alla suonata, apriporta con conferma.",
    size: 8,
    grid: () => ({ columns: 12, min_columns: 6, min_rows: 5 }),
    // usate dalla finestra che si apre da sola alla suonata (cards/videocitofono/overlay.ts)
    props: ["overlay"],
    methods: ["ring"],
    startup: startWatcher,
    load: () => import("./cards/videocitofono/videocitofono-card").then((m) => m.VideocitofonoCard),
  },
];
