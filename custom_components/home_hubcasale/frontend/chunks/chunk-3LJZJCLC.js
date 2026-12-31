import{a as C}from"./chunk-XC6FRBCH.js";function $(e){if(e==null)return null;if(typeof e=="number")return e<1e11?e*1e3:e;let t=Date.parse(e);return Number.isNaN(t)?null:t}function T(e){return $(e.lu??e.last_updated??e.lc??e.last_changed)}function R(e){return e.s??e.state}function E(e){let t=[];for(let n of e??[]){let r=T(n),o=R(n);if(r===null||o===void 0||o===""||o==="unavailable"||o==="unknown")continue;let l=Number(o);Number.isFinite(l)&&t.push({t:r,v:l})}return t.sort((n,r)=>n.t-r.t)}function H(e){let t=[];for(let n of e??[]){let r=T(n),o=R(n);r!==null&&o!==void 0&&t.push({t:r,s:o})}return t.sort((n,r)=>n.t-r.t)}var z=3*3600*1e3;function G(e,t,n,r,o=z){let l=new Array(r).fill(null);if(r<=0||n<=t)return l;let i=(n-t)/r,c=0,a=null,f=0;for(let d=0;d<r;d++){let p=t+d*i,k=p+i;for(;c<e.length&&e[c].t<=p;)a=e[c].v,f=e[c].t,c++;let _=0,g=0,D=p,x=a,v=f,K=I=>{if(x===null)return;let y=Math.min(I,v+o)-D;y>0&&(_+=x*y,g+=y)},m=c;for(;m<e.length&&e[m].t<k;)K(e[m].t),D=e[m].t,x=e[m].v,v=e[m].t,m++;K(k),l[d]=g>0?_/g:null}return l}function q(e){let t=1/0,n=-1/0,r=0,o=0,l=null;for(let i of e)i!==null&&(i<t&&(t=i),i>n&&(n=i),r+=i,o++,l=i);return o===0||l===null?null:{min:t,max:n,avg:r/o,last:l}}function O(e){let t=Math.pow(10,Math.floor(Math.log10(e))),n=e/t;return(n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*t}function V(e,t){let n=t.ticks.length>1?Math.abs(t.ticks[1]-t.ticks[0]):1,r=n>=1?0:Math.min(4,Math.ceil(-Math.log10(n)-1e-9)),o=Number(e.toFixed(r));return(Number.isInteger(o)&&r===0?String(o):o.toFixed(r)).replace(".",",")}function j(e,t,n=5){if(!Number.isFinite(e)||!Number.isFinite(t))return{min:0,max:1,ticks:[0,1]};if(t-e<1e-9){let c=e;e=c-1,t=c+1}let r=O((t-e)/Math.max(1,n-1)),o=Math.floor(e/r+1e-9)*r,l=Math.ceil(t/r-1e-9)*r,i=[];for(let c=o;c<=l+r*1e-6;c+=r)i.push(Math.round(c/r)*r);return{min:o,max:l,ticks:i}}var S=["dom","lun","mar","mer","gio","ven","sab"];function h(e){return`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`}var F=[1,2,3,6,12,24,48];function U(e,t,n=6){let r=(t-e)/36e5,o=F.find(a=>r/a<=n)??48,l=o*36e5,i=new Date(e);i.setMinutes(0,0,0),o>=24?i.setHours(0):i.setHours(Math.ceil(i.getHours()/o)*o);let c=[];for(let a=i.getTime();a<=t;a+=l){if(a<e)continue;let f=new Date(a),d=f.getHours()===0;c.push({t:a,major:d,label:r>30&&d?`${S[f.getDay()]} ${f.getDate()}`:h(f)})}return c}function Y(e){let t=new Date(e),n=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"];return`${S[t.getDay()]} ${t.getDate()} ${n[t.getMonth()]}, ${h(t)}`}function X(e,t,n){let r="",o=!1;for(let l=0;l<e.length;l++){let i=e[l];if(i===null){o=!1;continue}r+=`${o?"L":"M"}${t(l).toFixed(1)} ${n(i).toFixed(1)}`,o=!0}return r}function N(e,t,n){let r=[],o=null;for(let a of e)if(a.t<=t)o=a;else break;let l=t,i=o?.s??"";for(let a of e)a.t<=t||a.t>=n||(i!==""&&r.push({from:l,to:a.t,state:i}),l=a.t,i=a.s);i!==""&&l<n&&r.push({from:l,to:n,state:i});let c=[];for(let a of r){let f=c[c.length-1];f&&f.state===a.state&&f.to===a.from?f.to=a.to:c.push({...a})}return c}function J(e,t){let n=null;for(let r of e)if(r.t<=t)n=r.s;else break;return n}function Q(e){let t=e.trim().toUpperCase();return["WORK","LAVORO","WORKING"].includes(t)?"#ef4444":["START","WAIT","AVVIO","ATTESA","ACCENSIONE"].includes(t)?"#f59e0b":t==="ECO STOP"?"#60a5fa":["STAND BY","STANDBY"].includes(t)?"#a78bfa":t.startsWith("ALARM")||t==="ALLARME"?"#b91c1c":["UNAVAILABLE","UNKNOWN"].includes(t)?"transparent":"#475569"}var s={puffer:{id:"puffer",entityKey:"puffer_effective",label:"Puffer a-acs (S. BOILER)",unit:"\xB0C",color:"#f97316",axis:"l",decimals:1},boilerTop:{id:"boilerTop",entityKey:"boiler_top",label:"Puffer a-sol (S3)",unit:"\xB0C",color:"#ef4444",axis:"l",decimals:1},boilerBottom:{id:"boilerBottom",entityKey:"boiler_bottom",label:"Puffer d-sol (S2)",unit:"\xB0C",color:"#3b82f6",axis:"l",decimals:1},integIn:{id:"integIn",entityKey:"coil_integ_in",label:"Puffer c-dx (PUF.L)",unit:"\xB0C",color:"#ec4899",axis:"l",decimals:1},integOut:{id:"integOut",entityKey:"coil_integ_out",label:"Puffer b-dx (PUF.H)",unit:"\xB0C",color:"#0ea5e9",axis:"l",decimals:1},stoveWater:{id:"stoveWater",entityKey:"stove_water",label:"Acqua caldaia",unit:"\xB0C",color:"#a855f7",axis:"l",decimals:1},collector:{id:"collector",entityKey:"collector_temp",label:"Collettore solare (S1)",unit:"\xB0C",color:"#eab308",axis:"l",decimals:1},smoke:{id:"smoke",entityKey:"smoke",label:"Fumi",unit:"\xB0C",color:"#94a3b8",axis:"l",decimals:0},power:{id:"power",entityKey:"power",label:"Potenza caldaia (%)",unit:"%",color:"#22c55e",axis:"r",decimals:0},solarIn:{id:"solarIn",entityKey:"coil_solar_in",label:"Serpentina solare, ingresso (dal collettore)",unit:"\xB0C",color:"#f59e0b",axis:"l",decimals:1},solarOut:{id:"solarOut",entityKey:"coil_solar_out",label:"Serpentina solare, uscita (S4, al collettore)",unit:"\xB0C",color:"#06b6d4",axis:"l",decimals:1},solarKw:{id:"solarKw",entityKey:"solar_power",label:"Potenza solare",unit:"kW",color:"#22c55e",axis:"r",decimals:2},gtiStation:{id:"gtiStation",entityKey:"gti_station",label:"Irraggiamento sul piano (stazione)",unit:"W/m\xB2",color:"#f59e0b",axis:"l",decimals:0},gtiForecast:{id:"gtiForecast",entityKey:"gti_forecast",label:"Irraggiamento previsto (Open-Meteo)",unit:"W/m\xB2",color:"#3b82f6",axis:"l",decimals:0},gtiSatellite:{id:"gtiSatellite",entityKey:"gti_satellite",label:"Irraggiamento osservato (satellite)",unit:"W/m\xB2",color:"#22c55e",axis:"l",decimals:0,timeShiftMs:-2*36e5},cloudForecast:{id:"cloudForecast",entityKey:"cloud_forecast",label:"Nuvolosit\xE0 prevista",unit:"%",color:"#94a3b8",axis:"r",decimals:0},stationRaw:{id:"stationRaw",entityKey:"irr_station_raw",label:"Irraggiamento orizzontale (stazione, originale)",unit:"W/m\xB2",color:"#9ca3af",axis:"l",decimals:0},stationCorr:{id:"stationCorr",entityKey:"irr_station_corrected",label:"Irraggiamento orizzontale (stazione, corretto)",unit:"W/m\xB2",color:"#f59e0b",axis:"l",decimals:0},allskyIrr:{id:"allskyIrr",entityKey:"allsky_irradiance",label:"Irraggiamento orizzontale (stimato dall'allsky)",unit:"W/m\xB2",color:"#8b5cf6",axis:"l",decimals:0},allskyCloud:{id:"allskyCloud",entityKey:"allsky_cloud",label:"Copertura nuvolosa (allsky)",unit:"%",color:"#64748b",axis:"r",decimals:0},dhwHot:{id:"dhwHot",entityKey:"dhw_hot",label:"Acqua calda verso le utenze (miscelata)",unit:"\xB0C",color:"#ef4444",axis:"l",decimals:1},dhwPower:{id:"dhwPower",entityKey:"dhw_power",label:"Potenza dell'acqua calda",unit:"kW",color:"#f59e0b",axis:"r",decimals:2},dhwFlow:{id:"dhwFlow",entityKey:"dhw_flow",label:"Portata dell'acqua calda",unit:"L/min",color:"#14b8a6",axis:"r",decimals:1},dhwCold:{id:"dhwCold",entityKey:"dhw_cold",label:"Acqua fredda dalla rete",unit:"\xB0C",color:"#3b82f6",axis:"l",decimals:1},pufferLeftB:{id:"pufferLeftB",entityKey:"puffer_left_b",label:"Puffer b-sx (consenso pompa)",unit:"\xB0C",color:"#f43f5e",axis:"l",decimals:1},pufferLeftC:{id:"pufferLeftC",entityKey:"puffer_left_c",label:"Puffer c-sx",unit:"\xB0C",color:"#8b5cf6",axis:"l",decimals:1},heatFlow:{id:"heatFlow",entityKey:"heating_flow_temp",label:"Termosifoni, mandata",unit:"\xB0C",color:"#ef4444",axis:"l",decimals:1},heatReturn:{id:"heatReturn",entityKey:"heating_return_temp",label:"Termosifoni, ritorno",unit:"\xB0C",color:"#3b82f6",axis:"l",decimals:1},heatKw:{id:"heatKw",entityKey:"heating_power",label:"Potenza ai termosifoni",unit:"kW",color:"#f59e0b",axis:"r",decimals:2},collectorW:{id:"collectorW",entityKey:"collector_power",label:"Centralina solare, watt (pompa del collettore)",unit:"W",color:"#84cc16",axis:"r",decimals:0}},u=e=>({...e,on:!0}),b=e=>({...e,on:!1}),W=[{id:"temperature",title:"Temperature",series:[u(s.boilerTop),u(s.puffer),u(s.pufferLeftB),u(s.boilerBottom),u(s.stoveWater),b(s.collector)]},{id:"puffer",title:"Puffer",series:[u(s.boilerTop),u(s.puffer),u(s.pufferLeftB),u(s.integOut),u(s.pufferLeftC),u(s.integIn),u(s.boilerBottom)]},{id:"caldaia",title:"Caldaia",series:[u(s.stoveWater),u(s.integOut),u(s.integIn),u(s.puffer),b(s.smoke),u(s.power)]},{id:"riscaldamento",title:"Riscaldamento",series:[u(s.heatFlow),u(s.heatReturn),u(s.pufferLeftB),u(s.heatKw)]},{id:"acqua",title:"Acqua calda",strip:"draw",series:[u(s.dhwHot),u(s.dhwCold),u(s.puffer),u(s.dhwPower),b(s.boilerTop)]},{id:"solare",title:"Solare",series:[u(s.collector),u(s.solarIn),u(s.solarOut),u(s.boilerBottom),b(s.solarKw)]},{id:"irraggiamento",title:"Irraggiamento",series:[u(s.gtiStation),u(s.gtiForecast),u(s.gtiSatellite),u(s.cloudForecast)]},{id:"allsky",title:"AllSky",series:[b(s.stationRaw),u(s.stationCorr),u(s.allskyIrr),u(s.allskyCloud),b(s.cloudForecast)]}];function Z(){return W}var P=["#f97316","#22c55e","#a855f7","#ec4899","#0ea5e9","#14b8a6","#eab308","#ef4444"];function L(e,t){let n=/^#([0-9a-f]{6})$/i.exec(e);if(!n)return e;let r=parseInt(n[1],16),o=a=>Math.round(a+(255-a)*t),l=o(r>>16&255),i=o(r>>8&255),c=o(r&255);return`#${(1<<24|l<<16|i<<8|c).toString(16).slice(1)}`}function A(e,t){return`room_${e}_${t}`}function ee(e,t){let n=/^room_(.+)_(t|h)$/.exec(t);if(!n)return;let r=e?.find(o=>o.id===n[1]);return r?n[2]==="t"?r.temperature:r.humidity:void 0}function te(e,t){let n=[];return e.forEach((r,o)=>{let l=P[o%P.length];n.push({id:`${r.id}_t`,entityKey:A(r.id,"t"),label:`${r.name}, temperatura`,unit:"\xB0C",color:l,axis:"l",decimals:1,on:t?r.id===t:!0}),n.push({id:`${r.id}_h`,entityKey:A(r.id,"h"),label:`${r.name}, umidit\xE0`,unit:"%",color:L(l,.5),axis:"r",decimals:0,on:t?r.id===t:!1})}),{id:"stanze",title:"Stanze",series:n}}function re(){return Object.values(s).map(e=>({...e,on:["puffer","boilerTop","stoveWater"].includes(e.id)}))}var ne=[{id:"6h",label:"6 h",hours:6},{id:"24h",label:"24 h",hours:24},{id:"3d",label:"3 gg",hours:72},{id:"7d",label:"7 gg",hours:168}];function oe(e,t){return e==null||!Number.isFinite(e)?"\u2013":`${e.toFixed(t.decimals).replace(".",",")} ${t.unit}`}function ie(e,t){return t.max-t.min<1e-9?.5:(e-t.min)/(t.max-t.min)}function M(e,t,n,r){if(n<=t||e.length===0)return null;let o=null,l=t,i=0,c=!1;for(let a of e){if(a.t<=t){o=a.v;continue}if(a.t>=n)break;o!==null&&(i+=o*(a.t-l),c=!0),o=a.v,l=a.t}return o!==null&&(i+=o*(n-l),c=!0),c?i/r:null}function le(e,t,n,r=[],o=[],l=[]){return N(e,t,n).filter(i=>i.state==="on").map(i=>{let c=i.to>=n,a=c?void 0:r.find(f=>f.t>=i.to-3e4&&f.t<=i.to+3e5);return{from:i.from,to:i.to,open:c,drop:a?a.v:null,kwh:M(o,i.from,i.to,36e5),litres:M(l,i.from,i.to,6e4)}})}var w=(e,t)=>t===null?e:(e??0)+t;function ae(e){let t=0,n=0,r=null,o=null;for(let l of e){let i=(l.to-l.from)/6e4;t+=i,i>n&&(n=i),r=w(r,l.kwh),o=w(o,l.litres)}return{count:e.length,minutes:t,longest:n,kwh:r,litres:o}}function se(e,t,n){let r=[],o=new Date(t);for(o.setHours(0,0,0,0);o.getTime()<=n;){let l=o.getTime();o.setDate(o.getDate()+1);let i=o.getTime(),c=e.filter(a=>a.from>=l&&a.from<i);r.push({day:l,count:c.length,minutes:c.reduce((a,f)=>a+(f.to-f.from)/6e4,0),kwh:c.reduce((a,f)=>w(a,f.kwh),null)})}return r}function ue(e){if(e<1)return`${Math.round(e*60)} s`;if(e<60)return`${Math.round(e)} min`;let t=Math.floor(e/60);return`${t} h ${String(Math.round(e-t*60)).padStart(2,"0")}`}function ce(e){let t=new Date(e);return`${S[t.getDay()]} ${t.getDate()}`}var me=C`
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
`;export{E as a,H as b,G as c,q as d,V as e,j as f,U as g,Y as h,X as i,N as j,J as k,Q as l,W as m,Z as n,ee as o,te as p,re as q,ne as r,oe as s,ie as t,le as u,ae as v,se as w,ue as x,ce as y,me as z};
