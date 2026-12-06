import{a as b,b as c}from"./chunk-UMK7LXVS.js";import{a as f,d as s,g as m,h as _}from"./chunk-QFI7OTRI.js";import{a as l}from"./chunk-LO2NM3CE.js";var P=["light","switch","input_boolean"];var w=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"],L=["L","M","M","G","V","S","D"],T=["luned\xEC","marted\xEC","mercoled\xEC","gioved\xEC","venerd\xEC","sabato","domenica"],tt=["lun","mar","mer","gio","ven","sab","dom"],N=[31,29,31,30,31,30,31,31,30,31,30,31],C=[-120,-90,-60,-45,-30,-15,0,15,30,45,60,90,120];function v(i){if(typeof i!="string")return null;let n=i.trim().toLowerCase(),t=/^(\d{1,2}):(\d{2})$/.exec(n);if(t){let r=Number(t[1]),o=Number(t[2]);return r<24&&o<60?{kind:"time",minutes:r*60+o}:null}let e=/^(sunset|sunrise)([+-]\d{1,3})?$/.exec(n);if(e){let r=Number(e[2]??0);return Math.abs(r)<=240?{kind:e[1],minutes:r}:null}return null}var y=i=>String(i).padStart(2,"0");function g(i){return i.kind==="time"?`${y(Math.floor(i.minutes/60))}:${y(i.minutes%60)}`:i.minutes===0?i.kind:`${i.kind}${i.minutes>0?"+":"-"}${Math.abs(i.minutes)}`}function D(i){return i===0?"esatto":`${Math.abs(i)} min ${i<0?"prima":"dopo"}`}function H(i){let n=v(i);if(!n)return"?";if(n.kind==="time")return g(n);let t=n.kind==="sunset";if(n.minutes===0)return t?"al tramonto":"all'alba";let e=n.minutes<0,r=t?e?"del tramonto":"il tramonto":e?"dell'alba":"l'alba";return`${Math.abs(n.minutes)} min ${e?"prima":"dopo"} ${r}`}function R(i,n,t){let e=v(i);return e&&e.kind===n?g(e):n==="time"?t:g({kind:n,minutes:e&&e.kind!=="time"?e.minutes:0})}function $(i){let n=typeof i=="string"?/^(\d{1,2})-(\d{1,2})$/.exec(i.trim()):null;if(!n)return null;let t=Number(n[1]),e=Number(n[2]);return t>=1&&t<=12&&e>=1&&e<=N[t-1]?{month:t,day:e}:null}function S(i){return N[i-1]??31}function A(i,n){return`${y(i)}-${y(Math.min(Math.max(1,n),S(i)))}`}var M=i=>i===1||i===8||i===11;function z(i,n){let t=$(i),e=$(n);return!t||!e?"":`${M(t.day)?"dall'":"dal "}${t.day} ${w[t.month-1]} ${M(e.day)?"all'":"al "}${e.day} ${w[e.month-1]}`}function et(i){let n=[...new Set(i.filter(e=>Number.isInteger(e)&&e>=0&&e<=6))].sort((e,r)=>e-r);if(n.length===0||n.length===7)return"tutti i giorni";let t=n.join("");return t==="01234"?"dal luned\xEC al venerd\xEC":t==="56"?"sabato e domenica":n.length===1?T[n[0]]:n.map(e=>tt[e]).join(", ")}function O(i){return`${H(i.on)} \u2192 ${H(i.off)} \xB7 ${et(i.days)}`}function K(){return{on:"17:00",off:"23:00",days:[0,1,2,3,4,5,6]}}function j(i,n){let t=new Set(i);return t.has(n)?t.delete(n):t.add(n),[...t].sort((e,r)=>e-r)}function it(i){let n=v(i.on),t=v(i.off);return n?t?g(n)===g(t)?"Accensione e spegnimento coincidono.":i.days.length===0?"Scegli almeno un giorno della settimana.":null:"Lo spegnimento non \xE8 un orario valido.":"L'accensione non \xE8 un orario valido."}function I(i){if(!$(i.start))return"Il primo giorno non \xE8 valido.";if(!$(i.end))return"L'ultimo giorno non \xE8 valido.";if(i.timers.length>8)return"Al massimo 8 orari.";for(let t=0;t<i.timers.length;t++){let e=it(i.timers[t]);if(e)return`Orario ${t+1}: ${e}`}let n=new Set;for(let t of i.timers){let e=`${t.on}|${t.off}|${[...t.days].sort().join("")}`;if(n.has(e))return"Due orari sono uguali.";n.add(e)}return null}function Y(i){return i.split(".")[0]??""}function E(i,n){let t=i[n]?.attributes.friendly_name;return typeof t=="string"&&t?t:n}function X(i,n){let t=new Set(n);return Object.keys(i).filter(e=>P.includes(Y(e))&&!t.has(e)).map(e=>({id:e,name:E(i,e)})).sort((e,r)=>e.name.localeCompare(r.name,"it"))}function q(i){return/^[a-z_]+\.[a-z0-9_]+$/.test(i)&&P.includes(Y(i))}function U(i,n){let t=0,e=0;for(let r of i){let o=n[r]?.state;o==="on"?t++:o!=="off"&&e++}return{total:i.length,on:t,unavailable:e}}function V(i){if(i.total===0)return"Nessuna luce scelta";let n=i.unavailable>0?` \xB7 ${i.unavailable} non ${i.unavailable===1?"raggiungibile":"raggiungibili"}`:"";return i.on===0?`${i.total===1?"Spenta":"Spente"}${n}`:i.on===i.total?`${i.total===1?"Accesa":"Tutte accese"}${n}`:`${i.on} di ${i.total} accese${n}`}var F=(i,n)=>i.getFullYear()===n.getFullYear()&&i.getMonth()===n.getMonth()&&i.getDate()===n.getDate();function nt(i,n){let t=new Date(i);if(Number.isNaN(t.getTime()))return"";let e=`alle ${y(t.getHours())}:${y(t.getMinutes())}`;if(F(t,n))return e;let r=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1);return F(t,r)?`domani ${e}`:`${M(t.getDate())?"l'":"il "}${t.getDate()} ${w[t.getMonth()]} ${e}`}function G(i,n){let{status:t,next:e}=i.state;if(i.entities.length===0)return"Nessuna luce scelta: aggiungile dalle preferenze";if(t==="programma_spento")return"Programma spento: le luci si comandano solo a mano";if(i.timers.length===0)return"Nessun orario: aggiungine uno dalle preferenze";let r=e?nt(e,n):"";if(t==="in_orario")return r?`In orario: si spengono ${r}`:"In orario";if(t==="fuori_periodo"){let o=z(i.start,i.end);return r?`Fuori periodo (${o}): si riaccendono ${r}`:`Fuori periodo (${o})`}return r?`Si accendono ${r}`:"In attesa del prossimo orario"}function W(i){return{title:typeof i.title=="string"?i.title:"",color:typeof i.color=="string"&&i.color!=="none"?i.color:""}}function B(i,n){let t={...i},e=typeof n.title=="string"?n.title.trim():"";e?t.title=e:delete t.title;let r=typeof n.color=="string"?n.color.trim():"";return r&&r!=="none"&&r!=="default"?t.color=r:delete t.color,t}var J={red:"#f44336",pink:"#e91e63",purple:"#926bc7","deep-purple":"#6e41ab",indigo:"#3f51b5",blue:"#2196f3","light-blue":"#03a9f4",cyan:"#00bcd4",teal:"#009688",green:"#4caf50","light-green":"#8bc34a",lime:"#cddc39",yellow:"#ffeb3b",amber:"#ffc107",orange:"#ff9800","deep-orange":"#ff6f22",brown:"#795548","light-grey":"#bdbdbd",grey:"#9e9e9e","dark-grey":"#606060","blue-grey":"#607d8b",black:"#000000",white:"#ffffff"};function Q(i){if(typeof i!="string")return;let n=i.trim().toLowerCase();if(!(!n||n==="none"||n==="default")){if(n==="primary"||n==="accent")return`var(--${n}-color)`;if(J[n])return`var(--${n}-color, ${J[n]})`;if(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(n)||/^(rgb|hsl)a?\([0-9\s.,%/]+\)$/.test(n))return n}}var rt={title:"Titolo",color:"Colore della scheda"},ot={title:"Vuoto = \xABLuci di Natale\xBB.",color:"Tinge lo sfondo e il bordo della scheda, come un blocco colorato della plancia. Nessuno lascia l'aspetto del tema."},st=[{name:"title",selector:{text:{}}},{name:"color",selector:{ui_color:{include_none:!0}}}],k=class extends _{constructor(){super(...arguments);this._config={type:"custom:luci-natale-card"}}setConfig(t){this._config={...t}}_onForm(t){t.stopPropagation();let e=B(this._config,t.detail.value);this._config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}render(){return this.hass?s`<ha-form
      .hass=${this.hass}
      .data=${W(this._config)}
      .schema=${st}
      .computeLabel=${t=>rt[t.name]??t.name}
      .computeHelper=${t=>ot[t.name]??""}
      @value-changed=${t=>this._onForm(t)}
    ></ha-form>`:m}};k.styles=f`
    :host { display: block; }
  `,l([b({attribute:!1})],k.prototype,"hass",2),l([c()],k.prototype,"_config",2);customElements.get("luci-natale-card-editor")||customElements.define("luci-natale-card-editor",k);var Z=f`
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
`;var lt=[{kind:"time",label:"Ora"},{kind:"sunset",label:"Tramonto"},{kind:"sunrise",label:"Alba"}],u=class extends _{constructor(){super(...arguments);this._enabled=!0;this._entities=[];this._start="12-08";this._end="01-06";this._timers=[];this._add="";this._busy=!1;this._error="";this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._enabled=this.info.enabled,this._entities=[...this.info.entities],this._start=this.info.start,this._end=this.info.end,this._timers=this.info.timers.map(t=>({on:t.on,off:t.off,days:[...t.days]}))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_settings(){return{enabled:this._enabled,entities:this._entities,start:this._start,end:this._end,timers:this._timers}}_addEntity(){let t=this._add.trim();if(t){if(this._entities.includes(t)){this._error="\xC8 gi\xE0 nell'elenco.";return}if(!q(t)){this._error="Scegli una luce, una presa o un interruttore dall'elenco.";return}this._entities=[...this._entities,t],this._add="",this._error=""}}_patchTimer(t,e){this._timers=this._timers.map((r,o)=>o===t?{...r,...e}:r)}async _save(){let t=I(this._settings());if(t){this._error=t;return}this._busy=!0,this._error="";try{let e=await this.hass.callWS({type:"home_hubcasale/natale/update",...this._settings()});this.dispatchEvent(new CustomEvent("saved",{detail:e})),this._close()}catch(e){let r=e instanceof Error?e.message:e?.message??String(e);this._error=`Impossibile salvare: ${r}`}finally{this._busy=!1}}_dayPicker(t,e,r){let o=$(e)??{month:12,day:8},d=Array.from({length:S(o.month)},(p,a)=>a+1);return s`<label class="f">${t}
      <span class="md">
        <select class="sel" aria-label=${`${t}: giorno`} @change=${p=>r(A(o.month,Number(p.target.value)))}>
          ${d.map(p=>s`<option value=${p} .selected=${p===o.day}>${p}</option>`)}
        </select>
        <select class="sel grow" aria-label=${`${t}: mese`} @change=${p=>r(A(Number(p.target.value),o.day))}>
          ${w.map((p,a)=>s`<option value=${a+1} .selected=${a+1===o.month}>${p}</option>`)}
        </select>
      </span>
    </label>`}_momentPicker(t,e,r,o){let d=v(e)??{kind:"time",minutes:0},p=d.kind!=="time"&&!C.includes(d.minutes)?[...C,d.minutes].sort((a,x)=>a-x):C;return s`<div class="f">${t}
      <div class="chips">
        ${lt.map(a=>s`<button class=${d.kind===a.kind?"chip on":"chip"} aria-pressed=${d.kind===a.kind?"true":"false"} @click=${()=>o(R(e,a.kind,r))}>${a.label}</button>`)}
        ${d.kind==="time"?s`<input class="txt time" type="time" aria-label=${`${t}: ora`} .value=${g(d)} @change=${a=>{let x=a.target.value;v(x)&&o(x)}} />`:s`<select class="sel" aria-label=${`${t}: scostamento`} @change=${a=>o(g({kind:d.kind,minutes:Number(a.target.value)}))}>
              ${p.map(a=>s`<option value=${a} .selected=${a===d.minutes}>${D(a)}</option>`)}
            </select>`}
      </div>
    </div>`}_timer(t,e){return s`<div class="item">
      <div class="ihead"><span class="nm">${O(t)}</span>
        <button class="btn del" aria-label=${`Togli l'orario ${e+1}`} @click=${()=>this._timers=this._timers.filter((r,o)=>o!==e)}>Togli</button></div>
      <div class="ed">
        ${this._momentPicker("Accendi",t.on,"17:00",r=>this._patchTimer(e,{on:r}))}
        ${this._momentPicker("Spegni",t.off,"23:00",r=>this._patchTimer(e,{off:r}))}
        <div class="f">Giorni
          <div class="chips">
            ${L.map((r,o)=>s`<button class=${t.days.includes(o)?"chip day on":"chip day"} aria-pressed=${t.days.includes(o)?"true":"false"} aria-label=${T[o]} @click=${()=>this._patchTimer(e,{days:j(t.days,o)})}>${r}</button>`)}
          </div>
        </div>
      </div>
    </div>`}render(){if(!this.info)return m;let t=I(this._settings()),e=X(this.hass.states,this._entities);return s`
      <div class="backdrop" @click=${r=>r.target===r.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze delle luci di Natale">
          <div class="head"><div class="title">Preferenze delle luci di Natale</div><button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button></div>
          <div class="body">
            <div class="row"><div class="t"><div class="lab">Programma attivo</div><div class="hint">Spento, le luci non si accendono e non si spengono più da sole.</div></div>
              <button class=${this._enabled?"sw on":"sw"} role="switch" aria-checked=${this._enabled?"true":"false"} aria-label="Programma attivo" @click=${()=>this._enabled=!this._enabled}><span class="knob"></span></button></div>

            <div class="sec">Periodo</div>
            <div class="two">
              ${this._dayPicker("Primo giorno",this._start,r=>this._start=r)}
              ${this._dayPicker("Ultimo giorno",this._end,r=>this._end=r)}
            </div>
            <div class="hint">Le luci seguono gli orari ${z(this._start,this._end)}, estremi compresi. Fuori da questi giorni il programma non le tocca.</div>

            <div class="sec">Luci e prese</div>
            <div class="chips">
              ${this._entities.map(r=>s`<span class="tag">${E(this.hass.states,r)}<button aria-label=${`Togli ${r}`} @click=${()=>this._entities=this._entities.filter(o=>o!==r)}>✕</button></span>`)}
              ${this._entities.length===0?s`<span class="hint">Nessuna: aggiungine una qui sotto.</span>`:m}
            </div>
            <div class="addrow">
              <input class="txt" list="dl-natale-add" placeholder="light.nome, switch.nome…" .value=${this._add} @input=${r=>this._add=r.target.value} />
              <datalist id="dl-natale-add">${e.map(r=>s`<option value=${r.id}>${r.name}</option>`)}</datalist>
              <button class="btn primary" ?disabled=${!this._add.trim()} @click=${()=>this._addEntity()}>Aggiungi</button>
            </div>

            <div class="sec">Orari</div>
            ${this._timers.length===0?s`<div class="empty">Nessun orario: senza orari le luci non si accendono da sole.</div>`:m}
            ${this._timers.map((r,o)=>this._timer(r,o))}
            <button class="btn" ?disabled=${this._timers.length>=8} @click=${()=>this._timers=[...this._timers,K()]}>Aggiungi un orario</button>
            <div class="hint">Se lo spegnimento viene prima dell'accensione si intende il giorno dopo. Una luce spenta a mano durante un orario resta spenta fino all'orario successivo.</div>

            ${t?s`<div class="err">${t}</div>`:m}
            ${this._error&&this._error!==t?s`<div class="err">${this._error}</div>`:m}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||!!t} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>`}};u.styles=[Z,f`
      .sec { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 18px 0 8px; }
      .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0; }
      .t { flex: 1; min-width: 0; } .lab { font-size: 0.95rem; }
      .hint { font-size: 0.8rem; color: var(--secondary-text-color, #727272); margin-top: 6px; line-height: 1.35; }
      .sw { flex: none; width: 52px; height: 30px; border-radius: 15px; border: 0; background: var(--disabled-color, #bdbdbd); position: relative; cursor: pointer; transition: background 0.2s; }
      .sw.on { background: var(--primary-color, #03a9f4); }
      .sw .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
      .sw.on .knob { transform: translateX(22px); }
      .two { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
      .f { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; font-size: 0.85rem; color: var(--secondary-text-color, #727272); }
      .two .f { margin-top: 0; }
      .md { display: flex; gap: 8px; }
      .sel, .txt { box-sizing: border-box; min-height: 44px; padding: 0 12px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); font-size: 0.95rem; }
      .sel.grow { flex: 1; min-width: 0; }
      .txt { width: 100%; }
      .txt.time { width: auto; min-width: 110px; }
      .chips { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
      .chip { min-height: 44px; padding: 0 14px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: var(--primary-text-color, #212121); font-size: 0.9rem; cursor: pointer; }
      .chip.day { min-width: 44px; padding: 0; }
      .chip.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .item { border: 1px solid var(--divider-color, #ddd); border-radius: 12px; margin-bottom: 10px; overflow: hidden; }
      .ihead { display: flex; align-items: center; gap: 10px; padding: 8px 8px 8px 14px; background: var(--secondary-background-color, #f2f2f2); }
      .nm { flex: 1; min-width: 0; font-weight: 500; font-size: 0.92rem; }
      .ed { padding: 2px 14px 14px; }
      .del { color: #b91c1c; }
      .addrow { display: flex; gap: 8px; margin-top: 10px; } .addrow .txt { flex: 1; }
      .tag { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 6px 0 12px; border-radius: 20px; background: var(--secondary-background-color, #eee); color: var(--primary-text-color, #212121); font-size: 0.88rem; }
      .tag button { border: 0; background: transparent; color: inherit; width: 36px; height: 36px; border-radius: 18px; cursor: pointer; }
      .empty { padding: 12px 8px; }
    `],l([b({attribute:!1})],u.prototype,"hass",2),l([b({attribute:!1})],u.prototype,"info",2),l([c()],u.prototype,"_enabled",2),l([c()],u.prototype,"_entities",2),l([c()],u.prototype,"_start",2),l([c()],u.prototype,"_end",2),l([c()],u.prototype,"_timers",2),l([c()],u.prototype,"_add",2),l([c()],u.prototype,"_busy",2),l([c()],u.prototype,"_error",2);customElements.get("luci-natale-settings-dialog")||customElements.define("luci-natale-settings-dialog",u);var h=class extends _{constructor(){super(...arguments);this._config={type:"custom:luci-natale-card"};this._info=null;this._error="";this._now=Date.now();this._loadedAt=0;this._loading=!1;this._seen="";this._syncers=new Set}setConfig(t){this._config={...t};let e=Q(t.color);this.toggleAttribute("tinted",e!==void 0),e!==void 0?this.style.setProperty("--ln-tint",e):this.style.removeProperty("--ln-tint")}getCardSize(){return 3}getGridOptions(){return{columns:12,rows:"auto",min_columns:4}}static getStubConfig(){return{type:"custom:luci-natale-card"}}static getConfigElement(){return document.createElement("luci-natale-card-editor")}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this._now=Date.now(),3e4)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick),this._recheck&&window.clearTimeout(this._recheck),this._recheck=void 0}willUpdate(){for(let t of this._syncers)t()}_signature(){let t=this._info?.entity_ids;return!t||!this.hass?"":[t.stato,t.prossimo_cambio,t.programma].map(e=>e?this.hass.states[e]?.state??"":"").join("|")}updated(){if(!this.hass||this._loading)return;let t=Date.now()-this._loadedAt,e=this._info!==null&&this._signature()!==this._seen;(this._info?t>5*6e4||e&&t>1500:t>5e3)?this._loadInfo():e&&!this._recheck&&(this._recheck=window.setTimeout(()=>{this._recheck=void 0,this.requestUpdate()},1600-t))}async _loadInfo(){this._loading=!0;try{this._info=await this.hass.callWS({type:"home_hubcasale/natale/info"}),this._error=""}catch(t){let e=t instanceof Error?t.message:t?.message??String(t);this._error=`Modulo Luci di Natale di Home Hubcasale spento o non caricato (${e}).`}finally{this._loadedAt=Date.now(),this._loading=!1,this._seen=this._signature()}}async _openSettings(){if(!this._info)return;for(;this._loading;)await new Promise(r=>setTimeout(r,50));if(await this._loadInfo(),!this._info)return;let t=document.createElement("luci-natale-settings-dialog");t.hass=this.hass,t.info=this._info,t.addEventListener("saved",r=>{let o=r.detail;o&&(this._info=o),this._loadedAt=0}),document.body.appendChild(t);let e=()=>{t.isConnected&&(t.hass=this.hass)};this._syncers.add(e),t.addEventListener("closed",()=>this._syncers.delete(e))}_all(t){this.hass.callWS({type:"home_hubcasale/natale/action",action:t})}_toggle(t){this.hass.callService("homeassistant","toggle",{entity_id:t})}_toggleProgram(t){let e=this._info?.entity_ids.programma;e&&this.hass.callService("switch",t?"turn_off":"turn_on",{entity_id:e})}_tile(t){let e=this.hass.states[t]?.state,r=e==="on",o=e!=="on"&&e!=="off",d=E(this.hass.states,t);return s`<button class="tile ${r?"on":""} ${o?"bad":""}" aria-pressed=${r?"true":"false"} aria-label=${r?`Spegni ${d}`:`Accendi ${d}`} ?disabled=${o} @click=${()=>this._toggle(t)}>
      <span class="bulb"><ha-icon icon=${r?"mdi:string-lights":"mdi:string-lights-off"}></ha-icon></span>
      <span class="tx"><span class="n">${d}</span><span class="s">${o?"Non raggiungibile":r?"Accesa":"Spenta"}</span></span>
    </button>`}render(){if(!this.hass)return m;let t=this._config.title??this._info?.title??"Luci di Natale";if(this._error&&!this._info)return s`<ha-card><div class="pad"><div class="title">${t}</div><div class="errbox">${this._error}</div></div></ha-card>`;if(!this._info)return s`<ha-card><div class="pad"><div class="title">${t}</div><div class="muted">Carico…</div></div></ha-card>`;let e=this._info,r=e.entity_ids.programma??"",o=r&&this.hass.states[r]?this.hass.states[r].state!=="off":e.enabled,d=o===e.enabled?e:{...e,enabled:o,state:{...e.state,status:o?e.state.status:"programma_spento"}},p=U(e.entities,this.hass.states),a=p.on>0;return s`
      <ha-card>
        <div class="pad">
          <div class="head">
            <div class="who">
              <span class=${a?"tree on":"tree"}><ha-icon icon="mdi:pine-tree"></ha-icon></span>
              <div>
                <div class="title">${t}</div>
                <div class="sum">${G(d,new Date(this._now))}</div>
              </div>
            </div>
            <div class="tools">
              <button class=${o?"mst on":"mst"} role="switch" aria-checked=${o?"true":"false"} @click=${()=>this._toggleProgram(o)}>
                <ha-icon icon=${o?"mdi:calendar-check":"mdi:calendar-remove"}></ha-icon>${o?"Programma attivo":"Programma spento"}
              </button>
              <button class="ib" aria-label="Preferenze" @click=${()=>void this._openSettings()}><ha-icon icon="mdi:cog"></ha-icon></button>
            </div>
          </div>
          ${e.entities.length>0?s`<div class="all">
                  <span class="cnt">${V(p)}</span>
                  <button class="a go" @click=${()=>this._all("on")}>Accendi tutte</button>
                  <button class="a off" @click=${()=>this._all("off")}>Spegni tutte</button>
                </div>
                <div class="grid">${e.entities.map(x=>this._tile(x))}</div>`:s`<button class="a wide" @click=${()=>void this._openSettings()}>Scegli le luci</button>`}
        </div>
      </ha-card>`}};h.styles=f`
    :host { display: block; color: var(--primary-text-color, #212121); }
    ha-card { overflow: hidden; }
    /* opzione color: la tinta si mescola allo sfondo della scheda del tema */
    :host([tinted]) ha-card { background: color-mix(in srgb, var(--ln-tint) 30%, var(--ha-card-background, var(--card-background-color, #fff))); border: 1px solid color-mix(in srgb, var(--ln-tint) 55%, transparent); }
    :host([tinted]) .tile { background: var(--card-background-color, #fff); }
    .pad { padding: 14px 16px 16px; }
    .head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
    .who { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1 1 220px; }
    .tree { flex: none; width: 48px; height: 48px; border-radius: 24px; display: inline-flex; align-items: center; justify-content: center; background: rgba(127, 127, 127, 0.2); color: var(--secondary-text-color, #727272); }
    .tree.on { background: #16a34a; color: #fff; }
    .tree ha-icon { --mdc-icon-size: 28px; }
    .title { font-size: 1.15rem; font-weight: 600; }
    .sum { font-size: 0.88rem; color: var(--secondary-text-color, #727272); margin-top: 2px; line-height: 1.3; }
    .muted { color: var(--secondary-text-color, #727272); font-size: 0.85rem; }
    .errbox { margin-top: 8px; padding: 10px; border-radius: 10px; background: rgba(220, 38, 38, 0.1); color: #b91c1c; font-size: 0.9rem; }
    .tools { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .mst { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 0.88rem; cursor: pointer; }
    /* velatura verde sopra lo sfondo della scheda: il testo resta quello del tema, leggibile anche al buio e sulla scheda colorata */
    .mst.on { background: linear-gradient(rgba(22, 163, 74, 0.16), rgba(22, 163, 74, 0.16)), var(--card-background-color, #fff); border-color: #16a34a; }
    .mst.on ha-icon { color: #16a34a; }
    .ib { width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    ha-icon { --mdc-icon-size: 22px; }
    .all { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
    .cnt { flex: 1 1 120px; font-size: 0.92rem; font-weight: 500; }
    .a { min-height: 48px; padding: 0 18px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.92rem; cursor: pointer; }
    .a.go { background: #16a34a; border-color: transparent; color: #fff; }
    .a.off { color: #b91c1c; }
    .a.wide { width: 100%; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(200px, 100%), 1fr)); gap: 10px; }
    .tile { display: flex; align-items: center; gap: 10px; min-height: 64px; padding: 8px 12px; border-radius: 14px; border: 1px solid transparent; background: var(--secondary-background-color, #f2f2f2); color: inherit; cursor: pointer; text-align: left; font: inherit; }
    .tile.on { border-color: rgba(245, 158, 11, 0.7); background: linear-gradient(rgba(245, 158, 11, 0.12), rgba(245, 158, 11, 0.12)), var(--card-background-color, #fff); }
    .tile.bad { opacity: 0.6; cursor: default; }
    .bulb { flex: none; width: 44px; height: 44px; border-radius: 22px; display: inline-flex; align-items: center; justify-content: center; background: rgba(127, 127, 127, 0.2); color: var(--secondary-text-color, #727272); }
    .tile.on .bulb { background: #f59e0b; color: #fff; }
    .tx { display: flex; flex-direction: column; min-width: 0; }
    .n { font-size: 0.98rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .s { font-size: 0.82rem; color: var(--secondary-text-color, #727272); }
  `,l([b({attribute:!1})],h.prototype,"hass",2),l([c()],h.prototype,"_config",2),l([c()],h.prototype,"_info",2),l([c()],h.prototype,"_error",2),l([c()],h.prototype,"_now",2);export{h as LuciNataleCard};
