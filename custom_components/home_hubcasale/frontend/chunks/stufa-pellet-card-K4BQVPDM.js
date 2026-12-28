import{a as dt,b as pt,c as et,d as B,e as V,f as Z}from"./chunk-H3RRVF4Y.js";import{a as W}from"./chunk-EM7QEVNI.js";import"./chunk-SDNW3ZYT.js";import{a as _,b as g}from"./chunk-OV7G7NEI.js";import{a as $,d as l,e as H,g as u,i as z}from"./chunk-XC6FRBCH.js";import{a as m}from"./chunk-LO2NM3CE.js";var Gt=["#f5b324","#f97316","#dc2626"];function ut(s){if(s===null||!Number.isFinite(s))return null;let o=Math.min(100,Math.max(0,s))/100;return Math.round((2.6-2.2*o)*100)/100}function Kt(s,o,t,e,n){let i=a=>`${(s+t*Math.cos(a*Math.PI/180)).toFixed(2)} ${(o-t*Math.sin(a*Math.PI/180)).toFixed(2)}`;return`M${i(e)} A${t} ${t} 0 0 1 ${i(n)}`}function mt(s){let o=[0,1,2].map(n=>{let i=180-n*60-2.5,a=180-(n+1)*60+2.5,r=s.includes(n+1);return`<path d="${Kt(45,44,34,i,a)}" fill="none" stroke="${r?Gt[n]:"var(--divider-color, #cfcfcf)"}" stroke-width="9" stroke-linecap="butt" opacity="${r?1:.55}"/>`}).join(""),t=s.length===0?"\u2013":s.map(n=>`P${n}`).join("/"),e=t.length>5?10:t.length>2?13:18;return`<svg viewBox="0 0 90 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${o}<text x="45" y="45" text-anchor="middle" font-size="${e}" font-weight="700" fill="currentColor">${t}</text></svg>`}function ht(){let s=o=>`<path d="M20 20 C13 15 14 5 20 2.5 C26 5 27 15 20 20 Z" transform="rotate(${o} 20 20)" fill="currentColor"/>`;return`<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${[0,90,180,270].map(s).join("")}<circle cx="20" cy="20" r="3.2" fill="var(--card-background-color, #fff)" stroke="currentColor" stroke-width="1.2"/></svg>`}var Wt=["spenta","accensione","accesa","spegnimento","non_disponibile"],I={spenta:"Spenta",accensione:"Accensione",accesa:"In funzione",spegnimento:"Spegnimento",non_disponibile:"Non disponibile"},U={spenta:"neutral",accensione:"warning",accesa:"success",spegnimento:"accent",non_disponibile:"danger"},w={spenta:"#6b7280",accensione:"#f59e0b",accesa:"#ef4444",spegnimento:"#60a5fa",non_disponibile:"transparent"},G={rosso:["#8b2a22","#b53b2f"],arancio:["#d9822b","#f0a24a"],avorio:["#d8cdb4","#efe6d0"]};function K(s){return Wt.includes(String(s))?s:"non_disponibile"}function O(s){if(s==null||s===""||s==="unknown"||s==="unavailable")return null;let o=Number(s);return Number.isFinite(o)?o:null}function v(s,o=0){return s==null||!Number.isFinite(s)?"\u2013":s.toFixed(o).replace(".",",")}function Y(s){let o=Math.max(0,Math.floor(s/1e3));if(o<60)return`${o} s`;let t=Math.floor(o/60);return t<60?`${t} min`:`${Math.floor(t/60)} h ${String(t%60).padStart(2,"0")} min`}function bt(s,o){let t=Math.max(300,Math.ceil(o.ignition_above*1.2/50)*50),e=r=>Math.round(Math.min(Math.max(r/t,0),1)*1e3)/10,n=[{from:0,to:e(o.off_below),color:w.spenta,label:"spenta"},{from:e(o.shutdown_min),to:e(o.shutdown_max),color:w.spegnimento,label:"spegnimento"},{from:e(o.ignition_above),to:100,color:w.accensione,label:"accensione"}],i=[{at:0,label:"0"},{at:e(o.off_below),label:v(o.off_below,o.off_below%1?1:0)},{at:e((o.shutdown_min+o.shutdown_max)/2),label:`${v(o.shutdown_min,o.shutdown_min%1?1:0)}-${v(o.shutdown_max,o.shutdown_max%1?1:0)}`},{at:e(o.ignition_above),label:v(o.ignition_above)},{at:100,label:`${t} W`}],a=i.filter((r,c)=>c===0?i[1].at-r.at>=8:c===i.length-1?r.at-i[c-1].at>=8:!0);return{max:t,marker:s===null?null:e(s),zones:n,ticks:a}}function Bt(s){if(s==null)return null;if(typeof s=="number")return s<1e11?s*1e3:s;let o=Date.parse(s);return Number.isNaN(o)?null:o}function vt(s){return Bt(s.lu??s.last_updated??s.lc??s.last_changed)}function xt(s){let o=[];for(let t of s??[]){let e=vt(t),n=t.s??t.state;if(e===null||n===void 0||n===""||n==="unavailable"||n==="unknown")continue;let i=Number(n);Number.isFinite(i)&&o.push({t:e,v:i})}return o.sort((t,e)=>t.t-e.t)}function X(s,o,t){let e=[];for(let c of s??[]){let h=vt(c),b=c.s??c.state;h!==null&&b!==void 0&&e.push({t:h,s:K(b)})}e.sort((c,h)=>c.t-h.t);let n=null;for(let c of e)if(c.t<=o)n=c.s;else break;let i=[],a=o;for(let c of e)c.t<=o||c.t>=t||(n!==null&&i.push({from:a,to:c.t,state:n}),a=c.t,n=c.s);n!==null&&a<t&&i.push({from:a,to:t,state:n});let r=[];for(let c of i){let h=r[r.length-1];h&&h.state===c.state&&h.to===c.from?h.to=c.to:r.push({...c})}return r}function _t(s,o){for(let t of s)if(o>=t.from&&o<t.to)return t.state;return null}function yt(s,o,t,e,n=3*3600*1e3){let i=new Array(e).fill(null);if(e<=0||t<=o)return i;let a=(t-o)/e,r=0,c=null,h=0;for(let b=0;b<e;b++){let f=o+b*a,y=f+a;for(;r<s.length&&s[r].t<=f;)c=s[r].v,h=s[r].t,r++;let p=0,k=0,E=f,x=c,d=h,j=jt=>{if(x===null)return;let tt=Math.min(jt,d+n)-E;tt>0&&(p+=x*tt,k+=tt)},P=r;for(;P<s.length&&s[P].t<y;)j(s[P].t),E=s[P].t,x=s[P].v,d=s[P].t,P++;j(y),i[b]=k>0?p/k:null}return i}function Vt(s){let o=Math.pow(10,Math.floor(Math.log10(s))),t=s/o;return(t<=1?1:t<=2?2:t<=2.5?2.5:t<=5?5:10)*o}function wt(s,o,t=5){if(!Number.isFinite(s)||!Number.isFinite(o))return{min:0,max:1,ticks:[0,1]};o-s<1e-9&&(s-=1,o+=1);let e=Vt((o-s)/Math.max(1,t-1)),n=Math.floor(s/e+1e-9)*e,i=Math.ceil(o/e-1e-9)*e,a=[];for(let r=n;r<=i+e*1e-6;r+=e)a.push(Math.round(r/e)*e);return{min:n,max:i,ticks:a}}var $t=["dom","lun","mar","mer","gio","ven","sab"],Zt=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],it=s=>`${String(s.getHours()).padStart(2,"0")}:${String(s.getMinutes()).padStart(2,"0")}`;function kt(s,o,t=6){let e=(o-s)/36e5,n=[1,2,3,6,12,24,48].find(r=>e/r<=t)??48,i=new Date(s);i.setMinutes(0,0,0),n>=24?i.setHours(0):i.setHours(Math.ceil(i.getHours()/n)*n);let a=[];for(let r=i.getTime();r<=o;r+=n*36e5){if(r<s)continue;let c=new Date(r),h=c.getHours()===0;a.push({t:r,major:h,label:e>30&&h?`${$t[c.getDay()]} ${c.getDate()}`:it(c)})}return a}function St(s){let o=new Date(s);return`${$t[o.getDay()]} ${o.getDate()} ${Zt[o.getMonth()]}, ${it(o)}`}function Et(s,o,t){let e="",n=!1;for(let i=0;i<s.length;i++){let a=s[i];if(a===null){n=!1;continue}e+=`${n?"L":"M"}${o(i).toFixed(1)} ${t(a).toFixed(1)}`,n=!0}return e}function zt(s,o){let t=s.settings,e=s.power!==null?`${v(s.power,s.power%1?1:0)} W`:"\u2013",n=s.sinceMs!==null?Y(o-s.sinceMs):null,i=[];switch(s.state){case"accesa":i.push({icon:"mdi:fire",text:`Stufa in funzione${n?` da ${n}`:""}, potenza ${e}.`,tone:"ok"});break;case"accensione":i.push({icon:"mdi:fire-circle",text:`Accensione in corso: l'accenditore assorbe ${e}, oltre la soglia di ${v(t.ignition_above)} W.`,tone:"info"});break;case"spegnimento":i.push({icon:"mdi:fan",text:`Spegnimento in corso: la ventola raffredda (${e}, fascia ${v(t.shutdown_min,1)}-${v(t.shutdown_max,1)} W).`,tone:"info"});break;case"spenta":i.push({icon:"mdi:fire-off",text:`Stufa spenta${n?` da ${n}`:""}, potenza ${e} (sotto ${v(t.off_below,t.off_below%1?1:0)} W).`,tone:"info"});break;default:i.push({icon:"mdi:lan-disconnect",text:"Il sensore di potenza non risponde: non so in che stato sia la stufa.",tone:"bad"})}return s.blocked&&i.push({icon:"mdi:shield-lock",text:`Azioni automatiche sull'interruttore bloccate: riprendono ${t.restore_delay_seconds} secondi dopo il ritorno del sensore.`,tone:"warn"}),s.switchOn!==null&&(i.push({icon:"mdi:toggle-switch",text:`L'interruttore della stufa \xE8 ${s.switchOn?"acceso":"spento"}.`,tone:"info"}),s.switchOn&&s.state==="spenta"&&!s.blocked&&i.push({icon:"mdi:timer-sand",text:`Interruttore acceso con la stufa spenta: se la potenza non sale si spegne entro ${Math.max(1,Math.round(Math.max(t.off_confirm_seconds,t.grace_seconds)/60))} min.`,tone:"info"}),!s.switchOn&&s.state==="accensione"&&i.push({icon:"mdi:sync",text:"La stufa \xE8 partita da sola: l'interruttore si accende per restare allineato.",tone:"info"})),s.plugOn===!1?i.push({icon:"mdi:power-plug-off",text:"La presa \xE8 spenta: la stufa non \xE8 alimentata.",tone:"warn"}):s.plugOn===!0&&i.push({icon:"mdi:power-plug",text:"La presa \xE8 accesa.",tone:"info"}),s.ignitionsToday!==null&&s.hoursToday!==null&&i.push({icon:"mdi:calendar-today",text:`Oggi: ${s.ignitionsToday} ${s.ignitionsToday===1?"accensione":"accensioni"}, ${v(s.hoursToday,1)} ore in funzione.`,tone:"info"}),i}var Mt=[{key:"off_below",label:"Spenta sotto",hint:"Sotto questa potenza la stufa \xE8 spenta (consumo a riposo).",unit:"W",min:0,max:100,step:.5},{key:"shutdown_min",label:"Spegnimento da",hint:"Inizio della fascia di potenza della ventola in raffreddamento.",unit:"W",min:1,max:400,step:.5},{key:"shutdown_max",label:"Spegnimento fino a",hint:"Fine della fascia di spegnimento.",unit:"W",min:1,max:400,step:.5},{key:"ignition_above",label:"Accensione sopra",hint:"Oltre questa potenza l'accenditore \xE8 acceso: la stufa si sta accendendo.",unit:"W",min:20,max:2e3,step:5}],ft=(s,o)=>({key:`p${s}_${o}`,label:`P${s}, ventilatore al ${o==="min"?"minimo":"massimo"}`,hint:o==="min"?`Potenza assorbita a P${s} col ventilatore al minimo.`:`Potenza assorbita a P${s} col ventilatore al massimo.`,unit:"W",min:0,max:3e3,step:.5}),Ct=[1,2,3].flatMap(s=>[ft(s,"min"),ft(s,"max")]);function st(s){return s?s.split("/").map(o=>Number(o.replace(/^P/,""))).filter(o=>o===1||o===2||o===3):[]}function At(s,o){let t=st(s);return t.length===0?"":t.length>1?`${t.map(e=>`P${e}`).join(" o ")} \xB7 ventilatore non stimabile`:`P${t[0]}${o===null?"":` \xB7 ventilatore ${Math.round(o)} %`}`}var Lt=[{key:"confirm_seconds",label:"Conferma del cambio di stato",hint:"Un nuovo stato deve durare tanti secondi prima di essere accettato (filtra i picchi).",unit:"s",min:0,max:600,step:1},{key:"grace_seconds",label:"Periodo di grazia dell'interruttore",hint:"Dopo aver acceso l'interruttore della stufa si aspetta tanti secondi prima di spegnerlo se la stufa risulta spenta.",unit:"s",min:0,max:600,step:1},{key:"off_confirm_seconds",label:"Conferma di stufa spenta",hint:"L'interruttore si spegne solo se la potenza resta sotto la soglia \xABspenta\xBB per tanti secondi di fila: un calo di pochi secondi durante l'accensione non conta.",unit:"s",min:0,max:900,step:10},{key:"restore_delay_seconds",label:"Ripresa dopo guasto del sensore",hint:"Dopo il ritorno del sensore le azioni sull'interruttore restano bloccate per tanti secondi.",unit:"s",min:0,max:900,step:1}];function nt(s){let o=[];s.off_below<s.shutdown_min||o.push("La soglia di spenta deve essere minore dell'inizio della fascia di spegnimento."),s.shutdown_min>s.shutdown_max&&o.push("L'inizio della fascia di spegnimento non pu\xF2 superare la fine."),s.shutdown_max<s.ignition_above||o.push("La fascia di spegnimento deve stare sotto la soglia di accensione.");for(let t of[1,2,3])s[`p${t}_min`]>s[`p${t}_max`]&&o.push(`P${t}: la potenza col ventilatore al minimo non pu\xF2 superare quella al massimo.`);return o}function ot(s,o,t,e){let n=Math.min(t,Math.max(o,s)),i=(String(e).split(".")[1]??"").length;return Number((Math.round(n/e)*e).toFixed(i))}var J=["Lun","Mar","Mer","Gio","Ven","Sab","Dom"],Tt=["L","M","M","G","V","S","D"],It=[30,60,120,180,240,360];function F(s,o=!1){let t=/^(\d{1,2}):(\d{2})$/.exec(s.trim());if(!t||Number(t[2])>59)return null;let e=Number(t[1])*60+Number(t[2]);return e>=0&&e<=(o?1440:1439)?e:null}function at(s){if(s.days.length===0)return"Scegli almeno un giorno.";let o=F(s.start),t=F(s.end,!0);return o===null||t===null?"Orario non valido.":o===t?"Inizio e fine non possono coincidere.":null}function Ot(s){let o=F(s.start),t=F(s.end,!0);return o!==null&&t!==null&&t<=o}function Rt(s){let t=new Uint8Array(10080);for(let n of s){let i=F(n.start),a=F(n.end,!0);if(i===null||a===null||i===a)continue;let r=a>i?a-i:1440-i+a;for(let c of n.days)if(!(c<0||c>6))for(let h=0;h<r;h++)t[(c*1440+i+h)%10080]=1}let e=[];for(let n=0;n<7;n++){let i=[],a=null;for(let r=0;r<1440;r++){let c=t[n*1440+r]===1;c&&a===null?a=r:!c&&a!==null&&(i.push([a,r]),a=null)}a!==null&&i.push([a,1440]),e.push(i)}return e}function Pt(s){let o=[...new Set(s)].sort((t,e)=>t-e);return o.length===7?"Tutti i giorni":o.length===5&&o.join()==="0,1,2,3,4"?"Lun\u2013Ven":o.length===2&&o.join()==="5,6"?"Sab\u2013Dom":o.map(t=>J[t]).join(" ")}function gt(s,o){let t=new Date(s),e=new Date(o),n=c=>new Date(c.getFullYear(),c.getMonth(),c.getDate()).getTime(),i=Math.round((n(t)-n(e))/864e5),a=`${String(t.getHours()).padStart(2,"0")}:${String(t.getMinutes()).padStart(2,"0")}`,r=["dom","lun","mar","mer","gio","ven","sab"];return i===0?`oggi alle ${a}`:i===1?`domani alle ${a}`:`${r[t.getDay()]} ${t.getDate()} alle ${a}`}function Ht(s,o,t,e,n,i=null){let a=t?`${t.kind==="on"?"prossima accensione":"spegnimento"} ${gt(t.time,n)}`:"";switch(s){case"timer":return{label:"Timer",tone:"accent",icon:"mdi:timer-outline",detail:e!==null?`${i?"finisce":"si spegne"} ${gt(e,n)} (tra ${Y(e-n)})${i?`, poi ${i}`:""}`:""};case"programma":return{label:"Programma attivo",tone:"success",icon:"mdi:calendar-check",detail:a};case"fuori_programma":return{label:"Manuale, fuori programma",tone:"warning",icon:"mdi:hand-back-right",detail:a?`il programma riprende: ${a}`:""};default:return{label:"Manuale",tone:"neutral",icon:"mdi:hand-back-right-outline",detail:o?"":"programmazione non attiva"}}}function Nt(){return{days:[0,1,2,3,4],start:"07:00",end:"09:00"}}function rt(s){let o=[];return s.slots.forEach((t,e)=>{let n=at(t);n&&o.push(`Fascia ${e+1}: ${n}`)}),o}function Dt(s,o){let[t,e]=G[o]??G.rosso,n=s==="accesa"||s==="accensione"||s==="spegnimento",i=s==="non_disponibile",a=s==="accesa"?"#ff8a2a":s==="accensione"?"#ff9d3c":s==="spegnimento"?"#4a7bd0":null,r=s==="accesa"?.55:s==="accensione"?.32:s==="spegnimento"?.18:0,y=s==="accesa"?`
    <path d="M94 186 C70 178 66 150 82 132 C84 144 92 146 94 138 C96 122 90 114 98 104 C104 122 124 134 118 160 C116 172 106 182 94 186Z" fill="#ffb21f"/>
    <path d="M94 186 C80 180 78 160 88 148 C90 156 96 158 97 150 C98 140 96 134 100 128 C106 144 114 156 108 170 C105 178 100 184 94 186Z" fill="#ff6a1a"/>
    <path d="M94 186 C86 182 86 170 92 162 C94 168 98 168 99 163 C103 170 102 180 94 186Z" fill="#fff0a8"/>
    <path d="M68 186 C58 178 60 164 68 158 C68 166 72 168 74 164 C78 172 76 182 68 186Z" fill="#ff8a1f"/>
    <path d="M120 186 C112 180 114 168 121 162 C121 170 125 172 127 167 C131 175 128 183 120 186Z" fill="#ff8a1f"/>`:s==="accensione"?`
    <path d="M94 186 C84 182 84 170 90 162 C92 168 96 168 98 162 C102 170 102 180 94 186Z" fill="#ffa21f"/>
    <path d="M94 186 C89 183 89 177 92 173 C94 176 96 176 97 173 C99 177 98 183 94 186Z" fill="#fff0a8"/>`+(s==="accensione"?'<rect x="79" y="180" width="30" height="4" rx="2" fill="#ff3b30"/><rect x="79" y="180" width="30" height="4" rx="2" fill="#ff7a6e" opacity="0.5"/>':""):s==="spegnimento"?`
    <path d="M94 186 C86 183 86 174 91 168 C93 172 96 172 98 168 C101 174 101 182 94 186Z" fill="#6aa4ff" opacity="0.8"/>
    <path d="M94 186 C90 184 90 180 93 177 C95 179 96 179 97 177 C98 180 98 184 94 186Z" fill="#c9e0ff" opacity="0.8"/>`:"",p=n?s==="spegnimento"?"#7fb2ff":"#ffcf5a":"#1b2028",k=s==="accesa"?"ON":s==="accensione"?"ACC":s==="spegnimento"?"OFF":"",E=[0,1,2,3,4,5,6].map(x=>`<rect x="40" y="${54+x*4.8}" width="108" height="2.4" rx="1.2" fill="#0f1217"/>`).join("");return`<svg viewBox="0 0 188 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stufa a pellet ${s}">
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
  <g stroke="#000" stroke-opacity="0.18" stroke-width="0.8">${[0,1,2,3,4,5,6,7,8,9,10].map(x=>`<line x1="14" x2="22" y1="${80+x*20}" y2="${80+x*20}"/><line x1="166" x2="174" y1="${80+x*20}" y2="${80+x*20}"/>`).join("")}</g>
  <rect x="38" y="50" width="112" height="40" rx="4" fill="#161a20"/>${E}
  <rect x="44" y="88" width="100" height="126" rx="8" fill="#1d2128"/>
  <rect x="53" y="100" width="82" height="88" rx="6" fill="url(#spGlass)"/>
  <g clip-path="url(#spGlassClip)">
    ${a?'<rect x="53" y="100" width="82" height="88" fill="url(#spGlow)"/>':""}
    ${y}
    <path d="M60 104 L80 104 L58 150 Z" fill="#fff" opacity="0.06"/>
  </g>
  <rect x="53" y="100" width="82" height="88" rx="6" fill="none" stroke="#5b626e" stroke-width="1.5"/>
  <rect x="141" y="130" width="6" height="30" rx="3" fill="#b9bec8"/>
  <rect x="38" y="216" width="112" height="32" rx="6" fill="#1a1e24"/>
  <circle cx="66" cy="232" r="8" fill="#9aa1ad"/><circle cx="66" cy="232" r="8" fill="none" stroke="#5b626e"/><line x1="66" y1="232" x2="66" y2="226" stroke="#20242b" stroke-width="2" stroke-linecap="round"/>
  <circle cx="122" cy="232" r="8" fill="#9aa1ad"/><circle cx="122" cy="232" r="8" fill="none" stroke="#5b626e"/><line x1="122" y1="232" x2="127" y2="228" stroke="#20242b" stroke-width="2" stroke-linecap="round"/>
  <rect x="82" y="222" width="24" height="20" rx="3" fill="${p}"/>
  ${k?`<text x="94" y="236" text-anchor="middle" font-family="monospace" font-size="9" font-weight="700" fill="#10141a">${k}</text>`:""}
  <rect x="56" y="254" width="76" height="30" rx="5" fill="#222730"/>
  <rect x="62" y="262" width="64" height="4" rx="2" fill="#0f1217"/>
  <rect x="82" y="270" width="24" height="5" rx="2.5" fill="#9aa1ad"/>
  <rect x="20" y="294" width="148" height="12" rx="5" fill="#161a20"/>
  ${i?'<rect x="6" y="42" width="176" height="264" rx="14" fill="#9aa1ad" opacity="0.55"/><text x="94" y="190" text-anchor="middle" font-family="sans-serif" font-size="64" font-weight="700" fill="#fff">?</text>':""}
</svg>`}var C=$`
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
`;var q=class extends z{constructor(){super(...arguments);this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}render(){if(!this.hass||!this.info)return u;let t=this.info.entities,e=t.stato?this.hass.states[t.stato]:void 0,n=K(e?.state??this.info.state),i=e?.attributes??{},a=i.da??this.info.since,r=i.interruttore==="acceso"?!0:i.interruttore==="spento"?!1:null,c=i.presa==="accesa"?!0:i.presa==="spenta"?!1:null,h=f=>t[f]?O(this.hass.states[t[f]]?.state):null,b=zt({state:n,power:O(i.potenza)??this.info.power,sinceMs:a?Date.parse(a):null,switchOn:r,plugOn:c,blocked:i.azioni_bloccate===!0,ignitionsToday:h("accensioni_oggi"),hoursToday:h("ore_in_funzione_oggi"),lastOn:null,lastOff:null,settings:this.info.settings},Date.now());return l`
      <div class="backdrop" @click=${f=>f.target===f.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Stato stufa">
          <div class="head">
            <div class="title">Stato della stufa</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="badge ${U[n]}">${I[n]}</div>
            ${b.map(f=>l`<div class="line ${f.tone}"><ha-icon icon=${f.icon}></ha-icon><span>${f.text}</span></div>`)}
          </div>
        </div>
      </div>
    `}};q.styles=[C,$`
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
    `],m([_({attribute:!1})],q.prototype,"hass",2),m([_({attribute:!1})],q.prototype,"info",2);customElements.get("stufa-info-dialog")||customElements.define("stufa-info-dialog",q);var lt=[{id:"6h",label:"6 ore",ms:6*36e5},{id:"24h",label:"24 ore",ms:24*36e5},{id:"3d",label:"3 giorni",ms:3*864e5},{id:"7d",label:"7 giorni",ms:7*864e5}],N=220,D=10,L=40,Ut=22,Q=12,S=class extends z{constructor(){super(...arguments);this._range="24h";this._loading=!1;this._error="";this._w=640;this._hover=null;this._values=[];this._segs=[];this._t0=0;this._t1=0;this._n=240;this._raw=[];this._rawStates=[];this._seq=0;this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._timer=window.setInterval(()=>void this._load(),6e4),this._load()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this._ro?.disconnect(),this._timer&&window.clearInterval(this._timer)}firstUpdated(){let t=this.renderRoot.querySelector(".chartwrap");t&&(this._ro=new ResizeObserver(e=>{let n=Math.floor(e[0]?.contentRect.width??640);n>100&&Math.abs(n-this._w)>2&&(this._w=n,this._recompute())}),this._ro.observe(t))}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}async _history(t,e,n){return this.hass.callWS({type:"history/history_during_period",start_time:new Date(e).toISOString(),end_time:new Date(n).toISOString(),entity_ids:t,include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0})}async _load(){if(!this.hass||!this.info)return;let t=++this._seq,e=lt.find(r=>r.id===this._range)??lt[1],n=Date.now(),i=n-e.ms,a=[this.info.sources.power_sensor];this.info.entities.stato&&a.push(this.info.entities.stato),this._loading=!0;try{let r=await this._history(a,i,n);if(t!==this._seq)return;this._t0=i,this._t1=n,this._raw=xt(r[this.info.sources.power_sensor]),this._rawStates=this.info.entities.stato?r[this.info.entities.stato]??[]:[],this._error="",this._recompute()}catch(r){t===this._seq&&(this._error=`Impossibile leggere lo storico: ${r instanceof Error?r.message:String(r)}`)}finally{t===this._seq&&(this._loading=!1)}}_recompute(){this._t1&&(this._n=Math.max(60,Math.min(480,Math.floor((this._w-L-8)/2))),this._values=yt(this._raw,this._t0,this._t1,this._n,30*6e4),this._segs=X(this._rawStates,this._t0,this._t1))}_setRange(t){this._range=t,this._hover=null,this._load()}_move(t){let n=t.currentTarget.getBoundingClientRect(),i=t.clientX-n.left,a=Math.round((i-L)/(this._w-L-8)*(this._n-1));this._hover=a>=0&&a<this._n?a:null}render(){if(!this.info)return u;let t=this.info.settings,e=this._values.filter(d=>d!==null),n=Math.max(t.ignition_above*1.1,...e.length?e:[0]),i=wt(0,n,5),a=this._w,r=a-L-8,c=D+N+Q+Ut+6,h=d=>L+(this._n<=1?0:d/(this._n-1)*r),b=d=>D+N-(d-i.min)/(i.max-i.min||1)*N,f=d=>L+(d-this._t0)/(this._t1-this._t0||1)*r,y=[{v:t.off_below,c:w.spenta,l:"spenta"},{v:t.shutdown_min,c:w.spegnimento,l:"spegnimento"},{v:t.shutdown_max,c:w.spegnimento,l:""},{v:t.ignition_above,c:w.accensione,l:"accensione"}],p=this._hover,k=p!==null&&this._n>1?this._t0+p/(this._n-1)*(this._t1-this._t0):null,E=p!==null?this._values[p]:null,x=k!==null?_t(this._segs,k):null;return l`
      <div class="backdrop" @click=${d=>d.target===d.currentTarget&&this._close()}>
        <div class="panel wide" role="dialog" aria-modal="true" aria-label="Grafici stufa">
          <div class="head">
            <div class="title">Grafici della stufa</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            <div class="ranges">
              ${lt.map(d=>l`<button class=${d.id===this._range?"chip on":"chip"} @click=${()=>this._setRange(d.id)}>${d.label}</button>`)}
              ${this._loading?l`<span class="load">aggiorno…</span>`:u}
            </div>
            <div class="chartwrap">
              <div class="tip">
                ${k!==null?l`<b>${St(k)}</b> · ${E!==null?`${v(E,0)} W`:"nessun dato"}${x?l` · <span style="color:${w[x]==="transparent"?"inherit":w[x]}">${I[x]}</span>`:u}`:l`<span class="muted">Passa sopra il grafico per leggere i valori</span>`}
              </div>
              <svg width=${a} height=${c} viewBox="0 0 ${a} ${c}" @pointermove=${d=>this._move(d)} @pointerleave=${()=>this._hover=null}>
                ${i.ticks.map(d=>H`
                  <line x1=${L} x2=${a-8} y1=${b(d)} y2=${b(d)} stroke="var(--divider-color,#ddd)" stroke-width="1" />
                  <text x=${L-6} y=${b(d)+4} text-anchor="end" class="ax">${v(d)}</text>`)}
                ${y.map(d=>H`<line x1=${L} x2=${a-8} y1=${b(d.v)} y2=${b(d.v)} stroke=${d.c} stroke-width="1.2" stroke-dasharray="5 4" opacity="0.9" />
                  ${d.l?H`<text x=${a-10} y=${b(d.v)-3} text-anchor="end" class="th" fill=${d.c}>${d.l} ${v(d.v,d.v%1?1:0)} W</text>`:u}`)}
                <path d=${Et(this._values,h,b)} fill="none" stroke="var(--primary-color,#03a9f4)" stroke-width="1.8" stroke-linejoin="round" />
                ${p!==null&&E!==null?H`<line x1=${h(p)} x2=${h(p)} y1=${D} y2=${D+N} stroke="var(--secondary-text-color,#888)" stroke-width="1" /><circle cx=${h(p)} cy=${b(E)} r="4" fill="var(--primary-color,#03a9f4)" />`:u}
                ${this._segs.map(d=>H`<rect x=${f(d.from)} y=${D+N+4} width=${Math.max(1,f(d.to)-f(d.from))} height=${Q} fill=${w[d.state]==="transparent"?"#9aa1ad":w[d.state]} opacity=${d.state==="non_disponibile"?.35:.9} />`)}
                ${kt(this._t0,this._t1).map(d=>H`
                  <line x1=${f(d.t)} x2=${f(d.t)} y1=${D+N+Q+4} y2=${D+N+Q+8} stroke="var(--secondary-text-color,#888)" />
                  <text x=${f(d.t)} y=${c-4} text-anchor="middle" class=${d.major?"ax maj":"ax"}>${d.label}</text>`)}
              </svg>
              <div class="legend">
                ${["spenta","accensione","accesa","spegnimento"].map(d=>l`<span><i style="background:${w[d]}"></i>${I[d]}</span>`)}
              </div>
            </div>
            ${this._error?l`<div class="err">${this._error}</div>`:u}
            ${!this._loading&&!this._error&&e.length===0?l`<div class="empty">Nessun dato di potenza nel periodo.</div>`:u}
          </div>
        </div>
      </div>
    `}};S.styles=[C,$`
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
    `],m([_({attribute:!1})],S.prototype,"hass",2),m([_({attribute:!1})],S.prototype,"info",2),m([g()],S.prototype,"_range",2),m([g()],S.prototype,"_loading",2),m([g()],S.prototype,"_error",2),m([g()],S.prototype,"_w",2),m([g()],S.prototype,"_hover",2),m([g()],S.prototype,"_values",2),m([g()],S.prototype,"_segs",2);customElements.get("stufa-charts-dialog")||customElements.define("stufa-charts-dialog",S);var Yt={soglie:[{key:"shutdown_needs_switch_off",label:"Spegnimento solo con l'interruttore spento",hint:"La fascia di spegnimento vale solo se l'interruttore della stufa \xE8 spento; con l'interruttore acceso la stessa potenza vuol dire 'in funzione'."}],casa:[{key:"program_needs_home",label:"Il programma non accende a casa vuota",hint:"Se una fascia comincia quando non c'\xE8 nessuno, la stufa si accende pochi minuti dopo il primo rientro, se alla fine della fascia manca almeno mezz'ora. Se uscite a stufa gi\xE0 accesa resta accesa."},{key:"empty_ask",label:"A casa vuota chiedi sui telefoni",hint:"Mezz'ora prima di un timer prenotato o di una fascia, se non c'\xE8 nessuno, chiede se accendere lo stesso. Senza risposta la stufa resta spenta finch\xE9 non rientra qualcuno (vale anche se la voce qui sopra \xE8 spenta)."}],comportamento:[{key:"sync_switch_on",label:"Accendi l'interruttore quando la stufa parte",hint:"Se la stufa si accende da sola, l'interruttore della stufa si allinea."},{key:"sync_switch_off",label:"Spegni l'interruttore a stufa spenta",hint:"L'interruttore della stufa si spegne quando la stufa risulta spenta per il tempo di conferma qui sopra."},{key:"show_switch_button",label:"Pulsante di accensione sulla scheda",hint:"Mostra il pulsante per accendere e spegnere la stufa con il suo interruttore."}],notifiche:[{key:"notify_events",label:"Avvisa su accensione e spegnimento",hint:""},{key:"notify_sensor_problem",label:"Avvisa se il sensore non risponde",hint:""}]},M=class extends z{constructor(){super(...arguments);this._busy=!1;this._error="";this._msg="";this._suggest=null;this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._s={...this.info.settings},this._src={power_sensor:this.info.sources.power_sensor??"",switch:this.info.sources.switch??"",plug:this.info.sources.plug??"",energy_sensor:this.info.sources.energy_sensor??""}}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_set(t,e){this._s={...this._s,[t]:e},this._msg=""}_typed(t,e){let n=e.target.value.replace(",","."),i=Number(n);if(n.trim()===""||!Number.isFinite(i)){e.target.value=String(this._s[t.key]);return}this._set(t.key,ot(i,t.min,t.max,t.step))}_step(t,e){this._set(t.key,ot(this._s[t.key]+e*t.step,t.min,t.max,t.step))}async _suggestFromHistory(){this._busy=!0,this._error="";try{this._suggest=await this.hass.callWS({type:"stufa_pellet/suggest",entry_id:this.info.entry_id,days:14})}catch(t){this._error=`Non riesco a leggere lo storico: ${t instanceof Error?t.message:String(t)}`}finally{this._busy=!1}}_applySuggestion(){let t=this._suggest?.suggestion;if(!t)return;let e={...this._s};for(let n of["off_below","ignition_above","shutdown_min","shutdown_max"]){let i=t[n];typeof i=="number"&&(e[n]=i)}this._s=e,this._suggest=null,this._msg="Soglie proposte applicate: controlla e premi Salva."}async _save(){let t=nt(this._s);if(t.length){this._error=t[0];return}if(!this._src.power_sensor){this._error="Il sensore di potenza \xE8 obbligatorio.";return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"stufa_pellet/update",entry_id:this.info.entry_id,settings:this._s,sources:this._src}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){this._error=`Impossibile salvare: ${e instanceof Error?e.message:String(e)}`}finally{this._busy=!1}}_entityRow(t,e,n,i){let a=`dl-${e}`,r=Object.keys(this.hass.states).filter(c=>n.includes(c.split(".")[0]));return l`
      <div class="row col">
        <div class="lab">${t}${i?l` <span class="req">obbligatorio</span>`:l` <span class="opt">facoltativo</span>`}</div>
        <input
          class="txt"
          list=${a}
          .value=${this._src[e]}
          placeholder=${n.join(" / ")+".nome"}
          @change=${c=>{this._src={...this._src,[e]:c.target.value.trim()}}}
        />
        <datalist id=${a}>${r.map(c=>l`<option value=${c}></option>`)}</datalist>
        ${this._src[e]&&!this.hass.states[this._src[e]]?l`<div class="hint warn">Entità non trovata in Home Assistant.</div>`:u}
      </div>
    `}_numRow(t){return l`
      <div class="row">
        <div class="t"><div class="lab">${t.label}</div><div class="hint">${t.hint}</div></div>
        <div class="num">
          <button class="st" aria-label="Diminuisci" @click=${()=>this._step(t,-1)}>−</button>
          <input type="text" inputmode="decimal" .value=${String(this._s[t.key])} aria-label=${t.label} @change=${e=>this._typed(t,e)} />
          <span class="unit">${t.unit}</span>
          <button class="st" aria-label="Aumenta" @click=${()=>this._step(t,1)}>+</button>
        </div>
      </div>
    `}_toggleRows(t){return Yt[t].filter(e=>e.key!=="empty_ask"||this.info.can_ask!==void 0).map(e=>l`
        <div class="row">
          <div class="t"><div class="lab">${e.label}</div>${e.hint?l`<div class="hint">${e.hint}</div>`:u}</div>
          <button class=${this._s[e.key]?"sw on":"sw"} role="switch" aria-checked=${this._s[e.key]?"true":"false"} aria-label=${e.label} @click=${()=>this._set(e.key,!this._s[e.key])}><span class="knob"></span></button>
        </div>
      `)}render(){if(!this.hass||!this._s)return u;let t=nt(this._s),e=this._suggest?.suggestion??null;return l`
      <div class="backdrop" @click=${n=>n.target===n.currentTarget&&this._close()}>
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
            ${Mt.map(n=>this._numRow(n))}
            ${this._toggleRows("soglie")}
            <div class="row col">
              <button class="btn" ?disabled=${this._busy} @click=${()=>void this._suggestFromHistory()}>Suggerisci le soglie dallo storico</button>
              ${this._suggest?e?l`<div class="sugg">
                      Dai ${v(this._suggest.samples)} campioni degli ultimi ${this._suggest.days} giorni:
                      ${Object.entries(e).map(([n,i])=>l`<span class="pill">${n.replaceAll("_"," ")} ${v(i,1)} W</span>`)}
                      <div><button class="btn primary" @click=${()=>this._applySuggestion()}>Usa questi valori</button></div>
                    </div>`:l`<div class="hint">Lo storico non basta per proporre soglie: accendi e spegni la stufa almeno una volta con il sensore attivo.</div>`:u}
            </div>

            <div class="sec">Livelli P1-P3 e ventilatore</div>
            <div class="row col"><div class="hint">La scheda stima il livello di potenza (P1-P3) e la percentuale del ventilatore dalla potenza della presa, con la mediana degli ultimi 2 minuti (il picco di pulizia ogni 20 minuti non conta). Qui si indica quanto assorbe la stufa a ogni livello col ventilatore al minimo e al massimo: misurali con la stufa in funzione. Dove due livelli si sovrappongono (di solito P1 col ventilatore alto e P2 col ventilatore basso) la scheda mostra entrambi, per esempio «P1/P2», e la percentuale del ventilatore manca.</div></div>
            ${Ct.map(n=>this._numRow(n))}

            <div class="sec">Comportamento</div>
            ${Lt.map(n=>this._numRow(n))}
            ${this._toggleRows("comportamento")}
            <div class="row col">
              <div class="lab">Casa vuota <span class="hint">facoltativo</span></div>
              <input class="txt" list="dl-stufa-away" .value=${this._s.away_entity??""} placeholder="binary_sensor.nome" @change=${n=>this._set("away_entity",n.target.value.trim())} />
              <datalist id="dl-stufa-away">${Object.keys(this.hass.states).filter(n=>/^(binary_sensor|input_boolean)\./.test(n)).map(n=>l`<option value=${n}></option>`)}</datalist>
              <div class="hint">Acceso = in casa non c'è nessuno. Un timer con partenza programmata non accende la stufa a casa vuota, e ti avvisa.</div>
              ${this._s.away_entity&&!this.hass.states[this._s.away_entity]?l`<div class="err">Entità non trovata in Home Assistant.</div>`:u}
            </div>
            <div class="row col">
              <div class="lab">Ospiti in casa <span class="hint">facoltativo</span></div>
              <input class="txt" list="dl-stufa-away" .value=${this._s.guests_entity??""} placeholder="input_boolean.nome" @change=${n=>this._set("guests_entity",n.target.value.trim())} />
              <div class="hint">Acceso = ci sono ospiti: la casa non conta come vuota.</div>
              ${this._s.guests_entity&&!this.hass.states[this._s.guests_entity]?l`<div class="err">Entità non trovata in Home Assistant.</div>`:u}
            </div>
            ${this._toggleRows("casa")}
            ${this._s.empty_ask&&this.info.can_ask===!1?l`<div class="err">Non c'è nessun telefono a cui chiedere: scegli chi riceve gli avvisi in Preferenze impianto → Avvisi.</div>`:u}
            ${(this._s.program_needs_home||this._s.empty_ask)&&!this._s.away_entity?l`<div class="err">Per il blocco serve il sensore «Casa vuota» qui sopra: senza, il programma accende sempre.</div>`:u}

            <div class="sec">Notifiche</div>
            ${this._toggleRows("notifiche")}
            <div class="row col">
              <div class="lab">Servizio di notifica</div>
              <input class="txt" .value=${this._s.notify_service} placeholder="notify.mobile_app_telefono (vuoto = notifica di Home Assistant)" @change=${n=>this._set("notify_service",n.target.value.trim())} />
            </div>

            <div class="sec">Aspetto</div>
            <div class="row col">
              <div class="lab">Colore delle ceramiche</div>
              <div class="tiles">
                ${Object.entries(G).map(([n,[i,a]])=>l`<button class=${this._s.tile_color===n?"tile on":"tile"} style="background:linear-gradient(135deg,${a},${i})" aria-label=${n} @click=${()=>this._set("tile_color",n)}><span>${n}</span></button>`)}
              </div>
            </div>

            ${t.length?l`<div class="err">${t[0]}</div>`:u}
            ${this._error?l`<div class="err">${this._error}</div>`:u}
            ${this._msg?l`<div class="okbox">${this._msg}</div>`:u}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||t.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>
    `}};M.styles=[C,$`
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
    `],m([_({attribute:!1})],M.prototype,"hass",2),m([_({attribute:!1})],M.prototype,"info",2),m([g()],M.prototype,"_s",2),m([g()],M.prototype,"_src",2),m([g()],M.prototype,"_busy",2),m([g()],M.prototype,"_error",2),m([g()],M.prototype,"_msg",2),m([g()],M.prototype,"_suggest",2);customElements.get("stufa-settings-dialog")||customElements.define("stufa-settings-dialog",M);var T=class extends z{constructor(){super(...arguments);this._busy=!1;this._error="";this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._sch=JSON.parse(JSON.stringify(this.info.schedule))}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}_patch(t,e){this._sch={...this._sch,slots:this._sch.slots.map((n,i)=>i===t?{...n,...e}:n)}}_toggleDay(t,e){let n=this._sch.slots[t].days;this._patch(t,{days:n.includes(e)?n.filter(i=>i!==e):[...n,e].sort((i,a)=>i-a)})}_add(){this._sch={...this._sch,slots:[...this._sch.slots,Nt()]}}_remove(t){this._sch={...this._sch,slots:this._sch.slots.filter((e,n)=>n!==t)}}_duplicate(t){let e=JSON.parse(JSON.stringify(this._sch.slots[t]));this._sch={...this._sch,slots:[...this._sch.slots.slice(0,t+1),e,...this._sch.slots.slice(t+1)]}}async _save(){let t=rt(this._sch);if(t.length){this._error=t[0];return}this._busy=!0,this._error="";try{await this.hass.callWS({type:"stufa_pellet/schedule",entry_id:this.info.entry_id,schedule:this._sch}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){let n=e instanceof Error?e.message:e?.message??String(e);this._error=`Impossibile salvare: ${n}`}finally{this._busy=!1}}_week(){let t=Rt(this._sch.slots);return l`
      <div class="week" aria-label="Vista della settimana">
        ${t.map((e,n)=>l`
            <div class="wd"><span>${J[n]}</span>
              <div class="wbar">${e.map(([i,a])=>l`<i style="left:${i/1440*100}%;width:${(a-i)/1440*100}%"></i>`)}</div>
            </div>`)}
        <div class="wd axis"><span></span><div class="wax"><b>0</b><b>6</b><b>12</b><b>18</b><b>24</b></div></div>
      </div>`}render(){if(!this._sch)return u;let t=rt(this._sch);return l`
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
            ${this._sch.slots.length===0?l`<div class="empty">Nessuna fascia: aggiungine una.</div>`:u}
            ${this._sch.slots.map((e,n)=>{let i=at(e);return l`
                <div class="slot ${i?"bad":""}">
                  <div class="days" role="group" aria-label="Giorni">
                    ${Tt.map((a,r)=>l`<button class=${e.days.includes(r)?"day on":"day"} title=${J[r]} aria-pressed=${e.days.includes(r)?"true":"false"} @click=${()=>this._toggleDay(n,r)}>${a}</button>`)}
                  </div>
                  <div class="times">
                    <label>Accendi<input type="time" .value=${e.start} @change=${a=>this._patch(n,{start:a.target.value})} /></label>
                    <label>Spegni<input type="time" .value=${e.end} @change=${a=>this._patch(n,{end:a.target.value})} /></label>
                    <span class="grow"></span>
                    <button class="mini" aria-label="Duplica fascia" title="Duplica" @click=${()=>this._duplicate(n)}>⧉</button>
                    <button class="mini del" aria-label="Elimina fascia" title="Elimina" @click=${()=>this._remove(n)}>🗑</button>
                  </div>
                  <div class="sum">${i??`${Pt(e.days)}${Ot(e)?" \xB7 finisce il giorno dopo":""}`}</div>
                </div>`})}
            <button class="btn" @click=${()=>this._add()}>+ Aggiungi fascia</button>

            ${t.length?l`<div class="err">${t[0]}</div>`:u}
            ${this._error?l`<div class="err">${this._error}</div>`:u}
          </div>
          <div class="foot">
            <button class="btn" @click=${()=>this._close()}>Annulla</button>
            <button class="btn primary" ?disabled=${this._busy||t.length>0} @click=${()=>void this._save()}>Salva</button>
          </div>
        </div>
      </div>
    `}};T.styles=[C,$`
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
    `],m([_({attribute:!1})],T.prototype,"hass",2),m([_({attribute:!1})],T.prototype,"info",2),m([g()],T.prototype,"_sch",2),m([g()],T.prototype,"_busy",2),m([g()],T.prototype,"_error",2);customElements.get("stufa-schedule-dialog")||customElements.define("stufa-schedule-dialog",T);var R=class extends z{constructor(){super(...arguments);this._busy=!1;this._error="";this._onKey=t=>{t.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}async _send(t){this._busy=!0,this._error="";try{await this.hass.callWS({type:"stufa_pellet/timer",entry_id:this.info.entry_id,...t}),this.dispatchEvent(new CustomEvent("saved")),this._close()}catch(e){let n=e instanceof Error?e.message:e?.message??String(e);this._error=`Timer non impostato: ${n}`,this.isConnected||this.dispatchEvent(new CustomEvent("failed",{detail:this._error}))}finally{this._busy=!1}}render(){if(!this.info)return u;let t=Date.now(),e=this.info.entities.modo?this.hass.states[this.info.entities.modo]?.attributes:void 0,n=B(e,this.info.timer),i=V(e,this.info.schedule.enabled),a=this.info.settings;return l`
      <div class="backdrop" @click=${r=>r.target===r.currentTarget&&this._close()}>
        <div class="panel" role="dialog" aria-modal="true" aria-label="Timer della stufa a pellet">
          <div class="head">
            <div class="title">Timer della stufa a pellet</div>
            <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
          </div>
          <div class="body">
            ${n?l`<div class="active">
                  <span>${n.running?l`In corso: il timer finisce ${dt(Date.parse(n.end),t)}.${et("stufa",n,i,this.info.schedule.slots,t)}`:l`${Z("stufa",n,t,null)}.${et("stufa",n,i,this.info.schedule.slots,t)}`}</span>
                  <button class="btn big" ?disabled=${this._busy} @click=${()=>void this._send(n.running?{minutes:0}:{minutes:0,only_booked:!0})}>${n.running?"Ferma adesso":"Annulla"}</button>
                </div>`:u}
            <hh-timer-form
              kind="stufa"
              .slots=${this.info.schedule.slots}
              .scheduleEnabled=${i}
              .presets=${It}
              .minMinutes=${30}
              .maxMinutes=${1440}
              .existing=${n}
              .busy=${this._busy}
              .error=${this._error}
              .now=${t}
              .note=${a.away_entity&&a.empty_ask?"Se in casa non c'\xE8 nessuno chiede sui telefoni; senza risposta aspetta che rientri qualcuno.":a.away_entity?"Se a quell'ora in casa non c'\xE8 nessuno la stufa non parte, e ricevi un avviso.":"Per non accenderla a casa vuota scegli il sensore \xABCasa vuota\xBB nelle Preferenze della stufa."}
              @conferma=${r=>void this._send({minutes:r.detail.minutes,start:r.detail.start,after:r.detail.after})}
            ></hh-timer-form>
          </div>
        </div>
      </div>
    `}};R.styles=[C,$`
      .active { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; margin-bottom: 14px; border-radius: 14px; background: rgba(96, 165, 250, 0.16); font-size: 0.95rem; line-height: 1.35; }
      .big { flex: none; min-height: 52px; padding: 8px 16px; font-size: 1rem; }
    `],m([_({attribute:!1})],R.prototype,"hass",2),m([_({attribute:!1})],R.prototype,"info",2),m([g()],R.prototype,"_busy",2),m([g()],R.prototype,"_error",2);customElements.get("stufa-timer-dialog")||customElements.define("stufa-timer-dialog",R);var ct=24*36e5,Ft={vuota:"Casa vuota: la fascia non \xE8 partita, la stufa si accende quando rientra qualcuno.",sensore:"Non so se in casa c'\xE8 qualcuno: la fascia aspetta il sensore \xABCasa vuota\xBB.",rientro:"In casa c'\xE8 qualcuno: fra qualche minuto la stufa si accende.",timer:"Casa vuota: il timer aspetta che rientri qualcuno.",tardi:"Casa vuota: questa fascia \xE8 saltata, manca meno di mezz'ora alla fine."},qt={aperta:"Casa vuota: ho chiesto sui telefoni se accendere la stufa. Senza risposta aspetta che rientri qualcuno.",accendi:"Casa vuota, ma si accende lo stesso: l'avete scelto dal telefono.",aspetta:"Casa vuota: la stufa aspetta che rientri qualcuno, come avete scelto."},A=class extends z{constructor(){super(...arguments);this._config={type:"custom:stufa-pellet-card"};this._info=null;this._error="";this._segs=[];this._now=Date.now();this._loadedAt=0;this._timelineAt=0;this._loading=!1;this._syncers=new Set;this._cmdError=null}setConfig(t){this._config={...t},this.toggleAttribute("compact",t.compact===!0),this._info=null,this._loadedAt=0}getCardSize(){return 6}static getStubConfig(){return{type:"custom:stufa-pellet-card"}}connectedCallback(){super.connectedCallback(),this._tick=window.setInterval(()=>this._now=Date.now(),15e3)}disconnectedCallback(){super.disconnectedCallback(),this._tick&&window.clearInterval(this._tick)}updated(){this.hass&&!this._loading&&(!this._info||Date.now()-this._loadedAt>5*6e4)&&this._loadInfo(),this._info&&Date.now()-this._timelineAt>5*6e4&&this._loadTimeline()}async _loadInfo(){this._loading=!0;try{let t={type:"stufa_pellet/info"};this._config.entry_id&&(t.entry_id=this._config.entry_id),this._info=await this.hass.callWS(t),this._error=""}catch(t){let e=t instanceof Error?t.message:t?.message??String(t);this._error=`Stufa non configurata o integrazione non caricata (${e}).`}finally{this._loadedAt=Date.now(),this._loading=!1}}async _loadTimeline(){let t=this._info?.entities.stato;if(!t)return;this._timelineAt=Date.now();let e=Date.now(),n=e-ct;try{let i=await this.hass.callWS({type:"history/history_during_period",start_time:new Date(n).toISOString(),end_time:new Date(e).toISOString(),entity_ids:[t],include_start_time_state:!0,significant_changes_only:!1,minimal_response:!0,no_attributes:!0});this._segs=X(i[t],n,e)}catch{this._timelineAt=0}}async _open(t){if(!this._info)return;if(t==="stufa-schedule-dialog"||t==="stufa-timer-dialog"||t==="stufa-settings-dialog"){for(;this._loading;)await new Promise(i=>setTimeout(i,50));if(await this._loadInfo(),!this._info)return}let e=document.createElement(t);e.hass=this.hass,e.info=this._info,e.addEventListener("saved",()=>{this._loadedAt=0,this._timelineAt=0,this._loadInfo()}),e.addEventListener("failed",i=>{this._cmdError={text:i.detail,until:Date.now()+6e4},this._loadedAt=0,this._loadInfo()}),document.body.appendChild(e);let n=()=>{e.isConnected&&(e.hass=this.hass)};this._syncers.add(n),e.addEventListener("closed",()=>this._syncers.delete(n))}willUpdate(){for(let t of this._syncers)t()}async _send(t){try{await this.hass.callWS({entry_id:this._info?.entry_id,...t}),this._cmdError=null}catch(e){let n=e instanceof Error?e.message:e?.message??String(e);this._cmdError={text:`Comando non riuscito: ${n}`,until:Date.now()+6e4}}this._loadedAt=0,this._loadInfo()}_toggleSwitch(){let t=this._info?.sources.switch;t&&this.hass.callService("homeassistant","toggle",{entity_id:t})}_live(){let t=this._info,e=t.entities,n=e.stato?this.hass.states[e.stato]:void 0,i=n?.attributes??{},a=K(n?.state??t.state),r=O(i.potenza)??O(this.hass.states[t.sources.power_sensor]?.state),c=i.da??t.since,h=t.sources.switch?this.hass.states[t.sources.switch]?.state:void 0,b=t.sources.plug?this.hass.states[t.sources.plug]?.state:void 0,f=j=>e[j]?O(this.hass.states[e[j]]?.state):null,y=e.modo?this.hass.states[e.modo]:void 0,p=y?.attributes??{},k=["programma","manuale","fuori_programma","timer"].includes(String(y?.state))?y.state:t.mode,E=p.prossimo_evento??t.next_event?.time??null,x=p.prossima_azione?p.prossima_azione==="accensione"?"on":"off":t.next_event?.kind??"off",d=p.timer_fino??t.timer_until;return{mode:k,scheduleEnabled:V(p,t.schedule.enabled),modeKnown:y!==void 0&&y.state!=="unavailable"&&y.state!=="unknown",next:E?{kind:x,time:Date.parse(E)}:null,timerUntil:d?Date.parse(d):null,plan:B(p,t.timer),question:"domanda"in p?p.domanda:t.question,waitingHome:"attende_rientro"in p?p.attende_rientro:t.waiting_home,state:a,power:r,sinceMs:c?Date.parse(c):null,switchOn:h==="on"?!0:h==="off"?!1:null,plugOn:b==="on"?!0:b==="off"?!1:null,blocked:i.azioni_bloccate===!0,level:typeof i.livello=="string"?i.livello:null,fan:O(i.ventilatore),ignitions:f("accensioni_oggi"),hours:f("ore_in_funzione_oggi"),energy:f("energia_oggi")}}_tile(t,e,n,i=""){return l`<div class="tile"><ha-icon icon=${t}></ha-icon><div class="v">${n}</div><div class="l">${e}</div>${i?l`<div class="s">${i}</div>`:u}</div>`}render(){if(!this.hass)return u;let t=this._config.title??this._info?.title??"Stufa a pellet";if(this._error&&!this._info)return l`<ha-card><div class="pad"><div class="title">${t}</div><div class="errbox">${this._error}</div></div></ha-card>`;if(!this._info)return l`<ha-card><div class="pad"><div class="title">${t}</div><div class="muted">Carico…</div></div></ha-card>`;let e=this._info,n=e.settings,i=this._live(),a=bt(i.power,n),r=U[i.state],c=i.sinceMs!==null?Y(this._now-i.sinceMs):"",h=this._now-ct,b=p=>Math.min(100,Math.max(0,(p-h)/ct*100)),f=this._config.compact===!0,y=!!e.sources.switch&&i.modeKnown&&!i.scheduleEnabled&&i.mode!=="timer"&&e.schedule.slots.length>0;return l`
      <ha-card class=${f?"compact-host":""}>
        <div class=${f?"pad compact":"pad"}>
          <div class="top">
            <div class="title">${t}</div>
            <div class="pill ${r}"><i></i>${I[i.state]}${c&&i.state!=="non_disponibile"?l`<span class="since"> · da ${c}</span>`:u}</div>
          </div>

          ${e.sources.switch?(()=>{let p=Ht(i.mode,i.scheduleEnabled,i.next,i.timerUntil,this._now,i.plan?pt("stufa",i.plan.after,i.scheduleEnabled,e.schedule.slots,Date.parse(i.plan.end),this._now):null);return y&&i.mode==="manuale"?u:l`<div class="mode ${p.tone}"><ha-icon icon=${p.icon}></ha-icon><span class="ml">${p.label}</span>${p.detail?l`<span class="md">· ${p.detail}</span>`:u}</div>`})():u}
          ${e.sources.switch&&i.plan&&!i.plan.running?l`<div class="plan"><ha-icon icon="mdi:timer-outline"></ha-icon><span>${Z("stufa",i.plan,this._now,null)}</span>
                <button class="btn" @click=${()=>void this._send({type:"stufa_pellet/timer",minutes:0,only_booked:!0})}>Annulla</button></div>`:u}
          ${e.sources.switch&&i.question&&qt[i.question]&&i.state==="spenta"?l`<div class="plan"><ha-icon icon="mdi:home-clock"></ha-icon><span>${qt[i.question]}</span></div>`:e.sources.switch&&i.waitingHome&&Ft[i.waitingHome]?l`<div class="plan"><ha-icon icon="mdi:home-clock"></ha-icon><span>${Ft[i.waitingHome]}</span></div>`:u}
          ${y?l`<div class="plan warn"><ha-icon icon="mdi:calendar-remove"></ha-icon><span>Il programma è fermo: le fasce non partono.</span>
                <button class="btn" @click=${()=>void this._send({type:"stufa_pellet/schedule",enabled:!0})}>Riprendi il programma</button></div>`:u}
          ${this._cmdError&&this._cmdError.until>this._now?l`<div class="errbox cmd" role="alert">${this._cmdError.text}</div>`:u}

          <div class="main">
            <div class="stove">${W(Dt(i.state,n.tile_color))}</div>
            <div class="side">
              <div class="power">
                <div class="pw">
                  <div class="big">${v(i.power,i.power!==null&&i.power%1?1:0)}<span> W</span></div>
                  <div class="muted">potenza della presa</div>
                </div>
                ${i.level?l`<div class="est" role="img" aria-label=${At(i.level,i.fan)} title="Stima dalla potenza assorbita (mediana degli ultimi 2 minuti)">
                      <div class="lg">${W(mt(st(i.level)))}</div>
                      <div class="fan">
                        <div class="fanicon" style=${`--spin:${ut(i.fan)??1.5}s`}>${W(ht())}</div>
                        <div class="fv">${i.fan===null?"\u2013":`${Math.round(i.fan)} %`}</div>
                      </div>
                    </div>`:u}
              </div>
              <div class="gauge" aria-label="Potenza e soglie">
                <div class="bar">
                  ${a.zones.map(p=>l`<div class="zone" style="left:${p.from}%;width:${Math.max(.8,p.to-p.from)}%;background:${p.color}" title=${p.label}></div>`)}
                  ${a.marker!==null?l`<div class="mark" style="left:${a.marker}%"></div>`:u}
                </div>
                <div class="ticks">${a.ticks.map(p=>l`<span style="left:${p.at}%">${p.label}</span>`)}</div>
              </div>
              <div class="tiles">
                ${this._tile("mdi:fire-circle",f?"Accensioni":"Accensioni oggi",i.ignitions!==null?v(i.ignitions):"\u2013")}
                ${this._tile("mdi:clock-outline",f?"In funzione":"In funzione oggi",i.hours!==null?`${v(i.hours,1)} h`:"\u2013")}
                ${e.sources.switch?this._tile("mdi:toggle-switch","Interruttore",i.switchOn===null?"\u2013":i.switchOn?"Acceso":"Spento",i.blocked?"azioni bloccate":""):u}
                ${e.sources.plug?this._tile(i.plugOn===!1?"mdi:power-plug-off":"mdi:power-plug","Presa",i.plugOn===null?"\u2013":i.plugOn?"Accesa":"Spenta"):u}
                ${i.energy!==null?this._tile("mdi:lightning-bolt",f?"Energia":"Energia oggi",`${v(i.energy,2)} kWh`):u}
              </div>
            </div>
          </div>

          <div class="tl">
            <div class="tlh"><span>Ultime 24 ore</span><span class="muted">${this._segs.length===0?"nessun dato":""}</span></div>
            <div class="tlbar">
              ${this._segs.map(p=>l`<div class="seg" title=${I[p.state]} style="left:${b(p.from)}%;width:${Math.max(.3,b(p.to)-b(p.from))}%;background:${w[p.state]==="transparent"?"#9aa1ad":w[p.state]}"></div>`)}
            </div>
            <div class="tlt"><span>24 h fa</span><span>12 h fa</span><span>ora</span></div>
          </div>

          <div class="actions">
            <button class="btn" @click=${()=>void this._open("stufa-info-dialog")}><ha-icon icon="mdi:information-outline"></ha-icon>Stato</button>
            <button class="btn" @click=${()=>void this._open("stufa-charts-dialog")}><ha-icon icon="mdi:chart-line"></ha-icon>Grafici</button>
            ${e.sources.switch?l`<button class="btn" @click=${()=>void this._open("stufa-schedule-dialog")}><ha-icon icon="mdi:calendar-clock"></ha-icon>Programma</button>
                <button class="btn" @click=${()=>void this._open("stufa-timer-dialog")}><ha-icon icon="mdi:timer-outline"></ha-icon>Timer</button>`:u}
            ${n.show_switch_button&&e.sources.switch?l`<button class=${i.switchOn?"btn plug on":"btn plug"} title="Tocca per accendere o spegnere la stufa" @click=${()=>this._toggleSwitch()} aria-pressed=${i.switchOn?"true":"false"}><ha-icon icon="mdi:power"></ha-icon>${f?i.switchOn?"Acceso":"Spento":i.switchOn?"Interruttore acceso":"Interruttore spento"}</button>`:u}
            <span class="grow"></span>
            <button class="btn icon" aria-label="Preferenze" @click=${()=>void this._open("stufa-settings-dialog")}><ha-icon icon="mdi:cog"></ha-icon></button>
          </div>
        </div>
      </ha-card>
    `}};A.styles=$`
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
    .errbox.cmd { margin: 0 0 12px; }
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
    .plan { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; padding: 6px 8px 6px 12px; border-radius: 12px; background: rgba(96, 165, 250, 0.16); font-size: 0.88rem; line-height: 1.3; }
    .plan.warn { background: rgba(245, 158, 11, 0.18); }
    .plan span { flex: 1; min-width: 0; }
    .plan ha-icon { flex: none; --mdc-icon-size: 20px; }
    .plan .btn { flex: none; min-height: 48px; font-weight: 600; }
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
    .compact .plan { margin-bottom: 6px; padding: 4px 6px 4px 12px; font-size: 0.85rem; }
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
    .compact .plan .btn { min-height: 42px; }
    .compact .btn ha-icon { --mdc-icon-size: 18px; }
    @media (max-width: 420px) {
      .main { flex-direction: column; align-items: center; }
      .stove { flex: none; width: 52%; }
      .side { width: 100%; }
    }
  `,m([_({attribute:!1})],A.prototype,"hass",2),m([g()],A.prototype,"_config",2),m([g()],A.prototype,"_info",2),m([g()],A.prototype,"_error",2),m([g()],A.prototype,"_segs",2),m([g()],A.prototype,"_now",2),m([g()],A.prototype,"_cmdError",2);export{A as StufaPelletCard};
