import{i as D}from"./chunk-JI4AZRJ3.js";import{a as A}from"./chunk-JXJE7AHN.js";import{a as T,b as $}from"./chunk-OV7G7NEI.js";import{a as O,d as s,g as u,i as I}from"./chunk-XC6FRBCH.js";import{a as y}from"./chunk-LO2NM3CE.js";var N=[{id:"soggiorno",name:"Soggiorno",temperature:"sensor.sensore_soggiorno_temperature",humidity:"sensor.sensore_soggiorno_humidity"},{id:"cucina",name:"Cucina",temperature:"sensor.sensore_cucina_temperature",humidity:"sensor.sensore_cucina_humidity"},{id:"matrimoniale",name:"Camera matrimoniale",short:"Matrimon.",temperature:"sensor.sensore_camera_matrimoniale_temperature",humidity:"sensor.sensore_camera_matrimoniale_humidity"},{id:"matilde",name:"Camera Matilde",short:"Matilde",temperature:"sensor.sensore_camera_matilde_temperature",humidity:"sensor.sensore_camera_matilde_humidity"},{id:"camilla",name:"Camera Camilla",short:"Camilla",temperature:"sensor.sensore_camera_camilla_temperature",humidity:"sensor.sensore_camera_camilla_humidity"},{id:"bagno_blu",name:"Bagno Blu",temperature:"sensor.sensore_bagno_blu_temperature",humidity:"sensor.sensore_bagno_blu_humidity"},{id:"bagno_verde",name:"Bagno Verde",temperature:"sensor.sensore_bagno_verde_temperature",humidity:"sensor.sensore_bagno_verde_humidity"}],q=22,G=19,X=60,W=70,K=40,z=16,k=24,w={warm:"#fb923c",ok:"#4ade80",cool:"#60a5fa"};function m(t){if(t==null||t===""||t==="unknown"||t==="unavailable")return null;let o=Number(String(t).replace(",","."));return Number.isFinite(o)?o:null}function E(t){return t>=q?"warm":t<G?"cool":"ok"}function H(t){return t>=W?"bad":t>=X?"amber":t<K?"dry":"ok"}function C(t,o=z,e=k){return e<=o?0:Math.max(0,Math.min(1,(t-o)/(e-o)))}function Y(t){let o=Array.isArray(t)?t:[t];return[...new Set(o.filter(e=>typeof e=="string").map(e=>e.trim()).filter(Boolean))]}function J(t){let o=t.map(m).filter(e=>e!==null);return o.length?Math.max(0,Math.min(100,o.reduce((e,n)=>e+n,0)/o.length)):null}function j(t,o){return t.map(e=>({room:e,t:m(o(e.temperature)),h:m(o(e.humidity)),...e.valve?.length?{v:J(e.valve.map(o))}:{}}))}function L(t,o){return o(t.temperature)||o(t.humidity)}function V(t){let o=t.filter(a=>a.t!==null),e=t.filter(a=>a.h!==null),n=o.length?o.reduce((a,d)=>d.t>a.t?d:a):null,i=o.length?o.reduce((a,d)=>d.t<a.t?d:a):null,r=e.filter(a=>a.h>=W).sort((a,d)=>d.h-a.h),l=a=>a.length?a.reduce((d,p)=>d+p,0)/a.length:null;return{warmest:n,coolest:i,humid:r,avgT:l(o.map(a=>a.t)),avgH:l(e.map(a=>a.h))}}function h(t,o=1){return t===null?"\u2013":t.toFixed(o).replace(".",",")}function b(t){return t.short??t.name}function P(t){if(!Array.isArray(t))return N;let o=[];return t.forEach((e,n)=>{if(!e||typeof e!="object")return;let i=e,r=typeof i.name=="string"?i.name.trim():"",l=typeof i.temperature=="string"?i.temperature.trim():"",a=typeof i.humidity=="string"?i.humidity.trim():"";if(!r||!l&&!a)return;let d=typeof i.id=="string"&&i.id.trim()?i.id.trim():`stanza${n+1}`,p=Y(i.valve);o.push({id:d,name:r,...typeof i.short=="string"&&i.short.trim()?{short:i.short.trim()}:{},temperature:l,humidity:a,...p.length?{valve:p}:{}})}),o.length?o:N}function g(t,o){let e=Math.max(0,Math.floor((o-Date.parse(t))/6e4));return Number.isFinite(e)?e<60?`${e} min`:e<2880?e>=600||e%60===0?`${Math.floor(e/60)} h`:`${Math.floor(e/60)} h ${e%60} min`:`${Math.floor(e/1440)} giorni`:""}function v(t){let o=t.replace(/^(porta[ -]?finestra|finestra|finestre)\s+(del |della |di |in )?/i,"").trim();return o?o[0].toUpperCase()+o.slice(1):t}function F(t,o){let e=t.filter(n=>n.da_chiudere);return e.length?`${e.length===1?"Chiudi la finestra":"Chiudi le finestre"}: ${e.map(n=>`${v(n.nome)} (aperta da ${g(n.da,o)})`).join(", ")}`:null}function B(t){let o=t?.attributes?.finestre_aperte;return Array.isArray(o)?o.filter(e=>e&&typeof e.entity=="string"&&typeof e.da=="string"):[]}function R(t){return t==="home"?"in casa":t===void 0||t==="unknown"||t==="unavailable"?"posizione sconosciuta":t==="not_home"?"fuori":`fuori, ${t}`}function te(t,o,e){if(t.manca)return"Non esiste pi\xF9 in Home Assistant: toglila.";let n=R(o?.state),i=t.wifi?R(t.dove??void 0):n,r=i===n,l=r&&o?.last_changed?` da ${g(o.last_changed,e)}`:"",a=t.wifi?` \xB7 Wi-Fi ${t.wifi.collegato?"collegato":"staccato"} da ${g(t.wifi.da,e)}`:"";return`${i}${l}${a}${r?"":` \xB7 l'app dice: ${n}`}${t.fonte?` \xB7 ${t.fonte}`:" \xB7 nessun telefono collegato"}`}function ne(t,o){let e=Object.entries(t.settings.wifi??{}).filter(([n])=>n!==o&&t.settings.people.includes(n)).map(([,n])=>n);return(t.router??[]).filter(n=>!e.includes(n.entity)||n.entity===t.settings.wifi?.[o]).map(n=>({entity:n.entity,label:n.manca?`${n.nome} (non esiste pi\xF9)`:n.rete?`${n.nome} \xB7 ${n.rete}`:n.nome}))}function oe(t,o,e){let n=Object.fromEntries(Object.entries(t??{}).filter(([i,r])=>i!==o&&r!==e));return e?{...n,[o]:e}:n}function ie(t,o){if(!t.fermo||!t.visto)return null;let e=`non si aggiorna da ${g(t.visto,o)}`;return t.fermo==="solo"?`La casa conta come occupata solo per ${t.nome}, ma il suo telefono ${e}.`:`Il telefono di ${t.nome} ${e}.`}function re(t,o){let e=t.persone.filter(r=>!r.manca&&t.settings.people.includes(r.entity));if(!e.length)return"Nessuna persona scelta: la casa conta sempre come occupata";if(t.vuota)return"Casa vuota";if(t.ospiti)return"Ospiti in casa";let n=r=>r.wifi?r.dove??void 0:o[r.entity]?.state,i=e.filter(r=>n(r)==="home").map(r=>r.nome);return i.length?i.length===e.length&&e.length>1?"In casa: tutti":`In casa: ${i.join(", ")}`:e.some(r=>R(n(r))==="posizione sconosciuta")?"Non si sa dov'\xE8 qualcuno: conta come occupata":"Tutti fuori, fra poco conta come vuota"}function ae(t){return t.settings.windows.length?t.aperte.length?`${t.aperte.length===1?"Aperta":"Aperte"}: ${t.aperte.map(o=>v(o.nome)).join(", ")}`:`${t.settings.windows.length} finestre, tutte chiuse`:"Nessuna finestra scelta"}function se(t){let o=t.persone.filter(e=>t.settings.alert_people.includes(e.entity)).map(e=>e.nome);return o.length?!t.settings.alert_windows&&!t.settings.alert_faults&&!t.settings.alert_phones?"Tutti spenti":`A ${o.join(", ")}`:"Nessuno li riceve"}function le(t,o,e,n,i){let r=o>0?Math.floor(t/e)*e+e:Math.ceil(t/e)*e-e;return Math.min(i,Math.max(n,r))}function de(t){return Object.entries(t.collegati??{}).filter(([,o])=>!o).map(([o])=>o)}function ce(t,o){return t.includes(o)?t.filter(e=>e!==o):[...t,o]}function ue(t,o){return t.some(e=>e.entity===o.entity)?t.filter(e=>e.entity!==o.entity):[...t,{entity:o.entity,room:o.stanza}]}var U=60,Q=.2,Z={bad:"#f87171",amber:"#fbbf24",ok:"#4ade80",dry:"#60a5fa"},f=class extends I{constructor(){super(...arguments);this._config={};this._trendPts={};this._trendLoadedAt=0;this._modeId="";this._modeSought=0;this._winId="";this._winSought=0}connectedCallback(){super.connectedCallback(),this._trendTimer=window.setInterval(()=>void this._loadTrends(),5*6e4)}disconnectedCallback(){super.disconnectedCallback(),this._trendTimer&&window.clearInterval(this._trendTimer),this._trendTimer=void 0}updated(e){e.has("hass")&&this.hass&&this._trendLoadedAt===0&&this._loadTrends()}async _loadTrends(){if(!this.hass)return;this._trendLoadedAt=Date.now();let e=[...new Set(this._rooms.map(i=>i.temperature))].filter(i=>!!i&&this.hass.states[i]!==void 0);if(!e.length)return;let n=Date.now();try{let r=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(n-(U+10)*6e4).toISOString(),end_time:new Date(n).toISOString(),entity_ids:e,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0}),l={};for(let a of e)l[a]=A(r[a]);this._trendPts=l}catch{}}_trendMark(e){let n=D(this._trendPts[e.room.temperature]??[],Date.now(),e.t,U,Q);return n?n==="flat"?s`<span class="trend flat" title="stabile nell'ultima ora">=</span>`:s`<span class="trend" style="color:${n==="up"?"#ef4444":"#3b82f6"}" title=${n==="up"?"sale nell'ultima ora":"scende nell'ultima ora"}>${n==="up"?"\u25B2":"\u25BC"}</span>`:u}setConfig(e){this._config={...e}}getCardSize(){return 5}get _rooms(){return P(this._config.rooms)}_values(){if(!this.hass)return null;let e=this._rooms,n=i=>!!i&&this.hass.states[i]!==void 0;return e.some(i=>L(i,n))?j(e,i=>this.hass.states[i]?.state):null}_target(){let e=this._config.target_entity??"climate.termostato",n=this._modeSensor();if(n){let i=m(String(n.attributes?.obiettivo??""));if(i!==null)return i}return m(String(this.hass?.states[e]?.attributes?.temperature??""))}_modeSensor(){let e=this.hass?.states??{};!this._modeId&&Date.now()-this._modeSought>3e4&&(this._modeSought=Date.now(),this._modeId=Object.keys(e).find(i=>i.startsWith("sensor.")&&e[i].attributes?.regola_col_sensore!==void 0)??"");let n=this._modeId?e[this._modeId]:void 0;return n&&n.attributes?.regola_col_sensore===!0?n:void 0}_windows(){let e=this.hass?.states??{};return(!this._winId||!e[this._winId])&&Date.now()-this._winSought>3e4&&(this._winSought=Date.now(),this._winId=Object.keys(e).find(n=>n.startsWith("binary_sensor.")&&Array.isArray(e[n].attributes?.finestre_aperte))??""),B(this._winId?e[this._winId]:void 0)}_windowMark(e){if(!e.length)return u;let n=e.some(r=>r.da_chiudere),i=e.map(r=>`${v(r.nome)}: finestra aperta da ${g(r.da,Date.now())}`).join(", ");return s`<span class=${n?"win late":"win"} title=${i} role="img" aria-label=${i}><ha-icon icon="mdi:window-open"></ha-icon></span>`}_open(e){if(this._dialog)return;let n=document.createElement("impianto-charts-dialog");n.hass=this.hass,n.entities={stove_state:this._config.stove_state??"sensor.casale_stato"},n.rooms=this._rooms,n.focusRoom=e,n.addEventListener("closed",()=>{this._dialog=void 0}),document.body.appendChild(n),this._dialog=n}_valve(e){if(e.v===void 0)return s`<div class="valve none"></div>`;let n=e.v!==null&&e.v>=.5;return s`<div class=${n?"valve open":"valve"}><ha-icon icon=${e.v===null||n?"mdi:radiator":"mdi:radiator-disabled"}></ha-icon><span>${e.v===null?"\u2013":s`${Math.round(e.v)}<span class="pc"> %</span>`}</span></div>`}_column(e,n,i){let r=e.t===null&&e.h===null,l=e.t===null?"var(--secondary-text-color)":w[E(e.t)],a=e.t===null?.04:Math.max(.1,C(e.t)),d=e.h===null?"var(--secondary-text-color)":Z[H(e.h)],p=e.v===void 0?"":e.v===null?", valvola sconosciuta":e.v<.5?", valvola chiusa":`, valvola aperta al ${Math.round(e.v)} %`,_=r?`${e.room.name}: sensore non disponibile`:`${e.room.name}: ${h(e.t)} \xB0C, umidit\xE0 ${e.h===null?"\u2013":`${Math.round(e.h)} %`}${p}`;return s`
      <div class=${r?"col off":"col"} role=${r?"presentation":"button"} tabindex=${r?"-1":"0"} title=${_}
        @click=${()=>!r&&this._open(e.room.id)}
        @keydown=${x=>!r&&(x.key==="Enter"||x.key===" ")&&this._open(e.room.id)}>
        <div class="plot">
          <div class="bar" style="height:${(a*100).toFixed(1)}%;background:${r?"var(--divider-color)":l}">
            ${r?u:this._trendMark(e)}
            <span>${h(e.t)}</span>
            ${this._windowMark(n)}
          </div>
        </div>
        <div class="hum" style="color:${d}">${i&&e.h!==null?s`<ha-icon icon="mdi:water"></ha-icon>`:u}<span>${e.h===null?"\u2013":`${Math.round(e.h)} %`}</span></div>
        ${i?this._valve(e):u}
        <div class="nm">${b(e.room)}</div>
      </div>
    `}render(){let e=this._values();if(!e)return u;let n=V(e),i=this._target(),r=this._config.embedded===!0,l=this._windows(),a=e.some(c=>c.v!==void 0),d=new Set(e.map(c=>c.room.temperature)),p=l.filter(c=>!c.da_chiudere&&!d.has(c.stanza)),_=F(l,Date.now()),x=i===null||i<z||i>k?null:C(i),M=s`
      <div class="rooms ${a?"valves":""} ${e.length>8?"many":""}">
        <div class="head">
          <h3>${this._config.title??"Stanze"}</h3>
          <div class="sum">
          ${n.warmest?s`<div class="chip">Calda: <b style="color:${w.warm}">${b(n.warmest.room)} ${h(n.warmest.t)} °C</b></div>`:u}
          ${n.coolest&&n.coolest!==n.warmest?s`<div class="chip">Fredda: <b style="color:${w.cool}">${b(n.coolest.room)} ${h(n.coolest.t)} °C</b></div>`:u}
          ${n.humid.map(c=>s`<div class="chip bad">Umidità: <b>${b(c.room)} ${Math.round(c.h)} %</b></div>`)}
          ${p.map(c=>s`<div class="chip">Aperta: <b>${v(c.nome)}</b></div>`)}
          </div>
        </div>
        ${_?s`<div class="close" role="alert"><ha-icon icon="mdi:window-open"></ha-icon><span>${_}</span></div>`:u}
        <div class="area" style="--n:${e.length}">
          ${x===null?u:s`<div class="tline" style="bottom:calc(var(--below) + (100% - var(--below)) * ${x.toFixed(4)})"><span>obiettivo ${h(i)}</span></div>`}
          ${e.map(c=>this._column(c,l.filter(S=>S.stanza&&S.stanza===c.room.temperature),a))}
        </div>
      </div>
    `;return r?s`<div class="embed">${M}</div>`:s`<ha-card>${M}</ha-card>`}};f.styles=O`
    :host {
      display: block;
      container-type: inline-size;
    }
    ha-card {
      overflow: hidden;
    }
    .embed {
      background: var(--secondary-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 20px;
      height: 100%;
      box-sizing: border-box;
    }
    .rooms {
      padding: 10px 14px 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      height: 100%;
      box-sizing: border-box;
      /* spazio sotto le colonne: umidità (6 + 20) e nome su due righe (3 + 27) */
      --below: 56px;
    }
    /* una riga in più per l'apertura delle valvole (3 + 20) */
    .rooms.valves {
      --below: 79px;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px 10px;
      min-width: 0;
    }
    h3 {
      flex: none;
    }
    h3 {
      margin: 0;
      font-size: 17px;
      font-weight: 700;
      color: var(--primary-text-color);
    }
    .sum {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 4px 6px;
    }
    .chip {
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 12px;
      padding: 2px 9px;
      font-size: 11.5px;
      white-space: nowrap;
      color: var(--primary-text-color);
    }
    .chip.bad {
      background: rgba(248, 113, 113, 0.14);
      border-color: rgba(248, 113, 113, 0.55);
    }
    /* finestra aperta da troppo: una riga sola sopra le colonne */
    .close {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 5px 10px;
      border-radius: 10px;
      background: rgba(251, 146, 60, 0.18);
      border: 1px solid rgba(251, 146, 60, 0.6);
      font-size: 13px;
      font-weight: 600;
      line-height: 1.3;
      color: var(--primary-text-color);
    }
    .close ha-icon {
      flex: none;
      --mdc-icon-size: 18px;
      color: #fb923c;
    }
    /* finestra aperta: bollino sopra la colonna, accanto alla freccia (dentro coprirebbe il numero delle stanze fredde) */
    .win {
      position: absolute;
      bottom: calc(100% + 1px);
      right: -9px;
      width: 20px;
      height: 20px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: #e2e8f0;
      color: #1e293b;
      box-shadow: 0 0 0 2px var(--secondary-background-color);
      z-index: 2;
    }
    .win.late {
      background: #fb923c;
      color: #111;
    }
    .win ha-icon {
      --mdc-icon-size: 14px;
      display: flex;
    }
    .area {
      position: relative;
      display: grid;
      grid-template-columns: repeat(var(--n), minmax(0, 1fr));
      gap: 6px;
      flex: 1;
      min-height: 112px;
      /* spazio per la scritta «obiettivo» quando la linea è in cima */
      margin-top: 20px;
    }
    .col {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: 1fr;
      grid-auto-rows: auto;
      align-items: end;
      justify-items: center;
      cursor: pointer;
      outline: none;
      border-radius: 10px;
      min-width: 0;
    }
    .col.off {
      cursor: default;
      opacity: 0.7;
    }
    .col:focus-visible {
      box-shadow: 0 0 0 2px var(--primary-color);
    }
    .plot {
      width: 100%;
      height: 100%;
      min-height: 70px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
    }
    .bar {
      width: min(46px, 78%);
      border-radius: 8px 8px 4px 4px;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding-top: 6px;
      box-sizing: border-box;
      color: #111;
      font-weight: 700;
      font-size: 13px;
      /* anche la colonna più bassa contiene il suo numero */
      min-height: 26px;
      position: relative;
      z-index: 1;
    }
    /* freccia della tendenza appena sopra la colonna */
    .trend {
      position: absolute;
      bottom: 100%;
      left: 0;
      right: 0;
      margin-bottom: 2px;
      text-align: center;
      font-size: 13px;
      line-height: 15px;
      font-weight: 700;
    }
    .trend.flat {
      color: var(--secondary-text-color);
      font-size: 16px;
    }
    .hum,
    .valve {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2px;
    }
    .hum ha-icon,
    .valve ha-icon {
      flex: none;
      display: flex;
      --mdc-icon-size: 12px;
    }
    .valve {
      margin-top: 3px;
      height: 20px;
      font-size: 12.5px;
      font-weight: 700;
      line-height: 16px;
      white-space: nowrap;
      max-width: 100%;
      color: var(--secondary-text-color);
    }
    .valve ha-icon {
      --mdc-icon-size: 15px;
    }
    .valve.open {
      color: #fb923c;
    }
    .hum {
      margin-top: 6px;
      font-size: 12.5px;
      font-weight: 700;
      background: var(--card-background-color);
      border-radius: 10px;
      padding: 2px 9px;
      height: 20px;
      line-height: 16px;
      box-sizing: border-box;
      white-space: nowrap;
      max-width: 100%;
    }
    /* nome: sempre due righe di spazio (così le colonne restano allineate) e a capo anche dentro una parola lunga */
    .nm {
      margin: 3px -3px 0;
      width: calc(100% + 6px);
      height: 27px;
      font-size: 11.5px;
      line-height: 13.5px;
      text-align: center;
      color: var(--secondary-text-color);
      overflow-wrap: anywhere;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
    .tline {
      position: absolute;
      left: 0;
      right: 0;
      border-top: 2px dashed var(--secondary-text-color);
      opacity: 0.8;
      pointer-events: none;
      z-index: 0;
    }
    .tline span {
      position: absolute;
      right: 0;
      top: -19px;
      font-size: 11px;
      color: var(--secondary-text-color);
      background: var(--secondary-background-color);
      padding: 0 4px;
    }
    /* tante stanze in poco spazio: niente goccia e testi un po' più piccoli */
    @container (max-width: 760px) {
      .many .hum {
        padding: 2px 6px;
        font-size: 12px;
      }
      .many .hum ha-icon {
        display: none;
      }
      .many .valve {
        font-size: 11.5px;
        letter-spacing: -0.2px;
      }
      .many .valve ha-icon {
        --mdc-icon-size: 13px;
      }
      .many .nm {
        font-size: 10.5px;
      }
    }
    /* su schermi stretti (telefono) i testi si riducono per non spezzare i nomi */
    @container (max-width: 480px) {
      .rooms {
        padding: 12px 10px 8px;
        --below: 49px;
      }
      .rooms.valves {
        --below: 69px;
      }
      .valve {
        margin-top: 2px;
        height: 18px;
        font-size: 10.5px;
        letter-spacing: -0.3px;
      }
      .valve ha-icon {
        --mdc-icon-size: 12px;
      }
      .hum ha-icon {
        display: none;
      }
      .many .hum {
        font-size: 10.5px;
        padding: 1px 3px;
      }
      .many .nm {
        font-size: 8.5px;
      }
      .many .valve {
        font-size: 10.5px;
        gap: 1px;
      }
      .many .valve ha-icon {
        --mdc-icon-size: 11px;
      }
      /* il segno % non ci sta: lo dice l'icona del termosifone */
      .many .valve .pc {
        display: none;
      }
      .area {
        gap: 3px;
      }
      .nm {
        font-size: 9px;
        letter-spacing: -0.3px;
        height: 22px;
        line-height: 11px;
      }
      .hum {
        font-size: 11px;
        padding: 1px 4px;
        height: 18px;
      }
      .bar {
        font-size: 11px;
        width: 84%;
        min-height: 24px;
      }
      .chip {
        font-size: 12px;
        padding: 4px 10px;
      }
    }
  `,y([T({attribute:!1})],f.prototype,"hass",2),y([$()],f.prototype,"_config",2),y([$()],f.prototype,"_trendPts",2);export{g as a,v as b,F as c,te as d,ne as e,oe as f,ie as g,re as h,ae as i,se as j,le as k,de as l,ce as m,ue as n,N as o,Y as p,L as q,P as r,U as s,Q as t,f as u};
