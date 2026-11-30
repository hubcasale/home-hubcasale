import{a as f,b}from"./chunk-UMK7LXVS.js";import{a as S,d as r,g as m,h as E}from"./chunk-QFI7OTRI.js";import{a as p}from"./chunk-LO2NM3CE.js";var k="_meter",T="_unmonitored",A=[{id:"now",label:"Adesso"},{id:"today",label:"Oggi"},{id:"week",label:"Settimana"},{id:"month",label:"Mese"},{id:"year",label:"Anno"}],P={today:{period:"yesterday",label:"Ieri"},week:{period:"last_week",label:"Settimana scorsa"},month:{period:"last_month",label:"Mese scorso"},year:{period:"last_year",label:"Anno scorso"}};function $(o,i=1){if(o==null||!Number.isFinite(o))return"\u2013";let[e,t]=o.toFixed(i).split("."),n=e.replace(/\B(?=(\d{3})+(?!\d))/g,".");return t?`${n},${t}`:n}function I(o){return o==null||!Number.isFinite(o)?"\u2013":Math.abs(o)>=1e3?`${$(o/1e3,2)} kW`:`${Math.round(o)} W`}function g(o){return o==null||!Number.isFinite(o)?"\u2013":`${$(o,o<10?2:o<100?1:0)} kWh`}function x(o){return o==null||!Number.isFinite(o)?"\u2013":`${$(o,2)} \u20AC`}function U(o){if(o===null||!Number.isFinite(o))return"";let i=o*100;return i>0&&i<1?"<1%":`${Math.round(i)}%`}function V(o){return`${$(o,o<.1?4:3).replace(/0$/,"")} \u20AC/kWh`}var ae=["dom","lun","mar","mer","gio","ven","sab"],G=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],Y=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];function F(o,i=!1){let[e,t,n]=o.split("-").map(Number);if(!n)return i?`${Y[t-1]} ${e}`:G[t-1];if(!i)return`${n}`;let c=new Date(Date.UTC(e,t-1,n)).getUTCDay();return`${ae[c]} ${n} ${G[t-1]}`}function O(o,i=0){let e=new Date(o),t=(((Number.isNaN(e.getTime())?0:e.getMonth())+i)%12+12)%12;return Y[t]}var re=["#2a78d6","#eb6834","#1baf7a","#eda100","#e87ba4","#008300","#6250d6","#e34948"],se=["#3987e5","#d95926","#199e70","#c98500","#d55181","#0ca30c","#9085e9","#e66767"],le="#8a8a86",ce="#8d8d88",de="#c9c8c2",pe="#55554f";function j(o,i){let e=i?se:re;return o>=0&&o<e.length?e[o]:i?ce:le}function H(o,i){let e=parseInt(o.slice(1),16);return`rgba(${e>>16&255}, ${e>>8&255}, ${e&255}, ${i})`}var ue=1e5;function K(o){if(!o)return null;let i=Number(o.state);if(o.state===""||!Number.isFinite(i))return null;let e=String(o.attributes.unit_of_measurement??"W").toLowerCase(),t=e==="kw"?i*1e3:e==="mw"?i*1e6:i;return Math.abs(t)<=ue?t:null}function L(o,i){return o.consumers.filter(e=>e.parent===i).map(e=>e.key)}function q(o,i){let e=o.meter.power_entities.map(s=>K(i[s])).filter(s=>s!==null),t=e.length?e.reduce((s,h)=>s+h,0):o.meter.power,n={},c=0;for(let s of o.consumers){let h=s.power_entity?K(i[s.power_entity]):null,d=s.power_entity?h??(i[s.power_entity]?null:s.power):null;n[s.key]=d,d!==null&&s.parent===k&&(c+=d)}let l={};for(let s of o.consumers){let h=L(o,s.key);if(!h.length)continue;let d=n[s.key];l[s.key]=d===null?null:Math.max(d-h.reduce((v,w)=>v+(n[w]??0),0),0)}return{meter:t,unmonitored:t===null?null:Math.max(t-c,0),consumers:n,rest:l}}function B(o,i,e,t,n={},c=!1){let l=i==="now",s=l?e.meter:o.meter.periods[i].k,h=l?null:o.meter.periods[i].c,d=o.consumers.map((a,R)=>{let N=L(o,a.key).length>0,W=l?N?e.rest[a.key]:e.consumers[a.key]:N&&a.rest?a.rest.periods[i].k:a.periods[i].k,ie=l?null:N&&a.rest?a.rest.periods[i].c:a.periods[i].c;return{key:a.key,name:N?`${a.name} \xB7 resto`:a.name,icon:a.icon||"mdi:power-plug",color:j(R,t),value:W,cost:ie,share:a.in_meter&&W!==null&&s?Math.min(W/s,1):null,bar:0,kind:"consumer",outside:!a.in_meter,rest:N}}),v=l?e.unmonitored:o.unmonitored.periods[i].k;o.consumers.some(a=>a.in_meter)&&d.push({key:T,name:"Non monitorato",icon:"mdi:help-circle-outline",color:t?pe:de,value:v,cost:l?null:o.unmonitored.periods[i].c,share:v!==null&&s?Math.min(v/s,1):null,bar:0,kind:"unmonitored",outside:!1,rest:!1}),d.sort((a,R)=>(R.value??-1)-(a.value??-1)||a.name.localeCompare(R.name));let w=Math.max(0,...d.map(a=>a.value??0));for(let a of d)a.bar=w>0&&a.value?Math.max(a.value/w,0):0;let y=d;l&&n.hide_idle&&!c&&(y=d.filter(a=>a.kind==="unmonitored"||(a.value??0)>=1));let u=!c&&n.max_rows&&n.max_rows>0?n.max_rows:y.length;return{total:s,totalCost:h,rows:y.slice(0,u),hidden:Math.max(y.length-u,0)+(d.length-y.length)}}function X(o){let i=o.filter(t=>!t.outside&&(t.value??0)>0),e=i.reduce((t,n)=>t+(n.value??0),0);return e<=0?[]:i.map(t=>({key:t.key,name:t.name,color:t.color,pct:(t.value??0)/e*100,hatched:t.kind==="unmonitored"})).filter(t=>t.pct>=1)}function J(o,i,e,t){if(o===null||!(i>0))return null;let n=i*1e3,c=Math.max(e*1e3,n),l=c,s=t>=2||o>c?"critical":t>=1||o>n?"warning":"ok",h=s==="critical"?`Oltre la potenza disponibile (${$(e,1)} kW)`:s==="warning"?`Oltre il contratto di ${$(i,1)} kW`:`${Math.round(o/n*100)}% di ${$(i,1)} kW`;return{pct:Math.min(Math.max(o/l*100,0),100),mark:n/l*100,level:s,text:h}}function Q(o){return o==="year"?{granularity:"month",count:12}:o==="month"?{granularity:"day",count:30}:{granularity:"day",count:14}}function Z(o){if(!(o>0))return 1;let i=Math.pow(10,Math.floor(Math.log10(o))),e=o/i;return([1,2,3,4,5,6,8,10].find(n=>e<=n+1e-9)??10)*i}function D(o){return $(o,o>=10||Number.isInteger(o)?0:o>=1?1:2)}function ee(o,i=5){if(o<=i)return Array.from({length:o},(t,n)=>n);let e=[];for(let t=0;t<i;t++)e.push(Math.round(t*(o-1)/(i-1)));return[...new Set(e)]}function te(o,i,e,t){return Math.ceil(((t?56:0)+150+o*56+(i?190:0)+(e?70:0))/50)}var M=class extends E{constructor(){super(...arguments);this.labels=[];this.values=[];this.costs=[];this.color="#2a78d6";this._selected=null}willUpdate(e){e.has("labels")&&(this._selected=null)}render(){let e=this.labels.length;if(!e)return r`<div class="empty">Nessun dato</div>`;let t=this._selected!==null&&this._selected<e?this._selected:e-1,n=Z(Math.max(...this.values,0)),c=new Set(ee(e,e>14?6:5));return r`
      <div class="readout">
        <span class="when">${F(this.labels[t],!0)}</span>
        <span class="val">${g(this.values[t]??0)}</span>
        <span class="cost">${x(this.costs[t]??0)}</span>
      </div>
      <div class="plot" role="group" aria-label="Consumo per periodo, in kWh">
        <div class="grid" aria-hidden="true">
          <span class="line" style="bottom:100%"><i>${D(n)}</i></span>
          <span class="line" style="bottom:50%"><i>${D(n/2)}</i></span>
          <span class="line base" style="bottom:0"></span>
        </div>
        <div class="cols">
          ${this.labels.map((l,s)=>{let h=this.values[s]??0,d=h>0?Math.max(h/n*100,1.5):0;return r`<button
              class="col ${s===t?"on":""}"
              aria-label="${F(l,!0)}: ${g(h)}, ${x(this.costs[s]??0)}"
              aria-pressed=${s===t}
              @click=${()=>this._selected=s}
              @pointerenter=${v=>v.pointerType==="mouse"&&(this._selected=s)}
            >
              <span class="bar" style="height:${d}%;background:${this.color}"></span>
            </button>`})}
        </div>
      </div>
      <div class="axis" aria-hidden="true">${this.labels.map((l,s)=>r`<span class="tick">${c.has(s)?r`<i>${F(l)}</i>`:m}</span>`)}</div>
    `}};M.styles=S`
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
  `,p([f({attribute:!1})],M.prototype,"labels",2),p([f({attribute:!1})],M.prototype,"values",2),p([f({attribute:!1})],M.prototype,"costs",2),p([f()],M.prototype,"color",2),p([b()],M.prototype,"_selected",2);customElements.get("consumi-bars")||customElements.define("consumi-bars",M);var me=["title","header","default_tab","max_rows","hide_idle","show_chart","show_bands","show_bill","color"],he={title:"Titolo",header:"Mostra titolo, fascia e prezzo",default_tab:"Scheda aperta all'inizio",max_rows:"Consumatori visibili (0 = tutti)",hide_idle:"In \xABAdesso\xBB nascondi i consumatori fermi",show_chart:"Mostra il grafico",show_bands:"Mostra i kWh per fascia",show_bill:"Mostra la bolletta stimata",color:"Colore della scheda"},fe={max_rows:"Gli altri si vedono con \xABMostra tutti\xBB.",show_bill:"Compare solo se la stima \xE8 attiva nelle opzioni di Home Hubcasale (Energia: bolletta).",color:"Tinge lo sfondo e il bordo della scheda, come un blocco colorato della plancia. Nessuno lascia l'aspetto del tema."},C=class extends E{constructor(){super(...arguments);this._config={type:"custom:consumi-elettrici-card"}}setConfig(e){this._config={...e}}_schema(){return[{name:"title",selector:{text:{}}},{name:"header",selector:{boolean:{}}},{name:"default_tab",selector:{select:{mode:"dropdown",options:A.map(e=>({value:e.id,label:e.label}))}}},{name:"max_rows",selector:{number:{min:0,max:30,step:1,mode:"box"}}},{name:"hide_idle",selector:{boolean:{}}},{name:"show_chart",selector:{boolean:{}}},{name:"show_bands",selector:{boolean:{}}},{name:"show_bill",selector:{boolean:{}}},{name:"color",selector:{ui_color:{include_none:!0}}}]}_onForm(e){e.stopPropagation();let t=e.detail.value,n={...this._config};for(let l of me)delete n[l];typeof t.title=="string"&&t.title.trim()&&(n.title=t.title.trim()),t.header===!1&&(n.header=!1),typeof t.default_tab=="string"&&t.default_tab!=="now"&&A.some(l=>l.id===t.default_tab)&&(n.default_tab=t.default_tab);let c=Math.round(Number(t.max_rows));Number.isFinite(c)&&c>0&&(n.max_rows=Math.min(c,30)),t.hide_idle===!0&&(n.hide_idle=!0),t.show_chart===!1&&(n.show_chart=!1),t.show_bands===!1&&(n.show_bands=!1),t.show_bill===!1&&(n.show_bill=!1),typeof t.color=="string"&&t.color.trim()&&t.color!=="none"&&(n.color=t.color.trim()),this._config=n,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}render(){if(!this.hass)return m;let e=this._config,t={title:e.title??"",header:e.header!==!1,default_tab:e.default_tab??"now",max_rows:e.max_rows??0,hide_idle:e.hide_idle===!0,show_chart:e.show_chart!==!1,show_bands:e.show_bands!==!1,show_bill:e.show_bill!==!1,color:typeof e.color=="string"&&e.color!=="none"?e.color:""};return r`
      <ha-form
        .hass=${this.hass}
        .data=${t}
        .schema=${this._schema()}
        .computeLabel=${n=>he[n.name]??n.name}
        .computeHelper=${n=>fe[n.name]??""}
        @value-changed=${n=>this._onForm(n)}
      ></ha-form>
      <p class="hint">
        Contatore, tariffa, bolletta, avvisi e l'elenco dei consumatori si gestiscono in
        <a href="/config/integrations/integration/home_hubcasale">Impostazioni → Dispositivi e servizi → Home Hubcasale</a> (Configura → Energia, e «Aggiungi consumatore»): valgono per tutte le schede.
      </p>
    `}};C.styles=S`
    :host { display: block; }
    .hint { font-size: 13px; line-height: 1.4; color: var(--secondary-text-color, #727272); margin: 16px 0 0; }
    a { color: var(--primary-color, #03a9f4); }
  `,p([f({attribute:!1})],C.prototype,"hass",2),p([b()],C.prototype,"_config",2);customElements.get("consumi-elettrici-card-editor")||customElements.define("consumi-elettrici-card-editor",C);var oe={red:"#f44336",pink:"#e91e63",purple:"#926bc7","deep-purple":"#6e41ab",indigo:"#3f51b5",blue:"#2196f3","light-blue":"#03a9f4",cyan:"#00bcd4",teal:"#009688",green:"#4caf50","light-green":"#8bc34a",lime:"#cddc39",yellow:"#ffeb3b",amber:"#ffc107",orange:"#ff9800","deep-orange":"#ff6f22",brown:"#795548","light-grey":"#bdbdbd",grey:"#9e9e9e","dark-grey":"#606060","blue-grey":"#607d8b",black:"#000000",white:"#ffffff"};function ne(o){if(typeof o!="string")return;let i=o.trim().toLowerCase();if(!(!i||i==="none"||i==="default")){if(i==="primary"||i==="accent")return`var(--${i}-color)`;if(oe[i])return`var(--${i}-color, ${oe[i]})`;if(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(i)||/^(rgb|hsl)a?\([0-9\s.,%/]+\)$/.test(i))return i}}var _=class extends E{constructor(){super(...arguments);this.target=k;this.color="#2a78d6";this.power=null;this._granularity="day";this._stats=null;this._billPeriod="month";this._loadedFor="";this._onKey=e=>{e.key==="Escape"&&this._close()}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey)}_close(){this.dispatchEvent(new CustomEvent("closed")),this.remove()}updated(){this.target!=="bill"&&this.hass&&this._loadedFor!==this._granularity&&this._load()}async _load(){let e=this._granularity;this._loadedFor=e;try{this._stats=await this.hass.callWS({type:"home_hubcasale/energia/stats",entry_id:this.info.entry_id,granularity:e,count:e==="day"?30:12})}catch{this._stats=null}}_source(){let e=this.info;if(this.target===k)return{data:e.meter,name:"Tutta la casa",icon:"mdi:home-lightning-bolt-outline",entity:e.meter.power_entities[0]??e.meter.energy_entities[0]??null};if(this.target===T)return{data:e.unmonitored,name:"Non monitorato",icon:"mdi:help-circle-outline",entity:null};let t=e.consumers.find(n=>n.key===this.target)??e.consumers[0];return{data:t,name:t.name,icon:t.icon,entity:t.power_entity??t.energy_entity}}_renderSource(){let{data:e,name:t,icon:n,entity:c}=this._source(),l=["today","week","month","year"],s={today:"Oggi",week:"Settimana",month:"Mese",year:"Anno"},h=this._stats?.series[this.target],d=this.target===k?this.info.meter.bands.month:void 0,v=d?d.reduce((u,a)=>u+a,0):0,w=this.info.consumers.find(u=>u.key===this.target),y=w?this.info.consumers.filter(u=>L(this.info,w.key).includes(u.key)):[];return r`
      <div class="head">
        <span class="shape" style="background:${H(this.color,.2)};color:${this.color}"><ha-icon .icon=${n}></ha-icon></span>
        <div class="title">${t}</div>
        <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
      </div>
      <div class="body">
        ${this.power!==null?r`<div class="now"><span class="big">${I(this.power)}</span><span class="sub">adesso</span></div>`:m}
        ${this.target===T?r`<p class="note">È quello che il contatore misura e nessun consumatore spiega: luci, prese senza sensore, apparecchi in attesa. Per ridurlo aggiungi altri consumatori.</p>`:m}
        <div class="tiles">
          ${l.map(u=>r`<div class="tile">
              <div class="label">${s[u]}</div>
              <div class="value">${g(e.periods[u].k)}</div>
              <div class="cost">${x(e.periods[u].c)}</div>
              <div class="prev">${P[u].label}: ${g(e.periods[P[u].period].k)}</div>
            </div>`)}
        </div>
        ${d&&v>0?r`<div class="sec">Fasce del mese</div>
              <div class="bands">
                ${d.map((u,a)=>r`<div class="band"><span class="label">F${a+1}</span><span class="value">${g(u)}</span><span class="prev">${Math.round(u/v*100)}%</span></div>`)}
              </div>`:m}
        ${w&&y.length?r`<div class="sec">Dentro questa linea, questo mese</div>
              <div class="table">
                ${y.map(u=>r`<div class="line"><span>${u.name}</span><span>${g(u.periods.month.k)}</span></div>`)}
                <div class="line"><span>Resto della linea</span><span>${g(w.rest?.periods.month.k)}</span></div>
              </div>`:m}
        ${this.target===k&&this.info.peak.w?r`<div class="line"><span>Picco di oggi</span><span>${I(this.info.peak.w)}${this.info.peak.at?` alle ${this.info.peak.at}`:""}</span></div>`:m}
        <div class="sec row">
          <span>Andamento</span>
          <span class="seg" role="group" aria-label="Intervallo del grafico">
            <button class=${this._granularity==="day"?"on":""} aria-pressed=${this._granularity==="day"} @click=${()=>this._granularity="day"}>30 giorni</button>
            <button class=${this._granularity==="month"?"on":""} aria-pressed=${this._granularity==="month"} @click=${()=>this._granularity="month"}>12 mesi</button>
          </span>
        </div>
        ${h&&this._stats?r`<consumi-bars .labels=${this._stats.labels} .values=${h.k} .costs=${h.c} .color=${this.color}></consumi-bars>`:r`<div class="note">Carico…</div>`}
        ${c&&this.moreInfo?r`<div class="foot"><button class="btn" @click=${()=>{this.moreInfo?.(c),this._close()}}>Apri il sensore</button></div>`:m}
      </div>
    `}_renderBill(){let e=this.info.bill,t=[{id:"month",label:O(this.info.now)},{id:"last_month",label:O(this.info.now,-1)},{id:"year",label:"Anno"}],n=e[this._billPeriod],c=n?[["Energia",n.energia],["Trasporto e contatore",n.trasporto],["Oneri di sistema",n.oneri],["Accise",n.accise],...n.altro?[["Altre partite",n.altro]]:[],["IVA",n.iva]]:[];return r`
      <div class="head">
        <span class="shape neutral"><ha-icon icon="mdi:receipt-text-outline"></ha-icon></span>
        <div class="title">Bolletta stimata</div>
        <button class="x" aria-label="Chiudi" @click=${()=>this._close()}>✕</button>
      </div>
      <div class="body">
        <span class="seg wide" role="group" aria-label="Periodo">
          ${t.map(l=>r`<button class=${this._billPeriod===l.id?"on":""} aria-pressed=${this._billPeriod===l.id} @click=${()=>this._billPeriod=l.id}>${l.label.charAt(0).toUpperCase()+l.label.slice(1)}</button>`)}
        </span>
        ${n?r`<div class="now"><span class="big">${x(n.totale)}</span><span class="sub">${g(n.kwh)}</span></div>
              <div class="table">
                ${c.map(([l,s])=>r`<div class="line"><span>${l}</span><span>${x(s)}</span></div>`)}
                <div class="line total"><span>Totale</span><span>${x(n.totale)}</span></div>
              </div>`:m}
        ${this._billPeriod==="month"&&e.forecast?r`<p class="note">A questo ritmo il mese chiude a circa <b>${x(e.forecast.totale)}</b> (${$(e.forecast.kwh,0)} kWh).</p>`:m}
        <p class="note">Stima fatta con le voci inserite nelle opzioni di Home Hubcasale: le quote fisse contano per un mese intero${this._billPeriod==="year"?" per ogni mese iniziato":""}.</p>
      </div>
    `}render(){return this.info?r`<div class="backdrop" @click=${e=>e.target===e.currentTarget&&this._close()}>
      <div class="panel" role="dialog" aria-modal="true">${this.target==="bill"?this._renderBill():this._renderSource()}</div>
    </div>`:m}};_.styles=S`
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
    .note { font-size: 13px; line-height: 1.4; color: var(--secondary-text-color, #727272); margin: 10px 0 0; }
    .foot { display: flex; justify-content: flex-end; margin-top: 14px; }
    .btn { border: 0; background: var(--secondary-background-color, #f0f0f0); color: var(--primary-text-color, #212121); font: inherit; font-size: 14px; font-weight: 500; padding: 0 16px; min-height: 44px; border-radius: 12px; cursor: pointer; }
    @media (max-width: 420px) { .big { font-size: 26px; } }
  `,p([f({attribute:!1})],_.prototype,"hass",2),p([f({attribute:!1})],_.prototype,"info",2),p([f()],_.prototype,"target",2),p([f()],_.prototype,"color",2),p([f({attribute:!1})],_.prototype,"power",2),p([f({attribute:!1})],_.prototype,"moreInfo",2),p([b()],_.prototype,"_granularity",2),p([b()],_.prototype,"_stats",2),p([b()],_.prototype,"_billPeriod",2);customElements.get("consumi-detail-dialog")||customElements.define("consumi-detail-dialog",_);var be=3e4,ge=5*6e4,z=class extends E{constructor(){super(...arguments);this._config={type:"custom:consumi-elettrici-card"};this._info=null;this._stats=null;this._error="";this._tab="now";this._expanded=!1;this._infoAt=0;this._statsAt=0;this._statsFor="";this._loading=!1;this._loadingStats=!1}setConfig(e){this._config={...e},this._tab=e.default_tab&&A.some(n=>n.id===e.default_tab)?e.default_tab:"now",this._info=null,this._infoAt=0;let t=ne(e.color);this.toggleAttribute("tinted",t!==void 0),t!==void 0?this.style.setProperty("--ce-tint",t):this.style.removeProperty("--ce-tint")}getCardSize(){let e=this._config.max_rows&&this._config.max_rows>0?this._config.max_rows:(this._info?.consumers.length??4)+1;return te(e,this._config.show_chart!==!1,this._config.show_bill!==!1&&!!this._info?.bill.enabled,this._config.header!==!1)}getGridOptions(){return{columns:12,rows:"auto",min_columns:6,min_rows:3}}static getStubConfig(){return{type:"custom:consumi-elettrici-card"}}static getConfigElement(){return document.createElement("consumi-elettrici-card-editor")}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this.requestUpdate(),1e4)}disconnectedCallback(){super.disconnectedCallback(),this._timer&&window.clearInterval(this._timer)}updated(){if(!this.hass)return;let e=Date.now();if(!this._loading&&e-this._infoAt>be&&this._loadInfo(),this._info&&this._tab!=="now"&&this._config.show_chart!==!1){let t=Q(this._tab),n=`${t.granularity}:${t.count}`;!this._loadingStats&&(this._statsFor!==n||e-this._statsAt>ge)&&this._loadStats(n,t)}this._dialog?.isConnected&&this._info&&(this._dialog.hass=this.hass,this._dialog.info=this._info,this._dialog.power=this._powerOf(this._dialog.target))}_message(e){return e instanceof Error?e.message:e?.message??String(e)}async _loadInfo(){this._loading=!0;try{let e={type:"home_hubcasale/energia/info"};this._config.entry_id&&(e.entry_id=this._config.entry_id),this._info=await this.hass.callWS(e),this._error=""}catch(e){this._error=`Modulo Energia di Home Hubcasale spento o non caricato (${this._message(e)}).`}finally{this._infoAt=Date.now(),this._loading=!1}}async _loadStats(e,t){this._loadingStats=!0;try{this._stats=await this.hass.callWS({type:"home_hubcasale/energia/stats",entry_id:this._info?.entry_id,...t})}catch{this._stats=null}finally{this._statsFor=e,this._statsAt=Date.now(),this._loadingStats=!1}}get _dark(){return!!this.hass?.themes?.darkMode}_powerOf(e){if(!this._info||e==="bill")return null;let t=q(this._info,this.hass.states);return e===k?t.meter:e===T?t.unmonitored:t.consumers[e]??null}_colorOf(e){let t=this._info?.consumers.findIndex(n=>n.key===e)??-1;return e===k?this._dark?"#3987e5":"#2a78d6":e===T?this._dark?"#8d8d88":"#8a8a86":j(t,this._dark)}_open(e){if(!this._info)return;this._dialog?.remove();let t=document.createElement("consumi-detail-dialog");t.hass=this.hass,t.info=this._info,t.target=e,t.color=this._colorOf(e),t.power=this._powerOf(e),t.moreInfo=n=>this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:n},bubbles:!0,composed:!0})),t.addEventListener("closed",()=>this._dialog=void 0),document.body.appendChild(t),this._dialog=t}_setTab(e){this._tab=e,this._expanded=!1}_row(e,t){let n=t&&(e.value??0)<1,c=t?e.value===null?"Senza sensore di potenza":e.outside?"Fuori dal contatore":n?"Fermo":`${U(e.share)} del totale`:[x(e.cost),e.outside?"fuori dal contatore":U(e.share)].filter(Boolean).join(" \xB7 ");return r`<button class="row ${n?"idle":""}" @click=${()=>this._open(e.key)}>
      <span class="shape" style="background:${H(e.color,e.kind==="unmonitored"?.35:.2)};color:${e.kind==="unmonitored"?"var(--secondary-text-color)":e.color}"><ha-icon .icon=${e.icon}></ha-icon></span>
      <span class="main">
        <span class="top"><span class="name">${e.name}</span><span class="value">${t?I(e.value):g(e.value)}</span></span>
        <span class="secondary">${c}</span>
        <span class="track"><span class="fill ${e.kind==="unmonitored"?"hatched":""}" style="width:${e.bar*100}%;background-color:${e.color}"></span></span>
      </span>
    </button>`}render(){if(!this.hass)return m;let e=this._info;if(!e)return r`<ha-card><div class="pad msg">${this._error||"Carico i consumi\u2026"}</div></ha-card>`;let t=this._config,n=this._tab==="now",c=q(e,this.hass.states),l=B(e,this._tab,c,this._dark,t,this._expanded),s=B(e,this._tab,c,this._dark).rows,h=X(s),d=J(c.meter,e.contract_kw,e.available_kw,e.overload),v=n?null:e.meter.periods[this._tab],w=n?null:P[this._tab],y=!n&&t.show_bands!==!1?e.meter.bands[this._tab]:void 0,u=this._stats?.series[k];return r`<ha-card>
      ${t.header!==!1?r`<div class="header">
            <span class="shape accent"><ha-icon icon="mdi:lightning-bolt"></ha-icon></span>
            <span class="htitle">${t.title||"Consumi elettrici"}</span>
            <span class="chip" title="Fascia oraria e prezzo dell'energia"><b>F${e.tariff.band}</b>${V(e.tariff.price)}</span>
          </div>`:m}

      <button class="hero" @click=${()=>this._open(k)} aria-label="Dettaglio di tutta la casa">
        ${n?r`<span class="big">${I(c.meter)}</span><span class="sub">in questo momento</span>`:r`<span class="big">${g(v.k)}</span><span class="sub">${x(v.c)}<span class="dot">·</span>${w.label.toLowerCase()} ${g(e.meter.periods[w.period].k)}</span>`}
        ${n&&d?r`<span class="meter ${d.level}">
                <span class="mtrack"><span class="mfill" style="width:${d.pct}%"></span><span class="mmark" style="left:${d.mark}%"></span></span>
                <span class="mtext">${d.level!=="ok"?r`<ha-icon icon="mdi:alert"></ha-icon>`:m}${d.text}</span>
              </span>`:m}
      </button>

      <div class="tabs" role="tablist">
        ${A.map(a=>r`<button role="tab" aria-selected=${this._tab===a.id} class=${this._tab===a.id?"on":""} @click=${()=>this._setTab(a.id)}>${a.label}</button>`)}
      </div>

      ${h.length>1?r`<div class="segbar" role="img" aria-label="Ripartizione: ${h.map(a=>`${a.name} ${Math.round(a.pct)}%`).join(", ")}">
            ${h.map(a=>r`<span class="segpart ${a.hatched?"hatched":""}" style="flex-grow:${a.pct};background-color:${a.color}"></span>`)}
          </div>`:m}

      <div class="rows">
        ${e.consumers.length===0?r`<div class="msg">Nessun consumatore: aggiungili da Impostazioni → Dispositivi e servizi → Consumi elettrici.</div>`:l.rows.map(a=>this._row(a,n))}
        ${l.hidden>0||this._expanded?r`<button class="more" @click=${()=>this._expanded=!this._expanded}>${this._expanded?"Mostra meno":`Mostra tutti (${l.hidden} in pi\xF9)`}</button>`:m}
      </div>

      ${y&&y.some(a=>a>0)?r`<div class="bands">${y.map((a,R)=>r`<span><b>F${R+1}</b>${g(a)}</span>`)}</div>`:m}

      ${!n&&t.show_chart!==!1?r`<div class="block">
            <div class="btitle">${this._tab==="year"?"Ultimi 12 mesi":this._tab==="month"?"Ultimi 30 giorni":"Ultimi 14 giorni"}</div>
            ${u&&this._stats?r`<consumi-bars .labels=${this._stats.labels} .values=${u.k} .costs=${u.c} .color=${this._colorOf(k)}></consumi-bars>`:r`<div class="msg">Carico…</div>`}
          </div>`:m}

      ${t.show_bill!==!1&&e.bill.enabled&&e.bill.month?r`<button class="bill" @click=${()=>this._open("bill")}>
            <span class="shape neutral"><ha-icon icon="mdi:receipt-text-outline"></ha-icon></span>
            <span class="main">
              <span class="top"><span class="name">Bolletta stimata di ${O(e.now)}</span><span class="value">${x(e.bill.month.totale)}</span></span>
              <span class="secondary">${e.bill.forecast?`A questo ritmo ${x(e.bill.forecast.totale)} a fine mese`:""}</span>
            </span>
          </button>`:m}
    </ha-card>`}};z.styles=S`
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

    @media (prefers-reduced-motion: reduce) { .mfill, .fill { transition: none; } }
  `,p([f({attribute:!1})],z.prototype,"hass",2),p([b()],z.prototype,"_config",2),p([b()],z.prototype,"_info",2),p([b()],z.prototype,"_stats",2),p([b()],z.prototype,"_error",2),p([b()],z.prototype,"_tab",2),p([b()],z.prototype,"_expanded",2);export{z as ConsumiElettriciCard};
