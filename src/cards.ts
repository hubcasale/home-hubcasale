import type { LazyCard } from "./lazy";

/**
 * Le schede di Home Hubcasale. Ogni voce diventa un file JS a parte, scaricato
 * solo quando una dashboard usa la scheda.
 *
 * Esempio (quando il modulo Luci entrerà):
 *
 *   {
 *     tag: "luci-timer-card",
 *     module: "luci",
 *     name: "Timer luci",
 *     description: "Timer di spegnimento di luci e prese",
 *     load: () => import("./cards/luci-timer-card").then((m) => m.LuciTimerCard),
 *   },
 */
export const CARDS: LazyCard[] = [];
