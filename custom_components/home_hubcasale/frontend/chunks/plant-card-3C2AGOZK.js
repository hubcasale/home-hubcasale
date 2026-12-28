import{a as zt,b as Tt,c as Ot,d as Ht,e as Wt,f as _t,g as jt,h as Ct,i as Nt,j as Lt,k as $e,l as Xt,m as et,n as tt,o as je,p as bo,q as go}from"./chunk-IFIOXURO.js";import{a as fe,b as Dt,c as Ae,d as Ve,e as R,f as Et,g as Jt,h as Gt,i as Mt,j as he,k as It,l as Bt,m as ot,n as ze,o as Zt,p as Qt,q as Yt,r as at,s as $t,t as it,u as eo,v as Te,w as ke,x as to,y as oo}from"./chunk-JI4AZRJ3.js";import{a as B,b as rt,c as nt,d as ao,e as st,f as Oe,g as He,h as we,i as lt,j as io,k as ro,l as ct,m as no,n as so,o as lo,p as co,q as po,r as We,s as pe,t as uo,u as mo,v as fo,w as ho,x as be,y as _e}from"./chunk-JXJE7AHN.js";import{a as de,b as At,c as Vt}from"./chunk-SDNW3ZYT.js";import{a as P,b as w}from"./chunk-OV7G7NEI.js";import{a as W,d,e as x,f as Ke,g as m,h as qt,i as _}from"./chunk-XC6FRBCH.js";import{a as b}from"./chunk-LO2NM3CE.js";var{I:qi}=qt;var vo=a=>a.strings===void 0;var Ja={},xo=(a,r=Ja)=>a._$AH=r;var ge=At(class extends Vt{constructor(a){if(super(a),a.type!==de.PROPERTY&&a.type!==de.ATTRIBUTE&&a.type!==de.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!vo(a))throw Error("`live` bindings can only contain a single expression")}render(a){return a}update(a,[r]){if(r===Ke||r===m)return r;let e=a.element,t=a.name;if(a.type===de.PROPERTY){if(r===e[t])return Ke}else if(a.type===de.BOOLEAN_ATTRIBUTE){if(!!r===e.hasAttribute(t))return Ke}else if(a.type===de.ATTRIBUTE&&e.getAttribute(t)===r+"")return Ke;return xo(a),r}});var yo="impianto-confirm-dialog",$=class extends _{constructor(){super(...arguments);this.heading="";this.lines=[];this.confirmLabel="Conferma";this.cancelLabel="Annulla";this.danger=!1;this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}firstUpdated(){this.renderRoot.querySelector("button.cancel")?.focus()}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_confirm(){this.dispatchEvent(new CustomEvent("confirmed")),this._close()}render(){return d`
      <div class="backdrop" @click=${e=>e.target===e.currentTarget&&this._close()}>
        <div class="panel" role="alertdialog" aria-modal="true" aria-label=${this.heading}>
          <div class="title">${this.heading}</div>
          ${this.lines.map(e=>d`<p>${e}</p>`)}
          <div class="row">
            <button class="cancel" @click=${()=>this._close()}>${this.cancelLabel}</button>
            <button class=${this.danger?"ok danger":"ok"} @click=${()=>this._confirm()}>${this.confirmLabel}</button>
          </div>
        </div>
      </div>
    `}};$.styles=W`
    :host {
      position: fixed;
      inset: 0;
      z-index: 10001;
      color: var(--primary-text-color, #212121);
      font-family: var(--paper-font-body1_-_font-family, Roboto, Helvetica, Arial, sans-serif);
    }
    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      box-sizing: border-box;
    }
    .panel {
      width: 100%;
      max-width: 420px;
      background: var(--card-background-color, #fff);
      border-radius: 16px;
      padding: 20px 20px 16px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
      box-sizing: border-box;
    }
    .title {
      font-size: 20px;
      font-weight: 700;
      margin-bottom: 6px;
    }
    p {
      margin: 8px 0 0;
      font-size: 15px;
      line-height: 1.4;
      color: var(--secondary-text-color, #727272);
    }
    .row {
      display: flex;
      gap: 12px;
      margin-top: 20px;
    }
    button {
      flex: 1;
      min-height: 52px;
      border-radius: 14px;
      font: inherit;
      font-size: 17px;
      font-weight: 700;
      cursor: pointer;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
    }
    .cancel {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
      color: inherit;
    }
    .ok {
      background: var(--primary-color, #03a9f4);
      border-color: transparent;
      color: var(--text-primary-color, #fff);
    }
    .ok.danger {
      background: #ef4444;
    }
    button:focus-visible {
      outline: 3px solid var(--primary-text-color, #212121);
      outline-offset: 2px;
    }
  `,b([P()],$.prototype,"heading",2),b([P({attribute:!1})],$.prototype,"lines",2),b([P()],$.prototype,"confirmLabel",2),b([P()],$.prototype,"cancelLabel",2),b([P({type:Boolean})],$.prototype,"danger",2);customElements.get(yo)||customElements.define(yo,$);var ve=[{below:5,set:70},{below:10,set:65},{below:15,set:60},{below:1/0,set:55}],Ro=1,ue="16:00";function Ko(a,r=ve){let e=r.findIndex(t=>a<t.below);return e<0?r.length-1:e}function dt(a,r=ve){return r[Ko(a,r)].set}function Ga(a,r,e=ve){let t=dt(a,e);if(r===null)return t;let o=dt(a+Ro,e),i=dt(a-Ro,e);return o<=r&&r<=i?r:t}function X(a){return(Math.round(a*10)/10).toString().replace(".",",").replace("-","\u2212")}function ko(a,r=ve){let e=r[a],t=a>0?r[a-1].below:null;return t===null?`sotto ${X(e.below)}\xA0\xB0C`:Number.isFinite(e.below)?`da ${X(t)} a ${X(e.below)}\xA0\xB0C`:`da ${X(t)}\xA0\xB0C in su`}function Ce(a){let r=a.on!==null,e=a.on===!0;if(a.calc===null)return{present:r,on:e,calc:null,choice:null,step:null,differs:!1};let t=Ga(a.calc,a.current);return{present:r,on:e,calc:a.calc,choice:t,step:Ko(a.calc),differs:a.current!==null&&t!==a.current}}function wo(a){return a.on?a.calc===null?"curva climatica":`curva \xB7 ${X(a.calc)}\xA0\xB0C fuori`:null}function Ne(a,r){if(!a.present)return"";if(a.calc===null||a.choice===null)return a.on?"Curva accesa, ma la temperatura di calcolo non c'\xE8: il set puffer resta com'\xE8.":"Curva spenta.";let e=`Temperatura di calcolo ${X(a.calc)}\xA0\xB0C \u2192 set ${X(a.choice)}\xA0\xB0C`;return a.on?a.differs&&r!==null?`${e}: alle ${ue} il set passa da ${X(r)} a ${X(a.choice)}\xA0\xB0C.`:`${e}: il set resta cos\xEC, prossimo controllo alle ${ue}.`:`Curva spenta: il set puffer si cambia solo a mano. Se fosse accesa: ${e.charAt(0).toLowerCase()}${e.slice(1)}.`}function Uo(a,r){return a.on?a.calc===null||a.choice===null?"Curva climatica accesa, ma senza la temperatura di calcolo: il set puffer resta com'\xE8.":a.differs&&r!==null?`Curva climatica: temperatura di calcolo ${X(a.calc)}\xA0\xB0C, alle ${ue} il set puffer passa da ${X(r)} a ${X(a.choice)}\xA0\xB0C.`:`Curva climatica: temperatura di calcolo ${X(a.calc)}\xA0\xB0C, set puffer ${X(a.choice)}\xA0\xB0C.`:null}var Fo=X;var f={setPuffer:"number.garage_casale_setpoint_puffer",curva:"input_boolean.riscaldamento_curva_climatica_del_puffer",calcolo:"sensor.riscaldamento_temperatura_di_calcolo",setBoiler:"number.casale_setpoint_boiler",stagione:"select.garage_casale_stagione",prt87:"number.garage_casale_delta_riaccensione_puffer",prt88:"number.garage_casale_pedesoglia_puffer",prt86:"number.garage_casale_delta_acqua_sanitaria",ripartenza:"switch.locale_caldaia_centralina_caldaia_pompa_attende_la_carica_dopo_la_ripartenza",ripB:"number.locale_caldaia_centralina_caldaia_pompa_dopo_la_ripartenza_libera_con_b_dx_da",ripMin:"number.locale_caldaia_centralina_caldaia_pompa_dopo_la_ripartenza_circolatore_acceso_da",ripC:"number.locale_caldaia_centralina_caldaia_pompa_dopo_la_ripartenza_c_dx_prima_del_set",attende:"switch.locale_caldaia_centralina_caldaia_pompa_attende_il_puffer_caldo",soglieCaldaia:"switch.locale_caldaia_centralina_caldaia_pompa_soglie_dalla_caldaia",blocco:"number.locale_caldaia_centralina_caldaia_pompa_blocco_sotto",libera:"number.locale_caldaia_centralina_caldaia_pompa_libera_sopra",carica:"number.locale_caldaia_centralina_caldaia_pompa_caldaia_in_carica_da",fermaSanit:"switch.locale_caldaia_centralina_caldaia_pompa_ferma_durante_il_sanitario",sanitMargine:"number.locale_caldaia_centralina_caldaia_pompa_sanitario_libera_prima_del_set",avviso:"input_boolean.impianto_cless_avviso_spenta",avvisoMin:"input_number.impianto_cless_spenta_minuti",cenere:"input_number.caldaia_cenere_soglia_kg",zona:"input_number.boiler_solare_t_minima_zona"},So=[{id:"caldaia",title:"Caldaia"},{id:"casa",title:"Casa",note:"Valgono per caldaia, termostato e stufa a pellet."},{id:"ripartenze",title:"Quando riparte la caldaia",warn:!0,note:"Parametri del menu installatore della caldaia: ogni modifica si scrive nella sua memoria (al massimo 20 scritture al giorno). Cambiali solo per regolare quanto spesso riparte."},{id:"pompa",title:"Pompa dei termosifoni",note:"Impostazioni della centralina del locale caldaia: valgono subito e restano anche senza rete e senza Home Assistant."},{id:"avvisi",title:"Avvisi"},{id:"termostato",title:"Termostato"},{id:"taratura",title:"Taratura delle stime",note:"Valori che si ritarano di rado: con quelli giusti non serve toccarli."}],S=(a,r,e)=>({what:a,when:r,...e?{suggested:e}:{}}),Ma=[{id:"caldaia",group:"caldaia",icon:"mdi:fire",title:"Temperature e stagione",help:S("Le temperature a cui la caldaia a pellet porta il puffer (lato termosifoni) e l'acqua calda sanitaria (S. BOILER, pozzetto a-acs del CLESS), e la stagione. Sono gli stessi valori del display della caldaia.","Pi\xF9 alti: pi\xF9 calore accumulato a ogni accensione e pause pi\xF9 lunghe, ma pi\xF9 pellet. Si cambiano di rado."),fields:[{kind:"number",entity:f.setPuffer,label:"Set puffer",hint:"La caldaia scalda il puffer finch\xE9 c-dx (la sua sonda PUF.L) arriva qui, poi va in ECO STOP.",help:S("Il \xABsetpoint puffer\xBB della caldaia con lo schema 03: la caldaia scalda il puffer finch\xE9 la sua sonda PUF.L, nel pozzetto c-dx del CLESS (camera bassa, lato caldaia), arriva a questa temperatura e poi va in ECO STOP. Riparte secondo le soglie di \xABQuando riparte la caldaia\xBB. Con \xABSoglie calcolate dalla caldaia\xBB acceso, anche la centralina usa questo valore: ferma la pompa dei termosifoni quando b-sx \xE8 sotto set puffer meno il delta del puffer.","Pi\xF9 alto: pi\xF9 calore a ogni accensione e pause pi\xF9 lunghe. Pi\xF9 basso: la caldaia si ferma e riparte prima. Deve restare almeno pari al set dell'acqua calda, che si scalda col calore del puffer.","60\u201365 \xB0C.")},{kind:"toggle",entity:f.curva,label:"Set puffer dalla temperatura esterna",hint:`Curva climatica: ogni giorno alle ${ue} sceglie il set puffer da quanto ha fatto freddo nelle ultime 24 ore.`,help:S("Un'automazione di Home Assistant che una volta al giorno sceglie il set puffer dalla stazione sul tetto: la via di mezzo tra la minima e la media delle ultime 24 ore, meno fino a 3 \xB0C se c'\xE8 stato vento. Sotto 5 \xB0C 70, da 5 a 10 \xB0C 65, da 10 a 15 \xB0C 60, sopra 55. Vicino a un confine il set non cambia per pochi decimi; al massimo una scrittura al giorno nella memoria della caldaia, nessuna se la stazione tace.","Accesa: il set segue il tempo e quello scritto a mano vale fino al controllo successivo. Spenta: il set puffer resta quello scelto qui sopra.")},{kind:"number",entity:f.setBoiler,label:"Set acqua calda (S. BOILER)",hint:"Temperatura dell'acqua sanitaria nel pozzetto a-acs (sonda S. BOILER): la caldaia la riporta fin qui.",help:S("Il \xABsetpoint boiler\xBB della caldaia, letto dalla sonda S. BOILER nel pozzetto a-acs del CLESS. Quando la sonda scende al set meno il delta dell'acqua sanitaria (PRT 86) la caldaia scalda l'acqua sanitaria, che ha la precedenza sul riscaldamento, finch\xE9 torna al set.","Pi\xF9 alto: pi\xF9 docce disponibili ma pi\xF9 pellet, e acqua pi\xF9 calda del necessario (al rubinetto c'\xE8 il miscelatore).","50 \xB0C.")},{kind:"select",entity:f.stagione,label:"Stagione",hint:"Inverno: acqua calda e riscaldamento. Estate: solo acqua calda.",help:S("La stagione impostata sulla caldaia, la stessa del suo display. In Inverno la caldaia scalda il puffer per i termosifoni e l'acqua calda sanitaria; in Estate solo l'acqua calda, e si ferma in ECO STOP quando S. BOILER arriva al set.","A inizio e a fine stagione di riscaldamento. Ogni cambio si scrive nella memoria della caldaia: chiede conferma.")}]},{id:"installatore",group:"ripartenze",icon:"mdi:restart-alert",title:"Soglie di ripartenza (schema 03)",help:S("I tre parametri del menu installatore della caldaia (Parametri \u203A Gestione accumuli h2o) che decidono quando esce dall'ECO STOP: basta che una delle tre sonde scenda alla sua soglia. Sono gli stessi del display della caldaia.","Solo per regolare quanto spesso riparte la caldaia. Valori troppo bassi lasciano il puffer freddo e i termosifoni tiepidi; troppo alti la fanno ripartire spesso. Se la caldaia rifiuta un valore, la riga torna a quello di prima."),fields:[{kind:"number",entity:f.prt87,label:"Delta del puffer (PRT 87)",hint:"Riparte quando b-dx (PUF.H) scende a set puffer meno questo valore.",help:S("PRT 87 \xABDelta acc. h2o tecnica\xBB: la caldaia riparte quando la sua sonda PUF.H, nel pozzetto b-dx del CLESS (camera alta, lato caldaia), scende di tanti gradi sotto il set puffer. \xC8 la ripartenza tipica a casa ferma, quando il puffer si raffredda piano. Con \xABSoglie calcolate dalla caldaia\xBB la centralina ferma la pompa dei termosifoni proprio a set puffer meno questo valore.","Pi\xF9 alto: pause pi\xF9 lunghe e accensioni pi\xF9 rare, ma il puffer scende pi\xF9 freddo prima di ripartire. Set puffer meno delta deve restare almeno pari alla pedesoglia.","10\u201320 \xB0C (fabbrica 10; la caldaia accetta al massimo 20).")},{kind:"number",entity:f.prt88,label:"Pedesoglia del puffer (PRT 88)",hint:"Riparte quando c-dx (PUF.L) scende a questa temperatura.",help:S("PRT 88 \xABPedesoglia h2o tecnica\xBB: soglia fissa sulla sonda PUF.L (pozzetto c-dx, la stessa del set puffer). La caldaia riparte quando c-dx scende a questa temperatura, anche se b-dx \xE8 ancora caldo: succede quando la pompa dei termosifoni manda nel CLESS il ritorno freddo.","Pi\xF9 bassa: le chiamate brevi dei termosifoni non fanno ripartire la caldaia. Troppo bassa: riparte con l'acqua molto fredda (condensa).","40 \xB0C (fabbrica 45).")},{kind:"number",entity:f.prt86,label:"Delta dell'acqua calda (PRT 86)",hint:"Riparte per l'acqua calda quando S. BOILER scende a set acqua calda meno questo valore.",help:S("PRT 86 \xABDelta acc. h2o sani\xBB: la caldaia passa a scaldare l'acqua sanitaria quando S. BOILER scende di tanti gradi sotto il set dell'acqua calda. La centralina usa lo stesso valore per sapere quando la caldaia sta davvero scaldando l'acqua calda (e fermare la pompa dei termosifoni).","In inverno meglio basso, per avere sempre acqua calda. In estate (solo acqua calda) 8\u201310 la fa ripartire meno spesso e lascia pi\xF9 spazio al solare.","5 \xB0C in inverno (fabbrica 5).")}]},{id:"pompa",group:"pompa",icon:"mdi:pump",title:"Quando pu\xF2 girare la pompa",help:S("La pompa dei termosifoni parte quando il termostato chiama (lo Shelly segue il termostato). La centralina del locale caldaia pu\xF2 solo fermarla, per due motivi: il puffer \xE8 troppo freddo, oppure la caldaia sta scaldando l'acqua calda sanitaria, che ha la precedenza. Il blocco arriva allo Shelly in rete e, se la rete cade, da un filo; se la centralina \xE8 spenta o il filo \xE8 staccato, la pompa segue il solo termostato.","Per decidere se i termosifoni devono aspettare il puffer caldo e se fermarsi mentre la caldaia fa l'acqua calda."),fields:[{kind:"toggle",entity:f.ripartenza,label:"Aspetta la carica quando la caldaia riparte",hint:"Alla ripartenza la pompa resta ferma finch\xE9 la caldaia non ha riscaldato b-dx.",help:S("Quando la caldaia esce dall'ECO STOP la pompa dei termosifoni si ferma sempre, qualunque sia b-dx in quel momento: durante l'accensione (circa 13 minuti) non svuota il CLESS e ai termosifoni non arriva acqua tiepida. Torna libera quando b-dx (PUF.H) arriva alla soglia con la caldaia in LAVORO e il suo circolatore acceso senza pause, oppure quando c-dx (PUF.L) si avvicina al set (perch\xE9 la caldaia non vada in ECO STOP a pompa ferma), oppure dopo 30 minuti. Nei 10 minuti successivi si ferma anche lei quando si ferma il circolatore della caldaia (anticondensa); poi resta libera fino al prossimo ECO STOP. In ECO STOP non la ferma mai. Esclude \xABAspetta il puffer caldo\xBB.","Il 7/12 sera, senza attesa, la pompa ha portato il puffer da 43 a 24 \xB0C durante l'accensione e il circolatore della caldaia ha fatto tre strappi.","Acceso.")},{kind:"number",entity:f.ripB,label:"Libera la pompa con b-dx da",hint:"Temperatura di b-dx (la sonda PUF.H della caldaia) per far ripartire la pompa.",showWhen:{[f.ripartenza]:!0},help:S("Sotto questa temperatura di b-dx, alla ripartenza della caldaia la pompa aspetta.","Pi\xF9 alta: termosifoni pi\xF9 caldi alla partenza ma attesa pi\xF9 lunga.","50 \xB0C.")},{kind:"number",entity:f.ripMin,label:"\u2026con il circolatore della caldaia acceso da",hint:"Minuti senza pause del circolatore della caldaia, cio\xE8 finiti gli strappi dell'anticondensa (parte a circa 56 \xB0C, si ferma a circa 53).",showWhen:{[f.ripartenza]:!0},help:S("La pompa riparte solo quando il circolatore della caldaia gira da questi minuti senza fermarsi: prima l'acqua fredda dei termosifoni lo farebbe fermare di nuovo.","Il 7/12 sera uno strappo \xE8 arrivato dopo 4 minuti di circolatore acceso: se lo vedi ancora, porta a 5.","3\u20135 minuti.")},{kind:"number",entity:f.ripC,label:"Parte comunque con c-dx a set meno",hint:"Gradi prima del set puffer a cui la pompa parte in ogni caso, perch\xE9 la caldaia non vada in ECO STOP a pompa ferma.",showWhen:{[f.ripartenza]:!0},help:S("La caldaia va in ECO STOP quando c-dx (PUF.L) arriva al set puffer: qualche grado prima la pompa parte comunque, cos\xEC la caldaia continua a lavorare invece di fermarsi e ripartire.","Di rado.","5 \xB0C.")},{kind:"toggle",entity:f.attende,label:"Aspetta il puffer caldo",hint:"Acceso: con il puffer freddo la pompa resta ferma anche se il termostato chiama. Spento: parte subito.",showWhen:{[f.ripartenza]:!1},help:S("Acceso: la pompa resta ferma finch\xE9 b-sx (la sonda della centralina) \xE8 sotto la soglia di blocco e riparte sopra quella di ripresa, cos\xEC ai termosifoni arriva solo acqua calda. Spento: la pompa parte appena il termostato chiama, a qualunque temperatura del puffer.","Spento dal 5/12/2026 per prova: si guarda se, partendo subito, la temperatura di ritorno oscilla meno e la caldaia si accende meno.")},{kind:"toggle",entity:f.soglieCaldaia,label:"Soglie calcolate dalla caldaia",hint:"Ferma sotto set puffer meno delta del puffer (PRT 87) e riparte 2 \xB0C sopra. Spento: le scegli qui sotto.",showWhen:{[f.ripartenza]:!1,[f.attende]:!0},help:S("Acceso: la centralina legge dalla caldaia il set puffer e il delta del puffer e scrive da sola le due soglie: blocco = set \u2212 delta (il punto in cui la caldaia riparte), ripresa = 2 \xB0C sopra. Spento: le soglie si scelgono a mano, ma il blocco non pu\xF2 superare set \u2212 delta, altrimenti il puffer non scenderebbe mai abbastanza da far ripartire la caldaia.","Lascialo acceso: le soglie seguono da sole ogni cambio del set o del delta.","Acceso.")},{kind:"number",entity:f.blocco,label:"Ferma la pompa sotto",hint:"Temperatura di b-sx (sonda della centralina) sotto cui la pompa resta ferma.",showWhen:{[f.ripartenza]:!1,[f.attende]:!0,[f.soglieCaldaia]:!1},help:S("Sotto questa temperatura di b-sx la pompa dei termosifoni resta ferma anche se il termostato chiama. La centralina non la lascia salire oltre set puffer meno delta del puffer.","Con le soglie scelte a mano: pi\xF9 alta, i termosifoni partono pi\xF9 caldi ma aspettano di pi\xF9.")},{kind:"number",entity:f.libera,label:"Fa ripartire la pompa sopra",hint:"Temperatura di b-sx (sonda della centralina) sopra cui la pompa torna libera.",showWhen:{[f.ripartenza]:!1,[f.attende]:!0,[f.soglieCaldaia]:!1},help:S("Una pompa ferma per il puffer freddo riparte quando b-sx supera questa temperatura. Sta tra la soglia di blocco + 0,5 \xB0C e set puffer \u2212 5 \xB0C.","Tienila un paio di gradi sopra il blocco, cos\xEC la pompa non si accende e si spegne di continuo.")},{kind:"number",entity:f.carica,label:"Non fermarla se la caldaia carica da",hint:"Con la caldaia in LAVORO e l'acqua almeno a questa temperatura non nasce un blocco nuovo.",showWhen:{[f.ripartenza]:!1,[f.attende]:!0},help:S("Mentre la caldaia carica il puffer (stato LAVORO e acqua della caldaia almeno a questa temperatura) b-sx oscilla attorno alla soglia ma il calore sta arrivando: la centralina non ferma la pompa. Un blocco gi\xE0 in corso aspetta comunque la soglia di ripresa.","Di rado: alzala se la pompa parte troppo presto durante le accensioni.","50 \xB0C.")},{kind:"toggle",entity:f.fermaSanit,label:"Ferma mentre la caldaia fa l'acqua calda",hint:"L'acqua calda ha la precedenza: mentre la caldaia la scalda, il calore va tutto al CLESS.",help:S("Quando la caldaia scalda davvero l'acqua sanitaria (S. BOILER sceso a set acqua calda meno PRT 86, caldaia in LAVORO con il suo circolatore acceso) la centralina ferma la pompa dei termosifoni, cos\xEC il calore va all'acqua calda (S. BOILER, pozzetto a-acs). Non c'\xE8 un tempo massimo: l'acqua calda ha la precedenza.","Lascialo acceso.","Acceso.")},{kind:"number",entity:f.sanitMargine,label:"Riparte quando all'acqua calda mancano",hint:"Gradi al set dell'acqua calda: la pompa riparte poco prima della fine. 0 = solo a fine sanitario.",showWhen:{[f.fermaSanit]:!0},help:S("Verso la fine del sanitario, quando a S. BOILER mancano questi gradi al set, la pompa torna libera fino alla fine. Cos\xEC i termosifoni cominciano a togliere calore al puffer e la caldaia non va in ECO STOP per ripartire pochi minuti dopo.","Di rado.","2 \xB0C.")}]},{id:"avvisi",group:"avvisi",icon:"mdi:bell-ring-outline",title:"Avvisi della caldaia",help:S("Gli avvisi che arrivano sul telefono per la caldaia: quando resta spenta e quando va svuotato il vano della cenere.","Per cambiare dopo quanto arrivano."),fields:[{kind:"toggle",entity:f.avviso,label:"Avvisa se la caldaia resta spenta",hint:"Senza programma settimanale e con qualcuno in casa. Non la riaccende.",help:S("Manda un avviso sul telefono se la caldaia resta spenta pi\xF9 dei minuti indicati, senza programma settimanale e con qualcuno in casa. La caldaia deve restare accesa per l'acqua calda: di solito vuol dire un allarme o una mancanza di corrente.","Lascialo acceso.","Acceso.")},{kind:"number",entity:f.avvisoMin,label:"Dopo quanti minuti di caldaia spenta",showWhen:{[f.avviso]:!0},help:S("Quanto deve restare spenta la caldaia prima dell'avviso.","Allungalo se la caldaia si ferma spesso per brevi pulizie.","20 minuti.")},{kind:"number",entity:f.cenere,label:"Svuotare la cenere ogni",hint:"Chili di pellet bruciati tra una pulizia e l'altra del vano dei compattatori.",help:S("Quando il pellet bruciato dall'ultima pulizia arriva a questi chili, la scheda della caldaia e il display della centralina chiedono di svuotare il vano dei compattatori, e arriva un avviso.","Si ritara alla pulizia, guardando quanto \xE8 pieno il vano. Il 7/12/2026, con circa 680 kg, era pieno al 20 %.","650 kg.")}]},{id:"docce",group:"taratura",icon:"mdi:shower-head",title:"Stima delle docce",advanced:!0,help:S("Come la scheda conta le docce disponibili nel CLESS: di ogni zona dell'accumulo conta solo il calore sopra una temperatura minima.","Quando le docce stimate non tornano con quelle vere."),fields:[{kind:"number",entity:f.zona,label:"Temperatura minima di una zona",hint:"Sotto questa temperatura il calore di una zona non conta per le docce.",help:S("Le docce si contano su quattro zone dell'accumulo (una per sonda): di ogni zona conta il calore sopra questa temperatura, perch\xE9 sotto la serpentina sanitaria non riesce pi\xF9 a prelevarlo.","Alzala se le docce stimate sono pi\xF9 di quelle vere, abbassala nel caso opposto.","43 \xB0C.")}]},{id:"pellet",group:"taratura",icon:"mdi:grain",title:"Consumo di pellet",advanced:!0,help:S("I valori con cui la scheda stima quanto pellet consuma la caldaia (non c'\xE8 un sensore del pellet).","Si ritarano una volta, confrontando la stima con i sacchi realmente usati."),fields:[{kind:"number",entity:"input_number.caldaia_pellet_kg_h_min",label:"Consumo a potenza minima (30 %)",hint:"Chili all'ora quando la caldaia modula al minimo.",help:S("I chili di pellet all'ora quando la caldaia modula al minimo.","Per la stima del consumo.")},{kind:"number",entity:"input_number.caldaia_pellet_kg_h_max",label:"Consumo a potenza 100 %",hint:"Chili all'ora quando la caldaia lavora al massimo.",help:S("I chili di pellet all'ora quando la caldaia lavora al massimo.","Per la stima del consumo.")},{kind:"number",entity:"input_number.caldaia_pellet_kg_h_mantenimento",label:"Consumo in stand-by e spegnimento",hint:"Chili all'ora durante lo stand-by e lo spegnimento.",help:S("I chili all'ora consumati durante lo stand-by e lo spegnimento.","Per la stima del consumo.")},{kind:"number",entity:"input_number.caldaia_pellet_g_accensione",label:"Consumo per accensione",hint:"Grammi di pellet usati a ogni accensione.",help:S("I grammi di pellet usati a ogni accensione.","Per la stima del consumo.")},{kind:"number",entity:"input_number.caldaia_pellet_fattore",label:"Fattore di taratura",hint:"Pellet realmente consumato diviso la stima: 1,10 = la stima \xE8 bassa del 10 %.",help:S("Pellet realmente consumato diviso la stima: 1,10 significa che la stima \xE8 bassa del 10 %.","Dopo aver finito un sacco o una scorta, per allineare la stima alla realt\xE0.","1,00 finch\xE9 non hai un confronto.")}]},{id:"solare",group:"taratura",icon:"mdi:solar-power-variant",title:"Collettore solare",advanced:!0,help:S("I valori con cui la scheda stima la temperatura del collettore e la resa del sole: posizione dei pannelli, quanto si scaldano e quanto ci mettono.","Si ritarano confrontando la stima con il display del regolatore, a pompa ferma e con il sole pieno; altrimenti lasciali come sono."),fields:[{kind:"number",entity:"input_number.solare_termico_k",label:"Riscaldamento al sole",hint:"Di quanti gradi il collettore fermo supera l'aria per ogni W/m\xB2 di sole sul piano.",help:S("Quanto si scalda il collettore a pompa ferma per ogni W/m\xB2 di sole: pi\xF9 \xE8 alto, pi\xF9 la stima \xE8 calda.","Alzalo se la stima \xE8 pi\xF9 fredda del display del regolatore a sole pieno, abbassalo nel caso opposto.","0,078 (ritarato il 15/10/2026).")},{kind:"number",entity:"input_number.solare_termico_tau",label:"Inerzia del collettore",hint:"Quanto tempo ci mette a scaldarsi e a raffreddarsi.",help:S("La costante di tempo con cui la stima segue la temperatura che il sole richiederebbe.","Alzala se la stima sale e scende troppo in fretta rispetto al display, abbassala nel caso opposto.","120 minuti (ritarato il 15/10/2026).")},{kind:"number",entity:"input_number.solare_termico_inclinazione",label:"Inclinazione dei collettori",hint:"Rispetto all'orizzontale: 0\xB0 piatti, 90\xB0 verticali.",help:S("L'inclinazione reale dei pannelli, per calcolare quanto sole ricevono.","Si cambia solo se si spostano i pannelli.","22\xB0.")},{kind:"number",entity:"input_number.solare_termico_orientamento",label:"Orientamento dei collettori",hint:"180\xB0 \xE8 sud, 270\xB0 \xE8 ovest.",help:S("La direzione verso cui guardano i pannelli.","Si cambia solo se si spostano i pannelli.","270\xB0 (ovest).")},{kind:"number",entity:"input_number.solare_fattore_stazione",label:"Correzione del sensore di sole",hint:"Il sensore della stazione legge circa il 54 % del satellite: 1,6 lo porta a valori reali.",help:S("Moltiplica il sole misurato dalla stazione per ottenere i W/m\xB2 reali nei grafici di confronto con il satellite e l'allsky. Non cambia il sensore originale.","Si ritara se il sensore viene spostato o sostituito.","1,6.")},{kind:"number",entity:"input_number.solare_pannello_fattore_sereno",label:"Correzione del cielo sereno",hint:"Aggiusta la previsione della massima del pannello nelle giornate limpide.",help:S("Moltiplica il sole a cielo sereno usato per prevedere la massima del pannello.","Si ritara dopo qualche giornata limpida, confrontando la massima prevista con quella raggiunta.","1,00.")},{kind:"toggle",entity:"input_boolean.solare_orizzonte_attivo",label:"Considera colline e alberi",hint:"Toglie il sole diretto quando il terreno lo nasconde (profilo misurato con l'allsky).",help:S("Quando il sole \xE8 sotto il profilo del terreno, nelle previsioni conta solo la luce diffusa.","Spegnilo solo per confrontare le previsioni senza il terreno.","Acceso.")}]}];function xe(a,r){let e=typeof a=="number"?a:Number(a);return Number.isFinite(e)?e:r}function Po(a){return!a||a.state==="unavailable"||a.state==="unknown"}function Ia(a){let r={};for(let e of Object.values(f)){let t=a[e];if(Po(t))continue;let o=Number(t.state);r[e]={on:t.state==="on",value:Number.isFinite(o)?o:null}}return r}function Ba(a,r){if(!a.showWhen)return!0;for(let[e,t]of Object.entries(a.showWhen)){let o=r[e];if(!Po(o)&&o.state==="on"!==t)return!1}return!0}function qo(a,r=Ma){let e=[],t=Ia(a);for(let o of r){let i=[];for(let u of o.fields){let p=a[u.entity];if(!p||!Ba(u,a))continue;let g=p.state==="unavailable"||p.state==="unknown",c=u.kind==="climate",h=null;u.kind==="number"&&!g&&Number.isFinite(Number(p.state))&&(h=Number(p.state)),c&&!g&&p.attributes.temperature!==null&&p.attributes.temperature!==void 0&&Number.isFinite(Number(p.attributes.temperature))&&(h=Number(p.attributes.temperature));let U=u.kind==="select"&&Array.isArray(p.attributes.options)?p.attributes.options.map(String):[],F=u.kind==="select"?U.map(k=>({value:k,label:ke(k)?Te[ke(k)]:k})):void 0;i.push({kind:u.kind,entity:u.entity,...F?{choices:F,choice:g?null:U.includes(p.state)?p.state:null}:{},domain:u.entity.split(".")[0],label:u.label,hint:u.hint,help:u.help,on:p.state==="on",value:h,unit:c?"\xB0C":String(p.attributes.unit_of_measurement??""),min:c?xe(p.attributes.min_temp,30):xe(p.attributes.min,0),max:c?xe(p.attributes.max_temp,90):xe(p.attributes.max,100),step:xe(c?p.attributes.target_temp_step:p.attributes.step,1)||1,unavailable:g})}if(!i.length)continue;let n=o.master?i.find(u=>u.entity===o.master):void 0,s=n?i.filter(u=>u!==n):i,l={id:o.id,group:o.group,icon:o.icon,title:o.title,advanced:!!o.advanced,help:o.help,master:n,rows:s,ctx:t,summary:"",notes:[],warnings:[]};e.push(_o(l))}return e}function Ao(a){let r=String(a),e=r.indexOf(".");return e<0?0:r.length-e-1}function pt(a,r,e,t){let o=r+Math.round((a-r)/t)*t,i=Math.min(e,Math.max(r,o));return Number(i.toFixed(Ao(t)))}function Vo(a,r,e,t,o){return pt((a??e)+r*o,e,t,o)}function zo(a){if(a.value===null)return"\u2013";let r=Ao(a.step);return`${a.value.toFixed(r)}${a.unit?` ${a.unit}`:""}`}function To(a,r){return a.domain==="climate"?{domain:"climate",service:"set_temperature",data:{entity_id:a.entity,temperature:r}}:a.domain==="number"?{domain:"number",service:"set_value",data:{entity_id:a.entity,value:r}}:{domain:"input_number",service:"set_value",data:{entity_id:a.entity,value:r}}}function Oo(a){return{domain:a.domain==="switch"?"switch":"input_boolean",service:a.on?"turn_off":"turn_on",data:{entity_id:a.entity}}}function Ho(a,r){return{domain:"select",service:"select_option",data:{entity_id:a.entity,option:r}}}function Za(a){return a?.choices?.find(r=>r.value===a.choice)?.label??"\u2013"}var Se=3e4;function Wo(a,r,e){let t=[],o={},i=a.map(n=>{let s=n.rows.map(l=>{let u=r[l.entity];return!u||l.kind==="toggle"||l.kind==="select"?l:e>=u.until||l.value===u.value?(t.includes(l.entity)||t.push(l.entity),l):(o[l.entity]=u,{...l,value:u.value,saving:!0})});return{...n,rows:s}});return Object.keys(o).length?{sections:i.map(n=>{let s={...n.ctx};for(let[l,u]of Object.entries(o))s[l]&&(s[l]={...s[l],value:u.value});return _o({...n,ctx:s})}),settled:t}:{sections:i,settled:t}}var Le=(a,r)=>a.find(e=>e.entity===r);function Ue(a){return!a||a.value===null?"\u2013":zo(a).replace(".",",")}function Fe(a){return a&&a.value!==null?zo({value:a.value,unit:"",step:a.step}).replace(".",","):"\u2013"}function A(a){return(Math.round(a*10)/10).toString().replace(".",",")}var V=(a,r)=>a[r]?.value??null,ie=(a,r)=>a[r]?a[r].on:null;function Qa(a,r){let e=o=>Le(r,o),t=a.ctx;if(a.master?.unavailable)return"Non disponibile";switch(a.id){case"caldaia":return[...e(f.setPuffer)?[`Puffer ${Ue(e(f.setPuffer))}${e(f.curva)?.on?" (curva)":""}`]:[],...e(f.setBoiler)?[`acqua calda ${Ue(e(f.setBoiler))}`]:[],...e(f.stagione)?.choice?[Za(e(f.stagione))]:[]].join(" \xB7 ");case"installatore":{let o=V(t,f.setPuffer),i=e(f.prt87)?.value??null,n=e(f.prt88)?.value??null,s=V(t,f.setBoiler),l=e(f.prt86)?.value??null,u=[...i!==null?[o!==null?`b-dx ${A(o-i)} \xB0C`:`b-dx set \u2212 ${A(i)} \xB0C`]:[],...n!==null?[`c-dx ${A(n)} \xB0C`]:[],...l!==null?[s!==null?`S. BOILER ${A(s-l)} \xB0C`:`S. BOILER set \u2212 ${A(l)} \xB0C`]:[]];return u.length?`Riparte a ${u.join(" \xB7 ")}`:`${r.length} ${r.length===1?"impostazione":"impostazioni"}`}case"pompa":{let o=[],i=ie(t,f.attende);if(ie(t,f.ripartenza))o.push(`Alla ripartenza aspetta b-dx ${V(t,f.ripB)!==null?`${A(V(t,f.ripB))} \xB0C`:"caldo"}`);else if(i===!1)o.push("Parte subito");else if(i===!0){let s=V(t,f.blocco),l=V(t,f.libera);o.push(s!==null&&l!==null?`Ferma sotto ${A(s)} \xB0C, riparte sopra ${A(l)} \xB0C`:"Aspetta il puffer caldo")}let n=ie(t,f.fermaSanit);return n!==null&&o.push(n?"ferma durante l'acqua calda":"gira anche durante l'acqua calda"),o.join(" \xB7 ")||`${r.length} impostazioni`}case"avvisi":{let o=[],i=ie(t,f.avviso);return i!==null&&o.push(i?`Caldaia spenta da ${V(t,f.avvisoMin)!==null?`${A(V(t,f.avvisoMin))} min`:"\u2013"}`:"Caldaia spenta: nessun avviso"),V(t,f.cenere)!==null&&o.push(`cenere ogni ${A(V(t,f.cenere))} kg`),o.join(" \xB7 ")}case"docce":return`Conta il calore sopra ${Ue(e(f.zona))}`;case"pellet":return`${Fe(e("input_number.caldaia_pellet_kg_h_min"))}\u2013${Ue(e("input_number.caldaia_pellet_kg_h_max"))} \xB7 fattore ${Fe(e("input_number.caldaia_pellet_fattore"))}`;case"solare":return`k ${Fe(e("input_number.solare_termico_k"))} \xB7 inerzia ${Ue(e("input_number.solare_termico_tau"))} \xB7 ${Fe(e("input_number.solare_termico_inclinazione"))}\xB0 verso ${Fe(e("input_number.solare_termico_orientamento"))}\xB0`;default:{let o=r.length;return`${o} ${o===1?"impostazione":"impostazioni"}`}}}function Ya(a,r){let e=a.ctx,t=o=>Le(r,o)?.value??V(e,o);if(a.id==="caldaia"){let o=Le(r,f.curva);if(!o||o.unavailable)return[];let i=t(f.setPuffer),n=Ce({on:o.on,calc:V(e,f.calcolo),min:null,mean:null,wind:null,current:i});return[Ne(n,i)]}if(a.id==="installatore"){let o=V(e,f.setPuffer),i=t(f.prt87),n=t(f.prt88),s=V(e,f.setBoiler),l=t(f.prt86),u=[];return o!==null&&i!==null&&u.push(`b-dx (PUF.H) scende a ${A(o-i)} \xB0C (set ${A(o)} \u2212 ${A(i)})`),n!==null&&u.push(`c-dx (PUF.L) scende a ${A(n)} \xB0C`),s!==null&&l!==null&&u.push(`l'acqua calda (S. BOILER) scende a ${A(s-l)} \xB0C (set ${A(s)} \u2212 ${A(l)})`),u.length?[`Con i valori di adesso la caldaia riparte quando ${u.join(", oppure ")}: basta una delle ${u.length===3?"tre":"due"}.`]:[]}if(a.id==="pompa"){let o=[],i=ie(e,f.attende),n=ie(e,f.soglieCaldaia),s=V(e,f.blocco),l=V(e,f.libera),u=V(e,f.setPuffer),p=V(e,f.prt87);if(ie(e,f.ripartenza)){let c=V(e,f.ripB),h=V(e,f.ripMin),U=V(e,f.ripC),F=u!==null&&U!==null?` o con c-dx a ${A(u-U)} \xB0C (set ${A(u)} \u2212 ${A(U)})`:"";o.push(`Quando la caldaia riparte la pompa resta ferma finch\xE9 b-dx arriva a ${c!==null?A(c):"\u2013"} \xB0C con il circolatore della caldaia acceso da ${h!==null?A(h):"\u2013"} minuti${F}, o al massimo per 30 minuti; per 10 minuti si ferma ancora con il circolatore della caldaia. Poi resta libera fino al prossimo ECO STOP; in ECO STOP parte appena il termostato chiama.`)}else if(i===!1)o.push("La pompa parte appena il termostato chiama, a qualunque temperatura del puffer.");else if(i===!0&&s!==null&&l!==null){let c=n&&u!==null&&p!==null?` Le soglie seguono la caldaia: set puffer ${A(u)} \u2212 delta ${A(p)} = ${A(u-p)} \xB0C, il punto in cui la caldaia riparte.`:"";o.push(`Con il termostato che chiama, la pompa resta ferma finch\xE9 b-sx \xE8 sotto ${A(s)} \xB0C e riparte sopra ${A(l)} \xB0C.${c}`)}let g=ie(e,f.fermaSanit);if(g){let c=V(e,f.setBoiler),h=V(e,f.prt86),U=V(e,f.sanitMargine),F=c!==null&&h!==null?` (da quando S. BOILER scende a ${A(c-h)} \xB0C)`:"",k=U!==null&&U>0&&c!==null?`riparte quando S. BOILER arriva a ${A(c-Math.min(U,h!==null?h-1:U))} \xB0C`:"riparte a fine sanitario";o.push(`Mentre la caldaia scalda l'acqua calda${F} la pompa resta ferma e ${k}.`)}else g===!1&&o.push("La pompa gira anche mentre la caldaia scalda l'acqua calda: l'acqua sanitaria si scalda pi\xF9 piano.");return o}return[]}function $a(a,r){let e=a.ctx,t=l=>Le(r,l)?.value??V(e,l),o=t(f.setPuffer),i=t(f.setBoiler),n=t(f.prt87),s=t(f.prt88);return a.id==="caldaia"&&o!==null&&i!==null&&i>o?[`Il set dell'acqua calda (${A(i)} \xB0C) \xE8 sopra il set puffer (${A(o)} \xB0C): l'acqua sanitaria si scalda col calore del puffer e non ci arriverebbe.`]:a.id==="installatore"&&o!==null&&n!==null&&s!==null&&o-n<s?[`Set puffer meno delta (${A(o-n)} \xB0C) \xE8 sotto la pedesoglia (${A(s)} \xB0C): dovrebbe restare almeno pari, altrimenti conta solo la pedesoglia.`]:[]}function _o(a){let r=a.master?[a.master,...a.rows]:a.rows;return{...a,summary:Qa(a,r),notes:Ya(a,r),warnings:$a(a,r)}}var jo="impianto-settings-dialog",G=class extends _{constructor(){super(...arguments);this._open=null;this._help=null;this._thermoBusy=!1;this._error="";this._casa=null;this._casaTest="";this._casaEdits={};this._pending={};this._choicePending={};this._timers=new Map;this._onKey=e=>{e.key==="Escape"&&(this._help?this._help=null:this._close())}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._casaCall({type:"riscaldamento_casa/info"},!0)}async _casaCall(e,t=!1){let o=this.hass?.callWS;if(!o)return!1;try{return this._casa=await o.call(this.hass,e),this._error="",!0}catch(i){let n=i instanceof Error?i.message:i?.message??String(i);return t||(this._error=`Impossibile salvare: ${n}`),!1}}_casaSet(e){this._casaEdits={...this._casaEdits,...e},this._casaTimer&&window.clearTimeout(this._casaTimer),this._casaTimer=window.setTimeout(()=>void this._casaFlush(),500)}async _casaFlush(){this._casaTimer&&window.clearTimeout(this._casaTimer),this._casaTimer=void 0;let e=this._casaEdits;if(!Object.keys(e).length)return;let t=await this._casaCall({type:"riscaldamento_casa/update",settings:e});if(this._casaEdits=Object.fromEntries(Object.entries(this._casaEdits).filter(([o,i])=>t&&e[o]!==i)),!t){let o=this._error;await this._casaCall({type:"riscaldamento_casa/info"},!0),this._error=o}}_casaView(){return this._casa?{...this._casa,settings:{...this._casa.settings,...this._casaEdits}}:null}get _readOnly(){return this.hass.user?.is_admin===!1}async _casaLink(){try{await this.hass.callWS.call(this.hass,{type:"riscaldamento_casa/link"}),window.setTimeout(()=>void this._casaCall({type:"riscaldamento_casa/info"},!0),5e3)}catch(e){this._error=`Non collegato: ${e instanceof Error?e.message:e?.message??String(e)}`}}async _testAlert(){this._casaTest="Invio\u2026";try{let e=this.hass.callWS;await this._casaFlush();let t=await e.call(this.hass,{type:"riscaldamento_casa/test"});this._casaTest=t.telefoni.length?`Mandata a ${t.telefoni.length===1?"un telefono":`${t.telefoni.length} telefoni`}: controllate che arrivi.`:"Nessun telefono: scegli almeno una persona con l'app di Home Assistant."}catch(e){this._casaTest=`Non riuscita: ${e instanceof Error?e.message:e?.message??String(e)}`}}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._casaFlush(),this._confirm?.remove();for(let e of this._timers.values())window.clearTimeout(e);this._timers.clear(),this._expiry&&window.clearTimeout(this._expiry)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}async _call(e,t,o){try{this._error="",await this.hass.callService(e,t,o)}catch(i){this._error=`Impossibile salvare: ${i instanceof Error?i.message:String(i)}`}}_choose(e,t){if(this._confirm||e.choice===t.value)return;let o=document.createElement("impianto-confirm-dialog");o.heading=`Passare a ${t.label}?`,o.lines=["Cambia la stagione sulla caldaia, come dal display. Il cambio viene scritto nella memoria della caldaia (EEPROM, al massimo 20 scritture al giorno)."],o.confirmLabel="Cambia",o.addEventListener("confirmed",()=>{this._choicePending={...this._choicePending,[e.entity]:{option:t.value,until:Date.now()+Se}},this._expiry&&window.clearTimeout(this._expiry),this._expiry=window.setTimeout(()=>this.requestUpdate(),Se+100);let i=Ho(e,t.value);this._call(i.domain,i.service,i.data).then(()=>{if(this._error){let{[e.entity]:n,...s}=this._choicePending;this._choicePending=s}})}),o.addEventListener("closed",()=>{this._confirm=void 0}),document.body.appendChild(o),this._confirm=o}_toggle(e){let t=Oo(e);this._call(t.domain,t.service,t.data)}_setNumber(e,t){this._pending[e.entity]={value:t,until:Date.now()+Se},this.requestUpdate(),this._expiry&&window.clearTimeout(this._expiry),this._expiry=window.setTimeout(()=>this.requestUpdate(),Se+100);let o=this._timers.get(e.entity);o&&window.clearTimeout(o),this._timers.set(e.entity,window.setTimeout(()=>{this._timers.delete(e.entity);let i=To(e,this._pending[e.entity]?.value??t);this._call(i.domain,i.service,i.data).then(()=>{this._error&&delete this._pending[e.entity]})},600))}_step(e,t){this._setNumber(e,Vo(e.value,t,e.min,e.max,e.step))}_typed(e,t){let o=t.target.value.replace(",","."),i=Number(o);if(o.trim()===""||!Number.isFinite(i)){t.target.value=e.value===null?"":String(e.value);return}this._setNumber(e,pt(i,e.min,e.max,e.step))}_toggleBlock(e){this._open=this._open===e?null:e,this._open&&this.updateComplete.then(()=>this.renderRoot.querySelector(".block.open")?.scrollIntoView({block:"nearest",behavior:"smooth"}))}_helpBtn(e,t){return t?d`<button class="why" aria-label="Quando serve: ${e}" @click=${o=>{o.stopPropagation(),this._help={title:e,help:t}}}>Quando serve?</button>`:m}_renderRow(e){let t=d`
      <div class="txt">
        <div class="lab">${e.label}</div>
        <div class="hint">${e.hint??e.help?.what??""} ${this._helpBtn(e.label,e.help)}</div>
      </div>
    `;if(e.kind==="toggle")return d`
        <div class="row tog">
          ${t}
          <button
            class=${e.on?"sw on":"sw"}
            role="switch"
            aria-checked=${e.on?"true":"false"}
            aria-label=${e.label}
            ?disabled=${e.unavailable}
            @click=${()=>this._toggle(e)}
          ><span class="knob"></span></button>
        </div>
      `;if(e.kind==="select"){let o=this._choicePending[e.entity],i=!!o&&Date.now()<o.until&&e.choice!==o.option,n=i?o.option:e.choice;return d`
        <div class="row">
          ${t}
          <div class="seg" role="radiogroup" aria-label=${e.label}>
            ${(e.choices??[]).map(s=>d`<button
                class=${n===s.value?"on":""}
                role="radio"
                aria-checked=${n===s.value?"true":"false"}
                ?disabled=${e.unavailable||i}
                @click=${()=>this._choose(e,s)}
              >${s.label}${i&&n===s.value?" \u2026":""}</button>`)}
          </div>
        </div>
      `}return d`
      <div class="row">
        ${t}
        <div class="num">
          <button class="st" aria-label="Diminuisci" ?disabled=${e.unavailable||e.value!==null&&e.value<=e.min} @click=${()=>this._step(e,-1)}>−</button>
          <input
            type="text"
            inputmode="decimal"
            class=${e.saving?"saving":""}
            .value=${e.value===null?"":String(e.value)}
            ?disabled=${e.unavailable}
            aria-label=${e.label}
            @change=${o=>this._typed(e,o)}
          />
          <span class="unit">${e.unit}</span>
          <button class="st" aria-label="Aumenta" ?disabled=${e.unavailable||e.value!==null&&e.value>=e.max} @click=${()=>this._step(e,1)}>+</button>
        </div>
      </div>
    `}_renderBlock(e){let t=this._open===e.id,o=e.master;return d`
      <section class="block ${t?"open":""}">
        <div class="bh" role="button" tabindex="0" aria-expanded=${t?"true":"false"} @click=${()=>this._toggleBlock(e.id)} @keydown=${i=>{i.target===i.currentTarget&&(i.key==="Enter"||i.key===" ")&&(i.preventDefault(),this._toggleBlock(e.id))}}>
          <ha-icon icon=${e.icon}></ha-icon>
          <div class="bt"><div class="bn">${e.title}</div><div class="bs">${e.summary}</div></div>
          ${o?d`<button
                class=${o.on?"sw on":"sw"}
                role="switch"
                aria-checked=${o.on?"true":"false"}
                aria-label=${o.label}
                title=${o.label}
                ?disabled=${o.unavailable}
                @click=${i=>{i.stopPropagation(),this._toggle(o)}}
              ><span class="knob"></span></button>`:m}
          <span class="chev">${t?"\u25BE":"\u25B8"}</span>
        </div>
        ${t?d`<div class="bb">
              <p class="intro">${o?.hint??e.help.what} ${this._helpBtn(e.title,e.help)}</p>
              ${e.warnings.map(i=>d`<p class="note warn">${i}</p>`)}
              ${e.notes.map(i=>d`<p class="note">${i}</p>`)}
              ${e.rows.map(i=>this._renderRow(i))}
            </div>`:m}
      </section>
    `}async _openThermostat(){this._thermoBusy=!0,this._error="";try{let e=this.hass.callWS;if(!e)throw new Error("callWS non disponibile");let t=await e.call(this.hass,{type:"termostato_riscaldamento/info"}),o=document.createElement("termostato-settings-dialog");o.hass=this.hass,o.info=t,document.body.appendChild(o),this._thermoDialog=o}catch(e){this._error=`Termostato non raggiungibile: ${e instanceof Error?e.message:e?.message??String(e)}`}finally{this._thermoBusy=!1}}_renderThermostatBlock(){if(!customElements.get("termostato-settings-dialog"))return m;let e="termostato",t=this._open===e,o={what:"Antigelo, limiti dell'obiettivo, durata del timer, casa vuota, annunci vocali, sensore delle stanze e collegamenti del termostato ambiente. Stanno in una finestra a parte.",when:"Per cambiare come il termostato scalda quando non c'\xE8 il programma, quando la casa \xE8 vuota o quanto deve scendere la casa prima di ripartire."};return d`
      <section class="block ${t?"open":""}">
        <div class="bh" role="button" tabindex="0" aria-expanded=${t?"true":"false"} @click=${()=>this._toggleBlock(e)} @keydown=${i=>{(i.key==="Enter"||i.key===" ")&&this._toggleBlock(e)}}>
          <ha-icon icon="mdi:thermostat"></ha-icon>
          <div class="bt"><div class="bn">Termostato ambiente</div><div class="bs">Antigelo, timer, casa vuota, sensore delle stanze</div></div>
          <span class="chev">${t?"\u25BE":"\u25B8"}</span>
        </div>
        ${t?d`<div class="bb">
              <p class="intro">${o.what} ${this._helpBtn("Termostato ambiente",o)}</p>
              <div class="row"><div class="txt"><div class="lab">Preferenze del termostato</div><div class="hint">Si apre la sua finestra.</div></div><button class="btn" ?disabled=${this._thermoBusy} @click=${()=>void this._openThermostat()}>Apri</button></div>
            </div>`:m}
      </section>
    `}_casaToggle(e,t,o,i,n=!1){return d`<div class="row tog">
      <div class="txt"><div class="lab">${e}</div>${t?d`<div class="hint">${t}</div>`:m}</div>
      <button class=${o?"sw on":"sw"} role="switch" aria-checked=${o?"true":"false"} aria-label=${e} ?disabled=${!n&&this._readOnly} @click=${i}><span class="knob"></span></button>
    </div>`}_casaNumber(e,t,o,i,n,s,l){let u=this._casaView().settings[o],p=g=>this._casaSet({[o]:Math.min(s,Math.max(n,Math.round(g)))});return d`<div class="row">
      <div class="txt"><div class="lab">${e}</div><div class="hint">${t}</div></div>
      <div class="num">
        <button class="st" aria-label="Diminuisci" ?disabled=${u<=n||this._readOnly} @click=${()=>this._casaSet({[o]:$e(this._casaView().settings[o],-1,l,n,s)})}>−</button>
        <input type="text" inputmode="decimal" .value=${ge(String(u))} ?disabled=${this._readOnly} aria-label=${e} @change=${g=>{let c=g.target,h=Number(c.value.replace(",","."));c.value.trim()&&Number.isFinite(h)&&p(h),this.requestUpdate()}} />
        <span class="unit">${i}</span>
        <button class="st" aria-label="Aumenta" ?disabled=${u>=s||this._readOnly} @click=${()=>this._casaSet({[o]:$e(this._casaView().settings[o],1,l,n,s)})}>+</button>
      </div>
    </div>`}_casaBlock(e,t,o,i,n,s){let l=this._open===e;return d`<section class="block ${l?"open":""}">
      <div class="bh" role="button" tabindex="0" aria-expanded=${l?"true":"false"} @click=${()=>this._toggleBlock(e)} @keydown=${u=>{(u.key==="Enter"||u.key===" ")&&(u.preventDefault(),this._toggleBlock(e))}}>
        <ha-icon icon=${t}></ha-icon>
        <div class="bt"><div class="bn">${o}</div><div class="bs">${i}</div></div>
        <span class="chev">${l?"\u25BE":"\u25B8"}</span>
      </div>
      ${l?d`<div class="bb"><p class="intro">${n.what} ${this._helpBtn(o,n)}</p>${s()}</div>`:m}
    </section>`}_renderCasaBlocks(){let e=this._casaView();if(!e)return m;let t=e.settings,o=Date.now(),i=c=>{let h=this.hass.states[c]?.last_changed;return h?` da ${zt(h,o)}`:""},n=c=>String(this.hass.states[c]?.attributes?.friendly_name??c),s=Object.keys(this.hass.states).filter(c=>c.startsWith("sensor.")&&this.hass.states[c].attributes?.device_class==="temperature").concat(t.outdoor&&this.hass.states[t.outdoor]?.attributes?.device_class!=="temperature"?[t.outdoor]:[]).sort((c,h)=>n(c).localeCompare(n(h))),l=Xt(e),u=e.finestre.filter(c=>!c.manca&&!t.windows.some(h=>h.entity===c.entity)),p=this._readOnly?d`<p class="note">Per cambiare queste preferenze serve un utente amministratore di Home Assistant.</p>`:m,g=Ot(e.aperte,o);return d`
      ${this._casaBlock("persone","mdi:account-group-outline","Persone in casa",Ct(e,this.hass.states),{what:"Chi conta per capire se in casa non c'\xE8 nessuno. A casa vuota il termostato va in antigelo e la stufa a pellet non parte col timer (e col programma, se lo scegli nelle sue preferenze), oppure lo chiedono prima sui telefoni, se lo scegli nelle loro preferenze.",when:"Scegli chi porta sempre con s\xE9 il telefono. La posizione la d\xE0 l'app di Home Assistant su ogni telefono, che deve avere il permesso \xABSempre\xBB. Se il router di casa \xE8 in Home Assistant puoi dare a ognuno anche il suo telefono sul Wi-Fi: quando \xE8 collegato la persona \xE8 in casa di sicuro. Sugli iPhone metti \xABIndirizzo Wi-Fi privato\xBB su \xABFisso\xBB per la rete di casa. Se di qualcuno non si sa dov'\xE8, la casa conta come occupata."},()=>d`
        ${p}
        ${t.people.length&&l.length?d`<p class="note warn">Non usa ancora queste persone: ${l.join(", ")}. ${this._readOnly?"":d`<button class="why" @click=${()=>void this._casaLink()}>Collega</button>`}</p>`:m}
        ${e.persone.filter(c=>t.people.includes(c.entity)).map(c=>jt(c,o)).filter(Boolean).map(c=>d`<p class="note warn">${c} Apri l'app di Home Assistant su quel telefono e controlla che la posizione sia su «Sempre».</p>`)}
        ${e.persone.length===0?d`<p class="note">Nessuna persona in Home Assistant: si creano in Impostazioni → Persone.</p>`:m}
        ${e.persone.map(c=>{let h=Wt(e,c.entity);return d`${this._casaToggle(c.nome,Ht(c,this.hass.states[c.entity],o),t.people.includes(c.entity),()=>this._casaSet({people:et(t.people,c.entity)}))}
            ${t.people.includes(c.entity)&&!c.manca&&h.length?d`<div class="row sub"><div class="txt"><div class="hint">Telefono sul Wi-Fi</div></div>
                  <select aria-label="Telefono sul Wi-Fi di ${c.nome}" .value=${ge(t.wifi?.[c.entity]??"")} ?disabled=${this._readOnly} @change=${U=>this._casaSet({wifi:_t(this._casaView().settings.wifi,c.entity,U.target.value)})}>
                    <option value="" ?selected=${!t.wifi?.[c.entity]}>Solo l'app</option>
                    ${h.map(U=>d`<option value=${U.entity} ?selected=${t.wifi?.[c.entity]===U.entity}>${U.label}</option>`)}
                  </select></div>`:m}`})}
        ${this._casaToggle("Ospiti in casa","Acceso: la casa non conta mai come vuota, anche se uscite tutti.",e.ospiti,()=>void this._casaCall({type:"riscaldamento_casa/guests",on:!e.ospiti}),!0)}
        ${this._casaNumber("Vuota dopo","Minuti da quando \xE8 uscito l'ultimo. Al primo rientro torna subito occupata.","empty_minutes","min",0,120,5)}
      `)}
      ${this._casaBlock("finestre","mdi:window-open","Finestre",Nt(e),{what:"Le finestre da tenere d'occhio e la stanza in cui mostrarle. Nella scheda \xABStanze\xBB compare un'icona sulla stanza con la finestra aperta, e una riga che dice di chiuderla quando resta aperta troppo.",when:"Quando aggiungi un sensore a una finestra. Per togliere una stanza dal calcolo della temperatura mentre la finestra \xE8 aperta usa le preferenze del termostato."},()=>d`
        ${p}
        ${g?d`<p class="note warn">${g}</p>`:m}
        ${e.finestre.length===0?d`<p class="note">Nessun sensore di finestra o porta in Home Assistant («Mostra come» deve essere Finestra o Porta).</p>`:m}
        ${this._casaNumber("Da chiudere dopo","Minuti di apertura. La riga non compare se fuori fa pi\xF9 caldo che in casa.","window_minutes","min",1,240,5)}
        ${e.finestre.filter(c=>t.windows.some(h=>h.entity===c.entity)).map(c=>{let h=t.windows.find(k=>k.entity===c.entity),U=this.hass.states[c.entity]?.state,F=c.manca?"Il sensore non esiste pi\xF9 in Home Assistant: toglilo.":`${U==="on"?"aperta":U==="off"?"chiusa":"sensore non disponibile"}${i(c.entity)}`;return d`${this._casaToggle(Tt(c.nome),F,!!h,()=>this._casaSet({windows:tt(t.windows,c)}))}
            ${h?d`<div class="row sub"><div class="txt"><div class="hint">Mostrala nella stanza</div></div>
                  <select aria-label="Stanza di ${c.nome}" .value=${ge(h.room)} ?disabled=${this._readOnly} @change=${k=>{let z=k.target.value;this._casaSet({windows:t.windows.map(y=>y.entity===c.entity?{...y,room:z}:y)})}}>
                    <option value="" ?selected=${!h.room}>Nessuna: solo nella riga</option>
                    ${e.stanze.map(k=>d`<option value=${k.entity} ?selected=${h.room===k.entity}>${k.nome}</option>`)}
                  </select></div>`:m}`})}
        ${u.length?d`<div class="row sub"><div class="txt"><div class="lab">Aggiungi una finestra</div><div class="hint">Fra i sensori di finestra e porta di Home Assistant.</div></div>
              <select aria-label="Aggiungi una finestra" .value=${ge("")} ?disabled=${this._readOnly} @change=${c=>{let h=u.find(U=>U.entity===c.target.value);h&&this._casaSet({windows:tt(t.windows,h)})}}>
                <option value="">Scegli…</option>
                ${u.map(c=>d`<option value=${c.entity}>${c.nome}</option>`)}
              </select></div>`:m}
        <div class="row sub"><div class="txt"><div class="lab">Temperatura esterna</div><div class="hint">${e.fuori===null?"Non impostata: la riga e gli avvisi non ne tengono conto.":`Adesso ${String(e.fuori).replace(".",",")} \xB0C.`}</div></div>
          <select aria-label="Temperatura esterna" .value=${ge(t.outdoor)} ?disabled=${this._readOnly} @change=${c=>this._casaSet({outdoor:c.target.value})}>
            <option value="" ?selected=${!t.outdoor}>Nessuna</option>
            ${s.map(c=>d`<option value=${c} ?selected=${t.outdoor===c}>${n(c)}</option>`)}
          </select></div>
      `)}
    `}_renderCasaAlerts(){let e=this._casaView();if(!e)return m;let t=e.settings;return this._casaBlock("avvisi_casa","mdi:cellphone-message","Finestre, telefoni, timer e stufa",Lt(e),{what:"Chi riceve sul telefono gli avvisi delle finestre aperte, dei telefoni che non mandano pi\xF9 la posizione, dei timer saltati e della stufa a pellet che non parte o non si spegne.",when:"Serve l'app di Home Assistant sul telefono della persona. Quelli delle finestre arrivano a chi \xE8 in casa (a tutti gli scelti se non c'\xE8 nessuno), gli altri a tutti gli scelti, anche fuori casa."},()=>d`
      ${this._readOnly?d`<p class="note">Per cambiare queste preferenze serve un utente amministratore di Home Assistant.</p>`:m}
      ${e.persone.map(o=>this._casaToggle(o.nome,o.manca?"Non esiste pi\xF9 in Home Assistant: toglila.":o.telefoni.length?"":"Nessun telefono con l'app: non pu\xF2 riceverli.",t.alert_people.includes(o.entity),()=>this._casaSet({alert_people:et(t.alert_people,o.entity)})))}
      ${this._casaToggle("Finestre aperte da troppo","Solo quando conta: col riscaldamento acceso, o se fuori fa molto pi\xF9 freddo che in casa.",t.alert_windows,()=>this._casaSet({alert_windows:!t.alert_windows}))}
      ${t.alert_windows?this._casaNumber("Differenza con l'esterno","Avvisa se fuori ci sono almeno tanti gradi in meno che in casa.","window_delta","\xB0C",1,30,1):m}
      ${this._casaToggle("Telefono fermo","Quando un telefono non manda pi\xF9 la posizione: 36 ore senza segnali, o 6 se la casa conta come occupata solo per lui.",t.alert_phones!==!1,()=>this._casaSet({alert_phones:t.alert_phones===!1}))}
      ${this._casaToggle("Timer e stufa a pellet","Timer saltato o interrotto, stufa non partita o non spenta.",t.alert_faults,()=>this._casaSet({alert_faults:!t.alert_faults}))}
      <div class="row"><div class="txt"><div class="lab">Prova</div><div class="hint">${this._casaTest||"Manda subito un avviso di prova alle persone scelte."}</div></div><button class="btn" ?disabled=${this._readOnly} @click=${()=>void this._testAlert()}>Manda</button></div>
    `)}_renderHelp(){if(!this._help)return m;let{title:e,help:t}=this._help;return d`
      <div class="hback" @click=${o=>o.target===o.currentTarget&&(this._help=null)}>
        <div class="hbox" role="dialog" aria-modal="true" aria-label=${e}>
          <div class="ht">${e}</div>
          <div class="hs">Cosa fa</div><p>${t.what}</p>
          <div class="hs">Quando serve</div><p>${t.when}</p>
          ${t.suggested?d`<div class="hs">Valore consigliato</div><p>${t.suggested}</p>`:m}
          <button class="btn primary" @click=${()=>this._help=null}>Ho capito</button>
        </div>
      </div>
    `}updated(e){e.has("hass")&&this._thermoDialog?.isConnected&&(this._thermoDialog.hass=this.hass)}render(){if(!this.hass)return m;let e=Wo(qo(this.hass.states),this._pending,Date.now());for(let i of e.settled)delete this._pending[i];let t=this._renderThermostatBlock(),o=So.map(i=>({g:i,secs:e.sections.filter(n=>n.group===i.id),extra:i.id==="termostato"?t:i.id==="casa"?this._renderCasaBlocks():i.id==="avvisi"?this._renderCasaAlerts():m})).filter(i=>i.secs.length||i.extra!==m);return d`
      <div class="backdrop" @click=${i=>i.target===i.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze impianto">
          <div class="head">
            <div class="title">Preferenze impianto</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${o.length===0?d`<div class="empty">Nessuna impostazione trovata: installa i pacchetti Home Assistant del progetto (cartella ha-packages).</div>`:d`
                  <p class="lead">Tocca un blocco per aprirlo. Ogni modifica vale subito: quelle della caldaia arrivano dopo qualche secondo, intanto il valore resta in corsivo.</p>
                  ${o.map(({g:i,secs:n,extra:s})=>d`
                      <h3 class="grp">${i.title}</h3>
                      ${i.note?d`<div class="gnote ${i.warn?"warn":""}">${i.note}</div>`:m}
                      ${n.map(l=>this._renderBlock(l))}
                      ${s}
                    `)}
                `}
          </div>
          ${this._error?d`<div class="err bar" role="alert">${this._error}</div>`:m}
          ${this._renderHelp()}
        </div>
      </div>
    `}};G.styles=W`
    :host {
      position: fixed;
      inset: 0;
      z-index: 10000;
      color: var(--primary-text-color, #212121);
      font-family: var(--paper-font-body1_-_font-family, Roboto, Helvetica, Arial, sans-serif);
    }
    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      box-sizing: border-box;
    }
    .panel {
      position: relative;
      background: var(--card-background-color, #fff);
      border-radius: 16px;
      width: 100%;
      max-width: 560px;
      max-height: min(86vh, 760px);
      display: flex;
      flex-direction: column;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
      overflow: hidden;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .title {
      font-size: 19px;
      font-weight: 700;
    }
    .x {
      background: none;
      border: none;
      color: inherit;
      font-size: 20px;
      cursor: pointer;
      padding: 6px 10px;
      border-radius: 8px;
    }
    .x:hover {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
    .body {
      overflow-y: auto;
      padding: 4px 18px 18px;
    }
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 9px 0;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
    }
    .txt {
      min-width: 0;
      flex: 1;
    }
    .lab {
      font-size: 15px;
      font-weight: 500;
    }
    .hint {
      font-size: 12.5px;
      line-height: 1.35;
      color: var(--secondary-text-color, #727272);
      margin-top: 2px;
    }
    .why {
      background: none;
      border: none;
      padding: 4px 2px;
      font: inherit;
      font-size: 12.5px;
      color: var(--primary-color, #03a9f4);
      cursor: pointer;
      white-space: nowrap;
    }
    .lead {
      margin: 14px 0 0;
      font-size: 13.5px;
      line-height: 1.4;
      color: var(--secondary-text-color, #727272);
    }
    .grp {
      margin: 20px 2px 0;
      font-size: 12.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--primary-color, #03a9f4);
    }
    .gnote {
      margin: 2px 2px 0;
      font-size: 12.5px;
      color: var(--secondary-text-color, #727272);
    }
    .gnote.warn {
      margin: 4px 0 2px;
      padding: 8px 10px;
      border-radius: 10px;
      border-left: 4px solid var(--warning-color, #ff9800);
      background: rgba(255, 152, 0, 0.12);
      color: var(--primary-text-color, #212121);
      line-height: 1.4;
    }
    .intro {
      margin: 10px 0 2px;
      font-size: 14px;
      line-height: 1.4;
    }
    .note {
      margin: 10px 0 2px;
      padding: 8px 10px;
      border-radius: 10px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      font-size: 13px;
      line-height: 1.4;
    }
    .note.warn {
      border-left: 4px solid var(--warning-color, #ff9800);
      background: rgba(255, 152, 0, 0.12);
    }
    .sw {
      flex: none;
      width: 54px;
      height: 30px;
      border-radius: 15px;
      border: none;
      padding: 0;
      background: var(--disabled-text-color, #9e9e9e);
      position: relative;
      cursor: pointer;
      transition: background 0.15s;
    }
    .sw.on {
      background: var(--primary-color, #03a9f4);
    }
    .sw .knob {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #fff;
      transition: transform 0.15s;
    }
    .sw.on .knob {
      transform: translateX(24px);
    }
    .row.sub {
      padding-top: 2px;
    }
    select {
      min-height: 44px;
      max-width: 260px;
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      background: var(--card-background-color, #fff);
      color: inherit;
      font: inherit;
      font-size: 15px;
    }
    .sw:disabled,
    .st:disabled,
    input:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .seg {
      flex: none;
      display: flex;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      border-radius: 12px;
      overflow: hidden;
    }
    .seg button {
      min-height: 44px;
      min-width: 92px;
      padding: 8px 16px;
      border: 0;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: inherit;
      font-size: 15px;
      cursor: pointer;
    }
    .seg button.on {
      background: var(--primary-color, #03a9f4);
      color: #fff;
      font-weight: 600;
    }
    .seg button:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .num {
      flex: none;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .st {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: inherit;
      font-size: 20px;
      line-height: 1;
      cursor: pointer;
      padding: 0;
    }
    input {
      width: 66px;
      min-height: 44px;
      text-align: center;
      font-size: 16px;
      font-weight: 600;
      padding: 6px 4px;
      border-radius: 8px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      background: var(--card-background-color, #fff);
      color: inherit;
      box-sizing: border-box;
    }
    input.saving {
      border-color: var(--primary-color, #03a9f4);
      font-style: italic;
    }
    .unit {
      min-width: 22px;
      font-size: 13px;
      color: var(--secondary-text-color, #727272);
    }
    .block {
      margin-top: 10px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 14px;
      overflow: hidden;
    }
    .block.open {
      border-color: var(--primary-color, #03a9f4);
    }
    .bh {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 58px;
      padding: 6px 12px;
      cursor: pointer;
    }
    .bh ha-icon {
      --mdc-icon-size: 26px;
      flex: none;
      color: var(--secondary-text-color, #727272);
    }
    .bt {
      flex: 1;
      min-width: 0;
    }
    .bn {
      font-size: 16px;
      font-weight: 600;
    }
    .bs {
      font-size: 12.5px;
      line-height: 1.35;
      color: var(--secondary-text-color, #727272);
    }
    .chev {
      width: 18px;
      text-align: center;
      color: var(--secondary-text-color, #727272);
    }
    .bb {
      padding: 0 12px 8px;
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
    }
    .bb .row:last-child {
      border-bottom: none;
    }
    .btn {
      min-height: 44px;
      padding: 8px 18px;
      border-radius: 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: inherit;
      font-size: 15px;
      cursor: pointer;
    }
    .btn.primary {
      background: var(--primary-color, #03a9f4);
      color: #fff;
      border-color: transparent;
    }
    .hback {
      position: absolute;
      inset: 0;
      z-index: 2;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 14px;
    }
    .hbox {
      background: var(--card-background-color, #fff);
      border-radius: 16px;
      padding: 16px 18px;
      max-width: 420px;
      max-height: 90%;
      overflow-y: auto;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4);
    }
    .ht {
      font-size: 17px;
      font-weight: 700;
      margin-bottom: 6px;
    }
    .hs {
      margin-top: 8px;
      font-size: 11.5px;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--secondary-text-color, #727272);
    }
    .hbox p {
      margin: 2px 0 0;
      font-size: 15px;
      line-height: 1.4;
    }
    .hbox .btn {
      margin-top: 14px;
      width: 100%;
    }
    .empty,
    .err {
      margin-top: 16px;
      font-size: 14px;
    }
    .err {
      color: var(--error-color, #db4437);
    }
    /* sotto al corpo che scorre: si vede sempre */
    .err.bar {
      margin: 0;
      padding: 10px 18px;
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      background: rgba(219, 68, 55, 0.16);
      color: var(--primary-text-color, #212121);
    }
    @media (max-width: 480px) {
      .row:not(.tog) {
        flex-direction: column;
        align-items: stretch;
        gap: 8px;
      }
      .num {
        justify-content: flex-end;
      }
    }
  `,b([P({attribute:!1})],G.prototype,"hass",2),b([w()],G.prototype,"_open",2),b([w()],G.prototype,"_help",2),b([w()],G.prototype,"_thermoBusy",2),b([w()],G.prototype,"_error",2),b([w()],G.prototype,"_casa",2),b([w()],G.prototype,"_casaTest",2),b([w()],G.prototype,"_casaEdits",2),b([w()],G.prototype,"_choicePending",2);customElements.get(jo)||customElements.define(jo,G);var Co="impianto-info-dialog",Pe=class extends _{constructor(){super(...arguments);this.lines=[];this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}render(){return d`
      <div class="backdrop" @click=${e=>e.target===e.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Stato dell'impianto">
          <div class="head">
            <div class="title">Stato dell'impianto</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${this.lines.length===0?d`<div class="empty">Nessuna informazione disponibile.</div>`:this.lines.map(e=>d`<div class="line ${e.tone}"><ha-icon icon=${e.icon}></ha-icon><span>${e.text}</span></div>`)}
          </div>
        </div>
      </div>
      ${m}
    `}};Pe.styles=W`
    :host {
      position: fixed;
      inset: 0;
      z-index: 10000;
      color: var(--primary-text-color, #212121);
      font-family: var(--paper-font-body1_-_font-family, Roboto, Helvetica, Arial, sans-serif);
    }
    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      box-sizing: border-box;
    }
    .panel {
      background: var(--card-background-color, #fff);
      border-radius: 16px;
      width: 100%;
      max-width: 520px;
      max-height: min(86vh, 700px);
      display: flex;
      flex-direction: column;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
      overflow: hidden;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .title {
      font-size: 19px;
      font-weight: 700;
    }
    .x {
      background: none;
      border: none;
      color: inherit;
      font-size: 20px;
      cursor: pointer;
      padding: 6px 10px;
      border-radius: 8px;
    }
    .x:hover {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
    .body {
      overflow-y: auto;
      padding: 8px 18px 18px;
    }
    .line {
      display: flex;
      gap: 12px;
      align-items: flex-start;
      padding: 10px 0;
      font-size: 15px;
      line-height: 1.4;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
    }
    .line:last-child {
      border-bottom: none;
    }
    .line ha-icon {
      --mdc-icon-size: 22px;
      flex: none;
      color: var(--secondary-text-color, #727272);
    }
    .line.ok ha-icon {
      color: #22c55e;
    }
    .line.warn ha-icon {
      color: #f59e0b;
    }
    .line.bad {
      color: #ef4444;
      font-weight: 600;
    }
    .line.bad ha-icon {
      color: #ef4444;
    }
    .empty {
      padding: 16px 0;
      color: var(--secondary-text-color, #727272);
    }
  `,b([P({attribute:!1})],Pe.prototype,"lines",2);customElements.get(Co)||customElements.define(Co,Pe);var No="impianto-details-dialog",me=class extends _{constructor(){super(...arguments);this.groups=[];this.heading="Altri dati della caldaia";this.notes=[];this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}render(){return d`
      <div class="backdrop" @click=${e=>e.target===e.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label=${this.heading}>
          <div class="head">
            <div class="title">${this.heading}</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${this.notes.map(e=>d`<p class="note">${e}</p>`)}
            ${this.groups.length===0?d`<div class="empty">Nessun dato disponibile.</div>`:m}
            ${this.groups.map(e=>d`
                <div class="gt">${e.title}</div>
                <div class="grid" style=${e.cols?`grid-template-columns:repeat(${e.cols},minmax(0,1fr))`:""}>
                  ${e.tiles.map(t=>d`<div class="tile ${t.active?"active":""}"><span class="tl">${t.label}</span><span class="tv" style=${t.color?`color:${t.color}`:""}>${t.value}</span></div>`)}
                </div>`)}
          </div>
        </div>
      </div>
    `}};me.styles=W`
    :host {
      position: fixed;
      inset: 0;
      z-index: 10000;
      color: var(--primary-text-color, #212121);
      font-family: var(--paper-font-body1_-_font-family, Roboto, Helvetica, Arial, sans-serif);
    }
    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      box-sizing: border-box;
    }
    .panel {
      background: var(--card-background-color, #fff);
      border-radius: 16px;
      width: 100%;
      max-width: 560px;
      max-height: min(86vh, 700px);
      display: flex;
      flex-direction: column;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
      overflow: hidden;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .title {
      font-size: 19px;
      font-weight: 700;
    }
    .x {
      background: none;
      border: none;
      color: inherit;
      font-size: 20px;
      cursor: pointer;
      padding: 10px 14px;
      border-radius: 10px;
    }
    .body {
      overflow-y: auto;
      padding: 4px 18px 18px;
    }
    .gt {
      margin: 14px 0 6px;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--secondary-text-color, #727272);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 8px;
    }
    .tile {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      border-radius: 10px;
      padding: 8px 12px;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .tile.active {
      outline: 2px solid #f59e0b;
      background: rgba(245, 158, 11, 0.16);
    }
    .note {
      margin: 12px 0 0;
      font-size: 15px;
      line-height: 1.4;
    }
    .tl {
      font-size: 12px;
      color: var(--secondary-text-color, #727272);
    }
    .tv {
      font-size: 18px;
      font-weight: 700;
    }
    .empty {
      padding: 16px 0;
      color: var(--secondary-text-color, #727272);
    }
  `,b([P({attribute:!1})],me.prototype,"groups",2),b([P({attribute:!1})],me.prototype,"heading",2),b([P({attribute:!1})],me.prototype,"notes",2);customElements.get(No)||customElements.define(No,me);var Lo="impianto-charts-dialog",ei=36e5,ee=210,qe=10,Xo=22,Do=12,ti=()=>({id:"libero",title:"Confronto libero",normalized:!0,series:po()}),j=class extends _{constructor(){super(...arguments);this._group=no[0].id;this._range="24h";this._compare=!1;this._normalized=!1;this._loading=!1;this._error="";this._w=600;this._hover=null;this._hidden=new Set;this._shown=new Set;this._computed=[];this._draws=[];this._t0=0;this._t1=0;this._n=240;this._rawCur=new Map;this._rawPrev=new Map;this._states=[];this._seq=0;this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),this.focusRoom&&this.rooms?.length&&(this._group="stanze"),window.addEventListener("keydown",this._onKey),this._timer=window.setInterval(()=>void this._load(),6e4),this._load()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._ro?.disconnect(),this._timer&&window.clearInterval(this._timer)}firstUpdated(){let e=this.renderRoot.querySelector(".chartwrap");e&&(this._ro=new ResizeObserver(t=>{let o=Math.floor(t[0]?.contentRect.width??600);o>100&&Math.abs(o-this._w)>2&&(this._w=o,this._recompute())}),this._ro.observe(e))}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}get _def(){let e=this._groups();return e.find(t=>t.id===this._group)??e[0]}_groups(){let e=this.rooms?.length?[co(this.rooms,this.focusRoom)]:[];return[...so(),...e,ti()]}_entityOf(e){let t=lo(this.rooms,e.entityKey);return t!==void 0?t:this.entities[e.entityKey]}_available(){return this._def.series.filter(e=>{let t=this._entityOf(e);return t!==void 0&&this.hass.states[t]!==void 0})}_isOn(e){let t=`${this._def.id}:${e.id}`;return this._shown.has(t)?!0:this._hidden.has(t)?!1:!!e.on}async _history(e,t,o){return this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(t).toISOString(),end_time:new Date(o).toISOString(),entity_ids:e,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0})}async _load(){if(!this.hass)return;let e=++this._seq,o=(We.find(p=>p.id===this._range)??We[1]).hours*ei,i=Date.now(),n=this._available(),s=this._def.strip==="draw",l=(s?[this.entities.dhw_draw,this.entities.dhw_drop,this.entities.dhw_power,this.entities.dhw_flow]:[this.entities.stove_state]).filter(p=>!!p&&this.hass.states[p]!==void 0),u=Array.from(new Set(n.map(p=>this._entityOf(p)).concat(l)));this._loading=this._computed.length===0;try{let p=await this._history(u,i-o,i),g=this._compare?await this._history(u,i-2*o,i-o):null;if(e!==this._seq)return;this._t0=i-o,this._t1=i,this._rawCur=new Map(Object.entries(p).map(([c,h])=>[c,B(h)])),this._rawPrev=new Map(g?Object.entries(g).map(([c,h])=>[c,B(h)]):[]),s?(this._states=rt(p[this.entities.dhw_draw]),this._draws=mo(this._states,this._t0,this._t1,B(p[this.entities.dhw_drop]),B(p[this.entities.dhw_power]),B(p[this.entities.dhw_flow]))):(this._states=rt(p[this.entities.stove_state]),this._draws=[]),this._error="",this._recompute()}catch(p){e===this._seq&&(this._error=`Impossibile leggere lo storico: ${p instanceof Error?p.message:String(p)}`)}finally{e===this._seq&&(this._loading=!1)}}_recompute(){let e=Math.max(120,Math.min(360,Math.round(this._w/2)));this._n=e;let t=this._t1-this._t0;this._computed=this._available().map(o=>{let i=this._entityOf(o),n=o.timeShiftMs??0,s=p=>n===0?p:p.map(g=>({t:g.t+n,v:g.v})),l=nt(s(this._rawCur.get(i)??[]),this._t0,this._t1,e),u=this._compare?nt(s(this._rawPrev.get(i)??[]),this._t0-t,this._t0,e):null;return{def:o,cur:l,prev:u,stats:ao(l)}})}_setGroup(e){this._group=e,this._hover=null,this._computed=[],this._load()}_setRange(e){this._range=e,this._hover=null,this._load()}_toggleCompare(){this._compare=!this._compare,this._load()}_toggleSeries(e){let t=`${this._def.id}:${e.id}`,o=!this._isOn(e),i=new Set(this._shown),n=new Set(this._hidden);o?(i.add(t),n.delete(t)):(n.add(t),i.delete(t)),this._shown=i,this._hidden=n}_geometry(){let e=this._computed.filter(l=>this._isOn(l.def)),t=this._normalized||!!this._def.normalized,o=!t&&e.some(l=>l.def.axis==="r"),i=t?38:46,n=o?46:12,s=Math.max(60,this._w-i-n);return{visible:e,norm:t,hasRight:o,ml:i,mr:n,plotW:s}}_onMove(e){let t=this._geometry(),i=e.currentTarget.getBoundingClientRect(),n=e.clientX-i.left-t.ml,s=Math.round(n/t.plotW*(this._n-1));this._hover=Math.max(0,Math.min(this._n-1,s))}_onLeave(e){e.pointerType==="mouse"&&(this._hover=null)}_axisFor(e,t){let o=1/0,i=-1/0;for(let n of e)if(n.def.axis===t)for(let s of[n.cur,n.prev??[]])for(let l of s)l!==null&&(l<o&&(o=l),l>i&&(i=l));return Number.isFinite(o)?Oe(o,i,5):null}_renderChart(){let e=this._geometry(),{visible:t,norm:o,hasRight:i,ml:n,plotW:s}=e,l=o?null:this._axisFor(t,"l"),u=o?null:this._axisFor(t,"r"),p=qe+ee+Xo+Do+6,g=K=>n+K/(this._n-1)*s,c=qe+ee,h=K=>{if(o){let I=K.stats;return ce=>c-(I?uo(ce,I):.5)*ee}let O=K.def.axis==="r"?u:l;return I=>O?c-(I-O.min)/(O.max-O.min)*ee:c},U=He(this._t0,this._t1,Math.max(3,Math.floor(s/80))),F=K=>n+(K-this._t0)/(this._t1-this._t0)*s,k=this._def.id!=="stanze",z=this._def.strip==="draw",y=k?z?this._draws.map(K=>({from:K.from,to:K.to,state:"prelievo"})):io(this._states,this._t0,this._t1):[],L=K=>z?"#3b82f6":ct(K),T=this._hover,J=T!==null?g(T):null,H=l??u;return d`
      <div class="chartwrap">
        <svg width=${this._w} height=${p} viewBox="0 0 ${this._w} ${p}" role="img" aria-label="Grafico ${this._def.title}"
          @pointermove=${K=>this._onMove(K)} @pointerdown=${K=>this._onMove(K)} @pointerleave=${K=>this._onLeave(K)}>
          ${o?[0,.25,.5,.75,1].map(K=>x`<line class="grid" x1=${n} x2=${n+s} y1=${c-K*ee} y2=${c-K*ee} />`):H?.ticks.map(K=>{let O=c-(K-H.min)/(H.max-H.min)*ee;return x`<line class="grid" x1=${n} x2=${n+s} y1=${O} y2=${O} />`})}
          ${o?x`<text class="ax" x=${n-6} y=${qe+4} text-anchor="end">max</text><text class="ax" x=${n-6} y=${c+4} text-anchor="end">min</text>`:l?.ticks.map(K=>{let O=c-(K-l.min)/(l.max-l.min)*ee;return x`<text class="ax" x=${n-6} y=${O+4} text-anchor="end">${st(K,l)}</text>`})}
          ${i&&u?u.ticks.map(K=>{let O=c-(K-u.min)/(u.max-u.min)*ee;return x`<text class="ax" x=${n+s+6} y=${O+4}>${st(K,u)}</text>`}):m}
          ${U.map(K=>x`<line class=${K.major?"vgrid major":"vgrid"} x1=${F(K.t)} x2=${F(K.t)} y1=${qe} y2=${c} />
              <text class="ax" x=${F(K.t)} y=${c+15} text-anchor="middle">${K.label}</text>`)}
          ${t.map(K=>K.prev?x`<path class="line prev" d=${lt(K.prev,g,h(K))} stroke=${K.def.color} />`:m)}
          ${t.map(K=>x`<path class="line" d=${lt(K.cur,g,h(K))} stroke=${K.def.color} />`)}
          <!-- stato della caldaia -->
          ${y.map(K=>x`<rect x=${F(K.from)} y=${c+Xo+2} width=${Math.max(1,F(K.to)-F(K.from))} height=${Do} fill=${L(K.state)}><title>${K.state}</title></rect>`)}
          ${J!==null?x`<line class="cursor" x1=${J} x2=${J} y1=${qe} y2=${c} />
                ${t.map(K=>{let O=K.cur[T];return O===null?m:x`<circle cx=${J} cy=${h(K)(O)} r="4" fill=${K.def.color} class="dot" />`})}`:m}
        </svg>
        ${T!==null?this._renderTip(t,T,J):m}
      </div>
      ${k&&z?d`<div class="strip-legend">
            <span class="swatch" style="background:#3b82f6"></span>prelievo di acqua calda
            <small>(fascia sotto il grafico: quando la centralina vede scendere la fredda)</small>
          </div>`:k?d`<div class="strip-legend">
            <span class="swatch" style="background:#ef4444"></span>in lavoro
            <span class="swatch" style="background:#f59e0b"></span>accensione
            <span class="swatch" style="background:#60a5fa"></span>ECO STOP
            <span class="swatch" style="background:#475569"></span>spenta
            <small>(fascia sotto il grafico: stato della caldaia)</small>
          </div>`:m}
    `}_renderTip(e,t,o){let i=this._t0+t/(this._n-1)*(this._t1-this._t0),n=ro(this._states,i),s=o>this._w/2;return d`
      <div class="tip ${s?"l":"r"}" style=${s?`right:${this._w-o+10}px`:`left:${o+10}px`}>
        <div class="tt">${we(i)}</div>
        ${e.map(l=>d`<div class="tr">
            <i style="background:${l.def.color}"></i><span class="tn">${l.def.label}</span>
            <b>${pe(l.cur[t],l.def)}</b>
            ${l.prev?d`<span class="pv">${pe(l.prev[t],l.def)}</span>`:m}
          </div>`)}
        ${this._def.strip==="draw"?n==="on"?d`<div class="tr"><i style="background:#3b82f6"></i><span class="tn">Prelievo di acqua calda</span><b>in corso</b></div>`:m:n?d`<div class="tr"><i style="background:${ct(n)}"></i><span class="tn">Caldaia</span><b>${n}</b></div>`:m}
        ${e.some(l=>l.prev)?d`<div class="note">grigio: stesso momento del periodo prima</div>`:m}
      </div>
    `}_renderTable(e){let t=this._hover;return e.length===0?d`<div class="empty">Scegli almeno una serie qui sopra.</div>`:d`
      <table>
        <thead>
          <tr><th></th><th>${t!==null?"Cursore":"Ora"}</th><th>Min</th><th>Media</th><th>Max</th></tr>
        </thead>
        <tbody>
          ${e.map(o=>{let i=t!==null?o.cur[t]:o.stats?.last??null;return d`<tr>
              <td><i style="background:${o.def.color}"></i>${o.def.label}</td>
              <td><b>${pe(i,o.def)}</b></td>
              <td>${pe(o.stats?.min,o.def)}</td>
              <td>${pe(o.stats?.avg,o.def)}</td>
              <td>${pe(o.stats?.max,o.def)}</td>
            </tr>`})}
        </tbody>
      </table>
    `}_renderDraws(){if(!this.entities.dhw_draw||this.hass.states[this.entities.dhw_draw]===void 0)return m;let e=this._draws,t=fo(e),o=ho(e,this._t0,this._t1),i=t.kwh!==null,n=c=>i?c.kwh??0:c.minutes,s=Math.max(i?.1:1,...o.map(n)),l=c=>c===null?"\u2013":`${c.toFixed(c<10?2:1).replace(".",",")} kWh`,u=c=>c===null?"\u2013":`${Math.round(c)} L`,p=e.slice(-8).reverse(),g=c=>{let h=new Date(c);return`${String(h.getHours()).padStart(2,"0")}:${String(h.getMinutes()).padStart(2,"0")}`};return d`
      <div class="draws">
        <div class="dtitle">Prelievi di acqua calda nel periodo</div>
        <div class="dtot">
          <div><b>${t.count}</b><span>prelievi</span></div>
          <div><b>${be(t.minutes)}</b><span>in tutto</span></div>
          <div><b>${t.count?be(t.longest):"\u2013"}</b><span>il più lungo</span></div>
          ${i?d`<div><b>${l(t.kwh)}</b><span>energia (stima)</span></div>
                <div><b>${u(t.litres)}</b><span>acqua calda</span></div>`:m}
        </div>
        ${o.length>1?d`<div class="days">
              ${o.map(c=>d`<div class="day" title="${_e(c.day)}: ${c.count} prelievi, ${be(c.minutes)}${c.kwh!==null?`, ${l(c.kwh)}`:""}">
                  <div class="dbar"><i style="height:${Math.round(n(c)/s*100)}%"></i></div>
                  <b>${c.count?i?l(c.kwh):be(c.minutes):"\u2013"}</b>
                  <span>${_e(c.day)}</span>
                  <small>${c.count} prel.</small>
                </div>`)}
            </div>`:m}
        ${p.length?d`<table class="dlist">
              <thead><tr><th>Ultimi prelievi</th><th>Durata</th>${i?d`<th>Litri</th><th>Energia</th>`:m}<th>Calo fredda</th></tr></thead>
              <tbody>
                ${p.map(c=>d`<tr>
                    <td>${_e(c.from)}, ${g(c.from)}</td>
                    <td>${c.open?"in corso":be((c.to-c.from)/6e4)}</td>
                    ${i?d`<td>${u(c.litres)}</td><td>${l(c.kwh)}</td>`:m}
                    <td>${c.drop===null?"\u2013":`${c.drop.toFixed(1).replace(".",",")} \xB0C`}</td>
                  </tr>`)}
              </tbody>
            </table>`:d`<div class="empty">Nessun prelievo nel periodo.</div>`}
        <p class="hint">La durata è indicativa: la centralina vede il prelievo dal calo della fredda e lo chiude dopo un minuto e mezzo senza altri cali.${i?" Litri ed energia sono una stima: la portata viene dal flussimetro della casa (conta anche l'altra acqua aperta nello stesso momento) e il primo minuto del prelievo non si conta.":""}</p>
      </div>
    `}render(){if(!this.hass||!this.entities)return m;let e=this._groups(),t=this._available(),o=this._computed.filter(n=>this._isOn(n.def)),i=!!this._def.normalized;return d`
      <div class="backdrop" @click=${n=>n.target===n.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Grafici dell'impianto">
          <div class="head">
            <div class="title">Grafici</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="tabs" role="tablist">
              ${e.map(n=>d`<button role="tab" aria-selected=${n.id===this._group} class=${n.id===this._group?"tab on":"tab"} @click=${()=>this._setGroup(n.id)}>${n.title}</button>`)}
            </div>
            <div class="bar">
              <div class="seg">
                ${We.map(n=>d`<button class=${n.id===this._range?"on":""} @click=${()=>this._setRange(n.id)}>${n.label}</button>`)}
              </div>
              <label class="chk"><input type="checkbox" .checked=${this._compare} @change=${()=>this._toggleCompare()} />Confronta con il periodo prima</label>
              <label class="chk" title="Ogni serie è riportata da 0 a 100 % del proprio intervallo: serve a confrontare le forme di grandezze diverse">
                <input type="checkbox" .checked=${i||this._normalized} ?disabled=${i} @change=${()=>this._normalized=!this._normalized} />Confronta le forme (0–100 %)
              </label>
            </div>
            <div class="chips">
              ${t.map(n=>d`<button class=${this._isOn(n)?"chip on":"chip"} aria-pressed=${this._isOn(n)} @click=${()=>this._toggleSeries(n)}>
                  <i style="background:${this._isOn(n)?n.color:"transparent"};border-color:${n.color}"></i>${n.label}
                </button>`)}
            </div>
            ${this._error?d`<div class="err">${this._error}</div>`:m}
            <div class="chartarea ${this._loading?"loading":""}">${this._renderChart()} ${this._loading?d`<div class="spin">Carico lo storico…</div>`:m}</div>
            ${this._renderTable(o)}
            ${this._def.strip==="draw"?this._renderDraws():m}
            <p class="hint">Passa il dito o il mouse sul grafico per leggere i valori in ogni momento.</p>
          </div>
        </div>
      </div>
    `}};j.styles=W`
    :host {
      position: fixed;
      inset: 0;
      z-index: 10000;
      color: var(--primary-text-color, #212121);
      font-family: var(--paper-font-body1_-_font-family, Roboto, Helvetica, Arial, sans-serif);
    }
    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      box-sizing: border-box;
    }
    .panel {
      background: var(--card-background-color, #fff);
      border-radius: 16px;
      width: 100%;
      max-width: 940px;
      max-height: min(94vh, 900px);
      display: flex;
      flex-direction: column;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
      overflow: hidden;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 18px;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .title {
      font-size: 19px;
      font-weight: 700;
    }
    .x {
      background: none;
      border: none;
      color: inherit;
      font-size: 20px;
      cursor: pointer;
      padding: 6px 10px;
      border-radius: 8px;
    }
    .x:hover {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
    .body {
      overflow-y: auto;
      padding: 10px 18px 18px;
    }
    .tabs {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 6px;
    }
    .tab {
      flex: none;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.4));
      background: none;
      color: inherit;
      border-radius: 999px;
      padding: 7px 14px;
      font-size: 14px;
      cursor: pointer;
      font-family: inherit;
    }
    .tab.on {
      background: var(--primary-color, #03a9f4);
      border-color: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      font-weight: 600;
    }
    .bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 16px;
      align-items: center;
      margin: 8px 0;
    }
    .seg {
      display: inline-flex;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.4));
      border-radius: 10px;
      overflow: hidden;
    }
    .seg button {
      background: none;
      border: none;
      color: inherit;
      padding: 7px 14px;
      cursor: pointer;
      font-size: 14px;
      font-family: inherit;
    }
    .seg button.on {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.2));
      font-weight: 700;
    }
    .chk {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13.5px;
      cursor: pointer;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin: 6px 0 10px;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.4));
      background: none;
      color: var(--secondary-text-color, #727272);
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 13px;
      cursor: pointer;
      font-family: inherit;
    }
    .chip.on {
      color: var(--primary-text-color, #212121);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
    }
    .chip i {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      border: 2px solid;
      box-sizing: border-box;
    }
    .chartarea {
      position: relative;
    }
    .chartarea.loading svg {
      opacity: 0.35;
    }
    .spin {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--secondary-text-color, #727272);
    }
    .chartwrap {
      position: relative;
      width: 100%;
    }
    svg {
      display: block;
      touch-action: pan-y;
      user-select: none;
    }
    .grid {
      stroke: var(--divider-color, rgba(127, 127, 127, 0.3));
      stroke-width: 1;
    }
    .vgrid {
      stroke: var(--divider-color, rgba(127, 127, 127, 0.2));
      stroke-width: 1;
      stroke-dasharray: 2 4;
    }
    .vgrid.major {
      stroke-dasharray: none;
      stroke: var(--secondary-text-color, rgba(127, 127, 127, 0.5));
    }
    .ax {
      font-size: 11.5px;
      fill: var(--secondary-text-color, #727272);
    }
    .line {
      fill: none;
      stroke-width: 2.2;
      stroke-linejoin: round;
      stroke-linecap: round;
    }
    .line.prev {
      stroke-width: 1.6;
      stroke-dasharray: 5 4;
      opacity: 0.45;
    }
    .cursor {
      stroke: var(--primary-text-color, #212121);
      stroke-width: 1;
      opacity: 0.6;
    }
    .dot {
      stroke: var(--card-background-color, #fff);
      stroke-width: 2;
    }
    .tip {
      position: absolute;
      top: 6px;
      z-index: 2;
      pointer-events: none;
      min-width: 190px;
      max-width: 300px;
      padding: 8px 10px;
      border-radius: 10px;
      font-size: 12.5px;
      background: var(--card-background-color, #fff);
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
    }
    .tt {
      font-weight: 700;
      margin-bottom: 4px;
    }
    .tr {
      display: flex;
      align-items: center;
      gap: 6px;
      line-height: 1.55;
    }
    .tr i,
    td i {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex: none;
      display: inline-block;
      margin-right: 6px;
    }
    .tr .tn {
      flex: 1;
      color: var(--secondary-text-color, #727272);
    }
    .tr .pv {
      color: var(--secondary-text-color, #727272);
      font-size: 11.5px;
    }
    .note {
      font-size: 11px;
      color: var(--secondary-text-color, #727272);
      margin-top: 2px;
    }
    .strip-legend {
      font-size: 12px;
      color: var(--secondary-text-color, #727272);
      display: flex;
      flex-wrap: wrap;
      gap: 4px 12px;
      align-items: center;
      margin: 2px 0 10px;
    }
    .swatch {
      display: inline-block;
      width: 12px;
      height: 8px;
      border-radius: 2px;
      margin-right: 4px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
    }
    th {
      text-align: right;
      font-weight: 600;
      color: var(--secondary-text-color, #727272);
      font-size: 12px;
      padding: 4px 6px;
    }
    th:first-child,
    td:first-child {
      text-align: left;
    }
    td {
      text-align: right;
      padding: 6px 6px;
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
      white-space: nowrap;
    }
    td:first-child {
      white-space: normal;
    }
    .draws {
      margin-top: 14px;
      padding-top: 10px;
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .dtitle {
      font-weight: 600;
      font-size: 14px;
      margin-bottom: 8px;
    }
    .dtot {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .dtot div {
      flex: 1 1 90px;
      background: rgba(59, 130, 246, 0.1);
      border-radius: 10px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
    }
    .dtot b {
      font-size: 20px;
      color: #3b82f6;
    }
    .dtot span,
    .day span,
    .day small {
      font-size: 12px;
      color: var(--secondary-text-color, #727272);
    }
    .days {
      display: flex;
      gap: 6px;
      align-items: flex-end;
      margin-bottom: 10px;
    }
    .day {
      flex: 1 1 0;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    .day b {
      font-size: 12px;
    }
    .dbar {
      width: 100%;
      max-width: 44px;
      height: 70px;
      display: flex;
      align-items: flex-end;
      background: rgba(127, 127, 127, 0.08);
      border-radius: 6px;
      overflow: hidden;
    }
    .dbar i {
      display: block;
      width: 100%;
      background: #3b82f6;
      border-radius: 6px 6px 0 0;
    }
    .empty,
    .hint {
      color: var(--secondary-text-color, #727272);
      font-size: 13px;
      margin: 10px 0 0;
    }
    .err {
      color: #ef4444;
      font-size: 13.5px;
      margin: 6px 0;
    }
    @media (max-width: 520px) {
      .body {
        padding: 8px 10px 14px;
      }
      table:not(.dlist) td:nth-child(4),
      table:not(.dlist) th:nth-child(4) {
        display: none;
      }
      .dlist {
        font-size: 12.5px;
      }
    }
  `,b([P({attribute:!1})],j.prototype,"hass",2),b([P({attribute:!1})],j.prototype,"entities",2),b([P({attribute:!1})],j.prototype,"rooms",2),b([P({attribute:!1})],j.prototype,"focusRoom",2),b([w()],j.prototype,"_group",2),b([w()],j.prototype,"_range",2),b([w()],j.prototype,"_compare",2),b([w()],j.prototype,"_normalized",2),b([w()],j.prototype,"_loading",2),b([w()],j.prototype,"_error",2),b([w()],j.prototype,"_w",2),b([w()],j.prototype,"_hover",2),b([w()],j.prototype,"_hidden",2),b([w()],j.prototype,"_shown",2),b([w()],j.prototype,"_computed",2),b([w()],j.prototype,"_draws",2);customElements.get(Lo)||customElements.define(Lo,j);var v={depthCm:56.5,topH:28,topW:54,midH:50,midBottomW:19,lowH:16,lowBottomW:7,lowBottomD:12,rho:.655,capacityKg:120,bagKg:15},Q=v.topH+v.midH+v.lowH,Eo=v.topW*v.depthCm;function Jo(a){let r=a/v.lowH,e=v.midBottomW+(v.lowBottomW-v.midBottomW)*r,t=v.depthCm+(v.lowBottomD-v.depthCm)*r;return e*t}var ut=(()=>{let r=0;for(let e=0;e<400;e++)r+=Jo((e+.5)/400*v.lowH)*(v.lowH/400);return r})(),Go=(v.topW+v.midBottomW)/2*v.depthCm*v.midH,oi=Eo*v.topH;function ai(a){let r=Math.max(0,a);if(r<=v.topH)return Go+ut+Eo*(v.topH-r);let e=r-v.topH;if(e<=v.midH){let s=(v.topW-v.midBottomW)/v.midH;return v.depthCm*(v.topW*(v.midH-e)-s/2*(v.midH*v.midH-e*e))+ut}let t=e-v.midH;if(t>=v.lowH)return 0;let o=300,i=0;for(let n=0;n<o;n++)i+=Jo(t+(n+.5)/o*(v.lowH-t))*((v.lowH-t)/o);return i}var ii=(oi+Go+ut)/1e3*v.rho-v.capacityKg;function re(a){return Math.min(v.capacityKg,Math.max(0,ai(a)/1e3*v.rho-ii))}function mt(a){let r=Math.min(v.capacityKg,Math.max(0,a)),e=0,t=Q;for(let o=0;o<40;o++){let i=(e+t)/2;re(i)>r?e=i:t=i}return(e+t)/2}function Mo(a,r,e){if(a===null||r===null||e===null||e<=0)return null;let t=Math.max(0,r-e);return Math.min(v.capacityKg,Math.max(0,a-t))}function ft(a,r){return a===null||r===null||r<=0?null:a/r}function Xe(a,r,e=v.bagKg){return Math.min(v.capacityKg,Math.max(0,a+r*e))}function Io(a,r,e,t,o=v.bagKg){if(!(a>0)||!Number.isFinite(r)||r<0)return null;let i=re(r),n=e!==null&&Number.isFinite(e)&&e>=0,s=n?re(e):t;if(s===null)return null;let l=i-s,u=a*o,p=n&&l>.5?v.rho*u/l:null;return{afterKg:i,beforeKg:s,gainKg:l,expectedKg:u,impliedRho:p}}function ht(){return[[0,0],[v.topW,0],[v.topW,v.topH],[v.midBottomW,v.topH+v.midH],[v.lowBottomW,Q],[0,Q]]}function bt(a){return a===null?"#64748b":a<20?"#ef4444":a<40?"#f59e0b":"#b7791f"}function Bo(a,r,e,t=6){let o=new Date(e);o.setHours(0,0,0,0);let i=(e.getTime()-o.getTime())/864e5,n=(e.getDay()+6)%7+i,s=e.getDate()-1+i;return a!==null&&n>=2&&a/n>=.5?a/n:r!==null&&s>=3&&r/s>=.5?r/s:t}var gt=7;function Zo(a,r,e=gt){if(!a?.length)return null;let t=r-e*864e5,o=p=>typeof p=="number"?p:p?new Date(p).getTime():NaN,i=0,n=1/0,s=-1/0;for(let p of a){let g=o(p.start);if(!Number.isFinite(g)||g<t-1e3||g>r)continue;let c=o(p.end),h=Math.min(r,Number.isFinite(c)?c:g+36e5);typeof p.change=="number"&&Number.isFinite(p.change)&&p.change>0&&(i+=p.change),n=Math.min(n,g),s=Math.max(s,h)}let l=(s-n)/864e5;if(!(l>=2))return null;let u=i/l;return u>=.5?u:null}function Qo(a){let r=v.topH,e=v.topH+v.midH;return a<=r?v.topW:a<=e?v.topW+(v.midBottomW-v.topW)*(a-r)/v.midH:v.midBottomW+(v.lowBottomW-v.midBottomW)*(Math.min(a,Q)-e)/v.lowH}function Yo(a,r){let e=ht().map(([i,n])=>`${i},${n}`).join(" "),t=a===null?Q:mt(a),o=bt(a);return x`
    <defs><clipPath id=${r}><rect x="-3" y=${t} width=${v.topW+6} height=${Q+6-t} /></clipPath></defs>
    <polygon points=${e} fill="rgba(8,10,14,0.55)" stroke="none" />
    ${a===null?x``:x`<g clip-path=${`url(#${r})`}><polygon points=${e} fill=${o} opacity="0.92" /></g>`}
    ${a===null?x``:x`<line x1="0" x2=${Qo(t)} y1=${t} y2=${t} stroke="rgba(255,255,255,0.6)" stroke-width="1" />`}
    <polygon points=${e} fill="none" stroke="rgba(226,232,240,0.9)" stroke-width="1.6" stroke-linejoin="round" />
  `}function $o(a,r){let e=ht().map(([i,n])=>`${i},${n}`).join(" "),t=a===null?Q:mt(a),o=bt(a);return x`
    <svg class="hopper-svg" viewBox="-3 -3 ${v.topW+6} ${Q+6}" role="img" aria-label=${r}>
      <defs>
        <clipPath id="hp-clip"><rect x="-3" y=${t} width=${v.topW+6} height=${Q+6-t} /></clipPath>
      </defs>
      <polygon points=${e} fill="var(--card-background-color, #1f2937)" stroke="none" />
      ${a===null?x``:x`<g clip-path="url(#hp-clip)"><polygon points=${e} fill=${o} opacity="0.9" /></g>`}
      ${a===null?x``:x`<line x1="0" x2=${Qo(t)} y1=${t} y2=${t} stroke="rgba(255,255,255,0.6)" stroke-width="1" />`}
      <polygon points=${e} fill="none" stroke="var(--secondary-text-color, #94a3b8)" stroke-width="1.6" stroke-linejoin="round" />
    </svg>
  `}var ea="impianto-pellet-dialog",C=(a,r=0)=>a.toFixed(r).replace(".",","),D=class D extends _{constructor(){super(...arguments);this.info={kg:null,perDay:null,bagKg:v.bagKg};this._bags=1;this._depth="";this._done="";this._cBags="";this._cBefore="";this._cAfter="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_step(e){this._bags=Math.max(.5,Math.min(8,this._bags+e*.5))}_addBags(){this.dispatchEvent(new CustomEvent("bags",{detail:this._bags})),this._done=`Aggiunti ${C(this._bags,this._bags%1?1:0)} ${this._bags===1?"sacco":"sacchi"}.`}_setLevel(){let e=Number(this._depth.replace(",","."));!Number.isFinite(e)||e<0||e>94||(this.dispatchEvent(new CustomEvent("level",{detail:e})),this._done=`Livello impostato a ${C(e,1)} cm: ${C(re(e))} kg.`,this._depth="")}static _num(e){if(e.trim()==="")return null;let t=Number(e.replace(",","."));return Number.isFinite(t)?t:null}_setCombined(){let e=this._combined(),t=D._num(this._cAfter);!e||t===null||(this.dispatchEvent(new CustomEvent("level",{detail:t})),this._done=`Livello impostato a ${C(t,1)} cm: ${C(e.afterKg)} kg (con ${this._cBags.trim()} ${D._num(this._cBags)===1?"sacco":"sacchi"} versati).`,this._cBags=this._cBefore=this._cAfter="")}_combined(){let e=D._num(this._cBags),t=D._num(this._cAfter),o=D._num(this._cBefore);return e===null||t===null||e<=0||t>94||o!==null&&(o<0||o>94)?null:Io(e,t,o,this.info.kg,this.info.bagKg)}render(){let{kg:e,perDay:t,bagKg:o}=this.info,i=this._combined(),n=e!==null&&t?e/t:null,s=e!==null?Xe(e,this._bags,o):null,l=Number(this._depth.replace(",",".")),u=this._depth.trim()!==""&&Number.isFinite(l)&&l>=0&&l<=94;return d`
      <div class="backdrop" @click=${p=>p.target===p.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Pellet nel serbatoio">
          <div class="head">
            <div class="title">Pellet nel serbatoio</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="top">
              <div class="fig">${$o(e,"Serbatoio del pellet")}</div>
              <div class="num">
                <div class="big">${e===null?"\u2013":C(e)}<span> kg</span></div>
                <div class="sub">${e===null?"quantit\xE0 non nota":`${C(e/v.capacityKg*100)} % di ${v.capacityKg} kg (${v.capacityKg/o} sacchi)`}</div>
                <div class="sub">${n===null?"":`circa ${C(n,n<10?1:0)} giorni al consumo di ${C(t??0,1)} kg al giorno`}</div>
              </div>
            </div>

            ${e===null?d`<div class="hint warn">Il conteggio non è ancora impostato: parti dal livello misurato (qui sotto), poi potrai aggiungere i sacchi.</div>`:m}
            <div class="sec">Ho versato dei sacchi</div>
            <div class="row">
              <div class="stepper">
                <button class="st" aria-label="Meno" @click=${()=>this._step(-1)}>−</button>
                <div class="sv">${C(this._bags,this._bags%1?1:0)}<span> ${this._bags===1?"sacco":"sacchi"} da ${o} kg</span></div>
                <button class="st" aria-label="Più" @click=${()=>this._step(1)}>+</button>
              </div>
              <button class="btn primary" ?disabled=${e===null} @click=${()=>this._addBags()}>Aggiungi</button>
            </div>
            <div class="hint">${s===null?"":`Dopo il carico: ${C(s)} kg${e!==null&&e+this._bags*o>v.capacityKg?" (il serbatoio \xE8 pieno)":""}.`}</div>

            <div class="sec">Oppure ho misurato il livello</div>
            <div class="row">
              <label class="field">
                <span>Quota del pellet dalla sommità (cm)</span>
                <input type="text" inputmode="decimal" .value=${this._depth} placeholder="es. 7,5" @input=${p=>this._depth=p.target.value} />
              </label>
              <button class="btn primary" ?disabled=${!u} @click=${()=>this._setLevel()}>Imposta</button>
            </div>
            <div class="hint">${u?`${C(l,1)} cm sono circa ${C(re(l))} kg.`:"Misura dal bordo alto del serbatoio fino alla superficie del pellet, dopo averla livellata."}</div>

            <div class="sec">Ho versato dei sacchi e misurato la quota</div>
            <div class="row">
              <label class="field">
                <span>Sacchi versati</span>
                <input type="text" inputmode="decimal" .value=${this._cBags} placeholder="es. 2" @input=${p=>this._cBags=p.target.value} />
              </label>
              <label class="field">
                <span>Quota prima (cm, facoltativa)</span>
                <input type="text" inputmode="decimal" .value=${this._cBefore} placeholder="es. 38" @input=${p=>this._cBefore=p.target.value} />
              </label>
              <label class="field">
                <span>Quota dopo (cm)</span>
                <input type="text" inputmode="decimal" .value=${this._cAfter} placeholder="es. 24" @input=${p=>this._cAfter=p.target.value} />
              </label>
              <button class="btn primary" ?disabled=${!i} @click=${()=>this._setCombined()}>Imposta</button>
            </div>
            <div class="hint">${i?`${this._cBefore.trim()===""?"Prima (stima della scheda)":"Prima"}: ${C(i.beforeKg)} kg \xB7 dopo: ${C(i.afterKg)} kg \xB7 aumento ${C(i.gainKg,1)} kg, attesi ${C(i.expectedKg,1)} kg.${i.impliedRho===null?"":` Con questi dati la densit\xE0 sarebbe ${C(i.impliedRho,3)} kg/litro (ora ${C(v.rho,3)}).`}`:"Misura la quota prima di versare i sacchi, versali, livella la superficie e misura di nuovo. Senza la quota di prima il confronto usa la stima della scheda."}</div>

            ${this._done?d`<div class="done">${this._done}</div>`:m}
            <div class="note">Da qui in poi i chili rimasti diminuiscono con il consumo stimato dalla scheda. Aggiorna il conteggio ogni volta che riempi il serbatoio o misuri il livello.</div>
          </div>
        </div>
      </div>
    `}};D.styles=W`
    :host {
      position: fixed;
      inset: 0;
      z-index: 10000;
      color: var(--primary-text-color, #212121);
      font-family: var(--paper-font-body1_-_font-family, Roboto, Helvetica, Arial, sans-serif);
    }
    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      box-sizing: border-box;
    }
    .panel {
      background: var(--card-background-color, #fff);
      border-radius: 16px;
      width: 100%;
      max-width: 520px;
      max-height: min(92vh, 720px);
      display: flex;
      flex-direction: column;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
      overflow: hidden;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .title {
      font-size: 19px;
      font-weight: 700;
    }
    .x {
      background: none;
      border: none;
      color: inherit;
      font-size: 20px;
      cursor: pointer;
      padding: 6px 10px;
      border-radius: 8px;
    }
    .body {
      overflow-y: auto;
      padding: 12px 18px 18px;
    }
    .top {
      display: flex;
      gap: 18px;
      align-items: center;
    }
    .fig {
      flex: none;
      width: 84px;
    }
    .hopper-svg {
      width: 100%;
      height: auto;
      display: block;
    }
    .big {
      font-size: 40px;
      font-weight: 700;
      line-height: 1.1;
    }
    .big span {
      font-size: 18px;
      font-weight: 500;
      color: var(--secondary-text-color, #727272);
    }
    .sub {
      font-size: 13.5px;
      color: var(--secondary-text-color, #727272);
      margin-top: 2px;
    }
    .sec {
      margin: 18px 0 6px;
      font-size: 12.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--primary-color, #03a9f4);
    }
    .row {
      display: flex;
      gap: 12px;
      align-items: flex-end;
      justify-content: space-between;
      flex-wrap: wrap;
    }
    .stepper {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .st {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: inherit;
      font-size: 22px;
      cursor: pointer;
      padding: 0;
    }
    .sv {
      min-width: 130px;
      text-align: center;
      font-size: 22px;
      font-weight: 600;
    }
    .sv span {
      display: block;
      font-size: 12.5px;
      font-weight: 400;
      color: var(--secondary-text-color, #727272);
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
      min-width: 160px;
      font-size: 12.5px;
      color: var(--secondary-text-color, #727272);
    }
    input {
      min-height: 48px;
      font-size: 18px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 10px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #212121);
      box-sizing: border-box;
    }
    .btn {
      min-height: 48px;
      padding: 8px 20px;
      border-radius: 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: inherit;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn.primary {
      background: var(--primary-color, #03a9f4);
      color: #fff;
      border-color: transparent;
    }
    .btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .hint.warn {
      color: #f59e0b;
      font-weight: 600;
    }
    .hint {
      margin-top: 6px;
      font-size: 13px;
      color: var(--secondary-text-color, #727272);
      min-height: 18px;
    }
    .done {
      margin-top: 14px;
      padding: 10px 12px;
      border-radius: 10px;
      background: rgba(34, 197, 94, 0.16);
      color: #22c55e;
      font-size: 14px;
      font-weight: 600;
    }
    .note {
      margin-top: 14px;
      font-size: 12.5px;
      line-height: 1.4;
      color: var(--secondary-text-color, #727272);
    }
  `,b([P({attribute:!1})],D.prototype,"info",2),b([w()],D.prototype,"_bags",2),b([w()],D.prototype,"_depth",2),b([w()],D.prototype,"_done",2),b([w()],D.prototype,"_cBags",2),b([w()],D.prototype,"_cBefore",2),b([w()],D.prototype,"_cAfter",2);var vt=D;customElements.get(ea)||customElements.define(ea,vt);var Ee=[{id:"24h",label:"24 ore",hours:24,bucket:"hour"},{id:"3d",label:"3 giorni",hours:72,bucket:"day"},{id:"7d",label:"7 giorni",hours:168,bucket:"day"},{id:"14d",label:"14 giorni",hours:336,bucket:"day"},{id:"30d",label:"30 giorni",hours:720,bucket:"day"},{id:"90d",label:"90 giorni",hours:2160,bucket:"day"}],De=6e4,oa=36e5,aa=864e5;function ia(a,r){let e=new Date(r);if(a.bucket==="hour")return e.setMinutes(0,0,0),e.getTime()-(a.hours-1)*oa;e.setHours(0,0,0,0);let t=Math.round(a.hours/24),o=new Date(e);return o.setDate(o.getDate()-(t-1)),o.getTime()}function ne(a,r){if(a.length===0)return null;let e=0,t=a.length-1;if(r<a[0].t)return a[0].v;for(;e<t;){let o=e+t+1>>1;a[o].t<=r?e=o:t=o-1}return a[e].v}function ri(a,r,e,t=120){if(a>0&&e>0){let o=Math.round(a/e*2)/2;if(o>=.5&&Math.abs(a-o*e)<=.8)return{kind:"carico",bags:o};if(r>=t-.5&&a>=1)return{kind:"carico",bags:Math.round(a/e*2)/2||.5}}return{kind:"misura",bags:null}}var ta=.12,ni=.35;function ra(a,r,e,t,o){if(a.length===0||r.length===0||t<=e)return[];let i=Math.floor((t-e)/De)+1,n=new Array(i).fill(null),s=new Array(i).fill(null),l=0,u=0,p=null,g=null;for(let k=0;k<i;k++){let z=e+k*De;for(;l<a.length&&a[l].t<=z;)p=a[l++].v;for(;u<r.length&&r[u].t<=z;)g=r[u++].v;n[k]=p,s[k]=g}let c=new Array(i).fill(0);for(let k=1;k<i;k++)n[k]!==null&&n[k-1]!==null&&s[k]!==null&&s[k-1]!==null&&(c[k]=n[k]-n[k-1]+(s[k]-s[k-1]));let h=[],U=null,F=1;for(;F<i;){if(Math.abs(c[F])<=ta){F++;continue}let k=F,z=0,y=F;for(;k<i&&Math.abs(c[k])>ta;)z+=c[k],Math.abs(c[k])>Math.abs(c[y])&&(y=k),k++;if(Math.abs(z)>ni){let L=n[F-1],T=n[k-1],J=e+y*De,H=ri(z,T,o),K=s[y],O=null,I=null,ce=null;H.kind==="misura"&&U&&(O=K-U.tot,I=U.after-T,ce=O>=2&&I>0?I/O:null),h.push({t:J,kind:H.kind,before:L,after:T,delta:z,bags:H.bags,from:U&&H.kind==="misura"?U.t:null,used:O,real:I,ratio:ce}),U={t:J,after:T,tot:K}}F=k}return h}function na(a,r,e,t){let o=[];if(a.length===0)return o;let i=r;for(;i<e;){let n;if(t==="hour")n=i+oa;else{let p=new Date(i);p.setDate(p.getDate()+1),p.setHours(0,0,0,0),n=p.getTime()}let s=Math.min(n,e),l=ne(a,i),u=ne(a,s);o.push({t0:i,t1:n,kg:l===null||u===null?0:Math.max(0,u-l),partial:n>e}),i=n}return o}function sa(a,r,e,t){let o=a.length?Math.max(e,a[0].t):t,i=Math.max(0,(t-o)/aa),n=ne(a,o),s=ne(a,t),l=n===null||s===null?0:Math.max(0,s-n),u=r.filter(p=>p.kind==="carico");return{consumed:l,perDay:i>=.5?l/i:null,loaded:u.reduce((p,g)=>p+g.delta,0),bags:u.reduce((p,g)=>p+(g.bags??0),0),days:i}}function la(a,r,e){if(a===null||r===null||r<=.05)return null;let t=a/r;return{days:t,date:e+t*aa}}function ca(a,r,e,t){let o=a.filter(p=>p.kind==="misura"&&p.ratio!==null&&p.used!==null&&p.real!==null&&p.from!==null);if(o.length===0)return null;let i=o.reduce((p,g)=>p+g.used,0),n=o.reduce((p,g)=>p+g.real,0);if(i<=0)return null;let s=0,l=!0;for(let p of o){for(let g=1;g<r.length;g++){let c=r[g-1],h=r[g];if(h.t<=p.from||c.t>=p.t)continue;let U=h.v-c.v;if(U<=0)continue;let F=ne(e,(c.t+h.t)/2)??t;if(F===null||F<=0){l=!1;break}s+=U/F}if(!l)break}let u=l&&s>0?i/s:null;return{ratio:n/i,usedKg:i,readings:o.length,usedFactor:u===null?null:Math.round(u*100)/100,suggested:l&&s>0?Math.round(n/s*100)/100:null}}function xt(a,r){let e=[],t=o=>{if(o===void 0)return null;if(typeof o=="number")return o<1e11?o*1e3:o;let i=Date.parse(o);return Number.isNaN(i)?null:i};for(let o of a??[]){let i=o[r],n=t(o.start),s=t(o.end);typeof i=="number"&&Number.isFinite(i)&&n!==null&&e.push({t:r==="state"&&s!==null?s-1:n+30*De,v:i})}return e.sort((o,i)=>o.t-i.t)}function yt(a,r){if(r.length===0)return a;let e=r[0].t;return a.filter(t=>t.t<e).concat(r)}var da="impianto-pellet-charts-dialog",ye=230,Je=150,Ge=24,E=40,te=12,se=24,pa=22,Me=120,Ie=["dom","lun","mar","mer","gio","ven","sab"],Rt=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],q=(a,r=1)=>a.toFixed(r).replace(".",","),Re=(a,r=1)=>`${a>0?"+":a<0?"\u2212":""}${q(Math.abs(a),r)}`,ua=a=>{let r=new Date(a);return`${Ie[r.getDay()]} ${r.getDate()} ${Rt[r.getMonth()]}`},N=class extends _{constructor(){super(...arguments);this.bagKg=15;this.perDay=6;this._range="7d";this._showLoads=!0;this._showReads=!0;this._showGap=!0;this._loading=!1;this._error="";this._w=600;this._data=null;this._selT=null;this._selBar=null;this._seq=0;this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._timer=window.setInterval(()=>void this._load(),12e4),this._load()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._ro?.disconnect(),this._timer&&window.clearInterval(this._timer)}firstUpdated(){let e=this.renderRoot.querySelector(".chartwrap");e&&(this._ro=new ResizeObserver(t=>{let o=Math.floor(t[0]?.contentRect.width??600);o>100&&Math.abs(o-this._w)>2&&(this._w=o)}),this._ro.observe(e))}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_ws(e){return this.hass.callWS.call(this.hass,e)}async _load(){if(!this.hass||!this.ids)return;let e=++this._seq,t=Ee.find(l=>l.id===this._range)??Ee[2],o=Date.now(),i=ia(t,o),{remaining:n,total:s}=this.ids;this._loading=this._data===null;try{let l=await this._ws({type:"history/history_during_period",start_time:new Date(i).toISOString(),end_time:new Date(o).toISOString(),entity_ids:this.ids.factor?[n,s,this.ids.factor]:[n,s],include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0});if(e!==this._seq)return;let u=this.ids.factor?B(l[this.ids.factor]):[],p=B(l[n]),g=B(l[s]),c=Math.min(p[0]?.t??o,g[0]?.t??o),h=c>i+3*36e5,U=p,F=g;if(h)try{let y=await this._ws({type:"recorder/statistics_during_period",start_time:new Date(i).toISOString(),end_time:new Date(c).toISOString(),statistic_ids:[n,s],period:"hour",types:["mean","state"]});U=yt(xt(y[n],"mean"),p),F=yt(xt(y[s],"state"),g)}catch{}if(e!==this._seq)return;let k=Math.max(i,Math.min(p[0]?.t??o,g[0]?.t??o)),z=ra(p,g,k,o,this.bagKg);this._data={t0:i,t1:o,rem:U,tot:F,events:z,factor:u,buckets:na(F,i,o,t.bucket),bucket:t.bucket,partial:h},this._error="",this._selT!==null&&(this._selT<i||this._selT>o)&&(this._selT=null)}catch(l){this._error=`Non riesco a leggere lo storico: ${l?.message??l}`}finally{e===this._seq&&(this._loading=!1)}}_setRange(e){e!==this._range&&(this._range=e,this._selT=null,this._selBar=null,this._data=null,this._load())}_renderLevel(e){let t=this._w,o=Math.max(50,t-E-te),i={min:0,max:Me,ticks:[0,30,60,90,120]},n=y=>E+(y-e.t0)/Math.max(1,e.t1-e.t0)*o,s=y=>se+(1-(y-i.min)/(i.max-i.min))*ye,l=e.rem.filter(y=>y.t>=e.t0&&y.t<=e.t1),u=Math.max(1,Math.ceil(l.length/1400)),p=l.filter((y,L)=>L%u===0);l.length&&p[p.length-1]!==l[l.length-1]&&p.push(l[l.length-1]),p.length&&p.push({t:e.t1,v:p[p.length-1].v});let g=p.map((y,L)=>`${L?"L":"M"}${n(y.t).toFixed(1)} ${s(y.v).toFixed(1)}`).join(""),c=p.length?`${g}L${n(p[p.length-1].t).toFixed(1)} ${s(0)}L${n(p[0].t).toFixed(1)} ${s(0)}Z`:"",h=this._ticks(e,Math.max(3,Math.floor(o/90))),U=this._selT,F=U!==null?ne(e.rem,U):null,k=e.events.filter(y=>y.t>=e.t0&&y.t<=e.t1),z=se+ye+pa;return x`
      <svg width=${t} height=${z} viewBox="0 0 ${t} ${z}" role="img" aria-label="Chili di pellet rimasti nel serbatoio"
        @pointerdown=${y=>this._pick(y,e,n)} @pointermove=${y=>y.pointerType==="mouse"&&this._pick(y,e,n)}>
        <defs><linearGradient id="pcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9922b" stop-opacity="0.45" /><stop offset="1" stop-color="#d9922b" stop-opacity="0.04" /></linearGradient></defs>
        ${i.ticks.map(y=>x`<line class="grid" x1=${E} x2=${t-te} y1=${s(y)} y2=${s(y)} /><text class="ax" x=${E-6} y=${s(y)+4} text-anchor="end">${y}</text>`)}
        <text class="ax" x="4" y="12">kg</text>
        ${h.map(y=>x`<line class=${y.major?"vgrid major":"vgrid"} x1=${n(y.t)} x2=${n(y.t)} y1=${se} y2=${se+ye} /><text class="ax" x=${n(y.t)} y=${se+ye+15} text-anchor="middle">${y.label}</text>`)}
        <line class="cap" x1=${E} x2=${t-te} y1=${s(Me)} y2=${s(Me)} />
        ${c?x`<path d=${c} fill="url(#pcg)" />`:m}
        ${g?x`<path class="line" d=${g} />`:m}
        ${k.map(y=>this._marker(y,n,s))}
        ${U!==null&&F!==null?x`<line class="cursor" x1=${n(U)} x2=${n(U)} y1=${se} y2=${se+ye} /><circle class="dot" cx=${n(U)} cy=${s(F)} r="4.5" fill="#d9922b" />`:m}
      </svg>
    `}_ticks(e,t){if(e.bucket==="hour")return He(e.t0,e.t1,t);let o=Math.ceil((e.t1-e.t0)/864e5),i=Math.max(1,Math.ceil(o/t)),n=[],s=new Date(e.t0);s.setHours(0,0,0,0);for(let l=0;s.getTime()<=e.t1;l++,s.setDate(s.getDate()+1))s.getTime()<e.t0||l%i||n.push({t:s.getTime(),label:o>14?`${s.getDate()} ${Rt[s.getMonth()]}`:`${Ie[s.getDay()]} ${s.getDate()}`,major:!0});return n}_marker(e,t,o){let i=t(e.t);return e.kind==="carico"?this._showLoads?x`
        <line class="evline load" x1=${i} x2=${i} y1=${o(e.before)} y2=${o(e.after)} />
        <path class="load" d="M${i} ${o(e.after)-9}l6 10h-12z" />
        <text class="evtxt load" x=${i} y=${o(e.after)-13} text-anchor="middle">${Re(e.delta,0)} kg</text>`:m:this._showReads?x`
      ${this._showGap?x`<line class="evline gap" x1=${i} x2=${i} y1=${o(e.before)} y2=${o(e.after)} />`:m}
      <circle class="read" cx=${i} cy=${o(e.after)} r="5.5" />
      <text class="evtxt read" x=${i>this._w-150?i-8:i+8} text-anchor=${i>this._w-150?"end":"start"} y=${o(e.after)+(e.after<20?-8:15)}>${q(e.after,1)} kg${this._showGap?d` (${Re(e.delta)})`:""}</text>`:m}_pick(e,t,o){let n=e.currentTarget.getBoundingClientRect(),s=e.clientX-n.left,l=t.t0+(s-E)/Math.max(1,this._w-E-te)*(t.t1-t.t0),u=t.events.find(p=>Math.abs(o(p.t)-s)<=14);this._selT=Math.max(t.t0,Math.min(t.t1,u?u.t:l))}_renderTip(e){if(this._selT===null)return m;let t=this._selT,o=ne(e.rem,t),i=E+(t-e.t0)/Math.max(1,e.t1-e.t0)*Math.max(50,this._w-E-te),n=e.events.find(u=>Math.abs(u.t-t)<Math.max(5*6e4,(e.t1-e.t0)/200)),s=i>this._w/2?{right:`${this._w-i+8}px`}:{left:`${i+8}px`},l=Object.entries(s).map(([u,p])=>`${u}:${p}`).join(";");return d`<div class="tip" style=${l}>
      <div class="tt">${we(t)}</div>
      <div class="tr"><i style="background:#d9922b"></i><span class="tn">Rimasti</span><b>${o===null?"\u2013":`${q(o)} kg`}</b></div>
      ${n?n.kind==="carico"?d`<div class="tr ev load"><span class="tn">Caricamento</span><b>${Re(n.delta)} kg${n.bags?` \xB7 ${q(n.bags,n.bags%1?1:0)} ${n.bags===1?"sacco":"sacchi"}`:""}</b></div>
              <div class="note">da ${q(n.before)} a ${q(n.after)} kg</div>`:d`<div class="tr ev read"><span class="tn">Lettura del livello</span><b>${q(n.after)} kg</b></div>
              <div class="note">la stima diceva ${q(n.before)} kg: scarto ${Re(n.delta)} kg${n.ratio!==null?` \xB7 consumo reale ${q(n.ratio*100,0)} % della stima`:""}</div>`:m}
    </div>`}_renderBars(e){let t=this._w,o=Math.max(50,t-E-te),i=e.buckets;if(i.length===0)return d`<p class="empty">Nessun dato di consumo nel periodo.</p>`;let n=Math.max(.5,...i.map(y=>y.kg)),s=Oe(0,n,4),l=y=>Ge+(1-(y-s.min)/(s.max-s.min))*Je,u=o/i.length,p=Math.max(3,Math.min(54,u*.7)),g=i.filter(y=>!y.partial),c=g.length?g.reduce((y,L)=>y+L.kg,0)/g.length:null,h=i.length<=16,U=e.bucket==="hour"?"kg/h":"kg/giorno",F=Ge+Je+22,k=Math.max(1,Math.ceil(i.length/Math.max(3,Math.floor(o/60)))),z=y=>e.bucket==="hour"?`${String(new Date(y.t0).getHours()).padStart(2,"0")}:00`:`${Ie[new Date(y.t0).getDay()]} ${new Date(y.t0).getDate()}`;return x`
      <svg width=${t} height=${F} viewBox="0 0 ${t} ${F}" role="img" aria-label="Consumo stimato di pellet">
        ${s.ticks.map(y=>x`<line class="grid" x1=${E} x2=${t-te} y1=${l(y)} y2=${l(y)} /><text class="ax" x=${E-6} y=${l(y)+4} text-anchor="end">${q(y,y%1?1:0)}</text>`)}
        <text class="ax" x="4" y="9">${U}</text>
        ${i.map((y,L)=>{let T=E+u*(L+.5),J=l(y.kg),H=this._selBar===L;return x`<g class="bar" @pointerdown=${()=>this._selBar=H?null:L}>
            <rect x=${E+u*L} y=${Ge} width=${u} height=${Je} fill="transparent" />
            <rect class=${`b${y.partial?" partial":""}${H?" on":""}`} x=${T-p/2} y=${J} width=${p} height=${Math.max(.5,l(0)-J)} rx="3" />
            ${h||H?x`<text class="blab" x=${T} y=${J-4} text-anchor="middle">${q(y.kg,1)}</text>`:m}
            ${L%k===0?x`<text class="ax" x=${T} y=${Ge+Je+15} text-anchor="middle">${z(y)}</text>`:m}
          </g>`})}
        ${c!==null?x`<line class="avg" x1=${E} x2=${t-te} y1=${l(c)} y2=${l(c)} /><text class="avgt" x=${t-te} y=${l(c)-4} text-anchor="end">media ${q(c,1)}</text>`:m}
      </svg>
    `}_renderBarReadout(e){if(this._selBar===null)return d`<p class="hint">Tocca una colonna per leggere il consumo di quel ${e.bucket==="hour"?"ora":"giorno"}.</p>`;let t=e.buckets[this._selBar];if(!t)return m;let o=e.bucket==="hour"?`${ua(t.t0)}, ${String(new Date(t.t0).getHours()).padStart(2,"0")}:00`:ua(t.t0);return d`<p class="hint"><b>${o}</b>: ${q(t.kg,2)} kg stimati${t.partial?" (non ancora finito)":""}.</p>`}_tile(e,t,o=""){return d`<div class="tile"><div class="tl">${e}</div><div class="tv">${t}</div>${o?d`<div class="ts">${o}</div>`:m}</div>`}_renderSummary(e){let t=sa(e.tot,e.events,e.t0,e.t1),o=e.rem.length?e.rem[e.rem.length-1].v:null,i=t.perDay!==null&&t.days>=3?t.perDay:this.perDay,n=la(o,i,e.t1),s=n?new Date(n.date):null;return d`<div class="tiles">
      ${this._tile("Rimasti adesso",o===null?"\u2013":`${q(o)} kg`,o===null?"":`${q(o/Me*100,0)} % del serbatoio`)}
      ${this._tile("Consumo medio",t.perDay===null?"\u2013":`${q(t.perDay)} kg/giorno`,`stima su ${q(t.days,t.days<10?1:0)} giorni`)}
      ${this._tile("Consumati nel periodo",`${q(t.consumed)} kg`,"stima della scheda")}
      ${this._tile("Caricati nel periodo",`${q(t.loaded,0)} kg`,t.bags?`${q(t.bags,t.bags%1?1:0)} ${t.bags===1?"sacco":"sacchi"}`:"nessun caricamento")}
      ${this._tile("Finisce",s?`${Ie[s.getDay()]} ${s.getDate()} ${Rt[s.getMonth()]}`:"\u2013",n?`tra ${q(n.days,n.days<10?1:0)} giorni a ${q(i)} kg/giorno`:"")}
    </div>`}_renderEvents(e){let t=e.events.filter(o=>o.t>=e.t0).slice().reverse();return t.length===0?d`<p class="empty">Nel periodo non risultano caricamenti né letture del livello${e.partial?" nello storico dettagliato":""}.</p>`:d`<table>
      <thead><tr><th>Quando</th><th>Cosa</th><th>Chili</th><th>Dettaglio</th></tr></thead>
      <tbody>
        ${t.map(o=>d`<tr class=${o.kind==="carico"?"load":"read"} @click=${()=>this._selT=o.t}>
            <td>${we(o.t)}</td>
            <td>${o.kind==="carico"?d`<span class="badge load">Caricamento</span>`:d`<span class="badge read">Lettura</span>`}</td>
            <td>${o.kind==="carico"?`${Re(o.delta)}`:q(o.after)} kg</td>
            <td class="det">${o.kind==="carico"?`${o.bags?`${q(o.bags,o.bags%1?1:0)} ${o.bags===1?"sacco":"sacchi"}, `:""}da ${q(o.before)} a ${q(o.after)} kg`:`stima ${q(o.before)} kg, scarto ${Re(o.delta)} kg${o.ratio!==null?`, consumo reale ${q(o.ratio*100,0)} % della stima`:""}`}</td>
          </tr>`)}
      </tbody>
    </table>`}_renderCalibration(e){let t=this.ids.factor?Number(this.hass.states[this.ids.factor]?.state):NaN,o=Number.isFinite(t)?t:null,i=ca(e.events,e.tot,e.factor,o);if(!i)return d`<p class="hint">Per controllare la taratura servono almeno due eventi con una lettura del livello in mezzo: la scheda confronta quanto pellet è sceso davvero con quanto aveva stimato.</p>`;let n=i.suggested!==null&&o!==null&&Math.abs(i.suggested-o)<.03;return d`<div class="calib">
      <b>Taratura della stima</b>
      <p>Nelle ${i.readings} ${i.readings===1?"lettura":"letture"} del livello il pellet sceso davvero è stato il <b>${q(i.ratio*100,0)} %</b> di quello stimato
      (${q(i.usedKg,0)} kg stimati${i.usedFactor!==null?`, con il fattore di allora, in media ${q(i.usedFactor,2)}`:""}).
      ${i.suggested!==null?n?d`Il fattore attuale (${q(o,2)}) è già quello che torna con le letture.`:d`Il fattore che avrebbe dato la stima giusta è <b>${q(i.suggested,2)}</b>${o!==null?` (adesso ${q(o,2)}; cambialo dalle preferenze, blocco \xABPellet\xBB)`:""}. Dopo averlo cambiato il valore resta lo stesso: le stime passate non si ricalcolano.`:m}
      ${i.usedKg<15?" Sono pochi chili: aspetta altre letture prima di cambiare il fattore.":""}</p>
    </div>`}render(){let e=this._data;return d`
      <div class="backdrop" @click=${t=>t.target===t.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Pellet: consumi e caricamenti">
          <div class="head">
            <div class="title">Pellet: consumi e caricamenti</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="chips" role="group" aria-label="Periodo">
              ${Ee.map(t=>d`<button class=${t.id===this._range?"chip on":"chip"} aria-pressed=${t.id===this._range} @click=${()=>this._setRange(t.id)}>${t.label}</button>`)}
            </div>
            ${this._error?d`<div class="err">${this._error}</div>`:m}
            ${e?this._renderSummary(e):m}
            <div class="sect">Chili rimasti nel serbatoio</div>
            <div class="chips" role="group" aria-label="Cosa evidenziare">
              <button class=${this._showLoads?"chip on":"chip"} aria-pressed=${this._showLoads} @click=${()=>this._showLoads=!this._showLoads}><i class="load"></i>Caricamenti</button>
              <button class=${this._showReads?"chip on":"chip"} aria-pressed=${this._showReads} @click=${()=>this._showReads=!this._showReads}><i class="read"></i>Letture del livello</button>
              <button class=${this._showGap?"chip on":"chip"} aria-pressed=${this._showGap} ?disabled=${!this._showReads} @click=${()=>this._showGap=!this._showGap}><i class="gap"></i>Scarto della stima</button>
            </div>
            <div class="chartarea ${this._loading?"loading":""}">
              <div class="chartwrap">${e?this._renderLevel(e):d`<div style="height:${ye+se+pa}px"></div>`}${e?this._renderTip(e):m}</div>
              ${this._loading?d`<div class="spin">Carico lo storico…</div>`:m}
            </div>
            ${e?.partial?d`<p class="hint">Lo storico dettagliato non copre tutto il periodo (Home Assistant ne conserva pochi giorni): prima si vede solo un andamento approssimato, senza caricamenti né letture.</p>`:m}
            ${e?d`<div class="sect">Consumo stimato ${e.bucket==="hour"?"per ora":"per giorno"}</div>${this._renderBars(e)}${this._renderBarReadout(e)}`:m}
            ${e?d`<div class="sect">Caricamenti e letture del livello</div>${this._renderEvents(e)}${this._renderCalibration(e)}`:m}
            <p class="hint">Il consumo è una stima della scheda (potenza, stand-by e accensioni); la lettura del livello la corregge e si vede come scarto.</p>
          </div>
        </div>
      </div>
    `}};N.styles=W`
    :host {
      position: fixed;
      inset: 0;
      z-index: 10000;
      color: var(--primary-text-color, #212121);
      font-family: var(--paper-font-body1_-_font-family, Roboto, Helvetica, Arial, sans-serif);
    }
    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      box-sizing: border-box;
    }
    .panel {
      background: var(--card-background-color, #fff);
      border-radius: 16px;
      width: 100%;
      max-width: 940px;
      max-height: min(94vh, 900px);
      display: flex;
      flex-direction: column;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
      overflow: hidden;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 18px;
      border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .title {
      font-size: 19px;
      font-weight: 700;
    }
    .x {
      background: none;
      border: none;
      color: inherit;
      font-size: 20px;
      cursor: pointer;
      padding: 8px 12px;
      border-radius: 8px;
    }
    .x:hover {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
    .body {
      overflow-y: auto;
      padding: 10px 18px 18px;
    }
    .sect {
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color, #727272);
      margin: 16px 0 4px;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin: 6px 0 8px;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-height: 36px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.4));
      background: none;
      color: var(--secondary-text-color, #727272);
      border-radius: 999px;
      padding: 6px 13px;
      font-size: 13.5px;
      cursor: pointer;
      font-family: inherit;
    }
    .chip.on {
      color: var(--primary-text-color, #212121);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      border-color: var(--secondary-text-color, #727272);
    }
    .chip:disabled {
      opacity: 0.4;
    }
    .chip i {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      border: 2px solid;
      box-sizing: border-box;
      display: inline-block;
    }
    i.load {
      border-color: #22c55e;
      background: #22c55e;
      border-radius: 2px;
    }
    i.read {
      border-color: #3b82f6;
      background: #3b82f6;
    }
    i.gap {
      border-color: #f97316;
      background: #f97316;
      border-radius: 1px;
      width: 4px;
    }
    .tiles {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 8px;
      margin: 6px 0 4px;
    }
    .tile {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      border-radius: 12px;
      padding: 8px 12px;
    }
    .tl {
      font-size: 12px;
      color: var(--secondary-text-color, #727272);
    }
    .tv {
      font-size: 19px;
      font-weight: 700;
      margin-top: 1px;
    }
    .ts {
      font-size: 11.5px;
      color: var(--secondary-text-color, #727272);
    }
    .chartarea {
      position: relative;
    }
    .chartarea.loading svg {
      opacity: 0.35;
    }
    .spin {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--secondary-text-color, #727272);
    }
    .chartwrap {
      position: relative;
      width: 100%;
    }
    svg {
      display: block;
      touch-action: pan-y;
      user-select: none;
    }
    .grid {
      stroke: var(--divider-color, rgba(127, 127, 127, 0.3));
      stroke-width: 1;
    }
    .vgrid {
      stroke: var(--divider-color, rgba(127, 127, 127, 0.2));
      stroke-width: 1;
      stroke-dasharray: 2 4;
    }
    .vgrid.major {
      stroke-dasharray: none;
      stroke: var(--secondary-text-color, rgba(127, 127, 127, 0.5));
    }
    .cap {
      stroke: #22c55e;
      stroke-width: 1;
      stroke-dasharray: 6 4;
      opacity: 0.55;
    }
    .ax {
      font-size: 11.5px;
      fill: var(--secondary-text-color, #727272);
    }
    .line {
      fill: none;
      stroke: #d9922b;
      stroke-width: 2.4;
      stroke-linejoin: round;
      stroke-linecap: round;
    }
    .evline {
      stroke-width: 2.4;
      stroke-dasharray: 4 3;
    }
    .evline.load {
      stroke: #22c55e;
    }
    .evline.gap {
      stroke: #f97316;
      stroke-dasharray: none;
      stroke-width: 3.2;
      opacity: 0.85;
    }
    path.load {
      fill: #22c55e;
    }
    circle.read {
      fill: #3b82f6;
      stroke: var(--card-background-color, #fff);
      stroke-width: 2;
    }
    .evtxt {
      font-size: 11.5px;
      font-weight: 700;
    }
    .evtxt.load {
      fill: #16a34a;
    }
    .evtxt.read {
      fill: #2563eb;
    }
    .cursor {
      stroke: var(--primary-text-color, #212121);
      stroke-width: 1;
      opacity: 0.6;
    }
    .dot {
      stroke: var(--card-background-color, #fff);
      stroke-width: 2;
    }
    .tip {
      position: absolute;
      top: 6px;
      z-index: 2;
      pointer-events: none;
      min-width: 200px;
      max-width: 300px;
      padding: 8px 10px;
      border-radius: 10px;
      font-size: 12.5px;
      background: var(--card-background-color, #fff);
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.5));
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
    }
    .tt {
      font-weight: 700;
      margin-bottom: 4px;
    }
    .tr {
      display: flex;
      align-items: center;
      gap: 6px;
      line-height: 1.55;
    }
    .tr i {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex: none;
      display: inline-block;
    }
    .tr .tn {
      flex: 1;
      color: var(--secondary-text-color, #727272);
    }
    .tr.ev.load b {
      color: #16a34a;
    }
    .tr.ev.read b {
      color: #2563eb;
    }
    .note {
      font-size: 11.5px;
      color: var(--secondary-text-color, #727272);
      margin-top: 2px;
    }
    rect.b {
      fill: #d9922b;
      opacity: 0.85;
    }
    rect.b.partial {
      opacity: 0.45;
    }
    rect.b.on {
      fill: #f59e0b;
      opacity: 1;
    }
    .blab {
      font-size: 11px;
      fill: var(--primary-text-color, #212121);
    }
    .avg {
      stroke: var(--secondary-text-color, #727272);
      stroke-width: 1.5;
      stroke-dasharray: 5 4;
    }
    .avgt {
      font-size: 11.5px;
      fill: var(--secondary-text-color, #727272);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
    }
    th {
      text-align: left;
      font-weight: 600;
      color: var(--secondary-text-color, #727272);
      font-size: 12px;
      padding: 4px 6px;
    }
    td {
      padding: 7px 6px;
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
      vertical-align: top;
    }
    tr:hover td {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
    }
    td.det {
      color: var(--secondary-text-color, #727272);
      font-size: 12.5px;
    }
    .badge {
      display: inline-block;
      border-radius: 999px;
      padding: 2px 9px;
      font-size: 12px;
      font-weight: 700;
      color: #fff;
    }
    .badge.load {
      background: #16a34a;
    }
    .badge.read {
      background: #2563eb;
    }
    .calib {
      margin-top: 10px;
      padding: 10px 14px;
      border-radius: 12px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      font-size: 13.5px;
    }
    .calib p {
      margin: 4px 0 0;
    }
    .empty,
    .hint {
      color: var(--secondary-text-color, #727272);
      font-size: 13px;
      margin: 8px 0 0;
    }
    .err {
      color: #ef4444;
      font-size: 13.5px;
      margin: 6px 0;
    }
    @media (max-width: 560px) {
      .body {
        padding: 8px 10px 14px;
      }
      td.det {
        display: none;
      }
      th:nth-child(4) {
        display: none;
      }
    }
  `,b([P({attribute:!1})],N.prototype,"hass",2),b([P({attribute:!1})],N.prototype,"ids",2),b([P({attribute:!1})],N.prototype,"bagKg",2),b([P({attribute:!1})],N.prototype,"perDay",2),b([w()],N.prototype,"_range",2),b([w()],N.prototype,"_showLoads",2),b([w()],N.prototype,"_showReads",2),b([w()],N.prototype,"_showGap",2),b([w()],N.prototype,"_loading",2),b([w()],N.prototype,"_error",2),b([w()],N.prototype,"_w",2),b([w()],N.prototype,"_data",2),b([w()],N.prototype,"_selT",2),b([w()],N.prototype,"_selBar",2);customElements.get(da)||customElements.define(da,N);var ma="impianto-card-dialog",oe=class extends _{constructor(){super(...arguments);this.tag="";this.config={};this.label="";this.wide=!1;this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_ensureCard(){if(!this._card){let e=document.createElement(this.tag);e.setConfig({type:`custom:${this.tag}`,...this.config}),this._card=e}return this._card}render(){let e=this._ensureCard();return this.hass&&(e.hass=this.hass),d`
      <div class="backdrop" @click=${t=>t.target===t.currentTarget&&this._close()}>
        <div class=${this.wide?"panel wide":"panel"} role="dialog" aria-modal="true" aria-label=${this.label||this.tag}>
          <div class="bar"><button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button></div>
          <div class="body">${e}</div>
        </div>
      </div>
    `}};oe.styles=W`
    :host {
      position: fixed;
      inset: 0;
      z-index: 10000;
      color: var(--primary-text-color, #212121);
      font-family: var(--paper-font-body1_-_font-family, Roboto, Helvetica, Arial, sans-serif);
    }
    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      box-sizing: border-box;
    }
    .panel {
      position: relative;
      width: 100%;
      max-width: 620px;
      max-height: 94vh;
      display: flex;
      flex-direction: column;
      border-radius: 16px;
      overflow: hidden;
      background: var(--card-background-color, #fff);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
    }
    .panel.wide {
      max-width: 940px;
    }
    .bar {
      display: flex;
      justify-content: flex-end;
      padding: 4px 8px 0;
    }
    .x {
      width: 44px;
      height: 44px;
      background: none;
      border: none;
      color: inherit;
      font-size: 20px;
      cursor: pointer;
      border-radius: 50%;
    }
    .x:hover {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
    .body {
      overflow-y: auto;
    }
  `,b([P({attribute:!1})],oe.prototype,"hass",2),b([P()],oe.prototype,"tag",2),b([P({attribute:!1})],oe.prototype,"config",2),b([P()],oe.prototype,"label",2),b([P({type:Boolean})],oe.prototype,"wide",2);customElements.get(ma)||customElements.define(ma,oe);var ae=["boiler","caldaia","stufa","termostato"];function Kt(a){let r=Array.isArray(a)?a.filter(t=>ae.includes(t)):[],e=r.length>0;return{boiler:!e||r.includes("boiler"),caldaia:!e||r.includes("caldaia"),stufa:!e||r.includes("stufa"),termostato:!e||r.includes("termostato")}}function fa(a){return ae.filter(r=>a[r])}var ha={boiler:"show_boiler",caldaia:"show_caldaia",stufa:"show_stufa",termostato:"show_termostato"};function si(a){let r=a.show,e=Array.isArray(r)?r.filter(t=>ae.includes(t)):[];return e.length?e:null}function kt(a){let r=si(a),e=t=>!r||r.includes(t);return{title:typeof a.title=="string"?a.title:"",layout:a.layout==="split"?"split":"classic",color:typeof a.color=="string"&&a.color!=="none"?a.color:"",show_boiler:e("boiler"),show_caldaia:e("caldaia"),show_stufa:!!a.stufa&&e("stufa"),show_termostato:a.thermostat!==!1&&e("termostato"),show_rooms:a.rooms!==!1,btn_settings:a.settings!==!1,btn_summary:a.summary!==!1,btn_charts:a.charts!==!1,btn_schedule:a.schedule!==!1}}function li(a){return[a.show_boiler,a.show_caldaia,a.show_stufa,a.show_termostato].filter(Boolean).length}function va(a,r){if(li(r)===0)return a;let e={...a},t=r.title.trim();t?e.title=t:delete e.title,r.layout==="split"?e.layout="split":delete e.layout;let o=r.color.trim();o&&o!=="none"?e.color=o:delete e.color,r.show_stufa&&!e.stufa&&(e.stufa=!0),r.show_termostato&&e.thermostat===!1&&delete e.thermostat;let i=!!e.stufa,n=ae.filter(u=>r[ha[u]]===!0);ae.every(u=>u==="stufa"&&!i?!0:r[ha[u]]===!0)?delete e.show:e.show=n,r.show_rooms?e.rooms===!1&&delete e.rooms:e.rooms=!1;let l=(u,p)=>{p?e[u]===!1&&delete e[u]:e[u]=!1};return l("settings",r.btn_settings),l("summary",r.btn_summary),l("charts",r.btn_charts),l("schedule",r.btn_schedule),e}function Be(a){let r=a.rooms;return r&&typeof r=="object"?r:{}}var Z=a=>typeof a=="string"?a:"";function xa(a){let r=Be(a).rooms;if(!Array.isArray(r))return je.map(t=>({id:t.id,name:t.name,short:t.short??"",temperature:t.temperature,humidity:t.humidity}));let e=[];return r.forEach((t,o)=>{if(!t||typeof t!="object")return;let i=t;e.push({id:Z(i.id).trim()||`stanza${o+1}`,name:Z(i.name),short:Z(i.short),temperature:Z(i.temperature),humidity:Z(i.humidity)})}),e}function ya(a){return!!a.name.trim()&&(!!a.temperature.trim()||!!a.humidity.trim())}function Ra(a,r){let e=r.map(t=>({id:t.id,name:t.name.trim(),...t.short.trim()?{short:t.short.trim()}:{},temperature:t.temperature.trim(),humidity:t.humidity.trim()}));return{...a,rooms:{...Be(a),rooms:e}}}function ci(a){let r=new Set(a.map(t=>t.id)),e=a.length+1;for(;r.has(`stanza${e}`);)e+=1;return`stanza${e}`}function Ka(a){return[...a,{id:ci(a),name:"",short:"",temperature:"",humidity:""}]}function ka(a,r){return a.filter((e,t)=>t!==r)}function wt(a,r,e){let t=r+e;if(r<0||r>=a.length||t<0||t>=a.length)return a;let o=[...a];return[o[r],o[t]]=[o[t],o[r]],o}function wa(a,r,e){return a.map((t,o)=>o===r?{...t,...e}:t)}function Ua(a){let r=Be(a);return{title:Z(r.title),target_entity:Z(r.target_entity)}}function Fa(a,r){let e={...Be(a)};r.title.trim()?e.title=r.title.trim():delete e.title,r.target_entity.trim()?e.target_entity=r.target_entity.trim():delete e.target_entity;let t={...a};return Object.keys(e).length?t.rooms=e:t.rooms!==!1&&delete t.rooms,t}function ba(a){return a&&typeof a=="object"?a:{}}function Sa(a){let r=ba(a.stufa),e=ba(a.thermostat);return{stufa_title:Z(r.title),stufa_entry:Z(r.entry_id),thermo_title:Z(e.title),thermo_entry:Z(e.entry_id)}}function ga(a,r){let e={};return r.trim()&&(e.entry_id=r.trim()),a.trim()&&(e.title=a.trim()),Object.keys(e).length?e:null}function Pa(a,r){let e={...a},t=ga(r.stufa_title,r.stufa_entry);t?e.stufa=t:e.stufa&&(e.stufa=!0);let o=ga(r.thermo_title,r.thermo_entry);return o?e.thermostat=o:e.thermostat!==!1&&delete e.thermostat,e}var le={boiler_top:"sensor.boiler_solare_alto_stimato",boiler_bottom:"sensor.boiler_solare_basso_stimato",solar_power:"sensor.solare_termico_potenza",heating_power:"sensor.termosifoni_potenza",heating_flow_temp:"sensor.locale_caldaia_centralina_caldaia_termosifoni_mandata",heating_return_temp:"sensor.locale_caldaia_centralina_caldaia_termosifoni_ritorno",collector_temp:"sensor.solare_collettore",puffer:"sensor.casale_temperatura_boiler",stove_state:"sensor.casale_stato",season:"sensor.garage_casale_stagione",stove_water:"sensor.casale_temperatura_acqua",smoke:"sensor.casale_temperatura_fumi",flame:"sensor.casale_temperatura_fiamma",power:"sensor.casale_potenza_reale",water_pressure:"sensor.casale_pressione_acqua",brazier_pressure:"sensor.casale_pressione_braciere",extractor:"sensor.casale_estrattore_fumi",pump:"sensor.casale_pompa_acqua",alarm:"sensor.casale_allarme",restore_pending:"input_boolean.caldaia_ripristino_in_attesa",restore_script:"script.caldaia_ripristina_dopo_allarme",set_boiler:"number.casale_setpoint_boiler",set_water:"climate.casale_acqua",set_puffer:"number.garage_casale_setpoint_puffer",curve_switch:"input_boolean.riscaldamento_curva_climatica_del_puffer",curve_calc:"sensor.riscaldamento_temperatura_di_calcolo",curve_min:"sensor.terrazzone_temperatura_meteo_station_esterna_minima_24_ore",curve_mean:"sensor.terrazzone_temperatura_meteo_station_esterna_media_24_ore",curve_wind:"sensor.terrazzone_anemometro_vento_medio_24_ore_stazione",puffer_restart_delta:"sensor.garage_casale_delta_riaccensione_puffer",puffer_low_threshold:"sensor.garage_casale_pedesoglia_puffer",boiler_restart_delta:"number.garage_casale_delta_acqua_sanitaria",starts_today:"sensor.caldaia_accensioni_oggi",starts_yesterday:"sensor.caldaia_accensioni_ieri",standby_today:"sensor.caldaia_stand_by_oggi",work_hours_today:"sensor.caldaia_ore_in_lavoro_oggi",request_heating:"binary_sensor.caldaia_richiesta_riscaldamento",pellet_reserve:"binary_sensor.casale_riserva_legna",pellet_empty:"binary_sensor.garage_casale_pellet_vuoto",pellet_open:"binary_sensor.garage_casale_serbatoio_pellet_aperto",collector_pump:"binary_sensor.caldaia_pompa_collettore_attiva",collector_power:"sensor.garage_centralina_solare_pompe_potenza",pellet_today:"sensor.caldaia_pellet_oggi",pellet_week:"sensor.caldaia_pellet_settimana",pellet_month:"sensor.caldaia_pellet_mese",pellet_total:"sensor.caldaia_pellet_stimato_totale",pellet_ref_kg:"input_number.caldaia_pellet_kg_riferimento",pellet_ref_total:"input_number.caldaia_pellet_totale_riferimento",pellet_bag:"input_number.caldaia_pellet_sacco_kg",coil_solar_in:"sensor.solare_termico_solare_serpentina_ingresso",coil_solar_out:"sensor.solare_termico_solare_serpentina_uscita",coil_integ_in:"sensor.garage_casale_temperatura_puffer_bassa",coil_integ_out:"sensor.garage_casale_temperatura_puffer_alta",panel_max:"sensor.solare_pannello_massima_prevista",panel_max_today:"sensor.solare_pannello_massima_oggi",puffer_effective:"sensor.puffer_temperatura_effettiva",puffer_left_b:"sensor.locale_caldaia_solare_termico_puffer_minima_riscaldamento",consent_probe:"sensor.locale_caldaia_solare_termico_puffer_minima_riscaldamento",puffer_left_c:"",puffer_energy:"sensor.puffer_energia_utile",consent_below:"number.locale_caldaia_centralina_caldaia_pompa_blocco_sotto",consent_above:"number.locale_caldaia_centralina_caldaia_pompa_libera_sopra",consent_state:"sensor.locale_caldaia_centralina_caldaia_consenso_pompa_stato",dhw_hot:"sensor.locale_caldaia_centralina_caldaia_acs_miscelata",dhw_cold:"sensor.locale_caldaia_centralina_caldaia_acs_fredda",dhw_draw:"binary_sensor.acqua_calda_prelievo_node_red",dhw_drop:"sensor.acqua_calda_calo_ultimo_prelievo",dhw_flow:"sensor.acqua_calda_portata",dhw_power:"sensor.acqua_calda_potenza",dhw_energy_today:"sensor.acqua_calda_energia_oggi",dhw_litres_today:"sensor.acqua_calda_litri_oggi",solar_energy_today:"sensor.solare_termico_energia_giornaliera",heating_energy_today:"sensor.termosifoni_energia_oggi",thermo_mode:"sensor.termostato_riscaldamento_modalita",heat_call:"binary_sensor.termostato_riscaldamento_sta_scaldando",heating_pump_power:"sensor.pompa_riscaldamento_potenza",gti_station:"sensor.solare_termico_irraggiamento_sul_piano",gti_forecast:"sensor.open_meteo_irraggiamento_previsto_sul_piano",gti_satellite:"sensor.open_meteo_irraggiamento_osservato_dal_satellite",cloud_forecast:"sensor.open_meteo_nuvolosita",irr_station_raw:"sensor.esterno_e_garage_stazione_meteo_sqm_irraggiamento_solare_stimato",irr_station_corrected:"sensor.irraggiamento_stazione_corretto",allsky_irradiance:"sensor.allsky_irraggiamento_stimato",allsky_cloud:"sensor.allsky_copertura_equivalente",allsky_sun_free:"binary_sensor.allsky_sole_libero",allsky_analysis:"sensor.allsky_analisi",sun_above_horizon:"binary_sensor.sole_sopra_l_orizzonte",horizon_elevation:"sensor.sole_elevazione_orizzonte",sun:"sun.sun",crono_master:"switch.casale_cronotermostato_settimanale",program_active:"binary_sensor.caldaia_programma_attivo_ora",away:"binary_sensor.caldaia_nessuno_in_casa",away_enabled:"input_boolean.caldaia_assenza_attiva",away_flag:"input_boolean.caldaia_assenza_ha_spento",away_guests:"input_boolean.caldaia_assenza_ospiti",away_minutes:"input_number.caldaia_assenza_minuti",ash_kg:"sensor.caldaia_cenere_kg_dalla_pulizia",ash_alert:"binary_sensor.caldaia_cenere_da_svuotare",ash_limit:"input_number.caldaia_cenere_soglia_kg",ash_done:"input_button.caldaia_cenere_svuotata",ash_last:"input_datetime.caldaia_cenere_ultima_pulizia"};var qa=[{id:"accumulo",title:"Accumulo CLESS",icon:"mdi:water-boiler",items:[{key:"boiler_top",label:"a-sol: pozzetto a lato solare (S3)"},{key:"boiler_bottom",label:"d-sol: pozzetto d lato solare (S2)"},{key:"puffer",label:"a-acs: S. BOILER della caldaia (acqua calda)"},{key:"puffer_effective",label:"a-acs: temperatura effettiva"},{key:"coil_integ_in",label:"c-dx: pozzetto c lato caldaia (PUF.L della caldaia)"},{key:"coil_integ_out",label:"b-dx: pozzetto b lato caldaia (PUF.H della caldaia)"},{key:"puffer_left_b",label:"b-sx: pozzetto b lato riscaldamento (sonda della centralina)"},{key:"puffer_left_c",label:"c-sx: pozzetto c lato riscaldamento"},{key:"consent_probe",label:"Sonda del consenso della pompa (riquadro \xABMinima\xBB)"},{key:"consent_below",label:"Centralina: pompa bloccata sotto (\xB0C)"},{key:"consent_above",label:"Centralina: pompa libera sopra (\xB0C)"},{key:"consent_state",label:"Centralina: stato del consenso della pompa"},{key:"puffer_energy",label:"Energia utile nel puffer (kWh, riquadro sotto \xABMinima\xBB)"},{key:"dhw_hot",label:"Acqua calda verso le utenze (tubo, miscelata)"},{key:"dhw_cold",label:"Acqua fredda dalla rete (tubo)"},{key:"dhw_draw",label:"Prelievo di acqua calda in corso"},{key:"dhw_drop",label:"Calo della fredda nell'ultimo prelievo"},{key:"dhw_flow",label:"Portata dell'acqua calda (L/min)"},{key:"dhw_power",label:"Potenza dell'acqua calda (kW)"},{key:"dhw_energy_today",label:"Acqua calda di oggi (kWh)"},{key:"dhw_litres_today",label:"Acqua calda di oggi (litri)"}]},{id:"solare",title:"Solare termico",icon:"mdi:solar-power-variant",items:[{key:"collector_temp",label:"Temperatura del collettore"},{key:"solar_power",label:"Potenza solare"},{key:"solar_energy_today",label:"Solare di oggi (kWh)"},{key:"heating_power",label:"Potenza del riscaldamento (termosifoni)"},{key:"heating_energy_today",label:"Riscaldamento di oggi (kWh)"},{key:"heating_flow_temp",label:"Termosifoni: mandata"},{key:"heating_return_temp",label:"Termosifoni: ritorno"},{key:"coil_solar_in",label:"Serpentina solare: ingresso (mandata dal collettore)"},{key:"coil_solar_out",label:"Serpentina solare: uscita (ritorno al collettore, S4)"},{key:"collector_pump",label:"Pompa del collettore in funzione"},{key:"collector_power",label:"Potenza della centralina solare (W)"},{key:"panel_max",label:"Massima prevista del collettore oggi"},{key:"panel_max_today",label:"Massima raggiunta oggi"}]},{id:"caldaia",title:"Caldaia a pellet",icon:"mdi:fire",items:[{key:"stove_state",label:"Stato"},{key:"alarm",label:"Allarme"},{key:"restore_pending",label:"Ripristino dopo allarme in attesa (interruttore)"},{key:"restore_script",label:"Script di ripristino dopo allarme"},{key:"season",label:"Stagione (Estate/Inverno)"},{key:"stove_water",label:"Temperatura dell'acqua"},{key:"smoke",label:"Temperatura dei fumi"},{key:"flame",label:"Temperatura della fiamma"},{key:"power",label:"Potenza reale"},{key:"water_pressure",label:"Pressione dell'acqua"},{key:"brazier_pressure",label:"Pressione del braciere"},{key:"extractor",label:"Estrattore dei fumi"},{key:"pump",label:"Pompa dell'acqua"},{key:"set_boiler",label:"Set boiler"},{key:"set_water",label:"Set acqua (climate)"},{key:"set_puffer",label:"Set puffer (schema 03): ECO STOP con c-dx (PUF.L) al set"},{key:"curve_switch",label:"Curva climatica del set puffer: interruttore"},{key:"curve_calc",label:"Curva climatica: temperatura di calcolo"},{key:"curve_min",label:"Curva climatica: minima delle 24 ore"},{key:"curve_mean",label:"Curva climatica: media delle 24 ore"},{key:"curve_wind",label:"Curva climatica: vento medio delle 24 ore"},{key:"puffer_restart_delta",label:"Delta del puffer, PRT 87: riparte con b-dx (PUF.H) a set \u2212 delta"},{key:"puffer_low_threshold",label:"Pedesoglia del puffer, PRT 88: riparte con c-dx (PUF.L) a questa temperatura"},{key:"boiler_restart_delta",label:"Delta dell'acqua calda, PRT 86: riparte con S. BOILER a set \u2212 delta"},{key:"crono_master",label:"Cronotermostato settimanale"},{key:"program_active",label:"Programma attivo adesso"}]},{id:"richieste",title:"Richieste e conteggi",icon:"mdi:counter",items:[{key:"request_heating",label:"Richiesta riscaldamento"},{key:"thermo_mode",label:"Termostato: modalit\xE0"},{key:"heat_call",label:"Termostato: sta scaldando"},{key:"heating_pump_power",label:"Pompa dei termosifoni: watt (sopra il disegno della pompa)"},{key:"starts_today",label:"Accensioni oggi"},{key:"starts_yesterday",label:"Accensioni ieri"},{key:"standby_today",label:"Stand-by oggi"},{key:"work_hours_today",label:"Ore in lavoro oggi"}]},{id:"pellet",title:"Pellet",icon:"mdi:sack",items:[{key:"pellet_reserve",label:"Riserva (sta per finire)"},{key:"pellet_empty",label:"Pellet esaurito"},{key:"pellet_open",label:"Coperchio del serbatoio aperto"},{key:"pellet_today",label:"Consumo di oggi (kg)"},{key:"pellet_week",label:"Consumo della settimana (kg)"},{key:"pellet_month",label:"Consumo del mese (kg)"},{key:"pellet_total",label:"Totale stimato (kg)"},{key:"pellet_ref_kg",label:"Riferimento: chili nel serbatoio"},{key:"pellet_ref_total",label:"Riferimento: totale stimato"},{key:"pellet_bag",label:"Peso di un sacco (kg)"},{key:"ash_kg",label:"Cenere: kg di pellet dall'ultima pulizia"},{key:"ash_alert",label:"Cenere: da svuotare"},{key:"ash_limit",label:"Cenere: avviso ogni (kg)"},{key:"ash_done",label:"Cenere: pulsante \xABFatto\xBB"},{key:"ash_last",label:"Cenere: data dell'ultima pulizia"}]},{id:"assenza",title:"Assenza",icon:"mdi:home-export-outline",items:[{key:"away",label:"Nessuno in casa"},{key:"away_enabled",label:"Spegnimento per assenza attivo"},{key:"away_flag",label:"L'assenza ha spento la caldaia"},{key:"away_guests",label:"Ospiti in casa"},{key:"away_minutes",label:"Minuti di attesa"}]},{id:"meteo",title:"Sole e irraggiamento",icon:"mdi:weather-sunny",items:[{key:"gti_station",label:"Irraggiamento sul piano: stazione"},{key:"gti_forecast",label:"Irraggiamento sul piano: previsto"},{key:"gti_satellite",label:"Irraggiamento sul piano: satellite"},{key:"cloud_forecast",label:"Nuvolosit\xE0 prevista"},{key:"irr_station_raw",label:"Irraggiamento stazione (originale)"},{key:"irr_station_corrected",label:"Irraggiamento stazione (corretto)"},{key:"allsky_irradiance",label:"AllSky: irraggiamento stimato"},{key:"allsky_cloud",label:"AllSky: copertura nuvolosa"},{key:"allsky_sun_free",label:"AllSky: sole libero"},{key:"allsky_analysis",label:"AllSky: analisi"},{key:"sun_above_horizon",label:"Sole sopra l'orizzonte del terreno"},{key:"horizon_elevation",label:"Elevazione dell'orizzonte"},{key:"sun",label:"Sole (sun.sun)"}]}];function Ut(a){let r=a.entities,e={};if(r&&typeof r=="object")for(let[t,o]of Object.entries(r))typeof o=="string"&&o.trim()&&(e[t]=o.trim());return e}function Ft(a,r){let e=Ut(a),t=le;return Object.fromEntries(r.items.map(o=>[o.key,e[o.key]??t[o.key]??""]))}function Aa(a,r){let e=Ut(a),t=le;return r.items.filter(o=>e[o.key]!==void 0&&e[o.key]!==t[o.key]).length}function Va(a,r,e){return Object.values(Ft(a,r)).filter(t=>t&&!e(t)).length}function za(a,r,e){let t=Ut(a),o=le;for(let n of r.items){let s=typeof e[n.key]=="string"?e[n.key].trim():"";!s||s===o[n.key]?delete t[n.key]:t[n.key]=s}let i={...a};return Object.keys(t).length?i.entities=t:delete i.entities,i}function Ta(a){let r=le[a];return r?r.split(".")[0]:null}var Oa="impianto-overview-card-editor",Ze={title:"Titolo",layout:"Disposizione",color:"Colore della scheda",show_boiler:"Accumulo CLESS",show_caldaia:"Caldaia a pellet",show_stufa:"Stufa a pellet",show_termostato:"Termostato ambiente",show_rooms:"Stanze (temperatura e umidit\xE0)",btn_settings:"Pulsante \xABPreferenze\xBB (ingranaggio)",btn_summary:"Pulsante \xABStato\xBB",btn_charts:"Pulsante \xABGrafici\xBB",btn_schedule:"Pulsante \xABProgrammazione\xBB",name:"Nome",short:"Nome corto (se quello intero non ci sta)",temperature:"Sensore di temperatura",humidity:"Sensore di umidit\xE0",rooms_title:"Titolo del riquadro",stufa_title:"Stufa: titolo",stufa_entry:"Stufa: quale (se ne hai pi\xF9 di una)",thermo_title:"Termostato: titolo",thermo_entry:"Termostato: quale (se ne hai pi\xF9 di uno)",target_entity:"Termostato di riferimento"},Ha={layout:"Affiancata: accumulo, caldaia e stufa in colonne, termostato e stanze sotto a tutta larghezza.",color:"Tinge lo sfondo e il bordo della scheda, come un blocco colorato della plancia; i pannelli interni restano come sono. Nessuno lascia l'aspetto del tema.",show_stufa:"Serve l'integrazione \xABImpianto di riscaldamento\xBB con la stufa configurata.",btn_settings:"Le preferenze di funzionamento (set boiler, stagione, soglie, assenza) restano l\xEC.",rooms_title:"Vuoto = \xABStanze\xBB.",target_entity:"La linea tratteggiata sulle colonne delle stanze segna la temperatura impostata su questo termostato. Vuoto = climate.termostato."},di=[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"classic",label:"Classica: accumulo a sinistra, il resto a destra"},{value:"split",label:"Affiancata: colonne, termostato e stanze sotto"}]}}},{name:"color",selector:{ui_color:{include_none:!0}}},{name:"cosa",type:"expandable",title:"Cosa mostrare",flatten:!0,expanded:!0,schema:[{name:"show_boiler",selector:{boolean:{}}},{name:"show_caldaia",selector:{boolean:{}}},{name:"show_stufa",selector:{boolean:{}}},{name:"show_termostato",selector:{boolean:{}}},{name:"show_rooms",selector:{boolean:{}}}]},{name:"pulsanti",type:"expandable",title:"Pulsanti",flatten:!0,schema:[{name:"btn_settings",selector:{boolean:{}}},{name:"btn_summary",selector:{boolean:{}}},{name:"btn_charts",selector:{boolean:{}}},{name:"btn_schedule",selector:{boolean:{}}}]}],pi=[{name:"name",selector:{text:{}}},{name:"short",selector:{text:{}}},{name:"temperature",selector:{entity:{filter:{domain:"sensor",device_class:"temperature"}}}},{name:"humidity",selector:{entity:{filter:{domain:"sensor",device_class:"humidity"}}}}];function ui(a,r){let e=t=>t&&t.length?{select:{mode:"dropdown",options:[{value:"",label:"La prima"},...t]}}:{text:{}};return[{name:"stufa_title",selector:{text:{}}},{name:"stufa_entry",selector:e(a)},{name:"thermo_title",selector:{text:{}}},{name:"thermo_entry",selector:e(r)}]}async function mi(a){let r=a.callWS.bind(a),e=await r({type:"config_entries/get",domain:"home_hubcasale"}),t=[],o=[];for(let i of e){let n=await r({type:"config_entries/subentries/list",entry_id:i.entry_id});for(let s of n)s.subentry_type==="stufa"&&t.push({value:s.subentry_id,label:s.title}),s.subentry_type==="termostato"&&o.push({value:s.subentry_id,label:s.title})}return{stufe:t,termostati:o}}var fi=[{name:"rooms_title",selector:{text:{}}},{name:"target_entity",selector:{entity:{filter:{domain:"climate"}}}}],Y=class extends _{constructor(){super(...arguments);this._config={type:"custom:impianto-overview-card"};this._openRoom=null;this._note="";this._parts=null;this._partsAsked=!1;this._openGroup=null}updated(){this.hass&&!this._partsAsked&&(this._partsAsked=!0,mi(this.hass).then(e=>this._parts=e,()=>this._parts=null))}setConfig(e){this._config={...e}}_emit(e){this._config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}_onGeneral(e){e.stopPropagation();let o={...kt(this._config),...e.detail.value};o.title=typeof o.title=="string"?o.title:"",o.color=typeof o.color=="string"?o.color:"";let i=va(this._config,o);if(i===this._config){this._note="Almeno una sezione deve restare visibile.",this.requestUpdate();return}this._note="",this._emit(i)}_rooms(){return xa(this._config)}_setRooms(e){this._emit(Ra(this._config,e))}_onRoom(e,t){t.stopPropagation();let o=t.detail.value,i=n=>typeof n=="string"?n:"";this._setRooms(wa(this._rooms(),e,{name:i(o.name),short:i(o.short),temperature:i(o.temperature),humidity:i(o.humidity)}))}_onRoomsOpt(e){e.stopPropagation();let t=e.detail.value,o=i=>typeof i=="string"?i:"";this._emit(Fa(this._config,{title:o(t.rooms_title),target_entity:o(t.target_entity)}))}_onParts(e){e.stopPropagation();let t=e.detail.value,o=n=>typeof n=="string"?n:"",i={stufa_title:o(t.stufa_title),stufa_entry:o(t.stufa_entry),thermo_title:o(t.thermo_title),thermo_entry:o(t.thermo_entry)};this._emit(Pa(this._config,i))}_onGroup(e,t){t.stopPropagation(),this._emit(za(this._config,e,t.detail.value))}_groupHead(e,t,o,i,n){let s=this._openGroup===e;return d`<button class="gh" aria-expanded=${s?"true":"false"} @click=${()=>this._openGroup=s?null:e}>
      <ha-icon icon=${t}></ha-icon>
      <span class="gt"><span class="rn">${o}</span><span class=${n?"rs warn":"rs"}>${i}</span></span>
      <ha-icon icon=${s?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
    </button>`}_renderParts(){let e=this._openGroup==="parti",t=Sa(this._config),o=[t.stufa_title||t.stufa_entry?"stufa personalizzata":"",t.thermo_title||t.thermo_entry?"termostato personalizzato":""].filter(Boolean).join(" \xB7 ")||"Titoli e voci di partenza";return d`<div class=${e?"room open":"room"}>
      ${this._groupHead("parti","mdi:tune-variant","Stufa e termostato",o,!1)}
      ${e?d`<div class="rb">
            <ha-form
              .hass=${this.hass}
              .data=${t}
              .schema=${ui(this._parts?.stufe??null,this._parts?.termostati??null)}
              .computeLabel=${i=>Ze[i.name]??i.name}
              @value-changed=${i=>this._onParts(i)}
            ></ha-form>
          </div>`:m}
    </div>`}_renderGroup(e){let t=this._openGroup===e.id,o=Aa(this._config,e),i=Va(this._config,e,u=>this.hass.states[u]!==void 0),n=[`${e.items.length} entit\xE0`,o?`${o} ${o===1?"cambiata":"cambiate"}`:"",i?`${i} non ${i===1?"trovata":"trovate"}`:""].filter(Boolean).join(" \xB7 "),s=Object.fromEntries(e.items.map(u=>[u.key,u.label])),l=e.items.map(u=>{let p=Ta(u.key);return{name:u.key,selector:{entity:p?{filter:{domain:p}}:{}}}});return d`<div class=${t?"room open":"room"}>
      ${this._groupHead(e.id,e.icon,e.title,n,i>0)}
      ${t?d`<div class="rb">
            <ha-form
              .hass=${this.hass}
              .data=${Ft(this._config,e)}
              .schema=${l}
              .computeLabel=${u=>s[u.name]??u.name}
              @value-changed=${u=>this._onGroup(e,u)}
            ></ha-form>
          </div>`:m}
    </div>`}_add(){let e=Ka(this._rooms());this._openRoom=e[e.length-1].id,this._setRooms(e)}_stateText(e,t){let o=e?this.hass.states[e]:void 0;if(!e)return"";if(!o)return"sensore non trovato";let i=Number(o.state);return Number.isFinite(i)?`${i.toFixed(1).replace(".",",")} ${t}`:"non disponibile"}_renderRoom(e,t,o){let i=this._openRoom===e.id,n=ya(e),s=n?[this._stateText(e.temperature,"\xB0C"),this._stateText(e.humidity,"%")].filter(Boolean).join(" \xB7 "):"Manca il nome o un sensore: non compare nella scheda";return d`
      <div class=${i?"room open":"room"}>
        <div class="rh">
          <button class="rt" aria-expanded=${i?"true":"false"} @click=${()=>this._openRoom=i?null:e.id}>
            <span class="rn">${e.name.trim()||"Nuova stanza"}</span>
            <span class=${n?"rs":"rs warn"}>${s}</span>
          </button>
          <button class="ib" title="Sposta su" aria-label="Sposta su" ?disabled=${t===0} @click=${()=>this._setRooms(wt(this._rooms(),t,-1))}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
          <button class="ib" title="Sposta giù" aria-label="Sposta giù" ?disabled=${t===o-1} @click=${()=>this._setRooms(wt(this._rooms(),t,1))}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
          <button class="ib del" title="Togli la stanza" aria-label="Togli la stanza" @click=${()=>this._setRooms(ka(this._rooms(),t))}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
        </div>
        ${i?d`<div class="rb">
              <ha-form
                .hass=${this.hass}
                .data=${{name:e.name,short:e.short,temperature:e.temperature,humidity:e.humidity}}
                .schema=${pi}
                .computeLabel=${l=>Ze[l.name]??l.name}
                @value-changed=${l=>this._onRoom(t,l)}
              ></ha-form>
            </div>`:m}
      </div>
    `}render(){if(!this.hass)return m;let e=kt(this._config),t=this._rooms(),o=Ua(this._config);return d`
      <ha-form
        .hass=${this.hass}
        .data=${e}
        .schema=${di}
        .computeLabel=${i=>i.title??Ze[i.name]??i.name}
        .computeHelper=${i=>Ha[i.name]??""}
        @value-changed=${i=>this._onGeneral(i)}
      ></ha-form>
      ${this._note?d`<p class="note">${this._note}</p>`:m}
      ${e.show_rooms?d`
            <h3>Stanze</h3>
            <p class="hint">Tocca una stanza per cambiare nome e sensori. L'ordine dell'elenco è quello delle colonne nella scheda.</p>
            <div class="rooms">${t.map((i,n)=>this._renderRoom(i,n,t.length))}</div>
            <button class="add" @click=${()=>this._add()}><ha-icon icon="mdi:plus"></ha-icon> Aggiungi una stanza</button>
            <ha-form
              class="ropt"
              .hass=${this.hass}
              .data=${{rooms_title:o.title,target_entity:o.target_entity}}
              .schema=${fi}
              .computeLabel=${i=>Ze[i.name]??i.name}
              .computeHelper=${i=>Ha[i.name]??""}
              @value-changed=${i=>this._onRoomsOpt(i)}
            ></ha-form>
          `:m}
      <h3>Entità dell'impianto</h3>
      <p class="hint">Di solito non serve toccarle. Ogni campo mostra l'entità in uso; se lo svuoti torna quella di partenza.</p>
      <div class="rooms">${this._renderParts()}${qa.map(i=>this._renderGroup(i))}</div>
      <p class="hint">Set boiler, stagione, soglie, assenza e taratura si regolano dall'ingranaggio «Preferenze» della scheda: valgono per l'impianto, non per l'aspetto.</p>
    `}};Y.styles=W`
    :host {
      display: block;
    }
    h3 {
      font-size: 16px;
      font-weight: 500;
      margin: 24px 0 4px;
    }
    .hint {
      font-size: 13px;
      line-height: 1.4;
      color: var(--secondary-text-color, #727272);
      margin: 4px 0 12px;
    }
    .note {
      font-size: 13px;
      color: var(--error-color, #db4437);
      margin: 8px 0 0;
    }
    .rooms {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .room {
      border: 1px solid var(--divider-color, #e0e0e0);
      border-radius: 12px;
      overflow: hidden;
    }
    .room.open {
      border-color: var(--primary-color, #03a9f4);
    }
    .rh {
      display: flex;
      align-items: center;
      gap: 2px;
      padding-right: 4px;
    }
    .rt {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
      padding: 10px 12px;
      background: none;
      border: 0;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .rn {
      font-weight: 500;
    }
    .gh {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      min-height: 56px;
      background: none;
      border: 0;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .gh ha-icon {
      flex: none;
      color: var(--secondary-text-color, #727272);
    }
    .gt {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .rs {
      font-size: 12px;
      color: var(--secondary-text-color, #727272);
    }
    .rs.warn {
      color: var(--warning-color, #ffa600);
    }
    .ib {
      width: 44px;
      height: 44px;
      flex: none;
      display: grid;
      place-items: center;
      background: none;
      border: 0;
      border-radius: 50%;
      color: var(--secondary-text-color, #727272);
      cursor: pointer;
    }
    .ib:disabled {
      opacity: 0.3;
      cursor: default;
    }
    .ib.del {
      color: var(--error-color, #db4437);
    }
    .rb {
      padding: 4px 12px 12px;
    }
    .add {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin: 12px 0 20px;
      padding: 10px 16px;
      min-height: 44px;
      border: 1px dashed var(--primary-color, #03a9f4);
      border-radius: 12px;
      background: none;
      color: var(--primary-color, #03a9f4);
      font: inherit;
      font-weight: 500;
      cursor: pointer;
    }
    .ropt {
      display: block;
      margin-bottom: 16px;
    }
  `,b([P({attribute:!1})],Y.prototype,"hass",2),b([w()],Y.prototype,"_config",2),b([w()],Y.prototype,"_openRoom",2),b([w()],Y.prototype,"_note",2),b([w()],Y.prototype,"_parts",2),b([w()],Y.prototype,"_openGroup",2);customElements.get(Oa)||customElements.define(Oa,Y);var hi=4,bi=10,gi=5,Wa=a=>(a.consentState??"").trim().toLowerCase(),vi=a=>Wa(a).includes("sanitario"),_a=["OFF","SPENTO","STOP","ARRESTO","UNKNOWN","UNAVAILABLE",""];function xi(a){let r=(a.stoveState??"").trim().toUpperCase(),e=Ae(a.stoveState);if(r==="UNAVAILABLE"||r==="UNKNOWN"||r==="")return{icon:"mdi:lan-disconnect",text:a.pufferEstimated?"Caldaia non raggiungibile: per il puffer uso la stima dalla sonda.":"Caldaia non raggiungibile.",tone:"warn"};if(r==="ECO STOP"){if(a.setPuffer!=null){let o=a.pufferRestartDelta!=null&&a.pufferRestartDelta>0?a.pufferRestartDelta:bi,i=a.boilerRestartDelta!=null&&a.boilerRestartDelta>0?a.boilerRestartDelta:gi;return{icon:"mdi:pause-circle-outline",text:`Caldaia ferma in ECO STOP: c-dx (PUF.L) ha raggiunto il set puffer di ${R(a.setPuffer)} \xB0C. Riparte quando b-dx (PUF.H) scende a circa ${R(a.setPuffer-o)} \xB0C${a.pufferLowThreshold!=null&&a.pufferLowThreshold>0?`, c-dx a circa ${R(a.pufferLowThreshold)} \xB0C`:""} o S.\xA0BOILER a circa ${a.setBoiler!==null?R(a.setBoiler-i):"\u2013"} \xB0C.`,tone:"info"}}return{icon:"mdi:pause-circle-outline",text:`Caldaia ferma in ECO STOP: l'acqua ha raggiunto la temperatura.${a.setBoiler!==null?` Riparte quando la sonda S. BOILER dell'accumulo scende a circa ${R(a.setBoiler-hi)} \xB0C${a.puffer!==null?` (ora ${R(a.puffer)} \xB0C)`:""}.`:""}`,tone:"info"}}return e==="work"?{icon:"mdi:fire",text:`Caldaia in lavoro${a.power!==null?` al ${R(a.power)} %`:""}${vi(a)?`: sta ricaricando l'acqua calda${a.puffer!==null?` (S. BOILER a ${R(a.puffer)} \xB0C`:""}${a.setBoiler!==null?`${a.puffer!==null?",":" ("} fino a ${R(a.setBoiler)} \xB0C)`:a.puffer!==null?")":""}, poi torna a scaldare il puffer`:a.setPuffer!=null?`: scalda il puffer fino a ${R(a.setPuffer)} \xB0C, poi va in ECO STOP`:a.setWater!==null?`: scalda l'acqua fino a ${R(a.setWater)} \xB0C, poi va in ECO STOP`:""}.`,tone:"ok"}:e==="start"||e==="wait"?{icon:"mdi:fire-circle",text:"Caldaia in accensione: servono circa 15 minuti prima che scaldi.",tone:"info"}:e==="standby"?{icon:"mdi:sleep",text:"Caldaia in stand-by: aspetta una richiesta di calore.",tone:"info"}:r==="STOP"||e==="stopping"?{icon:"mdi:fire-off",text:"Caldaia in spegnimento.",tone:"info"}:{icon:"mdi:fire-off",text:"Caldaia spenta.",tone:"info"}}function yi(a){let r=Wa(a);if(!r||r==="unknown"||r==="unavailable")return null;let e=Ri(a,r),t="";return r.includes("shelly non raggiungibile")?t="Lo Shelly della pompa non risponde in rete: i blocchi della centralina gli arrivano dal filo.":r.includes("filo della pompa da controllare")&&(t="Il filo tra la centralina e lo Shelly della pompa va controllato: se cade la rete i blocchi non arrivano."),t?e?{...e,text:`${e.text} ${t}`,tone:"warn"}:{icon:"mdi:lan-disconnect",text:t,tone:"warn"}:e}function Ri(a,r){let e=/puffer b ([\d.]+)/.exec(r),t=e?`${R(Number(e[1]))} \xB0C`:null,o=/da (\d+) min/.exec(r);if(r.startsWith("manuale"))return r.includes("bloccata")?{icon:"mdi:pump-off",text:"Pompa dei termosifoni bloccata a mano dalla centralina: i termosifoni non scaldano anche se il termostato chiede calore.",tone:"warn"}:{icon:"mdi:pump",text:"Consenso alla pompa dei termosifoni in manuale (libera): i blocchi automatici non intervengono.",tone:"info"};if(r.includes("bloccata: caldaia in sanitario")){let i=o?` (da ${o[1]} min)`:"";return a.heatCall===!1?{icon:"mdi:pump-off",text:`Pompa dei termosifoni ferma mentre la caldaia ricarica l'acqua calda${i}. Il termostato ora non chiede calore.`,tone:"info"}:{icon:"mdi:pump-off",text:`Termosifoni in attesa: la pompa \xE8 ferma mentre la caldaia ricarica l'acqua calda${i}. Riparte da sola a fine ricarica.`,tone:"warn"}}if(r.includes("bloccata: puffer")){let i=a.consentAbove!=null?` finch\xE9 non supera ${R(a.consentAbove)} \xB0C`:"";return a.heatCall===!1?{icon:"mdi:pump-off",text:`Puffer freddo${t?` (${t})`:""}: la pompa dei termosifoni resta ferma${i}.`,tone:"info"}:{icon:"mdi:pump-off",text:`Termosifoni in attesa: il puffer \xE8 freddo${t?` (${t})`:""} e la pompa resta ferma${i}.`,tone:"warn"}}if(a.heatCall===!0){if(r.includes("sanitario quasi finito"))return{icon:"mdi:radiator",text:"Termosifoni accesi: la ricarica dell'acqua calda \xE8 quasi finita e la pompa \xE8 gi\xE0 libera.",tone:"ok"};if(r.includes("caldaia in carica"))return{icon:"mdi:radiator",text:`Termosifoni accesi: il puffer \xE8 sotto la soglia${t?` (${t})`:""}, ma la caldaia lo sta caricando e la pompa resta in moto.`,tone:"ok"};let i=a.consentBelow!=null?`si ferma sotto ${R(a.consentBelow)} \xB0C`:"",n=[t?`puffer a ${t}`:"",i].filter(Boolean).join("; ");return{icon:"mdi:radiator",text:`Termosifoni accesi: la pompa gira${n?` (${n})`:""}.`,tone:"ok"}}return a.heatCall===!1?{icon:"mdi:radiator-off",text:"Termosifoni spenti: il termostato non chiede calore.",tone:"info"}:null}function Ki(a){let r=(a.stoveState??"").trim().toUpperCase();return!_a.includes(r)||r==="UNAVAILABLE"||r==="UNKNOWN"||r===""?null:a.awayFlag?{icon:"mdi:home-off",text:"\xC8 spenta perch\xE9 nessuno era in casa: riparte al rientro se c'\xE8 un programma attivo.",tone:"info"}:a.cronoOn===!1?{icon:"mdi:fire-alert",text:"Caldaia spenta: con il CLESS dovrebbe restare sempre accesa per produrre l'acqua calda.",tone:"warn"}:a.cronoOn&&a.programActive===!1?{icon:"mdi:calendar-clock",text:"Fuori dalle fasce del cronotermostato: riparte al prossimo programma.",tone:"info"}:a.cronoOn&&a.programActive?{icon:"mdi:calendar-check",text:"C'\xE8 un programma attivo: la caldaia dovrebbe partire da sola.",tone:"info"}:null}function ki(a){return a.collectorPumpOn===!0?{icon:"mdi:solar-power",text:`Il solare sta scaldando l'accumulo${a.collector!==null?` (collettore a ${R(a.collector)} \xB0C)`:""}.`,tone:"ok"}:a.collectorPumpOn===!1&&a.collector!==null?{icon:"mdi:weather-sunny-off",text:`Il solare \xE8 fermo (collettore a ${R(a.collector)} \xB0C).`,tone:"info"}:null}function wi(a){if(a.sunElevation!==null&&a.sunElevation>0&&a.sunAboveHorizon===!1)return{icon:"mdi:image-filter-hdr",text:`Il sole \xE8 dietro le colline${a.horizonElev!==null?` (da quella parte il terreno arriva a ${R(a.horizonElev)}\xB0)`:""}: niente luce diretta sul collettore.`,tone:"info"};if(a.allskyOk!==!0||a.sunFree===null||a.allskyCloud===null)return null;let r=`${R(a.allskyCloud)} %`;return a.sunFree&&a.allskyCloud>=50?{icon:"mdi:weather-partly-cloudy",text:`Cielo molto nuvoloso (${r}) ma il sole \xE8 libero: il collettore lavora con luce diretta. La temperatura esterna pu\xF2 calare lo stesso.`,tone:"ok"}:a.sunFree?{icon:"mdi:white-balance-sunny",text:`Il sole \xE8 libero (nuvolosit\xE0 ${r}).`,tone:"ok"}:a.allskyCloud<30?{icon:"mdi:weather-sunny-off",text:`Poche nuvole (${r}), ma una copre il sole: il collettore rende meno.`,tone:"warn"}:{icon:"mdi:weather-cloudy",text:`Il sole \xE8 coperto (nuvolosit\xE0 ${r}): il collettore riceve solo luce diffusa.`,tone:"info"}}function Ui(a){if(a.guests)return{icon:"mdi:account-multiple",text:"Modalit\xE0 ospiti: la caldaia non si spegne per assenza.",tone:"info"};if(a.nobodyHome!==!0)return null;let r=a.nobodyHomeMinutes!==null?Math.round(a.nobodyHomeMinutes):null,e=r!==null?` da ${r} min`:"";if(a.awayEnabled===!1)return{icon:"mdi:home-off",text:`Nessuno in casa${e} (lo spegnimento per assenza \xE8 disattivato).`,tone:"info"};let t=(a.stoveState??"").trim().toUpperCase();if(!_a.includes(t)&&r!==null&&a.awayMinutes!==null){let i=Math.max(0,Math.round(a.awayMinutes-r));return{icon:"mdi:home-off",text:i>0?`Nessuno in casa${e}: la caldaia si spegne tra circa ${i} min.`:`Nessuno in casa${e}: sto per spegnere la caldaia.`,tone:"warn"}}return{icon:"mdi:home-off",text:`Nessuno in casa${e}.`,tone:"info"}}function ja(a){let r=[],e=(a.alarm??"").trim();e&&r.push({icon:"mdi:alert-octagon",text:`Allarme della caldaia: ${e}.`,tone:"bad"}),a.pelletEmpty?r.push({icon:"mdi:grain",text:"Pellet esaurito: ricarica il serbatoio.",tone:"bad"}):a.pelletReserve&&r.push({icon:"mdi:grain",text:"Il pellet sta per finire.",tone:"warn"}),r.push(xi(a));let t=a.curveText?{icon:"mdi:chart-line-variant",text:a.curveText,tone:"info"}:null;for(let o of[Ki(a),yi(a),t,ki(a),wi(a),Ui(a)])o&&r.push(o);return r}var Ca={red:"#f44336",pink:"#e91e63",purple:"#926bc7","deep-purple":"#6e41ab",indigo:"#3f51b5",blue:"#2196f3","light-blue":"#03a9f4",cyan:"#00bcd4",teal:"#009688",green:"#4caf50","light-green":"#8bc34a",lime:"#cddc39",yellow:"#ffeb3b",amber:"#ffc107",orange:"#ff9800","deep-orange":"#ff6f22",brown:"#795548","light-grey":"#bdbdbd",grey:"#9e9e9e","dark-grey":"#606060","blue-grey":"#607d8b",black:"#000000",white:"#ffffff"};function Na(a){if(typeof a!="string")return;let r=a.trim().toLowerCase();if(!(!r||r==="none"||r==="default")){if(r==="primary"||r==="accent")return`var(--${r}-color)`;if(Ca[r])return`var(--${r}-color, ${Ca[r]})`;if(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(r)||/^(rgb|hsl)a?\([0-9\s.,%/]+\)$/.test(r))return r}}var La="data:image/jpeg;base64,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",Xa="data:image/jpeg;base64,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pc04SyKMB2A+tSRXlzC26KeRT6hqm/tbUP8An7m/76NXrfxZrdvGI4r+YKO26pk8a6+rBhqE3H+1WunxS8SqoX7WeKX/AIWp4m/5+qvWfxh8QQMDI6yADoavf8Lt1r/nlHR/wu3Wv+eUdH/C7da/55R05PjbrIYFoUIzzWknxzuARuswR3qx/wAL2/6cf1pf+F7f9OP60f8AC9v+nH9ahufjpK0eIbMBs9TVW++ON+6oLW2VSB82apf8Lt1r/nlHUc/xp1ySJkVEUkdR2rIPxU8TE/8AH1Sf8LU8Tf8AP1UN38TPEl1CY2vGUHuKzP8AhM9f/wCgjN/31Ve+17VLkrJLfyuxH948VUOq35GDdy4/3jVYzyk5Mj5+tN3vnO459c0hJJyTmkoooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooor/2Q==";var Fi="impianto-overview-card",Qe={volume:"input_number.boiler_solare_volume",top_share:"input_number.boiler_solare_peso_alto",mains_temp:"input_number.boiler_solare_t_rete",zone_min:"input_number.boiler_solare_t_minima_zona"},Da="M0,-100 C10,-70 45,-50 45,-15 C45,12 25,25 0,25 C-25,25 -45,12 -45,-15 C-45,-32 -35,-45 -25,-58 C-22,-40 -12,-32 -6,-34 C-14,-60 -8,-82 0,-100 Z",Ea={ok:"#15803d",riserva:"#d97706",vuoto:"#dc2626",aperto:"#2563eb",nd:"#475569"},Si={off:"spenta",wait:"in attesa",start:"accensione",work:"in lavoro",standby:"stand-by",stopping:"spegnimento"},M=class extends _{constructor(){super(...arguments);this._narrow=!1;this._wide=!1;this._detailsKind="altri";this._stufaCardKey="";this._fit=1;this._fitTargets=[];this._sections=Kt();this._stufa=null;this._stufaLoadedAt=0;this._stufaLoading=!1;this._thermoKey="";this._roomsKey="";this._waited=!1;this._loadInfo={};this._trendPts={};this._trendLoadedAt=0;this._pelletRolling=null;this._pelletRollingAt=0;this._fitStufa=()=>{let e=this.renderRoot.querySelector(".stufapanel.fit"),t=e?.querySelector(".stufafull"),o=this._stufaCard;if(!e||!t||!o)return;let i=e.clientHeight,n=this._stufaPad(),s=()=>`${i}|${e.clientWidth}|${n?Array.from(n.children,p=>p.offsetHeight).join(","):o.offsetHeight}`;if(!i||s()===this._fitKey)return;this._fit=1,t.style.setProperty("--fit","1");let l=n?n.scrollHeight:o.offsetHeight;if(!l)return;let u=Math.max(.6,Math.min(1,i/l));Math.abs(u-this._fit)>.005&&(this._fit=u,t.style.setProperty("--fit",String(u))),this._fitKey=s()};this._fitKey=""}connectedCallback(){super.connectedCallback(),this._ro=new ResizeObserver(e=>{let t=e[0]?.contentRect.width??1e3,o=t<560;o!==this._narrow&&(this._narrow=o);let i=t>=1150;i!==this._wide&&(this._wide=i)}),this._ro.observe(this),this._waitTimer=window.setTimeout(()=>this._waited=!0,4e3),this._importTimer=window.setTimeout(()=>void this._loadLinkedCards(),1500),this._trendTimer=window.setInterval(()=>void this._loadTrends(),5*6e4),customElements.whenDefined("termostato-card").then(()=>this.requestUpdate()),customElements.whenDefined("stufa-pellet-card").then(()=>this.requestUpdate())}_openSettings(){if(this._dialog)return;let e=document.createElement("impianto-settings-dialog");e.hass=this.hass,e.addEventListener("closed",()=>{this._dialog=void 0}),document.body.appendChild(e),this._dialog=e}_availableSections(){return ae.filter(e=>e==="stufa"?!!this._config.stufa:e==="termostato"?this._config.thermostat!==!1:!0)}_effectiveSections(){let e=this._availableSections(),t={...this._sections};for(let o of ae)e.includes(o)||(t[o]=!1);return fa(t).length||(t.boiler=!0),t}updated(e){e.has("hass")&&this._dialog&&(this._dialog.hass=this.hass),e.has("hass")&&this._info&&(this._info.lines=this._summaryLines()),e.has("hass")&&this._charts&&(this._charts.hass=this.hass),e.has("hass")&&this._details&&(this._detailsKind==="curva"?Object.assign(this._details,this._curveDialog()):this._details.groups=this._detailGroups()),e.has("hass")&&this._thermo&&(this._thermo.hass=this.hass),e.has("hass")&&this._roomsEl&&(this._roomsEl.hass=this.hass),e.has("hass")&&this._stufaDlg&&(this._stufaDlg.hass=this.hass),e.has("hass")&&this._scheduleDlg&&(this._scheduleDlg.hass=this.hass),e.has("hass")&&this._pelletDlg&&(this._pelletDlg.info=this._pelletInfo()),e.has("hass")&&this._pelletChartsDlg&&(this._pelletChartsDlg.hass=this.hass,this._pelletChartsDlg.perDay=this._pelletPerDay()),this._config?.layout==="split"&&this._observeFit(),e.has("hass")&&this.hass&&this._trendLoadedAt===0&&this._loadTrends(),e.has("hass")&&this.hass&&Date.now()-this._pelletRollingAt>30*6e4&&this._loadPelletRolling(),this._config?.stufa&&this._sections.stufa&&this.hass&&!this._stufaLoading&&Date.now()-this._stufaLoadedAt>5*6e4&&this._loadStufa()}disconnectedCallback(){super.disconnectedCallback(),this._waitTimer&&window.clearTimeout(this._waitTimer),this._importTimer&&window.clearTimeout(this._importTimer),this._trendTimer&&window.clearInterval(this._trendTimer),this._dialog?.remove(),this._dialog=void 0,this._info?.remove(),this._info=void 0,this._charts?.remove(),this._charts=void 0,this._details?.remove(),this._details=void 0,this._stufaDlg?.remove(),this._stufaDlg=void 0,this._scheduleDlg?.remove(),this._scheduleDlg=void 0,this._pelletDlg?.remove(),this._pelletChartsDlg?.remove(),this._pelletChartsDlg=void 0,this._pelletDlg=void 0,this._fitRO?.disconnect(),this._fitTargets=[],this._confirm?.remove(),this._confirm=void 0,this._ro?.disconnect()}_ask(e,t,o,i,n){if(this._confirm)return;let s=document.createElement("impianto-confirm-dialog");s.heading=e,s.lines=t,s.confirmLabel=o,s.danger=i,s.addEventListener("confirmed",n),s.addEventListener("closed",()=>{this._confirm=void 0}),document.body.appendChild(s),this._confirm=s}_restore(){let e=this._e.restore_script;this._ask("Ripristinare la caldaia?",["Azzera l'allarme della caldaia. Dopo, la caldaia resta spenta finch\xE9 serve calore: se prima era accesa la riaccende la centralina del locale caldaia.","Se l'allarme non \xE8 un semplice black-out, controlla prima la caldaia."],"Ripristina",!1,()=>void this.hass.callService("script","turn_on",{entity_id:e}))}setConfig(e){if(!e||typeof e!="object")throw new Error("impianto-overview-card: configurazione non valida");this._config=e,this._sections=Kt(e.show);let t=Na(e.color);this.toggleAttribute("tinted",t!==void 0),t!==void 0?this.style.setProperty("--ir-tint",t):this.style.removeProperty("--ir-tint")}getCardSize(){return 12}static getStubConfig(){return{type:`custom:${Fi}`}}static getConfigElement(){return document.createElement("impianto-overview-card-editor")}get _e(){return{...le,...this._config.entities??{}}}_s(e){return e?this.hass.states[e]?.state:void 0}_n(e){if(!e)return null;let t=this.hass.states[e];return t?e.startsWith("climate.")?he(String(t.attributes.temperature??"")):he(t.state):null}_val(e,t){return typeof e=="number"?e:typeof e=="string"?this._n(e):t?this._n(t):null}_model(){let e=this._config.model??{},t=this._val(e.volume,Qe.volume),o=this._val(e.top_share,Qe.top_share);return o!==null&&o>1&&(o=o/100),{volume:t??fe.volume,topShare:o??fe.topShare,mainsTemp:this._val(e.mains_temp,Qe.mains_temp)??fe.mainsTemp,showerVolume:this._val(e.shower_volume)??fe.showerVolume,showerTemp:this._val(e.shower_temp)??fe.showerTemp,coilMin:this._val(void 0,Qe.zone_min)??43}}_yes(e){let t=this._s(e);return t==="on"?!0:t==="off"?!1:null}_renderBoiler(){let e=this._e,t=this._model(),o=this._n(e.boiler_top),i=this._n(e.boiler_bottom),n=Dt([o,this._n(e.puffer),this._n(e.coil_integ_out),this._n(e.coil_integ_in)],t),s=this._n(e.solar_power),l=this._n(e.collector_temp),u=Ve(o),p=Ve(i),g=Ve(o!==null&&i!==null?t.topShare*o+(1-t.topShare)*i:o??i),c=this._yes(e.collector_pump)===!0,h=Zt(this._yes(e.collector_pump),this._n(e.coil_solar_in),l,this._n(e.panel_max),this._n(e.panel_max_today)),U=Qt(h.value),F=this._n(e.coil_solar_in),k=this._n(e.coil_solar_out),z=this._n(e.coil_integ_in),y=this._n(e.coil_integ_out),L=this._n(e.consent_probe),T=this._config.layout==="split"&&this._wide&&!this._narrow?1.22:1,J=this._narrow?"0 0 640 772":"0 0 700 772",H=this._yes(e.dhw_draw)===!0,K=this._n(e.dhw_hot),O=this._n(e.dhw_cold),I=this._n(e.dhw_flow),ce=this._n(e.dhw_power),Ye=614,St="M536 548 H456",Pt="M456 636 H532";return d`
      <svg class=${this._narrow?"boiler narrow":"boiler"} viewBox=${J} role="img" aria-label="Accumulo CLESS">
        <!-- tubi -->
        <path d="M186 56 H305 V108" class="pipe cold" />
        <path d="M335 108 V56 H484" class="pipe hot" />
        ${H?x`<path d="M186 56 H305 V108" class="coilflow" /><path d="M335 108 V56 H484" class="coilflow" />`:m}

        <!-- accumulo -->
        ${this._clessSection({cTop:u,cMid:g,cBot:p,solarOn:c,boilerOn:ze(this._s(e.pump))===!0,heatingOn:Bt(this._n(e.heating_pump_power),this._yes(e.heat_call)===!0),heatingPumpW:this._n(e.heating_pump_power),heatFlow:this._n(e.heating_flow_temp),heatReturn:this._n(e.heating_return_temp),minProbe:L,rightB:y,genProbe:z,minPocket:this._pocketOf(e.consent_probe),boilerProbe:this._n(e.puffer),minima:to({below:this._n(e.consent_below),above:this._n(e.consent_above),state:this._s(e.consent_state)??null}),showers:n,solarKw:s,heatingKw:this._n(e.heating_power),dhwKw:this._n(e.dhw_power),dhwDraw:this._yes(e.dhw_draw)===!0,dhwKwhToday:this._n(e.dhw_energy_today),dhwLitresToday:this._n(e.dhw_litres_today),solarKwhToday:this._n(e.solar_energy_today),heatingKwhToday:this._n(e.heating_energy_today)})}

        <!-- sonde -->
        <circle cx="222" cy="168" r="8" class="probe" />
        <polyline points="150,128 184,128 214,168" class="lead" fill="none" />
        <rect x="14" y="96" width="136" height="64" rx="14" class="card hi" />
        <text x="82" y="116" class="t2" font-size=${Math.round(14*T)} text-anchor="middle">a-sol${this._trendMark(e.boiler_top)}</text>
        <text x="82" y="148" class="b" font-size=${Math.round(26*T)} text-anchor="middle" fill="#ef4444">${R(o,1)} °C</text>

        <circle cx="222" cy="650" r="8" class="probe" />
        <line x1="214" y1="650" x2="150" y2="650" class="lead" />
        <rect x="14" y=${Ye} width="136" height="72" rx="14" class="card lo" />
        <text x="82" y=${Ye+24} class="t2" font-size=${Math.round(14*T)} text-anchor="middle">d-sol${this._trendMark(e.boiler_bottom)}</text>
        <text x="82" y=${Ye+58} class="b" font-size=${Math.round(27*T)} text-anchor="middle" fill="#3b82f6">${R(i,1)} °C</text>

        ${this._pufferEnergy(e.puffer_energy)}

        <!-- acqua calda (sonda S. BOILER) e pozzetti del lato riscaldamento -->
        <polyline points="150,214 184,214 214,280" class="lead" fill="none" />
        <circle cx="222" cy="280" r="8" class="probe" />
        <rect x="14" y="170" width="136" height="88" rx="14" class="card eta" />
        <text x="82" y="190" class="t2" font-size=${Math.round(13*T)} text-anchor="middle">a-acs${this._trendMark(e.puffer)}</text>
        <text x="82" y="226" class="t1 b" font-size=${Math.round(28*T)} text-anchor="middle">${this._n(e.puffer)===null?"\u2013":`${R(this._n(e.puffer),1)} \xB0C`}</text>
        <text x="82" y="248" class="t1 b" font-size=${Math.round(13*T)} text-anchor="middle">${n===null?"(\u2013)":`\u2248 ${n} ${n===1?"doccia":"docce"}`}</text>
        ${this._clessProbeLeft("b-sx",this._n(e.puffer_left_b),400,304,200,e.puffer_left_b)}
        ${this._clessProbeLeft("c-sx",this._n(e.puffer_left_c),429,338,180,e.puffer_left_c)}

        <!-- acqua sanitaria: la fredda arriva da sinistra, la calda esce a destra; durante un prelievo, sopra le scritte
             le temperature dei due tubi e, sotto, la portata e la potenza -->
        <g class="dhwin">
          <path d="M168 44 C174 52 177 56 177 60 A9 9 0 0 1 159 60 C159 56 162 52 168 44 Z" fill="#3b82f6" />
          ${H&&O!==null?x`<text x="146" y="28" class="b s15" text-anchor="end" fill="#3b82f6">${R(O,1)} °C</text>`:m}
          <text x="146" y="46" class="b s14" text-anchor="end" fill="#3b82f6">Acqua fredda</text>
          <text x="146" y="62" class="t2 s13" text-anchor="end">dalla rete</text>
          ${H&&I!==null?x`<text x="146" y="80" class="t1 b s13" text-anchor="end">${R(I,1)} L/min</text>`:m}
        </g>
        <g class="dhwout">
          <path d="M490 56 H506 Q514 56 514 64 V68" fill="none" stroke="#ef4444" stroke-width="6" stroke-linecap="round" />
          <path d="M500 52 V44 M494 44 H506" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round" />
          ${H?x`<path d="M514 73 C516 76 517 77.5 517 79 A3 3 0 0 1 511 79 C511 77.5 512 76 514 73 Z" fill="#ef4444" />`:m}
          ${H&&K!==null?x`<text x="528" y="28" class="b s15" fill="#ef4444">${R(K,1)} °C</text>`:m}
          <text x="528" y="46" class="b s14" fill="#ef4444">Acqua calda</text>
          <text x="528" y="62" class="t2 s13">verso utenze</text>
          ${H&&ce!==null?x`<text x="528" y="80" class="t1 b s13">${R(ce,1)} kW</text>`:m}
        </g>

        <!-- pannello solare e circuito del collettore -->
        <g class="pannello">
          <path d=${St} class="pipe hot thin" />
          <path d=${Pt} class="pipe cold thin" />
          ${c?x`<path d=${St} class="coilflow" /><path d=${Pt} class="coilflow" />`:m}
          <text x="462" y="540" class="tv">${F!==null?`${R(F,1)} \xB0C`:""}</text>
          <text x="462" y="656" class="tv">${k!==null?`${R(k,1)} \xB0C`:""}</text>
          <g transform="translate(0 0)">${this._panelShape(h,U)}</g>
        </g>
      </svg>
    `}_coilPath(e,t,o,i,n,s,l){let u=[];for(let g=0;g<s;g++)for(let c=0;c<2;c++){if(c===0!==l)continue;let h=[];for(let U=0;U<=24;U++){let F=(g+(c*.5+U/24*.5))*2*Math.PI,k=e+t*Math.cos(F),z=i+F/(2*Math.PI)*n+o*Math.sin(F);h.push(`${U===0?"M":"L"}${k.toFixed(1)} ${z.toFixed(1)}`)}u.push(h.join(" "))}return u.join(" ")}_clessSection(e){let t="M195 112 H477 A95 95 0 0 1 572 207 V1395 A95 95 0 0 1 477 1490 H195 A95 95 0 0 1 100 1395 V207 A95 95 0 0 1 195 112 Z",o="M25 110 Q25 20 130 20 H540 Q645 20 645 110 V1470 Q645 1495 600 1502 V1640 Q600 1662 560 1662 H110 Q70 1662 70 1640 V1502 Q25 1495 25 1470 Z",i="M640 146 h36 v46 h-36 Z M640 372 h36 v26 h-36 Z M640 590 h36 v45 h-36 Z M640 700 h36 v200 h-36 Z",n=e.minProbe===null?"\u2013":`${R(e.minProbe,1)} \xB0C`,l=e.minima.waiting?"#f59e0b":"#22c55e",u=e.minPocket==="b-sx"?400:e.minPocket==="c-sx"?429:null;return x`
      <g transform="translate(190.3 100) scale(0.387)">
        <defs>
          <clipPath id="clessSil"><path d=${o} /><path d=${i} /></clipPath>
          <clipPath id="clessWater"><path d=${t} /></clipPath>
          <clipPath id="clessSides"><rect x="100" y="1080" width="130" height="380" /><rect x="440" y="1080" width="132" height="380" /></clipPath>
          <mask id="clessMask" maskUnits="userSpaceOnUse" x="0" y="0" width="730" height="1710">
            <image href=${Xa} x="0" y="0" width="730" height="1710" />
          </mask>
          <linearGradient id="clessTint" gradientUnits="userSpaceOnUse" x1="0" y1="112" x2="0" y2="1490">
            <stop offset="0" stop-color=${e.cTop} />
            <stop offset="0.43" stop-color=${e.cTop} />
            <stop offset="0.52" stop-color=${e.cMid} />
            <stop offset="0.65" stop-color=${e.cMid} />
            <stop offset="0.70" stop-color=${e.cBot} />
            <stop offset="1" stop-color=${e.cBot} />
          </linearGradient>
        </defs>
        <image href=${La} x="0" y="0" width="730" height="1710" clip-path="url(#clessSil)" />
        <rect x="100" y="112" width="472" height="1378" fill="url(#clessTint)" class="clesstint" clip-path="url(#clessWater)" mask="url(#clessMask)" />
        ${e.solarOn?x`<path d=${this._coilPath(335,200,35,1150,40,6,!0)} class="clessflow" />
              <path d=${this._coilPath(335,200,35,1150,40,6,!1)} class="clessflow" clip-path="url(#clessSides)" />`:m}
      </g>

      <!-- attacchi del solare: mandata dal pannello in alto sulla serpentina, ritorno in basso -->
      <rect x="436" y="542" width="20" height="12" rx="2" class="stub" />
      <rect x="436" y="630" width="20" height="12" rx="2" class="stub" />

      <!-- acqua sanitaria: i due tubi escono dalla flangia in alto -->
      <rect x="298" y="98" width="14" height="12" rx="2" class="stub" />
      <rect x="328" y="98" width="14" height="12" rx="2" class="stub" />

      <!-- attacchi della caldaia, a destra: mandata (entra) e ritorno (esce); il tratteggio segue il verso dell'acqua: la mandata va dalla caldaia verso l'accumulo -->
      <path d="M456 396 H572" class="pipe hot thin" />
      <path d="M456 426 H572" class="pipe cold thin" />
      <polygon points="486,389 470,396 486,403" fill="#ef4444" />
      <polygon points="470,419 486,426 470,433" fill="#3b82f6" />
      ${e.boilerOn?x`<path d="M572 396 H456" class="coilflow" /><path d="M456 426 H572" class="coilflow" />`:m}
      <text x="580" y="416" class="b" font-size="14" fill="#fb923c">Caldaia</text>
      ${this._config.summary===!1?m:x`<g class="btn info" role="button" tabindex="0" aria-label="Stato dell'impianto" @click=${()=>this._openInfo()}
            @keydown=${p=>(p.key==="Enter"||p.key===" ")&&this._openInfo()}>
            <rect x="491" y="88" width="66" height="62" rx="14" class="infobg" />
            <circle cx="505" cy="119" r="7" class="infoc" />
            <text x="505" y="122.5" class="b" font-size="10" text-anchor="middle">i</text>
            <text x="516" y="124" class="b" font-size="12">Stato</text>
          </g>`}
      ${this._config.charts===!1?m:x`<g class="btn info" role="button" tabindex="0" aria-label="Grafici" @click=${()=>this._openCharts()}
            @keydown=${p=>(p.key==="Enter"||p.key===" ")&&this._openCharts()}>
            <rect x="561" y="88" width="66" height="62" rx="14" class="infobg" />
            <polyline points="567,125 572,116 576,121 582,111" class="infoc" />
            <text x="585" y="124" class="b" font-size="11">Grafici</text>
          </g>`}

      <!-- potenze: solare (entra nell'accumulo), riscaldamento (esce verso i termosifoni) e acqua calda (esce dalla serpentina sanitaria) -->
      ${this._kwOrTodayBox(156,"Solare",e.solarKw,e.solarKwhToday,"#22c55e","sun")}
      ${this._kwOrTodayBox(200,"Riscaldamento",e.heatingKw,e.heatingKwhToday,"#ef4444","hi")}
      ${this._dhwBox(244,e)}

      <!-- compensatore: le sonde dei pozzetti b e c (quelle che mancano non compaiono) -->
      ${this._clessProbe("b-dx",e.rightB,400,304,441,this._e.coil_integ_out)}
      ${this._clessProbe("c-dx",e.genProbe,429,338,461,this._e.coil_integ_in)}

      <!-- impianto di riscaldamento, a sinistra: la pompa spinge l'acqua nella mandata (esce), il ritorno entra -->
      <rect x="188" y="390" width="16" height="12" rx="2" class="stub" />
      <rect x="188" y="420" width="16" height="12" rx="2" class="stub" />
      <path d="M188 396 H64" class="pipe hot thin" />
      <path d="M64 426 H188" class="pipe cold thin" />
      ${e.heatingOn?x`<path d="M188 396 H64" class="coilflow" /><path d="M64 426 H188" class="coilflow" />`:m}
      <polygon points="112,389 96,396 112,403" fill="#ef4444" />
      <polygon points="104,419 120,426 104,433" fill="#3b82f6" />
      ${this._pumpIcon(152,396,11,e.heatingOn)}
      ${ot(e.heatingPumpW)===null?m:x`<text x="152" y="379" class=${e.heatingOn?"t1 b":"t2"} font-size="13" text-anchor="middle">${ot(e.heatingPumpW)}</text>`}
      ${e.heatFlow===null?m:x`<text x="96" y="383" class="b" font-size="13" text-anchor="middle" fill="#f87171">${R(e.heatFlow,1)} °C</text>`}
      ${e.heatReturn===null?m:x`<text x="112" y="449" class="b" font-size="13" text-anchor="middle" fill="#60a5fa">${R(e.heatReturn,1)} °C</text>`}
      <g class="radiator">
        <rect x="22" y="380" width="42" height="62" rx="7" class="radbody" />
        ${[32,41,50,59].map(p=>x`<line x1=${p} y1="386" x2=${p} y2="436" class="radfin" />`)}
      </g>
      <text x="43" y="370" class="t1 b" font-size="14" text-anchor="middle">Impianto</text>
      <!-- consenso del riscaldamento: la sonda del consenso (consent_probe) deve superare la soglia perche' la pompa parta -->
      ${u===null?m:x`<polyline points="150,472 232,472 275,${u}" class="lead" fill="none" stroke="#cbd5e1" />
              <circle cx="275" cy=${u} r="6" class="probe" />`}
      <rect x="14" y="456" width="136" height="84" rx="14" class="card eta" />
      <text x="82" y="476" class="t2" font-size="13" text-anchor="middle">${e.minPocket?`Minima (${e.minPocket})`:"Minima"}${this._trendMark(this._e.consent_probe)}</text>
      <text x="82" y="506" class="t1 b" font-size="24" text-anchor="middle">${n}</text>
      <text x="82" y="529" class="b" font-size="13" text-anchor="middle" fill=${l}>${e.minima.text}</text>
    `}_pocketOf(e){if(!e)return null;let t=this._e;return[[t.puffer_left_b,"b-sx"],[t.puffer_left_c,"c-sx"],[t.coil_integ_out,"b-dx"],[t.coil_integ_in,"c-dx"]].find(([i])=>i===e)?.[1]??null}_trendIds(){let e=this._e,t=[e.boiler_top,e.boiler_bottom,e.puffer,e.puffer_left_b,e.puffer_left_c,e.coil_integ_out,e.coil_integ_in,e.consent_probe,e.puffer_energy,e.collector_temp];return[...new Set(t)].filter(o=>!!o&&this.hass?.states[o]!==void 0)}async _loadTrends(){if(!this.hass)return;this._trendLoadedAt=Date.now();let e=this._trendIds();if(!e.length)return;let t=Date.now();try{let i=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(t-(Gt+5)*6e4).toISOString(),end_time:new Date(t).toISOString(),entity_ids:e,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0}),n={};for(let s of e)n[s]=B(i[s]);this._trendPts=n}catch{}}_trendMark(e){if(!e)return m;let t=Mt(this._trendPts[e]??[],Date.now(),this._n(e));return t?t==="flat"?x`<tspan class="trend flat" dx="4">=</tspan>`:x`<tspan class="trend" fill=${t==="up"?"#ef4444":"#3b82f6"} dx="4">${t==="up"?"\u25B2":"\u25BC"}</tspan>`:m}_kwBox(e,t,o,i,n){return x`
      <rect x="491" y=${e} width="136" height="40" rx="14" class="card ${n}" />
      <text x="505" y=${e+16} class="t2" font-size="12">${t}</text>
      <text x="613" y=${e+34} class="b" font-size="18" text-anchor="end" fill=${i}>${o===null?"\u2013":`${R(o,1)} kW`}</text>`}_kwOrTodayBox(e,t,o,i,n,s){let l=Jt(o,i);return l===null?this._kwBox(e,t,o,n,s):x`
      <rect x="491" y=${e} width="136" height="40" rx="14" class="card ${s}" />
      <text x="505" y=${e+16} class="t2" font-size="12">${t} oggi</text>
      <text x="613" y=${e+34} class="b" font-size="15" text-anchor="end" fill=${n}>${l}</text>`}_dhwBox(e,t){let o=Et(t.dhwKwhToday,t.dhwLitresToday);return t.dhwDraw||t.dhwKw!==null&&t.dhwKw>0||o===null?this._kwBox(e,"Acqua calda",t.dhwKw,"#f59e0b","eta"):x`
      <rect x="491" y=${e} width="136" height="40" rx="14" class="card eta" />
      <text x="505" y=${e+16} class="t2" font-size="12">Acqua calda oggi</text>
      <text x="613" y=${e+34} class="b" font-size="15" text-anchor="end" fill="#f59e0b">${o}</text>`}_clessProbe(e,t,o,i,n,s){return t===null?m:x`
      <polyline points="366,${o} ${n},${i} 491,${i}" class="lead" fill="none" stroke="#cbd5e1" />
      <circle cx="366" cy=${o} r="6" class="probe" />
      <rect x="491" y=${i-14} width="136" height="28" rx="14" class="card eta" />
      <text x="507" y=${i+5} class="t2 b" font-size="13">${e}${this._trendMark(s)}</text>
      <text x="613" y=${i+6} class="t1 b" font-size="17" text-anchor="end">${R(t,1)} °C</text>`}_pufferEnergy(e){if(!e||this.hass?.states[e]===void 0)return m;let t=this._n(e);return x`
      <rect x="14" y="548" width="136" height="58" rx="14" class="card eta" />
      <text x="82" y="567" class="t2" font-size="13" text-anchor="middle">Energia utile${this._trendMark(e)}</text>
      <text x="82" y="595" class="t1 b" font-size="21" text-anchor="middle">${t===null?"\u2013":`${R(t,t<10?2:1)} kWh`}</text>`}_clessProbeLeft(e,t,o,i,n,s){return!s||this.hass?.states[s]===void 0?m:s===this._e.consent_probe?m:x`
      <polyline points="150,${i} ${n},${i} 275,${o}" class="lead" fill="none" stroke="#cbd5e1" />
      <circle cx="275" cy=${o} r="6" class="probe" />
      <rect x="14" y=${i-14} width="136" height="28" rx="14" class="card eta" />
      <text x="30" y=${i+5} class="t2 b" font-size="13">${e}${this._trendMark(s)}</text>
      <text x="136" y=${i+6} class="t1 b" font-size="17" text-anchor="end">${t===null?"\u2013":`${R(t,1)} \xB0C`}</text>`}_panelShape(e,t){let o=x`
      <polygon points="616,462 692,462 676,568 592,568" fill=${t} class="outline panelbody" />
      <g class="panelgrid">
        <line x1="641" y1="462" x2="634" y2="568" /><line x1="667" y1="462" x2="655" y2="568" />
        <line x1="604" y1="515" x2="684" y2="515" /><line x1="610" y1="541" x2="680" y2="541" /><line x1="610" y1="489" x2="688" y2="489" />
      </g>
      <polygon points="616,462 640,462 612,568 592,568" fill="#fff" opacity="0.16" />
      <line x1="618" y1="568" x2="612" y2="586" class="panelleg" /><line x1="666" y1="568" x2="672" y2="586" class="panelleg" />`;return x`
      <text x="560" y="474" class="t1 b s15" text-anchor="middle">Pannello solare${this._trendMark(this._e.collector_temp)}</text>
      <text x="560" y="502" class="t1 b" font-size="24" text-anchor="middle">${e.value===null?"\u2013":`${R(e.value,1)} \xB0C`}</text>
      <text x="560" y="519" class="t2 s13" text-anchor="middle">${e.caption}</text>
      <g transform="translate(560 582) scale(0.78) translate(-642 -524)">${o}</g>
      ${e.maxPredicted!==null?x`<text x="560" y="676" class="b s13" text-anchor="middle" fill="#f59e0b">max prevista ${R(e.maxPredicted,0)} °C</text>`:m}
      ${e.maxToday!==null?x`<text x="560" y="694" class="t2 s13" text-anchor="middle">raggiunta oggi ${R(e.maxToday,0)} °C</text>`:m}`}_flame(e,t,o,i=1){return x`<g transform="translate(${e},${t}) scale(${o})" opacity=${i}>
      <path d=${Da} fill="url(#fiamma)" />
      <path d=${Da} fill="#fde047" transform="translate(0,6) scale(0.52)" />
    </g>`}_pumpIcon(e,t,o,i){if(i===null)return m;let n=s=>x`<path d="M0,0 Q${o*.55},${-o*.1} ${o*.78},${-o*.72}" transform="rotate(${s})" />`;return x`<g class=${i?"pump on":"pump"} transform="translate(${e},${t})">
      <title>${i?"Circolatore acceso":"Circolatore fermo"}</title>
      <circle class="pumpring" r=${o} />
      <g class="pumprotor">${n(0)}${n(120)}${n(240)}</g>
      <circle class="pumphub" r="1.4" />
    </g>`}_renderStoveImage(e,t,o=null){let i=e==="work"?this._flame(90,168,1):e==="start"?this._flame(90,168,.4):e==="stopping"?this._flame(90,168,.22,.55):m;return d`
      <svg class="stoveimg ${e}" viewBox="0 0 180 250" role="img" aria-label="Caldaia a pellet">
        <defs>
          <linearGradient id="fiamma" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stop-color="#f59e0b" /><stop offset="0.55" stop-color="#f97316" /><stop offset="1" stop-color="#dc2626" />
          </linearGradient>
          <linearGradient id="vetro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#05080f" /><stop offset="1" stop-color="#1e293b" /></linearGradient>
          <radialGradient id="bagliore" cx="0.5" cy="0.85" r="0.6">
            <stop offset="0" stop-color="#f97316" stop-opacity=${e==="work"?.55:e==="start"?.3:0} /><stop offset="1" stop-color="#f97316" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect x="20" y="4" width="140" height="26" rx="6" fill=${Ea[t.key]} />
        <text x="90" y="22" font-size="12" font-weight="700" text-anchor="middle" fill="#ffffff">${t.key==="nd"?"pellet":`pellet ${t.label.toLowerCase()}`}</text>
        <rect x="0" y="30" width="180" height="214" rx="16" fill="#1f2937" stroke="#64748b" stroke-width="2" />
        <rect x="20" y="52" width="140" height="130" rx="12" fill="url(#vetro)" stroke="#94a3b8" stroke-width="3" />
        <rect x="20" y="52" width="140" height="130" rx="12" fill="url(#bagliore)" />
        <g class="flicker">${i}</g>
        <rect x="20" y="190" width="140" height="8" rx="4" fill="#374151" />
        <circle cx="22" cy="222" r="5" fill="#64748b" /><circle cx="42" cy="222" r="5" fill="#64748b" />
        ${this._pumpIcon(152,220,8,o)}
      </svg>
    `}_tile(e,t,o){return d`<div class="tile"><span class="tl">${e}</span><span class="tv" style=${o?`color:${o}`:""}>${t}</span></div>`}_curve(){let e=this._e,t=e.curve_switch&&this.hass.states[e.curve_switch]?this._yes(e.curve_switch):null,o=i=>i?this._n(i):null;return Ce({on:t,calc:o(e.curve_calc),min:o(e.curve_min),mean:o(e.curve_mean),wind:o(e.curve_wind),current:this._n(e.set_puffer)})}_setPufferTile(){let e=`${R(this._n(this._e.set_puffer),0)} \xB0C`,t=this._curve();if(!t.present)return this._tile("Set puffer",e);let o=wo(t);return d`<button class="tile tilebtn" @click=${()=>this._openCurve()} aria-label="Set puffer e curva climatica">
      <span class="tl">Set puffer ▸</span><span class="tv">${e}</span>${o?d`<span class="tsub">${o}</span>`:m}
    </button>`}_curveDialog(){let e=this._e,t=this._curve(),o=this._n(e.set_puffer),i=(l,u="\xB0C")=>{let p=l?this._n(l):null;return p===null?"\u2013":`${Fo(p)} ${u}`},n=this.hass.states[e.set_puffer]?.last_changed,s=n?new Date(n).toLocaleString("it-IT",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"\u2013";return{heading:"Curva climatica del set puffer",notes:[Ne(t,o),`Ogni giorno alle ${ue} la curva sceglie il set puffer dalla temperatura di calcolo: la via di mezzo tra la minima e la media delle ultime 24 ore della stazione sul tetto, meno fino a 3 \xB0C se c'\xE8 stato vento (oltre 10 km/h di media). Vicino a un confine il set non cambia per pochi decimi (margine di 1 \xB0C) e la caldaia riceve al massimo una scrittura al giorno.`],groups:[{title:"Ultime 24 ore (stazione sul tetto)",cols:2,tiles:[{label:"Minima",value:i(e.curve_min)},{label:"Media",value:i(e.curve_mean)},{label:"Vento medio",value:i(e.curve_wind,"km/h")},{label:"Temperatura di calcolo",value:i(e.curve_calc),color:"#f59e0b"}]},{title:"Gradini della curva",cols:2,tiles:ve.map((l,u)=>({label:ko(u),value:`set ${l.set} \xB0C`,active:t.step===u}))},{title:"Adesso",cols:2,tiles:[{label:"Curva",value:t.on?"accesa":"spenta",color:t.on?"#22c55e":void 0},{label:"Set puffer",value:`${R(o,0)} \xB0C`},{label:"Sceglierebbe",value:t.choice===null?"\u2013":`${t.choice} \xB0C`,color:t.differs?"#f59e0b":void 0},{label:"Set cambiato il",value:s}]}]}}_openCurve(){if(this._details)return;let e=document.createElement("impianto-details-dialog");Object.assign(e,this._curveDialog()),e.addEventListener("closed",()=>{this._details=void 0}),this._detailsKind="curva",document.body.appendChild(e),this._details=e}_chip(e,t){return d`<div class="chip ${t?"yes":""}"><span>${e}</span><b>${t===null?"\u2013":t?"S\xCC":"NO"}</b></div>`}_seasonChip(){let e=this._e.season;if(!e||!this.hass.states[e])return m;let t=ke(this._s(e));return d`<div class="chip season ${t??""}"><span>Stagione</span><b>${t?Te[t]:"\u2013"}</b></div>`}_renderStove(){let e=this._e,t=this._s(e.stove_state),o=Ae(t),i=this.hass.states[e.stove_state]?.last_changed,n=i?new Date(i).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}):null,s=(this._s(e.alarm)??"").trim(),l=s===""||/^[_\-\s0]+$/.test(s)||s.toLowerCase()==="unknown",u=this._yes(e.restore_pending)&&!!this.hass.states[e.restore_script],p=this._n(e.work_hours_today),g=It(this._yes(e.pellet_reserve),this._yes(e.pellet_empty),this._yes(e.pellet_open)),c=this._config.layout==="split"&&this._pelletEnabled();return d`
      <section class="stove">
        <div class="shead">
          <h3>Caldaia a pellet (Polygon)</h3>
          ${this._config.schedule===!1&&this._config.settings===!1?m:d`<div class="hbtns">
                ${this._config.schedule===!1?m:d`<button class="progbtn" @click=${()=>this._openSchedule()} aria-label="Programmazione settimanale della caldaia">
                      <ha-icon icon="mdi:calendar-clock"></ha-icon><span>Programma</span>
                    </button>`}
                ${this._config.settings===!1?m:d`<button class="gearbtn" title="Preferenze impianto" aria-label="Preferenze impianto" @click=${()=>this._openSettings()}>
                      <ha-icon icon="mdi:cog-outline"></ha-icon>
                    </button>`}
              </div>`}
        </div>
        <div class=${c?"top figure":"top"}>
          ${c?this._renderPolygonFigure(o,g,{state:t??"\u2013",water:this._n(e.stove_water),since:n,pump:ze(this._s(e.pump))}):d`${this._renderStoveImage(o,g,ze(this._s(e.pump)))}
                <div class="statecard">
                  <span class="scp"><span class="tl">Stato caldaia</span><span class="statepill ${o}">${t??"\u2013"}</span></span>
                  <span class="scp"><span class="tl">Acqua caldaia</span><span class="water">${R(this._n(e.stove_water),1)}<small> °C</small></span></span>
                  <span class="scp"><span class="tl">Ultimo cambio stato</span><span class="since">${n?`alle ${n}`:"\u2013"}</span></span>
                  <span class="scp"><span class="tl">Pellet</span><span class="pelletpill ${g.key}">${g.label}</span></span>
                </div>`}
        </div>
        ${l&&!u?m:d`<div class="alarmbar" role="alert">
              <b>${l?"Dopo l'allarme":"Allarme"}</b><span>${l?"caldaia da ripristinare":s}</span>
              ${u?d`<button class="restorebtn" @click=${()=>this._restore()}><ha-icon icon="mdi:restore-alert"></ha-icon><span>Ripristina</span></button>`:m}
            </div>`}
        ${this._ashBar()}
        <div class="tiles">
          ${this._tile("Sonda S. BOILER",`${R(this._n(this.hass.states[e.puffer_effective]?e.puffer_effective:e.puffer),1)} \xB0C${this.hass.states[e.puffer_effective]?.attributes?.fonte==="sonda pozzetto"?" (stima)":""}`,"#f59e0b")}
          ${this._tile("Set boiler",`${R(this._n(e.set_boiler),0)} \xB0C`)}
          ${this._n(e.set_puffer)!==null||this._n(e.set_water)===null?this._setPufferTile():this._tile("Set acqua",`${R(this._n(e.set_water),0)} \xB0C`)}
          ${this._tile("Potenza reale",`${R(this._n(e.power),0)} %`)}
        </div>
        <div class="counters">
          <span class="tl">Oggi</span>
          <div>
            <b>${R(this._n(e.starts_today),0)} accensioni</b>
            <b>${R(p,1)} h in lavoro</b>
            <b>${R(this._n(e.standby_today),0)} stand-by</b>
          </div>
          <button class="more" @click=${()=>this._openDetails()} aria-label="Altri dati della caldaia">Altri dati ▸</button>
        </div>
        <div class="chips">
          ${this._chip("Riscaldamento",this._yes(e.request_heating))}
          ${this._seasonChip()}
        </div>
        <p class="look">${Si[o]}</p>
      </section>
    `}_ashStatus(){let e=this._e;return!this.hass.states[e.ash_kg]||!this.hass.states[e.ash_limit]?null:oo(this._n(e.ash_kg),this._n(e.ash_limit),this._yes(e.ash_alert))}_ashBar(){let e=this._ashStatus();if(!e||e.level==="ok")return m;let t=!!this.hass.states[this._e.ash_done];return d`<div class="ashbar ${e.level}" role=${e.level==="due"?"alert":"status"}>
      <ha-icon icon="mdi:delete-alert"></ha-icon><span>${e.text}</span>
      ${t?d`<button class="ashbtn" @click=${()=>this._ashDone()}><ha-icon icon="mdi:check-bold"></ha-icon><span>Fatto</span></button>`:m}
    </div>`}_ashDone(){let e=this._e.ash_done;this._ask("Vano cenere svuotato?",["Il conteggio dei chili di pellet dall'ultima pulizia riparte da zero.","Segna \xABFatto\xBB solo dopo aver svuotato il vano compattatori cenere, a caldaia spenta e fredda."],"Fatto",!1,()=>void this.hass.callService("input_button","press",{entity_id:e}))}_detailGroups(){let e=this._e,t=this._s(e.pump),o=t!==void 0&&t!=="OFF"&&t!=="unknown"&&t!=="unavailable",i=(this._s(e.alarm)??"").trim(),n=i===""||/^[_\-\s0]+$/.test(i)||i.toLowerCase()==="unknown",s=[{title:"Combustione",tiles:[{label:"Fumi",value:`${R(this._n(e.smoke),0)} \xB0C`},{label:"Fiamma",value:`${R(this._n(e.flame),0)} \xB0C`},{label:"Estrattore fumi",value:`${R(this._n(e.extractor),0)} giri`},{label:"Pressione braciere",value:R(this._n(e.brazier_pressure),1)}]},{title:"Acqua e circolatore",tiles:[{label:"Pressione acqua",value:`${R(this._n(e.water_pressure),1)} bar`},{label:"Circolatore",value:t===void 0?"\u2013":o?"ON":"OFF",color:o?"#22c55e":void 0},{label:"Accensioni ieri",value:R(this._n(e.starts_yesterday),0)},{label:"Allarme",value:n?"nessuno":i,color:n?"#22c55e":"#ef4444"}]}];[e.pellet_today,e.pellet_week,e.pellet_month].some(u=>this.hass.states[u])&&s.push({title:"Pellet (stima dal modello di consumo)",tiles:[{label:"Oggi",value:`${R(this._n(e.pellet_today),1)} kg`},{label:"Settimana",value:`${R(this._n(e.pellet_week),1)} kg`},{label:"Mese",value:`${R(this._n(e.pellet_month),0)} kg`}]});let l=this._ashStatus();if(l){let u=this.hass.states[this._e.ash_last]?.state,p=u&&!u.startsWith("1970")&&!Number.isNaN(Date.parse(u.replace(" ","T")))?new Date(u.replace(" ","T")).toLocaleDateString("it-IT",{day:"numeric",month:"short"}):"\u2013";s.push({title:"Manutenzione: vano cenere",tiles:[{label:"Dall'ultima pulizia",value:`${R(l.kg,0)} kg`,color:l.level==="due"?"#ef4444":l.level==="soon"?"#f59e0b":void 0},{label:"Avviso a",value:`${R(l.limit,0)} kg`},{label:"Ultima pulizia",value:p}]})}return s}_openDetails(){if(this._details)return;let e=document.createElement("impianto-details-dialog");e.groups=this._detailGroups(),this._detailsKind="altri",e.addEventListener("closed",()=>{this._details=void 0}),document.body.appendChild(e),this._details=e}async _loadLinkedCards(){for(let e of["stufa-pellet-card","termostato-card"])customElements.get(e)||(this._loadInfo={...this._loadInfo,[e]:"il modulo Riscaldamento di Home Hubcasale non \xE8 acceso"})}_missingBox(e,t){return d`<div class="missingbox" role="alert">
      <b>${e}: scheda non caricata</b>
      <span>Il browser non ha ancora caricato «${t}». Controlla che il modulo Riscaldamento di Home Hubcasale sia acceso, poi ricarica la pagina; se resta così svuota la cache del browser.</span>
      <span class="missingdiag">${this._loadInfo[t]??"provo a caricarla\u2026"} · ${(navigator.userAgent.match(/Chrome\/[\d.]+/)??["?"])[0]}</span>
      <button @click=${()=>location.reload()}>Ricarica la pagina</button>
    </div>`}_renderThermostat(){let e=this._config.thermostat;if(e===!1)return m;if(!customElements.get("termostato-card")){let n=(this.hass.config?.components??[]).includes("home_hubcasale");return this._waited&&n?this._missingBox("Termostato","termostato-card"):m}let t=typeof e=="object"&&e!==null?e:{},o=JSON.stringify(t);if(!this._thermo||this._thermoKey!==o){let i=document.createElement("termostato-card");i.setConfig({type:"custom:termostato-card",embedded:!0,...t.entry_id?{entry_id:t.entry_id}:{},...t.title?{title:t.title}:{}}),this._thermo=i,this._thermoKey=o}return this._thermo.hass=this.hass,d`<div class="thermo">${this._thermo}</div>`}_renderRooms(){let e=this._config.rooms;if(e===!1)return m;let t=typeof e=="object"&&e!==null?e:{},o=t.rooms===void 0?je:go(t.rooms),i=s=>!!s&&this.hass.states[s]!==void 0;if(!o.some(s=>bo(s,i)))return m;let n=JSON.stringify(t);if(!this._roomsEl||this._roomsKey!==n){let s=document.createElement("impianto-rooms-card");s.setConfig({type:"custom:impianto-rooms-card",embedded:!0,stove_state:this._e.stove_state,...t}),this._roomsEl=s,this._roomsKey=n}return this._roomsEl.hass=this.hass,d`<div class="roomsbox">${this._roomsEl}</div>`}_heatCall(){let e=this.hass.states[this._e.thermo_mode]?.attributes?.azione_termostato;return typeof e=="string"?e==="heating":null}_summaryLines(){let e=this._e,t=(this._s(e.alarm)??"").trim(),o=t===""||/^[_\-\s0]+$/.test(t)||t.toLowerCase()==="unknown"||t.toLowerCase()==="unavailable",i=this.hass.states[e.puffer_effective]?e.puffer_effective:e.puffer,n=this.hass.states[e.away]?.last_changed;return ja({stoveState:this._s(e.stove_state),alarm:o?null:t,power:this._n(e.power),setWater:this._n(e.set_water),setPuffer:this._n(e.set_puffer),pufferRestartDelta:this._n(e.puffer_restart_delta),pufferLowThreshold:e.puffer_low_threshold?this._n(e.puffer_low_threshold):null,boilerRestartDelta:e.boiler_restart_delta?this._n(e.boiler_restart_delta):null,setBoiler:this._n(e.set_boiler),puffer:this._n(i),pufferEstimated:this.hass.states[i]?.attributes?.fonte==="sonda pozzetto",collector:this._n(e.collector_temp),collectorPumpOn:this._yes(e.collector_pump),cronoOn:this._yes(e.crono_master),programActive:this._yes(e.program_active),nobodyHome:this._yes(e.away),nobodyHomeMinutes:n?Math.max(0,(Date.now()-new Date(n).getTime())/6e4):null,awayEnabled:this._yes(e.away_enabled),awayFlag:this._yes(e.away_flag),guests:this._yes(e.away_guests),awayMinutes:this._n(e.away_minutes),pelletEmpty:this._yes(e.pellet_empty),pelletReserve:this._yes(e.pellet_reserve),allskyOk:this.hass.states[e.allsky_analysis]?.attributes?.ok===!0?!0:this.hass.states[e.allsky_analysis]?!1:null,sunFree:this._yes(e.allsky_sun_free),allskyCloud:this._n(e.allsky_cloud),sunAboveHorizon:this._yes(e.sun_above_horizon),horizonElev:this._n(e.horizon_elevation),sunElevation:he(String(this.hass.states[e.sun]?.attributes?.elevation??"")),consentState:this.hass.states[e.consent_state]?this._s(e.consent_state)??null:null,consentBelow:this._n(e.consent_below),consentAbove:this._n(e.consent_above),heatCall:this._heatCall(),curveText:Uo(this._curve(),this._n(e.set_puffer))})}_openCharts(){if(this._charts)return;let e=document.createElement("impianto-charts-dialog");e.hass=this.hass,e.entities=this._e,e.addEventListener("closed",()=>{this._charts=void 0}),document.body.appendChild(e),this._charts=e}_openInfo(){if(this._info)return;let e=document.createElement("impianto-info-dialog");e.lines=this._summaryLines(),e.addEventListener("closed",()=>{this._info=void 0}),document.body.appendChild(e),this._info=e}_pelletEnabled(){let e=this._e;return!!(this.hass.states[e.pellet_ref_kg]&&this.hass.states[e.pellet_ref_total]&&this.hass.states[e.pellet_total])}_pelletKg(){let e=this._e;return this._pelletEnabled()?Mo(this._n(e.pellet_ref_kg),this._n(e.pellet_total),this._n(e.pellet_ref_total)):null}_pelletPerDay(){return this._pelletRolling??Bo(this._n(this._e.pellet_week),this._n(this._e.pellet_month),new Date)}async _loadPelletRolling(){if(!this.hass)return;let e=this._e.pellet_total;if(!e||!this.hass.states[e])return;this._pelletRollingAt=Date.now();let t=Date.now();try{let i=await this.hass.callWS.call(this.hass,{type:"recorder/statistics_during_period",start_time:new Date(t-gt*864e5).toISOString(),end_time:new Date(t).toISOString(),statistic_ids:[e],period:"hour",types:["change"]});this._pelletRolling=Zo(i[e],t)}catch{}}_pelletInfo(){return{kg:this._pelletKg(),perDay:this._pelletPerDay(),bagKg:this._n(this._e.pellet_bag)??v.bagKg}}async _pelletSetReference(e){let t=this._e,o=this._n(t.pellet_total);if(o===null)return;let i=Number(this.hass.states[t.pellet_ref_kg]?.attributes?.max??130);await Promise.all([this.hass.callService("input_number","set_value",{entity_id:t.pellet_ref_kg,value:Math.round(Math.min(i,e)*10)/10}),this.hass.callService("input_number","set_value",{entity_id:t.pellet_ref_total,value:Math.round(o*100)/100})])}_openPelletCharts(){if(this._pelletChartsDlg||!this._pelletEnabled())return;let e=document.createElement("impianto-pellet-charts-dialog");e.hass=this.hass,e.ids={remaining:"sensor.caldaia_pellet_serbatoio",total:this._e.pellet_total,factor:"input_number.caldaia_pellet_fattore"},e.bagKg=this._pelletInfo().bagKg,e.perDay=this._pelletPerDay(),e.addEventListener("closed",()=>{this._pelletChartsDlg=void 0}),document.body.appendChild(e),this._pelletChartsDlg=e}_openPellet(){if(this._pelletDlg||!this._pelletEnabled())return;let e=document.createElement("impianto-pellet-dialog");e.info=this._pelletInfo(),e.addEventListener("bags",t=>{let o=this._pelletKg(),i=this._pelletInfo().bagKg;o!==null&&this._pelletSetReference(Xe(o,t.detail,i))}),e.addEventListener("level",t=>void this._pelletSetReference(re(t.detail))),e.addEventListener("closed",()=>{this._pelletDlg=void 0}),document.body.appendChild(e),this._pelletDlg=e}_renderPolygonFigure(e,t,o){let i=this._pelletKg(),n=ft(i,this._pelletPerDay()),s=ft(v.capacityKg,this._pelletPerDay()),l=h=>`${h<10?R(h,1):R(h,0)} giorni`,u=e==="work"?.55:e==="start"?.3:0,p=e==="work"?this._flame(272,156,.82):e==="start"?this._flame(272,156,.32):e==="stopping"?this._flame(272,156,.18,.55):m,g=Ea[t.key],c=o.state.length>5?10.5:14;return d`
      <svg class="polyfig ${e}" viewBox="0 0 360 262" role="img" aria-label="Caldaia a pellet Polygon">
        <defs>
          <linearGradient id="pf-corpo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b2b31" /><stop offset="0.6" stop-color="#1c1c21" /><stop offset="1" stop-color="#141418" /></linearGradient>
          <linearGradient id="pf-armadio" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#26262b" /><stop offset="1" stop-color="#1a1a1f" /></linearGradient>
          <linearGradient id="pf-vetro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#05080f" /><stop offset="1" stop-color="#1e293b" /></linearGradient>
          <radialGradient id="pf-bagliore" cx="0.5" cy="0.9" r="0.7"><stop offset="0" stop-color="#f97316" stop-opacity=${u} /><stop offset="1" stop-color="#f97316" stop-opacity="0" /></radialGradient>
          <linearGradient id="fiamma" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f59e0b" /><stop offset="0.55" stop-color="#f97316" /><stop offset="1" stop-color="#dc2626" /></linearGradient>
        </defs>
        <!-- corpo della caldaia (a destra, piu' alto) -->
        <rect x="196" y="6" width="152" height="224" rx="5" fill="url(#pf-corpo)" stroke="#3b3b44" stroke-width="1.5" />
        <rect x="206" y="14" width="132" height="22" rx="11" fill="#334155" />
        <text x="272" y="29.5" font-size="11.5" font-weight="700" text-anchor="middle" fill="#e2e8f0">${o.since?`ultimo cambio ${o.since}`:"ultimo cambio \u2013"}</text>
        <rect x="212" y="48" width="120" height="126" rx="10" fill="url(#pf-vetro)" stroke="#94a3b8" stroke-width="2.5" />
        <rect x="212" y="48" width="120" height="126" rx="10" fill="url(#pf-bagliore)" />
        <g class="flicker">${p}</g>
        <rect class="sp ${e}" x="206" y="188" width="62" height="28" rx="14" />
        <text class="spt ${e}" x="237" y="207" font-size=${c} font-weight="700" text-anchor="middle">${o.state}</text>
        <text x="342" y="208" font-size="19" font-weight="700" text-anchor="end" fill="#f1f5f9">${R(o.water,1)}<tspan font-size="11" font-weight="500" fill="#94a3b8"> °C</tspan></text>
        ${o.pump===null?m:x`${this._pumpIcon(215,223,6,o.pump)}<text class=${o.pump?"pumplab on":"pumplab"} x="225" y="226.3" font-size="9.5">circolatore</text>`}
        <!-- armadio del serbatoio (a sinistra) -->
        <g class="cabinet" role="button" tabindex="0" aria-label="Pellet nel serbatoio: aggiorna il conteggio" @click=${()=>this._openPellet()} @keydown=${h=>(h.key==="Enter"||h.key===" ")&&this._openPellet()}>
          <rect x="10" y="56" width="178" height="174" rx="4" fill="url(#pf-armadio)" stroke="#3b3b44" stroke-width="1.5" />
          <rect x="10" y="56" width="178" height="9" rx="3" fill="#0f0f13" />
          <polygon points="22,72 96,72 60,120" fill="rgba(148,163,184,0.07)" /><polygon points="96,72 176,72 140,128 60,120" fill="rgba(148,163,184,0.04)" />
          <polygon points="22,72 60,120 28,176" fill="rgba(148,163,184,0.05)" /><polygon points="60,120 140,128 100,190 28,176" fill="rgba(148,163,184,0.08)" />
          <polygon points="140,128 176,72 176,180 100,190" fill="rgba(148,163,184,0.05)" /><polygon points="28,176 100,190 70,222 24,222" fill="rgba(148,163,184,0.06)" />
          <g transform="translate(26 74) scale(1.46)">${Yo(i,"pf-clip")}</g>
          <g class="chartbtn" role="button" tabindex="0" aria-label="Grafici del pellet" @click=${h=>{h.stopPropagation(),this._openPelletCharts()}}
            @keydown=${h=>{(h.key==="Enter"||h.key===" ")&&(h.stopPropagation(),h.preventDefault(),this._openPelletCharts())}}>
            <rect x="114" y="69" width="68" height="24" rx="12" />
            <polyline points="122,86 128,79 133,83 140,75" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            <text x="144" y="85" font-size="11" font-weight="700">Grafici</text>
          </g>
          <text x="104" y="138" font-size="28" font-weight="700" fill="#f1f5f9">${i===null?"\u2013":R(i,0)}<tspan font-size="13" font-weight="500" fill="#94a3b8"> kg</tspan></text>
          <text x="92" y="155" font-size="13" fill="#94a3b8">${n===null?"":l(n)}</text>
          <text x="76" y="171" font-size="9.5" fill="#94a3b8">${s===null?"":`(100% pellet ${l(s)})`}</text>
          <text x="72" y="192" font-size="10.5" fill="#94a3b8">pellet</text>
          <rect x="72" y="197" width="58" height="20" rx="10" fill=${g} />
          <text x="101" y="211.5" font-size="11" font-weight="700" text-anchor="middle" fill="#ffffff">${t.label}</text>
        </g>
        <rect x="14" y="230" width="22" height="8" rx="2" fill="#0f0f13" /><rect x="320" y="230" width="22" height="8" rx="2" fill="#0f0f13" />
      </svg>
    `}_stufaPad(){let e=this._stufaCard;return(e?.shadowRoot?e:e?.firstElementChild)?.shadowRoot?.querySelector(".pad")??null}_observeFit(){let e=[this.renderRoot.querySelector(".stove"),this.renderRoot.querySelector(".stufapanel.fit"),this._stufaCard,...Array.from(this._stufaPad()?.children??[])].filter(o=>!!o);if(!(e.length===this._fitTargets.length&&e.every((o,i)=>o===this._fitTargets[i]))){this._fitRO?.disconnect(),this._fitRO=new ResizeObserver(()=>this._fitStufa());for(let o of e)this._fitRO.observe(o);this._fitTargets=e}this._fitStufa()}async _loadStufa(){this._stufaLoading=!0;try{let e=this._config.stufa,t=typeof e=="object"&&e!==null?e:{},o={type:"stufa_pellet/info",...t.entry_id?{entry_id:t.entry_id}:{}},i=await this.hass.callWS(o);this._stufa=i&&i.entities&&i.sources?i:null}catch{this._stufa=null}finally{this._stufaLoadedAt=Date.now(),this._stufaLoading=!1}}_stufaPress(){let e=this._stufa?.sources.switch;if(!e)return;let t=this.hass.states[e]?.state==="on"?!0:this.hass.states[e]?.state==="off"?!1:null,o=it(t,!1);if(o.action==="none")return;let i=()=>void this.hass.callService("homeassistant",o.action==="on"?"turn_on":"turn_off",{entity_id:e});o.action==="on"?this._ask("Accendere la stufa?",["Chiude l'interruttore: la stufa a pellet si accende e parte la sua sequenza di accensione."],"Accendi",!1,i):this._ask("Spegnere la stufa?",["Apre l'interruttore: la stufa a pellet inizia lo spegnimento."],"Spegni",!0,i)}_openSchedule(){if(this._scheduleDlg)return;let e=this._config.schedule,t=document.createElement("impianto-card-dialog");t.hass=this.hass,t.tag="caldaia-schedule-card",t.label="Programmazione caldaia",t.wide=!0,t.config=typeof e=="object"&&e!==null?e:{},t.addEventListener("closed",()=>{this._scheduleDlg=void 0}),document.body.appendChild(t),this._scheduleDlg=t}_openStufa(){if(this._stufaDlg||!customElements.get("stufa-pellet-card"))return;let e=this._config.stufa,t=typeof e=="object"&&e!==null?e:{},o=document.createElement("impianto-card-dialog");o.hass=this.hass,o.tag="stufa-pellet-card",o.label="Stufa a pellet",o.config={...t.entry_id?{entry_id:t.entry_id}:{},...t.title?{title:t.title}:{}},o.addEventListener("closed",()=>{this._stufaDlg=void 0}),document.body.appendChild(o),this._stufaDlg=o}_stufaEmbedded(){if(!customElements.get("stufa-pellet-card"))return this._waited?this._missingBox("Stufa a pellet","stufa-pellet-card"):m;let e=this._config.stufa,t=typeof e=="object"&&e!==null?e:{},o=JSON.stringify(t)+this._config.layout;if(!this._stufaCard||this._stufaCardKey!==o){let i=document.createElement("stufa-pellet-card");i.setConfig({type:"custom:stufa-pellet-card",...this._config.layout==="split"?{compact:!0}:{},...t.entry_id?{entry_id:t.entry_id}:{},...t.title?{title:t.title}:{}}),this._stufaCard=i,this._stufaCardKey=o}return this._stufaCard.hass=this.hass,d`<div class=${this._config.layout==="split"&&this._wide&&this._sections.caldaia?"stufapanel fit":"stufapanel"}><div class="stufafull">${this._stufaCard}</div></div>`}_renderStufa(){if(this._config.stufa&&this._config.layout==="split")return this._stufaEmbedded();let e=this._stufa;if(!this._config.stufa||!e)return m;let t=e.entities.stato?this.hass.states[e.entities.stato]:void 0,o=$t(t?.state),i=t?.attributes??{},n=he(String(i.potenza??""))??he(this.hass.states[e.sources.power_sensor]?.state),s=i.da,l=s&&o!=="non_disponibile"?eo(Date.now()-Date.parse(s)):"",u=e.entities.modo?this.hass.states[e.entities.modo]?.state:void 0,p=e.sources.switch,g=p?this.hass.states[p]?.state:void 0,c=it(g==="on"?!0:g==="off"?!1:null,!1),h=c.action==="none"?"sbtn off":g==="on"?"sbtn stop":"sbtn";return d`
      <section class="stufa">
        <h3>${typeof this._config.stufa=="object"&&this._config.stufa.title||e.title||"Stufa a pellet"}</h3>
        <div class="mid">
          <div class="sumstate">
            <span class="statepill st-${o}">${Yt[o]}</span>
            <span class="since">${l}</span>
          </div>
          ${u&&at[u]?d`<div class="sumrow"><span class="tl">Modo</span><b>${at[u]}</b></div>`:m}
          <div class="sumrow"><span class="tl">Potenza</span><b>${n===null?"\u2013":`${R(n,n%1?1:0)} W`}</b></div>
        </div>
        ${p?d`<button class=${h} ?disabled=${c.action==="none"} @click=${()=>this._stufaPress()}>
              <span>${c.label}</span>${c.sub?d`<small>${c.sub}</small>`:m}
            </button>`:m}
        ${customElements.get("stufa-pellet-card")?d`<button class="more full" @click=${()=>this._openStufa()} aria-label="Apri la scheda completa della stufa">Scheda completa ▸</button>`:m}
      </section>
    `}render(){if(!this._config||!this.hass)return m;let e=this._effectiveSections(),t=e.termostato?this._renderThermostat():m,o=this._renderRooms(),i=e.stufa?this._renderStufa():m,n=this._config.layout==="split",s=!e.caldaia&&this._config.settings!==!1,l=d`${this._config.title||s?d`<div class="topbar">
          <div class="ctitle">${this._config.title??""}</div>
          ${s?d`<button class="gearbtn" title="Preferenze impianto" aria-label="Preferenze impianto" @click=${()=>this._openSettings()}>
                <ha-icon icon="mdi:cog-outline"></ha-icon>
              </button>`:m}
        </div>`:m}`;if(n){let c=[e.boiler?"minmax(0,1fr)":"",e.caldaia?"minmax(0,1.15fr)":"",e.stufa&&i!==m?"minmax(0,1fr)":""].filter(Boolean),h=c.length>0;return d`
        <ha-card>
          ${l}
          <div class="layout split" style=${h?`--cols: ${c.join(" ")}`:""}>
            ${e.boiler?d`<section class="boilerpanel">${this._renderBoiler()}</section>`:m}
            ${e.caldaia?this._renderStove():m}
            ${i}
            ${t===m&&o===m?m:d`<div class=${t!==m&&o!==m?"splitthermo two":"splitthermo"}>${t}${o}</div>`}
          </div>
        </ha-card>
      `}let u=d`${e.caldaia?i===m?this._renderStove():d`<div class="stoverow">${this._renderStove()}${i}</div>`:i}${t}${o}`,p=e.caldaia||i!==m||t!==m||o!==m,g=e.boiler&&p;return d`
      <ha-card>
        ${l}
        <div class=${g?"layout":"layout solo"}>${e.boiler?this._renderBoiler():m}${p?d`<div class="rightcol">${u}</div>`:m}</div>
      </ha-card>
    `}};M.styles=W`
    :host {
      display: block;
      container-type: inline-size;
    }
    ha-card {
      padding: 12px;
      color: var(--primary-text-color);
      position: relative;
    }
    /* opzione color: la tinta si mescola allo sfondo della scheda del tema (vale uguale su tema chiaro e scuro); i pannelli dentro hanno il loro sfondo e non cambiano */
    :host([tinted]) ha-card {
      background: color-mix(in srgb, var(--ir-tint) 30%, var(--ha-card-background, var(--card-background-color, #fff)));
      border: 1px solid color-mix(in srgb, var(--ir-tint) 55%, transparent);
    }
    /* layout split: la scheda della caldaia in versione compatta (tessere in una riga, contatori e richieste piu' stretti) */
    .layout.split .stove {
      padding: 10px 12px;
      border-radius: 20px;
    }
    .layout.split .stove h3 {
      font-size: 15px;
    }
    .layout.split .shead {
      margin: 0 0 6px;
    }
    .layout.split .tiles {
      grid-template-columns: repeat(4, 1fr);
      gap: 4px;
      margin-top: 6px;
    }
    .layout.split .tile {
      padding: 3px 7px;
      border-radius: 8px;
    }
    .layout.split .tile .tl {
      font-size: 10.5px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .layout.split .tile .tv {
      font-size: 14px;
    }
    .layout.split .counters {
      margin-top: 6px;
      padding: 3px 10px;
      display: flex;
      align-items: baseline;
      gap: 10px;
    }
    .layout.split .counters > div {
      font-size: 13px;
      gap: 2px 14px;
    }
    .layout.split .chips {
      margin-top: 6px;
      gap: 6px;
    }
    .layout.split .chip {
      flex-direction: row;
      justify-content: center;
      gap: 6px;
      padding: 2px 4px;
      border-radius: 14px;
    }
    .layout.split .chip b {
      font-size: 13px;
    }
    /* pulsanti nel titolo della scheda della caldaia: programmazione e preferenze */
    .hbtns {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: none;
    }
    .gearbtn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      min-height: 36px;
      margin: -10px 0;
      padding: 0;
      border-radius: 12px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--secondary-text-color);
      cursor: pointer;
    }
    .gearbtn ha-icon {
      --mdc-icon-size: 20px;
    }
    .gearbtn:hover {
      border-color: var(--primary-color, #03a9f4);
      color: var(--primary-text-color);
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ctitle {
      font-size: 20px;
      font-weight: 700;
      margin: 4px 4px 8px;
    }
    .topbar .gearbtn {
      margin: 0 0 4px auto;
    }
    .layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
      align-items: start;
    }
    @container (min-width: 900px) {
      .layout {
        grid-template-columns: 7fr 6fr;
      }
      .layout.solo {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    svg.boiler {
      width: 100%;
      height: auto;
      display: block;
      max-width: 700px;
      margin: 0 auto;
    }
    svg.narrow .s13 {
      font-size: 15px;
    }
    svg.narrow .s14 {
      font-size: 16px;
    }
    /* testi e forme dell'SVG, colori dal tema di Home Assistant */
    .t1 {
      fill: var(--primary-text-color);
    }
    .t2 {
      fill: var(--secondary-text-color);
    }
    .b {
      font-weight: 700;
    }
    .s13 {
      font-size: 13px;
    }
    .s14 {
      font-size: 14px;
    }
    .s15 {
      font-size: 15px;
    }
    .tv {
      font-size: 17px;
      font-weight: 600;
      fill: var(--secondary-text-color);
    }
    .outline {
      stroke: var(--divider-color);
      stroke-width: 3;
    }
    .card {
      fill: var(--secondary-background-color);
      stroke-width: 2;
    }
    .card.hi {
      stroke: #ef4444;
    }
    .card.lo {
      stroke: #3b82f6;
    }
    .card.sun {
      stroke: #22c55e;
    }
    .card.eta {
      stroke: var(--divider-color);
    }
    .btn {
      cursor: pointer;
      outline: none;
    }
    .btn text {
      fill: var(--text-primary-color, #fff);
    }
    .btn.info .infobg {
      fill: var(--secondary-background-color);
      stroke: var(--divider-color);
      stroke-width: 2;
    }
    .btn.info:hover .infobg {
      stroke: var(--primary-color);
    }
    .btn.info text {
      fill: var(--primary-text-color);
    }
    .btn.info .infoc {
      fill: none;
      stroke: var(--primary-color);
      stroke-width: 2;
    }
    .btn.info text:nth-of-type(1) {
      fill: var(--primary-color);
    }
    .probe {
      fill: var(--card-background-color);
      stroke: var(--primary-text-color);
      stroke-width: 3;
    }
    .trend {
      font-size: 0.8em;
    }
    .trend.flat {
      fill: var(--primary-text-color);
      font-size: 1.25em;
      font-weight: 800;
    }
    .lead {
      stroke: var(--secondary-text-color);
      stroke-width: 2;
    }
    .pipe {
      fill: none;
      stroke-width: 10;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .pipe.thin {
      stroke-width: 8;
    }
    /* acqua che scorre dentro la serpentina: tratteggio chiaro che si muove */
    .panelbody {
      stroke-width: 3;
    }
    .panelgrid line {
      stroke: #ffffff;
      stroke-opacity: 0.5;
      stroke-width: 1.5;
    }
    .panelleg {
      stroke: #64748b;
      stroke-width: 4;
      stroke-linecap: round;
    }
    .clesstint { mix-blend-mode: color; opacity: 0.85; }
    .clessflow { fill: none; stroke: #ffffff; stroke-opacity: 0.85; stroke-width: 7; stroke-linecap: round; stroke-dasharray: 14 30; animation: clessflow 1s linear infinite; }
    @keyframes clessflow { to { stroke-dashoffset: -44; } }
    .cutpipe { fill: var(--card-background-color, #fff); stroke-width: 2.6; }
    .plate { fill: #64748b; }
    .radbody { fill: var(--secondary-background-color, #e5e5e5); stroke: var(--secondary-text-color, #727272); stroke-width: 2; }
    .radfin { stroke: var(--secondary-text-color, #727272); stroke-width: 2; opacity: 0.6; }
    .stub { fill: #334155; stroke: #64748b; stroke-width: 1.5; }
    .tube { fill: none; stroke: #94a3b8; stroke-width: 3; }
    .tubefill { fill: rgba(255, 255, 255, 0.2); }
    .inpipe { fill: none; stroke-width: 4; stroke-linecap: round; }
    .inpipe.hot { stroke: #ef4444; }
    .inpipe.cold { stroke: #3b82f6; }
    .coilflow {
      fill: none;
      stroke: #ffffff;
      stroke-opacity: 0.9;
      stroke-width: 2.5;
      stroke-linecap: round;
      stroke-dasharray: 5 11;
      animation: coilflow 0.8s linear infinite;
    }
    @keyframes coilflow {
      to {
        stroke-dashoffset: -16;
      }
    }
    .pumpring {
      fill: rgba(100, 116, 139, 0.12);
      stroke: #64748b;
      stroke-width: 1.4;
    }
    .pumprotor path {
      fill: none;
      stroke: #64748b;
      stroke-width: 1.6;
      stroke-linecap: round;
    }
    .pumphub {
      fill: #64748b;
    }
    .pump.on .pumpring {
      fill: rgba(34, 197, 94, 0.16);
      stroke: #22c55e;
    }
    .pump.on .pumprotor path {
      stroke: #22c55e;
    }
    .pump.on .pumphub {
      fill: #22c55e;
    }
    .pump.on .pumprotor {
      transform-origin: 0 0;
      animation: pumpspin 0.9s linear infinite;
    }
    @keyframes pumpspin {
      to {
        transform: rotate(360deg);
      }
    }
    .pumplab {
      fill: #64748b;
    }
    .pumplab.on {
      fill: #86efac;
    }
    @media (prefers-reduced-motion: reduce) {
      .coilflow,
      .pump.on .pumprotor {
        animation: none;
      }
    }
    .pipe.hot {
      stroke: #dc2626;
    }
    .pipe.cold {
      stroke: #2563eb;
    }
    /* pannello caldaia */
    .stove {
      background: var(--secondary-background-color);
      border-radius: 20px;
      padding: 14px;
      border: 1px solid var(--divider-color);
      /* le regole di larghezza (tessere su due colonne) guardano la scheda della caldaia, non l'intera scheda */
      container-type: inline-size;
    }
    .stove h3 {
      margin: 0;
      font-size: 17px;
    }
    .shead {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin: 0 0 12px;
    }
    .shead:has(.hbtns) {
      justify-content: space-between;
    }
    /* pulsante alto 36 px senza alzare la riga del titolo */
    .progbtn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex: none;
      min-height: 36px;
      margin: -10px 0;
      padding: 4px 12px;
      border-radius: 12px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .progbtn ha-icon {
      --mdc-icon-size: 18px;
      color: var(--primary-color, #03a9f4);
    }
    .progbtn:hover {
      border-color: var(--primary-color, #03a9f4);
    }
    .top {
      display: grid;
      grid-template-columns: minmax(120px, 1fr) minmax(150px, 1fr);
      gap: 12px;
    }
    .stoveimg {
      width: 100%;
      max-width: 200px;
      height: auto;
      justify-self: center;
    }
    .flicker {
      transform-origin: 90px 168px;
    }
    .stoveimg.work .flicker,
    .stoveimg.start .flicker {
      animation: flicker 1.6s ease-in-out infinite;
    }
    @keyframes flicker {
      0%,
      100% {
        transform: scale(1, 1);
      }
      50% {
        transform: scale(1.03, 1.06);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .stoveimg .flicker {
        animation: none !important;
      }
    }
    .statecard {
      display: flex;
      flex-direction: column;
      gap: 4px;
      align-items: center;
      justify-content: center;
      background: var(--card-background-color);
      border-radius: 16px;
      padding: 12px;
      text-align: center;
    }
    .tl {
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .statepill {
      font-weight: 700;
      font-size: 20px;
      border-radius: 20px;
      padding: 4px 18px;
      margin-bottom: 8px;
      background: var(--divider-color);
    }
    .statepill.work {
      background: color-mix(in srgb, #22c55e 28%, transparent);
      color: #22c55e;
    }
    .statepill.start {
      background: color-mix(in srgb, #f59e0b 28%, transparent);
      color: #f59e0b;
    }
    .statepill.standby {
      background: color-mix(in srgb, #ef4444 28%, transparent);
      color: #ef4444;
    }
    .pelletpill {
      font-weight: 700;
      font-size: 15px;
      border-radius: 14px;
      padding: 2px 14px;
      background: var(--divider-color);
    }
    .pelletpill.ok {
      background: color-mix(in srgb, #22c55e 25%, transparent);
      color: #22c55e;
    }
    .pelletpill.riserva {
      background: color-mix(in srgb, #f59e0b 28%, transparent);
      color: #f59e0b;
    }
    .pelletpill.vuoto {
      background: color-mix(in srgb, #ef4444 28%, transparent);
      color: #ef4444;
    }
    .pelletpill.aperto {
      background: color-mix(in srgb, #3b82f6 28%, transparent);
      color: #3b82f6;
    }
    .water {
      font-size: 32px;
      font-weight: 700;
      margin-bottom: 8px;
    }
    .water small {
      font-size: 16px;
    }
    .since {
      font-weight: 600;
    }
    .legendbar {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-top: 12px;
      padding: 8px;
      background: var(--card-background-color);
      border-radius: 12px;
      font-size: 12px;
    }
    .legendbar > div {
      display: grid;
      grid-template-columns: 30px 1fr;
      grid-template-rows: auto auto;
      column-gap: 6px;
      align-items: center;
    }
    .legendbar .lg,
    .legendbar .dot {
      grid-row: 1 / span 2;
      width: 28px;
      height: 28px;
    }
    .legendbar .dot {
      border-radius: 50%;
      background: var(--divider-color);
      border: 2px solid var(--secondary-text-color);
      box-sizing: border-box;
    }
    .legendbar small {
      color: var(--secondary-text-color);
      font-size: 11px;
    }
    .legendbar .amber {
      color: #f59e0b;
    }
    .legendbar .red {
      color: #ef4444;
    }
    .rightcol {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    /* prova: layout "split": boiler, caldaia e stufa in tre schede alte uguali, termostato in una striscia sotto */
    .layout.split {
      grid-template-columns: 1fr;
    }
    .boilerpanel {
      background: var(--secondary-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 20px;
      padding: 8px 6px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-width: 0;
    }
    .splitthermo {
      min-width: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 12px;
    }
    .roomsbox {
      min-width: 0;
    }
    .missingbox {
      background: var(--secondary-background-color);
      border: 1px dashed var(--divider-color);
      border-radius: 20px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      align-items: flex-start;
      justify-content: center;
      font-size: 14px;
      color: var(--secondary-text-color);
      min-width: 0;
    }
    .missingbox b {
      color: var(--primary-text-color);
      font-size: 15px;
    }
    .missingbox .missingdiag {
      font-size: 12px;
      font-family: monospace;
      word-break: break-word;
    }
    .missingbox button {
      min-height: 44px;
      border-radius: 22px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      padding: 0 18px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    /* scheda completa della stufa: stesso sfondo, bordo e angoli delle altre schede; le tessere prendono il colore delle tessere della caldaia */
    .stufapanel {
      background: var(--secondary-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 20px;
      overflow: hidden;
      min-width: 0;
    }
    .stufapanel.fit {
      position: relative;
    }
    /* a schede larghe la scheda della stufa non allunga la riga: sta nel pannello, scalata se serve (--fit) */
    .stufapanel.fit .stufafull {
      position: absolute;
      top: 0;
      left: 0;
      width: calc(100% / var(--fit, 1));
      height: calc(100% / var(--fit, 1));
      transform: scale(var(--fit, 1));
      transform-origin: top left;
    }
    .stufafull {
      min-width: 0;
      --ha-card-background: transparent;
      --ha-card-box-shadow: none;
      --ha-card-border-width: 0px;
      --secondary-background-color: var(--card-background-color);
    }
    @container (min-width: 1150px) {
      .layout.split {
        grid-template-columns: var(--cols, minmax(0, 1fr) minmax(0, 1.15fr) minmax(0, 1fr));
        align-items: stretch;
      }
      .layout.split > .splitthermo {
        grid-column: 1 / -1;
      }
      /* con le stanze il termostato sta su meta' riga e la scheda delle stanze sull'altra meta' */
      .layout.split > .splitthermo.two {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        align-items: stretch;
      }
      .layout.split svg.boiler {
        margin: 0 auto;
      }
      .layout.split svg.boiler .tv {
        font-size: 19px;
      }
    }
    /* le coppie etichetta/valore dello stato: nel layout normale restano figli diretti della griglia */
    .scp {
      display: contents;
    }
    /* figura Polygon del layout split */
    .top.figure {
      display: block;
    }
    .polyfig {
      display: block;
      width: 100%;
      max-width: 520px;
      margin: 0 auto;
      height: auto;
    }
    .polyfig .cabinet {
      cursor: pointer;
      outline: none;
    }
    .polyfig .chartbtn {
      cursor: pointer;
    }
    .polyfig .chartbtn rect {
      fill: #334155;
      stroke: #64748b;
      stroke-width: 1;
    }
    .polyfig .chartbtn polyline {
      stroke: #fbbf24;
    }
    .polyfig .chartbtn text {
      fill: #e2e8f0;
    }
    .polyfig .chartbtn:hover rect,
    .polyfig .chartbtn:focus-visible rect {
      fill: #475569;
      stroke: #fbbf24;
    }
    .polyfig .cabinet:hover > rect:first-child,
    .polyfig .cabinet:focus-visible > rect:first-child {
      stroke: var(--primary-color, #03a9f4);
    }
    .polyfig .flicker {
      transform-origin: 272px 156px;
    }
    .polyfig.work .flicker,
    .polyfig.start .flicker {
      animation: flicker 1.6s ease-in-out infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      .polyfig .flicker {
        animation: none !important;
      }
    }
    .sp {
      fill: rgba(148, 163, 184, 0.28);
    }
    .sp.work {
      fill: rgba(34, 197, 94, 0.28);
    }
    .sp.start,
    .sp.wait {
      fill: rgba(245, 158, 11, 0.3);
    }
    .sp.stopping {
      fill: rgba(96, 165, 250, 0.3);
    }
    .spt {
      fill: #cbd5e1;
    }
    .spt.work {
      fill: #4ade80;
    }
    .spt.start,
    .spt.wait {
      fill: #fbbf24;
    }
    .spt.stopping {
      fill: #93c5fd;
    }
    /* prova: sintesi della stufa a pellet a destra della scheda della caldaia (sotto 1150 px una sopra l'altra) */
    .stoverow {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    @container (min-width: 1150px) {
      .stoverow {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 164px;
        align-items: stretch;
      }
    }
    .stufa {
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: var(--secondary-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 20px;
      padding: 14px;
    }
    .stufa h3 {
      margin: 0;
      text-align: center;
      font-size: 17px;
    }
    .sumstate {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .statepill.st-spenta {
      background: rgba(107, 114, 128, 0.25);
    }
    .statepill.st-accensione {
      background: rgba(245, 158, 11, 0.25);
      color: #f59e0b;
    }
    .statepill.st-accesa {
      background: rgba(239, 68, 68, 0.22);
      color: #ef4444;
    }
    .statepill.st-spegnimento {
      background: rgba(96, 165, 250, 0.25);
      color: #60a5fa;
    }
    .statepill.st-non_disponibile {
      background: rgba(220, 38, 38, 0.2);
      color: #dc2626;
    }
    .sumrow {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .stufa .statepill {
      white-space: nowrap;
      font-size: 15px;
      padding: 3px 12px;
    }
    .stufa .mid {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 10px;
    }
    @container (min-width: 1150px) {
      .stufa .sumrow {
        flex-direction: column;
        gap: 0;
        text-align: center;
      }
      .stufa .sumrow b {
        font-size: 15px;
      }
    }
    .sbtn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-height: 52px;
      padding: 8px 12px;
      border: none;
      border-radius: 14px;
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      font: inherit;
      font-size: 17px;
      font-weight: 700;
      cursor: pointer;
    }
    .sbtn small {
      font-size: 12.5px;
      font-weight: 400;
      opacity: 0.9;
    }
    .sbtn.stop {
      background: #ef4444;
    }
    .sbtn.armed {
      background: #f59e0b;
    }
    .sbtn.off,
    .sbtn:disabled {
      background: var(--secondary-background-color);
      color: var(--secondary-text-color);
      border: 1px solid var(--divider-color);
      cursor: default;
    }
    .more.full {
      width: 100%;
      min-height: 44px;
    }
    .more {
      white-space: nowrap;
    }
    .restorebtn {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 40px;
      padding: 0 14px;
      border: 0;
      border-radius: 10px;
      background: #ef4444;
      color: #fff;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .restorebtn ha-icon {
      --mdc-icon-size: 20px;
    }
    .ashbar {
      display: flex;
      gap: 10px;
      align-items: center;
      margin-top: 8px;
      padding: 6px 12px;
      border-radius: 10px;
      background: rgba(245, 158, 11, 0.16);
      color: var(--primary-text-color);
      font-size: 14px;
    }
    .ashbar.due {
      background: rgba(245, 158, 11, 0.3);
      font-weight: 600;
    }
    .ashbar ha-icon {
      --mdc-icon-size: 22px;
      color: #f59e0b;
    }
    .ashbtn {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 40px;
      padding: 0 14px;
      border: 0;
      border-radius: 10px;
      background: #f59e0b;
      color: #fff;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .ashbtn ha-icon {
      --mdc-icon-size: 20px;
    }
    .alarmbar {
      display: flex;
      gap: 10px;
      align-items: center;
      margin-top: 8px;
      padding: 6px 12px;
      border-radius: 10px;
      background: rgba(239, 68, 68, 0.16);
      color: #ef4444;
      font-size: 14px;
    }
    .more {
      margin-left: auto;
      min-height: 36px;
      padding: 4px 12px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font-size: 13px;
      cursor: pointer;
    }
    .counters {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .tiles {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-top: 12px;
    }
    /* scheda della caldaia stretta: le quattro tessere restano in una riga, con carattere piu' piccolo */
    @container (max-width: 520px) {
      .tiles {
        gap: 6px;
      }
      .tile {
        padding: 6px 8px;
      }
      .tile .tl {
        font-size: 10.5px;
      }
      .tile .tv {
        font-size: 15px;
      }
    }
    .tile {
      background: var(--card-background-color);
      border-radius: 10px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .tilebtn {
      font: inherit;
      color: inherit;
      text-align: left;
      border: none;
      cursor: pointer;
    }
    .tsub {
      font-size: 11px;
      color: #f59e0b;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tv {
      font-size: 18px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .counters {
      margin-top: 12px;
      padding: 8px 12px;
      border-radius: 10px;
      background: color-mix(in srgb, #f59e0b 14%, transparent);
    }
    .counters > div {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 18px;
      font-size: 15px;
    }
    .chips {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-top: 12px;
    }
    .chip {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 6px 4px;
      border-radius: 18px;
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      font-size: 11px;
      color: var(--secondary-text-color);
      text-align: center;
    }
    .chip b {
      font-size: 14px;
      color: var(--primary-text-color);
    }
    .chip.yes {
      border-color: #22c55e;
    }
    .chip.yes b {
      color: #22c55e;
    }
    .look {
      display: none;
    }
  `,b([P({attribute:!1})],M.prototype,"hass",2),b([w()],M.prototype,"_config",2),b([w()],M.prototype,"_narrow",2),b([w()],M.prototype,"_wide",2),b([w()],M.prototype,"_sections",2),b([w()],M.prototype,"_stufa",2),b([w()],M.prototype,"_waited",2),b([w()],M.prototype,"_loadInfo",2),b([w()],M.prototype,"_trendPts",2),b([w()],M.prototype,"_pelletRolling",2);export{le as DEFAULT_ENTITIES,M as ImpiantoOverviewCard};
