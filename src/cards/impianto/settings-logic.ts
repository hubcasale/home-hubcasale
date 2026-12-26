// Logica pura della finestra delle preferenze: quali impostazioni mostrare e come cambiarle.
// Nessuna dipendenza da Lit o da Home Assistant, così si prova con node:test.

import { SEASON_LABEL, seasonKey } from "./plant-logic";
import { CURVE_CHECK_TIME, curveSentence, curveView } from "./curve-logic";

/** number: input_number o number; climate: temperatura obiettivo di un termostato (climate.set_temperature); select: scelta tra poche voci (select.select_option) */
export type FieldKind = "toggle" | "number" | "climate" | "select";

/** Spiegazione che si apre toccando «Quando serve?»: cosa fa, quando serve, valore consigliato (se c'è). */
export interface HelpDef {
  what: string;
  when: string;
  suggested?: string;
}

export interface FieldDef {
  kind: FieldKind;
  entity: string;
  label: string;
  hint?: string;
  help?: HelpDef;
  /**
   * La riga compare solo se questi interruttori sono come indicato (entità → acceso). Serve a nascondere le voci che
   * con la scelta fatta sopra non contano (le soglie scritte a mano quando le calcola la centralina, per esempio).
   */
  showWhen?: Record<string, boolean>;
}

/** Entità usate da più blocchi (i riepiloghi e le frasi le leggono anche quando la riga è nascosta o sta altrove). */
export const E = {
  setPuffer: "number.garage_casale_setpoint_puffer",
  curva: "input_boolean.riscaldamento_curva_climatica_del_puffer",
  calcolo: "sensor.riscaldamento_temperatura_di_calcolo",
  setBoiler: "number.casale_setpoint_boiler",
  stagione: "select.garage_casale_stagione",
  prt87: "number.garage_casale_delta_riaccensione_puffer",
  prt88: "number.garage_casale_pedesoglia_puffer",
  prt86: "number.garage_casale_delta_acqua_sanitaria",
  ripartenza: "switch.locale_caldaia_centralina_caldaia_pompa_attende_la_carica_dopo_la_ripartenza",
  ripB: "number.locale_caldaia_centralina_caldaia_pompa_dopo_la_ripartenza_libera_con_b_dx_da",
  ripMin: "number.locale_caldaia_centralina_caldaia_pompa_dopo_la_ripartenza_circolatore_acceso_da",
  ripC: "number.locale_caldaia_centralina_caldaia_pompa_dopo_la_ripartenza_c_dx_prima_del_set",
  attende: "switch.locale_caldaia_centralina_caldaia_pompa_attende_il_puffer_caldo",
  soglieCaldaia: "switch.locale_caldaia_centralina_caldaia_pompa_soglie_dalla_caldaia",
  blocco: "number.locale_caldaia_centralina_caldaia_pompa_blocco_sotto",
  libera: "number.locale_caldaia_centralina_caldaia_pompa_libera_sopra",
  carica: "number.locale_caldaia_centralina_caldaia_pompa_caldaia_in_carica_da",
  fermaSanit: "switch.locale_caldaia_centralina_caldaia_pompa_ferma_durante_il_sanitario",
  sanitMargine: "number.locale_caldaia_centralina_caldaia_pompa_sanitario_libera_prima_del_set",
  avviso: "input_boolean.impianto_cless_avviso_spenta",
  avvisoMin: "input_number.impianto_cless_spenta_minuti",
  cenere: "input_number.caldaia_cenere_soglia_kg",
  zona: "input_number.boiler_solare_t_minima_zona",
} as const;

/** Gruppi in cui la finestra raccoglie i blocchi, nell'ordine in cui compaiono. */
export const SETTINGS_GROUPS: { id: string; title: string; note?: string; warn?: boolean }[] = [
  { id: "caldaia", title: "Caldaia" },
  { id: "casa", title: "Casa", note: "Valgono per caldaia, termostato e stufa a pellet." },
  {
    id: "ripartenze",
    title: "Quando riparte la caldaia",
    warn: true,
    note: "Parametri del menu installatore della caldaia: ogni modifica si scrive nella sua memoria (al massimo 20 scritture al giorno). Cambiali solo per regolare quanto spesso riparte.",
  },
  {
    id: "pompa",
    title: "Pompa dei termosifoni",
    note: "Impostazioni della centralina del locale caldaia: valgono subito e restano anche senza rete e senza Home Assistant.",
  },
  { id: "avvisi", title: "Avvisi" },
  { id: "termostato", title: "Termostato" },
  { id: "taratura", title: "Taratura delle stime", note: "Valori che si ritarano di rado: con quelli giusti non serve toccarli." },
];

export interface SectionDef {
  /** identificativo stabile del blocco */
  id: string;
  /** gruppo della finestra (vedi SETTINGS_GROUPS) */
  group: string;
  /** interruttore generale del blocco: sta nell'intestazione, senza aprire il blocco */
  master?: string;
  /** icona mdi del blocco */
  icon: string;
  title: string;
  /** blocco avanzato (taratura) */
  advanced?: boolean;
  /** spiegazione del blocco intero */
  help: HelpDef;
  fields: FieldDef[];
}

const H = (what: string, when: string, suggested?: string): HelpDef => ({ what, when, ...(suggested ? { suggested } : {}) });

