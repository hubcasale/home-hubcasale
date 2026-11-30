# Home Hubcasale

Un'unica integrazione di Home Assistant per la casa, fatta di **moduli** che si accendono e si spengono: luci, elettrodomestici, meteo, energia, riscaldamento, caldaia Micronova e schede varie. Un solo aggiornamento da HACS, un solo file JS per tutte le schede, un pannello comune per i moduli e le preferenze.

> **Stato:** v0.1.0 è il *guscio*: il sistema dei moduli, il pannello e il caricamento delle schede. Per ora c'è solo il modulo **Sistema**; gli altri sono «in arrivo» e verranno portati dentro uno alla volta dalle integrazioni esistenti, conservando entità e storico.

## Come funziona

- **Moduli isolati.** Ogni modulo si avvia per conto suo: se uno va in errore (all'avvio o creando le entità) resta in errore, gli altri partono lo stesso. L'errore si vede nel pannello e nel sensore `sensor.home_hubcasale_moduli_attivi`.
- **Accendere e spegnere.** Dal pannello *Home Hubcasale* nella barra laterale (solo amministratori) oppure da *Impostazioni → Dispositivi e servizi → Home Hubcasale → Configura*. Un modulo spento non crea entità; i suoi dati salvati restano.
- **Schede caricate quando servono.** Ogni pagina di Home Assistant scarica solo un piccolo caricatore (circa 2 KB). Il codice di una scheda viene scaricato la prima volta che una dashboard la usa. Le schede mantengono i nomi di oggi (per esempio `custom:luci-timer-card`), quindi le dashboard non vanno modificate; se il nome è già usato da una vecchia integrazione ancora installata, Home Hubcasale lascia la vecchia.

## Moduli

| Modulo | Stato | Da dove arriva |
|---|---|---|
| Sistema | ✅ sempre acceso | — |
| Luci | in arrivo | `luci-timer` |
| Elettrodomestici | in arrivo | `elettrodomestici` |
| Meteo | in arrivo | `weather-hubcasale-card` |
| Energia | in arrivo | `consumi-elettrici` |
| Riscaldamento | in arrivo | `impianto-riscaldamento`, `impianto-riscaldamento-dashboard` |
| Caldaia Micronova | in arrivo | `home_assistant_micronova_agua_iot_hubcasale` |
| Schede | in arrivo | `ev-charge-flow-card`, `leapmotor-mate-card`, `videocitofono-card` |

## Installazione

HACS → *Repository personalizzati* → `https://github.com/hubcasale/home-hubcasale` (categoria *Integrazione*) → scarica → riavvia Home Assistant → *Aggiungi integrazione* → **Home Hubcasale**.

Dopo un aggiornamento, sul tablet con Fully Kiosk svuota la cache.

## Sviluppo

```bash
npm run build        # frontend in custom_components/home_hubcasale/frontend
npm test             # prove del frontend (node)
npx tsc --noEmit     # controllo dei tipi
python -m pytest -q tests   # prove dentro Home Assistant (pytest-homeassistant-custom-component)
```

`npm run build:dev` costruisce in `dev/build/` per la pagina di prova `dev/index.html`, che mostra il pannello con dati finti.

Per aggiungere un modulo: `custom_components/home_hubcasale/modules/__init__.py` spiega i passi (classe del modulo, voce nel catalogo, eventuale piattaforma nuova). Per aggiungere una scheda: `src/cards.ts`.

## Licenza

MIT
