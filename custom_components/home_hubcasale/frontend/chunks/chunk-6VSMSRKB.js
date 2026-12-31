import{i as N}from"./chunk-JI4AZRJ3.js";import{a as W,z as H}from"./chunk-3LJZJCLC.js";import{a as w,b}from"./chunk-OV7G7NEI.js";import{a as S,d as s,g as p,i as O}from"./chunk-XC6FRBCH.js";import{a as h}from"./chunk-LO2NM3CE.js";var L=[{id:"soggiorno",name:"Soggiorno",temperature:"sensor.sensore_soggiorno_temperature",humidity:"sensor.sensore_soggiorno_humidity"},{id:"cucina",name:"Cucina",temperature:"sensor.sensore_cucina_temperature",humidity:"sensor.sensore_cucina_humidity"},{id:"matrimoniale",name:"Camera matrimoniale",short:"Matrimon.",temperature:"sensor.sensore_camera_matrimoniale_temperature",humidity:"sensor.sensore_camera_matrimoniale_humidity"},{id:"matilde",name:"Camera Matilde",short:"Matilde",temperature:"sensor.sensore_camera_matilde_temperature",humidity:"sensor.sensore_camera_matilde_humidity"},{id:"camilla",name:"Camera Camilla",short:"Camilla",temperature:"sensor.sensore_camera_camilla_temperature",humidity:"sensor.sensore_camera_camilla_humidity"},{id:"bagno_blu",name:"Bagno Blu",temperature:"sensor.sensore_bagno_blu_temperature",humidity:"sensor.sensore_bagno_blu_humidity"},{id:"bagno_verde",name:"Bagno Verde",temperature:"sensor.sensore_bagno_verde_temperature",humidity:"sensor.sensore_bagno_verde_humidity"}],Q=22,Z=19,ee=60,j=70,te=40,A=16,E=24,T={warm:"#fb923c",ok:"#4ade80",cool:"#60a5fa"};function g(t){if(t==null||t===""||t==="unknown"||t==="unavailable")return null;let i=Number(String(t).replace(",","."));return Number.isFinite(i)?i:null}function P(t){return t>=Q?"warm":t<Z?"cool":"ok"}function F(t){return t>=j?"bad":t>=ee?"amber":t<te?"dry":"ok"}function $(t,i=A,e=E){return e<=i?0:Math.max(0,Math.min(1,(t-i)/(e-i)))}function k(t){if(!t||t.state==="unavailable"||t.state==="unknown")return null;let i=o=>t.attributes[o]===null||t.attributes[o]===void 0?null:g(String(t.attributes[o])),e=i("temperature");if(e===null)return null;let n=i("target_temp_step");return{target:e,min:i("min_temp")??5,max:i("max_temp")??30,step:n!==null&&n>0?n:.5}}function V(t,i,e){let n=t/e.step,o=i>0?Math.floor(n+1e-6)+1:Math.ceil(n-1e-6)-1;return Math.min(e.max,Math.max(e.min,Math.round(o*e.step*100)/100))}function ne(t){let i=Array.isArray(t)?t:[t];return[...new Set(i.filter(e=>typeof e=="string").map(e=>e.trim()).filter(Boolean))]}function oe(t){let i=t.map(g).filter(e=>e!==null);return i.length?Math.max(0,Math.min(100,i.reduce((e,n)=>e+n,0)/i.length)):null}function G(t,i){return t.map(e=>({room:e,t:g(i(e.temperature)),h:g(i(e.humidity)),...e.valve?.length?{v:oe(e.valve.map(i))}:{}}))}function B(t,i){return i(t.temperature)||i(t.humidity)}function U(t){let i=t.filter(a=>a.t!==null),e=t.filter(a=>a.h!==null),n=i.length?i.reduce((a,d)=>d.t>a.t?d:a):null,o=i.length?i.reduce((a,d)=>d.t<a.t?d:a):null,r=e.filter(a=>a.h>=j).sort((a,d)=>d.h-a.h),l=a=>a.length?a.reduce((d,m)=>d+m,0)/a.length:null;return{warmest:n,coolest:o,humid:r,avgT:l(i.map(a=>a.t)),avgH:l(e.map(a=>a.h))}}function u(t,i=1){return t===null?"\u2013":t.toFixed(i).replace(".",",")}function z(t){return t.short??t.name}function K(t){if(!Array.isArray(t))return L;let i=[];return t.forEach((e,n)=>{if(!e||typeof e!="object")return;let o=e,r=typeof o.name=="string"?o.name.trim():"",l=typeof o.temperature=="string"?o.temperature.trim():"",a=typeof o.humidity=="string"?o.humidity.trim():"";if(!r||!l&&!a)return;let d=typeof o.id=="string"&&o.id.trim()?o.id.trim():`stanza${n+1}`,m=ne(o.valve),x=typeof o.climate=="string"&&o.climate.trim().startsWith("climate.")?o.climate.trim():"";i.push({id:d,name:r,...typeof o.short=="string"&&o.short.trim()?{short:o.short.trim()}:{},temperature:l,humidity:a,...m.length?{valve:m}:{},...x?{climate:x}:{}})}),i.length?i:L}var X="impianto-goals-dialog",ie=700,re=1e4,f=class extends O{constructor(){super(...arguments);this.rooms=[];this._pending={};this._error="";this._onKey=e=>e.key==="Escape"&&this.close()}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey);for(let[e,n]of Object.entries(this._pending))window.clearTimeout(n.timer),n.sent||this._send(e,n.value)}willUpdate(e){if(e.has("hass"))for(let[n,o]of Object.entries(this._pending))o.sent&&k(this.hass.states[n])?.target===o.value&&this._forget(n)}close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_forget(e){let n=this._pending[e];if(!n)return;window.clearTimeout(n.timer);let o={...this._pending};delete o[e],this._pending=o}async _send(e,n){try{await this.hass.callService("climate","set_temperature",{entity_id:e,temperature:n})}catch(o){this._forget(e),this._error=`Non sono riuscito a cambiare la temperatura: ${o?.message??String(o)}`}}_press(e,n,o){let r=this._pending[e];r&&window.clearTimeout(r.timer);let l=V(r?.value??n.target,o,n);this._error="";let a=window.setTimeout(()=>{let d=window.setTimeout(()=>this._forget(e),re);this._pending={...this._pending,[e]:{value:l,timer:d,sent:!0}},this._send(e,l)},ie);this._pending={...this._pending,[e]:{value:l,timer:a,sent:!1}}}_row(e){let n=e.climate,o=this.hass.states[n],r=k(o),l=g(this.hass.states[e.temperature]?.state),a=this._pending[n]?.value??r?.target??null,d=l!==null&&a!==null?a-l:0,m=o?o.state==="off"?"spento":r?"":"non risponde":"termostato non trovato";return s`
      <div class="r">
        <div class="n"><b>${e.name}</b><small>${m||s`adesso ${u(l)}°${d>=.3?s` <span class="cold" title="gradi che mancano">−${u(d)}°</span>`:p}`}</small></div>
        <button class="st" aria-label=${`Abbassa ${e.name}`} ?disabled=${!r||!!m||a<=r.min} @click=${()=>this._press(n,r,-1)}>−</button>
        <span class=${this._pending[n]?"v wait":"v"} aria-live="polite">${u(a)}°</span>
        <button class="st" aria-label=${`Alza ${e.name}`} ?disabled=${!r||!!m||a>=r.max} @click=${()=>this._press(n,r,1)}>+</button>
      </div>`}render(){return this.hass?s`
      <div class="backdrop" @click=${e=>e.target===e.currentTarget&&this.close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Obiettivi delle stanze">
          <div class="head"><div class="title">Obiettivi delle stanze</div><button class="x" aria-label="Chiudi" @click=${()=>this.close()}>✕</button></div>
          <div class="body">
            ${this.rooms.filter(e=>e.climate).map(e=>this._row(e))}
            ${this._error?s`<div class="err" role="alert">${this._error}</div>`:p}
            <p>Ogni valore resta finché non lo cambi.</p>
          </div>
        </div>
      </div>`:p}};f.styles=[H,S`
      .body { padding: 4px 16px 12px; }
      .r { display: flex; align-items: center; gap: 8px; padding: 7px 0; border-top: 1px solid var(--divider-color, #eee); }
      .r:first-child { border-top: 0; }
      .n { flex: 1; min-width: 0; }
      .n b { display: block; font-size: 1rem; font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
      small { font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
      .cold { color: #60a5fa; font-weight: 600; }
      .v { width: 64px; text-align: center; font-size: 1.25rem; font-weight: 700; font-variant-numeric: tabular-nums; }
      .v.wait { color: var(--primary-color, #03a9f4); }
      .st { flex: none; width: 48px; height: 46px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.4rem; cursor: pointer; touch-action: manipulation; }
      .st:active { background: var(--divider-color, #ddd); }
      .st:disabled { opacity: 0.4; cursor: default; }
      p { margin: 10px 0 0; font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
    `],h([w({attribute:!1})],f.prototype,"hass",2),h([w({attribute:!1})],f.prototype,"rooms",2),h([b()],f.prototype,"_pending",2),h([b()],f.prototype,"_error",2);customElements.get(X)||customElements.define(X,f);function v(t,i){let e=Math.max(0,Math.floor((i-Date.parse(t))/6e4));return Number.isFinite(e)?e<60?`${e} min`:e<2880?e>=600||e%60===0?`${Math.floor(e/60)} h`:`${Math.floor(e/60)} h ${e%60} min`:`${Math.floor(e/1440)} giorni`:""}function R(t){let i=t.replace(/^(porta[ -]?finestra|finestra|finestre)\s+(del |della |di |in )?/i,"").trim();return i?i[0].toUpperCase()+i.slice(1):t}function q(t,i){let e=t.filter(n=>n.da_chiudere);return e.length?`${e.length===1?"Chiudi la finestra":"Chiudi le finestre"}: ${e.map(n=>`${R(n.nome)} (aperta da ${v(n.da,i)})`).join(", ")}`:null}function Y(t){let i=t?.attributes?.finestre_aperte;return Array.isArray(i)?i.filter(e=>e&&typeof e.entity=="string"&&typeof e.da=="string"):[]}function I(t){return t==="home"?"in casa":t===void 0||t==="unknown"||t==="unavailable"?"posizione sconosciuta":t==="not_home"?"fuori":`fuori, ${t}`}function ge(t,i,e){if(t.manca)return"Non esiste pi\xF9 in Home Assistant: toglila.";let n=I(i?.state),o=t.wifi?I(t.dove??void 0):n,r=o===n,l=r&&i?.last_changed?` da ${v(i.last_changed,e)}`:"",a=t.wifi?` \xB7 Wi-Fi ${t.wifi.collegato?"collegato":"staccato"} da ${v(t.wifi.da,e)}`:"";return`${o}${l}${a}${r?"":` \xB7 l'app dice: ${n}`}${t.fonte?` \xB7 ${t.fonte}`:" \xB7 nessun telefono collegato"}`}function fe(t,i){let e=Object.entries(t.settings.wifi??{}).filter(([n])=>n!==i&&t.settings.people.includes(n)).map(([,n])=>n);return(t.router??[]).filter(n=>!e.includes(n.entity)||n.entity===t.settings.wifi?.[i]).map(n=>({entity:n.entity,label:n.manca?`${n.nome} (non esiste pi\xF9)`:n.rete?`${n.nome} \xB7 ${n.rete}`:n.nome}))}function xe(t,i,e){let n=Object.fromEntries(Object.entries(t??{}).filter(([o,r])=>o!==i&&r!==e));return e?{...n,[i]:e}:n}function be(t,i){if(!t.fermo||!t.visto)return null;let e=`non si aggiorna da ${v(t.visto,i)}`;return t.fermo==="solo"?`La casa conta come occupata solo per ${t.nome}, ma il suo telefono ${e}.`:`Il telefono di ${t.nome} ${e}.`}function ve(t,i){let e=t.persone.filter(r=>!r.manca&&t.settings.people.includes(r.entity));if(!e.length)return"Nessuna persona scelta: la casa conta sempre come occupata";if(t.vuota)return"Casa vuota";if(t.ospiti)return"Ospiti in casa";let n=r=>r.wifi?r.dove??void 0:i[r.entity]?.state,o=e.filter(r=>n(r)==="home").map(r=>r.nome);return o.length?o.length===e.length&&e.length>1?"In casa: tutti":`In casa: ${o.join(", ")}`:e.some(r=>I(n(r))==="posizione sconosciuta")?"Non si sa dov'\xE8 qualcuno: conta come occupata":"Tutti fuori, fra poco conta come vuota"}function _e(t){return t.settings.windows.length?t.aperte.length?`${t.aperte.length===1?"Aperta":"Aperte"}: ${t.aperte.map(i=>R(i.nome)).join(", ")}`:`${t.settings.windows.length} finestre, tutte chiuse`:"Nessuna finestra scelta"}function ye(t){let i=t.persone.filter(e=>t.settings.alert_people.includes(e.entity)).map(e=>e.nome);return i.length?!t.settings.alert_windows&&!t.settings.alert_faults&&!t.settings.alert_phones?"Tutti spenti":`A ${i.join(", ")}`:"Nessuno li riceve"}function we(t,i,e,n,o){let r=i>0?Math.floor(t/e)*e+e:Math.ceil(t/e)*e-e;return Math.min(o,Math.max(n,r))}function $e(t){return Object.entries(t.collegati??{}).filter(([,i])=>!i).map(([i])=>i)}function ke(t,i){return t.includes(i)?t.filter(e=>e!==i):[...t,i]}function ze(t,i){return t.some(e=>e.entity===i.entity)?t.filter(e=>e.entity!==i.entity):[...t,{entity:i.entity,room:i.stanza}]}var J=60,ae=.2,se={bad:"#f87171",amber:"#fbbf24",ok:"#4ade80",dry:"#60a5fa"},_=class extends O{constructor(){super(...arguments);this._config={};this._trendPts={};this._trendLoadedAt=0;this._modeId="";this._modeSought=0;this._winId="";this._winSought=0}connectedCallback(){super.connectedCallback(),this._trendTimer=window.setInterval(()=>void this._loadTrends(),5*6e4)}disconnectedCallback(){super.disconnectedCallback(),this._trendTimer&&window.clearInterval(this._trendTimer),this._trendTimer=void 0}updated(e){e.has("hass")&&this._goals&&(this._goals.hass=this.hass),e.has("hass")&&this.hass&&this._trendLoadedAt===0&&this._loadTrends()}async _loadTrends(){if(!this.hass)return;this._trendLoadedAt=Date.now();let e=[...new Set(this._rooms.map(o=>o.temperature))].filter(o=>!!o&&this.hass.states[o]!==void 0);if(!e.length)return;let n=Date.now();try{let r=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(n-(J+10)*6e4).toISOString(),end_time:new Date(n).toISOString(),entity_ids:e,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0}),l={};for(let a of e)l[a]=W(r[a]);this._trendPts=l}catch{}}_trendMark(e,n){let o=N(this._trendPts[e.room.temperature]??[],Date.now(),e.t,J,ae);return o?o==="flat"?s`<span class="trend flat" style="bottom:${n}" title="stabile nell'ultima ora">=</span>`:s`<span class="trend" style="bottom:${n};color:${o==="up"?"#ef4444":"#3b82f6"}" title=${o==="up"?"sale nell'ultima ora":"scende nell'ultima ora"}>${o==="up"?"\u25B2":"\u25BC"}</span>`:p}setConfig(e){this._config={...e}}getCardSize(){return 5}get _rooms(){return K(this._config.rooms)}_values(){if(!this.hass)return null;let e=this._rooms,n=o=>!!o&&this.hass.states[o]!==void 0;return e.some(o=>B(o,n))?G(e,o=>this.hass.states[o]?.state):null}_target(){let e=this._config.target_entity??"climate.termostato",n=this._modeSensor();if(n){let o=g(String(n.attributes?.obiettivo??""));if(o!==null)return o}return g(String(this.hass?.states[e]?.attributes?.temperature??""))}_modeSensor(){let e=this.hass?.states??{};!this._modeId&&Date.now()-this._modeSought>3e4&&(this._modeSought=Date.now(),this._modeId=Object.keys(e).find(o=>o.startsWith("sensor.")&&e[o].attributes?.regola_col_sensore!==void 0)??"");let n=this._modeId?e[this._modeId]:void 0;return n&&n.attributes?.regola_col_sensore===!0?n:void 0}_windows(){let e=this.hass?.states??{};return(!this._winId||!e[this._winId])&&Date.now()-this._winSought>3e4&&(this._winSought=Date.now(),this._winId=Object.keys(e).find(n=>n.startsWith("binary_sensor.")&&Array.isArray(e[n].attributes?.finestre_aperte))??""),Y(this._winId?e[this._winId]:void 0)}_windowMark(e){if(!e.length)return p;let n=e.some(r=>r.da_chiudere),o=e.map(r=>`${R(r.nome)}: finestra aperta da ${v(r.da,Date.now())}`).join(", ");return s`<span class=${n?"win late":"win"} title=${o} role="img" aria-label=${o}><ha-icon icon="mdi:window-open"></ha-icon></span>`}_open(e){if(this._dialog)return;let n=document.createElement("impianto-charts-dialog");n.hass=this.hass,n.entities={stove_state:this._config.stove_state??"sensor.casale_stato"},n.rooms=this._rooms,n.focusRoom=e,n.addEventListener("closed",()=>{this._dialog=void 0}),document.body.appendChild(n),this._dialog=n}_openGoals(){if(this._goals)return;let e=document.createElement("impianto-goals-dialog");e.hass=this.hass,e.rooms=this._rooms,e.addEventListener("closed",()=>{this._goals=void 0}),document.body.appendChild(e),this._goals=e}_goalTick(e){return e?s`<div class="goal" style="bottom:${($(e.target)*100).toFixed(1)}%" title=${`obiettivo ${u(e.target)} \xB0C`}></div>`:p}_valve(e){if(e.v===void 0)return s`<div class="valve none"></div>`;let n=e.v!==null&&e.v>=.5;return s`<div class=${n?"valve open":"valve"}><ha-icon icon=${e.v===null||n?"mdi:radiator":"mdi:radiator-disabled"}></ha-icon><span>${e.v===null?"\u2013":s`${Math.round(e.v)}<span class="pc"> %</span>`}</span></div>`}_column(e,n,o){let r=e.t===null&&e.h===null,l=e.t===null?"var(--secondary-text-color)":T[P(e.t)],a=e.t===null?.04:Math.max(.1,$(e.t)),d=e.room.climate?k(this.hass.states[e.room.climate]):null,m=`calc(max(${(Math.max(a,d?$(d.target):0)*100).toFixed(1)}%, 26px) + ${d?4:2}px)`,x=e.h===null?"var(--secondary-text-color)":se[F(e.h)],C=e.v===void 0?"":e.v===null?", valvola sconosciuta":e.v<.5?", valvola chiusa":`, valvola aperta al ${Math.round(e.v)} %`,M=r?`${e.room.name}: sensore non disponibile`:`${e.room.name}: ${u(e.t)} \xB0C, umidit\xE0 ${e.h===null?"\u2013":`${Math.round(e.h)} %`}${C}`;return s`
      <div class=${r?"col off":"col"} role=${r?"presentation":"button"} tabindex=${r?"-1":"0"} title=${M}
        @click=${()=>!r&&this._open(e.room.id)}
        @keydown=${y=>!r&&(y.key==="Enter"||y.key===" ")&&this._open(e.room.id)}>
        <div class=${d?"plot wgoal":"plot"}>
          ${r?p:this._trendMark(e,m)}
          <div class="bar" style="height:${(a*100).toFixed(1)}%;background:${r?"var(--divider-color)":l}">
            <span>${u(e.t)}</span>
            ${this._windowMark(n)}
          </div>
          ${this._goalTick(d)}
        </div>
        <div class="hum" style="color:${x}">${o&&e.h!==null?s`<ha-icon icon="mdi:water"></ha-icon>`:p}<span>${e.h===null?"\u2013":`${Math.round(e.h)} %`}</span></div>
        ${o?this._valve(e):p}
        <div class="nm">${z(e.room)}</div>
      </div>
    `}render(){let e=this._values();if(!e)return p;let n=U(e),o=this._target(),r=this._config.embedded===!0,l=this._windows(),a=e.some(c=>c.v!==void 0),d=new Set(e.map(c=>c.room.temperature)),m=l.filter(c=>!c.da_chiudere&&!d.has(c.stanza)),x=q(l,Date.now()),C=this._rooms.some(c=>c.climate&&this.hass.states[c.climate]),M=C||o===null||o<A||o>E?null:$(o),y=s`
      <div class="rooms ${a?"valves":""} ${e.length>8?"many":""}">
        <div class="head">
          <h3>${this._config.title??"Stanze"}</h3>
          <div class="sum">
          ${n.warmest?s`<div class="chip">Calda: <b style="color:${T.warm}">${z(n.warmest.room)} ${u(n.warmest.t)} °C</b></div>`:p}
          ${n.coolest&&n.coolest!==n.warmest?s`<div class="chip">Fredda: <b style="color:${T.cool}">${z(n.coolest.room)} ${u(n.coolest.t)} °C</b></div>`:p}
          ${n.humid.map(c=>s`<div class="chip bad">Umidità: <b>${z(c.room)} ${Math.round(c.h)} %</b></div>`)}
          ${m.map(c=>s`<div class="chip">Aperta: <b>${R(c.nome)}</b></div>`)}
          </div>
          ${C?s`<button class="goals" @click=${()=>this._openGoals()}><ha-icon icon="mdi:thermostat"></ha-icon><span>Obiettivi</span></button>`:p}
        </div>
        ${x?s`<div class="close" role="alert"><ha-icon icon="mdi:window-open"></ha-icon><span>${x}</span></div>`:p}
        <div class="area" style="--n:${e.length}">
          ${M===null?p:s`<div class="tline" style="bottom:calc(var(--below) + (100% - var(--below)) * ${M.toFixed(4)})"><span>obiettivo ${u(o)}</span></div>`}
          ${e.map(c=>this._column(c,l.filter(D=>D.stanza&&D.stanza===c.room.temperature),a))}
        </div>
      </div>
    `;return r?s`<div class="embed">${y}</div>`:s`<ha-card>${y}</ha-card>`}};_.styles=S`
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
    .goals {
      flex: none;
      display: flex;
      align-items: center;
      gap: 5px;
      min-height: 40px;
      padding: 0 12px;
      border-radius: 12px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .goals ha-icon {
      display: flex;
      --mdc-icon-size: 18px;
      color: #fb923c;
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
      position: relative;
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
    /* con la lineetta dell'obiettivo il numero sta in fondo alla colonna, dove non lo copre */
    .wgoal .bar {
      align-items: flex-end;
      padding: 0 0 5px;
    }
    /* obiettivo della stanza: lineetta appena più larga della colonna */
    .goal {
      position: absolute;
      left: 50%;
      width: min(56px, 92%);
      height: 3px;
      margin-bottom: -1.5px;
      transform: translateX(-50%);
      border-radius: 2px;
      background: var(--primary-text-color);
      box-shadow: 0 0 0 1px var(--secondary-background-color);
      z-index: 2;
      pointer-events: none;
    }
    /* freccia della tendenza appena sopra la colonna */
    .trend {
      position: absolute;
      left: 0;
      right: 0;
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
  `,h([w({attribute:!1})],_.prototype,"hass",2),h([b()],_.prototype,"_config",2),h([b()],_.prototype,"_trendPts",2);export{v as a,R as b,q as c,ge as d,fe as e,xe as f,be as g,ve as h,_e as i,ye as j,we as k,$e as l,ke as m,ze as n,L as o,ne as p,B as q,K as r,J as s,ae as t,_ as u};