export const SETTINGS_SECTIONS: SectionDef[] = [
  {
    id: "caldaia",
    group: "caldaia",
    icon: "mdi:fire",
    title: "Temperature e stagione",
    help: H(
      "Le temperature a cui la caldaia a pellet porta il puffer (lato termosifoni) e l'acqua calda sanitaria (S. BOILER, pozzetto a-acs del CLESS), e la stagione. Sono gli stessi valori del display della caldaia.",
      "Più alti: più calore accumulato a ogni accensione e pause più lunghe, ma più pellet. Si cambiano di rado.",
    ),
    fields: [
      {
        kind: "number",
        entity: E.setPuffer,
        label: "Set puffer",
        hint: "La caldaia scalda il puffer finché c-dx (la sua sonda PUF.L) arriva qui, poi va in ECO STOP.",
        help: H(
          "Il «setpoint puffer» della caldaia con lo schema 03: la caldaia scalda il puffer finché la sua sonda PUF.L, nel pozzetto c-dx del CLESS (camera bassa, lato caldaia), arriva a questa temperatura e poi va in ECO STOP. Riparte secondo le soglie di «Quando riparte la caldaia». Con «Soglie calcolate dalla caldaia» acceso, anche la centralina usa questo valore: ferma la pompa dei termosifoni quando b-sx è sotto set puffer meno il delta del puffer.",
          "Più alto: più calore a ogni accensione e pause più lunghe. Più basso: la caldaia si ferma e riparte prima. Deve restare almeno pari al set dell'acqua calda, che si scalda col calore del puffer.",
          "60–65 °C.",
        ),
      },
      {
        kind: "toggle",
        entity: E.curva,
        label: "Set puffer dalla temperatura esterna",
        hint: `Curva climatica: ogni giorno alle ${CURVE_CHECK_TIME} sceglie il set puffer da quanto ha fatto freddo nelle ultime 24 ore.`,
        help: H(
          "Un'automazione di Home Assistant che una volta al giorno sceglie il set puffer dalla stazione sul tetto: la via di mezzo tra la minima e la media delle ultime 24 ore, meno fino a 3 °C se c'è stato vento. Sotto 5 °C 70, da 5 a 10 °C 65, da 10 a 15 °C 60, sopra 55. Vicino a un confine il set non cambia per pochi decimi; al massimo una scrittura al giorno nella memoria della caldaia, nessuna se la stazione tace.",
          "Accesa: il set segue il tempo e quello scritto a mano vale fino al controllo successivo. Spenta: il set puffer resta quello scelto qui sopra.",
        ),
      },
      {
        kind: "number",
        entity: E.setBoiler,
        label: "Set acqua calda (S. BOILER)",
        hint: "Temperatura dell'acqua sanitaria nel pozzetto a-acs (sonda S. BOILER): la caldaia la riporta fin qui.",
        help: H(
          "Il «setpoint boiler» della caldaia, letto dalla sonda S. BOILER nel pozzetto a-acs del CLESS. Quando la sonda scende al set meno il delta dell'acqua sanitaria (PRT 86) la caldaia scalda l'acqua sanitaria, che ha la precedenza sul riscaldamento, finché torna al set.",
          "Più alto: più docce disponibili ma più pellet, e acqua più calda del necessario (al rubinetto c'è il miscelatore).",
          "50 °C.",
        ),
      },
      {
        kind: "select",
        entity: E.stagione,
        label: "Stagione",
        hint: "Inverno: acqua calda e riscaldamento. Estate: solo acqua calda.",
        help: H(
          "La stagione impostata sulla caldaia, la stessa del suo display. In Inverno la caldaia scalda il puffer per i termosifoni e l'acqua calda sanitaria; in Estate solo l'acqua calda, e si ferma in ECO STOP quando S. BOILER arriva al set.",
          "A inizio e a fine stagione di riscaldamento. Ogni cambio si scrive nella memoria della caldaia: chiede conferma.",
        ),
      },
    ],
  },
  {
    id: "installatore",
    group: "ripartenze",
    icon: "mdi:restart-alert",
    title: "Soglie di ripartenza (schema 03)",
    help: H(
      "I tre parametri del menu installatore della caldaia (Parametri › Gestione accumuli h2o) che decidono quando esce dall'ECO STOP: basta che una delle tre sonde scenda alla sua soglia. Sono gli stessi del display della caldaia.",
      "Solo per regolare quanto spesso riparte la caldaia. Valori troppo bassi lasciano il puffer freddo e i termosifoni tiepidi; troppo alti la fanno ripartire spesso. Se la caldaia rifiuta un valore, la riga torna a quello di prima.",
    ),
    fields: [
      {
        kind: "number",
        entity: E.prt87,
        label: "Delta del puffer (PRT 87)",
        hint: "Riparte quando b-dx (PUF.H) scende a set puffer meno questo valore.",
        help: H(
          "PRT 87 «Delta acc. h2o tecnica»: la caldaia riparte quando la sua sonda PUF.H, nel pozzetto b-dx del CLESS (camera alta, lato caldaia), scende di tanti gradi sotto il set puffer. È la ripartenza tipica a casa ferma, quando il puffer si raffredda piano. Con «Soglie calcolate dalla caldaia» la centralina ferma la pompa dei termosifoni proprio a set puffer meno questo valore.",
          "Più alto: pause più lunghe e accensioni più rare, ma il puffer scende più freddo prima di ripartire. Set puffer meno delta deve restare almeno pari alla pedesoglia.",
          "10–20 °C (fabbrica 10; la caldaia accetta al massimo 20).",
        ),
      },
      {
        kind: "number",
        entity: E.prt88,
        label: "Pedesoglia del puffer (PRT 88)",
        hint: "Riparte quando c-dx (PUF.L) scende a questa temperatura.",
        help: H(
          "PRT 88 «Pedesoglia h2o tecnica»: soglia fissa sulla sonda PUF.L (pozzetto c-dx, la stessa del set puffer). La caldaia riparte quando c-dx scende a questa temperatura, anche se b-dx è ancora caldo: succede quando la pompa dei termosifoni manda nel CLESS il ritorno freddo.",
          "Più bassa: le chiamate brevi dei termosifoni non fanno ripartire la caldaia. Troppo bassa: riparte con l'acqua molto fredda (condensa).",
          "40 °C (fabbrica 45).",
        ),
      },
      {
        kind: "number",
        entity: E.prt86,
        label: "Delta dell'acqua calda (PRT 86)",
        hint: "Riparte per l'acqua calda quando S. BOILER scende a set acqua calda meno questo valore.",
        help: H(
          "PRT 86 «Delta acc. h2o sani»: la caldaia passa a scaldare l'acqua sanitaria quando S. BOILER scende di tanti gradi sotto il set dell'acqua calda. La centralina usa lo stesso valore per sapere quando la caldaia sta davvero scaldando l'acqua calda (e fermare la pompa dei termosifoni).",
          "In inverno meglio basso, per avere sempre acqua calda. In estate (solo acqua calda) 8–10 la fa ripartire meno spesso e lascia più spazio al solare.",
          "5 °C in inverno (fabbrica 5).",
        ),
      },
    ],
  },
  {
    id: "pompa",
    group: "pompa",
    icon: "mdi:pump",
    title: "Quando può girare la pompa",
    help: H(
      "La pompa dei termosifoni parte quando il termostato chiama (lo Shelly segue il termostato). La centralina del locale caldaia può solo fermarla, per due motivi: il puffer è troppo freddo, oppure la caldaia sta scaldando l'acqua calda sanitaria, che ha la precedenza. Il blocco arriva allo Shelly in rete e, se la rete cade, da un filo; se la centralina è spenta o il filo è staccato, la pompa segue il solo termostato.",
      "Per decidere se i termosifoni devono aspettare il puffer caldo e se fermarsi mentre la caldaia fa l'acqua calda.",
    ),
    fields: [
      {
        kind: "toggle",
        entity: E.ripartenza,
        label: "Aspetta la carica quando la caldaia riparte",
        hint: "Alla ripartenza la pompa resta ferma finché la caldaia non ha riscaldato b-dx.",
        help: H(
          "Quando la caldaia esce dall'ECO STOP la pompa dei termosifoni si ferma sempre, qualunque sia b-dx in quel momento: durante l'accensione (circa 13 minuti) non svuota il CLESS e ai termosifoni non arriva acqua tiepida. Torna libera quando b-dx (PUF.H) arriva alla soglia con la caldaia in LAVORO e il suo circolatore acceso senza pause, oppure quando c-dx (PUF.L) si avvicina al set (perché la caldaia non vada in ECO STOP a pompa ferma), oppure dopo 30 minuti. Nei 10 minuti successivi si ferma anche lei quando si ferma il circolatore della caldaia (anticondensa); poi resta libera fino al prossimo ECO STOP. In ECO STOP non la ferma mai. Esclude «Aspetta il puffer caldo».",
          "Il 7/12 sera, senza attesa, la pompa ha portato il puffer da 43 a 24 °C durante l'accensione e il circolatore della caldaia ha fatto tre strappi.",
          "Acceso.",
        ),
      },
      {
        kind: "number",
        entity: E.ripB,
        label: "Libera la pompa con b-dx da",
        hint: "Temperatura di b-dx (la sonda PUF.H della caldaia) per far ripartire la pompa.",
        showWhen: { [E.ripartenza]: true },
        help: H("Sotto questa temperatura di b-dx, alla ripartenza della caldaia la pompa aspetta.", "Più alta: termosifoni più caldi alla partenza ma attesa più lunga.", "50 °C."),
      },
      {
        kind: "number",
        entity: E.ripMin,
        label: "…con il circolatore della caldaia acceso da",
        hint: "Minuti senza pause del circolatore della caldaia, cioè finiti gli strappi dell'anticondensa (parte a circa 56 °C, si ferma a circa 53).",
        showWhen: { [E.ripartenza]: true },
        help: H(
          "La pompa riparte solo quando il circolatore della caldaia gira da questi minuti senza fermarsi: prima l'acqua fredda dei termosifoni lo farebbe fermare di nuovo.",
          "Il 7/12 sera uno strappo è arrivato dopo 4 minuti di circolatore acceso: se lo vedi ancora, porta a 5.",
          "3–5 minuti.",
        ),
      },
      {
        kind: "number",
        entity: E.ripC,
        label: "Parte comunque con c-dx a set meno",
        hint: "Gradi prima del set puffer a cui la pompa parte in ogni caso, perché la caldaia non vada in ECO STOP a pompa ferma.",
        showWhen: { [E.ripartenza]: true },
        help: H(
          "La caldaia va in ECO STOP quando c-dx (PUF.L) arriva al set puffer: qualche grado prima la pompa parte comunque, così la caldaia continua a lavorare invece di fermarsi e ripartire.",
          "Di rado.",
          "5 °C.",
        ),
      },
      {
        kind: "toggle",
        entity: E.attende,
        label: "Aspetta il puffer caldo",
        hint: "Acceso: con il puffer freddo la pompa resta ferma anche se il termostato chiama. Spento: parte subito.",
        showWhen: { [E.ripartenza]: false },
        help: H(
          "Acceso: la pompa resta ferma finché b-sx (la sonda della centralina) è sotto la soglia di blocco e riparte sopra quella di ripresa, così ai termosifoni arriva solo acqua calda. Spento: la pompa parte appena il termostato chiama, a qualunque temperatura del puffer.",
          "Spento dal 5/12/2026 per prova: si guarda se, partendo subito, la temperatura di ritorno oscilla meno e la caldaia si accende meno.",
        ),
      },
      {
        kind: "toggle",
        entity: E.soglieCaldaia,
        label: "Soglie calcolate dalla caldaia",
        hint: "Ferma sotto set puffer meno delta del puffer (PRT 87) e riparte 2 °C sopra. Spento: le scegli qui sotto.",
        showWhen: { [E.ripartenza]: false, [E.attende]: true },
        help: H(
          "Acceso: la centralina legge dalla caldaia il set puffer e il delta del puffer e scrive da sola le due soglie: blocco = set − delta (il punto in cui la caldaia riparte), ripresa = 2 °C sopra. Spento: le soglie si scelgono a mano, ma il blocco non può superare set − delta, altrimenti il puffer non scenderebbe mai abbastanza da far ripartire la caldaia.",
          "Lascialo acceso: le soglie seguono da sole ogni cambio del set o del delta.",
          "Acceso.",
        ),
      },
      {
        kind: "number",
        entity: E.blocco,
        label: "Ferma la pompa sotto",
        hint: "Temperatura di b-sx (sonda della centralina) sotto cui la pompa resta ferma.",
        showWhen: { [E.ripartenza]: false, [E.attende]: true, [E.soglieCaldaia]: false },
        help: H(
          "Sotto questa temperatura di b-sx la pompa dei termosifoni resta ferma anche se il termostato chiama. La centralina non la lascia salire oltre set puffer meno delta del puffer.",
          "Con le soglie scelte a mano: più alta, i termosifoni partono più caldi ma aspettano di più.",
        ),
      },
      {
        kind: "number",
        entity: E.libera,
        label: "Fa ripartire la pompa sopra",
        hint: "Temperatura di b-sx (sonda della centralina) sopra cui la pompa torna libera.",
        showWhen: { [E.ripartenza]: false, [E.attende]: true, [E.soglieCaldaia]: false },
        help: H(
          "Una pompa ferma per il puffer freddo riparte quando b-sx supera questa temperatura. Sta tra la soglia di blocco + 0,5 °C e set puffer − 5 °C.",
          "Tienila un paio di gradi sopra il blocco, così la pompa non si accende e si spegne di continuo.",
        ),
      },
      {
        kind: "number",
        entity: E.carica,
        label: "Non fermarla se la caldaia carica da",
        hint: "Con la caldaia in LAVORO e l'acqua almeno a questa temperatura non nasce un blocco nuovo.",
        showWhen: { [E.ripartenza]: false, [E.attende]: true },
        help: H(
          "Mentre la caldaia carica il puffer (stato LAVORO e acqua della caldaia almeno a questa temperatura) b-sx oscilla attorno alla soglia ma il calore sta arrivando: la centralina non ferma la pompa. Un blocco già in corso aspetta comunque la soglia di ripresa.",
          "Di rado: alzala se la pompa parte troppo presto durante le accensioni.",
          "50 °C.",
        ),
      },
      {
        kind: "toggle",
        entity: E.fermaSanit,
        label: "Ferma mentre la caldaia fa l'acqua calda",
        hint: "L'acqua calda ha la precedenza: mentre la caldaia la scalda, il calore va tutto al CLESS.",
        help: H(
          "Quando la caldaia scalda davvero l'acqua sanitaria (S. BOILER sceso a set acqua calda meno PRT 86, caldaia in LAVORO con il suo circolatore acceso) la centralina ferma la pompa dei termosifoni, così il calore va all'acqua calda (S. BOILER, pozzetto a-acs). Non c'è un tempo massimo: l'acqua calda ha la precedenza.",
          "Lascialo acceso.",
          "Acceso.",
        ),
      },
      {
        kind: "number",
        entity: E.sanitMargine,
        label: "Riparte quando all'acqua calda mancano",
        hint: "Gradi al set dell'acqua calda: la pompa riparte poco prima della fine. 0 = solo a fine sanitario.",
        showWhen: { [E.fermaSanit]: true },
        help: H(
          "Verso la fine del sanitario, quando a S. BOILER mancano questi gradi al set, la pompa torna libera fino alla fine. Così i termosifoni cominciano a togliere calore al puffer e la caldaia non va in ECO STOP per ripartire pochi minuti dopo.",
          "Di rado.",
          "2 °C.",
        ),
      },
    ],
  },
  {
    id: "avvisi",
    group: "avvisi",
    icon: "mdi:bell-ring-outline",
    title: "Avvisi della caldaia",
    help: H(
      "Gli avvisi che arrivano sul telefono per la caldaia: quando resta spenta e quando va svuotato il vano della cenere.",
      "Per cambiare dopo quanto arrivano.",
    ),
    fields: [
      {
        kind: "toggle",
        entity: E.avviso,
        label: "Avvisa se la caldaia resta spenta",
        hint: "Senza programma settimanale e con qualcuno in casa. Non la riaccende.",
        help: H(
          "Manda un avviso sul telefono se la caldaia resta spenta più dei minuti indicati, senza programma settimanale e con qualcuno in casa. La caldaia deve restare accesa per l'acqua calda: di solito vuol dire un allarme o una mancanza di corrente.",
          "Lascialo acceso.",
          "Acceso.",
        ),
      },
      {
        kind: "number",
        entity: E.avvisoMin,
        label: "Dopo quanti minuti di caldaia spenta",
        showWhen: { [E.avviso]: true },
        help: H("Quanto deve restare spenta la caldaia prima dell'avviso.", "Allungalo se la caldaia si ferma spesso per brevi pulizie.", "20 minuti."),
      },
      {
        kind: "number",
        entity: E.cenere,
        label: "Svuotare la cenere ogni",
        hint: "Chili di pellet bruciati tra una pulizia e l'altra del vano dei compattatori.",
        help: H(
          "Quando il pellet bruciato dall'ultima pulizia arriva a questi chili, la scheda della caldaia e il display della centralina chiedono di svuotare il vano dei compattatori, e arriva un avviso.",
          "Si ritara alla pulizia, guardando quanto è pieno il vano. Il 7/12/2026, con circa 680 kg, era pieno al 20 %.",
          "650 kg.",
        ),
      },
    ],
  },
  {
    id: "docce",
    group: "taratura",
    icon: "mdi:shower-head",
    title: "Stima delle docce",
    advanced: true,
    help: H(
      "Come la scheda conta le docce disponibili nel CLESS: di ogni zona dell'accumulo conta solo il calore sopra una temperatura minima.",
      "Quando le docce stimate non tornano con quelle vere.",
    ),
    fields: [
      {
        kind: "number",
        entity: E.zona,
        label: "Temperatura minima di una zona",
        hint: "Sotto questa temperatura il calore di una zona non conta per le docce.",
        help: H(
          "Le docce si contano su quattro zone dell'accumulo (una per sonda): di ogni zona conta il calore sopra questa temperatura, perché sotto la serpentina sanitaria non riesce più a prelevarlo.",
          "Alzala se le docce stimate sono più di quelle vere, abbassala nel caso opposto.",
          "43 °C.",
        ),
      },
    ],
  },
  {
    id: "pellet",
    group: "taratura",
    icon: "mdi:grain",
    title: "Consumo di pellet",
    advanced: true,
    help: H(
      "I valori con cui la scheda stima quanto pellet consuma la caldaia (non c'è un sensore del pellet).",
      "Si ritarano una volta, confrontando la stima con i sacchi realmente usati.",
    ),
    fields: [
      {
        kind: "number",
        entity: "input_number.caldaia_pellet_kg_h_min",
        label: "Consumo a potenza minima (30 %)",
        hint: "Chili all'ora quando la caldaia modula al minimo.",
        help: H("I chili di pellet all'ora quando la caldaia modula al minimo.", "Per la stima del consumo."),
      },
      {
        kind: "number",
        entity: "input_number.caldaia_pellet_kg_h_max",
        label: "Consumo a potenza 100 %",
        hint: "Chili all'ora quando la caldaia lavora al massimo.",
        help: H("I chili di pellet all'ora quando la caldaia lavora al massimo.", "Per la stima del consumo."),
      },
      {
        kind: "number",
        entity: "input_number.caldaia_pellet_kg_h_mantenimento",
        label: "Consumo in stand-by e spegnimento",
        hint: "Chili all'ora durante lo stand-by e lo spegnimento.",
        help: H("I chili all'ora consumati durante lo stand-by e lo spegnimento.", "Per la stima del consumo."),
      },
      {
        kind: "number",
        entity: "input_number.caldaia_pellet_g_accensione",
        label: "Consumo per accensione",
        hint: "Grammi di pellet usati a ogni accensione.",
        help: H("I grammi di pellet usati a ogni accensione.", "Per la stima del consumo."),
      },
      {
        kind: "number",
        entity: "input_number.caldaia_pellet_fattore",
        label: "Fattore di taratura",
        hint: "Pellet realmente consumato diviso la stima: 1,10 = la stima è bassa del 10 %.",
        help: H("Pellet realmente consumato diviso la stima: 1,10 significa che la stima è bassa del 10 %.", "Dopo aver finito un sacco o una scorta, per allineare la stima alla realtà.", "1,00 finché non hai un confronto."),
      },
    ],
  },
  {
    id: "solare",
    group: "taratura",
    icon: "mdi:solar-power-variant",
    title: "Collettore solare",
    advanced: true,
    help: H(
      "I valori con cui la scheda stima la temperatura del collettore e la resa del sole: posizione dei pannelli, quanto si scaldano e quanto ci mettono.",
      "Si ritarano confrontando la stima con il display del regolatore, a pompa ferma e con il sole pieno; altrimenti lasciali come sono.",
    ),
    fields: [
      {
        kind: "number",
        entity: "input_number.solare_termico_k",
        label: "Riscaldamento al sole",
        hint: "Di quanti gradi il collettore fermo supera l'aria per ogni W/m² di sole sul piano.",
        help: H("Quanto si scalda il collettore a pompa ferma per ogni W/m² di sole: più è alto, più la stima è calda.", "Alzalo se la stima è più fredda del display del regolatore a sole pieno, abbassalo nel caso opposto.", "0,078 (ritarato il 15/10/2026)."),
      },
      {
        kind: "number",
        entity: "input_number.solare_termico_tau",
        label: "Inerzia del collettore",
        hint: "Quanto tempo ci mette a scaldarsi e a raffreddarsi.",
        help: H("La costante di tempo con cui la stima segue la temperatura che il sole richiederebbe.", "Alzala se la stima sale e scende troppo in fretta rispetto al display, abbassala nel caso opposto.", "120 minuti (ritarato il 15/10/2026)."),
      },
      {
        kind: "number",
        entity: "input_number.solare_termico_inclinazione",
        label: "Inclinazione dei collettori",
        hint: "Rispetto all'orizzontale: 0° piatti, 90° verticali.",
        help: H("L'inclinazione reale dei pannelli, per calcolare quanto sole ricevono.", "Si cambia solo se si spostano i pannelli.", "22°."),
      },
      {
        kind: "number",
        entity: "input_number.solare_termico_orientamento",
        label: "Orientamento dei collettori",
        hint: "180° è sud, 270° è ovest.",
        help: H("La direzione verso cui guardano i pannelli.", "Si cambia solo se si spostano i pannelli.", "270° (ovest)."),
      },
      {
        kind: "number",
        entity: "input_number.solare_fattore_stazione",
        label: "Correzione del sensore di sole",
        hint: "Il sensore della stazione legge circa il 54 % del satellite: 1,6 lo porta a valori reali.",
        help: H("Moltiplica il sole misurato dalla stazione per ottenere i W/m² reali nei grafici di confronto con il satellite e l'allsky. Non cambia il sensore originale.", "Si ritara se il sensore viene spostato o sostituito.", "1,6."),
      },
      {
        kind: "number",
        entity: "input_number.solare_pannello_fattore_sereno",
        label: "Correzione del cielo sereno",
        hint: "Aggiusta la previsione della massima del pannello nelle giornate limpide.",
        help: H("Moltiplica il sole a cielo sereno usato per prevedere la massima del pannello.", "Si ritara dopo qualche giornata limpida, confrontando la massima prevista con quella raggiunta.", "1,00."),
      },
      {
        kind: "toggle",
        entity: "input_boolean.solare_orizzonte_attivo",
        label: "Considera colline e alberi",
        hint: "Toglie il sole diretto quando il terreno lo nasconde (profilo misurato con l'allsky).",
        help: H("Quando il sole è sotto il profilo del terreno, nelle previsioni conta solo la luce diffusa.", "Spegnilo solo per confrontare le previsioni senza il terreno.", "Acceso."),
      },
    ],
  },
];

