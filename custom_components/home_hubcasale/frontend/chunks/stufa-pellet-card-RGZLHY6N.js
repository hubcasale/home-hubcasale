import{a as V}from"./chunk-5FUKPIEW.js";import{a as y,b as g}from"./chunk-UMK7LXVS.js";import{a as $,d as c,e as N,g as u,h as z}from"./chunk-QFI7OTRI.js";import{a as p}from"./chunk-LO2NM3CE.js";var Rt=["#f5b324","#f97316","#dc2626"];function rt(i){if(i===null||!Number.isFinite(i))return null;let n=Math.min(100,Math.max(0,i))/100;return Math.round((2.6-2.2*n)*100)/100}function Pt(i,n,t,e,o){let s=a=>`${(i+t*Math.cos(a*Math.PI/180)).toFixed(2)} ${(n-t*Math.sin(a*Math.PI/180)).toFixed(2)}`;return`M${s(e)} A${t} ${t} 0 0 1 ${s(o)}`}function lt(i){let n=[0,1,2].map(o=>{let s=180-o*60-2.5,a=180-(o+1)*60+2.5,r=i.includes(o+1);return`<path d="${Pt(45,44,34,s,a)}" fill="none" stroke="${r?Rt[o]:"var(--divider-color, #cfcfcf)"}" stroke-width="9" stroke-linecap="butt" opacity="${r?1:.55}"/>`}).join(""),t=i.length===0?"\u2013":i.map(o=>`P${o}`).join("/"),e=t.length>5?10:t.length>2?13:18;return`<svg viewBox="0 0 90 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${n}<text x="45" y="45" text-anchor="middle" font-size="${e}" font-weight="700" fill="currentColor">${t}</text></svg>`}function ct(){let i=n=>`<path d="M20 20 C13 15 14 5 20 2.5 C26 5 27 15 20 20 Z" transform="rotate(${n} 20 20)" fill="currentColor"/>`;return`<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${[0,90,180,270].map(i).join("")}<circle cx="20" cy="20" r="3.2" fill="var(--card-background-color, #fff)" stroke="currentColor" stroke-width="1.2"/></svg>`}var Nt=["spenta","accensione","accesa","spegnimento","non_disponibile"],O={spenta:"Spenta",accensione:"Accensione",accesa:"In funzione",spegnimento:"Spegnimento",non_disponibile:"Non disponibile"},Z={spenta:"neutral",accensione:"warning",accesa:"success",spegnimento:"accent",non_disponibile:"danger"},w={spenta:"#6b7280",accensione:"#f59e0b",accesa:"#ef4444",spegnimento:"#60a5fa",non_disponibile:"transparent"},W={rosso:["#8b2a22","#b53b2f"],arancio:["#d9822b","#f0a24a"],avorio:["#d8cdb4","#efe6d0"]};function B(i){return Nt.includes(String(i))?i:"non_disponibile"}function R(i){if(i==null||i===""||i==="unknown"||i==="unavailable")return null;let n=Number(i);return Number.isFinite(n)?n:null}function v(i,n=0){return i==null||!Number.isFinite(i)?"\u2013":i.toFixed(n).replace(".",",")}function j(i){let n=Math.max(0,Math.floor(i/1e3));if(n<60)return`${n} s`;let t=Math.floor(n/60);return t<60?`${t} min`:`${Math.floor(t/60)} h ${String(t%60).padStart(2,"0")} min`}function pt(i,n){let t=Math.max(300,Math.ceil(n.ignition_above*1.2/50)*50),e=r=>Math.round(Math.min(Math.max(r/t,0),1)*1e3)/10,o=[{from:0,to:e(n.off_below),color:w.spenta,label:"spenta"},{from:e(n.shutdown_min),to:e(n.shutdown_max),color:w.spegnimento,label:"spegnimento"},{from:e(n.ignition_above),to:100,color:w.accensione,label:"accensione"}],s=[{at:0,label:"0"},{at:e(n.off_below),label:v(n.off_below,n.off_below%1?1:0)},{at:e((n.shutdown_min+n.shutdown_max)/2),label:`${v(n.shutdown_min,n.shutdown_min%1?1:0)}-${v(n.shutdown_max,n.shutdown_max%1?1:0)}`},{at:e(n.ignition_above),label:v(n.ignition_above)},{at:100,label:`${t} W`}],a=s.filter((r,l)=>l===0?s[1].at-r.at>=8:l===s.length-1?r.at-s[l-1].at>=8:!0);return{max:t,marker:i===null?null:e(i),zones:o,ticks:a}}function Ht(i){if(i==null)return null;if(typeof i=="number")return i<1e11?i*1e3:i;let n=Date.parse(i);return Number.isNaN(n)?null:n}function ut(i){return Ht(i.lu??i.last_updated??i.lc??i.last_changed)}function mt(i){let n=[];for(let t of i??[]){let e=ut(t),o=t.s??t.state;if(e===null||o===void 0||o===""||o==="unavailable"||o==="unknown")continue;let s=Number(o);Number.isFinite(s)&&n.push({t:e,v:s})}return n.sort((t,e)=>t.t-e.t)}function U(i,n,t){let e=[];for(let l of i??[]){let h=ut(l),b=l.s??l.state;h!==null&&b!==void 0&&e.push({t:h,s:B(b)})}e.sort((l,h)=>l.t-h.t);let o=null;for(let l of e)if(l.t<=n)o=l.s;else break;let s=[],a=n;for(let l of e)l.t<=n||l.t>=t||(o!==null&&s.push({from:a,to:l.t,state:o}),a=l.t,o=l.s);o!==null&&a<t&&s.push({from:a,to:t,state:o});let r=[];for(let l of s){let h=r[r.length-1];h&&h.state===l.state&&h.to===l.from?h.to=l.to:r.push({...l})}return r}function ht(i,n){for(let t of i)if(n>=t.from&&n<t.to)return t.state;return null}function ft(i,n,t,e,o=3*3600*1e3){let s=new Array(e).fill(null);if(e<=0||t<=n)return s;let a=(t-n)/e,r=0,l=null,h=0;for(let b=0;b<e;b++){let f=n+b*a,m=f+a;for(;r<i.length&&i[r].t<=f;)l=i[r].v,h=i[r].t,r++;let x=0,k=0,E=f,_=l,d=h,K=Ot=>{if(_===null)return;let J=Math.min(Ot,d+o)-E;J>0&&(x+=_*J,k+=J)},P=r;for(;P<i.length&&i[P].t<m;)K(i[P].t),E=i[P].t,_=i[P].v,d=i[P].t,P++;K(m),s[b]=k>0?x/k:null}return s}function Ft(i){let n=Math.pow(10,Math.floor(Math.log10(i))),t=i/n;return(t<=1?1:t<=2?2:t<=2.5?2.5:t<=5?5:10)*n}function gt(i,n,t=5){if(!Number.isFinite(i)||!Number.isFinite(n))return{min:0,max:1,ticks:[0,1]};n-i<1e-9&&(i-=1,n+=1);let e=Ft((n-i)/Math.max(1,t-1)),o=Math.floor(i/e+1e-9)*e,s=Math.ceil(n/e-1e-9)*e,a=[];for(let r=o;r<=s+e*1e-6;r+=e)a.push(Math.round(r/e)*e);return{min:o,max:s,ticks:a}}var bt=["dom","lun","mar","mer","gio","ven","sab"],Dt=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],Q=i=>`${String(i.getHours()).padStart(2,"0")}:${String(i.getMinutes()).padStart(2,"0")}`;function vt(i,n,t=6){let e=(n-i)/36e5,o=[1,2,3,6,12,24,48].find(r=>e/r<=t)??48,s=new Date(i);s.setMinutes(0,0,0),o>=24?s.setHours(0):s.setHours(Math.ceil(s.getHours()/o)*o);let a=[];for(let r=s.getTime();r<=n;r+=o*36e5){if(r<i)continue;let l=new Date(r),h=l.getHours()===0;a.push({t:r,major:h,label:e>30&&h?`${bt[l.getDay()]} ${l.getDate()}`:Q(l)})}return a}function xt(i){let n=new Date(i);return`${bt[n.getDay()]} ${n.getDate()} ${Dt[n.getMonth()]}, ${Q(n)}`}function _t(i,n,t){let e="",o=!1;for(let s=0;s<i.length;s++){let a=i[s];if(a===null){o=!1;continue}e+=`${o?"L":"M"}${n(s).toFixed(1)} ${t(a).toFixed(1)}`,o=!0}return e}function yt(i,n){let t=i.settings,e=i.power!==null?`${v(i.power,i.power%1?1:0)} W`:"\u2013",o=i.sinceMs!==null?j(n-i.sinceMs):null,s=[];switch(i.state){case"accesa":s.push({icon:"mdi:fire",text:`Stufa in funzione${o?` da ${o}`:""}, potenza ${e}.`,tone:"ok"});break;case"accensione":s.push({icon:"mdi:fire-circle",text:`Accensione in corso: l'accenditore assorbe ${e}, oltre la soglia di ${v(t.ignition_above)} W.`,tone:"info"});break;case"spegnimento":s.push({icon:"mdi:fan",text:`Spegnimento in corso: la ventola raffredda (${e}, fascia ${v(t.shutdown_min,1)}-${v(t.shutdown_max,1)} W).`,tone:"info"});break;case"spenta":s.push({icon:"mdi:fire-off",text:`Stufa spenta${o?` da ${o}`:""}, potenza ${e} (sotto ${v(t.off_below,t.off_below%1?1:0)} W).`,tone:"info"});break;default:s.push({icon:"mdi:lan-disconnect",text:"Il sensore di potenza non risponde: non so in che stato sia la stufa.",tone:"bad"})}return i.blocked&&s.push({icon:"mdi:shield-lock",text:`Azioni automatiche sull'interruttore bloccate: riprendono ${t.restore_delay_seconds} secondi dopo il ritorno del sensore.`,tone:"warn"}),i.switchOn!==null&&(s.push({icon:"mdi:toggle-switch",text:`L'interruttore della stufa \xE8 ${i.switchOn?"acceso":"spento"}.`,tone:"info"}),i.switchOn&&i.state==="spenta"&&!i.blocked&&s.push({icon:"mdi:timer-sand",text:`Interruttore acceso con la stufa spenta: si spegne dopo il periodo di grazia (${t.grace_seconds} s).`,tone:"info"}),!i.switchOn&&i.state==="accensione"&&s.push({icon:"mdi:sync",text:"La stufa \xE8 partita da sola: l'interruttore si accende per restare allineato.",tone:"info"})),i.plugOn===!1?s.push({icon:"mdi:power-plug-off",text:"La presa \xE8 spenta: la stufa non \xE8 alimentata.",tone:"warn"}):i.plugOn===!0&&s.push({icon:"mdi:power-plug",text:"La presa \xE8 accesa.",tone:"info"}),i.ignitionsToday!==null&&i.hoursToday!==null&&s.push({icon:"mdi:calendar-today",text:`Oggi: ${i.ignitionsToday} ${i.ignitionsToday===1?"accensione":"accensioni"}, ${v(i.hoursToday,1)} ore in funzione.`,tone:"info"}),s}var wt=[{key:"off_below",label:"Spenta sotto",hint:"Sotto questa potenza la stufa \xE8 spenta (consumo a riposo).",unit:"W",min:0,max:100,step:.5},{key:"shutdown_min",label:"Spegnimento da",hint:"Inizio della fascia di potenza della ventola in raffreddamento.",unit:"W",min:1,max:400,step:.5},{key:"shutdown_max",label:"Spegnimento fino a",hint:"Fine della fascia di spegnimento.",unit:"W",min:1,max:400,step:.5},{key:"ignition_above",label:"Accensione sopra",hint:"Oltre questa potenza l'accenditore \xE8 acceso: la stufa si sta accendendo.",unit:"W",min:20,max:2e3,step:5}],dt=(i,n)=>({key:`p${i}_${n}`,label:`P${i}, ventilatore al ${n==="min"?"minimo":"massimo"}`,hint:n==="min"?`Potenza assorbita a P${i} col ventilatore al minimo.`:`Potenza assorbita a P${i} col ventilatore al massimo.`,unit:"W",min:0,max:3e3,step:.5}),$t=[1,2,3].flatMap(i=>[dt(i,"min"),dt(i,"max")]);function tt(i){return i?i.split("/").map(n=>Number(n.replace(/^P/,""))).filter(n=>n===1||n===2||n===3):[]}function kt(i,n){let t=tt(i);return t.length===0?"":t.length>1?`${t.map(e=>`P${e}`).join(" o ")} \xB7 ventilatore non stimabile`:`P${t[0]}${n===null?"":` \xB7 ventilatore ${Math.round(n)} %`}`}var St=[{key:"confirm_seconds",label:"Conferma del cambio di stato",hint:"Un nuovo stato deve durare tanti secondi prima di essere accettato (filtra i picchi).",unit:"s",min:0,max:600,step:1},{key:"grace_seconds",label:"Periodo di grazia dell'interruttore",hint:"Dopo aver acceso l'interruttore della stufa si aspetta tanti secondi prima di spegnerlo se la stufa risulta spenta.",unit:"s",min:0,max:600,step:1},{key:"restore_delay_seconds",label:"Ripresa dopo guasto del sensore",hint:"Dopo il ritorno del sensore le azioni sull'interruttore restano bloccate per tanti secondi.",unit:"s",min:0,max:900,step:1}];function et(i){let n=[];i.off_below<i.shutdown_min||n.push("La soglia di spenta deve essere minore dell'inizio della fascia di spegnimento."),i.shutdown_min>i.shutdown_max&&n.push("L'inizio della fascia di spegnimento non pu\xF2 superare la fine."),i.shutdown_max<i.ignition_above||n.push("La fascia di spegnimento deve stare sotto la soglia di accensione.");for(let t of[1,2,3])i[`p${t}_min`]>i[`p${t}_max`]&&n.push(`P${t}: la potenza col ventilatore al minimo non pu\xF2 superare quella al massimo.`);return n}function it(i,n,t,e){let o=Math.min(t,Math.max(n,i)),s=(String(e).split(".")[1]??"").length;return Number((Math.round(o/e)*e).toFixed(s))}var Y=["Lun","Mar","Mer","Gio","Ven","Sab","Dom"],Et=["L","M","M","G","V","S","D"],zt=[30,60,120,180,240,360];function D(i,n=!1){let t=/^(\d{1,2}):(\d{2})$/.exec(i.trim());if(!t||Number(t[2])>59)return null;let e=Number(t[1])*60+Number(t[2]);return e>=0&&e<=(n?1440:1439)?e:null}function st(i){if(i.days.length===0)return"Scegli almeno un giorno.";let n=D(i.start),t=D(i.end,!0);return n===null||t===null?"Orario non valido.":n===t?"Inizio e fine non possono coincidere.":null}function Mt(i){let n=D(i.start),t=D(i.end,!0);return n!==null&&t!==null&&t<=n}function Lt(i){let t=new Uint8Array(10080);for(let o of i){let s=D(o.start),a=D(o.end,!0);if(s===null||a===null||s===a)continue;let r=a>s?a-s:1440-s+a;for(let l of o.days)if(!(l<0||l>6))for(let h=0;h<r;h++)t[(l*1440+s+h)%10080]=1}let e=[];for(let o=0;o<7;o++){let s=[],a=null;for(let r=0;r<1440;r++){let l=t[o*1440+r]===1;l&&a===null?a=r:!l&&a!==null&&(s.push([a,r]),a=null)}a!==null&&s.push([a,1440]),e.push(s)}return e}function Ct(i){let n=[...new Set(i)].sort((t,e)=>t-e);return n.length===7?"Tutti i giorni":n.length===5&&n.join()==="0,1,2,3,4"?"Lun\u2013Ven":n.length===2&&n.join()==="5,6"?"Sab\u2013Dom":n.map(t=>Y[t]).join(" ")}function q(i,n){let t=new Date(i),e=new Date(n),o=l=>new Date(l.getFullYear(),l.getMonth(),l.getDate()).getTime(),s=Math.round((o(t)-o(e))/864e5),a=`${String(t.getHours()).padStart(2,"0")}:${String(t.getMinutes()).padStart(2,"0")}`,r=["dom","lun","mar","mer","gio","ven","sab"];return s===0?`oggi alle ${a}`:s===1?`domani alle ${a}`:`${r[t.getDay()]} ${t.getDate()} alle ${a}`}function At(i,n,t,e,o){let s=t?`${t.kind==="on"?"prossima accensione":"spegnimento"} ${q(t.time,o)}`:"";switch(i){case"timer":return{label:"Timer",tone:"accent",icon:"mdi:timer-outline",detail:e!==null?`si spegne ${q(e,o)} (tra ${j(e-o)})`:""};case"programma":return{label:"Programma attivo",tone:"success",icon:"mdi:calendar-check",detail:s};case"fuori_programma":return{label:"Manuale, fuori programma",tone:"warning",icon:"mdi:hand-back-right",detail:s?`il programma riprende: ${s}`:""};default:return{label:"Manuale",tone:"neutral",icon:"mdi:hand-back-right-outline",detail:n?"":"programmazione non attiva"}}}function Tt(){return{days:[0,1,2,3,4],start:"07:00",end:"09:00"}}function ot(i){let n=[];return i.slots.forEach((t,e)=>{let o=st(t);o&&n.push(`Fascia ${e+1}: ${o}`)}),n}function It(i,n){let[t,e]=W[n]??W.rosso,o=i==="accesa"||i==="accensione"||i==="spegnimento",s=i==="non_disponibile",a=i==="accesa"?"#ff8a2a":i==="accensione"?"#ff9d3c":i==="spegnimento"?"#4a7bd0":null,r=i==="accesa"?.55:i==="accensione"?.32:i==="spegnimento"?.18:0,m=i==="accesa"?`
    <path d="M94 186 C70 178 66 150 82 132 C84 144 92 146 94 138 C96 122 90 114 98 104 C104 122 124 134 118 160 C116 172 106 182 94 186Z" fill="#ffb21f"/>
    <path d="M94 186 C80 180 78 160 88 148 C90 156 96 158 97 150 C98 140 96 134 100 128 C106 144 114 156 108 170 C105 178 100 184 94 186Z" fill="#ff6a1a"/>
    <path d="M94 186 C86 182 86 170 92 162 C94 168 98 168 99 163 C103 170 102 180 94 186Z" fill="#fff0a8"/>
    <path d="M68 186 C58 178 60 164 68 158 C68 166 72 168 74 164 C78 172 76 182 68 186Z" fill="#ff8a1f"/>
    <path d="M120 186 C112 180 114 168 121 162 C121 170 125 172 127 167 C131 175 128 183 120 186Z" fill="#ff8a1f"/>`:i==="accensione"?`
    <path d="M94 186 C84 182 84 170 90 162 C92 168 96 168 98 162 C102 170 102 180 94 186Z" fill="#ffa21f"/>
    <path d="M94 186 C89 183 89 177 92 173 C94 176 96 176 97 173 C99 177 98 183 94 186Z" fill="#fff0a8"/>`+(i==="accensione"?'<rect x="79" y="180" width="30" height="4" rx="2" fill="#ff3b30"/><rect x="79" y="180" width="30" height="4" rx="2" fill="#ff7a6e" opacity="0.5"/>':""):i==="spegnimento"?`
    <path d="M94 186 C86 183 86 174 91 168 C93 172 96 172 98 168 C101 174 101 182 94 186Z" fill="#6aa4ff" opacity="0.8"/>
    <path d="M94 186 C90 184 90 180 93 177 C95 179 96 179 97 177 C98 180 98 184 94 186Z" fill="#c9e0ff" opacity="0.8"/>`:"",x=o?i==="spegnimento"?"#7fb2ff":"#ffcf5a":"#1b2028",k=i==="accesa"?"ON":i==="accensione"?"ACC":i==="spegnimento"?"OFF":"",E=[0,1,2,3,4,5,6].map(_=>`<rect x="40" y="${54+_*4.8}" width="108" height="2.4" rx="1.2" fill="#0f1217"/>`).join("");return`<svg viewBox="0 0 188 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stufa a pellet ${i}">
  <defs>
    <linearGradient id="spBody" x1="0" x2="1"><stop offset="0" stop-color="#2a2f38"/><stop offset=".5" stop-color="#3a414d"/><stop offset="1" stop-color="#2a2f38"/></linearGradient>
    <linearGradient id="spTile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${e}"/><stop offset="1" stop-color="${t}"/></linearGradient>
    <linearGradient id="spGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14181e"/><stop offset="1" stop-color="#0b0d11"/></linearGradient>
    <radialGradient id="spGlow" cx=".5" cy=".85" r=".7"><stop offset="0" stop-color="${a??"#000"}" stop-opacity="${r}"/><stop offset="1" stop-color="${a??"#000"}" stop-opacity="0"/></radialGradient>
    <clipPath id="spGlassClip"><rect x="53" y="100" width="82" height="88" rx="6"/></clipPath>
  </defs>
  <ellipse cx="94" cy="326" rx="78" ry="8" fill="#000" opacity="0.18"/>
  <rect x="85" y="6" width="18" height="40" rx="3" fill="#2b2f36"/>
  <rect x="85" y="6" width="5" height="40" rx="2" fill="#4a505b" opacity="0.6"/>
  <rect x="10" y="42" width="168" height="12" rx="6" fill="#20242b"/>
  <path d="M12 54 H176 C180 54 182 58 182 62 V292 C182 300 176 306 168 306 H20 C12 306 6 300 6 292 V62 C6 58 8 54 12 54Z" fill="url(#spBody)"/>
  <rect x="14" y="60" width="8" height="226" rx="3" fill="url(#spTile)"/>
  <rect x="166" y="60" width="8" height="226" rx="3" fill="url(#spTile)"/>
  <g stroke="#000" stroke-opacity="0.18" stroke-width="0.8">${[0,1,2,3,4,5,6,7,8,9,10].map(_=>`<line x1="14" x2="22" y1="${80+_*20}" y2="${80+_*20}"/><line x1="166" x2="174" y1="${80+_*20}" y2="${80+_*20}"/>`).join("")}</g>
  <rect x="38" y="50" width="112" height="40" rx="4" fill="#161a20"/>${E}
  <rect x="44" y="88" width="100" height="126" rx="8" fill="#1d2128"/>
  <rect x="53" y="100" width="82" height="88" rx="6" fill="url(#spGlass)"/>
  <g clip-path="url(#spGlassClip)">
    ${a?'<rect x="53" y="100" width="82" height="88" fill="url(#spGlow)"/>':""}
    ${m}
    <path d="M60 104 L80 104 L58 150 Z" fill="#fff" opacity="0.06"/>
  </g>
  <rect x="53" y="100" width="82" height="88" rx="6" fill="none" stroke="#5b626e" stroke-width="1.5"/>
  <rect x="141" y="130" width="6" height="30" rx="3" fill="#b9bec8"/>
  <rect x="38" y="216" width="112" height="32" rx="6" fill="#1a1e24"/>
  <circle cx="66" cy="232" r="8" fill="#9aa1ad"/><circle cx="66" cy="232" r="8" fill="none" stroke="#5b626e"/><line x1="66" y1="232" x2="66" y2="226" stroke="#20242b" stroke-width="2" stroke-linecap="round"/>
  <circle cx="122" cy="232" r="8" fill="#9aa1ad"/><circle cx="122" cy="232" r="8" fill="none" stroke="#5b626e"/><line x1="122" y1="232" x2="127" y2="228" stroke="#20242b" stroke-width="2" stroke-linecap="round"/>
  <rect x="82" y="222" width="24" height="20" rx="3" fill="${x}"/>
  ${k?`<text x="94" y="236" text-anchor="middle" font-family="monospace" font-size="9" font-weight="700" fill="#10141a">${k}</text>`:""}
  <rect x="56" y="254" width="76" height="30" rx="5" fill="#222730"/>
  <rect x="62" y="262" width="64" height="4" rx="2" fill="#0f1217"/>
  <rect x="82" y="270" width="24" height="5" rx="2.5" fill="#9aa1ad"/>
  <rect x="20" y="294" width="148" height="12" rx="5" fill="#161a20"/>
  ${s?'<rect x="6" y="42" width="176" height="264" rx="14" fill="#9aa1ad" opacity="0.55"/><text x="94" y="190" text-anchor="middle" font-family="sans-serif" font-size="64" font-weight="700" fill="#fff">?</text>':""}
</svg>`}var L=$`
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
`;var G=class extends z{constructor(){super(...arguments);this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}render(){if(!this.hass||!this.info)return u;let t=this.info.entities,e=t.stato?this.hass.states[t.stato]:void 0,o=B(e?.state??this.info.state),s=e?.attributes??{},a=s.da??this.info.since,r=s.interruttore==="acceso"?!0:s.interruttore==="spento"?!1:null,l=s.presa==="accesa"?!0:s.presa==="spenta"?!1:null,h=f=>t[f]?R(this.hass.states[t[f]]?.state):null,b=yt({state:o,power:R(s.potenza)??this.info.power,sinceMs:a?Date.parse(a):null,switchOn:r,plugOn:l,blocked:s.azioni_bloccate===!0,ignitionsToday:h("accensioni_oggi"),hoursToday:h("ore_in_funzione_oggi"),lastOn:null,lastOff:null,settings:this.info.settings},Date.now());return c`
      <div class="backdrop" @click=${f=>f.target===f.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Stato stufa">
          <div class="head">
            <div class="title">Stato della stufa</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="badge ${Z[o]}">${O[o]}</div>
            ${b.map(f=>c`<div class="line ${f.tone}"><ha-icon icon=${f.icon}></ha-icon><span>${f.text}</span></div>`)}
          </div>
        </div>
      </div>
    `}};G.styles=[L,$`
      .badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        font-weight: 600;
        font-size: 0.85rem;
        margin-bottom: 10px;
        background: var(--secondary-background-color, #eee);
      }
      .badge.success { background: rgba(22, 163, 74, 0.18); color: #166534; }
      .badge.warning { background: rgba(245, 158, 11, 0.2); color: #92400e; }
      .badge.accent { background: rgba(96, 165, 250, 0.2); color: #1e40af; }
      .badge.danger { background: rgba(220, 38, 38, 0.15); color: #b91c1c; }
      .line {
        display: flex;
        gap: 10px;
        align-items: flex-start;
        padding: 9px 0;
        border-top: 1px solid var(--divider-color, #eee);
        line-height: 1.35;
        font-size: 0.93rem;
      }
      .line ha-icon { --mdc-icon-size: 20px; flex: none; margin-top: 1px; color: var(--secondary-text-color, #727272); }
      .line.ok ha-icon { color: #16a34a; }
      .line.warn ha-icon { color: #d97706; }
      .line.bad ha-icon { color: #dc2626; }
    `],p([y({attribute:!1})],G.prototype,"hass",2),p([y({attribute:!1})],G.prototype,"info",2);customElements.get("stufa-info-dialog")||customElements.define("stufa-info-dialog",G);var nt=[{id:"6h",label:"6 ore",ms:6*36e5},{id:"24h",label:"24 ore",ms:24*36e5},{id:"3d",label:"3 giorni",ms:3*864e5},{id:"7d",label:"7 giorni",ms:7*864e5}],H=220,F=10,C=40,jt=22,X=12,S=class extends z{constructor(){super(...arguments);this._range="24h";this._loading=!1;this._error="";this._w=640;this._hover=null;this._values=[];this._segs=[];this._t0=0;this._t1=0;this._n=240;this._raw=[];this._rawStates=[];this._seq=0;this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._timer=window.setInterval(()=>void this._load(),6e4),this._load()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._ro?.disconnect(),this._timer&&window.clearInterval(this._timer)}firstUpdated(){let t=this.renderRoot.querySelector(".chartwrap");t&&(this._ro=new ResizeObserver(e=>{let o=Math.floor(e[0]?.contentRect.width??640);o>100&&Math.abs(o-this._w)>2&&(this._w=o,this._recompute())}),this._ro.observe(t))}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}async _history(t,e,o){return this.hass.callWS({type:"history/history_during_period",start_time:new Date(e).toISOString(),end_time:new Date(o).toISOString(),entity_ids:t,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0})}async _load(){if(!this.hass||!this.info)return;let t=++this._seq,e=nt.find(r=>r.id===this._range)??nt[1],o=Date.now(),s=o-e.ms,a=[this.info.sources.power_sensor];this.info.entities.stato&&a.push(this.info.entities.stato),this._loading=!0;try{let r=await this._history(a,s,o);if(t!==this._seq)return;this._t0=s,this._t1=o,this._raw=mt(r[this.info.sources.power_sensor]),this._rawStates=this.info.entities.stato?r[this.info.entities.stato]??[]:[],this._error="",this._recompute()}catch(r){t===this._seq&&(this._error=`Impossibile leggere lo storico: ${r instanceof Error?r.message:String(r)}`)}finally{t===this._seq&&(this._loading=!1)}}_recompute(){this._t1&&(this._n=Math.max(60,Math.min(480,Math.floor((this._w-C-8)/2))),this._values=ft(this._raw,this._t0,this._t1,this._n,30*6e4),this._segs=U(this._rawStates,this._t0,this._t1))}_setRange(t){this._range=t,this._hover=null,this._load()}_move(t){let o=t.currentTarget.getBoundingClientRect(),s=t.clientX-o.left,a=Math.round((s-C)/(this._w-C-8)*(this._n-1));this._hover=a>=0&&a<this._n?a:null}render(){if(!this.info)return u;let t=this.info.settings,e=this._values.filter(d=>d!==null),o=Math.max(t.ignition_above*1.1,...e.length?e:[0]),s=gt(0,o,5),a=this._w,r=a-C-8,l=F+H+X+jt+6,h=d=>C+(this._n<=1?0:d/(this._n-1)*r),b=d=>F+H-(d-s.min)/(s.max-s.min||1)*H,f=d=>C+(d-this._t0)/(this._t1-this._t0||1)*r,m=[{v:t.off_below,c:w.spenta,l:"spenta"},{v:t.shutdown_min,c:w.spegnimento,l:"spegnimento"},{v:t.shutdown_max,c:w.spegnimento,l:""},{v:t.ignition_above,c:w.accensione,l:"accensione"}],x=this._hover,k=x!==null&&this._n>1?this._t0+x/(this._n-1)*(this._t1-this._t0):null,E=x!==null?this._values[x]:null,_=k!==null?ht(this._segs,k):null;return c`
      <div class="backdrop" @click=${d=>d.target===d.currentTarget&&this._close()}>
        <div class="panel wide" role="dialog" aria-modal="true" aria-label="Grafici stufa">
          <div class="head">
            <div class="title">Grafici della stufa</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="ranges">
              ${nt.map(d=>c`<button class=${d.id===this._range?"chip on":"chip"} @click=${()=>this._setRange(d.id)}>${d.label}</button>`)}
              ${this._loading?c`<span class="load">aggiorno…</span>`:u}
            </div>
            <div class="chartwrap">
              <div class="tip">
                ${k!==null?c`<b>${xt(k)}</b> · ${E!==null?`${v(E,0)} W`:"nessun dato"}${_?c` · <span style="color:${w[_]==="transparent"?"inherit":w[_]}">${O[_]}</span>`:u}`:c`<span class="muted">Passa sopra il grafico per leggere i valori</span>`}
              </div>
              <svg width=${a} height=${l} viewBox="0 0 ${a} ${l}" @pointermove=${d=>this._move(d)} @pointerleave=${()=>this._hover=null}>
                ${s.ticks.map(d=>N`
                  <line x1=${C} x2=${a-8} y1=${b(d)} y2=${b(d)} stroke="var(--divider-color,#ddd)" stroke-width="1" />
                  <text x=${C-6} y=${b(d)+4} text-anchor="end" class="ax">${v(d)}</text>`)}
                ${m.map(d=>N`<line x1=${C} x2=${a-8} y1=${b(d.v)} y2=${b(d.v)} stroke=${d.c} stroke-width="1.2" stroke-dasharray="5 4" opacity="0.9" />
                  ${d.l?N`<text x=${a-10} y=${b(d.v)-3} text-anchor="end" class="th" fill=${d.c}>${d.l} ${v(d.v,d.v%1?1:0)} W</text>`:u}`)}
                <path d=${_t(this._values,h,b)} fill="none" stroke="var(--primary-color,#03a9f4)" stroke-width="1.8" stroke-linejoin="round" />
                ${x!==null&&E!==null?N`<line x1=${h(x)} x2=${h(x)} y1=${F} y2=${F+H} stroke="var(--secondary-text-color,#888)" stroke-width="1" /><circle cx=${h(x)} cy=${b(E)} r="4" fill="var(--primary-color,#03a9f4)" />`:u}
                ${this._segs.map(d=>N`<rect x=${f(d.from)} y=${F+H+4} width=${Math.max(1,f(d.to)-f(d.from))} height=${X} fill=${w[d.state]==="transparent"?"#9aa1ad":w[d.state]} opacity=${d.state==="non_disponibile"?.35:.9} />`)}
                ${vt(this._t0,this._t1).map(d=>N`
                  <line x1=${f(d.t)} x2=${f(d.t)} y1=${F+H+X+4} y2=${F+H+X+8} stroke="var(--secondary-text-color,#888)" />
                  <text x=${f(d.t)} y=${l-4} text-anchor="middle" class=${d.major?"ax maj":"ax"}>${d.label}</text>`)}
              </svg>
              <div class="legend">
                ${["spenta","accensione","accesa","spegnimento"].map(d=>c`<span><i style="background:${w[d]}"></i>${O[d]}</span>`)}
              </div>
            </div>
            ${this._error?c`<div class="err">${this._error}</div>`:u}
            ${!this._loading&&!this._error&&e.length===0?c`<div class="empty">Nessun dato di potenza nel periodo.</div>`:u}
          </div>
        </div>
      </div>
    `}};S.styles=[L,$`
      .ranges { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
      .chip { border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; border-radius: 999px; padding: 5px 12px; font-size: 0.85rem; cursor: pointer; }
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
    `],p([y({attribute:!1})],S.prototype,"hass",2),p([y({attribute:!1})],S.prototype,"info",2),p([g()],S.prototype,"_range",2),p([g()],S.prototype,"_loading",2),p([g()],S.prototype,"_error",2),p([g()],S.prototype,"_w",2),p([g()],S.prototype,"_hover",2),p([g()],S.prototype,"_values",2),p([g()],S.prototype,"_segs",2);customElements.get("stufa-charts-dialog")||customElements.define("stufa-charts-dialog",S);var Gt={soglie:[{key:"shutdown_needs_switch_off",label:"Spegnimento solo con l'interruttore spento",hint:"La fascia di spegnimento vale solo se l'interruttore della stufa \xE8 spento; con l'interruttore acceso la stessa potenza vuol dire 'in funzione'."}],comportamento:[{key:"sync_switch_on",label:"Accendi l'interruttore quando la stufa parte",hint:"Se la stufa si accende da sola, l'interruttore della stufa si allinea."},{key:"sync_switch_off",label:"Spegni l'interruttore a stufa spenta",hint:"Dopo il periodo di grazia l'interruttore della stufa si spegne quando la stufa risulta spenta."},{key:"show_switch_button",label:"Pulsante di accensione sulla scheda",hint:"Mostra il pulsante per accendere e spegnere la stufa con il suo interruttore."}],notifiche:[{key:"notify_events",label:"Avvisa su accensione e spegnimento",hint:""},{key:"notify_sensor_problem",label:"Avvisa se il sensore non risponde",hint:""}]},M=class extends z{constructor(){super(...arguments);this._busy=!1;this._error="";this._msg="";this._suggest=null;this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._s={...this.info.settings},this._src={power_sensor:this.info.sources.power_sensor??"",switch:this.info.sources.switch??"",plug:this.info.sources.plug??"",energy_sensor:this.info.sources.energy_sensor??""}}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_set(t,e){this._s={...this._s,[t]:e},this._msg=""}_typed(t,e){let o=e.target.value.replace(",","."),s=Number(o);if(o.trim()===""||!Number.isFinite(s)){e.target.value=String(this._s[t.key]);return}this._set(t.key,it(s,t.min,t.max,t.step))}_step(t,e){this._set(t.key,it(this._s[t.key]+e*t.step,t.min,t.max,t.step))}async _suggestFromHistory(){this._busy=!0,this._error="";try{this._suggest=await this.hass.callWS({type:"stufa_pellet/suggest",entry_id:this.info.entry_id,days:14})}catch(t){this._error=`Non riesco a leggere lo storico: ${t instanceof Error?t.message:String(t)}`}finally{this._busy=!1}}_applySuggestion(){let t=this._suggest?.suggestion;if(!t)return;let e={...this._s};for(let o of["off_below","ignition_above","shutdown_min","shutdown_max"]){let s=t[o];typeof s=="number"&&(e[o]=s)}this._s=e,this._suggest=null,this._msg="Soglie proposte applicate: controlla e premi Salva."}async _save(){let t=et(this._s);if(t.length){this._error=t[0];return}if(!this._src.power_sensor){this._error="Il sensore di potenza \xE8 obbligatorio.";return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"stufa_pellet/update",entry_id:this.info.entry_id,settings:this._s,sources:this._src}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){this._error=`Impossibile salvare: ${e instanceof Error?e.message:String(e)}`}finally{this._busy=!1}}_entityRow(t,e,o,s){let a=`dl-${e}`,r=Object.keys(this.hass.states).filter(l=>o.includes(l.split(".")[0]));return c`
      <div class="row col">
        <div class="lab">${t}${s?c` <span class="req">obbligatorio</span>`:c` <span class="opt">facoltativo</span>`}</div>
        <input
          class="txt"
          list=${a}
          .value=${this._src[e]}
          placeholder=${o.join(" / ")+".nome"}
          @change=${l=>{this._src={...this._src,[e]:l.target.value.trim()}}}
        />
        <datalist id=${a}>${r.map(l=>c`<option value=${l}></option>`)}</datalist>
        ${this._src[e]&&!this.hass.states[this._src[e]]?c`<div class="hint warn">Entità non trovata in Home Assistant.</div>`:u}
      </div>
    `}_numRow(t){return c`
      <div class="row">
        <div class="t"><div class="lab">${t.label}</div><div class="hint">${t.hint}</div></div>
        <div class="num">
          <button class="st" aria-label="Diminuisci" @click=${()=>this._step(t,-1)}>−</button>
          <input type="text" inputmode="decimal" .value=${String(this._s[t.key])} aria-label=${t.label} @change=${e=>this._typed(t,e)} />
          <span class="unit">${t.unit}</span>
          <button class="st" aria-label="Aumenta" @click=${()=>this._step(t,1)}>+</button>
        </div>
      </div>
    `}_toggleRows(t){return Gt[t].map(e=>c`
        <div class="row">
          <div class="t"><div class="lab">${e.label}</div>${e.hint?c`<div class="hint">${e.hint}</div>`:u}</div>
          <button class=${this._s[e.key]?"sw on":"sw"} role="switch" aria-checked=${this._s[e.key]?"true":"false"} aria-label=${e.label} @click=${()=>this._set(e.key,!this._s[e.key])}><span class="knob"></span></button>
        </div>
      `)}render(){if(!this.hass||!this._s)return u;let t=et(this._s),e=this._suggest?.suggestion??null;return c`
      <div class="backdrop" @click=${o=>o.target===o.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Preferenze stufa">
          <div class="head">
            <div class="title">Preferenze della stufa</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="sec">Sensori</div>
            ${this._entityRow("Sensore di potenza (W)","power_sensor",["sensor"],!0)}
            ${this._entityRow("Interruttore di accensione della stufa (per esempio lo Shelly)","switch",["switch","input_boolean","light"],!1)}
            ${this._entityRow("Interruttore della presa (solo stato)","plug",["switch","input_boolean","light"],!1)}
            ${this._entityRow("Contatore di energia (kWh)","energy_sensor",["sensor"],!1)}

            <div class="sec">Soglie di potenza</div>
            ${wt.map(o=>this._numRow(o))}
            ${this._toggleRows("soglie")}
            <div class="row col">
              <button class="btn" ?disabled=${this._busy} @click=${()=>void this._suggestFromHistory()}>Suggerisci le soglie dallo storico</button>
              ${this._suggest?e?c`<div class="sugg">
                      Dai ${v(this._suggest.samples)} campioni degli ultimi ${this._suggest.days} giorni:
                      ${Object.entries(e).map(([o,s])=>c`<span class="pill">${o.replaceAll("_"," ")} ${v(s,1)} W</span>`)}
                      <div><button class="btn primary" @click=${()=>this._applySuggestion()}>Usa questi valori</button></div>
                    </div>`:c`<div class="hint">Lo storico non basta per proporre soglie: accendi e spegni la stufa almeno una volta con il sensore attivo.</div>`:u}
            </div>

            <div class="sec">Livelli P1-P3 e ventilatore</div>
            <div class="row col"><div class="hint">La scheda stima il livello di potenza (P1-P3) e la percentuale del ventilatore dalla potenza della presa, con la mediana degli ultimi 2 minuti (il picco di pulizia ogni 20 minuti non conta). Qui si indica quanto assorbe la stufa a ogni livello col ventilatore al minimo e al massimo: misurali con la stufa in funzione. Dove due livelli si sovrappongono (di solito P1 col ventilatore alto e P2 col ventilatore basso) la scheda mostra entrambi, per esempio «P1/P2», e la percentuale del ventilatore manca.</div></div>
            ${$t.map(o=>this._numRow(o))}

            <div class="sec">Comportamento</div>
            ${St.map(o=>this._numRow(o))}
            ${this._toggleRows("comportamento")}

            <div class="sec">Notifiche</div>
            ${this._toggleRows("notifiche")}
            <div class="row col">
              <div class="lab">Servizio di notifica</div>
              <input class="txt" .value=${this._s.notify_service} placeholder="notify.mobile_app_telefono (vuoto = notifica di Home Assistant)" @change=${o=>this._set("notify_service",o.target.value.trim())} />
            </div>

            <div class="sec">Aspetto</div>
            <div class="row col">
              <div class="lab">Colore delle ceramiche</div>
              <div class="tiles">
                ${Object.entries(W).map(([o,[s,a]])=>c`<button class=${this._s.tile_color===o?"tile on":"tile"} style="background:linear-gradient(135deg,${a},${s})" aria-label=${o} @click=${()=>this._set("tile_color",o)}><span>${o}</span></button>`)}
              </div>
            </div>

            ${t.length?c`<div class="err">${t[0]}</div>`:u}
            ${this._error?c`<div class="err">${this._error}</div>`:u}
            ${this._msg?c`<div class="okbox">${this._msg}</div>`:u}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||t.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>
    `}};M.styles=[L,$`
      .sec { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 16px 0 4px; }
      .sec:first-child { margin-top: 0; }
      .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0; border-top: 1px solid var(--divider-color, #eee); }
      .row.col { flex-direction: column; align-items: stretch; gap: 6px; }
      .t { flex: 1; min-width: 0; }
      .lab { font-size: 0.93rem; }
      .hint { font-size: 0.78rem; color: var(--secondary-text-color, #727272); margin-top: 2px; line-height: 1.3; }
      .hint.warn { color: #b45309; }
      .req, .opt { font-size: 0.7rem; color: var(--secondary-text-color, #727272); }
      .txt { width: 100%; box-sizing: border-box; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.9rem; }
      .num { display: flex; align-items: center; gap: 4px; flex: none; }
      .num input { width: 62px; text-align: center; padding: 6px 4px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.95rem; }
      .unit { width: 18px; font-size: 0.8rem; color: var(--secondary-text-color, #727272); }
      .st { width: 30px; height: 30px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 1.1rem; cursor: pointer; }
      .sw { flex: none; width: 44px; height: 26px; border-radius: 13px; border: 0; background: var(--disabled-color, #bdbdbd); position: relative; cursor: pointer; transition: background 0.2s; }
      .sw.on { background: var(--primary-color, #03a9f4); }
      .sw .knob { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
      .sw.on .knob { transform: translateX(18px); }
      .tiles { display: flex; gap: 10px; }
      .tile { flex: 1; height: 44px; border-radius: 10px; border: 2px solid transparent; cursor: pointer; color: #fff; font-size: 0.8rem; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5); text-transform: capitalize; }
      .tile.on { border-color: var(--primary-text-color, #222); }
      .sugg { font-size: 0.85rem; line-height: 1.9; }
      .pill { display: inline-block; padding: 1px 8px; margin: 0 4px 0 0; border-radius: 999px; background: var(--secondary-background-color, #eee); font-size: 0.78rem; }
    `],p([y({attribute:!1})],M.prototype,"hass",2),p([y({attribute:!1})],M.prototype,"info",2),p([g()],M.prototype,"_s",2),p([g()],M.prototype,"_src",2),p([g()],M.prototype,"_busy",2),p([g()],M.prototype,"_error",2),p([g()],M.prototype,"_msg",2),p([g()],M.prototype,"_suggest",2);customElements.get("stufa-settings-dialog")||customElements.define("stufa-settings-dialog",M);var A=class extends z{constructor(){super(...arguments);this._busy=!1;this._error="";this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._sch=JSON.parse(JSON.stringify(this.info.schedule))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_patch(t,e){this._sch={...this._sch,slots:this._sch.slots.map((o,s)=>s===t?{...o,...e}:o)}}_toggleDay(t,e){let o=this._sch.slots[t].days;this._patch(t,{days:o.includes(e)?o.filter(s=>s!==e):[...o,e].sort((s,a)=>s-a)})}_add(){this._sch={...this._sch,slots:[...this._sch.slots,Tt()]}}_remove(t){this._sch={...this._sch,slots:this._sch.slots.filter((e,o)=>o!==t)}}_duplicate(t){let e=JSON.parse(JSON.stringify(this._sch.slots[t]));this._sch={...this._sch,slots:[...this._sch.slots.slice(0,t+1),e,...this._sch.slots.slice(t+1)]}}async _save(){let t=ot(this._sch);if(t.length){this._error=t[0];return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"stufa_pellet/schedule",entry_id:this.info.entry_id,schedule:this._sch}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){let o=e instanceof Error?e.message:e?.message??String(e);this._error=`Impossibile salvare: ${o}`}finally{this._busy=!1}}_week(){let t=Lt(this._sch.slots);return c`
      <div class="week" aria-label="Vista della settimana">
        ${t.map((e,o)=>c`
            <div class="wd"><span>${Y[o]}</span>
              <div class="wbar">${e.map(([s,a])=>c`<i style="left:${s/1440*100}%;width:${(a-s)/1440*100}%"></i>`)}</div>
            </div>`)}
        <div class="wd axis"><span></span><div class="wax"><b>0</b><b>6</b><b>12</b><b>18</b><b>24</b></div></div>
      </div>`}render(){if(!this._sch)return u;let t=ot(this._sch);return c`
      <div class="backdrop" @click=${e=>e.target===e.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Programma stufa">
          <div class="head">
            <div class="title">Programma settimanale</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="row top">
              <div class="t"><div class="lab">Programmazione attiva</div>
                <div class="hint">Alle ore indicate l'interruttore della stufa si accende e si spegne. Se la accendi o la spegni a mano, il programma riprende alla fascia successiva.</div></div>
              <button class=${this._sch.enabled?"sw on":"sw"} role="switch" aria-checked=${this._sch.enabled?"true":"false"} aria-label="Programmazione attiva" @click=${()=>this._sch={...this._sch,enabled:!this._sch.enabled}}><span class="knob"></span></button>
            </div>

            ${this._week()}

            <div class="sec">Fasce</div>
            ${this._sch.slots.length===0?c`<div class="empty">Nessuna fascia: aggiungine una.</div>`:u}
            ${this._sch.slots.map((e,o)=>{let s=st(e);return c`
                <div class="slot ${s?"bad":""}">
                  <div class="days" role="group" aria-label="Giorni">
                    ${Et.map((a,r)=>c`<button class=${e.days.includes(r)?"day on":"day"} title=${Y[r]} aria-pressed=${e.days.includes(r)?"true":"false"} @click=${()=>this._toggleDay(o,r)}>${a}</button>`)}
                  </div>
                  <div class="times">
                    <label>Accendi<input type="time" .value=${e.start} @change=${a=>this._patch(o,{start:a.target.value})} /></label>
                    <label>Spegni<input type="time" .value=${e.end} @change=${a=>this._patch(o,{end:a.target.value})} /></label>
                    <span class="grow"></span>
                    <button class="mini" aria-label="Duplica fascia" title="Duplica" @click=${()=>this._duplicate(o)}>⧉</button>
                    <button class="mini del" aria-label="Elimina fascia" title="Elimina" @click=${()=>this._remove(o)}>🗑</button>
                  </div>
                  <div class="sum">${s??`${Ct(e.days)}${Mt(e)?" \xB7 finisce il giorno dopo":""}`}</div>
                </div>`})}
            <button class="btn" @click=${()=>this._add()}>+ Aggiungi fascia</button>

            ${t.length?c`<div class="err">${t[0]}</div>`:u}
            ${this._error?c`<div class="err">${this._error}</div>`:u}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||t.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>
    `}};A.styles=[L,$`
      .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 4px 0 12px; }
      .t { flex: 1; min-width: 0; }
      .lab { font-size: 0.95rem; font-weight: 500; }
      .hint { font-size: 0.78rem; color: var(--secondary-text-color, #727272); margin-top: 2px; line-height: 1.3; }
      .sw { flex: none; width: 44px; height: 26px; border-radius: 13px; border: 0; background: var(--disabled-color, #bdbdbd); position: relative; cursor: pointer; transition: background 0.2s; }
      .sw.on { background: var(--primary-color, #03a9f4); }
      .sw .knob { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
      .sw.on .knob { transform: translateX(18px); }
      .week { margin: 4px 0 12px; padding: 10px 12px; border-radius: 12px; background: var(--secondary-background-color, #f2f2f2); }
      .wd { display: flex; align-items: center; gap: 8px; margin: 3px 0; font-size: 0.75rem; }
      .wd span { width: 28px; color: var(--secondary-text-color, #727272); }
      .wbar { position: relative; flex: 1; height: 10px; border-radius: 5px; background: rgba(127, 127, 127, 0.18); overflow: hidden; }
      .wbar i { position: absolute; top: 0; bottom: 0; background: #ef4444; opacity: 0.85; }
      .wax { flex: 1; display: flex; justify-content: space-between; font-size: 0.65rem; color: var(--secondary-text-color, #727272); }
      .wax b { font-weight: 400; }
      .sec { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 8px 0 6px; }
      .slot { padding: 10px; margin-bottom: 8px; border: 1px solid var(--divider-color, #ddd); border-radius: 12px; }
      .slot.bad { border-color: #dc2626; }
      .days { display: flex; gap: 5px; margin-bottom: 8px; }
      .day { width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; font-size: 0.85rem; cursor: pointer; }
      .day.on { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
      .times { display: flex; align-items: flex-end; gap: 10px; flex-wrap: wrap; }
      .times label { display: flex; flex-direction: column; font-size: 0.72rem; color: var(--secondary-text-color, #727272); gap: 2px; }
      .times input { padding: 6px 8px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); font-size: 0.95rem; }
      .grow { flex: 1; }
      .mini { border: 1px solid var(--divider-color, #ccc); background: transparent; color: inherit; border-radius: 8px; width: 34px; height: 34px; cursor: pointer; font-size: 0.95rem; }
      .sum { margin-top: 6px; font-size: 0.78rem; color: var(--secondary-text-color, #727272); }
      .slot.bad .sum { color: #b91c1c; }
    `],p([y({attribute:!1})],A.prototype,"hass",2),p([y({attribute:!1})],A.prototype,"info",2),p([g()],A.prototype,"_sch",2),p([g()],A.prototype,"_busy",2),p([g()],A.prototype,"_error",2);customElements.get("stufa-schedule-dialog")||customElements.define("stufa-schedule-dialog",A);var Kt=i=>i<60?`${i} min`:i%60===0?`${i/60} h`:`${Math.floor(i/60)} h ${i%60} min`,T=class extends z{constructor(){super(...arguments);this._custom="";this._busy=!1;this._error="";this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}async _start(t){if(!Number.isInteger(t)||t<0||t>1440){this._error="Scegli un tempo tra 1 minuto e 24 ore.";return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"stufa_pellet/timer",entry_id:this.info.entry_id,minutes:t}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){let o=e instanceof Error?e.message:e?.message??String(e);this._error=`Impossibile avviare il timer: ${o}`}finally{this._busy=!1}}render(){if(!this.info)return u;let t=this.info.timer_until?Date.parse(this.info.timer_until):null,e=Date.now(),o=Number(this._custom.replace(",","."));return c`
      <div class="backdrop" @click=${s=>s.target===s.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Timer stufa">
          <div class="head">
            <div class="title">Timer</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${t!==null&&t>e?c`<div class="active">Timer in corso: la stufa si spegne ${q(t,e)} (tra ${j(t-e)}).
                  <div><button class="btn" ?disabled=${this._busy} @click=${()=>void this._start(0)}>Annulla il timer</button></div></div>`:u}
            <div class="lab">Accendi ora e spegni dopo</div>
            <div class="chips">
              ${zt.map(s=>c`<button class="chip" ?disabled=${this._busy} @click=${()=>void this._start(s)}>${Kt(s)}</button>`)}
            </div>
            <div class="custom">
              <input type="text" inputmode="numeric" placeholder="minuti" .value=${this._custom} @input=${s=>this._custom=s.target.value} aria-label="Minuti" />
              <button class="btn primary" ?disabled=${this._busy||!(o>=1)} @click=${()=>void this._start(Math.round(o))}>Avvia</button>
            </div>
            <div class="hint">Il timer accende subito l'interruttore e lo spegne alla scadenza; durante il timer le fasce del programma non intervengono.</div>
            ${this._error?c`<div class="err">${this._error}</div>`:u}
          </div>
        </div>
      </div>
    `}};T.styles=[L,$`
      .lab { font-size: 0.95rem; font-weight: 500; margin-bottom: 8px; }
      .chips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .chip { padding: 12px 6px; border-radius: 12px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; font-size: 0.95rem; cursor: pointer; }
      .chip:hover { border-color: var(--primary-color, #03a9f4); }
      .custom { display: flex; gap: 8px; margin: 12px 0; }
      .custom input { flex: 1; padding: 9px 10px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; font-size: 0.95rem; }
      .hint { font-size: 0.78rem; color: var(--secondary-text-color, #727272); line-height: 1.35; }
      .active { padding: 10px 12px; margin-bottom: 14px; border-radius: 12px; background: rgba(96, 165, 250, 0.16); font-size: 0.9rem; }
      .active .btn { margin-top: 8px; }
    `],p([y({attribute:!1})],T.prototype,"hass",2),p([y({attribute:!1})],T.prototype,"info",2),p([g()],T.prototype,"_custom",2),p([g()],T.prototype,"_busy",2),p([g()],T.prototype,"_error",2);customElements.get("stufa-timer-dialog")||customElements.define("stufa-timer-dialog",T);var at=24*36e5,I=class extends z{constructor(){super(...arguments);this._config={type:"custom:stufa-pellet-card"};this._info=null;this._error="";this._segs=[];this._now=Date.now();this._loadedAt=0;this._timelineAt=0;this._loading=!1;this._syncers=new Set}setConfig(t){this._config={...t},this.toggleAttribute("compact",t.compact===!0),this._info=null,this._loadedAt=0}getCardSize(){return 6}static getStubConfig(){return{type:"custom:stufa-pellet-card"}}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this._now=Date.now(),15e3)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick)}updated(){this.hass&&!this._loading&&(!this._info||Date.now()-this._loadedAt>5*6e4)&&this._loadInfo(),this._info&&Date.now()-this._timelineAt>5*6e4&&this._loadTimeline()}async _loadInfo(){this._loading=!0;try{let t={type:"stufa_pellet/info"};this._config.entry_id&&(t.entry_id=this._config.entry_id),this._info=await this.hass.callWS(t),this._error=""}catch(t){let e=t instanceof Error?t.message:t?.message??String(t);this._error=`Stufa non configurata o integrazione non caricata (${e}).`}finally{this._loadedAt=Date.now(),this._loading=!1}}async _loadTimeline(){let t=this._info?.entities.stato;if(!t)return;this._timelineAt=Date.now();let e=Date.now(),o=e-at;try{let s=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(o).toISOString(),end_time:new Date(e).toISOString(),entity_ids:[t],include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0});this._segs=U(s[t],o,e)}catch{this._timelineAt=0}}async _open(t){if(!this._info)return;if(t==="stufa-schedule-dialog"||t==="stufa-timer-dialog"||t==="stufa-settings-dialog"){for(;this._loading;)await new Promise(s=>setTimeout(s,50));if(await this._loadInfo(),!this._info)return}let e=document.createElement(t);e.hass=this.hass,e.info=this._info,e.addEventListener("saved",()=>{this._loadedAt=0,this._timelineAt=0,this._loadInfo()}),document.body.appendChild(e);let o=()=>{e.isConnected&&(e.hass=this.hass)};this._syncers.add(o),e.addEventListener("closed",()=>this._syncers.delete(o))}willUpdate(){for(let t of this._syncers)t()}_toggleSwitch(){let t=this._info?.sources.switch;t&&this.hass.callService("homeassistant","toggle",{entity_id:t})}_live(){let t=this._info,e=t.entities,o=e.stato?this.hass.states[e.stato]:void 0,s=o?.attributes??{},a=B(o?.state??t.state),r=R(s.potenza)??R(this.hass.states[t.sources.power_sensor]?.state),l=s.da??t.since,h=t.sources.switch?this.hass.states[t.sources.switch]?.state:void 0,b=t.sources.plug?this.hass.states[t.sources.plug]?.state:void 0,f=K=>e[K]?R(this.hass.states[e[K]]?.state):null,m=e.modo?this.hass.states[e.modo]:void 0,x=m?.attributes??{},k=["programma","manuale","fuori_programma","timer"].includes(String(m?.state))?m.state:t.mode,E=x.prossimo_evento??t.next_event?.time??null,_=x.prossima_azione?x.prossima_azione==="accensione"?"on":"off":t.next_event?.kind??"off",d=x.timer_fino??t.timer_until;return{mode:k,scheduleEnabled:x.programmazione_attiva===!0||m===void 0&&t.schedule.enabled,next:E?{kind:_,time:Date.parse(E)}:null,timerUntil:d?Date.parse(d):null,state:a,power:r,sinceMs:l?Date.parse(l):null,switchOn:h==="on"?!0:h==="off"?!1:null,plugOn:b==="on"?!0:b==="off"?!1:null,blocked:s.azioni_bloccate===!0,level:typeof s.livello=="string"?s.livello:null,fan:R(s.ventilatore),ignitions:f("accensioni_oggi"),hours:f("ore_in_funzione_oggi"),energy:f("energia_oggi")}}_tile(t,e,o,s=""){return c`<div class="tile"><ha-icon icon=${t}></ha-icon><div class="v">${o}</div><div class="l">${e}</div>${s?c`<div class="s">${s}</div>`:u}</div>`}render(){if(!this.hass)return u;let t=this._config.title??this._info?.title??"Stufa a pellet";if(this._error&&!this._info)return c`<ha-card><div class="pad"><div class="title">${t}</div><div class="errbox">${this._error}</div></div></ha-card>`;if(!this._info)return c`<ha-card><div class="pad"><div class="title">${t}</div><div class="muted">Carico…</div></div></ha-card>`;let e=this._info,o=e.settings,s=this._live(),a=pt(s.power,o),r=Z[s.state],l=s.sinceMs!==null?j(this._now-s.sinceMs):"",h=this._now-at,b=m=>Math.min(100,Math.max(0,(m-h)/at*100)),f=this._config.compact===!0;return c`
      <ha-card class=${f?"compact-host":""}>
        <div class=${f?"pad compact":"pad"}>
          <div class="top">
            <div class="title">${t}</div>
            <div class="pill ${r}"><i></i>${O[s.state]}${l&&s.state!=="non_disponibile"?c`<span class="since"> · da ${l}</span>`:u}</div>
          </div>

          ${e.sources.switch?(()=>{let m=At(s.mode,s.scheduleEnabled,s.next,s.timerUntil,this._now);return c`<div class="mode ${m.tone}"><ha-icon icon=${m.icon}></ha-icon><span class="ml">${m.label}</span>${m.detail?c`<span class="md">· ${m.detail}</span>`:u}</div>`})():u}

          <div class="main">
            <div class="stove">${V(It(s.state,o.tile_color))}</div>
            <div class="side">
              <div class="power">
                <div class="pw">
                  <div class="big">${v(s.power,s.power!==null&&s.power%1?1:0)}<span> W</span></div>
                  <div class="muted">potenza della presa</div>
                </div>
                ${s.level?c`<div class="est" role="img" aria-label=${kt(s.level,s.fan)} title="Stima dalla potenza assorbita (mediana degli ultimi 2 minuti)">
                      <div class="lg">${V(lt(tt(s.level)))}</div>
                      <div class="fan">
                        <div class="fanicon" style=${`--spin:${rt(s.fan)??1.5}s`}>${V(ct())}</div>
                        <div class="fv">${s.fan===null?"\u2013":`${Math.round(s.fan)} %`}</div>
                      </div>
                    </div>`:u}
              </div>
              <div class="gauge" aria-label="Potenza e soglie">
                <div class="bar">
                  ${a.zones.map(m=>c`<div class="zone" style="left:${m.from}%;width:${Math.max(.8,m.to-m.from)}%;background:${m.color}" title=${m.label}></div>`)}
                  ${a.marker!==null?c`<div class="mark" style="left:${a.marker}%"></div>`:u}
                </div>
                <div class="ticks">${a.ticks.map(m=>c`<span style="left:${m.at}%">${m.label}</span>`)}</div>
              </div>
              <div class="tiles">
                ${this._tile("mdi:fire-circle",f?"Accensioni":"Accensioni oggi",s.ignitions!==null?v(s.ignitions):"\u2013")}
                ${this._tile("mdi:clock-outline",f?"In funzione":"In funzione oggi",s.hours!==null?`${v(s.hours,1)} h`:"\u2013")}
                ${e.sources.switch?this._tile("mdi:toggle-switch","Interruttore",s.switchOn===null?"\u2013":s.switchOn?"Acceso":"Spento",s.blocked?"azioni bloccate":""):u}
                ${e.sources.plug?this._tile(s.plugOn===!1?"mdi:power-plug-off":"mdi:power-plug","Presa",s.plugOn===null?"\u2013":s.plugOn?"Accesa":"Spenta"):u}
                ${s.energy!==null?this._tile("mdi:lightning-bolt",f?"Energia":"Energia oggi",`${v(s.energy,2)} kWh`):u}
              </div>
            </div>
          </div>

          <div class="tl">
            <div class="tlh"><span>Ultime 24 ore</span><span class="muted">${this._segs.length===0?"nessun dato":""}</span></div>
            <div class="tlbar">
              ${this._segs.map(m=>c`<div class="seg" title=${O[m.state]} style="left:${b(m.from)}%;width:${Math.max(.3,b(m.to)-b(m.from))}%;background:${w[m.state]==="transparent"?"#9aa1ad":w[m.state]}"></div>`)}
            </div>
            <div class="tlt"><span>24 h fa</span><span>12 h fa</span><span>ora</span></div>
          </div>

          <div class="actions">
            <button class="btn" @click=${()=>void this._open("stufa-info-dialog")}><ha-icon icon="mdi:information-outline"></ha-icon>Stato</button>
            <button class="btn" @click=${()=>void this._open("stufa-charts-dialog")}><ha-icon icon="mdi:chart-line"></ha-icon>Grafici</button>
            ${e.sources.switch?c`<button class="btn" @click=${()=>void this._open("stufa-schedule-dialog")}><ha-icon icon="mdi:calendar-clock"></ha-icon>Programma</button>
                <button class="btn" @click=${()=>void this._open("stufa-timer-dialog")}><ha-icon icon="mdi:timer-outline"></ha-icon>Timer</button>`:u}
            ${o.show_switch_button&&e.sources.switch?c`<button class=${s.switchOn?"btn plug on":"btn plug"} title="Tocca per accendere o spegnere la stufa" @click=${()=>this._toggleSwitch()} aria-pressed=${s.switchOn?"true":"false"}><ha-icon icon="mdi:power"></ha-icon>${f?s.switchOn?"Acceso":"Spento":s.switchOn?"Interruttore acceso":"Interruttore spento"}</button>`:u}
            <span class="grow"></span>
            <button class="btn icon" aria-label="Preferenze" @click=${()=>void this._open("stufa-settings-dialog")}><ha-icon icon="mdi:cog"></ha-icon></button>
          </div>
        </div>
      </ha-card>
    `}};I.styles=$`
    :host { display: block; }
    ha-card { overflow: hidden; }
    .pad { padding: 14px 16px 16px; }
    .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
    .title { font-size: 1.15rem; font-weight: 600; }
    .muted { color: var(--secondary-text-color, #727272); font-size: 0.8rem; }
    .power { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; }
    .est { display: flex; align-items: center; gap: 12px; }
    .lg { width: 78px; color: var(--primary-text-color, #212121); }
    .lg svg { width: 100%; height: auto; display: block; }
    .fan { display: flex; align-items: center; gap: 6px; }
    .fanicon { width: 34px; height: 34px; color: var(--secondary-text-color, #727272); }
    .fanicon svg { width: 100%; height: 100%; display: block; animation: spin var(--spin, 2s) linear infinite; }
    .fv { font-size: 1.05rem; font-weight: 600; white-space: nowrap; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .fanicon svg { animation: none; } }
    .compact .lg { width: 66px; }
    .compact .fanicon { width: 28px; height: 28px; }
    .compact .fv { font-size: 0.95rem; }
    .errbox { margin-top: 8px; padding: 10px; border-radius: 10px; background: rgba(220, 38, 38, 0.1); color: #b91c1c; font-size: 0.9rem; }
    .pill { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px; font-size: 0.85rem; font-weight: 600; background: var(--secondary-background-color, #eee); }
    .pill i { width: 9px; height: 9px; border-radius: 50%; background: #9aa1ad; }
    .pill .since { font-weight: 400; opacity: 0.8; }
    .pill.success { background: rgba(22, 163, 74, 0.16); color: #166534; } .pill.success i { background: #16a34a; }
    .pill.warning { background: rgba(245, 158, 11, 0.2); color: #92400e; } .pill.warning i { background: #f59e0b; }
    .pill.accent { background: rgba(96, 165, 250, 0.2); color: #1e40af; } .pill.accent i { background: #60a5fa; }
    .pill.danger { background: rgba(220, 38, 38, 0.14); color: #b91c1c; } .pill.danger i { background: #dc2626; }
    .mode { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; padding: 8px 12px; margin-bottom: 12px; border-radius: 12px; font-size: 0.88rem; background: var(--secondary-background-color, #f2f2f2); }
    .mode ha-icon { --mdc-icon-size: 18px; }
    .mode .ml { font-weight: 600; }
    .mode .md { color: var(--secondary-text-color, #727272); }
    .mode.success { background: rgba(22, 163, 74, 0.13); } .mode.success ha-icon, .mode.success .ml { color: #166534; }
    .mode.warning { background: rgba(245, 158, 11, 0.16); } .mode.warning ha-icon, .mode.warning .ml { color: #92400e; }
    .mode.accent { background: rgba(96, 165, 250, 0.16); } .mode.accent ha-icon, .mode.accent .ml { color: #1e40af; }
    .main { display: flex; gap: 16px; align-items: stretch; }
    .stove { flex: 0 0 34%; max-width: 190px; min-width: 110px; }
    .stove svg { width: 100%; height: auto; display: block; }
    .side { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12px; justify-content: center; }
    .big { font-size: 2.4rem; font-weight: 700; line-height: 1; }
    .big span { font-size: 1rem; font-weight: 500; color: var(--secondary-text-color, #727272); }
    .gauge { position: relative; padding-bottom: 18px; }
    .bar { position: relative; height: 12px; border-radius: 6px; background: var(--secondary-background-color, #e6e6e6); overflow: hidden; }
    .zone { position: absolute; top: 0; bottom: 0; opacity: 0.55; }
    .mark { position: absolute; top: -2px; bottom: -2px; width: 4px; margin-left: -2px; border-radius: 2px; background: var(--primary-text-color, #212121); }
    .ticks { position: absolute; left: 0; right: 0; top: 16px; height: 14px; }
    .ticks span { position: absolute; transform: translateX(-50%); font-size: 0.66rem; color: var(--secondary-text-color, #727272); white-space: nowrap; }
    .ticks span:first-child { transform: none; }
    .ticks span:last-child { transform: translateX(-100%); }
    .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap: 8px; }
    .tile { padding: 8px 10px; border-radius: 12px; background: var(--secondary-background-color, #f2f2f2); }
    .tile ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color, #727272); }
    .tile .v { font-size: 1.05rem; font-weight: 600; margin-top: 2px; }
    .tile .l { font-size: 0.72rem; color: var(--secondary-text-color, #727272); }
    .tile .s { font-size: 0.68rem; color: #b45309; margin-top: 2px; }
    .tl { margin-top: 14px; }
    .tlh { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; }
    .tlbar { position: relative; height: 16px; border-radius: 6px; background: var(--secondary-background-color, #e6e6e6); overflow: hidden; }
    .seg { position: absolute; top: 0; bottom: 0; opacity: 0.9; }
    .tlt { display: flex; justify-content: space-between; font-size: 0.68rem; color: var(--secondary-text-color, #727272); margin-top: 3px; }
    .actions { display: flex; gap: 8px; margin-top: 14px; flex-wrap: wrap; align-items: center; }
    .grow { flex: 1; }
    .btn { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--divider-color, #ccc); background: var(--secondary-background-color, #f4f4f4); color: inherit; border-radius: 12px; padding: 8px 14px; font-size: 0.88rem; cursor: pointer; }
    .btn ha-icon { --mdc-icon-size: 18px; }
    .btn.plug.on { background: rgba(22, 163, 74, 0.16); border-color: #16a34a; color: #166534; }
    .btn.icon { padding: 8px 10px; }
    /* versione compatta: stessa informazione in poco piu' di meta' altezza */
    /* se la scheda ha un'altezza imposta (accanto a schede piu' alte) le sezioni si distribuiscono su tutta l'altezza */
    :host([compact]) { height: 100%; }
    ha-card.compact-host { height: 100%; }
    .pad.compact { padding: 10px 14px 12px; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; }
    .compact .top { margin-bottom: 4px; }
    .compact .title { font-size: 1.1rem; }
    .compact .pill { padding: 4px 12px; font-size: 0.84rem; }
    .compact .mode { padding: 6px 12px; margin-bottom: 6px; font-size: 0.88rem; }
    .compact .main { gap: 10px; }
    .compact .stove { flex: 0 0 26%; max-width: 124px; min-width: 84px; align-self: center; }
    .compact .side { gap: 8px; }
    .compact .big { font-size: 2.3rem; }
    .compact .muted { font-size: 0.78rem; }
    .compact .gauge { padding-bottom: 16px; }
    .compact .tiles { grid-template-columns: repeat(3, 1fr); gap: 6px; }
    .compact .tile { padding: 5px 6px; border-radius: 10px; min-width: 0; }
    .compact .tile ha-icon { display: none; }
    .compact .tile .v { font-size: 1.05rem; margin-top: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .compact .tile .l { font-size: 0.68rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .compact .tile .s { display: none; }
    .compact .tl { margin-top: 8px; }
    .compact .tlh { font-size: 0.86rem; }
    .compact .tlbar { height: 16px; }
    .compact .actions { margin-top: 8px; gap: 8px; }
    .compact .btn { padding: 8px 12px; font-size: 0.88rem; border-radius: 12px; }
    .compact .btn ha-icon { --mdc-icon-size: 18px; }
    @media (max-width: 420px) {
      .main { flex-direction: column; align-items: center; }
      .stove { flex: none; width: 52%; }
      .side { width: 100%; }
    }
  `,p([y({attribute:!1})],I.prototype,"hass",2),p([g()],I.prototype,"_config",2),p([g()],I.prototype,"_info",2),p([g()],I.prototype,"_error",2),p([g()],I.prototype,"_segs",2),p([g()],I.prototype,"_now",2);export{I as StufaPelletCard};
