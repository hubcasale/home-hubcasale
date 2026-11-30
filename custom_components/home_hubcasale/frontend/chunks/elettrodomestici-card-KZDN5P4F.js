import{a as z,b as g}from"./chunk-UMK7LXVS.js";import{a as C,d as r,e as A,f as le,g as c,h as N}from"./chunk-QFI7OTRI.js";import{a as u}from"./chunk-LO2NM3CE.js";var ce={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Et=i=>(...s)=>({_$litDirective$:i,values:s}),Tt=class{constructor(s){}get _$AU(){return this._$AM._$AU}_$AT(s,t,e){this._$Ct=s,this._$AM=t,this._$Ci=e}_$AS(s,t){return this.update(s,t)}update(s,t){return this.render(...t)}};var nt=class extends Tt{constructor(s){if(super(s),this.it=c,s.type!==ce.CHILD)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(s){if(s===c||s==null)return this._t=void 0,this.it=s;if(s===le)return s;if(typeof s!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(s===this.it)return this._t;this.it=s;let t=[s];return t.raw=t,this._t={_$litType$:this.constructor.resultType,strings:t,values:[]}}};nt.directiveName="unsafeHTML",nt.resultType=1;var zi=Et(nt);var vt=class extends nt{};vt.directiveName="unsafeSVG",vt.resultType=2;var J=Et(vt);var st="#e4e7ec",T="#c3c9d3",at="#9aa3b2",At="#1d2b3b",We=`<style>
.sp{transform-box:fill-box;transform-origin:center;animation:sp 2.6s linear infinite}
.spf{transform-box:fill-box;transform-origin:center;animation:sp 1.3s linear infinite}
.bl{animation:bl 1.4s ease-in-out infinite}
.fl{animation:fl 1.1s ease-in-out infinite alternate}
.dr{animation:dr 1.2s linear infinite}
.sw{transform-box:fill-box;transform-origin:center;animation:sw 2.2s ease-in-out infinite alternate}
@keyframes sp{to{transform:rotate(360deg)}}
@keyframes bl{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes fl{from{opacity:.55}to{opacity:1}}
@keyframes dr{from{transform:translateY(-4px);opacity:0}30%{opacity:1}to{transform:translateY(8px);opacity:0}}
@keyframes sw{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
@media (prefers-reduced-motion:reduce){.sp,.spf,.bl,.fl,.dr,.sw{animation:none}}
</style>`;function _t(i,s,t){return`<circle cx="${s}" cy="${t}" r="3" fill="${i==="in_funzione"?"#f59e0b":i==="terminato"?"#16a34a":i==="non_disponibile"?"#dc2626":"#7b8494"}"${i==="in_funzione"?' class="bl"':""}/>`}function It(i,s,t,e){let a=i==="in_funzione"||i==="terminato",n=i==="terminato"?"#4ade80":"#fbbf24";return`<rect x="${s}" y="${t}" width="${e}" height="9" rx="2" fill="${a?"#10161d":"#2a3340"}"/>`+(a?`<rect x="${s+3}" y="${t+3.5}" width="${e*(i==="terminato"?.7:.45)}" height="2" rx="1" fill="${n}"${i==="in_funzione"?' class="bl"':""}/>`:"")}function pe(i,s=120){return`<rect x="12" y="8" width="96" height="${s}" rx="9" fill="${st}" stroke="${T}" stroke-width="2"/>
  <rect x="12" y="8" width="96" height="22" rx="9" fill="${at}" opacity=".35"/>
  ${It(i,20,14,38)}${_t(i,70,18)}
  <circle cx="86" cy="18" r="6" fill="#f4f5f7" stroke="${T}"/><line x1="86" y1="18" x2="86" y2="13.5" stroke="#6b7280" stroke-width="1.6" stroke-linecap="round"/>`}function de(i,s){let t=i==="in_funzione",e=s?"#fb923c":"#60a5fa",a=s?"#f9a8d4":"#93c5fd",o=`<g class="${t?"sp":""}"><circle cx="60" cy="82" r="24" fill="${At}"/>
    <path d="M44 82 a16 16 0 0 1 32 0 z" fill="${t?e:i==="terminato"?"#86efac":"#3b4a5c"}" opacity=".55"/>
    <circle cx="52" cy="76" r="6" fill="${a}" opacity="${t?.95:.55}"/><circle cx="68" cy="86" r="7" fill="${s?"#fde68a":"#bfdbfe"}" opacity="${t?.95:.5}"/><circle cx="58" cy="92" r="4" fill="${a}" opacity="${t?.9:.5}"/></g>`,l=s&&t?'<g class="fl" fill="none" stroke="#fb923c" stroke-width="2" stroke-linecap="round"><path d="M44 52c-3 3 3 4 0 8"/><path d="M60 52c-3 3 3 4 0 8"/><path d="M76 52c-3 3 3 4 0 8"/></g>':"",d=!s&&t?'<g fill="#fff" opacity=".7"><circle class="bl" cx="50" cy="94" r="2"/><circle class="bl" cx="64" cy="98" r="1.6"/><circle class="bl" cx="72" cy="90" r="2"/></g>':"";return`${pe(i)}
  <circle cx="60" cy="82" r="32" fill="#f4f5f7" stroke="${T}" stroke-width="3"/><circle cx="60" cy="82" r="28" fill="#aeb6c3"/>
  ${o}${d}${l}
  <path d="M40 66 a28 28 0 0 1 28 -9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>
  ${i==="terminato"?'<circle cx="60" cy="82" r="14" fill="#16a34a" opacity=".92"/><path d="M53 82l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>':""}`}function Ke(i){let s=i==="in_funzione",t=s?'<g fill="#7dd3fc"><circle class="dr" cx="40" cy="62" r="2"/><circle class="dr" cx="56" cy="60" r="2" style="animation-delay:.3s"/><circle class="dr" cx="72" cy="62" r="2" style="animation-delay:.6s"/><circle class="dr" cx="86" cy="60" r="2" style="animation-delay:.9s"/></g>':"";return`${pe(i)}
  <rect x="22" y="40" width="76" height="70" rx="5" fill="${s?"#1a3b57":At}" stroke="${T}" stroke-width="2"/>
  <g stroke="#7b8ba0" stroke-width="2" opacity=".85"><line x1="30" y1="58" x2="90" y2="58"/><line x1="30" y1="80" x2="90" y2="80"/></g>
  <g fill="#cbd5e1" opacity=".9"><rect x="34" y="62" width="9" height="16" rx="2"/><rect x="50" y="62" width="9" height="16" rx="2"/><rect x="66" y="62" width="9" height="16" rx="2"/><rect x="42" y="84" width="14" height="16" rx="3"/><rect x="62" y="84" width="14" height="16" rx="3"/></g>
  ${t}
  <rect x="38" y="112" width="44" height="6" rx="3" fill="#f4f5f7" stroke="${T}"/>
  ${s?'<g class="fl" opacity=".35"><rect x="22" y="40" width="76" height="70" rx="5" fill="#7dd3fc"/></g>':""}
  ${i==="terminato"?'<circle cx="60" cy="75" r="14" fill="#16a34a" opacity=".92"/><path d="M53 75l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>':""}`}function je(i){let s=i==="in_funzione",t=s?'<rect x="24" y="50" width="72" height="50" rx="4" fill="#f97316" opacity=".3" class="fl"/>':"",e=s?"#fb923c":"#4b5563";return`<rect x="12" y="8" width="96" height="124" rx="9" fill="${st}" stroke="${T}" stroke-width="2"/>
  <rect x="12" y="8" width="96" height="30" rx="9" fill="${at}" opacity=".35"/>
  ${It(i,46,13,28)}${_t(i,82,18)}
  <g fill="#f4f5f7" stroke="${T}"><circle cx="26" cy="22" r="6"/><circle cx="94" cy="22" r="6"/></g>
  <rect x="20" y="44" width="80" height="64" rx="5" fill="#2a3340" stroke="${T}" stroke-width="2"/>
  <rect x="24" y="50" width="72" height="50" rx="4" fill="#161d26"/>${t}
  <g stroke="${e}" stroke-width="2.2" stroke-linecap="round" ${s?'class="fl"':""}><path d="M30 56h60"/><path d="M30 94h60"/></g>
  <g stroke="#7b8ba0" stroke-width="1.6" opacity=".9"><line x1="30" y1="70" x2="90" y2="70"/><line x1="30" y1="82" x2="90" y2="82"/></g>
  <rect x="26" y="114" width="68" height="6" rx="3" fill="#f4f5f7" stroke="${T}"/>
  ${i==="in_funzione"?'<g fill="none" stroke="#fb923c" stroke-width="1.6" stroke-linecap="round" class="fl"><path d="M44 36c-3 3 3 4 0 8"/><path d="M60 36c-3 3 3 4 0 8"/><path d="M76 36c-3 3 3 4 0 8"/></g>':""}`}function Be(i){let s=i==="in_funzione";return`<rect x="26" y="6" width="68" height="128" rx="8" fill="${st}" stroke="${T}" stroke-width="2"/>
  <line x1="26" y1="50" x2="94" y2="50" stroke="${T}" stroke-width="2.4"/>
  ${s?'<g class="sw" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"><path d="M60 24v22M49 30l22 10M71 30L49 40"/><circle cx="60" cy="35" r="2.4" fill="#38bdf8" stroke="none"/></g>':'<g stroke="#94a3b8" stroke-width="2" stroke-linecap="round" opacity=".6"><path d="M60 26v18M51 31l18 8M69 31L51 39"/></g>'}
  <rect x="32" y="22" width="6" height="22" rx="3" fill="#8b95a3"/><rect x="32" y="58" width="6" height="40" rx="3" fill="#8b95a3"/>
  ${It(i,52,60,34)}${_t(i,80,80)}
  <rect x="48" y="94" width="38" height="32" rx="4" fill="${at}" opacity=".22"/>
  ${s?'<g fill="#38bdf8" opacity=".9"><circle class="bl" cx="56" cy="104" r="1.8"/><circle class="bl" cx="70" cy="112" r="1.8" style="animation-delay:.4s"/><circle class="bl" cx="78" cy="102" r="1.8" style="animation-delay:.8s"/></g>':""}
  <rect x="34" y="132" width="52" height="3" rx="1.5" fill="${T}"/>`}function De(i){let s=i==="in_funzione";return`<rect x="8" y="34" width="104" height="72" rx="8" fill="${st}" stroke="${T}" stroke-width="2"/>
  <rect x="16" y="42" width="62" height="56" rx="5" fill="${s?"#3b2f12":At}" stroke="${T}" stroke-width="2"/>
  ${s?'<rect x="18" y="44" width="58" height="52" rx="4" fill="#fbbf24" opacity=".42" class="fl"/>':""}
  <g class="${s?"sp":""}"><ellipse cx="47" cy="88" rx="22" ry="5" fill="#cbd5e1" opacity=".9"/><rect x="38" y="74" width="18" height="12" rx="3" fill="${s?"#fcd34d":"#94a3b8"}"/></g>
  <rect x="84" y="42" width="20" height="56" rx="4" fill="${at}" opacity=".35"/>
  ${It(i,86,46,16)}${_t(i,94,64)}
  <circle cx="94" cy="80" r="7" fill="#f4f5f7" stroke="${T}"/><line x1="94" y1="80" x2="94" y2="75" stroke="#6b7280" stroke-width="1.6" stroke-linecap="round"/>
  <rect x="14" y="106" width="8" height="5" rx="2" fill="#7b8494"/><rect x="98" y="106" width="8" height="5" rx="2" fill="#7b8494"/>
  `}function Ue(i){let s=i==="in_funzione",t=i==="non_disponibile"?"#dc2626":s?"#f59e0b":"#7b8494";return`<rect x="14" y="96" width="92" height="30" rx="10" fill="${st}" stroke="${T}" stroke-width="2"/>
  <rect x="22" y="104" width="76" height="8" rx="4" fill="${at}" opacity=".3"/>
  <circle cx="30" cy="119" r="3" fill="${t}"${s?' class="bl"':""}/>
  <g class="${s?"sw":""}">
    <circle cx="60" cy="56" r="40" fill="${st}" stroke="${T}" stroke-width="2.4"/>
    <circle cx="60" cy="56" r="33" fill="#f4f5f7" stroke="${T}" stroke-width="1.4"/>
    <circle cx="60" cy="42" r="9" fill="${At}" stroke="${T}" stroke-width="2"/>
    <circle cx="60" cy="42" r="3.2" fill="${t}"${s?' class="bl"':""}/>
    <path d="M40 66q20 12 40 0" fill="none" stroke="${at}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
    <rect x="52" y="73" width="16" height="5" rx="2.5" fill="${t}" opacity=".85"/>
  </g>
  <g class="${s?"sp":""}" stroke="#8b95a3" stroke-width="2.2" stroke-linecap="round"><path d="M22 92l-8 8M22 92l-9-4M22 92l1-10"/></g>
  ${s?'<g fill="#38bdf8" opacity=".8"><circle class="bl" cx="98" cy="86" r="2"/><circle class="bl" cx="104" cy="74" r="2" style="animation-delay:.5s"/><circle class="bl" cx="94" cy="68" r="2" style="animation-delay:1s"/></g>':""}`}function Ge(i){let s=i==="in_funzione";return`<rect x="14" y="14" width="92" height="92" rx="16" fill="${st}" stroke="${T}" stroke-width="2.4"/>
  <circle cx="60" cy="60" r="38" fill="#f4f5f7" stroke="${T}" stroke-width="1.6"/>
  <g class="${s?"sp":""}" fill="${s?"#38bdf8":"#94a3b8"}" opacity=".95">
    <path d="M60 60C52 44 56 30 60 24c4 6 8 20 0 36z"/><path d="M60 60c16-8 30-4 36 0-6 4-20 8-36 0z"/>
    <path d="M60 60c8 16 4 30 0 36-4-6-8-20 0-36z"/><path d="M60 60C44 68 30 64 24 60c6-4 20-8 36 0z"/>
  </g>
  <circle cx="60" cy="60" r="6" fill="${T}"/>
  <rect x="24" y="112" width="72" height="14" rx="7" fill="${at}" opacity=".3"/>
  ${_t(i,96,118)}`}function Z(i,s){let t=i==="lavatrice"?de(s,!1):i==="asciugatrice"?de(s,!0):i==="lavastoviglie"?Ke(s):i==="forno"?je(s):i==="frigorifero"?Be(s):i==="aspirapolvere"?Ue(s):i==="umidostato"?Ge(s):De(s),e=s==="non_disponibile"?' opacity=".45"':"";return`<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${i} ${s.replace("_"," ")}">${We}<g${e}>${t}</g></svg>`}var he=["lavatrice","lavastoviglie","asciugatrice","forno","frigorifero","microonde","aspirapolvere","umidostato"],Ft={lavatrice:"mdi:washing-machine",lavastoviglie:"mdi:dishwasher",asciugatrice:"mdi:tumble-dryer",forno:"mdi:stove",frigorifero:"mdi:fridge",microonde:"mdi:microwave",aspirapolvere:"mdi:robot-vacuum",umidostato:"mdi:fan"},pt={lavatrice:"Lavatrice",lavastoviglie:"Lavastoviglie",asciugatrice:"Asciugatrice",forno:"Forno",frigorifero:"Frigorifero",microonde:"Microonde",aspirapolvere:"Aspirapolvere",umidostato:"Umidostato"},Ve=["spento","in_funzione","terminato","non_disponibile"],ut={spento:"Spento",in_funzione:"In funzione",terminato:"Terminato",non_disponibile:"Non disponibile"},tt={spento:"#6b7280",in_funzione:"#f59e0b",terminato:"#16a34a",non_disponibile:"transparent"},Ye={spento:"off",in_funzione:"run",terminato:"done",non_disponibile:"bad"};function me(i){return Ve.includes(String(i))?i:"non_disponibile"}function dt(i){if(i==null||i===""||i==="unknown"||i==="unavailable")return null;let s=Number(i);return Number.isFinite(s)?s:null}function $(i,s=0){return i==null||!Number.isFinite(i)?"\u2013":i.toFixed(s).replace(".",",")}var P=i=>i==null?"\u2013":`${$(i,i<10?2:1)} kWh`,q=i=>i==null?"\u2013":`${$(i,2)} \u20AC`,et=i=>i==null?"\u2013":`${$(i,i%1&&i<100?1:0)} W`;function L(i){let s=Math.max(0,Math.round(i));if(s<60)return`${s} s`;let t=Math.round(s/60);return t<60?`${t} min`:`${Math.floor(t/60)} h ${String(t%60).padStart(2,"0")} min`}function qt(i){return i<3600?`${Math.round(i/60)} min`:`${$(i/3600,1)} h`}var Wt=["dom","lun","mar","mer","gio","ven","sab"],fe=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],rt=i=>`${String(i.getHours()).padStart(2,"0")}:${String(i.getMinutes()).padStart(2,"0")}`;function ht(i){let s=new Date(i);return`${Wt[s.getDay()]} ${s.getDate()} ${fe[s.getMonth()]}, ${rt(s)}`}function Kt(i){let s=new Date(`${i}T12:00:00`);return`${Wt[s.getDay()]} ${s.getDate()} ${fe[s.getMonth()]}`}function jt(i){let s=i?Date.parse(i):NaN;return Number.isNaN(s)?"\u2013":rt(new Date(s))}function Qe(i,s){let t=s[i.entities.stato??""];if(!t)return{snap:i,state:i.state};let e=t.attributes,a={...i};for(let o of Object.keys(e))o in i&&e[o]!==void 0&&(a[o]=e[o]);let n=t.state==="unavailable"||t.state==="unknown"?"non_disponibile":me(t.state);return{snap:a,state:n}}function Bt(i){if(!i)return null;let s=dt(i.state);return s===null?null:String(i.attributes.unit_of_measurement??"W").toLowerCase()==="kw"?s*1e3:s}function Xe(i,s){if(!i||i.state==="unavailable"||i.state==="unknown"||i.state==="")return"non disponibile";if(i.attributes.device_class==="timestamp"){let a=Date.parse(i.state);if(!Number.isNaN(a)){let n=(a-s)/1e3;return n>0?`alle ${rt(new Date(a))} (tra ${L(n)})`:`alle ${rt(new Date(a))}`}}if(i.state==="on")return"s\xEC";if(i.state==="off")return"no";let t=i.attributes.unit_of_measurement,e=dt(i.state);return e!==null&&typeof t=="string"&&t?t==="min"||t==="s"||t==="h"?`${$(e,e%1?1:0)} ${t}`:`${$(e,e%1?2:0)} ${t}`:i.state.replace(/_/g," ")}function Je(i,s,t){return i.extras.map(e=>{let a=s[e.entity],n=typeof a?.attributes.friendly_name=="string"?a.attributes.friendly_name:e.entity;return{label:e.label||n,value:Xe(a,t),entity:e.entity}})}var Ze={running:"In funzione",paused:"In pausa","delayed start":"Avvio ritardato","end of cycle":"Ciclo terminato",off:"Spenta",idle:"Pronta","ready to start":"Pronta",alarm:"Allarme"},ti={dry:"Asciugatura",cool:"Raffreddamento",anticrease:"Antipiega",unavailable:""},ei={cottons:"Cotone",synthetics:"Sintetici",delicates:"Delicati",wool:"Lana",silk:"Seta",outdoor:"Outdoor",eco:"Cotone Eco","rapid 3kg":"Rapido 3 kg",sportwear:"Sportivo",traininggear:"Abbigliamento sportivo","soccer rugby":"Calcio e rugby",skiinggear:"Sci",duvet:"Piumone",curtains:"Tende",pillow:"Cuscini",towels:"Asciugamani",pethair:"Cuccia animali","easyiron td":"Facile stiratura",allergen:"Anti-allergie",jeans:"Jeans",baby:"Baby",linen:"Lino",dryingrack:"A tempo",mixcare:"Misti",hygiene:"Igiene","down jacket":"Piumino",bedlinenplus:"Biancheria letto",oneitemfast:"Un capo veloce"},Ct=["","unknown","unavailable","none"],ot=i=>i.trim().toLowerCase().replace(/_/g," ");function ii(i){let s=ot(i),t=s.includes(" pr ")?s.slice(s.lastIndexOf(" pr ")+4):s;return ei[t]??t.replace(/^./,e=>e.toUpperCase())}function ni(i,s){let t=i.maker_entities;if(!i.maker||!t||!t.stato)return null;let e=k=>t[k]?s[t[k]]:void 0,a=e("stato"),n=e("connessione"),o=!!a&&!Ct.includes(ot(a.state))&&n?.state!=="off",l={connected:!1,active:!1,paused:!1,stato:"",fase:"",programma:"",rimanenteS:null,porta:""};if(!o||!a)return l;let d=ot(a.state),p=k=>{let y=e(k);return y&&!Ct.includes(ot(y.state))?y.state:""},h=p("fase"),f=e("rimanente"),x=null;if(f&&!Ct.includes(ot(f.state))){let k=dt(f.state);if(k!==null&&k>0){let y=String(f.attributes.unit_of_measurement??"min").toLowerCase();x=y==="s"?k:y==="h"?k*3600:k*60}}let v=e("porta"),w=["running","paused","delayed start"].includes(d);return{connected:!0,active:w,paused:d==="paused",stato:Ze[d]??a.state,fase:h?ti[ot(h)]??h:"",programma:p("programma")?ii(p("programma")):"",rimanenteS:w?x:null,porta:v&&!Ct.includes(ot(v.state))?v.state==="on"?"aperto":"chiuso":""}}function si(i,s){if(!s)return[];let t=i.maker?i.maker.charAt(0).toUpperCase()+i.maker.slice(1):"Costruttore";if(!s.connected)return[{label:t,value:"apparecchio spento o non collegato",entity:""}];let e=[{label:"Stato",value:s.stato,entity:""}];return s.programma&&e.push({label:"Programma",value:s.programma,entity:""}),s.porta&&e.push({label:"Sportello",value:s.porta,entity:""}),e}function Lt(i,s,t,e){let a=Qe(i,s),n=a.snap,o=ni(i,s),l=a.state;o?.active&&l==="spento"&&(l="in_funzione");let d=Bt(s[i.entity]),p=t?.[i.type],h=p?.has_finished??["lavatrice","lavastoviglie","asciugatrice"].includes(i.type),f=n.inizio?Date.parse(n.inizio):NaN,x=l==="in_funzione"&&!Number.isNaN(f)?Math.max(0,(e-f)/1e3):null,v=ut[l],w=n.fase;if(l==="spento")w=p?.off_label??"Spento",v=w;else if(l==="in_funzione"){let m=o?.active?[o.paused?"In pausa":o.fase||n.fase,o.programma].filter(Boolean).join(" \xB7 "):n.fase;v=x!==null?`${m} \xB7 da ${L(x)}`:m}else if(l==="terminato"){let m=n.fine?Date.parse(n.fine):NaN;v=`${n.fase}${Number.isNaN(m)?"":` \xB7 finito alle ${rt(new Date(m))}`}`}let k=null,y="",M="";return l==="in_funzione"&&h&&n.fasi.length>1&&n.fase_indice!==null&&(k=Math.min(1,(n.fase_indice+.5)/n.fasi.length),y=`Fase ${n.fase_indice+1} di ${n.fasi.length}`),l==="in_funzione"&&n.stima_rimanente_s!==null&&(M=`fine stimata fra circa ${L(n.stima_rimanente_s)}`),l==="in_funzione"&&o?.active&&o.rimanenteS!==null&&(M=`fine fra ${L(o.rimanenteS)}`,x!==null&&(k=Math.min(1,x/(x+o.rimanenteS)),y=o.fase||y)),{key:i.key,name:i.name,type:i.type,state:l,tone:Ye[l],statusLine:v,phase:w,power:d,progress:k,progressLabel:y,todayKwh:n.oggi_kwh,todayEur:n.oggi_eur,todayCycles:n.oggi_cicli,cycleKwh:n.energia_ciclo,cycleEur:n.costo_ciclo,maintPct:n.manutenzione_pct,maintDue:n.manutenzione_pct!==null&&n.manutenzione_pct>=100,extras:[...si(i,o),...Je(i,s,e)],canAck:l==="terminato",remainingText:M}}function ai(i){let s=Math.round(Number(i));return Number.isFinite(s)&&s>=1?Math.min(s,8):null}var oi=260;function ge(i,s=0){let t=Dt(s,i);return t===null?"repeat(auto-fill, minmax(min(300px, 100%), 1fr))":`repeat(${t}, minmax(0, 1fr))`}function Dt(i,s){let t=ai(s);return t===null?null:i>0?Math.max(1,Math.min(t,Math.floor((i+12)/(oi+12)))):t}function be(i,s,t){let e=Math.max(1,s);return(t?1:0)+Math.max(1,Math.ceil(i/e))*3}function ve(i){if(i.length===0)return"Nessun elettrodomestico: aggiungine uno dalla configurazione della scheda.";let s=i.filter(n=>n.state==="in_funzione"),t=i.filter(n=>n.state==="terminato"),e=i.reduce((n,o)=>n+(o.power??0),0),a=[];return s.length&&a.push(`${s.length} in funzione (${s.map(n=>n.name).join(", ")})`),t.length&&a.push(`${t.map(n=>n.name).join(", ")} da svuotare`),a.length||a.push("tutto fermo"),`${a.join(" \xB7 ")} \xB7 ${et(e)} in totale`}function _e(i,s){return i.slice(-s).reduce((e,a)=>({kwh:e.kwh+a.kwh,eur:e.eur+a.eur,cycles:e.cycles+a.cycles,sec:e.sec+a.sec}),{kwh:0,eur:0,cycles:0,sec:0})}var Ut={kwh:"Energia",eur:"Costo",cycles:"Cicli",sec:"Funzionamento"};function Gt(i,s){return i==="kwh"?P(s):i==="eur"?q(s):i==="cycles"?`${$(s,0)} ${s===1?"ciclo":"cicli"}`:qt(s)}function Vt(i,s,t,e,a){let n=ri(t||e.label),o=n;for(let l=2;a.includes(o);l++)o=`${n}_${l}`;return{id:o,type:i,name:t||e.label,entity:s,energy_entity:null,start_w:e.start_w,stop_w:e.stop_w,start_delay:e.start_delay,end_delay:e.end_delay,min_cycle:e.min_cycle,heat_w:e.heat_w,maint_cycles:e.maint_cycles,alert_minutes:e.alert_minutes,notify:e.notify,extras:[],maker:null,maker_device:null,...e.humidistat?{fan_entity:null,hum:{...e.hum}}:{}}}function ri(i){return i.normalize("NFKD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||"elettrodomestico"}var ye=/^[a-z_]+\.[a-z0-9_]+$/;function li(i){let s=i.hum;return!i.entity.startsWith("sensor.")||!ye.test(i.entity)?`${i.name}: scegli il sensore di umidit\xE0 (un'entit\xE0 sensor.\u2026).`:!i.fan_entity||!/^(switch|fan|light|input_boolean)\.[a-z0-9_]+$/.test(i.fan_entity)?`${i.name}: scegli il ventilatore (switch, fan, light o input_boolean).`:s?i.light_entity&&!/^(light|switch|input_boolean|binary_sensor)\.[a-z0-9_]+$/.test(i.light_entity)?`${i.name}: la luce del bagno non \xE8 valida (light, switch, input_boolean o binary_sensor).`:i.light_entity&&i.light_entity===i.fan_entity?`${i.name}: la luce e il ventilatore devono essere diversi.`:i.light_entity&&!(s.light_max>=1)?`${i.name}: il tempo massimo con la luce deve essere di almeno 1 minuto.`:s.on_above>s.off_below?s.max_on>0&&s.min_on>s.max_on?`${i.name}: il tempo minimo di accensione non pu\xF2 superare quello massimo.`:null:`${i.name}: la soglia di accensione deve essere pi\xF9 alta di quella di spegnimento.`:null}function Yt(i){let s=new Set;for(let t of i){if(t.type==="umidostato"){let a=li(t);if(a)return a;if(s.has(t.entity))return`${t.name}: questo sensore \xE8 gi\xE0 usato da un altro elettrodomestico.`;s.add(t.entity);continue}let e=t.type==="aspirapolvere";if(!ye.test(t.entity)||e&&!t.entity.startsWith("vacuum."))return e?`${t.name}: scegli il robot (un'entit\xE0 vacuum.\u2026).`:`${t.name}: scegli il sensore di potenza della presa.`;if(s.has(t.entity))return`${t.name}: questo sensore \xE8 gi\xE0 usato da un altro elettrodomestico.`;if(s.add(t.entity),t.stop_w>t.start_w)return`${t.name}: la soglia di spegnimento non pu\xF2 superare quella di avvio.`}return null}function j(i,s,t=[]){let e=[];for(let[a,n]of Object.entries(i)){if(t.includes(a)||!s(a,n))continue;let o=n.attributes.friendly_name;e.push({id:a,name:typeof o=="string"?o:a})}return e.sort((a,n)=>a.name.localeCompare(n.name,"it")).slice(0,1500)}var Qt=(i,s=[])=>j(i,(t,e)=>t.startsWith("sensor.")&&(e.attributes.device_class==="power"||["W","kW"].includes(String(e.attributes.unit_of_measurement))),s),Xt=i=>j(i,(s,t)=>s.startsWith("sensor.")&&(t.attributes.device_class==="energy"||["Wh","kWh","MWh"].includes(String(t.attributes.unit_of_measurement)))),Jt=(i,s=[])=>j(i,t=>t.startsWith("vacuum."),s),$e=(i,s=[])=>j(i,t=>/^(sensor|binary_sensor|select|input_select|input_text|number|text|climate)\./.test(t),s),Zt=(i,s=[])=>j(i,(t,e)=>t.startsWith("sensor.")&&(e.attributes.device_class==="humidity"||/umid|humid/.test(t)),s),xe=(i,s=[])=>j(i,t=>/^(light|switch|input_boolean|binary_sensor)\./.test(t),s),we=(i,s=[])=>j(i,(t,e)=>t.startsWith("sensor.")&&(e.attributes.device_class==="temperature"||["\xB0C","\xB0F"].includes(String(e.attributes.unit_of_measurement))),s),te=i=>j(i,s=>/^(switch|fan|light|input_boolean)\./.test(s)),ke=i=>j(i,s=>s.startsWith("counter.")),Se=i=>j(i,s=>s.startsWith("binary_sensor.")),Ot={lavatrice:/lavatrice|lavaggio|washing/,lavastoviglie:/lavastov|dishwasher/,asciugatrice:/asciugatr|dryer/,forno:/forno|oven/,frigorifero:/frigo|fridge/,microonde:/micro/,aspirapolvere:/^$/,umidostato:/^$/};function ze(i,s){let t=Object.keys(i),e=t.find(n=>n.startsWith("counter.")&&Ot[s].test(n)&&/cicl/.test(n))??t.find(n=>n.startsWith("counter.")&&Ot[s].test(n))??"",a=t.find(n=>n.startsWith("binary_sensor.")&&/_status$/.test(n)&&Ot[s].test(n))??"";return{counter:e,status:a}}var Me=i=>j(i,s=>s.startsWith("sensor."));function mt(i,s){let t=i[s]?.attributes.friendly_name;return typeof t=="string"?t:s}function Te(i){return Object.keys(i?.notify??{}).filter(s=>s!=="send_message"&&s!=="persistent_notification").sort().map(s=>`notify.${s}`)}function ci(i){if(i==null)return null;if(typeof i=="number")return i<1e11?i*1e3:i;let s=Date.parse(i);return Number.isNaN(s)?null:s}function Ee(i){return ci(i.lu??i.last_updated??i.lc??i.last_changed)}function yt(i,s=!1){let t=[];for(let e of i??[]){let a=Ee(e),n=e.s??e.state;if(a===null||n===void 0)continue;if(n===""||n==="unavailable"||n==="unknown"){s&&t.push({t:a,v:0,off:!0});continue}let o=Number(n);Number.isFinite(o)&&t.push({t:a,v:o})}return t.sort((e,a)=>e.t-a.t)}function $t(i,s,t){let e=[];for(let d of i??[]){let p=Ee(d),h=d.s??d.state;p!==null&&h!==void 0&&e.push({t:p,s:me(h)})}e.sort((d,p)=>d.t-p.t);let a=null;for(let d of e)if(d.t<=s)a=d.s;else break;let n=[],o=s;for(let d of e)d.t<=s||d.t>=t||(a!==null&&n.push({from:o,to:d.t,state:a}),o=d.t,a=d.s);a!==null&&o<t&&n.push({from:o,to:t,state:a});let l=[];for(let d of n){let p=l[l.length-1];p&&p.state===d.state&&p.to===d.from?p.to=d.to:l.push({...d})}return l}function xt(i,s){for(let t of i)if(s>=t.from&&s<t.to)return t.state;return null}function wt(i,s,t,e,a=3*3600*1e3){let n=new Array(e).fill(null);if(e<=0||t<=s)return n;let o=(t-s)/e,l=0,d=null,p=0;for(let h=0;h<e;h++){let f=s+h*o,x=f+o;for(;l<i.length&&i[l].t<=f;)d=i[l].off?null:i[l].v,p=i[l].t,l++;let v=0,w=0,k=f,y=d,M=p,m=K=>{if(y===null)return;let lt=Math.min(K,M+a)-k;lt>0&&(v+=y*lt,w+=lt)},_=l;for(;_<i.length&&i[_].t<x;)m(i[_].t),k=i[_].t,y=i[_].off?null:i[_].v,M=i[_].t,_++;m(x),n[h]=w>0?v/w:null}return n}function di(i){let s=Math.pow(10,Math.floor(Math.log10(i))),t=i/s;return(t<=1?1:t<=2?2:t<=2.5?2.5:t<=5?5:10)*s}function ft(i,s,t=5){if(!Number.isFinite(i)||!Number.isFinite(s))return{min:0,max:1,ticks:[0,1]};s-i<1e-9&&(i-=1,s+=1);let e=di((s-i)/Math.max(1,t-1)),a=Math.floor(i/e+1e-9)*e,n=Math.ceil(s/e-1e-9)*e,o=[];for(let l=a;l<=n+e*1e-6;l+=e)o.push(Math.round(l/e)*e);return{min:a,max:n,ticks:o}}function kt(i,s,t=6){let e=(s-i)/36e5,a=[1,2,3,6,12,24,48].find(l=>e/l<=t)??48,n=new Date(i);n.setMinutes(0,0,0),a>=24?n.setHours(0):n.setHours(Math.ceil(n.getHours()/a)*a);let o=[];for(let l=n.getTime();l<=s;l+=a*36e5){if(l<i)continue;let d=new Date(l),p=d.getHours()===0;o.push({t:l,major:p,label:e>30&&p?`${Wt[d.getDay()]} ${d.getDate()}`:rt(d)})}return o}function St(i,s,t){let e="",a=!1;for(let n=0;n<i.length;n++){let o=i[n];if(o===null){a=!1;continue}e+=`${a?"L":"M"}${s(n).toFixed(1)} ${t(o).toFixed(1)}`,a=!0}return e}var pi=["cleaning","docked","idle","paused","returning","error"],ue={cleaning:"In pulizia",docked:"Alla base",idle:"Fermo",paused:"In pausa",returning:"Torna alla base",error:"Errore",unavailable:"Non disponibile"};function S(i,s){return i.robot_entities?.[s]??""}function ee(i){let s=i.replace(/_/g," ").trim();return s.charAt(0).toUpperCase()+s.slice(1)}function Y(i,s,t){let e=s?i?.states[s]:void 0;if(!e||["unknown","unavailable",""].includes(e.state))return"";let a=t??e.state;if(i?.formatEntityState)try{return i.formatEntityState(e,t)}catch{}return ee(a)}function V(i,s){let t=s?i[s]:void 0;return t?dt(t.state):null}var ui=[{key:"main_brush_left",label:"Spazzola principale",time:"main_brush_time_left",reset:"reset_main_brush"},{key:"side_brush_left",label:"Spazzola laterale",time:"side_brush_time_left",reset:"reset_side_brush"},{key:"filter_left",label:"Filtro",time:"filter_time_left",reset:"reset_filter"},{key:"sensor_dirty_left",label:"Sensori",time:"sensor_dirty_time_left",reset:"reset_sensor"},{key:"wheel_dirty_left",label:"Ruote",time:"wheel_dirty_time_left",reset:"reset_wheel"}];function ie(i,s){let t=[];for(let e of ui){let a=S(i,`sensor.${e.key}`);if(!a)continue;let n=V(s,a);t.push({key:e.key,label:e.label,pct:n,hoursLeft:V(s,S(i,`sensor.${e.time}`)),reset:S(i,`button.${e.reset}`),low:n!==null&&n<=10})}return t}function Ae(i,s){let t=i?.attributes.rooms;if(!t||typeof t!="object")return[];let e=t,a=e[s]??Object.values(e)[0];return Array.isArray(a)?a.filter(n=>!!n&&typeof n=="object"&&typeof n.id=="number").map(n=>({id:n.id,name:String(n.name??`Stanza ${n.id}`),icon:typeof n.icon=="string"?n.icon:"mdi:floor-plan"})):[]}function Ie(i,s,t,e){let a=Math.min(3,Math.max(1,Math.round(t)||1));if(!e||i.length===0)return{label:"Pulisci tutta la casa",segments:null,repeats:1};let n=s.filter((p,h)=>i.some(f=>f.id===p)&&s.indexOf(p)===h),o=a>1?` \xB7 ${a} passate`:"";if(n.length===0)return{label:`Pulisci tutta la casa${o}`,segments:a>1?i.map(p=>p.id):null,repeats:a};let l=n.map(p=>i.find(h=>h.id===p)?.name??"");return{label:`Pulisci ${l.length===1?l[0]:l.length===2?`${l[0]} e ${l[1]}`:`${l.length} stanze`}${o}`,segments:n,repeats:a}}function Ce(i){let s=i?.attributes.shortcuts;return!s||typeof s!="object"?[]:Object.values(s).filter(t=>t&&typeof t.id=="number").map(t=>({id:t.id,name:String(t.name??`Scorciatoia ${t.id}`),running:t.running===!0}))}function gt(i,s){let t=s.states,a=t[i.entity]?.state??"unavailable",n=pi.includes(a)?a:"unavailable",o=n==="cleaning"||n==="returning"||n==="paused",l=S(i,"sensor.error"),d=l?t[l]:void 0,p=d&&d.state!=="no_error"&&!["unknown","unavailable"].includes(d.state)?typeof d.attributes.description=="string"&&d.attributes.description?d.attributes.description:Y(s,l):"",h=V(t,S(i,"sensor.battery_level")),f=S(i,"binary_sensor.charging_state"),x=o?V(t,S(i,"sensor.cleaned_area")):null,v=o?V(t,S(i,"sensor.cleaning_time")):null,w=n==="error"||p?"bad":o?"run":"off";return{key:i.key,name:i.name,activity:n,tone:w,state:n==="unavailable"?"non_disponibile":o?"in_funzione":"spento",statusLine:p&&n!=="cleaning"?`${ue[n]} \xB7 ${p}`:ue[n],battery:h,charging:f?t[f]?.state==="on":!1,room:o?Y(s,S(i,"sensor.current_room")):"",area:x,minutes:v,error:p,lowConsumables:ie(i,t).filter(k=>k.low).map(k=>k.label),canStart:n==="docked"||n==="idle"||n==="paused",canPause:n==="cleaning"||n==="returning",canStop:o,canHome:n!=="docked"&&n!=="returning"&&n!=="unavailable"}}var hi={tempo_massimo:"limite di tempo",umidita_bassa:"umidit\xE0 scesa",timer_luce:"timer della luce"};function Rt(i){let s=Math.max(0,Math.round(i));return s<60?`${s} s`:`${Math.ceil(s/60)} min`}function Re(i,s,t=0){let e=s.states[i.entity],a=i.fan_entity?s.states[i.fan_entity]:void 0,n=dt(e?.state),o=!a||["unknown","unavailable"].includes(a.state)?null:a.state==="on",l=i.hum,d=l.enabled,p=i.status,h=p.wait_s===null?null:Math.max(0,p.wait_s-Math.max(0,t)),f=n===null||o===null,x,v="";return f?x="Non disponibile":d?o?(x=p.phase==="light"?"Acceso con la luce":"Acceso",p.phase==="light"&&h!==null?v=`${h>0?`tra ${Rt(h)}`:"ora"} decide l'umidit\xE0: si spegne se \xE8 sotto ${l.off_below} %`:p.phase==="closing"&&h!==null?v=`si spegne tra ${Rt(h)} se resta sotto ${l.off_below} %`:h!==null&&p.until&&(v=`si spegne comunque tra ${Rt(h)} (${hi[p.until]??p.until})`)):p.phase==="opening"&&h!==null?(x="In attesa",v=`si accende tra ${Rt(h)} se resta sopra ${l.on_above} %`):p.phase==="locked"?(x="Fermo",v=`riparte quando scende sotto ${l.on_above} % e risale`):x="Spento":x=o?"Acceso \xB7 automatico spento":"Spento \xB7 automatico spento",{key:i.key,name:i.name,tone:f?"bad":o?"run":"off",humidity:n,fanOn:o,auto:d,statusLine:x,waitText:v,rule:`Accende sopra ${l.on_above} % \xB7 spegne sotto ${l.off_below} %`,state:f?"non_disponibile":o?"in_funzione":"spento",temperature:i.temp_entity?dt(s.states[i.temp_entity]?.state):null,tempUnit:i.temp_entity&&String(s.states[i.temp_entity]?.attributes?.unit_of_measurement)||"\xB0C"}}function Le(i,s){let t={...i},e=(l,d,p)=>{p?t[l]=d:delete t[l]};e("title",s.title,typeof s.title=="string"&&s.title.trim()!==""),e("header",!1,s.header===!1);let a=Math.round(Number(s.columns));e("columns",Math.min(a,8),Number.isFinite(a)&&a>=1);let n=typeof s.color=="string"?s.color.trim():"";e("color",n,n!==""&&n!=="none");let o=Array.isArray(s.appliances)?s.appliances.map(String):[];return e("appliances",o,o.length>0),t}var He={red:"#f44336",pink:"#e91e63",purple:"#926bc7","deep-purple":"#6e41ab",indigo:"#3f51b5",blue:"#2196f3","light-blue":"#03a9f4",cyan:"#00bcd4",teal:"#009688",green:"#4caf50","light-green":"#8bc34a",lime:"#cddc39",yellow:"#ffeb3b",amber:"#ffc107",orange:"#ff9800","deep-orange":"#ff6f22",brown:"#795548","light-grey":"#bdbdbd",grey:"#9e9e9e","dark-grey":"#606060","blue-grey":"#607d8b",black:"#000000",white:"#ffffff"};function Ne(i){if(typeof i!="string")return;let s=i.trim().toLowerCase();if(!(!s||s==="none"||s==="default")){if(s==="primary"||s==="accent")return`var(--${s}-color)`;if(He[s])return`var(--${s}-color, ${He[s]})`;if(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(s)||/^(rgb|hsl)a?\([0-9\s.,%/]+\)$/.test(s))return s}}var D=C`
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
`;var mi=[{key:"on_above",label:"Accende sopra",unit:"%",hint:"Umidit\xE0 oltre la quale il ventilatore si accende."},{key:"on_delay",label:"Conferma accensione dopo",unit:"min",hint:"Deve restare sopra la soglia per tutto questo tempo: ignora i picchi brevi (la doccia che inizia). 0 = subito."},{key:"off_below",label:"Spegne sotto",unit:"%",hint:"Deve essere pi\xF9 bassa di quella di accensione: la differenza evita che si accenda e spenga di continuo."},{key:"off_delay",label:"Conferma spegnimento dopo",unit:"min",hint:"Deve restare sotto la soglia per tutto questo tempo. 0 = subito."},{key:"min_on",label:"Acceso almeno",unit:"min",hint:"Non si spegne prima di questo tempo, anche se l'umidit\xE0 scende subito."},{key:"max_on",label:"Si spegne comunque dopo",unit:"min",hint:"Limite di sicurezza. Dopo lo spegnimento riparte solo quando l'umidit\xE0 \xE8 scesa sotto la soglia di accensione e risale. 0 = nessun limite."},{key:"min_off",label:"Resta spento almeno",unit:"min",hint:"Dopo lo spegnimento aspetta questo tempo prima di riaccendersi. 0 = nessuna attesa."}],fi={key:"light_max",label:"Con la luce, acceso al massimo",unit:"min",hint:"Il ventilatore parte quando si accende la luce e resta acceso per questo tempo. Alla scadenza, se l'umidit\xE0 \xE8 ancora sopra la soglia di spegnimento, decide la regola dell'umidit\xE0; altrimenti si spegne."},gi=[{key:"start_w",label:"Si accende sopra",unit:"W",hint:"Potenza oltre la quale l'elettrodomestico risulta in funzione (pi\xF9 del consumo a riposo)."},{key:"stop_w",label:"Si spegne sotto",unit:"W",hint:"Potenza sotto la quale il ciclo pu\xF2 finire."},{key:"start_delay",label:"Conferma avvio dopo",unit:"s",hint:"Per ignorare i picchi brevi, per esempio quando si preme un tasto."},{key:"end_delay",label:"Conferma fine dopo",unit:"s",hint:"Quanto deve restare sotto la soglia: pi\xF9 lungo di qualsiasi pausa del programma."},{key:"min_cycle",label:"Ignora cicli pi\xF9 brevi di",unit:"s",hint:"I cicli pi\xF9 corti non si contano e non avvisano."},{key:"heat_w",label:"Riscaldamento sopra",unit:"W",hint:"Potenza della resistenza: serve a distinguere le fasi (lavaggio, risciacquo, asciugatura)."}],E=class extends N{constructor(){super(...arguments);this._list=[];this._price="0.30";this._priceEntity="";this._notify=[];this._open="";this._addType="";this._addEntity="";this._addFan="";this._addName="";this._extra="";this._svc="";this._advanced="";this._imp={};this._busy=!1;this._error="";this._okMsg=""}willUpdate(t){t.has("info")&&this.info&&this._init()}_init(){this._list=[...this.info.appliances,...this.info.robots??[],...this.info.humidistats??[]].map(t=>({id:t.id,type:t.type,name:t.name,entity:t.entity,energy_entity:t.energy_entity,start_w:t.start_w,stop_w:t.stop_w,start_delay:t.start_delay,end_delay:t.end_delay,min_cycle:t.min_cycle,heat_w:t.heat_w,maint_cycles:t.maint_cycles,alert_minutes:t.alert_minutes,notify:t.notify,extras:t.extras.map(e=>({...e})),maker:t.maker??null,maker_device:t.maker_device??null,...t.type==="umidostato"?{fan_entity:t.fan_entity??null,light_entity:t.light_entity??null,temp_entity:t.temp_entity??null,hum:t.hum?{...t.hum}:void 0}:{}})),this._price=String(this.info.price_kwh),this._priceEntity=this.info.price_entity,this._notify=[...this.info.notify_services],this._error="",this._okMsg="",this._list.length===0&&(this._addType="lavatrice")}_patch(t,e){this._list=this._list.map(a=>a.id===t?{...a,...e}:a)}_remove(t){this._list=this._list.filter(e=>e.id!==t),this._open===t&&(this._open="")}_reset(t){let e=this.info.types[t.type];this._patch(t.id,{start_w:e.start_w,stop_w:e.stop_w,start_delay:e.start_delay,end_delay:e.end_delay,min_cycle:e.min_cycle,heat_w:e.heat_w})}_humPatch(t,e){this._list=this._list.map(a=>a.id===t&&a.hum?{...a,hum:{...a.hum,...e}}:a)}_add(){let t=this._addType,e=this._addEntity.trim();if(!t)return;let a=this.info.types[t]?.robot===!0;if(this.info.types[t]?.humidistat===!0){let l=this._addFan.trim();if(!/^sensor\.[a-z0-9_]+$/.test(e)){this._error="Scegli dall'elenco il sensore di umidit\xE0 (un'entit\xE0 sensor.\u2026).";return}if(!/^(switch|fan|light|input_boolean)\.[a-z0-9_]+$/.test(l)){this._error="Scegli dall'elenco il ventilatore (un interruttore, un fan, una luce o un input_boolean).";return}if(this._list.some(p=>p.entity===e)){this._error="Questo sensore \xE8 gi\xE0 usato da un altro elettrodomestico.";return}let d=Vt(t,e,this._addName.trim(),this.info.types[t],this._list.map(p=>p.id));this._list=[...this._list,{...d,fan_entity:l}],this._open=d.id,this._addType="",this._addEntity="",this._addFan="",this._addName="",this._error="";return}if(!/^[a-z_]+\.[a-z0-9_]+$/.test(e)||a&&!e.startsWith("vacuum.")){this._error=a?"Scegli dall'elenco il robot (un'entit\xE0 vacuum.\u2026).":"Scegli dall'elenco il sensore di potenza della presa.";return}if(this._list.some(l=>l.entity===e)){this._error="Questo sensore \xE8 gi\xE0 usato da un altro elettrodomestico.";return}let o=Vt(t,e,this._addName.trim(),this.info.types[t],this._list.map(l=>l.id));this._list=[...this._list,o],this._open=o.id,this._addType="",this._addEntity="",this._addName="",this._error=""}async _save(){let t=Yt(this._list);if(t){this._error=t;return}let e=Number(this._price.replace(",","."));if(!Number.isFinite(e)||e<0||e>10){this._error="Il prezzo dell'energia deve essere un numero tra 0 e 10 \u20AC/kWh.";return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"home_hubcasale/elettrodomestici/update",entry_id:this.info.entry_id,appliances:this._list,price_kwh:e,price_entity:this._priceEntity.trim(),notify_services:this._notify}),this._okMsg="Preferenze salvate.",this.dispatchEvent(new CustomEvent("saved"))}catch(a){let n=a instanceof Error?a.message:a?.message??String(a);this._error=`Impossibile salvare: ${n}`}finally{this._busy=!1}}_impState(t){if(!this._imp[t.id]){let e=ze(this.hass.states,t.type);this._imp[t.id]={energy:t.energy_entity??"",counter:e.counter,status:e.status,days:"730",price:"",busy:!1,msg:"",err:!1}}return this._imp[t.id]}_setImp(t,e){this._imp={...this._imp,[t]:{...this._imp[t],...e}}}async _import(t){let e=this._impState(t),a=Number(e.days.replace(",",".")),n=e.price.trim()?Number(e.price.replace(",",".")):void 0;if(!Number.isFinite(a)||a<1||a>3650||n!==void 0&&(!Number.isFinite(n)||n<0||n>10)){this._setImp(t.id,{msg:"Controlla i giorni (1-3650) e il prezzo.",err:!0});return}this._setImp(t.id,{busy:!0,msg:"",err:!1});try{let o=await this.hass.callWS({type:"home_hubcasale/elettrodomestici/import_history",entry_id:this.info.entry_id,key:t.id,days:a,...e.energy.trim()?{energy_entity:e.energy.trim()}:{},...e.counter.trim()?{counter_entity:e.counter.trim()}:{},...e.status.trim()?{status_entity:e.status.trim()}:{},...n!==void 0?{price:n}:{}}),l=[`${o.days_written} giorni importati`];o.energy_days&&l.push(`${$(o.kwh,1)} kWh`),(o.cycles||o.baseline)&&l.push(`${$(o.cycles+(o.baseline??0))} cicli (${$(o.baseline??0)} precedenti al recorder, solo nel totale)`),o.runtime_days&&l.push(`funzionamento di ${o.runtime_days} giorni`),o.skipped_days&&l.push(`${o.skipped_days} giorni scartati (valori impossibili del contatore)`),this._setImp(t.id,{busy:!1,msg:`${l.join(" \xB7 ")}.`,err:!1}),this.dispatchEvent(new CustomEvent("saved"))}catch(o){let l=o instanceof Error?o.message:o?.message??String(o);this._setImp(t.id,{busy:!1,msg:`Importazione non riuscita: ${l}`,err:!0})}}_importBox(t){let e=this._impState(t),a=this.info.appliances.some(n=>n.id===t.id);return r`
      <button class="adv" aria-expanded=${this._advanced===`imp-${t.id}`?"true":"false"} @click=${()=>this._advanced=this._advanced===`imp-${t.id}`?"":`imp-${t.id}`}>${this._advanced===`imp-${t.id}`?"\u25BE":"\u25B8"} Importa lo storico del vecchio pacchetto</button>
      ${this._advanced===`imp-${t.id}`?r`<div class="impbox">
            ${a?c:r`<div class="hint">Salva prima le preferenze: l'importazione si fa su un elettrodomestico già salvato.</div>`}
            <label class="f">Contatore di energia della presa (kWh)
              <input class="txt" list=${`dl-ie-${t.id}`} placeholder="sensor.…_energia" .value=${e.energy} @input=${n=>this._setImp(t.id,{energy:n.target.value})} />
              <datalist id=${`dl-ie-${t.id}`}>${Xt(this.hass.states).map(n=>r`<option value=${n.id}>${n.name}</option>`)}</datalist>
              <span class="hint">È quello che usava il vecchio pacchetto: le sue statistiche a lungo termine danno l'energia giorno per giorno, anche di anni fa.</span></label>
            <label class="f">Contatore dei cicli (facoltativo)
              <input class="txt" list=${`dl-ic-${t.id}`} placeholder="counter.cicli_…" .value=${e.counter} @input=${n=>this._setImp(t.id,{counter:n.target.value})} />
              <datalist id=${`dl-ic-${t.id}`}>${ke(this.hass.states).map(n=>r`<option value=${n.id}>${n.name}</option>`)}</datalist>
              <span class="hint">I cicli per giorno si ricostruiscono per quanto il recorder conserva; il resto entra nel totale. Vale anche come punto di partenza della manutenzione.</span></label>
            <label class="f">Sensore di stato on/off (facoltativo)
              <input class="txt" list=${`dl-is-${t.id}`} placeholder="binary_sensor.washing_machine_status" .value=${e.status} @input=${n=>this._setImp(t.id,{status:n.target.value})} />
              <datalist id=${`dl-is-${t.id}`}>${Se(this.hass.states).map(n=>r`<option value=${n.id}>${n.name}</option>`)}</datalist>
              <span class="hint">Per le ore di funzionamento, sempre per quanto conserva il recorder.</span></label>
            <div class="two">
              <label class="f">Quanti giorni indietro<span class="numrow"><input class="num" inputmode="numeric" .value=${e.days} @input=${n=>this._setImp(t.id,{days:n.target.value})} /><span class="u">giorni</span></span></label>
              <label class="f">Prezzo per il costo (€/kWh)<span class="numrow"><input class="num" inputmode="decimal" placeholder=${this._price} .value=${e.price} @input=${n=>this._setImp(t.id,{price:n.target.value})} /></span>
                <span class="hint">Vuoto = il prezzo attuale. Il vecchio pacchetto non salvava il costo: si ricalcola.</span></label>
            </div>
            <div class="hint">I giorni già misurati da questo modulo non vengono toccati. Si può ripetere senza doppioni.</div>
            <button class="btn primary" ?disabled=${!a||e.busy||!e.energy.trim()&&!e.counter.trim()&&!e.status.trim()} @click=${()=>void this._import(t)}>${e.busy?"Importo\u2026":"Importa lo storico"}</button>
            ${e.msg?r`<div class=${e.err?"err":"ok"}>${e.msg}</div>`:c}
          </div>`:c}`}_num(t,e,a,n,o){return r`<label class="f">${a}
      <span class="numrow"><input class="num" inputmode="decimal" .value=${String(t[e])} @change=${l=>{let d=Number(l.target.value.replace(",","."));Number.isFinite(d)&&d>=0?this._patch(t.id,{[e]:d}):l.target.value=String(t[e])}} /><span class="u">${n}</span></span>
      <span class="hint">${o}</span></label>`}_makerBox(t){let e=this.info.makers??[],a=!!t.maker&&!!t.maker_device,n=e.find(o=>o.device_id===t.maker_device);return r`<div class="row"><div class="t"><div class="lab">Usa l'integrazione del costruttore</div>
        <div class="hint">${e.length===0?"Nessun dispositivo Electrolux trovato in Home Assistant (installa e configura l'integrazione Electrolux).":"Stato, fase, programma e tempo rimanente arrivano dall'integrazione Electrolux (solo mentre l'apparecchio \xE8 acceso); consumi e cicli restano quelli della presa."}</div></div>
        <button class=${a?"sw on":"sw"} role="switch" aria-checked=${a?"true":"false"} aria-label="Usa l'integrazione del costruttore" ?disabled=${e.length===0&&!a}
          @click=${()=>a?this._patch(t.id,{maker:null,maker_device:null}):e[0]&&this._patch(t.id,{maker:e[0].maker,maker_device:e[0].device_id})}><span class="knob"></span></button></div>
      ${a?r`<label class="f">Dispositivo
            <select class="txt" @change=${o=>{let l=e.find(d=>d.device_id===o.target.value);l&&this._patch(t.id,{maker:l.maker,maker_device:l.device_id})}}>
              ${e.map(o=>r`<option value=${o.device_id} ?selected=${o.device_id===t.maker_device}>${o.label} · ${o.name}</option>`)}
              ${n?c:r`<option value=${t.maker_device??""} selected>${t.maker_device} (non trovato)</option>`}
            </select></label>`:c}`}_hnum(t,e){let a=t.hum;return r`<label class="f">${e.label}
      <span class="numrow"><input class="num" inputmode="decimal" .value=${String(a[e.key])} @change=${n=>{let o=Number(n.target.value.replace(",","."));Number.isFinite(o)&&o>=0?this._humPatch(t.id,{[e.key]:o}):n.target.value=String(a[e.key])}} /><span class="u">${e.unit}</span></span>
      <span class="hint">${e.hint}</span></label>`}_humEditor(t){let e=t.hum,a=this.hass.states[t.entity],n=t.fan_entity?this.hass.states[t.fan_entity]:void 0,o=this._list.filter(d=>d.id!==t.id).map(d=>d.entity),l=this.info.types[t.type]?.hum;return r`
      <div class="ed">
        <div class="link"><ha-icon icon="mdi:water-percent"></ha-icon>Umidità: <b>${mt(this.hass.states,t.entity)}</b> <code>${t.entity}</code> · ora ${a?`${a.state} ${String(a.attributes.unit_of_measurement??"")}`.trim():"non disponibile"}</div>
        <div class="link"><ha-icon icon="mdi:fan"></ha-icon>Ventilatore: <b>${t.fan_entity?mt(this.hass.states,t.fan_entity):"da scegliere"}</b> <code>${t.fan_entity??""}</code> · ora ${n?n.state:"non disponibile"}</div>
        <label class="f">Nome<input class="txt" .value=${t.name} @change=${d=>this._patch(t.id,{name:d.target.value.trim()||t.name})} /></label>
        <label class="f">Sensore di umidità (%)
          <input class="txt" list=${`dl-hu-${t.id}`} .value=${t.entity} @change=${d=>this._patch(t.id,{entity:d.target.value.trim()})} />
          <datalist id=${`dl-hu-${t.id}`}>${Zt(this.hass.states,o).map(d=>r`<option value=${d.id}>${d.name}</option>`)}</datalist></label>
        <label class="f">Sensore di temperatura (facoltativo)
          <input class="txt" list=${`dl-tp-${t.id}`} placeholder="sensor.…_temperatura" .value=${t.temp_entity??""} @change=${d=>this._patch(t.id,{temp_entity:d.target.value.trim()||null})} />
          <datalist id=${`dl-tp-${t.id}`}>${we(this.hass.states,[t.entity]).map(d=>r`<option value=${d.id}>${d.name}</option>`)}</datalist>
          <span class="hint">Si mostra sulla scheda e nei grafici; non influisce sulla regola dell'umidità.</span></label>
        <label class="f">Ventilatore da comandare
          <input class="txt" list=${`dl-fn-${t.id}`} .value=${t.fan_entity??""} @change=${d=>this._patch(t.id,{fan_entity:d.target.value.trim()||null})} />
          <datalist id=${`dl-fn-${t.id}`}>${te(this.hass.states).map(d=>r`<option value=${d.id}>${d.name}</option>`)}</datalist>
          <span class="hint">L'umidostato accende e spegne questa entità da solo. Se l'hai accesa a mano, si spegne con le stesse regole.</span></label>
        <label class="f">Luce del bagno (facoltativa)
          <input class="txt" list=${`dl-lt-${t.id}`} placeholder="light.… o switch.…" .value=${t.light_entity??""} @change=${d=>this._patch(t.id,{light_entity:d.target.value.trim()||null})} />
          <datalist id=${`dl-lt-${t.id}`}>${xe(this.hass.states,[t.fan_entity??""]).map(d=>r`<option value=${d.id}>${d.name}</option>`)}</datalist>
          <span class="hint">Accendendo questa luce il ventilatore parte anche se l'umidità è bassa. Lascia vuoto per usare solo l'umidità.</span></label>
        <div class="row"><div class="t"><div class="lab">Regolazione automatica</div><div class="hint">Spenta, il ventilatore resta com'è e si comanda solo a mano. Si cambia anche dalla scheda.</div></div>
          <button class=${e.enabled?"sw on":"sw"} role="switch" aria-checked=${e.enabled?"true":"false"} aria-label="Regolazione automatica" @click=${()=>this._humPatch(t.id,{enabled:!e.enabled})}><span class="knob"></span></button></div>
        <div class="two">${[...mi,...t.light_entity?[fi]:[]].map(d=>this._hnum(t,d))}</div>
        ${l?r`<button class="btn" @click=${()=>this._humPatch(t.id,{...l,enabled:e.enabled})}>Ripristina i valori predefiniti</button>`:c}
        <button class="btn del" @click=${()=>this._remove(t.id)}>Togli dall'elenco</button>
      </div>`}_robotEditor(t){let e=this.hass.states[t.entity],a=this._list.filter(n=>n.id!==t.id).map(n=>n.entity);return r`
      <div class="ed">
        <div class="link"><ha-icon icon="mdi:robot-vacuum"></ha-icon>Robot: <b>${mt(this.hass.states,t.entity)}</b> <code>${t.entity}</code> · ora ${e?e.state:"non disponibile"}</div>
        <label class="f">Nome<input class="txt" .value=${t.name} @change=${n=>this._patch(t.id,{name:n.target.value.trim()||t.name})} /></label>
        <label class="f">Entità del robot
          <input class="txt" list=${`dl-rb-${t.id}`} .value=${t.entity} @change=${n=>this._patch(t.id,{entity:n.target.value.trim()})} />
          <datalist id=${`dl-rb-${t.id}`}>${Jt(this.hass.states,a).map(n=>r`<option value=${n.id}>${n.name}</option>`)}</datalist>
          <span class="hint">Comandi, mappa, stanze, consumabili e base si ricavano da sole dall'integrazione del robot (per ora provata con Dreame).</span></label>
        <button class="btn del" @click=${()=>this._remove(t.id)}>Togli dall'elenco</button>
      </div>`}_editor(t){if(this.info.types[t.type]?.robot)return this._robotEditor(t);if(this.info.types[t.type]?.humidistat&&t.hum)return this._humEditor(t);let e=this.info.types[t.type],a=this.hass.states[t.entity],n=this._list.filter(o=>o.id!==t.id).map(o=>o.entity);return r`
      <div class="ed">
        <div class="link"><ha-icon icon="mdi:power-plug"></ha-icon>Presa: <b>${mt(this.hass.states,t.entity)}</b> <code>${t.entity}</code> · ora ${a?`${a.state} ${String(a.attributes.unit_of_measurement??"")}`.trim():"non disponibile"}</div>
        <label class="f">Nome<input class="txt" .value=${t.name} @change=${o=>this._patch(t.id,{name:o.target.value.trim()||t.name})} /></label>
        <label class="f">Sensore di potenza della presa (W)
          <input class="txt" list=${`dl-pw-${t.id}`} .value=${t.entity} @change=${o=>this._patch(t.id,{entity:o.target.value.trim()})} />
          <datalist id=${`dl-pw-${t.id}`}>${Qt(this.hass.states,n).map(o=>r`<option value=${o.id}>${o.name}</option>`)}</datalist></label>
        <label class="f">Contatore di energia della presa (facoltativo)
          <input class="txt" list=${`dl-en-${t.id}`} placeholder="sensor.…_energia" .value=${t.energy_entity??""} @change=${o=>this._patch(t.id,{energy_entity:o.target.value.trim()||null})} />
          <datalist id=${`dl-en-${t.id}`}>${Xt(this.hass.states).map(o=>r`<option value=${o.id}>${o.name}</option>`)}</datalist>
          <span class="hint">Se manca, l'energia si ricava dalla potenza. Con il contatore della presa è più precisa.</span></label>

        ${this._makerBox(t)}

        <div class="f">Dispositivi collegati (facoltativi)
          <div class="chips">
            ${t.extras.map(o=>r`<span class="tag"><span>${o.label||mt(this.hass.states,o.entity)}</span><button aria-label=${`Togli ${o.entity}`} @click=${()=>this._patch(t.id,{extras:t.extras.filter(l=>l.entity!==o.entity)})}>✕</button></span>`)}
            ${t.extras.length===0?r`<span class="hint">Nessuno</span>`:c}
          </div>
          <div class="addrow">
            <input class="txt" list=${`dl-ex-${t.id}`} placeholder="sensor.programma_asciugatrice" .value=${this._extra} @input=${o=>this._extra=o.target.value} />
            <datalist id=${`dl-ex-${t.id}`}>${$e(this.hass.states,t.extras.map(o=>o.entity)).map(o=>r`<option value=${o.id}>${o.name}</option>`)}</datalist>
            <button class="btn" ?disabled=${!this._extra.trim()} @click=${()=>{let o=this._extra.trim();/^[a-z_]+\.[a-z0-9_]+$/.test(o)&&!t.extras.some(l=>l.entity===o)&&this._patch(t.id,{extras:[...t.extras,{entity:o,label:""}]}),this._extra=""}}>Aggiungi</button>
          </div>
          <span class="hint">Per esempio programma, tempo rimanente o stato dell'integrazione del costruttore: si vedono sulla scheda e nelle statistiche.</span>
        </div>

        ${e.has_finished?r`<div class="row"><div class="t"><div class="lab">Avvisa a fine ciclo</div><div class="hint">Manda la notifica ai servizi scelti qui sotto e genera l'evento <code>elettrodomestici_ciclo_terminato</code>.</div></div>
              <button class=${t.notify?"sw on":"sw"} role="switch" aria-checked=${t.notify?"true":"false"} aria-label="Avvisa a fine ciclo" @click=${()=>this._patch(t.id,{notify:!t.notify})}><span class="knob"></span></button></div>`:r`<div class="row"><div class="t"><div class="lab">Avvisa se resta acceso a lungo</div><div class="hint">Notifica e evento <code>elettrodomestici_avviso</code>.</div></div>
              <button class=${t.notify?"sw on":"sw"} role="switch" aria-checked=${t.notify?"true":"false"} aria-label="Avvisa se resta acceso" @click=${()=>this._patch(t.id,{notify:!t.notify})}><span class="knob"></span></button></div>`}
        <div class="two">
          ${this._num(t,"alert_minutes","Avviso se in funzione da pi\xF9 di","min","0 = nessun avviso.")}
          ${e.maint_label&&e.has_finished?this._num(t,"maint_cycles","Manutenzione ogni","cicli",`${e.maint_label}. 0 = non seguirla.`):c}
        </div>

        <button class="adv" aria-expanded=${this._advanced===t.id?"true":"false"} @click=${()=>this._advanced=this._advanced===t.id?"":t.id}>${this._advanced===t.id?"\u25BE":"\u25B8"} Soglie e tempi (avanzate)</button>
        ${this._advanced===t.id?r`<div class="two">${gi.filter(o=>o.key!=="heat_w"||e.phases.length>1).map(o=>this._num(t,o.key,o.label,o.unit,o.hint))}</div>
              <button class="btn" @click=${()=>this._reset(t)}>Ripristina i valori predefiniti</button>`:c}
        ${this._importBox(t)}
        <button class="btn del" @click=${()=>this._remove(t.id)}>Togli dall'elenco</button>
      </div>`}render(){if(!this.info)return c;let t=Yt(this._list),e=Te(this.hass.services).filter(o=>!this._notify.includes(o)),a=this._list.map(o=>o.entity),n=this._addType?this.info.types[this._addType]:null;return r`
          <div class="body">
            <div class="sec first">Elettrodomestici</div>
            ${this._list.length===0?r`<div class="empty">Nessun elettrodomestico: aggiungine uno qui sotto.</div>`:c}
            ${this._list.map(o=>r`
                <div class="item">
                  <button class="head2" aria-expanded=${this._open===o.id?"true":"false"} @click=${()=>this._open=this._open===o.id?"":o.id}>
                    <ha-icon icon=${Ft[o.type]}></ha-icon>
                    <span class="nm">${o.name}<span class="eid">${o.entity}</span></span>
                    <span class="meta">${pt[o.type]}</span>
                    <span class="chev">${this._open===o.id?"\u25BE":"\u25B8"}</span>
                  </button>
                  ${this._open===o.id?this._editor(o):c}
                </div>`)}

            <div class="sec">Aggiungi un elettrodomestico</div>
            <div class="types">
              ${he.map(o=>r`<button class=${this._addType===o?"type on":"type"} aria-pressed=${this._addType===o?"true":"false"} @click=${()=>this._addType=this._addType===o?"":o}><ha-icon icon=${Ft[o]}></ha-icon>${pt[o]}</button>`)}
            </div>
            ${n?r`<div class="addbox">
                  ${n.humidistat?r`<label class="f">Sensore di umidità (%)
                        <input class="txt" list="dl-add" placeholder="sensor.…_umidita" .value=${this._addEntity} @input=${o=>this._addEntity=o.target.value} />
                        <datalist id="dl-add">${Zt(this.hass.states,a).map(o=>r`<option value=${o.id}>${o.name}</option>`)}</datalist></label>
                      <label class="f">Ventilatore da comandare
                        <input class="txt" list="dl-add-fan" placeholder="switch.…" .value=${this._addFan} @input=${o=>this._addFan=o.target.value} />
                        <datalist id="dl-add-fan">${te(this.hass.states).map(o=>r`<option value=${o.id}>${o.name}</option>`)}</datalist></label>`:n.robot?r`<label class="f">Robot (entità vacuum)
                        <input class="txt" list="dl-add" placeholder="vacuum.…" .value=${this._addEntity} @input=${o=>this._addEntity=o.target.value} />
                        <datalist id="dl-add">${Jt(this.hass.states,a).map(o=>r`<option value=${o.id}>${o.name}</option>`)}</datalist></label>`:r`<label class="f">Sensore di potenza della presa (W)
                        <input class="txt" list="dl-add" placeholder="sensor.presa_…_potenza" .value=${this._addEntity} @input=${o=>this._addEntity=o.target.value} />
                        <datalist id="dl-add">${Qt(this.hass.states,a).map(o=>r`<option value=${o.id}>${o.name}</option>`)}</datalist></label>`}
                  <label class="f">Nome (facoltativo)<input class="txt" placeholder=${n.label} .value=${this._addName} @input=${o=>this._addName=o.target.value} /></label>
                  ${n.humidistat?r`<div class="hint">Accende il ventilatore quando l'umidità resta sopra ${n.hum?.on_above} % per ${n.hum?.on_delay} min e lo spegne sotto ${n.hum?.off_below} % per ${n.hum?.off_delay} min (massimo ${n.hum?.max_on} min). Tutte le soglie si cambiano dopo.</div>`:n.robot?r`<div class="hint">Sulla scheda compare con stato, batteria e comandi rapidi; toccandolo si apre la gestione completa (stanze, impostazioni, base, consumabili).</div>`:r`<div class="hint">Parte oltre ${n.start_w} W${n.phases.length>1?`, fasi: ${n.phases.join(" \u2192 ")}`:""}${n.has_finished?`, finisce dopo ${L(n.end_delay)} sotto ${n.stop_w} W`:""}. Le soglie si possono cambiare dopo.</div>`}
                  <button class="btn primary" ?disabled=${!this._addEntity.trim()||!!n.humidistat&&!this._addFan.trim()} @click=${()=>this._add()}>Aggiungi ${n.label.toLowerCase()}</button>
                </div>`:c}

            <div class="sec">Costo dell'energia</div>
            <label class="f">Prezzo (€/kWh)
              <input class="num wide" inputmode="decimal" .value=${this._price} @input=${o=>this._price=o.target.value} /></label>
            <label class="f">Oppure un sensore con il prezzo attuale (facoltativo)
              <input class="txt" list="dl-price" placeholder="sensor.prezzo_energia" .value=${this._priceEntity} @input=${o=>this._priceEntity=o.target.value} />
              <datalist id="dl-price">${Me(this.hass.states).map(o=>r`<option value=${o.id}>${o.name}</option>`)}</datalist>
              <span class="hint">Se c'è e ha un valore, vale al posto del prezzo fisso.</span></label>

            <div class="sec">Notifiche</div>
            <div class="chips">
              ${this._notify.map(o=>r`<span class="tag"><span>${o}</span><button aria-label=${`Togli ${o}`} @click=${()=>this._notify=this._notify.filter(l=>l!==o)}>✕</button></span>`)}
              ${this._notify.length===0?r`<span class="hint">Nessun servizio: si genera solo l'evento nel bus di Home Assistant.</span>`:c}
            </div>
            <div class="addrow">
              <input class="txt" list="dl-svc" placeholder="notify.mobile_app_telefono" .value=${this._svc} @input=${o=>this._svc=o.target.value} />
              <datalist id="dl-svc">${e.map(o=>r`<option value=${o}></option>`)}</datalist>
              <button class="btn" ?disabled=${!/^notify\.[a-z0-9_]+$/.test(this._svc.trim())} @click=${()=>{let o=this._svc.trim();this._notify.includes(o)||(this._notify=[...this._notify,o]),this._svc=""}}>Aggiungi</button>
            </div>

            ${t?r`<div class="err">${t}</div>`:c}
            ${this._error?r`<div class="err">${this._error}</div>`:c}
            ${this._okMsg?r`<div class="ok">${this._okMsg}</div>`:c}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._init()}>Annulla le modifiche</button>
            <button class="btn primary" ?disabled=${this._busy||!!t} @click=${()=>void this._save()}>Salva preferenze</button>
          </div>`}};E.styles=[D,C`
      :host { position: static; inset: auto; z-index: auto; display: block; }
      .body { overflow: visible; padding: 0; }
      .foot { position: sticky; bottom: 0; background: var(--card-background-color, #fff); padding: 10px 0; margin-top: 12px; }
      .sec.first { margin-top: 4px; }
      .sec { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 16px 0 6px; }
      .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0; }
      .t { flex: 1; min-width: 0; } .lab { font-size: 0.95rem; }
      .hint { font-size: 0.78rem; color: var(--secondary-text-color, #727272); margin-top: 2px; line-height: 1.3; }
      .hint code, .lab code { font-size: 0.74rem; }
      .sw { flex: none; width: 52px; height: 30px; border-radius: 15px; border: 0; background: var(--disabled-color, #bdbdbd); position: relative; cursor: pointer; transition: background 0.2s; }
      .sw.on { background: var(--primary-color, #03a9f4); }
      .sw .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
      .sw.on .knob { transform: translateX(22px); }
      .item { border: 1px solid var(--divider-color, #ddd); border-radius: 12px; margin-bottom: 8px; overflow: hidden; }
      .head2 { width: 100%; display: flex; align-items: center; gap: 10px; padding: 12px 14px; min-height: 48px; background: transparent; border: 0; color: inherit; cursor: pointer; text-align: left; font-size: 0.95rem; }
      .nm { flex: 1; font-weight: 500; display: flex; flex-direction: column; min-width: 0; }
      .eid { font-weight: 400; font-size: 0.75rem; color: var(--secondary-text-color, #727272); overflow: hidden; text-overflow: ellipsis; }
      .meta, .chev { color: var(--secondary-text-color, #727272); font-size: 0.85rem; }
      .link { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 12px; padding: 10px 12px; border-radius: 10px; background: var(--secondary-background-color, #f2f2f2); font-size: 0.85rem; }
      .link code { font-size: 0.78rem; color: var(--secondary-text-color, #727272); }
      .ed { padding: 4px 14px 14px; border-top: 1px solid var(--divider-color, #eee); }
      .f { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; font-size: 0.85rem; color: var(--secondary-text-color, #727272); }
      .two { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0 14px; }
      .txt { box-sizing: border-box; width: 100%; padding: 11px 12px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); font-size: 0.95rem; min-height: 44px; }
      .numrow { display: flex; align-items: center; gap: 8px; }
      .num { width: 96px; text-align: center; padding: 11px 6px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); font-size: 1rem; min-height: 44px; box-sizing: border-box; }
      .num.wide { width: 140px; }
      .u { color: var(--secondary-text-color, #727272); }
      .chips { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
      .tag { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 6px 0 12px; border-radius: 18px; background: var(--secondary-background-color, #eee); color: var(--primary-text-color, #212121); font-size: 0.85rem; }
      .tag button { border: 0; background: transparent; color: inherit; width: 30px; height: 30px; border-radius: 15px; cursor: pointer; }
      .addrow { display: flex; gap: 8px; } .addrow .txt { flex: 1; }
      .adv { margin-top: 12px; border: 0; background: transparent; color: var(--primary-color, #03a9f4); font-size: 0.9rem; cursor: pointer; padding: 10px 0; min-height: 44px; text-align: left; }
      .del { margin-top: 14px; color: #b91c1c; }
      .types { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
      .type { display: flex; align-items: center; gap: 8px; min-height: 52px; padding: 0 14px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; font-size: 0.92rem; cursor: pointer; }
      .type.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .impbox { padding: 0 12px 12px; border-radius: 12px; background: var(--secondary-background-color, #f2f2f2); margin-bottom: 6px; }
      .impbox .btn { margin-top: 12px; min-height: 44px; }
      .addbox { margin-top: 10px; padding: 4px 14px 14px; border-radius: 12px; background: var(--secondary-background-color, #f2f2f2); }
      .addbox .btn { margin-top: 12px; min-height: 44px; }
      ha-icon { --mdc-icon-size: 22px; }
    `],u([z({attribute:!1})],E.prototype,"hass",2),u([z({attribute:!1})],E.prototype,"info",2),u([g()],E.prototype,"_list",2),u([g()],E.prototype,"_price",2),u([g()],E.prototype,"_priceEntity",2),u([g()],E.prototype,"_notify",2),u([g()],E.prototype,"_open",2),u([g()],E.prototype,"_addType",2),u([g()],E.prototype,"_addEntity",2),u([g()],E.prototype,"_addFan",2),u([g()],E.prototype,"_addName",2),u([g()],E.prototype,"_extra",2),u([g()],E.prototype,"_svc",2),u([g()],E.prototype,"_advanced",2),u([g()],E.prototype,"_imp",2),u([g()],E.prototype,"_busy",2),u([g()],E.prototype,"_error",2),u([g()],E.prototype,"_okMsg",2);customElements.get("elettro-prefs-panel")||customElements.define("elettro-prefs-panel",E);var Q=class Q extends N{constructor(){super(...arguments);this._config={type:"custom:elettrodomestici-card"};this._info=null;this._error="";this._loading=!1;this._reloaded=async()=>{this._info=null,await this._load()}}setConfig(t){this._config={...t}}updated(){this.hass&&!this._info&&!this._loading&&this._load()}async _load(){this._loading=!0;try{let t={type:"home_hubcasale/elettrodomestici/info"};this._config.entry_id&&(t.entry_id=this._config.entry_id),this._info=await this.hass.callWS(t),this._error=""}catch(t){let e=t instanceof Error?t.message:t?.message??String(t);this._error=`Modulo Elettrodomestici di Home Hubcasale spento o non caricato (${e}).`}finally{this._loading=!1}}_emit(t){this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}_onForm(t){t.stopPropagation(),this._emit(Le(this._config,t.detail.value))}_items(){let t=this._info;return t?[...t.appliances,...t.robots??[],...t.humidistats??[]].map(e=>({value:e.key,label:e.name})):[]}_schema(){let t=[{name:"title",selector:{text:{}}},{name:"header",selector:{boolean:{}}},{name:"columns",selector:{number:{min:0,max:8,step:1,mode:"box"}}},{name:"color",selector:{ui_color:{include_none:!0}}}],e=this._items();return e.length>0&&t.push({name:"appliances",selector:{select:{multiple:!0,mode:"list",options:e}}}),t}static _label(t){return{title:"Titolo",header:"Mostra titolo e riepilogo",columns:"Colonne (0 = automatico)",color:"Colore della scheda",appliances:"Elettrodomestici da mostrare (nessuno = tutti)"}[t.name]??t.name}static _help(t){return{header:"Disattivalo per inserire la scheda dentro un'altra senza intestazione.",columns:"Numero massimo di colonne: si riduce da solo se la scheda \xE8 stretta (vista a sezioni o piccola).",color:"Tinge lo sfondo e il bordo della scheda, come un blocco colorato della plancia; le tessere restano come sono. Nessuno lascia l'aspetto del tema.",appliances:"Per mostrare solo alcuni elettrodomestici in questa scheda; le dimensioni si regolano dalla scheda \xABLayout\xBB di Home Assistant."}[t.name]??""}render(){if(!this.hass)return c;let t={title:this._config.title??"",header:this._config.header!==!1,columns:this._config.columns??0,color:this._config.color??"",appliances:this._config.appliances??[]};return r`
      <div class="wrap">
        <ha-form .hass=${this.hass} .data=${t} .schema=${this._schema()} .computeLabel=${Q._label} .computeHelper=${Q._help} @value-changed=${e=>this._onForm(e)}></ha-form>
        <div class="sec">Elettrodomestici e preferenze</div>
        <div class="hint">Elenco, sensori, soglie, prezzo dell'energia e notifiche. Sono salvate nell'integrazione (valgono per tutte le schede) e hanno il loro pulsante di salvataggio.</div>
        ${this._error?r`<div class="errbox">${this._error}</div>`:c}
        ${this._info?r`<elettro-prefs-panel .hass=${this.hass} .info=${this._info} @saved=${()=>void this._reloaded()}></elettro-prefs-panel>`:this._error?c:r`<div class="hint">Carico…</div>`}
      </div>`}};Q.styles=C`
    :host { display: block; }
    .wrap { display: flex; flex-direction: column; gap: 4px; color: var(--primary-text-color, #212121); }
    .sec { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 18px 0 2px; }
    .hint { font-size: 0.82rem; color: var(--secondary-text-color, #727272); margin-bottom: 8px; line-height: 1.35; }
    .errbox { margin: 6px 0; padding: 10px; border-radius: 10px; background: rgba(220, 38, 38, 0.1); color: #b91c1c; font-size: 0.88rem; }
  `,u([z({attribute:!1})],Q.prototype,"hass",2),u([g()],Q.prototype,"_config",2),u([g()],Q.prototype,"_info",2),u([g()],Q.prototype,"_error",2);var ne=Q;customElements.get("elettrodomestici-card-editor")||customElements.define("elettrodomestici-card-editor",ne);var zt=[{key:"oggi",label:"Oggi"},{key:"ieri",label:"Ieri"},{key:"settimana",label:"Settimana"},{key:"mese",label:"Mese"},{key:"anno",label:"Anno"},{key:"totale",label:"Totale"}],U=class extends N{constructor(){super(...arguments);this.openKey="";this._stats=null;this._error="";this._now=Date.now();this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._tick=window.setInterval(()=>this._now=Date.now(),1e3),this._poll=window.setInterval(()=>void this._load(),6e4),this._load()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._tick&&window.clearInterval(this._tick),this._poll&&window.clearInterval(this._poll)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_go(t){this.dispatchEvent(new CustomEvent("open-dialog",{detail:{tag:t,key:this.openKey}})),this._close()}get _app(){return this.info.appliances.find(t=>t.key===this.openKey)}async _load(){try{let t=await this.hass.callWS({type:"home_hubcasale/elettrodomestici/stats",entry_id:this.info.entry_id,key:this.openKey});this._stats=t[this.openKey]??null,this._error=""}catch(t){this._error=`Impossibile leggere le statistiche: ${t instanceof Error?t.message:t?.message??String(t)}`}}async _maintDone(){await this.hass.callWS({type:"home_hubcasale/elettrodomestici/action",entry_id:this.info.entry_id,key:this.openKey,action:"reset_maintenance"}),await this._load()}render(){let t=this._app;if(!t)return c;let e=Lt(t,this.hass.states,this.info.types,this._now),a=this.info.types[t.type],n=this._stats,o=!a?.has_finished&&t.type==="frigorifero";return r`
      <div class="backdrop" @click=${l=>l.target===l.currentTarget&&this._close()}>
        <div class="panel wide" role="dialog" aria-modal="true" aria-label=${`Statistiche ${t.name}`}>
          <div class="head">
            <div class="title">${t.name}${t.name!==pt[t.type]?r` <span class="sub">${pt[t.type]}</span>`:c}</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="now ${e.tone}">
              <span class="img">${J(Z(t.type,e.state))}</span>
              <div class="nowtxt">
                <div class="st">${ut[e.state]}${e.state==="in_funzione"?r` · <b>${e.phase}</b>`:e.state==="terminato"?r` · <b>${e.phase}</b>`:c}</div>
                <div class="big">${et(e.power)}</div>
                ${e.state==="in_funzione"&&e.cycleKwh!==null?r`<div class="line">Questo ciclo: <b>${P(e.cycleKwh)}</b> · ${q(e.cycleEur)}${e.remainingText?r` · ${e.remainingText}`:c}</div>`:c}
                ${e.state==="in_funzione"&&t.inizio?r`<div class="line">Partita alle ${jt(t.inizio)}</div>`:c}
                ${e.state==="terminato"?r`<div class="line">Finita alle ${jt(t.fine)}.</div>`:c}
              </div>
            </div>

            ${e.extras.length?r`<div class="sec">Collegato al dispositivo</div><div class="kv">${e.extras.map(l=>r`<span>${l.label}</span><b>${l.value}</b>`)}</div>`:c}

            <div class="sec">Consumi</div>
            ${n?r`<div class="tblwrap"><table>
                  <thead><tr><th></th>${zt.map(l=>r`<th>${l.label}</th>`)}</tr></thead>
                  <tbody>
                    <tr><th>Energia</th>${zt.map(l=>r`<td>${P(n.periods[l.key].kwh)}</td>`)}</tr>
                    <tr><th>Costo</th>${zt.map(l=>r`<td>${q(n.periods[l.key].eur)}</td>`)}</tr>
                    <tr><th>${o?"Avvii compressore":"Cicli"}</th>${zt.map(l=>r`<td>${$(n.periods[l.key].cycles)}</td>`)}</tr>
                    <tr><th>Funzionamento</th>${zt.map(l=>r`<td>${qt(n.periods[l.key].sec)}</td>`)}</tr>
                  </tbody></table></div>
                <div class="hint">Costo calcolato a ${$(n.price_kwh,3)} €/kWh. L'energia comprende anche i consumi a riposo.</div>`:this._error?c:r`<div class="muted">Carico…</div>`}

            ${n?.summary?r`<div class="sec">${o?"Compressore":"Ciclo medio"} <span class="sub">(ultimi ${n.summary.count})</span></div>
                <div class="kv">
                  <span>Durata media</span><b>${L(n.summary.avg_seconds)}</b>
                  <span>Più corto / più lungo</span><b>${L(n.summary.min_seconds)} / ${L(n.summary.max_seconds)}</b>
                  <span>Energia media</span><b>${P(n.summary.avg_kwh)} · ${q(n.summary.avg_eur)}</b>
                  <span>Energia massima</span><b>${P(n.summary.max_kwh)}</b>
                </div>`:c}

            ${a&&t.maint_cycles>0&&n?r`<div class="sec">Manutenzione</div>
                <div class="maint ${n.maintenance.due?"due":""}">
                  <div class="mrow"><span>${a.maint_label}</span><b>${n.maintenance.count} / ${n.maintenance.threshold} cicli</b></div>
                  <div class="bar"><i style="width:${n.maintenance.pct??0}%"></i></div>
                  <button class="btn" @click=${()=>void this._maintDone()}><ha-icon icon="mdi:check"></ha-icon>Manutenzione fatta</button>
                </div>`:c}

            ${n&&n.cycles.length?r`<div class="sec">Ultimi cicli</div>
                <div class="tblwrap"><table class="cyc">
                  <thead><tr><th>Quando</th><th>Durata</th><th>Energia</th><th>Costo</th><th>Picco</th></tr></thead>
                  <tbody>${n.cycles.slice(0,15).map(l=>r`<tr><td>${ht(Date.parse(l.s))}</td><td>${L((Date.parse(l.e)-Date.parse(l.s))/1e3)}</td><td>${P(l.kwh)}</td><td>${q(l.eur)}</td><td>${et(l.pk)}</td></tr>`)}</tbody>
                </table></div>`:n?r`<div class="sec">Ultimi cicli</div><div class="muted">Nessun ciclo registrato.</div>`:c}

            <div class="sec">Come lo riconosco</div>
            <div class="kv small">
              <span>Presa (potenza)</span><b>${t.entity}</b>
              ${t.energy_entity?r`<span>Presa (energia)</span><b>${t.energy_entity}</b>`:c}
              <span>Parte sopra</span><b>${et(t.start_w)} per ${t.start_delay} s</b>
              <span>Finisce sotto</span><b>${et(t.stop_w)} per ${L(t.end_delay)}</b>
              ${a?.phases.length&&a.phases.length>1?r`<span>Fasi</span><b>${a.phases.join(" \u2192 ")}</b>`:c}
              <span>Cicli più brevi di</span><b>${L(t.min_cycle)} non contano</b>
            </div>
            ${this._error?r`<div class="err">${this._error}</div>`:c}
          </div>
          <div class="foot">
            <button class="btn primary" @click=${()=>this._go("elettro-charts-dialog")}><ha-icon icon="mdi:chart-line"></ha-icon>Grafici</button>
          </div>
        </div>
      </div>`}};U.styles=[D,C`
      .sub { font-weight: 400; font-size: 0.85rem; color: var(--secondary-text-color, #727272); }
      .now { display: flex; gap: 14px; align-items: center; padding: 10px 12px; border-radius: 14px; background: var(--secondary-background-color, #f2f2f2); border: 1px solid transparent; }
      .now.run { border-color: rgba(245, 158, 11, 0.7); background: rgba(245, 158, 11, 0.1); }
      .now.done { border-color: rgba(22, 163, 74, 0.7); background: rgba(22, 163, 74, 0.1); }
      .img { flex: none; width: 84px; height: 98px; } .img svg { width: 100%; height: 100%; display: block; }
      .nowtxt { flex: 1; min-width: 0; }
      .st { font-size: 0.95rem; }
      .big { font-size: 2rem; font-weight: 600; font-variant-numeric: tabular-nums; line-height: 1.2; }
      .line { font-size: 0.88rem; color: var(--secondary-text-color, #727272); margin-top: 2px; } .line b { color: var(--primary-text-color, #212121); }
      .sec { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 18px 0 6px; }
      .kv { display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; font-size: 0.92rem; }
      .kv span { color: var(--secondary-text-color, #727272); } .kv b { font-weight: 500; text-align: right; word-break: break-word; }
      .kv.small { font-size: 0.8rem; }
      .tblwrap { overflow-x: auto; }
      table { border-collapse: collapse; width: 100%; font-size: 0.85rem; font-variant-numeric: tabular-nums; }
      th, td { padding: 7px 8px; text-align: right; white-space: nowrap; border-bottom: 1px solid var(--divider-color, #e6e6e6); }
      thead th { color: var(--secondary-text-color, #727272); font-weight: 500; }
      tbody th { text-align: left; font-weight: 500; position: sticky; left: 0; background: var(--card-background-color, #fff); }
      table.cyc td:first-child, table.cyc th:first-child { text-align: left; }
      .hint { font-size: 0.78rem; color: var(--secondary-text-color, #727272); margin-top: 6px; }
      .muted { color: var(--secondary-text-color, #727272); font-size: 0.88rem; }
      .maint { padding: 10px 12px; border-radius: 12px; background: var(--secondary-background-color, #f2f2f2); }
      .maint.due { background: rgba(245, 158, 11, 0.18); }
      .mrow { display: flex; justify-content: space-between; gap: 10px; font-size: 0.9rem; }
      .bar { height: 8px; border-radius: 4px; background: rgba(127, 127, 127, 0.25); margin: 8px 0 10px; overflow: hidden; }
      .bar i { display: block; height: 100%; background: #f59e0b; }
      .btn { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; }
      ha-icon { --mdc-icon-size: 18px; }
    `],u([z({attribute:!1})],U.prototype,"hass",2),u([z({attribute:!1})],U.prototype,"info",2),u([z()],U.prototype,"openKey",2),u([g()],U.prototype,"_stats",2),u([g()],U.prototype,"_error",2),u([g()],U.prototype,"_now",2);customElements.get("elettro-stats-dialog")||customElements.define("elettro-stats-dialog",U);var se=[{id:"6h",label:"6 ore",ms:6*36e5},{id:"24h",label:"24 ore",ms:24*36e5},{id:"3d",label:"3 giorni",ms:3*864e5},{id:"7d",label:"7 giorni",ms:7*864e5}],bi=[{id:7,label:"7 giorni"},{id:30,label:"30 giorni"},{id:90,label:"90 giorni"}],B=220,G=10,H=44,Pe=22,Ht=12,I=class extends N{constructor(){super(...arguments);this.openKey="";this._tab="potenza";this._range="24h";this._days=30;this._metric="kwh";this._loading=!1;this._error="";this._w=640;this._hover=null;this._values=[];this._segs=[];this._stats=null;this._t0=0;this._t1=0;this._n=240;this._raw=[];this._rawStates=[];this._wrapEl=null;this._seq=0;this._onKey=t=>{t.key==="Escape"&&this._close()}}get _app(){return this.info.appliances.find(t=>t.key===this.openKey)}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._timer=window.setInterval(()=>void this._load(),6e4),this._load()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._ro?.disconnect(),this._timer&&window.clearInterval(this._timer)}updated(){let t=this.renderRoot.querySelector(".chartwrap");t&&t!==this._wrapEl&&(this._ro?.disconnect(),this._wrapEl=t,this._ro=new ResizeObserver(e=>{let a=Math.floor(e[0]?.contentRect.width??640);a>100&&Math.abs(a-this._w)>2&&(this._w=a,this._recompute())}),this._ro.observe(t))}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_go(t){this.dispatchEvent(new CustomEvent("open-dialog",{detail:{tag:t,key:this.openKey}})),this._close()}async _history(t,e,a){return this.hass.callWS({type:"history/history_during_period",start_time:new Date(e).toISOString(),end_time:new Date(a).toISOString(),entity_ids:t,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0})}async _load(){let t=this._app;if(!this.hass||!t)return;let e=++this._seq;this._loading=!0;try{if(this._tab==="consumi"){let a=await this.hass.callWS({type:"home_hubcasale/elettrodomestici/stats",entry_id:this.info.entry_id,key:t.key});if(e!==this._seq)return;this._stats=a[t.key]??null}else{let a=se.find(p=>p.id===this._range)??se[1],n=Date.now(),o=n-a.ms,l=t.entities.stato,d=await this._history(l?[t.entity,l]:[t.entity],o,n);if(e!==this._seq)return;this._t0=o,this._t1=n,this._raw=yt(d[t.entity]),this._rawStates=l?d[l]??[]:[],this._recompute()}this._error=""}catch(a){e===this._seq&&(this._error=`Impossibile leggere i dati: ${a instanceof Error?a.message:a?.message??String(a)}`)}finally{e===this._seq&&(this._loading=!1)}}_recompute(){this._t1&&(this._n=Math.max(60,Math.min(480,Math.floor((this._w-H-8)/2))),this._values=wt(this._raw,this._t0,this._t1,this._n,30*6e4),this._segs=$t(this._rawStates,this._t0,this._t1))}_setTab(t){this._tab=t,this._hover=null,this._load()}_setRange(t){this._range=t,this._hover=null,this._load()}_move(t,e,a,n){let o=t.currentTarget.getBoundingClientRect(),l=Math.round((t.clientX-o.left-a)/n*(e-1));this._hover=l>=0&&l<e?l:null}_moveBar(t,e,a,n){let o=t.currentTarget.getBoundingClientRect(),l=Math.floor((t.clientX-o.left-a)/n*e);this._hover=l>=0&&l<e?l:null}_power(t){let e=this._values.filter(m=>m!==null),a=Bt(this.hass.states[t.entity]),n=Math.max(t.start_w*1.5,...e.length?e:[0],a??0),o=ft(0,n,5),l=this._w,d=l-H-8,p=G+B+Ht+Pe+6,h=m=>H+(this._n<=1?0:m/(this._n-1)*d),f=m=>G+B-(m-o.min)/(o.max-o.min||1)*B,x=m=>H+(m-this._t0)/(this._t1-this._t0||1)*d,v=[{v:t.start_w,c:tt.in_funzione,l:"avvio"},...t.stop_w!==t.start_w?[{v:t.stop_w,c:tt.spento,l:"fine"}]:[],...t.heat_w<o.max?[{v:t.heat_w,c:"#ef4444",l:"riscaldamento"}]:[]],w=this._hover,k=w!==null&&this._n>1?this._t0+w/(this._n-1)*(this._t1-this._t0):null,y=w!==null?this._values[w]:null,M=k!==null?xt(this._segs,k):null;return r`
      <div class="ranges">
        ${se.map(m=>r`<button class=${m.id===this._range?"chip on":"chip"} @click=${()=>this._setRange(m.id)}>${m.label}</button>`)}
        ${this._loading?r`<span class="load">aggiorno…</span>`:c}
      </div>
      <div class="chartwrap">
        <div class="tip">
          ${k!==null?r`<b>${ht(k)}</b> · ${y!==null?`${$(y,0)} W`:"nessun dato"}${M?r` · <span style="color:${tt[M]==="transparent"?"inherit":tt[M]}">${ut[M]}</span>`:c}`:r`<span class="muted">Tocca il grafico per leggere i valori</span>`}
        </div>
        <svg width=${l} height=${p} viewBox="0 0 ${l} ${p}" @pointermove=${m=>this._move(m,this._n,H,d)} @pointerdown=${m=>this._move(m,this._n,H,d)} @pointerleave=${()=>this._hover=null}>
          ${o.ticks.map(m=>A`
            <line x1=${H} x2=${l-8} y1=${f(m)} y2=${f(m)} stroke="var(--divider-color,#ddd)" stroke-width="1" />
            <text x=${H-6} y=${f(m)+4} text-anchor="end" class="ax">${$(m)}</text>`)}
          ${v.map((m,_)=>A`<line x1=${H} x2=${l-8} y1=${f(m.v)} y2=${f(m.v)} stroke=${m.c} stroke-width="1.2" stroke-dasharray="5 4" opacity="0.9" />
            ${_===0||Math.abs(f(v[_-1].v)-f(m.v))>=13?A`<text x=${l-10} y=${f(m.v)-3} text-anchor="end" class="th" fill=${m.c}>${m.l} ${$(m.v,m.v%1?1:0)} W${_<v.length-1&&Math.abs(f(v[_+1].v)-f(m.v))<13?` \xB7 ${v[_+1].l} ${$(v[_+1].v,v[_+1].v%1?1:0)} W`:""}</text>`:c}`)}
          <path d=${St(this._values,h,f)} fill="none" stroke="var(--primary-color,#03a9f4)" stroke-width="1.8" stroke-linejoin="round" />
          ${w!==null&&y!==null?A`<line x1=${h(w)} x2=${h(w)} y1=${G} y2=${G+B} stroke="var(--secondary-text-color,#888)" stroke-width="1" /><circle cx=${h(w)} cy=${f(y)} r="4" fill="var(--primary-color,#03a9f4)" />`:c}
          ${this._segs.map(m=>A`<rect x=${x(m.from)} y=${G+B+4} width=${Math.max(1,x(m.to)-x(m.from))} height=${Ht} fill=${tt[m.state]==="transparent"?"#9aa1ad":tt[m.state]} opacity=${m.state==="non_disponibile"?.35:.9} />`)}
          ${kt(this._t0,this._t1).map(m=>A`
            <line x1=${x(m.t)} x2=${x(m.t)} y1=${G+B+Ht+4} y2=${G+B+Ht+8} stroke="var(--secondary-text-color,#888)" />
            <text x=${x(m.t)} y=${p-4} text-anchor="middle" class=${m.major?"ax maj":"ax"}>${m.label}</text>`)}
        </svg>
        <div class="legend">
          ${["spento","in_funzione","terminato"].map(m=>r`<span><i style="background:${tt[m]}"></i>${ut[m]}</span>`)}
        </div>
      </div>
      ${!this._loading&&!this._error&&this._values.every(m=>m===null)?r`<div class="empty">Nessun dato di potenza nel periodo.</div>`:c}`}_consumi(){let t=this._stats;if(!t)return r`<div class="empty">${this._loading?"Carico\u2026":"Nessun dato."}</div>`;let e=t.series.slice(-this._days),a=this._metric,n=e.map(_=>_[a]),o=Math.max(...n,a==="cycles"?1:.01),l=ft(0,o,5),d=this._w,p=d-H-8,h=G+B+Pe+6,f=e.length,x=p/f,v=Math.max(2,Math.min(28,x-(x>6?2:0))),w=_=>G+B-(_-l.min)/(l.max-l.min||1)*B,k=_=>H+_*x+(x-v)/2,y=this._hover,M=_e(e,this._days),m=Math.max(1,Math.ceil(f/7));return r`
      <div class="ranges">
        ${bi.map(_=>r`<button class=${_.id===this._days?"chip on":"chip"} @click=${()=>(this._days=_.id,this._hover=null)}>${_.label}</button>`)}
        <span class="sep"></span>
        ${Object.keys(Ut).map(_=>r`<button class=${_===a?"chip on":"chip"} @click=${()=>(this._metric=_,this._hover=null)}>${Ut[_]}</button>`)}
        ${this._loading?r`<span class="load">aggiorno…</span>`:c}
      </div>
      <div class="totals"><span>Totale nel periodo</span><b>${P(M.kwh)}</b><b>${q(M.eur)}</b><b>${Gt("cycles",M.cycles)}</b></div>
      <div class="chartwrap">
        <div class="tip">
          ${y!==null&&e[y]?r`<b>${Kt(e[y].date)}</b> · ${Gt(a,e[y][a])}${a!=="kwh"?r` · ${P(e[y].kwh)}`:c}${a!=="eur"?r` · ${q(e[y].eur)}`:c}`:r`<span class="muted">Tocca una barra per leggere il giorno</span>`}
        </div>
        <svg width=${d} height=${h} viewBox="0 0 ${d} ${h}" @pointermove=${_=>this._moveBar(_,f,H,p)} @pointerdown=${_=>this._moveBar(_,f,H,p)} @pointerleave=${()=>this._hover=null}>
          ${l.ticks.map(_=>A`
            <line x1=${H} x2=${d-8} y1=${w(_)} y2=${w(_)} stroke="var(--divider-color,#ddd)" stroke-width="1" />
            <text x=${H-6} y=${w(_)+4} text-anchor="end" class="ax">${$(_,(a==="kwh"||a==="eur")&&l.max<5?1:0)}</text>`)}
          ${e.map((_,K)=>A`<rect x=${k(K)} y=${w(_[a])} width=${v} height=${Math.max(0,G+B-w(_[a]))} rx=${v>6?3:1} fill=${y===K?"var(--primary-color,#03a9f4)":"#f59e0b"} opacity=${y===null||y===K?1:.55} />`)}
          ${e.map((_,K)=>K%m===0?A`<text x=${k(K)+v/2} y=${h-4} text-anchor="middle" class="ax">${Kt(_.date).replace(/^\w+ /,"")}</text>`:c)}
        </svg>
      </div>`}render(){let t=this._app;return t?r`
      <div class="backdrop" @click=${e=>e.target===e.currentTarget&&this._close()}>
        <div class="panel wide" role="dialog" aria-modal="true" aria-label=${`Grafici ${t.name}`}>
          <div class="head">
            <div class="title">Grafici · ${t.name}</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="tabs" role="tablist">
              <button role="tab" aria-selected=${this._tab==="potenza"} class=${this._tab==="potenza"?"tab on":"tab"} @click=${()=>this._setTab("potenza")}>Potenza</button>
              <button role="tab" aria-selected=${this._tab==="consumi"} class=${this._tab==="consumi"?"tab on":"tab"} @click=${()=>this._setTab("consumi")}>Consumi</button>
            </div>
            ${this._tab==="potenza"?this._power(t):this._consumi()}
            ${this._error?r`<div class="err">${this._error}</div>`:c}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._go("elettro-stats-dialog")}><ha-icon icon="mdi:information-outline"></ha-icon>Dettagli</button>
          </div>
        </div>
      </div>`:c}};I.styles=[D,C`
      .tabs { display: flex; gap: 4px; margin-bottom: 10px; border-bottom: 1px solid var(--divider-color, #e0e0e0); }
      .tab { border: 0; background: transparent; color: var(--secondary-text-color, #727272); padding: 10px 16px; font-size: 0.95rem; cursor: pointer; border-bottom: 3px solid transparent; min-height: 44px; }
      .tab.on { color: var(--primary-text-color, #212121); border-bottom-color: var(--primary-color, #03a9f4); font-weight: 600; }
      .ranges { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
      .sep { width: 10px; }
      .chip { min-height: 40px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; border-radius: 999px; padding: 5px 14px; font-size: 0.85rem; cursor: pointer; }
      .chip.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .load { font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
      .totals { display: flex; gap: 14px; flex-wrap: wrap; align-items: baseline; font-size: 0.9rem; margin: 4px 0 8px; }
      .totals span { color: var(--secondary-text-color, #727272); }
      .chartwrap { width: 100%; }
      svg { display: block; touch-action: pan-y; }
      .ax { font-size: 10px; fill: var(--secondary-text-color, #727272); }
      .ax.maj { font-weight: 700; }
      .th { font-size: 10px; }
      .tip { min-height: 22px; font-size: 0.88rem; margin-bottom: 4px; }
      .muted { color: var(--secondary-text-color, #727272); }
      .legend { display: flex; gap: 14px; flex-wrap: wrap; font-size: 0.8rem; margin-top: 6px; color: var(--secondary-text-color, #727272); }
      .legend i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 5px; }
      .btn { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; }
      ha-icon { --mdc-icon-size: 18px; }
    `],u([z({attribute:!1})],I.prototype,"hass",2),u([z({attribute:!1})],I.prototype,"info",2),u([z()],I.prototype,"openKey",2),u([g()],I.prototype,"_tab",2),u([g()],I.prototype,"_range",2),u([g()],I.prototype,"_days",2),u([g()],I.prototype,"_metric",2),u([g()],I.prototype,"_loading",2),u([g()],I.prototype,"_error",2),u([g()],I.prototype,"_w",2),u([g()],I.prototype,"_hover",2),u([g()],I.prototype,"_values",2),u([g()],I.prototype,"_segs",2),u([g()],I.prototype,"_stats",2);customElements.get("elettro-charts-dialog")||customElements.define("elettro-charts-dialog",I);var vi=[{key:"pulisci",label:"Pulisci",icon:"mdi:robot-vacuum"},{key:"impostazioni",label:"Impostazioni",icon:"mdi:tune-variant"},{key:"base",label:"Base",icon:"mdi:home-lightning-bolt-outline"},{key:"manutenzione",label:"Manutenzione",icon:"mdi:wrench-clock"}],ae=[["cleaning_mode","Modalit\xE0"],["suction_level","Aspirazione"],["mop_pad_humidity","Umidit\xE0 del panno"],["cleaning_route","Percorso"],["water_temperature","Temperatura dell'acqua"],["carpet_cleaning","Tappeti"]],_i=[["auto_empty_mode","Svuotamento automatico"],["mop_wash_level","Lavaggio dei panni"],["drying_time","Durata dell'asciugatura"],["self_clean_frequency","Quando lavare i panni"]],yi=[["clean_water_tank_status","Serbatoio acqua pulita",["low_water","not_installed","not_available"]],["dirty_water_tank_status","Serbatoio acqua sporca",["not_installed_or_full"]],["dust_bag_status","Sacchetto della polvere",["check","not_installed"]],["mop_pad","Panno",["not_installed"]],["self_wash_base_status","Lavaggio della base",[]],["auto_empty_status","Svuotamento",[]]],$i=[["start_auto_empty","Svuota la polvere","mdi:delete-empty-outline"],["self_clean","Lava i panni","mdi:washing-machine"],["manual_drying","Asciuga i panni","mdi:hair-dryer-outline"],["clear_warning","Cancella avviso","mdi:alert-remove-outline"]],xi=[["customized_cleaning","Pulizia personalizzata per stanza"],["resume_cleaning","Riprendi dopo la ricarica"],["carpet_boost","Pi\xF9 aspirazione sui tappeti"],["obstacle_avoidance","Evita gli ostacoli"],["auto_drying","Asciuga i panni da solo"],["self_clean","Lava i panni da solo"],["dnd","Non disturbare"],["child_lock","Blocco bambini"]],O=class extends N{constructor(){super(...arguments);this.openKey="";this._tab="pulisci";this._rooms=[];this._repeats=1;this._how=!1;this._confirm="";this._error="";this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}get _robot(){return this.info.robots?.find(t=>t.key===this.openKey)}_st(t){return t?this.hass.states[t]:void 0}_has(t,e){return!!this.hass.services?.[t]?.[e]}async _call(t,e,a){try{await this.hass.callService(t,e,a),this._error=""}catch(n){this._error=`Comando non riuscito: ${n instanceof Error?n.message:n?.message??String(n)}`}}_vacuum(t,e={}){let a=this._robot;a&&this._call("vacuum",t,{entity_id:a.entity,...e})}_press(t){this._call("button","press",{entity_id:t})}_selectOption(t,e){this._call("select","select_option",{entity_id:t,option:e})}_toggle(t,e){this._call("switch",e?"turn_on":"turn_off",{entity_id:t})}_chips(t,e){let a=this._st(t),n=a?.attributes.options;return!a||!Array.isArray(n)||["unavailable","unknown"].includes(a.state)?c:r`<div class="group"><div class="glab">${e}</div>
      <div class="chips">${n.map(o=>r`<button class=${a.state===o?"chip on":"chip"} aria-pressed=${a.state===o?"true":"false"} @click=${()=>this._selectOption(t,String(o))}>${Y(this.hass,t,String(o))||ee(String(o))}</button>`)}</div></div>`}_selects(t,e){let a=e.map(([n,o])=>this._chips(S(t,`select.${n}`),o)).filter(n=>n!==c);return a.length?r`${a}`:c}_hero(t){let e=gt(t,this.hass),a=Y(this.hass,S(t,"sensor.state")),n=e.battery;return r`<div class="hero ${e.tone}">
      <span class="himg">${J(Z("aspirapolvere",e.state))}</span>
      <div class="htxt">
        <div class="hst">${e.statusLine}</div>
        ${a&&a!==e.statusLine?r`<div class="hline">${a}</div>`:c}
        <div class="hbat">${e.charging?r`<ha-icon icon="mdi:lightning-bolt"></ha-icon>`:c}<b>${n===null?"\u2013":`${$(n,0)} %`}</b>
          ${n!==null?r`<span class="bbar"><i class=${n<=20?"low":""} style=${`width:${Math.min(100,Math.max(0,n))}%`}></i></span>`:c}</div>
        ${e.room||e.area!==null||e.minutes!==null?r`<div class="hline">${[e.room,e.area!==null?`${$(e.area,0)} m\xB2`:"",e.minutes!==null?L(e.minutes*60):""].filter(Boolean).join(" \xB7 ")}</div>`:c}
      </div></div>
      ${e.error?r`<div class="err"><ha-icon icon="mdi:alert-circle-outline"></ha-icon> ${e.error}${this._has("button","press")&&S(t,"button.clear_warning")?r` <button class="btn s" @click=${()=>this._press(S(t,"button.clear_warning"))}>Cancella</button>`:c}</div>`:c}
      `}_map(t){let e=S(t,"camera.map"),a=this._st(e),n=a&&typeof a.attributes.entity_picture=="string"?a.attributes.entity_picture:"";if(!n)return c;let o=`${n}${n.includes("?")?"&":"?"}t=${encodeURIComponent(a?.state??"")}`;return r`<div class="sec">Mappa</div><div class="map"><img src=${o} alt="Mappa della casa" loading="lazy" /></div>`}_shortcuts(t){let e=Ce(this._st(t.entity));return!e.length||!this._has("dreame_vacuum","vacuum_start_shortcut")?c:r`<div class="sec">Scorciatoie</div><div class="chips">${e.map(a=>r`<button class=${a.running?"chip on":"chip"} @click=${()=>void this._call("dreame_vacuum","vacuum_start_shortcut",{entity_id:t.entity,shortcut_id:a.id})}><ha-icon icon="mdi:lightning-bolt-outline"></ha-icon>${a.name}</button>`)}</div>`}_live(t){let e=gt(t,this.hass);return!e.canPause&&!(e.canStart&&e.activity==="paused")&&!e.canStop?c:r`<div class="cmds live">
      ${e.canPause?r`<button class="cmd" @click=${()=>this._vacuum("pause")}><ha-icon icon="mdi:pause"></ha-icon>Pausa</button>`:c}
      ${e.activity==="paused"?r`<button class="cmd go" @click=${()=>this._vacuum("start")}><ha-icon icon="mdi:play"></ha-icon>Riprendi</button>`:c}
      ${e.canStop?r`<button class="cmd" @click=${()=>this._vacuum("stop")}><ha-icon icon="mdi:stop"></ha-icon>Stop</button>`:c}
      ${e.canHome?r`<button class="cmd" @click=${()=>this._vacuum("return_to_base")}><ha-icon icon="mdi:home-import-outline"></ha-icon>Alla base</button>`:c}
    </div>`}_start(t,e){e.segments?this._call("dreame_vacuum","vacuum_clean_segment",{entity_id:t.entity,segments:e.segments,repeats:e.repeats}):this._vacuum("start")}_howSummary(t){return ae.slice(0,3).map(([e])=>Y(this.hass,S(t,`select.${e}`))).filter(Boolean).join(" \xB7 ")}_tabClean(t){let e=gt(t,this.hass),a=this._st(S(t,"select.selected_map"))?.state??"",n=Ae(this._st(t.entity),a),o=this._has("dreame_vacuum","vacuum_clean_segment")&&n.length>0,l=this._rooms.filter(v=>n.some(w=>w.id===v)),d=Ie(n,l,this._repeats,o),p=e.activity==="cleaning"||e.activity==="returning",h=e.activity==="unavailable",f=this._selects(t,ae.slice(0,3)),x=this._howSummary(t);return r`${this._hero(t)}${this._live(t)}
      <div class="sec">Cosa vuoi pulire</div>
      <div class="chips">
        <button class=${l.length===0?"chip on":"chip"} aria-pressed=${l.length===0?"true":"false"} @click=${()=>this._rooms=[]}><ha-icon icon="mdi:home-outline"></ha-icon>Tutta la casa</button>
        ${n.map(v=>r`<button class=${l.includes(v.id)?"chip on":"chip"} aria-pressed=${l.includes(v.id)?"true":"false"} @click=${()=>this._rooms=l.includes(v.id)?l.filter(w=>w!==v.id):[...l,v.id]}><ha-icon icon=${v.icon}></ha-icon>${v.name}</button>`)}
      </div>
      ${n.length&&!this._has("dreame_vacuum","vacuum_clean_segment")?r`<div class="hint">Questo robot non permette di scegliere le stanze da qui.</div>`:c}
      ${n.length===0&&this._has("dreame_vacuum","vacuum_clean_segment")?r`<div class="hint">Nessuna stanza trovata: creale dall'app del costruttore per pulirle una alla volta.</div>`:c}
      ${o?r`<div class="inline"><span class="glab">Passate</span><div class="chips">${[1,2,3].map(v=>r`<button class=${this._repeats===v?"chip on sq":"chip sq"} aria-pressed=${this._repeats===v?"true":"false"} @click=${()=>this._repeats=v}>${v}</button>`)}</div></div>`:c}
      ${f!==c?r`<button class="how" aria-expanded=${this._how?"true":"false"} @click=${()=>this._how=!this._how}>
          <ha-icon icon="mdi:tune-variant"></ha-icon><span class="hl">Come pulisce</span><span class="hs">${x}</span><ha-icon icon=${this._how?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon></button>
        ${this._how?r`<div class="howbox">${f}</div>`:c}`:c}
      <div class="cmds"><button class="cmd go big" ?disabled=${p||h} @click=${()=>this._start(t,d)}><ha-icon icon="mdi:play"></ha-icon>${p?"Pulizia in corso":d.label}</button></div>
      <div class="cmds">
        <button class="cmd" ?disabled=${h} @click=${()=>this._vacuum("locate")}><ha-icon icon="mdi:map-marker-radius-outline"></ha-icon>Trovalo</button>
        ${e.canHome&&!e.canStop?r`<button class="cmd" @click=${()=>this._vacuum("return_to_base")}><ha-icon icon="mdi:home-import-outline"></ha-icon>Alla base</button>`:c}
      </div>
      ${this._shortcuts(t)}${this._map(t)}`}_tabSettings(t){let e=this._selects(t,ae);return r`${e===c?c:r`<div class="sec">Come pulisce</div>${e}`}${this._tabOther(t)}`}_tabBase(t){let e=yi.map(([l,d,p])=>{let h=S(t,`sensor.${l}`),f=this._st(h);return!f||["unavailable","unknown",""].includes(f.state)?c:r`<div class="kv"><span>${d}</span><b class=${p.includes(f.state)?"bad":""}>${Y(this.hass,h)}</b></div>`}).filter(l=>l!==c),a=V(this.hass.states,S(t,"sensor.drying_progress")),n=$i.filter(([l])=>S(t,`button.${l}`)&&this._st(S(t,`button.${l}`))?.state!=="unavailable"),o=this._selects(t,_i);return!e.length&&!n.length&&o===c?r`<div class="empty">Questo robot non ha una base con funzioni da gestire.</div>`:r`${e.length?r`<div class="sec">Stato della base</div>${e}${a!==null?r`<div class="kv"><span>Asciugatura</span><b>${$(a,0)} %</b></div>`:c}`:c}
      ${n.length?r`<div class="sec">Azioni</div><div class="cmds">${n.map(([l,d,p])=>r`<button class="cmd" @click=${()=>this._press(S(t,`button.${l}`))}><ha-icon icon=${p}></ha-icon>${d}</button>`)}</div>`:c}
      ${o===c?c:r`<div class="sec">Impostazioni della base</div>${o}`}`}_stats(t){let e=x=>V(this.hass.states,S(t,`sensor.${x}`)),a=e("cleaning_count"),n=e("total_cleaned_area"),o=e("total_cleaning_time"),l=S(t,"sensor.cleaning_history"),d=this._st(l),p=d&&d.state&&!["unknown","unavailable"].includes(d.state)?Date.parse(d.state):NaN,h=Date.parse(this._st(S(t,"sensor.first_cleaning_date"))?.state??""),f=x=>new Date(x).toLocaleDateString("it-IT",{day:"numeric",month:"short",year:"numeric"});return a===null&&n===null&&o===null?c:r`<div class="sec">Statistiche</div>
      ${a!==null?r`<div class="kv"><span>Pulizie fatte</span><b>${$(a,0)}</b></div>`:c}
      ${n!==null?r`<div class="kv"><span>Superficie pulita</span><b>${$(n,0)} m²</b></div>`:c}
      ${o!==null?r`<div class="kv"><span>Tempo di pulizia</span><b>${$(o/60,1)} h</b></div>`:c}
      ${Number.isNaN(p)?c:r`<div class="kv"><span>Ultima pulizia</span><b>${f(p)}</b></div>`}
      ${Number.isNaN(h)?c:r`<div class="kv"><span>Prima pulizia</span><b>${f(h)}</b></div>`}`}_tabMaint(t){let e=ie(t,this.hass.states),a=this._stats(t);return e.length?r`<div class="sec">Consumabili</div>
      ${e.map(n=>r`<div class="cons">
        <div class="ctop"><span>${n.label}</span><b class=${n.low?"bad":""}>${n.pct===null?"\u2013":`${$(n.pct,0)} %`}${n.hoursLeft!==null?r` <span class="mut">· ${$(n.hoursLeft,n.hoursLeft<10?1:0)} h</span>`:c}</b></div>
        <div class="bbar wide"><i class=${n.low?"low":""} style=${`width:${Math.min(100,Math.max(0,n.pct??0))}%`}></i></div>
        ${n.reset?r`<button class=${this._confirm===n.key?"btn s warn":"btn s"} @click=${()=>{this._confirm===n.key?(this._press(n.reset),this._confirm=""):this._confirm=n.key}}>${this._confirm===n.key?"Tocca ancora per confermare":"Segna come sostituito"}</button>`:c}
      </div>`)}
      <div class="hint">Segna come sostituito solo dopo aver cambiato o pulito il pezzo: il contatore riparte da 100 %.</div>
      ${a}`:a===c?r`<div class="empty">Questo robot non comunica lo stato dei consumabili.</div>`:a}_tabOther(t){let e=xi.map(([l,d])=>{let p=S(t,`switch.${l}`),h=this._st(p);if(!h||h.state==="unavailable")return c;let f=h.state==="on";return r`<div class="row"><span class="rl">${d}</span>
        <button class=${f?"sw on":"sw"} role="switch" aria-checked=${f?"true":"false"} aria-label=${d} @click=${()=>this._toggle(p,!f)}><span class="knob"></span></button></div>`}).filter(l=>l!==c),a=S(t,"number.volume"),n=V(this.hass.states,a),o=[Y(this.hass,S(t,"time.dnd_start")),Y(this.hass,S(t,"time.dnd_end"))].filter(Boolean);return r`${e.length?r`<div class="sec">Opzioni</div>${e}`:c}
      ${o.length===2?r`<div class="hint">Non disturbare: dalle ${o[0]?.slice(0,5)} alle ${o[1]?.slice(0,5)}.</div>`:c}
      ${n!==null&&a?r`<div class="sec">Volume della voce</div>
        <div class="vol"><ha-icon icon="mdi:volume-low"></ha-icon><input type="range" min="0" max="100" step="5" .value=${String(n)} aria-label="Volume" @change=${l=>void this._call("number","set_value",{entity_id:a,value:Number(l.target.value)})} /><ha-icon icon="mdi:volume-high"></ha-icon><b>${$(n,0)}</b></div>`:c}
      ${e.length===0&&n===null?r`<div class="empty">Nessuna opzione disponibile per questo robot.</div>`:c}`}render(){let t=this._robot;if(!t)return c;let e=this._tab==="impostazioni"?this._tabSettings(t):this._tab==="base"?this._tabBase(t):this._tab==="manutenzione"?this._tabMaint(t):this._tabClean(t);return r`
      <div class="backdrop" @click=${a=>a.target===a.currentTarget&&this._close()}>
        <div class="panel wide" role="dialog" aria-modal="true" aria-label=${`Gestisci ${t.name}`}>
          <div class="head"><div class="title">${t.name}</div><button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button></div>
          <div class="tabs" role="tablist">${vi.map(a=>r`<button role="tab" aria-selected=${this._tab===a.key?"true":"false"} class=${this._tab===a.key?"tab on":"tab"} @click=${()=>this._tab=a.key}><ha-icon icon=${a.icon}></ha-icon>${a.label}</button>`)}</div>
          <div class="body">${this._error?r`<div class="err">${this._error}</div>`:c}${e}</div>
        </div>
      </div>`}};O.styles=[D,C`
      ha-icon { --mdc-icon-size: 20px; }
      .tabs { display: flex; gap: 4px; padding: 8px 12px 0; overflow-x: auto; border-bottom: 1px solid var(--divider-color, #e0e0e0); }
      .tab { flex: none; min-height: 44px; display: inline-flex; align-items: center; gap: 6px; padding: 0 12px; border: 0; border-bottom: 3px solid transparent; background: transparent; color: var(--secondary-text-color, #727272); font-size: 0.9rem; cursor: pointer; }
      .tab.on { color: var(--primary-color, #03a9f4); border-bottom-color: var(--primary-color, #03a9f4); font-weight: 600; }
      .sec { margin: 16px 0 6px; font-size: 0.78rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); }
      .hero { display: flex; gap: 14px; align-items: center; padding: 12px; border-radius: 16px; background: var(--secondary-background-color, #f2f2f2); border: 1px solid transparent; }
      .hero.run { border-color: rgba(245, 158, 11, 0.7); background: rgba(245, 158, 11, 0.1); }
      .hero.bad { border-color: rgba(220, 38, 38, 0.6); }
      .himg { flex: none; width: 96px; height: 112px; }
      .himg svg { width: 100%; height: 100%; display: block; }
      .htxt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
      .hst { font-size: 1.2rem; font-weight: 600; }
      .hline { font-size: 0.88rem; color: var(--secondary-text-color, #727272); }
      .hbat { display: flex; align-items: center; gap: 8px; font-size: 1.3rem; }
      .bbar { flex: 1; max-width: 160px; height: 8px; border-radius: 4px; background: rgba(127, 127, 127, 0.25); overflow: hidden; }
      .bbar.wide { max-width: none; margin: 6px 0; }
      .bbar i { display: block; height: 100%; background: #16a34a; }
      .bbar i.low { background: #dc2626; }
      .cmds { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 4px; }
      .cmd { flex: 1; min-width: 110px; min-height: 52px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border-radius: 14px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 0.95rem; cursor: pointer; }
      .cmd.go { background: #16a34a; border-color: transparent; color: #fff; font-weight: 600; }
      .cmd.big { min-height: 60px; font-size: 1.05rem; }
      .cmd:disabled { opacity: 0.5; cursor: default; }
      .cmds.live { margin-top: 10px; }
      .inline { display: flex; align-items: center; gap: 12px; margin: 12px 0 4px; }
      .inline .glab { margin: 0; }
      .chip.sq { min-width: 44px; justify-content: center; padding: 0; }
      .how { width: 100%; min-height: 48px; margin-top: 8px; display: flex; align-items: center; gap: 8px; padding: 0 12px; border-radius: 14px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; font-size: 0.92rem; cursor: pointer; text-align: left; }
      .how .hl { font-weight: 600; }
      .how .hs { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--secondary-text-color, #727272); }
      .howbox { padding: 6px 12px 2px; border: 1px solid var(--divider-color, #ccc); border-top: 0; border-radius: 0 0 14px 14px; margin-top: -6px; padding-top: 12px; }
      .group { margin: 8px 0 12px; }
      .glab { font-size: 0.85rem; margin-bottom: 4px; color: var(--secondary-text-color, #727272); }
      .chips { display: flex; flex-wrap: wrap; gap: 8px; }
      .chip { min-height: 44px; display: inline-flex; align-items: center; gap: 6px; padding: 0 14px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.9rem; cursor: pointer; }
      .chip.on { background: var(--primary-color, #03a9f4); border-color: transparent; color: #fff; font-weight: 600; }
      .map { border-radius: 14px; overflow: hidden; background: var(--secondary-background-color, #f2f2f2); }
      .map img { width: 100%; max-height: 420px; object-fit: contain; display: block; }
      .kv { display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--divider-color, #e0e0e0); font-size: 0.92rem; }
      .kv span { color: var(--secondary-text-color, #727272); }
      b.bad, .kv b.bad { color: #dc2626; }
      .cons { padding: 8px 0 12px; border-bottom: 1px solid var(--divider-color, #e0e0e0); }
      .ctop { display: flex; justify-content: space-between; font-size: 0.95rem; }
      .mut { color: var(--secondary-text-color, #727272); font-weight: 400; }
      .btn.s { min-height: 40px; padding: 4px 12px; font-size: 0.82rem; }
      .btn.warn { background: #f59e0b; border-color: transparent; color: #1f1300; }
      .hint { margin-top: 10px; font-size: 0.82rem; color: var(--secondary-text-color, #727272); }
      .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; padding: 4px 0; border-bottom: 1px solid var(--divider-color, #e0e0e0); }
      .rl { font-size: 0.92rem; }
      .sw { flex: none; width: 52px; height: 30px; border-radius: 15px; border: 0; background: rgba(127, 127, 127, 0.4); position: relative; cursor: pointer; }
      .sw .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 12px; background: #fff; transition: left 0.15s; }
      .sw.on { background: var(--primary-color, #03a9f4); }
      .sw.on .knob { left: 25px; }
      .vol { display: flex; align-items: center; gap: 10px; }
      .vol input { flex: 1; min-height: 44px; }
      .err { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
    `],u([z({attribute:!1})],O.prototype,"hass",2),u([z({attribute:!1})],O.prototype,"info",2),u([z()],O.prototype,"openKey",2),u([g()],O.prototype,"_tab",2),u([g()],O.prototype,"_rooms",2),u([g()],O.prototype,"_repeats",2),u([g()],O.prototype,"_how",2),u([g()],O.prototype,"_confirm",2),u([g()],O.prototype,"_error",2);customElements.get("elettro-robot-dialog")||customElements.define("elettro-robot-dialog",O);var oe=[{id:"6h",label:"6 ore",ms:6*36e5},{id:"24h",label:"24 ore",ms:24*36e5},{id:"3d",label:"3 giorni",ms:3*864e5},{id:"7d",label:"7 giorni",ms:7*864e5}],it=190,Nt=130,W=10,F=44,re=10,Oe=22;function Fe(i){return(i??[]).map(s=>{let t=s.s??s.state??"";return{...s,s:t==="on"?"in_funzione":t==="off"?"spento":"non_disponibile",state:void 0}})}var R=class extends N{constructor(){super(...arguments);this.openKey="";this._range="24h";this._loading=!1;this._error="";this._w=640;this._hover=null;this._hum=[];this._temp=[];this._fan=[];this._light=[];this._t0=0;this._t1=0;this._n=240;this._rawHum=[];this._rawTemp=[];this._rawFan=[];this._rawLight=[];this._wrapEl=null;this._seq=0;this._onKey=t=>{t.key==="Escape"&&this._close()}}get _app(){return(this.info.humidistats??[]).find(t=>t.key===this.openKey)}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._timer=window.setInterval(()=>void this._load(),6e4),this._load()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._ro?.disconnect(),this._timer&&window.clearInterval(this._timer)}updated(){let t=this.renderRoot.querySelector(".chartwrap");t&&t!==this._wrapEl&&(this._ro?.disconnect(),this._wrapEl=t,this._ro=new ResizeObserver(e=>{let a=Math.floor(e[0]?.contentRect.width??640);a>100&&Math.abs(a-this._w)>2&&(this._w=a,this._recompute())}),this._ro.observe(t))}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}async _load(){let t=this._app;if(!this.hass||!t)return;let e=++this._seq;this._loading=!0;try{let a=oe.find(p=>p.id===this._range)??oe[1],n=Date.now(),o=n-a.ms,l=[t.entity,t.temp_entity,t.fan_entity,t.light_entity].filter(p=>!!p),d=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(o).toISOString(),end_time:new Date(n).toISOString(),entity_ids:l,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0});if(e!==this._seq)return;this._t0=o,this._t1=n,this._rawHum=yt(d[t.entity],!0),this._rawTemp=t.temp_entity?yt(d[t.temp_entity],!0):[],this._rawFan=Fe(t.fan_entity?d[t.fan_entity]:void 0),this._rawLight=Fe(t.light_entity?d[t.light_entity]:void 0),this._recompute(),this._error=""}catch(a){e===this._seq&&(this._error=`Impossibile leggere i dati: ${a instanceof Error?a.message:a?.message??String(a)}`)}finally{e===this._seq&&(this._loading=!1)}}_recompute(){this._t1&&(this._n=Math.max(60,Math.min(480,Math.floor((this._w-F-8)/2))),this._hum=wt(this._rawHum,this._t0,this._t1,this._n,Number.POSITIVE_INFINITY),this._temp=wt(this._rawTemp,this._t0,this._t1,this._n,Number.POSITIVE_INFINITY),this._fan=$t(this._rawFan,this._t0,this._t1),this._light=$t(this._rawLight,this._t0,this._t1))}_setRange(t){this._range=t,this._hover=null,this._load()}_move(t,e,a){let n=t.currentTarget.getBoundingClientRect(),o=Math.round((t.clientX-n.left-e)/a*(this._n-1));this._hover=o>=0&&o<this._n?o:null}_strip(t,e,a,n){return t.map(o=>A`<rect x=${a(o.from)} y=${e} width=${Math.max(1,a(o.to)-a(o.from))} height=${re} rx="2" fill=${o.state==="in_funzione"?n:"var(--divider-color,#ccc)"} opacity=${o.state==="non_disponibile"?.25:o.state==="in_funzione"?.95:.55} />`)}render(){let t=this._app;if(!t)return c;let e=this._w,a=e-F-8,n=!!t.temp_entity,o=!!t.light_entity,d=(1+(o?1:0))*(re+4),p=W+it+d+Oe+6,h=b=>F+(b-this._t0)/(this._t1-this._t0||1)*a,f=b=>F+(this._n<=1?0:b/(this._n-1)*a),x=this._hum.filter(b=>b!==null),v=ft(Math.max(0,Math.floor(Math.min(...x,t.hum.off_below)-8)),100,5),w=b=>W+it-(b-v.min)/(v.max-v.min||1)*it,k=[{v:t.hum.on_above,c:"#f59e0b",l:`accende ${$(t.hum.on_above,t.hum.on_above%1?1:0)} %`},{v:t.hum.off_below,c:"#16a34a",l:`spegne ${$(t.hum.off_below,t.hum.off_below%1?1:0)} %`}],y=this._hover,M=y!==null&&this._n>1?this._t0+y/(this._n-1)*(this._t1-this._t0):null,m=y!==null?this._hum[y]:null,_=y!==null?this._temp[y]:null,K=M!==null?xt(this._fan,M):null,lt=M!==null?xt(this._light,M):null,Mt=this._temp.filter(b=>b!==null),ct=ft(Math.floor(Math.min(...Mt.length?Mt:[15])-1),Math.ceil(Math.max(...Mt.length?Mt:[25])+1),4),bt=b=>W+Nt-(b-ct.min)/(ct.max-ct.min||1)*Nt,Pt=W+Nt+Oe+6,qe=t.temp_entity&&String(this.hass.states[t.temp_entity]?.attributes?.unit_of_measurement)||"\xB0C";return r`
      <div class="backdrop" @click=${b=>b.target===b.currentTarget&&this._close()}>
        <div class="panel wide" role="dialog" aria-modal="true" aria-label=${`Grafici ${t.name}`}>
          <div class="head">
            <div class="title">Grafici · ${t.name}</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="ranges">
              ${oe.map(b=>r`<button class=${b.id===this._range?"chip on":"chip"} @click=${()=>this._setRange(b.id)}>${b.label}</button>`)}
              ${this._loading?r`<span class="load">aggiorno…</span>`:c}
            </div>
            <div class="sec">Umidità</div>
            <div class="chartwrap">
              <div class="tip">
                ${M!==null?r`<b>${ht(M)}</b> · ${m!==null?`${$(m,1)} %`:"nessun dato"}${n&&_!==null?` \xB7 ${$(_,1)} ${qe}`:""}${K?r` · ventilatore <b>${K==="in_funzione"?"acceso":"spento"}</b>`:c}${lt?r` · luce ${lt==="in_funzione"?"accesa":"spenta"}`:c}`:r`<span class="muted">Tocca il grafico per leggere i valori</span>`}
              </div>
              <svg width=${e} height=${p} viewBox="0 0 ${e} ${p}" @pointermove=${b=>this._move(b,F,a)} @pointerdown=${b=>this._move(b,F,a)} @pointerleave=${()=>this._hover=null}>
                ${v.ticks.map(b=>A`
                  <line x1=${F} x2=${e-8} y1=${w(b)} y2=${w(b)} stroke="var(--divider-color,#ddd)" stroke-width="1" />
                  <text x=${F-6} y=${w(b)+4} text-anchor="end" class="ax">${$(b)}</text>`)}
                ${k.map(b=>A`<line x1=${F} x2=${e-8} y1=${w(b.v)} y2=${w(b.v)} stroke=${b.c} stroke-width="1.2" stroke-dasharray="5 4" opacity="0.9" />
                  <text x=${e-10} y=${w(b.v)+(b.v===t.hum.off_below?12:-3)} text-anchor="end" class="th" fill=${b.c}>${b.l}</text>`)}
                <path d=${St(this._hum,f,w)} fill="none" stroke="var(--primary-color,#03a9f4)" stroke-width="1.8" stroke-linejoin="round" />
                ${y!==null&&m!==null?A`<line x1=${f(y)} x2=${f(y)} y1=${W} y2=${W+it} stroke="var(--secondary-text-color,#888)" stroke-width="1" /><circle cx=${f(y)} cy=${w(m)} r="4" fill="var(--primary-color,#03a9f4)" />`:c}
                ${this._strip(this._fan,W+it+4,h,"#38bdf8")}
                ${o?this._strip(this._light,W+it+4+re+4,h,"#fbbf24"):c}
                ${kt(this._t0,this._t1).map(b=>A`
                  <line x1=${h(b.t)} x2=${h(b.t)} y1=${W+it+d} y2=${W+it+d+4} stroke="var(--secondary-text-color,#888)" />
                  <text x=${h(b.t)} y=${p-4} text-anchor="middle" class=${b.major?"ax maj":"ax"}>${b.label}</text>`)}
              </svg>
              <div class="legend">
                <span><i style="background:#38bdf8"></i>Ventilatore acceso</span>
                ${o?r`<span><i style="background:#fbbf24"></i>Luce accesa</span>`:c}
              </div>
            </div>
            ${!this._loading&&!this._error&&this._hum.every(b=>b===null)?r`<div class="empty">Nessun dato di umidità nel periodo.</div>`:c}
            ${n?r`<div class="sec">Temperatura</div>
                <div class="chartwrap">
                  <svg width=${e} height=${Pt} viewBox="0 0 ${e} ${Pt}" @pointermove=${b=>this._move(b,F,a)} @pointerdown=${b=>this._move(b,F,a)} @pointerleave=${()=>this._hover=null}>
                    ${ct.ticks.map(b=>A`
                      <line x1=${F} x2=${e-8} y1=${bt(b)} y2=${bt(b)} stroke="var(--divider-color,#ddd)" stroke-width="1" />
                      <text x=${F-6} y=${bt(b)+4} text-anchor="end" class="ax">${$(b,ct.max-ct.min<6?1:0)}</text>`)}
                    <path d=${St(this._temp,f,bt)} fill="none" stroke="#ef4444" stroke-width="1.8" stroke-linejoin="round" />
                    ${y!==null&&_!==null?A`<line x1=${f(y)} x2=${f(y)} y1=${W} y2=${W+Nt} stroke="var(--secondary-text-color,#888)" stroke-width="1" /><circle cx=${f(y)} cy=${bt(_)} r="4" fill="#ef4444" />`:c}
                    ${kt(this._t0,this._t1).map(b=>A`<text x=${h(b.t)} y=${Pt-4} text-anchor="middle" class=${b.major?"ax maj":"ax"}>${b.label}</text>`)}
                  </svg>
                </div>`:c}
            ${this._error?r`<div class="err">${this._error}</div>`:c}
          </div>
        </div>
      </div>`}};R.styles=[D,C`
      .sec { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 12px 0 4px; }
      .ranges { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
      .chip { min-height: 40px; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; border-radius: 999px; padding: 5px 14px; font-size: 0.85rem; cursor: pointer; }
      .chip.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .load { font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
      .chartwrap { width: 100%; }
      svg { display: block; touch-action: pan-y; }
      .ax { font-size: 10px; fill: var(--secondary-text-color, #727272); }
      .ax.maj { font-weight: 700; }
      .th { font-size: 10px; }
      .tip { min-height: 22px; font-size: 0.88rem; margin-bottom: 4px; }
      .muted { color: var(--secondary-text-color, #727272); }
      .legend { display: flex; gap: 14px; flex-wrap: wrap; font-size: 0.8rem; margin-top: 6px; color: var(--secondary-text-color, #727272); }
      .legend i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 5px; }
      .btn { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; }
      ha-icon { --mdc-icon-size: 18px; }
    `],u([z({attribute:!1})],R.prototype,"hass",2),u([z({attribute:!1})],R.prototype,"info",2),u([z()],R.prototype,"openKey",2),u([g()],R.prototype,"_range",2),u([g()],R.prototype,"_loading",2),u([g()],R.prototype,"_error",2),u([g()],R.prototype,"_w",2),u([g()],R.prototype,"_hover",2),u([g()],R.prototype,"_hum",2),u([g()],R.prototype,"_temp",2),u([g()],R.prototype,"_fan",2),u([g()],R.prototype,"_light",2);customElements.get("elettro-hum-charts-dialog")||customElements.define("elettro-hum-charts-dialog",R);var X=class extends N{constructor(){super(...arguments);this._config={type:"custom:elettrodomestici-card"};this._info=null;this._error="";this._now=Date.now();this._width=0;this._loadedAt=0;this._loading=!1;this._syncers=new Set}setConfig(t){this._config={...t},this._info=null,this._loadedAt=0;let e=Ne(t.color);this.toggleAttribute("tinted",e!==void 0),e!==void 0?this.style.setProperty("--el-tint",e):this.style.removeProperty("--el-tint")}getCardSize(){let t=this._visibleCount(),e=Dt(this._width,this._config.columns)??Math.max(1,Math.floor((this._width+12)/312));return be(t,e,this._config.header!==!1)}getGridOptions(){return{columns:12,rows:"auto",min_columns:3,min_rows:2}}static getStubConfig(){return{type:"custom:elettrodomestici-card"}}static getConfigElement(){return document.createElement("elettrodomestici-card-editor")}_visibleCount(){let t=this._info;if(!t)return 1;let e=Array.isArray(this._config.appliances)?this._config.appliances:null,a=[...t.appliances,...t.robots??[],...t.humidistats??[]];return Math.max(1,e?a.filter(n=>e.includes(n.key)).length:a.length)}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this._now=Date.now(),1e3)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick),this._ro?.disconnect(),this._ro=void 0}firstUpdated(){this._ro=new ResizeObserver(t=>{let e=Math.floor(t[0]?.contentRect.width??0);e>0&&Math.abs(e-this._width)>1&&(this._width=e)}),this._ro.observe(this)}willUpdate(){for(let t of this._syncers)t()}updated(){let t=(this._info?.humidistats?.length??0)>0?15e3:3e5;this.hass&&!this._loading&&(!this._info||Date.now()-this._loadedAt>t)&&this._loadInfo()}async _loadInfo(){this._loading=!0;try{let t={type:"home_hubcasale/elettrodomestici/info"};this._config.entry_id&&(t.entry_id=this._config.entry_id),this._info=await this.hass.callWS(t),this._error=""}catch(t){let e=t instanceof Error?t.message:t?.message??String(t);this._error=`Modulo Elettrodomestici di Home Hubcasale spento o non caricato (${e}).`}finally{this._loadedAt=Date.now(),this._loading=!1}}async _open(t,e=""){if(!this._info)return;for(;this._loading;)await new Promise(o=>setTimeout(o,50));if(await this._loadInfo(),!this._info)return;let a=document.createElement(t);a.hass=this.hass,a.info=this._info,a.openKey=e,a.addEventListener("open-dialog",o=>{let l=o.detail;this._open(l.tag,l.key)}),a.addEventListener("saved",()=>{this._loadedAt=0,this._loadInfo()}),document.body.appendChild(a);let n=()=>{a.isConnected&&(a.hass=this.hass)};this._syncers.add(n),a.addEventListener("closed",()=>this._syncers.delete(n))}_ack(t){this.hass.callWS({type:"home_hubcasale/elettrodomestici/action",entry_id:this._info?.entry_id,key:t,action:"acknowledge"})}_robotCall(t,e,a){this.hass.callService(t,e,{entity_id:a})}_humCall(t,e){t.fan_entity&&this.hass.callService("homeassistant",e?"turn_on":"turn_off",{entity_id:t.fan_entity})}_humAuto(t,e){this.hass.callWS({type:"home_hubcasale/elettrodomestici/action",entry_id:this._info?.entry_id,key:t.key,action:e?"auto_on":"auto_off"}).then(()=>{this._loadedAt=0,this._loadInfo()})}_humTile(t,e){return r`
      <div class="tile ${e.tone}">
        <button class="main" aria-label=${`Grafici di ${e.name}`} @click=${()=>void this._open("elettro-hum-charts-dialog",t.key)}>
          <span class="img">${J(Z("umidostato",e.state))}</span>
          <span class="info">
            <span class="n">${e.name}</span>
            <span class="badge ${e.tone}">${e.statusLine}</span>
            <span class="pw ${e.fanOn?"on":""}">${e.humidity===null?"\u2013":`${$(e.humidity,0)} %`}${e.temperature===null?c:r`<span class="tmp">${$(e.temperature,1)} ${e.tempUnit}</span>`}</span>
            <span class="row">${e.rule}</span>
            ${e.waitText?r`<span class="row"><b>${e.waitText}</b></span>`:c}
          </span>
        </button>
        <div class="acts hum">
          ${e.fanOn===null?c:r`<button class=${e.fanOn?"a":"a ok"} @click=${()=>this._humCall(t,!e.fanOn)}><ha-icon icon=${e.fanOn?"mdi:fan-off":"mdi:fan"}></ha-icon>${e.fanOn?"Spegni":"Accendi"}</button>`}
          <button class=${e.auto?"a ok":"a"} role="switch" aria-checked=${e.auto?"true":"false"} @click=${()=>this._humAuto(t,!e.auto)}><ha-icon icon="mdi:auto-fix"></ha-icon>Auto ${e.auto?"s\xEC":"no"}</button>
          <button class="a" aria-label=${`Grafici di ${e.name}`} @click=${()=>void this._open("elettro-hum-charts-dialog",t.key)}><ha-icon icon="mdi:chart-line"></ha-icon>Grafici</button>
        </div>
      </div>`}_robotTile(t,e){let a=e.room||e.area!==null||e.minutes!==null?[e.room,e.area!==null?`${$(e.area,0)} m\xB2`:"",e.minutes!==null?`${$(e.minutes,0)} min`:""].filter(Boolean).join(" \xB7 "):e.charging?"In carica":"";return r`
      <div class="tile ${e.tone}">
        <button class="main" aria-label=${`Gestisci ${e.name}`} @click=${()=>void this._open("elettro-robot-dialog",t.key)}>
          <span class="img">${J(Z("aspirapolvere",e.state))}</span>
          <span class="info">
            <span class="n">${e.name}</span>
            <span class="badge ${e.tone}">${e.statusLine}</span>
            <span class="pw ${e.activity==="cleaning"?"on":""}">${e.battery===null?"\u2013":r`${e.charging?r`<ha-icon icon="mdi:lightning-bolt"></ha-icon>`:c}${$(e.battery,0)} %`}</span>
            <span class="row">${a||"Batteria"}</span>
          </span>
        </button>
        ${e.lowConsumables.length?r`<div class="warn"><ha-icon icon="mdi:wrench-clock"></ha-icon>Da sostituire o pulire: ${e.lowConsumables.join(", ")}</div>`:c}
        <div class="acts">
          ${e.canPause?r`<button class="a" @click=${()=>this._robotCall("vacuum","pause",t.entity)}><ha-icon icon="mdi:pause"></ha-icon>Pausa</button>`:c}
          ${e.canStart?r`<button class="a ok" @click=${()=>this._robotCall("vacuum","start",t.entity)}><ha-icon icon="mdi:play"></ha-icon>${e.activity==="paused"?"Riprendi":"Avvia"}</button>`:c}
          ${e.canHome?r`<button class="a" @click=${()=>this._robotCall("vacuum","return_to_base",t.entity)}><ha-icon icon="mdi:home-import-outline"></ha-icon>Base</button>`:c}
          <button class="a" aria-label=${`Gestisci ${e.name}`} @click=${()=>void this._open("elettro-robot-dialog",t.key)}><ha-icon icon="mdi:tune-variant"></ha-icon>Gestisci</button>
        </div>
      </div>`}_tile(t){return r`
      <div class="tile ${t.tone}">
        <button class="main" aria-label=${`Statistiche di ${t.name}`} @click=${()=>void this._open("elettro-stats-dialog",t.key)}>
          <span class="img">${J(Z(t.type,t.state))}</span>
          <span class="info">
            <span class="n">${t.name}</span>
            <span class="badge ${t.tone}">${t.statusLine}</span>
            <span class="pw ${t.state==="in_funzione"?"on":""}">${et(t.power)}</span>
            <span class="row">${t.state==="in_funzione"&&t.cycleKwh!==null?r`Questo ciclo <b>${P(t.cycleKwh)}</b> · ${q(t.cycleEur)}`:r`Oggi <b>${P(t.todayKwh)}</b> · ${q(t.todayEur)}`}</span>
            <span class="row">${t.todayCycles===1?"1 ciclo oggi":`${$(t.todayCycles)} cicli oggi`}${t.state==="in_funzione"&&t.cycleKwh!==null?r` · oggi ${P(t.todayKwh)}`:c}</span>
          </span>
        </button>
        ${t.progress!==null?r`<div class="bar" title=${t.progressLabel}><i style="width:${(t.progress*100).toFixed(0)}%"></i></div><div class="barlab">${t.progressLabel}${t.remainingText?` \xB7 ${t.remainingText}`:""}</div>`:t.remainingText?r`<div class="barlab">${t.remainingText}</div>`:c}
        ${t.extras.length?r`<div class="extras">${t.extras.slice(0,3).map(e=>r`<span><i>${e.label}</i> ${e.value}</span>`)}</div>`:c}
        ${t.maintDue?r`<div class="warn"><ha-icon icon="mdi:wrench-clock"></ha-icon>Manutenzione consigliata</div>`:c}
        <div class="acts">
          ${t.canAck?r`<button class="a ok" @click=${()=>this._ack(t.key)}><ha-icon icon="mdi:check"></ha-icon>Ho svuotato</button>`:c}
          <button class="a" aria-label=${`Grafici di ${t.name}`} @click=${()=>void this._open("elettro-charts-dialog",t.key)}><ha-icon icon="mdi:chart-line"></ha-icon>Grafici</button>
          <button class="a" aria-label=${`Statistiche di ${t.name}`} @click=${()=>void this._open("elettro-stats-dialog",t.key)}><ha-icon icon="mdi:information-outline"></ha-icon>Dettagli</button>
        </div>
      </div>`}render(){if(!this.hass)return c;let t=this._config.title??this._info?.title??"Elettrodomestici";if(this._error&&!this._info)return r`<ha-card><div class="pad"><div class="title">${t}</div><div class="errbox">${this._error}</div></div></ha-card>`;if(!this._info)return r`<ha-card><div class="pad"><div class="title">${t}</div><div class="muted">Carico…</div></div></ha-card>`;let e=Array.isArray(this._config.appliances)?this._config.appliances:null,n=(e?this._info.appliances.filter(h=>e.includes(h.key)):this._info.appliances).map(h=>Lt(h,this.hass.states,this._info?.types,this._now)),o=(this._info.robots??[]).filter(h=>!e||e.includes(h.key)),l=(this._info.humidistats??[]).filter(h=>!e||e.includes(h.key)),d=(this._now-this._loadedAt)/1e3,p=r`<div class="grid" style=${`grid-template-columns:${ge(this._config.columns,this._width)}`}>${n.map(h=>this._tile(h))}${o.map(h=>this._robotTile(h,gt(h,this.hass)))}${l.map(h=>this._humTile(h,Re(h,this.hass,d)))}</div>`;return this._config.header===!1?r`<ha-card><div class="pad compact">${p}</div></ha-card>`:r`
      <ha-card>
        <div class="pad">
          <div class="head">
            <div>
              <div class="title">${t}</div>
              <div class="sum">${ve(n)}</div>
            </div>
          </div>
          ${n.length+o.length+l.length===0?r`<div class="empty"><ha-icon icon="mdi:cog-outline"></ha-icon>Nessun elettrodomestico: apri «Modifica scheda» e aggiungi il primo.</div>`:p}
        </div>
      </ha-card>`}};X.styles=C`
    :host { display: block; height: 100%; color: var(--primary-text-color, #212121); }
    ha-card { overflow: hidden; height: 100%; box-sizing: border-box; }
    /* opzione color: la tinta si mescola allo sfondo della scheda del tema; le tessere in funzione o finite, che sono velature, tengono sotto lo sfondo normale della scheda */
    :host([tinted]) ha-card { background: color-mix(in srgb, var(--el-tint) 30%, var(--ha-card-background, var(--card-background-color, #fff))); border: 1px solid color-mix(in srgb, var(--el-tint) 55%, transparent); }
    :host([tinted]) .tile.run { background: linear-gradient(rgba(245, 158, 11, 0.1), rgba(245, 158, 11, 0.1)), var(--card-background-color, #fff); }
    :host([tinted]) .tile.done { background: linear-gradient(rgba(22, 163, 74, 0.1), rgba(22, 163, 74, 0.1)), var(--card-background-color, #fff); }
    .pad { height: 100%; box-sizing: border-box; overflow: auto; }
    .pad { padding: 14px 16px 16px; }
    .pad.compact { padding: 8px; }
    .head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
    .title { font-size: 1.15rem; font-weight: 600; }
    .sum { font-size: 0.85rem; color: var(--secondary-text-color, #727272); margin-top: 2px; }
    .muted { color: var(--secondary-text-color, #727272); font-size: 0.85rem; }
    .errbox { margin-top: 8px; padding: 10px; border-radius: 10px; background: rgba(220, 38, 38, 0.1); color: #b91c1c; font-size: 0.9rem; }
    .ib { flex: none; width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    ha-icon { --mdc-icon-size: 20px; }
    .empty { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 64px; justify-content: center; text-align: center; border: 2px dashed var(--divider-color, #ccc); border-radius: 14px; color: var(--secondary-text-color, #727272); font-size: 0.95rem; padding: 8px; box-sizing: border-box; }
    .grid { display: grid; gap: 12px; align-items: start; }
    .tile { padding: 10px 12px 12px; border-radius: 16px; background: var(--secondary-background-color, #f2f2f2); border: 1px solid transparent; }
    .tile.run { border-color: rgba(245, 158, 11, 0.7); background: rgba(245, 158, 11, 0.1); }
    .tile.done { border-color: rgba(22, 163, 74, 0.7); background: rgba(22, 163, 74, 0.1); }
    .tile.bad { opacity: 0.65; }
    .main { display: flex; gap: 12px; width: 100%; padding: 0; border: 0; background: transparent; color: inherit; text-align: left; cursor: pointer; align-items: center; }
    .img { flex: none; width: 96px; height: 112px; display: block; }
    .img svg { width: 100%; height: 100%; display: block; }
    .info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
    .n { font-size: 1.02rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .badge { align-self: flex-start; max-width: 100%; padding: 2px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 500; background: rgba(127, 127, 127, 0.2); color: var(--primary-text-color, #212121); }
    .badge.run { background: #f59e0b; color: #1f1300; }
    .badge.done { background: #16a34a; color: #fff; }
    .badge.bad { background: #dc2626; color: #fff; }
    .pw { font-size: 1.5rem; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--secondary-text-color, #727272); line-height: 1.15; }
    .pw.on { color: var(--primary-text-color, #212121); }
    .tmp { margin-left: 10px; font-size: 1rem; font-weight: 500; color: var(--secondary-text-color, #727272); white-space: nowrap; }
    .row { font-size: 0.82rem; color: var(--secondary-text-color, #727272); }
    .row b { color: var(--primary-text-color, #212121); font-weight: 600; }
    .bar { height: 6px; border-radius: 3px; background: rgba(127, 127, 127, 0.25); margin: 8px 0 2px; overflow: hidden; }
    .bar i { display: block; height: 100%; background: #f59e0b; transition: width 1s linear; }
    .barlab { font-size: 0.78rem; color: var(--secondary-text-color, #727272); margin-top: 2px; }
    .extras { display: flex; flex-direction: column; gap: 2px; margin-top: 8px; font-size: 0.82rem; }
    .extras i { font-style: normal; color: var(--secondary-text-color, #727272); margin-right: 4px; }
    .warn { display: flex; align-items: center; gap: 6px; margin-top: 8px; padding: 6px 10px; border-radius: 10px; background: rgba(245, 158, 11, 0.18); font-size: 0.82rem; }
    .acts { display: flex; gap: 6px; margin-top: 10px; flex-wrap: wrap; }
    .a { flex: 1; min-width: 96px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.85rem; cursor: pointer; }
    .acts.hum .a { min-width: 72px; padding: 0 6px; font-size: 0.8rem; }
    .a.ok { background: #16a34a; border-color: transparent; color: #fff; }
  `,u([z({attribute:!1})],X.prototype,"hass",2),u([g()],X.prototype,"_config",2),u([g()],X.prototype,"_info",2),u([g()],X.prototype,"_error",2),u([g()],X.prototype,"_now",2),u([g()],X.prototype,"_width",2);export{X as ElettrodomesticiCard};