export interface StateLike {
  state: string;
  attributes: Record<string, unknown>;
}

export interface RowView {
  kind: FieldKind;
  entity: string;
  /** dominio dell'entità (input_number, number, climate, input_boolean, switch, select) */
  domain: string;
  label: string;
  hint?: string;
  help?: HelpDef;
  /** toggle: acceso */
  on: boolean;
  /** number: valore corrente (null se non numerico) */
  value: number | null;
  unit: string;
  min: number;
  max: number;
  step: number;
  /** l'entità c'è ma non risponde */
  unavailable: boolean;
  /** il valore mostrato è quello appena scelto, l'impianto non l'ha ancora confermato */
  saving?: boolean;
  /** select: le voci (value = testo da inviare a select.select_option) e quella attuale */
  choices?: { value: string; label: string }[];
  choice?: string | null;
}

/** Valori di altre entità che un blocco usa nei riepiloghi e nelle frasi (anche se non sono tra le sue righe). */
export type ContextMap = Record<string, { on: boolean; value: number | null } | undefined>;

export interface SectionView {
  id: string;
  group: string;
  icon: string;
  title: string;
  advanced: boolean;
  help: HelpDef;
  /** interruttore generale (sta nell'intestazione, non tra le righe) */
  master?: RowView;
  /** le altre impostazioni del blocco */
  rows: RowView[];
  /** valori di tutte le entità di E, per le frasi che legano un blocco all'altro */
  ctx: ContextMap;
  /** riga sotto il titolo: i valori scelti, a parole */
  summary: string;
  /** frasi che spiegano che cosa succede con i valori scelti */
  notes: string[];
  /** frasi di attenzione: valori che non vanno d'accordo tra loro */
  warnings: string[];
}

