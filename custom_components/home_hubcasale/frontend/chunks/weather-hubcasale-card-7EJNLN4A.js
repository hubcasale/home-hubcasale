import{a as A}from"./chunk-WPP4IH5A.js";import{a as I,d as p,e as h,g as m,h as T}from"./chunk-QFI7OTRI.js";import"./chunk-LO2NM3CE.js";var w=(i,r,t)=>Math.min(t,Math.max(r,i)),V=(i,r,t)=>i+(r-i)*t;function B(i,r){let a=Math.log(w(r,1,100)/100)+17.62*i/(243.12+i);return 243.12*a/(17.62-a)}function Z(i,r,t){if(i<=10&&t>4.8){let e=Math.pow(t,.16);return 13.12+.6215*i-11.37*e+.3965*i*e}if(i>=26&&r>=40){let e=i*9/5+32;return(-42.379+2.04901523*e+10.14333127*r-.22475541*e*r-.00683783*e*e-.05481717*r*r+.00122874*e*e*r+85282e-8*e*r*r-199e-8*e*e*r*r-32)*5/9}return i}var St=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSO","SO","OSO","O","ONO","NO","NNO"];function P(i){return St[Math.round((i%360+360)%360/22.5)%16]}function X(i){let r=i.trim().toLowerCase();return r==="in"||r==="inch"||r==="inches"?2:r==="cm"?5:50}var Q=[0,45,90,135,180,225,270,315,360].map(i=>({v:i,label:P(i)}));function J(i){return i===null||Number.isNaN(i)?"":i>=.8?"up":i<=-.8?"down":"steady"}function N(i){return i<3?{label:"Basso",color:"#5cb85c",index:0}:i<6?{label:"Moderato",color:"#f0d33c",index:1}:i<8?{label:"Alto",color:"#f0923c",index:2}:i<11?{label:"Molto alto",color:"#e0463c",index:3}:{label:"Estremo",color:"#a84bd0",index:4}}var M=[[-15,[128,60,190]],[-5,[60,110,220]],[5,[60,180,210]],[14,[80,190,110]],[22,[235,205,60]],[30,[240,140,50]],[40,[220,60,50]]];function j(i){let r=w(i,M[0][0],M[M.length-1][0]);for(let t=1;t<M.length;t++)if(r<=M[t][0]){let[e,a]=M[t-1],[n,s]=M[t],o=(r-e)/(n-e);return`rgb(${Math.round(V(a[0],s[0],o))},${Math.round(V(a[1],s[1],o))},${Math.round(V(a[2],s[2],o))})`}return"rgb(220,60,50)"}function L(i,r){if(!i||i.length===0)return null;let t=0,e=i.length-1,a=-1;for(;t<=e;){let n=t+e>>1;i[n].ts<=r?(a=n,t=n+1):e=n-1}return a<0?null:i[a].v}function E(i){let r=new Date(i);return r.setHours(0,0,0,0),r.getTime()}function z(i,r){let t=new Date(i);return t.setDate(t.getDate()+r),t.getTime()}function W(i){let r=[];for(let t of i??[]){let e=t.s??t.state,a=typeof e=="number"?e:parseFloat(e);if(!Number.isFinite(a))continue;let n=t.lu??t.last_updated??t.lc??t.last_changed,s=typeof n=="number"?n*1e3:Date.parse(n);Number.isFinite(s)&&r.push({ts:s,v:a})}return r.sort((t,e)=>t.ts-e.ts)}function tt(i,r){if(i.length<=r)return i;let t=[],e=i.length/r;for(let a=0;a<r;a++){let n=Math.floor(a*e),s=Math.max(n+1,Math.floor((a+1)*e)),o=0;for(let l=n;l<s;l++)o+=i[l].v;t.push({ts:i[n].ts,v:o/(s-n)})}return t}function b(i,r=1){return i==null||!Number.isFinite(i)?"\u2013":i.toFixed(r).replace(".",",")}function H(i,r){let t=new Date(i);return t.setHours(0,r,0,0),t.getTime()}function et(i){let r=Math.max(0,Math.round(i/1e3));if(r<60)return`${r} secondi fa`;let t=Math.round(r/60);if(t<60)return`${t} min fa`;let e=Math.round(t/60);return e<24?`${e} h fa`:`${Math.round(e/24)} g fa`}function it(i,r,t=5){if(!(r>i))return[i];let e=(r-i)/t,a=Math.pow(10,Math.floor(Math.log10(e))),n=e/a,s=(n<1.5?1:n<3?2:n<7?5:10)*a,o=[];for(let l=Math.ceil(i/s)*s;l<=r+s*1e-9;l+=s)o.push(Math.round(l/s)*s+0);return o}function rt(i){if(i==null)return null;let r=String(i).trim().toLowerCase();if(["on","true","yes","rain","raining","wet","detected","drizzle","piove","pioggia"].includes(r))return!0;if(["off","false","no","none","dry","clear","not_detected","non piove"].includes(r))return!1;let t=parseFloat(r);return Number.isFinite(t)?t>0:null}function Y(i,r,t){if(!(t>0))return i;let e=(r??15)+273.15;return i*Math.pow(1-.0065*t/(e+.0065*t),-5.257)}var O=class extends T{constructor(){super();this._close=()=>this.remove();this._esc=()=>{};this.spec=null,this._cursor=null}_geom(){return{w:880,h:340,l:46,r:14,t:12,b:28}}_onMove(t){let e=this._geom(),a=t.currentTarget,n=a.getBoundingClientRect(),s=(t.clientX-n.left)/n.width*e.w;this._cursor=Math.min(1,Math.max(0,(s-e.l)/(e.w-e.l-e.r)))}render(){let t=this.spec;if(!t)return m;let e=this._geom(),a=t.dayStart,n=a+864e5,s=t.series.flatMap(d=>d.data.map(v=>v.v)),o=s.length>0,l=t.yMin??(o?Math.min(...s):0),u=t.yMax??(o?Math.max(...s):1);if(t.yMin===void 0||t.yMax===void 0){let d=(u-l)*.1||1;t.yMin===void 0&&(l-=d),t.yMax===void 0&&(u+=d)}let c=d=>e.l+(d-a)/(n-a)*(e.w-e.l-e.r),f=d=>e.t+(1-(d-l)/(u-l))*(e.h-e.t-e.b),g=it(l,u,5),$=t.decimals??((g[1]??1)-(g[0]??0)<1?1:0),k=t.compass?Q:g.map(d=>({v:d,label:b(d,$)})),S=(d,v)=>t.compass&&d!==null?`${P(d)} (${b(d,0)}\xB0)`:`${b(d,$)} ${v}`,x=this._cursor===null?null:a+this._cursor*(n-a),wt=x===null?[]:t.series.map(d=>{let v=null;for(let R of d.data)if(R.ts<=x)v=R.v;else break;return{s:d,v}});return p`
      <div class="box" @click=${d=>d.stopPropagation()}>
        <div class="head"><h2>${t.title}</h2><button class="x" aria-label="Chiudi" @click=${this._close}>×</button></div>
        <div class="legend">${t.series.map(d=>p`<span><span class="sw" style="background:${d.color}"></span>${d.label}${d.unit?` (${d.unit})`:""}</span>`)}</div>
        ${o?p`
        <svg viewBox="0 0 ${e.w} ${e.h}" @pointermove=${this._onMove} @pointerdown=${this._onMove} @pointerleave=${()=>this._cursor=null}>
          ${k.map(d=>h`<line class="grid" x1="${e.l}" x2="${e.w-e.r}" y1="${f(d.v)}" y2="${f(d.v)}"/><text class="axis" x="${e.l-6}" y="${f(d.v)+4}" text-anchor="end">${d.label}</text>`)}
          ${[0,3,6,9,12,15,18,21,24].map(d=>h`<line class="grid" x1="${c(a+d*36e5)}" x2="${c(a+d*36e5)}" y1="${e.t}" y2="${e.h-e.b}" opacity=".5"/><text class="axis" x="${c(a+d*36e5)}" y="${e.h-8}" text-anchor="middle">${String(d%24).padStart(2,"0")}:00</text>`)}
          ${t.series.map(d=>{let v=tt(d.data.filter(y=>y.ts>=a&&y.ts<=n),420);if(v.length===0)return m;if(d.style==="dots")return h`${v.map(y=>h`<circle cx="${c(y.ts)}" cy="${f(y.v)}" r="2.2" fill="${d.color}"/>`)}`;let R=v.map((y,kt)=>`${kt?"L":"M"}${c(y.ts).toFixed(1)} ${f(y.v).toFixed(1)}`).join(" "),$t=d.style==="area"?h`<path d="${R} L${c(v[v.length-1].ts)} ${e.h-e.b} L${c(v[0].ts)} ${e.h-e.b} Z" fill="${d.color}" opacity=".18"/>`:m;return h`${$t}<path d="${R}" fill="none" stroke="${d.color}" stroke-width="2" stroke-linejoin="round"/>`})}
          ${x===null?m:h`<line x1="${c(x)}" x2="${c(x)}" y1="${e.t}" y2="${e.h-e.b}" stroke="var(--primary-text-color,#fff)" stroke-width="1" opacity=".6"/>`}
        </svg>
        <div class="read">${x===null?p`<span style="color:var(--secondary-text-color)">Tocca il grafico per leggere i valori.</span>`:p`<b>${new Date(x).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}</b>${wt.map(d=>p`<span><span class="sw" style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${d.s.color};margin-right:5px"></span>${S(d.v,d.s.unit)}</span>`)}`}
        </div>`:p`<div class="empty">Nessun dato per questo giorno.</div>`}
      </div>`}connectedCallback(){super.connectedCallback(),this.addEventListener("click",this._close),this._esc=t=>{t.key==="Escape"&&this._close()},window.addEventListener("keydown",this._esc)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._esc)}};O.properties={spec:{attribute:!1},_cursor:{state:!0}},O.styles=I`
    :host { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.55); font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif); }
    .box { background: var(--card-background-color, #1c1c1c); color: var(--primary-text-color, #e1e1e1); border-radius: 14px; width: min(920px, 96vw); max-height: 92vh; overflow: auto; padding: 14px 16px 16px; box-shadow: 0 8px 32px rgba(0,0,0,.5); }
    .head { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
    .head h2 { margin: 0; font-size: 1.1rem; font-weight: 500; flex: 1; }
    button.x { border: 0; background: transparent; color: inherit; font-size: 1.6rem; line-height: 1; min-width: 44px; min-height: 44px; border-radius: 22px; cursor: pointer; }
    .legend { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: .85rem; color: var(--secondary-text-color, #9b9b9b); margin: 2px 0 8px; }
    .legend span.sw { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
    svg { width: 100%; height: auto; display: block; touch-action: none; cursor: crosshair; }
    .grid { stroke: var(--divider-color, #3a3a3a); stroke-width: 1; }
    .axis { fill: var(--secondary-text-color, #9b9b9b); font-size: 11px; }
    .read { display: flex; flex-wrap: wrap; gap: 4px 18px; font-size: .95rem; min-height: 1.4em; margin-top: 6px; }
    .empty { padding: 40px 0; text-align: center; color: var(--secondary-text-color, #9b9b9b); }
  `;A("whc-chart-dialog",O);var C=["temperature","feels_like","humidity","dew_point","wind_speed","wind_gust","wind_direction","rain_rate","rain_day","pressure","uv","radiation","weather","rain_now"];function K(){let i={};for(let r of C)i[r]="";return{title:"",entities:i,map:{enabled:!0,zoom:7},forecast:{enabled:!0},pressure_altitude:0,tablet:!1}}var at=7;function nt(i){let r=K(),t=i??{},e={...r.entities};for(let s of C){let o=t.entities?.[s];typeof o=="string"&&(e[s]=o.trim())}let a=Number(t.pressure_altitude),n=Number(t.map?.zoom);return{title:typeof t.title=="string"?t.title.trim():"",entities:e,map:{enabled:t.map?.enabled!==!1,zoom:Number.isFinite(n)&&n>=3&&n<=12?Math.round(n):at},forecast:{enabled:t.forecast?.enabled!==!1},pressure_altitude:Number.isFinite(a)?Math.max(0,Math.min(5e3,Math.round(a))):0,tablet:t.tablet===!0}}function F(i){let r=i??{},t=r.entities&&typeof r.entities=="object"?r.entities:void 0;return nt({title:r.title,tablet:r.tablet,pressure_altitude:r.pressure_altitude,entities:t,map:r.map,forecast:r.forecast})}function st(i){let r=i?.grid_options?.rows;return typeof r=="number"&&Number.isFinite(r)}function ot(i,r){return{title:i.title,tablet:i.tablet,fill_height:r?.fill_height===!0,color:typeof r?.color=="string"&&r.color!=="none"?r.color:"",...i.entities,show_forecast:i.forecast.enabled,show_map:i.map.enabled,map_zoom:i.map.zoom,pressure_altitude:i.pressure_altitude}}function lt(i,r){let t=["type","title","tablet","fill_height","color","pressure_altitude","entities","map","forecast"],e={};for(let[u,c]of Object.entries(r??{}))t.includes(u)||(e[u]=c);let a={};for(let u of C)a[u]=typeof i[u]=="string"?i[u]:"";let n=nt({title:i.title,tablet:i.tablet===!0,pressure_altitude:i.pressure_altitude,entities:a,map:{enabled:i.show_map!==!1,zoom:i.map_zoom},forecast:{enabled:i.show_forecast!==!1}}),s={};for(let u of C)n.entities[u]&&(s[u]=n.entities[u]);let o={type:r?.type??"custom:weather-hubcasale-card"};n.title&&(o.title=n.title),n.tablet&&(o.tablet=!0),i.fill_height===!0&&(o.fill_height=!0);let l=typeof i.color=="string"?i.color.trim():"";return l&&l!=="none"&&(o.color=l),n.pressure_altitude>0&&(o.pressure_altitude=n.pressure_altitude),o.entities=s,(!n.map.enabled||n.map.zoom!==at)&&(o.map={enabled:n.map.enabled,zoom:n.map.zoom}),n.forecast.enabled||(o.forecast={enabled:!1}),{...o,...e}}var _=(i,r=["sensor"])=>({name:i,required:!1,selector:{entity:{domain:r}}}),D=(i,r)=>({type:"expandable",name:"",flatten:!0,title:i,schema:r}),dt=[{name:"title",required:!1,selector:{text:{}}},{type:"grid",name:"",flatten:!0,schema:[{name:"tablet",required:!1,selector:{boolean:{}}},{name:"fill_height",required:!1,selector:{boolean:{}}}]},{name:"color",required:!1,selector:{ui_color:{include_none:!0}}},D("Temperatura e umidit\xE0",[_("temperature"),_("feels_like"),_("humidity"),_("dew_point")]),D("Vento",[_("wind_speed"),_("wind_gust"),_("wind_direction")]),D("Precipitazioni",[_("rain_rate"),_("rain_day"),_("rain_now",["binary_sensor","sensor","input_boolean"])]),D("Pressione, UV e radiazione",[_("pressure"),{name:"pressure_altitude",required:!1,selector:{number:{min:0,max:5e3,step:1,mode:"box",unit_of_measurement:"m"}}},_("uv"),_("radiation")]),D("Previsioni e mappa",[_("weather",["weather"]),{name:"show_forecast",required:!1,selector:{boolean:{}}},{name:"show_map",required:!1,selector:{boolean:{}}},{name:"map_zoom",required:!1,selector:{number:{min:3,max:12,step:1,mode:"slider"}}}])],ct={title:"Titolo (facoltativo)",tablet:"Vista tablet (barra temporale verticale a destra)",fill_height:"Occupa tutta l'altezza dello schermo",color:"Colore della scheda",temperature:"Temperatura",feels_like:"Temperatura percepita (facoltativa)",humidity:"Umidit\xE0 relativa",dew_point:"Punto di rugiada (facoltativo)",wind_speed:"Velocit\xE0 del vento",wind_gust:"Raffica",wind_direction:"Direzione del vento (gradi)",rain_rate:"Intensit\xE0 della pioggia (mm/h)",rain_day:"Pioggia del giorno (mm)",rain_now:"Sensore \xABsta piovendo\xBB (facoltativo)",pressure:"Pressione",pressure_altitude:"Quota della stazione (m)",uv:"Indice UV",radiation:"Radiazione solare",weather:"Entit\xE0 meteo per le previsioni",show_forecast:"Mostra le previsioni",show_map:"Mostra la mappa radar",map_zoom:"Zoom iniziale della mappa"},ut={fill_height:"Se nella scheda Layout imposti un numero di righe, conta l'altezza della griglia.",color:"Tinge lo sfondo e il bordo della scheda, come un blocco colorato della plancia; i riquadri dei dati restano come sono. Nessuno lascia l'aspetto del tema.",feels_like:"Se manca viene calcolata.",dew_point:"Se manca viene calcolato.",rain_now:"Accende il puntino blu \xABPiove ora\xBB nel blocco delle precipitazioni.",pressure_altitude:"Se la pressione \xE8 quella di stazione, la scheda la riporta al livello del mare. 0 = non convertire.",uv:"Senza sensore il blocco resta nascosto.",radiation:"Senza sensore il blocco resta nascosto.",map_zoom:"3 = regione, 12 = quartiere."};var G=class extends T{constructor(){super();this._changed=t=>{t.stopPropagation();let e=lt(t.detail.value,this._config);this._config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))};this._config=null}setConfig(t){this._config=t??{}}render(){if(!this.hass||!this._config)return m;let t=ot(F(this._config),this._config);return p`<ha-form
      .hass=${this.hass}
      .data=${t}
      .schema=${dt}
      .computeLabel=${e=>ct[e.name]??e.name}
      .computeHelper=${e=>ut[e.name]}
      @value-changed=${this._changed}
    ></ha-form>`}};G.properties={hass:{attribute:!1},_config:{state:!0}};A("weather-hubcasale-card-editor",G);var pt={red:"#f44336",pink:"#e91e63",purple:"#926bc7","deep-purple":"#6e41ab",indigo:"#3f51b5",blue:"#2196f3","light-blue":"#03a9f4",cyan:"#00bcd4",teal:"#009688",green:"#4caf50","light-green":"#8bc34a",lime:"#cddc39",yellow:"#ffeb3b",amber:"#ffc107",orange:"#ff9800","deep-orange":"#ff6f22",brown:"#795548","light-grey":"#bdbdbd",grey:"#9e9e9e","dark-grey":"#606060","blue-grey":"#607d8b",black:"#000000",white:"#ffffff"};function ht(i){if(typeof i!="string")return;let r=i.trim().toLowerCase();if(!(!r||r==="none"||r==="default")){if(r==="primary"||r==="accent")return`var(--${r}-color)`;if(pt[r])return`var(--${r}-color, ${pt[r]})`;if(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(r)||/^(rgb|hsl)a?\([0-9\s.,%/]+\)$/.test(r))return r}}var mt=-15,Mt=40;function ft(i){let r=[-15,-5,5,14,22,30,40],t=i===null?0:w((i-mt)/(Mt-mt),0,1),e=Math.PI*(1-t),a=60+44*Math.cos(e),n=62-44*Math.sin(e);return h`
    <svg viewBox="0 0 120 80" class="gauge" aria-hidden="true">
      <defs>
        <linearGradient id="tg" x1="16" y1="0" x2="104" y2="0" gradientUnits="userSpaceOnUse">
          ${r.map((s,o)=>h`<stop offset="${o/(r.length-1)*100}%" stop-color="${j(s)}"/>`)}
        </linearGradient>
      </defs>
      <path d="M16 62 A44 44 0 0 1 104 62" fill="none" stroke="url(#tg)" stroke-width="7" stroke-linecap="round"/>
      ${i===null?"":h`<circle cx="${a}" cy="${n}" r="6" fill="#fff" stroke="${j(i)}" stroke-width="3"/>`}
    </svg>`}function gt(i){let t=2*Math.PI*34,e=i===null?0:w(i/100,0,1);return h`
    <svg viewBox="0 0 120 80" class="gauge" aria-hidden="true">
      <circle cx="60" cy="42" r="${34}" fill="none" class="track" stroke-width="10"/>
      <circle cx="60" cy="42" r="${34}" fill="none" stroke="var(--whc-blue, #3d8fd1)" stroke-width="10"
        stroke-dasharray="${e*t} ${t}" transform="rotate(-90 60 42)" stroke-linecap="butt"/>
    </svg>`}function bt(i){let r=[];for(let e=0;e<360;e+=5){let a=e%45===0,n=a?31:35,s=40,o=(e-90)*Math.PI/180;r.push(h`<line x1="${60+n*Math.cos(o)}" y1="${42+n*Math.sin(o)}" x2="${60+s*Math.cos(o)}" y2="${42+s*Math.sin(o)}" class="${a?"tick-major":"tick"}"/>`)}let t=[["N",0],["E",90],["S",180],["O",270]].map(([e,a])=>{let n=(a-90)*Math.PI/180;return h`<text x="${60+25*Math.cos(n)}" y="${42+25*Math.sin(n)+3}" text-anchor="middle" class="lbl">${e}</text>`});return h`
    <svg viewBox="0 0 120 80" class="gauge" aria-hidden="true">
      ${r}${t}
      ${i===null?"":h`<g transform="rotate(${i} 60 42)"><path d="M60 15 L66 30 L60 27 L54 30 Z" fill="var(--primary-text-color,#fff)"/><path d="M60 69 L57 57 L63 57 Z" fill="var(--secondary-text-color,#999)" opacity=".5"/></g>`}
    </svg>`}function _t(i,r){let t=i===null||i<=0?0:w(i/r,.04,1),e=l=>String(Number(l.toFixed(1))),a=10,n=66,s=n-a,o=n-s*t;return h`
    <svg viewBox="0 0 120 80" class="gauge" aria-hidden="true">
      <path d="M44 ${a} v${s} a16 5 0 0 0 32 0 v${-s}" fill="none" class="outline" stroke-width="2"/>
      <ellipse cx="60" cy="${a}" rx="16" ry="5" fill="none" class="outline" stroke-width="2"/>
      ${t>0?h`<path d="M44 ${o} v${n-o} a16 5 0 0 0 32 0 v${-(n-o)} a16 5 0 0 1 -32 0 Z" fill="var(--whc-blue, #3d8fd1)" opacity=".85"/>`:""}
      ${[.25,.5,.75].map(l=>h`<line x1="${44}" x2="${50}" y1="${n-s*l}" y2="${n-s*l}" class="tick"/>`)}
      <text x="84" y="${a+4}" class="lbl small">${e(r)}</text>
      <text x="84" y="${n-s*.5+3}" class="lbl small">${e(r/2)}</text>
    </svg>`}function vt(i){let r=i===null?990:Math.round(i/10)*10-30,t=r+60,e=225,a=270,n=u=>e+(u-r)/(t-r)*a,s=(u,c)=>{let f=(u-90)*Math.PI/180;return[60+c*Math.cos(f),42+c*Math.sin(f)]},o=[];for(let u=r;u<=t;u+=2){let c=(u-r)%10===0,[f,g]=s(n(u),c?28:33),[$,k]=s(n(u),38);if(o.push(h`<line x1="${f}" y1="${g}" x2="${$}" y2="${k}" class="${c?"tick-major":"tick"}"/>`),c){let[S,x]=s(n(u),21);o.push(h`<text x="${S}" y="${x+2.5}" text-anchor="middle" class="lbl tiny">${u}</text>`)}}let l=i===null?"":(()=>{let[u,c]=s(n(w(i,r,t)),31);return h`<line x1="60" y1="42" x2="${u}" y2="${c}" stroke="var(--whc-red, #e0463c)" stroke-width="2.4" stroke-linecap="round"/><circle cx="60" cy="42" r="3.5" fill="var(--whc-red, #e0463c)"/>`})();return h`
    <svg viewBox="0 0 120 80" class="gauge" aria-hidden="true">
      <circle cx="60" cy="42" r="40" class="dial"/>
      ${o}${l}
    </svg>`}function xt(i){let r=[];for(let s=1;s<=11;s++){let o=70-(s-1)*5.2,l=i!==null&&s<=Math.round(i);r.push(h`<rect x="${60-o/2}" y="${76-s*(5+1.6)}" width="${o}" height="${5}" rx="1.2" fill="${l?N(s).color:"var(--whc-track, #3a3d44)"}"/>`)}return h`<svg viewBox="0 0 120 80" class="gauge" aria-hidden="true">${r}</svg>`}function yt(i){let t=7+17*(i===null?0:w(Math.sqrt(i/1e3),0,1));return h`
    <svg viewBox="0 0 120 80" class="gauge" aria-hidden="true">
      <circle cx="60" cy="40" r="34" class="disc"/>
      ${i!==null&&i>0?h`<circle cx="60" cy="40" r="${t+6}" fill="#f0b43c" opacity=".18"/><circle cx="60" cy="40" r="${t+3}" fill="#f0b43c" opacity=".3"/>`:""}
      <circle cx="60" cy="40" r="${i===null||i<=0?7:t}" fill="${i!==null&&i>0?"#f0b43c":"var(--whc-track, #3a3d44)"}"/>
    </svg>`}var U=36e5,Et=h`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3 3v18h18v-2H5V3H3zm4 10 3-3 3 3 5-6 1.5 1.2L13 15.5l-3-3-2.5 2.5L7 13z"/></svg>`;function zt(i,r){if(i===null)return null;switch(r){case"m/s":return i*3.6;case"mph":return i*1.609344;case"kn":return i*1.852;default:return i}}var q=class extends T{constructor(){super();this._config={};this._histKey="";this._radarZoom=-1;this._blocksCount=0;this._vdrag=!1;this._forecastKey="";this._settings=K(),this._day=E(Date.now()),this._minutes=null,this._history={},this._tick=0,this._width=0,this._radarError="",this._forecastError=""}setConfig(t){this._config=t??{},this._settings=F(this._config),this._histKey="";let e=ht(this._config.color);this.toggleAttribute("tinted",e!==void 0),e!==void 0?this.style.setProperty("--whc-tint",e):this.style.removeProperty("--whc-tint")}getCardSize(){return 9}getGridOptions(){return{columns:12,rows:"auto",min_columns:4,max_columns:12,min_rows:5,max_rows:40}}static getStubConfig(){return{entities:{}}}static getConfigElement(){return document.createElement("weather-hubcasale-card-editor")}set hass(t){this._hass=t,this._radar&&(this._radar.hass=t),this._forecast&&(this._forecast.hass=t),this.requestUpdate()}get hass(){return this._hass}connectedCallback(){super.connectedCallback(),this._ro=new ResizeObserver(t=>{let e=t[0].contentRect.width;Math.abs(e-this._width)>1&&(this._width=e)}),this._ro.observe(this),this._timer=window.setInterval(()=>{this._tick++,this._isToday()&&this._tick%20===0&&(this._histKey="")},15e3)}disconnectedCallback(){super.disconnectedCallback(),this._timer&&clearInterval(this._timer),this._ro?.disconnect()}get _ent(){return this._settings.entities}_isToday(){return this._day===E(Date.now())}_isLive(){return this._isToday()&&this._minutes===null}_nowMinutes(){let t=new Date;return t.getHours()*60+t.getMinutes()}_ts(){return this._isLive()?Date.now():H(this._day,this._minutes??0)}_mapped(){return[...new Set(C.filter(t=>t!=="weather"&&t!=="rain_now").map(t=>this._ent[t]).filter(Boolean))]}async _ensureHistory(){if(!this._hass)return;let t=this._mapped(),e=`${this._day}|${t.join(",")}`;if(!(e===this._histKey||t.length===0)){this._histKey=e;try{let a=new Date(this._day-3*U).toISOString(),n=new Date(Math.min(z(this._day,1),Date.now()+U)).toISOString(),s=await this._hass.callWS({type:"history/history_during_period",start_time:a,end_time:n,entity_ids:t,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),o={};for(let l of t)o[l]=W(s?.[l]);this._history=o}catch{this._histKey=""}}}_val(t){let e=this._ent[t];if(!e)return null;if(this._isLive()){let a=parseFloat(this._hass.states[e]?.state);return Number.isFinite(a)?a:null}return L(this._history[e],this._ts())}_unit(t,e){let a=this._ent[t];return a&&this._hass.states[a]?.attributes?.unit_of_measurement||e}_tabletMode(){return this._settings.tablet&&this._width>=900}willUpdate(){let t=this._tabletMode(),e=st(this._config);this.toggleAttribute("fit",e),this.toggleAttribute("tablet",t&&!e),this.toggleAttribute("fill",!e&&(this._config.fill_height===!0||t))}_showForecast(){return this._settings.forecast.enabled&&!!this._ent.weather}_raining(){let t=this._ent.rain_now;return!t||!this._isLive()?null:rt(this._hass.states[t]?.state)}_rateUnit(){let t=this._unit("rain_rate","mm/h");return t==="mm"?"mm/h":t}_newest(){let t=null;for(let e of this._mapped()){let a=Date.parse(this._hass.states[e]?.last_updated??"");Number.isFinite(a)&&(t===null||a>t)&&(t=a)}return t}_series(t){let e=this._ent[t];return e?(this._history[e]??[]).filter(a=>a.ts>=this._day&&a.ts<=z(this._day,1)):[]}_openChart(t){let e=(o,l)=>this._unit(o,l),a,n=this._day;switch(t){case"temperature":{let o=this._series("dew_point");this._ent.dew_point||(o=this._series("temperature").map(l=>({ts:l.ts,v:B(l.v,L(this._history[this._ent.humidity],l.ts)??70)}))),a={title:"Temperatura e punto di rugiada",dayStart:n,series:[{label:"Temperatura",color:"#e0463c",unit:e("temperature","\xB0C"),data:this._series("temperature")},{label:"Punto di rugiada",color:"#5cb85c",unit:e("dew_point","\xB0C"),data:o}]};break}case"humidity":a={title:"Umidit\xE0",dayStart:n,yMin:0,yMax:100,series:[{label:"Umidit\xE0",color:"#3d8fd1",unit:"%",data:this._series("humidity"),style:"area"}]};break;case"wind":a={title:"Vento e raffica",dayStart:n,yMin:0,series:[{label:"Vento",color:"#3d8fd1",unit:e("wind_speed","km/h"),data:this._series("wind_speed")},{label:"Raffica",color:"#f0923c",unit:e("wind_gust","km/h"),data:this._series("wind_gust"),style:"dots"}]};break;case"winddir":a={title:"Direzione del vento",dayStart:n,yMin:0,yMax:360,decimals:0,compass:!0,series:[{label:"Direzione",color:"#b07cd8",unit:"\xB0",data:this._series("wind_direction"),style:"dots"}]};break;case"precipitation":a={title:"Precipitazioni",dayStart:n,yMin:0,series:[{label:"Totale del giorno",color:"#3d8fd1",unit:e("rain_day","mm"),data:this._series("rain_day"),style:"area"},{label:"Intensit\xE0",color:"#f0923c",unit:e("rain_rate","mm/h"),data:this._series("rain_rate")}]};break;case"pressure":{let o=this._settings.pressure_altitude,l=o?this._series("pressure").map(u=>({ts:u.ts,v:Y(u.v,L(this._history[this._ent.temperature],u.ts),o)})):this._series("pressure");a={title:o?"Pressione (livello del mare)":"Pressione",dayStart:n,series:[{label:"Pressione",color:"#b07cd8",unit:e("pressure","hPa"),data:l}]};break}default:a={title:"Radiazione solare e UV",dayStart:n,yMin:0,series:[{label:"Radiazione",color:"#f0b43c",unit:e("radiation","W/m\xB2"),data:this._series("radiation"),style:"area"},{label:"Indice UV",color:"#b07cd8",unit:"",data:this._series("uv")}]}}let s=document.createElement("whc-chart-dialog");s.spec=a,document.body.appendChild(s)}async _mountRadar(t){let e=this._settings.map.zoom;if(this._radar&&this._radarZoom===e){this._radar.parentElement!==t&&t.appendChild(this._radar);return}this._radarZoom=e,this._radar?.remove(),this._radar=void 0,this._radarError="";try{let a=await window.loadCardHelpers?.();if(!a)throw new Error("no helpers");let n=a.createCardElement({type:"custom:weather-radar-card",zoom_level:e,show_marker:!0,square_map:!1});n.hass=this._hass,t.appendChild(n),this._radar=n,setTimeout(()=>{(n.tagName==="HUI-ERROR-CARD"||n.localName==="hui-error-card")&&(this._radarError="Weather Radar Card non trovata: installala da HACS per vedere la mappa.")},600)}catch{this._radarError="Mappa non disponibile (serve la Weather Radar Card, installabile da HACS)."}}async _mountForecast(t){let e=this._ent.weather,a=`${e}|${this._ent.temperature}`;if(this._forecast&&this._forecastKey===a){this._forecast.parentElement!==t&&t.appendChild(this._forecast);return}this._forecastKey=a,this._forecast?.remove(),this._forecast=void 0,this._forecastError="";try{let n=await window.loadCardHelpers?.();if(!n)throw new Error("no helpers");let s={type:"custom:weather-forecast-extended-card",entity:e,show_header:!0,hourly_forecast:!0,daily_forecast:!0,orientation:"vertical"};this._ent.temperature&&(s.header_temperature_entity=this._ent.temperature);let o=n.createCardElement(s);o.hass=this._hass,t.appendChild(o),this._forecast=o,setTimeout(()=>{o.localName==="hui-error-card"&&(this._forecastError="Weather Forecast Extended Card non trovata: installala da HACS per vedere le previsioni.")},600)}catch{this._forecastError="Previsioni non disponibili (serve la Weather Forecast Extended Card, installabile da HACS)."}}updated(){this._ensureHistory();let t=this.renderRoot.querySelector(".mapbox");t&&this._settings.map.enabled&&this._mountRadar(t),!this._settings.map.enabled&&this._radar&&(this._radar.remove(),this._radar=void 0,this._radarZoom=-1);let e=this.renderRoot.querySelector(".forecastbox");e&&this._showForecast()&&this._mountForecast(e),!this._showForecast()&&this._forecast&&(this._forecast.remove(),this._forecast=void 0,this._forecastKey="")}_tile(t,e,a,n,s,o,l=null){let u=this._tabletMode()&&t==="Precipitazioni"?"Pioggia":t;return p`<div class="tile ${o.length>1?"two":""} ${l?"raining":""}">
      <div class="t-title">${u}</div>
      <div class="cbtns">${o.map(c=>p`<button class="cbtn" title=${c.label} aria-label=${c.label} @click=${()=>this._openChart(c.kind)}>${Et}</button>`)}</div>
      ${e}
      <div class="t-val">${a}<span class="u">${n}</span></div>
      <div class="t-sub">${s}</div>
    </div>`}_blocks(){let t=this._ent,e=[],a=this._val("temperature"),n=this._val("humidity"),s=this._unit("wind_speed","km/h"),o=this._val("wind_speed"),l=this._val("wind_gust"),u=this._val("wind_direction");if(t.temperature){let c=t.feels_like?this._val("feels_like"):a!==null?Z(a,n??60,zt(o,s)??0):null;e.push(this._tile("Temperatura",ft(a),b(a),this._unit("temperature","\xB0C"),p`Percepita ${b(c)}°`,[{kind:"temperature",label:"Grafico temperatura e rugiada"}]))}if(t.humidity){let c=t.dew_point?this._val("dew_point"):a!==null&&n!==null?B(a,n):null;e.push(this._tile("Umidit\xE0",gt(n),b(n,0),"%",p`${b(c)}° punto di rugiada`,[{kind:"humidity",label:"Grafico umidit\xE0"}]))}if(t.wind_speed&&e.push(this._tile("Vento",bt(u),b(o),s,p`${l!==null?p`Raffica ${b(l)} ${s}<br/>`:m}${u!==null?`${Math.round(u)}\xB0 ${P(u)}`:""}`,[{kind:"wind",label:"Grafico vento e raffica"},...t.wind_direction?[{kind:"winddir",label:"Grafico direzione"}]:[]])),t.rain_day||t.rain_rate){let c=this._val("rain_day"),f=this._val("rain_rate"),g=this._raining();e.push(this._tile("Precipitazioni",_t(c,X(this._unit("rain_day","mm"))),b(c??f,1),this._unit("rain_day","mm"),p`${g===null?m:p`<span class="rainstate ${g?"on":""}"><span class="raindot ${g?"on":""}"></span>${g?"Piove ora":"Asciutto"}</span><br/>`}${b(f,1)} ${this._rateUnit()}`,[{kind:"precipitation",label:"Grafico precipitazioni"}],g))}if(t.pressure){let c=this._settings.pressure_altitude,f=(S,x)=>S===null||!c?S:Y(S,t.temperature?L(this._history[t.temperature],x)??a:a,c),g=f(this._val("pressure"),this._ts()),$=f(L(this._history[t.pressure],this._ts()-3*U),this._ts()-3*U),k=J(g!==null&&$!==null?g-$:null);e.push(this._tile("Pressione",vt(g),b(g,1),this._unit("pressure","hPa"),(k==="up"?"\u25B2 In aumento":k==="down"?"\u25BC In calo":k==="steady"?"\u25AC Stabile":"")+(c?" \xB7 s.l.m.":""),[{kind:"pressure",label:"Grafico pressione"}]))}if(t.uv){let c=this._val("uv");e.push(this._tile("UV",xt(c),b(c,0),"",c===null?"":p`<span style="color:${N(c).color}">${N(c).label}</span>`,[{kind:"solar",label:"Grafico radiazione e UV"}]))}if(t.radiation){let c=this._val("radiation");e.push(this._tile("Radiazione",yt(c),b(c,1),this._unit("radiation","W/m\xB2"),"",[{kind:"solar",label:"Grafico radiazione e UV"}]))}return e}_datenav(){let t=this._isToday(),e=new Date(this._day).toLocaleDateString("it-IT",{weekday:"short",day:"numeric",month:"short",year:"numeric"});return p`<div class="datenav">
      <button class="nb" aria-label="Giorno precedente" @click=${()=>{this._day=z(this._day,-1),this._minutes=this._minutes??12*60}}>‹</button>
      <span class="date">${e}</span>
      <button class="nb" aria-label="Giorno successivo" ?disabled=${t} @click=${()=>{let a=z(this._day,1);this._day=a,a===E(Date.now())&&(this._minutes=null)}}>›</button>
      <button class="now" ?disabled=${this._isLive()} @click=${()=>{this._day=E(Date.now()),this._minutes=null}}>Adesso</button>
    </div>`}_timebar(){let t=this._isToday(),e=this._nowMinutes(),a=this._minutes??(t?e:1439),n=a/1439*100,s=t?e/1439*100:100,o=this._isLive()?"Adesso":new Date(H(this._day,a)).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"});return p`<div class="timebar">
      <div class="slider">
        <div class="bubble" style="left:calc(12px + (100% - 24px) * ${n/100})">${o}</div>
        <input type="range" min="0" max="1439" step="5" .value=${String(a)} aria-label="Ora della giornata"
          style="--p:${n}%;--now:${s}%"
          @input=${l=>{let u=Number(l.target.value);t&&u>=e-2?(this._minutes=null,l.target.value=String(e)):this._minutes=u}} />
        <div class="ticks">${[0,3,6,9,12,15,18,21].map(l=>p`<span>${String(l).padStart(2,"0")}</span>`)}<span>24</span></div>
      </div>
    </div>`}_datenavRail(){let t=this._isToday(),e=new Date(this._day),a=e.toLocaleDateString("it-IT",{weekday:"short",day:"numeric"}),n=e.toLocaleDateString("it-IT",{month:"short"});return p`<div class="rdate">
      <span class="rdl">${a} ${n}</span>
      <button class="nb" aria-label="Giorno precedente" @click=${()=>{this._day=z(this._day,-1),this._minutes=this._minutes??12*60}}>‹</button>
      <button class="nb" aria-label="Giorno successivo" ?disabled=${t} @click=${()=>{let s=z(this._day,1);this._day=s,s===E(Date.now())&&(this._minutes=null)}}>›</button>
      <button class="now" ?disabled=${this._isLive()} @click=${()=>{this._day=E(Date.now()),this._minutes=null}}>Adesso</button>
    </div>`}_vSet(t){let e=this.renderRoot.querySelector(".vin");if(!e)return;let a=e.getBoundingClientRect(),n=Math.min(1,Math.max(0,(t.clientY-a.top)/a.height)),s=Math.round(n*1439/5)*5;this._isToday()&&s>=this._nowMinutes()-2?this._minutes=null:this._minutes=s}_vtimeline(){let t=this._isToday(),e=this._nowMinutes(),a=this._minutes??(t?e:1439),n=a/1439*100,s=t?e/1439*100:100,o=this._isLive()?"Adesso":new Date(H(this._day,a)).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"});return p`<div class="vtl" role="slider" aria-label="Ora della giornata" aria-valuemin="0" aria-valuemax="1439" aria-valuenow=${a}
      @pointerdown=${l=>{this._vdrag=!0,l.currentTarget.setPointerCapture(l.pointerId),this._vSet(l)}}
      @pointermove=${l=>{this._vdrag&&this._vSet(l)}}
      @pointerup=${()=>{this._vdrag=!1}} @pointercancel=${()=>{this._vdrag=!1}}>
      <div class="vin" style="--p:${n}%;--now:${s}%">
        ${[0,3,6,9,12,15,18,21,24].map(l=>p`<span class="vlab" style="top:${l/24*100}%">${String(l).padStart(2,"0")}</span>`)}
        <div class="vtrack"><div class="vfill"></div></div>
        <div class="vthumb"></div>
        <div class="vbub">${o}</div>
      </div>
    </div>`}render(){if(!this._hass)return m;let t=this._blocks();this._blocksCount=t.length;let e=this._newest(),a=e===null?null:Date.now()-e,n=a!==null&&a<20*6e4,s=this._settings.title||"Stazione meteo";return this._tabletMode()?p`<ha-card><div class="wrap tab">
        <div class="tmain">
          ${t.length?p`<div class="tiles" style="--n:${Math.min(7,t.length)}">${t}</div>`:this._emptyHint()}
          ${this._settings.map.enabled||this._showForecast()?p`<div class="bottom ${this._settings.map.enabled&&this._showForecast()?"two":""}">
            ${this._settings.map.enabled?p`<section class="map"><div class="mapbox"></div>${this._radarError?p`<div class="maperr">${this._radarError}</div>`:m}</section>`:m}
            ${this._showForecast()?p`<section class="forecast"><div class="forecastbox"></div>${this._forecastError?p`<div class="maperr">${this._forecastError}</div>`:m}</section>`:m}
          </div>`:m}
        </div>
        <aside class="rail">
          <div class="railbox">
            <div class="rhead"><span class="rtitle">${s}</span></div>
            <div class="status"><span class="dot ${n?"ok":"off"}"></span>${n?"CONNESSO":t.length?"NON AGGIORNATO":"DA CONFIGURARE"}${a!==null?p` <span class="ago">${new Date(e).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}</span>`:m}</div>
            ${t.length?this._datenavRail():m}
          </div>
          ${t.length?this._vtimeline():m}
        </aside>
      </div></ha-card>`:p`<ha-card><div class="wrap">
      <header>
        <div class="h-left"><h1>${s}</h1>
          <div class="status"><span class="dot ${n?"ok":"off"}"></span>${n?"CONNESSO":t.length?"NON AGGIORNATO":"DA CONFIGURARE"}${a!==null?p` <span class="ago">${new Date(e).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})} · ${et(a)}</span>`:m}</div></div>
        ${this._blocksCount?this._datenav():m}
      </header>
      ${t.length?p`<div class="tiles" style="--n:${Math.min(7,t.length)}">${t}</div>${this._timebar()}`:this._emptyHint()}
      ${this._settings.map.enabled||this._showForecast()?p`<div class="bottom ${this._settings.map.enabled&&this._showForecast()?"two":""}">
        ${this._settings.map.enabled?p`<section class="map"><div class="mapbox"></div>${this._radarError?p`<div class="maperr">${this._radarError}</div>`:m}</section>`:m}
        ${this._showForecast()?p`<section class="forecast"><div class="forecastbox"></div>${this._forecastError?p`<div class="maperr">${this._forecastError}</div>`:m}</section>`:m}
      </div>`:m}
    </div></ha-card>`}_emptyHint(){return p`<div class="empty"><p>Nessun sensore scelto.</p><p class="hint">Apri l'editor della scheda (menu ⋮ → Modifica) e scegli i sensori.</p></div>`}};q.properties={_settings:{state:!0},_day:{state:!0},_minutes:{state:!0},_history:{state:!0},_tick:{state:!0},_width:{state:!0},_radarError:{state:!0},_forecastError:{state:!0}},q.styles=I`
    :host { display: block; height: 100%; container-type: inline-size; color: var(--primary-text-color); --whc-blue: #3d8fd1; --whc-red: #e0463c; --whc-track: var(--divider-color, #3a3d44); }
    ha-card { display: block; padding: 0; overflow: hidden; height: 100%; box-sizing: border-box; }
    /* opzione color: la tinta si mescola allo sfondo della scheda del tema; i riquadri dei dati hanno il loro sfondo e non cambiano */
    :host([tinted]) ha-card { background: color-mix(in srgb, var(--whc-tint) 30%, var(--ha-card-background, var(--card-background-color, #1c1c1c))); border: 1px solid color-mix(in srgb, var(--whc-tint) 55%, transparent); }
    :host([fill]) ha-card { height: calc(100vh - var(--header-height, 56px) - 16px); height: calc(100dvh - var(--header-height, 56px) - 16px); min-height: 560px; }
    :host([fill]) .wrap { height: 100%; min-height: 0; }
    :host([fill]) .bottom { min-height: 0; grid-template-rows: minmax(0, 1fr); }
    :host([fill]) .map, :host([fill]) .forecast { min-height: 0; }
    :host([fill]) .forecastbox { overflow-y: auto; overflow-x: hidden; }
    :host([fill]) .forecastbox > * { height: auto; min-height: 100%; }
    :host([fit]) ha-card { overflow-x: hidden; overflow-y: auto; }
    :host([fit]) .wrap { height: 100%; min-height: 0; }
    :host([fit]) .bottom { min-height: 0; grid-template-rows: minmax(0, 1fr); }
    :host([fit]) .map, :host([fit]) .forecast { min-height: 0; }
    :host([fit]) .forecastbox { overflow-y: auto; overflow-x: hidden; }
    :host([fit]) .forecastbox > * { height: auto; min-height: 100%; }
    .wrap { padding: 8px 12px 12px; display: flex; flex-direction: column; min-height: 100%; box-sizing: border-box; }
    header { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; flex-wrap: wrap; }
    .h-left { flex: 1; min-width: 0; }
    h1 { margin: 0; font-size: 1.35rem; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .status { font-size: .72rem; letter-spacing: .08em; color: var(--secondary-text-color); margin-top: 2px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; background: #888; }
    .dot.ok { background: #38c172; box-shadow: 0 0 6px #38c172; } .dot.off { background: #e0463c; }
    .ago { letter-spacing: 0; text-transform: none; font-size: .78rem; }
    .bottom { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); margin-top: 8px; flex: 1; }
    .tiles { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
    .tile { position: relative; display: flex; flex-direction: column; align-items: center; min-height: 168px; padding: 6px 8px 8px; border: 1px solid var(--divider-color); border-radius: 12px; background: var(--ha-card-background, var(--card-background-color, #1c1c1c)); box-sizing: border-box; }
    .t-title { font-size: .66rem; letter-spacing: .05em; text-transform: uppercase; font-weight: 600; color: var(--primary-text-color); align-self: flex-start; padding: 0 44px 0 4px; min-height: 36px; display: flex; align-items: center; box-sizing: border-box; width: 100%; }
    .tile.two .t-title { padding-right: 88px; }
    .rainstate { white-space: nowrap; } .rainstate.on { color: #3d8fd1; font-weight: 600; }
    .raindot { display: inline-block; vertical-align: middle; margin: -2px 5px 0 0; width: 9px; height: 9px; border-radius: 50%; box-sizing: border-box; border: 1.5px solid var(--secondary-text-color); opacity: .55; }
    .raindot.on { border-color: #3d8fd1; background: #3d8fd1; opacity: 1; box-shadow: 0 0 0 0 rgba(61,143,209,.6); animation: raindot-pulse 1.8s ease-out infinite; }
    .tile.raining { border-color: #3d8fd1; }
    @keyframes raindot-pulse { 0% { box-shadow: 0 0 0 0 rgba(61,143,209,.6); } 70% { box-shadow: 0 0 0 7px rgba(61,143,209,0); } 100% { box-shadow: 0 0 0 0 rgba(61,143,209,0); } }
    @media (prefers-reduced-motion: reduce) { .raindot.on { animation: none; } }
    .cbtns { position: absolute; top: 0; right: 0; display: flex; }
    button.cbtn { width: 44px; height: 44px; border: 0; background: transparent; color: var(--secondary-text-color); cursor: pointer; border-radius: 22px; display: flex; align-items: center; justify-content: center; }
    button.cbtn:active { background: var(--secondary-background-color); }
    .gauge { width: 100%; max-width: 128px; height: auto; margin-top: -10px; }
    .track { stroke: var(--whc-track); }
    .tick { stroke: var(--secondary-text-color); stroke-width: .7; opacity: .7; }
    .tick-major { stroke: var(--primary-text-color); stroke-width: 1.4; }
    .lbl { fill: var(--secondary-text-color); font-size: 7px; } .lbl.small { font-size: 6px; } .lbl.tiny { font-size: 5px; }
    .outline { stroke: var(--secondary-text-color); } .dial, .disc { fill: var(--secondary-background-color, #2a2a2a); stroke: var(--divider-color); }
    .t-val { font-size: 1.75rem; font-weight: 300; line-height: 1.05; margin-top: 0; }
    .t-val .u { font-size: .8rem; color: var(--secondary-text-color); margin-left: 3px; }
    .t-sub { font-size: .68rem; letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); text-align: center; margin-top: 4px; min-height: 1.6em; }
    .timebar { margin-top: 6px; padding: 0 4px; }
    .datenav { display: flex; align-items: center; gap: 6px; margin-left: auto; }
    .datenav .date { font-size: .95rem; min-width: 9.5em; text-align: center; text-transform: capitalize; }
    button.nb, button.now { min-height: 44px; min-width: 44px; border-radius: 22px; border: 1px solid var(--divider-color); background: transparent; color: var(--primary-text-color); font-size: 1.3rem; cursor: pointer; }
    button.now { font-size: .9rem; padding: 0 16px; }
    button[disabled] { opacity: .35; cursor: default; }
    .slider { position: relative; padding-top: 24px; }
    .bubble { position: absolute; top: 0; transform: translateX(-50%); font-size: .8rem; color: var(--primary-text-color); background: var(--secondary-background-color); padding: 1px 8px; border-radius: 10px; pointer-events: none; white-space: nowrap; }
    input[type=range] { -webkit-appearance: none; appearance: none; width: 100%; height: 40px; margin: 0; background: transparent; touch-action: pan-y; }
    input[type=range]::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; background: linear-gradient(to right, var(--whc-blue) var(--p), var(--divider-color) var(--p) var(--now, 100%), rgba(127, 127, 127, .18) var(--now, 100%)); }
    input[type=range]::-moz-range-track { height: 6px; border-radius: 3px; background: var(--divider-color); }
    input[type=range]::-moz-range-progress { height: 6px; border-radius: 3px; background: var(--whc-blue); }
    input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 24px; height: 24px; margin-top: -9px; border-radius: 50%; background: var(--whc-blue); border: 3px solid var(--card-background-color, #1c1c1c); box-shadow: 0 0 0 1px var(--whc-blue); }
    input[type=range]::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; background: var(--whc-blue); border: 3px solid var(--card-background-color, #1c1c1c); }
    .ticks { display: flex; justify-content: space-between; font-size: .72rem; color: var(--secondary-text-color); margin-top: -8px; padding: 0 2px; }
    .map, .forecast { position: relative; min-height: 280px; border: 1px solid var(--divider-color); border-radius: 12px; overflow: hidden; background: var(--secondary-background-color, #2a2a2a); }
    .mapbox, .mapbox > *, .forecastbox, .forecastbox > * { display: block; width: 100%; height: 100%; min-height: inherit; }
    .maperr { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; text-align: center; padding: 20px; color: var(--secondary-text-color); font-size: .9rem; }

    /* ---- vista tablet: colonna a destra a tutta altezza ---- */
    :host([tablet]) ha-card { height: calc(100vh - var(--header-height, 56px) - 16px); height: calc(100dvh - var(--header-height, 56px) - 16px); min-height: 560px; }
    .wrap.tab { display: grid; grid-template-columns: minmax(0, 1fr) 128px; gap: 10px; height: 100%; min-height: 0; padding: 8px 10px; }
    .tmain { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
    .tab .tiles { grid-template-columns: repeat(var(--n, 7), minmax(0, 1fr)); gap: 8px; }
    .tab .bottom { margin-top: 8px; }
    .tab button.cbtn { width: 36px; height: 36px; }
    .tab .t-title { padding-right: 36px; font-size: .62rem; letter-spacing: .03em; }
    .tab .tile.two .t-title { padding-right: 72px; }
    .rail { display: flex; flex-direction: column; gap: 8px; min-height: 0; }
    .railbox { border: 1px solid var(--divider-color); border-radius: 12px; padding: 8px; background: var(--ha-card-background, var(--card-background-color, #1c1c1c)); }
    .rhead { display: flex; align-items: flex-start; gap: 4px; }
    .rtitle { flex: 1; min-width: 0; font-size: .95rem; font-weight: 500; line-height: 1.15; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; word-break: break-word; }
    .railbox .status { margin: 4px 0 6px; font-size: .62rem; }
    .railbox .ago { font-size: .7rem; }
    .rdate { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 6px; }
    .rdate button.nb { min-width: 0; width: 100%; min-height: 40px; font-size: 1.3rem; padding: 0; }
    .rdl { grid-column: 1 / -1; text-align: center; font-size: .85rem; line-height: 1.2; text-transform: capitalize; }
    .rdate button.now { grid-column: 1 / -1; min-height: 40px; font-size: .85rem; padding: 0; }
    .vtl { flex: 1; min-height: 0; position: relative; border: 1px solid var(--divider-color); border-radius: 12px; background: var(--ha-card-background, var(--card-background-color, #1c1c1c)); touch-action: none; cursor: pointer; user-select: none; }
    .vin { position: absolute; inset: 16px 8px 16px 8px; }
    .vlab { position: absolute; left: 0; transform: translateY(-50%); font-size: .72rem; color: var(--secondary-text-color); }
    .vtrack { position: absolute; left: 34px; top: 0; bottom: 0; width: 6px; border-radius: 3px; background: linear-gradient(to bottom, var(--whc-blue) var(--p), var(--divider-color) var(--p) var(--now, 100%), rgba(127, 127, 127, .18) var(--now, 100%)); }
    .vthumb { position: absolute; left: 24px; top: var(--p); transform: translateY(-50%); width: 26px; height: 26px; border-radius: 50%; background: var(--whc-blue); border: 3px solid var(--card-background-color, #1c1c1c); box-shadow: 0 0 0 1px var(--whc-blue); box-sizing: border-box; }
    .vbub { position: absolute; left: 56px; top: var(--p); transform: translateY(-50%); font-size: .78rem; background: var(--secondary-background-color); padding: 2px 7px; border-radius: 10px; white-space: nowrap; pointer-events: none; }
    .empty { text-align: center; padding: 40px 10px; color: var(--secondary-text-color); }
    .empty .hint { font-size: .85rem; }
    @container (min-width: 1000px) {
      .tiles { grid-template-columns: repeat(var(--n, 7), minmax(0, 1fr)); }
    }
    @container (min-width: 760px) {
      .bottom.two { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
    }
    @container (max-width: 640px) {
      .h-left { flex-basis: 100%; }
      .datenav { margin-left: 0; flex: 1; }
      .datenav .date { flex: 1; min-width: 0; }
    }
    @container (max-width: 420px) {
      .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .datenav .date { min-width: 0; flex: 1; font-size: .85rem; }
      .t-val { font-size: 1.6rem; }
    }
  `;export{q as WeatherHubcasaleCard};
