import{a as u,b as f}from"./chunks/chunk-UMK7LXVS.js";import{a as h,d as t,g as l,h as g}from"./chunks/chunk-QFI7OTRI.js";import{a as d}from"./chunks/chunk-LO2NM3CE.js";function y(r){return r.installed?r.disabled?{text:"Disattivata",tone:"off"}:r.state==="loaded"?{text:"Integrazione esterna \xB7 attiva",tone:"ok"}:r.state==="setup_retry"||r.state==="setup_error"||r.state==="migration_error"||r.state==="failed_unload"?{text:"Integrazione esterna \xB7 errore",tone:"error"}:{text:"Integrazione esterna \xB7 non caricata",tone:"off"}:{text:"Non installata",tone:"off"}}function _(r){if(r.external)return{key:r.key,name:r.name,icon:r.icon,description:r.description,control:"external",checked:!1,chip:y(r.external),error:null,link:`/config/integrations/integration/${r.external.domain}`};let i=r.available?r.always_on?"always":"switch":"soon",o;return r.available?r.status==="errore"?o={text:"Errore",tone:"error"}:r.status==="attivo"?o={text:"Attivo",tone:"ok"}:r.enabled?o={text:"Non avviato",tone:"error"}:o={text:"Spento",tone:"off"}:o={text:"In arrivo",tone:"soon"},{key:r.key,name:r.name,icon:r.icon,description:r.description,control:i,checked:r.always_on||r.enabled,chip:o,error:r.status==="errore"?r.error:null}}function v(r){let i=r.modules.map(_);return[...i.filter(o=>o.control!=="soon"),...i.filter(o=>o.control==="soon")]}function x(r,i,o){let n=r.modules.filter(e=>e.selectable&&e.enabled).map(e=>e.key),c=o?[...new Set([...n,i])]:n.filter(e=>e!==i),s=r.modules.map(e=>e.key);return c.filter(e=>r.modules.some(p=>p.key===e&&p.selectable)).sort((e,p)=>s.indexOf(e)-s.indexOf(p))}function b(r){let i=r.modules.filter(e=>e.status==="attivo").length,o=r.modules.filter(e=>e.status==="errore").length,n=r.modules.filter(e=>e.external).length,c=r.modules.filter(e=>!e.available&&!e.external).length,s=[`${i} ${i===1?"modulo attivo":"moduli attivi"}`];return o&&s.push(`${o} in errore`),n&&s.push(`${n} ${n===1?"esterno":"esterni"}`),c&&s.push(`${c} in arrivo`),s.join(" \xB7 ")}var a=class extends g{constructor(){super(...arguments);this.narrow=!1;this._busy=!1;this._asked=!1}updated(){this.hass&&!this._asked&&(this._asked=!0,this._load())}async _load(){try{this._info=await this.hass.callWS({type:"home_hubcasale/info"}),this._error=void 0}catch(o){this._error=m(o)}}async _toggle(o,n){if(!(!this._info||this._busy)){this._busy=!0;try{this._info=await this.hass.callWS({type:"home_hubcasale/set_modules",modules:x(this._info,o.key,n)}),this._error=void 0}catch(c){this._error=m(c),await this._load()}finally{this._busy=!1}}}render(){return t`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Home Hubcasale</div>
        ${this._info?t`<div class="version">v${this._info.version}</div>`:l}
      </div>
      <div class="content">
        ${this._error?t`<div class="banner error">${this._error}</div>`:l}
        ${this._info?this._renderInfo(this._info):this._error?l:t`<div class="loading">Caricamento…</div>`}
      </div>
    `}_renderInfo(o){return o.loaded?t`
      <div class="intro">
        <div class="summary">${b(o)}</div>
        <div class="hint">Un modulo spento non crea entità, ma i suoi dati salvati restano. Un modulo in errore non ferma gli altri. Dopo aver acceso o spento un modulo con delle schede, ricarica la pagina.</div>
      </div>
      <div class="card">
        ${v(o).map(n=>this._renderRow(n))}
      </div>
      ${this._busy?t`<div class="busy">Applico le modifiche…</div>`:l}
    `:t`<div class="banner error">L'integrazione non è caricata: controlla il registro di Home Assistant.</div>`}_renderRow(o){return t`
      <div class="row ${o.control==="soon"?"soon":""}">
        <ha-icon .icon=${o.icon}></ha-icon>
        <div class="text">
          <div class="name">${o.name} <span class="chip ${o.chip.tone}">${o.chip.text}</span></div>
          <div class="desc">${o.description}</div>
          ${o.error?t`<div class="err">${o.error}</div>`:l}
        </div>
        <div class="control">
          ${o.control==="switch"?t`<ha-switch
                .checked=${o.checked}
                .disabled=${this._busy}
                @change=${n=>this._toggle(o,n.target.checked)}
              ></ha-switch>`:o.control==="always"?t`<span class="always">Sempre acceso</span>`:o.control==="external"&&o.link?t`<button class="open" @click=${()=>k(o.link)}>Apri</button>`:l}
        </div>
      </div>
    `}};a.styles=h`
    :host {
      display: block;
      min-height: 100vh;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
    }
    .toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      height: var(--header-height, 56px);
      padding: 0 12px;
      background: var(--app-header-background-color, var(--primary-color));
      color: var(--app-header-text-color, #fff);
      box-sizing: border-box;
    }
    .title { font-size: 20px; flex: 1; }
    .version { font-size: 14px; opacity: 0.8; }
    .content { max-width: 760px; margin: 0 auto; padding: 16px; box-sizing: border-box; }
    .intro { margin: 4px 4px 16px; }
    .summary { font-size: 18px; font-weight: 500; }
    .hint { color: var(--secondary-text-color); font-size: 14px; margin-top: 4px; }
    .card {
      background: var(--ha-card-background, var(--card-background-color, #fff));
      border-radius: var(--ha-card-border-radius, 12px);
      border: 1px solid var(--divider-color, #e0e0e0);
      overflow: hidden;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 16px;
      min-height: 56px;
      border-bottom: 1px solid var(--divider-color, #e0e0e0);
    }
    .row:last-child { border-bottom: none; }
    .row.soon { opacity: 0.6; }
    ha-icon { color: var(--state-icon-color, var(--primary-color)); flex: none; }
    .text { flex: 1; min-width: 0; }
    .name { font-size: 16px; font-weight: 500; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .desc { color: var(--secondary-text-color); font-size: 14px; margin-top: 2px; }
    .err { color: var(--error-color, #db4437); font-size: 13px; margin-top: 4px; word-break: break-word; }
    .control { flex: none; }
    .always { color: var(--secondary-text-color); font-size: 13px; }
    .open {
      font: inherit; font-size: 14px; font-weight: 500; min-height: 40px; padding: 0 16px; border-radius: 20px; cursor: pointer;
      border: 1px solid var(--divider-color, #ccc); background: transparent; color: var(--primary-color);
    }
    .chip { font-size: 12px; font-weight: 500; padding: 2px 8px; border-radius: 10px; }
    .chip.ok { background: rgba(var(--rgb-success-color, 67, 160, 71), 0.15); color: var(--success-color, #43a047); }
    .chip.off { background: rgba(127, 127, 127, 0.15); color: var(--secondary-text-color); }
    .chip.error { background: rgba(var(--rgb-error-color, 219, 68, 55), 0.15); color: var(--error-color, #db4437); }
    .chip.soon { background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12); color: var(--primary-color); }
    .banner { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; }
    .banner.error { background: rgba(var(--rgb-error-color, 219, 68, 55), 0.12); color: var(--error-color, #db4437); }
    .loading, .busy { color: var(--secondary-text-color); padding: 16px 4px; }
  `,d([u({attribute:!1})],a.prototype,"hass",2),d([u({type:Boolean})],a.prototype,"narrow",2),d([f()],a.prototype,"_info",2),d([f()],a.prototype,"_error",2),d([f()],a.prototype,"_busy",2);function k(r){history.pushState(null,"",r),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function m(r){return r&&typeof r=="object"&&"message"in r?String(r.message):String(r)}customElements.get("home-hubcasale-panel")||customElements.define("home-hubcasale-panel",a);
