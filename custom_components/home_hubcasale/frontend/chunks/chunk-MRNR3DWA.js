import{a as d,b as $}from"./chunk-UMK7LXVS.js";import{a as M,d as p,g,h as w}from"./chunk-QFI7OTRI.js";import{a as l}from"./chunk-LO2NM3CE.js";function v(n){let e=/^(\d{1,2}):(\d{2})$/.exec(n.trim());if(!e)return null;let t=Number(e[1])*60+Number(e[2]);return Number(e[2])<60&&t<=1440?t:null}function S(n){let e=new Date(n+18e5),a=Math.ceil((e.getHours()*60+e.getMinutes())/30)*30%1440;return`${String(Math.floor(a/60)).padStart(2,"0")}:${String(a%60).padStart(2,"0")}`}function y(n,e){let t=v(n)??0,a=Math.abs(e),s=((e>0?Math.floor(t/a)*a+a:Math.ceil(t/a)*a-a)%1440+1440)%1440;return`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`}function P(n,e){if(n===null)return e;let t=v(n);if(t===null||t===1440)return null;let a=new Date(e),i=u=>new Date(a.getFullYear(),a.getMonth(),a.getDate()+u,Math.floor(t/60),t%60).getTime(),s=i(0);return e-s>3e5?i(1):Math.max(s,e)}function D(n,e){let a=new Uint8Array(10080);for(let r of n){let c=v(r.start),h=v(r.end);if(c===null||h===null||c===h)continue;let x=h>c?h-c:1440-c+h;for(let I of r.days)for(let k=0;k<x;k++)a[(I*1440+c+k)%10080]=1}let i=new Date(e),s=new Date(i.getFullYear(),i.getMonth(),i.getDate()).getTime(),u=(i.getDay()+6)%7*1440+i.getHours()*60+i.getMinutes(),f=a[u%10080]===1;for(let r=1;r<10080;r++)if(a[(u+r)%10080]===1!==f){let c=i.getHours()*60+i.getMinutes()+r,h=Math.floor(c/1440),x=new Date(s+h*864e5+12*36e5);return{on:f,next:new Date(x.getFullYear(),x.getMonth(),x.getDate(),Math.floor(c%1440/60),c%60).getTime()}}return{on:f,next:null}}function b(n){let e=new Date(n);return`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`}function m(n,e){let t=new Date(n),a=new Date(e),i=Math.round((new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime()-new Date(a.getFullYear(),a.getMonth(),a.getDate()).getTime())/864e5);return i===0?`oggi alle ${b(n)}`:i===1?`domani alle ${b(n)}`:`${["dom","lun","mar","mer","gio","ven","sab"][t.getDay()]} ${t.getDate()} alle ${b(n)}`}function _(n){return n<60?`${n} min`:n%60===0?`${n/60} h`:`${Math.floor(n/60)} h ${n%60} min`}function A(n,e,t,a){let i=D(e,t),s=n==="stufa"?"resta accesa":"continua a scaldare";if(i.on){if(i.next===null)return s;let u=m(i.next,a);return`\xE8 in fascia: ${s} fino ${u.startsWith("oggi ")?u.slice(5):`a ${u}`}`}return i.next===null?"nessuna fascia nella settimana":`prossima fascia ${m(i.next,a)}`}function z(n,e,t,a,i,s){if(e!=="programma"&&!(e==="prima"&&t))return null;let u=D(a,i);if(!u.on)return null;let f=n==="stufa"?"resta accesa col programma":"continua col programma";if(u.next===null)return f;let r=m(u.next,s);return`${f} fino ${r.startsWith("oggi ")?r.slice(5):`a ${r}`}`}function q(n,e,t,a,i){let s=z(n,e.after,t,a,Date.parse(e.end),i);return s?` Poi ${s}.`:e.after==="riposo"?n==="stufa"?" Poi resta spenta.":" Poi resta in antigelo.":e.after==="programma"?" Poi torna al programma.":""}function R(n,e){return(n&&"timer"in n?n.timer:e)??null}function K(n,e){return typeof n?.programmazione_attiva=="boolean"?n.programmazione_attiva:e}function E(n,e){let t=P(n.start,e);if(t===null)return"Scegli un orario valido.";let a=t+n.minutes*6e4,i=n.kind==="stufa"?"La stufa si accende":"Scalda",s=n.start===null||t===e?"adesso":m(t,e),u=m(a,e).replace(/ alle .*/,""),f=m(t,e).replace(/ alle .*/,"")===u,r=n.slots?z(n.kind,n.after,!1,n.slots,a,e):null,c=n.kind==="stufa"?`${r?"il timer finisce":"si spegne"} alle ${b(a)}`:`fino alle ${b(a)}`,h=r?` Poi ${r}.`:n.after===null?"":n.after==="programma"?" Poi torna al programma.":n.kind==="stufa"?" Poi resta spenta.":" Poi resta in antigelo.";return`${n.kind==="stufa"?`${i} ${s} e ${c}`:`${i} ${s}${n.temp?` a ${n.temp} \xB0C`:""} ${c}`}${f?"":u==="domani"?" di domani":` (${u})`}.${h}`}function U(n,e,t,a){let i=Date.parse(e.start);return`Timer ${m(i,t)}${n==="termostato"&&a?` a ${a} \xB0C`:""} per ${_(e.minutes)}`}var o=class extends w{constructor(){super(...arguments);this.kind="termostato";this.slots=[];this.scheduleEnabled=!1;this.presets=[30,60,120,180,240,360];this.minMinutes=30;this.maxMinutes=720;this.temp=null;this.tempRange=[10,23];this.antigelo=5;this.planned=!0;this.existing=null;this.busy=!1;this.note="";this.error="";this.now=Date.now();this._start=null;this._minutes=120;this._after=null;this._ready=!1}willUpdate(){if(this._ready)return;this._ready=!0,this.slots.length===0?this._after="riposo":this.scheduleEnabled&&(this._after="programma"),this._minutes=Math.min(this.maxMinutes,120);let t=this.existing;t&&this.planned&&((t.after==="riposo"||t.after==="programma"&&this.slots.length)&&(this._after=t.after),t.running||(this._start=b(Date.parse(t.start)),this._minutes=Math.min(this.maxMinutes,Math.max(this.minMinutes,t.minutes))))}_fmt(t){return t.toLocaleString("it-IT",{minimumFractionDigits:Number.isInteger(t)?0:1,maximumFractionDigits:1})}_bumpMinutes(t){let a=t>0?Math.floor(this._minutes/15)*15+15:Math.ceil(this._minutes/15)*15-15;this._minutes=Math.min(this.maxMinutes,Math.max(this.minMinutes,a))}_bumpTemp(t){this.temp!==null&&(this.temp=Math.min(this.tempRange[1],Math.max(this.tempRange[0],Math.round((this.temp+t)*2)/2)))}_confirm(){let t={minutes:this._minutes,start:this.planned?this._start:null,after:this.planned?this._after:null,temp:this.temp};this.dispatchEvent(new CustomEvent("conferma",{detail:t}))}_choice(t,a,i){let s=this._after===t;return p`<button class=${s?"opt on":"opt"} role="radio" aria-checked=${s?"true":"false"} @click=${()=>this._after=t}>
      <b>${a}</b><span>${i}</span>
    </button>`}render(){let t=P(this._start,this.now),a=t===null?null:t+this._minutes*6e4,i=this.kind==="stufa",s=this.planned&&this._after===null,u=t!==null&&!s&&!this.busy,f=s?"Scegli cosa fare dopo":this.existing?`Sostituisci: ${t===null?"\u2026":this._start===null||t<=this.now?"adesso":m(t,this.now)}`:this._start===null?i?"Accendi adesso":"Scalda adesso":`Programma per ${t===null?"\u2026":m(t,this.now)}`;return p`
      ${this.planned?p`<div class="lab">Quando</div>
            <div class="two" role="radiogroup" aria-label="Quando">
              <button class=${this._start===null?"opt on":"opt"} role="radio" aria-checked=${this._start===null?"true":"false"} @click=${()=>this._start=null}><b>Adesso</b></button>
              <button class=${this._start!==null?"opt on":"opt"} role="radio" aria-checked=${this._start!==null?"true":"false"} @click=${()=>this._start=this._start??S(this.now)}><b>A un orario</b></button>
            </div>
            ${this._start===null?g:p`<div class="step">
                    <button class="st" aria-label="Un quarto d'ora prima" @click=${()=>this._start=y(this._start,-15)}>−</button>
                    <input type="time" .value=${this._start} aria-label="Orario di partenza" @change=${r=>{let c=r.target.value;c&&(this._start=c)}} />
                    <button class="st" aria-label="Un quarto d'ora dopo" @click=${()=>this._start=y(this._start,15)}>+</button>
                  </div>
                  <div class="sub">${t===null?"":m(t,this.now).replace(/ alle .*/,"")}</div>`}`:g}

      <div class="lab">Per quanto</div>
      <div class="chips">
        ${this.presets.filter(r=>r>=this.minMinutes&&r<=this.maxMinutes).map(r=>p`<button class=${this._minutes===r?"chip on":"chip"} aria-pressed=${this._minutes===r?"true":"false"} @click=${()=>this._minutes=r}>${_(r)}</button>`)}
      </div>
      <div class="step">
        <button class="st" aria-label="Un quarto d'ora in meno" ?disabled=${this._minutes<=this.minMinutes} @click=${()=>this._bumpMinutes(-1)}>−</button>
        <b class="val">${_(this._minutes)}</b>
        <button class="st" aria-label="Un quarto d'ora in più" ?disabled=${this._minutes>=this.maxMinutes} @click=${()=>this._bumpMinutes(1)}>+</button>
      </div>

      ${this.temp===null?g:p`<div class="lab">Temperatura</div>
            <div class="step">
              <button class="st" aria-label="Meno caldo" @click=${()=>this._bumpTemp(-.5)}>−</button>
              <b class="val">${this._fmt(this.temp)} °C</b>
              <button class="st" aria-label="Più caldo" @click=${()=>this._bumpTemp(.5)}>+</button>
            </div>`}

      ${this.planned?p`<div class="lab">E dopo?</div>
            <div class="two" role="radiogroup" aria-label="E dopo?">
              ${this.slots.length?this._choice("programma","Torna al programma",a===null?"":A(this.kind,this.slots,a,this.now)):g}
              ${this._choice("riposo",i?"Resta spenta":"Antigelo",i?"finch\xE9 non la riaccendi tu":`${this._fmt(this.antigelo)} \xB0C, finch\xE9 non lo cambi tu`)}
            </div>`:g}

      <div class="sum">${E({kind:this.kind,start:this.planned?this._start:null,minutes:this._minutes,temp:this.temp===null?null:this._fmt(this.temp),after:this.planned?this._after:null,slots:this.slots},this.now)}${this.existing?.running&&this._start!==null?p`<div class="note">Il timer in corso finisce subito.</div>`:g}${this.note&&this._start!==null?p`<div class="note">${this.note}</div>`:g}</div>
      <div class="foot">
        ${this.error?p`<div class="err" role="alert">${this.error}</div>`:g}
        <button class="go" ?disabled=${!u} @click=${()=>this._confirm()}>${this.busy?"Aspetto la conferma\u2026":f}</button>
      </div>
    `}};o.styles=M`
    :host { display: block; }
    button { font-family: inherit; }
    .lab { font-size: 0.95rem; font-weight: 600; margin: 14px 0 8px; }
    .lab:first-child { margin-top: 0; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .two > :only-child { grid-column: 1 / -1; }
    .opt { min-height: 56px; padding: 8px 12px; border-radius: 14px; border: 2px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; cursor: pointer; text-align: center; }
    .opt b { display: block; font-size: 1rem; font-weight: 600; }
    .opt span { display: block; margin-top: 2px; font-size: 0.8rem; line-height: 1.25; color: var(--secondary-text-color, #727272); }
    .opt.on, .chip.on { border-color: var(--primary-color, #03a9f4); background: rgba(3, 169, 244, 0.16); }
    .chips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .chip { min-height: 52px; padding: 8px 6px; border-radius: 14px; border: 2px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1rem; cursor: pointer; }
    .step { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 10px; }
    .st { flex: none; width: 52px; height: 52px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.6rem; line-height: 1; cursor: pointer; }
    .st:disabled { opacity: 0.4; cursor: default; }
    .val { min-width: 130px; text-align: center; font-size: 1.5rem; }
    input[type="time"] { min-width: 130px; min-height: 52px; box-sizing: border-box; padding: 6px 10px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; color-scheme: light dark; font-family: inherit; font-size: 1.5rem; font-weight: 700; text-align: center; }
    input[type="time"]::-webkit-calendar-picker-indicator { display: none; }
    .sub { text-align: center; margin-top: 4px; font-size: 0.85rem; color: var(--secondary-text-color, #727272); }
    .sum { margin: 16px 0 10px; padding: 12px 14px; border-radius: 14px; background: rgba(127, 127, 127, 0.12); font-size: 0.95rem; line-height: 1.4; }
    .note { margin-top: 6px; font-size: 0.82rem; color: var(--secondary-text-color, #727272); }
    /* arriva al bordo della finestra: sotto il pulsante non deve spuntare quello che scorre */
    .foot { position: sticky; bottom: -18px; margin: 0 -2px -18px; padding: 8px 2px 18px; background: var(--card-background-color, #fff); }
    .err { margin-bottom: 8px; padding: 10px 12px; border-radius: 12px; background: rgba(220, 38, 38, 0.16); border: 1px solid rgba(220, 38, 38, 0.6); font-size: 0.95rem; line-height: 1.35; }
    .go { width: 100%; min-height: 58px; padding: 10px 14px; border: 0; border-radius: 14px; background: var(--primary-color, #03a9f4); color: #fff; font-size: 1.05rem; font-weight: 600; cursor: pointer; }
    .go:disabled { background: var(--disabled-color, #9aa1ad); cursor: default; }
  `,l([d()],o.prototype,"kind",2),l([d({attribute:!1})],o.prototype,"slots",2),l([d({attribute:!1})],o.prototype,"scheduleEnabled",2),l([d({attribute:!1})],o.prototype,"presets",2),l([d({attribute:!1})],o.prototype,"minMinutes",2),l([d({attribute:!1})],o.prototype,"maxMinutes",2),l([d({attribute:!1})],o.prototype,"temp",2),l([d({attribute:!1})],o.prototype,"tempRange",2),l([d({attribute:!1})],o.prototype,"antigelo",2),l([d({attribute:!1})],o.prototype,"planned",2),l([d({attribute:!1})],o.prototype,"existing",2),l([d({attribute:!1})],o.prototype,"busy",2),l([d({attribute:!1})],o.prototype,"note",2),l([d({attribute:!1})],o.prototype,"error",2),l([d({attribute:!1})],o.prototype,"now",2),l([$()],o.prototype,"_start",2),l([$()],o.prototype,"_minutes",2),l([$()],o.prototype,"_after",2);customElements.get("hh-timer-form")||customElements.define("hh-timer-form",o);export{m as a,z as b,q as c,R as d,K as e,U as f};
