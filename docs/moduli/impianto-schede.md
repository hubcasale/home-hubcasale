# Schede dell'impianto (modulo Riscaldamento)

> Queste schede fanno parte del modulo **Riscaldamento** di **[Home Hubcasale](../../README.md)** e arrivano dal repository `impianto-riscaldamento-dashboard`. Si registrano quando il modulo è acceso, quindi non serve nessuna risorsa da aggiungere. Per la stufa e il termostato vedi la [guida del modulo](riscaldamento.md).

Schede Lovelace per un impianto con **accumulo REQ.A CLESS 600 2S**, **caldaia a pellet Micronova (Nobis Polygon)**, **solare termico** e termosifoni. La caldaia è letta dall'integrazione [`aguaiot_hubcasale`](https://github.com/hubcasale/home_assistant_micronova_agua_iot_hubcasale).

| Scheda | Cosa fa |
|---|---|
| `impianto-overview-card` | L'accumulo in sezione con tutte le sonde, le potenze del solare e del riscaldamento, il pannello solare, la caldaia (fiamma, stato, temperature, contatori, pellet nel serbatoio), il termostato e le stanze. Preferenze, finestre «Stato» e «Grafici». |
| `caldaia-schedule-card` | La programmazione settimanale della caldaia: 4 programmi, **vista settimanale a barre**, **avviso di sovrapposizione** e **preset**. |
| `impianto-rooms-card` | Temperatura e umidità delle stanze (anche dentro la scheda dell'impianto). |

Le schede usano i colori del tema di Home Assistant (chiaro e scuro) e si adattano al telefono e al tablet.

| Schermo largo | Telefono |
|---|---|
| ![Accumulo CLESS, tema chiaro](img/screenshot-cless-chiaro.png) | ![Accumulo CLESS sul telefono, tema scuro](img/screenshot-cless-telefono-scuro.png) |

> Le immagini vengono dal banco di prova (`dev/impianto.html?cless=1`) con dati di esempio.

I sensori che le schede leggono (sonde, modello delle docce, pannello solare, AllSky, orizzonte) vengono dai pacchetti YAML (`ha-packages/…`) e dalla centralina ESPHome. Per ora sono nel repository `impianto-riscaldamento-dashboard`; andranno in un repository a parte.

## Il disegno dell'accumulo

Il modello dell'accumulo (510 L, zona alta circa il 45 %) e l'avviso di caldaia spenta stanno in `ha-packages/impianto_cless.yaml`.

- Le sonde portano i nomi dei pozzetti del CLESS: lettera del pozzetto e lato (*sol* solare, *acs* acqua calda, *sx* sinistra/riscaldamento, *dx* destra).
- **A sinistra**, dall'alto: *a-sol* (S3 del regolatore solare) e *a-acs* (la sonda S. BOILER della caldaia, con le docce stimate), ciascuno con il richiamo al suo punto dell'accumulo; *b-sx* e *c-sx* del **lato riscaldamento** (`puffer_left_b` = la sonda della centralina per il consenso della pompa, `puffer_left_c` vuoto: un pozzetto senza entità non compare, con l'entità senza valore mostra il trattino); i termosifoni con la pompa, con la temperatura di mandata sopra il tubo rosso e quella di ritorno sotto il tubo blu (`heating_flow_temp`, `heating_return_temp`, dalla 0.12.5); il riquadro **Minima** con il nome del pozzetto della sonda del consenso (`consent_probe`) con lo stato del blocco: se ci sono le entità della centralina (`consent_below`, `consent_above`, `consent_state`) «ferma sotto 45 °C», «attende 47 °C», «caldaia in carica», «ferma: sanitario», «attende la carica» (caldaia appena ripartita) o «parte subito», altrimenti quello del termostato («parte sopra 40 °C»); arancione quando la pompa aspetta; il riquadro **Energia utile** (`puffer_energy`: i kWh del puffer sopra 40 °C, con la freccia della tendenza; senza l'entità non compare); *d-sol* (S2).
- **A destra**, dall'alto: i pulsanti **Stato** e **Grafici**; le potenze **Solare**, **Riscaldamento** e **Acqua calda** in kW (`solar_power`, `heating_power`, `dhw_power`); quando il solare o i termosifoni sono fermi i loro riquadri mostrano **Solare oggi** e **Riscaldamento oggi** in kWh (`solar_energy_today` = `sensor.solare_termico_energia_giornaliera`, `heating_energy_today` = `sensor.termosifoni_energia_oggi`, helper «Contatore» giornaliero dell'integrale di `sensor.termosifoni_potenza`); quando non c'è un prelievo il riquadro dell'acqua calda mostra invece **Acqua calda oggi**, litri e kWh del giorno (`dhw_litres_today`, `dhw_energy_today`: i contatori giornalieri degli helper «Integrale» di `ha-packages/acqua_calda_consumi.yaml`); *b-dx* e *c-dx* del **lato caldaia** (`coil_integ_out`, `coil_integ_in`: dal 2/12/2026 le sonde PUF.H e PUF.L della caldaia, spostate a destra perché il ritorno freddo dei termosifoni entra a sinistra e faceva ripartire la caldaia); i tubi della caldaia con il flusso quando la sua pompa gira; il pannello solare con la temperatura del collettore, la massima prevista e quella raggiunta oggi.
- Accanto al nome di ogni sonda dell'accumulo una piccola freccia mostra la tendenza: ▲ rossa se sale, ▼ blu se scende (rispetto a 15 minuti prima, almeno mezzo grado; la storia si ricarica ogni 5 minuti), = grigio se è stabile; niente se la storia non è disponibile. Lo stesso segno compare accanto a «Pannello solare», per la temperatura del collettore.
- I richiami di b e c hanno la riga spezzata e i puntini a un quarto della larghezza dell'accumulo, simmetrici rispetto all'asse.
- Il colore dell'acqua segue le temperature delle sonde; le serpentine si animano quando gira la pompa del solare.
- Le **docce** si contano su quattro zone dell'accumulo, una per sonda: di ogni zona conta il calore sopra la temperatura minima (`input_number.boiler_solare_t_minima_zona`), perché sotto la serpentina sanitaria non riesce più a prelevarlo.

