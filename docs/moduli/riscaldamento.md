# Modulo Riscaldamento (Impianto riscaldamento)

> Questo modulo fa parte di **[Home Hubcasale](../../README.md)** e arriva dall'integrazione `impianto_riscaldamento` (repository `impianto-riscaldamento`). Il modulo comprende anche le schede dell'impianto (accumulo CLESS e caldaia, programmazione della caldaia, stanze): vedi la [guida delle schede](impianto-schede.md).

Un'unica integrazione per Home Assistant che raccoglie le parti "intelligenti" dell'impianto di riscaldamento di casa:

- **Stufa a pellet**: dice in che stato è guardando la potenza assorbita da una presa smart, con programma settimanale, timer, accensione e spegnimento dall'interruttore della stufa, grafici e notifiche.
- **Termostato riscaldamento**: comanda un termostato ambiente esistente (`climate.*`) con modalità manuale, timer, programma settimanale con temperature, antigelo e casa vuota, annunci vocali.

Ognuna ha la **sua scheda Lovelace** (`custom:stufa-pellet-card` e `custom:termostato-card`) e le **sue preferenze**, modificabili dalla scheda o dal menu *Configura*. Si possono aggiungere più voci dello stesso tipo (due stufe, due termostati).

Nasce dall'unione dei due repository `stufa-pellet-monitor` e `termostato-riscaldamento` (ora archiviati). Il codice è lo stesso: cambia il contenitore, e nulla è andato perso (impostazioni, programmi, nomi delle entità, storico).

