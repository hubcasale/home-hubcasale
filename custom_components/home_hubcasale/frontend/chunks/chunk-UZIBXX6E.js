import{i as $}from"./chunk-JI4AZRJ3.js";import{a as k}from"./chunk-JXJE7AHN.js";import{a as R,b as x}from"./chunk-UMK7LXVS.js";import{a as v,d as l,g as m,h as w}from"./chunk-QFI7OTRI.js";import{a as g}from"./chunk-LO2NM3CE.js";var C=[{id:"soggiorno",name:"Soggiorno",temperature:"sensor.sensore_soggiorno_temperature",humidity:"sensor.sensore_soggiorno_humidity"},{id:"cucina",name:"Cucina",temperature:"sensor.sensore_cucina_temperature",humidity:"sensor.sensore_cucina_humidity"},{id:"matrimoniale",name:"Camera matrimoniale",short:"Matrimon.",temperature:"sensor.sensore_camera_matrimoniale_temperature",humidity:"sensor.sensore_camera_matrimoniale_humidity"},{id:"matilde",name:"Camera Matilde",short:"Matilde",temperature:"sensor.sensore_camera_matilde_temperature",humidity:"sensor.sensore_camera_matilde_humidity"},{id:"camilla",name:"Camera Camilla",short:"Camilla",temperature:"sensor.sensore_camera_camilla_temperature",humidity:"sensor.sensore_camera_camilla_humidity"},{id:"bagno_blu",name:"Bagno Blu",temperature:"sensor.sensore_bagno_blu_temperature",humidity:"sensor.sensore_bagno_blu_humidity"},{id:"bagno_verde",name:"Bagno Verde",temperature:"sensor.sensore_bagno_verde_temperature",humidity:"sensor.sensore_bagno_verde_humidity"}],I=22,N=19,V=60,z=70,P=40,b=16,_=24,f={warm:"#fb923c",ok:"#4ade80",cool:"#60a5fa"};function p(r){if(r==null||r===""||r==="unknown"||r==="unavailable")return null;let i=Number(String(r).replace(",","."));return Number.isFinite(i)?i:null}function M(r){return r>=I?"warm":r<N?"cool":"ok"}function T(r){return r>=z?"bad":r>=V?"amber":r<P?"dry":"ok"}function y(r,i=b,e=_){return e<=i?0:Math.max(0,Math.min(1,(r-i)/(e-i)))}function D(r,i){return r.map(e=>({room:e,t:p(i(e.temperature)),h:p(i(e.humidity))}))}function S(r,i){return i(r.temperature)||i(r.humidity)}function O(r){let i=r.filter(n=>n.t!==null),e=r.filter(n=>n.h!==null),t=i.length?i.reduce((n,s)=>s.t>n.t?s:n):null,o=i.length?i.reduce((n,s)=>s.t<n.t?s:n):null,d=e.filter(n=>n.h>=z).sort((n,s)=>s.h-n.h),a=n=>n.length?n.reduce((s,A)=>s+A,0)/n.length:null;return{warmest:t,coolest:o,humid:d,avgT:a(i.map(n=>n.t)),avgH:a(e.map(n=>n.h))}}function u(r,i=1){return r===null?"\u2013":r.toFixed(i).replace(".",",")}function h(r){return r.short??r.name}function E(r){if(!Array.isArray(r))return C;let i=[];return r.forEach((e,t)=>{if(!e||typeof e!="object")return;let o=e,d=typeof o.name=="string"?o.name.trim():"",a=typeof o.temperature=="string"?o.temperature.trim():"",n=typeof o.humidity=="string"?o.humidity.trim():"";if(!d||!a&&!n)return;let s=typeof o.id=="string"&&o.id.trim()?o.id.trim():`stanza${t+1}`;i.push({id:s,name:d,...typeof o.short=="string"&&o.short.trim()?{short:o.short.trim()}:{},temperature:a,humidity:n})}),i.length?i:C}var H=60,L=.2,F={bad:"#f87171",amber:"#fbbf24",ok:"#4ade80",dry:"#60a5fa"},c=class extends w{constructor(){super(...arguments);this._config={};this._trendPts={};this._trendLoadedAt=0;this._modeId="";this._modeSought=0}connectedCallback(){super.connectedCallback(),this._trendTimer=window.setInterval(()=>void this._loadTrends(),5*6e4)}disconnectedCallback(){super.disconnectedCallback(),this._trendTimer&&window.clearInterval(this._trendTimer),this._trendTimer=void 0}updated(e){e.has("hass")&&this.hass&&this._trendLoadedAt===0&&this._loadTrends()}async _loadTrends(){if(!this.hass)return;this._trendLoadedAt=Date.now();let e=[...new Set(this._rooms.map(o=>o.temperature))].filter(o=>!!o&&this.hass.states[o]!==void 0);if(!e.length)return;let t=Date.now();try{let d=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(t-(H+10)*6e4).toISOString(),end_time:new Date(t).toISOString(),entity_ids:e,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0}),a={};for(let n of e)a[n]=k(d[n]);this._trendPts=a}catch{}}_trendMark(e){let t=$(this._trendPts[e.room.temperature]??[],Date.now(),e.t,H,L);return t?t==="flat"?l`<span class="trend flat" title="stabile nell'ultima ora">=</span>`:l`<span class="trend" style="color:${t==="up"?"#ef4444":"#3b82f6"}" title=${t==="up"?"sale nell'ultima ora":"scende nell'ultima ora"}>${t==="up"?"\u25B2":"\u25BC"}</span>`:m}setConfig(e){this._config={...e}}getCardSize(){return 5}get _rooms(){return E(this._config.rooms)}_values(){if(!this.hass)return null;let e=this._rooms,t=o=>!!o&&this.hass.states[o]!==void 0;return e.some(o=>S(o,t))?D(e,o=>this.hass.states[o]?.state):null}_target(){let e=this._config.target_entity??"climate.termostato",t=this._modeSensor();if(t){let o=p(String(t.attributes?.obiettivo??""));if(o!==null)return o}return p(String(this.hass?.states[e]?.attributes?.temperature??""))}_modeSensor(){let e=this.hass?.states??{};!this._modeId&&Date.now()-this._modeSought>3e4&&(this._modeSought=Date.now(),this._modeId=Object.keys(e).find(o=>o.startsWith("sensor.")&&e[o].attributes?.regola_col_sensore!==void 0)??"");let t=this._modeId?e[this._modeId]:void 0;return t&&t.attributes?.regola_col_sensore===!0?t:void 0}_open(e){if(this._dialog)return;let t=document.createElement("impianto-charts-dialog");t.hass=this.hass,t.entities={stove_state:this._config.stove_state??"sensor.casale_stato"},t.rooms=this._rooms,t.focusRoom=e,t.addEventListener("closed",()=>{this._dialog=void 0}),document.body.appendChild(t),this._dialog=t}_column(e){let t=e.t===null&&e.h===null,o=e.t===null?"var(--secondary-text-color)":f[M(e.t)],d=e.t===null?.04:Math.max(.1,y(e.t)),a=e.h===null?"var(--secondary-text-color)":F[T(e.h)],n=t?`${e.room.name}: sensore non disponibile`:`${e.room.name}: ${u(e.t)} \xB0C, ${e.h===null?"\u2013":Math.round(e.h)} %`;return l`
      <div class=${t?"col off":"col"} role=${t?"presentation":"button"} tabindex=${t?"-1":"0"} title=${n}
        @click=${()=>!t&&this._open(e.room.id)}
        @keydown=${s=>!t&&(s.key==="Enter"||s.key===" ")&&this._open(e.room.id)}>
        <div class="plot">
          <div class="bar" style="height:${(d*100).toFixed(1)}%;background:${t?"var(--divider-color)":o}">
            ${t?m:this._trendMark(e)}
            <span>${u(e.t)}</span>
          </div>
        </div>
        <div class="hum" style="color:${a}">${e.h===null?"\u2013":`${Math.round(e.h)} %`}</div>
        <div class="nm">${h(e.room)}</div>
      </div>
    `}render(){let e=this._values();if(!e)return m;let t=O(e),o=this._target(),d=this._config.embedded===!0,a=o===null||o<b||o>_?null:y(o),n=l`
      <div class="rooms">
        <div class="head">
          <h3>${this._config.title??"Stanze"}</h3>
          <div class="sum">
          ${t.warmest?l`<div class="chip">Calda: <b style="color:${f.warm}">${h(t.warmest.room)} ${u(t.warmest.t)} °C</b></div>`:m}
          ${t.coolest&&t.coolest!==t.warmest?l`<div class="chip">Fredda: <b style="color:${f.cool}">${h(t.coolest.room)} ${u(t.coolest.t)} °C</b></div>`:m}
          ${t.humid.map(s=>l`<div class="chip bad">Umidità: <b>${h(s.room)} ${Math.round(s.h)} %</b></div>`)}
          </div>
        </div>
        <div class="area" style="--n:${e.length}">
          ${a===null?m:l`<div class="tline" style="bottom:calc(var(--below) + (100% - var(--below)) * ${a.toFixed(4)})"><span>obiettivo ${u(o)}</span></div>`}
          ${e.map(s=>this._column(s))}
        </div>
      </div>
    `;return d?l`<div class="embed">${n}</div>`:l`<ha-card>${n}</ha-card>`}};c.styles=v`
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
  `,g([R({attribute:!1})],c.prototype,"hass",2),g([x()],c.prototype,"_config",2),g([x()],c.prototype,"_trendPts",2);export{C as a,S as b,E as c,H as d,L as e,c as f};
