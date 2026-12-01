import{j as S}from"./chunk-ZMOXOJ2D.js";import{a as O,b as _}from"./chunk-UMK7LXVS.js";import{a as W,d as o,g as m,h as T}from"./chunk-QFI7OTRI.js";import{a as h}from"./chunk-LO2NM3CE.js";var V=["lunedi","martedi","mercoledi","giovedi","venerdi","sabato","domenica"],v=["Lun","Mar","Mer","Gio","Ven","Sab","Dom"],B=["Luned\xEC","Marted\xEC","Mercoled\xEC","Gioved\xEC","Venerd\xEC","Sabato","Domenica"],y=[1,2,3,4],E={};[["lun","mon","lunedi","monday"],["mar","tue","martedi","tuesday"],["mer","wed","mercoledi","wednesday"],["gio","thu","giovedi","thursday"],["ven","fri","venerdi","friday"],["sab","sat","sabato","saturday"],["dom","sun","domenica","sunday"]].forEach((n,i)=>n.forEach(e=>E[e]=i));function Y(n){if(typeof n=="number")return n>=0&&n<=6?n:null;let i=n.trim().toLowerCase().replace("\xEC","i");return i in E?E[i]:null}function P(n){if(!n)return null;let i=/^(\d{1,2}):(\d{2})/.exec(n);if(!i)return null;let e=Number(i[1]),t=Number(i[2]);return e>24||t>59?null:e*60+t}function g(n){if(n==null||Number.isNaN(n))return"--:--";let i=(n%1440+1440)%1440;return`${String(Math.floor(i/60)).padStart(2,"0")}:${String(i%60).padStart(2,"0")}`}function $(n){let i=P(n);return i===null?null:Math.min(1440,Math.round(i/10)*10)}function w(n){return`${g(n)}:00`}function x(n,i){return{on:`time.${n}_crono_p${i}_accensione`,off:`time.${n}_crono_p${i}_spegnimento`,setBoiler:`number.${n}_crono_p${i}_setpoint_boiler`,setWater:`number.${n}_crono_p${i}_setpoint_acqua`,day:V.map(e=>`switch.${n}_crono_p${i}_${e}`)}}function F(n){return n.on!==null&&n.off!==null&&n.on!==n.off}function k(n,i){let e=[];if(!F(n))return e;let t=n.on,r=n.off;n.days[i]&&(r===0||r>t?e.push({start:t,end:r===0?1440:r}):e.push({start:t,end:1440}));let a=(i+6)%7;return n.days[a]&&r>0&&r<t&&e.push({start:0,end:r}),e}function z(n){let i=[];for(let e=0;e<7;e++)for(let t=0;t<n.length;t++)for(let r=t+1;r<n.length;r++)for(let a of k(n[t],e))for(let c of k(n[r],e)){let l=Math.max(a.start,c.start),p=Math.min(a.end,c.end);l<p&&i.push({day:e,a:n[t].n,b:n[r].n,start:l,end:p})}return i}function D(n){let i=new Map;for(let t of n){let r=`${t.a}-${t.b}`;i.set(r,[...i.get(r)??[],t])}let e=[];for(let[t,r]of i){let[a,c]=t.split("-"),l=[...new Set(r.map(s=>v[s.day]))].join(", "),p=r[0];e.push(`P${a} e P${c} si sovrappongono (${l}) dalle ${g(p.start)} alle ${g(p.end)}`)}return e}var A=[{name:"Settimana tipo",icon:"mdi:calendar-week",description:"Feriale mattina e sera, weekend tutto il giorno",crono:!0,programs:{1:{on:"05:30",off:"08:00",days:["lun","mar","mer","gio","ven"]},2:{on:"17:00",off:"22:30",days:["lun","mar","mer","gio","ven"]},3:{on:"07:30",off:"23:00",days:["sab","dom"]},4:null}},{name:"Feriale",icon:"mdi:briefcase-outline",description:"Mattina e sera, tutti i giorni",crono:!0,programs:{1:{on:"05:30",off:"08:00",days:["lun","mar","mer","gio","ven","sab","dom"]},2:{on:"17:00",off:"22:30",days:["lun","mar","mer","gio","ven","sab","dom"]},3:null,4:null}},{name:"Weekend",icon:"mdi:home-heart",description:"Sempre acceso dalle 7 alle 23, tutti i giorni",crono:!0,programs:{1:{on:"07:00",off:"23:00",days:["lun","mar","mer","gio","ven","sab","dom"]},2:null,3:null,4:null}},{name:"Vacanza",icon:"mdi:palm-tree",description:"Cronotermostato disattivato, i programmi restano salvati",crono:!1}];function R(n,i){let e=[];for(let t of y){let r=i.programs?.[String(t)];if(r===void 0)continue;let a=r===null?{days:[]}:r,c=n.programs.find(s=>s.n===t);if(!c)continue;let l=x(n.prefix,t),p=`P${t}`;if(a.on!==void 0){let s=$(a.on);s!==null&&s!==c.on&&e.push({domain:"time",service:"set_value",entity_id:l.on,data:{time:w(s)},label:`${p} accensione ${g(s)}`})}if(a.off!==void 0){let s=$(a.off);s!==null&&s!==c.off&&e.push({domain:"time",service:"set_value",entity_id:l.off,data:{time:w(s)},label:`${p} spegnimento ${g(s)}`})}if(a.set_boiler!==void 0&&a.set_boiler!==c.setBoiler&&e.push({domain:"number",service:"set_value",entity_id:l.setBoiler,data:{value:a.set_boiler},label:`${p} set boiler ${a.set_boiler} \xB0C`}),a.set_water!==void 0&&a.set_water!==c.setWater&&e.push({domain:"number",service:"set_value",entity_id:l.setWater,data:{value:a.set_water},label:`${p} set acqua ${a.set_water} \xB0C`}),a.days!==void 0){let s=new Set(a.days.map(d=>Y(d)).filter(d=>d!==null));for(let d=0;d<7;d++){let f=s.has(d);c.days[d]!==f&&e.push({domain:"switch",service:f?"turn_on":"turn_off",entity_id:l.day[d],data:{},label:`${p} ${v[d]} ${f?"attivo":"spento"}`})}}}return i.crono!==void 0&&n.cronoOn!==i.crono&&e.push({domain:"switch",service:i.crono?"turn_on":"turn_off",entity_id:n.master,data:{},label:`Cronotermostato ${i.crono?"attivo":"disattivato"}`}),e}var N="impianto_riscaldamento_presets";function U(n){let i=n.map((t,r)=>t?r:-1).filter(t=>t>=0);if(i.length===0)return"nessun giorno";if(i.length===7)return"tutti i giorni";let e=[];for(let t of i){let r=e[e.length-1];r&&r[1]===t-1?r[1]=t:e.push([t,t])}return e.map(([t,r])=>t===r?v[t]:r===t+1?`${v[t]}, ${v[r]}`:`${v[t]}\u2013${v[r]}`).join(", ")}function I(n){let i=`${g(n.on)}\u2013${g(n.off)}`,e=[n.setBoiler!==null?`Set boiler ${n.setBoiler} \xB0C`:null,n.setWater!==null?`Set acqua ${n.setWater} \xB0C`:null].filter(Boolean).join(", ");return`P${n.n} ${i} \xB7 ${U(n.days)}${e?` \xB7 ${e}`:""}`}function L(n,i,e,t,r=new Date){let a={};for(let p of y){let s=i.find(f=>f.n===p);if(!s)continue;let d={days:s.days.map((f,u)=>f?v[u].toLowerCase():"").filter(Boolean)};s.on!==null&&(d.on=g(s.on)),s.off!==null&&(d.off=g(s.off)),s.setBoiler!==null&&(d.set_boiler=s.setBoiler),s.setWater!==null&&(d.set_water=s.setWater),a[String(p)]=d}let c=`${String(r.getDate()).padStart(2,"0")}/${String(r.getMonth()+1).padStart(2,"0")}/${r.getFullYear()}`,l={name:n.trim(),icon:t?.icon??"mdi:bookmark-outline",description:`Salvato il ${c}`,programs:a};return e!==null&&(l.crono=e),l}function C(n,i){let e=n.map(t=>i.find(r=>r.name===t.name)??t);for(let t of i)n.some(r=>r.name===t.name)||e.push(t);return e}function H(n,i){let e=n.findIndex(t=>t.name===i.name);return e>=0?n.map((t,r)=>r===e?i:t):[...n,i]}function q(n,i){return n.filter(e=>e.name!==i)}function j(n){let i=n?.presets;return Array.isArray(i)?i.filter(e=>!!e&&typeof e=="object"&&typeof e.name=="string"&&e.name.trim()!==""):[]}var K="caldaia-schedule-card",M=["#3b82f6","#22c55e","#f59e0b","#a855f7"],b=class extends T{constructor(){super(...arguments);this._pending={};this._confirm=null;this._saved=[];this._saving=null;this._savedRequested=!1;this._busy=null;this._message=null}setConfig(e){if(!e||typeof e!="object")throw new Error("caldaia-schedule-card: configurazione non valida");this._config={prefix:"casale",...e}}getCardSize(){return 12}static getStubConfig(){return{type:`custom:${K}`}}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this.requestUpdate(),6e4)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick)}get _prefix(){return this._config.prefix??"casale"}get _master(){return this._config.master??`switch.${this._prefix}_cronotermostato_settimanale`}get _status(){return this._config.status??`sensor.${this._prefix}_stato`}_programs(){return y.map(e=>{let t=x(this._prefix,e),r=a=>this.hass.states[a]?.state;return{n:e,on:P(r(t.on)),off:P(r(t.off)),days:t.day.map(a=>r(a)==="on"),setBoiler:S(r(t.setBoiler)),setWater:S(r(t.setWater))}})}_cronoOn(){let e=this.hass.states[this._master]?.state;return e==="on"?!0:e==="off"?!1:null}async _call(e){await this.hass.callService(e.domain,e.service,{entity_id:e.entity_id,...e.data})}_markPending(e){this._pending={...this._pending,[e]:Date.now()+2e4},window.setTimeout(()=>{let{[e]:t,...r}=this._pending;this._pending=r},2e4)}async _run(e){this._message=null,this._markPending(e.entity_id);try{await this._call(e)}catch(t){this._message={kind:"err",text:`Non riuscito: ${e.label} (${t.message??t})`}}}_setTime(e,t,r){let a=$(r);if(a===null)return;let c=x(this._prefix,e);this._run({domain:"time",service:"set_value",entity_id:t==="on"?c.on:c.off,data:{time:w(a)},label:`P${e} ${t==="on"?"accensione":"spegnimento"} ${g(a)}`})}_setNumber(e,t,r){let a=Number(r);if(!Number.isFinite(a))return;let c=x(this._prefix,e);this._run({domain:"number",service:"set_value",entity_id:t==="setBoiler"?c.setBoiler:c.setWater,data:{value:a},label:`P${e} ${t==="setBoiler"?"set boiler":"set acqua"} ${a} \xB0C`})}_toggleDay(e,t,r){let a=x(this._prefix,e);this._run({domain:"switch",service:r?"turn_off":"turn_on",entity_id:a.day[t],data:{},label:`P${e} ${v[t]} ${r?"spento":"attivo"}`})}_toggleMaster(){let e=this._cronoOn();this._run({domain:"switch",service:e?"turn_off":"turn_on",entity_id:this._master,data:{},label:`Cronotermostato ${e?"disattivato":"attivo"}`})}get _presets(){let e=this._config.presets&&this._config.presets.length?this._config.presets:A;return C(e,this._saved)}get _basePresets(){return this._config.presets&&this._config.presets.length?this._config.presets:A}updated(e){e.has("hass")&&this.hass&&!this._savedRequested&&(this._savedRequested=!0,this._loadSaved())}_ws(e){let t=this.hass.callWS;return t?t.call(this.hass,e):Promise.reject(new Error("callWS non disponibile"))}async _loadSaved(){try{let e=await this._ws({type:"frontend/get_user_data",key:N});this._saved=j(e?.value)}catch{this._saved=[]}}async _persistSaved(e){await this._ws({type:"frontend/set_user_data",key:N,value:{version:1,presets:e}}),this._saved=e}_openSave(){this._confirm=null,this._message=null,this._saving={target:"__new__",newName:""}}async _doSave(){let e=this._saving;if(!e)return;let r=e.target==="__new__"?e.newName.trim():e.target;if(!r)return;let a=this._presets.find(l=>l.name===r),c=L(r,this._programs(),this._cronoOn(),a);try{await this._persistSaved(H(this._saved,c)),this._saving=null,this._message={kind:"ok",text:`Preset "${r}" salvato con la programmazione attuale (orari, giorni, temperature e cronotermostato).`}}catch(l){this._message={kind:"err",text:`Non sono riuscito a salvare: ${l.message??l}`}}}async _deleteSaved(e){let t=this._basePresets.some(r=>r.name===e);try{await this._persistSaved(q(this._saved,e)),this._message={kind:"ok",text:t?`Preset "${e}" ripristinato com'era in origine.`:`Preset "${e}" eliminato.`},this._saving?.target===e&&(this._saving={target:"__new__",newName:""})}catch(r){this._message={kind:"err",text:`Non sono riuscito a eliminare: ${r.message??r}`}}}_plan(e){return R({prefix:this._prefix,master:this._master,programs:this._programs(),cronoOn:this._cronoOn()},e)}async _applyPreset(e){let t=this._plan(e);if(this._confirm=null,this._message=null,!t.length){this._message={kind:"ok",text:`"${e.name}" \xE8 gi\xE0 impostato.`};return}for(let r=0;r<t.length;r++){this._busy={done:r,total:t.length,label:t[r].label};try{await this._call(t[r]),this._markPending(t[r].entity_id)}catch(a){this._busy=null,this._message={kind:"err",text:`Fermato a "${t[r].label}": ${a.message??a}. Eseguite ${r} operazioni su ${t.length}.`};return}}this._busy=null,this._message={kind:"ok",text:`"${e.name}" applicato (${t.length} modifiche). La caldaia aggiorna i dati tramite il cloud: pu\xF2 servire qualche minuto.`}}_renderHeader(e){let t=this.hass.states[this._status]?.state;return o`
      <div class="head">
        <div>
          <div class="title">${this._config.title??"Programmazione caldaia"}</div>
          <div class="sub">
            Cronotermostato settimanale · stato caldaia: <b>${t??"\u2013"}</b>
          </div>
        </div>
        <button
          class="master ${e?"on":e===!1?"off":"na"}"
          @click=${()=>this._toggleMaster()}
          ?disabled=${e===null}
          title="Attiva o disattiva tutti i programmi"
        >
          <span class="knob"></span>
          <span>${e?"Crono attivo":e===!1?"Crono spento":"n.d."}</span>
        </button>
      </div>
      ${e===!1?o`<div class="note">Il cronotermostato è disattivato: nessun programma parte, anche se i giorni sono attivi.</div>`:m}
    `}_renderWarnings(e){let t=D(z(e));return t.length?o`<div class="warn">
      <b>Attenzione, programmi sovrapposti</b>
      <ul>${t.map(r=>o`<li>${r}</li>`)}</ul>
    </div>`:m}_renderSave(){let e=this._saving;if(!e)return m;let t=this._programs(),r=this._cronoOn(),a=e.target==="__new__",c=a?e.newName.trim()!=="":!0,l=a?e.newName.trim():e.target,p=this._presets.some(s=>s.name===l);return o`<div class="confirm save">
      <div><b>Salva la programmazione attuale</b></div>
      <ul>
        ${t.map(s=>o`<li>${I(s)}</li>`)}
        <li>Cronotermostato ${r===null?"non disponibile":r?"attivo":"spento"}</li>
      </ul>
      <div class="small">In quale preset la salvo?</div>
      <div class="targets">
        ${this._presets.map(s=>{let d=this._saved.some(u=>u.name===s.name),f=this._basePresets.some(u=>u.name===s.name);return o`<div class="target">
            <label>
              <input type="radio" name="target" .checked=${e.target===s.name} @change=${()=>this._saving={...e,target:s.name}} />
              <span>${s.name}${d?o` <small>(personalizzato)</small>`:o` <small>(predefinito)</small>`}</span>
            </label>
            ${d?o`<button class="mini" @click=${()=>this._deleteSaved(s.name)}>${f?"Ripristina":"Elimina"}</button>`:m}
          </div>`})}
        <div class="target">
          <label>
            <input type="radio" name="target" .checked=${a} @change=${()=>this._saving={...e,target:"__new__"}} />
            <span>Nuovo preset</span>
          </label>
          <input
            class="name"
            type="text"
            placeholder="Nome (per esempio Inverno)"
            maxlength="30"
            .value=${e.newName}
            @focus=${()=>this._saving={...e,target:"__new__"}}
            @input=${s=>this._saving={target:"__new__",newName:s.target.value}}
          />
        </div>
      </div>
      ${c&&l?o`<div class="small">${p?o`Sostituisce il contenuto di <b>${l}</b>.`:o`Crea il preset <b>${l}</b>.`}</div>`:m}
      <div class="row">
        <button class="primary" ?disabled=${!c} @click=${()=>this._doSave()}>Salva</button>
        <button @click=${()=>this._saving=null}>Annulla</button>
      </div>
    </div>`}_renderPresets(){if(this._config.hide?.includes("presets"))return m;let e=this._confirm,t=e?this._plan(e):[];return o`
      <div class="section">Preset</div>
      <div class="presets">
        ${this._presets.map(r=>o`<button class="preset" ?disabled=${!!this._busy} @click=${()=>{this._saving=null,this._confirm=r}} title=${r.description??""}>
            ${r.icon?o`<ha-icon .icon=${r.icon}></ha-icon>`:m}<span>${r.name}</span>
          </button>`)}
        <button class="preset save" ?disabled=${!!this._busy} @click=${()=>this._openSave()} title="Salva la programmazione attuale come preset">
          <ha-icon icon="mdi:content-save-outline"></ha-icon><span>Salva…</span>
        </button>
      </div>
      ${this._renderSave()}
      ${e?o`<div class="confirm">
            <div><b>${e.name}</b>${e.description?o` · ${e.description}`:m}</div>
            ${t.length?o`<div class="small">${t.length} modifiche:</div>
                  <ul>${t.slice(0,12).map(r=>o`<li>${r.label}</li>`)}${t.length>12?o`<li>… e altre ${t.length-12}</li>`:m}</ul>`:o`<div class="small">Già impostato, non c'è niente da cambiare.</div>`}
            <div class="row">
              <button class="primary" @click=${()=>this._applyPreset(e)}>Applica</button>
              <button @click=${()=>this._confirm=null}>Annulla</button>
            </div>
          </div>`:m}
      ${this._busy?o`<div class="busy">
            <div class="bar"><div style="width:${this._busy.done/this._busy.total*100}%"></div></div>
            ${this._busy.done+1}/${this._busy.total} · ${this._busy.label}
          </div>`:m}
      ${this._message?o`<div class="msg ${this._message.kind}">${this._message.text}</div>`:m}
    `}_renderProgram(e){let t=x(this._prefix,e.n),r=M[e.n-1],a=e.days.some(Boolean),c=s=>this._pending[s]?"pending":"",l=(s,d,f)=>{let u=this.hass.states[s]?.attributes?.[d];return typeof u=="number"?u:f},p=s=>s===null?"":g(s);return o`
      <div class="prog" style="--c:${r}">
        <div class="prog-head">
          <b>Programma ${e.n}</b>
          <span class="badge ${a?"yes":"no"}">${a?"attivo":"nessun giorno"}</span>
        </div>
        <div class="times">
          <label class=${c(t.on)}>
            <span>Accensione</span>
            <input type="time" step="600" .value=${p(e.on)} @change=${s=>this._setTime(e.n,"on",s.target.value)} />
          </label>
          <label class=${c(t.off)}>
            <span>Spegnimento</span>
            <input type="time" step="600" .value=${p(e.off===1440?0:e.off)} @change=${s=>this._setTime(e.n,"off",s.target.value)} />
          </label>
        </div>
        <div class="days">
          ${v.map((s,d)=>o`<button
              class="day ${e.days[d]?"on":""} ${c(t.day[d])}"
              title=${B[d]}
              aria-pressed=${e.days[d]}
              @click=${()=>this._toggleDay(e.n,d,e.days[d])}
            >${s}</button>`)}
        </div>
        <div class="temps">
          <label class=${c(t.setBoiler)}>
            <span>Set boiler</span>
            <span class="num"><input type="number" min=${l(t.setBoiler,"min",45)} max=${l(t.setBoiler,"max",70)} step=${l(t.setBoiler,"step",1)} .value=${e.setBoiler===null?"":String(e.setBoiler)} @change=${s=>this._setNumber(e.n,"setBoiler",s.target.value)} /> °C</span>
          </label>
          <label class=${c(t.setWater)}>
            <span>Set acqua</span>
            <span class="num"><input type="number" min=${l(t.setWater,"min",50)} max=${l(t.setWater,"max",75)} step=${l(t.setWater,"step",1)} .value=${e.setWater===null?"":String(e.setWater)} @change=${s=>this._setNumber(e.n,"setWater",s.target.value)} /> °C</span>
          </label>
        </div>
      </div>
    `}_renderWeekly(e){if(this._config.hide?.includes("weekly"))return m;let t=z(e),r=new Date,a=(r.getDay()+6)%7,c=(r.getHours()*60+r.getMinutes())/1440*100,l=[0,3,6,9,12,15,18,21,24];return o`
      <div class="section">Vista settimanale</div>
      <div class="weekly">
        <div class="axis">${l.map(p=>o`<span style="left:${p/24*100}%">${p}</span>`)}</div>
        ${v.map((p,s)=>{let d=e.flatMap(u=>k(u,s).map(G=>({p:u.n,...G}))),f=t.filter(u=>u.day===s);return o`<div class="wrow ${s===a?"today":""}">
            <span class="wlabel">${p}</span>
            <div class="track">
              ${l.slice(1,-1).map(u=>o`<i class="grid" style="left:${u/24*100}%"></i>`)}
              ${d.map(u=>o`<div class="bar" style="left:${u.start/1440*100}%;width:${(u.end-u.start)/1440*100}%;background:${M[u.p-1]}" title="P${u.p} ${g(u.start)}–${g(u.end)}"></div>`)}
              ${f.map(u=>o`<div class="bar clash" style="left:${u.start/1440*100}%;width:${(u.end-u.start)/1440*100}%"></div>`)}
              ${s===a?o`<div class="now" style="left:${c}%"></div>`:m}
            </div>
          </div>`})}
        <div class="legend">
          ${y.map(p=>o`<span><i style="background:${M[p-1]}"></i>P${p}</span>`)}
          <span><i class="clashkey"></i>sovrapposizione</span>
        </div>
      </div>
    `}render(){if(!this._config||!this.hass)return m;let e=this._programs(),t=this._cronoOn();return o`
      <ha-card>
        <div class="wrap">
          ${this._renderHeader(t)} ${this._renderWarnings(e)} ${this._renderPresets()}
          <div class="section">Programmi</div>
          <div class="grid">${e.map(r=>this._renderProgram(r))}</div>
          ${this._renderWeekly(e)}
        </div>
      </ha-card>
    `}};b.styles=W`
    :host {
      display: block;
    }
    .wrap {
      padding: 16px;
      color: var(--primary-text-color);
    }
    .head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .title {
      font-size: 20px;
      font-weight: 700;
    }
    .sub {
      color: var(--secondary-text-color);
      font-size: 13px;
      margin-top: 2px;
    }
    .section {
      margin: 18px 0 8px;
      font-weight: 700;
      font-size: 14px;
    }
    button {
      font: inherit;
      color: inherit;
      cursor: pointer;
    }
    .master {
      display: flex;
      align-items: center;
      gap: 10px;
      border: none;
      border-radius: 22px;
      padding: 8px 16px 8px 10px;
      font-weight: 700;
      font-size: 14px;
      background: var(--secondary-background-color);
    }
    .master .knob {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--disabled-text-color, #94a3b8);
    }
    .master.on {
      background: color-mix(in srgb, var(--success-color, #22c55e) 25%, transparent);
      color: var(--success-color, #16a34a);
    }
    .master.on .knob {
      background: var(--success-color, #22c55e);
    }
    .master.off {
      color: var(--secondary-text-color);
    }
    .note {
      margin-top: 10px;
      padding: 8px 12px;
      border-radius: 10px;
      font-size: 13px;
      background: color-mix(in srgb, var(--warning-color, #f59e0b) 18%, transparent);
    }
    .warn {
      margin-top: 12px;
      padding: 10px 14px;
      border-radius: 12px;
      border: 1px solid var(--error-color, #ef4444);
      background: color-mix(in srgb, var(--error-color, #ef4444) 12%, transparent);
      font-size: 13px;
    }
    .warn ul,
    .confirm ul {
      margin: 6px 0 0;
      padding-left: 18px;
    }
    .presets {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .preset {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid var(--divider-color);
      background: var(--secondary-background-color);
      border-radius: 20px;
      padding: 8px 14px;
      font-size: 14px;
    }
    .preset:hover:not(:disabled) {
      border-color: var(--primary-color);
    }
    .preset:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .confirm.save .targets {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin: 6px 0;
    }
    .target {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 4px 0;
      border-bottom: 1px solid var(--divider-color);
    }
    .target label {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-size: 14px;
      color: var(--primary-text-color);
      text-transform: none;
      letter-spacing: 0;
    }
    .target label small {
      color: var(--secondary-text-color);
      font-size: 12px;
    }
    .target input[type="radio"] {
      width: auto;
      margin: 0;
    }
    .target input.name {
      flex: 1;
      min-width: 0;
      max-width: 240px;
      padding: 6px 8px;
      border-radius: 8px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
    }
    .mini {
      font-size: 12px;
      padding: 4px 10px;
    }
    .confirm {
      margin-top: 10px;
      padding: 12px;
      border-radius: 12px;
      background: var(--secondary-background-color);
      font-size: 14px;
    }
    .small {
      color: var(--secondary-text-color);
      font-size: 12px;
      margin-top: 4px;
    }
    .row {
      display: flex;
      gap: 8px;
      margin-top: 10px;
    }
    .row button {
      border: 1px solid var(--divider-color);
      background: transparent;
      border-radius: 8px;
      padding: 6px 14px;
    }
    .row button.primary {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .busy {
      margin-top: 10px;
      font-size: 13px;
    }
    .busy .bar {
      height: 6px;
      border-radius: 3px;
      background: var(--divider-color);
      margin-bottom: 4px;
      overflow: hidden;
    }
    .busy .bar div {
      height: 100%;
      background: var(--primary-color);
      transition: width 0.3s;
    }
    .msg {
      margin-top: 10px;
      padding: 8px 12px;
      border-radius: 10px;
      font-size: 13px;
    }
    .msg.ok {
      background: color-mix(in srgb, var(--success-color, #22c55e) 18%, transparent);
    }
    .msg.err {
      background: color-mix(in srgb, var(--error-color, #ef4444) 18%, transparent);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 12px;
    }
    .prog {
      border: 1px solid var(--divider-color);
      border-left: 6px solid var(--c);
      border-radius: 14px;
      padding: 12px 14px;
      background: var(--secondary-background-color);
    }
    .prog-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .badge {
      font-size: 12px;
      border-radius: 12px;
      padding: 2px 10px;
      font-weight: 700;
    }
    .badge.yes {
      background: color-mix(in srgb, var(--success-color, #22c55e) 25%, transparent);
      color: var(--success-color, #16a34a);
    }
    .badge.no {
      background: var(--divider-color);
      color: var(--secondary-text-color);
    }
    .times,
    .temps {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    label {
      display: flex;
      flex-direction: column;
      font-size: 11px;
      color: var(--secondary-text-color);
      gap: 3px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .temps label {
      margin-top: 10px;
      text-transform: none;
      font-size: 12px;
    }
    input {
      font: inherit;
      font-size: 22px;
      font-weight: 700;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 4px 8px;
      box-sizing: border-box;
      width: 100%;
      min-width: 0;
    }
    input[type="number"] {
      font-size: 17px;
      width: 4.2em;
    }
    .num {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--primary-text-color);
      font-weight: 700;
    }
    input:focus {
      outline: none;
      border-color: var(--primary-color);
    }
    label.pending input,
    label.pending {
      opacity: 0.55;
    }
    .days {
      display: flex;
      gap: 6px;
      margin: 12px 0 2px;
    }
    .day {
      flex: 1;
      min-width: 0;
      aspect-ratio: 1;
      max-height: 40px;
      border-radius: 50%;
      border: none;
      font-size: 12px;
      font-weight: 600;
      background: var(--divider-color);
      color: var(--secondary-text-color);
    }
    .day.on {
      background: var(--c);
      color: #fff;
    }
    .day.pending {
      opacity: 0.5;
    }
    .weekly {
      position: relative;
    }
    .axis {
      position: relative;
      height: 14px;
      margin-left: 38px;
      font-size: 10px;
      color: var(--secondary-text-color);
    }
    .axis span {
      position: absolute;
      transform: translateX(-50%);
    }
    .wrow {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 4px;
    }
    .wlabel {
      width: 32px;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .wrow.today .wlabel {
      color: var(--primary-text-color);
      font-weight: 700;
    }
    .track {
      position: relative;
      flex: 1;
      height: 20px;
      border-radius: 6px;
      background: var(--secondary-background-color);
      overflow: hidden;
    }
    .track .grid {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 1px;
      background: var(--divider-color);
      display: block;
      padding: 0;
    }
    .track .bar {
      position: absolute;
      top: 0;
      bottom: 0;
      border-radius: 4px;
      opacity: 0.92;
    }
    .track .bar.clash {
      background: repeating-linear-gradient(45deg, var(--error-color, #ef4444) 0 4px, transparent 4px 8px);
      border: 1px solid var(--error-color, #ef4444);
      opacity: 1;
    }
    .now {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      background: var(--primary-text-color);
      opacity: 0.8;
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin: 10px 0 0 38px;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .legend i {
      display: inline-block;
      width: 11px;
      height: 11px;
      border-radius: 3px;
      margin-right: 5px;
      vertical-align: -1px;
    }
    .legend i.clashkey {
      background: repeating-linear-gradient(45deg, var(--error-color, #ef4444) 0 3px, transparent 3px 6px);
      border: 1px solid var(--error-color, #ef4444);
    }
  `,h([O({attribute:!1})],b.prototype,"hass",2),h([_()],b.prototype,"_config",2),h([_()],b.prototype,"_pending",2),h([_()],b.prototype,"_confirm",2),h([_()],b.prototype,"_saved",2),h([_()],b.prototype,"_saving",2),h([_()],b.prototype,"_busy",2),h([_()],b.prototype,"_message",2);export{b as CaldaiaScheduleCard};
