import{a as h,b as d}from"./chunk-LKDQEPGD.js";import{a as f,d as r,f as c,g as b}from"./chunk-PQVU6EKV.js";import{a as l}from"./chunk-LO2NM3CE.js";var L=[1,3,5,10,15,30,60,120],O=[0,10,20,30,60],F=["light","switch","fan","input_boolean"],Y=["non_disponibile","spenta","in_corso","tenuta","timer_disattivato"];function Z(i){return Y.includes(String(i))?i:"non_disponibile"}function I(i){let o=Math.max(0,Math.ceil(i/1e3)),t=Math.floor(o/3600),e=Math.floor(o%3600/60),n=o%60,s=String(e).padStart(2,"0"),a=String(n).padStart(2,"0");return t>0?`${t}:${s}:${a}`:`${s}:${a}`}function y(i){if(i<60)return`${i} min`;let o=Math.floor(i/60),t=i%60;return t===0?`${o} h`:`${o} h ${t} min`}function D(i){if(typeof i!="string"||i==="unknown"||i==="unavailable"||i==="")return null;let o=Date.parse(i);return Number.isNaN(o)?null:o}function M(i,o,t){let e=i.entities,n=o[i.entity]?.state,s=e.stato?o[e.stato]:void 0,a=Z(s?.state??i.status),u=Number(e.durata?o[e.durata]?.state:NaN),p=Number.isFinite(u)&&u>0?Math.round(u):i.minutes,g=D(e.scadenza?o[e.scadenza]?.state:i.end),w=(e.attivo?o[e.attivo]?.state:i.enabled?"on":"off")==="on",N=n==="on",C="off",E=`Spenta \xB7 timer ${y(p)}${w?"":" (disattivato)"}`,R=null;if(n==="unavailable"||n===void 0||a==="non_disponibile")C="bad",E="Non disponibile";else if(N)if(a==="in_corso"&&g!==null){let T=Math.max(0,g-t);C="running",E=T>0?`Spegne tra ${I(T)}`:"Sta per spegnersi",R=Math.min(1,T/(p*6e4))}else a==="tenuta"?(C="held",E="Tenuta accesa"):(C="idle",E="Accesa \xB7 timer disattivato");return{key:i.key,entity:i.entity,name:i.name,on:N,tone:C,subtitle:E,progress:R,running:a==="in_corso",held:a==="tenuta",timerOn:w,minutes:p}}function P(i){return i.held?{icon:"mdi:timer-lock-outline",label:`${i.name}: tenuta accesa`}:i.running?{icon:"mdi:timer-outline",label:`${i.name}: ${i.subtitle.toLowerCase()}`}:{icon:"mdi:timer-off-outline",label:`${i.name}: timer disattivato`}}var K=[5,10,15,30,60,120];function j(i,o){return o?i.filter(t=>t.on):i}function W(i,o){if(i.length===0)return"Nessuna luce: aggiungine una con l'ingranaggio.";let t=i.filter(a=>a.on).length,e=i.filter(a=>a.running).length,n=i.filter(a=>a.held).length,s=[t===0?"Tutte spente":`${t} ${t===1?"accesa":"accese"}`];return e&&s.push(`${e} timer in corso`),n&&s.push(`${n} ${n===1?"tenuta accesa":"tenute accese"}`),o||s.push("timer disattivati"),s.join(" \xB7 ")}function z(i){return i.split(".",1)[0]}function tt(i){return/^[a-z_]+\.[a-z0-9_]+$/.test(i)&&F.includes(z(i))}function et(i,o){return tt(i.entity)?o.filter(t=>t.entity===i.entity).length>1?"Questa luce \xE8 gi\xE0 nell'elenco.":!Number.isInteger(i.minutes)||i.minutes<1||i.minutes>720?"La durata deve essere tra 1 minuto e 12 ore.":i.motions.length>6?"Al massimo 6 sensori per luce.":i.motions.some(t=>!/^(binary_sensor|input_boolean)\.[a-z0-9_]+$/.test(t))?"Un sensore di movimento non \xE8 valido.":null:"Scegli una luce, presa o ventola valida."}function H(i){for(let o of i){let t=et(o,i);if(t)return`${o.name||o.entity}: ${t}`}return null}function U(i,o){let t=o?.trim()||i.split(".")[1].replace(/_/g," ").replace(/^./,e=>e.toUpperCase());return{entity:i,name:t,minutes:5,enabled:!0,motions:[],warn_seconds:0}}function q(i,o){return Object.values(i).filter(t=>F.includes(z(t.entity_id))&&!o.includes(t.entity_id)).map(t=>({id:t.entity_id,name:String(t.attributes.friendly_name??t.entity_id)})).sort((t,e)=>t.name.localeCompare(e.name,"it"))}var it=["motion","occupancy","presence","door","opening","garage_door","window"];function V(i,o=[]){return Object.values(i).filter(t=>z(t.entity_id)==="binary_sensor"&&it.includes(String(t.attributes.device_class))&&!o.includes(t.entity_id)).map(t=>({id:t.entity_id,name:String(t.attributes.friendly_name??t.entity_id)})).sort((t,e)=>t.name.localeCompare(e.name,"it"))}function S(i,o){let t=i[o]?.attributes.friendly_name;return typeof t=="string"&&t?t:o}function B(i){if(i.runs===0)return"Nessuna accensione negli ultimi giorni.";let o=[`${i.runs} ${i.runs===1?"accensione":"accensioni"}`,`${i.expired} spente dal timer`,`${i.manual} a mano`];return i.avg_minutes!==null&&o.push(`durata media ${String(i.avg_minutes).replace(".",",")} min`),o.join(" \xB7 ")}function A(i){return Math.min(720,Math.max(1,Math.round(i)))}function Q(i){return{title:typeof i.title=="string"?i.title:"",only_on:i.only_on===!0,header:i.header!==!1,display:i.display==="tile"?"tile":"button",color:typeof i.color=="string"&&i.color!=="none"?i.color:"",lights:Array.isArray(i.lights)?i.lights.map(String):[]}}function X(i,o){let t={...i},e=(u,p,g)=>{g?t[u]=p:delete t[u]},n=typeof o.title=="string"?o.title.trim():"";e("title",n,n!==""),e("only_on",!0,o.only_on===!0),e("header",!1,o.header===!1),e("display","tile",o.display==="tile");let s=typeof o.color=="string"?o.color.trim():"";e("color",s,s!==""&&s!=="none");let a=Array.isArray(o.lights)?o.lights.map(String):[];return e("lights",a,a.length>0),t}var G={red:"#f44336",pink:"#e91e63",purple:"#926bc7","deep-purple":"#6e41ab",indigo:"#3f51b5",blue:"#2196f3","light-blue":"#03a9f4",cyan:"#00bcd4",teal:"#009688",green:"#4caf50","light-green":"#8bc34a",lime:"#cddc39",yellow:"#ffeb3b",amber:"#ffc107",orange:"#ff9800","deep-orange":"#ff6f22",brown:"#795548","light-grey":"#bdbdbd",grey:"#9e9e9e","dark-grey":"#606060","blue-grey":"#607d8b",black:"#000000",white:"#ffffff"};function J(i){if(typeof i!="string")return;let o=i.trim().toLowerCase();if(!(!o||o==="none"||o==="default")){if(o==="primary"||o==="accent")return`var(--${o}-color)`;if(G[o])return`var(--${o}-color, ${G[o]})`;if(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(o)||/^(rgb|hsl)a?\([0-9\s.,%/]+\)$/.test(o))return o}}var nt={title:"Titolo",only_on:"All'inizio mostra solo le luci accese",header:"Mostra titolo e pulsanti",display:"Senza titolo: come si presenta la luce",color:"Colore della scheda",lights:"Luci da mostrare (nessuna = tutte)"},ot={only_on:"Con il pulsante in alto si passa comunque a tutte le luci.",header:"Disattivalo per inserire una luce dentro un'altra scheda, senza intestazione.",display:"Vale solo senza titolo: il pulsante compare a luce accesa e apre un popup; la tessera resta sempre visibile.",color:"Tinge lo sfondo e il bordo della scheda, come un blocco colorato della plancia; le tessere delle luci restano come sono. Nessuno lascia l'aspetto del tema.",lights:"Per mostrare solo alcune luci in questa scheda. Durate, sensori e avvisi si regolano dall'ingranaggio della scheda."},$=class extends b{constructor(){super(...arguments);this._config={type:"custom:luci-timer-card"};this._info=null;this._loading=!1;this._failed=!1}setConfig(t){this._config={...t}}updated(){this.hass&&!this._info&&!this._loading&&!this._failed&&this._load()}async _load(){this._loading=!0;try{let t={type:"home_hubcasale/luci/info"};typeof this._config.entry_id=="string"&&this._config.entry_id&&(t.entry_id=this._config.entry_id),this._info=await this.hass.callWS(t)}catch{this._failed=!0}finally{this._loading=!1}}_onForm(t){t.stopPropagation();let e=X(this._config,t.detail.value);this._config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}_schema(){let t=[{name:"title",selector:{text:{}}},{name:"only_on",selector:{boolean:{}}},{name:"header",selector:{boolean:{}}},{name:"display",selector:{select:{mode:"dropdown",options:[{value:"button",label:"Pulsante del timer (apre un popup)"},{value:"tile",label:"Tessera compatta"}]}}},{name:"color",selector:{ui_color:{include_none:!0}}}],e=(this._info?.lights??[]).map(n=>({value:n.entity,label:n.name}));return e.length>0&&t.push({name:"lights",selector:{select:{multiple:!0,mode:"list",options:e}}}),t}render(){return this.hass?r`<ha-form
      .hass=${this.hass}
      .data=${Q(this._config)}
      .schema=${this._schema()}
      .computeLabel=${t=>nt[t.name]??t.name}
      .computeHelper=${t=>ot[t.name]??""}
      @value-changed=${t=>this._onForm(t)}
    ></ha-form>`:c}};$.styles=f`
    :host { display: block; }
  `,l([h({attribute:!1})],$.prototype,"hass",2),l([d()],$.prototype,"_config",2),l([d()],$.prototype,"_info",2);customElements.get("luci-timer-card-editor")||customElements.define("luci-timer-card-editor",$);var k=f`
  :host {
    position: fixed;
    inset: 0;
    z-index: 10000;
    color: var(--primary-text-color, #212121);
    font-family: var(--paper-font-body1_-_font-family, Roboto, Helvetica, Arial, sans-serif);
  }
  .backdrop {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12px;
    box-sizing: border-box;
  }
  .panel {
    background: var(--card-background-color, #fff);
    border-radius: 16px;
    width: 100%;
    max-width: 560px;
    max-height: min(88vh, 780px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
  }
  .panel.wide {
    max-width: 760px;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px;
    border-bottom: 1px solid var(--divider-color, #e0e0e0);
  }
  .title {
    font-size: 1.1rem;
    font-weight: 600;
  }
  .x {
    border: 0;
    background: transparent;
    color: inherit;
    font-size: 1.1rem;
    cursor: pointer;
    padding: 6px 10px;
    border-radius: 8px;
  }
  .x:hover {
    background: var(--secondary-background-color, #f0f0f0);
  }
  .body {
    overflow: auto;
    padding: 12px 16px 16px;
  }
  .foot {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    padding: 10px 16px;
    border-top: 1px solid var(--divider-color, #e0e0e0);
  }
  .btn {
    border: 1px solid var(--divider-color, #ccc);
    background: var(--secondary-background-color, #f4f4f4);
    color: inherit;
    border-radius: 10px;
    padding: 8px 14px;
    font-size: 0.9rem;
    cursor: pointer;
  }
  .btn.primary {
    background: var(--primary-color, #03a9f4);
    color: #fff;
    border-color: transparent;
  }
  .btn:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .err {
    margin-top: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    background: rgba(220, 38, 38, 0.12);
    color: #b91c1c;
    font-size: 0.85rem;
  }
  .ok {
    margin-top: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    background: rgba(22, 163, 74, 0.12);
    color: #166534;
    font-size: 0.85rem;
  }
  .empty {
    padding: 24px 8px;
    text-align: center;
    color: var(--secondary-text-color, #727272);
  }
`;var m=class extends b{constructor(){super(...arguments);this.openKey="";this._lights=[];this._master=!0;this._open="";this._add="";this._mot="";this._busy=!1;this._error="";this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._lights=this.info.lights.map(t=>({entity:t.entity,name:t.name,minutes:t.minutes,enabled:t.enabled,motions:[...t.motions],warn_seconds:t.warn_seconds})),this._master=this.info.enabled,this._open=this.openKey}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_patch(t,e){this._lights=this._lights.map(n=>n.entity===t?{...n,...e}:n)}_remove(t){this._lights=this._lights.filter(e=>e.entity!==t),this._open===t&&(this._open="")}_addLight(){let t=this._add.trim();if(!t)return;if(this._lights.some(n=>n.entity===t)){this._error="Questa luce \xE8 gi\xE0 nell'elenco.";return}if(!this.hass.states[t]&&!/^[a-z_]+\.[a-z0-9_]+$/.test(t)){this._error="Scegli un'entit\xE0 dall'elenco.";return}let e=this.hass.states[t]?.attributes.friendly_name;this._lights=[...this._lights,U(t,typeof e=="string"?e:void 0)],this._open=t,this._add="",this._error=""}async _save(){let t=H(this._lights);if(t){this._error=t;return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"home_hubcasale/luci/update",entry_id:this.info.entry_id,enabled:this._master,lights:this._lights}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){let n=e instanceof Error?e.message:e?.message??String(e);this._error=`Impossibile salvare: ${n}`}finally{this._busy=!1}}_editor(t){let e=V(this.hass.states,t.motions),n=z(t.entity)==="light";return r`
      <div class="ed">
        <div class="link"><ha-icon icon="mdi:link-variant"></ha-icon>Collegata a <b>${S(this.hass.states,t.entity)}</b> <code>${t.entity}</code> · ora ${this.hass.states[t.entity]?.state==="on"?"accesa":this.hass.states[t.entity]?.state==="off"?"spenta":"non disponibile"}</div>
        <label class="f">Nome<input class="txt" .value=${t.name} @change=${s=>this._patch(t.entity,{name:s.target.value.trim()||t.name})} /></label>
        <div class="f">Durata del timer
          <div class="chips">
            ${L.map(s=>r`<button class=${t.minutes===s?"chip on":"chip"} @click=${()=>this._patch(t.entity,{minutes:s})}>${y(s)}</button>`)}
          </div>
          <div class="step">
            <button class="st" aria-label="Meno" @click=${()=>this._patch(t.entity,{minutes:A(t.minutes-1)})}>−</button>
            <input class="num" inputmode="numeric" .value=${String(t.minutes)} @change=${s=>{let a=Number(s.target.value.replace(",","."));this._patch(t.entity,{minutes:Number.isFinite(a)?A(a):t.minutes})}} />
            <span class="u">min</span>
            <button class="st" aria-label="Più" @click=${()=>this._patch(t.entity,{minutes:A(t.minutes+1)})}>+</button>
          </div>
        </div>
        <div class="row"><div class="t"><div class="lab">Timer attivo</div><div class="hint">Se è spento la luce resta accesa finché non la spegni.</div></div>
          <button class=${t.enabled?"sw on":"sw"} role="switch" aria-checked=${t.enabled?"true":"false"} aria-label="Timer attivo" @click=${()=>this._patch(t.entity,{enabled:!t.enabled})}><span class="knob"></span></button></div>
        <div class="f">Sensori di movimento o porte (facoltativi)
          <div class="chips">
            ${t.motions.map(s=>r`<span class="tag">${S(this.hass.states,s)}<button aria-label=${`Togli ${s}`} @click=${()=>this._patch(t.entity,{motions:t.motions.filter(a=>a!==s)})}>✕</button></span>`)}
            ${t.motions.length===0?r`<span class="hint">Nessuno</span>`:c}
          </div>
          <div class="addrow">
            <input class="txt" list=${`dl-mot-${t.entity}`} placeholder="binary_sensor.nome" .value=${this._mot} @input=${s=>this._mot=s.target.value} />
            <datalist id=${`dl-mot-${t.entity}`}>${e.map(s=>r`<option value=${s.id}>${s.name}</option>`)}</datalist>
            <button class="btn" ?disabled=${!this._mot.trim()} @click=${()=>{let s=this._mot.trim();s&&!t.motions.includes(s)&&this._patch(t.entity,{motions:[...t.motions,s]}),this._mot=""}}>Aggiungi</button>
          </div>
          <span class="hint">Alla scadenza, se uno di questi è ancora attivo, il timer riparte invece di spegnere.</span>
        </div>
        ${n?r`<div class="f">Avviso prima dello spegnimento
              <div class="chips">${O.map(s=>r`<button class=${t.warn_seconds===s?"chip on":"chip"} @click=${()=>this._patch(t.entity,{warn_seconds:s})}>${s===0?"Nessuno":`${s} s prima`}</button>`)}</div>
              <span class="hint">La luce si abbassa un istante per avvisare che sta per spegnersi.</span></div>`:c}
        <button class="btn del" @click=${()=>this._remove(t.entity)}>Togli dall'elenco</button>
      </div>`}render(){if(!this.info)return c;let t=H(this._lights),e=q(this.hass.states,this._lights.map(n=>n.entity));return r`
      <div class="backdrop" @click=${n=>n.target===n.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze timer luci">
          <div class="head"><div class="title">Preferenze dei timer</div><button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button></div>
          <div class="body">
            <div class="row"><div class="t"><div class="lab">Timer attivi</div><div class="hint">Interruttore generale: spento, nessuna luce si spegne da sola.</div></div>
              <button class=${this._master?"sw on":"sw"} role="switch" aria-checked=${this._master?"true":"false"} aria-label="Timer attivi" @click=${()=>this._master=!this._master}><span class="knob"></span></button></div>

            <div class="sec">Luci con timer</div>
            ${this._lights.length===0?r`<div class="empty">Nessuna luce: aggiungine una qui sotto.</div>`:c}
            ${this._lights.map(n=>r`
                <div class="item">
                  <button class="head2" aria-expanded=${this._open===n.entity?"true":"false"} @click=${()=>this._open=this._open===n.entity?"":n.entity}>
                    <span class="nm">${n.name}<span class="eid">${n.entity}</span></span>
                    <span class="meta">${n.enabled?y(n.minutes):"timer spento"}${n.motions.length?` \xB7 ${n.motions.length} ${n.motions.length===1?"sensore":"sensori"}`:""}</span>
                    <span class="chev">${this._open===n.entity?"\u25BE":"\u25B8"}</span>
                  </button>
                  ${this._open===n.entity?this._editor(n):c}
                </div>`)}

            <div class="sec">Aggiungi una luce</div>
            <div class="addrow">
              <input class="txt" list="dl-add" placeholder="light.nome, switch.nome…" .value=${this._add} @input=${n=>this._add=n.target.value} />
              <datalist id="dl-add">${e.map(n=>r`<option value=${n.id}>${n.name}</option>`)}</datalist>
              <button class="btn primary" ?disabled=${!this._add.trim()} @click=${()=>this._addLight()}>Aggiungi</button>
            </div>

            ${t?r`<div class="err">${t}</div>`:c}
            ${this._error?r`<div class="err">${this._error}</div>`:c}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||!!t} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>`}};m.styles=[k,f`
      .sec { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 16px 0 6px; }
      .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0; }
      .t { flex: 1; min-width: 0; } .lab { font-size: 0.95rem; }
      .hint { font-size: 0.78rem; color: var(--secondary-text-color, #727272); margin-top: 2px; line-height: 1.3; }
      .sw { flex: none; width: 52px; height: 30px; border-radius: 15px; border: 0; background: var(--disabled-color, #bdbdbd); position: relative; cursor: pointer; transition: background 0.2s; }
      .sw.on { background: var(--primary-color, #03a9f4); }
      .sw .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
      .sw.on .knob { transform: translateX(22px); }
      .item { border: 1px solid var(--divider-color, #ddd); border-radius: 12px; margin-bottom: 8px; overflow: hidden; }
      .head2 { width: 100%; display: flex; align-items: center; gap: 10px; padding: 12px 14px; min-height: 48px; background: transparent; border: 0; color: inherit; cursor: pointer; text-align: left; font-size: 0.95rem; }
      .nm { flex: 1; font-weight: 500; display: flex; flex-direction: column; min-width: 0; }
      .eid { font-weight: 400; font-size: 0.75rem; color: var(--secondary-text-color, #727272); overflow: hidden; text-overflow: ellipsis; }
      .link { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 12px; padding: 10px 12px; border-radius: 10px; background: var(--secondary-background-color, #f2f2f2); font-size: 0.85rem; }
      .link ha-icon { --mdc-icon-size: 18px; }
      .link code { font-size: 0.78rem; color: var(--secondary-text-color, #727272); } .meta { color: var(--secondary-text-color, #727272); font-size: 0.85rem; } .chev { color: var(--secondary-text-color, #727272); }
      .ed { padding: 4px 14px 14px; border-top: 1px solid var(--divider-color, #eee); }
      .f { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; font-size: 0.85rem; color: var(--secondary-text-color, #727272); }
      .txt { box-sizing: border-box; width: 100%; padding: 11px 12px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); font-size: 0.95rem; min-height: 44px; }
      .chips { display: flex; gap: 8px; flex-wrap: wrap; }
      .chip { min-height: 44px; padding: 0 14px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: var(--primary-text-color, #212121); font-size: 0.9rem; cursor: pointer; }
      .chip.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .step { display: flex; align-items: center; gap: 8px; }
      .st { width: 48px; height: 48px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: var(--primary-text-color, #212121); font-size: 1.3rem; cursor: pointer; }
      .num { width: 76px; text-align: center; padding: 11px 6px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); font-size: 1rem; }
      .u { color: var(--secondary-text-color, #727272); }
      .del { margin-top: 14px; color: #b91c1c; }
      .addrow { display: flex; gap: 8px; } .addrow .txt { flex: 1; }
      .tag { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 6px 0 12px; border-radius: 18px; background: var(--secondary-background-color, #eee); color: var(--primary-text-color, #212121); font-size: 0.85rem; }
      .tag button { border: 0; background: transparent; color: inherit; width: 30px; height: 30px; border-radius: 15px; cursor: pointer; }
    `],l([h({attribute:!1})],m.prototype,"hass",2),l([h({attribute:!1})],m.prototype,"info",2),l([h()],m.prototype,"openKey",2),l([d()],m.prototype,"_lights",2),l([d()],m.prototype,"_master",2),l([d()],m.prototype,"_open",2),l([d()],m.prototype,"_add",2),l([d()],m.prototype,"_mot",2),l([d()],m.prototype,"_busy",2),l([d()],m.prototype,"_error",2);customElements.get("luci-settings-dialog")||customElements.define("luci-settings-dialog",m);var _=class extends b{constructor(){super(...arguments);this.openKey="";this._now=Date.now();this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._tick=window.setInterval(()=>this._now=Date.now(),1e3)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._tick&&window.clearInterval(this._tick)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_act(t,e){let n={type:"home_hubcasale/luci/action",entry_id:this.info.entry_id,entity:this.openKey,action:t};e&&(n.minutes=e),this.hass.callWS(n)}_openSettings(){this.dispatchEvent(new CustomEvent("settings",{detail:this.openKey})),this._close()}render(){let t=this.info?.lights.find(u=>u.entity===this.openKey);if(!t)return c;let e=M(t,this.hass.states,this._now),n=e.running&&t.entities.scadenza?Date.parse(this.hass.states[t.entities.scadenza]?.state??""):NaN,s=Number.isFinite(n)?Math.max(0,n-this._now):null,a=t.entities.attivo?this.hass.states[t.entities.attivo]?.state==="on":t.enabled;return r`
      <div class="backdrop" @click=${u=>u.target===u.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label=${`Timer ${e.name}`}>
          <div class="head"><div class="title">${e.name}</div><button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button></div>
          <div class="body">
            <div class="big ${e.tone}">
              ${e.running&&s!==null?r`<div class="num">${I(s)}</div><div class="cap">alla chiusura · timer da ${y(e.minutes)}</div>`:e.held?r`<div class="txt">Tenuta accesa</div><div class="cap">Non si spegne da sola finché non la spegni</div>`:e.on?r`<div class="txt">Accesa</div><div class="cap">Timer disattivato</div>`:r`<div class="txt">Spenta</div><div class="cap">Timer da ${y(e.minutes)} quando la accendi</div>`}
              ${e.progress!==null?r`<div class="bar"><i style="width:${(e.progress*100).toFixed(1)}%"></i></div>`:c}
            </div>

            ${e.on?r`<div class="grid">
                  <button class="b" @click=${()=>this._act("extend",5)}>+5 min</button>
                  <button class="b" @click=${()=>this._act("extend",15)}>+15 min</button>
                  ${e.held?r`<button class="b" @click=${()=>this._act("release")}>Riprendi timer</button>`:r`<button class="b" @click=${()=>this._act("hold")}>Tieni accesa</button>`}
                  <button class="b off" @click=${()=>{this._act("off_now")}}>Spegni ora</button>
                </div>
                <div class="sec">Spegni tra…</div>
                <div class="chips">${K.map(u=>r`<button class="chip" @click=${()=>this._act("start",u)}>${y(u)}</button>`)}</div>`:r`<div class="grid one"><button class="b primary" @click=${()=>this._act("on")}>Accendi con il timer</button></div>`}

            <div class="row">
              <div><div class="lab">Timer attivo</div><div class="hint">Collegato a ${S(this.hass.states,t.entity)} (${t.entity})</div></div>
              <button class=${a?"sw on":"sw"} role="switch" aria-checked=${a?"true":"false"} aria-label="Timer attivo"
                @click=${()=>t.entities.attivo&&void this.hass.callService("switch",a?"turn_off":"turn_on",{entity_id:t.entities.attivo})}><span class="knob"></span></button>
            </div>
            <button class="link" @click=${()=>this._openSettings()}>Durata, sensori e avviso…</button>
          </div>
        </div>
      </div>`}};_.styles=[k,f`
      .panel { max-width: 460px; }
      .big { text-align: center; padding: 14px 10px 10px; border-radius: 16px; background: var(--secondary-background-color, #f2f2f2); }
      .big.running { background: rgba(245, 158, 11, 0.14); }
      .big.held { background: rgba(96, 165, 250, 0.15); }
      .num { font-size: 3.2rem; font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1.1; }
      .txt { font-size: 1.6rem; font-weight: 600; }
      .cap { font-size: 0.85rem; color: var(--secondary-text-color, #727272); margin-top: 4px; }
      .bar { height: 8px; border-radius: 4px; background: rgba(127, 127, 127, 0.25); margin: 12px 4px 4px; overflow: hidden; }
      .bar i { display: block; height: 100%; background: #f59e0b; transition: width 1s linear; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; }
      .grid.one { grid-template-columns: 1fr; }
      .b { min-height: 56px; border-radius: 14px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: var(--primary-text-color, #212121); font-size: 1rem; cursor: pointer; }
      .b.off { color: #b91c1c; }
      .b.primary { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .sec { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 16px 0 8px; }
      .chips { display: flex; flex-wrap: wrap; gap: 8px; }
      .chip { min-height: 48px; padding: 0 16px; border-radius: 24px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: var(--primary-text-color, #212121); font-size: 0.95rem; cursor: pointer; }
      .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--divider-color, #eee); }
      .lab { font-size: 0.95rem; } .hint { font-size: 0.75rem; color: var(--secondary-text-color, #727272); margin-top: 2px; }
      .sw { flex: none; width: 56px; height: 32px; border-radius: 16px; border: 0; background: var(--disabled-color, #bdbdbd); position: relative; cursor: pointer; transition: background 0.2s; }
      .sw.on { background: var(--primary-color, #03a9f4); }
      .sw .knob { position: absolute; top: 4px; left: 4px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
      .sw.on .knob { transform: translateX(24px); }
      .link { margin-top: 12px; min-height: 48px; width: 100%; border: 0; background: transparent; color: var(--primary-color, #03a9f4); font-size: 0.95rem; cursor: pointer; }
    `],l([h({attribute:!1})],_.prototype,"hass",2),l([h({attribute:!1})],_.prototype,"info",2),l([h()],_.prototype,"openKey",2),l([d()],_.prototype,"_now",2);customElements.get("luci-light-dialog")||customElements.define("luci-light-dialog",_);var v=class extends b{constructor(){super(...arguments);this._stats=null;this._error="";this._applied=new Set;this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._load()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}async _load(){try{this._stats=await this.hass.callWS({type:"home_hubcasale/luci/stats",entry_id:this.info.entry_id})}catch(t){this._error=`Impossibile leggere le statistiche: ${t instanceof Error?t.message:t?.message??String(t)}`}}async _apply(t,e,n){if(e)try{await this.hass.callService("number","set_value",{entity_id:e,value:n}),this._applied=new Set([...this._applied,t]),this.dispatchEvent(new CustomEvent("saved"))}catch(s){this._error=`Impossibile cambiare la durata: ${s instanceof Error?s.message:String(s)}`}}render(){return r`
      <div class="backdrop" @click=${t=>t.target===t.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Statistiche timer luci">
          <div class="head"><div class="title">Statistiche (30 giorni)</div><button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button></div>
          <div class="body">
            ${this._stats===null&&!this._error?r`<div class="empty">Carico…</div>`:c}
            ${this._stats?this.info.lights.map(t=>{let e=this._stats[t.key];return e?r`
                    <div class="card">
                      <div class="nm">${t.name}</div>
                      <div class="ln">${B(e)}</div>
                      ${e.advice?r`<div class="adv">${e.advice}</div>`:c}
                      ${e.suggested_minutes&&!this._applied.has(t.key)?r`<button class="btn primary" @click=${()=>void this._apply(t.key,t.entities.durata,e.suggested_minutes)}>Usa ${e.suggested_minutes} minuti</button>`:c}
                      ${this._applied.has(t.key)?r`<div class="okbox">Durata aggiornata.</div>`:c}
                    </div>`:c}):c}
            ${this._error?r`<div class="err">${this._error}</div>`:c}
          </div>
        </div>
      </div>`}};v.styles=[k,f`
      .card { padding: 12px 14px; margin-bottom: 10px; border: 1px solid var(--divider-color, #ddd); border-radius: 12px; }
      .nm { font-weight: 600; } .ln { font-size: 0.85rem; color: var(--secondary-text-color, #727272); margin-top: 3px; }
      .adv { margin-top: 6px; font-size: 0.9rem; } .card .btn { margin-top: 8px; min-height: 44px; }
      .okbox { margin-top: 8px; font-size: 0.85rem; color: #166534; }
    `],l([h({attribute:!1})],v.prototype,"hass",2),l([h({attribute:!1})],v.prototype,"info",2),l([d()],v.prototype,"_stats",2),l([d()],v.prototype,"_error",2),l([d()],v.prototype,"_applied",2);customElements.get("luci-stats-dialog")||customElements.define("luci-stats-dialog",v);var x=class extends b{constructor(){super(...arguments);this._config={type:"custom:luci-timer-card"};this._info=null;this._error="";this._now=Date.now();this._onlyOn=!1;this._loadedAt=0;this._loading=!1;this._syncers=new Set}setConfig(t){this._config={...t},this._onlyOn=t.only_on===!0,this._info=null,this._loadedAt=0;let e=J(t.color);this.toggleAttribute("tinted",e!==void 0),e!==void 0?this.style.setProperty("--lt-tint",e):this.style.removeProperty("--lt-tint")}getCardSize(){return this._buttonMode()?1:6}getGridOptions(){return this._buttonMode()?{columns:3,rows:1,min_columns:1,min_rows:1}:{columns:12,min_columns:4}}_buttonMode(){return this._config.header===!1&&(this._config.display??"button")==="button"}static getStubConfig(){return{type:"custom:luci-timer-card"}}static getConfigElement(){return document.createElement("luci-timer-card-editor")}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this._now=Date.now(),1e3)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick)}willUpdate(){for(let t of this._syncers)t()}updated(){this.hass&&!this._loading&&(!this._info||Date.now()-this._loadedAt>5*6e4)&&this._loadInfo()}async _loadInfo(){this._loading=!0;try{let t={type:"home_hubcasale/luci/info"};this._config.entry_id&&(t.entry_id=this._config.entry_id),this._info=await this.hass.callWS(t),this._error=""}catch(t){let e=t instanceof Error?t.message:t?.message??String(t);this._error=`Modulo Luci di Home Hubcasale spento o non caricato (${e}).`}finally{this._loadedAt=Date.now(),this._loading=!1}}async _open(t,e=""){if(!this._info)return;for(;this._loading;)await new Promise(a=>setTimeout(a,50));if(await this._loadInfo(),!this._info)return;let n=document.createElement(t);n.hass=this.hass,n.info=this._info,e&&(n.openKey=e),n.addEventListener("settings",a=>void this._open("luci-settings-dialog",String(a.detail??""))),n.addEventListener("saved",()=>{this._loadedAt=0,this._loadInfo()}),document.body.appendChild(n);let s=()=>{n.isConnected&&(n.hass=this.hass)};this._syncers.add(s),n.addEventListener("closed",()=>this._syncers.delete(s))}_act(t,e,n=5){this.hass.callWS({type:"home_hubcasale/luci/action",entry_id:this._info?.entry_id,entity:t,action:e,minutes:n})}_toggle(t){this.hass.callService("homeassistant","toggle",{entity_id:t})}_toggleMaster(t){let e=this._info?.entities.generale;e&&this.hass.callService("switch",t?"turn_off":"turn_on",{entity_id:e})}_tile(t){return r`
      <div class="tile ${t.tone}">
        <div class="top">
          <button class="power" aria-label=${t.on?`Spegni ${t.name}`:`Accendi ${t.name}`} aria-pressed=${t.on?"true":"false"} @click=${()=>this._toggle(t.entity)}>
            <ha-icon icon=${t.on?"mdi:lightbulb-on":"mdi:lightbulb-outline"}></ha-icon>
          </button>
          <button class="name" @click=${()=>void this._open("luci-settings-dialog",t.entity)} aria-label=${`Impostazioni di ${t.name}`}>
            <span class="n">${t.name}</span>
            <span class="s">${t.subtitle}</span>
          </button>
        </div>
        ${t.progress!==null?r`<div class="bar"><i style="width:${(t.progress*100).toFixed(1)}%"></i></div>`:c}
        ${t.on?r`<div class="acts">
              ${t.running||t.held?r`<button class="a" @click=${()=>this._act(t.entity,"extend",5)}>+5 min</button>`:c}
              ${t.held?r`<button class="a" @click=${()=>this._act(t.entity,"release")}>Riprendi timer</button>`:t.running?r`<button class="a" @click=${()=>this._act(t.entity,"hold")}>Tieni accesa</button>`:c}
              <button class="a off" @click=${()=>this._act(t.entity,"off_now")}>Spegni</button>
            </div>`:c}
      </div>`}render(){if(!this.hass)return c;let t=this._config.title??this._info?.title??"Timer luci";if(this._error&&!this._info)return r`<ha-card><div class="pad"><div class="title">${t}</div><div class="errbox">${this._error}</div></div></ha-card>`;if(!this._info)return r`<ha-card><div class="pad"><div class="title">${t}</div><div class="muted">Carico…</div></div></ha-card>`;let e=this.hass.states[this._info.entities.generale??""]?.state!=="off",n=Array.isArray(this._config.lights)?this._config.lights:null,a=(n?this._info.lights.filter(p=>n.includes(p.entity)):this._info.lights).map(p=>M(p,this.hass.states,this._now)),u=j([...a].sort((p,g)=>Number(g.on)-Number(p.on)),this._onlyOn&&this._config.header!==!1);if(this._buttonMode()){let p=a.filter(g=>g.on);return p.length===0?c:r`<div class="btns">${p.map(g=>{let w=P(g);return r`<button class="tbtn ${g.tone}" aria-label=${w.label} @click=${()=>void this._open("luci-light-dialog",g.entity)}>
          <ha-icon icon=${w.icon}></ha-icon>${p.length>1?r`<span>${g.name}</span>`:c}</button>`})}</div>`}return this._config.header===!1?r`<ha-card><div class="pad compact"><div class="grid">${u.map(p=>this._tile(p))}</div></div></ha-card>`:r`
      <ha-card>
        <div class="pad">
          <div class="head">
            <div>
              <div class="title">${t}</div>
              <div class="sum">${W(a,e)}</div>
            </div>
            <div class="tools">
              <button class=${e?"mst on":"mst"} role="switch" aria-checked=${e?"true":"false"} @click=${()=>this._toggleMaster(e)}>
                <ha-icon icon=${e?"mdi:timer-check-outline":"mdi:timer-off-outline"}></ha-icon>${e?"Timer attivi":"Timer spenti"}
              </button>
              <button class=${this._onlyOn?"mst on":"mst"} aria-pressed=${this._onlyOn?"true":"false"} @click=${()=>this._onlyOn=!this._onlyOn}>
                <ha-icon icon=${this._onlyOn?"mdi:filter-check":"mdi:filter-variant"}></ha-icon>${this._onlyOn?"Solo accese":"Tutte"}
              </button>
              <button class="ib" aria-label="Statistiche" @click=${()=>void this._open("luci-stats-dialog")}><ha-icon icon="mdi:chart-box-outline"></ha-icon></button>
              <button class="ib" aria-label="Preferenze" @click=${()=>void this._open("luci-settings-dialog")}><ha-icon icon="mdi:cog"></ha-icon></button>
            </div>
          </div>
          ${u.length===0&&this._onlyOn?r`<div class="none">Nessuna luce accesa</div>`:c}
          <div class="grid">${u.map(p=>this._tile(p))}</div>
        </div>
      </ha-card>`}};x.styles=f`
    :host { display: block; color: var(--primary-text-color, #212121); }
    .btns { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; padding: 2px; }
    .tbtn { display: inline-flex; align-items: center; gap: 6px; min-width: 48px; min-height: 48px; padding: 0 12px; justify-content: center; border-radius: 24px; border: 1px solid rgba(245, 158, 11, 0.7); background: rgba(245, 158, 11, 0.16); color: var(--primary-text-color, #212121); font-size: 0.85rem; cursor: pointer; }
    .tbtn ha-icon { --mdc-icon-size: 26px; color: #f59e0b; }
    .tbtn.held { border-color: rgba(96, 165, 250, 0.8); background: rgba(96, 165, 250, 0.16); }
    .tbtn.held ha-icon { color: #60a5fa; }
    .tbtn.idle { border-color: rgba(127, 127, 127, 0.5); background: rgba(127, 127, 127, 0.14); }
    .tbtn.idle ha-icon { color: var(--secondary-text-color, #727272); }
    ha-card { overflow: hidden; }
    /* opzione color: la tinta si mescola allo sfondo della scheda del tema; le tessere con il timer in corso o tenute accese, che sono velature, tengono sotto lo sfondo normale della scheda */
    :host([tinted]) ha-card { background: color-mix(in srgb, var(--lt-tint) 30%, var(--ha-card-background, var(--card-background-color, #fff))); border: 1px solid color-mix(in srgb, var(--lt-tint) 55%, transparent); }
    :host([tinted]) .tile.running { background: linear-gradient(rgba(245, 158, 11, 0.12), rgba(245, 158, 11, 0.12)), var(--card-background-color, #fff); }
    :host([tinted]) .tile.held { background: linear-gradient(rgba(96, 165, 250, 0.13), rgba(96, 165, 250, 0.13)), var(--card-background-color, #fff); }
    .pad { padding: 14px 16px 16px; }
    .pad.compact { padding: 8px; }
    .head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
    .title { font-size: 1.15rem; font-weight: 600; }
    .sum { font-size: 0.85rem; color: var(--secondary-text-color, #727272); margin-top: 2px; }
    .muted { color: var(--secondary-text-color, #727272); font-size: 0.85rem; }
    .errbox { margin-top: 8px; padding: 10px; border-radius: 10px; background: rgba(220, 38, 38, 0.1); color: #b91c1c; font-size: 0.9rem; }
    .tools { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .none { padding: 14px 4px; color: var(--secondary-text-color, #727272); font-size: 0.9rem; }
    .mst { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 0.88rem; cursor: pointer; }
    .mst.on { background: rgba(22, 163, 74, 0.16); border-color: #16a34a; color: #166534; }
    .ib { width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    ha-icon { --mdc-icon-size: 22px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(230px, 100%), 1fr)); gap: 10px; align-items: start; }
    .tile { padding: 10px 12px; border-radius: 14px; background: var(--secondary-background-color, #f2f2f2); border: 1px solid transparent; }
    .tile.running { border-color: rgba(245, 158, 11, 0.7); background: rgba(245, 158, 11, 0.12); }
    .tile.held { border-color: rgba(96, 165, 250, 0.8); background: rgba(96, 165, 250, 0.13); }
    .tile.idle { border-color: rgba(127, 127, 127, 0.4); }
    .tile.bad { opacity: 0.6; }
    .top { display: flex; gap: 10px; align-items: center; }
    .power { flex: none; width: 48px; height: 48px; border-radius: 24px; border: 0; background: rgba(127, 127, 127, 0.2); color: var(--secondary-text-color, #727272); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    .tile.running .power, .tile.held .power, .tile.idle .power { background: #f59e0b; color: #fff; }
    .name { flex: 1; min-width: 0; text-align: left; background: transparent; border: 0; padding: 4px 0; color: inherit; cursor: pointer; display: flex; flex-direction: column; min-height: 44px; justify-content: center; }
    .n { font-size: 0.98rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .s { font-size: 0.82rem; color: var(--secondary-text-color, #727272); }
    .tile.running .s { color: var(--primary-text-color, #212121); font-weight: 500; font-variant-numeric: tabular-nums; }
    .bar { height: 6px; border-radius: 3px; background: rgba(127, 127, 127, 0.25); margin: 8px 0 2px; overflow: hidden; }
    .bar i { display: block; height: 100%; background: #f59e0b; transition: width 1s linear; }
    .acts { display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap; }
    .a { flex: 1; min-width: 70px; min-height: 44px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.85rem; cursor: pointer; }
    .a.off { color: #b91c1c; }
  `,l([h({attribute:!1})],x.prototype,"hass",2),l([d()],x.prototype,"_config",2),l([d()],x.prototype,"_info",2),l([d()],x.prototype,"_error",2),l([d()],x.prototype,"_now",2),l([d()],x.prototype,"_onlyOn",2);export{x as LuciTimerCard};
