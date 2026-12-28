import{i as T}from"./chunk-JI4AZRJ3.js";import{a as D}from"./chunk-JXJE7AHN.js";import{a as I,b as y}from"./chunk-OV7G7NEI.js";import{a as S,d,g as u,i as O}from"./chunk-XC6FRBCH.js";import{a as _}from"./chunk-LO2NM3CE.js";var A=[{id:"soggiorno",name:"Soggiorno",temperature:"sensor.sensore_soggiorno_temperature",humidity:"sensor.sensore_soggiorno_humidity"},{id:"cucina",name:"Cucina",temperature:"sensor.sensore_cucina_temperature",humidity:"sensor.sensore_cucina_humidity"},{id:"matrimoniale",name:"Camera matrimoniale",short:"Matrimon.",temperature:"sensor.sensore_camera_matrimoniale_temperature",humidity:"sensor.sensore_camera_matrimoniale_humidity"},{id:"matilde",name:"Camera Matilde",short:"Matilde",temperature:"sensor.sensore_camera_matilde_temperature",humidity:"sensor.sensore_camera_matilde_humidity"},{id:"camilla",name:"Camera Camilla",short:"Camilla",temperature:"sensor.sensore_camera_camilla_temperature",humidity:"sensor.sensore_camera_camilla_humidity"},{id:"bagno_blu",name:"Bagno Blu",temperature:"sensor.sensore_bagno_blu_temperature",humidity:"sensor.sensore_bagno_blu_humidity"},{id:"bagno_verde",name:"Bagno Verde",temperature:"sensor.sensore_bagno_verde_temperature",humidity:"sensor.sensore_bagno_verde_humidity"}],U=22,q=19,G=60,N=70,X=40,v=16,$=24,w={warm:"#fb923c",ok:"#4ade80",cool:"#60a5fa"};function f(t){if(t==null||t===""||t==="unknown"||t==="unavailable")return null;let o=Number(String(t).replace(",","."));return Number.isFinite(o)?o:null}function W(t){return t>=U?"warm":t<q?"cool":"ok"}function E(t){return t>=N?"bad":t>=G?"amber":t<X?"dry":"ok"}function k(t,o=v,e=$){return e<=o?0:Math.max(0,Math.min(1,(t-o)/(e-o)))}function H(t,o){return t.map(e=>({room:e,t:f(o(e.temperature)),h:f(o(e.humidity))}))}function j(t,o){return o(t.temperature)||o(t.humidity)}function L(t){let o=t.filter(s=>s.t!==null),e=t.filter(s=>s.h!==null),n=o.length?o.reduce((s,l)=>l.t>s.t?l:s):null,r=o.length?o.reduce((s,l)=>l.t<s.t?l:s):null,i=e.filter(s=>s.h>=N).sort((s,l)=>l.h-s.h),a=s=>s.length?s.reduce((l,m)=>l+m,0)/s.length:null;return{warmest:n,coolest:r,humid:i,avgT:a(o.map(s=>s.t)),avgH:a(e.map(s=>s.h))}}function p(t,o=1){return t===null?"\u2013":t.toFixed(o).replace(".",",")}function b(t){return t.short??t.name}function V(t){if(!Array.isArray(t))return A;let o=[];return t.forEach((e,n)=>{if(!e||typeof e!="object")return;let r=e,i=typeof r.name=="string"?r.name.trim():"",a=typeof r.temperature=="string"?r.temperature.trim():"",s=typeof r.humidity=="string"?r.humidity.trim():"";if(!i||!a&&!s)return;let l=typeof r.id=="string"&&r.id.trim()?r.id.trim():`stanza${n+1}`;o.push({id:l,name:i,...typeof r.short=="string"&&r.short.trim()?{short:r.short.trim()}:{},temperature:a,humidity:s})}),o.length?o:A}function h(t,o){let e=Math.max(0,Math.floor((o-Date.parse(t))/6e4));return Number.isFinite(e)?e<60?`${e} min`:e<2880?e>=600||e%60===0?`${Math.floor(e/60)} h`:`${Math.floor(e/60)} h ${e%60} min`:`${Math.floor(e/1440)} giorni`:""}function x(t){let o=t.replace(/^(porta[ -]?finestra|finestra|finestre)\s+(del |della |di |in )?/i,"").trim();return o?o[0].toUpperCase()+o.slice(1):t}function P(t,o){let e=t.filter(n=>n.da_chiudere);return e.length?`${e.length===1?"Chiudi la finestra":"Chiudi le finestre"}: ${e.map(n=>`${x(n.nome)} (aperta da ${h(n.da,o)})`).join(", ")}`:null}function F(t){let o=t?.attributes?.finestre_aperte;return Array.isArray(o)?o.filter(e=>e&&typeof e.entity=="string"&&typeof e.da=="string"):[]}function C(t){return t==="home"?"in casa":t===void 0||t==="unknown"||t==="unavailable"?"posizione sconosciuta":t==="not_home"?"fuori":`fuori, ${t}`}function Q(t,o,e){if(t.manca)return"Non esiste pi\xF9 in Home Assistant: toglila.";let n=C(o?.state),r=t.wifi?C(t.dove??void 0):n,i=r===n,a=i&&o?.last_changed?` da ${h(o.last_changed,e)}`:"",s=t.wifi?` \xB7 Wi-Fi ${t.wifi.collegato?"collegato":"staccato"} da ${h(t.wifi.da,e)}`:"";return`${r}${a}${s}${i?"":` \xB7 l'app dice: ${n}`}${t.fonte?` \xB7 ${t.fonte}`:" \xB7 nessun telefono collegato"}`}function Z(t,o){let e=Object.entries(t.settings.wifi??{}).filter(([n])=>n!==o&&t.settings.people.includes(n)).map(([,n])=>n);return(t.router??[]).filter(n=>!e.includes(n.entity)||n.entity===t.settings.wifi?.[o]).map(n=>({entity:n.entity,label:n.manca?`${n.nome} (non esiste pi\xF9)`:n.rete?`${n.nome} \xB7 ${n.rete}`:n.nome}))}function ee(t,o,e){let n=Object.fromEntries(Object.entries(t??{}).filter(([r,i])=>r!==o&&i!==e));return e?{...n,[o]:e}:n}function te(t,o){if(!t.fermo||!t.visto)return null;let e=`non si aggiorna da ${h(t.visto,o)}`;return t.fermo==="solo"?`La casa conta come occupata solo per ${t.nome}, ma il suo telefono ${e}.`:`Il telefono di ${t.nome} ${e}.`}function ne(t,o){let e=t.persone.filter(i=>!i.manca&&t.settings.people.includes(i.entity));if(!e.length)return"Nessuna persona scelta: la casa conta sempre come occupata";if(t.vuota)return"Casa vuota";if(t.ospiti)return"Ospiti in casa";let n=i=>i.wifi?i.dove??void 0:o[i.entity]?.state,r=e.filter(i=>n(i)==="home").map(i=>i.nome);return r.length?r.length===e.length&&e.length>1?"In casa: tutti":`In casa: ${r.join(", ")}`:e.some(i=>C(n(i))==="posizione sconosciuta")?"Non si sa dov'\xE8 qualcuno: conta come occupata":"Tutti fuori, fra poco conta come vuota"}function oe(t){return t.settings.windows.length?t.aperte.length?`${t.aperte.length===1?"Aperta":"Aperte"}: ${t.aperte.map(o=>x(o.nome)).join(", ")}`:`${t.settings.windows.length} finestre, tutte chiuse`:"Nessuna finestra scelta"}function re(t){let o=t.persone.filter(e=>t.settings.alert_people.includes(e.entity)).map(e=>e.nome);return o.length?!t.settings.alert_windows&&!t.settings.alert_faults&&!t.settings.alert_phones?"Tutti spenti":`A ${o.join(", ")}`:"Nessuno li riceve"}function ie(t,o,e,n,r){let i=o>0?Math.floor(t/e)*e+e:Math.ceil(t/e)*e-e;return Math.min(r,Math.max(n,i))}function se(t){return Object.entries(t.collegati??{}).filter(([,o])=>!o).map(([o])=>o)}function ae(t,o){return t.includes(o)?t.filter(e=>e!==o):[...t,o]}function le(t,o){return t.some(e=>e.entity===o.entity)?t.filter(e=>e.entity!==o.entity):[...t,{entity:o.entity,room:o.stanza}]}var B=60,K=.2,Y={bad:"#f87171",amber:"#fbbf24",ok:"#4ade80",dry:"#60a5fa"},g=class extends O{constructor(){super(...arguments);this._config={};this._trendPts={};this._trendLoadedAt=0;this._modeId="";this._modeSought=0;this._winId="";this._winSought=0}connectedCallback(){super.connectedCallback(),this._trendTimer=window.setInterval(()=>void this._loadTrends(),5*6e4)}disconnectedCallback(){super.disconnectedCallback(),this._trendTimer&&window.clearInterval(this._trendTimer),this._trendTimer=void 0}updated(e){e.has("hass")&&this.hass&&this._trendLoadedAt===0&&this._loadTrends()}async _loadTrends(){if(!this.hass)return;this._trendLoadedAt=Date.now();let e=[...new Set(this._rooms.map(r=>r.temperature))].filter(r=>!!r&&this.hass.states[r]!==void 0);if(!e.length)return;let n=Date.now();try{let i=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(n-(B+10)*6e4).toISOString(),end_time:new Date(n).toISOString(),entity_ids:e,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0}),a={};for(let s of e)a[s]=D(i[s]);this._trendPts=a}catch{}}_trendMark(e){let n=T(this._trendPts[e.room.temperature]??[],Date.now(),e.t,B,K);return n?n==="flat"?d`<span class="trend flat" title="stabile nell'ultima ora">=</span>`:d`<span class="trend" style="color:${n==="up"?"#ef4444":"#3b82f6"}" title=${n==="up"?"sale nell'ultima ora":"scende nell'ultima ora"}>${n==="up"?"\u25B2":"\u25BC"}</span>`:u}setConfig(e){this._config={...e}}getCardSize(){return 5}get _rooms(){return V(this._config.rooms)}_values(){if(!this.hass)return null;let e=this._rooms,n=r=>!!r&&this.hass.states[r]!==void 0;return e.some(r=>j(r,n))?H(e,r=>this.hass.states[r]?.state):null}_target(){let e=this._config.target_entity??"climate.termostato",n=this._modeSensor();if(n){let r=f(String(n.attributes?.obiettivo??""));if(r!==null)return r}return f(String(this.hass?.states[e]?.attributes?.temperature??""))}_modeSensor(){let e=this.hass?.states??{};!this._modeId&&Date.now()-this._modeSought>3e4&&(this._modeSought=Date.now(),this._modeId=Object.keys(e).find(r=>r.startsWith("sensor.")&&e[r].attributes?.regola_col_sensore!==void 0)??"");let n=this._modeId?e[this._modeId]:void 0;return n&&n.attributes?.regola_col_sensore===!0?n:void 0}_windows(){let e=this.hass?.states??{};return(!this._winId||!e[this._winId])&&Date.now()-this._winSought>3e4&&(this._winSought=Date.now(),this._winId=Object.keys(e).find(n=>n.startsWith("binary_sensor.")&&Array.isArray(e[n].attributes?.finestre_aperte))??""),F(this._winId?e[this._winId]:void 0)}_windowMark(e){if(!e.length)return u;let n=e.some(i=>i.da_chiudere),r=e.map(i=>`${x(i.nome)}: finestra aperta da ${h(i.da,Date.now())}`).join(", ");return d`<span class=${n?"win late":"win"} title=${r} role="img" aria-label=${r}><ha-icon icon="mdi:window-open"></ha-icon></span>`}_open(e){if(this._dialog)return;let n=document.createElement("impianto-charts-dialog");n.hass=this.hass,n.entities={stove_state:this._config.stove_state??"sensor.casale_stato"},n.rooms=this._rooms,n.focusRoom=e,n.addEventListener("closed",()=>{this._dialog=void 0}),document.body.appendChild(n),this._dialog=n}_column(e,n){let r=e.t===null&&e.h===null,i=e.t===null?"var(--secondary-text-color)":w[W(e.t)],a=e.t===null?.04:Math.max(.1,k(e.t)),s=e.h===null?"var(--secondary-text-color)":Y[E(e.h)],l=r?`${e.room.name}: sensore non disponibile`:`${e.room.name}: ${p(e.t)} \xB0C, ${e.h===null?"\u2013":Math.round(e.h)} %`;return d`
      <div class=${r?"col off":"col"} role=${r?"presentation":"button"} tabindex=${r?"-1":"0"} title=${l}
        @click=${()=>!r&&this._open(e.room.id)}
        @keydown=${m=>!r&&(m.key==="Enter"||m.key===" ")&&this._open(e.room.id)}>
        <div class="plot">
          <div class="bar" style="height:${(a*100).toFixed(1)}%;background:${r?"var(--divider-color)":i}">
            ${r?u:this._trendMark(e)}
            <span>${p(e.t)}</span>
            ${this._windowMark(n)}
          </div>
        </div>
        <div class="hum" style="color:${s}">${e.h===null?"\u2013":`${Math.round(e.h)} %`}</div>
        <div class="nm">${b(e.room)}</div>
      </div>
    `}render(){let e=this._values();if(!e)return u;let n=L(e),r=this._target(),i=this._config.embedded===!0,a=this._windows(),s=new Set(e.map(c=>c.room.temperature)),l=a.filter(c=>!c.da_chiudere&&!s.has(c.stanza)),m=P(a,Date.now()),R=r===null||r<v||r>$?null:k(r),z=d`
      <div class="rooms">
        <div class="head">
          <h3>${this._config.title??"Stanze"}</h3>
          <div class="sum">
          ${n.warmest?d`<div class="chip">Calda: <b style="color:${w.warm}">${b(n.warmest.room)} ${p(n.warmest.t)} °C</b></div>`:u}
          ${n.coolest&&n.coolest!==n.warmest?d`<div class="chip">Fredda: <b style="color:${w.cool}">${b(n.coolest.room)} ${p(n.coolest.t)} °C</b></div>`:u}
          ${n.humid.map(c=>d`<div class="chip bad">Umidità: <b>${b(c.room)} ${Math.round(c.h)} %</b></div>`)}
          ${l.map(c=>d`<div class="chip">Aperta: <b>${x(c.nome)}</b></div>`)}
          </div>
        </div>
        ${m?d`<div class="close" role="alert"><ha-icon icon="mdi:window-open"></ha-icon><span>${m}</span></div>`:u}
        <div class="area" style="--n:${e.length}">
          ${R===null?u:d`<div class="tline" style="bottom:calc(var(--below) + (100% - var(--below)) * ${R.toFixed(4)})"><span>obiettivo ${p(r)}</span></div>`}
          ${e.map(c=>this._column(c,a.filter(M=>M.stanza&&M.stanza===c.room.temperature)))}
        </div>
      </div>
    `;return i?d`<div class="embed">${z}</div>`:d`<ha-card>${z}</ha-card>`}};g.styles=S`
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
  `,_([I({attribute:!1})],g.prototype,"hass",2),_([y()],g.prototype,"_config",2),_([y()],g.prototype,"_trendPts",2);export{h as a,x as b,P as c,Q as d,Z as e,ee as f,te as g,ne as h,oe as i,re as j,ie as k,se as l,ae as m,le as n,A as o,j as p,V as q,B as r,K as s,g as t};