function num(v: unknown, fallback: number): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function isOff(st: StateLike | undefined): boolean {
  return !st || st.state === "unavailable" || st.state === "unknown";
}

/** Valori delle entità di E (acceso, numero) presi dagli stati. */
export function buildContext(states: Record<string, StateLike | undefined>): ContextMap {
  const ctx: ContextMap = {};
  for (const id of Object.values(E)) {
    const st = states[id];
    if (isOff(st)) continue;
    const n = Number(st!.state);
    ctx[id] = { on: st!.state === "on", value: Number.isFinite(n) ? n : null };
  }
  return ctx;
}

/** La riga va mostrata? (condizioni «showWhen» sugli interruttori; un interruttore che non c'è non nasconde niente) */
function visible(f: FieldDef, states: Record<string, StateLike | undefined>): boolean {
  if (!f.showWhen) return true;
  for (const [entity, want] of Object.entries(f.showWhen)) {
    const st = states[entity];
    if (isOff(st)) continue;
    if ((st!.state === "on") !== want) return false;
  }
  return true;
}

/**
 * Costruisce la vista: le impostazioni la cui entità non esiste vengono nascoste (pacchetto non installato),
 * le sezioni senza righe spariscono. L'interruttore generale di un blocco esce dalle righe e va nell'intestazione.
 */
