/**
 * Caricatore di Home Hubcasale, incluso in ogni pagina di Home Assistant.
 * Resta piccolo: registra solo i segnaposto delle schede (vedi lazy.ts).
 */
import { CARDS } from "./cards";
import { defineLazyCards, enabledModules, type CustomCardInfo } from "./lazy";

declare global {
  interface Window {
    customCards?: CustomCardInfo[];
    __homeHubcasale?: { version: string; cards: string[] };
  }
}

declare const __VERSION__: string;

// Home Assistant può caricare di nuovo il caricatore con altri moduli accesi (indirizzo
// diverso) senza ricaricare la pagina: si registrano solo le schede che mancano.
window.customCards = window.customCards || [];
const added = defineLazyCards(
  CARDS,
  customElements,
  HTMLElement,
  (tag) => document.createElement(tag),
  window.customCards,
  // i moduli accesi li scrive l'integrazione nell'indirizzo del caricatore
  enabledModules(import.meta.url),
);
if (!window.__homeHubcasale) {
  window.__homeHubcasale = { version: __VERSION__, cards: [] };
  console.info(`%c HOME HUBCASALE %c ${__VERSION__} `, "background:#0f766e;color:#fff;border-radius:3px 0 0 3px", "background:#ccfbf1;color:#134e4a;border-radius:0 3px 3px 0");
}
window.__homeHubcasale.cards.push(...added);
