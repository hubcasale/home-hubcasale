import{b as _}from"./chunk-WPP4IH5A.js";import{a as p,b as z}from"./chunk-UMK7LXVS.js";import{a as y,d,e as A,g as l,h as v}from"./chunk-QFI7OTRI.js";import{a as u}from"./chunk-LO2NM3CE.js";function L(r,n){if(!n)return;let e=r.states[n];if(!e)return;let t=parseFloat(e.state);return Number.isFinite(t)?t:void 0}function $(r,n){if(!n)return;let e=r.states[n];if(!e)return;let t=parseFloat(e.state);return Number.isFinite(t)?(e.attributes.unit_of_measurement||"").toLowerCase()==="kw"?t*1e3:t:void 0}function T(r,n,e){if(typeof n=="number")return n;if(typeof n=="string"){let t=L(r,n);if(t!==void 0)return t}return e}function N(r,n,e){if(typeof n=="number")return n;if(typeof n=="string"){let t=$(r,n);if(t!==void 0)return t}return e}function w(r,n,e){return Math.min(e,Math.max(n,r))}function D(r,n){if(!n)return;let e=r.states[n];if(!e)return;let t=parseFloat(e.state);return Number.isFinite(t)?(e.attributes.unit_of_measurement||"").toLowerCase()==="wh"?t/1e3:t:void 0}function j(r,n){if(!n)return;let e=r.states[n];if(!e)return;let t=parseFloat(e.state);if(!Number.isFinite(t))return;let i=(e.attributes.unit_of_measurement||"").toLowerCase();return i==="ms"?t/1e3:i==="min"?t*60:i==="h"?t*3600:t}function K(r){let n=Math.max(0,Math.round(r)),e=Math.floor(n/3600),t=Math.floor(n%3600/60),i=n%60,s=a=>String(a).padStart(2,"0");return`${s(e)}:${s(t)}:${s(i)}`}var U={EUR:"\u20AC",USD:"$",GBP:"\xA3",CHF:"CHF"};function V(r){let n=r.config?.currency;return n&&U[n]?U[n]:n??"\u20AC"}var it={EUR:"mdi:currency-eur",USD:"mdi:currency-usd",GBP:"mdi:currency-gbp",JPY:"mdi:currency-jpy"};function J(r){let n=r.config?.currency;return n&&it[n]||"mdi:cash"}var k=120,q=150,W=q*2,Q=q;function M(r,n){let e=(n-90)*Math.PI/180;return{x:Q+r*Math.cos(e),y:Q+r*Math.sin(e)}}var h=class extends v{constructor(){super(...arguments);this.entities={};this.config={type:"gauge"}}static gradient(e,t,i,s,a){let c=e.toFixed(1),f=t.toFixed(1),m=(e/2).toFixed(1);return a?`conic-gradient(from 0deg,transparent 0deg,${i} ${f}deg,${s} ${m}deg,${i} ${c}deg,transparent ${c}deg,transparent 360deg)`:`conic-gradient(from 0deg,${i} 0deg,${s} ${m}deg,${i} ${(e-t).toFixed(1)}deg,transparent ${c}deg,transparent 360deg)`}static ticks(){let e=k,t=k+9;return Array.from({length:10},(i,s)=>s*36).map(i=>{let s=M(e,i),a=M(t,i);return A`<line
        x1=${s.x}
        y1=${s.y}
        x2=${a.x}
        y2=${a.y}
        stroke="rgba(255,255,255,0.45)"
        stroke-width="1.5"
      />`})}static limitMarker(e){let t=w(e,0,100)*3.6,i=M(k-17,t),s=M(k+13,t);return A`<line
      x1=${i.x}
      y1=${i.y}
      x2=${s.x}
      y2=${s.y}
      stroke="#ffd600"
      stroke-width="4"
      stroke-linecap="round"
    />`}static socPointer(e){let t=w(e,0,100)*3.6,i=M(k-2,t),s=M(k+14,t-5),a=M(k+14,t+5),c=((t-8)%360+360)%360,f=M(k+7,c),m=c>90&&c<270,b=m?c+180:c,g=m?"start":"end";return A`
      <polygon
        points="${i.x},${i.y} ${s.x},${s.y} ${a.x},${a.y}"
        fill="#ffffff"
        stroke="#1c1c1c"
        stroke-width="0.75"
      />
      <text
        x=${f.x}
        y=${f.y}
        dy="4"
        text-anchor=${g}
        transform="rotate(${b} ${f.x} ${f.y})"
        font-size="15"
        font-weight="700"
        fill="#ffffff"
      >
        ${e.toFixed(0)}%
      </text>
    `}render(){if(!this.hass)return l;let e=this.entities,t=$(this.hass,e.wallbox_power),i=$(this.hass,e.battery_power),s=L(this.hass,e.battery_soc),a=N(this.hass,e.wallbox_max,7400),c=T(this.hass,e.charge_limit,void 0),f=t!==void 0&&a>0,m=i!==void 0&&a>0,b=s!==void 0,g=f?w(t/a,0,1):0,x=m?w(i/a,0,1):0,P=g*360,R=x*360,G=Math.min(P/3,30),F=Math.min(R/3,30),X=f&&t>0||m&&i>0?8-7.4*(f?g:x):999,E=h.gradient(P,G,"#e65100","#ffb74d",!0),tt=h.gradient(R,F,"#f57f17","#ffee58",!0),Y=b?w(s/100,0,1)*360:0,et=b?`conic-gradient(from 0deg,#66bb6a 0deg,#66bb6a ${Y.toFixed(1)}deg,rgba(255, 255, 255, 0.1) ${Y.toFixed(1)}deg,rgba(255, 255, 255, 0.1) 360deg)`:"transparent",I=f&&m&&t>0?Math.round(i/t*100):void 0,nt=`
      --ecf-soc-gradient: ${et};
      --ecf-wallbox-gradient: ${E};
      --ecf-battery-gradient: ${tt};
      --ecf-wallbox-duration: ${X}s;
      --ecf-battery-duration: ${X}s;
    `;return d`
      <div class="ring-wrap">
        <div class="ring" style=${nt}>
          <div class="ring-layer ring-soc"></div>
          <div class="ring-layer ring-wallbox"></div>
          <div class="ring-layer ring-battery"></div>
          <div class="label">
            ${s!==void 0?d`<div class="soc">${s.toFixed(0)}%</div>`:l}
            ${m?d`<div class="battery">${(i/1e3).toFixed(2)} kW</div>`:l}
            ${f?d`<div class="wallbox">
                  ${(t/1e3).toFixed(2)} kW${I!==void 0?d` · ${I}%`:l}
                </div>`:l}
          </div>
        </div>
        ${b?A`
              <svg class="overlay" viewBox="0 0 ${W} ${W}">
                ${h.ticks()}
                ${c!==void 0?h.limitMarker(c):l}
                ${h.socPointer(s)}
              </svg>
            `:l}
      </div>
    `}};h.styles=y`
    :host {
      display: flex;
      justify-content: center;
      padding: 8px 0;
    }
    .ring-wrap {
      position: relative;
      width: ${W}px;
      height: ${W}px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ring {
      position: relative;
      width: 240px;
      height: 240px;
      border-radius: 50%;
      background: var(--ecf-bg, #1c1c1c);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .overlay {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .ring-layer {
      position: absolute;
      inset: 0;
      border-radius: 50%;
    }
    .ring-soc {
      background: var(--ecf-soc-gradient);
      -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 14px), #000 calc(100% - 14px));
      mask: radial-gradient(farthest-side, transparent calc(100% - 14px), #000 calc(100% - 14px));
      z-index: 0;
    }
    .ring-wallbox {
      background: var(--ecf-wallbox-gradient);
      -webkit-mask: radial-gradient(
        farthest-side,
        transparent calc(100% - 34px),
        #000 calc(100% - 34px),
        #000 calc(100% - 20px),
        transparent calc(100% - 20px)
      );
      mask: radial-gradient(
        farthest-side,
        transparent calc(100% - 34px),
        #000 calc(100% - 34px),
        #000 calc(100% - 20px),
        transparent calc(100% - 20px)
      );
      animation: ecf-spin var(--ecf-wallbox-duration, 999s) linear infinite;
      z-index: 1;
    }
    .ring-battery {
      background: var(--ecf-battery-gradient);
      -webkit-mask: radial-gradient(
        farthest-side,
        transparent calc(100% - 54px),
        #000 calc(100% - 54px),
        #000 calc(100% - 40px),
        transparent calc(100% - 40px)
      );
      mask: radial-gradient(
        farthest-side,
        transparent calc(100% - 54px),
        #000 calc(100% - 54px),
        #000 calc(100% - 40px),
        transparent calc(100% - 40px)
      );
      animation: ecf-spin var(--ecf-battery-duration, 999s) linear infinite;
      z-index: 2;
    }
    @keyframes ecf-spin {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }
    .label {
      position: relative;
      z-index: 3;
      text-align: center;
      font-family: var(--paper-font-body1_-_font-family, inherit);
    }
    .soc {
      font-size: 26px;
      font-weight: bold;
      color: var(--ecf-soc-color, #ffffff);
      line-height: 1.2;
    }
    .battery {
      font-size: 26px;
      font-weight: bold;
      color: var(--ecf-battery-text, #66bb6a);
      line-height: 1.2;
    }
    .wallbox {
      font-size: 15px;
      font-weight: bold;
      color: var(--ecf-wallbox-text, #ff9800);
      line-height: 1.2;
      margin-top: 2px;
    }
  `,u([p({attribute:!1})],h.prototype,"hass",2),u([p({attribute:!1})],h.prototype,"entities",2),u([p({attribute:!1})],h.prototype,"config",2),h=u([_("ecf-gauge-ring")],h);var C=class extends v{constructor(){super(...arguments);this.entities={};this.config={type:"stats"}}_tile(e,t,i){return d`
      <div class="tile">
        <ha-icon icon=${e}></ha-icon>
        <div class="value">${t}</div>
        <div class="label">${i}</div>
      </div>
    `}render(){if(!this.hass)return l;let e=this.entities,t=D(this.hass,e.session_energy),i=j(this.hass,e.session_time),s=L(this.hass,e.session_cost);if(s===void 0&&t!==void 0&&e.energy_cost_per_kwh!==void 0){let c=T(this.hass,e.energy_cost_per_kwh);c!==void 0&&(s=t*c)}let a=[t!==void 0?this._tile("mdi:lightning-bolt-outline",`${t.toFixed(2)} kWh`,"Energia"):l,i!==void 0?this._tile("mdi:timer-outline",K(i),"Tempo"):l,s!==void 0?this._tile(J(this.hass),`${s.toFixed(2)} ${V(this.hass)}`,"Costo"):l].filter(c=>c!==l);return a.length===0?l:d`<div class="grid">${a}</div>`}};C.styles=y`
    :host {
      display: block;
    }
    .grid {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: 1fr;
      gap: 8px;
      padding: 0 8px 8px;
    }
    .tile {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 2px;
    }
    ha-icon {
      color: var(--secondary-text-color);
      margin-bottom: 2px;
    }
    .value {
      font-size: 16px;
      font-weight: 600;
      color: var(--primary-text-color);
    }
    .label {
      font-size: 11px;
      color: var(--secondary-text-color);
    }
  `,u([p({attribute:!1})],C.prototype,"hass",2),u([p({attribute:!1})],C.prototype,"entities",2),u([p({attribute:!1})],C.prototype,"config",2),C=u([_("ecf-stats-grid")],C);var o=class extends v{constructor(){super(...arguments);this.entities={};this.config={type:"energy_flow"}}static pct(e,t){return{left:`${e/o.BOX_W*100}%`,top:`${t/o.BOX_H*100}%`}}_node(e,t,i,s,a){let{left:c,top:f}=o.pct(s,a);return d`
      <div class="node" style="left:${c};top:${f}">
        <ha-icon icon=${e}></ha-icon>
        <div class="value">${(t/1e3).toFixed(2)} kW</div>
        <div class="label">${i}</div>
      </div>
    `}_line(e,t,i,s,a,c,f){let m=w(Math.abs(a)/c,0,1),b=Math.abs(a)>0,g=b?3-2.5*m:999,x=b?`animation: ecf-flow-dash ${g}s linear infinite; animation-direction: ${f?"reverse":"normal"};`:"";return A`<line x1=${e} y1=${t} x2=${i} y2=${s} style=${x}></line>`}render(){if(!this.hass)return l;let e=this.entities,t=$(this.hass,e.wallbox_power);if(t===void 0)return l;let i=N(this.hass,e.wallbox_max,7400),s=[],a=$(this.hass,e.solar_power);a!==void 0&&s.push({icon:"mdi:solar-power",label:"Solare",watts:a,reverse:!1});let c=$(this.hass,e.grid_power);c!==void 0&&s.push({icon:"mdi:transmission-tower",label:"Rete",watts:c,reverse:!1});let f=$(this.hass,e.home_battery_power);if(f!==void 0&&s.push({icon:"mdi:home-battery",label:"Batteria casa",watts:f,reverse:f<0}),s.length===0)return d`
        <div class="wrap">
          ${this._node("mdi:car-electric",t,"Auto",o.RIGHT_X,o.RIGHT_Y)}
        </div>
      `;let m=s.length,b=s.map((g,x)=>(x+1)/(m+1)*o.BOX_H);return d`
      <div class="wrap">
        <svg viewBox="0 0 ${o.BOX_W} ${o.BOX_H}">
          ${s.map((g,x)=>this._line(o.LEFT_X,b[x],o.RIGHT_X,o.RIGHT_Y,g.watts,i,g.reverse))}
        </svg>
        ${s.map((g,x)=>this._node(g.icon,g.watts,g.label,o.LEFT_X,b[x]))}
        ${this._node("mdi:car-electric",t,"Auto",o.RIGHT_X,o.RIGHT_Y)}
      </div>
    `}};o.styles=y`
    :host {
      display: block;
    }
    .wrap {
      position: relative;
      width: 100%;
      max-width: 320px;
      margin: 0 auto;
      aspect-ratio: 240 / 200;
    }
    svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    line {
      stroke: var(--ecf-flow-line-color, #555);
      stroke-width: 2;
      stroke-dasharray: 6 6;
    }
    @keyframes ecf-flow-dash {
      to {
        stroke-dashoffset: -24;
      }
    }
    .node {
      position: absolute;
      transform: translate(-50%, -50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 1px;
      width: 64px;
    }
    .node ha-icon {
      color: var(--secondary-text-color);
      --mdc-icon-size: 20px;
    }
    .node .value {
      font-size: 12px;
      font-weight: 600;
      color: var(--primary-text-color);
      white-space: nowrap;
    }
    .node .label {
      font-size: 10px;
      color: var(--secondary-text-color);
    }
  `,o.BOX_W=240,o.BOX_H=200,o.LEFT_X=40,o.RIGHT_X=200,o.RIGHT_Y=100,u([p({attribute:!1})],o.prototype,"hass",2),u([p({attribute:!1})],o.prototype,"entities",2),u([p({attribute:!1})],o.prototype,"config",2),o=u([_("ecf-energy-flow")],o);var st=[{key:"wallbox_power",label:"Potenza wallbox"},{key:"wallbox_max",label:"Potenza massima wallbox (W, o id entit\xE0)",numberOrEntity:!0},{key:"battery_power",label:"Potenza alla batteria"},{key:"battery_soc",label:"Percentuale batteria"},{key:"charge_limit",label:"Limite di ricarica preimpostato (%, o id entit\xE0)",numberOrEntity:!0},{key:"session_energy",label:"Energia sessione"},{key:"session_time",label:"Tempo sessione"},{key:"session_cost",label:"Costo sessione (se gi\xE0 calcolato)"},{key:"energy_cost_per_kwh",label:"Prezzo per kWh (numero, o id entit\xE0)",numberOrEntity:!0},{key:"grid_power",label:"Potenza rete",hint:"per il flusso energia"},{key:"solar_power",label:"Potenza fotovoltaico",hint:"per il flusso energia"},{key:"home_battery_power",label:"Potenza batteria di casa",hint:"per il flusso energia"}],rt={gauge:"Quadrante rotante",stats:"Statistiche (energia / tempo / costo)",energy_flow:"Flusso energia",controls:"Comandi (non ancora attivo)"},Z=["gauge","stats","energy_flow"];function B(r,n){r.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}function ot(r){let n=r?r.filter(t=>Z.includes(t.type)):[],e=new Set(n.map(t=>t.type));for(let t of Z)e.has(t)||n.push({type:t,enabled:!1});return n}var H=class extends v{setConfig(n){this._config=n}_entityChanged(n,e){let t={...this._config.entities,[n]:e===""?void 0:e};B(this,{...this._config,entities:t})}_numberOrEntityChanged(n,e){let t=e.trim()===""?void 0:e.trim();if(typeof t=="string"){let s=Number(t);Number.isFinite(s)&&t!==""&&(t=s)}let i={...this._config.entities,[n]:t};B(this,{...this._config,entities:i})}_toggleModule(n,e){let t=e.map((i,s)=>s===n?{...i,enabled:i.enabled===!1}:i);B(this,{...this._config,modules:t})}_moveModule(n,e,t){let i=n+e;if(i<0||i>=t.length)return;let s=[...t];[s[n],s[i]]=[s[i],s[n]],B(this,{...this._config,modules:s})}render(){if(!this._config||!this.hass)return l;let n=this._config.entities??{},e=ot(this._config.modules);return d`
      <div class="section">Entità</div>
      ${st.map(t=>t.numberOrEntity?d`
              <div class="field-label">${t.label}</div>
              <input
                class="plain-input"
                type="text"
                .value=${String(n[t.key]??"")}
                @change=${i=>this._numberOrEntityChanged(t.key,i.target.value)}
              />
            `:d`
              ${t.hint?d`<div class="hint">${t.hint}</div>`:l}
              <ha-entity-picker
                .hass=${this.hass}
                .label=${t.label}
                .value=${n[t.key]??""}
                allow-custom-entity
                @value-changed=${i=>this._entityChanged(t.key,i.detail.value)}
              ></ha-entity-picker>
            `)}

      <div class="section">Moduli</div>
      ${e.map((t,i)=>d`
          <div class="module-row">
            <ha-icon-button
              .disabled=${i===0}
              .path=${"M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"}
              @click=${()=>this._moveModule(i,-1,e)}
            ></ha-icon-button>
            <ha-icon-button
              .disabled=${i===e.length-1}
              .path=${"M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"}
              @click=${()=>this._moveModule(i,1,e)}
            ></ha-icon-button>
            <span class="module-name">${rt[t.type]}</span>
            <ha-switch
              .checked=${t.enabled!==!1}
              @change=${()=>this._toggleModule(i,e)}
            ></ha-switch>
          </div>
        `)}
    `}};H.styles=y`
    :host {
      display: block;
    }
    .section {
      margin: 16px 0 8px;
      font-weight: 600;
      color: var(--primary-text-color);
    }
    .hint {
      font-size: 12px;
      color: var(--secondary-text-color);
      margin: -4px 0 6px;
    }
    ha-entity-picker {
      display: block;
      margin-bottom: 8px;
    }
    .field-label {
      font-size: 12px;
      color: var(--secondary-text-color);
      margin: 4px 0 2px;
    }
    .plain-input {
      display: block;
      width: 100%;
      box-sizing: border-box;
      margin-bottom: 8px;
      padding: 10px 12px;
      font-size: 14px;
      font-family: inherit;
      color: var(--primary-text-color);
      background: var(--card-background-color, #1c1c1c);
      border: 1px solid var(--divider-color, #444);
      border-radius: 4px;
    }
    .plain-input:focus {
      outline: none;
      border-color: var(--primary-color, #03a9f4);
    }
    .module-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 0;
      border-bottom: 1px solid var(--divider-color, #444);
    }
    .module-name {
      flex: 1;
    }
    .module-row ha-icon-button {
      --mdc-icon-button-size: 32px;
    }
  `,u([p({attribute:!1})],H.prototype,"hass",2),u([z()],H.prototype,"_config",2),H=u([_("ev-charge-flow-card-editor")],H);var S=[{type:"gauge",enabled:!0},{type:"energy_flow",enabled:!0},{type:"stats",enabled:!0},{type:"controls",enabled:!1}];var at="ev-charge-flow-card",O=class extends v{setConfig(n){if(!n||typeof n!="object")throw new Error("ev-charge-flow-card: configurazione non valida");if(n.modules!==void 0&&!Array.isArray(n.modules))throw new Error("ev-charge-flow-card: 'modules' deve essere un elenco");this._config={...n,entities:n.entities??{},modules:n.modules??S}}getCardSize(){let n=(this._config?.modules??[]).filter(e=>e.enabled!==!1);return Math.max(1,n.length*2)}static getConfigElement(){return document.createElement("ev-charge-flow-card-editor")}static getStubConfig(){return{type:`custom:${at}`,entities:{},modules:S}}_renderModule(n){if(n.enabled===!1)return l;switch(n.type){case"gauge":return d`<ecf-gauge-ring
          .hass=${this.hass}
          .entities=${this._config.entities}
          .config=${n}
        ></ecf-gauge-ring>`;case"stats":return d`<ecf-stats-grid
          .hass=${this.hass}
          .entities=${this._config.entities}
          .config=${n}
        ></ecf-stats-grid>`;case"energy_flow":return d`<ecf-energy-flow
          .hass=${this.hass}
          .entities=${this._config.entities}
          .config=${n}
        ></ecf-energy-flow>`;default:return l}}render(){return!this._config||!this.hass?l:d`
      <ha-card>
        <div class="modules">
          ${(this._config.modules??[]).map(n=>this._renderModule(n))}
        </div>
      </ha-card>
    `}};O.styles=y`
    :host {
      display: block;
    }
    .modules {
      display: flex;
      flex-direction: column;
      padding: 8px 0;
    }
  `,u([p({attribute:!1})],O.prototype,"hass",2),u([z()],O.prototype,"_config",2);export{O as EvChargeFlowCard};