La scheda panoramica dell'impianto (boiler, caldaia, stufa e termostato in un'unica scheda) sta in [impianto-riscaldamento-dashboard](https://github.com/hubcasale/impianto-riscaldamento-dashboard) e usa le due schede di questa integrazione.

## Accensione

1. Nel pannello *Home Hubcasale* accendi il modulo **Riscaldamento**.
2. In *Impostazioni → Dispositivi e servizi → Home Hubcasale* aggiungi quello che ti serve:
   - **Aggiungi stufa a pellet**: sensore di potenza (obbligatorio, in W), interruttore di accensione della stufa (facoltativo; programma, timer e pulsante agiscono su questo), interruttore della presa (facoltativo, solo stato), contatore di energia (facoltativo);
   - **Aggiungi termostato**: il termostato (obbligatorio), un sensore di temperatura, l'entità «casa vuota» e quella degli ospiti (facoltativi).
3. Le entità collegate si cambiano con **Riconfigura** della stufa o del termostato. Le preferenze (soglie, tempi, antigelo, annunci, puffer) si cambiano dalla scheda e valgono subito.

### Arrivando da Impianto riscaldamento

Il trasloco automatico dalla vecchia integrazione c'è stato fino alla v0.8.22: chi arriva ancora da lì installa prima la v0.8.22, lascia fare il trasloco e poi aggiorna. Servizi e comandi delle schede mantengono i nomi di sempre: `impianto_riscaldamento.avvia_timer`/`annulla_timer`, `stufa_pellet/…`, `termostato_riscaldamento/…`.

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
- **Timer**: scalda alla temperatura scelta per un tempo, poi torna al programma (se attivo) o all'antigelo. Col termostato a muro si scelgono anche la partenza e cosa fare dopo (vedi «Timer con partenza»).
- **Programma settimanale**: più fasce al giorno, ognuna con giorni, inizio, fine e **temperatura**; fuori fascia va all'antigelo. Dove due fasce si sovrappongono vale la temperatura più alta.
- **Spento**: nessun programma, il termostato resta all'antigelo (o si spegne, a scelta).

Con la **casa vuota** il termostato va all'antigelo dopo il tempo scelto e il programma non lo scalda; al rientro il programma riprende. Si può sempre scaldare a mano, anche a casa vuota.

**Programma della caldaia.** Se la caldaia ha un suo programma settimanale (per esempio il cronotermostato della Polygon), a fine fascia la spegne anche con il timer ancora in corso. Nelle preferenze, blocco *Programma della caldaia*, puoi far **sospendere** quel programma finché dura il timer: all'avvio spegne il suo interruttore (e, se indichi la caldaia e questa è spenta con la stanza sotto la temperatura del timer, la accende), a fine timer o se lo annulli lo riaccende e, se la caldaia l'aveva accesa il timer, la **spegne di nuovo** (riattivare il programma fuori fascia non la fermerebbe e in standby ripartirebbe da sola quando il puffer si raffredda; si può togliere con *A fine timer spegni la caldaia*, e una caldaia già accesa prima del timer non viene mai spenta). Lo riaccende solo se l'ha sospeso lui, e se l'interruttore non risponde riprova finché non risponde; il ricordo di averlo sospeso sopravvive a un riavvio di Home Assistant. È spento finché non scegli l'interruttore.

**Riscaldamento e puffer.** Il termostato non blocca il riscaldamento col puffer freddo: lo fa, se c'è, **un altro dispositivo** (per esempio la centralina del locale caldaia, che ferma da sola la pompa dei radiatori). Indica in **Pompa bloccata da un altro dispositivo** il suo interruttore o sensore (acceso = pompa bloccata). Il termostato non viene toccato: quando chiede calore ma la pompa è bloccata, la scheda mostra «Attende il puffer» al posto di «Sta scaldando» e il sensore *in attesa del puffer* si accende. Le preferenze mostrano, in sola lettura, che cosa fa il dispositivo: le sue soglie, oppure, con la centralina che aspetta la carica dopo la ripartenza della caldaia (`switch.<nome>_pompa_attende_la_carica_dopo_la_ripartenza`), che la pompa si ferma solo in quel momento e durante l'acqua calda. Gli interruttori della centralina si cambiano nelle preferenze della scheda dell'impianto (dalla 0.9.7 non più qui). Le trovano dal nome dell'entità: accanto a `switch.<nome>_pompa_bloccata` cercano `number.<nome>_pompa_blocco_sotto`, `number.<nome>_pompa_libera_sopra`, `sensor.<nome>_pompa_soglie` e `switch.<nome>_pompa_attende_il_puffer_caldo`; con un altro nome la riga dice solo che il blocco lo fa un altro dispositivo. (Fino alla 0.8.22 c'era anche un blocco fatto dal termostato, *Parte solo col puffer caldo*: è stato tolto, le sue vecchie preferenze vengono ignorate.)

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

**Col termostato a muro (dalla 0.10.0).** Se il termostato collegato è il pannello ESPHome di `hubcasale-impianto` (componente `termostato_muro`), il modulo lo riconosce da solo (dalle sue entità «Programma lunedì»…«Programma domenica» e dall'azione `imposta_programma`) e fa solo da **telecomando**: il programma, la regolazione e le minime stanno nel pannello, che va anche senza Home Assistant. La scheda resta la stessa: il programma che mostra è quello del pannello, e le fasce salvate dalla scheda vanno al pannello (al massimo **6 fasce per giorno**: con più fasce il salvataggio dà un errore). Programma, Manuale e Spento diventano i modi `auto`, `heat` e `off` del pannello, il timer usa le sue azioni `programma_timer` (o `avvia_timer`) e `annulla_timer`, la **casa vuota** il suo preset `away` (stesso ritardo di prima; un comando a mano con la casa vuota lo toglie per le ore del timer, un timer no: scalda lo stesso e poi torna la casa vuota). Isteresi, conferma, antigelo e minime scelti nelle preferenze vengono copiati nel pannello. La temperatura della scheda, la freccia e il grafico sono quelli con cui regola il pannello (dalla 0.14.0), non quelli del sensore scelto in «Collegamenti». Le voci che servivano solo col Beca (sensore che regola, «resta acceso all'antigelo») non compaiono.

**Le stanze del termostato a muro (dalla 0.11.0).** Col termostato a muro le preferenze hanno il blocco **«Stanze»**: per ogni stanza un nome, il sensore di temperatura, il tipo (giorno, notte, bagno, altro) e un **peso** (0 = si mostra ma non conta nella media). Home Hubcasale trova da solo l'argomento MQTT di ogni sensore Zigbee2MQTT e manda l'elenco al pannello (azione `imposta_stanze`, solo quando cambia: lo riconosce dall'impronta che il pannello pubblica). Il pannello legge i sensori **direttamente da MQTT**, anche senza Home Assistant, e calcola la temperatura della casa in uno di tre modi: **mediana** (la stanza di mezzo; con un numero pari la media delle due centrali), **senza estremi** (con almeno 4 sensori validi la media senza la stanza più calda e la più fredda) o **media** di tutte. Un sensore che tace da più di 3 ore non conta. Se risponde meno del 60 % delle stanze che contano il pannello usa la temperatura della casa da Home Assistant, e se manca anche quella la sua sonda. Un sensore che non è Zigbee2MQTT (per esempio uno Shelly) il pannello non lo può leggere: la scheda lo segnala. Al massimo 10 stanze.

**Le stanze comandano la pompa (dalla 0.21.0).** Con le valvole termostatiche mosse da [Better Thermostat](https://github.com/KartoffelToby/better_thermostat) ogni stanza ha il suo obiettivo. Il blocco **«Stanze e pompa»** delle preferenze (compare se c'è almeno una stanza di Better Thermostat, che si trova da sola) fa decidere a loro quanto scaldare dentro le fasce del programma, invece che a una sola temperatura per tutta la casa. È spento all'inizio.

- **Parte** con almeno 2 stanze sotto il loro obiettivo di 0,3 °C, o con una sola sotto di 1 °C.
- **Si ferma** quando ne restano meno di 2 ancora sotto di più di 0,1 °C. Una stanza rimasta sola tiene accesa la pompa finché le manca almeno metà dello scarto «una sola» (0,5 °C).
- **Tempi minimi**: 10 minuti accesa e 10 ferma; all'inizio di una fascia parte subito, alla fine si ferma subito.
- **Non contano** le stanze spente, con la finestra aperta o con la valvola chiusa.
- **Vale nelle fasce del programma** e, dalla 0.22.1 col firmware del 31/12/2026, anche col timer, in manuale e fuori programma se la temperatura scelta è almeno 19 °C. Sotto i 19 °C e per le minime decide la temperatura della casa. La temperatura della fascia, con questa regola, non conta.
- **Se Home Assistant si ferma**, o si leggono meno di metà delle stanze, dopo 10 minuti il pannello torna da solo alla temperatura della casa.

**Valvole a riposo (dalla 0.22.0).** Con «Valvole a riposo fuori dalle fasce» le valvole di Better Thermostat restano ferme dove sono quando la pompa non può girare (l'interruttore «Rilascia dispositivi» di ogni stanza), così le pile durano di più. Si svegliano 10 minuti prima della fascia o del timer, in manuale, e quando il termostato chiama per le minime. Le stanze rilasciate a mano non si toccano.

Serve il firmware del termostato a muro dal 30/12/2026. Lo stesso firmware mostra sullo schermo una barra per stanza con temperatura, obiettivo e apertura della valvola.

**Timer con partenza (dalla 0.14.0).** Il timer del termostato a muro e quello della stufa a pellet partono **adesso** o **a un orario** (entro 24 ore: un orario già passato vale per domani) e alla fine fanno quello che scegli:

- **Programma**: si segue il programma settimanale. Se era fermo, si riaccende.
- **Antigelo** (stufa: **Resta spenta**): il programma resta fermo finché non lo riaccendi tu. La scheda lo ricorda con una riga e il pulsante «Riprendi il programma».

In attesa non cambia niente: il programma va avanti come sempre, e la scheda mostra il timer prenotato con «Annulla». Cambiare modalità non cancella un timer prenotato, ferma solo quello in corso. I due timer sono separati, uno per apparecchio.

| | Termostato a muro | Stufa a pellet |
|---|---|---|
| Chi lo fa partire | il pannello, anche senza Home Assistant | Home Assistant |
| Casa vuota all'ora prevista | parte lo stesso; finito il timer torna la casa vuota | non parte e avvisa (se nelle preferenze c'è il sensore «Casa vuota»; con «Ospiti in casa» acceso parte) |
| Spento all'ora prevista | appena torna parte per il tempo rimasto; se è passato tutto è «saltato» e avvisa | appena torna parte per il tempo rimasto, se sono almeno 30 minuti; altrimenti è saltato e avvisa |
| Corrente via a timer in corso | riprende da solo fino alla fine prevista | se al ritorno la stufa è spenta non la riaccende: il timer finisce e avvisa |

Col termostato la scheda aspetta la conferma del pannello: se non arriva dice che il timer non è confermato. Serve il firmware del pannello con l'azione `programma_timer` e il sensore «Termostato: timer» (25/12/2026); con uno precedente, o con un termostato qualsiasi, resta il timer di prima.

**Programma della stufa a casa vuota (dalla 0.15.0).** Nelle preferenze della stufa, «Il programma non accende a casa vuota» (spento all'inizio, chiede il sensore «Casa vuota»): se una fascia comincia quando non c'è nessuno la stufa non si accende, e parte al primo rientro se alla fine della fascia manca almeno mezz'ora. La scheda dice perché aspetta. Se il sensore non si legge aspetta; «c'è qualcuno» deve durare 5 minuti di fila, perché dopo un riavvio di Home Assistant o quando un telefono perde la posizione il sensore può dirlo anche a casa vuota (vale anche per i timer prenotati). Se uscite a stufa già accesa resta accesa; accenderla a mano si può sempre.

### Casa: persone, finestre e avvisi (dalla 0.16.0)

Si impostano da **Preferenze impianto** (l'ingranaggio della scheda dell'impianto) e valgono per caldaia, termostato e stufa.

- **Persone in casa** (gruppo «Casa»): chi conta per dire che in casa non c'è nessuno, fra le persone di Home Assistant. Ogni persona segue i dispositivi scelti in Impostazioni → Persone: conviene il solo telefono, con l'app di Home Assistant e la posizione su «Sempre»; orologi, tablet e computer restano a casa e ingannano. La casa è vuota dopo i minuti scelti che sono tutti fuori, e torna occupata al primo rientro. Se di qualcuno non si sa dov'è conta come occupata (nei primi 5 minuti dopo un riavvio resta com'era). «Ospiti in casa» la tiene occupata.
- **Telefono sul Wi-Fi** (dalla 0.18.0, facoltativo): se il router di casa è in Home Assistant (per esempio con l'integrazione AVM FRITZ!Box Tools), a ogni persona si può dare anche il suo telefono visto dal router. **Collegato** alla rete la persona è in casa, qualunque cosa dica l'app. **Staccato** decide l'app: se dice fuori la persona è fuori; se dice in casa e si fa viva dopo il distacco resta in casa; se invece tace, dopo 2 ore la persona conta come uscita (un iPhone fermo si stacca dal Wi-Fi anche per un'ora restando in casa). Il tempo in cui Home Assistant o il router sono fermi non conta. Se il router non risponde per più di 10 minuti vale solo l'app. Se di notte il router spegne il Wi-Fi i telefoni si staccano tutti insieme: in quel caso conviene non usarlo per le persone. Il router si accorge di un'uscita dopo qualche minuto. Sugli iPhone «Indirizzo Wi-Fi privato» deve stare su «Fisso» per la rete di casa, altrimenti dopo un po' il router vede un telefono nuovo.
- **Finestre**: i sensori di finestra e porta da tenere d'occhio e la stanza in cui mostrarli. Nella scheda «Stanze» compare un'icona sulla stanza con la finestra aperta e, dopo i minuti scelti, la riga «Chiudi la finestra…» (non se fuori fa più caldo che in casa).
- **Telefono fermo**: se un telefono non manda più la posizione, la persona resta dov'era e la casa può sembrare occupata. Le preferenze lo segnalano e parte un avviso dopo 36 ore senza segnali (un telefono fermo in casa tace anche un giorno), oppure dopo 6 ore se la casa conta come occupata solo per lui e gli altri sono fuori da un'ora (mai se quel telefono è collegato al Wi-Fi di casa).
- **Finestre, telefoni, timer e stufa** (gruppo «Avvisi»): chi riceve gli avvisi sul telefono, con un pulsante di prova. Per le finestre solo quando conta (riscaldamento acceso, oppure fuori molto più freddo e meno di 23 °C in casa), una volta per finestra: a chi è in casa, o a tutti gli scelti se non c'è nessuno. Per timer saltati e stufa non partita o non spenta a tutti gli scelti.

Entità, nel dispositivo «Casa»: `binary_sensor` «Nessuno in casa» (il pulsante «Collega» lo dà come «Casa vuota» a termostato e stufa), `switch` «Ospiti in casa», `binary_sensor` «Finestre da chiudere» con l'attributo `finestre_aperte`.

**Chiedere prima di decidere (dalla 0.18.0).** Quando la casa risulta vuota il modulo può mandare un avviso con due pulsanti invece di decidere da solo. La domanda va alle persone scelte negli «Avvisi» di Preferenze impianto; vale la prima risposta, che sostituisce la domanda su tutti i telefoni. Sull'iPhone i pulsanti compaiono tenendo premuto l'avviso; «Prova» negli avvisi controlla anche che la risposta torni indietro.

| | Quando chiede | Risposte | Senza risposta |
|---|---|---|---|
| **Termostato**: «Prima chiedi sui telefoni» (Preferenze del termostato, «Casa vuota») | dopo i minuti di casa vuota, se il programma, un timer o il modo manuale devono scaldare | «Antigelo fino al rientro», «Continua così» | il riscaldamento continua; la domanda si ripete dopo 12 ore, mai fra le 23 e le 7 |
| **Stufa a pellet**: «A casa vuota chiedi sui telefoni» (Preferenze della stufa) | mezz'ora prima di un timer prenotato o di una fascia, o quando la casa si vuota dopo | «Accendi lo stesso», «Aspetta il rientro» | resta spenta; parte al rientro se manca almeno mezz'ora alla fine |

La risposta vale solo per quell'uscita, quel timer o quella fascia. Le due preferenze sono spente all'inizio: senza, il termostato va da solo all'antigelo e la stufa si comporta come nella tabella dei timer.

**Avvisi importanti.** Gli stessi avvisi di timer e stufa partono anche come evento `home_hubcasale_avviso` con `title`, `message`, `tag` ed `entry_id`, per chi vuole un'automazione sua: se ne hai già una che li manda ai telefoni, spegnila quando scegli le persone qui, altrimenti arrivano doppi.

**Finestre e stufetta (dalla 0.13.0).** A ogni stanza si possono collegare la sua **finestra** (un sensore di apertura Zigbee2MQTT) e la **presa Shelly di una stufetta** con una soglia di potenza (950 W all'inizio, così un phon non conta). Mentre la finestra è aperta o la potenza supera la soglia la stanza **esce dal calcolo**; dopo, resta fuori almeno 10 minuti e finché la sua temperatura torna entro 0,3 °C da quella di prima, al massimo 60 minuti. Se più di metà delle stanze che contano sono fuori insieme (casa arieggiata tutta) il pannello non regola con le poche rimaste: tiene l'ultima temperatura buona, al massimo per 3 ore. Un sensore della finestra che tace da più di 3 ore vale come chiuso; perché il pannello conosca le finestre aperte anche subito dopo un suo riavvio conviene accendere `retain` in Zigbee2MQTT su quei sensori. Il pannello fa tutto da solo: la finestra la legge da MQTT, la potenza direttamente dallo Shelly in HTTP ogni 15 secondi (una presa che non risponde non toglie la stanza). Nella riga «Adesso» le stanze fuori sono tra parentesi col motivo, per esempio «Bagno Blu (21.4 dopo stufetta)». Serve il firmware del pannello con l'azione `imposta_stanze_modo` (24/12/2026): con uno precedente restano i soli sensori di temperatura e la mediana diventa «senza estremi».

**Il riscaldamento segue il sensore di una stanza (o la media di più stanze).** In «Collegamenti», con un sensore di temperatura indicato, la preferenza «Il riscaldamento segue questo sensore» fa decidere al sensore quando scaldare, al posto della sonda del termostato (e della sua banda morta). **Con un obiettivo nuovo** (programma, timer, scheda o tasti del termostato) il riscaldamento parte appena la stanza è sotto l'obiettivo, senza isteresi e senza attesa. Si ferma quando il sensore raggiunge l'obiettivo e da lì **riparte** quando scende sotto di «Riparte quando la stanza scende di» (0,3 °C all'inizio, da 0,1 a 3 °C) e ci resta per «Conferma prima di ripartire» (5 minuti all'inizio, da 0 a 30), così un picco del sensore non lo fa partire; parte subito solo se è un grado più sotto la soglia. Il sensore «Modalità» dice perché: `richiesta_calore`, `obiettivo_raggiunto` e `sotto_soglia_da`. Nei primi 3 minuti dopo l'avvio di Home Assistant non parte nessuna richiesta nuova, perché i sensori tornano uno alla volta. Con la caldaia a pellet, che rende meglio con accensioni lunghe, conviene un'isteresi più alta (0,5–1 °C).

Le schede sono pensate per il tocco (tablet): nessun suggerimento al passaggio del mouse, pulsanti da almeno 44 px.

### Servizi (script, automazioni, Assist)

Il timer del termostato si usa anche fuori dalla scheda, con la stessa logica: tetto della durata e limiti di temperatura delle preferenze, annuncio vocale, ritorno al programma o all'antigelo.

| Servizio | Campi | Risposta |
|---|---|---|
| `impianto_riscaldamento.avvia_timer` | `minuti` (0 annulla), `temperatura` facoltativa, `entry_id` solo con più termostati | `timer_fino_a`, `temperatura`, `modalita`, `prenotazione_sostituita` (l'inizio della prenotazione tolta, se c'era) |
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

Le schede sono in `src/cards/stufa/` e `src/cards/termostato/`. Le prove sono `tests/test_riscaldamento_*.py`, `tests/ha/test_riscaldamento_*.py` e `test/stufa-*.test.ts`, `test/termostato-*.test.ts`. Le pagine `dev/stufa.html` e `dev/termostato.html`, dopo `npm run build:dev`, mostrano le schede con dati finti.