## La caldaia

La colonna della caldaia mostra quattro valori (accumulo, set boiler, set acqua, potenza) e i contatori di oggi (`ha-packages/caldaia_contatori.yaml`); fumi, fiamma, pressioni, estrattore, circolatore, accensioni di ieri, allarme e stima del pellet stanno nella finestra **«Altri dati»**. Un allarme in corso resta sempre visibile; dopo un allarme compare il pulsante **«Ripristina»**, che azzera l'allarme e rimette lo stato di prima con uno script.

La figura della caldaia ha **a sinistra il serbatoio del pellet**, riempito fino ai chili rimasti, con i giorni di autonomia, e **a destra il corpo della caldaia** con la fiamma (piccola in accensione, grande in lavoro), l'ultimo cambio di stato, lo stato e la temperatura dell'acqua. Toccando il serbatoio si apre la finestra **«Pellet nel serbatoio»** («Ho versato dei sacchi», «Ho misurato il livello»); serve `ha-packages/caldaia_pellet_serbatoio.yaml`. Il pulsante **«Grafici»** del serbatoio apre lo storico dei chili rimasti, dei caricamenti, delle letture del livello e del consumo per giorno.

Il pulsante **«Programma»** nel titolo apre la programmazione settimanale (`caldaia-schedule-card`) in un popup; `schedule: false` lo toglie.

**Gestione dall'accumulo** (`ha-packages/caldaia_accumulo.yaml`, interruttore `input_boolean.caldaia_accumulo_attivo`): le ripartenze le decide l'accumulo, letto dalla sonda S. BOILER, invece dell'acqua della caldaia. Se la caldaia riparte da sola da ECO STOP o STAND BY con S. BOILER a 55 °C o più e nessuno chiede calore, la partenza si annulla in fase di accensione; si riaccende quando S. BOILER scende sotto 53 °C o quando il riscaldamento chiede calore con l'accumulo sotto la soglia. Non tocca le partenze da spenta (a mano, app) e gli allarmi.

**Avviso di caldaia spenta**: se resta spenta più di 20 minuti (regolabile) senza programma settimanale e con qualcuno in casa arriva un avviso sul telefono; non viene riaccesa da sola.

**Spegnimento con nessuno in casa** (`ha-packages/caldaia_assenza.yaml`): la presenza viene dai telefoni seguiti da iCloud3 **e** dal Wi-Fi di casa; se una delle due fonti non è disponibile non si considera nessuno fuori. Dopo 60 minuti di assenza (regolabili) la caldaia accesa viene fermata, tranne con il termostato che chiede calore, modalità ospiti, gelo (meno di 5 °C fuori) o caldaia già spenta o in allarme. Al rientro si riaccende solo se un programma è attivo in quel momento.

## Vano cenere: avviso di pulizia

