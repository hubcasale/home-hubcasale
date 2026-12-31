# Home Hubcasale

Un'unica integrazione di Home Assistant per la casa, fatta di **moduli** che si accendono e si spengono: luci, luci di Natale, elettrodomestici, meteo, energia, riscaldamento, caldaia Micronova e schede varie. Un solo aggiornamento da HACS, un solo file JS per tutte le schede, un pannello comune per i moduli e le preferenze.

> **Stato:** v0.22.1. Ci sono i moduli **Schede** (EV Charge Flow e Videocitofono), **Luci** (Timer luci), **Luci di Natale**, **Elettrodomestici**, **Meteo** (Weather Hubcasale), **Stazione meteo** (preferenze della centralina dati meteo), **Energia** (Consumi elettrici) e **Riscaldamento** (stufa a pellet, termostato e le schede dell'impianto). Il trasloco automatico dalle vecchie integrazioni (ora archiviate) c'è stato fino alla v0.8.22: chi arriva ancora da lì passa prima da quella versione. Gli altri moduli sono «in arrivo» e verranno portati dentro uno alla volta dalle integrazioni esistenti, conservando entità e storico.

## Come funziona

- **Moduli isolati.** Ogni modulo si avvia per conto suo: se uno va in errore (all'avvio o creando le entità) resta in errore, gli altri partono lo stesso. L'errore si vede nel pannello e nel sensore `sensor.home_hubcasale_moduli_attivi`.
- **Accendere e spegnere.** Dal pannello *Home Hubcasale* nella barra laterale (solo amministratori) oppure da *Impostazioni → Dispositivi e servizi → Home Hubcasale → Configura*. Un modulo spento non crea entità; i suoi dati salvati restano.
- **Impostazioni dei moduli.** Ogni modulo le tiene dove le teneva la vecchia integrazione: nelle schede (Luci, Elettrodomestici, Meteo) o in *Configura* (Energia: contatore, tariffa, bolletta, avvisi). I consumatori di Energia, le stufe e i termostati di Riscaldamento sono sotto-voci di Home Hubcasale (*Aggiungi consumatore*, *Aggiungi stufa a pellet*, *Aggiungi termostato*).
- **Sensori scelti una volta sola (dalla 0.19.0).** In *Configura → Sensori* si sceglie quali sensori della casa usare, divisi per tipo: finestre e porte, movimento, temperatura, umidità, potenza, energia, interruttori e prese, telefoni visti dal router. Le preferenze di termostato, stufa, elettrodomestici, luci e impianto li propongono in un menù a tendina, e così le pagine di *Configura*. All'inizio l'elenco contiene i sensori già in uso; un elenco vuoto non limita niente. Togliere un sensore ancora in uso avvisa dicendo dove: se si conferma continua a funzionare dov'è già scelto, ma non viene più proposto altrove. Se un sensore cambia nome in Home Assistant l'elenco lo segue; lo seguono anche le Preferenze impianto, nelle altre preferenze va scelto di nuovo. Restano a scelta libera le luci dei timer, i dispositivi collegati agli elettrodomestici, il prezzo dell'energia e le entità delle schede in plancia (impianto, meteo, auto, videocitofono).
- **Schede caricate quando servono.** Ogni pagina di Home Assistant scarica solo un piccolo caricatore (circa 4 KB). Il codice di una scheda viene scaricato la prima volta che una dashboard la usa. Le schede mantengono i nomi di oggi (per esempio `custom:videocitofono-card`), quindi le dashboard non vanno modificate. Il caricatore registra solo le schede dei moduli accesi; dopo aver acceso o spento un modulo ricarica la pagina (sul tablet, svuota la cache di Fully Kiosk).

## Moduli

| Modulo | Stato | Da dove arriva |
|---|---|---|
| Sistema | ✅ sempre acceso | — |
| Luci | ✅ | `luci-timer` ([guida](docs/moduli/luci.md)) |
| Luci di Natale | ✅ | nuovo, nato qui ([guida](docs/moduli/natale.md)) |
| Elettrodomestici | ✅ | `elettrodomestici` ([guida](docs/moduli/elettrodomestici.md)) |
| Meteo | ✅ | `weather-hubcasale-card` ([guida](docs/moduli/meteo.md)) |
| Energia | ✅ | `consumi-elettrici` ([guida](docs/moduli/energia.md)) |
| Riscaldamento | ✅ stufa e termostato ([guida](docs/moduli/riscaldamento.md)), schede dell'impianto ([guida](docs/moduli/impianto-schede.md)) | `impianto-riscaldamento`, schede di `impianto-riscaldamento-dashboard` |
| Caldaia Micronova | integrazione esterna: resta [Micronova Agua IOT (hubcasale)](https://github.com/hubcasale/home_assistant_micronova_agua_iot_hubcasale), che segue gli aggiornamenti dell'originale; il pannello ne mostra lo stato | `home_assistant_micronova_agua_iot_hubcasale` |
| Schede | ✅ | `ev-charge-flow-card` ([guida](docs/schede/ev-charge-flow-card.md)), `videocitofono-card` ([guida](docs/schede/videocitofono-card.md)) |

La **Leapmotor Mate card** resta un repository a parte ([hubcasale/leapmotor-mate-card](https://github.com/hubcasale/leapmotor-mate-card)): è un fork di un lavoro sotto licenza GPL-3.0 e non può entrare in un pacchetto MIT.

## Installazione

HACS → *Repository personalizzati* → `https://github.com/hubcasale/home-hubcasale` (categoria *Integrazione*) → scarica → riavvia Home Assistant → *Aggiungi integrazione* → **Home Hubcasale**.

Dopo un aggiornamento, sul tablet con Fully Kiosk svuota la cache.

## Passare alle schede di Home Hubcasale

Per ogni scheda che arriva da un vecchio repository (`ev-charge-flow-card`, `videocitofono-card`, le schede di `impianto-riscaldamento-dashboard`):

1. *Impostazioni → Dashboard → ⋮ → Risorse*: togli la risorsa della vecchia scheda. Se era installata da HACS, rimuovila anche da HACS.
2. Nel pannello *Home Hubcasale* accendi il modulo **Schede**.
3. Ricarica la pagina (sul tablet svuota la cache di Fully Kiosk). Le dashboard restano come sono.

Non tenere accese insieme la vecchia risorsa e il modulo: per il Videocitofono la finestra automatica alla suonata deve partire da una parte sola.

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