export function buildSettingsView(states: Record<string, StateLike | undefined>, sections: SectionDef[] = SETTINGS_SECTIONS): SectionView[] {
  const out: SectionView[] = [];
  const ctx = buildContext(states);
  for (const sec of sections) {
    const all: RowView[] = [];
    for (const f of sec.fields) {
      const st = states[f.entity];
      if (!st || !visible(f, states)) continue;
      const unavailable = st.state === "unavailable" || st.state === "unknown";
      const isClimate = f.kind === "climate";
      let value: number | null = null;
      if (f.kind === "number" && !unavailable && Number.isFinite(Number(st.state))) value = Number(st.state);
      if (isClimate && !unavailable && st.attributes.temperature !== null && st.attributes.temperature !== undefined && Number.isFinite(Number(st.attributes.temperature))) {
        value = Number(st.attributes.temperature);
      }
      const options = f.kind === "select" && Array.isArray(st.attributes.options) ? (st.attributes.options as unknown[]).map(String) : [];
      const choices = f.kind === "select" ? options.map((o) => ({ value: o, label: seasonKey(o) ? SEASON_LABEL[seasonKey(o)!] : o })) : undefined;
      all.push({
        kind: f.kind,
        entity: f.entity,
        ...(choices ? { choices, choice: unavailable ? null : options.includes(st.state) ? st.state : null } : {}),
        domain: f.entity.split(".")[0],
        label: f.label,
        hint: f.hint,
        help: f.help,
        on: st.state === "on",
        value,
        unit: isClimate ? "°C" : String(st.attributes.unit_of_measurement ?? ""),
        min: isClimate ? num(st.attributes.min_temp, 30) : num(st.attributes.min, 0),
        max: isClimate ? num(st.attributes.max_temp, 90) : num(st.attributes.max, 100),
        step: (isClimate ? num(st.attributes.target_temp_step, 1) : num(st.attributes.step, 1)) || 1,
        unavailable,
      });
    }
    if (!all.length) continue;
    const master = sec.master ? all.find((r) => r.entity === sec.master) : undefined;
    const rows = master ? all.filter((r) => r !== master) : all;
    const view: SectionView = {
      id: sec.id,
      group: sec.group,
      icon: sec.icon,
      title: sec.title,
      advanced: !!sec.advanced,
      help: sec.help,
      master,
      rows,
      ctx,
      summary: "",
      notes: [],
      warnings: [],
    };
    out.push(describeSection(view));
  }
  return out;
}

