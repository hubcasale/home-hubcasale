import"./chunk-3BZMA7JA.js";import{a as n,b as a}from"./chunk-UMK7LXVS.js";import{a as s,d as e,g as r,h as o}from"./chunk-QFI7OTRI.js";import{a as i}from"./chunk-LO2NM3CE.js";var t=class extends o{constructor(){super(...arguments);this._config={type:"custom:stazione-meteo-card"}}setConfig(c){this._config={...c}}getCardSize(){return 8}getGridOptions(){return{columns:12,rows:"auto",min_columns:4}}static getStubConfig(){return{type:"custom:stazione-meteo-card"}}render(){return this.hass?e`<ha-card>
      <div class="pad">
        <div class="head"><ha-icon icon="mdi:weather-cloudy-clock"></ha-icon><div class="title">${this._config.title??"Stazione meteo"}</div></div>
        <stazione-meteo-form .hass=${this.hass}></stazione-meteo-form>
      </div>
    </ha-card>`:r}};t.styles=s`
    :host { display: block; color: var(--primary-text-color, #212121); }
    .pad { padding: 14px 16px 16px; }
    .head { display: flex; align-items: center; gap: 10px; }
    .title { font-size: 1.15rem; font-weight: 600; }
  `,i([n({attribute:!1})],t.prototype,"hass",2),i([a()],t.prototype,"_config",2);export{t as StazioneMeteoCard};
