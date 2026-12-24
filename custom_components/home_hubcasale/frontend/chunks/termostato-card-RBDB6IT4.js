import{a as Q,b as fe}from"./chunk-JXJE7AHN.js";import{a as be}from"./chunk-5FUKPIEW.js";import{a as S,b}from"./chunk-UMK7LXVS.js";import{a as A,d as s,e as K,g as u,h as N}from"./chunk-QFI7OTRI.js";import{a as f}from"./chunk-LO2NM3CE.js";var Y={programma:"Programma",fuori_programma:"Fuori programma",manuale:"Manuale",timer:"Timer",spento:"Spento"};function I(i){if(i==null||i===""||typeof i=="boolean")return null;let n=typeof i=="number"?i:Number(String(i).replace(",","."));return Number.isFinite(n)?n:null}function h(i){if(i==null||!Number.isFinite(i))return"\u2013";let n=Math.round(i*10)/10;return n.toLocaleString("it-IT",{minimumFractionDigits:Number.isInteger(n)?0:1,maximumFractionDigits:1})}function te(i){let n=Math.max(0,Math.round(i/6e4)),e=Math.floor(n/60),t=n%60;return e===0?`${t} min`:`${e} h ${String(t).padStart(2,"0")} min`}function W(i,n){let e=new Date(i),t=new Date(n),a=p=>new Date(p.getFullYear(),p.getMonth(),p.getDate()).getTime(),o=Math.round((a(e)-a(t))/864e5),r=`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`,l=["dom","lun","mar","mer","gio","ven","sab"];return o===0?`oggi alle ${r}`:o===1?`domani alle ${r}`:`${l[e.getDay()]} ${e.getDate()} alle ${r}`}function _e(i,n){return n&&i!=="spento"}function D(i,n,e,t){let a=Math.min(e,Math.max(n,i)),o=(String(t).split(".")[1]??"").length;return Number((Math.round(a/t)*t).toFixed(o))}var ee=10,ve=28,Ve="#3b82f6",Xe="#22c55e",Ze="#f59e0b",Je="#9ca3af";function xe(i,n,e){let t=r=>Math.min(1,Math.max(0,(r-ee)/(ve-ee))),a=n===null||n<=e.antigelo+.01,o=[];if(a)o.push({from:0,to:1,color:Je});else{let r=t(n-1),l=t(n+1);r>0&&o.push({from:0,to:r,color:Ve}),o.push({from:r,to:l,color:Xe}),l<1&&o.push({from:l,to:1,color:Ze})}return{min:ee,max:ve,arcs:o,needle:i===null?null:t(i),mark:a||n===null?null:t(n),idle:a}}function we(i,n,e){let t=n.floor??null,a=n.next?n.next.kind==="set"?`${W(n.next.time,e)} a ${h(n.next.temp)} \xB0C`:t?`${W(n.next.time,e)} a riposo (resta la minima)`:`${W(n.next.time,e)} antigelo ${h(n.antigelo)} \xB0C`:"";if(n.awayApplied&&i!=="timer")return{icon:"mdi:home-off",text:`Casa vuota: antigelo ${h(n.antigelo)} \xB0C. Puoi comunque scaldare a mano.`,tone:"accent"};if(t?.calling&&i!=="timer")return{icon:"mdi:thermometer-chevron-up",text:`Minima di ${t.kind}: la casa \xE8 sotto ${h(t.temp)} \xB0C, scalda fino a ${h(t.until)} \xB0C`,tone:"accent"};let o=n.target===null||n.target<=n.antigelo+.01,r=t&&o?` \xB7 minima ${h(t.temp)} \xB0C`:"";switch(i){case"timer":return{icon:"mdi:timer-outline",text:`Timer: ${h(n.timerTemp??n.target)} \xB0C${n.timerUntil!==null?` fino a ${W(n.timerUntil,e)} (tra ${te(n.timerUntil-e)})`:""}`,tone:"accent"};case"programma":return{icon:"mdi:calendar-check",text:`${a?`Prossimo cambio: ${a}`:"Programma attivo, senza altri cambi nella settimana"}${r}`,tone:"success"};case"fuori_programma":return{icon:"mdi:hand-back-right",text:`Cambiato a mano${a?`: il programma riprende ${a}`:""}`,tone:"warning"};case"manuale":return{icon:"mdi:hand-back-right-outline",text:`Manuale: mantiene ${h(n.target)} \xB0C finch\xE9 non lo cambi`,tone:"neutral"};default:return t?{icon:"mdi:thermometer-low",text:`Spento: tiene almeno ${h(t.temp)} \xB0C (minima di ${t.kind})`,tone:"neutral"}:{icon:"mdi:snowflake-thermometer",text:`Spento: resta l'antigelo a ${h(n.antigelo)} \xB0C`,tone:"neutral"}}}var X=["Lun","Mar","Mer","Gio","Ven","Sab","Dom"],ye=["L","M","M","G","V","S","D"],$e=[30,60,120,180,240,360];function B(i,n=!1){let e=/^(\d{1,2}):(\d{2})$/.exec(i.trim());if(!e||Number(e[2])>59)return null;let t=Number(e[1])*60+Number(e[2]);return t>=0&&t<=(n?1440:1439)?t:null}function ae(i){if(i.days.length===0)return"Scegli almeno un giorno.";let n=B(i.start),e=B(i.end,!0);return n===null||e===null?"Orario non valido.":n===e?"Inizio e fine non possono coincidere.":!Number.isFinite(i.temp)||i.temp<5||i.temp>35?"La temperatura deve stare tra 5 e 35 \xB0C.":null}function ke(i){let n=B(i.start),e=B(i.end,!0);return n!==null&&e!==null&&e<=n}function Se(i){let e=new Array(10080).fill(null);for(let a of i){let o=B(a.start),r=B(a.end,!0);if(o===null||r===null||o===r)continue;let l=r>o?r-o:1440-o+r;for(let p of a.days)if(!(p<0||p>6))for(let d=0;d<l;d++){let v=(p*1440+o+d)%10080,c=e[v];(c===null||a.temp>c)&&(e[v]=a.temp)}}let t=[];for(let a=0;a<7;a++){let o=[],r=0,l=null;for(let p=0;p<=1440;p++){let d=p<1440?e[a*1440+p]:null;d!==l&&(l!==null&&o.push({from:r,to:p,temp:l}),r=p,l=d)}t.push(o)}return t}function ze(i){let n=[...new Set(i)].sort((e,t)=>e-t);return n.length===7?"Tutti i giorni":n.length===5&&n.join()==="0,1,2,3,4"?"Lun\u2013Ven":n.length===2&&n.join()==="5,6"?"Sab\u2013Dom":n.map(e=>X[e]).join(" ")}function Me(i=20.5){return{days:[0,1,2,3,4],start:"07:00",end:"09:00",temp:i}}function ie(i){let n=[];return i.slots.forEach((e,t)=>{let a=ae(e);a&&n.push(`Fascia ${t+1}: ${a}`)}),i.slots.length>30&&n.push("Al massimo 30 fasce."),n}function Ce(i){let n=Math.min(1,Math.max(0,(i-15)/9));return`hsl(${(45-n*40).toFixed(0)} 85% ${(58-n*8).toFixed(0)}%)`}var oe=[["mediana","Mediana","La stanza di mezzo: met\xE0 delle stanze \xE8 pi\xF9 calda, met\xE0 pi\xF9 fredda."],["estremi","Senza estremi","La media senza la stanza pi\xF9 calda e la pi\xF9 fredda (con almeno 4 sensori validi)."],["media","Media","La media di tutte le stanze."]];function Ee(i){let n=i.trim().replace(/\.(?=\d{3}(\D|$))/g,"").replace(",","."),e=Number(n);return n===""||!Number.isFinite(e)?null:Math.min(5e3,Math.max(50,Math.round(e/10)*10))}function Ae(i){return i==="mediana"?"mediana":i==="media"?"media di tutte":"media senza estremi"}function ne(i){let n=[];return i.antigelo<i.min_target||n.push("L'antigelo deve stare sotto l'obiettivo minimo."),i.min_target<i.max_target||n.push("L'obiettivo minimo deve stare sotto il massimo."),(i.default_target<i.min_target||i.default_target>i.max_target)&&n.push("L'obiettivo predefinito deve stare tra minimo e massimo."),i.notify_enabled&&i.notify_service.trim()!==""&&!i.notify_service.includes(".")&&n.push("Il servizio di annuncio va scritto come notify.nome."),i.boiler_program_pause&&!/^switch\.[a-z0-9_]+$/.test(i.boiler_program_switch.trim())&&n.push("Per sospendere il programma della caldaia indica il suo interruttore (switch.nome)."),i.pump_block_entity.trim()!==""&&!/^(switch|binary_sensor|input_boolean)\.[a-z0-9_]+$/.test(i.pump_block_entity.trim())&&n.push("Il blocco della pompa va scritto come switch.nome (o binary_sensor.nome)."),i.boiler_climate.trim()!==""&&!/^climate\.[a-z0-9_]+$/.test(i.boiler_climate.trim())&&n.push("La caldaia da accendere va scritta come climate.nome."),i.rooms&&(i.rooms.length>10&&n.push("Il termostato a muro tiene al massimo 10 stanze."),i.rooms.forEach((e,t)=>{e.name.trim()?e.name.includes("|")&&n.push(`Stanza \xAB${e.name}\xBB: il nome non pu\xF2 contenere \xAB|\xBB.`):n.push(`Stanza ${t+1}: manca il nome.`),/^sensor\.[a-z0-9_]+$/.test(e.entity.trim())||n.push(`Stanza \xAB${e.name||t+1}\xBB: il sensore va scritto come sensor.nome.`),e.topic&&/[+#]/.test(e.topic)&&n.push(`Stanza \xAB${e.name||t+1}\xBB: l'argomento MQTT non pu\xF2 contenere + o #.`),e.window&&!/^binary_sensor\.[a-z0-9_]+$/.test(e.window)&&n.push(`Stanza \xAB${e.name||t+1}\xBB: la finestra va scritta come binary_sensor.nome.`),e.plug&&!/^sensor\.[a-z0-9_]+$/.test(e.plug)&&n.push(`Stanza \xAB${e.name||t+1}\xBB: la presa va scritta come sensor.nome (il sensore della potenza).`)})),i.floor_enabled&&((i.floor_day<i.antigelo||i.floor_night<i.antigelo)&&n.push("Le temperature minime non possono stare sotto l'antigelo."),(i.floor_day+i.floor_hysteresis>i.max_target||i.floor_night+i.floor_hysteresis>i.max_target)&&n.push("Minima pi\xF9 isteresi deve restare sotto l'obiettivo massimo."),(B(i.floor_night_start)===null||B(i.floor_night_end)===null)&&n.push("Gli orari della notte vanno scritti come 22:00.")),n}function re(i,n){let e=n.trim();if(!e)return null;let t={below:null,above:null,origin:"",waitEntity:null,waitOn:!0},a=/^[a-z_]+\.(.+)_pompa_bloccata$/.exec(e);if(!a)return t;let o=d=>{let v=Number.parseFloat(i[d]?.state??"");return Number.isFinite(v)?v:null},r=i[`sensor.${a[1]}_pompa_soglie`]?.state??"",l=`switch.${a[1]}_pompa_attende_il_puffer_caldo`,p=i[`switch.${a[1]}_pompa_attende_la_carica_dopo_la_ripartenza`]?.state==="on";return{below:o(`number.${a[1]}_pompa_blocco_sotto`),above:o(`number.${a[1]}_pompa_libera_sopra`),origin:["unknown","unavailable"].includes(r)?"":r,waitEntity:i[l]?l:null,waitOn:i[l]?.state!=="off",...p?{restartWait:{bdx:o(`number.${a[1]}_pompa_dopo_la_ripartenza_libera_con_b_dx_da`),cdxMargin:o(`number.${a[1]}_pompa_dopo_la_ripartenza_c_dx_prima_del_set`)}}:{}}}function Te(i){if(i.restartWait){let e=i.restartWait.bdx===null?"":` finch\xE9 b-dx (PUF.H) arriva a ${h(i.restartWait.bdx)} \xB0C`,t=i.restartWait.cdxMargin===null?"":` (parte comunque quando a c-dx, PUF.L, mancano ${h(i.restartWait.cdxMargin)} \xB0C al set puffer)`;return`La centralina ferma la pompa solo quando la caldaia riparte,${e}${t}, e mentre la caldaia scalda l'acqua calda. Il resto del tempo la pompa parte appena il termostato chiama.`}if(!i.waitOn)return"Attesa del puffer spenta sulla centralina: la pompa parte appena il termostato chiama (resta ferma solo durante il sanitario).";if(i.below===null)return"Il blocco del puffer lo fa un altro dispositivo.";let n=i.above===null?"":`, libera sopra ${h(i.above)} \xB0C`;return`Il blocco del puffer lo fa la centralina: pompa ferma sotto ${h(i.below)} \xB0C${n}.`}function Re(i,n,e=null){return i.available?i.waitPuffer?["Attende il puffer","warn"]:i.heating?["Sta scaldando","warn"]:i.mode==="spento"||i.target===null||i.target<=n+.01?e?[`Minima ${h(e.temp)} \xB0C`,"idle"]:["Termostato spento","idle"]:["A temperatura","ok"]:["Non disponibile","bad"]}function Ie(i,n,e,t=null,a=30,o=10,r=.1){let l=i.filter(g=>Number.isFinite(g.v)&&g.t<=n).sort((g,E)=>g.t-E.t);if(e!==null&&Number.isFinite(e)&&l.push({t:n,v:e}),l.length<2)return null;let p=n-a*6e4;if(t!==null&&t>p&&(p=Math.min(t,n-o*6e4)),l[0].t>n-o*6e4)return null;p=Math.max(p,l[0].t);let d=[],v=[],c=0,_=l[0].v;for(let g=p;g<=n;g+=6e4){for(;c<l.length&&l[c].t<=g;)_=l[c++].v;d.push((g-p)/36e5),v.push(_)}if(d.length<3)return null;let w=d.length,$=d.reduce((g,E)=>g+E,0)/w,x=v.reduce((g,E)=>g+E,0)/w,y=0,M=0;for(let g=0;g<w;g++)y+=(d[g]-$)*(v[g]-x),M+=(d[g]-$)**2;if(M===0)return null;let z=y/M;return{rate:z,trend:z>=r?"up":z<=-r?"down":"flat"}}function Pe(i){if(!i)return"";if(i.trend==="flat")return"stabile";let n=Math.abs(i.rate).toFixed(1).replace(".",",");return i.trend==="up"?`sale di ${n} \xB0C/h`:`perde ${n} \xB0C/h`}function j(i,n){let e=Math.PI*(1-i);return[110+n*Math.cos(e),102-n*Math.sin(e)]}function et(i,n,e){let[t,a]=j(i,86),[o,r]=j(n,86);return`<path d="M${t.toFixed(1)} ${a.toFixed(1)} A86 86 0 0 1 ${o.toFixed(1)} ${r.toFixed(1)}" fill="none" stroke="${e}" stroke-width="14"/>`}function Le(i){let n=i.arcs.map(d=>et(d.from,d.to,d.color)).join(""),e="";if(i.needle!==null){let[d,v]=j(i.needle,66);e=`<line x1="110" y1="102" x2="${d.toFixed(1)}" y2="${v.toFixed(1)}" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="110" cy="102" r="5" fill="currentColor"/>`}let t="";if(i.mark!==null){let[d,v]=j(i.mark,97),[c,_]=j(i.mark,75);t=`<line x1="${d.toFixed(1)}" y1="${v.toFixed(1)}" x2="${c.toFixed(1)}" y2="${_.toFixed(1)}" stroke="currentColor" stroke-width="3"/>`}let[a,o]=j(0,88),[r,l]=j(1,88),p=`<text x="${a.toFixed(0)}" y="${(o+16).toFixed(0)}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${i.min}</text><text x="${r.toFixed(0)}" y="${(l+16).toFixed(0)}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${i.max}</text>`;return`<svg viewBox="0 0 220 118" role="img" aria-label="Temperatura ambiente e obiettivo">${n}${t}${e}${p}</svg>`}var H=A`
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
`;var q=class extends N{constructor(){super(...arguments);this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._sch=JSON.parse(JSON.stringify(this.info.schedule))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}get _limits(){let e=this.info.settings;return{min:e.min_target,max:e.max_target}}_patch(e,t){this._sch={...this._sch,slots:this._sch.slots.map((a,o)=>o===e?{...a,...t}:a)}}_toggleDay(e,t){let a=this._sch.slots[e].days;this._patch(e,{days:a.includes(t)?a.filter(o=>o!==t):[...a,t].sort((o,r)=>o-r)})}_bumpTemp(e,t){let{min:a,max:o}=this._limits;this._patch(e,{temp:D(this._sch.slots[e].temp+t*.5,a,o,.5)})}_add(){this._sch={...this._sch,slots:[...this._sch.slots,Me(this.info.settings.default_target)]}}_remove(e){this._sch={...this._sch,slots:this._sch.slots.filter((t,a)=>a!==e)}}_duplicate(e){let t=JSON.parse(JSON.stringify(this._sch.slots[e]));this._sch={...this._sch,slots:[...this._sch.slots.slice(0,e+1),t,...this._sch.slots.slice(e+1)]}}async _save(){let e=ie(this._sch);if(e.length){this._error=e[0];return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/schedule",entry_id:this.info.entry_id,schedule:this._sch}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Impossibile salvare: ${t instanceof Error?t.message:t?.message??String(t)}`}finally{this._busy=!1}}_week(){let e=Se(this._sch.slots);return s`
      <div class="week" aria-label="Vista della settimana">
        ${e.map((t,a)=>s`
            <div class="wd"><span>${X[a]}</span>
              <div class="wbar">${t.map(o=>s`<i title="${h(o.temp)} °C" style="left:${o.from/1440*100}%;width:${(o.to-o.from)/1440*100}%;background:${Ce(o.temp)}"></i>`)}</div>
            </div>`)}
        <div class="wd axis"><span></span><div class="wax"><b>0</b><b>6</b><b>12</b><b>18</b><b>24</b></div></div>
        <div class="legend">Più scuro = più caldo. Fuori dalle fasce: antigelo ${h(this.info.settings.antigelo)} °C.</div>
      </div>`}render(){if(!this._sch)return u;let e=ie(this._sch);return s`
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
            ${this._sch.slots.length===0?s`<div class="empty">Nessuna fascia: aggiungine una.</div>`:u}
            ${this._sch.slots.map((t,a)=>{let o=ae(t);return s`
                <div class="slot ${o?"bad":""}">
                  <div class="days" role="group" aria-label="Giorni">
                    ${ye.map((r,l)=>s`<button class=${t.days.includes(l)?"day on":"day"} aria-label=${X[l]} aria-pressed=${t.days.includes(l)?"true":"false"} @click=${()=>this._toggleDay(a,l)}>${r}</button>`)}
                  </div>
                  <div class="times">
                    <label>Da<input type="time" .value=${t.start} @change=${r=>this._patch(a,{start:r.target.value})} /></label>
                    <label>A<input type="time" .value=${t.end} @change=${r=>this._patch(a,{end:r.target.value})} /></label>
                    <div class="tmp" role="group" aria-label="Temperatura della fascia">
                      <button class="st" aria-label="Meno caldo" @click=${()=>this._bumpTemp(a,-1)}>−</button>
                      <b>${h(t.temp)} °C</b>
                      <button class="st" aria-label="Più caldo" @click=${()=>this._bumpTemp(a,1)}>+</button>
                    </div>
                  </div>
                  <div class="foot2">
                    <div class="sum">${o??`${ze(t.days)}${ke(t)?" \xB7 finisce il giorno dopo":""}`}</div>
                    <button class="mini" aria-label="Duplica fascia" @click=${()=>this._duplicate(a)}>⧉</button>
                    <button class="mini del" aria-label="Elimina fascia" @click=${()=>this._remove(a)}>🗑</button>
                  </div>
                </div>`})}
            <button class="btn add" @click=${()=>this._add()}>+ Aggiungi fascia</button>

            ${e.length?s`<div class="err">${e[0]}</div>`:u}
            ${this._error?s`<div class="err">${this._error}</div>`:u}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||e.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>
    `}};q.styles=[H,A`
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
    `],f([S({attribute:!1})],q.prototype,"hass",2),f([S({attribute:!1})],q.prototype,"info",2),f([b()],q.prototype,"_sch",2),f([b()],q.prototype,"_busy",2),f([b()],q.prototype,"_error",2);customElements.get("termostato-schedule-dialog")||customElements.define("termostato-schedule-dialog",q);var tt=i=>i<60?`${i} min`:i%60===0?`${i/60} h`:`${Math.floor(i/60)} h ${i%60} min`,F=class extends N{constructor(){super(...arguments);this._temp=20.5;this._custom="";this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey);let e=this.info.settings,t=this.info.target!==null&&this.info.target>e.antigelo+.01&&this.info.hvac_mode!=="off",a=this._running()&&this.info.timer_temp!==null?this.info.timer_temp:t&&this.info.target!==null?this.info.target:e.default_target;this._temp=D(a,e.min_target,e.max_target,.5)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_running(){let e=this.info.timer_until?Date.parse(this.info.timer_until):null;return e!==null&&e>Date.now()}async _applyTemp(){this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/target",entry_id:this.info.entry_id,temperature:this._temp}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){this._error=`Impossibile cambiare la temperatura: ${e instanceof Error?e.message:e?.message??String(e)}`}finally{this._busy=!1}}_bump(e){let t=this.info.settings;this._temp=D(this._temp+e*.5,t.min_target,t.max_target,.5)}async _start(e){let t=this.info.settings.timer_max_hours*60;if(!Number.isInteger(e)||e<0||e>t){this._error=`Scegli un tempo tra 1 minuto e ${this.info.settings.timer_max_hours} ore.`;return}this._busy=!0,this._error="";try{let a={type:"termostato_riscaldamento/timer",entry_id:this.info.entry_id,minutes:e};e>0&&(a.temperature=this._temp),await this.hass.callWS(a),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(a){this._error=`Impossibile avviare il timer: ${a instanceof Error?a.message:a?.message??String(a)}`}finally{this._busy=!1}}render(){if(!this.info)return u;let e=this.info.timer_until?Date.parse(this.info.timer_until):null,t=Date.now(),a=this.info.settings.timer_max_hours*60,o=Number(this._custom.replace(",",".")),r=$e.filter(d=>d<=a),l=e!==null&&e>t,p=this.info.timer_temp!==null&&Math.abs(this._temp-this.info.timer_temp)<.01;return s`
      <div class="backdrop" @click=${d=>d.target===d.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Timer termostato">
          <div class="head">
            <div class="title">Timer</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${e!==null&&e>t?s`<div class="active">Timer in corso: ${h(this.info.timer_temp)} °C fino a ${W(e,t)} (tra ${te(e-t)}).
                  <div><button class="btn" ?disabled=${this._busy} @click=${()=>void this._start(0)}>Annulla il timer</button></div></div>`:u}
            <div class="lab">Temperatura</div>
            <div class="tmp">
              <button class="st" aria-label="Meno caldo" @click=${()=>this._bump(-1)}>−</button>
              <b>${h(this._temp)} °C</b>
              <button class="st" aria-label="Più caldo" @click=${()=>this._bump(1)}>+</button>
            </div>
            ${l?s`<button class="btn primary apply" ?disabled=${this._busy||p} @click=${()=>void this._applyTemp()}>
                  ${p?`Timer gi\xE0 a ${h(this._temp)} \xB0C`:`Applica ${h(this._temp)} \xB0C fino a ${W(e,t)}`}
                </button>`:u}
            <div class="lab">${l?"Oppure ricomincia da adesso per":"Scalda per"}</div>
            <div class="chips">
              ${r.map(d=>s`<button class="chip" ?disabled=${this._busy} @click=${()=>void this._start(d)}>${tt(d)}</button>`)}
            </div>
            <div class="custom">
              <input type="text" inputmode="numeric" placeholder="minuti" .value=${this._custom} @input=${d=>this._custom=d.target.value} aria-label="Minuti" />
              <button class="btn primary" ?disabled=${this._busy||!(o>=1)} @click=${()=>void this._start(Math.round(o))}>Avvia</button>
            </div>
            <div class="hint">Finito il tempo il termostato torna al programma, se è attivo, altrimenti all'antigelo (${h(this.info.settings.antigelo)} °C). Durata massima ${this.info.settings.timer_max_hours} ore, modificabile nelle preferenze.</div>
            ${this._error?s`<div class="err">${this._error}</div>`:u}
          </div>
        </div>
      </div>
    `}};F.styles=[H,A`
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
    `],f([S({attribute:!1})],F.prototype,"hass",2),f([S({attribute:!1})],F.prototype,"info",2),f([b()],F.prototype,"_temp",2),f([b()],F.prototype,"_custom",2),f([b()],F.prototype,"_busy",2),f([b()],F.prototype,"_error",2);customElements.get("termostato-timer-dialog")||customElements.define("termostato-timer-dialog",F);var se={block_temperature:{title:"Temperature",what:"Le temperature che il termostato usa: l'antigelo quando nessuno \xE8 in fascia, i limiti dell'obiettivo e il valore da cui si parte.",when:"Cambiale se l'antigelo ti sembra troppo basso o se vuoi evitare obiettivi troppo alti o troppo bassi dai pulsanti + e \u2212."},antigelo:{title:"Temperatura antigelo",what:"La temperatura a cui il termostato si porta fuori dal programma, a timer finito e a casa vuota.",when:"Protegge tubi e muri dal gelo senza scaldare la casa.",suggested:"5 \xB0C. Sali a 7-8 \xB0C se hai muri o tubi esposti."},min_target:{title:"Obiettivo minimo",what:"Il valore pi\xF9 basso che puoi scegliere con \u2212 o nel timer.",when:"Evita di scendere per sbaglio sotto una temperatura che non vuoi.",suggested:"10 \xB0C."},max_target:{title:"Obiettivo massimo",what:"Il valore pi\xF9 alto che puoi scegliere con + o nel timer.",when:"Evita sprechi se il tablet viene toccato per sbaglio.",suggested:"23 \xB0C."},default_target:{title:"Obiettivo predefinito",what:"La temperatura usata quando passi da Spento a Manuale o avvii un timer senza sceglierne una.",when:"\xC8 il valore di comfort di tutti i giorni.",suggested:"20,5 \xB0C."},frost_keep_heat:{title:"Fuori programma resta acceso all'antigelo",what:"Acceso: fuori fascia il termostato resta in modalit\xE0 riscaldamento ma con l'obiettivo all'antigelo, cos\xEC protegge dal gelo. Spento: il termostato viene spento del tutto.",when:"Lascialo acceso se vuoi la protezione dal gelo anche d'inverno a casa vuota.",suggested:"Acceso."},block_timer:{title:"Timer",what:"Il timer scalda alla temperatura scelta per un tempo e poi torna al programma, oppure all'antigelo se il programma \xE8 spento.",when:"Per una serata fuori programma o per scaldare prima di rientrare."},timer_max_hours:{title:"Durata massima del timer",what:"Il timer non pu\xF2 durare pi\xF9 di questo. Vale anche come sicurezza: se qualcuno scalda a mano a casa vuota, dopo questo tempo il termostato torna all'antigelo.",when:"Riduci il valore se vuoi pi\xF9 sicurezza contro le dimenticanze.",suggested:"6 ore."},block_away:{title:"Casa vuota",what:"Quando nessuno \xE8 in casa il termostato va all'antigelo e il programma non lo scalda. Al rientro il programma riprende.",when:"Per non scaldare una casa vuota. Si pu\xF2 sempre scaldare a mano, anche a casa vuota."},away_setback:{title:"Abbassa a casa vuota",what:"Porta il termostato all'antigelo dopo il tempo indicato dall'uscita di tutti. Serve il sensore \xABCasa vuota\xBB tra i collegamenti.",when:"Spegnilo per il periodo in cui tieni la casa calda anche da vuota.",suggested:"Acceso."},away_minutes:{title:"Minuti di casa vuota",what:"Quanto deve restare vuota la casa prima di abbassare. Evita che un'uscita breve spenga il riscaldamento.",when:"Allungalo se esci spesso per commissioni brevi.",suggested:"30 minuti."},block_notify:{title:"Annunci vocali",what:"Il termostato annuncia a voce quello che fa: inizio e fine del timer, cambi del programma, casa vuota e rientro.",when:"Utile con Alexa. Lascia il servizio vuoto per non avere annunci."},notify_enabled:{title:"Annunci attivi",what:"Interruttore generale degli annunci.",when:"Spegnilo di notte o per gli ospiti.",suggested:"Acceso."},notify_service:{title:"Servizio di annuncio",what:"Il servizio di Home Assistant che pronuncia il messaggio, scritto come notify.nome.",when:"Con l'integrazione Alexa Media Player \xE8 notify.alexa_media."},notify_targets:{title:"Altoparlanti",what:"Quali altoparlanti pronunciano gli annunci. Se non ne scegli nessuno decide il servizio.",when:"Scegli le stanze dove vuoi sentire gli annunci."},block_boiler:{title:"Programma della caldaia",what:"Il programma settimanale della caldaia la spegne a fine fascia anche se il timer del termostato \xE8 ancora in corso. Qui scegli di sospenderlo finch\xE9 dura il timer.",when:"Serve se la caldaia ha un suo programma settimanale e usi il timer per scaldare fuori fascia."},boiler_program_pause:{title:"Sospendi il programma col timer",what:"All'avvio del timer spegne l'interruttore del programma settimanale della caldaia; a fine timer, o se lo annulli, lo riaccende. Lo riaccende solo se l'ha spento lui: se era gi\xE0 spento a mano non lo tocca.",when:"Accendilo se la caldaia si spegne a fine fascia con il timer ancora in corso.",suggested:"Acceso, se la caldaia ha un programma settimanale."},boiler_program_switch:{title:"Interruttore del programma",what:"L'interruttore (switch) che accende e spegne il programma settimanale della caldaia, per esempio switch.casale_cronotermostato_settimanale.",when:"Obbligatorio se la sospensione \xE8 accesa."},boiler_climate:{title:"Caldaia da accendere",what:"La caldaia (climate) da accendere all'avvio del timer se \xE8 spenta e la stanza \xE8 sotto la temperatura del timer. Senza programma la caldaia non parte da sola.",when:"Indicala se vuoi che il timer accenda anche la caldaia spenta. Facoltativo."},boiler_stop_after_timer:{title:"A fine timer spegni la caldaia",what:"Se il timer ha acceso la caldaia (era spenta), a fine timer la spegne di nuovo. Riattivare il programma settimanale fuori fascia non la ferma, e in standby ripartirebbe da sola quando il puffer si raffredda. Una caldaia gi\xE0 accesa prima del timer non viene mai spenta.",when:"Lascialo acceso, a meno che un timer lungo possa finire dentro una fascia del programma: l\xEC la caldaia resterebbe spenta fino alla fascia successiva.",suggested:"Acceso."},block_puffer:{title:"Pompa dei termosifoni",what:"Quando il termostato chiama, la pompa dei termosifoni parte. Pu\xF2 fermarla solo la centralina del locale caldaia: col puffer freddo (se \xABAspetta il puffer caldo\xBB \xE8 acceso) e mentre la caldaia scalda l'acqua calda sanitaria. Qui si vede che cosa fa adesso; le sue impostazioni stanno in Preferenze impianto \u203A Pompa dei termosifoni.",when:"Indicando l'interruttore \xABPompa bloccata\xBB della centralina, la scheda mostra \xABAttende il puffer\xBB invece di \xABSta scaldando\xBB quando il termostato chiama ma la pompa \xE8 ferma."},central_wait:{title:"La centralina attende il puffer caldo",what:"Acceso: la centralina tiene ferma la pompa dei radiatori finch\xE9 il puffer \xE8 sotto la soglia \xABblocco\xBB e la libera sopra \xABlibera\xBB. Spento: la pompa parte appena il termostato chiama, a qualunque temperatura del puffer; resta ferma solo mentre la caldaia fa l'acqua calda. \xC8 un interruttore della centralina: vale subito, senza \xABSalva\xBB.",when:"Spegnilo per provare se, partendo subito, i termosifoni salgono pi\xF9 piano ma la temperatura di ritorno oscilla meno."},pump_block_entity:{title:"Pompa bloccata da un altro dispositivo",what:"Un interruttore o un sensore che \xE8 acceso quando qualcun altro tiene ferma la pompa dei radiatori, per esempio \xABPompa bloccata\xBB della centralina del locale caldaia. Serve solo per l'avviso: quando il termostato chiede calore ma la pompa \xE8 bloccata, la scheda mostra \xABAttende il puffer\xBB invece di \xABSta scaldando\xBB. Il termostato non viene toccato.",when:"Indicalo se una centralina blocca la pompa col puffer freddo. Facoltativo. Le preferenze mostrano le soglie della centralina (sola lettura)."},block_links:{title:"Collegamenti",what:"Le entit\xE0 di Home Assistant che il termostato usa: il termostato da comandare, un sensore di temperatura e gli indicatori di casa vuota e ospiti.",when:"Di solito si impostano una volta sola."},climate:{title:"Termostato",what:"Il termostato che viene comandato (climate). \xC8 l'unico collegamento obbligatorio.",when:"Cambialo solo se sostituisci il termostato."},temperature_sensor:{title:"Sensore di temperatura",what:"Un sensore ambiente da mostrare al posto di quello del termostato. Da solo cambia solo la temperatura mostrata: per far partire e fermare il riscaldamento con questo sensore accendi \xABIl riscaldamento segue questo sensore\xBB.",when:"Utile se hai una sonda pi\xF9 precisa in un'altra stanza, o la mediana di pi\xF9 stanze. Facoltativo."},room_sensor_control:{title:"Il riscaldamento segue questo sensore",what:"Acceso: il riscaldamento parte appena il sensore \xE8 sotto l'obiettivo (programma, timer, scheda o tasti del termostato appena cambiati) e si ferma quando lo raggiunge; da quel momento, per ripartire, il sensore deve scendere sotto l'obiettivo della soglia scelta qui sotto (all'inizio 0,3 \xB0C) e restarci per qualche minuto. Il termostato decide sempre con la sua sonda, quindi per farlo scaldare gli viene scritto un obiettivo 3 \xB0C sopra quello che misura lui, e per fermarlo 1 \xB0C sotto: sul display del termostato vedrai questi valori, non il tuo obiettivo, che resta sulla scheda. Un obiettivo cambiato dai tasti del termostato viene preso come nuovo obiettivo. Se il sensore non risponde il termostato torna a regolare con la sua sonda; se Home Assistant \xE8 fermo resta sull'ultimo valore ricevuto.",when:"Accendilo se la sonda del termostato non rappresenta la casa (corridoio, parete fredda) o se la sua banda morta fa partire i termosifoni troppo tardi.",suggested:"Spento finch\xE9 non hai un sensore affidabile."},room_hysteresis:{title:"Riparte quando la stanza scende di",what:"Di quanti gradi deve scendere il sensore sotto l'obiettivo, DOPO che il riscaldamento ha raggiunto l'obiettivo e si \xE8 fermato, perch\xE9 possa ripartire. Non conta alla prima partenza: con un obiettivo nuovo il riscaldamento parte subito, anche se la casa \xE8 di poco sotto. Pi\xF9 \xE8 alto, meno ripartenze fai (e meno accensioni della caldaia).",when:"Alzalo se il riscaldamento si accende e spegne troppo spesso, soprattutto con la caldaia a pellet che rende meglio con accensioni lunghe.",suggested:"Da 0,5 a 1 \xB0C."},room_confirm_minutes:{title:"Conferma prima di ripartire",what:"Per quanti minuti il sensore deve restare sotto la soglia di ripartenza prima di far partire il riscaldamento. Un picco di pochi secondi (per esempio quando Home Assistant si riavvia e i sensori tornano uno alla volta) non fa partire niente. Se la stanza \xE8 molto sotto la soglia (un grado pi\xF9 gi\xF9, e almeno 1,5 \xB0C sotto l'obiettivo) parte subito; con un obiettivo appena cambiato (programma, timer, scheda) non c'\xE8 nessuna attesa. Nei primi 3 minuti dopo l'avvio di Home Assistant una nuova richiesta non parte comunque.",when:"Metti 0 per ripartire subito, come prima.",suggested:"5 minuti."},block_rooms:{title:"Stanze",what:"Le stanze di cui il termostato a muro fa la media per decidere quando scaldare. Il pannello legge i sensori da solo, direttamente da Zigbee2MQTT (MQTT), anche senza Home Assistant; l'elenco lo tiene in memoria. Il peso dice quanto conta una stanza: 0 la mostra ma non la conta (per esempio un bagno). Un sensore che tace da pi\xF9 di 3 ore non conta. A ogni stanza si possono collegare la sua finestra e la presa di una stufetta: mentre sono aperte o accese la stanza non conta.",when:"Mettici le stanze dove stai di pi\xF9. Per i sensori Zigbee2MQTT l'argomento MQTT lo trova la scheda; per un altro sensore che pubblica su MQTT (per esempio uno Shelly con lo stato su MQTT acceso) scrivilo a mano nella stanza.",suggested:"Le stanze abitate con peso 1, con la loro finestra. Un bagno con peso 0, oppure con peso 1 se colleghi la presa della stufetta."},rooms_calc:{title:"Come calcola la temperatura della casa",what:"Mediana: mette in fila le stanze dalla pi\xF9 fredda alla pi\xF9 calda e prende quella di mezzo (con un numero pari, la media delle due centrali); il peso conta come se la stanza ci fosse pi\xF9 volte. Senza estremi: con almeno 4 sensori validi toglie la pi\xF9 calda e la pi\xF9 fredda e fa la media delle altre. Media: conta tutte.",when:"La mediana e la media senza estremi non si fanno spostare da una stanza sola molto calda o molto fredda. Con la mediana le stanze fredde pesano meno: se la zona notte resta indietro, prova \xABSenza estremi\xBB.",suggested:"Mediana o senza estremi."},room_window:{title:"Finestra della stanza",what:"Il sensore di apertura della finestra (Zigbee2MQTT). Mentre \xE8 aperta la stanza esce dal calcolo; dopo la chiusura resta fuori almeno 10 minuti e finch\xE9 la sua temperatura torna entro 0,3 \xB0C da quella di prima, al massimo 60 minuti. Il pannello legge il sensore da solo, anche senza Home Assistant; se il sensore tace da pi\xF9 di 3 ore la finestra vale come chiusa.",when:"In ogni stanza che ha il sensore: arieggiare una stanza non fa partire il riscaldamento di tutta la casa."},room_plug:{title:"Presa con la stufetta",what:"Il sensore di potenza della presa Shelly a cui \xE8 collegata una stufetta. Mentre la potenza supera la soglia la stanza esce dal calcolo; dopo lo spegnimento resta fuori almeno 10 minuti e finch\xE9 la sua temperatura torna entro 0,3 \xB0C da quella di prima, al massimo 60 minuti. Il pannello legge la potenza direttamente dallo Shelly, ogni 15 secondi.",when:"In un bagno con la stufetta: scalda solo quella stanza e farebbe credere che la casa \xE8 calda. La soglia separa la stufetta dagli altri apparecchi (il phon sta di solito sotto 950 W).",suggested:"950 W."},block_floor:{title:"Temperature minime",what:"Fuori dalle fasce del programma il termostato \xE8 a riposo e la casa si raffredda da sola. Con le minime accese, se il sensore delle stanze scende sotto la minima (di giorno o di notte) il riscaldamento parte e scalda fino a minima pi\xF9 isteresi, poi torna a riposo. Non cambia il programma: la scheda resta \xABspento\xBB o \xABprogramma\xBB. Non vale a casa vuota (l\xEC resta l'antigelo) n\xE9 col timer.",when:"In una casa con muri spessi, che si raffredda piano: tiene un limite in basso senza tenere acceso il riscaldamento tutto il giorno. Serve il sensore di temperatura nei collegamenti, con \xABIl riscaldamento segue questo sensore\xBB acceso.",suggested:"Giorno 17 \xB0C, notte 16 \xB0C, isteresi 1 \xB0C."},floor_enabled:{title:"Non scendere sotto una minima",what:"Accende le temperature minime: fuori fascia, la casa sotto la minima fa partire il riscaldamento fino a minima pi\xF9 isteresi.",when:"Spegnilo in mezza stagione o in estate, se non vuoi che il riscaldamento parta da solo nelle notti fresche."},floor_day:{title:"Minima di giorno",what:"Sotto questa temperatura del sensore delle stanze, fuori dalle fasce e fuori dalle ore di notte, il riscaldamento parte.",when:"Mettila un po' sotto dove la casa arriva da sola nelle giornate fredde: cos\xEC scatta di rado e solo quando serve davvero.",suggested:"17 \xB0C (16,5 \xB0C se di giorno \xE8 accesa anche la stufa)."},floor_night:{title:"Minima di notte",what:"Come la minima di giorno, ma nelle ore di notte scelte qui sotto.",when:"Di notte la casa pu\xF2 stare pi\xF9 fresca; una minima bassa evita che di mattina si parta da troppo lontano nelle notti di gelo.",suggested:"16 \xB0C."},floor_night_window:{title:"Ore di notte",what:"Dall'ora di inizio all'ora di fine vale la minima di notte, nel resto della giornata quella di giorno. La notte pu\xF2 passare la mezzanotte (per esempio dalle 22:00 alle 05:00). Con inizio e fine uguali vale sempre la minima di giorno.",when:"Falle finire quando parte la prima fascia del mattino.",suggested:"Dalle 22:00 alle 05:00."},floor_hysteresis:{title:"Quando scatta, scalda fino a minima +",what:"Quando la minima fa partire il riscaldamento, lo ferma solo quando la casa \xE8 salita di questi gradi sopra la minima. Prima di partire la casa deve restare sotto la minima per i minuti di conferma (Collegamenti); se \xE8 un grado sotto parte subito.",when:"Con la caldaia a pellet un'accensione lunga rende di pi\xF9 di tanti ritocchi brevi: non scendere sotto 1 \xB0C.",suggested:"1 \xB0C."},away_entity:{title:"Casa vuota",what:"Un'entit\xE0 accesa quando nessuno \xE8 in casa (per esempio il sensore della caldaia \xABnessuno in casa\xBB).",when:"Serve all'abbassamento a casa vuota. Facoltativo."},guests_entity:{title:"Ospiti",what:"Un'entit\xE0 accesa quando ci sono ospiti: con gli ospiti la casa non \xE8 considerata vuota.",when:"Per chi non ha un telefono tracciato. Facoltativo."}};var at={antigelo:{key:"antigelo",label:"Temperatura antigelo",unit:"\xB0C",min:5,max:15,step:.5},min_target:{key:"min_target",label:"Obiettivo minimo",unit:"\xB0C",min:5,max:35,step:.5},max_target:{key:"max_target",label:"Obiettivo massimo",unit:"\xB0C",min:5,max:35,step:.5},default_target:{key:"default_target",label:"Obiettivo predefinito",unit:"\xB0C",min:5,max:35,step:.5},timer_max_hours:{key:"timer_max_hours",label:"Durata massima del timer",unit:"h",min:1,max:24,step:1},away_minutes:{key:"away_minutes",label:"Minuti di casa vuota prima di abbassare",unit:"min",min:0,max:1440,step:5},room_hysteresis:{key:"room_hysteresis",label:"Riparte quando la stanza scende di",unit:"\xB0C",min:.1,max:3,step:.1},room_confirm_minutes:{key:"room_confirm_minutes",label:"Conferma prima di ripartire",unit:"min",min:0,max:30,step:1},floor_day:{key:"floor_day",label:"Minima di giorno",unit:"\xB0C",min:5,max:25,step:.5},floor_night:{key:"floor_night",label:"Minima di notte",unit:"\xB0C",min:5,max:25,step:.5},floor_hysteresis:{key:"floor_hysteresis",label:"Quando scatta, scalda fino a minima +",unit:"\xB0C",min:.3,max:3,step:.1}},it=[{id:"temperature",icon:"mdi:thermometer",title:"Temperature",helpId:"block_temperature"},{id:"rooms",icon:"mdi:home-thermometer-outline",title:"Stanze",helpId:"block_rooms"},{id:"floor",icon:"mdi:thermometer-low",title:"Temperature minime",helpId:"block_floor"},{id:"timer",icon:"mdi:timer-outline",title:"Timer",helpId:"block_timer"},{id:"away",icon:"mdi:home-off",title:"Casa vuota",helpId:"block_away"},{id:"notify",icon:"mdi:bullhorn-outline",title:"Annunci vocali",helpId:"block_notify"},{id:"boiler",icon:"mdi:fireplace",title:"Programma della caldaia",helpId:"block_boiler"},{id:"puffer",icon:"mdi:pump",title:"Pompa dei termosifoni",helpId:"block_puffer"},{id:"links",icon:"mdi:link-variant",title:"Collegamenti",helpId:"block_links"}],T=class extends N{constructor(){super(...arguments);this._open="temperature";this._help=null;this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&(this._help?this._help=null:this._close())}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._s={...this.info.settings,notify_targets:[...this.info.settings.notify_targets]},this._src={climate:this.info.sources.climate??"",temperature_sensor:this.info.sources.temperature_sensor??"",away_entity:this.info.sources.away_entity??"",guests_entity:this.info.sources.guests_entity??""}}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_set(e,t){this._s={...this._s,[e]:t}}_step(e,t){this._set(e.key,D(this._s[e.key]+t*e.step,e.min,e.max,e.step))}_typed(e,t){let a=t.target.value.replace(",","."),o=Number(a);if(a.trim()===""||!Number.isFinite(o)){t.target.value=String(this._s[e.key]).replace(".",",");return}this._set(e.key,D(o,e.min,e.max,e.step))}_toggleTarget(e){let t=this._s.notify_targets;this._set("notify_targets",t.includes(e)?t.filter(a=>a!==e):[...t,e])}async _save(){let e=ne(this._s);if(e.length){this._error=e[0];return}if(!this._src.climate){this._error="Il termostato \xE8 obbligatorio.";return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/update",entry_id:this.info.entry_id,settings:this._s,sources:this._src}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Impossibile salvare: ${t instanceof Error?t.message:t?.message??String(t)}`}finally{this._busy=!1}}_helpBtn(e){return s`<button class="i" aria-label="Spiegazione: ${se[e]?.title??e}" @click=${t=>{t.stopPropagation(),this._help=e}}>i</button>`}_numRow(e){let t=at[e];return s`
      <div class="row">
        <div class="t"><span class="lab">${t.label}</span>${this._helpBtn(e)}</div>
        <div class="num">
          <button class="st" aria-label="Diminuisci" @click=${()=>this._step(t,-1)}>−</button>
          <input type="text" inputmode="decimal" .value=${String(this._s[e]).replace(".",",")} aria-label=${t.label} @change=${a=>this._typed(t,a)} />
          <span class="unit">${t.unit}</span>
          <button class="st" aria-label="Aumenta" @click=${()=>this._step(t,1)}>+</button>
        </div>
      </div>`}_boolRow(e,t){let a=this._s[e];return s`
      <div class="row">
        <div class="t"><span class="lab">${t}</span>${this._helpBtn(e)}</div>
        <button class=${a?"sw on":"sw"} role="switch" aria-checked=${a?"true":"false"} aria-label=${t} @click=${()=>this._set(e,!a)}><span class="knob"></span></button>
      </div>`}_timeRow(e,t){return s`
      <div class="row">
        <div class="t"><span class="lab">${t}</span>${this._helpBtn("floor_night_window")}</div>
        <input class="tm" type="time" .value=${this._s[e]} aria-label=${t} @change=${a=>{let o=a.target.value;o&&this._set(e,o)}} />
      </div>`}_entityRow(e,t,a,o){let r=Object.keys(this.hass.states).filter(l=>a.includes(l.split(".")[0]));return s`
      <div class="row col">
        <div class="t"><span class="lab">${t}</span> <span class="opt">${o?"obbligatorio":"facoltativo"}</span>${this._helpBtn(e)}</div>
        <input class="txt" list=${`dl-${e}`} .value=${this._src[e]} placeholder=${a.join(" / ")+".nome"} @change=${l=>{this._src={...this._src,[e]:l.target.value.trim()}}} />
        <datalist id=${`dl-${e}`}>${r.map(l=>s`<option value=${l}></option>`)}</datalist>
        ${this._src[e]&&!this.hass.states[this._src[e]]?s`<div class="warn">Entità non trovata in Home Assistant.</div>`:u}
      </div>`}_boilerRow(e,t,a,o,r="serve se la sospensione \xE8 accesa"){let l=Object.keys(this.hass.states).filter(d=>d.startsWith(`${a}.`)),p=this._s[e];return s`
      <div class="row col">
        <div class="t"><span class="lab">${t}</span> <span class="opt">${o?r:"facoltativo"}</span>${this._helpBtn(e)}</div>
        <input class="txt" list=${`dl-${e}`} .value=${p} placeholder=${`${a}.nome`} @change=${d=>this._set(e,d.target.value.trim())} />
        <datalist id=${`dl-${e}`}>${l.map(d=>s`<option value=${d}></option>`)}</datalist>
        ${p&&!this.hass.states[p]?s`<div class="warn">Entità non trovata in Home Assistant.</div>`:u}
      </div>`}_summary(e){let t=this._s;switch(e){case"rooms":{let a=(t.rooms??[]).length,o=this.info.panel?.rooms_temp;return a===0?"Nessuna stanza: il pannello usa la casa da Home Assistant":`${a} ${a===1?"stanza":"stanze"}${o!=null?` \xB7 casa ${h(o)} \xB0C`:""}${` \xB7 ${Ae(t.rooms_calc)}`}`}case"temperature":return`Antigelo ${h(t.antigelo)} \xB0C \xB7 da ${h(t.min_target)} a ${h(t.max_target)} \xB0C`;case"floor":return t.floor_enabled?`Giorno ${h(t.floor_day)} \xB0C \xB7 notte ${h(t.floor_night)} \xB0C (${t.floor_night_start}\u2013${t.floor_night_end})`:"Spente: fuori fascia resta l'antigelo";case"timer":return`Al massimo ${t.timer_max_hours} h`;case"away":return t.away_setback?`Abbassa dopo ${t.away_minutes} min`:"Disattivato";case"notify":return!t.notify_enabled||!t.notify_service?"Nessun annuncio":t.notify_targets.length?`${t.notify_targets.length} altoparlanti`:t.notify_service;case"boiler":return t.boiler_program_pause?"Sospeso durante il timer":"Non gestito";case"puffer":{let a=re(this.hass.states,t.pump_block_entity);if(!a)return"Non gestito";let o=a;return o.restartWait?"Dalla centralina: aspetta solo alla ripartenza della caldaia":o.waitOn?o.below===null?"Gestito da un altro dispositivo":`Dalla centralina: sotto ${h(o.below)} \xB0C`:"Dalla centralina: parte subito"}default:return this.info.panel?"Termostato a muro":t.room_sensor_control&&this._src.temperature_sensor?"Regola il sensore di temperatura":"Termostato e sensori"}}_rooms(){return this._s.rooms??[]}_setRoom(e,t){let a=this._rooms().map((o,r)=>r===e?{...o,...t}:o);this._s={...this._s,rooms:a}}_roomWindow(e,t,a){let o=e.window?this.hass.states[e.window]:void 0,r=!!e.window&&a?.window===e.window&&a?.window_topic===null;return s`
      <div class="rf">
        <div class="t"><span class="lab">Finestra</span>${e.window?o&&!r?s`<span class="opt">adesso ${o.state==="on"?"aperta":o.state==="off"?"chiusa":"sconosciuta"}</span>`:u:u}${this._helpBtn("room_window")}</div>
        <input class="txt" list="dl-windows" .value=${e.window??""} placeholder="binary_sensor.finestra" aria-label="Sensore della finestra" @change=${l=>this._setRoom(t,{window:l.target.value.trim()||void 0})} />
        ${e.window?o?r?s`<span class="warn">Non è un sensore di apertura Zigbee2MQTT: il pannello non lo può leggere.</span>`:u:s`<span class="warn">Sensore non trovato.</span>`:u}
      </div>`}_roomPlug(e,t,a){let o=e.plug?this.hass.states[e.plug]:void 0,r=!!e.plug&&a?.plug===e.plug&&a?.plug_url===null,l=e.plug_watts??950,p=d=>this._setRoom(t,{plug_watts:Math.min(5e3,Math.max(50,Math.round(d/10)*10))});return s`
      <div class="rf">
        <div class="t"><span class="lab">Presa della stufetta</span>${this._helpBtn("room_plug")}</div>
        <input class="txt" list="dl-plugs" .value=${e.plug??""} placeholder="sensor.presa_power" aria-label="Sensore di potenza della presa" @change=${d=>{let v=d.target.value.trim()||void 0;this._setRoom(t,{plug:v,plug_watts:v?l:void 0})}} />
        ${e.plug?s`
          <div class="rl">
            <span class="opt rs rk">${o?r?s`<span class="warn">Il pannello legge solo la potenza di uno Shelly (se è di prima generazione, solo del primo canale).</span>`:s`Adesso ${o.state} W · accesa sopra`:s`<span class="warn">Sensore non trovato.</span>`}</span>
            <div class="num">
              <button class="st" aria-label="Abbassa la soglia" @click=${()=>p(l-50)}>−</button>
              <input type="text" inputmode="numeric" .value=${String(l)} aria-label="Soglia in watt" @change=${d=>{let v=d.target,c=Ee(v.value);v.value=String(c??l),c!==null&&p(c)}} />
              <button class="st" aria-label="Alza la soglia" @click=${()=>p(l+50)}>+</button>
              <span class="unit">W</span>
            </div>
          </div>`:u}
      </div>`}_roomsBody(){let e=this._rooms(),t=this._s.rooms_calc??"estremi",a=new Map((this.info.rooms??[]).filter(c=>!c.manual).map(c=>[c.entity,c.topic])),o=Object.keys(this.hass.states).filter(c=>c.startsWith("sensor.")&&this.hass.states[c].attributes.device_class==="temperature"),r=new Map((this.info.rooms??[]).map(c=>[c.entity,c])),l=Object.keys(this.hass.states),p=l.filter(c=>c.startsWith("binary_sensor.")&&["window","door","opening"].includes(String(this.hass.states[c].attributes.device_class??""))),d=l.filter(c=>c.startsWith("sensor.")&&this.hass.states[c].attributes.device_class==="power"),v=[["giorno","Giorno"],["notte","Notte"],["bagno","Bagno"],["altro","Altro"]];return s`
      ${this.info.panel?.rooms?s`<div class="note">Adesso: ${this.info.panel.rooms}</div>`:u}
      ${this.info.panel&&this.info.panel.rooms_modes===!1?s`<div class="warn">Il termostato a muro ha un firmware precedente: finestre e stufetta non valgono, e la mediana diventa «senza estremi».</div>`:u}
      <div class="row col">
        <div class="t"><span class="lab">Temperatura della casa</span>${this._helpBtn("rooms_calc")}</div>
        <div class="chips" role="radiogroup" aria-label="Come calcola la temperatura della casa">
          ${oe.map(([c,_])=>s`<button class=${t===c?"chip on":"chip"} role="radio" aria-checked=${t===c?"true":"false"} @click=${()=>this._s={...this._s,rooms_calc:c}}>${_}</button>`)}
        </div>
        <div class="opt rs">${oe.find(([c])=>c===t)[2]}</div>
      </div>
      ${e.map((c,_)=>{let w=a.get(c.entity),$=this.hass.states[c.entity]?.state;return s`
          <div class="room">
            <div class="rl">
              <input class="txt rn" .value=${c.name} placeholder="Nome (es. Cucina)" aria-label="Nome della stanza" @change=${x=>this._setRoom(_,{name:x.target.value.trim()})} />
              <button class="x rx" aria-label="Togli la stanza" @click=${()=>this._s={...this._s,rooms:e.filter((x,y)=>y!==_)}}>✕</button>
            </div>
            <input class="txt" list="dl-rooms" .value=${c.entity} placeholder="sensor.nome" aria-label="Sensore della stanza" @change=${x=>this._setRoom(_,{entity:x.target.value.trim()})} />
            <div class="rl">
              <select class="txt rk" aria-label="Tipo di stanza" @change=${x=>{let y=x.target.value;this._setRoom(_,y==="bagno"&&c.kind!=="bagno"?{kind:y,weight:0}:{kind:y})}}>
                ${v.map(([x,y])=>s`<option value=${x} ?selected=${c.kind===x}>${y}</option>`)}
              </select>
              <div class="num">
                <span class="unit">peso</span>
                <button class="st" aria-label="Diminuisci il peso" @click=${()=>this._setRoom(_,{weight:Math.max(0,c.weight-.5)})}>−</button>
                <input type="text" inputmode="decimal" .value=${String(c.weight).replace(".",",")} aria-label="Peso" @change=${x=>{let y=Number(x.target.value.replace(",","."));Number.isFinite(y)&&this._setRoom(_,{weight:Math.min(10,Math.max(0,Math.round(y*2)/2))})}} />
                <button class="st" aria-label="Aumenta il peso" @click=${()=>this._setRoom(_,{weight:Math.min(10,c.weight+.5)})}>+</button>
              </div>
            </div>
            ${w===null||c.topic?s`<input class="txt" .value=${c.topic??""} placeholder="argomento MQTT, es. shelly-bagno-verde/status/temperature:100" aria-label="Argomento MQTT del sensore" @change=${x=>this._setRoom(_,{topic:x.target.value.trim()||void 0})} />`:u}
            <div class="opt rs">${c.entity?this.hass.states[c.entity]?c.topic?s`${$??"\u2013"} °C · ${c.topic} (scritto a mano)`:w===null?s`<span class="warn">Non è un sensore Zigbee2MQTT: scrivi sopra l'argomento MQTT su cui pubblica la temperatura (uno Shelly: prefisso/status/temperature:100, con lo stato su MQTT acceso).</span>`:s`${$??"\u2013"} °C${w?` \xB7 ${w}`:""}`:s`<span class="warn">Sensore non trovato.</span>`:""}</div>
            ${c.window===void 0?u:this._roomWindow(c,_,r.get(c.entity))}
            ${c.plug===void 0?u:this._roomPlug(c,_,r.get(c.entity))}
            ${c.window===void 0||c.plug===void 0?s`<div class="rl">
              ${c.window===void 0?s`<button class="chip" @click=${()=>this._setRoom(_,{window:""})}>+ Finestra</button>`:u}
              ${c.plug===void 0?s`<button class="chip" @click=${()=>this._setRoom(_,{plug:"",plug_watts:950})}>+ Stufetta</button>`:u}
            </div>`:u}
          </div>`})}
      <datalist id="dl-rooms">${o.map(c=>s`<option value=${c}>${String(this.hass.states[c].attributes.friendly_name??"")}</option>`)}</datalist>
      <datalist id="dl-windows">${p.map(c=>s`<option value=${c}>${String(this.hass.states[c].attributes.friendly_name??"")}</option>`)}</datalist>
      <datalist id="dl-plugs">${d.map(c=>s`<option value=${c}>${String(this.hass.states[c].attributes.friendly_name??"")}</option>`)}</datalist>
      ${e.length<10?s`<button class="btn add" @click=${()=>this._s={...this._s,rooms:[...e,{name:"",entity:"",weight:1,kind:"giorno"}]}}>+ Aggiungi stanza</button>`:u}
      <div class="note">Il pannello fa il calcolo da solo, leggendo i sensori da MQTT. Tra parentesi le stanze che adesso non contano. Se più di metà delle stanze sono fuori insieme tiene l'ultima temperatura buona, al massimo per 3 ore. Se i sensori che rispondono sono troppo pochi usa la temperatura della casa da Home Assistant, e se manca anche quella la sua sonda.</div>`}_blockBody(e){switch(e){case"rooms":return this._roomsBody();case"temperature":return s`${this._numRow("antigelo")}${this._numRow("min_target")}${this._numRow("max_target")}${this._numRow("default_target")}${this.info.panel?u:this._boolRow("frost_keep_heat","Fuori programma resta acceso all'antigelo")}`;case"floor":{let t=!!this.info.panel||!!this._src.temperature_sensor&&this._s.room_sensor_control;return s`${this._boolRow("floor_enabled","Non scendere sotto una minima")}${this._s.floor_enabled?s`${this._numRow("floor_day")}${this._numRow("floor_night")}${this._timeRow("floor_night_start","La notte comincia alle")}${this._timeRow("floor_night_end","La notte finisce alle")}${this._numRow("floor_hysteresis")}
            <div class="note">Se la casa scende sotto ${h(this._s.floor_day)} °C di giorno o ${h(this._s.floor_night)} °C di notte, scalda fino a ${h(this._s.floor_day+this._s.floor_hysteresis)} °C di giorno o ${h(this._s.floor_night+this._s.floor_hysteresis)} °C di notte, poi torna a riposo. Vale solo fuori dalle fasce, mai a casa vuota né col timer.</div>
            ${t?u:s`<div class="warn">Serve il sensore di temperatura nei collegamenti, con «Il riscaldamento segue questo sensore» acceso.</div>`}`:u}`}case"timer":return s`${this._numRow("timer_max_hours")}`;case"away":return s`${this._boolRow("away_setback","Abbassa a casa vuota")}${this._numRow("away_minutes")}${this._src.away_entity?u:s`<div class="warn">Indica il sensore «Casa vuota» tra i collegamenti perché funzioni.</div>`}`;case"notify":{let t=Object.values(this.hass.states).filter(a=>a.entity_id.startsWith("media_player."));return s`
          ${this._boolRow("notify_enabled","Annunci attivi")}
          <div class="row col">
            <div class="t"><span class="lab">Servizio di annuncio</span>${this._helpBtn("notify_service")}</div>
            <input class="txt" .value=${this._s.notify_service} placeholder="notify.alexa_media" @change=${a=>this._set("notify_service",a.target.value.trim())} />
          </div>
          <div class="row col">
            <div class="t"><span class="lab">Altoparlanti</span>${this._helpBtn("notify_targets")}</div>
            <div class="chips">
              ${t.length===0?s`<span class="opt">Nessun media player trovato.</span>`:u}
              ${t.map(a=>s`<button class=${this._s.notify_targets.includes(a.entity_id)?"chip on":"chip"} aria-pressed=${this._s.notify_targets.includes(a.entity_id)?"true":"false"} @click=${()=>this._toggleTarget(a.entity_id)}>${String(a.attributes.friendly_name??a.entity_id)}</button>`)}
            </div>
          </div>`}case"boiler":return s`${this._boolRow("boiler_program_pause","Sospendi il programma col timer")}${this._boilerRow("boiler_program_switch","Interruttore del programma","switch",!0)}${this._boilerRow("boiler_climate","Caldaia da accendere","climate",!1)}${this._boolRow("boiler_stop_after_timer","A fine timer spegni la caldaia")}`;case"puffer":{let a=re(this.hass.states,this._s.pump_block_entity);return s`${a?s`<div class="note">${Te(a)}${a.origin&&a.waitOn&&!a.restartWait?s`<div class="orig">${a.origin}</div>`:u}<div class="orig">Si cambia in Preferenze impianto › Pompa dei termosifoni.</div></div>`:s`<div class="note">Nessun blocco: la pompa dei radiatori segue il termostato.</div>`}
          ${this._boilerRow("pump_block_entity","Pompa bloccata da un altro dispositivo","switch",!1)}`}default:return this.info.panel?s`${this._entityRow("climate","Termostato",["climate"],!0)}
            <div class="note">È il termostato a muro: il programma e la regolazione stanno nel pannello, che va anche senza Home Assistant. Isteresi, conferma, antigelo e minime scelti qui vengono copiati nel pannello.</div>
            ${this._numRow("room_hysteresis")}${this._numRow("room_confirm_minutes")}${this._entityRow("away_entity","Casa vuota",["binary_sensor","input_boolean"],!1)}${this._entityRow("guests_entity","Ospiti in casa",["binary_sensor","input_boolean"],!1)}`:s`${this._entityRow("climate","Termostato",["climate"],!0)}${this._entityRow("temperature_sensor","Sensore di temperatura",["sensor"],!1)}${this._src.temperature_sensor?this._boolRow("room_sensor_control","Il riscaldamento segue questo sensore"):u}${this._src.temperature_sensor&&this._s.room_sensor_control?s`${this._numRow("room_hysteresis")}${this._numRow("room_confirm_minutes")}`:u}${this._entityRow("away_entity","Casa vuota",["binary_sensor","input_boolean"],!1)}${this._entityRow("guests_entity","Ospiti in casa",["binary_sensor","input_boolean"],!1)}`}}_helpOverlay(){let e=this._help?se[this._help]:void 0;return e?s`
      <div class="hback" @click=${t=>t.target===t.currentTarget&&(this._help=null)}>
        <div class="hbox" role="dialog" aria-modal="true" aria-label=${e.title}>
          <div class="ht">${e.title}</div>
          <div class="hs">Cosa fa</div><p>${e.what}</p>
          <div class="hs">Quando serve</div><p>${e.when}</p>
          ${e.suggested?s`<div class="hs">Valore consigliato</div><p>${e.suggested}</p>`:u}
          <button class="btn primary" @click=${()=>this._help=null}>Ho capito</button>
        </div>
      </div>`:u}render(){if(!this.hass||!this._s)return u;let e=ne(this._s);return s`
      <div class="backdrop" @click=${t=>t.target===t.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze termostato">
          <div class="head">
            <div class="title">Preferenze del termostato</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${it.filter(t=>t.id!=="rooms"||!!this.info.panel).map(t=>{let a=this._open===t.id;return s`
                <section class="block ${a?"open":""}">
                  <div class="bh" role="button" tabindex="0" aria-expanded=${a?"true":"false"} @click=${()=>this._open=a?null:t.id} @keydown=${o=>{(o.key==="Enter"||o.key===" ")&&(this._open=a?null:t.id)}}>
                    <ha-icon icon=${t.icon}></ha-icon>
                    <div class="bt"><div class="bn">${t.title}</div><div class="bs">${this._summary(t.id)}</div></div>
                    ${this._helpBtn(t.helpId)}
                    <span class="chev">${a?"\u25BE":"\u25B8"}</span>
                  </div>
                  ${a?s`<div class="bb">${this._blockBody(t.id)}</div>`:u}
                </section>`})}
            ${e.length?s`<div class="err">${e[0]}</div>`:u}
            ${this._error?s`<div class="err">${this._error}</div>`:u}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||e.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
          ${this._helpOverlay()}
        </div>
      </div>
    `}};T.styles=[H,A`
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
      .room { display: flex; flex-direction: column; gap: 6px; padding: 10px 0; border-top: 1px solid var(--divider-color, #eee); }
      .room:first-of-type { border-top: 0; }
      .rl { display: flex; align-items: center; gap: 8px; }
      .rn { flex: 1; }
      .rk { flex: 1; min-width: 0; }
      .rx { flex: 0 0 auto; }
      .rs { margin-left: 0; }
      .rf { display: flex; flex-direction: column; gap: 4px; }
      .add { margin: 8px 0; width: 100%; }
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
    `],f([S({attribute:!1})],T.prototype,"hass",2),f([S({attribute:!1})],T.prototype,"info",2),f([b()],T.prototype,"_s",2),f([b()],T.prototype,"_src",2),f([b()],T.prototype,"_open",2),f([b()],T.prototype,"_help",2),f([b()],T.prototype,"_busy",2),f([b()],T.prototype,"_error",2);customElements.get("termostato-settings-dialog")||customElements.define("termostato-settings-dialog",T);var ce=[{hours:6,label:"6 ore"},{hours:12,label:"12 ore"},{hours:24,label:"24 ore"},{hours:48,label:"2 giorni"}];function Ne(i){return i*36e5/4}var le=7*1440;function Z(i,n=!1){let e=/^(\d{1,2}):(\d{2})$/.exec(String(i).trim());if(!e||Number(e[2])>59)return null;let t=Number(e[1])*60+Number(e[2]);return t>=0&&t<=(n?1440:1439)?t:null}function ot(i){return(i.getDay()+6)%7*1440+i.getHours()*60+i.getMinutes()}function De(i,n){if(!i||!i.enabled)return null;let e=ot(n),t=null;for(let a of i.slots){let o=Z(a.start),r=Z(a.end,!0);if(o===null||r===null||o===r)continue;let l=r>o?r-o:1440-o+r;for(let p of a.days){let d=p*1440+o;((e-d)%le+le)%le<l&&(t===null||a.temp>t)&&(t=a.temp)}}return t}function de(i,n){if(!i.floor_enabled)return null;let e=Z(i.floor_night_start),t=Z(i.floor_night_end),a=n.getHours()*60+n.getMinutes();return e!==null&&t!==null&&e!==t&&(e<t?a>=e&&a<t:a>=e||a<t)?{v:i.floor_night,kind:"notte"}:{v:i.floor_day,kind:"giorno"}}function me(i,n,e,t=6e4){let a=[],o=Math.floor(i/t)*t,r=null;for(;o<n;o+=t){let l=e(new Date(o)),p=Math.max(o,i),d=Math.min(o+t,n);if(l===null){r=null;continue}r&&Math.abs(r.v-l)<.001?r.t1=d:(r={t0:p,t1:d,v:l},a.push(r))}return a}function Fe(i,n,e){let t=[],a=[...i].sort((r,l)=>r.t-l.t),o=null;for(let r of a){let l=Math.min(Math.max(r.t,n),e);r.s==="on"&&o===null?o=l:r.s!=="on"&&o!==null&&(l>o&&t.push({t0:o,t1:l}),o=null)}return o!==null&&e>o&&t.push({t0:o,t1:e}),t}function qe(i){let n=i.filter(a=>Number.isFinite(a));if(n.length===0)return{lo:15,hi:22};let e=Math.floor((Math.min(...n)-.5)*2)/2,t=Math.ceil((Math.max(...n)+.5)*2)/2;if(t-e<3){let a=(t+e)/2;e=Math.floor((a-1.5)*2)/2,t=e+3}return{lo:e,hi:t}}function Oe(i,n,e,t=1/0){let a=e<=6?1:e<=12?2:e<=24?3:6,o=[1,2,3,4,6,12,24];for(;(n-i)/(a*36e5)>t&&a<24;)a=o[o.indexOf(a)+1]??24;let r=new Date(i);r.setMinutes(0,0,0);let l=[];for(let p=0;p<24*4&&r.getTime()<=n;p++)r.getTime()>=i&&r.getHours()%a===0&&l.push(r.getTime()),r.setHours(r.getHours()+1);return l}function pe(i,n){let e=null;for(let t of i){if(t.t>n)break;e=t.v}return e}function ue(i,n){let e=i.find(t=>n>=t.t0&&n<t.t1);return e?e.v:null}var nt=720,Be=300,rt=40,st=12,O=12,lt=34,V=8,P={temp:"#4FC3F7",prog:"#FF9800",day:"#FFD54F",night:"#9FA8DA",heat:"#EF5350"},He="home-hubcasale-termostato-grafico-ore",C=class extends N{constructor(){super(...arguments);this._hours=24;this._temp=[];this._heat=[];this._busy=!1;this._error="";this._cursor=null;this._w=640;this._now=Date.now();this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey);try{let e=Number(localStorage.getItem(He));ce.some(t=>t.hours===e)&&(this._hours=e)}catch{}this._load()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._ro?.disconnect()}firstUpdated(){let e=this.renderRoot.querySelector(".chart");!e||typeof ResizeObserver>"u"||(this._ro=new ResizeObserver(t=>{let a=Math.round(Math.min(nt,Math.max(280,t[0].contentRect.width)));Math.abs(a-this._w)>4&&(this._w=a)}),this._ro.observe(e))}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_setHours(e){this._hours=e;try{localStorage.setItem(He,String(e))}catch{}this._load()}async _load(){let e=this.info.sources.temperature_sensor,t=this.info.entities?.sta_scaldando;this._busy=!0,this._error="",this._now=Date.now();let a=[e??this.info.sources.climate,t].filter(o=>!!o);try{let r=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(this._now-this._hours*36e5).toISOString(),end_time:new Date(this._now).toISOString(),entity_ids:a,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!!e,no_attributes:!!e});if(e)this._temp=Q(r[e]);else{let l=r[this.info.sources.climate]??[];this._temp=Q(l.map(p=>({...p,s:String((p.a??p.attributes??{}).current_temperature??"")})))}this._heat=t?fe(r[t]):[]}catch(o){this._error=`Storico non disponibile: ${o instanceof Error?o.message:String(o)}`,this._temp=[],this._heat=[]}finally{this._busy=!1}}_pointer(e,t,a,o,r){let p=e.currentTarget.getBoundingClientRect(),d=(e.clientX-p.left)/p.width*this._w;if(d<t||d>a){this._cursor=null;return}this._cursor=o+(d-t)/(a-t)*(r-o)}_chart(){let e=this.info.settings,t=this._now,a=t-this._hours*36e5,o=t+Ne(this._hours),r=me(a,o,m=>De(this.info.schedule,m)),l=me(a,o,m=>de(e,m)?.v??null),p=m=>de(e,new Date(m))?.kind,d=l.filter(m=>p(m.t0)==="giorno"),v=l.filter(m=>p(m.t0)==="notte"),c=Fe(this._heat,a,t),_=[...this._temp.filter(m=>m.t>=a-36e5).map(m=>m.v),...r.map(m=>m.v),...l.map(m=>m.v)],{lo:w,hi:$}=qe(_),x=rt,y=this._w,M=y-st,z=Be-lt,g=m=>x+(m-a)/(o-a)*(M-x),E=m=>z-V-4-(m-w)/($-w)*(z-V-4-O),J=m=>m.map(U=>`M${g(U.t0).toFixed(1)},${E(U.v).toFixed(1)}H${g(U.t1).toFixed(1)}`).join(""),G=this._temp.filter(m=>m.t<=t),he=pe(G,a),We=G.filter(m=>m.t>a),je=[...he!==null?[{t:a,v:he}]:[],...We,...G.length?[{t,v:G[G.length-1].v}]:[]].map((m,U)=>`${U?"L":"M"}${g(m.t).toFixed(1)},${E(m.v).toFixed(1)}`).join(""),ge=[],Ge=$-w>6?2:1;for(let m=Math.ceil(w);m<=$;m+=Ge)ge.push(m);let Ue=Oe(a,o,this._hours,Math.max(3,Math.floor((M-x)/46))),Qe=m=>new Date(m).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}),Ye=m=>new Date(m).toLocaleDateString("it-IT",{weekday:"short"}),k=this._cursor,R=k===null?null:{t:k<=t?pe(G,k):null,p:ue(r,k),f:ue(l,k),k:p(k??0),h:c.some(m=>k>=m.t0&&k<m.t1)};return s`
      <svg viewBox="0 0 ${y} ${Be}" role="img" aria-label="Grafico della temperatura della casa"
        @pointermove=${m=>this._pointer(m,x,M,a,o)} @pointerdown=${m=>this._pointer(m,x,M,a,o)}
        @pointerleave=${()=>this._cursor=null}>
        <rect class="future" x=${g(t)} y=${O} width=${M-g(t)} height=${z-O} />
        ${ge.map(m=>K`<line class="grid" x1=${x} x2=${M} y1=${E(m)} y2=${E(m)} /><text class="ax" x=${x-6} y=${E(m)+4} text-anchor="end">${m}°</text>`)}
        ${Ue.map(m=>K`<line class="vgrid" x1=${g(m)} x2=${g(m)} y1=${O} y2=${z} />
          <text class="ax" x=${g(m)} y=${z+14} text-anchor="middle">${Qe(m)}</text>
          ${new Date(m).getHours()===0?K`<text class="ax day" x=${g(m)} y=${z+27} text-anchor="middle">${Ye(m)}</text>`:u}`)}
        ${c.map(m=>K`<rect class="heat" x=${g(m.t0)} y=${O} width=${Math.max(1,g(m.t1)-g(m.t0))} height=${z-O-V-2} />
          <rect x=${g(m.t0)} y=${z-V} width=${Math.max(1,g(m.t1)-g(m.t0))} height=${V} rx="2" fill=${P.heat} />`)}
        <path class="set" d=${J(v)} stroke=${P.night} stroke-dasharray="6 4" />
        <path class="set" d=${J(d)} stroke=${P.day} stroke-dasharray="6 4" />
        <path class="set prog" d=${J(r)} stroke=${P.prog} />
        <path class="temp" d=${je} stroke=${P.temp} />
        <line class="now" x1=${g(t)} x2=${g(t)} y1=${O} y2=${z} />
        <text class="ax now-l" x=${g(t)+4} y=${O+10}>adesso</text>
        ${k!==null?K`<line class="cursor" x1=${g(k)} x2=${g(k)} y1=${O} y2=${z} />
          ${R?.t!=null?K`<circle cx=${g(k)} cy=${E(R.t)} r="4" fill=${P.temp} />`:u}`:u}
      </svg>
      <div class="readout">
        ${k===null||!R?s`<span class="muted">Tocca il grafico per leggere i valori.</span>`:s`<b>${new Date(k).toLocaleString("it-IT",{weekday:"short",hour:"2-digit",minute:"2-digit"})}</b>
              ${R.t!==null?s`<span>casa <b>${h(R.t)} °C</b></span>`:u}
              <span>programma <b>${R.p===null?"fuori fascia":`${h(R.p)} \xB0C`}</b></span>
              ${R.f!==null?s`<span>minima di ${R.k} <b>${h(R.f)} °C</b></span>`:u}
              ${k<=t?s`<span>${R.h?"chiedeva calore":"fermo"}</span>`:s`<span class="muted">previsto</span>`}`}
      </div>
      <div class="legend">
        <span><i style="background:${P.temp}"></i>Casa</span>
        <span><i style="background:${P.prog}"></i>Programma</span>
        ${e.floor_enabled?s`<span><i class="dash" style="border-color:${P.day}"></i>Minima di giorno ${h(e.floor_day)} °C</span>
              <span><i class="dash" style="border-color:${P.night}"></i>Minima di notte ${h(e.floor_night)} °C (${e.floor_night_start}–${e.floor_night_end})</span>`:s`<span class="muted">Minime spente</span>`}
        <span><i style="background:${P.heat}"></i>Chiedeva calore</span>
      </div>
      ${this.info.schedule.enabled?u:s`<div class="note">Programma spento: nessuna fascia.</div>`}
      <div class="note">Programma e minime sono quelli impostati adesso, anche per le ore passate. A destra di «adesso» quelli previsti.</div>`}render(){return!this.hass||!this.info?u:s`
      <div class="backdrop" @click=${e=>e.target===e.currentTarget&&this._close()}>
        <div class="panel wide" role="dialog" aria-modal="true" aria-label="Grafico della temperatura">
          <div class="head">
            <div class="title">Temperatura della casa</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="chips" role="group" aria-label="Periodo">
              ${ce.map(e=>s`<button class=${e.hours===this._hours?"chip on":"chip"} aria-pressed=${e.hours===this._hours?"true":"false"} @click=${()=>this._setHours(e.hours)}>${e.label}</button>`)}
            </div>
            ${this._error?s`<div class="err">${this._error}</div>`:u}
            <div class="chart ${this._busy?"busy":""}">${this._chart()}</div>
          </div>
        </div>
      </div>`}};C.styles=[H,A`
      .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
      .chip { min-height: 44px; padding: 8px 16px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; font-size: 0.95rem; cursor: pointer; }
      .chip.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .chart { position: relative; }
      .chart.busy { opacity: 0.5; }
      svg { width: 100%; height: auto; display: block; touch-action: pan-y; user-select: none; }
      .grid { stroke: var(--divider-color, #444); stroke-width: 1; opacity: 0.6; }
      .vgrid { stroke: var(--divider-color, #444); stroke-width: 1; opacity: 0.35; }
      .ax { fill: var(--secondary-text-color, #9aa4b1); font-size: 11px; }
      .ax.day { font-weight: 600; }
      .future { fill: var(--secondary-text-color, #888); opacity: 0.07; }
      .heat { fill: #ef5350; opacity: 0.1; }
      .set { fill: none; stroke-width: 2; }
      .set.prog { stroke-width: 3; }
      .temp { fill: none; stroke-width: 2.5; stroke-linejoin: round; }
      .now { stroke: var(--primary-text-color, #ddd); stroke-width: 1; stroke-dasharray: 2 3; opacity: 0.7; }
      .now-l { fill: var(--secondary-text-color, #9aa4b1); font-size: 10px; }
      .cursor { stroke: var(--primary-text-color, #ddd); stroke-width: 1; opacity: 0.6; }
      .readout { display: flex; flex-wrap: wrap; gap: 4px 14px; min-height: 24px; padding: 6px 2px; font-size: 0.9rem; }
      .legend { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 0.82rem; color: var(--secondary-text-color, #9aa4b1); padding: 4px 2px; }
      .legend i { display: inline-block; width: 16px; height: 4px; border-radius: 2px; vertical-align: middle; margin-right: 6px; }
      .legend i.dash { height: 0; border-top: 3px dashed; border-radius: 0; background: none; }
      .muted { color: var(--secondary-text-color, #9aa4b1); }
      .note { font-size: 0.78rem; color: var(--secondary-text-color, #9aa4b1); padding-top: 4px; }
      .err { color: #ef5350; font-size: 0.85rem; padding: 6px 0; }
    `],f([S({attribute:!1})],C.prototype,"hass",2),f([S({attribute:!1})],C.prototype,"info",2),f([b()],C.prototype,"_hours",2),f([b()],C.prototype,"_temp",2),f([b()],C.prototype,"_heat",2),f([b()],C.prototype,"_busy",2),f([b()],C.prototype,"_error",2),f([b()],C.prototype,"_cursor",2),f([b()],C.prototype,"_w",2);customElements.get("termostato-history-dialog")||customElements.define("termostato-history-dialog",C);var Ke=.5,L=class extends N{constructor(){super(...arguments);this.embedded=!1;this._config={type:"custom:termostato-card"};this._info=null;this._error="";this._now=Date.now();this._pending=null;this._ratePts=[];this._rateAt=0;this._rateBusy=!1;this._loadedAt=0;this._loading=!1;this._syncers=new Set}setConfig(e){this._config={...e},this.embedded=e.embedded===!0,this._info=null,this._loadedAt=0}getCardSize(){return 5}static getStubConfig(){return{type:"custom:termostato-card"}}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this._now=Date.now(),15e3)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick),this._writeTimer&&window.clearTimeout(this._writeTimer)}willUpdate(){for(let e of this._syncers)e()}updated(){this.hass&&!this._loading&&(!this._info||Date.now()-this._loadedAt>5*6e4)&&this._loadInfo(),this.hass&&this._info?.sources.temperature_sensor&&!this._rateBusy&&Date.now()-this._rateAt>3*6e4&&this._loadRate()}async _loadRate(){let e=this._info?.sources.temperature_sensor;if(e){this._rateBusy=!0,this._rateAt=Date.now();try{let t=Date.now(),o=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(t-40*6e4).toISOString(),end_time:new Date(t).toISOString(),entity_ids:[e],include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0});this._ratePts=Q(o[e])}catch{this._ratePts=[]}finally{this._rateBusy=!1}}}async _loadInfo(){this._loading=!0;try{let e={type:"termostato_riscaldamento/info"};this._config.entry_id&&(e.entry_id=this._config.entry_id),this._info=await this.hass.callWS(e),this._error=""}catch(e){let t=e instanceof Error?e.message:e?.message??String(e);this._error=`Termostato non configurato o integrazione non caricata (${t}).`}finally{this._loadedAt=Date.now(),this._loading=!1}}_refreshSoon(){this._loadedAt=0,this._loadInfo()}async _ws(e){try{return await this.hass.callWS({...e,entry_id:this._info?.entry_id}),this._error="",!0}catch(t){let a=t instanceof Error?t.message:t?.message??String(t);return this._error=`Comando non riuscito: ${a}`,!1}finally{this._refreshSoon()}}async _open(e){if(!this._info)return;for(;this._loading;)await new Promise(o=>setTimeout(o,50));if(await this._loadInfo(),!this._info)return;let t=document.createElement(e);t.hass=this.hass,t.info=this._info,t.addEventListener("saved",()=>this._refreshSoon()),document.body.appendChild(t);let a=()=>{t.isConnected&&(t.hass=this.hass)};this._syncers.add(a),t.addEventListener("closed",()=>this._syncers.delete(a))}_live(){let e=this._info,t=this.hass.states[e.sources.climate],a=t?.attributes??{},o=!!t&&t.state!=="unavailable"&&t.state!=="unknown",r=e.entities.modo?this.hass.states[e.entities.modo]:void 0,l=r?.attributes??{},p=["programma","fuori_programma","manuale","timer","spento"].includes(String(r?.state))?r.state:e.mode,d=I(a.current_temperature),v=e.sources.temperature_sensor?I(this.hass.states[e.sources.temperature_sensor]?.state):null;v!==null&&(d=v);let c=l.prossimo_evento??e.next_event?.time??null,_=l.prossima_azione?l.prossima_azione==="riscaldamento"?"set":"idle":e.next_event?.kind??"idle",w=l.timer_fino??e.timer_until,$=l.regola_col_sensore===!0||r===void 0&&e.room_control?.active===!0;return{available:o,mode:p,hvac:t?.state??e.hvac_mode,action:($?l.azione_termostato:void 0)??a.hvac_action??e.hvac_action,target:($?I(l.obiettivo):null)??I(a.temperature)??e.target,current:d??e.current,next:c?{kind:_,time:Date.parse(c),temp:I(l.prossima_temperatura)??e.next_event?.temp??null}:null,timerUntil:w?Date.parse(w):null,timerTemp:I(l.temperatura_timer)??e.timer_temp,away:l.assenza_attiva===!0||r===void 0&&e.away_applied,waitPuffer:l.puffer_in_attesa===!0||r===void 0&&e.puffer?.waiting===!0,floor:r!==void 0?I(l.minima)===null?null:{temp:I(l.minima),kind:l.minima_tipo==="notte"?"notte":"giorno",until:I(l.minima_fino_a)??I(l.minima),calling:l.minima_scalda===!0}:e.floor??null}}_bump(e,t){let a=this._info.settings,o=this._pending&&this._pending.until>Date.now()?this._pending.value:t,r=D(o+e*Ke,a.min_target,a.max_target,Ke);this._pending={value:r,until:Date.now()+8e3},this._writeTimer&&window.clearTimeout(this._writeTimer),this._writeTimer=window.setTimeout(()=>{let l=this._pending?.value??r;this._ws({type:"termostato_riscaldamento/target",temperature:l})},600)}async _setMode(e){if(e==="programma"&&this._info&&this._info.schedule.slots.length===0){this._open("termostato-schedule-dialog");return}await this._ws({type:"termostato_riscaldamento/mode",mode:e})}_modeButton(e,t,a,o,r=!1){return s`<button class=${a?r?"mb on warn":"mb on":"mb"} aria-pressed=${a?"true":"false"} aria-label=${e} title=${e} @click=${o}>
      <ha-icon icon=${t}></ha-icon><span>${e}</span>
    </button>`}render(){if(!this.hass)return u;let e=this._config.title??this._info?.title??"Termostato";if(this._error&&!this._info)return this._wrap(s`<div class="pad"><div class="title">${e}</div><div class="errbox">${this._error}</div></div>`);if(!this._info)return this._wrap(s`<div class="pad"><div class="title">${e}</div><div class="muted">Carico…</div></div>`);let t=this._info,a=t.settings,o=this._live(),l=(this._pending&&this._pending.until>this._now?this._pending.value:null)??o.target,p=xe(o.current,l,a),d=we(o.mode,{target:l,expected:t.expected,timerUntil:o.timerUntil,timerTemp:o.timerTemp,next:o.next,awayApplied:o.away,antigelo:a.antigelo,floor:o.floor},this._now),v=o.action==="heating",c=t.entities.sta_scaldando?this.hass.states[t.entities.sta_scaldando]:void 0,_=c?.last_changed?Date.parse(c.last_changed):null,w=t.sources.temperature_sensor?Ie(this._ratePts,this._now,o.current,Number.isFinite(_)?_:null):null,$=Re({available:o.available,waitPuffer:o.waitPuffer,heating:v,mode:o.mode,target:o.target},a.antigelo,o.floor),x=o.mode==="programma"||o.mode==="fuori_programma",y=_e(o.mode,o.available);return this._wrap(s`
      <div class="pad">
        <div class="top">
          <div class="title">${e}<span class="clock">${new Date(this._now).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}</span></div>
          <div class="pill ${$[1]}"><i></i>${$[0]}</div>
        </div>

        <div class="cols">
          <div class="left">
            <div class="gauge" role="button" tabindex="0" aria-label="Grafico della temperatura della casa"
              @click=${()=>void this._open("termostato-history-dialog")}
              @keydown=${M=>(M.key==="Enter"||M.key===" ")&&void this._open("termostato-history-dialog")}>
              ${be(Le(p))}
              <div class="read">
                <div class="big">${h(o.current)}<span> °C</span>${w?s`<b class="arr ${w.trend}" aria-hidden="true">${w.trend==="up"?"\u25B2":w.trend==="down"?"\u25BC":"="}</b>`:u}</div>
                ${w?s`<div class="rate ${w.trend}">${Pe(w)}</div>`:u}
              </div>
            </div>
          </div>
          <div class="right">
            <div class="stepper" role="group" aria-label="Obiettivo">
              <button class="st" aria-label="Diminuisci l'obiettivo" ?disabled=${!y} @click=${()=>this._bump(-1,l??a.default_target)}>−</button>
              <div class="tv">${h(l??a.default_target)}<span> °C</span></div>
              <button class="st" aria-label="Aumenta l'obiettivo" ?disabled=${!y} @click=${()=>this._bump(1,l??a.default_target)}>+</button>
            </div>
            ${o.available&&!y?s`<div class="hintline">Spento: scegli Manuale per regolare la temperatura</div>`:u}
            <div class="modes" role="group" aria-label="Modalità">
              ${this._modeButton(Y.programma,"mdi:calendar-clock",x,()=>void this._setMode("programma"),o.mode==="fuori_programma")}
              ${this._modeButton(Y.manuale,"mdi:hand-back-right-outline",o.mode==="manuale",()=>void this._setMode("manuale"))}
              ${this._modeButton(Y.timer,"mdi:timer-outline",o.mode==="timer",()=>void this._open("termostato-timer-dialog"))}
              ${this._modeButton(Y.spento,"mdi:snowflake",o.mode==="spento",()=>void this._setMode("spento"))}
            </div>
          </div>
        </div>

        <div class="lrow">
          <div class="line ${d.tone}"><ha-icon icon=${d.icon}></ha-icon><span>${d.text}</span></div>
          <button class="btn icon" aria-label="Modifica il programma settimanale" @click=${()=>void this._open("termostato-schedule-dialog")}><ha-icon icon="mdi:calendar-edit"></ha-icon></button>
          <button class="btn icon" aria-label="Preferenze del termostato" @click=${()=>void this._open("termostato-settings-dialog")}><ha-icon icon="mdi:cog"></ha-icon></button>
        </div>
        ${this._error?s`<div class="errbox">${this._error}</div>`:u}
      </div>
    `)}_wrap(e){return this.embedded?s`<div class="embed">${e}</div>`:s`<ha-card>${e}</ha-card>`}};L.styles=A`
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
    .gauge { max-width: 230px; margin: 2px auto 0; color: var(--primary-text-color, #212121); cursor: pointer; border-radius: 16px; }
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
  `,f([S({attribute:!1})],L.prototype,"hass",2),f([S({type:Boolean,reflect:!0})],L.prototype,"embedded",2),f([b()],L.prototype,"_config",2),f([b()],L.prototype,"_info",2),f([b()],L.prototype,"_error",2),f([b()],L.prototype,"_now",2),f([b()],L.prototype,"_pending",2),f([b()],L.prototype,"_ratePts",2);export{L as TermostatoCard};
