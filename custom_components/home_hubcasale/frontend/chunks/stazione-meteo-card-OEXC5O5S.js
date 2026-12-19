import{a as $,b as c}from"./chunk-UMK7LXVS.js";import{a as _,d as a,g as p,h as y}from"./chunk-QFI7OTRI.js";import{a as n}from"./chunk-LO2NM3CE.js";function k(e){let r=e.toFixed(6).replace(/0+$/,""),t=r.indexOf(".");return t<0?0:r.length-t-1}function f(e,r){let t=Math.round(r/e.step)*e.step,i=Math.min(Math.max(t,e.min),e.max);return Number(i.toFixed(k(e.step)))}function u(e,r){return r.toFixed(k(e.step)).replace(".",",")}function w(e){let r=Number(e.trim().replace(",","."));return e.trim()!==""&&Number.isFinite(r)?r:null}function z(e){return e.groups.flatMap(r=>r.settings)}function h(e,r){return e.key in r?r[e.key]:e.value}function m(e,r){let t={};for(let i of z(e))i.key in r&&r[i.key]!==i.value&&(t[i.key]=r[i.key]);return t}function S(e,r){return h(e,r)===e.default}var o=class extends y{constructor(){super(...arguments);this._config={type:"custom:stazione-meteo-card"};this._info=null;this._draft={};this._error="";this._busy=!1;this._saved=!1;this._asked=!1}setConfig(t){this._config={...t}}getCardSize(){return 8}getGridOptions(){return{columns:12,rows:"auto",min_columns:4}}static getStubConfig(){return{type:"custom:stazione-meteo-card"}}updated(){this.hass&&!this._asked&&(this._asked=!0,this._load())}async _load(){try{this._info=await this.hass.callWS({type:"home_hubcasale/stazione/info"}),this._draft={},this._error=""}catch(t){let i=t instanceof Error?t.message:t?.message??String(t);this._error=`Modulo Stazione meteo di Home Hubcasale spento o non caricato (${i}).`}}async _save(){if(!this._info||this._busy)return;let t=m(this._info,this._draft);if(Object.keys(t).length!==0){this._busy=!0;try{this._info=await this.hass.callWS({type:"home_hubcasale/stazione/update",values:t}),this._draft={},this._error="",this._saved=!0,window.setTimeout(()=>this._saved=!1,2500)}catch(i){this._error=i instanceof Error?i.message:i?.message??String(i)}finally{this._busy=!1}}}_set(t,i){this._draft={...this._draft,[t]:i},this._saved=!1}_field(t){let i=h(t,this._draft),l=t.key in this._draft&&this._draft[t.key]!==t.value;if(t.kind==="switch"){let d=i===!0;return a`<div class="row ${l?"dirty":""}">
        <ha-icon icon=${t.icon}></ha-icon>
        <div class="tx"><div class="n">${t.label}</div><div class="h">${t.help}</div></div>
        <button class="sw ${d?"on":""}" role="switch" aria-checked=${d?"true":"false"} aria-label=${t.label} @click=${()=>this._set(t.key,!d)}><span></span></button>
      </div>`}let s=Number(i),b=d=>this._set(t.key,f(t,s+d*t.step));return a`<div class="row ${l?"dirty":""}">
      <ha-icon icon=${t.icon}></ha-icon>
      <div class="tx">
        <div class="n">${t.label}</div>
        <div class="h">${t.help}${S(t,this._draft)?p:a` <button class="reset" @click=${()=>this._set(t.key,t.default)}>Valore di partenza (${u(t,Number(t.default))})</button>`}</div>
      </div>
      <div class="num">
        <button class="pm" aria-label="Diminuisci" ?disabled=${s<=t.min} @click=${()=>b(-1)}>−</button>
        <input
          inputmode="decimal"
          aria-label=${t.label}
          .value=${u(t,s)}
          @change=${d=>{let g=d.target,v=w(g.value),x=v===null?s:f(t,v);g.value=u(t,x),this._set(t.key,x)}}
        />
        <button class="pm" aria-label="Aumenta" ?disabled=${s>=t.max} @click=${()=>b(1)}>+</button>
        <span class="u">${t.unit??""}</span>
      </div>
    </div>`}render(){if(!this.hass)return p;let t=this._config.title??"Stazione meteo";if(this._error&&!this._info)return a`<ha-card><div class="pad"><div class="title">${t}</div><div class="errbox">${this._error}</div></div></ha-card>`;if(!this._info)return a`<ha-card><div class="pad"><div class="title">${t}</div><div class="muted">Carico…</div></div></ha-card>`;let i=Object.keys(m(this._info,this._draft)).length;return a`<ha-card>
      <div class="pad">
        <div class="head"><ha-icon icon="mdi:weather-cloudy-clock"></ha-icon><div class="title">${t}</div></div>
        <div class="intro">Valori usati dai flussi di Node-RED (SQM, vento, pubblicazione). Si leggono dalle entità «number» e «switch» di Home Hubcasale.</div>
        ${this._error?a`<div class="errbox">${this._error}</div>`:p}
        ${this._info.groups.map(l=>a`<section>
            <div class="gh"><ha-icon icon=${l.icon}></ha-icon>${l.title}</div>
            ${l.settings.map(s=>this._field(s))}
          </section>`)}
        <div class="bar">
          <span class="status">${this._saved?"Salvato.":i>0?`${i} ${i===1?"modifica":"modifiche"} da salvare`:""}</span>
          <button class="a" ?disabled=${i===0||this._busy} @click=${()=>this._draft={}}>Annulla</button>
          <button class="a go" ?disabled=${i===0||this._busy} @click=${()=>void this._save()}>${this._busy?"Salvo\u2026":"Salva"}</button>
        </div>
      </div>
    </ha-card>`}};o.styles=_`
    :host { display: block; color: var(--primary-text-color, #212121); }
    .pad { padding: 14px 16px 16px; }
    .head { display: flex; align-items: center; gap: 10px; }
    .title { font-size: 1.15rem; font-weight: 600; }
    .intro, .muted { color: var(--secondary-text-color, #727272); font-size: 0.85rem; margin: 4px 0 10px; line-height: 1.35; }
    .errbox { margin: 8px 0; padding: 10px; border-radius: 10px; background: rgba(220, 38, 38, 0.1); color: #b91c1c; font-size: 0.9rem; }
    section { margin-top: 14px; }
    .gh { display: flex; align-items: center; gap: 8px; font-weight: 600; padding-bottom: 6px; border-bottom: 1px solid var(--divider-color, #ddd); }
    .row { display: flex; align-items: center; gap: 12px; padding: 10px 4px; border-bottom: 1px solid var(--divider-color, #eee); }
    .row.dirty { background: rgba(245, 158, 11, 0.1); border-radius: 8px; }
    .row > ha-icon { flex: none; color: var(--secondary-text-color, #727272); }
    .tx { flex: 1; min-width: 0; }
    .n { font-size: 0.98rem; font-weight: 500; }
    .h { font-size: 0.8rem; color: var(--secondary-text-color, #727272); margin-top: 2px; line-height: 1.3; }
    .reset { border: 0; background: none; padding: 0; font: inherit; color: var(--primary-color, #03a9f4); cursor: pointer; text-decoration: underline; }
    .num { display: flex; align-items: center; gap: 6px; flex: none; }
    .num input { width: 78px; min-height: 44px; box-sizing: border-box; text-align: center; font: inherit; font-size: 1rem; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; }
    .pm { width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.3rem; cursor: pointer; }
    .pm:disabled { opacity: 0.4; cursor: default; }
    .u { min-width: 44px; font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
    .sw { flex: none; width: 56px; height: 32px; border-radius: 16px; border: 0; padding: 3px; background: rgba(127, 127, 127, 0.4); cursor: pointer; }
    .sw span { display: block; width: 26px; height: 26px; border-radius: 13px; background: #fff; transition: transform 0.15s; }
    .sw.on { background: #16a34a; }
    .sw.on span { transform: translateX(24px); }
    .bar { display: flex; align-items: center; gap: 8px; margin-top: 14px; }
    .status { flex: 1; font-size: 0.88rem; color: var(--secondary-text-color, #727272); }
    .a { min-height: 44px; padding: 0 18px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.92rem; cursor: pointer; }
    .a.go { background: #16a34a; border-color: transparent; color: #fff; }
    .a:disabled { opacity: 0.45; cursor: default; }
    ha-icon { --mdc-icon-size: 22px; }
  `,n([$({attribute:!1})],o.prototype,"hass",2),n([c()],o.prototype,"_config",2),n([c()],o.prototype,"_info",2),n([c()],o.prototype,"_draft",2),n([c()],o.prototype,"_error",2),n([c()],o.prototype,"_busy",2),n([c()],o.prototype,"_saved",2);export{o as StazioneMeteoCard};
