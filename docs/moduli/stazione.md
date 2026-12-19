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
