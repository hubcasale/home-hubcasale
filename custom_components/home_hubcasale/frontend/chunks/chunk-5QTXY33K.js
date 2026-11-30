import{a as w,b as $}from"./chunk-UMK7LXVS.js";import{a as _,d as l,g as u,h as v}from"./chunk-QFI7OTRI.js";import{a as x}from"./chunk-LO2NM3CE.js";var R=[{id:"soggiorno",name:"Soggiorno",temperature:"sensor.sensore_soggiorno_temperature",humidity:"sensor.sensore_soggiorno_humidity"},{id:"cucina",name:"Cucina",temperature:"sensor.sensore_cucina_temperature",humidity:"sensor.sensore_cucina_humidity"},{id:"matrimoniale",name:"Camera matrimoniale",short:"Matrimon.",temperature:"sensor.sensore_camera_matrimoniale_temperature",humidity:"sensor.sensore_camera_matrimoniale_humidity"},{id:"matilde",name:"Camera Matilde",short:"Matilde",temperature:"sensor.sensore_camera_matilde_temperature",humidity:"sensor.sensore_camera_matilde_humidity"},{id:"camilla",name:"Camera Camilla",short:"Camilla",temperature:"sensor.sensore_camera_camilla_temperature",humidity:"sensor.sensore_camera_camilla_humidity"},{id:"bagno_blu",name:"Bagno Blu",temperature:"sensor.sensore_bagno_blu_temperature",humidity:"sensor.sensore_bagno_blu_humidity"},{id:"bagno_verde",name:"Bagno Verde",temperature:"sensor.sensore_bagno_verde_temperature",humidity:"sensor.sensore_bagno_verde_humidity"}],A=22,T=19,O=60,C=70,N=40,f=16,b=24,g={warm:"#fb923c",ok:"#4ade80",cool:"#60a5fa"};function h(t){if(t==null||t===""||t==="unknown"||t==="unavailable")return null;let i=Number(String(t).replace(",","."));return Number.isFinite(i)?i:null}function k(t){return t>=A?"warm":t<T?"cool":"ok"}function z(t){return t>=C?"bad":t>=O?"amber":t<N?"dry":"ok"}function y(t,i=f,e=b){return e<=i?0:Math.max(0,Math.min(1,(t-i)/(e-i)))}function M(t,i){return t.map(e=>({room:e,t:h(i(e.temperature)),h:h(i(e.humidity))}))}function H(t,i){return i(t.temperature)||i(t.humidity)}function E(t){let i=t.filter(n=>n.t!==null),e=t.filter(n=>n.h!==null),o=i.length?i.reduce((n,s)=>s.t>n.t?s:n):null,r=i.length?i.reduce((n,s)=>s.t<n.t?s:n):null,m=e.filter(n=>n.h>=C).sort((n,s)=>s.h-n.h),a=n=>n.length?n.reduce((s,D)=>s+D,0)/n.length:null;return{warmest:o,coolest:r,humid:m,avgT:a(i.map(n=>n.t)),avgH:a(e.map(n=>n.h))}}function d(t,i=1){return t===null?"\u2013":t.toFixed(i).replace(".",",")}function p(t){return t.short??t.name}function V(t){if(!Array.isArray(t))return R;let i=[];return t.forEach((e,o)=>{if(!e||typeof e!="object")return;let r=e,m=typeof r.name=="string"?r.name.trim():"",a=typeof r.temperature=="string"?r.temperature.trim():"",n=typeof r.humidity=="string"?r.humidity.trim():"";if(!m||!a&&!n)return;let s=typeof r.id=="string"&&r.id.trim()?r.id.trim():`stanza${o+1}`;i.push({id:s,name:m,...typeof r.short=="string"&&r.short.trim()?{short:r.short.trim()}:{},temperature:a,humidity:n})}),i.length?i:R}var F={bad:"#f87171",amber:"#fbbf24",ok:"#4ade80",dry:"#60a5fa"},c=class extends v{constructor(){super(...arguments);this._config={}}setConfig(e){this._config={...e}}getCardSize(){return 5}get _rooms(){return V(this._config.rooms)}_values(){if(!this.hass)return null;let e=this._rooms,o=r=>!!r&&this.hass.states[r]!==void 0;return e.some(r=>H(r,o))?M(e,r=>this.hass.states[r]?.state):null}_target(){let e=this._config.target_entity??"climate.termostato";return h(String(this.hass?.states[e]?.attributes?.temperature??""))}_open(e){if(this._dialog)return;let o=document.createElement("impianto-charts-dialog");o.hass=this.hass,o.entities={stove_state:this._config.stove_state??"sensor.casale_stato"},o.rooms=this._rooms,o.focusRoom=e,o.addEventListener("closed",()=>{this._dialog=void 0}),document.body.appendChild(o),this._dialog=o}_column(e){let o=e.t===null&&e.h===null,r=e.t===null?"var(--secondary-text-color)":g[k(e.t)],m=e.t===null?.04:Math.max(.1,y(e.t)),a=e.h===null?"var(--secondary-text-color)":F[z(e.h)],n=o?`${e.room.name}: sensore non disponibile`:`${e.room.name}: ${d(e.t)} \xB0C, ${e.h===null?"\u2013":Math.round(e.h)} %`;return l`
      <div class=${o?"col off":"col"} role=${o?"presentation":"button"} tabindex=${o?"-1":"0"} title=${n}
        @click=${()=>!o&&this._open(e.room.id)}
        @keydown=${s=>!o&&(s.key==="Enter"||s.key===" ")&&this._open(e.room.id)}>
        <div class="plot">
          <div class="bar" style="height:${(m*100).toFixed(1)}%;background:${o?"var(--divider-color)":r}">
            <span>${d(e.t)}</span>
          </div>
        </div>
        <div class="hum" style="color:${a}">${e.h===null?"\u2013":`${Math.round(e.h)} %`}</div>
        <div class="nm">${p(e.room)}</div>
      </div>
    `}render(){let e=this._values();if(!e)return u;let o=E(e),r=this._target(),m=this._config.embedded===!0,a=r===null||r<f||r>b?null:y(r),n=l`
      <div class="rooms">
        <div class="head">
          <h3>${this._config.title??"Stanze"}</h3>
          <div class="sum">
          ${o.warmest?l`<div class="chip">Calda: <b style="color:${g.warm}">${p(o.warmest.room)} ${d(o.warmest.t)} °C</b></div>`:u}
          ${o.coolest&&o.coolest!==o.warmest?l`<div class="chip">Fredda: <b style="color:${g.cool}">${p(o.coolest.room)} ${d(o.coolest.t)} °C</b></div>`:u}
          ${o.humid.map(s=>l`<div class="chip bad">Umidità: <b>${p(s.room)} ${Math.round(s.h)} %</b></div>`)}
          </div>
        </div>
        <div class="area" style="--n:${e.length}">
          ${a===null?u:l`<div class="tline" style="bottom:calc(var(--below) + (100% - var(--below)) * ${a.toFixed(4)})"><span>obiettivo ${d(r)}</span></div>`}
          ${e.map(s=>this._column(s))}
        </div>
      </div>
    `;return m?l`<div class="embed">${n}</div>`:l`<ha-card>${n}</ha-card>`}};c.styles=_`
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
      --below: 50px;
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
      margin-top: 12px;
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
      min-height: 10px;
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
    }
    .nm {
      margin-top: 3px;
      font-size: 11.5px;
      line-height: 1.15;
      text-align: center;
      color: var(--secondary-text-color);
      overflow-wrap: break-word;
      min-height: 14px;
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
      }
      .area {
        gap: 3px;
      }
      .nm {
        font-size: 9.5px;
        letter-spacing: -0.2px;
      }
      .hum {
        font-size: 11px;
        padding: 2px 5px;
      }
      .bar {
        font-size: 11px;
        width: 84%;
      }
      .chip {
        font-size: 12px;
        padding: 4px 10px;
      }
    }
  `,x([w({attribute:!1})],c.prototype,"hass",2),x([$()],c.prototype,"_config",2);export{R as a,H as b,V as c,c as d};
