# Modulo Luci di Natale

> Questo modulo fa parte di **[Home Hubcasale](../../README.md)**. È nato qui, non arriva da un'altra integrazione.

Accende e spegne da solo le **luci di Natale** (albero, presepe, balcone…) negli orari che scegli, **con orari diversi per le luci di dentro casa e per quelle di fuori**, **solo nei giorni delle feste**: dal primo all'ultimo giorno del periodo, tutti gli anni, senza automazioni da riscrivere a dicembre e da disattivare a gennaio. Ha una **scheda Lovelace per il tablet** (pulsanti grandi, niente hover) da cui si scelgono luci, periodo e orari.

## Come funziona

- Le luci sono divise in due **zone**: **Dentro casa** (albero, presepe…) e **Fuori** (giardino, balcone, facciata). Ogni zona ha le **sue luci e i suoi orari**: per esempio dentro dalle 17:00 alle 23:30, fuori dal tramonto alle 22:00. Una luce sta in una zona sola.
- Scegli le **luci e le prese** di ogni zona: entità `light`, `switch` o `input_boolean` (fino a 30 per zona).
- Il **periodo** è uno solo, per tutte e due le zone: primo e ultimo giorno, compresi. Può scavalcare Capodanno (per esempio dall'8 dicembre al 6 gennaio) e si ripete ogni anno. Anche il **programma attivo/spento** vale per tutte e due.
- Scegli per ogni zona uno o più **orari** (fino a 8). Ognuno ha un'accensione, uno spegnimento e i giorni della settimana in cui vale:
  - un'**ora** precisa (`17:00`);
  - il **tramonto** o l'**alba**, con uno scostamento fino a 4 ore (30 minuti prima del tramonto, 15 minuti dopo l'alba);
  - se lo spegnimento viene prima dell'accensione si intende **il giorno dopo** (dalle 18:00 all'1:00). Un orario appartiene al giorno in cui comincia: quello dell'ultimo giorno finisce regolarmente anche se scavalca la mezzanotte.
- All'**inizio di un orario** le luci della zona si accendono, alla **fine** si spengono. Orari della stessa zona che si sovrappongono contano come uno solo; le due zone non si influenzano.
- Il modulo agisce solo in quei due momenti. Se durante un orario **spegni una luce a mano** resta spenta fino all'orario successivo; se la accendi fuori orario nessuno la spegne fino alla fine dell'orario dopo.
- **Fuori dal periodo** il modulo non tocca niente: le stesse prese si possono usare per altro.
- Se Home Assistant era **fermo** al momento di un cambio, lo recupera al riavvio (per esempio spegne le luci rimaste accese dopo la fine dell'orario). Una luce **non raggiungibile** al momento del cambio viene comandata appena torna, entro un quarto d'ora.
- Con il **programma spento** le luci si comandano solo a mano; riaccendendolo dentro un orario le luci si accendono.

Una luce comandata da questo modulo non va messa anche fra i timer del modulo [Luci](luci.md): il timer la spegnerebbe dopo pochi minuti.

## Accensione

Nel pannello *Home Hubcasale* accendi il modulo **Luci di Natale**, poi ricarica la pagina. Aggiungi alla dashboard una scheda manuale:

```yaml
type: custom:luci-natale-card
# facoltativi
title: Luci di Natale
color: green        # colore proprio della scheda: sfondo tinto e bordo
```

Titolo e colore si scelgono anche da **Modifica scheda**. Luci, periodo e orari (di dentro e di fuori) si scelgono dall'**ingranaggio**, con le due schede «Dentro casa» e «Fuori», della scheda (serve un utente amministratore) e sono salvati nell'integrazione: valgono per tutte le schede e restano dopo gli aggiornamenti.

## La scheda

- In alto lo **stato**. Con una zona sola in uso dice quando cambia: «Si accendono alle 16:10», «In orario: si spengono alle 23:30», «Fuori periodo (dall'8 dicembre al 6 gennaio): si riaccendono l'8 dicembre alle 16:12». Con tutte e due dice solo del periodo, e ogni zona ha la sua riga.
- **Programma attivo / spento**: l'interruttore del programma.
- Una sezione per zona (**Dentro casa**, **Fuori**) con **Accendi tutte** e **Spegni tutte** (comandi immediati sulle sole luci di quella zona; il programma non cambia) e una **tessera per luce**: toccandola si accende o si spegne solo quella.
- Con una zona sola in uso, in fondo c'è il pulsante per aggiungere le luci dell'altra.

## Entità

Sotto il dispositivo *Luci di Natale*:

| Entità | Cosa dice |
|---|---|
| `sensor` Stato del programma | `programma_spento`, `fuori_periodo`, `in_attesa`, `in_orario` (acceso se almeno una zona è in orario); negli attributi le luci, il periodo (`dal`, `al`), la prossima azione e il dettaglio di `interno` ed `esterno` |
| `sensor` Prossimo cambio | data e ora della prossima accensione o del prossimo spegnimento di una qualunque zona |
| `sensor` Stato interno / Stato esterno | gli stessi stati, ma solo per le luci di dentro o di fuori; negli attributi luci, orari e `prossimo_cambio` della zona |
| `switch` Programma | accende e spegne il programma (utile nelle automazioni: per esempio spegnerlo quando non c'è nessuno) |

## Dove stanno i dati

- Impostazioni: opzioni della voce di Home Hubcasale, chiave `natale`: `enabled`, `start`, `end` e `zones` con `indoor` e `outdoor`, ognuna con `entities` e `timers`. Giorni come `MM-GG`; orari come `{"on": "sunset-30", "off": "23:30", "days": [0, 1, 2, 3, 4, 5, 6]}` (0 = lunedì). Le impostazioni della versione 0.9.0 (`entities` e `timers` al primo livello) vengono lette come zona «Dentro casa» e riscritte nel formato nuovo al primo salvataggio.
- Ultimo stato applicato (per zona): `.storage/home_hubcasale.natale`.
- Comandi per la scheda: `home_hubcasale/natale/info`, `…/update` (solo amministratori; `zones` si cambia per zona e per campo, quello che non nomini resta com'è), `…/action` (`on` / `off`, con `zone` = `indoor` o `outdoor` per una zona sola).

Tramonto e alba sono quelli calcolati da Home Assistant per la posizione della casa.
