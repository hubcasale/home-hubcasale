# Modulo Luci di Natale

> Questo modulo fa parte di **[Home Hubcasale](../../README.md)**. È nato qui, non arriva da un'altra integrazione.

Accende e spegne da solo le **luci di Natale** (albero, presepe, balcone…) negli orari che scegli, **solo nei giorni delle feste**: dal primo all'ultimo giorno del periodo, tutti gli anni, senza automazioni da riscrivere a dicembre e da disattivare a gennaio. Ha una **scheda Lovelace per il tablet** (pulsanti grandi, niente hover) da cui si scelgono luci, periodo e orari.

## Come funziona

- Scegli le **luci e le prese** da comandare: entità `light`, `switch` o `input_boolean` (fino a 30).
- Scegli il **periodo**: primo e ultimo giorno, compresi. Può scavalcare Capodanno (per esempio dall'8 dicembre al 6 gennaio) e si ripete ogni anno.
- Scegli uno o più **orari** (fino a 8). Ognuno ha un'accensione, uno spegnimento e i giorni della settimana in cui vale:
  - un'**ora** precisa (`17:00`);
  - il **tramonto** o l'**alba**, con uno scostamento fino a 4 ore (30 minuti prima del tramonto, 15 minuti dopo l'alba);
  - se lo spegnimento viene prima dell'accensione si intende **il giorno dopo** (dalle 18:00 all'1:00). Un orario appartiene al giorno in cui comincia: quello dell'ultimo giorno finisce regolarmente anche se scavalca la mezzanotte.
- All'**inizio di un orario** le luci si accendono, alla **fine** si spengono. Orari che si sovrappongono contano come uno solo.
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

Titolo e colore si scelgono anche da **Modifica scheda**. Luci, periodo e orari si scelgono dall'**ingranaggio** della scheda (serve un utente amministratore) e sono salvati nell'integrazione: valgono per tutte le schede e restano dopo gli aggiornamenti.

## La scheda

- In alto lo **stato**: «Si accendono alle 16:10», «In orario: si spengono alle 23:30», «Fuori periodo (dall'8 dicembre al 6 gennaio): si riaccendono l'8 dicembre alle 16:12».
- **Programma attivo / spento**: l'interruttore del programma.
- **Accendi tutte** e **Spegni tutte**: comandi immediati, il programma non cambia.
- Una **tessera per luce**: toccandola si accende o si spegne solo quella.

## Entità

Sotto il dispositivo *Luci di Natale*:

| Entità | Cosa dice |
|---|---|
| `sensor` Stato del programma | `programma_spento`, `fuori_periodo`, `in_attesa`, `in_orario`; negli attributi le luci, il periodo (`dal`, `al`), gli orari e la prossima azione |
| `sensor` Prossimo cambio | data e ora della prossima accensione o del prossimo spegnimento |
| `switch` Programma | accende e spegne il programma (utile nelle automazioni: per esempio spegnerlo quando non c'è nessuno) |

## Dove stanno i dati

- Impostazioni: opzioni della voce di Home Hubcasale, chiave `natale` (`enabled`, `entities`, `start`, `end`, `timers`). Giorni come `MM-GG`; orari come `{"on": "sunset-30", "off": "23:30", "days": [0, 1, 2, 3, 4, 5, 6]}` (0 = lunedì).
- Ultimo stato applicato: `.storage/home_hubcasale.natale`.
- Comandi per la scheda: `home_hubcasale/natale/info`, `…/update` (solo amministratori), `…/action` (`on` / `off`).

Tramonto e alba sono quelli calcolati da Home Assistant per la posizione della casa.