function decimals(step: number): number {
  const s = String(step);
  const i = s.indexOf(".");
  return i < 0 ? 0 : s.length - i - 1;
}

/** Porta il valore sulla griglia del passo (a partire da min), dentro min..max, senza errori di arrotondamento. */
export function clampValue(v: number, min: number, max: number, step: number): number {
  const snapped = min + Math.round((v - min) / step) * step;
  const c = Math.min(max, Math.max(min, snapped));
  return Number(c.toFixed(decimals(step)));
}

/** Un passo avanti (+1) o indietro (-1), restando nei limiti. */
export function stepValue(value: number | null, dir: 1 | -1, min: number, max: number, step: number): number {
  const base = value ?? min;
  return clampValue(base + dir * step, min, max, step);
}

/** Testo del valore con unità, per la riga. */
export function valueText(row: Pick<RowView, "value" | "unit" | "step">): string {
  if (row.value === null) return "–";
  const d = decimals(row.step);
  return `${row.value.toFixed(d)}${row.unit ? ` ${row.unit}` : ""}`;
}

/** Servizio di Home Assistant che scrive un valore nell'entità della riga. */
export function writeService(row: Pick<RowView, "domain" | "entity">, value: number): { domain: string; service: string; data: Record<string, unknown> } {
  if (row.domain === "climate") return { domain: "climate", service: "set_temperature", data: { entity_id: row.entity, temperature: value } };
  if (row.domain === "number") return { domain: "number", service: "set_value", data: { entity_id: row.entity, value } };
  return { domain: "input_number", service: "set_value", data: { entity_id: row.entity, value } };
}

/** Servizio che accende o spegne l'interruttore della riga (helper input_boolean o interruttore della centralina). */
export function toggleService(row: Pick<RowView, "domain" | "entity" | "on">): { domain: string; service: string; data: Record<string, unknown> } {
  const domain = row.domain === "switch" ? "switch" : "input_boolean";
  return { domain, service: row.on ? "turn_off" : "turn_on", data: { entity_id: row.entity } };
}

/** Servizio che sceglie una voce di un select (la stagione della caldaia). */
export function selectService(row: Pick<RowView, "entity">, option: string): { domain: string; service: string; data: Record<string, unknown> } {
  return { domain: "select", service: "select_option", data: { entity_id: row.entity, option } };
}

