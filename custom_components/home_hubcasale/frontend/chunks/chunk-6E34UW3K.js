import{a as w,b as $}from"./chunk-UMK7LXVS.js";import{a as y,d as l,g as u,h as v}from"./chunk-QFI7OTRI.js";import{a as x}from"./chunk-LO2NM3CE.js";var R=[{id:"soggiorno",name:"Soggiorno",temperature:"sensor.sensore_soggiorno_temperature",humidity:"sensor.sensore_soggiorno_humidity"},{id:"cucina",name:"Cucina",temperature:"sensor.sensore_cucina_temperature",humidity:"sensor.sensore_cucina_humidity"},{id:"matrimoniale",name:"Camera matrimoniale",short:"Matrimon.",temperature:"sensor.sensore_camera_matrimoniale_temperature",humidity:"sensor.sensore_camera_matrimoniale_humidity"},{id:"matilde",name:"Camera Matilde",short:"Matilde",temperature:"sensor.sensore_camera_matilde_temperature",humidity:"sensor.sensore_camera_matilde_humidity"},{id:"camilla",name:"Camera Camilla",short:"Camilla",temperature:"sensor.sensore_camera_camilla_temperature",humidity:"sensor.sensore_camera_camilla_humidity"},{id:"bagno_blu",name:"Bagno Blu",temperature:"sensor.sensore_bagno_blu_temperature",humidity:"sensor.sensore_bagno_blu_humidity"},{id:"bagno_verde",name:"Bagno Verde",temperature:"sensor.sensore_bagno_verde_temperature",humidity:"sensor.sensore_bagno_verde_humidity"}],V=22,A=19,O=60,C=70,T=40,f=16,b=24,g={warm:"#fb923c",ok:"#4ade80",cool:"#60a5fa"};function p(r){if(r==null||r===""||r==="unknown"||r==="unavailable")return null;let n=Number(String(r).replace(",","."));return Number.isFinite(n)?n:null}function k(r){return r>=V?"warm":r<A?"cool":"ok"}function z(r){return r>=C?"bad":r>=O?"amber":r<T?"dry":"ok"}function _(r,n=f,e=b){return e<=n?0:Math.max(0,Math.min(1,(r-n)/(e-n)))}function M(r,n){return r.map(e=>({room:e,t:p(n(e.temperature)),h:p(n(e.humidity))}))}function H(r,n){return n(r.temperature)||n(r.humidity)}function D(r){let n=r.filter(i=>i.t!==null),e=r.filter(i=>i.h!==null),t=n.length?n.reduce((i,s)=>s.t>i.t?s:i):null,o=n.length?n.reduce((i,s)=>s.t<i.t?s:i):null,m=e.filter(i=>i.h>=C).sort((i,s)=>s.h-i.h),a=i=>i.length?i.reduce((s,S)=>s+S,0)/i.length:null;return{warmest:t,coolest:o,humid:m,avgT:a(n.map(i=>i.t)),avgH:a(e.map(i=>i.h))}}function d(r,n=1){return r===null?"\u2013":r.toFixed(n).replace(".",",")}function c(r){return r.short??r.name}function E(r){if(!Array.isArray(r))return R;let n=[];return r.forEach((e,t)=>{if(!e||typeof e!="object")return;let o=e,m=typeof o.name=="string"?o.name.trim():"",a=typeof o.temperature=="string"?o.temperature.trim():"",i=typeof o.humidity=="string"?o.humidity.trim():"";if(!m||!a&&!i)return;let s=typeof o.id=="string"&&o.id.trim()?o.id.trim():`stanza${t+1}`;n.push({id:s,name:m,...typeof o.short=="string"&&o.short.trim()?{short:o.short.trim()}:{},temperature:a,humidity:i})}),n.length?n:R}var I={bad:"#f87171",amber:"#fbbf24",ok:"#4ade80",dry:"#60a5fa"},h=class extends v{constructor(){super(...arguments);this._config={};this._modeId="";this._modeSought=0}setConfig(e){this._config={...e}}getCardSize(){return 5}get _rooms(){return E(this._config.rooms)}_values(){if(!this.hass)return null;let e=this._rooms,t=o=>!!o&&this.hass.states[o]!==void 0;return e.some(o=>H(o,t))?M(e,o=>this.hass.states[o]?.state):null}_target(){let e=this._config.target_entity??"climate.termostato",t=this._modeSensor();if(t){let o=p(String(t.attributes?.obiettivo??""));if(o!==null)return o}return p(String(this.hass?.states[e]?.attributes?.temperature??""))}_modeSensor(){let e=this.hass?.states??{};!this._modeId&&Date.now()-this._modeSought>3e4&&(this._modeSought=Date.now(),this._modeId=Object.keys(e).find(o=>o.startsWith("sensor.")&&e[o].attributes?.regola_col_sensore!==void 0)??"");let t=this._modeId?e[this._modeId]:void 0;return t&&t.attributes?.regola_col_sensore===!0?t:void 0}_open(e){if(this._dialog)return;let t=document.createElement("impianto-charts-dialog");t.hass=this.hass,t.entities={stove_state:this._config.stove_state??"sensor.casale_stato"},t.rooms=this._rooms,t.focusRoom=e,t.addEventListener("closed",()=>{this._dialog=void 0}),document.body.appendChild(t),this._dialog=t}_column(e){let t=e.t===null&&e.h===null,o=e.t===null?"var(--secondary-text-color)":g[k(e.t)],m=e.t===null?.04:Math.max(.1,_(e.t)),a=e.h===null?"var(--secondary-text-color)":I[z(e.h)],i=t?`${e.room.name}: sensore non disponibile`:`${e.room.name}: ${d(e.t)} \xB0C, ${e.h===null?"\u2013":Math.round(e.h)} %`;return l`
      <div class=${t?"col off":"col"} role=${t?"presentation":"button"} tabindex=${t?"-1":"0"} title=${i}
        @click=${()=>!t&&this._open(e.room.id)}
        @keydown=${s=>!t&&(s.key==="Enter"||s.key===" ")&&this._open(e.room.id)}>
        <div class="plot">
          <div class="bar" style="height:${(m*100).toFixed(1)}%;background:${t?"var(--divider-color)":o}">
            <span>${d(e.t)}</span>
          </div>
        </div>
        <div class="hum" style="color:${a}">${e.h===null?"\u2013":`${Math.round(e.h)} %`}</div>
        <div class="nm">${c(e.room)}</div>
      </div>
    `}render(){let e=this._values();if(!e)return u;let t=D(e),o=this._target(),m=this._config.embedded===!0,a=o===null||o<f||o>b?null:_(o),i=l`
      <div class="rooms">
        <div class="head">
          <h3>${this._config.title??"Stanze"}</h3>
          <div class="sum">
          ${t.warmest?l`<div class="chip">Calda: <b style="color:${g.warm}">${c(t.warmest.room)} ${d(t.warmest.t)} °C</b></div>`:u}
          ${t.coolest&&t.coolest!==t.warmest?l`<div class="chip">Fredda: <b style="color:${g.cool}">${c(t.coolest.room)} ${d(t.coolest.t)} °C</b></div>`:u}
          ${t.humid.map(s=>l`<div class="chip bad">Umidità: <b>${c(s.room)} ${Math.round(s.h)} %</b></div>`)}
          </div>
        </div>
        <div class="area" style="--n:${e.length}">
          ${a===null?u:l`<div class="tline" style="bottom:calc(var(--below) + (100% - var(--below)) * ${a.toFixed(4)})"><span>obiettivo ${d(o)}</span></div>`}
          ${e.map(s=>this._column(s))}
        </div>
      </div>
    `;return m?l`<div class="embed">${i}</div>`:l`<ha-card>${i}</ha-card>`}};h.styles=y`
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
  `,x([w({attribute:!1})],h.prototype,"hass",2),x([$()],h.prototype,"_config",2);export{R as a,H as b,E as c,h as d};
