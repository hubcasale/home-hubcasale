import{a as Y,b as xe}from"./chunk-JXJE7AHN.js";import{c as ye,d as J,e as ee,f as te}from"./chunk-H3RRVF4Y.js";import{a as we}from"./chunk-QBRA5FMC.js";import{e as V}from"./chunk-ZQFGCVDL.js";import"./chunk-WPP4IH5A.js";import{a as y,b as _}from"./chunk-OV7G7NEI.js";import{a as E,d as l,e as K,g as p,i as L}from"./chunk-XC6FRBCH.js";import{a as h}from"./chunk-LO2NM3CE.js";var X={programma:"Programma",fuori_programma:"Fuori programma",manuale:"Manuale",timer:"Timer",spento:"Spento"};function I(o){if(o==null||o===""||typeof o=="boolean")return null;let s=typeof o=="number"?o:Number(String(o).replace(",","."));return Number.isFinite(s)?s:null}function u(o){if(o==null||!Number.isFinite(o))return"\u2013";let s=Math.round(o*10)/10;return s.toLocaleString("it-IT",{minimumFractionDigits:Number.isInteger(s)?0:1,maximumFractionDigits:1})}function it(o){let s=Math.max(0,Math.round(o/6e4)),e=Math.floor(s/60),t=s%60;return e===0?`${t} min`:`${e} h ${String(t).padStart(2,"0")} min`}function W(o,s){let e=new Date(o),t=new Date(s),a=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(),i=Math.round((a(e)-a(t))/864e5),r=`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`,n=["dom","lun","mar","mer","gio","ven","sab"];return i===0?`oggi alle ${r}`:i===1?`domani alle ${r}`:`${n[e.getDay()]} ${e.getDate()} alle ${r}`}function ke(o,s){return s&&o!=="spento"}function q(o,s,e,t){let a=Math.min(e,Math.max(s,o)),i=(String(t).split(".")[1]??"").length;return Number((Math.round(a/t)*t).toFixed(i))}var ne=10,$e=28,ot="#3b82f6",nt="#22c55e",st="#f59e0b",rt="#9ca3af";function ze(o,s,e){let t=r=>Math.min(1,Math.max(0,(r-ne)/($e-ne))),a=s===null||s<=e.antigelo+.01,i=[];if(a)i.push({from:0,to:1,color:rt});else{let r=t(s-1),n=t(s+1);r>0&&i.push({from:0,to:r,color:ot}),i.push({from:r,to:n,color:nt}),n<1&&i.push({from:n,to:1,color:st})}return{min:ne,max:$e,arcs:i,needle:o===null?null:t(o),mark:a||s===null?null:t(s),idle:a}}function Se(o){return o==="aperta"?" \xB7 Casa vuota: chiesto sui telefoni":o==="continua"?" \xB7 Casa vuota, continua":""}function Ce(o,s,e){let t=s.floor??null,a=s.next?s.next.kind==="set"?`${W(s.next.time,e)} a ${u(s.next.temp)} \xB0C`:t?`${W(s.next.time,e)} a riposo (resta la minima)`:`${W(s.next.time,e)} antigelo ${u(s.antigelo)} \xB0C`:"";if(s.awayApplied&&o!=="timer")return{icon:"mdi:home-off",text:`Casa vuota: antigelo ${u(s.antigelo)} \xB0C. Puoi comunque scaldare a mano.`,tone:"accent"};if(t?.calling&&o!=="timer")return{icon:"mdi:thermometer-chevron-up",text:`Minima di ${t.kind}: la casa \xE8 sotto ${u(t.temp)} \xB0C, scalda fino a ${u(t.until)} \xB0C`,tone:"accent"};let i=s.target===null||s.target<=s.antigelo+.01,r=t&&i?` \xB7 minima ${u(t.temp)} \xB0C`:"";switch(o){case"timer":return{icon:"mdi:timer-outline",text:`Timer: ${u(s.timerTemp??s.target)} \xB0C${s.timerUntil!==null?` fino a ${W(s.timerUntil,e)} (tra ${it(s.timerUntil-e)})`:""}`,tone:"accent"};case"programma":return{icon:"mdi:calendar-check",text:`${a?`Prossimo cambio: ${a}`:"Programma attivo, senza altri cambi nella settimana"}${r}`,tone:"success"};case"fuori_programma":return{icon:"mdi:hand-back-right",text:`Cambiato a mano${a?`: il programma riprende ${a}`:""}`,tone:"warning"};case"manuale":return{icon:"mdi:hand-back-right-outline",text:`Manuale: mantiene ${u(s.target)} \xB0C finch\xE9 non lo cambi`,tone:"neutral"};default:return t?{icon:"mdi:thermometer-low",text:`Spento: tiene almeno ${u(t.temp)} \xB0C (minima di ${t.kind})`,tone:"neutral"}:{icon:"mdi:snowflake-thermometer",text:`Spento: resta l'antigelo a ${u(s.antigelo)} \xB0C`,tone:"neutral"}}}var ae=["Lun","Mar","Mer","Gio","Ven","Sab","Dom"],Me=["L","M","M","G","V","S","D"],Ee=[30,60,120,180,240,360];function O(o,s=!1){let e=/^(\d{1,2}):(\d{2})$/.exec(o.trim());if(!e||Number(e[2])>59)return null;let t=Number(e[1])*60+Number(e[2]);return t>=0&&t<=(s?1440:1439)?t:null}function se(o){if(o.days.length===0)return"Scegli almeno un giorno.";let s=O(o.start),e=O(o.end,!0);return s===null||e===null?"Orario non valido.":s===e?"Inizio e fine non possono coincidere.":!Number.isFinite(o.temp)||o.temp<5||o.temp>35?"La temperatura deve stare tra 5 e 35 \xB0C.":null}function Re(o){let s=O(o.start),e=O(o.end,!0);return s!==null&&e!==null&&e<=s}function Ae(o){let e=new Array(10080).fill(null);for(let a of o){let i=O(a.start),r=O(a.end,!0);if(i===null||r===null||i===r)continue;let n=r>i?r-i:1440-i+r;for(let d of a.days)if(!(d<0||d>6))for(let c=0;c<n;c++){let v=(d*1440+i+c)%10080,g=e[v];(g===null||a.temp>g)&&(e[v]=a.temp)}}let t=[];for(let a=0;a<7;a++){let i=[],r=0,n=null;for(let d=0;d<=1440;d++){let c=d<1440?e[a*1440+d]:null;c!==n&&(n!==null&&i.push({from:r,to:d,temp:n}),r=d,n=c)}t.push(i)}return t}function Te(o){let s=[...new Set(o)].sort((e,t)=>e-t);return s.length===7?"Tutti i giorni":s.length===5&&s.join()==="0,1,2,3,4"?"Lun\u2013Ven":s.length===2&&s.join()==="5,6"?"Sab\u2013Dom":s.map(e=>ae[e]).join(" ")}function Ie(o=20.5){return{days:[0,1,2,3,4],start:"07:00",end:"09:00",temp:o}}function re(o){let s=[];return o.slots.forEach((e,t)=>{let a=se(e);a&&s.push(`Fascia ${t+1}: ${a}`)}),o.slots.length>30&&s.push("Al massimo 30 fasce."),s}function Pe(o){let s=Math.min(1,Math.max(0,(o-15)/9));return`hsl(${(45-s*40).toFixed(0)} 85% ${(58-s*8).toFixed(0)}%)`}var le=[["mediana","Mediana","La stanza di mezzo: met\xE0 delle stanze \xE8 pi\xF9 calda, met\xE0 pi\xF9 fredda."],["estremi","Senza estremi","La media senza la stanza pi\xF9 calda e la pi\xF9 fredda (con almeno 4 sensori validi)."],["media","Media","La media di tutte le stanze."]];function Le(o){let s=o.trim().replace(/\.(?=\d{3}(\D|$))/g,"").replace(",","."),e=Number(s);return s===""||!Number.isFinite(e)?null:Math.min(5e3,Math.max(50,Math.round(e/10)*10))}function qe(o){return o==="mediana"?"mediana":o==="media"?"media di tutte":"media senza estremi"}function ce(o){let s=[];return o.antigelo<o.min_target||s.push("L'antigelo deve stare sotto l'obiettivo minimo."),o.min_target<o.max_target||s.push("L'obiettivo minimo deve stare sotto il massimo."),(o.default_target<o.min_target||o.default_target>o.max_target)&&s.push("L'obiettivo predefinito deve stare tra minimo e massimo."),o.notify_enabled&&o.notify_service.trim()!==""&&!o.notify_service.includes(".")&&s.push("Il servizio di annuncio va scritto come notify.nome."),o.boiler_program_pause&&!/^switch\.[a-z0-9_]+$/.test(o.boiler_program_switch.trim())&&s.push("Per sospendere il programma della caldaia indica il suo interruttore (switch.nome)."),o.pump_block_entity.trim()!==""&&!/^(switch|binary_sensor|input_boolean)\.[a-z0-9_]+$/.test(o.pump_block_entity.trim())&&s.push("Il blocco della pompa va scritto come switch.nome (o binary_sensor.nome)."),o.boiler_climate.trim()!==""&&!/^climate\.[a-z0-9_]+$/.test(o.boiler_climate.trim())&&s.push("La caldaia da accendere va scritta come climate.nome."),o.rooms&&(o.rooms.length>10&&s.push("Il termostato a muro tiene al massimo 10 stanze."),o.rooms.forEach((e,t)=>{e.name.trim()?e.name.includes("|")&&s.push(`Stanza \xAB${e.name}\xBB: il nome non pu\xF2 contenere \xAB|\xBB.`):s.push(`Stanza ${t+1}: manca il nome.`),/^sensor\.[a-z0-9_]+$/.test(e.entity.trim())||s.push(`Stanza \xAB${e.name||t+1}\xBB: il sensore va scritto come sensor.nome.`),e.topic&&/[+#]/.test(e.topic)&&s.push(`Stanza \xAB${e.name||t+1}\xBB: l'argomento MQTT non pu\xF2 contenere + o #.`),e.window&&!/^binary_sensor\.[a-z0-9_]+$/.test(e.window)&&s.push(`Stanza \xAB${e.name||t+1}\xBB: la finestra va scritta come binary_sensor.nome.`),e.plug&&!/^sensor\.[a-z0-9_]+$/.test(e.plug)&&s.push(`Stanza \xAB${e.name||t+1}\xBB: la presa va scritta come sensor.nome (il sensore della potenza).`)})),o.valves_ask&&((o.valves_stop??.1)>=(o.valves_start??.3)&&s.push("Stanze e pompa: \xAB\xE8 arrivata\xBB deve stare sotto lo scarto che fa partire la pompa."),(o.valves_single??1)<(o.valves_start??.3)&&s.push("Stanze e pompa: lo scarto di una stanza sola non pu\xF2 essere pi\xF9 piccolo di quello di pi\xF9 stanze.")),o.floor_enabled&&((o.floor_day<o.antigelo||o.floor_night<o.antigelo)&&s.push("Le temperature minime non possono stare sotto l'antigelo."),(o.floor_day+o.floor_hysteresis>o.max_target||o.floor_night+o.floor_hysteresis>o.max_target)&&s.push("Minima pi\xF9 isteresi deve restare sotto l'obiettivo massimo."),(O(o.floor_night_start)===null||O(o.floor_night_end)===null)&&s.push("Gli orari della notte vanno scritti come 22:00.")),s}function Ne(o,s=[]){let e=o.filter(c=>!s.includes(c.entity));if(!o.length)return"Nessuna stanza di Better Thermostat trovata.";let t=c=>c.readable&&!c.out?c.target-c.temp:0,a=c=>`${c.name} ${u(c.temp)} su ${u(c.target)}${c.opening===null?"":` (${Math.round(c.opening)} %)`}`,i=e.filter(c=>t(c)>.001).sort((c,v)=>t(v)-t(c)),r=e.filter(c=>c.out).map(c=>c.name),n=e.filter(c=>!c.readable).map(c=>c.name),d=[i.length?`Sotto l'obiettivo: ${i.map(a).join(", ")}.`:n.length+r.length===0?"Tutte le stanze sono arrivate.":"Le altre stanze sono arrivate."];return n.length===e.length&&e.length&&d.shift(),r.length&&d.push(`Spente o con la finestra aperta: ${r.join(", ")}.`),n.length&&d.push(`Non si leggono: ${n.join(", ")}.`),d.join(" ")}function de(o,s){let e=s.trim();if(!e)return null;let t={below:null,above:null,origin:"",waitEntity:null,waitOn:!0},a=/^[a-z_]+\.(.+)_pompa_bloccata$/.exec(e);if(!a)return t;let i=c=>{let v=Number.parseFloat(o[c]?.state??"");return Number.isFinite(v)?v:null},r=o[`sensor.${a[1]}_pompa_soglie`]?.state??"",n=`switch.${a[1]}_pompa_attende_il_puffer_caldo`,d=o[`switch.${a[1]}_pompa_attende_la_carica_dopo_la_ripartenza`]?.state==="on";return{below:i(`number.${a[1]}_pompa_blocco_sotto`),above:i(`number.${a[1]}_pompa_libera_sopra`),origin:["unknown","unavailable"].includes(r)?"":r,waitEntity:o[n]?n:null,waitOn:o[n]?.state!=="off",...d?{restartWait:{bdx:i(`number.${a[1]}_pompa_dopo_la_ripartenza_libera_con_b_dx_da`),cdxMargin:i(`number.${a[1]}_pompa_dopo_la_ripartenza_c_dx_prima_del_set`)}}:{}}}function De(o){if(o.restartWait){let e=o.restartWait.bdx===null?"":` finch\xE9 b-dx (PUF.H) arriva a ${u(o.restartWait.bdx)} \xB0C`,t=o.restartWait.cdxMargin===null?"":` (parte comunque quando a c-dx, PUF.L, mancano ${u(o.restartWait.cdxMargin)} \xB0C al set puffer)`;return`La centralina ferma la pompa solo quando la caldaia riparte,${e}${t}, e mentre la caldaia scalda l'acqua calda. Il resto del tempo la pompa parte appena il termostato chiama.`}if(!o.waitOn)return"Attesa del puffer spenta sulla centralina: la pompa parte appena il termostato chiama (resta ferma solo durante il sanitario).";if(o.below===null)return"Il blocco del puffer lo fa un altro dispositivo.";let s=o.above===null?"":`, libera sopra ${u(o.above)} \xB0C`;return`Il blocco del puffer lo fa la centralina: pompa ferma sotto ${u(o.below)} \xB0C${s}.`}function Fe(o,s,e=null){return o.available?o.waitPuffer?["Attende il puffer","warn"]:o.heating?["Sta scaldando","warn"]:o.mode==="spento"||o.target===null||o.target<=s+.01?e?[`Minima ${u(e.temp)} \xB0C`,"idle"]:["Termostato spento","idle"]:["A temperatura","ok"]:["Non disponibile","bad"]}function Be(o,s,e,t=null,a=30,i=10,r=.1){let n=o.filter(f=>Number.isFinite(f.v)&&f.t<=s).sort((f,M)=>f.t-M.t);if(e!==null&&Number.isFinite(e)&&n.push({t:s,v:e}),n.length<2)return null;let d=s-a*6e4;if(t!==null&&t>d&&(d=Math.min(t,s-i*6e4)),n[0].t>s-i*6e4)return null;d=Math.max(d,n[0].t);let c=[],v=[],g=0,b=n[0].v;for(let f=d;f<=s;f+=6e4){for(;g<n.length&&n[g].t<=f;)b=n[g++].v;c.push((f-d)/36e5),v.push(b)}if(c.length<3)return null;let x=c.length,C=c.reduce((f,M)=>f+M,0)/x,A=v.reduce((f,M)=>f+M,0)/x,N=0,k=0;for(let f=0;f<x;f++)N+=(c[f]-C)*(v[f]-A),k+=(c[f]-C)**2;if(k===0)return null;let $=N/k;return{rate:$,trend:$>=r?"up":$<=-r?"down":"flat"}}function Oe(o){if(!o)return"";if(o.trend==="flat")return"stabile";let s=Math.abs(o.rate).toFixed(1).replace(".",",");return o.trend==="up"?`sale di ${s} \xB0C/h`:`perde ${s} \xB0C/h`}function Q(o){return o.panel?o.panel.entities.casa_stanze??null:o.sources.temperature_sensor}function j(o,s){let e=Math.PI*(1-o);return[110+s*Math.cos(e),102-s*Math.sin(e)]}function lt(o,s,e){let[t,a]=j(o,86),[i,r]=j(s,86);return`<path d="M${t.toFixed(1)} ${a.toFixed(1)} A86 86 0 0 1 ${i.toFixed(1)} ${r.toFixed(1)}" fill="none" stroke="${e}" stroke-width="14"/>`}function He(o){let s=o.arcs.map(c=>lt(c.from,c.to,c.color)).join(""),e="";if(o.needle!==null){let[c,v]=j(o.needle,66);e=`<line x1="110" y1="102" x2="${c.toFixed(1)}" y2="${v.toFixed(1)}" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="110" cy="102" r="5" fill="currentColor"/>`}let t="";if(o.mark!==null){let[c,v]=j(o.mark,97),[g,b]=j(o.mark,75);t=`<line x1="${c.toFixed(1)}" y1="${v.toFixed(1)}" x2="${g.toFixed(1)}" y2="${b.toFixed(1)}" stroke="currentColor" stroke-width="3"/>`}let[a,i]=j(0,88),[r,n]=j(1,88),d=`<text x="${a.toFixed(0)}" y="${(i+16).toFixed(0)}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${o.min}</text><text x="${r.toFixed(0)}" y="${(n+16).toFixed(0)}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${o.max}</text>`;return`<svg viewBox="0 0 220 118" role="img" aria-label="Temperatura ambiente e obiettivo">${s}${t}${e}${d}</svg>`}var H=E`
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
`;var D=class extends L{constructor(){super(...arguments);this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._sch=JSON.parse(JSON.stringify(this.info.schedule))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}get _limits(){let e=this.info.settings;return{min:e.min_target,max:e.max_target}}_patch(e,t){this._sch={...this._sch,slots:this._sch.slots.map((a,i)=>i===e?{...a,...t}:a)}}_toggleDay(e,t){let a=this._sch.slots[e].days;this._patch(e,{days:a.includes(t)?a.filter(i=>i!==t):[...a,t].sort((i,r)=>i-r)})}_bumpTemp(e,t){let{min:a,max:i}=this._limits;this._patch(e,{temp:q(this._sch.slots[e].temp+t*.5,a,i,.5)})}_add(){this._sch={...this._sch,slots:[...this._sch.slots,Ie(this.info.settings.default_target)]}}_remove(e){this._sch={...this._sch,slots:this._sch.slots.filter((t,a)=>a!==e)}}_duplicate(e){let t=JSON.parse(JSON.stringify(this._sch.slots[e]));this._sch={...this._sch,slots:[...this._sch.slots.slice(0,e+1),t,...this._sch.slots.slice(e+1)]}}async _save(){let e=re(this._sch);if(e.length){this._error=e[0];return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/schedule",entry_id:this.info.entry_id,schedule:this._sch}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Impossibile salvare: ${t instanceof Error?t.message:t?.message??String(t)}`}finally{this._busy=!1}}_week(){let e=Ae(this._sch.slots);return l`
      <div class="week" aria-label="Vista della settimana">
        ${e.map((t,a)=>l`
            <div class="wd"><span>${ae[a]}</span>
              <div class="wbar">${t.map(i=>l`<i title="${u(i.temp)} °C" style="left:${i.from/1440*100}%;width:${(i.to-i.from)/1440*100}%;background:${Pe(i.temp)}"></i>`)}</div>
            </div>`)}
        <div class="wd axis"><span></span><div class="wax"><b>0</b><b>6</b><b>12</b><b>18</b><b>24</b></div></div>
        <div class="legend">Più scuro = più caldo. Fuori dalle fasce: antigelo ${u(this.info.settings.antigelo)} °C.</div>
      </div>`}render(){if(!this._sch)return p;let e=re(this._sch);return l`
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
            ${this._sch.slots.length===0?l`<div class="empty">Nessuna fascia: aggiungine una.</div>`:p}
            ${this._sch.slots.map((t,a)=>{let i=se(t);return l`
                <div class="slot ${i?"bad":""}">
                  <div class="days" role="group" aria-label="Giorni">
                    ${Me.map((r,n)=>l`<button class=${t.days.includes(n)?"day on":"day"} aria-label=${ae[n]} aria-pressed=${t.days.includes(n)?"true":"false"} @click=${()=>this._toggleDay(a,n)}>${r}</button>`)}
                  </div>
                  <div class="times">
                    <label>Da<input type="time" .value=${t.start} @change=${r=>this._patch(a,{start:r.target.value})} /></label>
                    <label>A<input type="time" .value=${t.end} @change=${r=>this._patch(a,{end:r.target.value})} /></label>
                    <div class="tmp" role="group" aria-label="Temperatura della fascia">
                      <button class="st" aria-label="Meno caldo" @click=${()=>this._bumpTemp(a,-1)}>−</button>
                      <b>${u(t.temp)} °C</b>
                      <button class="st" aria-label="Più caldo" @click=${()=>this._bumpTemp(a,1)}>+</button>
                    </div>
                  </div>
                  <div class="foot2">
                    <div class="sum">${i??`${Te(t.days)}${Re(t)?" \xB7 finisce il giorno dopo":""}`}</div>
                    <button class="mini" aria-label="Duplica fascia" @click=${()=>this._duplicate(a)}>⧉</button>
                    <button class="mini del" aria-label="Elimina fascia" @click=${()=>this._remove(a)}>🗑</button>
                  </div>
                </div>`})}
            <button class="btn add" @click=${()=>this._add()}>+ Aggiungi fascia</button>

            ${e.length?l`<div class="err">${e[0]}</div>`:p}
            ${this._error?l`<div class="err">${this._error}</div>`:p}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||e.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>
    `}};D.styles=[H,E`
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
    `],h([y({attribute:!1})],D.prototype,"hass",2),h([y({attribute:!1})],D.prototype,"info",2),h([_()],D.prototype,"_sch",2),h([_()],D.prototype,"_busy",2),h([_()],D.prototype,"_error",2);customElements.get("termostato-schedule-dialog")||customElements.define("termostato-schedule-dialog",D);var F=class extends L{constructor(){super(...arguments);this._temp=20.5;this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey);let e=this.info.settings,t=this.info.target!==null&&this.info.target>e.antigelo+.01&&this.info.hvac_mode!=="off",a=this._timer(),i=a&&!a.running&&a.temp!=null?a.temp:this._running()&&this.info.timer_temp!==null?this.info.timer_temp:t&&this.info.target!==null?this.info.target:e.default_target;this._temp=q(i,e.min_target,e.max_target,.5)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_attrs(){return this.info.entities.modo?this.hass.states[this.info.entities.modo]?.attributes:void 0}_timer(){return J(this._attrs(),this.info.timer)}_now(){let e=this._attrs(),t=e!==void 0&&"timer_fino"in e,a=(t?e.timer_fino:this.info.timer_until)??null,i=t?typeof e.temperatura_timer=="number"?e.temperatura_timer:null:this.info.timer_temp;return{until:a?Date.parse(a):null,temp:i}}_running(){let{until:e}=this._now();return e!==null&&e>Date.now()}async _applyTemp(){this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/target",entry_id:this.info.entry_id,temperature:this._temp}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){this._error=`Impossibile cambiare la temperatura: ${e instanceof Error?e.message:e?.message??String(e)}`,this.isConnected||this.dispatchEvent(new CustomEvent("failed",{detail:this._error}))}finally{this._busy=!1}}async _send(e){this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/timer",entry_id:this.info.entry_id,...e}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Timer non impostato: ${t instanceof Error?t.message:t?.message??String(t)}`,this.isConnected||this.dispatchEvent(new CustomEvent("failed",{detail:this._error}))}finally{this._busy=!1}}_conferma(e){let t=this.info.timer_plan===!0;this._send({minutes:e.minutes,...e.temp!==null?{temperature:e.temp}:{},...t?{start:e.start,after:e.after}:{}})}_bump(e){let t=this.info.settings;this._temp=q(this._temp+e*.5,t.min_target,t.max_target,.5)}render(){if(!this.info)return p;let e=Date.now(),t=this.info.settings,{until:a,temp:i}=this._now(),r=this._running(),n=this._timer(),d=ee(this._attrs(),this.info.schedule.enabled),c=n&&!n.running?n:null,v=b=>b?ye("termostato",b,d,this.info.schedule.slots,e):"",g=i!==null&&Math.abs(this._temp-i)<.01;return l`
      <div class="backdrop" @click=${b=>b.target===b.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Timer del riscaldamento">
          <div class="head">
            <div class="title">Timer del riscaldamento</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${r?l`<div class="active">
                    <span>In corso: ${u(i)} °C fino a ${W(a,e)}.${v(n)}</span>
                    <button class="btn big" ?disabled=${this._busy} @click=${()=>void this._send({minutes:0})}>Ferma adesso</button>
                  </div>
                  <div class="tmp">
                    <button class="st" aria-label="Meno caldo" @click=${()=>this._bump(-1)}>−</button>
                    <button class="btn primary apply" ?disabled=${this._busy||g} @click=${()=>void this._applyTemp()}>${g?`${u(this._temp)} \xB0C`:`Cambia a ${u(this._temp)} \xB0C`}</button>
                    <button class="st" aria-label="Più caldo" @click=${()=>this._bump(1)}>+</button>
                  </div>
                  <div class="again">Oppure imposta un timer nuovo</div>`:c?l`<div class="active">
                    <span>${te("termostato",c,e,c.temp!=null?u(c.temp):null)}.${v(c)}${c.stale?" Il termostato a muro ora non risponde.":""}</span>
                    <button class="btn big" ?disabled=${this._busy} @click=${()=>void this._send({minutes:0,only_booked:!0})}>Annulla</button>
                  </div>`:p}
            <hh-timer-form
              kind="termostato"
              .slots=${this.info.schedule.slots}
              .scheduleEnabled=${d}
              .presets=${Ee}
              .minMinutes=${15}
              .maxMinutes=${t.timer_max_hours*60}
              .temp=${this._temp}
              .tempRange=${[t.min_target,t.max_target]}
              .antigelo=${t.antigelo}
              .planned=${this.info.timer_plan===!0}
              .existing=${r||c?n??{start:"",end:"",minutes:0,after:"prima",running:!0}:null}
              .busy=${this._busy}
              .error=${this._error}
              .now=${e}
              @conferma=${b=>this._conferma(b.detail)}
            ></hh-timer-form>
            ${this.info.timer_plan!==!0?l`<div class="hint">Finito il tempo il termostato torna al programma, se è attivo, altrimenti all'antigelo (${u(t.antigelo)} °C).${this.info.panel?" Per scegliere l'orario di partenza e cosa fare dopo aggiorna il termostato a muro.":""}</div>`:p}
          </div>
        </div>
      </div>
    `}};F.styles=[H,E`
      .hint { margin-top: 28px; }
      .active { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; margin-bottom: 14px; border-radius: 14px; background: rgba(96, 165, 250, 0.16); font-size: 0.95rem; line-height: 1.35; }
      .big { flex: none; min-height: 52px; padding: 8px 16px; font-size: 1rem; }
      .tmp { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 14px; }
      .st { flex: none; width: 52px; height: 52px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.6rem; line-height: 1; cursor: pointer; }
      .apply { min-width: 170px; min-height: 52px; font-size: 1rem; }
      .apply:disabled { background: transparent; color: inherit; opacity: 1; font-size: 1.4rem; font-weight: 700; }
      .again { margin: 0 0 12px; padding-top: 12px; border-top: 1px solid var(--divider-color, #e0e0e0); font-size: 0.9rem; color: var(--secondary-text-color, #727272); }
      .hint { margin-top: 10px; font-size: 0.8rem; color: var(--secondary-text-color, #727272); line-height: 1.35; }
    `],h([y({attribute:!1})],F.prototype,"hass",2),h([y({attribute:!1})],F.prototype,"info",2),h([_()],F.prototype,"_temp",2),h([_()],F.prototype,"_busy",2),h([_()],F.prototype,"_error",2);customElements.get("termostato-timer-dialog")||customElements.define("termostato-timer-dialog",F);var me={block_temperature:{title:"Temperature",what:"Le temperature che il termostato usa: l'antigelo quando nessuno \xE8 in fascia, i limiti dell'obiettivo e il valore da cui si parte.",when:"Cambiale se l'antigelo ti sembra troppo basso o se vuoi evitare obiettivi troppo alti o troppo bassi dai pulsanti + e \u2212."},antigelo:{title:"Temperatura antigelo",what:"La temperatura a cui il termostato si porta fuori dal programma, a timer finito e a casa vuota.",when:"Protegge tubi e muri dal gelo senza scaldare la casa.",suggested:"5 \xB0C. Sali a 7-8 \xB0C se hai muri o tubi esposti."},min_target:{title:"Obiettivo minimo",what:"Il valore pi\xF9 basso che puoi scegliere con \u2212 o nel timer.",when:"Evita di scendere per sbaglio sotto una temperatura che non vuoi.",suggested:"10 \xB0C."},max_target:{title:"Obiettivo massimo",what:"Il valore pi\xF9 alto che puoi scegliere con + o nel timer.",when:"Evita sprechi se il tablet viene toccato per sbaglio.",suggested:"23 \xB0C."},default_target:{title:"Obiettivo predefinito",what:"La temperatura usata quando passi da Spento a Manuale o avvii un timer senza sceglierne una.",when:"\xC8 il valore di comfort di tutti i giorni.",suggested:"20,5 \xB0C."},frost_keep_heat:{title:"Fuori programma resta acceso all'antigelo",what:"Acceso: fuori fascia il termostato resta in modalit\xE0 riscaldamento ma con l'obiettivo all'antigelo, cos\xEC protegge dal gelo. Spento: il termostato viene spento del tutto.",when:"Lascialo acceso se vuoi la protezione dal gelo anche d'inverno a casa vuota.",suggested:"Acceso."},block_timer:{title:"Timer",what:"Il timer scalda alla temperatura scelta per un tempo e poi torna al programma, oppure all'antigelo se il programma \xE8 spento.",when:"Per una serata fuori programma o per scaldare prima di rientrare."},timer_max_hours:{title:"Durata massima del timer",what:"Il timer non pu\xF2 durare pi\xF9 di questo. Vale anche come sicurezza: se qualcuno scalda a mano a casa vuota, dopo questo tempo il termostato torna all'antigelo.",when:"Riduci il valore se vuoi pi\xF9 sicurezza contro le dimenticanze.",suggested:"6 ore."},block_away:{title:"Casa vuota",what:"Quando nessuno \xE8 in casa il termostato va all'antigelo, da solo o dopo averlo chiesto sui telefoni, e il programma non lo scalda. Al rientro il programma riprende.",when:"Per non scaldare una casa vuota. Si pu\xF2 sempre scaldare a mano, anche a casa vuota."},away_setback:{title:"Abbassa a casa vuota",what:"Porta il termostato all'antigelo dopo il tempo indicato dall'uscita di tutti, da solo o dopo averlo chiesto sui telefoni. Serve il sensore \xABCasa vuota\xBB tra i collegamenti.",when:"Spegnilo per il periodo in cui tieni la casa calda anche da vuota.",suggested:"Acceso."},away_ask:{title:"Prima chiedi sui telefoni",what:"Invece di andare da solo all'antigelo manda un avviso con due pulsanti, \xABAntigelo fino al rientro\xBB e \xABContinua cos\xEC\xBB, alle persone scelte in Preferenze impianto \u2192 Avvisi. Vale la prima risposta; se nessuno risponde il riscaldamento continua, e la domanda si ripete dopo 12 ore. Se non c'\xE8 niente da fermare non chiede.",when:"Quando i telefoni ogni tanto sbagliano a dire chi \xE8 in casa: una lettura sbagliata non lascia la casa al freddo.",suggested:"Acceso, se almeno un telefono riceve gli avvisi."},away_minutes:{title:"Minuti di casa vuota",what:"Quanto deve restare vuota la casa prima di abbassare. Evita che un'uscita breve spenga il riscaldamento.",when:"Allungalo se esci spesso per commissioni brevi.",suggested:"30 minuti."},block_notify:{title:"Annunci vocali",what:"Il termostato annuncia a voce quello che fa: inizio e fine del timer, cambi del programma, casa vuota e rientro.",when:"Utile con Alexa. Lascia il servizio vuoto per non avere annunci."},notify_enabled:{title:"Annunci attivi",what:"Interruttore generale degli annunci.",when:"Spegnilo di notte o per gli ospiti.",suggested:"Acceso."},notify_service:{title:"Servizio di annuncio",what:"Il servizio di Home Assistant che pronuncia il messaggio, scritto come notify.nome.",when:"Con l'integrazione Alexa Media Player \xE8 notify.alexa_media."},notify_targets:{title:"Altoparlanti",what:"Quali altoparlanti pronunciano gli annunci. Se non ne scegli nessuno decide il servizio.",when:"Scegli le stanze dove vuoi sentire gli annunci."},block_boiler:{title:"Programma della caldaia",what:"Il programma settimanale della caldaia la spegne a fine fascia anche se il timer del termostato \xE8 ancora in corso. Qui scegli di sospenderlo finch\xE9 dura il timer.",when:"Serve se la caldaia ha un suo programma settimanale e usi il timer per scaldare fuori fascia."},boiler_program_pause:{title:"Sospendi il programma col timer",what:"All'avvio del timer spegne l'interruttore del programma settimanale della caldaia; a fine timer, o se lo annulli, lo riaccende. Lo riaccende solo se l'ha spento lui: se era gi\xE0 spento a mano non lo tocca.",when:"Accendilo se la caldaia si spegne a fine fascia con il timer ancora in corso.",suggested:"Acceso, se la caldaia ha un programma settimanale."},boiler_program_switch:{title:"Interruttore del programma",what:"L'interruttore (switch) che accende e spegne il programma settimanale della caldaia, per esempio switch.casale_cronotermostato_settimanale.",when:"Obbligatorio se la sospensione \xE8 accesa."},boiler_climate:{title:"Caldaia da accendere",what:"La caldaia (climate) da accendere all'avvio del timer se \xE8 spenta e la stanza \xE8 sotto la temperatura del timer. Senza programma la caldaia non parte da sola.",when:"Indicala se vuoi che il timer accenda anche la caldaia spenta. Facoltativo."},boiler_stop_after_timer:{title:"A fine timer spegni la caldaia",what:"Se il timer ha acceso la caldaia (era spenta), a fine timer la spegne di nuovo. Riattivare il programma settimanale fuori fascia non la ferma, e in standby ripartirebbe da sola quando il puffer si raffredda. Una caldaia gi\xE0 accesa prima del timer non viene mai spenta.",when:"Lascialo acceso, a meno che un timer lungo possa finire dentro una fascia del programma: l\xEC la caldaia resterebbe spenta fino alla fascia successiva.",suggested:"Acceso."},block_puffer:{title:"Pompa dei termosifoni",what:"Quando il termostato chiama, la pompa dei termosifoni parte. Pu\xF2 fermarla solo la centralina del locale caldaia: col puffer freddo (se \xABAspetta il puffer caldo\xBB \xE8 acceso) e mentre la caldaia scalda l'acqua calda sanitaria. Qui si vede che cosa fa adesso; le sue impostazioni stanno in Preferenze impianto \u203A Pompa dei termosifoni.",when:"Indicando l'interruttore \xABPompa bloccata\xBB della centralina, la scheda mostra \xABAttende il puffer\xBB invece di \xABSta scaldando\xBB quando il termostato chiama ma la pompa \xE8 ferma."},central_wait:{title:"La centralina attende il puffer caldo",what:"Acceso: la centralina tiene ferma la pompa dei radiatori finch\xE9 il puffer \xE8 sotto la soglia \xABblocco\xBB e la libera sopra \xABlibera\xBB. Spento: la pompa parte appena il termostato chiama, a qualunque temperatura del puffer; resta ferma solo mentre la caldaia fa l'acqua calda. \xC8 un interruttore della centralina: vale subito, senza \xABSalva\xBB.",when:"Spegnilo per provare se, partendo subito, i termosifoni salgono pi\xF9 piano ma la temperatura di ritorno oscilla meno."},pump_block_entity:{title:"Pompa bloccata da un altro dispositivo",what:"Un interruttore o un sensore che \xE8 acceso quando qualcun altro tiene ferma la pompa dei radiatori, per esempio \xABPompa bloccata\xBB della centralina del locale caldaia. Serve solo per l'avviso: quando il termostato chiede calore ma la pompa \xE8 bloccata, la scheda mostra \xABAttende il puffer\xBB invece di \xABSta scaldando\xBB. Il termostato non viene toccato.",when:"Indicalo se una centralina blocca la pompa col puffer freddo. Facoltativo. Le preferenze mostrano le soglie della centralina (sola lettura)."},block_links:{title:"Collegamenti",what:"Le entit\xE0 di Home Assistant che il termostato usa: il termostato da comandare, un sensore di temperatura e gli indicatori di casa vuota e ospiti.",when:"Di solito si impostano una volta sola."},climate:{title:"Termostato",what:"Il termostato che viene comandato (climate). \xC8 l'unico collegamento obbligatorio.",when:"Cambialo solo se sostituisci il termostato."},temperature_sensor:{title:"Sensore di temperatura",what:"Un sensore ambiente da mostrare al posto di quello del termostato. Da solo cambia solo la temperatura mostrata: per far partire e fermare il riscaldamento con questo sensore accendi \xABIl riscaldamento segue questo sensore\xBB.",when:"Utile se hai una sonda pi\xF9 precisa in un'altra stanza, o la mediana di pi\xF9 stanze. Facoltativo."},room_sensor_control:{title:"Il riscaldamento segue questo sensore",what:"Acceso: il riscaldamento parte appena il sensore \xE8 sotto l'obiettivo (programma, timer, scheda o tasti del termostato appena cambiati) e si ferma quando lo raggiunge; da quel momento, per ripartire, il sensore deve scendere sotto l'obiettivo della soglia scelta qui sotto (all'inizio 0,3 \xB0C) e restarci per qualche minuto. Il termostato decide sempre con la sua sonda, quindi per farlo scaldare gli viene scritto un obiettivo 3 \xB0C sopra quello che misura lui, e per fermarlo 1 \xB0C sotto: sul display del termostato vedrai questi valori, non il tuo obiettivo, che resta sulla scheda. Un obiettivo cambiato dai tasti del termostato viene preso come nuovo obiettivo. Se il sensore non risponde il termostato torna a regolare con la sua sonda; se Home Assistant \xE8 fermo resta sull'ultimo valore ricevuto.",when:"Accendilo se la sonda del termostato non rappresenta la casa (corridoio, parete fredda) o se la sua banda morta fa partire i termosifoni troppo tardi.",suggested:"Spento finch\xE9 non hai un sensore affidabile."},room_hysteresis:{title:"Riparte quando la stanza scende di",what:"Di quanti gradi deve scendere il sensore sotto l'obiettivo, DOPO che il riscaldamento ha raggiunto l'obiettivo e si \xE8 fermato, perch\xE9 possa ripartire. Non conta alla prima partenza: con un obiettivo nuovo il riscaldamento parte subito, anche se la casa \xE8 di poco sotto. Pi\xF9 \xE8 alto, meno ripartenze fai (e meno accensioni della caldaia).",when:"Alzalo se il riscaldamento si accende e spegne troppo spesso, soprattutto con la caldaia a pellet che rende meglio con accensioni lunghe.",suggested:"Da 0,5 a 1 \xB0C."},room_confirm_minutes:{title:"Conferma prima di ripartire",what:"Per quanti minuti il sensore deve restare sotto la soglia di ripartenza prima di far partire il riscaldamento. Un picco di pochi secondi (per esempio quando Home Assistant si riavvia e i sensori tornano uno alla volta) non fa partire niente. Se la stanza \xE8 molto sotto la soglia (un grado pi\xF9 gi\xF9, e almeno 1,5 \xB0C sotto l'obiettivo) parte subito; con un obiettivo appena cambiato (programma, timer, scheda) non c'\xE8 nessuna attesa. Nei primi 3 minuti dopo l'avvio di Home Assistant una nuova richiesta non parte comunque.",when:"Metti 0 per ripartire subito, come prima.",suggested:"5 minuti."},block_rooms:{title:"Stanze",what:"Le stanze di cui il termostato a muro fa la media per decidere quando scaldare. Il pannello legge i sensori da solo, direttamente da Zigbee2MQTT (MQTT), anche senza Home Assistant; l'elenco lo tiene in memoria. Il peso dice quanto conta una stanza: 0 la mostra ma non la conta (per esempio un bagno). Un sensore che tace da pi\xF9 di 3 ore non conta. A ogni stanza si possono collegare la sua finestra e la presa di una stufetta: mentre sono aperte o accese la stanza non conta.",when:"Mettici le stanze dove stai di pi\xF9. Per i sensori Zigbee2MQTT l'argomento MQTT lo trova la scheda; per un altro sensore che pubblica su MQTT (per esempio uno Shelly con lo stato su MQTT acceso) scrivilo a mano nella stanza.",suggested:"Le stanze abitate con peso 1, con la loro finestra. Un bagno con peso 0, oppure con peso 1 se colleghi la presa della stufetta."},rooms_calc:{title:"Come calcola la temperatura della casa",what:"Mediana: mette in fila le stanze dalla pi\xF9 fredda alla pi\xF9 calda e prende quella di mezzo (con un numero pari, la media delle due centrali); il peso conta come se la stanza ci fosse pi\xF9 volte. Senza estremi: con almeno 4 sensori validi toglie la pi\xF9 calda e la pi\xF9 fredda e fa la media delle altre. Media: conta tutte.",when:"La mediana e la media senza estremi non si fanno spostare da una stanza sola molto calda o molto fredda. Con la mediana le stanze fredde pesano meno: se la zona notte resta indietro, prova \xABSenza estremi\xBB.",suggested:"Mediana o senza estremi."},room_window:{title:"Finestra della stanza",what:"Il sensore di apertura della finestra (Zigbee2MQTT). Mentre \xE8 aperta la stanza esce dal calcolo; dopo la chiusura resta fuori almeno 10 minuti e finch\xE9 la sua temperatura torna entro 0,3 \xB0C da quella di prima, al massimo 60 minuti. Il pannello legge il sensore da solo, anche senza Home Assistant; se il sensore tace da pi\xF9 di 3 ore la finestra vale come chiusa.",when:"In ogni stanza che ha il sensore: arieggiare una stanza non fa partire il riscaldamento di tutta la casa."},room_plug:{title:"Presa con la stufetta",what:"Il sensore di potenza della presa Shelly a cui \xE8 collegata una stufetta. Mentre la potenza supera la soglia la stanza esce dal calcolo; dopo lo spegnimento resta fuori almeno 10 minuti e finch\xE9 la sua temperatura torna entro 0,3 \xB0C da quella di prima, al massimo 60 minuti. Il pannello legge la potenza direttamente dallo Shelly, ogni 15 secondi.",when:"In un bagno con la stufetta: scalda solo quella stanza e farebbe credere che la casa \xE8 calda. La soglia separa la stufetta dagli altri apparecchi (il phon sta di solito sotto 950 W).",suggested:"950 W."},block_floor:{title:"Temperature minime",what:"Fuori dalle fasce del programma il termostato \xE8 a riposo e la casa si raffredda da sola. Con le minime accese, se il sensore delle stanze scende sotto la minima (di giorno o di notte) il riscaldamento parte e scalda fino a minima pi\xF9 isteresi, poi torna a riposo. Non cambia il programma: la scheda resta \xABspento\xBB o \xABprogramma\xBB. Non vale a casa vuota (l\xEC resta l'antigelo) n\xE9 col timer.",when:"In una casa con muri spessi, che si raffredda piano: tiene un limite in basso senza tenere acceso il riscaldamento tutto il giorno. Serve il sensore di temperatura nei collegamenti, con \xABIl riscaldamento segue questo sensore\xBB acceso.",suggested:"Giorno 17 \xB0C, notte 16 \xB0C, isteresi 1 \xB0C."},floor_enabled:{title:"Non scendere sotto una minima",what:"Accende le temperature minime: fuori fascia, la casa sotto la minima fa partire il riscaldamento fino a minima pi\xF9 isteresi.",when:"Spegnilo in mezza stagione o in estate, se non vuoi che il riscaldamento parta da solo nelle notti fresche."},floor_day:{title:"Minima di giorno",what:"Sotto questa temperatura del sensore delle stanze, fuori dalle fasce e fuori dalle ore di notte, il riscaldamento parte.",when:"Mettila un po' sotto dove la casa arriva da sola nelle giornate fredde: cos\xEC scatta di rado e solo quando serve davvero.",suggested:"17 \xB0C (16,5 \xB0C se di giorno \xE8 accesa anche la stufa)."},floor_night:{title:"Minima di notte",what:"Come la minima di giorno, ma nelle ore di notte scelte qui sotto.",when:"Di notte la casa pu\xF2 stare pi\xF9 fresca; una minima bassa evita che di mattina si parta da troppo lontano nelle notti di gelo.",suggested:"16 \xB0C."},floor_night_window:{title:"Ore di notte",what:"Dall'ora di inizio all'ora di fine vale la minima di notte, nel resto della giornata quella di giorno. La notte pu\xF2 passare la mezzanotte (per esempio dalle 22:00 alle 05:00). Con inizio e fine uguali vale sempre la minima di giorno.",when:"Falle finire quando parte la prima fascia del mattino.",suggested:"Dalle 22:00 alle 05:00."},block_valves:{title:"Stanze e pompa",what:"Dentro le fasce del programma la pompa dei termosifoni gira finch\xE9 le stanze con le valvole hanno bisogno di calore, invece di seguire una sola temperatura per tutta la casa. Ogni stanza ha il suo obiettivo.",when:"Quando ci sono le valvole termostatiche comandate da Better Thermostat."},valves_ask:{title:"Le stanze comandano la pompa",what:"Il programma dice solo in quali ore si pu\xF2 scaldare; quanto gira la pompa lo decidono le stanze. La temperatura scritta nella fascia non conta, contano gli obiettivi delle stanze.",when:"Se alcune stanze restano fredde perch\xE9 la casa in media \xE8 gi\xE0 arrivata. Le stanze spente o con la finestra aperta non contano."},valves_rooms:{title:"Parte con almeno",what:"Quante stanze devono essere fredde insieme perch\xE9 la pompa parta.",when:"Alzalo se la pompa parte troppo spesso.",suggested:"2 stanze."},valves_start:{title:"Sotto l'obiettivo di",what:"Quanto devono essere sotto il loro obiettivo quelle stanze per far partire la pompa.",when:"Pi\xF9 \xE8 grande, meno volte parte e pi\xF9 la temperatura oscilla.",suggested:"0,3 \xB0C."},valves_single:{title:"Oppure una sola, sotto di",what:"Una stanza sola fa partire la pompa se \xE8 molto fredda. Rimasta sola, la tiene accesa finch\xE9 le manca met\xE0 di questo valore.",when:"Serve a non lasciare al freddo una stanza, senza far girare la pompa per un termosifone quando manca poco.",suggested:"1 \xB0C."},valves_stop:{title:"Una stanza \xE8 arrivata a meno di",what:"Una stanza non chiede pi\xF9 calore quando le manca al massimo questo. A quel punto la valvola \xE8 quasi chiusa.",when:"Deve essere pi\xF9 piccolo dello scarto che fa partire la pompa.",suggested:"0,1 \xB0C."},valves_rest:{title:"Valvole a riposo fuori dalle fasce",what:"Fuori dalle fasce del programma la pompa \xE8 ferma e muovere le valvole consuma solo le pile. Restano ferme dove sono, senza perdere obiettivi e impostazioni, e si svegliano 10 minuti prima della fascia o del timer. Lavorano anche in manuale, col timer e quando il termostato chiama per le temperature minime.",when:"Per far durare di pi\xF9 le pile e sentire meno rumore. Una stanza che hai rilasciato a mano in Better Thermostat resta com'\xE8."},valves_skip:{title:"Stanze che decidono",what:"Solo le stanze accese qui fanno partire e fermare la pompa. Le altre si scaldano quando la pompa gira, e si vedono lo stesso sullo schermo.",when:"Spegni una stanza se la sua temperatura \xE8 solo stimata o arriva a gradi interi."},valves_min_on:{title:"Pompa accesa almeno",what:"Quando la pompa parte per le stanze, resta accesa almeno questi minuti. Alla fine della fascia si ferma comunque.",when:"Evita accensioni brevi.",suggested:"10 minuti."},valves_min_off:{title:"Pompa ferma almeno",what:"Dopo essersi fermata, la pompa aspetta almeno questi minuti prima di ripartire per le stanze. All'inizio di una fascia parte subito.",when:"Evita continui avvii e arresti.",suggested:"10 minuti."},floor_hysteresis:{title:"Quando scatta, scalda fino a minima +",what:"Quando la minima fa partire il riscaldamento, lo ferma solo quando la casa \xE8 salita di questi gradi sopra la minima. Prima di partire la casa deve restare sotto la minima per i minuti di conferma (Collegamenti); se \xE8 un grado sotto parte subito.",when:"Con la caldaia a pellet un'accensione lunga rende di pi\xF9 di tanti ritocchi brevi: non scendere sotto 1 \xB0C.",suggested:"1 \xB0C."},away_entity:{title:"Casa vuota",what:"Un'entit\xE0 accesa quando nessuno \xE8 in casa (per esempio il sensore della caldaia \xABnessuno in casa\xBB).",when:"Serve all'abbassamento a casa vuota. Facoltativo."},guests_entity:{title:"Ospiti",what:"Un'entit\xE0 accesa quando ci sono ospiti: con gli ospiti la casa non \xE8 considerata vuota.",when:"Per chi non ha un telefono tracciato. Facoltativo."}};var ct={antigelo:{key:"antigelo",label:"Temperatura antigelo",unit:"\xB0C",min:5,max:15,step:.5},min_target:{key:"min_target",label:"Obiettivo minimo",unit:"\xB0C",min:5,max:35,step:.5},max_target:{key:"max_target",label:"Obiettivo massimo",unit:"\xB0C",min:5,max:35,step:.5},default_target:{key:"default_target",label:"Obiettivo predefinito",unit:"\xB0C",min:5,max:35,step:.5},timer_max_hours:{key:"timer_max_hours",label:"Durata massima del timer",unit:"h",min:1,max:24,step:1},away_minutes:{key:"away_minutes",label:"Minuti di casa vuota prima di abbassare",unit:"min",min:0,max:1440,step:5},room_hysteresis:{key:"room_hysteresis",label:"Riparte quando la stanza scende di",unit:"\xB0C",min:.1,max:3,step:.1},room_confirm_minutes:{key:"room_confirm_minutes",label:"Conferma prima di ripartire",unit:"min",min:0,max:30,step:1},floor_day:{key:"floor_day",label:"Minima di giorno",unit:"\xB0C",min:5,max:25,step:.5},floor_night:{key:"floor_night",label:"Minima di notte",unit:"\xB0C",min:5,max:25,step:.5},floor_hysteresis:{key:"floor_hysteresis",label:"Quando scatta, scalda fino a minima +",unit:"\xB0C",min:.3,max:3,step:.1},valves_rooms:{key:"valves_rooms",label:"Parte con almeno",unit:"st.",min:1,max:6,step:1},valves_start:{key:"valves_start",label:"\u2026 sotto l'obiettivo di",unit:"\xB0C",min:.2,max:1.5,step:.1},valves_single:{key:"valves_single",label:"Oppure una sola, sotto di",unit:"\xB0C",min:.2,max:3,step:.1},valves_stop:{key:"valves_stop",label:"Una stanza \xE8 arrivata a meno di",unit:"\xB0C",min:0,max:1,step:.1},valves_min_on:{key:"valves_min_on",label:"Pompa accesa almeno",unit:"min",min:0,max:60,step:1},valves_min_off:{key:"valves_min_off",label:"Pompa ferma almeno",unit:"min",min:0,max:60,step:1}},dt={valves_rooms:2,valves_start:.3,valves_single:1,valves_stop:.1,valves_min_on:10,valves_min_off:10},mt=[{id:"temperature",icon:"mdi:thermometer",title:"Temperature",helpId:"block_temperature"},{id:"rooms",icon:"mdi:home-thermometer-outline",title:"Stanze",helpId:"block_rooms"},{id:"valves",icon:"mdi:radiator",title:"Stanze e pompa",helpId:"block_valves"},{id:"floor",icon:"mdi:thermometer-low",title:"Temperature minime",helpId:"block_floor"},{id:"timer",icon:"mdi:timer-outline",title:"Timer",helpId:"block_timer"},{id:"away",icon:"mdi:home-off",title:"Casa vuota",helpId:"block_away"},{id:"notify",icon:"mdi:bullhorn-outline",title:"Annunci vocali",helpId:"block_notify"},{id:"boiler",icon:"mdi:fireplace",title:"Programma della caldaia",helpId:"block_boiler"},{id:"puffer",icon:"mdi:pump",title:"Pompa dei termosifoni",helpId:"block_puffer"},{id:"links",icon:"mdi:link-variant",title:"Collegamenti",helpId:"block_links"}],R=class extends L{constructor(){super(...arguments);this._open="temperature";this._help=null;this._busy=!1;this._error="";this._onKey=e=>{e.key==="Escape"&&(this._help?this._help=null:this._close())}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._s={...dt,...this.info.settings,notify_targets:[...this.info.settings.notify_targets]},this._src={climate:this.info.sources.climate??"",temperature_sensor:this.info.sources.temperature_sensor??"",away_entity:this.info.sources.away_entity??"",guests_entity:this.info.sources.guests_entity??""}}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_set(e,t){this._s={...this._s,[e]:t}}_step(e,t){this._set(e.key,q(this._s[e.key]+t*e.step,e.min,e.max,e.step))}_typed(e,t){let a=t.target.value.replace(",","."),i=Number(a);if(a.trim()===""||!Number.isFinite(i)){t.target.value=String(this._s[e.key]).replace(".",",");return}this._set(e.key,q(i,e.min,e.max,e.step))}_toggleTarget(e){let t=this._s.notify_targets;this._set("notify_targets",t.includes(e)?t.filter(a=>a!==e):[...t,e])}async _save(){let e=ce(this._s);if(e.length){this._error=e[0];return}if(!this._src.climate){this._error="Il termostato \xE8 obbligatorio.";return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"termostato_riscaldamento/update",entry_id:this.info.entry_id,settings:this._s,sources:this._src}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(t){this._error=`Impossibile salvare: ${t instanceof Error?t.message:t?.message??String(t)}`}finally{this._busy=!1}}_helpBtn(e){return l`<button class="i" aria-label="Spiegazione: ${me[e]?.title??e}" @click=${t=>{t.stopPropagation(),this._help=e}}>i</button>`}_numRow(e){let t=ct[e];return l`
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
      </div>`}_entityRow(e,t,a,i){return l`
      <div class="row col">
        <div class="t"><span class="lab">${t}</span> <span class="opt">${i?"obbligatorio":"facoltativo"}</span>${this._helpBtn(e)}</div>
        <hh-sensore .hass=${this.hass} .tipi=${a} .value=${this._src[e]} etichetta=${t} vuoto=${i?"Scegli\u2026":"Nessuno"} @scelto=${r=>{this._src={...this._src,[e]:r.detail}}}></hh-sensore>
      </div>`}_boilerRow(e,t,a,i,r="serve se la sospensione \xE8 accesa"){return l`
      <div class="row col">
        <div class="t"><span class="lab">${t}</span> <span class="opt">${i?r:"facoltativo"}</span>${this._helpBtn(e)}</div>
        <hh-sensore .hass=${this.hass} .tipi=${[a]} .domini=${[a]} .value=${this._s[e]} etichetta=${t} @scelto=${n=>this._set(e,n.detail)}></hh-sensore>
      </div>`}_summary(e){let t=this._s;switch(e){case"rooms":{let a=(t.rooms??[]).length,i=this.info.panel?.rooms_temp;return a===0?"Nessuna stanza: il pannello usa la casa da Home Assistant":`${a} ${a===1?"stanza":"stanze"}${i!=null?` \xB7 casa ${u(i)} \xB0C`:""}${` \xB7 ${qe(t.rooms_calc)}`}`}case"valves":return t.valves_ask?"Dentro le fasce decidono le stanze":"Decide la temperatura della casa";case"temperature":return`Antigelo ${u(t.antigelo)} \xB0C \xB7 da ${u(t.min_target)} a ${u(t.max_target)} \xB0C`;case"floor":return t.floor_enabled?`Giorno ${u(t.floor_day)} \xB0C \xB7 notte ${u(t.floor_night)} \xB0C (${t.floor_night_start}\u2013${t.floor_night_end})`:"Spente: fuori fascia resta l'antigelo";case"timer":return`Al massimo ${t.timer_max_hours} h`;case"away":return t.away_setback?t.away_ask?`Chiede dopo ${t.away_minutes} min`:`Abbassa dopo ${t.away_minutes} min`:"Disattivato";case"notify":return!t.notify_enabled||!t.notify_service?"Nessun annuncio":t.notify_targets.length?`${t.notify_targets.length} altoparlanti`:t.notify_service;case"boiler":return t.boiler_program_pause?"Sospeso durante il timer":"Non gestito";case"puffer":{let a=de(this.hass.states,t.pump_block_entity);if(!a)return"Non gestito";let i=a;return i.restartWait?"Dalla centralina: aspetta solo alla ripartenza della caldaia":i.waitOn?i.below===null?"Gestito da un altro dispositivo":`Dalla centralina: sotto ${u(i.below)} \xB0C`:"Dalla centralina: parte subito"}default:return this.info.panel?"Termostato a muro":t.room_sensor_control&&this._src.temperature_sensor?"Regola il sensore di temperatura":"Termostato e sensori"}}_rooms(){return this._s.rooms??[]}_setRoom(e,t){let a=this._rooms().map((i,r)=>r===e?{...i,...t}:i);this._s={...this._s,rooms:a}}_roomWindow(e,t,a){let i=e.window?this.hass.states[e.window]:void 0,r=!!e.window&&a?.window===e.window&&a?.window_topic===null;return l`
      <div class="rf">
        <div class="t"><span class="lab">Finestra</span>${e.window?i&&!r?l`<span class="opt">adesso ${i.state==="on"?"aperta":i.state==="off"?"chiusa":"sconosciuta"}</span>`:p:p}${this._helpBtn("room_window")}</div>
        <hh-sensore .hass=${this.hass} .tipi=${["window"]} .value=${e.window??""} etichetta="Sensore della finestra" @scelto=${n=>this._setRoom(t,{window:n.detail||void 0})}></hh-sensore>
        ${e.window?i?r?l`<span class="warn">Non è un sensore di apertura Zigbee2MQTT: il pannello non lo può leggere.</span>`:p:l`<span class="warn">Sensore non trovato.</span>`:p}
      </div>`}_roomPlug(e,t,a){let i=e.plug?this.hass.states[e.plug]:void 0,r=!!e.plug&&a?.plug===e.plug&&a?.plug_url===null,n=e.plug_watts??950,d=c=>this._setRoom(t,{plug_watts:Math.min(5e3,Math.max(50,Math.round(c/10)*10))});return l`
      <div class="rf">
        <div class="t"><span class="lab">Presa della stufetta</span>${this._helpBtn("room_plug")}</div>
        <hh-sensore .hass=${this.hass} .tipi=${["power"]} .value=${e.plug??""} etichetta="Sensore di potenza della presa" @scelto=${c=>{let v=c.detail||void 0;this._setRoom(t,{plug:v,plug_watts:v?n:void 0})}}></hh-sensore>
        ${e.plug?l`
          <div class="rl">
            <span class="opt rs rk">${i?r?l`<span class="warn">Il pannello legge solo la potenza di uno Shelly (se è di prima generazione, solo del primo canale).</span>`:l`Adesso ${i.state} W · accesa sopra`:l`<span class="warn">Sensore non trovato.</span>`}</span>
            <div class="num">
              <button class="st" aria-label="Abbassa la soglia" @click=${()=>d(n-50)}>−</button>
              <input type="text" inputmode="numeric" .value=${String(n)} aria-label="Soglia in watt" @change=${c=>{let v=c.target,g=Le(v.value);v.value=String(g??n),g!==null&&d(g)}} />
              <button class="st" aria-label="Alza la soglia" @click=${()=>d(n+50)}>+</button>
              <span class="unit">W</span>
            </div>
          </div>`:p}
      </div>`}_roomsBody(){let e=this._rooms(),t=this._s.rooms_calc??"estremi",a=new Map((this.info.rooms??[]).filter(n=>!n.manual).map(n=>[n.entity,n.topic])),i=new Map((this.info.rooms??[]).map(n=>[n.entity,n])),r=[["giorno","Giorno"],["notte","Notte"],["bagno","Bagno"],["altro","Altro"]];return l`
      ${this.info.panel?.rooms?l`<div class="note">Adesso: ${this.info.panel.rooms}</div>`:p}
      ${this.info.panel&&this.info.panel.rooms_modes===!1?l`<div class="warn">Il termostato a muro ha un firmware precedente: finestre e stufetta non valgono, e la mediana diventa «senza estremi».</div>`:p}
      <div class="row col">
        <div class="t"><span class="lab">Temperatura della casa</span>${this._helpBtn("rooms_calc")}</div>
        <div class="chips" role="radiogroup" aria-label="Come calcola la temperatura della casa">
          ${le.map(([n,d])=>l`<button class=${t===n?"chip on":"chip"} role="radio" aria-checked=${t===n?"true":"false"} @click=${()=>this._s={...this._s,rooms_calc:n}}>${d}</button>`)}
        </div>
        <div class="opt rs">${le.find(([n])=>n===t)[2]}</div>
      </div>
      ${e.map((n,d)=>{let c=a.get(n.entity),v=this.hass.states[n.entity]?.state;return l`
          <div class="room">
            <div class="rl">
              <input class="txt rn" .value=${n.name} placeholder="Nome (es. Cucina)" aria-label="Nome della stanza" @change=${g=>this._setRoom(d,{name:g.target.value.trim()})} />
              <button class="x rx" aria-label="Togli la stanza" @click=${()=>this._s={...this._s,rooms:e.filter((g,b)=>b!==d)}}>✕</button>
            </div>
            <hh-sensore .hass=${this.hass} .tipi=${["temperature"]} .value=${n.entity} .esclusi=${e.filter((g,b)=>b!==d).map(g=>g.entity)} etichetta="Sensore della stanza" vuoto="Scegli il sensore…" @scelto=${g=>this._setRoom(d,{entity:g.detail})}></hh-sensore>
            <div class="rl">
              <select class="txt rk" aria-label="Tipo di stanza" @change=${g=>{let b=g.target.value;this._setRoom(d,b==="bagno"&&n.kind!=="bagno"?{kind:b,weight:0}:{kind:b})}}>
                ${r.map(([g,b])=>l`<option value=${g} ?selected=${n.kind===g}>${b}</option>`)}
              </select>
              <div class="num">
                <span class="unit">peso</span>
                <button class="st" aria-label="Diminuisci il peso" @click=${()=>this._setRoom(d,{weight:Math.max(0,n.weight-.5)})}>−</button>
                <input type="text" inputmode="decimal" .value=${String(n.weight).replace(".",",")} aria-label="Peso" @change=${g=>{let b=Number(g.target.value.replace(",","."));Number.isFinite(b)&&this._setRoom(d,{weight:Math.min(10,Math.max(0,Math.round(b*2)/2))})}} />
                <button class="st" aria-label="Aumenta il peso" @click=${()=>this._setRoom(d,{weight:Math.min(10,n.weight+.5)})}>+</button>
              </div>
            </div>
            ${c===null||n.topic?l`<input class="txt" .value=${n.topic??""} placeholder="argomento MQTT, es. shelly-bagno-verde/status/temperature:100" aria-label="Argomento MQTT del sensore" @change=${g=>this._setRoom(d,{topic:g.target.value.trim()||void 0})} />`:p}
            <div class="opt rs">${n.entity?this.hass.states[n.entity]?n.topic?l`${v??"\u2013"} °C · ${n.topic} (scritto a mano)`:c===null?l`<span class="warn">Non è un sensore Zigbee2MQTT: scrivi sopra l'argomento MQTT su cui pubblica la temperatura (uno Shelly: prefisso/status/temperature:100, con lo stato su MQTT acceso).</span>`:l`${v??"\u2013"} °C${c?` \xB7 ${c}`:""}`:l`<span class="warn">Sensore non trovato.</span>`:""}</div>
            ${n.window===void 0?p:this._roomWindow(n,d,i.get(n.entity))}
            ${n.plug===void 0?p:this._roomPlug(n,d,i.get(n.entity))}
            ${n.window===void 0||n.plug===void 0?l`<div class="rl">
              ${n.window===void 0?l`<button class="chip" @click=${()=>this._setRoom(d,{window:""})}>+ Finestra</button>`:p}
              ${n.plug===void 0?l`<button class="chip" @click=${()=>this._setRoom(d,{plug:"",plug_watts:950})}>+ Stufetta</button>`:p}
            </div>`:p}
          </div>`})}
      ${e.length<10?l`<button class="btn add" @click=${()=>this._s={...this._s,rooms:[...e,{name:"",entity:"",weight:1,kind:"giorno"}]}}>+ Aggiungi stanza</button>`:p}
      ${V()}
      <div class="note">Il pannello fa il calcolo da solo, leggendo i sensori da MQTT. Tra parentesi le stanze che adesso non contano. Se più di metà delle stanze sono fuori insieme tiene l'ultima temperatura buona, al massimo per 3 ore. Se i sensori che rispondono sono troppo pochi usa la temperatura della casa da Home Assistant, e se manca anche quella la sua sonda.</div>`}_valvesBody(){let e=this.info.valves,t=this._s;return l`
      ${this._boolRow("valves_ask","Le stanze comandano la pompa")}
      ${e&&!e.ready?l`<div class="warn">Il termostato a muro ha un firmware precedente: per ora decide sempre la temperatura della casa.</div>`:p}
      ${e?l`<div class="note">Adesso. ${e.resting?"Valvole a riposo. ":""}${Ne(e.rooms,t.valves_skip)}</div>`:p}
      ${this._boolRow("valves_rest","Valvole a riposo fuori dalle fasce")}
      ${t.valves_ask?l`${this._numRow("valves_rooms")}${this._numRow("valves_start")}${this._numRow("valves_single")}${this._numRow("valves_stop")}${this._numRow("valves_min_on")}${this._numRow("valves_min_off")}
        <div class="row col">
          <div class="t"><span class="lab">Stanze che decidono</span>${this._helpBtn("valves_skip")}</div>
          <div class="chips">
            ${(e?.rooms??[]).map(a=>{let i=!(t.valves_skip??[]).includes(a.entity);return l`<button class=${i?"chip on":"chip"} aria-pressed=${i?"true":"false"} @click=${()=>this._set("valves_skip",i?[...t.valves_skip??[],a.entity]:(t.valves_skip??[]).filter(r=>r!==a.entity))}>${a.name}</button>`})}
          </div>
        </div>
        <div class="note">Vale nelle fasce del programma e anche col timer, in manuale o se cambi l'obiettivo a mano, da 19 °C in su. Con una temperatura più bassa decide quella della casa. Se Home Assistant si ferma, dopo 10 minuti il termostato a muro torna da solo alla temperatura della casa.</div>`:p}`}_blockBody(e){switch(e){case"valves":return this._valvesBody();case"rooms":return this._roomsBody();case"temperature":return l`${this._numRow("antigelo")}${this._numRow("min_target")}${this._numRow("max_target")}${this._numRow("default_target")}${this.info.panel?p:this._boolRow("frost_keep_heat","Fuori programma resta acceso all'antigelo")}`;case"floor":{let t=!!this.info.panel||!!this._src.temperature_sensor&&this._s.room_sensor_control;return l`${this._boolRow("floor_enabled","Non scendere sotto una minima")}${this._s.floor_enabled?l`${this._numRow("floor_day")}${this._numRow("floor_night")}${this._timeRow("floor_night_start","La notte comincia alle")}${this._timeRow("floor_night_end","La notte finisce alle")}${this._numRow("floor_hysteresis")}
            <div class="note">Se la casa scende sotto ${u(this._s.floor_day)} °C di giorno o ${u(this._s.floor_night)} °C di notte, scalda fino a ${u(this._s.floor_day+this._s.floor_hysteresis)} °C di giorno o ${u(this._s.floor_night+this._s.floor_hysteresis)} °C di notte, poi torna a riposo. Vale solo fuori dalle fasce, mai a casa vuota né col timer.</div>
            ${t?p:l`<div class="warn">Serve il sensore di temperatura nei collegamenti, con «Il riscaldamento segue questo sensore» acceso.</div>`}`:p}`}case"timer":return l`${this._numRow("timer_max_hours")}`;case"away":return l`${this._boolRow("away_setback","Abbassa a casa vuota")}${this._s.away_setback&&this.info.can_ask!==void 0?this._boolRow("away_ask","Prima chiedi sui telefoni"):p}${this._numRow("away_minutes")}${this._s.away_setback&&this._s.away_ask&&this.info.can_ask===!1?l`<div class="warn">Non c'è nessun telefono a cui chiedere: scegli chi riceve gli avvisi in Preferenze impianto → Avvisi. Finché manca, a casa vuota il riscaldamento continua.</div>`:p}${this._src.away_entity?p:l`<div class="warn">Indica il sensore «Casa vuota» tra i collegamenti perché funzioni.</div>`}`;case"notify":{let t=Object.values(this.hass.states).filter(a=>a.entity_id.startsWith("media_player."));return l`
          ${this._boolRow("notify_enabled","Annunci attivi")}
          <div class="row col">
            <div class="t"><span class="lab">Servizio di annuncio</span>${this._helpBtn("notify_service")}</div>
            <input class="txt" .value=${this._s.notify_service} placeholder="notify.alexa_media" @change=${a=>this._set("notify_service",a.target.value.trim())} />
          </div>
          <div class="row col">
            <div class="t"><span class="lab">Altoparlanti</span>${this._helpBtn("notify_targets")}</div>
            <div class="chips">
              ${t.length===0?l`<span class="opt">Nessun media player trovato.</span>`:p}
              ${t.map(a=>l`<button class=${this._s.notify_targets.includes(a.entity_id)?"chip on":"chip"} aria-pressed=${this._s.notify_targets.includes(a.entity_id)?"true":"false"} @click=${()=>this._toggleTarget(a.entity_id)}>${String(a.attributes.friendly_name??a.entity_id)}</button>`)}
            </div>
          </div>`}case"boiler":return l`${this._boolRow("boiler_program_pause","Sospendi il programma col timer")}${this._boilerRow("boiler_program_switch","Interruttore del programma","switch",!0)}${this._boilerRow("boiler_climate","Caldaia da accendere","climate",!1)}${this._boolRow("boiler_stop_after_timer","A fine timer spegni la caldaia")}${V()}`;case"puffer":{let a=de(this.hass.states,this._s.pump_block_entity);return l`${a?l`<div class="note">${De(a)}${a.origin&&a.waitOn&&!a.restartWait?l`<div class="orig">${a.origin}</div>`:p}<div class="orig">Si cambia in Preferenze impianto › Pompa dei termosifoni.</div></div>`:l`<div class="note">Nessun blocco: la pompa dei radiatori segue il termostato.</div>`}
          ${this._boilerRow("pump_block_entity","Pompa bloccata da un altro dispositivo","switch",!1)}${V()}`}default:return this.info.panel?l`${this._entityRow("climate","Termostato",["climate"],!0)}
            <div class="note">È il termostato a muro: il programma e la regolazione stanno nel pannello, che va anche senza Home Assistant. Isteresi, conferma, antigelo e minime scelti qui vengono copiati nel pannello.</div>
            ${this._numRow("room_hysteresis")}${this._numRow("room_confirm_minutes")}${this._entityRow("away_entity","Casa vuota",["presence"],!1)}${this._entityRow("guests_entity","Ospiti in casa",["presence"],!1)}`:l`${this._entityRow("climate","Termostato",["climate"],!0)}${this._entityRow("temperature_sensor","Sensore di temperatura",["temperature"],!1)}${this._src.temperature_sensor?this._boolRow("room_sensor_control","Il riscaldamento segue questo sensore"):p}${this._src.temperature_sensor&&this._s.room_sensor_control?l`${this._numRow("room_hysteresis")}${this._numRow("room_confirm_minutes")}`:p}${this._entityRow("away_entity","Casa vuota",["presence"],!1)}${this._entityRow("guests_entity","Ospiti in casa",["presence"],!1)}${V()}`}}_helpOverlay(){let e=this._help?me[this._help]:void 0;return e?l`
      <div class="hback" @click=${t=>t.target===t.currentTarget&&(this._help=null)}>
        <div class="hbox" role="dialog" aria-modal="true" aria-label=${e.title}>
          <div class="ht">${e.title}</div>
          <div class="hs">Cosa fa</div><p>${e.what}</p>
          <div class="hs">Quando serve</div><p>${e.when}</p>
          ${e.suggested?l`<div class="hs">Valore consigliato</div><p>${e.suggested}</p>`:p}
          <button class="btn primary" @click=${()=>this._help=null}>Ho capito</button>
        </div>
      </div>`:p}render(){if(!this.hass||!this._s)return p;let e=ce(this._s);return l`
      <div class="backdrop" @click=${t=>t.target===t.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze termostato">
          <div class="head">
            <div class="title">Preferenze del termostato</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${mt.filter(t=>(t.id!=="rooms"||!!this.info.panel)&&(t.id!=="valves"||!!this.info.valves?.rooms.length)).map(t=>{let a=this._open===t.id;return l`
                <section class="block ${a?"open":""}">
                  <div class="bh" role="button" tabindex="0" aria-expanded=${a?"true":"false"} @click=${()=>this._open=a?null:t.id} @keydown=${i=>{(i.key==="Enter"||i.key===" ")&&(this._open=a?null:t.id)}}>
                    <ha-icon icon=${t.icon}></ha-icon>
                    <div class="bt"><div class="bn">${t.title}</div><div class="bs">${this._summary(t.id)}</div></div>
                    ${this._helpBtn(t.helpId)}
                    <span class="chev">${a?"\u25BE":"\u25B8"}</span>
                  </div>
                  ${a?l`<div class="bb">${this._blockBody(t.id)}</div>`:p}
                </section>`})}
            ${e.length?l`<div class="err">${e[0]}</div>`:p}
            ${this._error?l`<div class="err">${this._error}</div>`:p}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||e.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
          ${this._helpOverlay()}
        </div>
      </div>
    `}};R.styles=[H,E`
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
    `],h([y({attribute:!1})],R.prototype,"hass",2),h([y({attribute:!1})],R.prototype,"info",2),h([_()],R.prototype,"_s",2),h([_()],R.prototype,"_src",2),h([_()],R.prototype,"_open",2),h([_()],R.prototype,"_help",2),h([_()],R.prototype,"_busy",2),h([_()],R.prototype,"_error",2);customElements.get("termostato-settings-dialog")||customElements.define("termostato-settings-dialog",R);var ue=[{hours:6,label:"6 ore"},{hours:12,label:"12 ore"},{hours:24,label:"24 ore"},{hours:48,label:"2 giorni"}];function Ke(o){return o*36e5/4}var pe=7*1440;function ie(o,s=!1){let e=/^(\d{1,2}):(\d{2})$/.exec(String(o).trim());if(!e||Number(e[2])>59)return null;let t=Number(e[1])*60+Number(e[2]);return t>=0&&t<=(s?1440:1439)?t:null}function pt(o){return(o.getDay()+6)%7*1440+o.getHours()*60+o.getMinutes()}function je(o,s){if(!o||!o.enabled)return null;let e=pt(s),t=null;for(let a of o.slots){let i=ie(a.start),r=ie(a.end,!0);if(i===null||r===null||i===r)continue;let n=r>i?r-i:1440-i+r;for(let d of a.days){let c=d*1440+i;((e-c)%pe+pe)%pe<n&&(t===null||a.temp>t)&&(t=a.temp)}}return t}function he(o,s){if(!o.floor_enabled)return null;let e=ie(o.floor_night_start),t=ie(o.floor_night_end),a=s.getHours()*60+s.getMinutes();return e!==null&&t!==null&&e!==t&&(e<t?a>=e&&a<t:a>=e||a<t)?{v:o.floor_night,kind:"notte"}:{v:o.floor_day,kind:"giorno"}}function ge(o,s,e,t=6e4){let a=[],i=Math.floor(o/t)*t,r=null;for(;i<s;i+=t){let n=e(new Date(i)),d=Math.max(i,o),c=Math.min(i+t,s);if(n===null){r=null;continue}r&&Math.abs(r.v-n)<.001?r.t1=c:(r={t0:d,t1:c,v:n},a.push(r))}return a}function Ue(o,s,e){let t=[],a=[...o].sort((r,n)=>r.t-n.t),i=null;for(let r of a){let n=Math.min(Math.max(r.t,s),e);r.s==="on"&&i===null?i=n:r.s!=="on"&&i!==null&&(n>i&&t.push({t0:i,t1:n}),i=null)}return i!==null&&e>i&&t.push({t0:i,t1:e}),t}function We(o){let s=o.filter(a=>Number.isFinite(a));if(s.length===0)return{lo:15,hi:22};let e=Math.floor((Math.min(...s)-.5)*2)/2,t=Math.ceil((Math.max(...s)+.5)*2)/2;if(t-e<3){let a=(t+e)/2;e=Math.floor((a-1.5)*2)/2,t=e+3}return{lo:e,hi:t}}function Qe(o,s,e,t=1/0){let a=e<=6?1:e<=12?2:e<=24?3:6,i=[1,2,3,4,6,12,24];for(;(s-o)/(a*36e5)>t&&a<24;)a=i[i.indexOf(a)+1]??24;let r=new Date(o);r.setMinutes(0,0,0);let n=[];for(let d=0;d<24*4&&r.getTime()<=s;d++)r.getTime()>=o&&r.getHours()%a===0&&n.push(r.getTime()),r.setHours(r.getHours()+1);return n}function fe(o,s){let e=null;for(let t of o){if(t.t>s)break;e=t.v}return e}function ve(o,s){let e=o.find(t=>s>=t.t0&&s<t.t1);return e?e.v:null}var ut=720,Ge=300,ht=40,gt=12,B=12,ft=34,Z=8,P={temp:"#4FC3F7",prog:"#FF9800",day:"#FFD54F",night:"#9FA8DA",heat:"#EF5350"},Ve="home-hubcasale-termostato-grafico-ore",z=class extends L{constructor(){super(...arguments);this._hours=24;this._temp=[];this._heat=[];this._busy=!1;this._error="";this._cursor=null;this._w=640;this._now=Date.now();this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey);try{let e=Number(localStorage.getItem(Ve));ue.some(t=>t.hours===e)&&(this._hours=e)}catch{}this._load()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._ro?.disconnect()}firstUpdated(){let e=this.renderRoot.querySelector(".chart");!e||typeof ResizeObserver>"u"||(this._ro=new ResizeObserver(t=>{let a=Math.round(Math.min(ut,Math.max(280,t[0].contentRect.width)));Math.abs(a-this._w)>4&&(this._w=a)}),this._ro.observe(e))}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_setHours(e){this._hours=e;try{localStorage.setItem(Ve,String(e))}catch{}this._load()}async _load(){let e=Q(this.info),t=this.info.entities?.sta_scaldando;this._busy=!0,this._error="",this._now=Date.now();let a=[e??this.info.sources.climate,t].filter(i=>!!i);try{let r=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(this._now-this._hours*36e5).toISOString(),end_time:new Date(this._now).toISOString(),entity_ids:a,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!!e,no_attributes:!!e});if(e)this._temp=Y(r[e]);else{let n=r[this.info.sources.climate]??[];this._temp=Y(n.map(d=>({...d,s:String((d.a??d.attributes??{}).current_temperature??"")})))}this._heat=t?xe(r[t]):[]}catch(i){this._error=`Storico non disponibile: ${i instanceof Error?i.message:String(i)}`,this._temp=[],this._heat=[]}finally{this._busy=!1}}_pointer(e,t,a,i,r){let d=e.currentTarget.getBoundingClientRect(),c=(e.clientX-d.left)/d.width*this._w;if(c<t||c>a){this._cursor=null;return}this._cursor=i+(c-t)/(a-t)*(r-i)}_chart(){let e=this.info.settings,t=this._now,a=t-this._hours*36e5,i=t+Ke(this._hours),r=ge(a,i,m=>je(this.info.schedule,m)),n=ge(a,i,m=>he(e,m)?.v??null),d=m=>he(e,new Date(m))?.kind,c=n.filter(m=>d(m.t0)==="giorno"),v=n.filter(m=>d(m.t0)==="notte"),g=Ue(this._heat,a,t),b=[...this._temp.filter(m=>m.t>=a-36e5).map(m=>m.v),...r.map(m=>m.v),...n.map(m=>m.v)],{lo:x,hi:C}=We(b),A=ht,N=this._w,k=N-gt,$=Ge-ft,f=m=>A+(m-a)/(i-a)*(k-A),M=m=>$-Z-4-(m-x)/(C-x)*($-Z-4-B),oe=m=>m.map(G=>`M${f(G.t0).toFixed(1)},${M(G.v).toFixed(1)}H${f(G.t1).toFixed(1)}`).join(""),U=this._temp.filter(m=>m.t<=t),be=fe(U,a),Xe=U.filter(m=>m.t>a),Ze=[...be!==null?[{t:a,v:be}]:[],...Xe,...U.length?[{t,v:U[U.length-1].v}]:[]].map((m,G)=>`${G?"L":"M"}${f(m.t).toFixed(1)},${M(m.v).toFixed(1)}`).join(""),_e=[],Je=C-x>6?2:1;for(let m=Math.ceil(x);m<=C;m+=Je)_e.push(m);let et=Qe(a,i,this._hours,Math.max(3,Math.floor((k-A)/46))),tt=m=>new Date(m).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}),at=m=>new Date(m).toLocaleDateString("it-IT",{weekday:"short"}),w=this._cursor,T=w===null?null:{t:w<=t?fe(U,w):null,p:ve(r,w),f:ve(n,w),k:d(w??0),h:g.some(m=>w>=m.t0&&w<m.t1)};return l`
      <svg viewBox="0 0 ${N} ${Ge}" role="img" aria-label="Grafico della temperatura della casa"
        @pointermove=${m=>this._pointer(m,A,k,a,i)} @pointerdown=${m=>this._pointer(m,A,k,a,i)}
        @pointerleave=${()=>this._cursor=null}>
        <rect class="future" x=${f(t)} y=${B} width=${k-f(t)} height=${$-B} />
        ${_e.map(m=>K`<line class="grid" x1=${A} x2=${k} y1=${M(m)} y2=${M(m)} /><text class="ax" x=${A-6} y=${M(m)+4} text-anchor="end">${m}°</text>`)}
        ${et.map(m=>K`<line class="vgrid" x1=${f(m)} x2=${f(m)} y1=${B} y2=${$} />
          <text class="ax" x=${f(m)} y=${$+14} text-anchor="middle">${tt(m)}</text>
          ${new Date(m).getHours()===0?K`<text class="ax day" x=${f(m)} y=${$+27} text-anchor="middle">${at(m)}</text>`:p}`)}
        ${g.map(m=>K`<rect class="heat" x=${f(m.t0)} y=${B} width=${Math.max(1,f(m.t1)-f(m.t0))} height=${$-B-Z-2} />
          <rect x=${f(m.t0)} y=${$-Z} width=${Math.max(1,f(m.t1)-f(m.t0))} height=${Z} rx="2" fill=${P.heat} />`)}
        <path class="set" d=${oe(v)} stroke=${P.night} stroke-dasharray="6 4" />
        <path class="set" d=${oe(c)} stroke=${P.day} stroke-dasharray="6 4" />
        <path class="set prog" d=${oe(r)} stroke=${P.prog} />
        <path class="temp" d=${Ze} stroke=${P.temp} />
        <line class="now" x1=${f(t)} x2=${f(t)} y1=${B} y2=${$} />
        <text class="ax now-l" x=${f(t)+4} y=${B+10}>adesso</text>
        ${w!==null?K`<line class="cursor" x1=${f(w)} x2=${f(w)} y1=${B} y2=${$} />
          ${T?.t!=null?K`<circle cx=${f(w)} cy=${M(T.t)} r="4" fill=${P.temp} />`:p}`:p}
      </svg>
      <div class="readout">
        ${w===null||!T?l`<span class="muted">Tocca il grafico per leggere i valori.</span>`:l`<b>${new Date(w).toLocaleString("it-IT",{weekday:"short",hour:"2-digit",minute:"2-digit"})}</b>
              ${T.t!==null?l`<span>casa <b>${u(T.t)} °C</b></span>`:p}
              <span>programma <b>${T.p===null?"fuori fascia":`${u(T.p)} \xB0C`}</b></span>
              ${T.f!==null?l`<span>minima di ${T.k} <b>${u(T.f)} °C</b></span>`:p}
              ${w<=t?l`<span>${T.h?"chiedeva calore":"fermo"}</span>`:l`<span class="muted">previsto</span>`}`}
      </div>
      <div class="legend">
        <span><i style="background:${P.temp}"></i>Casa</span>
        <span><i style="background:${P.prog}"></i>Programma</span>
        ${e.floor_enabled?l`<span><i class="dash" style="border-color:${P.day}"></i>Minima di giorno ${u(e.floor_day)} °C</span>
              <span><i class="dash" style="border-color:${P.night}"></i>Minima di notte ${u(e.floor_night)} °C (${e.floor_night_start}–${e.floor_night_end})</span>`:l`<span class="muted">Minime spente</span>`}
        <span><i style="background:${P.heat}"></i>Chiedeva calore</span>
      </div>
      ${this.info.schedule.enabled?p:l`<div class="note">Programma spento: nessuna fascia.</div>`}
      <div class="note">Programma e minime sono quelli impostati adesso, anche per le ore passate. A destra di «adesso» quelli previsti.</div>`}render(){return!this.hass||!this.info?p:l`
      <div class="backdrop" @click=${e=>e.target===e.currentTarget&&this._close()}>
        <div class="panel wide" role="dialog" aria-modal="true" aria-label="Grafico della temperatura">
          <div class="head">
            <div class="title">Temperatura della casa</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="chips" role="group" aria-label="Periodo">
              ${ue.map(e=>l`<button class=${e.hours===this._hours?"chip on":"chip"} aria-pressed=${e.hours===this._hours?"true":"false"} @click=${()=>this._setHours(e.hours)}>${e.label}</button>`)}
            </div>
            ${this._error?l`<div class="err">${this._error}</div>`:p}
            <div class="chart ${this._busy?"busy":""}">${this._chart()}</div>
          </div>
        </div>
      </div>`}};z.styles=[H,E`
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
    `],h([y({attribute:!1})],z.prototype,"hass",2),h([y({attribute:!1})],z.prototype,"info",2),h([_()],z.prototype,"_hours",2),h([_()],z.prototype,"_temp",2),h([_()],z.prototype,"_heat",2),h([_()],z.prototype,"_busy",2),h([_()],z.prototype,"_error",2),h([_()],z.prototype,"_cursor",2),h([_()],z.prototype,"_w",2);customElements.get("termostato-history-dialog")||customElements.define("termostato-history-dialog",z);var Ye=.5,S=class extends L{constructor(){super(...arguments);this.embedded=!1;this._config={type:"custom:termostato-card"};this._info=null;this._error="";this._now=Date.now();this._pending=null;this._ratePts=[];this._rateAt=0;this._rateBusy=!1;this._loadedAt=0;this._loading=!1;this._syncers=new Set;this._cmdError=null;this._cancelling=!1}setConfig(e){this._config={...e},this.embedded=e.embedded===!0,this._info=null,this._loadedAt=0}getCardSize(){return 5}static getStubConfig(){return{type:"custom:termostato-card"}}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this._now=Date.now(),15e3)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick),this._writeTimer&&window.clearTimeout(this._writeTimer)}willUpdate(){for(let e of this._syncers)e()}updated(){this.hass&&!this._loading&&(!this._info||Date.now()-this._loadedAt>5*6e4)&&this._loadInfo(),this.hass&&this._info&&Q(this._info)&&!this._rateBusy&&Date.now()-this._rateAt>3*6e4&&this._loadRate()}async _loadRate(){let e=this._info?Q(this._info):null;if(e){this._rateBusy=!0,this._rateAt=Date.now();try{let t=Date.now(),i=await this.hass.callWS.call(this.hass,{type:"history/history_during_period",start_time:new Date(t-40*6e4).toISOString(),end_time:new Date(t).toISOString(),entity_ids:[e],include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0});this._ratePts=Y(i[e])}catch{this._ratePts=[]}finally{this._rateBusy=!1}}}async _loadInfo(){this._loading=!0;try{let e={type:"termostato_riscaldamento/info"};this._config.entry_id&&(e.entry_id=this._config.entry_id),this._info=await this.hass.callWS(e),this._error=""}catch(e){let t=e instanceof Error?e.message:e?.message??String(e);this._error=`Termostato non configurato o integrazione non caricata (${t}).`}finally{this._loadedAt=Date.now(),this._loading=!1}}_refreshSoon(){this._loadedAt=0,this._loadInfo()}async _ws(e){try{return await this.hass.callWS({...e,entry_id:this._info?.entry_id}),this._cmdError=null,!0}catch(t){let a=t instanceof Error?t.message:t?.message??String(t);return this._cmdError={text:`Comando non riuscito: ${a}`,until:Date.now()+6e4},!1}finally{this._refreshSoon()}}async _cancelPlan(){this._cancelling=!0,await this._ws({type:"termostato_riscaldamento/timer",minutes:0,only_booked:!0}),this._cancelling=!1}async _open(e){if(!this._info)return;for(;this._loading;)await new Promise(i=>setTimeout(i,50));if(await this._loadInfo(),!this._info)return;let t=document.createElement(e);t.hass=this.hass,t.info=this._info,t.addEventListener("saved",()=>this._refreshSoon()),t.addEventListener("failed",i=>{this._cmdError={text:i.detail,until:Date.now()+6e4},this._refreshSoon()}),document.body.appendChild(t);let a=()=>{t.isConnected&&(t.hass=this.hass)};this._syncers.add(a),t.addEventListener("closed",()=>this._syncers.delete(a))}_live(){let e=this._info,t=this.hass.states[e.sources.climate],a=t?.attributes??{},i=!!t&&t.state!=="unavailable"&&t.state!=="unknown",r=e.entities.modo?this.hass.states[e.entities.modo]:void 0,n=r?.attributes??{},d=["programma","fuori_programma","manuale","timer","spento"].includes(String(r?.state))?r.state:e.mode,c=I(a.current_temperature),v=!e.panel&&e.sources.temperature_sensor?I(this.hass.states[e.sources.temperature_sensor]?.state):null;v!==null&&(c=v);let g=n.prossimo_evento??e.next_event?.time??null,b=n.prossima_azione?n.prossima_azione==="riscaldamento"?"set":"idle":e.next_event?.kind??"idle",x=n.timer_fino??e.timer_until,C=n.regola_col_sensore===!0||r===void 0&&e.room_control?.active===!0;return{available:i,mode:d,hvac:t?.state??e.hvac_mode,action:(C?n.azione_termostato:void 0)??a.hvac_action??e.hvac_action,target:(C?I(n.obiettivo):null)??I(a.temperature)??e.target,current:c??e.current,next:g?{kind:b,time:Date.parse(g),temp:I(n.prossima_temperatura)??e.next_event?.temp??null}:null,timerUntil:x?Date.parse(x):null,timerTemp:I(n.temperatura_timer)??e.timer_temp,plan:J(n,e.timer),scheduleOn:ee(n,e.schedule.enabled),question:r===void 0?e.question:n.domanda,away:n.assenza_attiva===!0||r===void 0&&e.away_applied,waitPuffer:n.puffer_in_attesa===!0||r===void 0&&e.puffer?.waiting===!0,floor:r!==void 0?I(n.minima)===null?null:{temp:I(n.minima),kind:n.minima_tipo==="notte"?"notte":"giorno",until:I(n.minima_fino_a)??I(n.minima),calling:n.minima_scalda===!0}:e.floor??null}}_bump(e,t){let a=this._info.settings,i=this._pending&&this._pending.until>Date.now()?this._pending.value:t,r=q(i+e*Ye,a.min_target,a.max_target,Ye);this._pending={value:r,until:Date.now()+8e3},this._writeTimer&&window.clearTimeout(this._writeTimer),this._writeTimer=window.setTimeout(()=>{let n=this._pending?.value??r;this._ws({type:"termostato_riscaldamento/target",temperature:n})},600)}async _setMode(e){if(e==="programma"&&this._info&&this._info.schedule.slots.length===0){this._open("termostato-schedule-dialog");return}await this._ws({type:"termostato_riscaldamento/mode",mode:e})}_modeButton(e,t,a,i,r=!1){return l`<button class=${a?r?"mb on warn":"mb on":"mb"} aria-pressed=${a?"true":"false"} aria-label=${e} title=${e} @click=${i}>
      <ha-icon icon=${t}></ha-icon><span>${e}</span>
    </button>`}render(){if(!this.hass)return p;let e=this._config.title??this._info?.title??"Termostato";if(this._error&&!this._info)return this._wrap(l`<div class="pad"><div class="title">${e}</div><div class="errbox">${this._error}</div></div>`);if(!this._info)return this._wrap(l`<div class="pad"><div class="title">${e}</div><div class="muted">Carico…</div></div>`);let t=this._info,a=t.settings,i=this._live(),n=(this._pending&&this._pending.until>this._now?this._pending.value:null)??i.target,d=ze(i.current,n,a),c=Ce(i.mode,{target:n,expected:t.expected,timerUntil:i.timerUntil,timerTemp:i.timerTemp,next:i.next,awayApplied:i.away,antigelo:a.antigelo,floor:i.floor},this._now);i.away||(c.text+=Se(i.question));let v=i.action==="heating",g=t.entities.sta_scaldando?this.hass.states[t.entities.sta_scaldando]:void 0,b=g?.last_changed?Date.parse(g.last_changed):null,x=Q(t)?Be(this._ratePts,this._now,i.current,Number.isFinite(b)?b:null):null,C=Fe({available:i.available,waitPuffer:i.waitPuffer,heating:v,mode:i.mode,target:i.target},a.antigelo,i.floor),A=i.mode==="programma"||i.mode==="fuori_programma",N=ke(i.mode,i.available);return this._wrap(l`
      <div class="pad">
        <div class="top">
          <div class="title">${e}<span class="clock">${new Date(this._now).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}</span></div>
          <div class="pill ${C[1]}"><i></i>${C[0]}</div>
        </div>

        <div class="cols">
          <div class="left">
            <div class="gauge" role="button" tabindex="0" aria-label="Grafico della temperatura della casa"
              @click=${()=>void this._open("termostato-history-dialog")}
              @keydown=${k=>(k.key==="Enter"||k.key===" ")&&void this._open("termostato-history-dialog")}>
              ${we(He(d))}
              <div class="read">
                <div class="big">${u(i.current)}<span> °C</span>${x?l`<b class="arr ${x.trend}" aria-hidden="true">${x.trend==="up"?"\u25B2":x.trend==="down"?"\u25BC":"="}</b>`:p}</div>
                ${x?l`<div class="rate ${x.trend}">${Oe(x)}</div>`:p}
              </div>
            </div>
          </div>
          <div class="right">
            <div class="stepper" role="group" aria-label="Obiettivo">
              <button class="st" aria-label="Diminuisci l'obiettivo" ?disabled=${!N} @click=${()=>this._bump(-1,n??a.default_target)}>−</button>
              <div class="tv">${u(n??a.default_target)}<span> °C</span></div>
              <button class="st" aria-label="Aumenta l'obiettivo" ?disabled=${!N} @click=${()=>this._bump(1,n??a.default_target)}>+</button>
            </div>
            ${i.available&&!N?l`<div class="hintline">Spento: scegli Manuale per regolare la temperatura</div>`:p}
            <div class="modes" role="group" aria-label="Modalità">
              ${this._modeButton(X.programma,"mdi:calendar-clock",A,()=>void this._setMode("programma"),i.mode==="fuori_programma")}
              ${this._modeButton(X.manuale,"mdi:hand-back-right-outline",i.mode==="manuale",()=>void this._setMode("manuale"))}
              ${this._modeButton(X.timer,"mdi:timer-outline",i.mode==="timer",()=>void this._open("termostato-timer-dialog"))}
              ${this._modeButton(X.spento,"mdi:snowflake",i.mode==="spento",()=>void this._setMode("spento"))}
            </div>
          </div>
        </div>

        <div class="lrow">
          <div class="line ${c.tone}"><ha-icon icon=${c.icon}></ha-icon><span>${c.text}</span></div>
          <button class="btn icon" aria-label="Modifica il programma settimanale" @click=${()=>void this._open("termostato-schedule-dialog")}><ha-icon icon="mdi:calendar-edit"></ha-icon></button>
          <button class="btn icon" aria-label="Preferenze del termostato" @click=${()=>void this._open("termostato-settings-dialog")}><ha-icon icon="mdi:cog"></ha-icon></button>
        </div>
        <div class="rows">
        ${i.plan&&!i.plan.running?l`<div class="plan"><ha-icon icon="mdi:timer-outline"></ha-icon><span>${te("termostato",i.plan,this._now,i.plan.temp!=null?u(i.plan.temp):null)}${i.plan.stale?" \xB7 il termostato a muro non risponde":""}</span>
              <button class="btn" ?disabled=${this._cancelling} @click=${()=>void this._cancelPlan()}>${this._cancelling?"Aspetto la conferma\u2026":"Annulla"}</button></div>`:p}
        ${i.available&&i.mode==="spento"&&!i.scheduleOn&&t.schedule.slots.length?l`<div class="plan warn"><ha-icon icon="mdi:calendar-remove"></ha-icon><span>Antigelo: il programma è fermo, le fasce non partono.</span>
              <button class="btn" @click=${()=>void this._setMode("programma")}>Riprendi il programma</button></div>`:p}
        ${this._cmdError&&this._cmdError.until>this._now?l`<div class="errbox" role="alert">${this._cmdError.text}</div>`:this._error?l`<div class="errbox">${this._error}</div>`:p}
        </div>
      </div>
    `)}_wrap(e){return this.embedded?l`<div class="embed">${e}</div>`:l`<ha-card>${e}</ha-card>`}};S.styles=E`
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
  `,h([y({attribute:!1})],S.prototype,"hass",2),h([y({type:Boolean,reflect:!0})],S.prototype,"embedded",2),h([_()],S.prototype,"_config",2),h([_()],S.prototype,"_info",2),h([_()],S.prototype,"_error",2),h([_()],S.prototype,"_now",2),h([_()],S.prototype,"_pending",2),h([_()],S.prototype,"_ratePts",2),h([_()],S.prototype,"_cmdError",2),h([_()],S.prototype,"_cancelling",2);export{S as TermostatoCard};
