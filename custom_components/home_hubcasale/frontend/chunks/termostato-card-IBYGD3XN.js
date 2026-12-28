import{a as Y,b as _e}from"./chunk-JXJE7AHN.js";import{c as we,d as Z,e as J,f as ee}from"./chunk-H3RRVF4Y.js";import{a as xe}from"./chunk-EM7QEVNI.js";import"./chunk-SDNW3ZYT.js";import{a as z,b as v}from"./chunk-OV7G7NEI.js";import{a as R,d as l,e as K,g as u,i as N}from"./chunk-XC6FRBCH.js";import{a as g}from"./chunk-LO2NM3CE.js";var V={programma:"Programma",fuori_programma:"Fuori programma",manuale:"Manuale",timer:"Timer",spento:"Spento"};function P(o){if(o==null||o===""||typeof o=="boolean")return null;let n=typeof o=="number"?o:Number(String(o).replace(",","."));return Number.isFinite(n)?n:null}function h(o){if(o==null||!Number.isFinite(o))return"\u2013";let n=Math.round(o*10)/10;return n.toLocaleString("it-IT",{minimumFractionDigits:Number.isInteger(n)?0:1,maximumFractionDigits:1})}function tt(o){let n=Math.max(0,Math.round(o/6e4)),e=Math.floor(n/60),t=n%60;return e===0?`${t} min`:`${e} h ${String(t).padStart(2,"0")} min`}function G(o,n){let e=new Date(o),t=new Date(n),a=p=>new Date(p.getFullYear(),p.getMonth(),p.getDate()).getTime(),i=Math.round((a(e)-a(t))/864e5),s=`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`,r=["dom","lun","mar","mer","gio","ven","sab"];return i===0?`oggi alle ${s}`:i===1?`domani alle ${s}`:`${r[e.getDay()]} ${e.getDate()} alle ${s}`}function $e(o,n){return n&&o!=="spento"}function q(o,n,e,t){let a=Math.min(e,Math.max(n,o)),i=(String(t).split(".")[1]??"").length;return Number((Math.round(a/t)*t).toFixed(i))}var oe=10,ye=28,at="#3b82f6",it="#22c55e",ot="#f59e0b",nt="#9ca3af";function ke(o,n,e){let t=s=>Math.min(1,Math.max(0,(s-oe)/(ye-oe))),a=n===null||n<=e.antigelo+.01,i=[];if(a)i.push({from:0,to:1,color:nt});else{let s=t(n-1),r=t(n+1);s>0&&i.push({from:0,to:s,color:at}),i.push({from:s,to:r,color:it}),r<1&&i.push({from:r,to:1,color:ot})}return{min:oe,max:ye,arcs:i,needle:o===null?null:t(o),mark:a||n===null?null:t(n),idle:a}}function ze(o){return o==="aperta"?" \xB7 Casa vuota: chiesto sui telefoni":o==="continua"?" \xB7 Casa vuota, continua":""}function Se(o,n,e){let t=n.floor??null,a=n.next?n.next.kind==="set"?`${G(n.next.time,e)} a ${h(n.next.temp)} \xB0C`:t?`${G(n.next.time,e)} a riposo (resta la minima)`:`${G(n.next.time,e)} antigelo ${h(n.antigelo)} \xB0C`:"";if(n.awayApplied&&o!=="timer")return{icon:"mdi:home-off",text:`Casa vuota: antigelo ${h(n.antigelo)} \xB0C. Puoi comunque scaldare a mano.`,tone:"accent"};if(t?.calling&&o!=="timer")return{icon:"mdi:thermometer-chevron-up",text:`Minima di ${t.kind}: la casa \xE8 sotto ${h(t.temp)} \xB0C, scalda fino a ${h(t.until)} \xB0C`,tone:"accent"};let i=n.target===null||n.target<=n.antigelo+.01,s=t&&i?` \xB7 minima ${h(t.temp)} \xB0C`:"";switch(o){case"timer":return{icon:"mdi:timer-outline",text:`Timer: ${h(n.timerTemp??n.target)} \xB0C${n.timerUntil!==null?` fino a ${G(n.timerUntil,e)} (tra ${tt(n.timerUntil-e)})`:""}`,tone:"accent"};case"programma":return{icon:"mdi:calendar-check",text:`${a?`Prossimo cambio: ${a}`:"Programma attivo, senza altri cambi nella settimana"}${s}`,tone:"success"};case"fuori_programma":return{icon:"mdi:hand-back-right",text:`Cambiato a mano${a?`: il programma riprende ${a}`:""}`,tone:"warning"};case"manuale":return{icon:"mdi:hand-back-right-outline",text:`Manuale: mantiene ${h(n.target)} \xB0C finch\xE9 non lo cambi`,tone:"neutral"};default:return t?{icon:"mdi:thermometer-low",text:`Spento: tiene almeno ${h(t.temp)} \xB0C (minima di ${t.kind})`,tone:"neutral"}:{icon:"mdi:snowflake-thermometer",text:`Spento: resta l'antigelo a ${h(n.antigelo)} \xB0C`,tone:"neutral"}}}var te=["Lun","Mar","Mer","Gio","Ven","Sab","Dom"],Ce=["L","M","M","G","V","S","D"],Me=[30,60,120,180,240,360];function B(o,n=!1){let e=/^(\d{1,2}):(\d{2})$/.exec(o.trim());if(!e||Number(e[2])>59)return null;let t=Number(e[1])*60+Number(e[2]);return t>=0&&t<=(n?1440:1439)?t:null}function ne(o){if(o.days.length===0)return"Scegli almeno un giorno.";let n=B(o.start),e=B(o.end,!0);return n===null||e===null?"Orario non valido.":n===e?"Inizio e fine non possono coincidere.":!Number.isFinite(o.temp)||o.temp<5||o.temp>35?"La temperatura deve stare tra 5 e 35 \xB0C.":null}function Ee(o){let n=B(o.start),e=B(o.end,!0);return n!==null&&e!==null&&e<=n}function Ae(o){let e=new Array(10080).fill(null);for(let a of o){let i=B(a.start),s=B(a.end,!0);if(i===null||s===null||i===s)continue;let r=s>i?s-i:1440-i+s;for(let p of a.days)if(!(p<0||p>6))for(let m=0;m<r;m++){let _=(p*1440+i+m)%10080,c=e[_];(c===null||a.temp>c)&&(e[_]=a.temp)}}let t=[];for(let a=0;a<7;a++){let i=[],s=0,r=null;for(let p=0;p<=1440;p++){let m=p<1440?e[a*1440+p]:null;m!==r&&(r!==null&&i.push({from:s,to:p,temp:r}),s=p,r=m)}t.push(i)}return t}function Re(o){let n=[...new Set(o)].sort((e,t)=>e-t);return n.length===7?"Tutti i giorni":n.length===5&&n.join()==="0,1,2,3,4"?"Lun\u2013Ven":n.length===2&&n.join()==="5,6"?"Sab\u2013Dom":n.map(e=>te[e]).join(" ")}function Te(o=20.5){return{days:[0,1,2,3,4],start:"07:00",end:"09:00",temp:o}}function re(o){let n=[];return o.slots.forEach((e,t)=>{let a=ne(e);a&&n.push(`Fascia ${t+1}: ${a}`)}),o.slots.length>30&&n.push("Al massimo 30 fasce."),n}function Ie(o){let n=Math.min(1,Math.max(0,(o-15)/9));return`hsl(${(45-n*40).toFixed(0)} 85% ${(58-n*8).toFixed(0)}%)`}var se=[["mediana","Mediana","La stanza di mezzo: met\xE0 delle stanze \xE8 pi\xF9 calda, met\xE0 pi\xF9 fredda."],["estremi","Senza estremi","La media senza la stanza pi\xF9 calda e la pi\xF9 fredda (con almeno 4 sensori validi)."],["media","Media","La media di tutte le stanze."]];function Pe(o){let n=o.trim().replace(/\.(?=\d{3}(\D|$))/g,"").replace(",","."),e=Number(n);return n===""||!Number.isFinite(e)?null:Math.min(5e3,Math.max(50,Math.round(e/10)*10))}function Le(o){return o==="mediana"?"mediana":o==="media"?"media di tutte":"media senza estremi"}function le(o){let n=[];return o.antigelo<o.min_target||n.push("L'antigelo deve stare sotto l'obiettivo minimo."),o.min_target<o.max_target||n.push("L'obiettivo minimo deve stare sotto il massimo."),(o.default_target<o.min_target||o.default_target>o.max_target)&&n.push("L'obiettivo predefinito deve stare tra minimo e massimo."),o.notify_enabled&&o.notify_service.trim()!==""&&!o.notify_service.includes(".")&&n.push("Il servizio di annuncio va scritto come notify.nome."),o.boiler_program_pause&&!/^switch\.[a-z0-9_]+$/.test(o.boiler_program_switch.trim())&&n.push("Per sospendere il programma della caldaia indica il suo interruttore (switch.nome)."),o.pump_block_entity.trim()!==""&&!/^(switch|binary_sensor|input_boolean)\.[a-z0-9_]+$/.test(o.pump_block_entity.trim())&&n.push("Il blocco della pompa va scritto come switch.nome (o binary_sensor.nome)."),o.boiler_climate.trim()!==""&&!/^climate\.[a-z0-9_]+$/.test(o.boiler_climate.trim())&&n.push("La caldaia da accendere va scritta come climate.nome."),o.rooms&&(o.rooms.length>10&&n.push("Il termostato a muro tiene al massimo 10 stanze."),o.rooms.forEach((e,t)=>{e.name.trim()?e.name.includes("|")&&n.push(`Stanza \xAB${e.name}\xBB: il nome non pu\xF2 contenere \xAB|\xBB.`):n.push(`Stanza ${t+1}: manca il nome.`),/^sensor\.[a-z0-9_]+$/.test(e.entity.trim())||n.push(`Stanza \xAB${e.name||t+1}\xBB: il sensore va scritto come sensor.nome.`),e.topic&&/[+#]/.test(e.topic)&&n.push(`Stanza \xAB${e.name||t+1}\xBB: l'argomento MQTT non pu\xF2 contenere + o #.`),e.window&&!/^binary_sensor\.[a-z0-9_]+$/.test(e.window)&&n.push(`Stanza \xAB${e.name||t+1}\xBB: la finestra va scritta come binary_sensor.nome.`),e.plug&&!/^sensor\.[a-z0-9_]+$/.test(e.plug)&&n.push(`Stanza \xAB${e.name||t+1}\xBB: la presa va scritta come sensor.nome (il sensore della potenza).`)})),o.floor_enabled&&((o.floor_day<o.antigelo||o.floor_night<o.antigelo)&&n.push("Le temperature minime non possono stare sotto l'antigelo."),(o.floor_day+o.floor_hysteresis>o.max_target||o.floor_night+o.floor_hysteresis>o.max_target)&&n.push("Minima pi\xF9 isteresi deve restare sotto l'obiettivo massimo."),(B(o.floor_night_start)===null||B(o.floor_night_end)===null)&&n.push("Gli orari della notte vanno scritti come 22:00.")),n}function ce(o,n){let e=n.trim();if(!e)return null;let t={below:null,above:null,origin:"",waitEntity:null,waitOn:!0},a=/^[a-z_]+\.(.+)_pompa_bloccata$/.exec(e);if(!a)return t;let i=m=>{let _=Number.parseFloat(o[m]?.state??"");return Number.isFinite(_)?_:null},s=o[`sensor.${a[1]}_pompa_soglie`]?.state??"",r=`switch.${a[1]}_pompa_attende_il_puffer_caldo`,p=o[`switch.${a[1]}_pompa_attende_la_carica_dopo_la_ripartenza`]?.state==="on";return{below:i(`number.${a[1]}_pompa_blocco_sotto`),above:i(`number.${a[1]}_pompa_libera_sopra`),origin:["unknown","unavailable"].includes(s)?"":s,waitEntity:o[r]?r:null,waitOn:o[r]?.state!=="off",...p?{restartWait:{bdx:i(`number.${a[1]}_pompa_dopo_la_ripartenza_libera_con_b_dx_da`),cdxMargin:i(`number.${a[1]}_pompa_dopo_la_ripartenza_c_dx_prima_del_set`)}}:{}}}function Ne(o){if(o.restartWait){let e=o.restartWait.bdx===null?"":` finch\xE9 b-dx (PUF.H) arriva a ${h(o.restartWait.bdx)} \xB0C`,t=o.restartWait.cdxMargin===null?"":` (parte comunque quando a c-dx, PUF.L, mancano ${h(o.restartWait.cdxMargin)} \xB0C al set puffer)`;return`La centralina ferma la pompa solo quando la caldaia riparte,${e}${t}, e mentre la caldaia scalda l'acqua calda. Il resto del tempo la pompa parte appena il termostato chiama.`}if(!o.waitOn)return"Attesa del puffer spenta sulla centralina: la pompa parte appena il termostato chiama (resta ferma solo durante il sanitario).";if(o.below===null)return"Il blocco del puffer lo fa un altro dispositivo.";let n=o.above===null?"":`, libera sopra ${h(o.above)} \xB0C`;return`Il blocco del puffer lo fa la centralina: pompa ferma sotto ${h(o.below)} \xB0C${n}.`}function qe(o,n,e=null){return o.available?o.waitPuffer?["Attende il puffer","warn"]:o.heating?["Sta scaldando","warn"]:o.mode==="spento"||o.target===null||o.target<=n+.01?e?[`Minima ${h(e.temp)} \xB0C`,"idle"]:["Termostato spento","idle"]:["A temperatura","ok"]:["Non disponibile","bad"]}function Fe(o,n,e,t=null,a=30,i=10,s=.1){let r=o.filter(f=>Number.isFinite(f.v)&&f.t<=n).sort((f,A)=>f.t-A.t);if(e!==null&&Number.isFinite(e)&&r.push({t:n,v:e}),r.length<2)return null;let p=n-a*6e4;if(t!==null&&t>p&&(p=Math.min(t,n-i*6e4)),r[0].t>n-i*6e4)return null;p=Math.max(p,r[0].t);let m=[],_=[],c=0,b=r[0].v;for(let f=p;f<=n;f+=6e4){for(;c<r.length&&r[c].t<=f;)b=r[c++].v;m.push((f-p)/36e5),_.push(b)}if(m.length<3)return null;let w=m.length,$=m.reduce((f,A)=>f+A,0)/w,x=_.reduce((f,A)=>f+A,0)/w,y=0,C=0;for(let f=0;f<w;f++)y+=(m[f]-$)*(_[f]-x),C+=(m[f]-$)**2;if(C===0)return null;let S=y/C;return{rate:S,trend:S>=s?"up":S<=-s?"down":"flat"}}function De(o){if(!o)return"";if(o.trend==="flat")return"stabile";let n=Math.abs(o.rate).toFixed(1).replace(".",",");return o.trend==="up"?`sale di ${n} \xB0C/h`:`perde ${n} \xB0C/h`}function Q(o){return o.panel?o.panel.entities.casa_stanze??null:o.sources.temperature_sensor}function W(o,n){let e=Math.PI*(1-o);return[110+n*Math.cos(e),102-n*Math.sin(e)]}function rt(o,n,e){let[t,a]=W(o,86),[i,s]=W(n,86);return`<path d="M${t.toFixed(1)} ${a.toFixed(1)} A86 86 0 0 1 ${i.toFixed(1)} ${s.toFixed(1)}" fill="none" stroke="${e}" stroke-width="14"/>`}function Oe(o){let n=o.arcs.map(m=>rt(m.from,m.to,m.color)).join(""),e="";if(o.needle!==null){let[m,_]=W(o.needle,66);e=`<line x1="110" y1="102" x2="${m.toFixed(1)}" y2="${_.toFixed(1)}" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="110" cy="102" r="5" fill="currentColor"/>`}let t="";if(o.mark!==null){let[m,_]=W(o.mark,97),[c,b]=W(o.mark,75);t=`<line x1="${m.toFixed(1)}" y1="${_.toFixed(1)}" x2="${c.toFixed(1)}" y2="${b.toFixed(1)}" stroke="currentColor" stroke-width="3"/>`}let[a,i]=W(0,88),[s,r]=W(1,88),p=`<text x="${a.toFixed(0)}" y="${(i+16).toFixed(0)}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${o.min}</text><text x="${s.toFixed(0)}" y="${(r+16).toFixed(0)}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${o.max}</text>`;return`<svg viewBox="0 0 220 118" role="img" aria-label="Temperatura ambiente e obiettivo">${n}${t}${e}${p}</svg>`}var H=R`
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
`;var F=class extends N{constructor(){super(...arguments);this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._sch=JSON.parse(JSON.stringify(this.info.schedule))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}get _limits(){let e=this.info.settings;return{min:e.min_target,max:e.max_target}}_patch(e,t){this._sch={...this._sch,slots:this._sch.slots.map((a,i)=>i===e?{...a,...t}:a)}}_toggleDay(e,t){let a=this._sch.slots[e].days;this._patch(e,{days:a.includes(t)?a.filter(i=>i!==t):[...a,t].sort((i,s)=>i-s)})}_bumpTemp(e,t){let{min:a,max:i}=this._limits;this._patch(e,{temp:q(this._sch.slots[e].temp+t*.5,a,i,.5)})}_add(){this._sch={...this._sch,slots:[...this._sch.slots,Te(this.info.settings.default_target)]}}_remove(e){this._sch={...this._sch,slots:this._sch.slots.filter((t,a)=>a!==e)}}_duplicate(e){let t=JSON.parse(JSON.stringify(this._sch.slots[e]));this._sch={...this._sch,slots:[...this._sch.slots.slice(0,e+1),t,...this._sch.slots.slice(e+1)]}}async _save(){let e=re(this._sch);if(e.length){this._error=e[0];return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/schedule",entry_id:this.info.entry_id,schedule:this._sch}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Impossibile salvare: ${t instanceof Error?t.message:t?.message??String(t)}`}finally{this._busy=!1}}_week(){let e=Ae(this._sch.slots);return l`
      <div class="week" aria-label="Vista della settimana">
        ${e.map((t,a)=>l`
            <div class="wd"><span>${te[a]}</span>
              <div class="wbar">${t.map(i=>l`<i title="${h(i.temp)} °C" style="left:${i.from/1440*100}%;width:${(i.to-i.from)/1440*100}%;background:${Ie(i.temp)}"></i>`)}</div>
            </div>`)}
        <div class="wd axis"><span></span><div class="wax"><b>0</b><b>6</b><b>12</b><b>18</b><b>24</b></div></div>
        <div class="legend">Più scuro = più caldo. Fuori dalle fasce: antigelo ${h(this.info.settings.antigelo)} °C.</div>
      </div>`}render(){if(!this._sch)return u;let e=re(this._sch);return l`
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
            ${this._sch.slots.length===0?l`<div class="empty">Nessuna fascia: aggiungine una.</div>`:u}
            ${this._sch.slots.map((t,a)=>{let i=ne(t);return l`
                <div class="slot ${i?"bad":""}">
                  <div class="days" role="group" aria-label="Giorni">
                    ${Ce.map((s,r)=>l`<button class=${t.days.includes(r)?"day on":"day"} aria-label=${te[r]} aria-pressed=${t.days.includes(r)?"true":"false"} @click=${()=>this._toggleDay(a,r)}>${s}</button>`)}
                  </div>
                  <div class="times">
                    <label>Da<input type="time" .value=${t.start} @change=${s=>this._patch(a,{start:s.target.value})} /></label>
                    <label>A<input type="time" .value=${t.end} @change=${s=>this._patch(a,{end:s.target.value})} /></label>
                    <div class="tmp" role="group" aria-label="Temperatura della fascia">
                      <button class="st" aria-label="Meno caldo" @click=${()=>this._bumpTemp(a,-1)}>−</button>
                      <b>${h(t.temp)} °C</b>
                      <button class="st" aria-label="Più caldo" @click=${()=>this._bumpTemp(a,1)}>+</button>
                    </div>
                  </div>
                  <div class="foot2">
                    <div class="sum">${i??`${Re(t.days)}${Ee(t)?" \xB7 finisce il giorno dopo":""}`}</div>
                    <button class="mini" aria-label="Duplica fascia" @click=${()=>this._duplicate(a)}>⧉</button>
                    <button class="mini del" aria-label="Elimina fascia" @click=${()=>this._remove(a)}>🗑</button>
                  </div>
                </div>`})}
            <button class="btn add" @click=${()=>this._add()}>+ Aggiungi fascia</button>

            ${e.length?l`<div class="err">${e[0]}</div>`:u}
            ${this._error?l`<div class="err">${this._error}</div>`:u}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||e.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>
    `}};F.styles=[H,R`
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
    `],g([z({attribute:!1})],F.prototype,"hass",2),g([z({attribute:!1})],F.prototype,"info",2),g([v()],F.prototype,"_sch",2),g([v()],F.prototype,"_busy",2),g([v()],F.prototype,"_error",2);customElements.get("termostato-schedule-dialog")||customElements.define("termostato-schedule-dialog",F);var D=class extends N{constructor(){super(...arguments);this._temp=20.5;this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey);let e=this.info.settings,t=this.info.target!==null&&this.info.target>e.antigelo+.01&&this.info.hvac_mode!=="off",a=this._timer(),i=a&&!a.running&&a.temp!=null?a.temp:this._running()&&this.info.timer_temp!==null?this.info.timer_temp:t&&this.info.target!==null?this.info.target:e.default_target;this._temp=q(i,e.min_target,e.max_target,.5)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_attrs(){return this.info.entities.modo?this.hass.states[this.info.entities.modo]?.attributes:void 0}_timer(){return Z(this._attrs(),this.info.timer)}_now(){let e=this._attrs(),t=e!==void 0&&"timer_fino"in e,a=(t?e.timer_fino:this.info.timer_until)??null,i=t?typeof e.temperatura_timer=="number"?e.temperatura_timer:null:this.info.timer_temp;return{until:a?Date.parse(a):null,temp:i}}_running(){let{until:e}=this._now();return e!==null&&e>Date.now()}async _applyTemp(){this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/target",entry_id:this.info.entry_id,temperature:this._temp}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){this._error=`Impossibile cambiare la temperatura: ${e instanceof Error?e.message:e?.message??String(e)}`,this.isConnected||this.dispatchEvent(new CustomEvent("failed",{detail:this._error}))}finally{this._busy=!1}}async _send(e){this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/timer",entry_id:this.info.entry_id,...e}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Timer non impostato: ${t instanceof Error?t.message:t?.message??String(t)}`,this.isConnected||this.dispatchEvent(new CustomEvent("failed",{detail:this._error}))}finally{this._busy=!1}}_conferma(e){let t=this.info.timer_plan===!0;this._send({minutes:e.minutes,...e.temp!==null?{temperature:e.temp}:{},...t?{start:e.start,after:e.after}:{}})}_bump(e){let t=this.info.settings;this._temp=q(this._temp+e*.5,t.min_target,t.max_target,.5)}render(){if(!this.info)return u;let e=Date.now(),t=this.info.settings,{until:a,temp:i}=this._now(),s=this._running(),r=this._timer(),p=J(this._attrs(),this.info.schedule.enabled),m=r&&!r.running?r:null,_=b=>b?we("termostato",b,p,this.info.schedule.slots,e):"",c=i!==null&&Math.abs(this._temp-i)<.01;return l`
      <div class="backdrop" @click=${b=>b.target===b.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Timer del riscaldamento">
          <div class="head">
            <div class="title">Timer del riscaldamento</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${s?l`<div class="active">
                    <span>In corso: ${h(i)} °C fino a ${G(a,e)}.${_(r)}</span>
                    <button class="btn big" ?disabled=${this._busy} @click=${()=>void this._send({minutes:0})}>Ferma adesso</button>
                  </div>
                  <div class="tmp">
                    <button class="st" aria-label="Meno caldo" @click=${()=>this._bump(-1)}>−</button>
                    <button class="btn primary apply" ?disabled=${this._busy||c} @click=${()=>void this._applyTemp()}>${c?`${h(this._temp)} \xB0C`:`Cambia a ${h(this._temp)} \xB0C`}</button>
                    <button class="st" aria-label="Più caldo" @click=${()=>this._bump(1)}>+</button>
                  </div>
                  <div class="again">Oppure imposta un timer nuovo</div>`:m?l`<div class="active">
                    <span>${ee("termostato",m,e,m.temp!=null?h(m.temp):null)}.${_(m)}${m.stale?" Il termostato a muro ora non risponde.":""}</span>
                    <button class="btn big" ?disabled=${this._busy} @click=${()=>void this._send({minutes:0,only_booked:!0})}>Annulla</button>
                  </div>`:u}
            <hh-timer-form
              kind="termostato"
              .slots=${this.info.schedule.slots}
              .scheduleEnabled=${p}
              .presets=${Me}
              .minMinutes=${15}
              .maxMinutes=${t.timer_max_hours*60}
              .temp=${this._temp}
              .tempRange=${[t.min_target,t.max_target]}
              .antigelo=${t.antigelo}
              .planned=${this.info.timer_plan===!0}
              .existing=${s||m?r??{start:"",end:"",minutes:0,after:"prima",running:!0}:null}
              .busy=${this._busy}
              .error=${this._error}
              .now=${e}
              @conferma=${b=>this._conferma(b.detail)}
            ></hh-timer-form>
            ${this.info.timer_plan!==!0?l`<div class="hint">Finito il tempo il termostato torna al programma, se è attivo, altrimenti all'antigelo (${h(t.antigelo)} °C).${this.info.panel?" Per scegliere l'orario di partenza e cosa fare dopo aggiorna il termostato a muro.":""}</div>`:u}
          </div>
        </div>
      </div>
    `}};D.styles=[H,R`
      .hint { margin-top: 28px; }
      .active { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; margin-bottom: 14px; border-radius: 14px; background: rgba(96, 165, 250, 0.16); font-size: 0.95rem; line-height: 1.35; }
      .big { flex: none; min-height: 52px; padding: 8px 16px; font-size: 1rem; }
      .tmp { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 14px; }
      .st { flex: none; width: 52px; height: 52px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.6rem; line-height: 1; cursor: pointer; }
      .apply { min-width: 170px; min-height: 52px; font-size: 1rem; }
      .apply:disabled { background: transparent; color: inherit; opacity: 1; font-size: 1.4rem; font-weight: 700; }
      .again { margin: 0 0 12px; padding-top: 12px; border-top: 1px solid var(--divider-color, #e0e0e0); font-size: 0.9rem; color: var(--secondary-text-color, #727272); }
      .hint { margin-top: 10px; font-size: 0.8rem; color: var(--secondary-text-color, #727272); line-height: 1.35; }
    `],g([z({attribute:!1})],D.prototype,"hass",2),g([z({attribute:!1})],D.prototype,"info",2),g([v()],D.prototype,"_temp",2),g([v()],D.prototype,"_busy",2),g([v()],D.prototype,"_error",2);customElements.get("termostato-timer-dialog")||customElements.define("termostato-timer-dialog",D);var de={block_temperature:{title:"Temperature",what:"Le temperature che il termostato usa: l'antigelo quando nessuno \xE8 in fascia, i limiti dell'obiettivo e il valore da cui si parte.",when:"Cambiale se l'antigelo ti sembra troppo basso o se vuoi evitare obiettivi troppo alti o troppo bassi dai pulsanti + e \u2212."},antigelo:{title:"Temperatura antigelo",what:"La temperatura a cui il termostato si porta fuori dal programma, a timer finito e a casa vuota.",when:"Protegge tubi e muri dal gelo senza scaldare la casa.",suggested:"5 \xB0C. Sali a 7-8 \xB0C se hai muri o tubi esposti."},min_target:{title:"Obiettivo minimo",what:"Il valore pi\xF9 basso che puoi scegliere con \u2212 o nel timer.",when:"Evita di scendere per sbaglio sotto una temperatura che non vuoi.",suggested:"10 \xB0C."},max_target:{title:"Obiettivo massimo",what:"Il valore pi\xF9 alto che puoi scegliere con + o nel timer.",when:"Evita sprechi se il tablet viene toccato per sbaglio.",suggested:"23 \xB0C."},default_target:{title:"Obiettivo predefinito",what:"La temperatura usata quando passi da Spento a Manuale o avvii un timer senza sceglierne una.",when:"\xC8 il valore di comfort di tutti i giorni.",suggested:"20,5 \xB0C."},frost_keep_heat:{title:"Fuori programma resta acceso all'antigelo",what:"Acceso: fuori fascia il termostato resta in modalit\xE0 riscaldamento ma con l'obiettivo all'antigelo, cos\xEC protegge dal gelo. Spento: il termostato viene spento del tutto.",when:"Lascialo acceso se vuoi la protezione dal gelo anche d'inverno a casa vuota.",suggested:"Acceso."},block_timer:{title:"Timer",what:"Il timer scalda alla temperatura scelta per un tempo e poi torna al programma, oppure all'antigelo se il programma \xE8 spento.",when:"Per una serata fuori programma o per scaldare prima di rientrare."},timer_max_hours:{title:"Durata massima del timer",what:"Il timer non pu\xF2 durare pi\xF9 di questo. Vale anche come sicurezza: se qualcuno scalda a mano a casa vuota, dopo questo tempo il termostato torna all'antigelo.",when:"Riduci il valore se vuoi pi\xF9 sicurezza contro le dimenticanze.",suggested:"6 ore."},block_away:{title:"Casa vuota",what:"Quando nessuno \xE8 in casa il termostato va all'antigelo, da solo o dopo averlo chiesto sui telefoni, e il programma non lo scalda. Al rientro il programma riprende.",when:"Per non scaldare una casa vuota. Si pu\xF2 sempre scaldare a mano, anche a casa vuota."},away_setback:{title:"Abbassa a casa vuota",what:"Porta il termostato all'antigelo dopo il tempo indicato dall'uscita di tutti, da solo o dopo averlo chiesto sui telefoni. Serve il sensore \xABCasa vuota\xBB tra i collegamenti.",when:"Spegnilo per il periodo in cui tieni la casa calda anche da vuota.",suggested:"Acceso."},away_ask:{title:"Prima chiedi sui telefoni",what:"Invece di andare da solo all'antigelo manda un avviso con due pulsanti, \xABAntigelo fino al rientro\xBB e \xABContinua cos\xEC\xBB, alle persone scelte in Preferenze impianto \u2192 Avvisi. Vale la prima risposta; se nessuno risponde il riscaldamento continua, e la domanda si ripete dopo 12 ore. Se non c'\xE8 niente da fermare non chiede.",when:"Quando i telefoni ogni tanto sbagliano a dire chi \xE8 in casa: una lettura sbagliata non lascia la casa al freddo.",suggested:"Acceso, se almeno un telefono riceve gli avvisi."},away_minutes:{title:"Minuti di casa vuota",what:"Quanto deve restare vuota la casa prima di abbassare. Evita che un'uscita breve spenga il riscaldamento.",when:"Allungalo se esci spesso per commissioni brevi.",suggested:"30 minuti."},block_notify:{title:"Annunci vocali",what:"Il termostato annuncia a voce quello che fa: inizio e fine del timer, cambi del programma, casa vuota e rientro.",when:"Utile con Alexa. Lascia il servizio vuoto per non avere annunci."},notify_enabled:{title:"Annunci attivi",what:"Interruttore generale degli annunci.",when:"Spegnilo di notte o per gli ospiti.",suggested:"Acceso."},notify_service:{title:"Servizio di annuncio",what:"Il servizio di Home Assistant che pronuncia il messaggio, scritto come notify.nome.",when:"Con l'integrazione Alexa Media Player \xE8 notify.alexa_media."},notify_targets:{title:"Altoparlanti",what:"Quali altoparlanti pronunciano gli annunci. Se non ne scegli nessuno decide il servizio.",when:"Scegli le stanze dove vuoi sentire gli annunci."},block_boiler:{title:"Programma della caldaia",what:"Il programma settimanale della caldaia la spegne a fine fascia anche se il timer del termostato \xE8 ancora in corso. Qui scegli di sospenderlo finch\xE9 dura il timer.",when:"Serve se la caldaia ha un suo programma settimanale e usi il timer per scaldare fuori fascia."},boiler_program_pause:{title:"Sospendi il programma col timer",what:"All'avvio del timer spegne l'interruttore del programma settimanale della caldaia; a fine timer, o se lo annulli, lo riaccende. Lo riaccende solo se l'ha spento lui: se era gi\xE0 spento a mano non lo tocca.",when:"Accendilo se la caldaia si spegne a fine fascia con il timer ancora in corso.",suggested:"Acceso, se la caldaia ha un programma settimanale."},boiler_program_switch:{title:"Interruttore del programma",what:"L'interruttore (switch) che accende e spegne il programma settimanale della caldaia, per esempio switch.casale_cronotermostato_settimanale.",when:"Obbligatorio se la sospensione \xE8 accesa."},boiler_climate:{title:"Caldaia da accendere",what:"La caldaia (climate) da accendere all'avvio del timer se \xE8 spenta e la stanza \xE8 sotto la temperatura del timer. Senza programma la caldaia non parte da sola.",when:"Indicala se vuoi che il timer accenda anche la caldaia spenta. Facoltativo."},boiler_stop_after_timer:{title:"A fine timer spegni la caldaia",what:"Se il timer ha acceso la caldaia (era spenta), a fine timer la spegne di nuovo. Riattivare il programma settimanale fuori fascia non la ferma, e in standby ripartirebbe da sola quando il puffer si raffredda. Una caldaia gi\xE0 accesa prima del timer non viene mai spenta.",when:"Lascialo acceso, a meno che un timer lungo possa finire dentro una fascia del programma: l\xEC la caldaia resterebbe spenta fino alla fascia successiva.",suggested:"Acceso."},block_puffer:{title:"Pompa dei termosifoni",what:"Quando il termostato chiama, la pompa dei termosifoni parte. Pu\xF2 fermarla solo la centralina del locale caldaia: col puffer freddo (se \xABAspetta il puffer caldo\xBB \xE8 acceso) e mentre la caldaia scalda l'acqua calda sanitaria. Qui si vede che cosa fa adesso; le sue impostazioni stanno in Preferenze impianto \u203A Pompa dei termosifoni.",when:"Indicando l'interruttore \xABPompa bloccata\xBB della centralina, la scheda mostra \xABAttende il puffer\xBB invece di \xABSta scaldando\xBB quando il termostato chiama ma la pompa \xE8 ferma."},central_wait:{title:"La centralina attende il puffer caldo",what:"Acceso: la centralina tiene ferma la pompa dei radiatori finch\xE9 il puffer \xE8 sotto la soglia \xABblocco\xBB e la libera sopra \xABlibera\xBB. Spento: la pompa parte appena il termostato chiama, a qualunque temperatura del puffer; resta ferma solo mentre la caldaia fa l'acqua calda. \xC8 un interruttore della centralina: vale subito, senza \xABSalva\xBB.",when:"Spegnilo per provare se, partendo subito, i termosifoni salgono pi\xF9 piano ma la temperatura di ritorno oscilla meno."},pump_block_entity:{title:"Pompa bloccata da un altro dispositivo",what:"Un interruttore o un sensore che \xE8 acceso quando qualcun altro tiene ferma la pompa dei radiatori, per esempio \xABPompa bloccata\xBB della centralina del locale caldaia. Serve solo per l'avviso: quando il termostato chiede calore ma la pompa \xE8 bloccata, la scheda mostra \xABAttende il puffer\xBB invece di \xABSta scaldando\xBB. Il termostato non viene toccato.",when:"Indicalo se una centralina blocca la pompa col puffer freddo. Facoltativo. Le preferenze mostrano le soglie della centralina (sola lettura)."},block_links:{title:"Collegamenti",what:"Le entit\xE0 di Home Assistant che il termostato usa: il termostato da comandare, un sensore di temperatura e gli indicatori di casa vuota e ospiti.",when:"Di solito si impostano una volta sola."},climate:{title:"Termostato",what:"Il termostato che viene comandato (climate). \xC8 l'unico collegamento obbligatorio.",when:"Cambialo solo se sostituisci il termostato."},temperature_sensor:{title:"Sensore di temperatura",what:"Un sensore ambiente da mostrare al posto di quello del termostato. Da solo cambia solo la temperatura mostrata: per far partire e fermare il riscaldamento con questo sensore accendi \xABIl riscaldamento segue questo sensore\xBB.",when:"Utile se hai una sonda pi\xF9 precisa in un'altra stanza, o la mediana di pi\xF9 stanze. Facoltativo."},room_sensor_control:{title:"Il riscaldamento segue questo sensore",what:"Acceso: il riscaldamento parte appena il sensore \xE8 sotto l'obiettivo (programma, timer, scheda o tasti del termostato appena cambiati) e si ferma quando lo raggiunge; da quel momento, per ripartire, il sensore deve scendere sotto l'obiettivo della soglia scelta qui sotto (all'inizio 0,3 \xB0C) e restarci per qualche minuto. Il termostato decide sempre con la sua sonda, quindi per farlo scaldare gli viene scritto un obiettivo 3 \xB0C sopra quello che misura lui, e per fermarlo 1 \xB0C sotto: sul display del termostato vedrai questi valori, non il tuo obiettivo, che resta sulla scheda. Un obiettivo cambiato dai tasti del termostato viene preso come nuovo obiettivo. Se il sensore non risponde il termostato torna a regolare con la sua sonda; se Home Assistant \xE8 fermo resta sull'ultimo valore ricevuto.",when:"Accendilo se la sonda del termostato non rappresenta la casa (corridoio, parete fredda) o se la sua banda morta fa partire i termosifoni troppo tardi.",suggested:"Spento finch\xE9 non hai un sensore affidabile."},room_hysteresis:{title:"Riparte quando la stanza scende di",what:"Di quanti gradi deve scendere il sensore sotto l'obiettivo, DOPO che il riscaldamento ha raggiunto l'obiettivo e si \xE8 fermato, perch\xE9 possa ripartire. Non conta alla prima partenza: con un obiettivo nuovo il riscaldamento parte subito, anche se la casa \xE8 di poco sotto. Pi\xF9 \xE8 alto, meno ripartenze fai (e meno accensioni della caldaia).",when:"Alzalo se il riscaldamento si accende e spegne troppo spesso, soprattutto con la caldaia a pellet che rende meglio con accensioni lunghe.",suggested:"Da 0,5 a 1 \xB0C."},room_confirm_minutes:{title:"Conferma prima di ripartire",what:"Per quanti minuti il sensore deve restare sotto la soglia di ripartenza prima di far partire il riscaldamento. Un picco di pochi secondi (per esempio quando Home Assistant si riavvia e i sensori tornano uno alla volta) non fa partire niente. Se la stanza \xE8 molto sotto la soglia (un grado pi\xF9 gi\xF9, e almeno 1,5 \xB0C sotto l'obiettivo) parte subito; con un obiettivo appena cambiato (programma, timer, scheda) non c'\xE8 nessuna attesa. Nei primi 3 minuti dopo l'avvio di Home Assistant una nuova richiesta non parte comunque.",when:"Metti 0 per ripartire subito, come prima.",suggested:"5 minuti."},block_rooms:{title:"Stanze",what:"Le stanze di cui il termostato a muro fa la media per decidere quando scaldare. Il pannello legge i sensori da solo, direttamente da Zigbee2MQTT (MQTT), anche senza Home Assistant; l'elenco lo tiene in memoria. Il peso dice quanto conta una stanza: 0 la mostra ma non la conta (per esempio un bagno). Un sensore che tace da pi\xF9 di 3 ore non conta. A ogni stanza si possono collegare la sua finestra e la presa di una stufetta: mentre sono aperte o accese la stanza non conta.",when:"Mettici le stanze dove stai di pi\xF9. Per i sensori Zigbee2MQTT l'argomento MQTT lo trova la scheda; per un altro sensore che pubblica su MQTT (per esempio uno Shelly con lo stato su MQTT acceso) scrivilo a mano nella stanza.",suggested:"Le stanze abitate con peso 1, con la loro finestra. Un bagno con peso 0, oppure con peso 1 se colleghi la presa della stufetta."},rooms_calc:{title:"Come calcola la temperatura della casa",what:"Mediana: mette in fila le stanze dalla pi\xF9 fredda alla pi\xF9 calda e prende quella di mezzo (con un numero pari, la media delle due centrali); il peso conta come se la stanza ci fosse pi\xF9 volte. Senza estremi: con almeno 4 sensori validi toglie la pi\xF9 calda e la pi\xF9 fredda e fa la media delle altre. Media: conta tutte.",when:"La mediana e la media senza estremi non si fanno spostare da una stanza sola molto calda o molto fredda. Con la mediana le stanze fredde pesano meno: se la zona notte resta indietro, prova \xABSenza estremi\xBB.",suggested:"Mediana o senza estremi."},room_window:{title:"Finestra della stanza",what:"Il sensore di apertura della finestra (Zigbee2MQTT). Mentre \xE8 aperta la stanza esce dal calcolo; dopo la chiusura resta fuori almeno 10 minuti e finch\xE9 la sua temperatura torna entro 0,3 \xB0C da quella di prima, al massimo 60 minuti. Il pannello legge il sensore da solo, anche senza Home Assistant; se il sensore tace da pi\xF9 di 3 ore la finestra vale come chiusa.",when:"In ogni stanza che ha il sensore: arieggiare una stanza non fa partire il riscaldamento di tutta la casa."},room_plug:{title:"Presa con la stufetta",what:"Il sensore di potenza della presa Shelly a cui \xE8 collegata una stufetta. Mentre la potenza supera la soglia la stanza esce dal calcolo; dopo lo spegnimento resta fuori almeno 10 minuti e finch\xE9 la sua temperatura torna entro 0,3 \xB0C da quella di prima, al massimo 60 minuti. Il pannello legge la potenza direttamente dallo Shelly, ogni 15 secondi.",when:"In un bagno con la stufetta: scalda solo quella stanza e farebbe credere che la casa \xE8 calda. La soglia separa la stufetta dagli altri apparecchi (il phon sta di solito sotto 950 W).",suggested:"950 W."},block_floor:{title:"Temperature minime",what:"Fuori dalle fasce del programma il termostato \xE8 a riposo e la casa si raffredda da sola. Con le minime accese, se il sensore delle stanze scende sotto la minima (di giorno o di notte) il riscaldamento parte e scalda fino a minima pi\xF9 isteresi, poi torna a riposo. Non cambia il programma: la scheda resta \xABspento\xBB o \xABprogramma\xBB. Non vale a casa vuota (l\xEC resta l'antigelo) n\xE9 col timer.",when:"In una casa con muri spessi, che si raffredda piano: tiene un limite in basso senza tenere acceso il riscaldamento tutto il giorno. Serve il sensore di temperatura nei collegamenti, con \xABIl riscaldamento segue questo sensore\xBB acceso.",suggested:"Giorno 17 \xB0C, notte 16 \xB0C, isteresi 1 \xB0C."},floor_enabled:{title:"Non scendere sotto una minima",what:"Accende le temperature minime: fuori fascia, la casa sotto la minima fa partire il riscaldamento fino a minima pi\xF9 isteresi.",when:"Spegnilo in mezza stagione o in estate, se non vuoi che il riscaldamento parta da solo nelle notti fresche."},floor_day:{title:"Minima di giorno",what:"Sotto questa temperatura del sensore delle stanze, fuori dalle fasce e fuori dalle ore di notte, il riscaldamento parte.",when:"Mettila un po' sotto dove la casa arriva da sola nelle giornate fredde: cos\xEC scatta di rado e solo quando serve davvero.",suggested:"17 \xB0C (16,5 \xB0C se di giorno \xE8 accesa anche la stufa)."},floor_night:{title:"Minima di notte",what:"Come la minima di giorno, ma nelle ore di notte scelte qui sotto.",when:"Di notte la casa pu\xF2 stare pi\xF9 fresca; una minima bassa evita che di mattina si parta da troppo lontano nelle notti di gelo.",suggested:"16 \xB0C."},floor_night_window:{title:"Ore di notte",what:"Dall'ora di inizio all'ora di fine vale la minima di notte, nel resto della giornata quella di giorno. La notte pu\xF2 passare la mezzanotte (per esempio dalle 22:00 alle 05:00). Con inizio e fine uguali vale sempre la minima di giorno.",when:"Falle finire quando parte la prima fascia del mattino.",suggested:"Dalle 22:00 alle 05:00."},floor_hysteresis:{title:"Quando scatta, scalda fino a minima +",what:"Quando la minima fa partire il riscaldamento, lo ferma solo quando la casa \xE8 salita di questi gradi sopra la minima. Prima di partire la casa deve restare sotto la minima per i minuti di conferma (Collegamenti); se \xE8 un grado sotto parte subito.",when:"Con la caldaia a pellet un'accensione lunga rende di pi\xF9 di tanti ritocchi brevi: non scendere sotto 1 \xB0C.",suggested:"1 \xB0C."},away_entity:{title:"Casa vuota",what:"Un'entit\xE0 accesa quando nessuno \xE8 in casa (per esempio il sensore della caldaia \xABnessuno in casa\xBB).",when:"Serve all'abbassamento a casa vuota. Facoltativo."},guests_entity:{title:"Ospiti",what:"Un'entit\xE0 accesa quando ci sono ospiti: con gli ospiti la casa non \xE8 considerata vuota.",when:"Per chi non ha un telefono tracciato. Facoltativo."}};var st={antigelo:{key:"antigelo",label:"Temperatura antigelo",unit:"\xB0C",min:5,max:15,step:.5},min_target:{key:"min_target",label:"Obiettivo minimo",unit:"\xB0C",min:5,max:35,step:.5},max_target:{key:"max_target",label:"Obiettivo massimo",unit:"\xB0C",min:5,max:35,step:.5},default_target:{key:"default_target",label:"Obiettivo predefinito",unit:"\xB0C",min:5,max:35,step:.5},timer_max_hours:{key:"timer_max_hours",label:"Durata massima del timer",unit:"h",min:1,max:24,step:1},away_minutes:{key:"away_minutes",label:"Minuti di casa vuota prima di abbassare",unit:"min",min:0,max:1440,step:5},room_hysteresis:{key:"room_hysteresis",label:"Riparte quando la stanza scende di",unit:"\xB0C",min:.1,max:3,step:.1},room_confirm_minutes:{key:"room_confirm_minutes",label:"Conferma prima di ripartire",unit:"min",min:0,max:30,step:1},floor_day:{key:"floor_day",label:"Minima di giorno",unit:"\xB0C",min:5,max:25,step:.5},floor_night:{key:"floor_night",label:"Minima di notte",unit:"\xB0C",min:5,max:25,step:.5},floor_hysteresis:{key:"floor_hysteresis",label:"Quando scatta, scalda fino a minima +",unit:"\xB0C",min:.3,max:3,step:.1}},lt=[{id:"temperature",icon:"mdi:thermometer",title:"Temperature",helpId:"block_temperature"},{id:"rooms",icon:"mdi:home-thermometer-outline",title:"Stanze",helpId:"block_rooms"},{id:"floor",icon:"mdi:thermometer-low",title:"Temperature minime",helpId:"block_floor"},{id:"timer",icon:"mdi:timer-outline",title:"Timer",helpId:"block_timer"},{id:"away",icon:"mdi:home-off",title:"Casa vuota",helpId:"block_away"},{id:"notify",icon:"mdi:bullhorn-outline",title:"Annunci vocali",helpId:"block_notify"},{id:"boiler",icon:"mdi:fireplace",title:"Programma della caldaia",helpId:"block_boiler"},{id:"puffer",icon:"mdi:pump",title:"Pompa dei termosifoni",helpId:"block_puffer"},{id:"links",icon:"mdi:link-variant",title:"Collegamenti",helpId:"block_links"}],T=class extends N{constructor(){super(...arguments);this._open="temperature";this._help=null;this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&(this._help?this._help=null:this._close())}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._s={...this.info.settings,notify_targets:[...this.info.settings.notify_targets]},this._src={climate:this.info.sources.climate??"",temperature_sensor:this.info.sources.temperature_sensor??"",away_entity:this.info.sources.away_entity??"",guests_entity:this.info.sources.guests_entity??""}}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_set(e,t){this._s={...this._s,[e]:t}}_step(e,t){this._set(e.key,q(this._s[e.key]+t*e.step,e.min,e.max,e.step))}_typed(e,t){let a=t.target.value.replace(",","."),i=Number(a);if(a.trim()===""||!Number.isFinite(i)){t.target.value=String(this._s[e.key]).replace(".",",");return}this._set(e.key,q(i,e.min,e.max,e.step))}_toggleTarget(e){let t=this._s.notify_targets;this._set("notify_targets",t.includes(e)?t.filter(a=>a!==e):[...t,e])}async _save(){let e=le(this._s);if(e.length){this._error=e[0];return}if(!this._src.climate){this._error="Il termostato \xE8 obbligatorio.";return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/update",entry_id:this.info.entry_id,settings:this._s,sources:this._src}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Impossibile salvare: ${t instanceof Error?t.message:t?.message??String(t)}`}finally{this._busy=!1}}_helpBtn(e){return l`<button class="i" aria-label="Spiegazione: ${de[e]?.title??e}" @click=${t=>{t.stopPropagation(),this._help=e}}>i</button>`}_numRow(e){let t=st[e];return l`
      <div class="row">
        <div class="t"><span class="lab">${t.label}</span>${this._helpBtn(e)}</div>
        <div class="num">
          <button class="st" aria-label="Diminuisci" @click=${()=>this._step(t,-1)}>−</button>
          <input type="text" inputmode="decimal" .value=${String(this._s[e]).replace(".",",")} aria-label=${t.label} @change=${a=>this._typed(t,a)} />
          <span class="unit">${t.unit}</span>
          <button class="st" aria-label="Aumenta" @click=${()=>this._step(t,1)}>+</button>
        </div>
      </div>`}_boolRow(e,t){let a=this._s[e];return l`
      <div class="row">
        <div class="t"><span class="lab">${t}</span>${this._helpBtn(e)}</div>
        <button class=${a?"sw on":"sw"} role="switch" aria-checked=${a?"true":"false"} aria-label=${t} @click=${()=>this._set(e,!a)}><span class="knob"></span></button>
      </div>`}_timeRow(e,t){return l`
      <div class="row">
        <div class="t"><span class="lab">${t}</span>${this._helpBtn("floor_night_window")}</div>
        <input class="tm" type="time" .value=${this._s[e]} aria-label=${t} @change=${a=>{let i=a.target.value;i&&this._set(e,i)}} />
      </div>`}_entityRow(e,t,a,i){let s=Object.keys(this.hass.states).filter(r=>a.includes(r.split(".")[0]));return l`
      <div class="row col">
        <div class="t"><span class="lab">${t}</span> <span class="opt">${i?"obbligatorio":"facoltativo"}</span>${this._helpBtn(e)}</div>
        <input class="txt" list=${`dl-${e}`} .value=${this._src[e]} placeholder=${a.join(" / ")+".nome"} @change=${r=>{this._src={...this._src,[e]:r.target.value.trim()}}} />
        <datalist id=${`dl-${e}`}>${s.map(r=>l`<option value=${r}></option>`)}</datalist>
        ${this._src[e]&&!this.hass.states[this._src[e]]?l`<div class="warn">Entità non trovata in Home Assistant.</div>`:u}
      </div>`}_boilerRow(e,t,a,i,s="serve se la sospensione \xE8 accesa"){let r=Object.keys(this.hass.states).filter(m=>m.startsWith(`${a}.`)),p=this._s[e];return l`
      <div class="row col">
        <div class="t"><span class="lab">${t}</span> <span class="opt">${i?s:"facoltativo"}</span>${this._helpBtn(e)}</div>
        <input class="txt" list=${`dl-${e}`} .value=${p} placeholder=${`${a}.nome`} @change=${m=>this._set(e,m.target.value.trim())} />
        <datalist id=${`dl-${e}`}>${r.map(m=>l`<option value=${m}></option>`)}</datalist>
        ${p&&!this.hass.states[p]?l`<div class="warn">Entità non trovata in Home Assistant.</div>`:u}
      </div>`}_summary(e){let t=this._s;switch(e){case"rooms":{let a=(t.rooms??[]).length,i=this.info.panel?.rooms_temp;return a===0?"Nessuna stanza: il pannello usa la casa da Home Assistant":`${a} ${a===1?"stanza":"stanze"}${i!=null?` \xB7 casa ${h(i)} \xB0C`:""}${` \xB7 ${Le(t.rooms_calc)}`}`}case"temperature":return`Antigelo ${h(t.antigelo)} \xB0C \xB7 da ${h(t.min_target)} a ${h(t.max_target)} \xB0C`;case"floor":return t.floor_enabled?`Giorno ${h(t.floor_day)} \xB0C \xB7 notte ${h(t.floor_night)} \xB0C (${t.floor_night_start}\u2013${t.floor_night_end})`:"Spente: fuori fascia resta l'antigelo";case"timer":return`Al massimo ${t.timer_max_hours} h`;case"away":return t.away_setback?t.away_ask?`Chiede dopo ${t.away_minutes} min`:`Abbassa dopo ${t.away_minutes} min`:"Disattivato";case"notify":return!t.notify_enabled||!t.notify_service?"Nessun annuncio":t.notify_targets.length?`${t.notify_targets.length} altoparlanti`:t.notify_service;case"boiler":return t.boiler_program_pause?"Sospeso durante il timer":"Non gestito";case"puffer":{let a=ce(this.hass.states,t.pump_block_entity);if(!a)return"Non gestito";let i=a;return i.restartWait?"Dalla centralina: aspetta solo alla ripartenza della caldaia":i.waitOn?i.below===null?"Gestito da un altro dispositivo":`Dalla centralina: sotto ${h(i.below)} \xB0C`:"Dalla centralina: parte subito"}default:return this.info.panel?"Termostato a muro":t.room_sensor_control&&this._src.temperature_sensor?"Regola il sensore di temperatura":"Termostato e sensori"}}_rooms(){return this._s.rooms??[]}_setRoom(e,t){let a=this._rooms().map((i,s)=>s===e?{...i,...t}:i);this._s={...this._s,rooms:a}}_roomWindow(e,t,a){let i=e.window?this.hass.states[e.window]:void 0,s=!!e.window&&a?.window===e.window&&a?.window_topic===null;return l`
      <div class="rf">
        <div class="t"><span class="lab">Finestra</span>${e.window?i&&!s?l`<span class="opt">adesso ${i.state==="on"?"aperta":i.state==="off"?"chiusa":"sconosciuta"}</span>`:u:u}${this._helpBtn("room_window")}</div>
        <input class="txt" list="dl-windows" .value=${e.window??""} placeholder="binary_sensor.finestra" aria-label="Sensore della finestra" @change=${r=>this._setRoom(t,{window:r.target.value.trim()||void 0})} />
        ${e.window?i?s?l`<span class="warn">Non è un sensore di apertura Zigbee2MQTT: il pannello non lo può leggere.</span>`:u:l`<span class="warn">Sensore non trovato.</span>`:u}
      </div>`}_roomPlug(e,t,a){let i=e.plug?this.hass.states[e.plug]:void 0,s=!!e.plug&&a?.plug===e.plug&&a?.plug_url===null,r=e.plug_watts??950,p=m=>this._setRoom(t,{plug_watts:Math.min(5e3,Math.max(50,Math.round(m/10)*10))});return l`
      <div class="rf">
        <div class="t"><span class="lab">Presa della stufetta</span>${this._helpBtn("room_plug")}</div>
        <input class="txt" list="dl-plugs" .value=${e.plug??""} placeholder="sensor.presa_power" aria-label="Sensore di potenza della presa" @change=${m=>{let _=m.target.value.trim()||void 0;this._setRoom(t,{plug:_,plug_watts:_?r:void 0})}} />
        ${e.plug?l`
          <div class="rl">
            <span class="opt rs rk">${i?s?l`<span class="warn">Il pannello legge solo la potenza di uno Shelly (se è di prima generazione, solo del primo canale).</span>`:l`Adesso ${i.state} W · accesa sopra`:l`<span class="warn">Sensore non trovato.</span>`}</span>
            <div class="num">
              <button class="st" aria-label="Abbassa la soglia" @click=${()=>p(r-50)}>−</button>
              <input type="text" inputmode="numeric" .value=${String(r)} aria-label="Soglia in watt" @change=${m=>{let _=m.target,c=Pe(_.value);_.value=String(c??r),c!==null&&p(c)}} />
              <button class="st" aria-label="Alza la soglia" @click=${()=>p(r+50)}>+</button>
              <span class="unit">W</span>
            </div>
          </div>`:u}
      </div>`}_roomsBody(){let e=this._rooms(),t=this._s.rooms_calc??"estremi",a=new Map((this.info.rooms??[]).filter(c=>!c.manual).map(c=>[c.entity,c.topic])),i=Object.keys(this.hass.states).filter(c=>c.startsWith("sensor.")&&this.hass.states[c].attributes.device_class==="temperature"),s=new Map((this.info.rooms??[]).map(c=>[c.entity,c])),r=Object.keys(this.hass.states),p=r.filter(c=>c.startsWith("binary_sensor.")&&["window","door","opening"].includes(String(this.hass.states[c].attributes.device_class??""))),m=r.filter(c=>c.startsWith("sensor.")&&this.hass.states[c].attributes.device_class==="power"),_=[["giorno","Giorno"],["notte","Notte"],["bagno","Bagno"],["altro","Altro"]];return l`
      ${this.info.panel?.rooms?l`<div class="note">Adesso: ${this.info.panel.rooms}</div>`:u}
      ${this.info.panel&&this.info.panel.rooms_modes===!1?l`<div class="warn">Il termostato a muro ha un firmware precedente: finestre e stufetta non valgono, e la mediana diventa «senza estremi».</div>`:u}
      <div class="row col">
        <div class="t"><span class="lab">Temperatura della casa</span>${this._helpBtn("rooms_calc")}</div>
        <div class="chips" role="radiogroup" aria-label="Come calcola la temperatura della casa">
          ${se.map(([c,b])=>l`<button class=${t===c?"chip on":"chip"} role="radio" aria-checked=${t===c?"true":"false"} @click=${()=>this._s={...this._s,rooms_calc:c}}>${b}</button>`)}
        </div>
        <div class="opt rs">${se.find(([c])=>c===t)[2]}</div>
      </div>
      ${e.map((c,b)=>{let w=a.get(c.entity),$=this.hass.states[c.entity]?.state;return l`
          <div class="room">
            <div class="rl">
              <input class="txt rn" .value=${c.name} placeholder="Nome (es. Cucina)" aria-label="Nome della stanza" @change=${x=>this._setRoom(b,{name:x.target.value.trim()})} />
              <button class="x rx" aria-label="Togli la stanza" @click=${()=>this._s={...this._s,rooms:e.filter((x,y)=>y!==b)}}>✕</button>
            </div>
            <input class="txt" list="dl-rooms" .value=${c.entity} placeholder="sensor.nome" aria-label="Sensore della stanza" @change=${x=>this._setRoom(b,{entity:x.target.value.trim()})} />
            <div class="rl">
              <select class="txt rk" aria-label="Tipo di stanza" @change=${x=>{let y=x.target.value;this._setRoom(b,y==="bagno"&&c.kind!=="bagno"?{kind:y,weight:0}:{kind:y})}}>
                ${_.map(([x,y])=>l`<option value=${x} ?selected=${c.kind===x}>${y}</option>`)}
              </select>
              <div class="num">
                <span class="unit">peso</span>
                <button class="st" aria-label="Diminuisci il peso" @click=${()=>this._setRoom(b,{weight:Math.max(0,c.weight-.5)})}>−</button>
                <input type="text" inputmode="decimal" .value=${String(c.weight).replace(".",",")} aria-label="Peso" @change=${x=>{let y=Number(x.target.value.replace(",","."));Number.isFinite(y)&&this._setRoom(b,{weight:Math.min(10,Math.max(0,Math.round(y*2)/2))})}} />
                <button class="st" aria-label="Aumenta il peso" @click=${()=>this._setRoom(b,{weight:Math.min(10,c.weight+.5)})}>+</button>
              </div>
            </div>
            ${w===null||c.topic?l`<input class="txt" .value=${c.topic??""} placeholder="argomento MQTT, es. shelly-bagno-verde/status/temperature:100" aria-label="Argomento MQTT del sensore" @change=${x=>this._setRoom(b,{topic:x.target.value.trim()||void 0})} />`:u}
            <div class="opt rs">${c.entity?this.hass.states[c.entity]?c.topic?l`${$??"\u2013"} °C · ${c.topic} (scritto a mano)`:w===null?l`<span class="warn">Non è un sensore Zigbee2MQTT: scrivi sopra l'argomento MQTT su cui pubblica la temperatura (uno Shelly: prefisso/status/temperature:100, con lo stato su MQTT acceso).</span>`:l`${$??"\u2013"} °C${w?` \xB7 ${w}`:""}`:l`<span class="warn">Sensore non trovato.</span>`:""}</div>
            ${c.window===void 0?u:this._roomWindow(c,b,s.get(c.entity))}
            ${c.plug===void 0?u:this._roomPlug(c,b,s.get(c.entity))}
            ${c.window===void 0||c.plug===void 0?l`<div class="rl">
              ${c.window===void 0?l`<button class="chip" @click=${()=>this._setRoom(b,{window:""})}>+ Finestra</button>`:u}
              ${c.plug===void 0?l`<button class="chip" @click=${()=>this._setRoom(b,{plug:"",plug_watts:950})}>+ Stufetta</button>`:u}
            </div>`:u}
          </div>`})}
      <datalist id="dl-rooms">${i.map(c=>l`<option value=${c}>${String(this.hass.states[c].attributes.friendly_name??"")}</option>`)}</datalist>
      <datalist id="dl-windows">${p.map(c=>l`<option value=${c}>${String(this.hass.states[c].attributes.friendly_name??"")}</option>`)}</datalist>
      <datalist id="dl-plugs">${m.map(c=>l`<option value=${c}>${String(this.hass.states[c].attributes.friendly_name??"")}</option>`)}</datalist>
      ${e.length<10?l`<button class="btn add" @click=${()=>this._s={...this._s,rooms:[...e,{name:"",entity:"",weight:1,kind:"giorno"}]}}>+ Aggiungi stanza</button>`:u}
      <div class="note">Il pannello fa il calcolo da solo, leggendo i sensori da MQTT. Tra parentesi le stanze che adesso non contano. Se più di metà delle stanze sono fuori insieme tiene l'ultima temperatura buona, al massimo per 3 ore. Se i sensori che rispondono sono troppo pochi usa la temperatura della casa da Home Assistant, e se manca anche quella la sua sonda.</div>`}_blockBody(e){switch(e){case"rooms":return this._roomsBody();case"temperature":return l`${this._numRow("antigelo")}${this._numRow("min_target")}${this._numRow("max_target")}${this._numRow("default_target")}${this.info.panel?u:this._boolRow("frost_keep_heat","Fuori programma resta acceso all'antigelo")}`;case"floor":{let t=!!this.info.panel||!!this._src.temperature_sensor&&this._s.room_sensor_control;return l`${this._boolRow("floor_enabled","Non scendere sotto una minima")}${this._s.floor_enabled?l`${this._numRow("floor_day")}${this._numRow("floor_night")}${this._timeRow("floor_night_start","La notte comincia alle")}${this._timeRow("floor_night_end","La notte finisce alle")}${this._numRow("floor_hysteresis")}
            <div class="note">Se la casa scende sotto ${h(this._s.floor_day)} °C di giorno o ${h(this._s.floor_night)} °C di notte, scalda fino a ${h(this._s.floor_day+this._s.floor_hysteresis)} °C di giorno o ${h(this._s.floor_night+this._s.floor_hysteresis)} °C di notte, poi torna a riposo. Vale solo fuori dalle fasce, mai a casa vuota né col timer.</div>
            ${t?u:l`<div class="warn">Serve il sensore di temperatura nei collegamenti, con «Il riscaldamento segue questo sensore» acceso.</div>`}`:u}`}case"timer":return l`${this._numRow("timer_max_hours")}`;case"away":return l`${this._boolRow("away_setback","Abbassa a casa vuota")}${this._s.away_setback&&this.info.can_ask!==void 0?this._boolRow("away_ask","Prima chiedi sui telefoni"):u}${this._numRow("away_minutes")}${this._s.away_setback&&this._s.away_ask&&this.info.can_ask===!1?l`<div class="warn">Non c'è nessun telefono a cui chiedere: scegli chi riceve gli avvisi in Preferenze impianto → Avvisi. Finché manca, a casa vuota il riscaldamento continua.</div>`:u}${this._src.away_entity?u:l`<div class="warn">Indica il sensore «Casa vuota» tra i collegamenti perché funzioni.</div>`}`;case"notify":{let t=Object.values(this.hass.states).filter(a=>a.entity_id.startsWith("media_player."));return l`
          ${this._boolRow("notify_enabled","Annunci attivi")}
          <div class="row col">
            <div class="t"><span class="lab">Servizio di annuncio</span>${this._helpBtn("notify_service")}</div>
            <input class="txt" .value=${this._s.notify_service} placeholder="notify.alexa_media" @change=${a=>this._set("notify_service",a.target.value.trim())} />
          </div>
          <div class="row col">
            <div class="t"><span class="lab">Altoparlanti</span>${this._helpBtn("notify_targets")}</div>
            <div class="chips">
              ${t.length===0?l`<span class="opt">Nessun media player trovato.</span>`:u}
              ${t.map(a=>l`<button class=${this._s.notify_targets.includes(a.entity_id)?"chip on":"chip"} aria-pressed=${this._s.notify_targets.includes(a.entity_id)?"true":"false"} @click=${()=>this._toggleTarget(a.entity_id)}>${String(a.attributes.friendly_name??a.entity_id)}</button>`)}
            </div>
          </div>`}case"boiler":return l`${this._boolRow("boiler_program_pause","Sospendi il programma col timer")}${this._boilerRow("boiler_program_switch","Interruttore del programma","switch",!0)}${this._boilerRow("boiler_climate","Caldaia da accendere","climate",!1)}${this._boolRow("boiler_stop_after_timer","A fine timer spegni la caldaia")}`;case"puffer":{let a=ce(this.hass.states,this._s.pump_block_entity);return l`${a?l`<div class="note">${Ne(a)}${a.origin&&a.waitOn&&!a.restartWait?l`<div class="orig">${a.origin}</div>`:u}<div class="orig">Si cambia in Preferenze impianto › Pompa dei termosifoni.</div></div>`:l`<div class="note">Nessun blocco: la pompa dei radiatori segue il termostato.</div>`}
          ${this._boilerRow("pump_block_entity","Pompa bloccata da un altro dispositivo","switch",!1)}`}default:return this.info.panel?l`${this._entityRow("climate","Termostato",["climate"],!0)}
            <div class="note">È il termostato a muro: il programma e la regolazione stanno nel pannello, che va anche senza Home Assistant. Isteresi, conferma, antigelo e minime scelti qui vengono copiati nel pannello.</div>
            ${this._numRow("room_hysteresis")}${this._numRow("room_confirm_minutes")}${this._entityRow("away_entity","Casa vuota",["binary_sensor","input_boolean"],!1)}${this._entityRow("guests_entity","Ospiti in casa",["binary_sensor","input_boolean"],!1)}`:l`${this._entityRow("climate","Termostato",["climate"],!0)}${this._entityRow("temperature_sensor","Sensore di temperatura",["sensor"],!1)}${this._src.temperature_sensor?this._boolRow("room_sensor_control","Il riscaldamento segue questo sensore"):u}${this._src.temperature_sensor&&this._s.room_sensor_control?l`${this._numRow("room_hysteresis")}${this._numRow("room_confirm_minutes")}`:u}${this._entityRow("away_entity","Casa vuota",["binary_sensor","input_boolean"],!1)}${this._entityRow("guests_entity","Ospiti in casa",["binary_sensor","input_boolean"],!1)}`}}_helpOverlay(){let e=this._help?de[this._help]:void 0;return e?l`
      <div class="hback" @click=${t=>t.target===t.currentTarget&&(this._help=null)}>
        <div class="hbox" role="dialog" aria-modal="true" aria-label=${e.title}>
          <div class="ht">${e.title}</div>
          <div class="hs">Cosa fa</div><p>${e.what}</p>
          <div class="hs">Quando serve</div><p>${e.when}</p>
          ${e.suggested?l`<div class="hs">Valore consigliato</div><p>${e.suggested}</p>`:u}
          <button class="btn primary" @click=${()=>this._help=null}>Ho capito</button>
        </div>
      </div>`:u}render(){if(!this.hass||!this._s)return u;let e=le(this._s);return l`
      <div class="backdrop" @click=${t=>t.target===t.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze termostato">
          <div class="head">
            <div class="title">Preferenze del termostato</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${lt.filter(t=>t.id!=="rooms"||!!this.info.panel).map(t=>{let a=this._open===t.id;return l`
                <section class="block ${a?"open":""}">
                  <div class="bh" role="button" tabindex="0" aria-expanded=${a?"true":"false"} @click=${()=>this._open=a?null:t.id} @keydown=${i=>{(i.key==="Enter"||i.key===" ")&&(this._open=a?null:t.id)}}>
                    <ha-icon icon=${t.icon}></ha-icon>
                    <div class="bt"><div class="bn">${t.title}</div><div class="bs">${this._summary(t.id)}</div></div>
                    ${this._helpBtn(t.helpId)}
                    <span class="chev">${a?"\u25BE":"\u25B8"}</span>
                  </div>
                  ${a?l`<div class="bb">${this._blockBody(t.id)}</div>`:u}
                </section>`})}
            ${e.length?l`<div class="err">${e[0]}</div>`:u}
            ${this._error?l`<div class="err">${this._error}</div>`:u}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||e.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
          ${this._helpOverlay()}
        </div>
      </div>
    `}};T.styles=[H,R`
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
    `],g([z({attribute:!1})],T.prototype,"hass",2),g([z({attribute:!1})],T.prototype,"info",2),g([v()],T.prototype,"_s",2),g([v()],T.prototype,"_src",2),g([v()],T.prototype,"_open",2),g([v()],T.prototype,"_help",2),g([v()],T.prototype,"_busy",2),g([v()],T.prototype,"_error",2);customElements.get("termostato-settings-dialog")||customElements.define("termostato-settings-dialog",T);var pe=[{hours:6,label:"6 ore"},{hours:12,label:"12 ore"},{hours:24,label:"24 ore"},{hours:48,label:"2 giorni"}];function Be(o){return o*36e5/4}var me=7*1440;function ae(o,n=!1){let e=/^(\d{1,2}):(\d{2})$/.exec(String(o).trim());if(!e||Number(e[2])>59)return null;let t=Number(e[1])*60+Number(e[2]);return t>=0&&t<=(n?1440:1439)?t:null}function ct(o){return(o.getDay()+6)%7*1440+o.getHours()*60+o.getMinutes()}function He(o,n){if(!o||!o.enabled)return null;let e=ct(n),t=null;for(let a of o.slots){let i=ae(a.start),s=ae(a.end,!0);if(i===null||s===null||i===s)continue;let r=s>i?s-i:1440-i+s;for(let p of a.days){let m=p*1440+i;((e-m)%me+me)%me<r&&(t===null||a.temp>t)&&(t=a.temp)}}return t}function ue(o,n){if(!o.floor_enabled)return null;let e=ae(o.floor_night_start),t=ae(o.floor_night_end),a=n.getHours()*60+n.getMinutes();return e!==null&&t!==null&&e!==t&&(e<t?a>=e&&a<t:a>=e||a<t)?{v:o.floor_night,kind:"notte"}:{v:o.floor_day,kind:"giorno"}}function he(o,n,e,t=6e4){let a=[],i=Math.floor(o/t)*t,s=null;for(;i<n;i+=t){let r=e(new Date(i)),p=Math.max(i,o),m=Math.min(i+t,n);if(r===null){s=null;continue}s&&Math.abs(s.v-r)<.001?s.t1=m:(s={t0:p,t1:m,v:r},a.push(s))}return a}function Ke(o,n,e){let t=[],a=[...o].sort((s,r)=>s.t-r.t),i=null;for(let s of a){let r=Math.min(Math.max(s.t,n),e);s.s==="on"&&i===null?i=r:s.s!=="on"&&i!==null&&(r>i&&t.push({t0:i,t1:r}),i=null)}return i!==null&&e>i&&t.push({t0:i,t1:e}),t}function We(o){let n=o.filter(a=>Number.isFinite(a));if(n.length===0)return{lo:15,hi:22};let e=Math.floor((Math.min(...n)-.5)*2)/2,t=Math.ceil((Math.max(...n)+.5)*2)/2;if(t-e<3){let a=(t+e)/2;e=Math.floor((a-1.5)*2)/2,t=e+3}return{lo:e,hi:t}}function je(o,n,e,t=1/0){let a=e<=6?1:e<=12?2:e<=24?3:6,i=[1,2,3,4,6,12,24];for(;(n-o)/(a*36e5)>t&&a<24;)a=i[i.indexOf(a)+1]??24;let s=new Date(o);s.setMinutes(0,0,0);let r=[];for(let p=0;p<24*4&&s.getTime()<=n;p++)s.getTime()>=o&&s.getHours()%a===0&&r.push(s.getTime()),s.setHours(s.getHours()+1);return r}function ge(o,n){let e=null;for(let t of o){if(t.t>n)break;e=t.v}return e}function fe(o,n){let e=o.find(t=>n>=t.t0&&n<t.t1);return e?e.v:null}var dt=720,Ge=300,mt=40,pt=12,O=12,ut=34,X=8,L={temp:"#4FC3F7",prog:"#FF9800",day:"#FFD54F",night:"#9FA8DA",heat:"#EF5350"},Qe="home-hubcasale-termostato-grafico-ore",M=class extends N{constructor(){super(...arguments);this._hours=24;this._temp=[];this._heat=[];this._busy=!1;this._error="";this._cursor=null;this._w=640;this._now=Date.now();this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey);try{let e=Number(localStorage.getItem(Qe));pe.some(t=>t.hours===e)&&(this._hours=e)}catch{}this._load()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._ro?.disconnect()}firstUpdated(){let e=this.renderRoot.querySelector(".chart");!e||typeof ResizeObserver>"u"||(this._ro=new ResizeObserver(t=>{let a=Math.round(Math.min(dt,Math.max(280,t[0].contentRect.width)));Math.abs(a-this._w)>4&&(this._w=a)}),this._ro.observe(e))}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_setHours(e){this._hours=e;try{localStorage.setItem(Qe,String(e))}catch{}this._load()}async _load(){let e=Q(this.info),t=this.info.entities?.sta_scaldando;this._busy=!0,this._error="",this._now=Date.now();let a=[e??this.info.sources.climate,t].filter(i=>!!i);try{let s=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(this._now-this._hours*36e5).toISOString(),end_time:new Date(this._now).toISOString(),entity_ids:a,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!!e,no_attributes:!!e});if(e)this._temp=Y(s[e]);else{let r=s[this.info.sources.climate]??[];this._temp=Y(r.map(p=>({...p,s:String((p.a??p.attributes??{}).current_temperature??"")})))}this._heat=t?_e(s[t]):[]}catch(i){this._error=`Storico non disponibile: ${i instanceof Error?i.message:String(i)}`,this._temp=[],this._heat=[]}finally{this._busy=!1}}_pointer(e,t,a,i,s){let p=e.currentTarget.getBoundingClientRect(),m=(e.clientX-p.left)/p.width*this._w;if(m<t||m>a){this._cursor=null;return}this._cursor=i+(m-t)/(a-t)*(s-i)}_chart(){let e=this.info.settings,t=this._now,a=t-this._hours*36e5,i=t+Be(this._hours),s=he(a,i,d=>He(this.info.schedule,d)),r=he(a,i,d=>ue(e,d)?.v??null),p=d=>ue(e,new Date(d))?.kind,m=r.filter(d=>p(d.t0)==="giorno"),_=r.filter(d=>p(d.t0)==="notte"),c=Ke(this._heat,a,t),b=[...this._temp.filter(d=>d.t>=a-36e5).map(d=>d.v),...s.map(d=>d.v),...r.map(d=>d.v)],{lo:w,hi:$}=We(b),x=mt,y=this._w,C=y-pt,S=Ge-ut,f=d=>x+(d-a)/(i-a)*(C-x),A=d=>S-X-4-(d-w)/($-w)*(S-X-4-O),ie=d=>d.map(U=>`M${f(U.t0).toFixed(1)},${A(U.v).toFixed(1)}H${f(U.t1).toFixed(1)}`).join(""),j=this._temp.filter(d=>d.t<=t),be=ge(j,a),Ye=j.filter(d=>d.t>a),Ve=[...be!==null?[{t:a,v:be}]:[],...Ye,...j.length?[{t,v:j[j.length-1].v}]:[]].map((d,U)=>`${U?"L":"M"}${f(d.t).toFixed(1)},${A(d.v).toFixed(1)}`).join(""),ve=[],Xe=$-w>6?2:1;for(let d=Math.ceil(w);d<=$;d+=Xe)ve.push(d);let Ze=je(a,i,this._hours,Math.max(3,Math.floor((C-x)/46))),Je=d=>new Date(d).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}),et=d=>new Date(d).toLocaleDateString("it-IT",{weekday:"short"}),k=this._cursor,I=k===null?null:{t:k<=t?ge(j,k):null,p:fe(s,k),f:fe(r,k),k:p(k??0),h:c.some(d=>k>=d.t0&&k<d.t1)};return l`
      <svg viewBox="0 0 ${y} ${Ge}" role="img" aria-label="Grafico della temperatura della casa"
        @pointermove=${d=>this._pointer(d,x,C,a,i)} @pointerdown=${d=>this._pointer(d,x,C,a,i)}
        @pointerleave=${()=>this._cursor=null}>
        <rect class="future" x=${f(t)} y=${O} width=${C-f(t)} height=${S-O} />
        ${ve.map(d=>K`<line class="grid" x1=${x} x2=${C} y1=${A(d)} y2=${A(d)} /><text class="ax" x=${x-6} y=${A(d)+4} text-anchor="end">${d}°</text>`)}
        ${Ze.map(d=>K`<line class="vgrid" x1=${f(d)} x2=${f(d)} y1=${O} y2=${S} />
          <text class="ax" x=${f(d)} y=${S+14} text-anchor="middle">${Je(d)}</text>
          ${new Date(d).getHours()===0?K`<text class="ax day" x=${f(d)} y=${S+27} text-anchor="middle">${et(d)}</text>`:u}`)}
        ${c.map(d=>K`<rect class="heat" x=${f(d.t0)} y=${O} width=${Math.max(1,f(d.t1)-f(d.t0))} height=${S-O-X-2} />
          <rect x=${f(d.t0)} y=${S-X} width=${Math.max(1,f(d.t1)-f(d.t0))} height=${X} rx="2" fill=${L.heat} />`)}
        <path class="set" d=${ie(_)} stroke=${L.night} stroke-dasharray="6 4" />
        <path class="set" d=${ie(m)} stroke=${L.day} stroke-dasharray="6 4" />
        <path class="set prog" d=${ie(s)} stroke=${L.prog} />
        <path class="temp" d=${Ve} stroke=${L.temp} />
        <line class="now" x1=${f(t)} x2=${f(t)} y1=${O} y2=${S} />
        <text class="ax now-l" x=${f(t)+4} y=${O+10}>adesso</text>
        ${k!==null?K`<line class="cursor" x1=${f(k)} x2=${f(k)} y1=${O} y2=${S} />
          ${I?.t!=null?K`<circle cx=${f(k)} cy=${A(I.t)} r="4" fill=${L.temp} />`:u}`:u}
      </svg>
      <div class="readout">
        ${k===null||!I?l`<span class="muted">Tocca il grafico per leggere i valori.</span>`:l`<b>${new Date(k).toLocaleString("it-IT",{weekday:"short",hour:"2-digit",minute:"2-digit"})}</b>
              ${I.t!==null?l`<span>casa <b>${h(I.t)} °C</b></span>`:u}
              <span>programma <b>${I.p===null?"fuori fascia":`${h(I.p)} \xB0C`}</b></span>
              ${I.f!==null?l`<span>minima di ${I.k} <b>${h(I.f)} °C</b></span>`:u}
              ${k<=t?l`<span>${I.h?"chiedeva calore":"fermo"}</span>`:l`<span class="muted">previsto</span>`}`}
      </div>
      <div class="legend">
        <span><i style="background:${L.temp}"></i>Casa</span>
        <span><i style="background:${L.prog}"></i>Programma</span>
        ${e.floor_enabled?l`<span><i class="dash" style="border-color:${L.day}"></i>Minima di giorno ${h(e.floor_day)} °C</span>
              <span><i class="dash" style="border-color:${L.night}"></i>Minima di notte ${h(e.floor_night)} °C (${e.floor_night_start}–${e.floor_night_end})</span>`:l`<span class="muted">Minime spente</span>`}
        <span><i style="background:${L.heat}"></i>Chiedeva calore</span>
      </div>
      ${this.info.schedule.enabled?u:l`<div class="note">Programma spento: nessuna fascia.</div>`}
      <div class="note">Programma e minime sono quelli impostati adesso, anche per le ore passate. A destra di «adesso» quelli previsti.</div>`}render(){return!this.hass||!this.info?u:l`
      <div class="backdrop" @click=${e=>e.target===e.currentTarget&&this._close()}>
        <div class="panel wide" role="dialog" aria-modal="true" aria-label="Grafico della temperatura">
          <div class="head">
            <div class="title">Temperatura della casa</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="chips" role="group" aria-label="Periodo">
              ${pe.map(e=>l`<button class=${e.hours===this._hours?"chip on":"chip"} aria-pressed=${e.hours===this._hours?"true":"false"} @click=${()=>this._setHours(e.hours)}>${e.label}</button>`)}
            </div>
            ${this._error?l`<div class="err">${this._error}</div>`:u}
            <div class="chart ${this._busy?"busy":""}">${this._chart()}</div>
          </div>
        </div>
      </div>`}};M.styles=[H,R`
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
    `],g([z({attribute:!1})],M.prototype,"hass",2),g([z({attribute:!1})],M.prototype,"info",2),g([v()],M.prototype,"_hours",2),g([v()],M.prototype,"_temp",2),g([v()],M.prototype,"_heat",2),g([v()],M.prototype,"_busy",2),g([v()],M.prototype,"_error",2),g([v()],M.prototype,"_cursor",2),g([v()],M.prototype,"_w",2);customElements.get("termostato-history-dialog")||customElements.define("termostato-history-dialog",M);var Ue=.5,E=class extends N{constructor(){super(...arguments);this.embedded=!1;this._config={type:"custom:termostato-card"};this._info=null;this._error="";this._now=Date.now();this._pending=null;this._ratePts=[];this._rateAt=0;this._rateBusy=!1;this._loadedAt=0;this._loading=!1;this._syncers=new Set;this._cmdError=null;this._cancelling=!1}setConfig(e){this._config={...e},this.embedded=e.embedded===!0,this._info=null,this._loadedAt=0}getCardSize(){return 5}static getStubConfig(){return{type:"custom:termostato-card"}}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this._now=Date.now(),15e3)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick),this._writeTimer&&window.clearTimeout(this._writeTimer)}willUpdate(){for(let e of this._syncers)e()}updated(){this.hass&&!this._loading&&(!this._info||Date.now()-this._loadedAt>5*6e4)&&this._loadInfo(),this.hass&&this._info&&Q(this._info)&&!this._rateBusy&&Date.now()-this._rateAt>3*6e4&&this._loadRate()}async _loadRate(){let e=this._info?Q(this._info):null;if(e){this._rateBusy=!0,this._rateAt=Date.now();try{let t=Date.now(),i=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(t-40*6e4).toISOString(),end_time:new Date(t).toISOString(),entity_ids:[e],include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0});this._ratePts=Y(i[e])}catch{this._ratePts=[]}finally{this._rateBusy=!1}}}async _loadInfo(){this._loading=!0;try{let e={type:"termostato_riscaldamento/info"};this._config.entry_id&&(e.entry_id=this._config.entry_id),this._info=await this.hass.callWS(e),this._error=""}catch(e){let t=e instanceof Error?e.message:e?.message??String(e);this._error=`Termostato non configurato o integrazione non caricata (${t}).`}finally{this._loadedAt=Date.now(),this._loading=!1}}_refreshSoon(){this._loadedAt=0,this._loadInfo()}async _ws(e){try{return await this.hass.callWS({...e,entry_id:this._info?.entry_id}),this._cmdError=null,!0}catch(t){let a=t instanceof Error?t.message:t?.message??String(t);return this._cmdError={text:`Comando non riuscito: ${a}`,until:Date.now()+6e4},!1}finally{this._refreshSoon()}}async _cancelPlan(){this._cancelling=!0,await this._ws({type:"termostato_riscaldamento/timer",minutes:0,only_booked:!0}),this._cancelling=!1}async _open(e){if(!this._info)return;for(;this._loading;)await new Promise(i=>setTimeout(i,50));if(await this._loadInfo(),!this._info)return;let t=document.createElement(e);t.hass=this.hass,t.info=this._info,t.addEventListener("saved",()=>this._refreshSoon()),t.addEventListener("failed",i=>{this._cmdError={text:i.detail,until:Date.now()+6e4},this._refreshSoon()}),document.body.appendChild(t);let a=()=>{t.isConnected&&(t.hass=this.hass)};this._syncers.add(a),t.addEventListener("closed",()=>this._syncers.delete(a))}_live(){let e=this._info,t=this.hass.states[e.sources.climate],a=t?.attributes??{},i=!!t&&t.state!=="unavailable"&&t.state!=="unknown",s=e.entities.modo?this.hass.states[e.entities.modo]:void 0,r=s?.attributes??{},p=["programma","fuori_programma","manuale","timer","spento"].includes(String(s?.state))?s.state:e.mode,m=P(a.current_temperature),_=!e.panel&&e.sources.temperature_sensor?P(this.hass.states[e.sources.temperature_sensor]?.state):null;_!==null&&(m=_);let c=r.prossimo_evento??e.next_event?.time??null,b=r.prossima_azione?r.prossima_azione==="riscaldamento"?"set":"idle":e.next_event?.kind??"idle",w=r.timer_fino??e.timer_until,$=r.regola_col_sensore===!0||s===void 0&&e.room_control?.active===!0;return{available:i,mode:p,hvac:t?.state??e.hvac_mode,action:($?r.azione_termostato:void 0)??a.hvac_action??e.hvac_action,target:($?P(r.obiettivo):null)??P(a.temperature)??e.target,current:m??e.current,next:c?{kind:b,time:Date.parse(c),temp:P(r.prossima_temperatura)??e.next_event?.temp??null}:null,timerUntil:w?Date.parse(w):null,timerTemp:P(r.temperatura_timer)??e.timer_temp,plan:Z(r,e.timer),scheduleOn:J(r,e.schedule.enabled),question:s===void 0?e.question:r.domanda,away:r.assenza_attiva===!0||s===void 0&&e.away_applied,waitPuffer:r.puffer_in_attesa===!0||s===void 0&&e.puffer?.waiting===!0,floor:s!==void 0?P(r.minima)===null?null:{temp:P(r.minima),kind:r.minima_tipo==="notte"?"notte":"giorno",until:P(r.minima_fino_a)??P(r.minima),calling:r.minima_scalda===!0}:e.floor??null}}_bump(e,t){let a=this._info.settings,i=this._pending&&this._pending.until>Date.now()?this._pending.value:t,s=q(i+e*Ue,a.min_target,a.max_target,Ue);this._pending={value:s,until:Date.now()+8e3},this._writeTimer&&window.clearTimeout(this._writeTimer),this._writeTimer=window.setTimeout(()=>{let r=this._pending?.value??s;this._ws({type:"termostato_riscaldamento/target",temperature:r})},600)}async _setMode(e){if(e==="programma"&&this._info&&this._info.schedule.slots.length===0){this._open("termostato-schedule-dialog");return}await this._ws({type:"termostato_riscaldamento/mode",mode:e})}_modeButton(e,t,a,i,s=!1){return l`<button class=${a?s?"mb on warn":"mb on":"mb"} aria-pressed=${a?"true":"false"} aria-label=${e} title=${e} @click=${i}>
      <ha-icon icon=${t}></ha-icon><span>${e}</span>
    </button>`}render(){if(!this.hass)return u;let e=this._config.title??this._info?.title??"Termostato";if(this._error&&!this._info)return this._wrap(l`<div class="pad"><div class="title">${e}</div><div class="errbox">${this._error}</div></div>`);if(!this._info)return this._wrap(l`<div class="pad"><div class="title">${e}</div><div class="muted">Carico…</div></div>`);let t=this._info,a=t.settings,i=this._live(),r=(this._pending&&this._pending.until>this._now?this._pending.value:null)??i.target,p=ke(i.current,r,a),m=Se(i.mode,{target:r,expected:t.expected,timerUntil:i.timerUntil,timerTemp:i.timerTemp,next:i.next,awayApplied:i.away,antigelo:a.antigelo,floor:i.floor},this._now);i.away||(m.text+=ze(i.question));let _=i.action==="heating",c=t.entities.sta_scaldando?this.hass.states[t.entities.sta_scaldando]:void 0,b=c?.last_changed?Date.parse(c.last_changed):null,w=Q(t)?Fe(this._ratePts,this._now,i.current,Number.isFinite(b)?b:null):null,$=qe({available:i.available,waitPuffer:i.waitPuffer,heating:_,mode:i.mode,target:i.target},a.antigelo,i.floor),x=i.mode==="programma"||i.mode==="fuori_programma",y=$e(i.mode,i.available);return this._wrap(l`
      <div class="pad">
        <div class="top">
          <div class="title">${e}<span class="clock">${new Date(this._now).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}</span></div>
          <div class="pill ${$[1]}"><i></i>${$[0]}</div>
        </div>

        <div class="cols">
          <div class="left">
            <div class="gauge" role="button" tabindex="0" aria-label="Grafico della temperatura della casa"
              @click=${()=>void this._open("termostato-history-dialog")}
              @keydown=${C=>(C.key==="Enter"||C.key===" ")&&void this._open("termostato-history-dialog")}>
              ${xe(Oe(p))}
              <div class="read">
                <div class="big">${h(i.current)}<span> °C</span>${w?l`<b class="arr ${w.trend}" aria-hidden="true">${w.trend==="up"?"\u25B2":w.trend==="down"?"\u25BC":"="}</b>`:u}</div>
                ${w?l`<div class="rate ${w.trend}">${De(w)}</div>`:u}
              </div>
            </div>
          </div>
          <div class="right">
            <div class="stepper" role="group" aria-label="Obiettivo">
              <button class="st" aria-label="Diminuisci l'obiettivo" ?disabled=${!y} @click=${()=>this._bump(-1,r??a.default_target)}>−</button>
              <div class="tv">${h(r??a.default_target)}<span> °C</span></div>
              <button class="st" aria-label="Aumenta l'obiettivo" ?disabled=${!y} @click=${()=>this._bump(1,r??a.default_target)}>+</button>
            </div>
            ${i.available&&!y?l`<div class="hintline">Spento: scegli Manuale per regolare la temperatura</div>`:u}
            <div class="modes" role="group" aria-label="Modalità">
              ${this._modeButton(V.programma,"mdi:calendar-clock",x,()=>void this._setMode("programma"),i.mode==="fuori_programma")}
              ${this._modeButton(V.manuale,"mdi:hand-back-right-outline",i.mode==="manuale",()=>void this._setMode("manuale"))}
              ${this._modeButton(V.timer,"mdi:timer-outline",i.mode==="timer",()=>void this._open("termostato-timer-dialog"))}
              ${this._modeButton(V.spento,"mdi:snowflake",i.mode==="spento",()=>void this._setMode("spento"))}
            </div>
          </div>
        </div>

        <div class="lrow">
          <div class="line ${m.tone}"><ha-icon icon=${m.icon}></ha-icon><span>${m.text}</span></div>
          <button class="btn icon" aria-label="Modifica il programma settimanale" @click=${()=>void this._open("termostato-schedule-dialog")}><ha-icon icon="mdi:calendar-edit"></ha-icon></button>
          <button class="btn icon" aria-label="Preferenze del termostato" @click=${()=>void this._open("termostato-settings-dialog")}><ha-icon icon="mdi:cog"></ha-icon></button>
        </div>
        <div class="rows">
        ${i.plan&&!i.plan.running?l`<div class="plan"><ha-icon icon="mdi:timer-outline"></ha-icon><span>${ee("termostato",i.plan,this._now,i.plan.temp!=null?h(i.plan.temp):null)}${i.plan.stale?" \xB7 il termostato a muro non risponde":""}</span>
              <button class="btn" ?disabled=${this._cancelling} @click=${()=>void this._cancelPlan()}>${this._cancelling?"Aspetto la conferma\u2026":"Annulla"}</button></div>`:u}
        ${i.available&&i.mode==="spento"&&!i.scheduleOn&&t.schedule.slots.length?l`<div class="plan warn"><ha-icon icon="mdi:calendar-remove"></ha-icon><span>Antigelo: il programma è fermo, le fasce non partono.</span>
              <button class="btn" @click=${()=>void this._setMode("programma")}>Riprendi il programma</button></div>`:u}
        ${this._cmdError&&this._cmdError.until>this._now?l`<div class="errbox" role="alert">${this._cmdError.text}</div>`:this._error?l`<div class="errbox">${this._error}</div>`:u}
        </div>
      </div>
    `)}_wrap(e){return this.embedded?l`<div class="embed">${e}</div>`:l`<ha-card>${e}</ha-card>`}};E.styles=R`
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
    .plan { display: flex; align-items: center; gap: 10px; margin-top: 8px; padding: 6px 8px 6px 12px; border-radius: 12px; background: rgba(96, 165, 250, 0.16); font-size: 0.88rem; line-height: 1.3; }
    .rows { display: flex; flex-wrap: wrap; gap: 0 8px; }
    .rows > * { flex: 1 1 340px; min-width: 0; box-sizing: border-box; }
    .rows > .errbox { flex-basis: 100%; }
    .plan.warn { background: rgba(245, 158, 11, 0.18); }
    .plan span { flex: 1; min-width: 0; }
    .plan ha-icon { flex: none; --mdc-icon-size: 20px; }
    .plan .btn { flex: none; min-height: 48px; padding: 6px 14px; border: 1px solid var(--divider-color, #ccc); border-radius: 12px; background: var(--card-background-color, #fff); color: inherit; font-size: 0.9rem; font-weight: 600; cursor: pointer; }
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
      .rows { grid-area: errore; }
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
      .rows { grid-area: errore; }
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
  `,g([z({attribute:!1})],E.prototype,"hass",2),g([z({type:Boolean,reflect:!0})],E.prototype,"embedded",2),g([v()],E.prototype,"_config",2),g([v()],E.prototype,"_info",2),g([v()],E.prototype,"_error",2),g([v()],E.prototype,"_now",2),g([v()],E.prototype,"_pending",2),g([v()],E.prototype,"_ratePts",2),g([v()],E.prototype,"_cmdError",2),g([v()],E.prototype,"_cancelling",2);export{E as TermostatoCard};
