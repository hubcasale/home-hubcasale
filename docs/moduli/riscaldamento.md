# Modulo Riscaldamento (Impianto riscaldamento)

> Questo modulo fa parte di **[Home Hubcasale](../../README.md)** e arriva dall'integrazione `impianto_riscaldamento` (repository `impianto-riscaldamento`). Il modulo comprende anche le schede dell'impianto (accumulo CLESS e caldaia, programmazione della caldaia, stanze): vedi la [guida delle schede](impianto-schede.md).

Un'unica integrazione per Home Assistant che raccoglie le parti "intelligenti" dell'impianto di riscaldamento di casa:

- **Stufa a pellet**: dice in che stato è guardando la potenza assorbita da una presa smart, con programma settimanale, timer, accensione e spegnimento dall'interruttore della stufa, grafici e notifiche.
- **Termostato riscaldamento**: comanda un termostato ambiente esistente (`climate.*`) con modalità manuale, timer, programma settimanale con temperature, antigelo e casa vuota, annunci vocali.

Ognuna ha la **sua scheda Lovelace** (`custom:stufa-pellet-card` e `custom:termostato-card`) e le **sue preferenze**, modificabili dalla scheda o dal menu *Configura*. Si possono aggiungere più voci dello stesso tipo (due stufe, due termostati).

Nasce dall'unione dei due repository `stufa-pellet-monitor` e `termostato-riscaldamento` (ora archiviati). Il codice è lo stesso: cambia il contenitore, e con la migrazione automatica nulla va perso (impostazioni, programmi, nomi delle entità, storico).

