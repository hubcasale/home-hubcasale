import{a as b,b as x}from"./chunk-UMK7LXVS.js";import{a as E,d as i,g as d,h as S}from"./chunk-QFI7OTRI.js";import{a as u}from"./chunk-LO2NM3CE.js";var $="_meter",T="_unmonitored",A=[{id:"now",label:"Adesso"},{id:"today",label:"Oggi"},{id:"week",label:"Settimana"},{id:"month",label:"Mese"},{id:"year",label:"Anno"}],O={today:{period:"yesterday",label:"Ieri"},week:{period:"last_week",label:"Settimana scorsa"},month:{period:"last_month",label:"Mese scorso"},year:{period:"last_year",label:"Anno scorso"}};function k(a,n=1){if(a==null||!Number.isFinite(a))return"\u2013";let[e,t]=a.toFixed(n).split("."),o=e.replace(/\B(?=(\d{3})+(?!\d))/g,".");return t?`${o},${t}`:o}function I(a){return a==null||!Number.isFinite(a)?"\u2013":Math.abs(a)>=1e3?`${k(a/1e3,2)} kW`:`${Math.round(a)} W`}function f(a){return a==null||!Number.isFinite(a)?"\u2013":`${k(a,a<10?2:a<100?1:0)} kWh`}function g(a){return a==null||!Number.isFinite(a)?"\u2013":`${k(a,2)} \u20AC`}function j(a){if(a===null||!Number.isFinite(a))return"";let n=a*100;return n>0&&n<1?"<1%":`${Math.round(n)}%`}function J(a){return`${k(a,a<.1?4:3).replace(/0$/,"")} \u20AC/kWh`}var ce=["dom","lun","mar","mer","gio","ven","sab"],Y=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],q=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];function H(a,n=!1){let[e,t,o]=a.split("-").map(Number);if(!o)return n?`${q[t-1]} ${e}`:Y[t-1];if(!n)return`${o}`;let c=new Date(Date.UTC(e,t-1,o)).getUTCDay();return`${ce[c]} ${o} ${Y[t-1]}`}function F(a,n=0){let e=new Date(a),t=(((Number.isNaN(e.getTime())?0:e.getMonth())+n)%12+12)%12;return q[t]}function L(a,n=!0){let e=/^(\d{4})-(\d{2})$/.exec(a||"");if(!e)return a||"";let t=q[Number(e[2])-1]??a;return n?`${t} ${e[1]}`:t}function N(a){let n=/^(\d{4})-(\d{2})-(\d{2})/.exec(a||"");return n?`${n[3]}/${n[2]}/${n[1]}`:""}function Q(a){return a?.fonte==="bolletta"?"Bolletta":a?.fonte==="misto"?"Bollette e stima":"Bolletta stimata"}function Z(a,n,e){let t=[],o=a?.mesi_fatturati??[];if(a?.fonte==="bolletta"?t.push("Totale della bolletta vera; le voci sono la stima riproporzionata su quel totale."):a?.fonte==="misto"?t.push(`Bollette vere per ${o.length===1?"un mese":`${o.length} mesi`} (fino a ${L(o[o.length-1],!1)}), stima per gli altri.`):t.push(`Stima fatta con le voci inserite nelle opzioni di Home Hubcasale: le quote fisse contano per un mese intero${e?" per ogni mese iniziato":""}.`),a?.fonte!=="bolletta"&&n&&n.calibration_months.length&&Math.abs(n.factor-1)>=.005){let c=n.calibration_months.length,l=Math.round((n.factor-1)*100);t.push(`Stima tarata sulle ${c===1?"ultima bolletta":`ultime ${c} bollette`}: ${l>0?"+":""}${l}% rispetto alle voci delle opzioni.`)}return t.join(" ")}var de=["#2a78d6","#eb6834","#1baf7a","#eda100","#e87ba4","#008300","#6250d6","#e34948"],pe=["#3987e5","#d95926","#199e70","#c98500","#d55181","#0ca30c","#9085e9","#e66767"],ue="#8a8a86",me="#8d8d88",he="#c9c8c2",fe="#55554f";function D(a,n){let e=n?pe:de;return a>=0&&a<e.length?e[a]:n?me:ue}function U(a,n){let e=parseInt(a.slice(1),16);return`rgba(${e>>16&255}, ${e>>8&255}, ${e&255}, ${n})`}var be=1e5;function X(a){if(!a)return null;let n=Number(a.state);if(a.state===""||!Number.isFinite(n))return null;let e=String(a.attributes.unit_of_measurement??"W").toLowerCase(),t=e==="kw"?n*1e3:e==="mw"?n*1e6:n;return Math.abs(t)<=be?t:null}function B(a,n){return a.consumers.filter(e=>e.parent===n).map(e=>e.key)}function V(a,n){let e=a.meter.power_entities.map(r=>X(n[r])).filter(r=>r!==null),t=e.length?e.reduce((r,h)=>r+h,0):a.meter.power,o={},c=0;for(let r of a.consumers){let h=r.power_entity?X(n[r.power_entity]):null,p=r.power_entity?h??(n[r.power_entity]?null:r.power):null;o[r.key]=p,p!==null&&r.parent===$&&(c+=p)}let l={};for(let r of a.consumers){let h=B(a,r.key);if(!h.length)continue;let p=o[r.key];l[r.key]=p===null?null:Math.max(p-h.reduce((v,w)=>v+(o[w]??0),0),0)}return{meter:t,unmonitored:t===null?null:Math.max(t-c,0),consumers:o,rest:l}}function G(a,n,e,t,o={},c=!1){let l=n==="now",r=l?e.meter:a.meter.periods[n].k,h=l?null:a.meter.periods[n].c,p=a.consumers.map((s,R)=>{let P=B(a,s.key).length>0,W=l?P?e.rest[s.key]:e.consumers[s.key]:P&&s.rest?s.rest.periods[n].k:s.periods[n].k,le=l?null:P&&s.rest?s.rest.periods[n].c:s.periods[n].c;return{key:s.key,name:P?`${s.name} \xB7 resto`:s.name,icon:s.icon||"mdi:power-plug",color:D(R,t),value:W,cost:le,share:s.in_meter&&W!==null&&r?Math.min(W/r,1):null,bar:0,kind:"consumer",outside:!s.in_meter,rest:P}}),v=l?e.unmonitored:a.unmonitored.periods[n].k;a.consumers.some(s=>s.in_meter)&&p.push({key:T,name:"Non monitorato",icon:"mdi:help-circle-outline",color:t?fe:he,value:v,cost:l?null:a.unmonitored.periods[n].c,share:v!==null&&r?Math.min(v/r,1):null,bar:0,kind:"unmonitored",outside:!1,rest:!1}),p.sort((s,R)=>(R.value??-1)-(s.value??-1)||s.name.localeCompare(R.name));let w=Math.max(0,...p.map(s=>s.value??0));for(let s of p)s.bar=w>0&&s.value?Math.max(s.value/w,0):0;let y=p;l&&o.hide_idle&&!c&&(y=p.filter(s=>s.kind==="unmonitored"||(s.value??0)>=1));let m=!c&&o.max_rows&&o.max_rows>0?o.max_rows:y.length;return{total:r,totalCost:h,rows:y.slice(0,m),hidden:Math.max(y.length-m,0)+(p.length-y.length)}}function ee(a){let n=a.filter(t=>!t.outside&&(t.value??0)>0),e=n.reduce((t,o)=>t+(o.value??0),0);return e<=0?[]:n.map(t=>({key:t.key,name:t.name,color:t.color,pct:(t.value??0)/e*100,hatched:t.kind==="unmonitored"})).filter(t=>t.pct>=1)}function te(a,n,e,t){if(a===null||!(n>0))return null;let o=n*1e3,c=Math.max(e*1e3,o),l=c,r=t>=2||a>c?"critical":t>=1||a>o?"warning":"ok",h=r==="critical"?`Oltre la potenza disponibile (${k(e,1)} kW)`:r==="warning"?`Oltre il contratto di ${k(n,1)} kW`:`${Math.round(a/o*100)}% di ${k(n,1)} kW`;return{pct:Math.min(Math.max(a/l*100,0),100),mark:o/l*100,level:r,text:h}}function ae(a){return a==="year"?{granularity:"month",count:12}:a==="month"?{granularity:"day",count:30}:{granularity:"day",count:14}}function oe(a){if(!(a>0))return 1;let n=Math.pow(10,Math.floor(Math.log10(a))),e=a/n;return([1,2,3,4,5,6,8,10].find(o=>e<=o+1e-9)??10)*n}function K(a){return k(a,a>=10||Number.isInteger(a)?0:a>=1?1:2)}function ne(a,n=5){if(a<=n)return Array.from({length:a},(t,o)=>o);let e=[];for(let t=0;t<n;t++)e.push(Math.round(t*(a-1)/(n-1)));return[...new Set(e)]}function ie(a,n,e,t){return Math.ceil(((t?56:0)+150+a*56+(n?190:0)+(e?70:0))/50)}var M=class extends S{constructor(){super(...arguments);this.labels=[];this.values=[];this.costs=[];this.color="#2a78d6";this._selected=null}willUpdate(e){e.has("labels")&&(this._selected=null)}render(){let e=this.labels.length;if(!e)return i`<div class="empty">Nessun dato</div>`;let t=this._selected!==null&&this._selected<e?this._selected:e-1,o=oe(Math.max(...this.values,0)),c=new Set(ne(e,e>14?6:5));return i`
      <div class="readout">
        <span class="when">${H(this.labels[t],!0)}</span>
        <span class="val">${f(this.values[t]??0)}</span>
        <span class="cost">${g(this.costs[t]??0)}</span>
      </div>
      <div class="plot" role="group" aria-label="Consumo per periodo, in kWh">
        <div class="grid" aria-hidden="true">
          <span class="line" style="bottom:100%"><i>${K(o)}</i></span>
          <span class="line" style="bottom:50%"><i>${K(o/2)}</i></span>
          <span class="line base" style="bottom:0"></span>
        </div>
        <div class="cols">
          ${this.labels.map((l,r)=>{let h=this.values[r]??0,p=h>0?Math.max(h/o*100,1.5):0;return i`<button
              class="col ${r===t?"on":""}"
              aria-label="${H(l,!0)}: ${f(h)}, ${g(this.costs[r]??0)}"
              aria-pressed=${r===t}
              @click=${()=>this._selected=r}
              @pointerenter=${v=>v.pointerType==="mouse"&&(this._selected=r)}
            >
              <span class="bar" style="height:${p}%;background:${this.color}"></span>
            </button>`})}
        </div>
      </div>
      <div class="axis" aria-hidden="true">${this.labels.map((l,r)=>i`<span class="tick">${c.has(r)?i`<i>${H(l)}</i>`:d}</span>`)}</div>
    `}};M.styles=E`
    :host { display: block; }
    .empty { color: var(--secondary-text-color, #727272); font-size: 13px; padding: 16px 0; text-align: center; }
    .readout { display: flex; align-items: baseline; gap: 10px; font-size: 13px; color: var(--secondary-text-color, #727272); margin-bottom: 10px; flex-wrap: wrap; }
    .readout .val { color: var(--primary-text-color, #212121); font-weight: 600; font-size: 15px; font-variant-numeric: tabular-nums; }
    .readout .cost { font-variant-numeric: tabular-nums; }
    .plot { position: relative; height: 120px; margin-left: 30px; }
    .grid { position: absolute; inset: 0; pointer-events: none; }
    .line { position: absolute; left: 0; right: 0; height: 1px; background: var(--divider-color, #e0e0e0); opacity: 0.7; }
    .line.base { opacity: 1; }
    .line i { position: absolute; right: 100%; margin-right: 6px; top: -7px; font-style: normal; font-size: 11px; line-height: 14px; color: var(--secondary-text-color, #727272); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .cols { position: absolute; inset: 0; display: flex; align-items: stretch; }
    .col { flex: 1 1 0; min-width: 0; padding: 0 1px; margin: 0; border: 0; background: transparent; display: flex; align-items: flex-end; justify-content: center; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .col:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: -2px; border-radius: 4px; }
    .bar { display: block; width: 100%; max-width: 24px; border-radius: 4px 4px 0 0; opacity: 0.45; transition: opacity 0.15s; }
    .col.on .bar { opacity: 1; }
    .axis { display: flex; margin: 4px 0 0 30px; height: 16px; }
    .tick { flex: 1 1 0; min-width: 0; position: relative; }
    .tick i { position: absolute; left: 50%; transform: translateX(-50%); font-style: normal; font-size: 11px; line-height: 16px; color: var(--secondary-text-color, #727272); white-space: nowrap; font-variant-numeric: tabular-nums; }
    @media (prefers-reduced-motion: reduce) { .bar { transition: none; } }
  `,u([b({attribute:!1})],M.prototype,"labels",2),u([b({attribute:!1})],M.prototype,"values",2),u([b({attribute:!1})],M.prototype,"costs",2),u([b()],M.prototype,"color",2),u([x()],M.prototype,"_selected",2);customElements.get("consumi-bars")||customElements.define("consumi-bars",M);var ge=["title","header","default_tab","max_rows","hide_idle","show_chart","show_bands","show_bill","color"],xe={title:"Titolo",header:"Mostra titolo, fascia e prezzo",default_tab:"Scheda aperta all'inizio",max_rows:"Consumatori visibili (0 = tutti)",hide_idle:"In \xABAdesso\xBB nascondi i consumatori fermi",show_chart:"Mostra il grafico",show_bands:"Mostra i kWh per fascia",show_bill:"Mostra la bolletta stimata",color:"Colore della scheda"},ve={max_rows:"Gli altri si vedono con \xABMostra tutti\xBB.",show_bill:"Compare solo se la stima \xE8 attiva nelle opzioni di Home Hubcasale (Energia: bolletta).",color:"Tinge lo sfondo e il bordo della scheda, come un blocco colorato della plancia. Nessuno lascia l'aspetto del tema."},C=class extends S{constructor(){super(...arguments);this._config={type:"custom:consumi-elettrici-card"}}setConfig(e){this._config={...e}}_schema(){return[{name:"title",selector:{text:{}}},{name:"header",selector:{boolean:{}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:A.map(e=>({value:e.id,label:e.label}))}}},{name:"max_rows",selector:{number:{min:0,max:30,step:1,mode:"box"}}},{name:"hide_idle",selector:{boolean:{}}},{name:"show_chart",selector:{boolean:{}}},{name:"show_bands",selector:{boolean:{}}},{name:"show_bill",selector:{boolean:{}}},{name:"color",selector:{ui_color:{include_none:!0}}}]}_onForm(e){e.stopPropagation();let t=e.detail.value,o={...this._config};for(let l of ge)delete o[l];typeof t.title=="string"&&t.title.trim()&&(o.title=t.title.trim()),t.header===!1&&(o.header=!1),typeof t.default_tab=="string"&&t.default_tab!=="now"&&A.some(l=>l.id===t.default_tab)&&(o.default_tab=t.default_tab);let c=Math.round(Number(t.max_rows));Number.isFinite(c)&&c>0&&(o.max_rows=Math.min(c,30)),t.hide_idle===!0&&(o.hide_idle=!0),t.show_chart===!1&&(o.show_chart=!1),t.show_bands===!1&&(o.show_bands=!1),t.show_bill===!1&&(o.show_bill=!1),typeof t.color=="string"&&t.color.trim()&&t.color!=="none"&&(o.color=t.color.trim()),this._config=o,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:o},bubbles:!0,composed:!0}))}render(){if(!this.hass)return d;let e=this._config,t={title:e.title??"",header:e.header!==!1,default_tab:e.default_tab??"now",max_rows:e.max_rows??0,hide_idle:e.hide_idle===!0,show_chart:e.show_chart!==!1,show_bands:e.show_bands!==!1,show_bill:e.show_bill!==!1,color:typeof e.color=="string"&&e.color!=="none"?e.color:""};return i`
      <ha-form
        .hass=${this.hass}
        .data=${t}
        .schema=${this._schema()}
        .computeLabel=${o=>xe[o.name]??o.name}
        .computeHelper=${o=>ve[o.name]??""}
        @value-changed=${o=>this._onForm(o)}
      ></ha-form>
      <p class="hint">
        Contatore, tariffa, bolletta, avvisi e l'elenco dei consumatori si gestiscono in
        <a href="/config/integrations/integration/home_hubcasale">Impostazioni → Dispositivi e servizi → Home Hubcasale</a> (Configura → Energia, e «Aggiungi consumatore»): valgono per tutte le schede.
      </p>
    `}};C.styles=E`
    :host { display: block; }
    .hint { font-size: 13px; line-height: 1.4; color: var(--secondary-text-color, #727272); margin: 16px 0 0; }
    a { color: var(--primary-color, #03a9f4); }
  `,u([b({attribute:!1})],C.prototype,"hass",2),u([x()],C.prototype,"_config",2);customElements.get("consumi-elettrici-card-editor")||customElements.define("consumi-elettrici-card-editor",C);var se={red:"#f44336",pink:"#e91e63",purple:"#926bc7","deep-purple":"#6e41ab",indigo:"#3f51b5",blue:"#2196f3","light-blue":"#03a9f4",cyan:"#00bcd4",teal:"#009688",green:"#4caf50","light-green":"#8bc34a",lime:"#cddc39",yellow:"#ffeb3b",amber:"#ffc107",orange:"#ff9800","deep-orange":"#ff6f22",brown:"#795548","light-grey":"#bdbdbd",grey:"#9e9e9e","dark-grey":"#606060","blue-grey":"#607d8b",black:"#000000",white:"#ffffff"};function re(a){if(typeof a!="string")return;let n=a.trim().toLowerCase();if(!(!n||n==="none"||n==="default")){if(n==="primary"||n==="accent")return`var(--${n}-color)`;if(se[n])return`var(--${n}-color, ${se[n]})`;if(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(n)||/^(rgb|hsl)a?\([0-9\s.,%/]+\)$/.test(n))return n}}var _=class extends S{constructor(){super(...arguments);this.target=$;this.color="#2a78d6";this.power=null;this._granularity="day";this._stats=null;this._billPeriod="month";this._loadedFor="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}updated(){this.target!=="bill"&&this.hass&&this._loadedFor!==this._granularity&&this._load()}async _load(){let e=this._granularity;this._loadedFor=e;try{this._stats=await this.hass.callWS({type:"home_hubcasale/energia/stats",granularity:e,count:e==="day"?30:12})}catch{this._stats=null}}_source(){let e=this.info;if(this.target===$)return{data:e.meter,name:"Tutta la casa",icon:"mdi:home-lightning-bolt-outline",entity:e.meter.power_entities[0]??e.meter.energy_entities[0]??null};if(this.target===T)return{data:e.unmonitored,name:"Non monitorato",icon:"mdi:help-circle-outline",entity:null};let t=e.consumers.find(o=>o.key===this.target)??e.consumers[0];return{data:t,name:t.name,icon:t.icon,entity:t.power_entity??t.energy_entity}}_renderSource(){let{data:e,name:t,icon:o,entity:c}=this._source(),l=["today","week","month","year"],r={today:"Oggi",week:"Settimana",month:"Mese",year:"Anno"},h=this._stats?.series[this.target],p=this.target===$?this.info.meter.bands.month:void 0,v=p?p.reduce((m,s)=>m+s,0):0,w=this.info.consumers.find(m=>m.key===this.target),y=w?this.info.consumers.filter(m=>B(this.info,w.key).includes(m.key)):[];return i`
      <div class="head">
        <span class="shape" style="background:${U(this.color,.2)};color:${this.color}"><ha-icon .icon=${o}></ha-icon></span>
        <div class="title">${t}</div>
        <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
      </div>
      <div class="body">
        ${this.power!==null?i`<div class="now"><span class="big">${I(this.power)}</span><span class="sub">adesso</span></div>`:d}
        ${this.target===T?i`<p class="note">È quello che il contatore misura e nessun consumatore spiega: luci, prese senza sensore, apparecchi in attesa. Per ridurlo aggiungi altri consumatori.</p>`:d}
        <div class="tiles">
          ${l.map(m=>i`<div class="tile">
              <div class="label">${r[m]}</div>
              <div class="value">${f(e.periods[m].k)}</div>
              <div class="cost">${g(e.periods[m].c)}</div>
              <div class="prev">${O[m].label}: ${f(e.periods[O[m].period].k)}</div>
            </div>`)}
        </div>
        ${p&&v>0?i`<div class="sec">Fasce del mese</div>
              <div class="bands">
                ${p.map((m,s)=>i`<div class="band"><span class="label">F${s+1}</span><span class="value">${f(m)}</span><span class="prev">${Math.round(m/v*100)}%</span></div>`)}
              </div>`:d}
        ${w&&y.length?i`<div class="sec">Dentro questa linea, questo mese</div>
              <div class="table">
                ${y.map(m=>i`<div class="line"><span>${m.name}</span><span>${f(m.periods.month.k)}</span></div>`)}
                <div class="line"><span>Resto della linea</span><span>${f(w.rest?.periods.month.k)}</span></div>
              </div>`:d}
        ${this.target===$&&this.info.peak.w?i`<div class="line"><span>Picco di oggi</span><span>${I(this.info.peak.w)}${this.info.peak.at?` alle ${this.info.peak.at}`:""}</span></div>`:d}
        <div class="sec row">
          <span>Andamento</span>
          <span class="seg" role="group" aria-label="Intervallo del grafico">
            <button class=${this._granularity==="day"?"on":""} aria-pressed=${this._granularity==="day"} @click=${()=>this._granularity="day"}>30 giorni</button>
            <button class=${this._granularity==="month"?"on":""} aria-pressed=${this._granularity==="month"} @click=${()=>this._granularity="month"}>12 mesi</button>
          </span>
        </div>
        ${h&&this._stats?i`<consumi-bars .labels=${this._stats.labels} .values=${h.k} .costs=${h.c} .color=${this.color}></consumi-bars>`:i`<div class="note">Carico…</div>`}
        ${c&&this.moreInfo?i`<div class="foot"><button class="btn" @click=${()=>{this.moreInfo?.(c),this._close()}}>Apri il sensore</button></div>`:d}
      </div>
    `}_renderBill(){let e=this.info.bill,t=[{id:"month",label:F(this.info.now)},{id:"last_month",label:F(this.info.now,-1)},{id:"year",label:"Anno"}],o=e[this._billPeriod],c=o?[["Energia",o.energia],["Trasporto e contatore",o.trasporto],["Oneri di sistema",o.oneri],["Accise",o.accise],...o.altro?[["Altre partite",o.altro]]:[],["IVA",o.iva]]:[];return i`
      <div class="head">
        <span class="shape neutral"><ha-icon icon="mdi:receipt-text-outline"></ha-icon></span>
        <div class="title">${Q(o)}</div>
        <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
      </div>
      <div class="body">
        <span class="seg wide" role="group" aria-label="Periodo">
          ${t.map(l=>i`<button class=${this._billPeriod===l.id?"on":""} aria-pressed=${this._billPeriod===l.id} @click=${()=>this._billPeriod=l.id}>${l.label.charAt(0).toUpperCase()+l.label.slice(1)}</button>`)}
        </span>
        ${o?i`<div class="now"><span class="big">${g(o.totale)}</span><span class="sub">${f(o.kwh)}${o.fonte==="bolletta"?" \xB7 bolletta vera":o.fonte==="misto"?" \xB7 in parte bollette vere":""}</span></div>
              <div class="table">
                ${c.map(([l,r])=>i`<div class="line"><span>${l}</span><span>${g(r)}</span></div>`)}
                <div class="line total"><span>Totale</span><span>${g(o.totale)}</span></div>
              </div>`:d}
        ${this._billPeriod==="month"&&e.forecast?i`<p class="note">A questo ritmo il mese chiude a circa <b>${g(e.forecast.totale)}</b> (${k(e.forecast.kwh,0)} kWh).</p>`:d}
        <p class="note">${Z(o,e.real,this._billPeriod==="year")}</p>
        ${this._renderLastBill()}
      </div>
    `}_renderLastBill(){let e=this.info.bill.real?.last_bill;if(!e)return d;let o=(e.entity?this.hass?.states?.[e.entity]?.attributes:void 0)?.bollette,c=Array.isArray(o)?o.find(r=>r?.numero===e.numero)?.pdf:void 0,l=e.dal&&e.al?`dal ${N(e.dal)} al ${N(e.al)}`:"";return i`<div>
      <div class="sec">Ultima bolletta${e.dal?` \xB7 ${L(e.dal.slice(0,7))}`:""}</div>
      <div class="table">
        <div class="line total"><span>Importo da pagare</span><span>${g(e.importo)}</span></div>
        ${e.consumo!=null?i`<div class="line"><span>Consumo</span><span>${f(e.consumo)}</span></div>`:d}
        ${l?i`<div class="line"><span>Periodo</span><span>${l}</span></div>`:d}
        ${e.emessa?i`<div class="line"><span>Emessa il</span><span>${N(e.emessa)}</span></div>`:d}
        ${e.numero?i`<div class="line"><span>Numero</span><span>${e.numero}</span></div>`:d}
      </div>
      <p class="note">L'importo può differire dalla spesa del mese: comprende il canone TV e i conguagli di altri periodi.</p>
      ${c?i`<button class="pdf" @click=${()=>this._openPdf(c)}><ha-icon icon="mdi:file-pdf-box"></ha-icon>Apri il PDF</button>`:d}
    </div>`}_openPdf(e){let t=this.hass?.hassUrl?this.hass.hassUrl(e):e;window.open(t,"_blank","noopener")}render(){return this.info?i`<div class="backdrop" @click=${e=>e.target===e.currentTarget&&this._close()}>
      <div class="panel" role="dialog" aria-modal="true">${this.target==="bill"?this._renderBill():this._renderSource()}</div>
    </div>`:d}};_.styles=E`
    :host { position: fixed; inset: 0; z-index: 10000; color: var(--primary-text-color, #212121); font-family: var(--paper-font-body1_-_font-family, Roboto, Helvetica, Arial, sans-serif); }
    .backdrop { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.55); display: flex; align-items: center; justify-content: center; padding: 12px; box-sizing: border-box; }
    .panel { background: var(--card-background-color, #fff); border-radius: 16px; width: 100%; max-width: 520px; max-height: min(90vh, 780px); display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4); }
    .head { display: flex; align-items: center; gap: 12px; padding: 12px 12px 12px 16px; border-bottom: 1px solid var(--divider-color, #e0e0e0); }
    .title { flex: 1; min-width: 0; font-size: 17px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .shape { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex: none; --mdc-icon-size: 22px; }
    .shape.neutral { background: rgba(127, 127, 127, 0.18); color: var(--primary-text-color, #212121); }
    .x { border: 0; background: transparent; color: inherit; font-size: 18px; cursor: pointer; width: 44px; height: 44px; border-radius: 50%; flex: none; }
    .x:active { background: var(--secondary-background-color, #f0f0f0); }
    .body { overflow: auto; padding: 14px 16px 18px; -webkit-overflow-scrolling: touch; }
    .now { display: flex; align-items: baseline; gap: 8px; margin: 2px 0 12px; }
    .big { font-size: 30px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
    .sub { font-size: 13px; color: var(--secondary-text-color, #727272); }
    .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    .tile, .band { background: var(--secondary-background-color, #f5f5f5); border-radius: 12px; padding: 10px 12px; min-width: 0; }
    .label { font-size: 12px; color: var(--secondary-text-color, #727272); }
    .value { font-size: 17px; font-weight: 600; font-variant-numeric: tabular-nums; margin-top: 2px; }
    .cost { font-size: 13px; font-variant-numeric: tabular-nums; }
    .prev { font-size: 11.5px; color: var(--secondary-text-color, #727272); margin-top: 4px; font-variant-numeric: tabular-nums; }
    .bands { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    .band { display: flex; flex-direction: column; }
    .band .value { font-size: 14px; }
    .band .prev { margin-top: 0; }
    .sec { font-size: 12px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin: 18px 0 8px; }
    .sec.row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .seg { display: inline-flex; background: var(--secondary-background-color, #f0f0f0); border-radius: 10px; padding: 3px; text-transform: none; letter-spacing: 0; }
    .seg.wide { display: flex; margin-bottom: 12px; }
    .seg button { flex: 1; border: 0; background: transparent; color: var(--secondary-text-color, #727272); font: inherit; font-size: 13px; font-weight: 500; padding: 8px 12px; min-height: 36px; border-radius: 8px; cursor: pointer; white-space: nowrap; }
    .seg button.on { background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18); }
    .line { display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; font-size: 14px; border-bottom: 1px solid var(--divider-color, #e0e0e0); font-variant-numeric: tabular-nums; }
    .line.total { font-weight: 600; border-bottom: 0; }
    .table { margin-top: 4px; }
    .pdf { display: inline-flex; align-items: center; gap: 8px; margin-top: 12px; padding: 10px 14px; min-height: 44px; border-radius: 12px; border: 1px solid var(--divider-color, #e0e0e0); background: transparent; cursor: pointer; font-size: 14px; --mdc-icon-size: 20px; }
    .note { font-size: 13px; line-height: 1.4; color: var(--secondary-text-color, #727272); margin: 10px 0 0; }
    .foot { display: flex; justify-content: flex-end; margin-top: 14px; }
    .btn { border: 0; background: var(--secondary-background-color, #f0f0f0); color: var(--primary-text-color, #212121); font: inherit; font-size: 14px; font-weight: 500; padding: 0 16px; min-height: 44px; border-radius: 12px; cursor: pointer; }
    @media (max-width: 420px) { .big { font-size: 26px; } }
  `,u([b({attribute:!1})],_.prototype,"hass",2),u([b({attribute:!1})],_.prototype,"info",2),u([b()],_.prototype,"target",2),u([b()],_.prototype,"color",2),u([b({attribute:!1})],_.prototype,"power",2),u([b({attribute:!1})],_.prototype,"moreInfo",2),u([x()],_.prototype,"_granularity",2),u([x()],_.prototype,"_stats",2),u([x()],_.prototype,"_billPeriod",2);customElements.get("consumi-detail-dialog")||customElements.define("consumi-detail-dialog",_);var _e=3e4,we=5*6e4,z=class extends S{constructor(){super(...arguments);this._config={type:"custom:consumi-elettrici-card"};this._info=null;this._stats=null;this._error="";this._tab="now";this._expanded=!1;this._infoAt=0;this._statsAt=0;this._statsFor="";this._loading=!1;this._loadingStats=!1}setConfig(e){this._config={...e},this._tab=e.default_tab&&A.some(o=>o.id===e.default_tab)?e.default_tab:"now",this._info=null,this._infoAt=0;let t=re(e.color);this.toggleAttribute("tinted",t!==void 0),t!==void 0?this.style.setProperty("--ce-tint",t):this.style.removeProperty("--ce-tint")}getCardSize(){let e=this._config.max_rows&&this._config.max_rows>0?this._config.max_rows:(this._info?.consumers.length??4)+1;return ie(e,this._config.show_chart!==!1,this._config.show_bill!==!1&&!!this._info?.bill.enabled,this._config.header!==!1)}getGridOptions(){return{columns:12,rows:"auto",min_columns:6,min_rows:3}}static getStubConfig(){return{type:"custom:consumi-elettrici-card"}}static getConfigElement(){return document.createElement("consumi-elettrici-card-editor")}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this.requestUpdate(),1e4)}disconnectedCallback(){super.disconnectedCallback(),this._timer&&window.clearInterval(this._timer)}updated(){if(!this.hass)return;let e=Date.now();if(!this._loading&&e-this._infoAt>_e&&this._loadInfo(),this._info&&this._tab!=="now"&&this._config.show_chart!==!1){let t=ae(this._tab),o=`${t.granularity}:${t.count}`;!this._loadingStats&&(this._statsFor!==o||e-this._statsAt>we)&&this._loadStats(o,t)}this._dialog?.isConnected&&this._info&&(this._dialog.hass=this.hass,this._dialog.info=this._info,this._dialog.power=this._powerOf(this._dialog.target))}_message(e){return e instanceof Error?e.message:e?.message??String(e)}async _loadInfo(){this._loading=!0;try{this._info=await this.hass.callWS({type:"home_hubcasale/energia/info"}),this._error=""}catch(e){this._error=`Modulo Energia di Home Hubcasale spento o non caricato (${this._message(e)}).`}finally{this._infoAt=Date.now(),this._loading=!1}}async _loadStats(e,t){this._loadingStats=!0;try{this._stats=await this.hass.callWS({type:"home_hubcasale/energia/stats",...t})}catch{this._stats=null}finally{this._statsFor=e,this._statsAt=Date.now(),this._loadingStats=!1}}get _dark(){return!!this.hass?.themes?.darkMode}_powerOf(e){if(!this._info||e==="bill")return null;let t=V(this._info,this.hass.states);return e===$?t.meter:e===T?t.unmonitored:t.consumers[e]??null}_colorOf(e){let t=this._info?.consumers.findIndex(o=>o.key===e)??-1;return e===$?this._dark?"#3987e5":"#2a78d6":e===T?this._dark?"#8d8d88":"#8a8a86":D(t,this._dark)}_open(e){if(!this._info)return;this._dialog?.remove();let t=document.createElement("consumi-detail-dialog");t.hass=this.hass,t.info=this._info,t.target=e,t.color=this._colorOf(e),t.power=this._powerOf(e),t.moreInfo=o=>this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:o},bubbles:!0,composed:!0})),t.addEventListener("closed",()=>this._dialog=void 0),document.body.appendChild(t),this._dialog=t}_setTab(e){this._tab=e,this._expanded=!1}_row(e,t){let o=t&&(e.value??0)<1,c=t?e.value===null?"Senza sensore di potenza":e.outside?"Fuori dal contatore":o?"Fermo":`${j(e.share)} del totale`:[g(e.cost),e.outside?"fuori dal contatore":j(e.share)].filter(Boolean).join(" \xB7 ");return i`<button class="row ${o?"idle":""}" @click=${()=>this._open(e.key)}>
      <span class="shape" style="background:${U(e.color,e.kind==="unmonitored"?.35:.2)};color:${e.kind==="unmonitored"?"var(--secondary-text-color)":e.color}"><ha-icon .icon=${e.icon}></ha-icon></span>
      <span class="main">
        <span class="top"><span class="name">${e.name}</span><span class="value">${t?I(e.value):f(e.value)}</span></span>
        <span class="secondary">${c}</span>
        <span class="track"><span class="fill ${e.kind==="unmonitored"?"hatched":""}" style="width:${e.bar*100}%;background-color:${e.color}"></span></span>
      </span>
    </button>`}render(){if(!this.hass)return d;let e=this._info;if(!e)return i`<ha-card><div class="pad msg">${this._error||"Carico i consumi\u2026"}</div></ha-card>`;let t=this._config,o=this._tab==="now",c=V(e,this.hass.states),l=G(e,this._tab,c,this._dark,t,this._expanded),r=G(e,this._tab,c,this._dark).rows,h=ee(r),p=te(c.meter,e.contract_kw,e.available_kw,e.overload),v=o?null:e.meter.periods[this._tab],w=o?null:O[this._tab],y=!o&&t.show_bands!==!1?e.meter.bands[this._tab]:void 0,m=this._stats?.series[$];return i`<ha-card>
      ${t.header!==!1?i`<div class="header">
            <span class="shape accent"><ha-icon icon="mdi:lightning-bolt"></ha-icon></span>
            <span class="htitle">${t.title||"Consumi elettrici"}</span>
            <span class="chip" title="Fascia oraria e prezzo dell'energia"><b>F${e.tariff.band}</b>${J(e.tariff.price)}</span>
          </div>`:d}

      <button class="hero" @click=${()=>this._open($)} aria-label="Dettaglio di tutta la casa">
        ${o?i`<span class="big">${I(c.meter)}</span><span class="sub">in questo momento</span>`:i`<span class="big">${f(v.k)}</span><span class="sub">${g(v.c)}<span class="dot">·</span>${w.label.toLowerCase()} ${f(e.meter.periods[w.period].k)}</span>`}
        ${o&&p?i`<span class="meter ${p.level}">
                <span class="mtrack"><span class="mfill" style="width:${p.pct}%"></span><span class="mmark" style="left:${p.mark}%"></span></span>
                <span class="mtext">${p.level!=="ok"?i`<ha-icon icon="mdi:alert"></ha-icon>`:d}${p.text}</span>
              </span>`:d}
      </button>

      <div class="tabs" role="tablist">
        ${A.map(s=>i`<button role="tab" aria-selected=${this._tab===s.id} class=${this._tab===s.id?"on":""} @click=${()=>this._setTab(s.id)}>${s.label}</button>`)}
      </div>

      ${h.length>1?i`<div class="segbar" role="img" aria-label="Ripartizione: ${h.map(s=>`${s.name} ${Math.round(s.pct)}%`).join(", ")}">
            ${h.map(s=>i`<span class="segpart ${s.hatched?"hatched":""}" style="flex-grow:${s.pct};background-color:${s.color}"></span>`)}
          </div>`:d}

      <div class="rows">
        ${e.consumers.length===0?i`<div class="msg">Nessun consumatore: aggiungili da Impostazioni → Dispositivi e servizi → Consumi elettrici.</div>`:l.rows.map(s=>this._row(s,o))}
        ${l.hidden>0||this._expanded?i`<button class="more" @click=${()=>this._expanded=!this._expanded}>${this._expanded?"Mostra meno":`Mostra tutti (${l.hidden} in pi\xF9)`}</button>`:d}
      </div>

      ${y&&y.some(s=>s>0)?i`<div class="bands">${y.map((s,R)=>i`<span><b>F${R+1}</b>${f(s)}</span>`)}</div>`:d}

      ${!o&&t.show_chart!==!1?i`<div class="block">
            <div class="btitle">${this._tab==="year"?"Ultimi 12 mesi":this._tab==="month"?"Ultimi 30 giorni":"Ultimi 14 giorni"}</div>
            ${m&&this._stats?i`<consumi-bars .labels=${this._stats.labels} .values=${m.k} .costs=${m.c} .color=${this._colorOf($)}></consumi-bars>`:i`<div class="msg">Carico…</div>`}
          </div>`:d}

      ${t.show_bill!==!1&&e.bill.enabled&&e.bill.month?i`<button class="bill" @click=${()=>this._open("bill")}>
            <span class="shape neutral"><ha-icon icon="mdi:receipt-text-outline"></ha-icon></span>
            <span class="main">
              <span class="top"><span class="name">Bolletta stimata di ${F(e.now)}</span><span class="value">${g(e.bill.month.totale)}</span></span>
              <span class="secondary">${e.bill.forecast?`A questo ritmo ${g(e.bill.forecast.totale)} a fine mese`:""}</span>
            </span>
          </button>`:d}
      ${t.show_bill!==!1&&e.bill.enabled&&e.bill.real?.last_bill?i`<button class="bill last" @click=${()=>this._open("bill")}>
            <span class="shape neutral"><ha-icon icon="mdi:file-document-check-outline"></ha-icon></span>
            <span class="main">
              <span class="top"><span class="name">Ultima bolletta${e.bill.real.last_bill.dal?` \xB7 ${L(e.bill.real.last_bill.dal.slice(0,7),!1)}`:""}</span><span class="value">${g(e.bill.real.last_bill.importo)}</span></span>
              <span class="secondary">${[e.bill.real.last_bill.consumo!=null?f(e.bill.real.last_bill.consumo):"",e.bill.real.last_bill.emessa?`emessa il ${N(e.bill.real.last_bill.emessa)}`:""].filter(Boolean).join(" \xB7 ")}</span>
            </span>
          </button>`:d}
    </ha-card>`}};z.styles=E`
    :host { display: block; }
    ha-card { padding: 12px; display: flex; flex-direction: column; gap: 12px; overflow: hidden; color: var(--primary-text-color, #212121); }
    /* opzione color: la tinta si mescola allo sfondo della scheda del tema (vale uguale su tema chiaro e scuro) */
    :host([tinted]) ha-card { background: color-mix(in srgb, var(--ce-tint) 30%, var(--ha-card-background, var(--card-background-color, #fff))); border: 1px solid color-mix(in srgb, var(--ce-tint) 55%, transparent); }
    button { font: inherit; color: inherit; -webkit-tap-highlight-color: transparent; }
    .pad { padding: 8px; }
    .msg { color: var(--secondary-text-color, #727272); font-size: 14px; line-height: 1.4; padding: 8px 4px; }
    .shape { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex: none; --mdc-icon-size: 20px; }
    .shape.accent { background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.2); color: var(--primary-color, #03a9f4); }
    .shape.neutral { background: rgba(127, 127, 127, 0.18); color: var(--primary-text-color, #212121); }

    .header { display: flex; align-items: center; gap: 12px; }
    .htitle { flex: 1; min-width: 0; font-size: 16px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .chip { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border-radius: 16px; border: 1px solid var(--divider-color, #e0e0e0); font-size: 12.5px; font-variant-numeric: tabular-nums; color: var(--secondary-text-color, #727272); white-space: nowrap; }
    .chip b { color: var(--primary-text-color, #212121); font-weight: 600; }

    .hero { border: 0; background: transparent; text-align: left; padding: 4px; margin: 0; cursor: pointer; display: flex; flex-direction: column; gap: 2px; border-radius: 12px; }
    .hero:active { background: var(--secondary-background-color, #f5f5f5); }
    .big { font-size: 40px; line-height: 1.1; font-weight: 600; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
    .sub { font-size: 14px; color: var(--secondary-text-color, #727272); font-variant-numeric: tabular-nums; }
    .dot { margin: 0 6px; }
    .meter { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; --level: var(--primary-color, #03a9f4); }
    .meter.warning { --level: var(--warning-color, #ffa600); }
    .meter.critical { --level: var(--error-color, #db4437); }
    .mtrack { position: relative; height: 8px; border-radius: 4px; background: rgba(127, 127, 127, 0.2); }
    .mfill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 4px; background: var(--level); transition: width 0.4s; }
    .mmark { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; background: var(--primary-text-color, #212121); opacity: 0.55; border-radius: 1px; }
    .mtext { display: flex; align-items: center; gap: 4px; font-size: 12.5px; color: var(--secondary-text-color, #727272); --mdc-icon-size: 16px; }
    .meter.warning .mtext ha-icon, .meter.critical .mtext ha-icon { color: var(--level); }
    .meter.warning .mtext, .meter.critical .mtext { color: var(--primary-text-color, #212121); font-weight: 500; }

    .tabs { display: flex; background: var(--secondary-background-color, #f0f0f0); border-radius: 12px; padding: 4px; gap: 2px; overflow-x: auto; scrollbar-width: none; }
    .tabs::-webkit-scrollbar { display: none; }
    .tabs button { flex: 1 0 auto; border: 0; background: transparent; color: var(--secondary-text-color, #727272); font-size: 13.5px; font-weight: 500; min-height: 40px; padding: 0 10px; border-radius: 9px; cursor: pointer; white-space: nowrap; }
    .tabs button.on { background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18); }

    .segbar { display: flex; gap: 2px; height: 12px; }
    .segpart { flex: 1 1 0; min-width: 2px; border-radius: 3px; }
    .hatched { background-image: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.45) 0 2px, transparent 2px 6px); }

    .rows { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 2px 20px; }
    .rows .msg, .rows .more { grid-column: 1 / -1; }
    .row, .bill { display: flex; align-items: center; gap: 12px; width: 100%; border: 0; background: transparent; text-align: left; padding: 8px 4px; border-radius: 12px; cursor: pointer; min-height: 56px; }
    .row:active, .bill:active { background: var(--secondary-background-color, #f5f5f5); }
    .main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
    .top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
    .name { font-size: 14px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
    .value { font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .secondary { font-size: 12px; color: var(--secondary-text-color, #727272); font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-height: 15px; }
    .track { display: block; height: 4px; border-radius: 2px; background: rgba(127, 127, 127, 0.16); margin-top: 5px; overflow: hidden; }
    .fill { display: block; height: 100%; border-radius: 2px; transition: width 0.4s; }
    .row.idle .name, .row.idle .value { color: var(--secondary-text-color, #727272); font-weight: 400; }
    .row.idle .shape { opacity: 0.55; }
    .more { border: 0; background: transparent; color: var(--primary-color, #03a9f4); font-size: 14px; font-weight: 500; min-height: 44px; border-radius: 12px; cursor: pointer; }
    .more:active { background: var(--secondary-background-color, #f5f5f5); }

    .bands { display: flex; gap: 8px; }
    .bands span { flex: 1; min-width: 0; display: flex; flex-direction: column; background: var(--secondary-background-color, #f5f5f5); border-radius: 10px; padding: 8px 10px; font-size: 13px; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .bands b { font-size: 11.5px; font-weight: 500; color: var(--secondary-text-color, #727272); }

    .block { border-top: 1px solid var(--divider-color, #e0e0e0); padding: 12px 4px 0; }
    .btitle { font-size: 12px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: var(--secondary-text-color, #727272); margin-bottom: 8px; }
    .bill { border-top: 1px solid var(--divider-color, #e0e0e0); border-radius: 0 0 12px 12px; padding-top: 12px; }
    .bill.last { border-top: 0; padding-top: 4px; margin-top: -8px; }

    @media (prefers-reduced-motion: reduce) { .mfill, .fill { transition: none; } }
  `,u([b({attribute:!1})],z.prototype,"hass",2),u([x()],z.prototype,"_config",2),u([x()],z.prototype,"_info",2),u([x()],z.prototype,"_stats",2),u([x()],z.prototype,"_error",2),u([x()],z.prototype,"_tab",2),u([x()],z.prototype,"_expanded",2);export{z as ConsumiElettriciCard};