/** Voce attuale di un select a parole («Estate»), o «–». */
export function choiceLabel(row: RowView | undefined): string {
  return row?.choices?.find((c) => c.value === row.choice)?.label ?? "–";
}

/** Valori appena scelti e non ancora confermati dall'impianto (la caldaia risponde via cloud dopo parecchi secondi). */
export type PendingMap = Record<string, { value: number; until: number }>;

/** Dopo quanto un valore non confermato viene scartato e si torna a mostrare quello reale. */
export const PENDING_MS = 30000;

/**
 * Sovrappone alle righe i valori in attesa di conferma, così l'interfaccia risponde subito e premendo
 * più volte + si parte dal valore già scelto. `settled` elenca le entità da togliere dall'attesa
 * (confermate o scadute). Anche le frasi degli altri blocchi seguono il valore appena scelto.
 */
export function applyPending(sections: SectionView[], pending: PendingMap, now: number): { sections: SectionView[]; settled: string[] } {
  const settled: string[] = [];
  const live: PendingMap = {};
  const out = sections.map((sec) => {
    const rows = sec.rows.map((row) => {
      const p = pending[row.entity];
      if (!p || row.kind === "toggle" || row.kind === "select") return row;
      if (now >= p.until || row.value === p.value) {
        if (!settled.includes(row.entity)) settled.push(row.entity);
        return row;
      }
      live[row.entity] = p;
      return { ...row, value: p.value, saving: true };
    });
    return { ...sec, rows };
  });
  if (!Object.keys(live).length) return { sections: out, settled };
  return {
    sections: out.map((sec) => {
      const ctx: ContextMap = { ...sec.ctx };
      for (const [id, p] of Object.entries(live)) if (ctx[id]) ctx[id] = { ...ctx[id]!, value: p.value };
      return describeSection({ ...sec, ctx });
    }),
    settled,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Riepiloghi e spiegazioni a parole

const byEntity = (rows: RowView[], entity: string): RowView | undefined => rows.find((r) => r.entity === entity);

/** Numero all'italiana (virgola decimale), con i decimali del passo, e l'unità. */
export function italianValue(row: RowView | undefined): string {
  if (!row || row.value === null) return "–";
  return valueText(row).replace(".", ",");
}

/** Il valore senza unità, per le frasi che l'hanno già nel testo. */
function bare(row: RowView | undefined): string {
  return row && row.value !== null ? valueText({ value: row.value, unit: "", step: row.step }).replace(".", ",") : "–";
}

/** Numero all'italiana senza decimali inutili (45, 45,5). */
function n(v: number): string {
  return (Math.round(v * 10) / 10).toString().replace(".", ",");
}

const val = (ctx: ContextMap, id: string): number | null => ctx[id]?.value ?? null;
const on = (ctx: ContextMap, id: string): boolean | null => (ctx[id] ? ctx[id]!.on : null);

/** Riga di riepilogo sotto il titolo di un blocco: i valori scelti, a parole. */
export function sectionSummaryText(sec: Pick<SectionView, "id" | "master" | "ctx">, rows: RowView[]): string {
  const g = (e: string) => byEntity(rows, e);
  const ctx = sec.ctx;
  if (sec.master?.unavailable) return "Non disponibile";
  switch (sec.id) {
    case "caldaia": {
      const parts = [
        ...(g(E.setPuffer) ? [`Puffer ${italianValue(g(E.setPuffer))}${g(E.curva)?.on ? " (curva)" : ""}`] : []),
        ...(g(E.setBoiler) ? [`acqua calda ${italianValue(g(E.setBoiler))}`] : []),
        ...(g(E.stagione)?.choice ? [choiceLabel(g(E.stagione))] : []),
      ];
      return parts.join(" · ");
    }
    case "installatore": {
      const sp = val(ctx, E.setPuffer), d87 = g(E.prt87)?.value ?? null, p88 = g(E.prt88)?.value ?? null;
      const sb = val(ctx, E.setBoiler), d86 = g(E.prt86)?.value ?? null;
      const parts = [
        ...(d87 !== null ? [sp !== null ? `b-dx ${n(sp - d87)} °C` : `b-dx set − ${n(d87)} °C`] : []),
        ...(p88 !== null ? [`c-dx ${n(p88)} °C`] : []),
        ...(d86 !== null ? [sb !== null ? `S. BOILER ${n(sb - d86)} °C` : `S. BOILER set − ${n(d86)} °C`] : []),
      ];
      return parts.length ? `Riparte a ${parts.join(" · ")}` : `${rows.length} ${rows.length === 1 ? "impostazione" : "impostazioni"}`;
    }
    case "pompa": {
      const parts: string[] = [];
      const att = on(ctx, E.attende);
      if (on(ctx, E.ripartenza)) parts.push(`Alla ripartenza aspetta b-dx ${val(ctx, E.ripB) !== null ? `${n(val(ctx, E.ripB)!)} °C` : "caldo"}`);
      else if (att === false) parts.push("Parte subito");
      else if (att === true) {
        const b = val(ctx, E.blocco), l = val(ctx, E.libera);
        parts.push(b !== null && l !== null ? `Ferma sotto ${n(b)} °C, riparte sopra ${n(l)} °C` : "Aspetta il puffer caldo");
      }
      const fs = on(ctx, E.fermaSanit);
      if (fs !== null) parts.push(fs ? "ferma durante l'acqua calda" : "gira anche durante l'acqua calda");
      return parts.join(" · ") || `${rows.length} impostazioni`;
    }
    case "avvisi": {
      const parts: string[] = [];
      const a = on(ctx, E.avviso);
      if (a !== null) parts.push(a ? `Caldaia spenta da ${val(ctx, E.avvisoMin) !== null ? `${n(val(ctx, E.avvisoMin)!)} min` : "–"}` : "Caldaia spenta: nessun avviso");
      if (val(ctx, E.cenere) !== null) parts.push(`cenere ogni ${n(val(ctx, E.cenere)!)} kg`);
      return parts.join(" · ");
    }
    case "docce":
      return `Conta il calore sopra ${italianValue(g(E.zona))}`;
    case "pellet":
      return `${bare(g("input_number.caldaia_pellet_kg_h_min"))}–${italianValue(g("input_number.caldaia_pellet_kg_h_max"))} · fattore ${bare(g("input_number.caldaia_pellet_fattore"))}`;
    case "solare":
      return `k ${bare(g("input_number.solare_termico_k"))} · inerzia ${italianValue(g("input_number.solare_termico_tau"))} · ${bare(g("input_number.solare_termico_inclinazione"))}° verso ${bare(g("input_number.solare_termico_orientamento"))}°`;
    default: {
      const c = rows.length;
      return `${c} ${c === 1 ? "impostazione" : "impostazioni"}`;
    }
  }
}

/** Frasi che dicono che cosa succede con i valori scelti (sotto la spiegazione del blocco). */
export function sectionNotes(sec: Pick<SectionView, "id" | "master" | "ctx">, rows: RowView[]): string[] {
  const ctx = sec.ctx;
  const g = (e: string) => byEntity(rows, e)?.value ?? val(ctx, e);
  if (sec.id === "caldaia") {
    const sw = byEntity(rows, E.curva);
    if (!sw || sw.unavailable) return [];
    const sp = g(E.setPuffer);
    const v = curveView({ on: sw.on, calc: val(ctx, E.calcolo), min: null, mean: null, wind: null, current: sp });
    return [curveSentence(v, sp)];
  }
  if (sec.id === "installatore") {
    const sp = val(ctx, E.setPuffer), d87 = g(E.prt87), p88 = g(E.prt88), sb = val(ctx, E.setBoiler), d86 = g(E.prt86);
    const parts: string[] = [];
    if (sp !== null && d87 !== null) parts.push(`b-dx (PUF.H) scende a ${n(sp - d87)} °C (set ${n(sp)} − ${n(d87)})`);
    if (p88 !== null) parts.push(`c-dx (PUF.L) scende a ${n(p88)} °C`);
    if (sb !== null && d86 !== null) parts.push(`l'acqua calda (S. BOILER) scende a ${n(sb - d86)} °C (set ${n(sb)} − ${n(d86)})`);
    return parts.length ? [`Con i valori di adesso la caldaia riparte quando ${parts.join(", oppure ")}: basta una delle ${parts.length === 3 ? "tre" : "due"}.`] : [];
  }
  if (sec.id === "pompa") {
    const out: string[] = [];
    const att = on(ctx, E.attende), sc = on(ctx, E.soglieCaldaia);
    const b = val(ctx, E.blocco), l = val(ctx, E.libera), sp = val(ctx, E.setPuffer), d87 = val(ctx, E.prt87);
    if (on(ctx, E.ripartenza)) {
      const rb = val(ctx, E.ripB), rm = val(ctx, E.ripMin), rc = val(ctx, E.ripC);
      const cdx = sp !== null && rc !== null ? ` o con c-dx a ${n(sp - rc)} °C (set ${n(sp)} − ${n(rc)})` : "";
      out.push(`Quando la caldaia riparte la pompa resta ferma finché b-dx arriva a ${rb !== null ? n(rb) : "–"} °C con il circolatore della caldaia acceso da ${rm !== null ? n(rm) : "–"} minuti${cdx}, o al massimo per 30 minuti; per 10 minuti si ferma ancora con il circolatore della caldaia. Poi resta libera fino al prossimo ECO STOP; in ECO STOP parte appena il termostato chiama.`);
    } else if (att === false) out.push("La pompa parte appena il termostato chiama, a qualunque temperatura del puffer.");
    else if (att === true && b !== null && l !== null) {
      const origine = sc && sp !== null && d87 !== null ? ` Le soglie seguono la caldaia: set puffer ${n(sp)} − delta ${n(d87)} = ${n(sp - d87)} °C, il punto in cui la caldaia riparte.` : "";
      out.push(`Con il termostato che chiama, la pompa resta ferma finché b-sx è sotto ${n(b)} °C e riparte sopra ${n(l)} °C.${origine}`);
    }
    const fs = on(ctx, E.fermaSanit);
    if (fs) {
      const sb = val(ctx, E.setBoiler), d86 = val(ctx, E.prt86), m = val(ctx, E.sanitMargine);
      const inizio = sb !== null && d86 !== null ? ` (da quando S. BOILER scende a ${n(sb - d86)} °C)` : "";
      const fine = m !== null && m > 0 && sb !== null ? `riparte quando S. BOILER arriva a ${n(sb - Math.min(m, d86 !== null ? d86 - 1 : m))} °C` : "riparte a fine sanitario";
      out.push(`Mentre la caldaia scalda l'acqua calda${inizio} la pompa resta ferma e ${fine}.`);
    } else if (fs === false) out.push("La pompa gira anche mentre la caldaia scalda l'acqua calda: l'acqua sanitaria si scalda più piano.");
    return out;
  }
  return [];
}

/** Valori che non vanno d'accordo tra loro (stesse regole che controlla la centralina prima di scrivere nella caldaia). */
export function sectionWarnings(sec: Pick<SectionView, "id" | "ctx">, rows: RowView[]): string[] {
  const ctx = sec.ctx;
  const g = (e: string) => byEntity(rows, e)?.value ?? val(ctx, e);
  const sp = g(E.setPuffer), sb = g(E.setBoiler), d87 = g(E.prt87), p88 = g(E.prt88);
  if (sec.id === "caldaia" && sp !== null && sb !== null && sb > sp) {
    return [`Il set dell'acqua calda (${n(sb)} °C) è sopra il set puffer (${n(sp)} °C): l'acqua sanitaria si scalda col calore del puffer e non ci arriverebbe.`];
  }
  if (sec.id === "installatore" && sp !== null && d87 !== null && p88 !== null && sp - d87 < p88) {
    return [`Set puffer meno delta (${n(sp - d87)} °C) è sotto la pedesoglia (${n(p88)} °C): dovrebbe restare almeno pari, altrimenti conta solo la pedesoglia.`];
  }
  return [];
}

// ---------------------------------------------------------------------------------------------------------------
// Riepilogo e frasi di un blocco

/** Riepilogo e frasi del blocco, calcolati dai valori che le righe mostrano adesso (anche quelli in attesa di conferma). */
export function describeSection(view: SectionView): SectionView {
  const all = view.master ? [view.master, ...view.rows] : view.rows;
  return {
    ...view,
    summary: sectionSummaryText(view, all),
    notes: sectionNotes(view, all),
    warnings: sectionWarnings(view, all),
  };
}
