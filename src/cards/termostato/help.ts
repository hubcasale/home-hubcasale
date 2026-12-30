// Spiegazioni delle preferenze: si aprono toccando la "i" accanto a ogni voce (sul tablet non c'è il passaggio del mouse).
export interface HelpText {
  title: string;
  what: string;
  when: string;
  suggested?: string;
}

export const HELP: Record<string, HelpText> = {
  block_temperature: {
    title: "Temperature",
    what: "Le temperature che il termostato usa: l'antigelo quando nessuno è in fascia, i limiti dell'obiettivo e il valore da cui si parte.",
    when: "Cambiale se l'antigelo ti sembra troppo basso o se vuoi evitare obiettivi troppo alti o troppo bassi dai pulsanti + e −.",
  },
  antigelo: {
    title: "Temperatura antigelo",
    what: "La temperatura a cui il termostato si porta fuori dal programma, a timer finito e a casa vuota.",
    when: "Protegge tubi e muri dal gelo senza scaldare la casa.",
    suggested: "5 °C. Sali a 7-8 °C se hai muri o tubi esposti.",
  },
  min_target: {
    title: "Obiettivo minimo",
    what: "Il valore più basso che puoi scegliere con − o nel timer.",
    when: "Evita di scendere per sbaglio sotto una temperatura che non vuoi.",
    suggested: "10 °C.",
  },
  max_target: {
    title: "Obiettivo massimo",
    what: "Il valore più alto che puoi scegliere con + o nel timer.",
    when: "Evita sprechi se il tablet viene toccato per sbaglio.",
    suggested: "23 °C.",
  },
  default_target: {
    title: "Obiettivo predefinito",
    what: "La temperatura usata quando passi da Spento a Manuale o avvii un timer senza sceglierne una.",
    when: "È il valore di comfort di tutti i giorni.",
    suggested: "20,5 °C.",
  },
  frost_keep_heat: {
    title: "Fuori programma resta acceso all'antigelo",
    what: "Acceso: fuori fascia il termostato resta in modalità riscaldamento ma con l'obiettivo all'antigelo, così protegge dal gelo. Spento: il termostato viene spento del tutto.",
    when: "Lascialo acceso se vuoi la protezione dal gelo anche d'inverno a casa vuota.",
    suggested: "Acceso.",
  },
  block_timer: {
    title: "Timer",
    what: "Il timer scalda alla temperatura scelta per un tempo e poi torna al programma, oppure all'antigelo se il programma è spento.",
    when: "Per una serata fuori programma o per scaldare prima di rientrare.",
  },
  timer_max_hours: {
    title: "Durata massima del timer",
    what: "Il timer non può durare più di questo. Vale anche come sicurezza: se qualcuno scalda a mano a casa vuota, dopo questo tempo il termostato torna all'antigelo.",
    when: "Riduci il valore se vuoi più sicurezza contro le dimenticanze.",
    suggested: "6 ore.",
  },
  block_away: {
    title: "Casa vuota",
    what: "Quando nessuno è in casa il termostato va all'antigelo, da solo o dopo averlo chiesto sui telefoni, e il programma non lo scalda. Al rientro il programma riprende.",
    when: "Per non scaldare una casa vuota. Si può sempre scaldare a mano, anche a casa vuota.",
  },
  away_setback: {
    title: "Abbassa a casa vuota",
    what: "Porta il termostato all'antigelo dopo il tempo indicato dall'uscita di tutti, da solo o dopo averlo chiesto sui telefoni. Serve il sensore «Casa vuota» tra i collegamenti.",
    when: "Spegnilo per il periodo in cui tieni la casa calda anche da vuota.",
    suggested: "Acceso.",
  },
  away_ask: {
    title: "Prima chiedi sui telefoni",
    what: "Invece di andare da solo all'antigelo manda un avviso con due pulsanti, «Antigelo fino al rientro» e «Continua così», alle persone scelte in Preferenze impianto → Avvisi. Vale la prima risposta; se nessuno risponde il riscaldamento continua, e la domanda si ripete dopo 12 ore. Se non c'è niente da fermare non chiede.",
    when: "Quando i telefoni ogni tanto sbagliano a dire chi è in casa: una lettura sbagliata non lascia la casa al freddo.",
    suggested: "Acceso, se almeno un telefono riceve gli avvisi.",
  },
  away_minutes: {
    title: "Minuti di casa vuota",
    what: "Quanto deve restare vuota la casa prima di abbassare. Evita che un'uscita breve spenga il riscaldamento.",
    when: "Allungalo se esci spesso per commissioni brevi.",
    suggested: "30 minuti.",
  },
  block_notify: {
    title: "Annunci vocali",
    what: "Il termostato annuncia a voce quello che fa: inizio e fine del timer, cambi del programma, casa vuota e rientro.",
    when: "Utile con Alexa. Lascia il servizio vuoto per non avere annunci.",
  },
  notify_enabled: {
    title: "Annunci attivi",
    what: "Interruttore generale degli annunci.",
    when: "Spegnilo di notte o per gli ospiti.",
    suggested: "Acceso.",
  },
  notify_service: {
    title: "Servizio di annuncio",
    what: "Il servizio di Home Assistant che pronuncia il messaggio, scritto come notify.nome.",
    when: "Con l'integrazione Alexa Media Player è notify.alexa_media.",
  },
  notify_targets: {
    title: "Altoparlanti",
    what: "Quali altoparlanti pronunciano gli annunci. Se non ne scegli nessuno decide il servizio.",
    when: "Scegli le stanze dove vuoi sentire gli annunci.",
  },
  block_boiler: {
    title: "Programma della caldaia",
    what: "Il programma settimanale della caldaia la spegne a fine fascia anche se il timer del termostato è ancora in corso. Qui scegli di sospenderlo finché dura il timer.",
    when: "Serve se la caldaia ha un suo programma settimanale e usi il timer per scaldare fuori fascia.",
  },
  boiler_program_pause: {
    title: "Sospendi il programma col timer",
    what: "All'avvio del timer spegne l'interruttore del programma settimanale della caldaia; a fine timer, o se lo annulli, lo riaccende. Lo riaccende solo se l'ha spento lui: se era già spento a mano non lo tocca.",
    when: "Accendilo se la caldaia si spegne a fine fascia con il timer ancora in corso.",
    suggested: "Acceso, se la caldaia ha un programma settimanale.",
  },
  boiler_program_switch: {
    title: "Interruttore del programma",
    what: "L'interruttore (switch) che accende e spegne il programma settimanale della caldaia, per esempio switch.casale_cronotermostato_settimanale.",
    when: "Obbligatorio se la sospensione è accesa.",
  },
  boiler_climate: {
    title: "Caldaia da accendere",
    what: "La caldaia (climate) da accendere all'avvio del timer se è spenta e la stanza è sotto la temperatura del timer. Senza programma la caldaia non parte da sola.",
    when: "Indicala se vuoi che il timer accenda anche la caldaia spenta. Facoltativo.",
  },
  boiler_stop_after_timer: {
    title: "A fine timer spegni la caldaia",
    what: "Se il timer ha acceso la caldaia (era spenta), a fine timer la spegne di nuovo. Riattivare il programma settimanale fuori fascia non la ferma, e in standby ripartirebbe da sola quando il puffer si raffredda. Una caldaia già accesa prima del timer non viene mai spenta.",
    when: "Lascialo acceso, a meno che un timer lungo possa finire dentro una fascia del programma: lì la caldaia resterebbe spenta fino alla fascia successiva.",
    suggested: "Acceso.",
  },
  block_puffer: {
    title: "Pompa dei termosifoni",
    what: "Quando il termostato chiama, la pompa dei termosifoni parte. Può fermarla solo la centralina del locale caldaia: col puffer freddo (se «Aspetta il puffer caldo» è acceso) e mentre la caldaia scalda l'acqua calda sanitaria. Qui si vede che cosa fa adesso; le sue impostazioni stanno in Preferenze impianto › Pompa dei termosifoni.",
    when: "Indicando l'interruttore «Pompa bloccata» della centralina, la scheda mostra «Attende il puffer» invece di «Sta scaldando» quando il termostato chiama ma la pompa è ferma.",
  },
  central_wait: {
    title: "La centralina attende il puffer caldo",
    what: "Acceso: la centralina tiene ferma la pompa dei radiatori finché il puffer è sotto la soglia «blocco» e la libera sopra «libera». Spento: la pompa parte appena il termostato chiama, a qualunque temperatura del puffer; resta ferma solo mentre la caldaia fa l'acqua calda. È un interruttore della centralina: vale subito, senza «Salva».",
    when: "Spegnilo per provare se, partendo subito, i termosifoni salgono più piano ma la temperatura di ritorno oscilla meno.",
  },
  pump_block_entity: {
    title: "Pompa bloccata da un altro dispositivo",
    what: "Un interruttore o un sensore che è acceso quando qualcun altro tiene ferma la pompa dei radiatori, per esempio «Pompa bloccata» della centralina del locale caldaia. Serve solo per l'avviso: quando il termostato chiede calore ma la pompa è bloccata, la scheda mostra «Attende il puffer» invece di «Sta scaldando». Il termostato non viene toccato.",
    when: "Indicalo se una centralina blocca la pompa col puffer freddo. Facoltativo. Le preferenze mostrano le soglie della centralina (sola lettura).",
  },
  block_links: {
    title: "Collegamenti",
    what: "Le entità di Home Assistant che il termostato usa: il termostato da comandare, un sensore di temperatura e gli indicatori di casa vuota e ospiti.",
    when: "Di solito si impostano una volta sola.",
  },
  climate: {
    title: "Termostato",
    what: "Il termostato che viene comandato (climate). È l'unico collegamento obbligatorio.",
    when: "Cambialo solo se sostituisci il termostato.",
  },
  temperature_sensor: {
    title: "Sensore di temperatura",
    what: "Un sensore ambiente da mostrare al posto di quello del termostato. Da solo cambia solo la temperatura mostrata: per far partire e fermare il riscaldamento con questo sensore accendi «Il riscaldamento segue questo sensore».",
    when: "Utile se hai una sonda più precisa in un'altra stanza, o la mediana di più stanze. Facoltativo.",
  },
  room_sensor_control: {
    title: "Il riscaldamento segue questo sensore",
    what: "Acceso: il riscaldamento parte appena il sensore è sotto l'obiettivo (programma, timer, scheda o tasti del termostato appena cambiati) e si ferma quando lo raggiunge; da quel momento, per ripartire, il sensore deve scendere sotto l'obiettivo della soglia scelta qui sotto (all'inizio 0,3 °C) e restarci per qualche minuto. Il termostato decide sempre con la sua sonda, quindi per farlo scaldare gli viene scritto un obiettivo 3 °C sopra quello che misura lui, e per fermarlo 1 °C sotto: sul display del termostato vedrai questi valori, non il tuo obiettivo, che resta sulla scheda. Un obiettivo cambiato dai tasti del termostato viene preso come nuovo obiettivo. Se il sensore non risponde il termostato torna a regolare con la sua sonda; se Home Assistant è fermo resta sull'ultimo valore ricevuto.",
    when: "Accendilo se la sonda del termostato non rappresenta la casa (corridoio, parete fredda) o se la sua banda morta fa partire i termosifoni troppo tardi.",
    suggested: "Spento finché non hai un sensore affidabile.",
  },
  room_hysteresis: {
    title: "Riparte quando la stanza scende di",
    what: "Di quanti gradi deve scendere il sensore sotto l'obiettivo, DOPO che il riscaldamento ha raggiunto l'obiettivo e si è fermato, perché possa ripartire. Non conta alla prima partenza: con un obiettivo nuovo il riscaldamento parte subito, anche se la casa è di poco sotto. Più è alto, meno ripartenze fai (e meno accensioni della caldaia).",
    when: "Alzalo se il riscaldamento si accende e spegne troppo spesso, soprattutto con la caldaia a pellet che rende meglio con accensioni lunghe.",
    suggested: "Da 0,5 a 1 °C.",
  },
  room_confirm_minutes: {
    title: "Conferma prima di ripartire",
    what: "Per quanti minuti il sensore deve restare sotto la soglia di ripartenza prima di far partire il riscaldamento. Un picco di pochi secondi (per esempio quando Home Assistant si riavvia e i sensori tornano uno alla volta) non fa partire niente. Se la stanza è molto sotto la soglia (un grado più giù, e almeno 1,5 °C sotto l'obiettivo) parte subito; con un obiettivo appena cambiato (programma, timer, scheda) non c'è nessuna attesa. Nei primi 3 minuti dopo l'avvio di Home Assistant una nuova richiesta non parte comunque.",
    when: "Metti 0 per ripartire subito, come prima.",
    suggested: "5 minuti.",
  },
  block_rooms: {
    title: "Stanze",
    what: "Le stanze di cui il termostato a muro fa la media per decidere quando scaldare. Il pannello legge i sensori da solo, direttamente da Zigbee2MQTT (MQTT), anche senza Home Assistant; l'elenco lo tiene in memoria. Il peso dice quanto conta una stanza: 0 la mostra ma non la conta (per esempio un bagno). Un sensore che tace da più di 3 ore non conta. A ogni stanza si possono collegare la sua finestra e la presa di una stufetta: mentre sono aperte o accese la stanza non conta.",
    when: "Mettici le stanze dove stai di più. Per i sensori Zigbee2MQTT l'argomento MQTT lo trova la scheda; per un altro sensore che pubblica su MQTT (per esempio uno Shelly con lo stato su MQTT acceso) scrivilo a mano nella stanza.",
    suggested: "Le stanze abitate con peso 1, con la loro finestra. Un bagno con peso 0, oppure con peso 1 se colleghi la presa della stufetta.",
  },
  rooms_calc: {
    title: "Come calcola la temperatura della casa",
    what: "Mediana: mette in fila le stanze dalla più fredda alla più calda e prende quella di mezzo (con un numero pari, la media delle due centrali); il peso conta come se la stanza ci fosse più volte. Senza estremi: con almeno 4 sensori validi toglie la più calda e la più fredda e fa la media delle altre. Media: conta tutte.",
    when: "La mediana e la media senza estremi non si fanno spostare da una stanza sola molto calda o molto fredda. Con la mediana le stanze fredde pesano meno: se la zona notte resta indietro, prova «Senza estremi».",
    suggested: "Mediana o senza estremi.",
  },
  room_window: {
    title: "Finestra della stanza",
    what: "Il sensore di apertura della finestra (Zigbee2MQTT). Mentre è aperta la stanza esce dal calcolo; dopo la chiusura resta fuori almeno 10 minuti e finché la sua temperatura torna entro 0,3 °C da quella di prima, al massimo 60 minuti. Il pannello legge il sensore da solo, anche senza Home Assistant; se il sensore tace da più di 3 ore la finestra vale come chiusa.",
    when: "In ogni stanza che ha il sensore: arieggiare una stanza non fa partire il riscaldamento di tutta la casa.",
  },
  room_plug: {
    title: "Presa con la stufetta",
    what: "Il sensore di potenza della presa Shelly a cui è collegata una stufetta. Mentre la potenza supera la soglia la stanza esce dal calcolo; dopo lo spegnimento resta fuori almeno 10 minuti e finché la sua temperatura torna entro 0,3 °C da quella di prima, al massimo 60 minuti. Il pannello legge la potenza direttamente dallo Shelly, ogni 15 secondi.",
    when: "In un bagno con la stufetta: scalda solo quella stanza e farebbe credere che la casa è calda. La soglia separa la stufetta dagli altri apparecchi (il phon sta di solito sotto 950 W).",
    suggested: "950 W.",
  },
  block_floor: {
    title: "Temperature minime",
    what: "Fuori dalle fasce del programma il termostato è a riposo e la casa si raffredda da sola. Con le minime accese, se il sensore delle stanze scende sotto la minima (di giorno o di notte) il riscaldamento parte e scalda fino a minima più isteresi, poi torna a riposo. Non cambia il programma: la scheda resta «spento» o «programma». Non vale a casa vuota (lì resta l'antigelo) né col timer.",
    when: "In una casa con muri spessi, che si raffredda piano: tiene un limite in basso senza tenere acceso il riscaldamento tutto il giorno. Serve il sensore di temperatura nei collegamenti, con «Il riscaldamento segue questo sensore» acceso.",
    suggested: "Giorno 17 °C, notte 16 °C, isteresi 1 °C.",
  },
  floor_enabled: {
    title: "Non scendere sotto una minima",
    what: "Accende le temperature minime: fuori fascia, la casa sotto la minima fa partire il riscaldamento fino a minima più isteresi.",
    when: "Spegnilo in mezza stagione o in estate, se non vuoi che il riscaldamento parta da solo nelle notti fresche.",
  },
  floor_day: {
    title: "Minima di giorno",
    what: "Sotto questa temperatura del sensore delle stanze, fuori dalle fasce e fuori dalle ore di notte, il riscaldamento parte.",
    when: "Mettila un po' sotto dove la casa arriva da sola nelle giornate fredde: così scatta di rado e solo quando serve davvero.",
    suggested: "17 °C (16,5 °C se di giorno è accesa anche la stufa).",
  },
  floor_night: {
    title: "Minima di notte",
    what: "Come la minima di giorno, ma nelle ore di notte scelte qui sotto.",
    when: "Di notte la casa può stare più fresca; una minima bassa evita che di mattina si parta da troppo lontano nelle notti di gelo.",
    suggested: "16 °C.",
  },
  floor_night_window: {
    title: "Ore di notte",
    what: "Dall'ora di inizio all'ora di fine vale la minima di notte, nel resto della giornata quella di giorno. La notte può passare la mezzanotte (per esempio dalle 22:00 alle 05:00). Con inizio e fine uguali vale sempre la minima di giorno.",
    when: "Falle finire quando parte la prima fascia del mattino.",
    suggested: "Dalle 22:00 alle 05:00.",
  },
  block_valves: {
    title: "Stanze e pompa",
    what: "Dentro le fasce del programma la pompa dei termosifoni gira finché le stanze con le valvole hanno bisogno di calore, invece di seguire una sola temperatura per tutta la casa. Ogni stanza ha il suo obiettivo.",
    when: "Quando ci sono le valvole termostatiche comandate da Better Thermostat.",
  },
  valves_ask: {
    title: "Le stanze comandano la pompa",
    what: "Il programma dice solo in quali ore si può scaldare; quanto gira la pompa lo decidono le stanze. La temperatura scritta nella fascia non conta, contano gli obiettivi delle stanze.",
    when: "Se alcune stanze restano fredde perché la casa in media è già arrivata. Le stanze spente o con la finestra aperta non contano.",
  },
  valves_rooms: {
    title: "Parte con almeno",
    what: "Quante stanze devono essere fredde insieme perché la pompa parta.",
    when: "Alzalo se la pompa parte troppo spesso.",
    suggested: "2 stanze.",
  },
  valves_start: {
    title: "Sotto l'obiettivo di",
    what: "Quanto devono essere sotto il loro obiettivo quelle stanze per far partire la pompa.",
    when: "Più è grande, meno volte parte e più la temperatura oscilla.",
    suggested: "0,3 °C.",
  },
  valves_single: {
    title: "Oppure una sola, sotto di",
    what: "Una stanza sola fa partire la pompa se è molto fredda. Rimasta sola, la tiene accesa finché le manca metà di questo valore.",
    when: "Serve a non lasciare al freddo una stanza, senza far girare la pompa per un termosifone quando manca poco.",
    suggested: "1 °C.",
  },
  valves_stop: {
    title: "Una stanza è arrivata a meno di",
    what: "Una stanza non chiede più calore quando le manca al massimo questo. A quel punto la valvola è quasi chiusa.",
    when: "Deve essere più piccolo dello scarto che fa partire la pompa.",
    suggested: "0,1 °C.",
  },
  valves_rest: {
    title: "Valvole a riposo fuori dalle fasce",
    what: "Fuori dalle fasce del programma la pompa è ferma e muovere le valvole consuma solo le pile. Restano ferme dove sono, senza perdere obiettivi e impostazioni, e si svegliano 10 minuti prima della fascia o del timer. Lavorano anche in manuale, col timer e quando il termostato chiama per le temperature minime.",
    when: "Per far durare di più le pile e sentire meno rumore. Una stanza che hai rilasciato a mano in Better Thermostat resta com'è.",
  },
  valves_skip: {
    title: "Stanze che decidono",
    what: "Solo le stanze accese qui fanno partire e fermare la pompa. Le altre si scaldano quando la pompa gira, e si vedono lo stesso sullo schermo.",
    when: "Spegni una stanza se la sua temperatura è solo stimata o arriva a gradi interi.",
  },
  valves_min_on: {
    title: "Pompa accesa almeno",
    what: "Quando la pompa parte per le stanze, resta accesa almeno questi minuti. Alla fine della fascia si ferma comunque.",
    when: "Evita accensioni brevi.",
    suggested: "10 minuti.",
  },
  valves_min_off: {
    title: "Pompa ferma almeno",
    what: "Dopo essersi fermata, la pompa aspetta almeno questi minuti prima di ripartire per le stanze. All'inizio di una fascia parte subito.",
    when: "Evita continui avvii e arresti.",
    suggested: "10 minuti.",
  },
  floor_hysteresis: {
    title: "Quando scatta, scalda fino a minima +",
    what: "Quando la minima fa partire il riscaldamento, lo ferma solo quando la casa è salita di questi gradi sopra la minima. Prima di partire la casa deve restare sotto la minima per i minuti di conferma (Collegamenti); se è un grado sotto parte subito.",
    when: "Con la caldaia a pellet un'accensione lunga rende di più di tanti ritocchi brevi: non scendere sotto 1 °C.",
    suggested: "1 °C.",
  },
  away_entity: {
    title: "Casa vuota",
    what: "Un'entità accesa quando nessuno è in casa (per esempio il sensore della caldaia «nessuno in casa»).",
    when: "Serve all'abbassamento a casa vuota. Facoltativo.",
  },
  guests_entity: {
    title: "Ospiti",
    what: "Un'entità accesa quando ci sono ospiti: con gli ospiti la casa non è considerata vuota.",
    when: "Per chi non ha un telefono tracciato. Facoltativo.",
  },
};