La scheda panoramica dell'impianto (boiler, caldaia, stufa e termostato in un'unica scheda) sta in [impianto-riscaldamento-dashboard](https://github.com/hubcasale/impianto-riscaldamento-dashboard) e usa le due schede di questa integrazione.

## Accensione

1. Nel pannello *Home Hubcasale* accendi il modulo **Riscaldamento**.
2. In *Impostazioni → Dispositivi e servizi → Home Hubcasale* aggiungi quello che ti serve:
   - **Aggiungi stufa a pellet**: sensore di potenza (obbligatorio, in W), interruttore di accensione della stufa (facoltativo; programma, timer e pulsante agiscono su questo), interruttore della presa (facoltativo, solo stato), contatore di energia (facoltativo);
   - **Aggiungi termostato**: il termostato (obbligatorio), un sensore di temperatura, l'entità «casa vuota» e quella degli ospiti (facoltativi).
3. Le entità collegate si cambiano con **Riconfigura** della stufa o del termostato. Le preferenze (soglie, tempi, antigelo, annunci, puffer) si cambiano dalla scheda e valgono subito.

### Arrivando da Impianto riscaldamento

Prima fai un backup di Home Assistant e scegli un momento tranquillo, lontano da un cambio di fascia della stufa o del termostato. Poi accendi il modulo **Riscaldamento** lasciando installata la vecchia integrazione: alla prima accensione Home Hubcasale **trasloca** tutto da solo.

- Ogni voce (stufa, termostato) viene disattivata dopo aver salvato programmi e timer. Diventa una sotto-voce di Home Hubcasale con **lo stesso id**, quindi restano validi gli `entry_id` scritti nelle schede e negli script.
- Passano a Home Hubcasale anche le entità collegate, le preferenze e i programmi.
- Le entità mantengono gli stessi `entity_id` e unique_id, quindi storico e dashboard restano come sono.
- I dispositivi mantengono gli stessi nomi e le stesse aree.
- Servizi e comandi delle schede mantengono gli stessi nomi: `impianto_riscaldamento.avvia_timer`/`annulla_timer`, `stufa_pellet/…`, `termostato_riscaldamento/…`.

Una notifica conferma il trasloco. Per finire:

1. **riavvia Home Assistant**;
2. elimina le voci di *Impianto riscaldamento*, che sono disattivate e vuote;
3. rimuovi *Impianto riscaldamento* da HACS;
4. sul tablet svuota la cache di Fully Kiosk.

## Stufa a pellet

### Come riconosce lo stato

| Stato | Quando |
|---|---|
| **Spenta** | potenza sotto la soglia (predefinita 5 W) |
| **Accensione** | potenza oltre la soglia dell'accenditore (predefinita 250 W) |
| **Spegnimento** | potenza nella fascia della ventola in raffreddamento (predefinita 126–129 W) e, se attivo, interruttore della stufa spento |
| **In funzione** | tutto il resto |
| **Non disponibile** | il sensore di potenza non risponde |

Un nuovo stato deve durare qualche secondo (conferma) prima di essere accettato, così i picchi non fanno rimbalzare lo stato.

### Che cosa crea

Un dispositivo «Stufa a pellet» con `sensor.stufa_a_pellet_stato` (spenta / accensione / accesa / spegnimento / non_disponibile), accensioni e ore in funzione di oggi, ultima accensione e ultimo spegnimento, energia di oggi (se c'è un contatore), `binary_sensor` in funzione e azioni bloccate. `sensor.stufa_a_pellet_livello_di_potenza` (P1, P2 o P3) e `sensor.stufa_a_pellet_ventilatore` (percentuale, 0 = minimo, 100 = massimo), **stimati dalla potenza assorbita** (vedi sotto). Con l'interruttore della stufa anche il modo (programma / manuale / fuori_programma / timer), il prossimo evento e `switch.stufa_a_pellet_programmazione`.

### Livello P1-P3 e ventilatore (stima)

Con la stufa in funzione normale la scheda mostra, a destra della potenza, un semicerchio con i tre livelli (quello stimato è colorato, con la sigla P1-P3 al centro) e una ventolina che gira più in fretta quanto più alto è il ventilatore, con la percentuale accanto (per esempio «P2» e «40 %»). Non viene dalla stufa (non comunica i suoi livelli) ma dalla **potenza della presa**: si prende la mediana degli ultimi 2 minuti (il picco di pulizia del crogiolo, ogni 20 minuti, non conta) e la si colloca nell'intervallo di potenza di ogni livello, fra ventilatore al minimo (0 %) e al massimo (100 %). La stima compare dopo 45 secondi di funzionamento normale e segue un cambio con circa 1 minuto di ritardo, perché prima la stufa si sta assestando.

I sei valori sono nelle preferenze («Livelli P1-P3 e ventilatore»). Quelli predefiniti sono misurati su una stufa Edilkamin:

| | ventilatore al minimo | ventilatore al massimo |
|---|---|---|
| P1 | 57 W | 76 W |
| P2 | 67 W | 104 W |
| P3 | 106 W | 145 W |

Il massimo di P1 e di P3 è alzato di qualche watt rispetto alla misura (72 e 141 W), perché col tempo la potenza al massimo sale (72-75 W a P1, fino a 143-151 W a P3). Dove due intervalli si sovrappongono (P1 col ventilatore alto e P2 col ventilatore basso, circa 66-77 W) la stufa non permette di distinguerli: la scheda mostra entrambi («P1/P2», con i due tratti colorati), il sensore del livello vale «P1/P2» e la percentuale del ventilatore manca (sensore non disponibile) finché la potenza non esce da quella fascia. Per i vostri valori: mettete la stufa su ogni livello, con il ventilatore al minimo e poi al massimo, aspettate 3 minuti e leggete la potenza stabile.

### La scheda

```yaml
type: custom:stufa-pellet-card
# facoltativi
title: Stufa a pellet
entry_id: ...   # solo se hai più stufe
compact: true   # versione compatta, per metterla accanto ad altre schede
```

Pulsanti: **Stato**, **Grafici** (potenza con le soglie, 6 e 24 ore, 3 e 7 giorni), **Programma** (più fasce al giorno con vista della settimana), **Timer**, interruttore acceso/spento e **ingranaggio** con sensori, soglie, comportamento, notifiche e colore delle ceramiche (il pulsante *Suggerisci le soglie dallo storico* le ricava dagli ultimi 14 giorni).

La fascia agisce **solo ai cambi**: alle ore indicate accende o spegne l'interruttore, poi non insiste; se accendi o spegni a mano il programma riprende alla fascia successiva.

## Termostato riscaldamento

- **Manuale**: scegli l'obiettivo con + e −, il termostato lo mantiene.
- **Timer**: scalda alla temperatura scelta per un tempo, poi torna al programma (se attivo) o all'antigelo.
- **Programma settimanale**: più fasce al giorno, ognuna con giorni, inizio, fine e **temperatura**; fuori fascia va all'antigelo. Dove due fasce si sovrappongono vale la temperatura più alta.
- **Spento**: nessun programma, il termostato resta all'antigelo (o si spegne, a scelta).

Con la **casa vuota** il termostato va all'antigelo dopo il tempo scelto e il programma non lo scalda; al rientro il programma riprende. Si può sempre scaldare a mano, anche a casa vuota.

**Programma della caldaia.** Se la caldaia ha un suo programma settimanale (per esempio il cronotermostato della Polygon), a fine fascia la spegne anche con il timer ancora in corso. Nelle preferenze, blocco *Programma della caldaia*, puoi far **sospendere** quel programma finché dura il timer: all'avvio spegne il suo interruttore (e, se indichi la caldaia e questa è spenta con la stanza sotto la temperatura del timer, la accende), a fine timer o se lo annulli lo riaccende e, se la caldaia l'aveva accesa il timer, la **spegne di nuovo** (riattivare il programma fuori fascia non la fermerebbe e in standby ripartirebbe da sola quando il puffer si raffredda; si può togliere con *A fine timer spegni la caldaia*, e una caldaia già accesa prima del timer non viene mai spenta). Lo riaccende solo se l'ha sospeso lui, e se l'interruttore non risponde riprova finché non risponde; il ricordo di averlo sospeso sopravvive a un riavvio di Home Assistant. È spento finché non scegli l'interruttore.

**Riscaldamento e puffer.** Con *Parte solo col puffer caldo* il termostato viene spento quando la sonda del puffer scende sotto la temperatura minima e riacceso quando supera minima più isteresi, così la pompa dei radiatori non fa girare acqua fredda. Se indichi anche la **sonda acqua della caldaia** (e, consigliato, il suo **stato**), mentre la caldaia carica il puffer (acqua almeno alla temperatura scelta, 50 °C di partenza, e stato «LAVORO») la pompa che sta girando **non viene fermata**: durante la carica la sonda del puffer oscilla attorno alla soglia ma il calore sta arrivando. Un blocco già in corso aspetta comunque minima più isteresi; con la caldaia in ECO STOP e l'acqua ancora calda il blocco funziona come sempre.

Se invece il blocco del puffer lo fa **un altro dispositivo** (per esempio la centralina del locale caldaia, che ferma la pompa da sola), lascia spento *Parte solo col puffer caldo* e indica in **Pompa bloccata da un altro dispositivo** il suo interruttore o sensore (acceso = pompa bloccata). Il termostato non viene toccato: quando chiede calore ma la pompa è bloccata, la scheda mostra «Attende il puffer» al posto di «Sta scaldando» e il sensore *in attesa del puffer* si accende. In questo caso le preferenze nascondono *Sonda del puffer*, *Temperatura minima del puffer* e *Isteresi* (che non comandano niente) e mostrano, in sola lettura, le soglie del dispositivo. Le trovano dal nome dell'entità: accanto a `switch.<nome>_pompa_bloccata` cercano `number.<nome>_pompa_blocco_sotto`, `number.<nome>_pompa_libera_sopra` e `sensor.<nome>_pompa_soglie`; con un altro nome la riga dice solo che il blocco lo fa un altro dispositivo.

Le azioni partono **solo ai cambi**; fra un cambio e l'altro il termostato resta libero di essere cambiato a mano.

### Che cosa crea

Un dispositivo «Termostato riscaldamento» con il sensore della modalità (programma / fuori_programma / manuale / timer / spento) e i suoi attributi, il prossimo evento, `switch` programmazione e `binary_sensor` «sta scaldando» e «casa vuota».

### La scheda

```yaml
type: custom:termostato-card
# facoltativi
title: Termostato ambiente
entry_id: ...   # solo se hai più termostati
embedded: true  # senza cornice, per metterla dentro un'altra scheda
```

Quadrante con l'ago, + e −, modalità Programma / Manuale / Timer / Spento, programma settimanale e preferenze in sei blocchi (Temperature, Timer, Casa vuota, Annunci vocali, Programma della caldaia, Collegamenti), ciascuno con la sua spiegazione. Con un servizio `notify.*` (per esempio `notify.alexa_media`) annuncia a voce inizio e fine del timer, i cambi del programma, la casa vuota e il rientro.

Le schede sono pensate per il tocco (tablet): nessun suggerimento al passaggio del mouse, pulsanti da almeno 44 px.

### Servizi (script, automazioni, Assist)

Il timer del termostato si usa anche fuori dalla scheda, con la stessa logica: tetto della durata e limiti di temperatura delle preferenze, annuncio vocale, ritorno al programma o all'antigelo.

| Servizio | Campi | Risposta |
|---|---|---|
| `impianto_riscaldamento.avvia_timer` | `minuti` (0 annulla), `temperatura` facoltativa, `entry_id` solo con più termostati | `timer_fino_a`, `temperatura`, `modalita` |
| `impianto_riscaldamento.annulla_timer` | `entry_id` facoltativo | come sopra |

Per Assist basta uno script esposto che chiama il servizio e restituisce una frase pronta:

```yaml
script:
  riscaldamento_a_tempo:
    alias: Riscaldamento a tempo
    description: Accende il riscaldamento per un certo tempo (massimo 6 ore). Con minuti 0 spegne il timer.
    fields:
      minuti:
        description: Durata in minuti (2 ore = 120)
        required: true
        selector: {number: {min: 0, max: 360}}
    sequence:
      - action: impianto_riscaldamento.avvia_timer
        data: {minuti: "{{ minuti | int }}"}
        response_variable: esito
      - variables:
          risposta:
            messaggio: >-
              {% if esito.timer_fino_a %}Riscaldamento acceso a {{ esito.temperatura }} gradi fino alle
              {{ (esito.timer_fino_a | as_datetime | as_local).strftime('%H:%M') }}.{% else %}Timer spento.{% endif %}
      - stop: fatto
        response_variable: risposta
```

## Sviluppo

Il codice del modulo è in `custom_components/home_hubcasale/modules/riscaldamento/`:
- `stufa/` e `termostato/`: il codice di prima;
- `part.py`: fa vedere ogni sotto-voce ai controllori come la vecchia voce;
- `flow.py`: le sotto-voci.

Le schede sono in `src/cards/stufa/` e `src/cards/termostato/`. Le prove sono `tests/test_riscaldamento_*.py`, `tests/ha/test_riscaldamento_*.py` (trasloco compreso) e `test/stufa-*.test.ts`, `test/termostato-*.test.ts`. Le pagine `dev/stufa.html` e `dev/termostato.html`, dopo `npm run build:dev`, mostrano le schede con dati finti.
