import{a as Q}from"./chunk-JXJE7AHN.js";import{a as Y}from"./chunk-5FUKPIEW.js";import{a as v,b as h}from"./chunk-UMK7LXVS.js";import{a as $,d as s,g as p,h as A}from"./chunk-QFI7OTRI.js";import{a as u}from"./chunk-LO2NM3CE.js";var D={programma:"Programma",fuori_programma:"Fuori programma",manuale:"Manuale",timer:"Timer",spento:"Spento"};function y(a){if(a==null||a===""||typeof a=="boolean")return null;let r=typeof a=="number"?a:Number(String(a).replace(",","."));return Number.isFinite(r)?r:null}function d(a){if(a==null||!Number.isFinite(a))return"\u2013";let r=Math.round(a*10)/10;return r.toLocaleString("it-IT",{minimumFractionDigits:Number.isInteger(r)?0:1,maximumFractionDigits:1})}function H(a){let r=Math.max(0,Math.round(a/6e4)),e=Math.floor(r/60),t=r%60;return e===0?`${t} min`:`${e} h ${String(t).padStart(2,"0")} min`}function I(a,r){let e=new Date(a),t=new Date(r),i=m=>new Date(m.getFullYear(),m.getMonth(),m.getDate()).getTime(),o=Math.round((i(e)-i(t))/864e5),l=`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`,n=["dom","lun","mar","mer","gio","ven","sab"];return o===0?`oggi alle ${l}`:o===1?`domani alle ${l}`:`${n[e.getDay()]} ${e.getDate()} alle ${l}`}function X(a,r){return r&&a!=="spento"}function k(a,r,e,t){let i=Math.min(e,Math.max(r,a)),o=(String(t).split(".")[1]??"").length;return Number((Math.round(i/t)*t).toFixed(o))}var O=10,V=28,ue="#3b82f6",he="#22c55e",ge="#f59e0b",fe="#9ca3af";function J(a,r,e){let t=l=>Math.min(1,Math.max(0,(l-O)/(V-O))),i=r===null||r<=e.antigelo+.01,o=[];if(i)o.push({from:0,to:1,color:fe});else{let l=t(r-1),n=t(r+1);l>0&&o.push({from:0,to:l,color:ue}),o.push({from:l,to:n,color:he}),n<1&&o.push({from:n,to:1,color:ge})}return{min:O,max:V,arcs:o,needle:a===null?null:t(a),mark:i||r===null?null:t(r),idle:i}}function Z(a,r,e){let t=r.floor??null,i=r.next?r.next.kind==="set"?`${I(r.next.time,e)} a ${d(r.next.temp)} \xB0C`:t?`${I(r.next.time,e)} a riposo (resta la minima)`:`${I(r.next.time,e)} antigelo ${d(r.antigelo)} \xB0C`:"";if(r.awayApplied&&a!=="timer")return{icon:"mdi:home-off",text:`Casa vuota: antigelo ${d(r.antigelo)} \xB0C. Puoi comunque scaldare a mano.`,tone:"accent"};if(t?.calling&&a!=="timer")return{icon:"mdi:thermometer-chevron-up",text:`Minima di ${t.kind}: la casa \xE8 sotto ${d(t.temp)} \xB0C, scalda fino a ${d(t.until)} \xB0C`,tone:"accent"};let o=r.target===null||r.target<=r.antigelo+.01,l=t&&o?` \xB7 minima ${d(t.temp)} \xB0C`:"";switch(a){case"timer":return{icon:"mdi:timer-outline",text:`Timer: ${d(r.timerTemp??r.target)} \xB0C${r.timerUntil!==null?` fino a ${I(r.timerUntil,e)} (tra ${H(r.timerUntil-e)})`:""}`,tone:"accent"};case"programma":return{icon:"mdi:calendar-check",text:`${i?`Prossimo cambio: ${i}`:"Programma attivo, senza altri cambi nella settimana"}${l}`,tone:"success"};case"fuori_programma":return{icon:"mdi:hand-back-right",text:`Cambiato a mano${i?`: il programma riprende ${i}`:""}`,tone:"warning"};case"manuale":return{icon:"mdi:hand-back-right-outline",text:`Manuale: mantiene ${d(r.target)} \xB0C finch\xE9 non lo cambi`,tone:"neutral"};default:return t?{icon:"mdi:thermometer-low",text:`Spento: tiene almeno ${d(t.temp)} \xB0C (minima di ${t.kind})`,tone:"neutral"}:{icon:"mdi:snowflake-thermometer",text:`Spento: resta l'antigelo a ${d(r.antigelo)} \xB0C`,tone:"neutral"}}}var q=["Lun","Mar","Mer","Gio","Ven","Sab","Dom"],ee=["L","M","M","G","V","S","D"],te=[30,60,120,180,240,360];function M(a,r=!1){let e=/^(\d{1,2}):(\d{2})$/.exec(a.trim());if(!e||Number(e[2])>59)return null;let t=Number(e[1])*60+Number(e[2]);return t>=0&&t<=(r?1440:1439)?t:null}function K(a){if(a.days.length===0)return"Scegli almeno un giorno.";let r=M(a.start),e=M(a.end,!0);return r===null||e===null?"Orario non valido.":r===e?"Inizio e fine non possono coincidere.":!Number.isFinite(a.temp)||a.temp<5||a.temp>35?"La temperatura deve stare tra 5 e 35 \xB0C.":null}function ie(a){let r=M(a.start),e=M(a.end,!0);return r!==null&&e!==null&&e<=r}function ae(a){let e=new Array(10080).fill(null);for(let i of a){let o=M(i.start),l=M(i.end,!0);if(o===null||l===null||o===l)continue;let n=l>o?l-o:1440-o+l;for(let m of i.days)if(!(m<0||m>6))for(let c=0;c<n;c++){let f=(m*1440+o+c)%10080,b=e[f];(b===null||i.temp>b)&&(e[f]=i.temp)}}let t=[];for(let i=0;i<7;i++){let o=[],l=0,n=null;for(let m=0;m<=1440;m++){let c=m<1440?e[i*1440+m]:null;c!==n&&(n!==null&&o.push({from:l,to:m,temp:n}),l=m,n=c)}t.push(o)}return t}function oe(a){let r=[...new Set(a)].sort((e,t)=>e-t);return r.length===7?"Tutti i giorni":r.length===5&&r.join()==="0,1,2,3,4"?"Lun\u2013Ven":r.length===2&&r.join()==="5,6"?"Sab\u2013Dom":r.map(e=>q[e]).join(" ")}function re(a=20.5){return{days:[0,1,2,3,4],start:"07:00",end:"09:00",temp:a}}function j(a){let r=[];return a.slots.forEach((e,t)=>{let i=K(e);i&&r.push(`Fascia ${t+1}: ${i}`)}),a.slots.length>30&&r.push("Al massimo 30 fasce."),r}function ne(a){let r=Math.min(1,Math.max(0,(a-15)/9));return`hsl(${(45-r*40).toFixed(0)} 85% ${(58-r*8).toFixed(0)}%)`}function U(a){let r=[];return a.antigelo<a.min_target||r.push("L'antigelo deve stare sotto l'obiettivo minimo."),a.min_target<a.max_target||r.push("L'obiettivo minimo deve stare sotto il massimo."),(a.default_target<a.min_target||a.default_target>a.max_target)&&r.push("L'obiettivo predefinito deve stare tra minimo e massimo."),a.notify_enabled&&a.notify_service.trim()!==""&&!a.notify_service.includes(".")&&r.push("Il servizio di annuncio va scritto come notify.nome."),a.boiler_program_pause&&!/^switch\.[a-z0-9_]+$/.test(a.boiler_program_switch.trim())&&r.push("Per sospendere il programma della caldaia indica il suo interruttore (switch.nome)."),a.pump_block_entity.trim()!==""&&!/^(switch|binary_sensor|input_boolean)\.[a-z0-9_]+$/.test(a.pump_block_entity.trim())&&r.push("Il blocco della pompa va scritto come switch.nome (o binary_sensor.nome)."),a.boiler_climate.trim()!==""&&!/^climate\.[a-z0-9_]+$/.test(a.boiler_climate.trim())&&r.push("La caldaia da accendere va scritta come climate.nome."),a.floor_enabled&&((a.floor_day<a.antigelo||a.floor_night<a.antigelo)&&r.push("Le temperature minime non possono stare sotto l'antigelo."),(a.floor_day+a.floor_hysteresis>a.max_target||a.floor_night+a.floor_hysteresis>a.max_target)&&r.push("Minima pi\xF9 isteresi deve restare sotto l'obiettivo massimo."),(M(a.floor_night_start)===null||M(a.floor_night_end)===null)&&r.push("Gli orari della notte vanno scritti come 22:00.")),r}function G(a,r){let e=r.trim();if(!e)return null;let t={below:null,above:null,origin:"",waitEntity:null,waitOn:!0},i=/^[a-z_]+\.(.+)_pompa_bloccata$/.exec(e);if(!i)return t;let o=c=>{let f=Number.parseFloat(a[c]?.state??"");return Number.isFinite(f)?f:null},l=a[`sensor.${i[1]}_pompa_soglie`]?.state??"",n=`switch.${i[1]}_pompa_attende_il_puffer_caldo`,m=a[`switch.${i[1]}_pompa_attende_la_carica_dopo_la_ripartenza`]?.state==="on";return{below:o(`number.${i[1]}_pompa_blocco_sotto`),above:o(`number.${i[1]}_pompa_libera_sopra`),origin:["unknown","unavailable"].includes(l)?"":l,waitEntity:a[n]?n:null,waitOn:a[n]?.state!=="off",...m?{restartWait:{bdx:o(`number.${i[1]}_pompa_dopo_la_ripartenza_libera_con_b_dx_da`),cdxMargin:o(`number.${i[1]}_pompa_dopo_la_ripartenza_c_dx_prima_del_set`)}}:{}}}function se(a){if(a.restartWait){let e=a.restartWait.bdx===null?"":` finch\xE9 la sonda alta del puffer arriva a ${d(a.restartWait.bdx)} \xB0C`,t=a.restartWait.cdxMargin===null?"":` (parte comunque ${d(a.restartWait.cdxMargin)} \xB0C prima del set puffer sulla sonda bassa)`;return`La centralina ferma la pompa solo quando la caldaia riparte,${e}${t}, e mentre la caldaia scalda l'acqua calda. Il resto del tempo la pompa parte appena il termostato chiama.`}if(!a.waitOn)return"Attesa del puffer spenta sulla centralina: la pompa parte appena il termostato chiama (resta ferma solo durante il sanitario).";if(a.below===null)return"Il blocco del puffer lo fa un altro dispositivo.";let r=a.above===null?"":`, libera sopra ${d(a.above)} \xB0C`;return`Il blocco del puffer lo fa la centralina: pompa ferma sotto ${d(a.below)} \xB0C${r}.`}function le(a,r,e=null){return a.available?a.waitPuffer?["Attende il puffer","warn"]:a.heating?["Sta scaldando","warn"]:a.mode==="spento"||a.target===null||a.target<=r+.01?e?[`Minima ${d(e.temp)} \xB0C`,"idle"]:["Termostato spento","idle"]:["A temperatura","ok"]:["Non disponibile","bad"]}function ce(a,r,e,t=null,i=30,o=10,l=.1){let n=a.filter(g=>Number.isFinite(g.v)&&g.t<=r).sort((g,L)=>g.t-L.t);if(e!==null&&Number.isFinite(e)&&n.push({t:r,v:e}),n.length<2)return null;let m=r-i*6e4;if(t!==null&&t>m&&(m=Math.min(t,r-o*6e4)),n[0].t>r-o*6e4)return null;m=Math.max(m,n[0].t);let c=[],f=[],b=0,S=n[0].v;for(let g=m;g<=r;g+=6e4){for(;b<n.length&&n[b].t<=g;)S=n[b++].v;c.push((g-m)/36e5),f.push(S)}if(c.length<3)return null;let _=c.length,E=c.reduce((g,L)=>g+L,0)/_,N=f.reduce((g,L)=>g+L,0)/_,P=0,F=0;for(let g=0;g<_;g++)P+=(c[g]-E)*(f[g]-N),F+=(c[g]-E)**2;if(F===0)return null;let B=P/F;return{rate:B,trend:B>=l?"up":B<=-l?"down":"flat"}}function de(a){if(!a)return"";if(a.trend==="flat")return"stabile";let r=Math.abs(a.rate).toFixed(1).replace(".",",");return a.trend==="up"?`sale di ${r} \xB0C/h`:`perde ${r} \xB0C/h`}function R(a,r){let e=Math.PI*(1-a);return[110+r*Math.cos(e),102-r*Math.sin(e)]}function be(a,r,e){let[t,i]=R(a,86),[o,l]=R(r,86);return`<path d="M${t.toFixed(1)} ${i.toFixed(1)} A86 86 0 0 1 ${o.toFixed(1)} ${l.toFixed(1)}" fill="none" stroke="${e}" stroke-width="14"/>`}function me(a){let r=a.arcs.map(c=>be(c.from,c.to,c.color)).join(""),e="";if(a.needle!==null){let[c,f]=R(a.needle,66);e=`<line x1="110" y1="102" x2="${c.toFixed(1)}" y2="${f.toFixed(1)}" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="110" cy="102" r="5" fill="currentColor"/>`}let t="";if(a.mark!==null){let[c,f]=R(a.mark,97),[b,S]=R(a.mark,75);t=`<line x1="${c.toFixed(1)}" y1="${f.toFixed(1)}" x2="${b.toFixed(1)}" y2="${S.toFixed(1)}" stroke="currentColor" stroke-width="3"/>`}let[i,o]=R(0,88),[l,n]=R(1,88),m=`<text x="${i.toFixed(0)}" y="${(o+16).toFixed(0)}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${a.min}</text><text x="${l.toFixed(0)}" y="${(n+16).toFixed(0)}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${a.max}</text>`;return`<svg viewBox="0 0 220 118" role="img" aria-label="Temperatura ambiente e obiettivo">${r}${t}${e}${m}</svg>`}var T=$`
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
`;var C=class extends A{constructor(){super(...arguments);this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._sch=JSON.parse(JSON.stringify(this.info.schedule))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}get _limits(){let e=this.info.settings;return{min:e.min_target,max:e.max_target}}_patch(e,t){this._sch={...this._sch,slots:this._sch.slots.map((i,o)=>o===e?{...i,...t}:i)}}_toggleDay(e,t){let i=this._sch.slots[e].days;this._patch(e,{days:i.includes(t)?i.filter(o=>o!==t):[...i,t].sort((o,l)=>o-l)})}_bumpTemp(e,t){let{min:i,max:o}=this._limits;this._patch(e,{temp:k(this._sch.slots[e].temp+t*.5,i,o,.5)})}_add(){this._sch={...this._sch,slots:[...this._sch.slots,re(this.info.settings.default_target)]}}_remove(e){this._sch={...this._sch,slots:this._sch.slots.filter((t,i)=>i!==e)}}_duplicate(e){let t=JSON.parse(JSON.stringify(this._sch.slots[e]));this._sch={...this._sch,slots:[...this._sch.slots.slice(0,e+1),t,...this._sch.slots.slice(e+1)]}}async _save(){let e=j(this._sch);if(e.length){this._error=e[0];return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/schedule",entry_id:this.info.entry_id,schedule:this._sch}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Impossibile salvare: ${t instanceof Error?t.message:t?.message??String(t)}`}finally{this._busy=!1}}_week(){let e=ae(this._sch.slots);return s`
      <div class="week" aria-label="Vista della settimana">
        ${e.map((t,i)=>s`
            <div class="wd"><span>${q[i]}</span>
              <div class="wbar">${t.map(o=>s`<i title="${d(o.temp)} °C" style="left:${o.from/1440*100}%;width:${(o.to-o.from)/1440*100}%;background:${ne(o.temp)}"></i>`)}</div>
            </div>`)}
        <div class="wd axis"><span></span><div class="wax"><b>0</b><b>6</b><b>12</b><b>18</b><b>24</b></div></div>
        <div class="legend">Più scuro = più caldo. Fuori dalle fasce: antigelo ${d(this.info.settings.antigelo)} °C.</div>
      </div>`}render(){if(!this._sch)return p;let e=j(this._sch);return s`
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
            ${this._sch.slots.length===0?s`<div class="empty">Nessuna fascia: aggiungine una.</div>`:p}
            ${this._sch.slots.map((t,i)=>{let o=K(t);return s`
                <div class="slot ${o?"bad":""}">
                  <div class="days" role="group" aria-label="Giorni">
                    ${ee.map((l,n)=>s`<button class=${t.days.includes(n)?"day on":"day"} aria-label=${q[n]} aria-pressed=${t.days.includes(n)?"true":"false"} @click=${()=>this._toggleDay(i,n)}>${l}</button>`)}
                  </div>
                  <div class="times">
                    <label>Da<input type="time" .value=${t.start} @change=${l=>this._patch(i,{start:l.target.value})} /></label>
                    <label>A<input type="time" .value=${t.end} @change=${l=>this._patch(i,{end:l.target.value})} /></label>
                    <div class="tmp" role="group" aria-label="Temperatura della fascia">
                      <button class="st" aria-label="Meno caldo" @click=${()=>this._bumpTemp(i,-1)}>−</button>
                      <b>${d(t.temp)} °C</b>
                      <button class="st" aria-label="Più caldo" @click=${()=>this._bumpTemp(i,1)}>+</button>
                    </div>
                  </div>
                  <div class="foot2">
                    <div class="sum">${o??`${oe(t.days)}${ie(t)?" \xB7 finisce il giorno dopo":""}`}</div>
                    <button class="mini" aria-label="Duplica fascia" @click=${()=>this._duplicate(i)}>⧉</button>
                    <button class="mini del" aria-label="Elimina fascia" @click=${()=>this._remove(i)}>🗑</button>
                  </div>
                </div>`})}
            <button class="btn add" @click=${()=>this._add()}>+ Aggiungi fascia</button>

            ${e.length?s`<div class="err">${e[0]}</div>`:p}
            ${this._error?s`<div class="err">${this._error}</div>`:p}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||e.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>
    `}};C.styles=[T,$`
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
    `],u([v({attribute:!1})],C.prototype,"hass",2),u([v({attribute:!1})],C.prototype,"info",2),u([h()],C.prototype,"_sch",2),u([h()],C.prototype,"_busy",2),u([h()],C.prototype,"_error",2);customElements.get("termostato-schedule-dialog")||customElements.define("termostato-schedule-dialog",C);var _e=a=>a<60?`${a} min`:a%60===0?`${a/60} h`:`${Math.floor(a/60)} h ${a%60} min`,z=class extends A{constructor(){super(...arguments);this._temp=20.5;this._custom="";this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey);let e=this.info.settings,t=this.info.target!==null&&this.info.target>e.antigelo+.01&&this.info.hvac_mode!=="off",i=this._running()&&this.info.timer_temp!==null?this.info.timer_temp:t&&this.info.target!==null?this.info.target:e.default_target;this._temp=k(i,e.min_target,e.max_target,.5)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_running(){let e=this.info.timer_until?Date.parse(this.info.timer_until):null;return e!==null&&e>Date.now()}async _applyTemp(){this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/target",entry_id:this.info.entry_id,temperature:this._temp}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){this._error=`Impossibile cambiare la temperatura: ${e instanceof Error?e.message:e?.message??String(e)}`}finally{this._busy=!1}}_bump(e){let t=this.info.settings;this._temp=k(this._temp+e*.5,t.min_target,t.max_target,.5)}async _start(e){let t=this.info.settings.timer_max_hours*60;if(!Number.isInteger(e)||e<0||e>t){this._error=`Scegli un tempo tra 1 minuto e ${this.info.settings.timer_max_hours} ore.`;return}this._busy=!0,this._error="";try{let i={type:"termostato_riscaldamento/timer",entry_id:this.info.entry_id,minutes:e};e>0&&(i.temperature=this._temp),await this.hass.callWS(i),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(i){this._error=`Impossibile avviare il timer: ${i instanceof Error?i.message:i?.message??String(i)}`}finally{this._busy=!1}}render(){if(!this.info)return p;let e=this.info.timer_until?Date.parse(this.info.timer_until):null,t=Date.now(),i=this.info.settings.timer_max_hours*60,o=Number(this._custom.replace(",",".")),l=te.filter(c=>c<=i),n=e!==null&&e>t,m=this.info.timer_temp!==null&&Math.abs(this._temp-this.info.timer_temp)<.01;return s`
      <div class="backdrop" @click=${c=>c.target===c.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Timer termostato">
          <div class="head">
            <div class="title">Timer</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${e!==null&&e>t?s`<div class="active">Timer in corso: ${d(this.info.timer_temp)} °C fino a ${I(e,t)} (tra ${H(e-t)}).
                  <div><button class="btn" ?disabled=${this._busy} @click=${()=>void this._start(0)}>Annulla il timer</button></div></div>`:p}
            <div class="lab">Temperatura</div>
            <div class="tmp">
              <button class="st" aria-label="Meno caldo" @click=${()=>this._bump(-1)}>−</button>
              <b>${d(this._temp)} °C</b>
              <button class="st" aria-label="Più caldo" @click=${()=>this._bump(1)}>+</button>
            </div>
            ${n?s`<button class="btn primary apply" ?disabled=${this._busy||m} @click=${()=>void this._applyTemp()}>
                  ${m?`Timer gi\xE0 a ${d(this._temp)} \xB0C`:`Applica ${d(this._temp)} \xB0C fino a ${I(e,t)}`}
                </button>`:p}
            <div class="lab">${n?"Oppure ricomincia da adesso per":"Scalda per"}</div>
            <div class="chips">
              ${l.map(c=>s`<button class="chip" ?disabled=${this._busy} @click=${()=>void this._start(c)}>${_e(c)}</button>`)}
            </div>
            <div class="custom">
              <input type="text" inputmode="numeric" placeholder="minuti" .value=${this._custom} @input=${c=>this._custom=c.target.value} aria-label="Minuti" />
              <button class="btn primary" ?disabled=${this._busy||!(o>=1)} @click=${()=>void this._start(Math.round(o))}>Avvia</button>
            </div>
            <div class="hint">Finito il tempo il termostato torna al programma, se è attivo, altrimenti all'antigelo (${d(this.info.settings.antigelo)} °C). Durata massima ${this.info.settings.timer_max_hours} ore, modificabile nelle preferenze.</div>
            ${this._error?s`<div class="err">${this._error}</div>`:p}
          </div>
        </div>
      </div>
    `}};z.styles=[T,$`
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
    `],u([v({attribute:!1})],z.prototype,"hass",2),u([v({attribute:!1})],z.prototype,"info",2),u([h()],z.prototype,"_temp",2),u([h()],z.prototype,"_custom",2),u([h()],z.prototype,"_busy",2),u([h()],z.prototype,"_error",2);customElements.get("termostato-timer-dialog")||customElements.define("termostato-timer-dialog",z);var W={block_temperature:{title:"Temperature",what:"Le temperature che il termostato usa: l'antigelo quando nessuno \xE8 in fascia, i limiti dell'obiettivo e il valore da cui si parte.",when:"Cambiale se l'antigelo ti sembra troppo basso o se vuoi evitare obiettivi troppo alti o troppo bassi dai pulsanti + e \u2212."},antigelo:{title:"Temperatura antigelo",what:"La temperatura a cui il termostato si porta fuori dal programma, a timer finito e a casa vuota.",when:"Protegge tubi e muri dal gelo senza scaldare la casa.",suggested:"5 \xB0C. Sali a 7-8 \xB0C se hai muri o tubi esposti."},min_target:{title:"Obiettivo minimo",what:"Il valore pi\xF9 basso che puoi scegliere con \u2212 o nel timer.",when:"Evita di scendere per sbaglio sotto una temperatura che non vuoi.",suggested:"10 \xB0C."},max_target:{title:"Obiettivo massimo",what:"Il valore pi\xF9 alto che puoi scegliere con + o nel timer.",when:"Evita sprechi se il tablet viene toccato per sbaglio.",suggested:"23 \xB0C."},default_target:{title:"Obiettivo predefinito",what:"La temperatura usata quando passi da Spento a Manuale o avvii un timer senza sceglierne una.",when:"\xC8 il valore di comfort di tutti i giorni.",suggested:"20,5 \xB0C."},frost_keep_heat:{title:"Fuori programma resta acceso all'antigelo",what:"Acceso: fuori fascia il termostato resta in modalit\xE0 riscaldamento ma con l'obiettivo all'antigelo, cos\xEC protegge dal gelo. Spento: il termostato viene spento del tutto.",when:"Lascialo acceso se vuoi la protezione dal gelo anche d'inverno a casa vuota.",suggested:"Acceso."},block_timer:{title:"Timer",what:"Il timer scalda alla temperatura scelta per un tempo e poi torna al programma, oppure all'antigelo se il programma \xE8 spento.",when:"Per una serata fuori programma o per scaldare prima di rientrare."},timer_max_hours:{title:"Durata massima del timer",what:"Il timer non pu\xF2 durare pi\xF9 di questo. Vale anche come sicurezza: se qualcuno scalda a mano a casa vuota, dopo questo tempo il termostato torna all'antigelo.",when:"Riduci il valore se vuoi pi\xF9 sicurezza contro le dimenticanze.",suggested:"6 ore."},block_away:{title:"Casa vuota",what:"Quando nessuno \xE8 in casa il termostato va all'antigelo e il programma non lo scalda. Al rientro il programma riprende.",when:"Per non scaldare una casa vuota. Si pu\xF2 sempre scaldare a mano, anche a casa vuota."},away_setback:{title:"Abbassa a casa vuota",what:"Porta il termostato all'antigelo dopo il tempo indicato dall'uscita di tutti. Serve il sensore \xABCasa vuota\xBB tra i collegamenti.",when:"Spegnilo per il periodo in cui tieni la casa calda anche da vuota.",suggested:"Acceso."},away_minutes:{title:"Minuti di casa vuota",what:"Quanto deve restare vuota la casa prima di abbassare. Evita che un'uscita breve spenga il riscaldamento.",when:"Allungalo se esci spesso per commissioni brevi.",suggested:"30 minuti."},block_notify:{title:"Annunci vocali",what:"Il termostato annuncia a voce quello che fa: inizio e fine del timer, cambi del programma, casa vuota e rientro.",when:"Utile con Alexa. Lascia il servizio vuoto per non avere annunci."},notify_enabled:{title:"Annunci attivi",what:"Interruttore generale degli annunci.",when:"Spegnilo di notte o per gli ospiti.",suggested:"Acceso."},notify_service:{title:"Servizio di annuncio",what:"Il servizio di Home Assistant che pronuncia il messaggio, scritto come notify.nome.",when:"Con l'integrazione Alexa Media Player \xE8 notify.alexa_media."},notify_targets:{title:"Altoparlanti",what:"Quali altoparlanti pronunciano gli annunci. Se non ne scegli nessuno decide il servizio.",when:"Scegli le stanze dove vuoi sentire gli annunci."},block_boiler:{title:"Programma della caldaia",what:"Il programma settimanale della caldaia la spegne a fine fascia anche se il timer del termostato \xE8 ancora in corso. Qui scegli di sospenderlo finch\xE9 dura il timer.",when:"Serve se la caldaia ha un suo programma settimanale e usi il timer per scaldare fuori fascia."},boiler_program_pause:{title:"Sospendi il programma col timer",what:"All'avvio del timer spegne l'interruttore del programma settimanale della caldaia; a fine timer, o se lo annulli, lo riaccende. Lo riaccende solo se l'ha spento lui: se era gi\xE0 spento a mano non lo tocca.",when:"Accendilo se la caldaia si spegne a fine fascia con il timer ancora in corso.",suggested:"Acceso, se la caldaia ha un programma settimanale."},boiler_program_switch:{title:"Interruttore del programma",what:"L'interruttore (switch) che accende e spegne il programma settimanale della caldaia, per esempio switch.casale_cronotermostato_settimanale.",when:"Obbligatorio se la sospensione \xE8 accesa."},boiler_climate:{title:"Caldaia da accendere",what:"La caldaia (climate) da accendere all'avvio del timer se \xE8 spenta e la stanza \xE8 sotto la temperatura del timer. Senza programma la caldaia non parte da sola.",when:"Indicala se vuoi che il timer accenda anche la caldaia spenta. Facoltativo."},boiler_stop_after_timer:{title:"A fine timer spegni la caldaia",what:"Se il timer ha acceso la caldaia (era spenta), a fine timer la spegne di nuovo. Riattivare il programma settimanale fuori fascia non la ferma, e in standby ripartirebbe da sola quando il puffer si raffredda. Una caldaia gi\xE0 accesa prima del timer non viene mai spenta.",when:"Lascialo acceso, a meno che un timer lungo possa finire dentro una fascia del programma: l\xEC la caldaia resterebbe spenta fino alla fascia successiva.",suggested:"Acceso."},block_puffer:{title:"Pompa dei termosifoni",what:"Quando il termostato chiama, la pompa dei termosifoni parte. Pu\xF2 fermarla solo la centralina del locale caldaia: col puffer freddo (se \xABAspetta il puffer caldo\xBB \xE8 acceso) e mentre la caldaia scalda l'acqua calda sanitaria. Qui si vede che cosa fa adesso; le sue impostazioni stanno in Preferenze impianto \u203A Pompa dei termosifoni.",when:"Indicando l'interruttore \xABPompa bloccata\xBB della centralina, la scheda mostra \xABAttende il puffer\xBB invece di \xABSta scaldando\xBB quando il termostato chiama ma la pompa \xE8 ferma."},central_wait:{title:"La centralina attende il puffer caldo",what:"Acceso: la centralina tiene ferma la pompa dei radiatori finch\xE9 il puffer \xE8 sotto la soglia \xABblocco\xBB e la libera sopra \xABlibera\xBB. Spento: la pompa parte appena il termostato chiama, a qualunque temperatura del puffer; resta ferma solo mentre la caldaia fa l'acqua calda. \xC8 un interruttore della centralina: vale subito, senza \xABSalva\xBB.",when:"Spegnilo per provare se, partendo subito, i termosifoni salgono pi\xF9 piano ma la temperatura di ritorno oscilla meno."},pump_block_entity:{title:"Pompa bloccata da un altro dispositivo",what:"Un interruttore o un sensore che \xE8 acceso quando qualcun altro tiene ferma la pompa dei radiatori, per esempio \xABPompa bloccata\xBB della centralina del locale caldaia. Serve solo per l'avviso: quando il termostato chiede calore ma la pompa \xE8 bloccata, la scheda mostra \xABAttende il puffer\xBB invece di \xABSta scaldando\xBB. Il termostato non viene toccato.",when:"Indicalo se una centralina blocca la pompa col puffer freddo. Facoltativo. Le preferenze mostrano le soglie della centralina (sola lettura)."},block_links:{title:"Collegamenti",what:"Le entit\xE0 di Home Assistant che il termostato usa: il termostato da comandare, un sensore di temperatura e gli indicatori di casa vuota e ospiti.",when:"Di solito si impostano una volta sola."},climate:{title:"Termostato",what:"Il termostato che viene comandato (climate). \xC8 l'unico collegamento obbligatorio.",when:"Cambialo solo se sostituisci il termostato."},temperature_sensor:{title:"Sensore di temperatura",what:"Un sensore ambiente da mostrare al posto di quello del termostato. Da solo cambia solo la temperatura mostrata: per far partire e fermare il riscaldamento con questo sensore accendi \xABIl riscaldamento segue questo sensore\xBB.",when:"Utile se hai una sonda pi\xF9 precisa in un'altra stanza, o la mediana di pi\xF9 stanze. Facoltativo."},room_sensor_control:{title:"Il riscaldamento segue questo sensore",what:"Acceso: il riscaldamento parte appena il sensore \xE8 sotto l'obiettivo (programma, timer, scheda o tasti del termostato appena cambiati) e si ferma quando lo raggiunge; da quel momento, per ripartire, il sensore deve scendere sotto l'obiettivo della soglia scelta qui sotto (all'inizio 0,3 \xB0C) e restarci per qualche minuto. Il termostato decide sempre con la sua sonda, quindi per farlo scaldare gli viene scritto un obiettivo 3 \xB0C sopra quello che misura lui, e per fermarlo 1 \xB0C sotto: sul display del termostato vedrai questi valori, non il tuo obiettivo, che resta sulla scheda. Un obiettivo cambiato dai tasti del termostato viene preso come nuovo obiettivo. Se il sensore non risponde il termostato torna a regolare con la sua sonda; se Home Assistant \xE8 fermo resta sull'ultimo valore ricevuto.",when:"Accendilo se la sonda del termostato non rappresenta la casa (corridoio, parete fredda) o se la sua banda morta fa partire i termosifoni troppo tardi.",suggested:"Spento finch\xE9 non hai un sensore affidabile."},room_hysteresis:{title:"Riparte quando la stanza scende di",what:"Di quanti gradi deve scendere il sensore sotto l'obiettivo, DOPO che il riscaldamento ha raggiunto l'obiettivo e si \xE8 fermato, perch\xE9 possa ripartire. Non conta alla prima partenza: con un obiettivo nuovo il riscaldamento parte subito, anche se la casa \xE8 di poco sotto. Pi\xF9 \xE8 alto, meno ripartenze fai (e meno accensioni della caldaia).",when:"Alzalo se il riscaldamento si accende e spegne troppo spesso, soprattutto con la caldaia a pellet che rende meglio con accensioni lunghe.",suggested:"Da 0,5 a 1 \xB0C."},room_confirm_minutes:{title:"Conferma prima di ripartire",what:"Per quanti minuti il sensore deve restare sotto la soglia di ripartenza prima di far partire il riscaldamento. Un picco di pochi secondi (per esempio quando Home Assistant si riavvia e i sensori tornano uno alla volta) non fa partire niente. Se la stanza \xE8 molto sotto la soglia (un grado pi\xF9 gi\xF9, e almeno 1,5 \xB0C sotto l'obiettivo) parte subito; con un obiettivo appena cambiato (programma, timer, scheda) non c'\xE8 nessuna attesa. Nei primi 3 minuti dopo l'avvio di Home Assistant una nuova richiesta non parte comunque.",when:"Metti 0 per ripartire subito, come prima.",suggested:"5 minuti."},block_floor:{title:"Temperature minime",what:"Fuori dalle fasce del programma il termostato \xE8 a riposo e la casa si raffredda da sola. Con le minime accese, se il sensore delle stanze scende sotto la minima (di giorno o di notte) il riscaldamento parte e scalda fino a minima pi\xF9 isteresi, poi torna a riposo. Non cambia il programma: la scheda resta \xABspento\xBB o \xABprogramma\xBB. Non vale a casa vuota (l\xEC resta l'antigelo) n\xE9 col timer.",when:"In una casa con muri spessi, che si raffredda piano: tiene un limite in basso senza tenere acceso il riscaldamento tutto il giorno. Serve il sensore di temperatura nei collegamenti, con \xABIl riscaldamento segue questo sensore\xBB acceso.",suggested:"Giorno 17 \xB0C, notte 16 \xB0C, isteresi 1 \xB0C."},floor_enabled:{title:"Non scendere sotto una minima",what:"Accende le temperature minime: fuori fascia, la casa sotto la minima fa partire il riscaldamento fino a minima pi\xF9 isteresi.",when:"Spegnilo in mezza stagione o in estate, se non vuoi che il riscaldamento parta da solo nelle notti fresche."},floor_day:{title:"Minima di giorno",what:"Sotto questa temperatura del sensore delle stanze, fuori dalle fasce e fuori dalle ore di notte, il riscaldamento parte.",when:"Mettila un po' sotto dove la casa arriva da sola nelle giornate fredde: cos\xEC scatta di rado e solo quando serve davvero.",suggested:"17 \xB0C (16,5 \xB0C se di giorno \xE8 accesa anche la stufa)."},floor_night:{title:"Minima di notte",what:"Come la minima di giorno, ma nelle ore di notte scelte qui sotto.",when:"Di notte la casa pu\xF2 stare pi\xF9 fresca; una minima bassa evita che di mattina si parta da troppo lontano nelle notti di gelo.",suggested:"16 \xB0C."},floor_night_window:{title:"Ore di notte",what:"Dall'ora di inizio all'ora di fine vale la minima di notte, nel resto della giornata quella di giorno. La notte pu\xF2 passare la mezzanotte (per esempio dalle 22:00 alle 05:00). Con inizio e fine uguali vale sempre la minima di giorno.",when:"Falle finire quando parte la prima fascia del mattino.",suggested:"Dalle 22:00 alle 05:00."},floor_hysteresis:{title:"Quando scatta, scalda fino a minima +",what:"Quando la minima fa partire il riscaldamento, lo ferma solo quando la casa \xE8 salita di questi gradi sopra la minima. Prima di partire la casa deve restare sotto la minima per i minuti di conferma (Collegamenti); se \xE8 un grado sotto parte subito.",when:"Con la caldaia a pellet un'accensione lunga rende di pi\xF9 di tanti ritocchi brevi: non scendere sotto 1 \xB0C.",suggested:"1 \xB0C."},away_entity:{title:"Casa vuota",what:"Un'entit\xE0 accesa quando nessuno \xE8 in casa (per esempio il sensore della caldaia \xABnessuno in casa\xBB).",when:"Serve all'abbassamento a casa vuota. Facoltativo."},guests_entity:{title:"Ospiti",what:"Un'entit\xE0 accesa quando ci sono ospiti: con gli ospiti la casa non \xE8 considerata vuota.",when:"Per chi non ha un telefono tracciato. Facoltativo."}};var ve={antigelo:{key:"antigelo",label:"Temperatura antigelo",unit:"\xB0C",min:5,max:15,step:.5},min_target:{key:"min_target",label:"Obiettivo minimo",unit:"\xB0C",min:5,max:35,step:.5},max_target:{key:"max_target",label:"Obiettivo massimo",unit:"\xB0C",min:5,max:35,step:.5},default_target:{key:"default_target",label:"Obiettivo predefinito",unit:"\xB0C",min:5,max:35,step:.5},timer_max_hours:{key:"timer_max_hours",label:"Durata massima del timer",unit:"h",min:1,max:24,step:1},away_minutes:{key:"away_minutes",label:"Minuti di casa vuota prima di abbassare",unit:"min",min:0,max:1440,step:5},room_hysteresis:{key:"room_hysteresis",label:"Riparte quando la stanza scende di",unit:"\xB0C",min:.1,max:3,step:.1},room_confirm_minutes:{key:"room_confirm_minutes",label:"Conferma prima di ripartire",unit:"min",min:0,max:30,step:1},floor_day:{key:"floor_day",label:"Minima di giorno",unit:"\xB0C",min:5,max:25,step:.5},floor_night:{key:"floor_night",label:"Minima di notte",unit:"\xB0C",min:5,max:25,step:.5},floor_hysteresis:{key:"floor_hysteresis",label:"Quando scatta, scalda fino a minima +",unit:"\xB0C",min:.3,max:3,step:.1}},xe=[{id:"temperature",icon:"mdi:thermometer",title:"Temperature",helpId:"block_temperature"},{id:"floor",icon:"mdi:thermometer-low",title:"Temperature minime",helpId:"block_floor"},{id:"timer",icon:"mdi:timer-outline",title:"Timer",helpId:"block_timer"},{id:"away",icon:"mdi:home-off",title:"Casa vuota",helpId:"block_away"},{id:"notify",icon:"mdi:bullhorn-outline",title:"Annunci vocali",helpId:"block_notify"},{id:"boiler",icon:"mdi:fireplace",title:"Programma della caldaia",helpId:"block_boiler"},{id:"puffer",icon:"mdi:pump",title:"Pompa dei termosifoni",helpId:"block_puffer"},{id:"links",icon:"mdi:link-variant",title:"Collegamenti",helpId:"block_links"}],x=class extends A{constructor(){super(...arguments);this._open="temperature";this._help=null;this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&(this._help?this._help=null:this._close())}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._s={...this.info.settings,notify_targets:[...this.info.settings.notify_targets]},this._src={climate:this.info.sources.climate??"",temperature_sensor:this.info.sources.temperature_sensor??"",away_entity:this.info.sources.away_entity??"",guests_entity:this.info.sources.guests_entity??""}}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_set(e,t){this._s={...this._s,[e]:t}}_step(e,t){this._set(e.key,k(this._s[e.key]+t*e.step,e.min,e.max,e.step))}_typed(e,t){let i=t.target.value.replace(",","."),o=Number(i);if(i.trim()===""||!Number.isFinite(o)){t.target.value=String(this._s[e.key]).replace(".",",");return}this._set(e.key,k(o,e.min,e.max,e.step))}_toggleTarget(e){let t=this._s.notify_targets;this._set("notify_targets",t.includes(e)?t.filter(i=>i!==e):[...t,e])}async _save(){let e=U(this._s);if(e.length){this._error=e[0];return}if(!this._src.climate){this._error="Il termostato \xE8 obbligatorio.";return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/update",entry_id:this.info.entry_id,settings:this._s,sources:this._src}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Impossibile salvare: ${t instanceof Error?t.message:t?.message??String(t)}`}finally{this._busy=!1}}_helpBtn(e){return s`<button class="i" aria-label="Spiegazione: ${W[e]?.title??e}" @click=${t=>{t.stopPropagation(),this._help=e}}>i</button>`}_numRow(e){let t=ve[e];return s`
      <div class="row">
        <div class="t"><span class="lab">${t.label}</span>${this._helpBtn(e)}</div>
        <div class="num">
          <button class="st" aria-label="Diminuisci" @click=${()=>this._step(t,-1)}>−</button>
          <input type="text" inputmode="decimal" .value=${String(this._s[e]).replace(".",",")} aria-label=${t.label} @change=${i=>this._typed(t,i)} />
          <span class="unit">${t.unit}</span>
          <button class="st" aria-label="Aumenta" @click=${()=>this._step(t,1)}>+</button>
        </div>
      </div>`}_boolRow(e,t){let i=this._s[e];return s`
      <div class="row">
        <div class="t"><span class="lab">${t}</span>${this._helpBtn(e)}</div>
        <button class=${i?"sw on":"sw"} role="switch" aria-checked=${i?"true":"false"} aria-label=${t} @click=${()=>this._set(e,!i)}><span class="knob"></span></button>
      </div>`}_timeRow(e,t){return s`
      <div class="row">
        <div class="t"><span class="lab">${t}</span>${this._helpBtn("floor_night_window")}</div>
        <input class="tm" type="time" .value=${this._s[e]} aria-label=${t} @change=${i=>{let o=i.target.value;o&&this._set(e,o)}} />
      </div>`}_entityRow(e,t,i,o){let l=Object.keys(this.hass.states).filter(n=>i.includes(n.split(".")[0]));return s`
      <div class="row col">
        <div class="t"><span class="lab">${t}</span> <span class="opt">${o?"obbligatorio":"facoltativo"}</span>${this._helpBtn(e)}</div>
        <input class="txt" list=${`dl-${e}`} .value=${this._src[e]} placeholder=${i.join(" / ")+".nome"} @change=${n=>{this._src={...this._src,[e]:n.target.value.trim()}}} />
        <datalist id=${`dl-${e}`}>${l.map(n=>s`<option value=${n}></option>`)}</datalist>
        ${this._src[e]&&!this.hass.states[this._src[e]]?s`<div class="warn">Entità non trovata in Home Assistant.</div>`:p}
      </div>`}_boilerRow(e,t,i,o,l="serve se la sospensione \xE8 accesa"){let n=Object.keys(this.hass.states).filter(c=>c.startsWith(`${i}.`)),m=this._s[e];return s`
      <div class="row col">
        <div class="t"><span class="lab">${t}</span> <span class="opt">${o?l:"facoltativo"}</span>${this._helpBtn(e)}</div>
        <input class="txt" list=${`dl-${e}`} .value=${m} placeholder=${`${i}.nome`} @change=${c=>this._set(e,c.target.value.trim())} />
        <datalist id=${`dl-${e}`}>${n.map(c=>s`<option value=${c}></option>`)}</datalist>
        ${m&&!this.hass.states[m]?s`<div class="warn">Entità non trovata in Home Assistant.</div>`:p}
      </div>`}_summary(e){let t=this._s;switch(e){case"temperature":return`Antigelo ${d(t.antigelo)} \xB0C \xB7 da ${d(t.min_target)} a ${d(t.max_target)} \xB0C`;case"floor":return t.floor_enabled?`Giorno ${d(t.floor_day)} \xB0C \xB7 notte ${d(t.floor_night)} \xB0C (${t.floor_night_start}\u2013${t.floor_night_end})`:"Spente: fuori fascia resta l'antigelo";case"timer":return`Al massimo ${t.timer_max_hours} h`;case"away":return t.away_setback?`Abbassa dopo ${t.away_minutes} min`:"Disattivato";case"notify":return!t.notify_enabled||!t.notify_service?"Nessun annuncio":t.notify_targets.length?`${t.notify_targets.length} altoparlanti`:t.notify_service;case"boiler":return t.boiler_program_pause?"Sospeso durante il timer":"Non gestito";case"puffer":{let i=G(this.hass.states,t.pump_block_entity);if(!i)return"Non gestito";let o=i;return o.restartWait?"Dalla centralina: aspetta solo alla ripartenza della caldaia":o.waitOn?o.below===null?"Gestito da un altro dispositivo":`Dalla centralina: sotto ${d(o.below)} \xB0C`:"Dalla centralina: parte subito"}default:return t.room_sensor_control&&this._src.temperature_sensor?"Regola il sensore di temperatura":"Termostato e sensori"}}_blockBody(e){switch(e){case"temperature":return s`${this._numRow("antigelo")}${this._numRow("min_target")}${this._numRow("max_target")}${this._numRow("default_target")}${this._boolRow("frost_keep_heat","Fuori programma resta acceso all'antigelo")}`;case"floor":{let t=!!this._src.temperature_sensor&&this._s.room_sensor_control;return s`${this._boolRow("floor_enabled","Non scendere sotto una minima")}${this._s.floor_enabled?s`${this._numRow("floor_day")}${this._numRow("floor_night")}${this._timeRow("floor_night_start","La notte comincia alle")}${this._timeRow("floor_night_end","La notte finisce alle")}${this._numRow("floor_hysteresis")}
            <div class="note">Se la casa scende sotto ${d(this._s.floor_day)} °C di giorno o ${d(this._s.floor_night)} °C di notte, scalda fino a ${d(this._s.floor_day+this._s.floor_hysteresis)} °C di giorno o ${d(this._s.floor_night+this._s.floor_hysteresis)} °C di notte, poi torna a riposo. Vale solo fuori dalle fasce, mai a casa vuota né col timer.</div>
            ${t?p:s`<div class="warn">Serve il sensore di temperatura nei collegamenti, con «Il riscaldamento segue questo sensore» acceso.</div>`}`:p}`}case"timer":return s`${this._numRow("timer_max_hours")}`;case"away":return s`${this._boolRow("away_setback","Abbassa a casa vuota")}${this._numRow("away_minutes")}${this._src.away_entity?p:s`<div class="warn">Indica il sensore «Casa vuota» tra i collegamenti perché funzioni.</div>`}`;case"notify":{let t=Object.values(this.hass.states).filter(i=>i.entity_id.startsWith("media_player."));return s`
          ${this._boolRow("notify_enabled","Annunci attivi")}
          <div class="row col">
            <div class="t"><span class="lab">Servizio di annuncio</span>${this._helpBtn("notify_service")}</div>
            <input class="txt" .value=${this._s.notify_service} placeholder="notify.alexa_media" @change=${i=>this._set("notify_service",i.target.value.trim())} />
          </div>
          <div class="row col">
            <div class="t"><span class="lab">Altoparlanti</span>${this._helpBtn("notify_targets")}</div>
            <div class="chips">
              ${t.length===0?s`<span class="opt">Nessun media player trovato.</span>`:p}
              ${t.map(i=>s`<button class=${this._s.notify_targets.includes(i.entity_id)?"chip on":"chip"} aria-pressed=${this._s.notify_targets.includes(i.entity_id)?"true":"false"} @click=${()=>this._toggleTarget(i.entity_id)}>${String(i.attributes.friendly_name??i.entity_id)}</button>`)}
            </div>
          </div>`}case"boiler":return s`${this._boolRow("boiler_program_pause","Sospendi il programma col timer")}${this._boilerRow("boiler_program_switch","Interruttore del programma","switch",!0)}${this._boilerRow("boiler_climate","Caldaia da accendere","climate",!1)}${this._boolRow("boiler_stop_after_timer","A fine timer spegni la caldaia")}`;case"puffer":{let i=G(this.hass.states,this._s.pump_block_entity);return s`${i?s`<div class="note">${se(i)}${i.origin&&i.waitOn&&!i.restartWait?s`<div class="orig">${i.origin}</div>`:p}<div class="orig">Si cambia in Preferenze impianto › Pompa dei termosifoni.</div></div>`:s`<div class="note">Nessun blocco: la pompa dei radiatori segue il termostato.</div>`}
          ${this._boilerRow("pump_block_entity","Pompa bloccata da un altro dispositivo","switch",!1)}`}default:return s`${this._entityRow("climate","Termostato",["climate"],!0)}${this._entityRow("temperature_sensor","Sensore di temperatura",["sensor"],!1)}${this._src.temperature_sensor?this._boolRow("room_sensor_control","Il riscaldamento segue questo sensore"):p}${this._src.temperature_sensor&&this._s.room_sensor_control?s`${this._numRow("room_hysteresis")}${this._numRow("room_confirm_minutes")}`:p}${this._entityRow("away_entity","Casa vuota",["binary_sensor","input_boolean"],!1)}${this._entityRow("guests_entity","Ospiti in casa",["binary_sensor","input_boolean"],!1)}`}}_helpOverlay(){let e=this._help?W[this._help]:void 0;return e?s`
      <div class="hback" @click=${t=>t.target===t.currentTarget&&(this._help=null)}>
        <div class="hbox" role="dialog" aria-modal="true" aria-label=${e.title}>
          <div class="ht">${e.title}</div>
          <div class="hs">Cosa fa</div><p>${e.what}</p>
          <div class="hs">Quando serve</div><p>${e.when}</p>
          ${e.suggested?s`<div class="hs">Valore consigliato</div><p>${e.suggested}</p>`:p}
          <button class="btn primary" @click=${()=>this._help=null}>Ho capito</button>
        </div>
      </div>`:p}render(){if(!this.hass||!this._s)return p;let e=U(this._s);return s`
      <div class="backdrop" @click=${t=>t.target===t.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze termostato">
          <div class="head">
            <div class="title">Preferenze del termostato</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${xe.map(t=>{let i=this._open===t.id;return s`
                <section class="block ${i?"open":""}">
                  <div class="bh" role="button" tabindex="0" aria-expanded=${i?"true":"false"} @click=${()=>this._open=i?null:t.id} @keydown=${o=>{(o.key==="Enter"||o.key===" ")&&(this._open=i?null:t.id)}}>
                    <ha-icon icon=${t.icon}></ha-icon>
                    <div class="bt"><div class="bn">${t.title}</div><div class="bs">${this._summary(t.id)}</div></div>
                    ${this._helpBtn(t.helpId)}
                    <span class="chev">${i?"\u25BE":"\u25B8"}</span>
                  </div>
                  ${i?s`<div class="bb">${this._blockBody(t.id)}</div>`:p}
                </section>`})}
            ${e.length?s`<div class="err">${e[0]}</div>`:p}
            ${this._error?s`<div class="err">${this._error}</div>`:p}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||e.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
          ${this._helpOverlay()}
        </div>
      </div>
    `}};x.styles=[T,$`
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
      .tm { min-height: 44px; box-sizing: border-box; padding: 6px 10px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 1rem; }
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
    `],u([v({attribute:!1})],x.prototype,"hass",2),u([v({attribute:!1})],x.prototype,"info",2),u([h()],x.prototype,"_s",2),u([h()],x.prototype,"_src",2),u([h()],x.prototype,"_open",2),u([h()],x.prototype,"_help",2),u([h()],x.prototype,"_busy",2),u([h()],x.prototype,"_error",2);customElements.get("termostato-settings-dialog")||customElements.define("termostato-settings-dialog",x);var pe=.5,w=class extends A{constructor(){super(...arguments);this.embedded=!1;this._config={type:"custom:termostato-card"};this._info=null;this._error="";this._now=Date.now();this._pending=null;this._ratePts=[];this._rateAt=0;this._rateBusy=!1;this._loadedAt=0;this._loading=!1;this._syncers=new Set}setConfig(e){this._config={...e},this.embedded=e.embedded===!0,this._info=null,this._loadedAt=0}getCardSize(){return 5}static getStubConfig(){return{type:"custom:termostato-card"}}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this._now=Date.now(),15e3)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick),this._writeTimer&&window.clearTimeout(this._writeTimer)}willUpdate(){for(let e of this._syncers)e()}updated(){this.hass&&!this._loading&&(!this._info||Date.now()-this._loadedAt>5*6e4)&&this._loadInfo(),this.hass&&this._info?.sources.temperature_sensor&&!this._rateBusy&&Date.now()-this._rateAt>3*6e4&&this._loadRate()}async _loadRate(){let e=this._info?.sources.temperature_sensor;if(e){this._rateBusy=!0,this._rateAt=Date.now();try{let t=Date.now(),o=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(t-40*6e4).toISOString(),end_time:new Date(t).toISOString(),entity_ids:[e],include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0});this._ratePts=Q(o[e])}catch{this._ratePts=[]}finally{this._rateBusy=!1}}}async _loadInfo(){this._loading=!0;try{let e={type:"termostato_riscaldamento/info"};this._config.entry_id&&(e.entry_id=this._config.entry_id),this._info=await this.hass.callWS(e),this._error=""}catch(e){let t=e instanceof Error?e.message:e?.message??String(e);this._error=`Termostato non configurato o integrazione non caricata (${t}).`}finally{this._loadedAt=Date.now(),this._loading=!1}}_refreshSoon(){this._loadedAt=0,this._loadInfo()}async _ws(e){try{return await this.hass.callWS({...e,entry_id:this._info?.entry_id}),this._error="",!0}catch(t){let i=t instanceof Error?t.message:t?.message??String(t);return this._error=`Comando non riuscito: ${i}`,!1}finally{this._refreshSoon()}}async _open(e){if(!this._info)return;for(;this._loading;)await new Promise(o=>setTimeout(o,50));if(await this._loadInfo(),!this._info)return;let t=document.createElement(e);t.hass=this.hass,t.info=this._info,t.addEventListener("saved",()=>this._refreshSoon()),document.body.appendChild(t);let i=()=>{t.isConnected&&(t.hass=this.hass)};this._syncers.add(i),t.addEventListener("closed",()=>this._syncers.delete(i))}_live(){let e=this._info,t=this.hass.states[e.sources.climate],i=t?.attributes??{},o=!!t&&t.state!=="unavailable"&&t.state!=="unknown",l=e.entities.modo?this.hass.states[e.entities.modo]:void 0,n=l?.attributes??{},m=["programma","fuori_programma","manuale","timer","spento"].includes(String(l?.state))?l.state:e.mode,c=y(i.current_temperature),f=e.sources.temperature_sensor?y(this.hass.states[e.sources.temperature_sensor]?.state):null;f!==null&&(c=f);let b=n.prossimo_evento??e.next_event?.time??null,S=n.prossima_azione?n.prossima_azione==="riscaldamento"?"set":"idle":e.next_event?.kind??"idle",_=n.timer_fino??e.timer_until,E=n.regola_col_sensore===!0||l===void 0&&e.room_control?.active===!0;return{available:o,mode:m,hvac:t?.state??e.hvac_mode,action:(E?n.azione_termostato:void 0)??i.hvac_action??e.hvac_action,target:(E?y(n.obiettivo):null)??y(i.temperature)??e.target,current:c??e.current,next:b?{kind:S,time:Date.parse(b),temp:y(n.prossima_temperatura)??e.next_event?.temp??null}:null,timerUntil:_?Date.parse(_):null,timerTemp:y(n.temperatura_timer)??e.timer_temp,away:n.assenza_attiva===!0||l===void 0&&e.away_applied,waitPuffer:n.puffer_in_attesa===!0||l===void 0&&e.puffer?.waiting===!0,floor:l!==void 0?y(n.minima)===null?null:{temp:y(n.minima),kind:n.minima_tipo==="notte"?"notte":"giorno",until:y(n.minima_fino_a)??y(n.minima),calling:n.minima_scalda===!0}:e.floor??null}}_bump(e,t){let i=this._info.settings,o=this._pending&&this._pending.until>Date.now()?this._pending.value:t,l=k(o+e*pe,i.min_target,i.max_target,pe);this._pending={value:l,until:Date.now()+8e3},this._writeTimer&&window.clearTimeout(this._writeTimer),this._writeTimer=window.setTimeout(()=>{let n=this._pending?.value??l;this._ws({type:"termostato_riscaldamento/target",temperature:n})},600)}async _setMode(e){if(e==="programma"&&this._info&&this._info.schedule.slots.length===0){this._open("termostato-schedule-dialog");return}await this._ws({type:"termostato_riscaldamento/mode",mode:e})}_modeButton(e,t,i,o,l=!1){return s`<button class=${i?l?"mb on warn":"mb on":"mb"} aria-pressed=${i?"true":"false"} aria-label=${e} title=${e} @click=${o}>
      <ha-icon icon=${t}></ha-icon><span>${e}</span>
    </button>`}render(){if(!this.hass)return p;let e=this._config.title??this._info?.title??"Termostato";if(this._error&&!this._info)return this._wrap(s`<div class="pad"><div class="title">${e}</div><div class="errbox">${this._error}</div></div>`);if(!this._info)return this._wrap(s`<div class="pad"><div class="title">${e}</div><div class="muted">Carico…</div></div>`);let t=this._info,i=t.settings,o=this._live(),n=(this._pending&&this._pending.until>this._now?this._pending.value:null)??o.target,m=J(o.current,n,i),c=Z(o.mode,{target:n,expected:t.expected,timerUntil:o.timerUntil,timerTemp:o.timerTemp,next:o.next,awayApplied:o.away,antigelo:i.antigelo,floor:o.floor},this._now),f=o.action==="heating",b=t.entities.sta_scaldando?this.hass.states[t.entities.sta_scaldando]:void 0,S=b?.last_changed?Date.parse(b.last_changed):null,_=t.sources.temperature_sensor?ce(this._ratePts,this._now,o.current,Number.isFinite(S)?S:null):null,E=le({available:o.available,waitPuffer:o.waitPuffer,heating:f,mode:o.mode,target:o.target},i.antigelo,o.floor),N=o.mode==="programma"||o.mode==="fuori_programma",P=X(o.mode,o.available);return this._wrap(s`
      <div class="pad">
        <div class="top">
          <div class="title">${e}<span class="clock">${new Date(this._now).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}</span></div>
          <div class="pill ${E[1]}"><i></i>${E[0]}</div>
        </div>

        <div class="cols">
          <div class="left">
            <div class="gauge">
              ${Y(me(m))}
              <div class="read">
                <div class="big">${d(o.current)}<span> °C</span>${_?s`<b class="arr ${_.trend}" aria-hidden="true">${_.trend==="up"?"\u25B2":_.trend==="down"?"\u25BC":"="}</b>`:p}</div>
                ${_?s`<div class="rate ${_.trend}">${de(_)}</div>`:p}
              </div>
            </div>
          </div>
          <div class="right">
            <div class="stepper" role="group" aria-label="Obiettivo">
              <button class="st" aria-label="Diminuisci l'obiettivo" ?disabled=${!P} @click=${()=>this._bump(-1,n??i.default_target)}>−</button>
              <div class="tv">${d(n??i.default_target)}<span> °C</span></div>
              <button class="st" aria-label="Aumenta l'obiettivo" ?disabled=${!P} @click=${()=>this._bump(1,n??i.default_target)}>+</button>
            </div>
            ${o.available&&!P?s`<div class="hintline">Spento: scegli Manuale per regolare la temperatura</div>`:p}
            <div class="modes" role="group" aria-label="Modalità">
              ${this._modeButton(D.programma,"mdi:calendar-clock",N,()=>void this._setMode("programma"),o.mode==="fuori_programma")}
              ${this._modeButton(D.manuale,"mdi:hand-back-right-outline",o.mode==="manuale",()=>void this._setMode("manuale"))}
              ${this._modeButton(D.timer,"mdi:timer-outline",o.mode==="timer",()=>void this._open("termostato-timer-dialog"))}
              ${this._modeButton(D.spento,"mdi:snowflake",o.mode==="spento",()=>void this._setMode("spento"))}
            </div>
          </div>
        </div>

        <div class="lrow">
          <div class="line ${c.tone}"><ha-icon icon=${c.icon}></ha-icon><span>${c.text}</span></div>
          <button class="btn icon" aria-label="Modifica il programma settimanale" @click=${()=>void this._open("termostato-schedule-dialog")}><ha-icon icon="mdi:calendar-edit"></ha-icon></button>
          <button class="btn icon" aria-label="Preferenze del termostato" @click=${()=>void this._open("termostato-settings-dialog")}><ha-icon icon="mdi:cog"></ha-icon></button>
        </div>
        ${this._error?s`<div class="errbox">${this._error}</div>`:p}
      </div>
    `)}_wrap(e){return this.embedded?s`<div class="embed">${e}</div>`:s`<ha-card>${e}</ha-card>`}};w.styles=$`
    :host { display: block; container-type: inline-size; }
    ha-card { overflow: hidden; }
    .embed { border-radius: 14px; background: var(--secondary-background-color, rgba(127, 127, 127, 0.1)); }
    .pad { padding: 12px 14px 14px; }
    .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .title { font-size: 1.05rem; font-weight: 600; }
    /* ora attuale accanto al titolo (si aggiorna col battito della scheda, ogni 15 s) */
    .clock { margin-left: 10px; font-weight: 500; font-variant-numeric: tabular-nums; color: var(--secondary-text-color, #727272); }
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
    .arr { margin-left: 6px; font-size: 1.1rem; vertical-align: 0.35em; }
    .arr.up, .rate.up { color: #ef4444; } .arr.down, .rate.down { color: #3b82f6; } .arr.flat, .rate.flat { color: var(--secondary-text-color, #727272); }
    .rate { font-size: 0.85rem; font-weight: 600; margin-top: 1px; font-variant-numeric: tabular-nums; }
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
  `,u([v({attribute:!1})],w.prototype,"hass",2),u([v({type:Boolean,reflect:!0})],w.prototype,"embedded",2),u([h()],w.prototype,"_config",2),u([h()],w.prototype,"_info",2),u([h()],w.prototype,"_error",2),u([h()],w.prototype,"_now",2),u([h()],w.prototype,"_pending",2),u([h()],w.prototype,"_ratePts",2);export{w as TermostatoCard};
