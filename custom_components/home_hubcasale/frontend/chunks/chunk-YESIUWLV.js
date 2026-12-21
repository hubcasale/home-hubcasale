import{a as _,b as f}from"./chunk-UMK7LXVS.js";import{a as v,d as r,g as m,h as x}from"./chunk-QFI7OTRI.js";import{a as p}from"./chunk-LO2NM3CE.js";function M(a){let t=a.toFixed(6).replace(/0+$/,""),e=t.indexOf(".");return e<0?0:t.length-e-1}function $(a,t){let e=Math.round(t/a.step)*a.step,i=Math.min(Math.max(e,a.min),a.max);return Number(i.toFixed(M(a.step)))}function y(a,t){return t.toFixed(M(a.step)).replace(".",",")}function N(a){let t=Number(a.trim().replace(",","."));return a.trim()!==""&&Number.isFinite(t)?t:null}function q(a){return a.groups.flatMap(t=>t.settings)}function k(a,t){return a.key in t?t[a.key]:a.value}function w(a,t){let e={};for(let i of q(a))i.key in t&&t[i.key]!==i.value&&(e[i.key]=t[i.key]);return e}function D(a,t){return k(a,t)===a.default}var z="stazione_meteo_sqm",I=["Automatico","indi-allsky","Manuale","Spento"],O={Automatico:"Decide l'ESP32 dai margini sul punto di rugiada (anche se Raspberry o Home Assistant sono spenti).","indi-allsky":"Come prima: comanda indi-allsky dal Raspberry.",Manuale:"Restano come li accendi tu con gli interruttori e la potenza manuale.",Spento:"Riscaldatore e ventola sempre spenti."},R=[{slug:"cupola_soglia_margine",label:"Soglia di margine",help:"Sotto questo margine dal punto di rugiada il riscaldatore parte (alla potenza minima).",icon:"mdi:thermometer-water",unit:"\xB0C",min:0,max:15,step:.5,def:4},{slug:"cupola_banda_regolazione",label:"Banda di regolazione",help:"Quanti gradi sotto la soglia servono per arrivare alla potenza massima.",icon:"mdi:arrow-expand-vertical",unit:"\xB0C",min:1,max:10,step:.5,def:4},{slug:"cupola_offset_irraggiamento",label:"Offset di irraggiamento",help:"Di quanto il guscio sta sotto l'aria nelle notti serene (condensa fuori).",icon:"mdi:weather-night",unit:"\xB0C",min:0,max:6,step:.5,def:2},{slug:"cupola_scarto_vetro",label:"Scarto del vetro (di giorno)",help:"Di giorno la regola usa l'aria della cupola meno questo scarto: il vetro sta un po' sotto l'aria interna. Pi\xF9 alto = scalda di pi\xF9.",icon:"mdi:window-closed-variant",unit:"\xB0C",min:1,max:10,step:.5,def:3},{slug:"cupola_luce_notte",label:"Luce sotto cui \xE8 notte",help:"Sotto questa luce vale la regola di notte (aria esterna e offset di irraggiamento); sopra, quella di giorno (aria della cupola e scarto del vetro).",icon:"mdi:weather-night",unit:"lx",min:1,max:2e3,step:10,def:100},{slug:"cupola_potenza_minima",label:"Potenza minima",help:"Potenza del riscaldatore quando parte.",icon:"mdi:radiator",unit:"%",min:10,max:100,step:5,def:10},{slug:"cupola_potenza_massima",label:"Potenza massima",help:"Il riscaldatore non supera questa potenza.",icon:"mdi:radiator",unit:"%",min:10,max:100,step:5,def:100},{slug:"ventola_cupola_velocita",label:"Velocit\xE0 della ventola",help:"Gira con il riscaldatore acceso e 2 minuti dopo.",icon:"mdi:fan",unit:"%",min:20,max:100,step:5,def:100},{slug:"cupola_temperatura_massima",label:"Temperatura massima della cupola",help:"Sicurezza: sopra questa temperatura il riscaldatore si spegne.",icon:"mdi:thermometer-alert",unit:"\xB0C",min:30,max:45,step:1,def:40}],E=[z,`terrazzone_${z}`];function C(a,t,e=z){return`${a}.${e}_${t}`}function s(a,t,e){for(let i of E){let o=C(t,e,i);if(o in a)return o}return C(t,e,E[0])}function A(a,t){let e=Math.round(t/a.step)*a.step,i=Math.min(Math.max(e,a.min),a.max);return Number(i.toFixed(a.step<1?1:0))}function h(a){if(!a||a.state==="unknown"||a.state==="unavailable"||a.state==="")return null;let t=Number(a.state);return Number.isFinite(t)?t:null}function H(a){return I.includes(a??"")?a:null}function P(a,t,e){let i=[a,t].filter(c=>c!==null);if(i.length===0)return"Margini non disponibili";let o=Math.min(...i),n=`${o.toFixed(1).replace(".",",")} \xB0C`;return o<e?`Margine ${n}: sotto la soglia, il riscaldatore lavora`:o<e+2?`Margine ${n}: vicino alla soglia`:`Margine ${n}: nessun rischio di condensa`}var b=class extends x{async _modo(t){await this.hass.callService("select","select_option",{entity_id:s(this.hass.states,"select","cupola_modalita"),option:t})}async _num(t,e){await this.hass.callService("number","set_value",{entity_id:s(this.hass.states,"number",t.slug),value:A(t,e)})}_numero(t){let e=h(this.hass.states[s(this.hass.states,"number",t.slug)]);if(e===null)return m;let i=o=>o.toFixed(t.step<1?1:0).replace(".",",");return r`<div class="row">
      <ha-icon icon=${t.icon}></ha-icon>
      <div class="tx"><div class="n">${t.label}</div><div class="h">${t.help}${e!==t.def?r` <button class="reset" @click=${()=>void this._num(t,t.def)}>Valore di partenza (${i(t.def)})</button>`:m}</div></div>
      <div class="num">
        <button class="pm" aria-label="Diminuisci" ?disabled=${e<=t.min} @click=${()=>void this._num(t,e-t.step)}>−</button>
        <input inputmode="decimal" aria-label=${t.label} .value=${i(e)} @change=${o=>{let n=o.target,c=Number(n.value.replace(",","."));Number.isFinite(c)?this._num(t,c):n.value=i(e)}} />
        <button class="pm" aria-label="Aumenta" ?disabled=${e>=t.max} @click=${()=>void this._num(t,e+t.step)}>+</button>
        <span class="u">${t.unit}</span>
      </div>
    </div>`}render(){if(!this.hass)return m;let t=H(this.hass.states[s(this.hass.states,"select","cupola_modalita")]?.state);if(!t)return r`<section><div class="gh"><ha-icon icon="mdi:radiator"></ha-icon>Cupola: riscaldatore e ventola</div><div class="muted">Il firmware della stazione non ha ancora la modalità automatica della cupola: appare dopo il caricamento del firmware aggiornato.</div></section>`;let e=h(this.hass.states[s(this.hass.states,"sensor","cupola_margine_interno")]),i=h(this.hass.states[s(this.hass.states,"sensor","cupola_margine_esterno")]),o=h(this.hass.states[s(this.hass.states,"sensor","cupola_margine_regolazione")]),n=h(this.hass.states[s(this.hass.states,"number","cupola_soglia_margine")])??4,c=h(this.hass.states[s(this.hass.states,"sensor","cupola_potenza_attuale")]),l=this.hass.states[s(this.hass.states,"switch","riscaldatore_cupola")]?.state==="on",g=this.hass.states[s(this.hass.states,"switch","ventola_cupola")]?.state==="on";return r`<section>
      <div class="gh"><ha-icon icon="mdi:radiator"></ha-icon>Cupola: riscaldatore e ventola</div>
      <div class="modes" role="radiogroup" aria-label="Modalità">
        ${I.map(u=>r`<button class="mode ${u===t?"on":""}" role="radio" aria-checked=${u===t?"true":"false"} @click=${()=>void this._modo(u)}>${u}</button>`)}
      </div>
      <div class="h pad">${O[t]}</div>
      <div class="state">
        <span class="chip ${l?"hot":""}">Riscaldatore ${l?"acceso":"spento"}${l&&c!==null?` al ${Math.round(c)} %`:""}</span>
        <span class="chip ${g?"hot":""}">Ventola ${g?"accesa":"spenta"}</span>
        <span class="chip">${P(o??e,o===null?i:null,n)}</span>
      </div>
      <div class="h pad">Margine interno ${e===null?"\u2014":e.toFixed(1).replace(".",",")} °C (temperatura esterna meno punto di rugiada della cupola) · esterno ${i===null?"\u2014":i.toFixed(1).replace(".",",")} °C (con l'offset di irraggiamento).${o===null?"":r` Margine che regola ora: ${o.toFixed(1).replace(".",",")} °C (di notte il più basso dei due; di giorno aria della cupola meno punto di rugiada meno scarto del vetro).`}</div>
      ${R.map(u=>this._numero(u))}
    </section>`}};b.styles=v`
    :host { display: block; color: var(--primary-text-color, #212121); }
    section { margin-top: 14px; }
    .gh { display: flex; align-items: center; gap: 8px; font-weight: 600; padding-bottom: 6px; border-bottom: 1px solid var(--divider-color, #ddd); }
    .muted { color: var(--secondary-text-color, #727272); font-size: 0.85rem; margin: 8px 0; line-height: 1.35; }
    .modes { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0 4px; }
    .mode { min-height: 44px; padding: 0 16px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font: inherit; cursor: pointer; }
    .mode.on { background: var(--primary-color, #03a9f4); border-color: transparent; color: #fff; font-weight: 600; }
    .state { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }
    .chip { padding: 6px 12px; border-radius: 16px; background: var(--secondary-background-color, #f0f0f0); font-size: 0.85rem; }
    .chip.hot { background: rgba(245, 158, 11, 0.2); }
    .pad { margin: 2px 0 6px; }
    .row { display: flex; align-items: center; gap: 12px; padding: 10px 4px; border-bottom: 1px solid var(--divider-color, #eee); }
    .row > ha-icon { flex: none; color: var(--secondary-text-color, #727272); }
    .tx { flex: 1; min-width: 0; }
    .n { font-size: 0.98rem; font-weight: 500; }
    .h { font-size: 0.8rem; color: var(--secondary-text-color, #727272); margin-top: 2px; line-height: 1.3; }
    .reset { border: 0; background: none; padding: 0; font: inherit; color: var(--primary-color, #03a9f4); cursor: pointer; text-decoration: underline; }
    .num { display: flex; align-items: center; gap: 6px; flex: none; }
    .num input { width: 78px; min-height: 44px; box-sizing: border-box; text-align: center; font: inherit; font-size: 1rem; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; }
    .pm { width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.3rem; cursor: pointer; }
    .pm:disabled { opacity: 0.4; cursor: default; }
    .u { min-width: 36px; font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
    ha-icon { --mdc-icon-size: 22px; }
  `,p([_({attribute:!1})],b.prototype,"hass",2);customElements.get("stazione-cupola-panel")||customElements.define("stazione-cupola-panel",b);var d=class extends x{constructor(){super(...arguments);this._info=null;this._draft={};this._error="";this._busy=!1;this._saved=!1;this._asked=!1}updated(){this.hass&&!this._asked&&(this._asked=!0,this._load())}async _load(){try{this._info=await this.hass.callWS({type:"home_hubcasale/stazione/info"}),this._draft={},this._error=""}catch(e){let i=e instanceof Error?e.message:e?.message??String(e);this._error=`Modulo Stazione meteo di Home Hubcasale spento o non caricato (${i}).`}}async _save(){if(!this._info||this._busy)return;let e=w(this._info,this._draft);if(Object.keys(e).length!==0){this._busy=!0;try{this._info=await this.hass.callWS({type:"home_hubcasale/stazione/update",values:e}),this._draft={},this._error="",this._saved=!0,window.setTimeout(()=>this._saved=!1,2500)}catch(i){this._error=i instanceof Error?i.message:i?.message??String(i)}finally{this._busy=!1}}}_set(e,i){this._draft={...this._draft,[e]:i},this._saved=!1}_field(e){let i=k(e,this._draft),o=e.key in this._draft&&this._draft[e.key]!==e.value;if(e.kind==="switch"){let l=i===!0;return r`<div class="row ${o?"dirty":""}">
        <ha-icon icon=${e.icon}></ha-icon>
        <div class="tx"><div class="n">${e.label}</div><div class="h">${e.help}</div></div>
        <button class="sw ${l?"on":""}" role="switch" aria-checked=${l?"true":"false"} aria-label=${e.label} @click=${()=>this._set(e.key,!l)}><span></span></button>
      </div>`}let n=Number(i),c=l=>this._set(e.key,$(e,n+l*e.step));return r`<div class="row ${o?"dirty":""}">
      <ha-icon icon=${e.icon}></ha-icon>
      <div class="tx">
        <div class="n">${e.label}</div>
        <div class="h">${e.help}${D(e,this._draft)?m:r` <button class="reset" @click=${()=>this._set(e.key,e.default)}>Valore di partenza (${y(e,Number(e.default))})</button>`}</div>
      </div>
      <div class="num">
        <button class="pm" aria-label="Diminuisci" ?disabled=${n<=e.min} @click=${()=>c(-1)}>−</button>
        <input
          inputmode="decimal"
          aria-label=${e.label}
          .value=${y(e,n)}
          @change=${l=>{let g=l.target,u=N(g.value),S=u===null?n:$(e,u);g.value=y(e,S),this._set(e.key,S)}}
        />
        <button class="pm" aria-label="Aumenta" ?disabled=${n>=e.max} @click=${()=>c(1)}>+</button>
        <span class="u">${e.unit??""}</span>
      </div>
    </div>`}render(){if(!this.hass)return m;if(this._error&&!this._info)return r`<div class="errbox">${this._error}</div>`;if(!this._info)return r`<div class="muted">Carico…</div>`;let e=Object.keys(w(this._info,this._draft)).length;return r`
      <div class="intro">Valori usati dai flussi di Node-RED (SQM, vento, pubblicazione). Si leggono dalle entità «number» e «switch» di Home Hubcasale.</div>
      ${this._error?r`<div class="errbox">${this._error}</div>`:m}
      ${this._info.groups.map(i=>r`<section>
          <div class="gh"><ha-icon icon=${i.icon}></ha-icon>${i.title}</div>
          ${i.settings.map(o=>this._field(o))}
        </section>`)}
      <stazione-cupola-panel .hass=${this.hass}></stazione-cupola-panel>
      <div class="bar">
        <span class="status">${this._saved?"Salvato.":e>0?`${e} ${e===1?"modifica":"modifiche"} da salvare`:""}</span>
        <button class="a" ?disabled=${e===0||this._busy} @click=${()=>this._draft={}}>Annulla</button>
        <button class="a go" ?disabled=${e===0||this._busy} @click=${()=>void this._save()}>${this._busy?"Salvo\u2026":"Salva"}</button>
      </div>`}};d.styles=v`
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
  `,p([_({attribute:!1})],d.prototype,"hass",2),p([f()],d.prototype,"_info",2),p([f()],d.prototype,"_draft",2),p([f()],d.prototype,"_error",2),p([f()],d.prototype,"_busy",2),p([f()],d.prototype,"_saved",2);customElements.get("stazione-meteo-form")||customElements.define("stazione-meteo-form",d);
