import{i as I}from"./chunk-JI4AZRJ3.js";import{a as T}from"./chunk-JXJE7AHN.js";import{a as O,b as y}from"./chunk-OV7G7NEI.js";import{a as M,d,g as c,i as S}from"./chunk-XC6FRBCH.js";import{a as x}from"./chunk-LO2NM3CE.js";var D=[{id:"soggiorno",name:"Soggiorno",temperature:"sensor.sensore_soggiorno_temperature",humidity:"sensor.sensore_soggiorno_humidity"},{id:"cucina",name:"Cucina",temperature:"sensor.sensore_cucina_temperature",humidity:"sensor.sensore_cucina_humidity"},{id:"matrimoniale",name:"Camera matrimoniale",short:"Matrimon.",temperature:"sensor.sensore_camera_matrimoniale_temperature",humidity:"sensor.sensore_camera_matrimoniale_humidity"},{id:"matilde",name:"Camera Matilde",short:"Matilde",temperature:"sensor.sensore_camera_matilde_temperature",humidity:"sensor.sensore_camera_matilde_humidity"},{id:"camilla",name:"Camera Camilla",short:"Camilla",temperature:"sensor.sensore_camera_camilla_temperature",humidity:"sensor.sensore_camera_camilla_humidity"},{id:"bagno_blu",name:"Bagno Blu",temperature:"sensor.sensore_bagno_blu_temperature",humidity:"sensor.sensore_bagno_blu_humidity"},{id:"bagno_verde",name:"Bagno Verde",temperature:"sensor.sensore_bagno_verde_temperature",humidity:"sensor.sensore_bagno_verde_humidity"}],B=22,U=19,q=60,A=70,G=40,v=16,$=24,_={warm:"#fb923c",ok:"#4ade80",cool:"#60a5fa"};function g(t){if(t==null||t===""||t==="unknown"||t==="unavailable")return null;let o=Number(String(t).replace(",","."));return Number.isFinite(o)?o:null}function N(t){return t>=B?"warm":t<U?"cool":"ok"}function W(t){return t>=A?"bad":t>=q?"amber":t<G?"dry":"ok"}function k(t,o=v,e=$){return e<=o?0:Math.max(0,Math.min(1,(t-o)/(e-o)))}function E(t,o){return t.map(e=>({room:e,t:g(o(e.temperature)),h:g(o(e.humidity))}))}function H(t,o){return o(t.temperature)||o(t.humidity)}function L(t){let o=t.filter(i=>i.t!==null),e=t.filter(i=>i.h!==null),r=o.length?o.reduce((i,s)=>s.t>i.t?s:i):null,n=o.length?o.reduce((i,s)=>s.t<i.t?s:i):null,a=e.filter(i=>i.h>=A).sort((i,s)=>s.h-i.h),l=i=>i.length?i.reduce((s,m)=>s+m,0)/i.length:null;return{warmest:r,coolest:n,humid:a,avgT:l(o.map(i=>i.t)),avgH:l(e.map(i=>i.h))}}function p(t,o=1){return t===null?"\u2013":t.toFixed(o).replace(".",",")}function f(t){return t.short??t.name}function V(t){if(!Array.isArray(t))return D;let o=[];return t.forEach((e,r)=>{if(!e||typeof e!="object")return;let n=e,a=typeof n.name=="string"?n.name.trim():"",l=typeof n.temperature=="string"?n.temperature.trim():"",i=typeof n.humidity=="string"?n.humidity.trim():"";if(!a||!l&&!i)return;let s=typeof n.id=="string"&&n.id.trim()?n.id.trim():`stanza${r+1}`;o.push({id:s,name:a,...typeof n.short=="string"&&n.short.trim()?{short:n.short.trim()}:{},temperature:l,humidity:i})}),o.length?o:D}function w(t,o){let e=Math.max(0,Math.floor((o-Date.parse(t))/6e4));return Number.isFinite(e)?e<60?`${e} min`:e<2880?e>=600||e%60===0?`${Math.floor(e/60)} h`:`${Math.floor(e/60)} h ${e%60} min`:`${Math.floor(e/1440)} giorni`:""}function b(t){let o=t.replace(/^(porta[ -]?finestra|finestra|finestre)\s+(del |della |di |in )?/i,"").trim();return o?o[0].toUpperCase()+o.slice(1):t}function j(t,o){let e=t.filter(r=>r.da_chiudere);return e.length?`${e.length===1?"Chiudi la finestra":"Chiudi le finestre"}: ${e.map(r=>`${b(r.nome)} (aperta da ${w(r.da,o)})`).join(", ")}`:null}function P(t){let o=t?.attributes?.finestre_aperte;return Array.isArray(o)?o.filter(e=>e&&typeof e.entity=="string"&&typeof e.da=="string"):[]}function X(t){return t==="home"?"in casa":t===void 0||t==="unknown"||t==="unavailable"?"posizione sconosciuta":t==="not_home"?"fuori":`fuori, ${t}`}function Q(t,o){if(!t.fermo||!t.visto)return null;let e=`non si aggiorna da ${w(t.visto,o)}`;return t.fermo==="solo"?`La casa conta come occupata solo per ${t.nome}, ma il suo telefono ${e}.`:`Il telefono di ${t.nome} ${e}.`}function Z(t,o){let e=t.persone.filter(n=>!n.manca&&t.settings.people.includes(n.entity));if(!e.length)return"Nessuna persona scelta: la casa conta sempre come occupata";if(t.vuota)return"Casa vuota";if(t.ospiti)return"Ospiti in casa";let r=e.filter(n=>o[n.entity]?.state==="home").map(n=>n.nome);return r.length?r.length===e.length&&e.length>1?"In casa: tutti":`In casa: ${r.join(", ")}`:e.some(n=>X(o[n.entity]?.state)==="posizione sconosciuta")?"Non si sa dov'\xE8 qualcuno: conta come occupata":"Tutti fuori, fra poco conta come vuota"}function ee(t){return t.settings.windows.length?t.aperte.length?`${t.aperte.length===1?"Aperta":"Aperte"}: ${t.aperte.map(o=>b(o.nome)).join(", ")}`:`${t.settings.windows.length} finestre, tutte chiuse`:"Nessuna finestra scelta"}function te(t){let o=t.persone.filter(e=>t.settings.alert_people.includes(e.entity)).map(e=>e.nome);return o.length?!t.settings.alert_windows&&!t.settings.alert_faults&&!t.settings.alert_phones?"Tutti spenti":`A ${o.join(", ")}`:"Nessuno li riceve"}function ne(t,o,e,r,n){let a=o>0?Math.floor(t/e)*e+e:Math.ceil(t/e)*e-e;return Math.min(n,Math.max(r,a))}function oe(t){return Object.entries(t.collegati??{}).filter(([,o])=>!o).map(([o])=>o)}function re(t,o){return t.includes(o)?t.filter(e=>e!==o):[...t,o]}function ie(t,o){return t.some(e=>e.entity===o.entity)?t.filter(e=>e.entity!==o.entity):[...t,{entity:o.entity,room:o.stanza}]}var F=60,K=.2,Y={bad:"#f87171",amber:"#fbbf24",ok:"#4ade80",dry:"#60a5fa"},h=class extends S{constructor(){super(...arguments);this._config={};this._trendPts={};this._trendLoadedAt=0;this._modeId="";this._modeSought=0;this._winId="";this._winSought=0}connectedCallback(){super.connectedCallback(),this._trendTimer=window.setInterval(()=>void this._loadTrends(),5*6e4)}disconnectedCallback(){super.disconnectedCallback(),this._trendTimer&&window.clearInterval(this._trendTimer),this._trendTimer=void 0}updated(e){e.has("hass")&&this.hass&&this._trendLoadedAt===0&&this._loadTrends()}async _loadTrends(){if(!this.hass)return;this._trendLoadedAt=Date.now();let e=[...new Set(this._rooms.map(n=>n.temperature))].filter(n=>!!n&&this.hass.states[n]!==void 0);if(!e.length)return;let r=Date.now();try{let a=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(r-(F+10)*6e4).toISOString(),end_time:new Date(r).toISOString(),entity_ids:e,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0}),l={};for(let i of e)l[i]=T(a[i]);this._trendPts=l}catch{}}_trendMark(e){let r=I(this._trendPts[e.room.temperature]??[],Date.now(),e.t,F,K);return r?r==="flat"?d`<span class="trend flat" title="stabile nell'ultima ora">=</span>`:d`<span class="trend" style="color:${r==="up"?"#ef4444":"#3b82f6"}" title=${r==="up"?"sale nell'ultima ora":"scende nell'ultima ora"}>${r==="up"?"\u25B2":"\u25BC"}</span>`:c}setConfig(e){this._config={...e}}getCardSize(){return 5}get _rooms(){return V(this._config.rooms)}_values(){if(!this.hass)return null;let e=this._rooms,r=n=>!!n&&this.hass.states[n]!==void 0;return e.some(n=>H(n,r))?E(e,n=>this.hass.states[n]?.state):null}_target(){let e=this._config.target_entity??"climate.termostato",r=this._modeSensor();if(r){let n=g(String(r.attributes?.obiettivo??""));if(n!==null)return n}return g(String(this.hass?.states[e]?.attributes?.temperature??""))}_modeSensor(){let e=this.hass?.states??{};!this._modeId&&Date.now()-this._modeSought>3e4&&(this._modeSought=Date.now(),this._modeId=Object.keys(e).find(n=>n.startsWith("sensor.")&&e[n].attributes?.regola_col_sensore!==void 0)??"");let r=this._modeId?e[this._modeId]:void 0;return r&&r.attributes?.regola_col_sensore===!0?r:void 0}_windows(){let e=this.hass?.states??{};return(!this._winId||!e[this._winId])&&Date.now()-this._winSought>3e4&&(this._winSought=Date.now(),this._winId=Object.keys(e).find(r=>r.startsWith("binary_sensor.")&&Array.isArray(e[r].attributes?.finestre_aperte))??""),P(this._winId?e[this._winId]:void 0)}_windowMark(e){if(!e.length)return c;let r=e.some(a=>a.da_chiudere),n=e.map(a=>`${b(a.nome)}: finestra aperta da ${w(a.da,Date.now())}`).join(", ");return d`<span class=${r?"win late":"win"} title=${n} role="img" aria-label=${n}><ha-icon icon="mdi:window-open"></ha-icon></span>`}_open(e){if(this._dialog)return;let r=document.createElement("impianto-charts-dialog");r.hass=this.hass,r.entities={stove_state:this._config.stove_state??"sensor.casale_stato"},r.rooms=this._rooms,r.focusRoom=e,r.addEventListener("closed",()=>{this._dialog=void 0}),document.body.appendChild(r),this._dialog=r}_column(e,r){let n=e.t===null&&e.h===null,a=e.t===null?"var(--secondary-text-color)":_[N(e.t)],l=e.t===null?.04:Math.max(.1,k(e.t)),i=e.h===null?"var(--secondary-text-color)":Y[W(e.h)],s=n?`${e.room.name}: sensore non disponibile`:`${e.room.name}: ${p(e.t)} \xB0C, ${e.h===null?"\u2013":Math.round(e.h)} %`;return d`
      <div class=${n?"col off":"col"} role=${n?"presentation":"button"} tabindex=${n?"-1":"0"} title=${s}
        @click=${()=>!n&&this._open(e.room.id)}
        @keydown=${m=>!n&&(m.key==="Enter"||m.key===" ")&&this._open(e.room.id)}>
        <div class="plot">
          <div class="bar" style="height:${(l*100).toFixed(1)}%;background:${n?"var(--divider-color)":a}">
            ${n?c:this._trendMark(e)}
            <span>${p(e.t)}</span>
            ${this._windowMark(r)}
          </div>
        </div>
        <div class="hum" style="color:${i}">${e.h===null?"\u2013":`${Math.round(e.h)} %`}</div>
        <div class="nm">${f(e.room)}</div>
      </div>
    `}render(){let e=this._values();if(!e)return c;let r=L(e),n=this._target(),a=this._config.embedded===!0,l=this._windows(),i=new Set(e.map(u=>u.room.temperature)),s=l.filter(u=>!u.da_chiudere&&!i.has(u.stanza)),m=j(l,Date.now()),z=n===null||n<v||n>$?null:k(n),C=d`
      <div class="rooms">
        <div class="head">
          <h3>${this._config.title??"Stanze"}</h3>
          <div class="sum">
          ${r.warmest?d`<div class="chip">Calda: <b style="color:${_.warm}">${f(r.warmest.room)} ${p(r.warmest.t)} °C</b></div>`:c}
          ${r.coolest&&r.coolest!==r.warmest?d`<div class="chip">Fredda: <b style="color:${_.cool}">${f(r.coolest.room)} ${p(r.coolest.t)} °C</b></div>`:c}
          ${r.humid.map(u=>d`<div class="chip bad">Umidità: <b>${f(u.room)} ${Math.round(u.h)} %</b></div>`)}
          ${s.map(u=>d`<div class="chip">Aperta: <b>${b(u.nome)}</b></div>`)}
          </div>
        </div>
        ${m?d`<div class="close" role="alert"><ha-icon icon="mdi:window-open"></ha-icon><span>${m}</span></div>`:c}
        <div class="area" style="--n:${e.length}">
          ${z===null?c:d`<div class="tline" style="bottom:calc(var(--below) + (100% - var(--below)) * ${z.toFixed(4)})"><span>obiettivo ${p(n)}</span></div>`}
          ${e.map(u=>this._column(u,l.filter(R=>R.stanza&&R.stanza===u.room.temperature)))}
        </div>
      </div>
    `;return a?d`<div class="embed">${C}</div>`:d`<ha-card>${C}</ha-card>`}};h.styles=M`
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
      grid-template-rows: 1fr auto auto;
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
    /* su schermi stretti (telefono) i testi si riducono per non spezzare i nomi */
    @container (max-width: 480px) {
      .rooms {
        padding: 12px 10px 8px;
        --below: 49px;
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
  `,x([O({attribute:!1})],h.prototype,"hass",2),x([y()],h.prototype,"_config",2),x([y()],h.prototype,"_trendPts",2);export{w as a,b,j as c,X as d,Q as e,Z as f,ee as g,te as h,ne as i,oe as j,re as k,ie as l,D as m,H as n,V as o,F as p,K as q,h as r};
