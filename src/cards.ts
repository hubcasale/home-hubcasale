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
    tag: "elettrodomestici-card",
    module: "elettrodomestici",
    name: "Elettrodomestici",
    description: "Lavatrice, lavastoviglie, asciugatrice, forno, frigorifero, microonde, robot aspirapolvere e umidostato: stato, consumi, costi, statistiche, grafici e controllo.",
    size: 6,
    load: () => import("./cards/elettrodomestici/elettrodomestici-card").then((m) => m.ElettrodomesticiCard),
  },
  {
    tag: "luci-timer-card",
    module: "luci",
    name: "Timer luci",
    description: "Luci con timer di spegnimento: conto alla rovescia, +5 minuti, tieni accesa, statistiche e preferenze.",
    size: 4,
    load: () => import("./cards/luci-timer/luci-timer-card").then((m) => m.LuciTimerCard),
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
    // usate dalla finestra che si apre da sola alla suonata (cards/videocitofono/overlay.ts)
    props: ["overlay"],
    methods: ["ring"],
    startup: startWatcher,
    load: () => import("./cards/videocitofono/videocitofono-card").then((m) => m.VideocitofonoCard),
  },
];
