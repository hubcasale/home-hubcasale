import{a as B}from"./chunk-5FUKPIEW.js";import{a as g,b as h}from"./chunk-UMK7LXVS.js";import{a as _,d as n,g as m,h as k}from"./chunk-QFI7OTRI.js";import{a as d}from"./chunk-LO2NM3CE.js";var L={programma:"Programma",fuori_programma:"Fuori programma",manuale:"Manuale",timer:"Timer",spento:"Spento"};function A(i){if(i==null||i===""||typeof i=="boolean")return null;let r=typeof i=="number"?i:Number(String(i).replace(",","."));return Number.isFinite(r)?r:null}function u(i){if(i==null||!Number.isFinite(i))return"\u2013";let r=Math.round(i*10)/10;return r.toLocaleString("it-IT",{minimumFractionDigits:Number.isInteger(r)?0:1,maximumFractionDigits:1})}function P(i){let r=Math.max(0,Math.round(i/6e4)),e=Math.floor(r/60),t=r%60;return e===0?`${t} min`:`${e} h ${String(t).padStart(2,"0")} min`}function E(i,r){let e=new Date(i),t=new Date(r),a=p=>new Date(p.getFullYear(),p.getMonth(),p.getDate()).getTime(),o=Math.round((a(e)-a(t))/864e5),s=`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`,l=["dom","lun","mar","mer","gio","ven","sab"];return o===0?`oggi alle ${s}`:o===1?`domani alle ${s}`:`${l[e.getDay()]} ${e.getDate()} alle ${s}`}function K(i,r){return r&&i!=="spento"}function x(i,r,e,t){let a=Math.min(e,Math.max(r,i)),o=(String(t).split(".")[1]??"").length;return Number((Math.round(a/t)*t).toFixed(o))}var R=10,H=28,ae="#3b82f6",ie="#22c55e",re="#f59e0b",oe="#9ca3af";function j(i,r,e){let t=s=>Math.min(1,Math.max(0,(s-R)/(H-R))),a=r===null||r<=e.antigelo+.01,o=[];if(a)o.push({from:0,to:1,color:oe});else{let s=t(r-1),l=t(r+1);s>0&&o.push({from:0,to:s,color:ae}),o.push({from:s,to:l,color:ie}),l<1&&o.push({from:l,to:1,color:re})}return{min:R,max:H,arcs:o,needle:i===null?null:t(i),mark:a||r===null?null:t(r),idle:a}}function U(i,r,e){let t=r.next?r.next.kind==="set"?`${E(r.next.time,e)} a ${u(r.next.temp)} \xB0C`:`${E(r.next.time,e)} antigelo ${u(r.antigelo)} \xB0C`:"";if(r.awayApplied&&i!=="timer")return{icon:"mdi:home-off",text:`Casa vuota: antigelo ${u(r.antigelo)} \xB0C. Puoi comunque scaldare a mano.`,tone:"accent"};switch(i){case"timer":return{icon:"mdi:timer-outline",text:`Timer: ${u(r.timerTemp??r.target)} \xB0C${r.timerUntil!==null?` fino a ${E(r.timerUntil,e)} (tra ${P(r.timerUntil-e)})`:""}`,tone:"accent"};case"programma":return{icon:"mdi:calendar-check",text:t?`Prossimo cambio: ${t}`:"Programma attivo, senza altri cambi nella settimana",tone:"success"};case"fuori_programma":return{icon:"mdi:hand-back-right",text:`Cambiato a mano${t?`: il programma riprende ${t}`:""}`,tone:"warning"};case"manuale":return{icon:"mdi:hand-back-right-outline",text:`Manuale: mantiene ${u(r.target)} \xB0C finch\xE9 non lo cambi`,tone:"neutral"};default:return{icon:"mdi:snowflake-thermometer",text:`Spento: resta l'antigelo a ${u(r.antigelo)} \xB0C`,tone:"neutral"}}}var T=["Lun","Mar","Mer","Gio","Ven","Sab","Dom"],G=["L","M","M","G","V","S","D"],V=[30,60,120,180,240,360];function C(i,r=!1){let e=/^(\d{1,2}):(\d{2})$/.exec(i.trim());if(!e||Number(e[2])>59)return null;let t=Number(e[1])*60+Number(e[2]);return t>=0&&t<=(r?1440:1439)?t:null}function q(i){if(i.days.length===0)return"Scegli almeno un giorno.";let r=C(i.start),e=C(i.end,!0);return r===null||e===null?"Orario non valido.":r===e?"Inizio e fine non possono coincidere.":!Number.isFinite(i.temp)||i.temp<5||i.temp>35?"La temperatura deve stare tra 5 e 35 \xB0C.":null}function W(i){let r=C(i.start),e=C(i.end,!0);return r!==null&&e!==null&&e<=r}function Y(i){let e=new Array(10080).fill(null);for(let a of i){let o=C(a.start),s=C(a.end,!0);if(o===null||s===null||o===s)continue;let l=s>o?s-o:1440-o+s;for(let p of a.days)if(!(p<0||p>6))for(let c=0;c<l;c++){let b=(p*1440+o+c)%10080,v=e[b];(v===null||a.temp>v)&&(e[b]=a.temp)}}let t=[];for(let a=0;a<7;a++){let o=[],s=0,l=null;for(let p=0;p<=1440;p++){let c=p<1440?e[a*1440+p]:null;c!==l&&(l!==null&&o.push({from:s,to:p,temp:l}),s=p,l=c)}t.push(o)}return t}function X(i){let r=[...new Set(i)].sort((e,t)=>e-t);return r.length===7?"Tutti i giorni":r.length===5&&r.join()==="0,1,2,3,4"?"Lun\u2013Ven":r.length===2&&r.join()==="5,6"?"Sab\u2013Dom":r.map(e=>T[e]).join(" ")}function Q(i=20.5){return{days:[0,1,2,3,4],start:"07:00",end:"09:00",temp:i}}function D(i){let r=[];return i.slots.forEach((e,t)=>{let a=q(e);a&&r.push(`Fascia ${t+1}: ${a}`)}),i.slots.length>30&&r.push("Al massimo 30 fasce."),r}function J(i){let r=Math.min(1,Math.max(0,(i-15)/9));return`hsl(${(45-r*40).toFixed(0)} 85% ${(58-r*8).toFixed(0)}%)`}function F(i){let r=[];return i.antigelo<i.min_target||r.push("L'antigelo deve stare sotto l'obiettivo minimo."),i.min_target<i.max_target||r.push("L'obiettivo minimo deve stare sotto il massimo."),(i.default_target<i.min_target||i.default_target>i.max_target)&&r.push("L'obiettivo predefinito deve stare tra minimo e massimo."),i.notify_enabled&&i.notify_service.trim()!==""&&!i.notify_service.includes(".")&&r.push("Il servizio di annuncio va scritto come notify.nome."),i.boiler_program_pause&&!/^switch\.[a-z0-9_]+$/.test(i.boiler_program_switch.trim())&&r.push("Per sospendere il programma della caldaia indica il suo interruttore (switch.nome)."),i.puffer_gate&&!/^sensor\.[a-z0-9_]+$/.test(i.puffer_sensor.trim())&&r.push("Per far partire il riscaldamento col puffer caldo indica la sua sonda (sensor.nome)."),i.boiler_water_sensor.trim()!==""&&!/^sensor\.[a-z0-9_]+$/.test(i.boiler_water_sensor.trim())&&r.push("La sonda acqua della caldaia va scritta come sensor.nome."),i.boiler_state_sensor.trim()!==""&&!/^sensor\.[a-z0-9_]+$/.test(i.boiler_state_sensor.trim())&&r.push("Lo stato della caldaia va scritto come sensor.nome."),i.pump_block_entity.trim()!==""&&!/^(switch|binary_sensor|input_boolean)\.[a-z0-9_]+$/.test(i.pump_block_entity.trim())&&r.push("Il blocco della pompa va scritto come switch.nome (o binary_sensor.nome)."),i.boiler_climate.trim()!==""&&!/^climate\.[a-z0-9_]+$/.test(i.boiler_climate.trim())&&r.push("La caldaia da accendere va scritta come climate.nome."),r}function O(i,r){let e=r.trim();if(!e)return null;let t={below:null,above:null,origin:"",waitEntity:null,waitOn:!0},a=/^[a-z_]+\.(.+)_pompa_bloccata$/.exec(e);if(!a)return t;let o=p=>{let c=Number.parseFloat(i[p]?.state??"");return Number.isFinite(c)?c:null},s=i[`sensor.${a[1]}_pompa_soglie`]?.state??"",l=`switch.${a[1]}_pompa_attende_il_puffer_caldo`;return{below:o(`number.${a[1]}_pompa_blocco_sotto`),above:o(`number.${a[1]}_pompa_libera_sopra`),origin:["unknown","unavailable"].includes(s)?"":s,waitEntity:i[l]?l:null,waitOn:i[l]?.state!=="off"}}function Z(i){if(!i.waitOn)return"Attesa del puffer spenta sulla centralina: la pompa parte appena il termostato chiama (resta ferma solo durante il sanitario).";if(i.below===null)return"Il blocco del puffer lo fa un altro dispositivo.";let r=i.above===null?"":`, libera sopra ${u(i.above)} \xB0C`;return`Il blocco del puffer lo fa la centralina: pompa ferma sotto ${u(i.below)} \xB0C${r}.`}function S(i,r){let e=Math.PI*(1-i);return[110+r*Math.cos(e),102-r*Math.sin(e)]}function ne(i,r,e){let[t,a]=S(i,86),[o,s]=S(r,86);return`<path d="M${t.toFixed(1)} ${a.toFixed(1)} A86 86 0 0 1 ${o.toFixed(1)} ${s.toFixed(1)}" fill="none" stroke="${e}" stroke-width="14"/>`}function ee(i){let r=i.arcs.map(c=>ne(c.from,c.to,c.color)).join(""),e="";if(i.needle!==null){let[c,b]=S(i.needle,66);e=`<line x1="110" y1="102" x2="${c.toFixed(1)}" y2="${b.toFixed(1)}" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="110" cy="102" r="5" fill="currentColor"/>`}let t="";if(i.mark!==null){let[c,b]=S(i.mark,97),[v,M]=S(i.mark,75);t=`<line x1="${c.toFixed(1)}" y1="${b.toFixed(1)}" x2="${v.toFixed(1)}" y2="${M.toFixed(1)}" stroke="currentColor" stroke-width="3"/>`}let[a,o]=S(0,88),[s,l]=S(1,88),p=`<text x="${a.toFixed(0)}" y="${(o+16).toFixed(0)}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${i.min}</text><text x="${s.toFixed(0)}" y="${(l+16).toFixed(0)}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${i.max}</text>`;return`<svg viewBox="0 0 220 118" role="img" aria-label="Temperatura ambiente e obiettivo">${r}${t}${e}${p}</svg>`}var I=_`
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
`;var $=class extends k{constructor(){super(...arguments);this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._sch=JSON.parse(JSON.stringify(this.info.schedule))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}get _limits(){let e=this.info.settings;return{min:e.min_target,max:e.max_target}}_patch(e,t){this._sch={...this._sch,slots:this._sch.slots.map((a,o)=>o===e?{...a,...t}:a)}}_toggleDay(e,t){let a=this._sch.slots[e].days;this._patch(e,{days:a.includes(t)?a.filter(o=>o!==t):[...a,t].sort((o,s)=>o-s)})}_bumpTemp(e,t){let{min:a,max:o}=this._limits;this._patch(e,{temp:x(this._sch.slots[e].temp+t*.5,a,o,.5)})}_add(){this._sch={...this._sch,slots:[...this._sch.slots,Q(this.info.settings.default_target)]}}_remove(e){this._sch={...this._sch,slots:this._sch.slots.filter((t,a)=>a!==e)}}_duplicate(e){let t=JSON.parse(JSON.stringify(this._sch.slots[e]));this._sch={...this._sch,slots:[...this._sch.slots.slice(0,e+1),t,...this._sch.slots.slice(e+1)]}}async _save(){let e=D(this._sch);if(e.length){this._error=e[0];return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/schedule",entry_id:this.info.entry_id,schedule:this._sch}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Impossibile salvare: ${t instanceof Error?t.message:t?.message??String(t)}`}finally{this._busy=!1}}_week(){let e=Y(this._sch.slots);return n`
      <div class="week" aria-label="Vista della settimana">
        ${e.map((t,a)=>n`
            <div class="wd"><span>${T[a]}</span>
              <div class="wbar">${t.map(o=>n`<i title="${u(o.temp)} °C" style="left:${o.from/1440*100}%;width:${(o.to-o.from)/1440*100}%;background:${J(o.temp)}"></i>`)}</div>
            </div>`)}
        <div class="wd axis"><span></span><div class="wax"><b>0</b><b>6</b><b>12</b><b>18</b><b>24</b></div></div>
        <div class="legend">Più scuro = più caldo. Fuori dalle fasce: antigelo ${u(this.info.settings.antigelo)} °C.</div>
      </div>`}render(){if(!this._sch)return m;let e=D(this._sch);return n`
      <div class="backdrop" @click=${t=>t.target===t.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Programma termostato">
          <div class="head">
            <div class="title">Programma settimanale</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="row top">
              <div class="t"><div class="lab">Programma attivo</div>
                <div class="hint">Alle ore indicate il termostato va alla temperatura della fascia; fuori fascia va all'antigelo. Se lo cambi a mano, il programma riprende alla fascia successiva.</div></div>
              <button class=${this._sch.enabled?"sw on":"sw"} role="switch" aria-checked=${this._sch.enabled?"true":"false"} aria-label="Programma attivo" @click=${()=>this._sch={...this._sch,enabled:!this._sch.enabled}}><span class="knob"></span></button>
            </div>

            ${this._week()}

            <div class="sec">Fasce</div>
            ${this._sch.slots.length===0?n`<div class="empty">Nessuna fascia: aggiungine una.</div>`:m}
            ${this._sch.slots.map((t,a)=>{let o=q(t);return n`
                <div class="slot ${o?"bad":""}">
                  <div class="days" role="group" aria-label="Giorni">
                    ${G.map((s,l)=>n`<button class=${t.days.includes(l)?"day on":"day"} aria-label=${T[l]} aria-pressed=${t.days.includes(l)?"true":"false"} @click=${()=>this._toggleDay(a,l)}>${s}</button>`)}
                  </div>
                  <div class="times">
                    <label>Da<input type="time" .value=${t.start} @change=${s=>this._patch(a,{start:s.target.value})} /></label>
                    <label>A<input type="time" .value=${t.end} @change=${s=>this._patch(a,{end:s.target.value})} /></label>
                    <div class="tmp" role="group" aria-label="Temperatura della fascia">
                      <button class="st" aria-label="Meno caldo" @click=${()=>this._bumpTemp(a,-1)}>−</button>
                      <b>${u(t.temp)} °C</b>
                      <button class="st" aria-label="Più caldo" @click=${()=>this._bumpTemp(a,1)}>+</button>
                    </div>
                  </div>
                  <div class="foot2">
                    <div class="sum">${o??`${X(t.days)}${W(t)?" \xB7 finisce il giorno dopo":""}`}</div>
                    <button class="mini" aria-label="Duplica fascia" @click=${()=>this._duplicate(a)}>⧉</button>
                    <button class="mini del" aria-label="Elimina fascia" @click=${()=>this._remove(a)}>🗑</button>
                  </div>
                </div>`})}
            <button class="btn add" @click=${()=>this._add()}>+ Aggiungi fascia</button>

            ${e.length?n`<div class="err">${e[0]}</div>`:m}
            ${this._error?n`<div class="err">${this._error}</div>`:m}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||e.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>
    `}};$.styles=[I,_`
      .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 4px 0 12px; }
      .t { flex: 1; min-width: 0; }
      .lab { font-size: 0.95rem; font-weight: 500; }
      .hint { font-size: 0.78rem; color: var(--secondary-text-color, #727272); margin-top: 2px; line-height: 1.3; }
      .sw { flex: none; width: 52px; height: 30px; border-radius: 15px; border: 0; background: var(--disabled-color, #bdbdbd); position: relative; cursor: pointer; transition: background 0.2s; }
      .sw.on { background: var(--primary-color, #03a9f4); }
      .sw .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
      .sw.on .knob { transform: translateX(22px); }
      .week { margin: 4px 0 12px; padding: 10px 12px; border-radius: 12px; background: var(--secondary-background-color, #f2f2f2); }
      .wd { display: flex; align-items: center; gap: 8px; margin: 3px 0; font-size: 0.75rem; }
      .wd span { width: 28px; color: var(--secondary-text-color, #727272); }
      .wbar { position: relative; flex: 1; height: 12px; border-radius: 6px; background: rgba(127, 127, 127, 0.18); overflow: hidden; }
      .wbar i { position: absolute; top: 0; bottom: 0; }
      .wax { flex: 1; display: flex; justify-content: space-between; font-size: 0.65rem; color: var(--secondary-text-color, #727272); }
      .wax b { font-weight: 400; }
      .legend { margin-top: 6px; font-size: 0.72rem; color: var(--secondary-text-color, #727272); }
      .sec { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 8px 0 6px; }
      .slot { padding: 10px; margin-bottom: 8px; border: 1px solid var(--divider-color, #ddd); border-radius: 12px; }
      .slot.bad { border-color: #dc2626; }
      .days { display: flex; gap: 6px; margin-bottom: 8px; }
      .day { width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; font-size: 0.9rem; cursor: pointer; }
      .day.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .times { display: flex; align-items: flex-end; gap: 10px; flex-wrap: wrap; }
      .times label { display: flex; flex-direction: column; font-size: 0.72rem; color: var(--secondary-text-color, #727272); gap: 2px; }
      .times input { min-height: 44px; box-sizing: border-box; padding: 6px 8px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); font-size: 1rem; }
      .tmp { display: flex; align-items: center; gap: 6px; margin-left: auto; }
      .tmp b { min-width: 64px; text-align: center; font-size: 1rem; }
      .st { width: 44px; height: 44px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.3rem; cursor: pointer; }
      .foot2 { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
      .sum { flex: 1; font-size: 0.78rem; color: var(--secondary-text-color, #727272); }
      .slot.bad .sum { color: #b91c1c; }
      .mini { border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; border-radius: 10px; width: 44px; height: 44px; cursor: pointer; font-size: 1rem; }
      .add { min-height: 44px; }
    `],d([g({attribute:!1})],$.prototype,"hass",2),d([g({attribute:!1})],$.prototype,"info",2),d([h()],$.prototype,"_sch",2),d([h()],$.prototype,"_busy",2),d([h()],$.prototype,"_error",2);customElements.get("termostato-schedule-dialog")||customElements.define("termostato-schedule-dialog",$);var se=i=>i<60?`${i} min`:i%60===0?`${i/60} h`:`${Math.floor(i/60)} h ${i%60} min`,w=class extends k{constructor(){super(...arguments);this._temp=20.5;this._custom="";this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey);let e=this.info.settings,t=this.info.target!==null&&this.info.target>e.antigelo+.01&&this.info.hvac_mode!=="off",a=this._running()&&this.info.timer_temp!==null?this.info.timer_temp:t&&this.info.target!==null?this.info.target:e.default_target;this._temp=x(a,e.min_target,e.max_target,.5)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_running(){let e=this.info.timer_until?Date.parse(this.info.timer_until):null;return e!==null&&e>Date.now()}async _applyTemp(){this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/target",entry_id:this.info.entry_id,temperature:this._temp}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){this._error=`Impossibile cambiare la temperatura: ${e instanceof Error?e.message:e?.message??String(e)}`}finally{this._busy=!1}}_bump(e){let t=this.info.settings;this._temp=x(this._temp+e*.5,t.min_target,t.max_target,.5)}async _start(e){let t=this.info.settings.timer_max_hours*60;if(!Number.isInteger(e)||e<0||e>t){this._error=`Scegli un tempo tra 1 minuto e ${this.info.settings.timer_max_hours} ore.`;return}this._busy=!0,this._error="";try{let a={type:"termostato_riscaldamento/timer",entry_id:this.info.entry_id,minutes:e};e>0&&(a.temperature=this._temp),await this.hass.callWS(a),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(a){this._error=`Impossibile avviare il timer: ${a instanceof Error?a.message:a?.message??String(a)}`}finally{this._busy=!1}}render(){if(!this.info)return m;let e=this.info.timer_until?Date.parse(this.info.timer_until):null,t=Date.now(),a=this.info.settings.timer_max_hours*60,o=Number(this._custom.replace(",",".")),s=V.filter(c=>c<=a),l=e!==null&&e>t,p=this.info.timer_temp!==null&&Math.abs(this._temp-this.info.timer_temp)<.01;return n`
      <div class="backdrop" @click=${c=>c.target===c.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Timer termostato">
          <div class="head">
            <div class="title">Timer</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${e!==null&&e>t?n`<div class="active">Timer in corso: ${u(this.info.timer_temp)} °C fino a ${E(e,t)} (tra ${P(e-t)}).
                  <div><button class="btn" ?disabled=${this._busy} @click=${()=>void this._start(0)}>Annulla il timer</button></div></div>`:m}
            <div class="lab">Temperatura</div>
            <div class="tmp">
              <button class="st" aria-label="Meno caldo" @click=${()=>this._bump(-1)}>−</button>
              <b>${u(this._temp)} °C</b>
              <button class="st" aria-label="Più caldo" @click=${()=>this._bump(1)}>+</button>
            </div>
            ${l?n`<button class="btn primary apply" ?disabled=${this._busy||p} @click=${()=>void this._applyTemp()}>
                  ${p?`Timer gi\xE0 a ${u(this._temp)} \xB0C`:`Applica ${u(this._temp)} \xB0C fino a ${E(e,t)}`}
                </button>`:m}
            <div class="lab">${l?"Oppure ricomincia da adesso per":"Scalda per"}</div>
            <div class="chips">
              ${s.map(c=>n`<button class="chip" ?disabled=${this._busy} @click=${()=>void this._start(c)}>${se(c)}</button>`)}
            </div>
            <div class="custom">
              <input type="text" inputmode="numeric" placeholder="minuti" .value=${this._custom} @input=${c=>this._custom=c.target.value} aria-label="Minuti" />
              <button class="btn primary" ?disabled=${this._busy||!(o>=1)} @click=${()=>void this._start(Math.round(o))}>Avvia</button>
            </div>
            <div class="hint">Finito il tempo il termostato torna al programma, se è attivo, altrimenti all'antigelo (${u(this.info.settings.antigelo)} °C). Durata massima ${this.info.settings.timer_max_hours} ore, modificabile nelle preferenze.</div>
            ${this._error?n`<div class="err">${this._error}</div>`:m}
          </div>
        </div>
      </div>
    `}};w.styles=[I,_`
      .lab { font-size: 0.95rem; font-weight: 500; margin: 6px 0 8px; }
      .tmp { display: flex; align-items: center; justify-content: center; gap: 18px; margin-bottom: 12px; }
      .tmp b { min-width: 100px; text-align: center; font-size: 1.6rem; }
      .st { width: 52px; height: 52px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.6rem; cursor: pointer; }
      .chips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .chip { min-height: 52px; padding: 12px 6px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1rem; cursor: pointer; }
      .custom { display: flex; gap: 8px; margin: 12px 0; }
      .custom input { flex: 1; min-height: 48px; box-sizing: border-box; padding: 9px 10px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 1rem; }
      .hint { font-size: 0.78rem; color: var(--secondary-text-color, #727272); line-height: 1.35; }
      .active { padding: 10px 12px; margin-bottom: 14px; border-radius: 12px; background: rgba(96, 165, 250, 0.16); font-size: 0.9rem; }
      .active .btn { margin-top: 8px; min-height: 44px; }
      .apply { width: 100%; min-height: 52px; margin-bottom: 14px; }
    `],d([g({attribute:!1})],w.prototype,"hass",2),d([g({attribute:!1})],w.prototype,"info",2),d([h()],w.prototype,"_temp",2),d([h()],w.prototype,"_custom",2),d([h()],w.prototype,"_busy",2),d([h()],w.prototype,"_error",2);customElements.get("termostato-timer-dialog")||customElements.define("termostato-timer-dialog",w);var N={block_temperature:{title:"Temperature",what:"Le temperature che il termostato usa: l'antigelo quando nessuno \xE8 in fascia, i limiti dell'obiettivo e il valore da cui si parte.",when:"Cambiale se l'antigelo ti sembra troppo basso o se vuoi evitare obiettivi troppo alti o troppo bassi dai pulsanti + e \u2212."},antigelo:{title:"Temperatura antigelo",what:"La temperatura a cui il termostato si porta fuori dal programma, a timer finito e a casa vuota.",when:"Protegge tubi e muri dal gelo senza scaldare la casa.",suggested:"5 \xB0C. Sali a 7-8 \xB0C se hai muri o tubi esposti."},min_target:{title:"Obiettivo minimo",what:"Il valore pi\xF9 basso che puoi scegliere con \u2212 o nel timer.",when:"Evita di scendere per sbaglio sotto una temperatura che non vuoi.",suggested:"10 \xB0C."},max_target:{title:"Obiettivo massimo",what:"Il valore pi\xF9 alto che puoi scegliere con + o nel timer.",when:"Evita sprechi se il tablet viene toccato per sbaglio.",suggested:"23 \xB0C."},default_target:{title:"Obiettivo predefinito",what:"La temperatura usata quando passi da Spento a Manuale o avvii un timer senza sceglierne una.",when:"\xC8 il valore di comfort di tutti i giorni.",suggested:"20,5 \xB0C."},frost_keep_heat:{title:"Fuori programma resta acceso all'antigelo",what:"Acceso: fuori fascia il termostato resta in modalit\xE0 riscaldamento ma con l'obiettivo all'antigelo, cos\xEC protegge dal gelo. Spento: il termostato viene spento del tutto.",when:"Lascialo acceso se vuoi la protezione dal gelo anche d'inverno a casa vuota.",suggested:"Acceso."},block_timer:{title:"Timer",what:"Il timer scalda alla temperatura scelta per un tempo e poi torna al programma, oppure all'antigelo se il programma \xE8 spento.",when:"Per una serata fuori programma o per scaldare prima di rientrare."},timer_max_hours:{title:"Durata massima del timer",what:"Il timer non pu\xF2 durare pi\xF9 di questo. Vale anche come sicurezza: se qualcuno scalda a mano a casa vuota, dopo questo tempo il termostato torna all'antigelo.",when:"Riduci il valore se vuoi pi\xF9 sicurezza contro le dimenticanze.",suggested:"6 ore."},block_away:{title:"Casa vuota",what:"Quando nessuno \xE8 in casa il termostato va all'antigelo e il programma non lo scalda. Al rientro il programma riprende.",when:"Per non scaldare una casa vuota. Si pu\xF2 sempre scaldare a mano, anche a casa vuota."},away_setback:{title:"Abbassa a casa vuota",what:"Porta il termostato all'antigelo dopo il tempo indicato dall'uscita di tutti. Serve il sensore \xABCasa vuota\xBB tra i collegamenti.",when:"Spegnilo per il periodo in cui tieni la casa calda anche da vuota.",suggested:"Acceso."},away_minutes:{title:"Minuti di casa vuota",what:"Quanto deve restare vuota la casa prima di abbassare. Evita che un'uscita breve spenga il riscaldamento.",when:"Allungalo se esci spesso per commissioni brevi.",suggested:"30 minuti."},block_notify:{title:"Annunci vocali",what:"Il termostato annuncia a voce quello che fa: inizio e fine del timer, cambi del programma, casa vuota e rientro.",when:"Utile con Alexa. Lascia il servizio vuoto per non avere annunci."},notify_enabled:{title:"Annunci attivi",what:"Interruttore generale degli annunci.",when:"Spegnilo di notte o per gli ospiti.",suggested:"Acceso."},notify_service:{title:"Servizio di annuncio",what:"Il servizio di Home Assistant che pronuncia il messaggio, scritto come notify.nome.",when:"Con l'integrazione Alexa Media Player \xE8 notify.alexa_media."},notify_targets:{title:"Altoparlanti",what:"Quali altoparlanti pronunciano gli annunci. Se non ne scegli nessuno decide il servizio.",when:"Scegli le stanze dove vuoi sentire gli annunci."},block_boiler:{title:"Programma della caldaia",what:"Il programma settimanale della caldaia la spegne a fine fascia anche se il timer del termostato \xE8 ancora in corso. Qui scegli di sospenderlo finch\xE9 dura il timer.",when:"Serve se la caldaia ha un suo programma settimanale e usi il timer per scaldare fuori fascia."},boiler_program_pause:{title:"Sospendi il programma col timer",what:"All'avvio del timer spegne l'interruttore del programma settimanale della caldaia; a fine timer, o se lo annulli, lo riaccende. Lo riaccende solo se l'ha spento lui: se era gi\xE0 spento a mano non lo tocca.",when:"Accendilo se la caldaia si spegne a fine fascia con il timer ancora in corso.",suggested:"Acceso, se la caldaia ha un programma settimanale."},boiler_program_switch:{title:"Interruttore del programma",what:"L'interruttore (switch) che accende e spegne il programma settimanale della caldaia, per esempio switch.casale_cronotermostato_settimanale.",when:"Obbligatorio se la sospensione \xE8 accesa."},boiler_climate:{title:"Caldaia da accendere",what:"La caldaia (climate) da accendere all'avvio del timer se \xE8 spenta e la stanza \xE8 sotto la temperatura del timer. Senza programma la caldaia non parte da sola.",when:"Indicala se vuoi che il timer accenda anche la caldaia spenta. Facoltativo."},boiler_stop_after_timer:{title:"A fine timer spegni la caldaia",what:"Se il timer ha acceso la caldaia (era spenta), a fine timer la spegne di nuovo. Riattivare il programma settimanale fuori fascia non la ferma, e in standby ripartirebbe da sola quando il puffer si raffredda. Una caldaia gi\xE0 accesa prima del timer non viene mai spenta.",when:"Lascialo acceso, a meno che un timer lungo possa finire dentro una fascia del programma: l\xEC la caldaia resterebbe spenta fino alla fascia successiva.",suggested:"Acceso."},block_puffer:{title:"Riscaldamento e puffer",what:"Fa partire il riscaldamento solo quando il puffer \xE8 abbastanza caldo. Sotto la temperatura minima il termostato resta spento, anche se il programma lo accende o lo chiedi tu a mano; quando il puffer si scalda riparte da solo con l'obiettivo di prima. Con la sonda acqua della caldaia, mentre la caldaia carica il puffer la pompa non viene fermata.",when:"Serve se la pompa dei radiatori gira quando il termostato chiama calore: con il puffer freddo farebbe solo circolare acqua fredda e raffredderebbe l'accumulo."},puffer_gate:{title:"Il riscaldamento parte solo col puffer caldo",what:"Se acceso, il termostato viene spento finch\xE9 la sonda del puffer \xE8 sotto la temperatura minima, e riacceso quando supera minima pi\xF9 isteresi. Se la sonda non risponde il blocco non interviene mai: un guasto non lascia la casa al freddo.",when:"Accendilo quando il puffer pu\xF2 essere freddo, per esempio con la caldaia spenta o appena riaccesa.",suggested:"Acceso, con la sonda del pozzetto \xABminima attivazione pompa circuito\xBB."},puffer_sensor:{title:"Sonda del puffer",what:"Il sensore di temperatura (sensor.nome) del puffer che decide se il riscaldamento pu\xF2 partire.",when:"Obbligatorio se il blocco \xE8 acceso. Sul CLESS \xE8 la sonda nel pozzetto b di sinistra (lato impianto)."},puffer_min_temp:{title:"Temperatura minima del puffer",what:"Sotto questa temperatura il termostato non pu\xF2 far partire il riscaldamento.",when:"Imposta un valore poco sopra la temperatura minima utile per i radiatori.",suggested:"Tra 35 e 45 \xB0C, a seconda dei radiatori."},puffer_hysteresis:{title:"Isteresi",what:"Dopo il blocco il riscaldamento riparte solo quando il puffer supera la temperatura minima di tanti gradi. Evita accensioni e spegnimenti ripetuti vicino alla soglia.",when:"Aumentala se il termostato si accende e si spegne troppo spesso.",suggested:"2 \xB0C."},boiler_water_sensor:{title:"Sonda acqua caldaia",what:"La temperatura dell'acqua della caldaia (sensor.nome). Quando la caldaia sta caricando il puffer, la pompa dei radiatori non viene fermata anche se la sonda del puffer scende sotto la minima: il calore sta arrivando e lo stop farebbe solo raffreddare la casa per qualche minuto.",when:"Facoltativa. Senza, il blocco funziona come prima e ferma la pompa ogni volta che il puffer scende sotto la minima."},boiler_charging_temp:{title:"Caldaia in carica da",what:"La caldaia \xE8 considerata in carica quando la sua acqua \xE8 almeno a questa temperatura (e, se indicato, il suo stato \xE8 \xABin lavoro\xBB). Durante l'accensione l'acqua \xE8 pi\xF9 fredda e la regola non vale.",when:"Mettila poco sotto la temperatura che la valvola anticondensa tiene durante la carica.",suggested:"50 \xB0C."},central_wait:{title:"La centralina attende il puffer caldo",what:"Acceso: la centralina tiene ferma la pompa dei radiatori finch\xE9 il puffer \xE8 sotto la soglia \xABblocco\xBB e la libera sopra \xABlibera\xBB. Spento: la pompa parte appena il termostato chiama, a qualunque temperatura del puffer; resta ferma solo mentre la caldaia fa l'acqua calda. \xC8 un interruttore della centralina: vale subito, senza \xABSalva\xBB.",when:"Spegnilo per provare se, partendo subito, i termosifoni salgono pi\xF9 piano ma la temperatura di ritorno oscilla meno."},pump_block_entity:{title:"Pompa bloccata da un altro dispositivo",what:"Un interruttore o un sensore che \xE8 acceso quando qualcun altro tiene ferma la pompa dei radiatori, per esempio \xABPompa bloccata\xBB della centralina del locale caldaia. Serve solo per l'avviso: quando il termostato chiede calore ma la pompa \xE8 bloccata, la scheda mostra \xABAttende il puffer\xBB invece di \xABSta scaldando\xBB. Il termostato non viene toccato.",when:"Indicalo se il blocco del puffer lo fa la centralina e non questa integrazione. Facoltativo. Con \xABParte solo col puffer caldo\xBB spento, le preferenze mostrano al posto di temperatura minima e isteresi le soglie della centralina (sola lettura)."},boiler_state_sensor:{title:"Stato della caldaia",what:"Il sensore con lo stato della caldaia scritto a parole (per esempio LAVORO, ECO STOP). Serve a non confondere la caldaia appena spenta, con l'acqua ancora calda, con una caldaia che sta caricando.",when:"Facoltativo ma consigliato: senza, conta solo la temperatura dell'acqua."},boiler_working_state:{title:"Stato \xABin lavoro\xBB",what:"Il testo che lo stato della caldaia contiene mentre brucia e carica il puffer. Maiuscole e minuscole non contano.",when:"Cambialo solo se la tua caldaia usa un'altra parola.",suggested:"LAVORO."},block_links:{title:"Collegamenti",what:"Le entit\xE0 di Home Assistant che il termostato usa: il termostato da comandare, un sensore di temperatura e gli indicatori di casa vuota e ospiti.",when:"Di solito si impostano una volta sola."},climate:{title:"Termostato",what:"Il termostato che viene comandato (climate). \xC8 l'unico collegamento obbligatorio.",when:"Cambialo solo se sostituisci il termostato."},temperature_sensor:{title:"Sensore di temperatura",what:"Un sensore ambiente da mostrare al posto di quello del termostato.",when:"Utile se hai una sonda pi\xF9 precisa in un'altra stanza. Facoltativo."},away_entity:{title:"Casa vuota",what:"Un'entit\xE0 accesa quando nessuno \xE8 in casa (per esempio il sensore della caldaia \xABnessuno in casa\xBB).",when:"Serve all'abbassamento a casa vuota. Facoltativo."},guests_entity:{title:"Ospiti",what:"Un'entit\xE0 accesa quando ci sono ospiti: con gli ospiti la casa non \xE8 considerata vuota.",when:"Per chi non ha un telefono tracciato. Facoltativo."}};var le={antigelo:{key:"antigelo",label:"Temperatura antigelo",unit:"\xB0C",min:5,max:15,step:.5},min_target:{key:"min_target",label:"Obiettivo minimo",unit:"\xB0C",min:5,max:35,step:.5},max_target:{key:"max_target",label:"Obiettivo massimo",unit:"\xB0C",min:5,max:35,step:.5},default_target:{key:"default_target",label:"Obiettivo predefinito",unit:"\xB0C",min:5,max:35,step:.5},timer_max_hours:{key:"timer_max_hours",label:"Durata massima del timer",unit:"h",min:1,max:24,step:1},away_minutes:{key:"away_minutes",label:"Minuti di casa vuota prima di abbassare",unit:"min",min:0,max:1440,step:5},puffer_min_temp:{key:"puffer_min_temp",label:"Temperatura minima del puffer",unit:"\xB0C",min:20,max:70,step:.5},puffer_hysteresis:{key:"puffer_hysteresis",label:"Isteresi",unit:"\xB0C",min:.5,max:10,step:.5},boiler_charging_temp:{key:"boiler_charging_temp",label:"Caldaia in carica da",unit:"\xB0C",min:30,max:90,step:.5}},ce=[{id:"temperature",icon:"mdi:thermometer",title:"Temperature",helpId:"block_temperature"},{id:"timer",icon:"mdi:timer-outline",title:"Timer",helpId:"block_timer"},{id:"away",icon:"mdi:home-off",title:"Casa vuota",helpId:"block_away"},{id:"notify",icon:"mdi:bullhorn-outline",title:"Annunci vocali",helpId:"block_notify"},{id:"boiler",icon:"mdi:fireplace",title:"Programma della caldaia",helpId:"block_boiler"},{id:"puffer",icon:"mdi:pump",title:"Riscaldamento e puffer",helpId:"block_puffer"},{id:"links",icon:"mdi:link-variant",title:"Collegamenti",helpId:"block_links"}],f=class extends k{constructor(){super(...arguments);this._open="temperature";this._help=null;this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&(this._help?this._help=null:this._close())}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._s={...this.info.settings,notify_targets:[...this.info.settings.notify_targets]},this._src={climate:this.info.sources.climate??"",temperature_sensor:this.info.sources.temperature_sensor??"",away_entity:this.info.sources.away_entity??"",guests_entity:this.info.sources.guests_entity??""}}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_set(e,t){this._s={...this._s,[e]:t}}_step(e,t){this._set(e.key,x(this._s[e.key]+t*e.step,e.min,e.max,e.step))}_typed(e,t){let a=t.target.value.replace(",","."),o=Number(a);if(a.trim()===""||!Number.isFinite(o)){t.target.value=String(this._s[e.key]).replace(".",",");return}this._set(e.key,x(o,e.min,e.max,e.step))}_toggleTarget(e){let t=this._s.notify_targets;this._set("notify_targets",t.includes(e)?t.filter(a=>a!==e):[...t,e])}async _save(){let e=F(this._s);if(e.length){this._error=e[0];return}if(!this._src.climate){this._error="Il termostato \xE8 obbligatorio.";return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/update",entry_id:this.info.entry_id,settings:this._s,sources:this._src}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Impossibile salvare: ${t instanceof Error?t.message:t?.message??String(t)}`}finally{this._busy=!1}}_helpBtn(e){return n`<button class="i" aria-label="Spiegazione: ${N[e]?.title??e}" @click=${t=>{t.stopPropagation(),this._help=e}}>i</button>`}_numRow(e){let t=le[e];return n`
      <div class="row">
        <div class="t"><span class="lab">${t.label}</span>${this._helpBtn(e)}</div>
        <div class="num">
          <button class="st" aria-label="Diminuisci" @click=${()=>this._step(t,-1)}>−</button>
          <input type="text" inputmode="decimal" .value=${String(this._s[e]).replace(".",",")} aria-label=${t.label} @change=${a=>this._typed(t,a)} />
          <span class="unit">${t.unit}</span>
          <button class="st" aria-label="Aumenta" @click=${()=>this._step(t,1)}>+</button>
        </div>
      </div>`}_boolRow(e,t){let a=this._s[e];return n`
      <div class="row">
        <div class="t"><span class="lab">${t}</span>${this._helpBtn(e)}</div>
        <button class=${a?"sw on":"sw"} role="switch" aria-checked=${a?"true":"false"} aria-label=${t} @click=${()=>this._set(e,!a)}><span class="knob"></span></button>
      </div>`}_waitRow(e,t){let a="La centralina attende il puffer caldo";return n`
      <div class="row">
        <div class="t"><span class="lab">${a}</span>${this._helpBtn("central_wait")}</div>
        <button class=${t?"sw on":"sw"} role="switch" aria-checked=${t?"true":"false"} aria-label=${a}
          @click=${()=>void this.hass.callService("switch",t?"turn_off":"turn_on",{entity_id:e})}><span class="knob"></span></button>
      </div>`}_entityRow(e,t,a,o){let s=Object.keys(this.hass.states).filter(l=>a.includes(l.split(".")[0]));return n`
      <div class="row col">
        <div class="t"><span class="lab">${t}</span> <span class="opt">${o?"obbligatorio":"facoltativo"}</span>${this._helpBtn(e)}</div>
        <input class="txt" list=${`dl-${e}`} .value=${this._src[e]} placeholder=${a.join(" / ")+".nome"} @change=${l=>{this._src={...this._src,[e]:l.target.value.trim()}}} />
        <datalist id=${`dl-${e}`}>${s.map(l=>n`<option value=${l}></option>`)}</datalist>
        ${this._src[e]&&!this.hass.states[this._src[e]]?n`<div class="warn">Entità non trovata in Home Assistant.</div>`:m}
      </div>`}_boilerRow(e,t,a,o,s="serve se la sospensione \xE8 accesa"){let l=Object.keys(this.hass.states).filter(c=>c.startsWith(`${a}.`)),p=this._s[e];return n`
      <div class="row col">
        <div class="t"><span class="lab">${t}</span> <span class="opt">${o?s:"facoltativo"}</span>${this._helpBtn(e)}</div>
        <input class="txt" list=${`dl-${e}`} .value=${p} placeholder=${`${a}.nome`} @change=${c=>this._set(e,c.target.value.trim())} />
        <datalist id=${`dl-${e}`}>${l.map(c=>n`<option value=${c}></option>`)}</datalist>
        ${p&&!this.hass.states[p]?n`<div class="warn">Entità non trovata in Home Assistant.</div>`:m}
      </div>`}_summary(e){let t=this._s;switch(e){case"temperature":return`Antigelo ${u(t.antigelo)} \xB0C \xB7 da ${u(t.min_target)} a ${u(t.max_target)} \xB0C`;case"timer":return`Al massimo ${t.timer_max_hours} h`;case"away":return t.away_setback?`Abbassa dopo ${t.away_minutes} min`:"Disattivato";case"notify":return!t.notify_enabled||!t.notify_service?"Nessun annuncio":t.notify_targets.length?`${t.notify_targets.length} altoparlanti`:t.notify_service;case"boiler":return t.boiler_program_pause?"Sospeso durante il timer":"Non gestito";case"puffer":{if(t.puffer_gate)return`Parte sopra ${u(t.puffer_min_temp)} \xB0C`;let a=O(this.hass.states,t.pump_block_entity);return a?a.waitOn?a.below===null?"Gestito da un altro dispositivo":`Dalla centralina: sotto ${u(a.below)} \xB0C`:"Dalla centralina: parte subito":"Non gestito"}default:return"Termostato e sensori"}}_blockBody(e){switch(e){case"temperature":return n`${this._numRow("antigelo")}${this._numRow("min_target")}${this._numRow("max_target")}${this._numRow("default_target")}${this._boolRow("frost_keep_heat","Fuori programma resta acceso all'antigelo")}`;case"timer":return n`${this._numRow("timer_max_hours")}`;case"away":return n`${this._boolRow("away_setback","Abbassa a casa vuota")}${this._numRow("away_minutes")}${this._src.away_entity?m:n`<div class="warn">Indica il sensore «Casa vuota» tra i collegamenti perché funzioni.</div>`}`;case"notify":{let t=Object.values(this.hass.states).filter(a=>a.entity_id.startsWith("media_player."));return n`
          ${this._boolRow("notify_enabled","Annunci attivi")}
          <div class="row col">
            <div class="t"><span class="lab">Servizio di annuncio</span>${this._helpBtn("notify_service")}</div>
            <input class="txt" .value=${this._s.notify_service} placeholder="notify.alexa_media" @change=${a=>this._set("notify_service",a.target.value.trim())} />
          </div>
          <div class="row col">
            <div class="t"><span class="lab">Altoparlanti</span>${this._helpBtn("notify_targets")}</div>
            <div class="chips">
              ${t.length===0?n`<span class="opt">Nessun media player trovato.</span>`:m}
              ${t.map(a=>n`<button class=${this._s.notify_targets.includes(a.entity_id)?"chip on":"chip"} aria-pressed=${this._s.notify_targets.includes(a.entity_id)?"true":"false"} @click=${()=>this._toggleTarget(a.entity_id)}>${String(a.attributes.friendly_name??a.entity_id)}</button>`)}
            </div>
          </div>`}case"boiler":return n`${this._boolRow("boiler_program_pause","Sospendi il programma col timer")}${this._boilerRow("boiler_program_switch","Interruttore del programma","switch",!0)}${this._boilerRow("boiler_climate","Caldaia da accendere","climate",!1)}${this._boolRow("boiler_stop_after_timer","A fine timer spegni la caldaia")}`;case"puffer":{let t=this._s.puffer_gate?null:O(this.hass.states,this._s.pump_block_entity);return n`${this._boolRow("puffer_gate","Parte solo col puffer caldo")}
          ${t?n`${t.waitEntity?this._waitRow(t.waitEntity,t.waitOn):m}
                <div class="note">${Z(t)}${t.origin&&t.waitOn?n`<div class="orig">${t.origin}</div>`:m}</div>`:n`${this._boilerRow("puffer_sensor","Sonda del puffer","sensor",!0,"serve se il blocco \xE8 acceso")}${this._numRow("puffer_min_temp")}${this._numRow("puffer_hysteresis")}`}
          ${this._boilerRow("pump_block_entity","Pompa bloccata da un altro dispositivo","switch",!1)}
          ${this._boilerRow("boiler_water_sensor","Sonda acqua caldaia","sensor",!1)}${this._numRow("boiler_charging_temp")}${this._boilerRow("boiler_state_sensor","Stato della caldaia","sensor",!1)}
          <div class="row col">
            <div class="t"><span class="lab">Stato «in lavoro»</span>${this._helpBtn("boiler_working_state")}</div>
            <input class="txt" .value=${this._s.boiler_working_state} placeholder="LAVORO" @change=${a=>this._set("boiler_working_state",a.target.value.trim())} />
          </div>`}default:return n`${this._entityRow("climate","Termostato",["climate"],!0)}${this._entityRow("temperature_sensor","Sensore di temperatura",["sensor"],!1)}${this._entityRow("away_entity","Casa vuota",["binary_sensor","input_boolean"],!1)}${this._entityRow("guests_entity","Ospiti in casa",["binary_sensor","input_boolean"],!1)}`}}_helpOverlay(){let e=this._help?N[this._help]:void 0;return e?n`
      <div class="hback" @click=${t=>t.target===t.currentTarget&&(this._help=null)}>
        <div class="hbox" role="dialog" aria-modal="true" aria-label=${e.title}>
          <div class="ht">${e.title}</div>
          <div class="hs">Cosa fa</div><p>${e.what}</p>
          <div class="hs">Quando serve</div><p>${e.when}</p>
          ${e.suggested?n`<div class="hs">Valore consigliato</div><p>${e.suggested}</p>`:m}
          <button class="btn primary" @click=${()=>this._help=null}>Ho capito</button>
        </div>
      </div>`:m}render(){if(!this.hass||!this._s)return m;let e=F(this._s);return n`
      <div class="backdrop" @click=${t=>t.target===t.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze termostato">
          <div class="head">
            <div class="title">Preferenze del termostato</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${ce.map(t=>{let a=this._open===t.id;return n`
                <section class="block ${a?"open":""}">
                  <div class="bh" role="button" tabindex="0" aria-expanded=${a?"true":"false"} @click=${()=>this._open=a?null:t.id} @keydown=${o=>{(o.key==="Enter"||o.key===" ")&&(this._open=a?null:t.id)}}>
                    <ha-icon icon=${t.icon}></ha-icon>
                    <div class="bt"><div class="bn">${t.title}</div><div class="bs">${this._summary(t.id)}</div></div>
                    ${this._helpBtn(t.helpId)}
                    <span class="chev">${a?"\u25BE":"\u25B8"}</span>
                  </div>
                  ${a?n`<div class="bb">${this._blockBody(t.id)}</div>`:m}
                </section>`})}
            ${e.length?n`<div class="err">${e[0]}</div>`:m}
            ${this._error?n`<div class="err">${this._error}</div>`:m}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||e.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
          ${this._helpOverlay()}
        </div>
      </div>
    `}};f.styles=[I,_`
      .panel { position: relative; }
      .block { border: 1px solid var(--divider-color, #ddd); border-radius: 14px; margin-bottom: 8px; overflow: hidden; }
      .block.open { border-color: var(--primary-color, #03a9f4); }
      .bh { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 6px 12px; cursor: pointer; }
      .bh ha-icon { --mdc-icon-size: 24px; color: var(--secondary-text-color, #727272); flex: none; }
      .bt { flex: 1; min-width: 0; }
      .bn { font-size: 1rem; font-weight: 600; }
      .bs { font-size: 0.78rem; color: var(--secondary-text-color, #727272); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .chev { width: 18px; text-align: center; color: var(--secondary-text-color, #727272); }
      .bb { padding: 0 12px 8px; border-top: 1px solid var(--divider-color, #eee); }
      .i { flex: none; width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: transparent; color: var(--secondary-text-color, #727272); font-size: 0.95rem; font-style: italic; font-family: Georgia, serif; cursor: pointer; margin-left: 6px; }
      .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 0; border-top: 1px solid var(--divider-color, #eee); }
      .row:first-child { border-top: 0; }
      .row.col { flex-direction: column; align-items: stretch; gap: 6px; }
      .t { flex: 1; min-width: 0; display: flex; align-items: center; flex-wrap: wrap; }
      .lab { font-size: 0.93rem; }
      .opt { font-size: 0.7rem; color: var(--secondary-text-color, #727272); margin-left: 6px; }
      .warn { font-size: 0.78rem; color: #d97706; padding: 6px 0; }
      .note { font-size: 0.85rem; padding: 10px 0; }
      .note .orig { font-size: 0.75rem; color: var(--secondary-text-color, #727272); padding-top: 3px; }
      .txt { width: 100%; box-sizing: border-box; min-height: 44px; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.95rem; }
      .num { display: flex; align-items: center; gap: 4px; flex: none; }
      .num input { width: 66px; min-height: 44px; box-sizing: border-box; text-align: center; padding: 6px 4px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 1rem; }
      .unit { width: 28px; font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
      .st { width: 44px; height: 44px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.3rem; cursor: pointer; }
      .sw { flex: none; width: 52px; height: 30px; border-radius: 15px; border: 0; background: var(--disabled-color, #bdbdbd); position: relative; cursor: pointer; transition: background 0.2s; }
      .sw.on { background: var(--primary-color, #03a9f4); }
      .sw .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
      .sw.on .knob { transform: translateX(22px); }
      .chips { display: flex; flex-wrap: wrap; gap: 8px; }
      .chip { min-height: 44px; padding: 8px 14px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; font-size: 0.9rem; cursor: pointer; }
      .chip.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .hback { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; padding: 14px; z-index: 2; }
      .hbox { background: var(--card-background-color, #fff); border-radius: 16px; padding: 16px 18px; max-width: 420px; max-height: 90%; overflow: auto; box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4); }
      .ht { font-size: 1.05rem; font-weight: 600; margin-bottom: 6px; }
      .hs { font-size: 0.72rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin-top: 8px; }
      .hbox p { margin: 2px 0 0; font-size: 0.92rem; line-height: 1.4; }
      .hbox .btn { margin-top: 14px; min-height: 44px; width: 100%; }
    `],d([g({attribute:!1})],f.prototype,"hass",2),d([g({attribute:!1})],f.prototype,"info",2),d([h()],f.prototype,"_s",2),d([h()],f.prototype,"_src",2),d([h()],f.prototype,"_open",2),d([h()],f.prototype,"_help",2),d([h()],f.prototype,"_busy",2),d([h()],f.prototype,"_error",2);customElements.get("termostato-settings-dialog")||customElements.define("termostato-settings-dialog",f);var te=.5,y=class extends k{constructor(){super(...arguments);this.embedded=!1;this._config={type:"custom:termostato-card"};this._info=null;this._error="";this._now=Date.now();this._pending=null;this._loadedAt=0;this._loading=!1;this._syncers=new Set}setConfig(e){this._config={...e},this.embedded=e.embedded===!0,this._info=null,this._loadedAt=0}getCardSize(){return 5}static getStubConfig(){return{type:"custom:termostato-card"}}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this._now=Date.now(),15e3)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick),this._writeTimer&&window.clearTimeout(this._writeTimer)}willUpdate(){for(let e of this._syncers)e()}updated(){this.hass&&!this._loading&&(!this._info||Date.now()-this._loadedAt>5*6e4)&&this._loadInfo()}async _loadInfo(){this._loading=!0;try{let e={type:"termostato_riscaldamento/info"};this._config.entry_id&&(e.entry_id=this._config.entry_id),this._info=await this.hass.callWS(e),this._error=""}catch(e){let t=e instanceof Error?e.message:e?.message??String(e);this._error=`Termostato non configurato o integrazione non caricata (${t}).`}finally{this._loadedAt=Date.now(),this._loading=!1}}_refreshSoon(){this._loadedAt=0,this._loadInfo()}async _ws(e){try{return await this.hass.callWS({...e,entry_id:this._info?.entry_id}),this._error="",!0}catch(t){let a=t instanceof Error?t.message:t?.message??String(t);return this._error=`Comando non riuscito: ${a}`,!1}finally{this._refreshSoon()}}async _open(e){if(!this._info)return;for(;this._loading;)await new Promise(o=>setTimeout(o,50));if(await this._loadInfo(),!this._info)return;let t=document.createElement(e);t.hass=this.hass,t.info=this._info,t.addEventListener("saved",()=>this._refreshSoon()),document.body.appendChild(t);let a=()=>{t.isConnected&&(t.hass=this.hass)};this._syncers.add(a),t.addEventListener("closed",()=>this._syncers.delete(a))}_live(){let e=this._info,t=this.hass.states[e.sources.climate],a=t?.attributes??{},o=!!t&&t.state!=="unavailable"&&t.state!=="unknown",s=e.entities.modo?this.hass.states[e.entities.modo]:void 0,l=s?.attributes??{},p=["programma","fuori_programma","manuale","timer","spento"].includes(String(s?.state))?s.state:e.mode,c=A(a.current_temperature),b=e.sources.temperature_sensor?A(this.hass.states[e.sources.temperature_sensor]?.state):null;b!==null&&(c=b);let v=l.prossimo_evento??e.next_event?.time??null,M=l.prossima_azione?l.prossima_azione==="riscaldamento"?"set":"idle":e.next_event?.kind??"idle",z=l.timer_fino??e.timer_until;return{available:o,mode:p,hvac:t?.state??e.hvac_mode,action:a.hvac_action??e.hvac_action,target:A(a.temperature)??e.target,current:c??e.current,next:v?{kind:M,time:Date.parse(v),temp:A(l.prossima_temperatura)??e.next_event?.temp??null}:null,timerUntil:z?Date.parse(z):null,timerTemp:A(l.temperatura_timer)??e.timer_temp,away:l.assenza_attiva===!0||s===void 0&&e.away_applied,waitPuffer:l.puffer_in_attesa===!0||s===void 0&&e.puffer?.waiting===!0}}_bump(e,t){let a=this._info.settings,o=this._pending&&this._pending.until>Date.now()?this._pending.value:t,s=x(o+e*te,a.min_target,a.max_target,te);this._pending={value:s,until:Date.now()+8e3},this._writeTimer&&window.clearTimeout(this._writeTimer),this._writeTimer=window.setTimeout(()=>{let l=this._pending?.value??s;this._ws({type:"termostato_riscaldamento/target",temperature:l})},600)}async _setMode(e){if(e==="programma"&&this._info&&this._info.schedule.slots.length===0){this._open("termostato-schedule-dialog");return}await this._ws({type:"termostato_riscaldamento/mode",mode:e})}_modeButton(e,t,a,o,s=!1){return n`<button class=${a?s?"mb on warn":"mb on":"mb"} aria-pressed=${a?"true":"false"} aria-label=${e} title=${e} @click=${o}>
      <ha-icon icon=${t}></ha-icon><span>${e}</span>
    </button>`}render(){if(!this.hass)return m;let e=this._config.title??this._info?.title??"Termostato";if(this._error&&!this._info)return this._wrap(n`<div class="pad"><div class="title">${e}</div><div class="errbox">${this._error}</div></div>`);if(!this._info)return this._wrap(n`<div class="pad"><div class="title">${e}</div><div class="muted">Carico…</div></div>`);let t=this._info,a=t.settings,o=this._live(),l=(this._pending&&this._pending.until>this._now?this._pending.value:null)??o.target,p=j(o.current,l,a),c=U(o.mode,{target:l,expected:t.expected,timerUntil:o.timerUntil,timerTemp:o.timerTemp,next:o.next,awayApplied:o.away,antigelo:a.antigelo},this._now),b=o.action==="heating",v=o.available?o.waitPuffer?["Attende il puffer","warn"]:b?["Sta scaldando","warn"]:o.mode==="spento"?["Antigelo","idle"]:["A temperatura","ok"]:["Non disponibile","bad"],M=o.mode==="programma"||o.mode==="fuori_programma",z=K(o.mode,o.available);return this._wrap(n`
      <div class="pad">
        <div class="top">
          <div class="title">${e}</div>
          <div class="pill ${v[1]}"><i></i>${v[0]}</div>
        </div>

        <div class="cols">
          <div class="left">
            <div class="gauge">
              ${B(ee(p))}
              <div class="read"><div class="big">${u(o.current)}<span> °C</span></div></div>
            </div>
          </div>
          <div class="right">
            <div class="stepper" role="group" aria-label="Obiettivo">
              <button class="st" aria-label="Diminuisci l'obiettivo" ?disabled=${!z} @click=${()=>this._bump(-1,l??a.default_target)}>−</button>
              <div class="tv">${u(l??a.default_target)}<span> °C</span></div>
              <button class="st" aria-label="Aumenta l'obiettivo" ?disabled=${!z} @click=${()=>this._bump(1,l??a.default_target)}>+</button>
            </div>
            ${o.available&&!z?n`<div class="hintline">Spento: scegli Manuale per regolare la temperatura</div>`:m}
            <div class="modes" role="group" aria-label="Modalità">
              ${this._modeButton(L.programma,"mdi:calendar-clock",M,()=>void this._setMode("programma"),o.mode==="fuori_programma")}
              ${this._modeButton(L.manuale,"mdi:hand-back-right-outline",o.mode==="manuale",()=>void this._setMode("manuale"))}
              ${this._modeButton(L.timer,"mdi:timer-outline",o.mode==="timer",()=>void this._open("termostato-timer-dialog"))}
              ${this._modeButton(L.spento,"mdi:snowflake",o.mode==="spento",()=>void this._setMode("spento"))}
            </div>
          </div>
        </div>

        <div class="lrow">
          <div class="line ${c.tone}"><ha-icon icon=${c.icon}></ha-icon><span>${c.text}</span></div>
          <button class="btn icon" aria-label="Modifica il programma settimanale" @click=${()=>void this._open("termostato-schedule-dialog")}><ha-icon icon="mdi:calendar-edit"></ha-icon></button>
          <button class="btn icon" aria-label="Preferenze del termostato" @click=${()=>void this._open("termostato-settings-dialog")}><ha-icon icon="mdi:cog"></ha-icon></button>
        </div>
        ${this._error?n`<div class="errbox">${this._error}</div>`:m}
      </div>
    `)}_wrap(e){return this.embedded?n`<div class="embed">${e}</div>`:n`<ha-card>${e}</ha-card>`}};y.styles=_`
    :host { display: block; container-type: inline-size; }
    ha-card { overflow: hidden; }
    .embed { border-radius: 14px; background: var(--secondary-background-color, rgba(127, 127, 127, 0.1)); }
    .pad { padding: 12px 14px 14px; }
    .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .title { font-size: 1.05rem; font-weight: 600; }
    .muted { color: var(--secondary-text-color, #727272); font-size: 0.82rem; }
    .errbox { margin-top: 8px; padding: 8px 10px; border-radius: 10px; background: rgba(220, 38, 38, 0.12); color: #ef4444; font-size: 0.85rem; }
    .pill { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px; font-size: 0.82rem; font-weight: 600; background: rgba(127, 127, 127, 0.18); }
    .pill i { width: 9px; height: 9px; border-radius: 50%; background: #9aa1ad; }
    .pill.ok i { background: #22c55e; } .pill.warn i { background: #f59e0b; } .pill.bad i { background: #ef4444; }
    .cols { display: block; }
    .gauge { max-width: 230px; margin: 2px auto 0; color: var(--primary-text-color, #212121); }
    .gauge svg { display: block; width: 100%; height: auto; }
    .read { text-align: center; line-height: 1.1; margin-top: 2px; }
    .big { font-size: 2.1rem; font-weight: 700; }
    .big span, .tv span { font-size: 0.95rem; font-weight: 500; color: var(--secondary-text-color, #727272); }
    .stepper { display: flex; align-items: center; justify-content: center; gap: 18px; margin: 6px 0 10px; }
    .tv { min-width: 96px; text-align: center; font-size: 1.5rem; font-weight: 600; }
    .st { width: 48px; height: 48px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 1.6rem; line-height: 1; cursor: pointer; }
    .st:disabled { opacity: 0.4; cursor: not-allowed; }
    .hintline { margin: -4px 0 8px; text-align: center; font-size: 0.78rem; color: var(--secondary-text-color, #727272); }
    /* modalita': quattro pulsanti rotondi, solo icona, tutti su una riga (il nome sta nel titolo e nella riga di stato) */
    .modes { display: flex; align-items: center; justify-content: center; gap: 12px; }
    .mb { position: relative; flex: none; width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; padding: 0; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; cursor: pointer; }
    .mb span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    .mb ha-icon { --mdc-icon-size: 24px; }
    .mb.on { background: rgba(96, 165, 250, 0.2); border-color: #60a5fa; font-weight: 600; }
    .mb.on.warn { background: rgba(245, 158, 11, 0.2); border-color: #f59e0b; }
    .lrow { display: flex; align-items: stretch; gap: 6px; margin-top: 10px; }
    .line { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 10px; font-size: 0.85rem; line-height: 1.25; background: rgba(127, 127, 127, 0.1); }
    .line ha-icon { --mdc-icon-size: 18px; flex: none; }
    .line.success { background: rgba(34, 197, 94, 0.14); } .line.warning { background: rgba(245, 158, 11, 0.16); } .line.accent { background: rgba(96, 165, 250, 0.16); }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; min-width: 44px; box-sizing: border-box; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, rgba(127, 127, 127, 0.08)); color: inherit; border-radius: 12px; padding: 4px 10px; font-size: 0.88rem; cursor: pointer; }
    .btn ha-icon { --mdc-icon-size: 20px; }
    /* con spazio in larghezza (colonna di una scheda più grande, tablet): quadrante a sinistra, controlli a destra */
    @container (min-width: 430px) and (max-width: 899.98px) {
      /* meta' riga (tablet): quadrante | obiettivo in verticale | pulsanti rotondi e riga di stato, tutto su un'unica fascia bassa */
      .pad {
        display: grid;
        grid-template-columns: minmax(120px, 150px) 78px minmax(0, 1fr);
        grid-template-areas:
          "titolo titolo stato"
          "quadrante passo modi"
          "quadrante passo riga"
          "errore errore errore";
        gap: 4px 12px;
        align-items: center;
        padding: 8px 14px 10px;
      }
      .top, .cols, .right { display: contents; }
      .title { grid-area: titolo; }
      .pill { grid-area: stato; justify-self: end; }
      .left { grid-area: quadrante; }
      .gauge { max-width: 150px; margin: 0 auto; }
      .big { font-size: 1.5rem; }
      .stepper { grid-area: passo; flex-direction: column-reverse; gap: 4px; margin: 0; }
      .st { width: 44px; height: 44px; }
      .tv { min-width: 0; font-size: 1.25rem; }
      .hintline { display: none; }
      .modes { grid-area: modi; justify-content: flex-start; }
      .lrow { grid-area: riga; margin-top: 0; }
      .errbox { grid-area: errore; }
    }
    /* striscia larga (sotto le altre schede): tre colonne - quadrante | obiettivo e modalita' | stato, calendario e preferenze */
    @container (min-width: 900px) {
      .pad {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr) minmax(0, 1fr);
        grid-template-areas:
          "titolo comandi stato"
          "quadrante comandi riga"
          "errore errore errore";
        gap: 2px 24px;
        align-items: center;
        padding: 6px 14px 8px;
      }
      .top { display: contents; }
      .title { grid-area: titolo; font-size: 0.98rem; }
      .pill { grid-area: stato; justify-self: end; padding: 3px 10px; font-size: 0.78rem; }
      .cols { display: contents; }
      .left { grid-area: quadrante; }
      .right { grid-area: comandi; }
      .lrow { grid-area: riga; margin-top: 0; flex-wrap: wrap; justify-content: flex-end; gap: 4px; }
      .lrow .line { flex: 1 1 100%; padding: 4px 10px; font-size: 0.8rem; }
      .lrow .btn { min-height: 38px; min-width: 38px; padding: 2px 8px; }
      .errbox { grid-area: errore; }
      .modes { gap: 10px; }
      .mb { width: 40px; height: 40px; }
      .mb ha-icon { --mdc-icon-size: 20px; }
      .gauge { max-width: 140px; margin-top: 0; }
      .big { font-size: 1.3rem; }
      .read { margin-top: 0; }
      .stepper { margin: 0 0 4px; gap: 14px; }
      .st { width: 40px; height: 40px; font-size: 1.4rem; }
      .tv { font-size: 1.3rem; }
      .hintline { margin: 0 0 4px; }
    }
  `,d([g({attribute:!1})],y.prototype,"hass",2),d([g({type:Boolean,reflect:!0})],y.prototype,"embedded",2),d([h()],y.prototype,"_config",2),d([h()],y.prototype,"_info",2),d([h()],y.prototype,"_error",2),d([h()],y.prototype,"_now",2),d([h()],y.prototype,"_pending",2);export{y as TermostatoCard};
