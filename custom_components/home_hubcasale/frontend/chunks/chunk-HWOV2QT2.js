import{a as k,b as d}from"./chunk-UMK7LXVS.js";import{a as _,d as a,g as u,h as y}from"./chunk-QFI7OTRI.js";import{a as s}from"./chunk-LO2NM3CE.js";function $(e){let i=e.toFixed(6).replace(/0+$/,""),t=i.indexOf(".");return t<0?0:i.length-t-1}function f(e,i){let t=Math.round(i/e.step)*e.step,r=Math.min(Math.max(t,e.min),e.max);return Number(r.toFixed($(e.step)))}function p(e,i){return i.toFixed($(e.step)).replace(".",",")}function w(e){let i=Number(e.trim().replace(",","."));return e.trim()!==""&&Number.isFinite(i)?i:null}function S(e){return e.groups.flatMap(i=>i.settings)}function h(e,i){return e.key in i?i[e.key]:e.value}function m(e,i){let t={};for(let r of S(e))r.key in i&&i[r.key]!==r.value&&(t[r.key]=i[r.key]);return t}function I(e,i){return h(e,i)===e.default}var o=class extends y{constructor(){super(...arguments);this._info=null;this._draft={};this._error="";this._busy=!1;this._saved=!1;this._asked=!1}updated(){this.hass&&!this._asked&&(this._asked=!0,this._load())}async _load(){try{this._info=await this.hass.callWS({type:"home_hubcasale/stazione/info"}),this._draft={},this._error=""}catch(t){let r=t instanceof Error?t.message:t?.message??String(t);this._error=`Modulo Stazione meteo di Home Hubcasale spento o non caricato (${r}).`}}async _save(){if(!this._info||this._busy)return;let t=m(this._info,this._draft);if(Object.keys(t).length!==0){this._busy=!0;try{this._info=await this.hass.callWS({type:"home_hubcasale/stazione/update",values:t}),this._draft={},this._error="",this._saved=!0,window.setTimeout(()=>this._saved=!1,2500)}catch(r){this._error=r instanceof Error?r.message:r?.message??String(r)}finally{this._busy=!1}}}_set(t,r){this._draft={...this._draft,[t]:r},this._saved=!1}_field(t){let r=h(t,this._draft),l=t.key in this._draft&&this._draft[t.key]!==t.value;if(t.kind==="switch"){let n=r===!0;return a`<div class="row ${l?"dirty":""}">
        <ha-icon icon=${t.icon}></ha-icon>
        <div class="tx"><div class="n">${t.label}</div><div class="h">${t.help}</div></div>
        <button class="sw ${n?"on":""}" role="switch" aria-checked=${n?"true":"false"} aria-label=${t.label} @click=${()=>this._set(t.key,!n)}><span></span></button>
      </div>`}let c=Number(r),b=n=>this._set(t.key,f(t,c+n*t.step));return a`<div class="row ${l?"dirty":""}">
      <ha-icon icon=${t.icon}></ha-icon>
      <div class="tx">
        <div class="n">${t.label}</div>
        <div class="h">${t.help}${I(t,this._draft)?u:a` <button class="reset" @click=${()=>this._set(t.key,t.default)}>Valore di partenza (${p(t,Number(t.default))})</button>`}</div>
      </div>
      <div class="num">
        <button class="pm" aria-label="Diminuisci" ?disabled=${c<=t.min} @click=${()=>b(-1)}>−</button>
        <input
          inputmode="decimal"
          aria-label=${t.label}
          .value=${p(t,c)}
          @change=${n=>{let g=n.target,v=w(g.value),x=v===null?c:f(t,v);g.value=p(t,x),this._set(t.key,x)}}
        />
        <button class="pm" aria-label="Aumenta" ?disabled=${c>=t.max} @click=${()=>b(1)}>+</button>
        <span class="u">${t.unit??""}</span>
      </div>
    </div>`}render(){if(!this.hass)return u;if(this._error&&!this._info)return a`<div class="errbox">${this._error}</div>`;if(!this._info)return a`<div class="muted">Carico…</div>`;let t=Object.keys(m(this._info,this._draft)).length;return a`
      <div class="intro">Valori usati dai flussi di Node-RED (SQM, vento, pubblicazione). Si leggono dalle entità «number» e «switch» di Home Hubcasale.</div>
      ${this._error?a`<div class="errbox">${this._error}</div>`:u}
      ${this._info.groups.map(r=>a`<section>
          <div class="gh"><ha-icon icon=${r.icon}></ha-icon>${r.title}</div>
          ${r.settings.map(l=>this._field(l))}
        </section>`)}
      <div class="bar">
        <span class="status">${this._saved?"Salvato.":t>0?`${t} ${t===1?"modifica":"modifiche"} da salvare`:""}</span>
        <button class="a" ?disabled=${t===0||this._busy} @click=${()=>this._draft={}}>Annulla</button>
        <button class="a go" ?disabled=${t===0||this._busy} @click=${()=>void this._save()}>${this._busy?"Salvo\u2026":"Salva"}</button>
      </div>`}};o.styles=_`
    :host { display: block; color: var(--primary-text-color, #212121); }
    .intro, .muted { color: var(--secondary-text-color, #727272); font-size: 0.85rem; margin: 4px 0 10px; line-height: 1.35; }
    .errbox { margin: 8px 0; padding: 10px; border-radius: 10px; background: rgba(220, 38, 38, 0.1); color: #b91c1c; font-size: 0.9rem; }
    section { margin-top: 14px; }
    section:first-of-type { margin-top: 4px; }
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
  `,s([k({attribute:!1})],o.prototype,"hass",2),s([d()],o.prototype,"_info",2),s([d()],o.prototype,"_draft",2),s([d()],o.prototype,"_error",2),s([d()],o.prototype,"_busy",2),s([d()],o.prototype,"_saved",2);customElements.get("stazione-meteo-form")||customElements.define("stazione-meteo-form",o);
