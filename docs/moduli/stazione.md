# Modulo Stazione meteo

> Questo modulo fa parte di **[Home Hubcasale](../../README.md)**. È nato qui, non arriva da un'altra integrazione.

Raccoglie in un posto solo le **preferenze della centralina dati meteo** (SQM, vento, pubblicazione dei dati), che prima erano numeri scritti dentro i flussi di Node-RED. Ogni preferenza è un'entità `number` o `switch`: i flussi di Node-RED e le automazioni la leggono da Home Assistant, e si cambia dalla scheda o dalle entità.

## Preferenze

| Gruppo | Preferenza | Partenza |
|---|---|---|
| SQM | Correzione SQM (mag, da -5 a 5) | 0 |
| SQM | Limite massimo (acceso/spento) e suo valore | spento, 21,6 |
| SQM | Letture nella media | 20 |
| SQM | Soglia giorno / notte (mag/arcsec²) | 17,30 |
| Vento | Anemometro: km/h per volt | 21,6 |
| Vento | Soglia di calma (km/h) | 0,2 |
| Vento | Banderuola: direzione a 0 V (°) | 251 |
| Vento | Finestra della media (min) | 5 |
| Vento | Direzione ferma sotto (km/h) | 1 |
| Pubblicazione | Weather Underground, Weathercloud (acceso/spento) | acceso |
| Pubblicazione | Altitudine della stazione (m) | 579 |

I valori fuori dai limiti vengono portati nei limiti; quelli non validi vengono scartati.

## Cupola: riscaldatore e ventola

Dalla 0.12.3 la scheda e il pop-up mostrano anche il gruppo **Cupola: riscaldatore e ventola**. I valori non stanno in Home Hubcasale ma **nell'ESP32 della stazione** (così la regola funziona anche con Raspberry e Home Assistant spenti): le modifiche valgono subito, senza «Salva».

- **Modalità**: Automatico (decide l'ESP32), indi-allsky (come prima), Manuale, Spento.
- **Regola automatica**: margine interno = temperatura esterna − punto di rugiada della cupola; margine esterno = temperatura esterna − punto di rugiada esterno − offset di irraggiamento. Conta il più basso (di notte): sotto la soglia il riscaldatore parte alla potenza minima e sale fino alla massima nella banda di regolazione. La ventola gira con il riscaldatore acceso e 2 minuti dopo.
- **Di giorno** (luce sopra la soglia «luce notte», 100 lx): il vetro è scaldato dal sole, quindi il margine è l'aria della cupola − punto di rugiada interno − «scarto del vetro» (3 °C). In questo modo a mezzogiorno il riscaldatore non lavora a vuoto; la regola di notte non cambia. Il margine usato è in «Cupola margine regolazione» e la potenza che sta erogando in «Cupola potenza attuale» (la voce «Riscaldatore Cupola potenza» è invece la potenza impostata a mano, che in Automatico non conta).
- **Parametri**: soglia (4 °C), banda (4 °C), offset di irraggiamento (2 °C, vale solo con luce sotto 100 lx, cioè di notte), scarto del vetro (3 °C, di giorno), potenza minima (10 %) e massima (100 %), velocità della ventola, temperatura massima di sicurezza (40 °C).
- Richiede il firmware della stazione con la modalità automatica; senza, il gruppo avvisa che mancano le entità.

## Accensione

Nel pannello *Home Hubcasale* accendi il modulo **Stazione meteo**, poi ricarica la pagina. Aggiungi alla dashboard una scheda manuale:

```yaml
type: custom:stazione-meteo-card
# facoltativo
title: Stazione meteo
```

## Dalla scheda meteo

Con il modulo acceso, la scheda `custom:weather-hubcasale-card` mostra un **ingranaggio** accanto al titolo: apre le stesse preferenze in un pop-up.

## Node-RED

Le entità si chiamano `Stazione meteo <preferenza>`, per esempio `Stazione meteo Anemometro: km/h per volt`. Un nodo funzione le trova dal nome leggendo `global.get('homeassistant').homeAssistant.states` (serve `enableGlobalContextStore` nel nodo del server Home Assistant) e, se non ci sono, usa i valori di partenza.
