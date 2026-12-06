import{a as _,b as p}from"./chunk-UMK7LXVS.js";import{a as h,d as l,g as m,h as $}from"./chunk-QFI7OTRI.js";import{a as c}from"./chunk-LO2NM3CE.js";var f=["indoor","outdoor"];var D=["light","switch","input_boolean"],M=8,le=240,C=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"],g={indoor:{title:"Dentro casa",short:"Dentro",lights:"le luci di dentro"},outdoor:{title:"Fuori",short:"Fuori",lights:"le luci di fuori"}},O=["L","M","M","G","V","S","D"],N=["luned\xEC","marted\xEC","mercoled\xEC","gioved\xEC","venerd\xEC","sabato","domenica"],de=["lun","mar","mer","gio","ven","sab","dom"],j=[31,29,31,30,31,30,31,31,30,31,30,31],T=[-120,-90,-60,-45,-30,-15,0,15,30,45,60,90,120];function y(n){if(typeof n!="string")return null;let i=n.trim().toLowerCase(),e=/^(\d{1,2}):(\d{2})$/.exec(i);if(e){let o=Number(e[1]),r=Number(e[2]);return o<24&&r<60?{kind:"time",minutes:o*60+r}:null}let t=/^(sunset|sunrise)([+-]\d{1,3})?$/.exec(i);if(t){let o=Number(t[2]??0);return Math.abs(o)<=le?{kind:t[1],minutes:o}:null}return null}var w=n=>String(n).padStart(2,"0");function b(n){return n.kind==="time"?`${w(Math.floor(n.minutes/60))}:${w(n.minutes%60)}`:n.minutes===0?n.kind:`${n.kind}${n.minutes>0?"+":"-"}${Math.abs(n.minutes)}`}function Y(n){return n===0?"esatto":`${Math.abs(n)} min ${n<0?"prima":"dopo"}`}function F(n){let i=y(n);if(!i)return"?";if(i.kind==="time")return b(i);let e=i.kind==="sunset";if(i.minutes===0)return e?"al tramonto":"all'alba";let t=i.minutes<0,o=e?t?"del tramonto":"il tramonto":t?"dell'alba":"l'alba";return`${Math.abs(i.minutes)} min ${t?"prima":"dopo"} ${o}`}function q(n,i,e){let t=y(n);return t&&t.kind===i?b(t):i==="time"?e:b({kind:i,minutes:t&&t.kind!=="time"?t.minutes:0})}function k(n){let i=typeof n=="string"?/^(\d{1,2})-(\d{1,2})$/.exec(n.trim()):null;if(!i)return null;let e=Number(i[1]),t=Number(i[2]);return e>=1&&e<=12&&t>=1&&t<=j[e-1]?{month:e,day:t}:null}function Z(n){return j[n-1]??31}function H(n,i){return`${w(n)}-${w(Math.min(Math.max(1,i),Z(n)))}`}var I=n=>n===1||n===8||n===11;function A(n,i){let e=k(n),t=k(i);return!e||!t?"":`${I(e.day)?"dall'":"dal "}${e.day} ${C[e.month-1]} ${I(t.day)?"all'":"al "}${t.day} ${C[t.month-1]}`}function ce(n){let i=[...new Set(n.filter(t=>Number.isInteger(t)&&t>=0&&t<=6))].sort((t,o)=>t-o);if(i.length===0||i.length===7)return"tutti i giorni";let e=i.join("");return e==="01234"?"dal luned\xEC al venerd\xEC":e==="56"?"sabato e domenica":i.length===1?N[i[0]]:i.map(t=>de[t]).join(", ")}function U(n){return`${F(n.on)} \u2192 ${F(n.off)} \xB7 ${ce(n.days)}`}function V(){return{on:"17:00",off:"23:00",days:[0,1,2,3,4,5,6]}}function W(n,i){let e=new Set(n);return e.has(i)?e.delete(i):e.add(i),[...e].sort((t,o)=>t-o)}function pe(n){let i=y(n.on),e=y(n.off);return i?e?b(i)===b(e)?"Accensione e spegnimento coincidono.":n.days.length===0?"Scegli almeno un giorno della settimana.":null:"Lo spegnimento non \xE8 un orario valido.":"L'accensione non \xE8 un orario valido."}function ue(n){if(n.length>M)return`Al massimo ${M} orari.`;for(let e=0;e<n.length;e++){let t=pe(n[e]);if(t)return`Orario ${e+1}: ${t}`}let i=new Set;for(let e of n){let t=`${e.on}|${e.off}|${[...e.days].sort().join("")}`;if(i.has(t))return"Due orari sono uguali.";i.add(t)}return null}function K(n){if(!k(n.start))return"Il primo giorno non \xE8 valido.";if(!k(n.end))return"L'ultimo giorno non \xE8 valido.";let i=new Map;for(let e of f){let t=ue(n.zones[e].timers);if(t)return`${g[e].title}: ${t}`;for(let o of n.zones[e].entities){let r=i.get(o);if(r&&r!==e)return`${o} \xE8 sia in \xAB${g[r].title}\xBB sia in \xAB${g[e].title}\xBB: una luce sta in una zona sola.`;i.set(o,e)}}return null}function X(n){return n.split(".")[0]??""}function S(n,i){let e=n[i]?.attributes.friendly_name;return typeof e=="string"&&e?e:i}function G(n,i){let e=new Set(i);return Object.keys(n).filter(t=>D.includes(X(t))&&!e.has(t)).map(t=>({id:t,name:S(n,t)})).sort((t,o)=>t.name.localeCompare(o.name,"it"))}function B(n){return/^[a-z_]+\.[a-z0-9_]+$/.test(n)&&D.includes(X(n))}function L(n,i){let e=0,t=0;for(let o of n){let r=i[o]?.state;r==="on"?e++:r!=="off"&&t++}return{total:n.length,on:e,unavailable:t}}function J(n){if(n.total===0)return"Nessuna luce scelta";let i=n.unavailable>0?` \xB7 ${n.unavailable} non ${n.unavailable===1?"raggiungibile":"raggiungibili"}`:"";return n.on===0?`${n.total===1?"Spenta":"Spente"}${i}`:n.on===n.total?`${n.total===1?"Accesa":"Tutte accese"}${i}`:`${n.on} di ${n.total} accese${i}`}var R=(n,i)=>n.getFullYear()===i.getFullYear()&&n.getMonth()===i.getMonth()&&n.getDate()===i.getDate();function me(n,i){let e=new Date(n);if(Number.isNaN(e.getTime()))return"";let t=`alle ${w(e.getHours())}:${w(e.getMinutes())}`;if(R(e,i))return t;let o=new Date(i.getFullYear(),i.getMonth(),i.getDate()+1);return R(e,o)?`domani ${t}`:`${I(e.getDate())?"l'":"il "}${e.getDate()} ${C[e.getMonth()]} ${t}`}function ge(n,i,e,t,o,r){let{status:s,next:d}=o;if(e.length===0)return"Nessuna luce scelta: aggiungile dalle preferenze";if(!n||s==="programma_spento")return"Programma spento: le luci si comandano solo a mano";if(t.length===0)return"Nessun orario: aggiungine uno dalle preferenze";let a=d?me(d,r):"";return s==="in_orario"?a?`In orario: si spengono ${a}`:"In orario":s==="fuori_periodo"?a?`Fuori periodo (${i}): si riaccendono ${a}`:`Fuori periodo (${i})`:a?`Si accendono ${a}`:"In attesa del prossimo orario"}function P(n,i,e){let t=n.zones[i];return ge(n.enabled,A(n.start,n.end),t.entities,t.timers,t.state,e)}function Q(n){return f.flatMap(i=>n.zones[i].entities)}function ee(n,i){let e=f.filter(r=>n.zones[r].entities.length>0);if(e.length===0)return"Nessuna luce scelta: aggiungile dalle preferenze";if(!n.enabled||n.state.status==="programma_spento")return"Programma spento: le luci si comandano solo a mano";let t=e.map(r=>P(n,r,i));return t.every(r=>r===t[0])||e.length===1?t[0]:e.map((r,s)=>`${g[r].short}: ${t[s].charAt(0).toLowerCase()}${t[s].slice(1)}`).join(" \xB7 ")}function te(n){if(!n.enabled||n.state.status==="programma_spento")return"Programma spento: le luci si comandano solo a mano";let i=A(n.start,n.end);return n.state.in_period?`In periodo: ${i}`:`Fuori periodo (${i})`}function ne(n){return{title:typeof n.title=="string"?n.title:"",color:typeof n.color=="string"&&n.color!=="none"?n.color:""}}function ie(n,i){let e={...n},t=typeof i.title=="string"?i.title.trim():"";t?e.title=t:delete e.title;let o=typeof i.color=="string"?i.color.trim():"";return o&&o!=="none"&&o!=="default"?e.color=o:delete e.color,e}var oe={red:"#f44336",pink:"#e91e63",purple:"#926bc7","deep-purple":"#6e41ab",indigo:"#3f51b5",blue:"#2196f3","light-blue":"#03a9f4",cyan:"#00bcd4",teal:"#009688",green:"#4caf50","light-green":"#8bc34a",lime:"#cddc39",yellow:"#ffeb3b",amber:"#ffc107",orange:"#ff9800","deep-orange":"#ff6f22",brown:"#795548","light-grey":"#bdbdbd",grey:"#9e9e9e","dark-grey":"#606060","blue-grey":"#607d8b",black:"#000000",white:"#ffffff"};function re(n){if(typeof n!="string")return;let i=n.trim().toLowerCase();if(!(!i||i==="none"||i==="default")){if(i==="primary"||i==="accent")return`var(--${i}-color)`;if(oe[i])return`var(--${i}-color, ${oe[i]})`;if(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(i)||/^(rgb|hsl)a?\([0-9\s.,%/]+\)$/.test(i))return i}}var fe={title:"Titolo",color:"Colore della scheda"},he={title:"Vuoto = \xABLuci di Natale\xBB.",color:"Tinge lo sfondo e il bordo della scheda, come un blocco colorato della plancia. Nessuno lascia l'aspetto del tema."},be=[{name:"title",selector:{text:{}}},{name:"color",selector:{ui_color:{include_none:!0}}}],z=class extends ${constructor(){super(...arguments);this._config={type:"custom:luci-natale-card"}}setConfig(e){this._config={...e}}_onForm(e){e.stopPropagation();let t=ie(this._config,e.detail.value);this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}render(){return this.hass?l`<ha-form
      .hass=${this.hass}
      .data=${ne(this._config)}
      .schema=${be}
      .computeLabel=${e=>fe[e.name]??e.name}
      .computeHelper=${e=>he[e.name]??""}
      @value-changed=${e=>this._onForm(e)}
    ></ha-form>`:m}};z.styles=h`
    :host { display: block; }
  `,c([_({attribute:!1})],z.prototype,"hass",2),c([p()],z.prototype,"_config",2);customElements.get("luci-natale-card-editor")||customElements.define("luci-natale-card-editor",z);var se=h`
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
`;var ve=[{kind:"time",label:"Ora"},{kind:"sunset",label:"Tramonto"},{kind:"sunrise",label:"Alba"}],u=class extends ${constructor(){super(...arguments);this._enabled=!0;this._start="12-08";this._end="01-06";this._zones={indoor:{entities:[],timers:[]},outdoor:{entities:[],timers:[]}};this._zone="indoor";this._add="";this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._enabled=this.info.enabled,this._start=this.info.start,this._end=this.info.end;let e=t=>({entities:[...this.info.zones[t].entities],timers:this.info.zones[t].timers.map(o=>({on:o.on,off:o.off,days:[...o.days]}))});this._zones={indoor:e("indoor"),outdoor:e("outdoor")},this._zone=this._zones.indoor.entities.length===0&&this._zones.outdoor.entities.length>0?"outdoor":"indoor"}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_settings(){return{enabled:this._enabled,start:this._start,end:this._end,zones:this._zones}}_patchZone(e){this._zones={...this._zones,[this._zone]:{...this._zones[this._zone],...e}}}_addEntity(){let e=this._add.trim();if(!e)return;let t=f.find(o=>this._zones[o].entities.includes(e));if(t){this._error=t===this._zone?"\xC8 gi\xE0 nell'elenco.":`\xC8 gi\xE0 fra le luci \xAB${g[t].title}\xBB: una luce sta in una zona sola.`;return}if(!B(e)){this._error="Scegli una luce, una presa o un interruttore dall'elenco.";return}this._patchZone({entities:[...this._zones[this._zone].entities,e]}),this._add="",this._error=""}_patchTimer(e,t){this._patchZone({timers:this._zones[this._zone].timers.map((o,r)=>r===e?{...o,...t}:o)})}async _save(){let e=K(this._settings());if(e){this._error=e;return}this._busy=!0,this._error="";try{let t=await this.hass.callWS({type:"home_hubcasale/natale/update",...this._settings()});this.dispatchEvent(new CustomEvent("saved",{detail:t})),this._close()}catch(t){let o=t instanceof Error?t.message:t?.message??String(t);this._error=`Impossibile salvare: ${o}`}finally{this._busy=!1}}_dayPicker(e,t,o){let r=k(t)??{month:12,day:8},s=Array.from({length:Z(r.month)},(d,a)=>a+1);return l`<label class="f">${e}
      <span class="md">
        <select class="sel" aria-label=${`${e}: giorno`} @change=${d=>o(H(r.month,Number(d.target.value)))}>
          ${s.map(d=>l`<option value=${d} .selected=${d===r.day}>${d}</option>`)}
        </select>
        <select class="sel grow" aria-label=${`${e}: mese`} @change=${d=>o(H(Number(d.target.value),r.day))}>
          ${C.map((d,a)=>l`<option value=${a+1} .selected=${a+1===r.month}>${d}</option>`)}
        </select>
      </span>
    </label>`}_momentPicker(e,t,o,r){let s=y(t)??{kind:"time",minutes:0},d=s.kind!=="time"&&!T.includes(s.minutes)?[...T,s.minutes].sort((a,x)=>a-x):T;return l`<div class="f">${e}
      <div class="chips">
        ${ve.map(a=>l`<button class=${s.kind===a.kind?"chip on":"chip"} aria-pressed=${s.kind===a.kind?"true":"false"} @click=${()=>r(q(t,a.kind,o))}>${a.label}</button>`)}
        ${s.kind==="time"?l`<input class="txt time" type="time" aria-label=${`${e}: ora`} .value=${b(s)} @change=${a=>{let x=a.target.value;y(x)&&r(x)}} />`:l`<select class="sel" aria-label=${`${e}: scostamento`} @change=${a=>r(b({kind:s.kind,minutes:Number(a.target.value)}))}>
              ${d.map(a=>l`<option value=${a} .selected=${a===s.minutes}>${Y(a)}</option>`)}
            </select>`}
      </div>
    </div>`}_timer(e,t){return l`<div class="item">
      <div class="ihead"><span class="nm">${U(e)}</span>
        <button class="btn del" aria-label=${`Togli l'orario ${t+1}`} @click=${()=>this._patchZone({timers:this._zones[this._zone].timers.filter((o,r)=>r!==t)})}>Togli</button></div>
      <div class="ed">
        ${this._momentPicker("Accendi",e.on,"17:00",o=>this._patchTimer(t,{on:o}))}
        ${this._momentPicker("Spegni",e.off,"23:00",o=>this._patchTimer(t,{off:o}))}
        <div class="f">Giorni
          <div class="chips">
            ${O.map((o,r)=>l`<button class=${e.days.includes(r)?"chip day on":"chip day"} aria-pressed=${e.days.includes(r)?"true":"false"} aria-label=${N[r]} @click=${()=>this._patchTimer(t,{days:W(e.days,r)})}>${o}</button>`)}
          </div>
        </div>
      </div>
    </div>`}render(){if(!this.info)return m;let e=K(this._settings()),t=this._zones[this._zone],o=G(this.hass.states,Q({zones:this._zones})),r=g[this._zone];return l`
      <div class="backdrop" @click=${s=>s.target===s.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze delle luci di Natale">
          <div class="head"><div class="title">Preferenze delle luci di Natale</div><button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button></div>
          <div class="body">
            <div class="row"><div class="t"><div class="lab">Programma attivo</div><div class="hint">Spento, le luci non si accendono e non si spengono più da sole.</div></div>
              <button class=${this._enabled?"sw on":"sw"} role="switch" aria-checked=${this._enabled?"true":"false"} aria-label="Programma attivo" @click=${()=>this._enabled=!this._enabled}><span class="knob"></span></button></div>

            <div class="sec">Periodo</div>
            <div class="two">
              ${this._dayPicker("Primo giorno",this._start,s=>this._start=s)}
              ${this._dayPicker("Ultimo giorno",this._end,s=>this._end=s)}
            </div>
            <div class="hint">Le luci seguono gli orari ${A(this._start,this._end)}, estremi compresi, dentro e fuori. Fuori da questi giorni il programma non le tocca.</div>

            <div class="sec">Zona</div>
            <div class="chips" role="tablist" aria-label="Zona da modificare">
              ${f.map(s=>l`<button class=${this._zone===s?"chip on":"chip"} role="tab" aria-selected=${this._zone===s?"true":"false"} @click=${()=>{this._zone=s,this._add="",this._error=""}}>${g[s].title} (${this._zones[s].entities.length})</button>`)}
            </div>
            <div class="hint">${this._zone==="indoor"?"Luci e prese dentro l'abitazione.":"Luci e prese messe fuori: giardino, balcone, facciata."} Ogni zona ha i suoi orari.</div>

            <div class="sec">Luci e prese · ${r.title.toLowerCase()}</div>
            <div class="chips">
              ${t.entities.map(s=>l`<span class="tag">${S(this.hass.states,s)}<button aria-label=${`Togli ${s}`} @click=${()=>this._patchZone({entities:t.entities.filter(d=>d!==s)})}>✕</button></span>`)}
              ${t.entities.length===0?l`<span class="hint">Nessuna: aggiungine una qui sotto.</span>`:m}
            </div>
            <div class="addrow">
              <input class="txt" list="dl-natale-add" placeholder="light.nome, switch.nome…" .value=${this._add} @input=${s=>this._add=s.target.value} />
              <datalist id="dl-natale-add">${o.map(s=>l`<option value=${s.id}>${s.name}</option>`)}</datalist>
              <button class="btn primary" ?disabled=${!this._add.trim()} @click=${()=>this._addEntity()}>Aggiungi</button>
            </div>

            <div class="sec">Orari · ${r.title.toLowerCase()}</div>
            ${t.timers.length===0?l`<div class="empty">Nessun orario: senza orari ${r.lights} non si accendono da sole.</div>`:m}
            ${t.timers.map((s,d)=>this._timer(s,d))}
            <button class="btn" ?disabled=${t.timers.length>=M} @click=${()=>this._patchZone({timers:[...t.timers,V()]})}>Aggiungi un orario</button>
            <div class="hint">Se lo spegnimento viene prima dell'accensione si intende il giorno dopo. Una luce spenta a mano durante un orario resta spenta fino all'orario successivo.</div>

            ${e?l`<div class="err">${e}</div>`:m}
            ${this._error&&this._error!==e?l`<div class="err">${this._error}</div>`:m}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||!!e} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>`}};u.styles=[se,h`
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
    `],c([_({attribute:!1})],u.prototype,"hass",2),c([_({attribute:!1})],u.prototype,"info",2),c([p()],u.prototype,"_enabled",2),c([p()],u.prototype,"_start",2),c([p()],u.prototype,"_end",2),c([p()],u.prototype,"_zones",2),c([p()],u.prototype,"_zone",2),c([p()],u.prototype,"_add",2),c([p()],u.prototype,"_busy",2),c([p()],u.prototype,"_error",2);customElements.get("luci-natale-settings-dialog")||customElements.define("luci-natale-settings-dialog",u);var v=class extends ${constructor(){super(...arguments);this._config={type:"custom:luci-natale-card"};this._info=null;this._error="";this._now=Date.now();this._loadedAt=0;this._loading=!1;this._seen="";this._syncers=new Set}setConfig(e){this._config={...e};let t=re(e.color);this.toggleAttribute("tinted",t!==void 0),t!==void 0?this.style.setProperty("--ln-tint",t):this.style.removeProperty("--ln-tint")}getCardSize(){return 3}getGridOptions(){return{columns:12,rows:"auto",min_columns:4}}static getStubConfig(){return{type:"custom:luci-natale-card"}}static getConfigElement(){return document.createElement("luci-natale-card-editor")}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this._now=Date.now(),3e4)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick),this._recheck&&window.clearTimeout(this._recheck),this._recheck=void 0}willUpdate(){for(let e of this._syncers)e()}_signature(){let e=this._info?.entity_ids;return!e||!this.hass?"":[e.stato,e.prossimo_cambio,e.stato_interno,e.stato_esterno,e.programma].map(t=>t?this.hass.states[t]?.state??"":"").join("|")}updated(){if(!this.hass||this._loading)return;let e=Date.now()-this._loadedAt,t=this._info!==null&&this._signature()!==this._seen;(this._info?e>5*6e4||t&&e>1500:e>5e3)?this._loadInfo():t&&!this._recheck&&(this._recheck=window.setTimeout(()=>{this._recheck=void 0,this.requestUpdate()},1600-e))}async _loadInfo(){this._loading=!0;try{this._info=await this.hass.callWS({type:"home_hubcasale/natale/info"}),this._error=""}catch(e){let t=e instanceof Error?e.message:e?.message??String(e);this._error=`Modulo Luci di Natale di Home Hubcasale spento o non caricato (${t}).`}finally{this._loadedAt=Date.now(),this._loading=!1,this._seen=this._signature()}}async _openSettings(){if(!this._info)return;for(;this._loading;)await new Promise(o=>setTimeout(o,50));if(await this._loadInfo(),!this._info)return;let e=document.createElement("luci-natale-settings-dialog");e.hass=this.hass,e.info=this._info,e.addEventListener("saved",o=>{let r=o.detail;r&&(this._info=r),this._loadedAt=0}),document.body.appendChild(e);let t=()=>{e.isConnected&&(e.hass=this.hass)};this._syncers.add(t),e.addEventListener("closed",()=>this._syncers.delete(t))}_all(e,t){this.hass.callWS({type:"home_hubcasale/natale/action",action:e,zone:t})}_toggle(e){this.hass.callService("homeassistant","toggle",{entity_id:e})}_toggleProgram(e){let t=this._info?.entity_ids.programma;t&&this.hass.callService("switch",e?"turn_off":"turn_on",{entity_id:t})}_tile(e){let t=this.hass.states[e]?.state,o=t==="on",r=t!=="on"&&t!=="off",s=S(this.hass.states,e);return l`<button class="tile ${o?"on":""} ${r?"bad":""}" aria-pressed=${o?"true":"false"} aria-label=${o?`Spegni ${s}`:`Accendi ${s}`} ?disabled=${r} @click=${()=>this._toggle(e)}>
      <span class="bulb"><ha-icon icon=${o?"mdi:string-lights":"mdi:string-lights-off"}></ha-icon></span>
      <span class="tx"><span class="n">${s}</span><span class="s">${r?"Non raggiungibile":o?"Accesa":"Spenta"}</span></span>
    </button>`}render(){if(!this.hass)return m;let e=this._config.title??this._info?.title??"Luci di Natale";if(this._error&&!this._info)return l`<ha-card><div class="pad"><div class="title">${e}</div><div class="errbox">${this._error}</div></div></ha-card>`;if(!this._info)return l`<ha-card><div class="pad"><div class="title">${e}</div><div class="muted">Carico…</div></div></ha-card>`;let t=this._info,o=t.entity_ids.programma??"",r=o&&this.hass.states[o]?this.hass.states[o].state!=="off":t.enabled,s=r===t.enabled?t:{...t,enabled:r,state:{...t.state,status:r?t.state.status:"programma_spento"}},d=f.filter(E=>t.zones[E].entities.length>0),a=d.some(E=>L(t.zones[E].entities,this.hass.states).on>0),x=new Date(this._now),ae=d.length>1?te(s):ee(s,x);return l`
      <ha-card>
        <div class="pad">
          <div class="head">
            <div class="who">
              <span class=${a?"tree on":"tree"}><ha-icon icon="mdi:pine-tree"></ha-icon></span>
              <div>
                <div class="title">${e}</div>
                <div class="sum">${ae}</div>
              </div>
            </div>
            <div class="tools">
              <button class=${r?"mst on":"mst"} role="switch" aria-checked=${r?"true":"false"} @click=${()=>this._toggleProgram(r)}>
                <ha-icon icon=${r?"mdi:calendar-check":"mdi:calendar-remove"}></ha-icon>${r?"Programma attivo":"Programma spento"}
              </button>
              <button class="ib" aria-label="Preferenze" @click=${()=>void this._openSettings()}><ha-icon icon="mdi:cog"></ha-icon></button>
            </div>
          </div>
          ${d.length===0?l`<button class="a wide" @click=${()=>void this._openSettings()}>Scegli le luci</button>`:m}
          ${d.map(E=>this._zone(s,E,d.length>1,x))}
          ${d.length===1?l`<button class="a wide add" @click=${()=>void this._openSettings()}>Aggiungi luci ${d[0]==="indoor"?"di fuori":"di dentro"}</button>`:m}
        </div>
      </ha-card>`}_zone(e,t,o,r){let s=e.zones[t].entities,d=L(s,this.hass.states);return l`<section class="zone">
      ${o?l`<div class="zhead"><ha-icon icon=${t==="indoor"?"mdi:home-lightbulb":"mdi:tree"}></ha-icon><span class="zt">${g[t].title}</span></div>
            <div class="zline">${P(e,t,r)}</div>`:m}
      <div class="all">
        <span class="cnt">${J(d)}</span>
        <button class="a go" aria-label=${`Accendi ${g[t].lights}`} @click=${()=>this._all("on",t)}>Accendi tutte</button>
        <button class="a off" aria-label=${`Spegni ${g[t].lights}`} @click=${()=>this._all("off",t)}>Spegni tutte</button>
      </div>
      <div class="grid">${s.map(a=>this._tile(a))}</div>
    </section>`}};v.styles=h`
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
    .zone + .zone, .zone + .add { margin-top: 16px; }
    .zhead { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 1rem; }
    .zhead ha-icon { --mdc-icon-size: 22px; color: var(--secondary-text-color, #727272); }
    .zline { font-size: 0.85rem; color: var(--secondary-text-color, #727272); margin: 2px 0 8px; line-height: 1.3; }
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
  `,c([_({attribute:!1})],v.prototype,"hass",2),c([p()],v.prototype,"_config",2),c([p()],v.prototype,"_info",2),c([p()],v.prototype,"_error",2),c([p()],v.prototype,"_now",2);export{v as LuciNataleCard};