Il manuale della Polygon dice di svuotare il **vano compattatori cenere ogni 30 giorni** «a titolo indicativo» e che dipende dalla qualità del pellet e da quanto si usa la caldaia. `ha-packages/caldaia_cenere.yaml` conta i **chili di pellet dall'ultima pulizia** (dalla stima di `caldaia_pellet.yaml`) e li confronta con un limite che scegli (150 kg all'inizio, circa una settimana d'inverno: `input_number.caldaia_cenere_soglia_kg`).

Nella scheda, dentro la caldaia, compare una barra: da 80 % del limite «Cenere: N kg su 150, tra poco da svuotare», al limite «Svuota il vano della cenere». Il pulsante **Fatto** (con conferma) azzera il conteggio; in «Altri dati» c'è il gruppo «Manutenzione: vano cenere» con i chili, il limite e la data dell'ultima pulizia. Al limite arriva anche un avviso al telefono, e un promemoria ogni sera alle 18:30 finché non premi «Fatto». Le entità sono `sensor.caldaia_cenere_kg_dalla_pulizia`, `binary_sensor.caldaia_cenere_da_svuotare`, `input_button.caldaia_cenere_svuotata`, `input_datetime.caldaia_cenere_ultima_pulizia` (gruppo «Pellet» dell'editor, voci «Cenere»). Senza le entità la barra non compare.

## Stima del consumo di pellet

`ha-packages/caldaia_pellet.yaml` stima i chili di pellet bruciati e la scheda li mostra sotto i contatori di oggi (oggi, settimana, mese). È una **stima** da calibrare: la caldaia non comunica i chili. Il modello usa lo stato e la potenza reale:
- **WORK:** consumo interpolato fra i due valori del costruttore (1,63 kg/h al 30 %, 5,6 kg/h al 100 %) in base alla potenza reale (30 % al minimo, 100 % al massimo);
- **STAND BY e STOP:** consumo di mantenimento (0,2 kg/h, ipotesi);
- **ogni accensione** (ingresso in START): 200 g (ipotesi);
- ECO STOP, OFF e WAIT: nessun consumo.

Per tarare: dividi i chili di pellet realmente consumati in un periodo (sacchi aperti e finiti) per la stima dello stesso periodo e inserisci il risultato come fattore di taratura nelle preferenze (blocco «Consumo di pellet», sotto «Taratura»). Entità: `sensor.caldaia_pellet_oggi`, `_settimana`, `_mese` (si azzerano da sole), `sensor.caldaia_pellet_stimato_totale`, `sensor.caldaia_pellet_consumo_istantaneo` (kg/h).

Sui dati dal 2 al 6 ottobre 2026 il modello dà circa 2-6 kg al giorno, con poche ore in lavoro e molte accensioni.

## Termostato, stanze, stufa

**Termostato ambiente** (`thermostat: false | { entry_id, title }`): con un termostato del modulo Riscaldamento la scheda mostra il quadrante con la temperatura, l'obiettivo con + e − e le modalità Programma, Manuale, Timer e Spento.

### Stanze: temperatura e umidità

Accanto al termostato la scheda dell'impianto mostra la scheda **Stanze**: una colonna per ogni stanza (altezza e colore secondo la temperatura, umidità sotto), la linea tratteggiata dell'obiettivo del termostato e, in alto, tre chip: la stanza più calda, la più fredda e quelle con umidità da 70 % in su. Nel layout `split` (tablet, scheda larga almeno 1150 px) il termostato occupa metà riga e le stanze l'altra metà; sotto quella larghezza stanno una sotto l'altra. Sopra ogni colonna una freccia dice la tendenza della stanza: ▲ rossa se sale, ▼ blu se scende rispetto a un'ora prima (almeno 0,2 °C), = grigio se è stabile; niente senza storia (dalla 0.12.5). Un tocco su una colonna apre i **Grafici** sul gruppo *Stanze*, con temperatura (scala a sinistra) e umidità (a destra) di quella stanza; gli altri sensori si accendono dai pulsanti sopra il grafico.

- Colori della temperatura: da 22 °C in su arancione, sotto 19 °C azzurro, in mezzo verde. Umidità: da 60 % gialla, da 70 % rossa, sotto 40 % azzurra.
- Le stanze di partenza sono quelle di casa nostra (sensori `sensor.sensore_<stanza>_temperature` e `..._humidity`); si cambiano dall'editor o con `rooms:`. La scheda compare se almeno uno dei sensori esiste.
- **Obiettivi delle stanze** (dalla 0.23.0): se a una stanza si dà il suo termostato (`climate:`), sulla colonna compare una lineetta con la temperatura da raggiungere e in alto il pulsante **«Obiettivi»**: una riga per stanza con − e +, a passi di quel termostato. Più tocchi di fila sono un comando solo. La linea unica della casa in questo caso non si mostra.
- **Valvole termostatiche** (dalla 0.20.0): a ogni stanza si possono dare una o più entità con l'apertura da 0 a 100 % (per una Sonoff in Zigbee2MQTT `number.<valvola>_heating_valve_position`). Sotto l'umidità compare un termosifone con la percentuale: arancione se passa acqua, grigio se la valvola è chiusa, «–» se non risponde. Con più valvole è la media. Senza valvole la scheda resta com'era.
- Con la configurazione YAML si cambiano le stanze, il titolo o il termostato dell'obiettivo; `rooms: false` la nasconde:

```yaml
type: custom:impianto-overview-card
layout: split
rooms:
  title: Stanze
  target_entity: climate.termostato
  rooms:
    - { id: studio, name: Studio, short: Studio, temperature: sensor.studio_temperatura, humidity: sensor.studio_umidita, valve: [number.valvola_studio_heating_valve_position] }
```

La scheda si può usare anche da sola: `type: custom:impianto-rooms-card` (opzioni `title`, `rooms`, `target_entity`).

**Stufa a pellet** (`stufa: true | { entry_id, title }`): con una stufa del modulo Riscaldamento, accanto alla caldaia compare la sintesi della stufa (stato, modo, potenza, accensione manuale con conferma) e «Scheda completa» la apre in un popup.

**Layout** (`layout: classic | split`): con `split`, su schermo largo (oltre 1150 px) accumulo, caldaia e stufa stanno in tre schede alte uguali e il termostato occupa la striscia in basso; sotto quella larghezza le schede si impilano.

**Editor visivo**: dall'editor della dashboard si scelgono titolo, disposizione, cosa mostrare (`show`: accumulo, caldaia, stufa, termostato, stanze), pulsanti, stanze, colore della scheda (`color`) ed entità dell'impianto (`entities`).

## Preferenze

L'ingranaggio nel titolo della caldaia apre le preferenze, divise in gruppi (dalla 0.9.7):

- **Caldaia** — *Temperature e stagione*: set puffer, set acqua calda (S. BOILER) e stagione. Un avviso compare se il set dell'acqua calda è sopra il set puffer.
- **Quando riparte la caldaia** (con un avviso) — *Soglie di ripartenza (schema 03)*: delta del puffer PRT 87, pedesoglia PRT 88 e delta dell'acqua calda PRT 86, gli stessi del menu tecnico della Polygon (`number.garage_casale_delta_riaccensione_puffer`, `number.garage_casale_pedesoglia_puffer`, `number.garage_casale_delta_acqua_sanitaria`, fork Agua dalla v2.8.0-hubcasale.3). Il riepilogo mostra le soglie già calcolate col set («Riparte a PUF.H 45 °C · PUF.L 40 °C · S. BOILER 45 °C») e un avviso compare se set − delta va sotto la pedesoglia. Ogni modifica scrive nella memoria della caldaia (massimo 20 scritture al giorno).
- **Pompa dei termosifoni** — *Quando può girare la pompa*: le impostazioni della centralina del locale caldaia (entità `…_pompa_…` della centralina): attesa della carica dopo la ripartenza (soglia di b-dx, minuti di circolatore acceso, margine di c-dx sul set), oppure la vecchia attesa del puffer caldo con le sue soglie, arresto durante l'acqua calda e margine prima del set. Compaiono solo le voci che contano con le scelte fatte.
- **Avvisi** — *Avvisi sul telefono*: caldaia rimasta spenta (e dopo quanti minuti) e soglia della cenere (`input_number.caldaia_cenere_soglia_kg`).
- **Termostato** — apre le preferenze del termostato ambiente.
- **Taratura delle stime** — *Stima delle docce*, *Consumo di pellet* e *Collettore solare*.

*Gestione dall'accumulo* e *Spegnimento se nessuno è in casa* non sono più nelle preferenze: con lo schema 03 le ripartenze per l'acqua calda le fa la caldaia (PRT 86) e la casa vuota la gestisce il termostato; i loro pacchetti, se caricati, restano governati dai rispettivi helper.

La scritta **«Quando serve?»** accanto a un blocco o a una voce spiega cosa fa, quando serve e il valore consigliato (niente suggerimenti al passaggio del mouse: pensato per il tablet). Ogni modifica è attiva subito; quelle della caldaia arrivano dopo qualche secondo. Le voci la cui entità non esiste non compaiono. `settings: false` toglie l'ingranaggio.

## Pulsante «Stato»

Apre una finestra con poche righe su cosa sta succedendo: la caldaia (in lavoro, in ECO STOP, in accensione, spenta e perché), il solare, chi è in casa con il conto alla rovescia dello spegnimento per assenza, gli avvisi di allarme o pellet. Con la centralina che dà il consenso alla pompa (`consent_state`) c'è anche la riga dei **termosifoni**: accesi, in attesa perché la caldaia ricarica l'acqua calda o perché il puffer è freddo (con la soglia per ripartire), spenti perché il termostato non chiede calore (`thermo_mode`, attributo `azione_termostato`), pompa in manuale; se lo Shelly della pompa non risponde in rete la riga aggiunge che i blocchi gli arrivano dal filo (dalla 0.12.4), e avvisa se il filo va controllato; e durante la ricarica dell'acqua calda la riga della caldaia dice «sta ricaricando l'acqua calda» invece di «scalda il puffer». Segue gli stati in tempo reale. `summary: false` lo toglie. Logica in `src/summary-logic.ts`.

## Pulsante «Grafici»

Lo storico (dal recorder di Home Assistant, nessuna libreria esterna) a gruppi: *Temperature*; *Puffer* (le sonde dell'accumulo dall'alto in basso, con i nomi dei pozzetti del CLESS: *Puffer a-sol (S3)*, *a-acs (S. BOILER)*, *b-sx (consenso pompa)*, *b-dx (PUF.H)*, *c-sx* se c'è la sonda, *c-dx (PUF.L)*, *d-sol (S2)*); *Caldaia* (acqua, PUF.H e PUF.L con cui lo schema 03 decide ECO STOP e ripartenza, S. BOILER, fumi, potenza); *Riscaldamento* (mandata e ritorno dei termosifoni, `heating_flow_temp` e `heating_return_temp`, b-sx e kW ai termosifoni); *Acqua calda*; *Solare*; *Irraggiamento* e *AllSky*; più un *Confronto libero*. Le serie il cui sensore non esiste non compaiono.

- **Periodo:** 6 ore, 24 ore, 3 o 7 giorni.
- **Sovrapporre:** ogni serie si accende e si spegne; «Confronta con il periodo prima» disegna in tratteggio lo stesso intervallo precedente; «Confronta le forme (0–100 %)» riporta ogni serie al proprio minimo-massimo.
- **Leggere i valori:** il cursore mostra i valori di tutte le serie; sotto, valore, minimo, media e massimo.
- **Stato della caldaia:** una fascia colorata sotto il grafico (in lavoro, accensione, ECO STOP, spenta).
- **Acqua calda:** la calda verso le utenze, la fredda dalla rete e la sonda S. BOILER; la fascia sotto il grafico segna i **prelievi** (`dhw_draw`). Sotto, il riepilogo del periodo: numero di prelievi, minuti in tutto, il più lungo, una colonna per giorno e gli ultimi prelievi con durata e calo della fredda (`dhw_drop`). La durata è indicativa. Con `ha-packages/acqua_calda_consumi.yaml` (portata dal flussimetro della casa, contata solo durante il prelievo, e potenza = L/min × 0,06978 × (miscelata − fredda)) compaiono anche la potenza (`dhw_power`) e, per prelievo, per giorno e per periodo, i **litri** e i **kWh** stimati (`dhw_flow`).

`charts: false` lo toglie. Logica in `src/charts-logic.ts`, disegno in `src/charts-dialog.ts`.

## Pannello solare e previsioni

- **Temperatura del collettore:** la sonda S1 del regolatore solare, letta in VBus dalla centralina (`sensor.solare_collettore`).
- **Massima prevista del giorno** e **massima raggiunta oggi** (`ha-packages/solare_pannello.yaml`): previsione oraria di `weather.casale`, posizione del sole, inclinazione e orientamento dei collettori, modello del collettore (`input_number.solare_termico_k` e `_tau`, nelle preferenze) e, nelle prime ore, l'irraggiamento misurato. La massima prevista non scende mai sotto quella già raggiunta.
- **Potenza solare:** per ora stimata dal meteo (`ha-packages/solare_termico.yaml`); passerà al conteggio del calore del regolatore.

## AllSky: copertura nuvolosa e irraggiamento dalla foto

`ha-packages/solare_allsky.yaml` e la cartella `allsky/` (`allsky_clouds.py`, `allsky_config.json`, `obst_mask.png`, `solpos.py`, da copiare in `/config/allsky/`). Ogni 3 minuti di giorno lo script scarica l'ultima immagine dal web server dell'allsky (`image_url` in `allsky_config.json`), esclude con una maschera gli ostacoli fissi (edifici, alberi, antenne), classifica il cielo in **sereno / velato / coperto** dal colore e guarda il **disco del sole e l'alone** intorno, da cui stima la trasmissione dell'irraggiamento rispetto al cielo sereno. Gira come processo separato (`command_line`, con le coordinate di `zone.home`) e non da' nessun valore di notte, con il sole sotto gli 8 gradi o con la foto vecchia di piu' di 15 minuti.

Sensori: `sensor.allsky_analisi` (stato e attributi), `sensor.allsky_copertura_equivalente` (%), `binary_sensor.allsky_sole_libero`, `sensor.allsky_irraggiamento_stimato` (W/m², orizzontale) e `sensor.irraggiamento_stazione_corretto`.

**Taratura (12/10/2026):** geometria dell'obiettivo (centro 999, 750, raggio 665 px su 2000 px, rotazione 14°) verificata sul sole in foto serene; sulle 399 foto di 8 giorni il modello spiega il 62 % della variabilita' del rapporto irraggiamento reale / cielo sereno (convalida un-giorno-alla-volta, errore tipico 0,11). La stazione (BH1750 lux / 120) legge circa il 54 % dell'irraggiamento osservato dal satellite: `input_number.solare_fattore_stazione` (1,6) la porta a W/m² realistici nei sensori «corretto» e «stimato»; il sensore originale, che alimenta il modello del collettore e l'irrigazione, non e' stato toccato.

## Orizzonte reale: dove il terreno nasconde il sole

`ha-packages/solare_orizzonte.yaml` e `allsky/horizon_profile.json`. Dalla maschera degli ostacoli dell'allsky si ricava, ogni 3 gradi di azimut, l'elevazione minima con cielo libero (nord, est e ovest-nord-ovest quasi piatti; nel quadrante sud-ovest, 210-250 gradi, il terreno sale a 7-11 gradi). Con il percorso del sole risulta che in autunno e in inverno il sole sparisce 25-60 minuti prima del tramonto astronomico (14/10: 18:20 contro 17:55; 15/02: 17:30 contro 16:30), proprio quando il collettore a ovest rende di piu'.

Sensori: `sensor.sole_orizzonte_profilo` (attributo `profilo`), `sensor.sole_elevazione_orizzonte` (terreno nella direzione del sole) e `binary_sensor.sole_sopra_l_orizzonte`. Interruttore `input_boolean.solare_orizzonte_attivo`: acceso, la **massima prevista del pannello** (`solare_pannello.yaml`) toglie il contributo diretto nelle ore in cui il sole e' dietro il terreno (resta il diffuso) e compaiono `sensor.open_meteo_energia_prevista_oggi_con_orizzonte` e `..._domani_con_orizzonte` (kWh/m²), che sottraggono alla previsione di Open-Meteo la quota diretta (direct/shortwave) di quelle ore. A meta' ottobre l'effetto e' circa -4 % sull'energia del giorno; sulla temperatura massima non cambia perche' il massimo e' a mezzogiorno.

Nella finestra **Stato** la scheda spiega anche il sole: dietro le colline, libero con cielo molto nuvoloso (il collettore lavora a luce diretta anche se la temperatura esterna cala), libero con poche nuvole, coperto (solo luce diffusa) o coperto da una sola nuvola con cielo quasi sereno.

## `impianto-overview-card`

```yaml
type: custom:impianto-overview-card
title: Impianto            # facoltativo
layout: split              # facoltativo: classic | split
```

Le entità di partenza si cambiano dall'editor («Entità dell'impianto») o con `entities:` nello YAML. Le principali:

| Chiave | Entità di partenza | Da dove viene |
|---|---|---|
| `cless_mode` | `input_boolean.impianto_modo_cless` | `impianto_cless.yaml` |
| `boiler_top`, `boiler_bottom` | `sensor.boiler_solare_alto_stimato`, `sensor.boiler_solare_basso_stimato` | `boiler_solare.yaml` (dalle sonde S3 e S2 del regolatore solare) |
| `puffer`, `puffer_effective` | `sensor.casale_temperatura_boiler`, `sensor.puffer_temperatura_effettiva` | integrazione, `puffer_effettiva.yaml` |
| `coil_integ_out`, `coil_integ_in` | `sensor.garage_casale_temperatura_puffer_alta`, `…_bassa` | pozzetti b-dx e c-dx: PUF.H e PUF.L della caldaia (dal 2/12/2026) |
| `puffer_left_b`, `puffer_left_c` | `sensor.locale_caldaia_solare_termico_puffer_minima_riscaldamento`, vuoto | pozzetto b-sx: sonda della centralina (consenso pompa); c-sx libero |
| `consent_probe` | `sensor.locale_caldaia_solare_termico_puffer_minima_riscaldamento` | sonda del consenso della pompa, mostrata nel riquadro «Minima» |
| `consent_below` / `consent_above` | `number.locale_caldaia_centralina_caldaia_pompa_blocco_sotto` / `…_libera_sopra` | soglie del blocco del puffer della centralina, riquadro «Minima» |
| `consent_state` | `sensor.locale_caldaia_centralina_caldaia_consenso_pompa_stato` | stato del consenso della pompa (bloccata, libera, caldaia in carica, sanitario) |
| `puffer_energy` | `sensor.puffer_energia_utile` | calore utile nel puffer (kWh sopra 40 °C), riquadro sotto «Minima» |
| `heating_pump_power` | `sensor.pompa_riscaldamento_potenza` | watt assorbiti dalla pompa dei termosifoni: scritti sopra il suo disegno; sotto 3 W la pompa è disegnata ferma anche se il termostato chiama |
| `solar_power`, `heating_power` | `sensor.solare_termico_potenza`, `sensor.termosifoni_potenza` | `solare_termico.yaml`; potenza dei termosifoni |
| `heating_flow_temp`, `heating_return_temp` | `sensor.locale_caldaia_centralina_caldaia_termosifoni_mandata`, `…_ritorno` | sonde della centralina sui tubi dei termosifoni (grafico *Riscaldamento*) |
| `collector_temp`, `collector_pump` | `sensor.solare_collettore`, `binary_sensor.caldaia_pompa_collettore_attiva` | centralina, `pompa_solare.yaml` |
| `stove_state`, `stove_water`, `smoke`, `flame`, `power`, `water_pressure`, `brazier_pressure`, `extractor`, `pump`, `alarm` | `sensor.casale_*` | integrazione `aguaiot_hubcasale` |
| `set_boiler`, `set_water` | `number.casale_setpoint_boiler`, `climate.casale_acqua` | integrazione |
| `set_puffer` | `number.garage_casale_setpoint_puffer` | set del puffer (schema 03): quando c'è, la scheda della caldaia mostra «Set puffer» al posto di «Set acqua», le Preferenze lo regolano al posto della temperatura dell'acqua della caldaia e il riepilogo «Stato» parla di puffer (ECO STOP quando c-dx, la sonda PUF.L della caldaia, arriva al set; ripartenza quando b-dx (PUF.H) scende al set meno il delta di `puffer_restart_delta` (10 °C se manca), quando c-dx scende a `puffer_low_threshold` o quando S. BOILER scende al set boiler meno `boiler_restart_delta` (5 °C se manca)) |
| `puffer_restart_delta` | `sensor.garage_casale_delta_riaccensione_puffer` | delta di b-dx (sonda PUF.H della caldaia) letto dalla caldaia (parametro installatore PRT 87 «Delta acc. h2o tecnica», EEPROM 32924, fork Agua dalla v2.8.0-hubcasale.2; le versioni precedenti leggevano 33154, il delta del Comfort Clima che lo schema 03 ignora): il riepilogo «Stato» lo usa per dire a che temperatura riparte; senza, resta 10 °C |
| `puffer_low_threshold` | `sensor.garage_casale_pedesoglia_puffer` | soglia fissa di c-dx (sonda PUF.L della caldaia; PRT 88 «Pedesoglia h2o tecnica», EEPROM 32926, fork Agua dalla v2.8.0-hubcasale.2): la caldaia riparte anche quando c-dx scende a questa temperatura; senza, il riepilogo non la nomina |
| `boiler_restart_delta` | `number.garage_casale_delta_acqua_sanitaria` | delta di S. BOILER (PRT 86 «Delta acc. h2o sani»): la caldaia riparte per l'acqua calda quando S. BOILER scende al set boiler meno questo valore; senza, il riepilogo usa 5 °C |
| `curve_switch`, `curve_calc`, `curve_min`, `curve_mean`, `curve_wind` | `input_boolean.riscaldamento_curva_climatica_del_puffer`, `sensor.riscaldamento_temperatura_di_calcolo`, minima/media/vento delle 24 ore della stazione | curva climatica del set puffer (automazione di HA, facoltativa): con l'interruttore la casella «Set puffer» si tocca e apre la finestra della curva; accesa, la casella lo dice e lo «Stato» ha una riga in più |
| `starts_today`, `starts_yesterday`, `standby_today`, `work_hours_today`, `request_heating` | `sensor.caldaia_*`, `binary_sensor.caldaia_richiesta_riscaldamento` | `caldaia_contatori.yaml` |

Opzioni: `settings`, `summary`, `charts`, `schedule`, `thermostat`, `stufa`, `rooms`, `show`, `color` (vedi sopra).

## `caldaia-schedule-card`

```yaml
type: custom:caldaia-schedule-card
title: Programmazione caldaia     # facoltativo
prefix: casale                    # prefisso delle entità dell'integrazione
hide: [weekly]                    # facoltativo: nasconde "weekly" e/o "presets"
```

Usa le entità create dall'integrazione, per ogni programma N da 1 a 4:
`time.casale_crono_pN_accensione`, `time.casale_crono_pN_spegnimento`,
`number.casale_crono_pN_setpoint_boiler`, `number.casale_crono_pN_setpoint_acqua`,
`switch.casale_crono_pN_<giorno>` (lunedi … domenica) e l'interruttore generale
`switch.casale_cronotermostato_settimanale`.

- **Orari a passi di 10 minuti** (come la caldaia). Spegnimento `00:00` = fino a mezzanotte.
- **Sovrapposizioni**: se due programmi attivi si incrociano nello stesso giorno compare un avviso in alto e la
  fascia è tratteggiata in rosso nella vista settimanale. Fasce che si toccano soltanto non contano; un programma
  che scavalca la mezzanotte occupa anche il giorno dopo.
- **Vista settimanale**: una riga per giorno, con la linea dell'ora attuale.
- Le modifiche sono scritte subito. I campi si attenuano finché la caldaia non conferma (passa dal cloud, può
  servire qualche minuto).

### Preset

Quattro preset predefiniti: *Settimana tipo*, *Feriale*, *Weekend*, *Vacanza*. Toccando un preset la scheda
mostra **che cosa cambierebbe** e chiede conferma; applica solo le differenze. Si possono sostituire:

```yaml
presets:
  - name: Mattina e sera
    icon: mdi:weather-sunset
    description: Dalle 5:30 alle 8 e dalle 17 alle 22:30
    crono: true                 # true/false = attiva/disattiva il cronotermostato; assente = non toccarlo
    programs:
      "1": { on: "05:30", off: "08:00", days: [lun, mar, mer, gio, ven, sab, dom], set_boiler: 45, set_water: 65 }
      "2": { on: "17:00", off: "22:30", days: [lun, mar, mer, gio, ven, sab, dom] }
      "3": null                 # null (o days: []) = programma disattivato
      # "4" non elencato = resta com'è
```

I giorni si scrivono in italiano o inglese, corti o lunghi (`lun`, `mon`, `lunedì`…).

#### Salvare i propri preset

Il pulsante **Salva…** accanto ai preset salva la programmazione attuale (orari, giorni e set di temperatura dei quattro programmi, più lo stato del cronotermostato): scegli quale preset sostituire (anche quelli predefiniti) oppure dai un nome a un preset nuovo. Prima di salvare vedi le righe che verranno memorizzate. I preset salvati compaiono insieme agli altri; per quelli predefiniti sostituiti c'è «Ripristina», per quelli nuovi «Elimina». Si salvano nei dati utente di Home Assistant (`frontend/set_user_data`, chiave `impianto_riscaldamento_presets`), quindi restano dopo gli aggiornamenti e valgono su tutti i dispositivi dello stesso utente. Con `presets:` nella configurazione si sostituiscono i predefiniti, e quelli salvati vengono sopra.

## Cose da sapere / limiti

- La scrittura dei **giorni** e degli **orari** della programmazione passa dalla caldaia: va provata sulla propria (conviene su un programma libero, con il cronotermostato spento).
- Le **docce** sono una stima: dipendono dalla temperatura minima delle zone e dal volume dell'accumulo.

## Sviluppo

Il codice è in `src/cards/impianto/` e le prove sono in `test/impianto-*.test.ts`. Dopo `npm run build:dev`, la pagina `dev/impianto.html` è il banco di prova con dati finti. Parametri utili: `?cless=1`, `?stufa=1`, `?stanze=1`, `?tema=chiaro`, `?impostazioni=1&blocco=<id>`.
