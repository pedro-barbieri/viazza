/* VIAZZA — planejador de viagens (PWA). Dados locais + sincronização opcional com Google Sheets via Apps Script. */
(()=>{
'use strict';

/* ================= ÍCONES (traço no estilo SF Symbols) ================= */
const IC={
plus:'<path d="M12 5v14M5 12h14"/>',back:'<path d="M15 5l-7 7 7 7"/>',chev:'<path d="M9 6l6 6-6 6"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
sparkle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 3v3M17.5 4.5h3M5 17v3M3.5 18.5h3"/>',
route:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
suitcase:'<rect x="5" y="7" width="14" height="13" rx="2.5"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M9 11v5M15 11v5"/>',
wallet:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>',
grid:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
home:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
car:'<path d="M5 16V12l2-5h10l2 5v4"/><path d="M4 16h16v2H4z"/><circle cx="8" cy="14" r=".8"/><circle cx="16" cy="14" r=".8"/>',
plane:'<path d="M12 20l1.5-1.5V14l7 2v-2l-7-4.5V5a1.5 1.5 0 0 0-3 0v4.5L3.5 14v2l7-2v4.5z"/>',
bed:'<path d="M3 18V8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
pin:'<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
fork:'<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8M15 21V3c2.5 1 3 4 3 7s-1 3-3 3"/>',
flag:'<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16h6"/>',
info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
bus:'<rect x="5" y="4" width="14" height="13" rx="3"/><path d="M5 11h14M8 20v-3M16 20v-3"/><circle cx="8.5" cy="14" r=".7"/><circle cx="15.5" cy="14" r=".7"/>',
map:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',trash:'<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
bolt:'<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',kid:'<circle cx="12" cy="6" r="2.5"/><path d="M8 21v-5l-2-1 2-5h8l2 5-2 1v5"/>',
rain:'<path d="M7 15a4 4 0 0 1 .5-8A5.5 5.5 0 0 1 18 8.5a3.5 3.5 0 0 1-.5 6.5z"/><path d="M9 18l-1 2M13 18l-1 2M17 18l-1 2"/>',
card:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
cloud:'<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5z"/><path d="M12 11v5M9.5 13.5L12 11l2.5 2.5"/>',
share:'<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/>',
doc:'<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
phone:'<path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
play:'<path d="M8 5.5v13l10.5-6.5z"/>',star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
cloudsun:'<path d="M8 4.5v1.5M3.5 9H5M4.8 5.8l1 1M12.2 5.8l-1 1"/><path d="M5.6 11a3.5 3.5 0 0 1 6.3-2.6"/><path d="M8 19a3.5 3.5 0 0 1-.3-7 5 5 0 0 1 9.6 1.2A3 3 0 0 1 17 19z"/>',
cloudy:'<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5z"/>',
snow:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>',
mount:'<path d="M2.5 19.5L9 8l3.5 6 2.5-4 6.5 9.5z"/><path d="M7.2 11.2L9 8l1.8 3.1"/>',
palm:'<path d="M12 21c0-5 .5-9 2-12"/><path d="M14 9c-2-3-6-3-8-1M14 9c2-3 6-3 8-1M14 9c0-3 2-5 5-5M14 9c-1-3-4-4-6-3"/><path d="M6 21h12"/>',
city:'<path d="M3 21V10h6v11M9 21V4h7v17M16 21v-8h5v8M2 21h20"/><path d="M12 8h1M12 12h1M12 16h1M5.5 14h1M5.5 17h1"/>',
leaf:'<path d="M5 19c0-9 5-14 15-15-1 10-6 15-15 15z"/><path d="M5 19l8-8"/>',
people:'<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.5M17.5 14a5 5 0 0 1 3 5"/>'
};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||IC.info}</svg>`;
const TYPES={
 flight:{n:'Voo',i:'plane',c:'t-sky'},stay:{n:'Hospedagem',i:'bed',c:'t-moss'},car:{n:'Carro',i:'car',c:'t-lake'},transfer:{n:'Transporte',i:'bus',c:'t-ink'},
 activity:{n:'Passeio',i:'pin',c:'t-lup'},food:{n:'Refeição',i:'fork',c:'t-sun'},doc:{n:'Documento',i:'flag',c:'t-rose'},note:{n:'Nota',i:'info',c:'t-ink'},home:{n:'Casa',i:'home',c:'t-ink'}
};
const tile=(t,big)=>{const x=TYPES[t]||TYPES.note;return `<span class="tile ${x.c}${big?' big':''}">${ic(x.i)}</span>`};

/* ================= UTIL ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>{u=String(u||'').trim();return /^(https:\/\/|tel:|mailto:)/i.test(u)?u:''};
const nl=s=>esc(s).replace(/\n/g,'<br>');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=s=>{if(typeof s==='number')return s;const t=String(s).trim();if(!t)return NaN;return t.includes(',')?parseFloat(t.replace(/\./g,'').replace(',','.')):parseFloat(t)};
const brl0=v=>'R$ '+Math.round(v||0).toLocaleString('pt-BR');
const brl=v=>'R$ '+(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const pad=n=>String(n).padStart(2,'0');
const WD=['dom','seg','ter','qua','qui','sex','sáb'];
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const dParts=d=>{const [y,m,da]=d.split('-').map(Number);return {y,m,da}};
const dObj=d=>{const p=dParts(d);return new Date(Date.UTC(p.y,p.m-1,p.da,12))};
const dLabel=d=>{const o=dObj(d);return `${WD[o.getUTCDay()]}, ${o.getUTCDate()} ${MES[o.getUTCMonth()]}`};
const dShort=d=>{const o=dObj(d);return `${pad(o.getUTCDate())}/${pad(o.getUTCMonth()+1)}`};
const addDays=(d,n)=>{const o=dObj(d);o.setUTCDate(o.getUTCDate()+n);return o.toISOString().slice(0,10)};
const dayRange=(a,b)=>{const out=[];if(!a||!b)return out;let d=a;for(let i=0;i<120&&d<=b;i++){out.push(d);d=addDays(d,1)}return out};
const at=(t,date,time)=>new Date(`${date}T${time||'00:00'}:00${t.tz||'-03:00'}`);
const todayIn=t=>{const off=t&&t.tz||'-03:00';const sign=off[0]==='-'?-1:1;const [h,m]=off.slice(1).split(':').map(Number);return new Date(Date.now()+sign*(h*60+m)*60000).toISOString().slice(0,10)};
const dur=ms=>{const m=Math.max(0,Math.round(ms/60000));const d=Math.floor(m/1440),h=Math.floor(m%1440/60),mm=m%60;return d?`${d}d ${h}h`:h?`${h}h${pad(mm)}`:`${mm} min`};
const toast=(msg,ok=true,act)=>{const t=$('#toast');t.innerHTML=`${ic(ok?'check':'info')}<span>${esc(msg)}</span>${act?`<button type="button" class="tact">${esc(act.label)}</button>`:''}`;t.classList.add('on');t.setAttribute('role',ok?'status':'alert');
 if(act){t.querySelector('.tact').onclick=()=>{t.classList.remove('on');act.fn()}}clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),act?5000:2400)};
const go=fn=>{if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.startViewTransition(fn);else fn()};

const APPV='4.4';
/* ================= DADOS ================= */
const KEY='viazza:v1';
let DB={recs:{},dirty:[],lastPull:0,cfg:{url:'',token:'',name:''},ui:{}};
let BOOT_CORRUPT=false;
try{const l=JSON.parse(localStorage.getItem(KEY)||'null');if(l)DB={...DB,...l,cfg:{...DB.cfg,...(l.cfg||{})},ui:{...(l.ui||{})}}}catch(e){BOOT_CORRUPT=true}
/* Autocorreção: descarta registros inválidos e completa campos que faltam, sem apagar nada útil */
function repair(){let fixed=0;const R={};
 if(!DB.recs||typeof DB.recs!=='object'){DB.recs={};fixed++}
 for(const [k,r] of Object.entries(DB.recs)){
  if(!r||typeof r!=='object'||!r.coll){fixed++;continue}
  if(r.id!==k){r.id=k;fixed++}
  if(typeof r.ts!=='number'){r.ts=0;fixed++}
  if(r.coll==='trip'){if(!r.trip){r.trip=r.id;fixed++}if(!Array.isArray(r.cats)){r.cats=[];fixed++}if(!(r.rLoc>0)){r.rLoc=1;fixed++}if(!(r.rUsd>0)){r.rUsd=5.8;fixed++}
   if(!/^\d{4}-\d{2}-\d{2}$/.test(r.start||'')||!/^\d{4}-\d{2}-\d{2}$/.test(r.end||'')){r.del=1;fixed++}else if(r.end<r.start){[r.start,r.end]=[r.end,r.start];fixed++}}
  if(r.coll==='item'&&r.date&&!/^\d{4}-\d{2}-\d{2}$/.test(r.date)){r.date='';fixed++}
  if(r.coll==='item'&&r.time&&!/^\d{2}:\d{2}$/.test(r.time)){r.time='';fixed++}
  if(r.coll==='exp'&&!isFinite(+r.v)){r.v=0;fixed++}
  R[k]=r}
 DB.recs=R;if(!Array.isArray(DB.dirty))DB.dirty=[];DB.dirty=[...new Set(DB.dirty.filter(id=>DB.recs[id]))];
 if(!DB.ui||typeof DB.ui!=='object')DB.ui={};
 return fixed}
const REPAIRED=repair();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){toast('Sem espaço no aparelho para salvar',false)}clearTimeout(save.bk);save.bk=setTimeout(()=>{typeof BK!=='undefined'&&BK.daily()},3000)};
const all=(trip,coll)=>Object.values(DB.recs).filter(r=>!r.del&&r.trip===trip&&r.coll===coll);
const get=id=>{const r=DB.recs[id];return r&&!r.del?r:null};
function put(rec,quiet){rec.id=rec.id||uid();rec.ts=Date.now();rec.by=DB.cfg.name||'';DB.recs[rec.id]=rec;if(!DB.dirty.includes(rec.id))DB.dirty.push(rec.id);save();schedulePush();if(!quiet)render();return rec}
function del(id,quiet){const r=DB.recs[id];if(!r)return;put({...r,del:1},quiet)}
const trips=()=>Object.values(DB.recs).filter(r=>!r.del&&r.coll==='trip').sort((a,b)=>(a.start||'').localeCompare(b.start||''));

/* ================= BACKUPS NO APARELHO (IndexedDB, 7 dias) ================= */
const BK={db:null,open(){return this.db||(this.db=new Promise((ok,bad)=>{try{const r=indexedDB.open('viazza-backups',1);r.onupgradeneeded=()=>r.result.createObjectStore('snaps',{keyPath:'at'});r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)}catch(e){bad(e)}}))},
 async tx(mode,fn){const db=await this.open();return new Promise((ok,bad)=>{const t=db.transaction('snaps',mode);const st=t.objectStore('snaps');const res=fn(st);t.oncomplete=()=>ok(res&&res.result!==undefined?res.result:res);t.onerror=()=>bad(t.error)})},
 list(){return this.tx('readonly',st=>st.getAll()).then(a=>(a||[]).sort((x,y)=>y.at-x.at))},
 async add(reason){const recs=Object.values(DB.recs);if(!recs.length)return;await this.tx('readwrite',st=>st.put({at:Date.now(),reason,n:recs.filter(r=>!r.del).length,recs}));
  const all=await this.list();for(const x of all.slice(8))await this.tx('readwrite',st=>st.delete(x.at))},
 async daily(){try{const all=await this.list();if(!all.length||Date.now()-all[0].at>20*3600e3)await this.add('diário')}catch(e){}}};
async function restoreSnap(at){const all=await BK.list();const sn=all.find(x=>x.at===at);if(!sn)return;
 await BK.add('antes de restaurar');const now=Date.now();const keep=new Set(sn.recs.map(r=>r.id));
 Object.values(DB.recs).forEach(r=>{if(!keep.has(r.id)&&!r.del){DB.recs[r.id]={...r,del:1,ts:now};DB.dirty.push(r.id)}});
 sn.recs.forEach(r=>{DB.recs[r.id]={...r,ts:now};DB.dirty.push(r.id)});DB.dirty=[...new Set(DB.dirty)];save();schedulePush();render();toast('Backup restaurado')}

/* ================= SINCRONIZAÇÃO (Apps Script) ================= */
let syncState='off',pushT=null,busy=false;
const syncOn=()=>!!(DB.cfg.url&&DB.cfg.token);
function setSync(s){syncState=s;if(s==='ok'){DB.ui.lastSyncAt=Date.now();try{save()}catch(e){}}const d=document.querySelectorAll('.syncdot');d.forEach(x=>{x.className='syncdot '+(s==='ok'?'ok':s==='busy'?'busy':s==='err'?'err':'')});document.querySelectorAll('.synclabel').forEach(x=>x.textContent=syncLabel())}
function syncLabel(){if(!syncOn())return 'Dados salvos só neste aparelho. Toque para ligar a sincronização com a família.';
 const n=DB.dirty.length,at=DB.ui.lastSyncAt,ago=at?Math.round((Date.now()-at)/6e4):null;
 if(syncState==='busy')return 'Sincronizando com a família…';
 if(syncState==='err')return `Não foi possível sincronizar${n?` · ${n} ${n===1?'alteração':'alterações'} a enviar`:''}. Toque para ver.`;
 if(!navigator.onLine)return `Sem internet${n?` · ${n} ${n===1?'alteração guardada':'alterações guardadas'} para enviar`:' · tudo salvo neste aparelho'}`;
 return `Sincronizado com a família${ago==null?'':ago<1?' agora':ago<60?` há ${ago} min`:` às ${new Date(at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`}${n?` · ${n} a enviar`:''}`}
function schedulePush(){if(!syncOn())return;clearTimeout(pushT);pushT=setTimeout(syncNow,1200)}
async function syncNow(){
 if(!syncOn()||busy||!navigator.onLine)return;busy=true;setSync('busy');
 try{
  const sent=DB.dirty.map(id=>DB.recs[id]).filter(Boolean).map(r=>({...r}));
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),20000);
  const r=await fetch(DB.cfg.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'sync',token:DB.cfg.token,since:Math.max(0,(DB.lastPull||0)-120000),records:sent}),signal:ctl.signal});
  clearTimeout(to);const j=await r.json();if(!j.ok)throw new Error(j.error||'sync');
  DB.dirty=DB.dirty.filter(id=>!sent.some(x=>x.id===id&&DB.recs[id]&&DB.recs[id].ts===x.ts));
  let changed=false;
  (j.records||[]).forEach(x=>{const cur=DB.recs[x.id];if(!cur||(x.ts>cur.ts&&!DB.dirty.includes(x.id))){DB.recs[x.id]=x;changed=true}});
  DB.lastPull=j.now||Date.now();DB.cfg.lastErr='';save();setSync('ok');setTimeout(uploadPhotos,500);
  if(changed&&!sheetOpen())render();
 }catch(e){DB.cfg.lastErr=String(e&&e.message||e);save();setSync('err')}
 busy=false;
}
window.addEventListener('online',()=>syncNow());window.addEventListener('offline',()=>setSync(syncState));
setInterval(()=>document.querySelectorAll('.synclabel').forEach(x=>x.textContent=syncLabel()),30000);
setInterval(()=>{if(document.visibilityState==='visible')syncNow()},25000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')syncNow()});

/* ================= MODELOS PADRÃO ================= */
const DEFAULT_CATS=[['hosp','Hospedagem',0],['transp','Transporte',0],['comida','Alimentação',0],['passeios','Passeios',0],['compras','Compras',0],['outros','Outros',0]];
const DEFAULT_LISTS=[['Documentos',['Documento de identidade de cada viajante','Cartões e um pouco de dinheiro','Seguro-viagem no celular','Reservas salvas offline']],['Antes de viajar',['Check-in online','Avisar o banco da viagem','Chip ou eSIM','Baixar mapa offline']],['Mala',['Carregadores e power bank','Remédios de uso contínuo','Roupas por camadas','Adaptador de tomada']]];

function ensureCards(){}
function newTrip(f,past){
 const t=put({coll:'trip',trip:'',name:f.name,dest:f.dest,start:f.start,end:f.end,hue:+f.hue||195,scene:f.scene||'',rating:f.rating||0,memo:f.memo||'',tz:f.tz||'-03:00',loc:f.loc||'BRL',rLoc:+f.rLoc||1,rUsd:+f.rUsd||5.8,cats:DEFAULT_CATS.map(c=>({id:c[0],name:c[1],budget:c[2]}))},true);
 t.trip=t.id;put(t,true);if(past)return t;
 DEFAULT_LISTS.forEach((L,i)=>{const l=put({coll:'list',trip:t.id,title:L[0],order:i},true);L[1].forEach((x,j)=>put({coll:'check',trip:t.id,list:l.id,text:x,order:j,done:0},true))});
 return t;
}

/* ================= PASSE E ILHA ================= */
const hash=str=>{let h=2166136261;for(const c of String(str))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function barcode(id){let r=hash(id),x=0,out='';while(x<206){r=Math.imul(r^r>>>15,2246822507)>>>0;const w=1+r%3,g=1+(r>>>4)%3;out+=`<rect x="${x}" y="0" width="${w}" height="34"/>`;x+=w+g}return `<svg class="bars" viewBox="0 0 210 34" preserveAspectRatio="none" aria-hidden="true" fill="currentColor">${out}</svg>`}
/* ================= CENÁRIOS (a ilha e o canhoto do passe mudam com o destino) ================= */
const SC={
 lagos:{n:'Lagos e montanhas',i:'mount',top:'hsl(var(--h) 30% 80%)',side:'hsl(var(--h) 22% 46%)',side2:'hsl(var(--h) 22% 40%)'},
 praia:{n:'Praia',i:'palm',top:'#F2DFB4',side:'#C9A26A',side2:'#B48C55'},
 cidade:{n:'Cidade',i:'city',top:'#DCD8D0',side:'#8F8A83',side2:'#7C7871'},
 neve:{n:'Neve',i:'snow',top:'#F3F7FB',side:'#9CB1C4',side2:'#889EB2'},
 deserto:{n:'Deserto',i:'sun',top:'#EBC48C',side:'#C38E55',side2:'#AE7B45'},
 campo:{n:'Campo e vinhos',i:'leaf',top:'#B4CF86',side:'#8A6A48',side2:'#77593B'}
};
const SCENE_WORDS=[
 ['neve',/neve|ski|esqui|nevad|valle nevado|farellones|aspen|zermatt|chamonix|ushuaia|lapl[aâ]ndia|whistler/i],
 ['praia',/praia|beach|ilha|island|caribe|canc[uú]n|punta cana|aruba|maldiv|bahia|nordeste|macei[oó]|natal|porto seguro|fernando de noronha|florian[oó]polis|floripa|b[uú]zios|jericoacoara|porto de galinhas|maragogi|guaruj[aá]|ubatuba|ilhabela|paraty|arraial|cabo frio|guarapari|itaúnas|ita[uú]nas|vit[oó]ria|vila velha|miami|hava[ií]|bali|phuket|ibiza|algarve|riviera|copacabana|ipanema/i],
 ['deserto',/deserto|desert|atacama|dubai|abu dhabi|marrocos|marrakech|saara|sahara|egito|cairo|jord[aâ]nia|petra|uyuni|len[çc][oó]is|jalap[aã]o|arizona|las vegas|namib/i],
 ['campo',/vinho|vin[ií]cola|mendoza|toscana|bordeaux|napa|serra ga[uú]cha|bento gon[çc]alves|gramado|canela|campos do jord[aã]o|minas|interior|fazenda|provence|douro|vale/i],
 ['lagos',/bariloche|patag[oô]nia|lago|lake|montanha|serra|su[ií][çc]a|alpes|chil|torres del paine|calafate|el chalt[eé]n|villa la angostura|san mart[ií]n de los andes|noruega|canad[aá]|banff|nova zel[aâ]ndia|cusco|machu|andes|dolomit/i]
];
const guessScene=t=>{for(const s of [t.dest||'',t.name||''])for(const [k,re] of SCENE_WORDS)if(re.test(s))return k;return 'cidade'};
const sceneOf=t=>SC[t.scene]?t.scene:guessScene(t);

/* Ilhas renderizadas em 3D (tools/render-island.c) */
function diorama(scene){const s=SC[scene]?scene:'lagos';return `<img class="dio" src="img/ilha-${s}.webp" width="1080" height="750" alt="Ilha em miniatura: ${esc(SC[s].n)}" decoding="async">`}
const stubArt=sc=>`<img class="stubimg" src="img/ilha-${SC[sc]?sc:'lagos'}-p.webp" alt="" decoding="async">`;
const hourMode=t=>{const h=+new Date().toLocaleString('en-US',{hour:'numeric',hour12:false,timeZone:'America/Sao_Paulo'});return h>=5&&h<8?'dawn':h>=8&&h<17?'day':h>=17&&h<21?'dusk':'night'};
function tripStatus(t){const td=todayIn(t);if(td<t.start){const n=Math.round((dObj(t.start)-dObj(td))/864e5);return n===1?'Amanhã':`Em ${n} dias`}if(td>t.end)return 'Concluída';return 'Acontecendo'}

/* ================= LUGARES (geocodificação Open-Meteo) ================= */
async function geocode(t){
 if(t.lat!=null&&t.geoQ===t.dest)return t;
 const q=placeOf(t).city;if(!q)return t;
 const g=await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=pt`)).json();
 const r=(g.results||[])[0];if(!r)return t;
 const n={...get(t.id),lat:+r.latitude.toFixed(3),lon:+r.longitude.toFixed(3),country:r.country||'',cc:r.country_code||'',geoQ:t.dest};put(n,true);return n}
let geoQueue=false;
async function geocodeAll(){if(geoQueue)return;geoQueue=true;let changed=false;
 for(const t of trips())if(t.lat==null||t.geoQ!==t.dest){try{const n=await geocode(t);if(n.lat!=null)changed=true}catch(e){break}}
 geoQueue=false;if(changed&&!sheetOpen()&&(R.page==='home'||R.page==='mundo'))render()}

/* ================= GLOBO ================= */
const LAND_URL='https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';
/* continentes simplificados: usados até o mapa detalhado baixar (ou sem internet) */
const LAND_FB=[
[[-80,9],[-77,8],[-72,12],[-62,11],[-52,5],[-50,0],[-35,-5],[-39,-13],[-41,-22],[-48,-26],[-53,-33],[-58,-38],[-62,-39],[-65,-42],[-66,-47],[-69,-52],[-71,-54],[-74,-50],[-73,-42],[-72,-34],[-71,-28],[-70,-18],[-76,-14],[-81,-6],[-80,-2],[-78,2],[-80,9]],
[[-168,66],[-162,70],[-150,71],[-130,70],[-115,68],[-95,72],[-85,69],[-80,63],[-94,59],[-82,52],[-78,57],[-70,60],[-64,60],[-56,52],[-66,45],[-70,42],[-76,38],[-76,35],[-81,31],[-80,26],[-82,28],[-84,30],[-90,29],[-97,27],[-97,21],[-92,18],[-88,21],[-87,15],[-83,10],[-80,8],[-79,9],[-85,11],[-92,14],[-105,20],[-110,24],[-115,31],[-118,34],[-124,40],[-124,48],[-133,57],[-147,61],[-153,58],[-158,56],[-165,60],[-168,66]],
[[-73,78],[-60,82],[-30,83],[-20,80],[-20,70],[-40,65],[-45,60],[-52,64],[-55,70],[-73,78]],
[[-10,36],[-9,43],[-2,44],[-5,48],[0,49],[4,52],[8,54],[10,57],[5,58],[5,62],[14,68],[25,71],[40,68],[44,66],[60,69],[70,73],[80,73],[100,78],[112,74],[130,71],[150,71],[170,70],[180,68],[180,65],[170,60],[163,59],[156,51],[156,57],[143,59],[140,54],[135,43],[129,35],[127,38],[126,35],[121,31],[122,25],[110,20],[108,15],[109,11],[105,9],[100,13],[100,7],[103,1],[98,8],[98,16],[94,17],[91,22],[87,21],[80,15],[78,8],[73,17],[72,21],[67,25],[57,25],[56,27],[50,30],[48,29],[51,25],[56,26],[59,22],[52,16],[43,13],[39,20],[35,28],[33,31],[35,36],[27,37],[26,40],[23,40],[23,37],[20,40],[19,42],[13,45],[12,44],[18,40],[16,38],[12,42],[8,44],[3,43],[3,42],[-1,37],[-6,36],[-10,36]],
[[-17,21],[-16,28],[-10,30],[-6,36],[10,37],[11,33],[20,31],[25,32],[33,31],[35,28],[39,20],[43,12],[51,12],[48,5],[40,-3],[40,-15],[35,-23],[33,-28],[27,-34],[20,-35],[18,-32],[12,-18],[13,-10],[9,-1],[9,4],[3,6],[-7,4],[-12,7],[-17,14],[-17,21]],
[[114,-22],[122,-18],[130,-12],[137,-12],[136,-16],[142,-11],[146,-19],[153,-25],[151,-34],[146,-39],[138,-35],[131,-31],[115,-34],[114,-22]],
[[-5,50],[1,51],[0,53],[-2,56],[-3,58],[-6,57],[-5,54],[-3,54],[-5,50]],
[[130,31],[135,34],[140,35],[142,40],[141,45],[140,41],[136,36],[132,34],[130,31]],
[[109,1],[118,7],[119,1],[116,-4],[110,-3],[109,1]],[[95,5],[106,-6],[103,-5],[95,5]],
[[172,-35],[178,-38],[174,-41],[168,-46],[171,-42],[172,-35]],[[49,-12],[50,-16],[47,-25],[44,-21],[49,-12]]];
function fbLand(){const polys=LAND_FB.map(r=>{let p=[r];if(G.geoArea({type:'Polygon',coordinates:p})>2*Math.PI)p=[r.slice().reverse()];return p});return {type:'MultiPolygon',coordinates:polys}}
const ARCS=new WeakMap();
function topoFeature(topo,name){
 const tr=topo.transform;const arcs=ARCS.get(topo.arcs)||topo.arcs.map(a=>{let x=0,y=0;return a.map(p=>tr?(x+=p[0],y+=p[1],[x*tr.scale[0]+tr.translate[0],y*tr.scale[1]+tr.translate[1]]):p)});
 ARCS.set(topo.arcs,arcs);const arc=i=>i<0?arcs[~i].slice().reverse():arcs[i];
 const ring=ids=>{const out=[];ids.forEach((i,k)=>{const a=arc(i);out.push(...(k?a.slice(1):a))});return out};
 const geom=g=>g.type==='GeometryCollection'?g.geometries.flatMap(geom):g.type==='Polygon'?[g.arcs.map(ring)]:g.type==='MultiPolygon'?g.arcs.map(p=>p.map(ring)):[];
 return {type:'MultiPolygon',coordinates:geom(topo.objects[name])}}
/* países separados (para divisas e países visitados) */
function topoCountries(topo){const o=topo.objects.countries;if(!o)return [];const one={...topo,objects:{x:null}};
 return o.geometries.map(g=>{one.objects.x=g;return {id:g.id,name:(g.properties||{}).name||'',geo:topoFeature(one,'x')}}).filter(c=>c.geo.coordinates.length)}
let LAND=null;
function getLand(cb){
 const use=t=>{const C=topoCountries(t);LAND={land:t.objects.land?topoFeature(t,'land'):{type:'MultiPolygon',coordinates:C.flatMap(c=>c.geo.coordinates)},countries:C};cb(LAND)};
 if(LAND)return cb(LAND);
 try{const c=localStorage.getItem('viazza:countries');if(c){use(JSON.parse(c));return}}catch(e){}
 cb({land:fbLand(),countries:[]});
 fetch(LAND_URL).then(r=>r.json()).then(t=>{try{localStorage.removeItem('viazza:land');localStorage.setItem('viazza:countries',JSON.stringify(t))}catch(e){}use(t)}).catch(()=>{});
}
function mountGlobe(el,pins,opt={}){
 if(!window.G||!el)return null;
 el.innerHTML='';
 const S=Math.round(Math.min(el.clientWidth||300,opt.max||460));
 const cv=document.createElement('canvas');const dpr=Math.min(3,devicePixelRatio||1);
 cv.width=S*dpr;cv.height=S*dpr;cv.style.width=cv.style.height=S+'px';cv.setAttribute('role','img');cv.setAttribute('aria-label',opt.label||'Globo com as viagens');el.appendChild(cv);
 const ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
 const pad=Math.max(8,S*.06),R0=S/2-pad,cx=S/2,cy=S/2;
 const proj=G.geoOrthographic().scale(R0).translate([cx,cy]).clipAngle(90).precision(.4);
 const path=G.geoPath(proj,ctx);const grat=G.geoGraticule10();
 const dark=matchMedia('(prefers-color-scheme: dark)').matches;
 const C={pin:'#FFFFFF',pinIn:getComputedStyle(document.documentElement).getPropertyValue('--brand').trim()||'#3A4420',next:'#F2A93B',home:'#FFFFFF'};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const home=DB.cfg.home&&DB.cfg.home.lat!=null?DB.cfg.home:null;
 let visited=null,rot=opt.rotate||[45,-10],land=null,drag=null,sel=null,anim=null,auto=!reduce&&opt.auto!==false,last=0,phase=0,vel=0;
 const vis=(lon,lat,m=.02)=>G.geoDistance([lon,lat],[-rot[0],-rot[1]])<Math.PI/2-m;
 // vetor 3D já rotacionado (x direita, y cima, z para o observador)
 function v3(lon,lat){const r=G.geoRotation(rot)([lon,lat]);const l=r[0]*Math.PI/180,p=r[1]*Math.PI/180;return [Math.cos(p)*Math.sin(l),Math.sin(p),Math.cos(p)*Math.cos(l)]}
 const arcs=home?pins.filter(p=>!p.wish&&Math.hypot(p.lon-home.lon,p.lat-home.lat)>.5).map(p=>{const f=G.geoInterpolate([home.lon,home.lat],[p.lon,p.lat]);const dist=G.geoDistance([home.lon,home.lat],[p.lon,p.lat]);return {p,f,h:Math.min(.32,.06+dist*.12)}}):[];
 function drawArc(a){const pts=[];for(let i=0;i<=48;i++){const t=i/48,ll=a.f(t),v=v3(ll[0],ll[1]),k=1+Math.sin(Math.PI*t)*a.h;pts.push([cx+R0*k*v[0],cy-R0*k*v[1],v[2]+Math.sin(Math.PI*t)*a.h*.9])}
  ctx.save();ctx.lineCap='round';
  for(let i=1;i<pts.length;i++){const z=Math.min(pts[i][2],pts[i-1][2]);if(z<-.05)continue;ctx.beginPath();ctx.moveTo(pts[i-1][0],pts[i-1][1]);ctx.lineTo(pts[i][0],pts[i][1]);ctx.strokeStyle=`rgba(255,255,255,${.25+.5*Math.min(1,z+.3)})`;ctx.lineWidth=1.6;ctx.stroke()}
  if(!reduce){const t=(phase*.35+a.p.lat*.01)%1,i=Math.floor(t*48);const q=pts[i];if(q&&q[2]>-.05){ctx.beginPath();ctx.arc(q[0],q[1],2.4,0,7);ctx.fillStyle='#fff';ctx.shadowColor='rgba(255,255,255,.9)';ctx.shadowBlur=8;ctx.fill()}}
  ctx.restore()}
 function pin(x,y,kind,on){const k=on?1.28:1;const pal=kind==='wish'?['#9F7AEA','#5B21B6']:kind==='next'?['#FFC93C','#FF7A00']:['#FF6B5B','#D7263D'];ctx.save();ctx.translate(x,y);
  if((on||kind==='next')&&!reduce){const f=(phase*.8)%1,r=8+f*16;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.strokeStyle=`rgba(${kind==='next'?'255,170,40':'255,90,80'},${.8*(1-f)})`;ctx.lineWidth=2;ctx.stroke()}
  ctx.scale(k,k);ctx.beginPath();ctx.ellipse(0,1,5,2,0,0,7);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fill();
  const g=ctx.createLinearGradient(0,-25,0,0);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-3,-6,-9,-9,-9,-15);ctx.arc(0,-15,9,Math.PI,0);ctx.bezierCurveTo(9,-9,3,-6,0,0);ctx.fillStyle=g;ctx.shadowColor=pal[1];ctx.shadowBlur=10;ctx.fill();ctx.shadowColor='transparent';
  ctx.lineWidth=1.4;ctx.strokeStyle='rgba(255,255,255,.95)';ctx.stroke();
  if(kind==='wish'){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,-11.5);ctx.bezierCurveTo(-5,-14.5,-4.5,-20,0,-17.6);ctx.bezierCurveTo(4.5,-20,5,-14.5,0,-11.5);ctx.fill()}
  else{ctx.beginPath();ctx.arc(0,-15,3.6,0,7);ctx.fillStyle='#fff';ctx.fill()}ctx.restore()}
 function draw(){proj.rotate(rot);ctx.clearRect(0,0,S,S);
  // atmosfera
  let g=ctx.createRadialGradient(cx,cy,R0*.9,cx,cy,R0+pad);g.addColorStop(0,'rgba(120,200,255,.55)');g.addColorStop(.35,'rgba(120,200,255,.22)');g.addColorStop(1,'rgba(120,200,255,0)');
  ctx.beginPath();ctx.arc(cx,cy,R0+pad,0,7);ctx.fillStyle=g;ctx.fill();
  // oceano
  g=ctx.createRadialGradient(cx-R0*.35,cy-R0*.4,R0*.1,cx,cy,R0);g.addColorStop(0,'#5FD0F0');g.addColorStop(.55,'#1E8CC4');g.addColorStop(1,'#0B3D74');
  ctx.beginPath();path({type:'Sphere'});ctx.fillStyle=g;ctx.fill();
  ctx.beginPath();path(grat);ctx.strokeStyle='rgba(255,255,255,.10)';ctx.lineWidth=.6;ctx.stroke();
  if(land){ctx.beginPath();path(land.land);g=ctx.createLinearGradient(cx-R0,cy-R0,cx+R0,cy+R0);g.addColorStop(0,'#F4EBC8');g.addColorStop(.5,'#C9D79A');g.addColorStop(1,'#7FA36A');ctx.fillStyle=g;ctx.fill();
  if(land.countries.length){if(!visited){visited=new Set();pins.filter(p=>!p.next&&!p.wish).forEach(p=>{const c=land.countries.find(c=>G.geoContains(c.geo,[p.lon,p.lat]));if(c)visited.add(c.id)})}
   land.countries.forEach(c=>{if(visited.has(c.id)){ctx.beginPath();path(c.geo);ctx.fillStyle='rgba(240,96,64,.55)';ctx.fill()}});
   ctx.beginPath();land.countries.forEach(c=>path(c.geo));ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=.6;ctx.stroke()}
  else{ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=.8;ctx.stroke()}}
  // luz: brilho e lado da noite
  g=ctx.createRadialGradient(cx-R0*.45,cy-R0*.5,0,cx-R0*.45,cy-R0*.5,R0*1.1);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.35,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.beginPath();path({type:'Sphere'});ctx.fillStyle=g;ctx.fill();
  g=ctx.createRadialGradient(cx-R0*.3,cy-R0*.3,R0*.5,cx,cy,R0*1.02);g.addColorStop(0,'rgba(5,20,50,0)');g.addColorStop(1,'rgba(5,20,50,.45)');
  ctx.beginPath();path({type:'Sphere'});ctx.fillStyle=g;ctx.fill();
  ctx.beginPath();path({type:'Sphere'});ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;ctx.stroke();
  arcs.forEach(drawArc);
  if(home&&vis(home.lon,home.lat)){const [x,y]=proj([home.lon,home.lat]);ctx.beginPath();ctx.arc(x,y,4.5,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=C.pinIn;ctx.stroke()}
  pins.filter(p=>vis(p.lon,p.lat)).sort((a,b)=>(a===sel)-(b===sel)).forEach(p=>{const [x,y]=proj([p.lon,p.lat]);pin(x,y,p.wish?'wish':p.next?'next':'past',p===sel)})}
 let onScreen=true;if('IntersectionObserver' in window){new IntersectionObserver(e=>{onScreen=e[0].isIntersecting}).observe(cv)}
 function loop(ts){if(!cv.isConnected)return;if(document.hidden||!onScreen){last=0;requestAnimationFrame(loop);return}const dt=Math.min(50,ts-(last||ts));last=ts;phase+=dt/1000;
  if(anim){const k=Math.min(1,(ts-anim.t0)/950),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;rot=[anim.a[0]+anim.d[0]*e,anim.a[1]+anim.d[1]*e];if(k>=1)anim=null}
  else if(!drag&&Math.abs(vel)>.01){rot[0]+=vel*dt;vel*=.94}
  else if(auto&&!drag){rot[0]+=dt*.008}
  if(!reduce||anim||drag)draw();
  requestAnimationFrame(loop)}
 function flyTo(p){sel=p;auto=false;vel=0;const a=[...rot],b=[-p.lon,-Math.max(-60,Math.min(60,p.lat))];const d0=((b[0]-a[0])%360+540)%360-180;
  if(reduce){rot=b;draw();return}anim={t0:performance.now(),a,d:[d0,b[1]-a[1]]}}
 if(opt.interactive!==false){
  cv.style.touchAction='none';cv.tabIndex=0;
  let lx=0,lt=0;
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,r:[...rot],moved:0};lx=e.clientX;lt=performance.now();vel=0;cv.setPointerCapture(e.pointerId);anim=null});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved=Math.max(drag.moved,Math.hypot(dx,dy));const k=90/R0;rot=[drag.r[0]+dx*k,Math.max(-75,Math.min(75,drag.r[1]-dy*k))];const now=performance.now();if(now>lt){vel=(e.clientX-lx)*k/(now-lt);lx=e.clientX;lt=now}auto=false;draw()});
  const end=e=>{const d=drag;drag=null;if(!d)return;if(d.moved>6)return;vel=0;const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
   let best=null,bd=24;pins.filter(p=>vis(p.lon,p.lat)).forEach(p=>{const [px,py]=proj([p.lon,p.lat]);const dd=Math.hypot(px-x,py-15-y);if(dd<bd){bd=dd;best=p}});
   if(best){flyTo(best);opt.onPick&&opt.onPick(best)}};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',()=>{drag=null});
  cv.addEventListener('keydown',e=>{if(!pins.length)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const i=(pins.indexOf(sel)+(e.key==='ArrowRight'?1:pins.length-1))%pins.length;flyTo(pins[i]);opt.onPick&&opt.onPick(pins[i]);e.preventDefault()}});
 }
 getLand(l=>{land=l;visited=null;draw()});
 requestAnimationFrame(loop);
 return {flyTo,redraw:draw}}

/* ================= ROTEAMENTO ================= */
let R={};
function parse(){const h=(location.hash||'#/').slice(1).split('/').filter(Boolean);R={page:['ajustes','mundo','t'].includes(h[0])?h[0]:'home',trip:h[0]==='t'?h[1]:null,tab:h[2]||'hoje',sub:h[3]||''};if(R.page==='t'&&!get(R.trip))R={page:'home'}}
window.addEventListener('hashchange',()=>{closeSheet(true);go(render)});
new MutationObserver(()=>{if(document.querySelector('img[data-full]'))upgradeFull()}).observe(document.getElementById('app'),{childList:true,subtree:true});
window.addEventListener('scroll',()=>$('#nav').classList.toggle('scrolled',scrollY>30),{passive:true});
const nav=(l,mid,r)=>{$('#navL').innerHTML=l||'';$('#navMid').textContent=mid||'';$('#navR').innerHTML=r||''};
const syncBadge=()=>syncOn()?`<span class="syncdot ${syncState==='ok'?'ok':syncState==='busy'?'busy':syncState==='err'?'err':''}"></span>`:'';
const syncBtn=()=>`<a class="circ gearb" href="#/ajustes" aria-label="Ajustes do app e sincronização">${ic('gear')}${syncBadge()}</a>`;
const tripGear=t=>`<a class="circ gearb" href="#/t/${t.id}/mais/viagem" aria-label="Ajustes da viagem">${ic('gear')}${syncBadge()}</a>`;

function render(){
 parse();ensureCards();document.body.classList.remove('has-hero');
 applyTheme();document.documentElement.style.setProperty('--h',R.page==='t'?(get(R.trip).hue||195):THEMES[themeKey()][7]);
 const app=$('#app');const tb=$('#tabbar');
 if(R.page==='ajustes'){tb.classList.add('hidden');app.innerHTML=vSettings();nav(`<a class="navbtn" href="#/">${ic('back')}Viagens</a>`,'Ajustes do app','');}
 else if(R.page==='mundo'){tb.classList.add('hidden');app.innerHTML=vWorld();nav(`<a class="navbtn" href="#/">${ic('back')}Viagens</a>`,'Meu mundo',`<button class="circ solid" data-act="newPast" aria-label="Adicionar viagem feita">${ic('plus')}</button>`)}
 else if(R.page==='t'){const t=get(R.trip);renderTab(t);tabbar(t)}
 else{tb.classList.add('hidden');app.innerHTML=vHome();nav(`<img class="logo" src="${logoSrc()}" alt="Viazza">`,'Viagens',`<span style="display:flex;gap:10px">${syncBtn()}<button class="circ solid" data-act="newTrip" aria-label="Nova viagem">${ic('plus')}</button></span>`)}
 app.firstElementChild&&app.firstElementChild.classList.add('view');
 setSync(syncOn()?(syncState==='off'?'':syncState):'off');
}
const phaseOf=t=>{const td=todayIn(t);return td<t.start?'antes':td>t.end?'depois':'durante'};
const TABOF={hoje:'hoje',malas:'hoje',mais:'hoje',plano:'plano',carteira:'carteira',gastos:'gastos'};
function tabbar(t){
 const tb=$('#tabbar');tb.classList.remove('hidden');
 const pend=all(t.id,'item').filter(i=>i.status==='pend').length,today=all(t.id,'item').filter(i=>i.date===todayIn(t)&&(i.code||i.type==='stay')).length;
 const cur=R.tab==='mais'&&['pagar','info','reservas','cofre'].includes(R.sub)?'carteira':TABOF[R.tab]||'hoje';
 const A=([k,i,n,b])=>`<a href="#/t/${t.id}/${k}" ${cur===k?'aria-current="page"':''}><span class="ti">${ic(i)}</span><span class="tl">${n}</span>${b?`<span class="b">${b}</span>`:''}</a>`;
 tb.innerHTML=A(['hoje','home','Agora'])+A(['plano','route','Roteiro',pend])+`<button class="tplus" data-act="quickSheet" aria-label="Adicionar">${ic('plus')}</button>`+A(['carteira','card','Carteira',phaseOf(t)==='durante'&&today?today:0])+A(['gastos','wallet','Gastos']);
}
/* ações do botão +, na ordem que faz sentido para a fase da viagem */
function quickSheet(t){const ph=phaseOf(t);
 const Q={imp:['importOpen','doc','Importar reserva','PDF, print ou texto'],item:['newItemType','route','No roteiro','Passeio, refeição, transporte'],exp:['newExp','wallet','Gasto','Com conversão de moeda'],
  foto:['go:fotos','cam','Foto','Para as Memórias'],mala:['go:malas','suitcase','Item na mala','Listas e sugestões'],pessoa:['newPerson','people','Viajante','Documentos e contatos'],info:['go:info','info','Informação útil','Endereço, telefone, Wi-Fi']};
 const order={antes:['imp','item','mala','exp','pessoa','info'],durante:['exp','foto','item','imp','info','mala'],depois:['foto','exp','item','imp','info','pessoa']}[ph];
 openSheet('Adicionar',`<div class="qgrid">${order.map(k=>{const [a,i,n,d]=Q[k];return a.startsWith('go:')?`<a class="qa" href="#/t/${t.id}/${a==='go:malas'?'malas':'mais/'+a.slice(3)}">${ic(i)}<b>${n}</b><span>${d}</span></a>`:`<button class="qa" data-act="${a}" data-type="activity">${ic(i)}<b>${n}</b><span>${d}</span></button>`}).join('')}</div>`)}
function renderTab(t){
 const app=$('#app');const back=`<a class="navbtn" href="#/">${ic('back')}Viagens</a>`;
 const plus=a=>`<button class="circ" data-act="${a}" aria-label="Adicionar">${ic('plus')}</button>`;
 const V={hoje:[vToday,''],plano:[vPlan,plus('newItem')],carteira:[vCarteira,plus('importOpen')],malas:[vLists,plus('newList')],gastos:[vSpend,plus('newExp')],mais:[vMore,'']};
 if(R.tab==='mais'&&R.sub){const cat=R.sub.startsWith('cat-')?R.sub.slice(4):'';const S=cat?[x=>vCat(x,cat),`<button class="circ solid" data-act="newItemType" data-type="${esc(cat)}" aria-label="Adicionar">${ic('plus')}</button>`,(CATS.find(c=>c[0]===cat)||[])[1]||'Categoria']:{fotos:[vPhotos,'','Memórias'],pessoas:[vPeople,plus('newPerson'),'Viajantes'],reservas:[vWallet,'','Reservas'],cofre:[vCofre,'','Documentos'],pagar:[vPay,plus('newCard'),'Pagamentos'],info:[vInfo,plus('newInfo'),'Informações'],viagem:[vTripSet,'','Ajustes da viagem']}[R.sub]||[vMore,''];if(cat){app.innerHTML=S[0](t);nav(`<a class="navbtn" href="#/t/${t.id}/hoje">${ic('back')}Agora</a>`,S[2],S[1]);return}
  app.innerHTML=S[0](t);const toW=['pagar','info','reservas','pessoas','cofre'].includes(R.sub);nav(`<a class="navbtn" href="#/t/${t.id}/${toW?'carteira':'hoje'}">${ic('back')}${toW?'Carteira':'Agora'}</a>`,S[2]||'',S[1]);return}
 const v=V[R.tab]||V.hoje;app.innerHTML=v[0](t);const bk=R.tab==='malas'||R.tab==='mais'?`<a class="navbtn" href="#/t/${t.id}/hoje">${ic('back')}Agora</a>`:back;nav(bk,R.tab==='malas'?'Malas':t.name,`<span style="display:flex;gap:8px">${R.tab==='hoje'?tripGear(t):''}${v[1]}</span>`);
 if(R.tab==='plano'){const b=document.querySelector('.seg [aria-pressed=true]');b&&b.scrollIntoView({inline:'center',block:'nearest'})}
}

/* ================= TELA: VIAGENS ================= */
/* ================= TEMAS ================= */
const THEMES={
 marinho:['Marinho','#0A1A5C','#2C4BC4','#ECE7DF','#F8F5EF','#060B22','#0F1838',228],
 patagonia:['Patagônia','#0B4A52','#2A9AA0','#ECE8E1','#F8F6F1','#04191C','#0B2A2E',186],
 terracota:['Terracota','#7E2E17','#D0673E','#F2EBE2','#FBF7F2','#160B07','#2A1710',16],
 safari:['Safari','#3A4420','#8A9A4A','#EFEBDF','#FAF8F1','#10120A','#1F2313',75],
 noite:['Grafite + coral','#16171C','#FF6A4D','#F1EFEC','#FBFAF8','#0B0B0E','#18191F',8],
 lupino:['Lupino','#2E1F66','#8C6BE0','#EEEAF5','#FAF8FD','#0D0A1E','#1B1538',262]};
const themeKey=()=>THEMES[DB.cfg.theme]?DB.cfg.theme:'safari';
function applyTheme(){const x=THEMES[themeKey()],s=document.documentElement.style;
 [['--brand',1],['--brand-2',2],['--bg-l',3],['--card-l',4],['--bg-d',5],['--card-d',6]].forEach(([k,i])=>s.setProperty(k,x[i]));
 const dark=matchMedia('(prefers-color-scheme: dark)').matches;document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=dark?x[5]:x[3])}
const logoSrc=()=>`icons/temas/${themeKey()}.png`;

/* ================= TELA: VIAGENS ================= */
const placeOf=t=>{const p=String(t.dest||t.name||'').split(',');return {city:p[0].trim(),rest:p.slice(1).join(',').trim()}};
const nDays=t=>dayRange(t.start,t.end).length;
const isPast=t=>todayIn(t)>t.end;
const stars=n=>n?`<span class="stars" aria-label="${n} de 5">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>`:'';
function pass(t){const st=tripStatus(t),p=placeOf(t),sc=sceneOf(t),C=all(t.id,'check'),pm=C.length?Math.round(C.filter(c=>c.done).length/C.length*100):null,np=all(t.id,'person').length,nights=Math.max(0,nDays(t)-1);
 return `<div class="pass" style="--h:${+t.hue||195}"><a class="pcover" href="#/t/${t.id}/hoje" aria-label="Abrir a viagem ${esc(t.name)}"></a><div class="pmain"><span class="plab">${esc(t.name)}</span><h3 class="pname${p.city.length>14?' long':''}${p.city.length>20?' xlong':''}">${esc(p.city)}</h3><span class="psub">${esc(p.rest||'')}</span>
 <div class="pfeat one">${ic('cal')}<span><b>${dShort(t.start)} – ${dShort(t.end)}</b><i>${nDays(t)} dias · ${nights} ${nights===1?'noite':'noites'}${np?` · ${np} ${np===1?'viajante':'viajantes'}`:''}</i></span></div>
 <div class="pacts">${(()=>{const td=todayIn(t),near=td>=addDays(t.start,-3)&&td<=t.end;return near&&td>=t.start?`<a href="#/t/${t.id}/plano">${ic('route')}Roteiro de hoje</a><a href="#/t/${t.id}/gastos">${ic('wallet')}Gastos</a><a href="#/t/${t.id}/carteira">${ic('card')}Carteira</a>`:near?`<a href="#/t/${t.id}/carteira">${ic('card')}Carteira</a><a href="#/t/${t.id}/malas">${ic('suitcase')}Malas${pm!=null?` <i>${pm}%</i>`:''}</a><a href="#/t/${t.id}/plano">${ic('route')}Roteiro</a>`:`<a href="#/t/${t.id}/plano">${ic('route')}Roteiro</a><a href="#/t/${t.id}/carteira">${ic('card')}Carteira</a><a href="#/t/${t.id}/malas">${ic('suitcase')}Malas${pm!=null?` <i>${pm}%</i>`:''}</a>`})()}</div></div>
 <div class="pstub">${heroOf(t,1)?`<img class="stubphoto" src="${esc(heroOf(t,1))}"${heroFull(t)} alt="" loading="lazy">`:stubArt(sc)}<span class="pbadge">${st==='Acontecendo'?'<span class="dot"></span>':''}${st}</span></div></div>`}
const upRow=t=>{const p=placeOf(t);return `<a class="row" href="#/t/${t.id}/hoje"><span class="thumb photo">${heroOf(t,1)?`<img src="${esc(heroOf(t,1))}" alt="" loading="lazy">`:`<img src="img/ilha-${sceneOf(t)}-p.webp" alt="" loading="lazy">`}</span><span class="txt"><span class="tt">${flag(t.cc)?flag(t.cc)+' ':''}${esc(t.name)}</span><span class="dd">${esc(p.city)} · ${dShort(t.start)} – ${dShort(t.end)}</span></span><span class="status s-est">${esc(tripStatus(t))}</span></a>`};
function worldStats(){const P=trips().filter(isPast);const cs=new Set(P.map(t=>t.cc||t.country||placeOf(t).rest).filter(Boolean));const cities=new Set(P.map(t=>placeOf(t).city.toLowerCase()));
 return {trips:P.length,countries:cs.size,cities:cities.size,days:P.reduce((s,t)=>s+nDays(t),0)}}
const pinsOf=()=>[...trips().filter(t=>t.lat!=null).map(t=>({id:t.id,lat:t.lat,lon:t.lon,next:!isPast(t),t})),...wishes().filter(w=>w.lat!=null).map(w=>({id:w.id,lat:w.lat,lon:w.lon,wish:1,w}))];
function vWelcome(){
 return `<div class="welcome"><img class="dio" src="img/ilha-lagos.webp" alt="" width="1080" height="750"><h1>Bem-vindo ao Viazza</h1><p>Roteiro, reservas, malas, gastos e o melhor cartão para pagar. Tudo da viagem da família em um só lugar.</p>
 <div class="group form"><label><span>Seu nome</span><input id="welName" placeholder="Como você se chama?" maxlength="30" autocomplete="given-name"></label></div>
 <button class="pbtn" data-act="welcomeGo">${ic('plus')}Planejar a primeira viagem</button>
 <div class="group" style="margin-top:14px"><label class="row" style="cursor:pointer"><span class="tile">${ic('doc')}</span><span class="txt"><span class="tt">Tenho um arquivo de viagem</span><span class="dd">Importar .viazza.json</span></span><input type="file" accept=".json,.txt,application/json,text/plain" data-act="import" class="fileover" aria-label="Importar arquivo de viagem"></label>
 <a class="row" href="#/ajustes"><span class="tile t-moss">${ic('cloud')}</span><span class="txt"><span class="tt">Minha família já usa o Viazza</span><span class="dd">Ligar a sincronização com a planilha</span></span><span class="chev">${ic('chev')}</span></a></div></div>`}
function vHome(){
 const T=trips();if(!T.length&&!DB.cfg.name&&!DB.ui.welcomed)return vWelcome();const nm=(DB.cfg.name||'').split(' ')[0];
 const up=T.filter(t=>!isPast(t)),past=T.filter(isPast).sort((a,b)=>b.start.localeCompare(a.start)),w=worldStats();
 setTimeout(()=>T.forEach(x=>ensureHero(x)),400);
 setTimeout(locateWishes,600);
 setTimeout(()=>{geocodeAll();mountGlobe($('#miniGlobe'),pinsOf(),{max:132,interactive:false,label:'Globo com os lugares visitados'})},0);
 const now=up.find(t=>tripStatus(t)==='Acontecendo'),next=now||up[0],more=up.filter(t=>t!==next),cityN=next?placeOf(next).city:'';
 const head=now?`Boa viagem em ${cityN}`:next?`${cityN} ${tripStatus(next).replace(/^Em /,'em ').replace(/^Amanhã$/,'amanhã')}`:T.length?'Que tal planejar a próxima?':'Vamos planejar a primeira viagem?';
 return `<div><div class="hello"><div><p class="hi">Olá${nm?', '+esc(nm):''}</p><h1>${esc(head)}</h1></div></div>
 ${(()=>{const o=onThisDay();if(!o)return '';const yrs=new Date().getFullYear()-+o.start.slice(0,4);const c=coverOf(o);return `<button class="showcard otd" data-act="slideshowTrip" data-id="${o.id}" style="background-image:url('${safeImg(c.thumb)}')"><span class="shade"></span><span class="in"><span class="plab">${yrs===1?'Há um ano':`Há ${yrs} anos`}</span><b>${esc(placeOf(o).city)}</b><span>${esc(o.name)} · toque para relembrar</span></span><span class="play" aria-hidden="true">${PLAY}</span></button>`})()}
 ${next?`<h2 class="h2">${now?'Acontecendo agora':'Próxima viagem'}</h2><div class="passes">${pass(next)}</div>`:`<div class="empty"><b>${T.length?'Nenhuma viagem marcada':'Nenhuma viagem ainda'}</b>Cada viagem tem roteiro, reservas, malas e gastos próprios.</div>`}
 ${more.length?`<h2 class="h2">Também planejadas</h2><div class="group">${more.map(upRow).join('')}</div>`:''}
 <button class="newtrip" data-act="newTrip"><span class="ni">${ic('plus')}</span><span class="txt"><b>${next?'Planejar outra viagem':'Planejar uma viagem'}</b><span>Destino, datas e quem vai. Dá para ter várias viagens ao mesmo tempo.</span></span></button>
 <a class="worldcard" href="#/mundo"><div id="miniGlobe" class="mglobe"></div><div class="wtxt"><span class="plab">Meu mundo</span><b>${w.trips?`${w.countries} ${w.countries===1?'país':'países'} · ${w.cities} ${w.cities===1?'cidade':'cidades'}`:'Seu mapa de viagens'}</b><span>${w.trips?`${w.days} dias viajando${wishes().length?` · ${wishes().length} ${wishes().length===1?'lugar':'lugares'} para conhecer`:''}`:'Marque os lugares visitados e os que quer conhecer'}</span><span class="go">Abrir o globo ${ic('chev')}</span></div></a>
 ${past.length?`<h2 class="h2">Já feitas<a class="act" href="#/mundo">Ver todas</a></h2><div class="group">${past.slice(0,3).map(histRow).join('')}</div>`:''}
 <a class="foot" href="#/ajustes">${syncOn()?syncBadge():''}<span class="synclabel">${esc(syncLabel())}</span></a></div>`;
}
const histRow=t=>{const p=placeOf(t);return `<a class="row" href="#/t/${t.id}/hoje" style="--h:${+t.hue||195}">${(()=>{const c=coverOf(t),hs=heroOf(t,1);return c?`<span class="thumb photo">${thumbImg(c)}</span>`:hs?`<span class="thumb photo"><img src="${esc(hs)}" alt="" loading="lazy"></span>`:`<span class="thumb"><img src="img/ilha-${sceneOf(t)}-p.webp" alt="" loading="lazy"></span>`})()}<span class="txt"><span class="tt">${flag(t.cc)?flag(t.cc)+' ':''}${esc(t.name)}</span><span class="dd">${esc(p.city)}${p.rest?', '+esc(p.rest):''} · ${MES[dObj(t.start).getUTCMonth()]} ${dObj(t.start).getUTCFullYear()} · ${nDays(t)} dias</span>${stars(t.rating)}</span><span class="chev">${ic('chev')}</span></a>`};

/* ================= TELA: MEU MUNDO ================= */
function vWorld(){setTimeout(locateWishes,500);
 const T=trips(),past=T.filter(isPast).sort((a,b)=>b.start.localeCompare(a.start)),w=worldStats();
 const miss=T.filter(t=>t.lat==null).length;
 const years=[...new Set(past.map(t=>t.start.slice(0,4)))];
 setTimeout(()=>{geocodeAll();const ps=pinsOf();const first=ps.find(p=>!p.next)||ps[0];
  const gl=mountGlobe($('#bigGlobe'),ps,{max:420,rotate:first?[-first.lon,-Math.max(-60,Math.min(60,first.lat))]:[50,-15],onPick:p=>p.wish?(()=>{const el=$('#pick');if(el){el.innerHTML=`<div class="row"><span class="tile t-rose">${ic('heart')}</span><span class="txt"><span class="tt">${flag(p.w.cc)} ${esc(p.w.name)}</span><span class="dd">Quero conhecer</span></span></div>`;el.classList.add('on')}})():pickCard(p.t)});
  window._globe=gl},0);
 return `<div><h1 class="ltitle">Meu mundo</h1><p class="lsub">Arraste o globo e toque em um pin para ver a viagem.</p>
 <div class="globecard"><div id="bigGlobe" class="bglobe"></div><div class="legend"><span><i style="background:#E0313F"></i>Visitados</span><span><i style="background:#FF9A1F"></i>Próximas</span><span><i style="background:#7C3AED"></i>Quero conhecer</span></div><div id="pick" class="pick" aria-live="polite"></div></div>
 ${!(DB.cfg.home&&DB.cfg.home.lat!=null)&&T.length?`<a class="tipbar" href="#/ajustes">${ic('route')}<span>Informe sua cidade de origem em Ajustes para ver as rotas das viagens no globo.</span>${ic('chev')}</a>`:''}
 ${miss?`<p class="note">${miss} ${miss===1?'viagem ainda não aparece':'viagens ainda não aparecem'} no globo: o lugar é localizado pela internet a partir do destino.</p>`:''}
 <div class="stats"><a>${ic('route')}<b>${w.trips}</b>Viagens</a><a>${ic('flag')}<b>${w.countries}</b>Países</a><a>${ic('pin')}<b>${w.cities}</b>Cidades</a><a>${ic('cal')}<b>${w.days}</b>Dias</a></div>
 ${(()=>{const F=[...new Set(trips().filter(isPast).map(t=>t.cc).filter(Boolean))];return F.length?`<div class="flags" aria-label="Países visitados">${F.map(c=>`<span title="${esc(c)}">${flag(c)}</span>`).join('')}</div>`:''})()}
 <h2 class="h2">Quero conhecer<button class="act" data-act="newWish">Adicionar</button></h2>
 <div class="group">${wishes().length?wishes().map(w=>`<div class="row"><span class="tile t-rose">${ic('heart')}</span><span class="txt"><span class="tt">${flag(w.cc)?flag(w.cc)+' ':''}${esc(w.name)}</span><span class="dd">${w.lat!=null?esc(w.country||''):'Será localizado com internet'}</span></span><button class="mini-del" data-act="delWish" data-id="${w.id}" aria-label="Remover ${esc(w.name)}">${ic('trash')}</button></div>`).join(''):'<div class="row"><span class="txt"><span class="dd">Guarde os lugares dos sonhos. Eles aparecem no globo com um coração.</span></span></div>'}</div>
 <h2 class="h2">Histórico<button class="act" data-act="newPast">Adicionar</button></h2>
 ${past.length?years.map(y=>`<div class="group"><div class="ghead"><span class="t">${y}</span></div>${past.filter(t=>t.start.startsWith(y)).map(histRow).join('')}</div>`).join(''):`<div class="empty"><b>Nenhuma viagem feita ainda</b>Adicione as viagens que vocês já fizeram para preencher o globo.</div>`}
 <button class="pbtn ghost" data-act="newPast">${ic('plus')}Adicionar viagem que já fiz</button></div>`}
function pickCard(t){const el=$('#pick');if(!el)return;const p=placeOf(t);
 el.innerHTML=`<a class="row" href="#/t/${t.id}/hoje" style="--h:${+t.hue||195}">${(()=>{const c=coverOf(t),hs=heroOf(t,1);return c?`<span class="thumb photo">${thumbImg(c)}</span>`:hs?`<span class="thumb photo"><img src="${esc(hs)}" alt=""></span>`:`<span class="thumb"><img src="img/ilha-${sceneOf(t)}-p.webp" alt=""></span>`})()}<span class="txt"><span class="tt">${esc(t.name)}</span><span class="dd">${esc(p.city)}${t.country?', '+esc(t.country):''} · ${dShort(t.start)}/${dObj(t.start).getUTCFullYear()} · ${nDays(t)} dias</span>${stars(t.rating)}${t.memo?`<span class="dd memo">“${esc(t.memo)}”</span>`:''}</span><span class="chev">${ic('chev')}</span></a>`;el.classList.add('on')}

/* ================= VIAJANTES ================= */
function vPeople(t){const P=all(t.id,'person').sort((a,b)=>(a.order||0)-(b.order||0));
 return `<div><h1 class="ltitle">Viajantes</h1><p class="lsub">Quem vai e qual documento cada um leva. Não guarde números de documentos aqui.</p>
 <div class="group">${P.map(x=>{const warn=x.valid&&x.valid<t.end;return `<button class="row" data-act="openPerson" data-id="${x.id}"><span class="avatar" style="--h:${(hash(x.name)%360)}">${esc((x.name||'?').trim()[0]||'?').toUpperCase()}</span><span class="txt"><span class="tt">${esc(x.name)}</span><span class="dd">${esc(x.doc||'Documento não definido')}${x.valid?' · válido até '+dShort(x.valid)+'/'+x.valid.slice(0,4):''}${x.note?' · '+esc(x.note):''}</span></span>${warn?'<span class="status s-pend">Vence antes</span>':x.valid?'<span class="status s-ok">OK</span>':''}</button>`}).join('')||`<div class="row"><span class="txt"><span class="dd">Ninguém ainda. Toque em + para adicionar.</span></span></div>`}</div>
 <p class="note">Menores de 18 anos viajando ao exterior precisam de RG emitido há menos de 10 anos ou passaporte. Certidão de nascimento não vale para sair do Brasil.</p></div>`}
function sheetPerson(t,x){x=x||{name:'',doc:'RG',valid:'',note:''};
 openSheet(x.id?'Editar viajante':'Novo viajante',`<div class="group form">${F('Nome','name',x.name,{req:1,ph:'Yasmin'})}${F('Documento','doc',x.doc,{sel:[['RG','RG'],['Passaporte','Passaporte'],['CNH','CNH'],['Outro','Outro']]})}${F('Válido até','valid',x.valid,{type:'date'})}${F('Observação','note',x.note,{ph:'Assento na janela, cadeirinha…'})}</div>${x.id?`<button class="pbtn danger" data-act="delPerson" data-id="${x.id}">${ic('trash')}Remover</button>`:''}`,
 ()=>{if(!fv('name')){toast('Informe o nome',false);return false}put({...x,coll:'person',trip:t.id,name:fv('name'),doc:fv('doc'),valid:fv('valid'),note:fv('note'),order:x.order??all(t.id,'person').length});toast('Viajante salvo')})}

/* ================= RESERVAS (carteira) ================= */
function vWallet(t){const its=sortedItems(t).filter(i=>i.code||i.type==='stay');
 return `<div><h1 class="ltitle">Reservas</h1><p class="lsub">Toque no código para copiar. Mostre na hora do check-in.</p>
 ${its.length?`<div class="wallet">${its.map(i=>`<div class="wpass" style="--h:${+t.hue||195}"><div class="wtop">${tile(i.type)}<span class="txt"><span class="k">${TYPES[i.type]?.n||'Reserva'} · ${dLabel(i.date)}${i.time?' · '+esc(i.time):''}</span><span class="tt">${esc(i.title)}</span></span></div>
 <div class="wbot">${i.code?`<button class="wcode" data-act="copy" data-v="${esc(i.code)}" aria-label="Copiar código ${esc(i.code)}"><span>Código</span><b>${esc(i.code)}</b></button>`:'<span class="dd">Sem código cadastrado</span>'}${i.status==='pend'?'<span class="status s-pend">Pendente</span>':i.status==='ok'?'<span class="status s-ok">Confirmado</span>':''}<button class="chip" data-act="openItem" data-id="${i.id}">${ic('info')}Detalhes</button></div></div>`).join('')}</div>`:`<div class="empty"><b>Nenhuma reserva</b>Itens de voo, hospedagem, carro ou com código aparecem aqui.</div>`}</div>`}

/* ================= CONVERSOR ================= */
function converter(t){const cur=DB.ui['cv:'+t.id]||t.loc||'USD';const v=DB.ui['cvv:'+t.id]||'';
 return `<div class="conv"><div class="cvin"><div class="cvcur" role="group" aria-label="Moeda">${[...new Set([t.loc,'USD','BRL'])].map(c=>`<button type="button" data-act="cvCur" data-c="${esc(c)}" aria-pressed="${c===cur}">${esc(c)}</button>`).join('')}</div><input id="cvv" inputmode="decimal" data-act="cvv" placeholder="0" value="${esc(v)}" aria-label="Valor em ${esc(cur)}"></div><div id="cvout" class="cvout">${convOut(t)}</div></div>`}
function convOut(t){const cur=DB.ui['cv:'+t.id]||t.loc||'USD';const v=num(DB.ui['cvv:'+t.id]||'');if(!isFinite(v)||v<=0)return `<span>Digite um valor para converter pelas cotações da viagem.</span>`;
 const brl=toBRL(t,{v,cur}),f=(x,c)=>`<b>${esc(c)} ${x.toLocaleString('pt-BR',{maximumFractionDigits:x<100?2:0})}</b>`;
 return [cur!=='BRL'?f(brl,'R$'):'',cur!=='USD'?f(brl/(t.rUsd||5.8),'US$'):'',cur!==t.loc&&t.loc!=='BRL'&&t.loc!=='USD'?f(brl*(t.rLoc||1),t.loc):''].filter(Boolean).join('')}

/* ================= CALENDÁRIO (.ics) ================= */
function download(text,type,name){const blob=new Blob([text],{type});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800)}

/* ================= TELA: AGORA ================= */
function sortedItems(t){return all(t.id,'item').filter(i=>i.date).sort((a,b)=>(a.date+(a.time||'00:00')).localeCompare(b.date+(b.time||'00:00')))}
function ring(p){const r=18,c=2*Math.PI*r;return `<svg class="ring" viewBox="0 0 46 46"><circle class="bgc" cx="23" cy="23" r="${r}"/><circle class="fg" cx="23" cy="23" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-Math.max(0,Math.min(1,p)))}"/></svg>`}
/* ---------- clima (Open-Meteo, sem chave) ---------- */
const WX=c=>c===0?['sun','Céu limpo']:c<=2?['cloudsun','Poucas nuvens']:c<=48?['cloudy','Nublado']:c<=67||(c>=80&&c<=82)?['rain','Chuva']:c<=86?['snow','Neve']:['rain','Tempestade'];
async function loadWx(t){
 DB.ui.wx=DB.ui.wx||{};const w=DB.ui.wx[t.id];if(w&&w.v===2&&Date.now()-w.ts<3*3600e3&&w.q===t.dest)return;if(loadWx.busy)return;loadWx.busy=1;
 try{const g=await geocode(t);if(g.lat==null)throw 0;const lat=g.lat,lon=g.lon;
  const f=await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max&timezone=auto&forecast_days=16`)).json();
  DB.ui.wx[t.id]={ts:Date.now(),q:t.dest,lat,lon,t:Math.round(f.current.temperature_2m),c:f.current.weather_code,v:2,days:f.daily.time.map((d,i)=>[d,f.daily.weather_code[i],Math.round(f.daily.temperature_2m_max[i]),Math.round(f.daily.temperature_2m_min[i]),f.daily.precipitation_probability_max?f.daily.precipitation_probability_max[i]:0,f.daily.uv_index_max?f.daily.uv_index_max[i]:0])};save();
  if(R.page==='t'&&R.trip===t.id&&(R.tab==='hoje'||R.tab==='plano')&&!sheetOpen())render();
 }catch(e){}loadWx.busy=0}
function wxCard(t){const w=(DB.ui.wx||{})[t.id];if(!w)return '';const [i,l]=WX(w.c);
 return `<div class="wx"><div class="now">${ic(i)}<b>${w.t}°</b><span>${l}</span></div><div class="days">${w.days.slice(0,5).map(d=>`<div>${WD[dObj(d[0]).getUTCDay()]}${ic(WX(d[1])[0])}<b>${d[2]}°</b></div>`).join('')}</div><div class="where">Agora em ${esc(placeOf(t).city)}</div></div>`}
function vToday(t){
 loadWx(t);
 const its=sortedItems(t),now=new Date();let ci=-1;its.forEach((x,j)=>{if(at(t,x.date,x.time)<=now)ci=j});
 const first=its[0],start=first?at(t,first.date,first.time):at(t,t.start,'00:00'),last=its[its.length-1],end=last?at(t,last.date,last.time):at(t,t.end,'23:59');
 let fl='';
 if(now<start){const tot=Math.max(1,30*864e5);fl=`<div class="float tr"><div class="frow">${ring(1-(start-now)/tot)}<div><div class="k">Faltam</div><b>${dur(start-now)}</b></div></div></div>${first?`<div class="float bl"><div class="k">Primeiro passo</div><b>${esc(first.title)}</b><span>${dLabel(first.date)}${first.time?' · '+esc(first.time):''}</span></div>`:''}`}
 else if(now>end){fl=`<div class="float bl"><div class="k">Viagem concluída ${stars(t.rating)}</div>${t.memo?`<span class="memo">“${esc(t.memo)}”</span>`:`<b>Como foi?</b><span>${t.rating?'Guarde uma lembrança desta viagem.':'Dê uma nota e guarde uma lembrança.'}</span><div class="acts"><button class="gbtn" data-act="editTrip">${ic('edit')}Avaliar</button></div>`}</div>`}
 else{const c=its[ci],n=its[ci+1],p=n?(now-at(t,c.date,c.time))/(at(t,n.date,n.time)-at(t,c.date,c.time)):1;
  fl=`${n?`<div class="float tr"><div class="frow">${ring(p)}<div><div class="k">Próximo em</div><b>${dur(at(t,n.date,n.time)-now)}</b><span>${esc(n.title)}</span></div></div></div>`:''}<div class="float bl"><div class="k">Agora · desde ${esc(c.time||'')}</div><b>${esc(c.title)}</b>${c.place?`<span>${esc(c.place)}</span>`:''}<div class="acts">${safeUrl(c.map)?`<a class="gbtn" href="${esc(safeUrl(c.map))}">${ic('map')}Mapa</a>`:''}<button class="gbtn" data-act="openItem" data-id="${c.id}">${ic('info')}Detalhes</button></div></div>`}
 const pend=its.filter(i=>i.status==='pend');
 const checks=all(t.id,'check'),done=checks.filter(c=>c.done).length;
 const spent=all(t.id,'exp').reduce((s,e)=>s+toBRL(t,e),0);
 const next=its.filter(i=>at(t,i.date,i.time)>now).slice(0,4);const p=placeOf(t);
 ensureHero(t);const hero=heroOf(t),sea=seasonOf(t);document.body.classList.toggle('has-hero',!!hero);
 const LM=landmarks(t),curU=(t.hero||{}).u,st=tripStatus(t),np=all(t.id,'person').length;
 const OFF=[0,7,22,40,62],mid=(LM.length-1)/2;
 return `<div>${hero?`<div class="hero2"><div class="hphoto"><img class="heroimg" src="${esc(hero)}"${heroFull(t)} alt="Foto de ${esc((t.hero||{}).name||p.city)}" decoding="async" fetchpriority="high"><div class="hshade"></div>
 <div class="hchips">${(t.hero||{}).name&&!(t.hero||{}).mem?`<span class="gchip">${ic('pin')}${esc(t.hero.name)}</span>`:''}<span class="gchip strong">${esc(st)}</span></div>
 <div class="hacts"><button class="gbtn" data-act="heroInfo" aria-label="Sobre a foto">${ic('info')}</button><button class="gbtn" data-act="pickHero" aria-label="Trocar a foto da viagem">${ic('cam')}</button></div></div>
 <div class="hsheet">${LM.length>1?`<div class="lmrow" role="list" aria-label="Lugares de ${esc(p.city)}">${LM.map((c,k)=>`<button role="listitem" class="lm${c.u===curU?' on':''}" style="--y:${OFF[Math.min(4,Math.round(Math.abs(k-mid)))]}px" data-act="setHero" data-i="${c.i}" aria-label="${esc(c.name||'Foto')}" aria-pressed="${c.u===curU}"><img src="${esc(heroSized(c.u,250))}" alt="" loading="lazy"></button>`).join('')}</div>`:''}
 <div class="htitle"><span class="hloc">${flag(t.cc)?`<span class="fl">${flag(t.cc)}</span>`:ic('pin')}${esc(p.city)}${p.rest?', '+esc(p.rest):''}</span><h1 class="${p.city.length>12?'long':''}">${esc(t.name&&t.name.length<26?t.name:p.city)}</h1>
 <div class="hmeta">${sea?`<span>${SEASON_N[sea]}</span>`:''}<span>${nDays(t)} dias</span><span>${dShort(t.start)} – ${dShort(t.end)}</span>${np?`<span>${np} ${np===1?'viajante':'viajantes'}</span>`:''}</div></div></div></div>`
 :`<div class="thead"><span class="plab">Sua viagem</span><h1 class="${p.city.length>12?'long':''}">${esc(p.city)}</h1><div class="loc">${ic('pin')}${esc(p.rest?p.rest+' · ':'')}${dShort(t.start)} – ${dShort(t.end)}</div></div>`}
 ${wxCard(t)}
 ${hero?`<div class="dcard nodio">${fl}</div>`:`<div class="dcard">${diorama(sceneOf(t))}${fl}</div>`}
 ${nudges(t)}
 <div class="stats"><a href="#/t/${t.id}/plano">${ic('bolt')}<b style="color:${pend.length?'#B66D10':'var(--moss)'}">${pend.length}</b>Pendências</a><a href="#/t/${t.id}/malas">${ic('suitcase')}<b>${checks.length?Math.round(done/checks.length*100):0}%</b>Malas</a><a href="#/t/${t.id}/gastos">${ic('wallet')}<b>${brl0(spent)}</b>Gasto</a><a href="#/t/${t.id}/mais/pagar">${ic('card')}<b>${cards().length?esc((bestCard(t).name||'—').split(' ')[0]):'Definir'}</b>Cartão</a></div>
 ${(()=>{const ph=phaseOf(t),QK={imp:`<button data-act="importOpen">${ic('doc')}<span>Importar reserva</span></button>`,exp:`<button data-act="newExp">${ic('wallet')}<span>Lançar gasto</span></button>`,cart:`<a href="#/t/${t.id}/carteira">${ic('card')}<span>Carteira</span></a>`,
  hoje:`<a href="#/t/${t.id}/plano">${ic('route')}<span>Roteiro de hoje</span></a>`,foto:`<a href="#/t/${t.id}/mais/fotos">${ic('cam')}<span>Tirar foto</span></a>`,mala:`<a href="#/t/${t.id}/malas">${ic('suitcase')}<span>Malas</span></a>`,
  rel:photosOf(t).length?`<button data-act="slideshow">${ic('play')}<span>Relembrar</span></button>`:`<a href="#/t/${t.id}/mais/fotos">${ic('cam')}<span>Memórias</span></a>`,aval:`<button data-act="editTrip">${ic('star')}<span>Avaliar</span></button>`,gas:`<a href="#/t/${t.id}/gastos">${ic('wallet')}<span>Quanto gastamos</span></a>`};
  return `<div class="quick" role="group" aria-label="Atalhos">${{antes:['imp','mala','cart','exp'],durante:['exp','foto','hoje','cart'],depois:['rel','aval','gas','foto']}[ph].map(k=>QK[k]).join('')}</div>`})()}
 <h2 class="h2">Categorias</h2>${catGrid(t)}
 <h2 class="h2">Organizar</h2><div class="catgrid org">${[[`#/t/${t.id}/malas`,'suitcase','Malas',checks.length?Math.round(done/checks.length*100)+'%':''],[`#/t/${t.id}/mais/fotos`,'cam','Memórias',photosOf(t).length||''],[`#/t/${t.id}/mais/pessoas`,'people','Viajantes',all(t.id,'person').length||''],[`#/t/${t.id}/mais/viagem`,'gear','Ajustes','']].map(([h,i,n,b])=>`<a href="${h}" class="cat"><span class="ci">${ic(i)}${b!==''?`<i>${b}</i>`:''}</span><span>${n}</span></a>`).join('')}</div>
 ${memoryCard(t)}
 ${pend.length?`<h2 class="h2">Resolver antes</h2><div class="group">${pend.map(rowItem(t)).join('')}</div>`:''}
 <h2 class="h2">A seguir<a class="act" href="#/t/${t.id}/plano">Ver plano</a></h2><div class="group">${next.length?next.map(i=>`<button class="row" data-act="openItem" data-id="${i.id}">${tile(i.type,1)}<span class="txt"><span class="tt">${esc(i.title)}</span><span class="dd">${dLabel(i.date)}${i.time?' · '+esc(i.time):''}${i.place?' · '+esc(i.place):''}</span></span><span class="chev">${ic('chev')}</span></button>`).join(''):`<div class="row"><span class="txt"><span class="dd">Nada agendado. Adicione itens na aba Plano.</span></span></div>`}</div></div>`;
}

/* ================= TELA: PLANO ================= */
const rowItem=t=>i=>`<button class="row" data-act="openItem" data-id="${i.id}">${tile(i.type)}<span class="txt"><span class="tt">${esc(i.title)}</span><span class="dd">${dShort(i.date)} ${esc(i.time||'')}${i.place?' · '+esc(i.place):''}</span></span><span class="status s-pend">Pendente</span></button>`;
function vPlan(t){
 loadWx(t);
 const days=dayRange(t.start,t.end);const its=sortedItems(t);
 its.forEach(i=>{if(!days.includes(i.date))days.push(i.date)});days.sort();
 const td=todayIn(t);let sel=DB.ui['day:'+t.id];if(!days.includes(sel))sel=days.includes(td)?td:days[0];DB.ui['day:'+t.id]=sel;
 const now=new Date();let ci=-1;its.forEach((x,j)=>{if(at(t,x.date,x.time)<=now)ci=j});const cur=its[ci];
 const segs=days.map(d=>{const o=dObj(d),dn=density(dayLoad(its.filter(i=>i.date===d))),w=dayWx(t,d);return `<button type="button" data-act="day" data-d="${d}" aria-pressed="${d===sel}" aria-label="${dLabel(d)}, dia ${dn[1]}${w?`, máxima ${w.tmax} graus`:''}" class="${d===td?'today':''} dn-${dn[0]}"><span>${WD[o.getUTCDay()]}</span><b>${o.getUTCDate()}</b><i class="sw">${w?`${ic(WX(w.code)[0])}${w.tmax}°`:''}</i></button>`}).join('');
 const g=all(t.id,'day').find(x=>x.date===sel);
 const guide=g?`<div class="dayguide"><h3>${esc(g.title)}</h3>${g.drive?`<div class="dd">${esc(g.drive)}</div>`:''}${(g.blocks||[]).length?`<div class="blocks">${g.blocks.map(b=>`<div><b>${esc(b[0])}</b><span>${esc(b[1])}</span></div>`).join('')}</div>`:''}<div class="tips">${g.tips?`<div class="tipc"><span class="tile t-lup">${ic('kid')}</span><div><b>Com as crianças</b>${esc(g.tips)}</div></div>`:''}${g.rain?`<div class="tipc"><span class="tile t-lake">${ic('rain')}</span><div><b>Se chover</b>${esc(g.rain)}</div></div>`:''}${g.cost?`<div class="tipc"><span class="tile t-sun">${ic('wallet')}</span><div><b>Custo estimado</b>${esc(g.cost)}</div></div>`:''}</div></div>`:'';
 const list=its.filter(i=>i.date===sel),w=dayWx(t,sel);
 const dw=list.length?ViazzaRules.wear(w,list.map(i=>i.title+' '+(i.place||'')).join(' '),{season:seasonOf(t),...peopleFlags(t)}):null;
 const pv=DB.ui['pv:'+t.id]||'list',AL={};intel(t).forEach(a=>{if(a.lvl!=='info'&&a.kind!=='pendente')a.ids.forEach(id=>{AL[id]=AL[id]||a})});
 if(pv==='map')setTimeout(()=>mountPlanMap(t),0);else if(MAP){MAP.destroy();MAP=null}
 const row=i=>{const past=itemPast(t,i),wr=i.type==='activity'&&!i.done?wearFor(t,i):null,al=AL[i.id];
  return `<div class="row tli ${i.done?'done':''} ${past?'due':''} ${cur&&cur.id===i.id?'cur':''} ${i.crit?'crit':''}" data-id="${i.id}" data-time="${esc(i.time||'')}" data-date="${i.date}"><span class="time">${esc(i.time||'—')}</span>${tile(i.type)}<button class="txt" data-act="openItem" data-id="${i.id}" style="all:unset;flex:1;min-width:0;display:grid;gap:2px;cursor:pointer"><span class="tt">${esc(i.title)}${i.code?`<span class="code">${esc(i.code)}</span>`:''}</span>${i.place?`<span class="dd">${esc(i.place)}</span>`:''}${al?`<span class="dd warnl ${al.lvl}">${ic('bolt')}${esc(al.tt)}</span>`:''}${past?'<span class="dd duet">Já passou · foi realizado?</span>':''}${wr&&(wr.leve.length||wr.vista.length)?`<span class="dd wearl">${ic('suitcase')}${esc([...wr.vista.slice(0,1),...wr.leve.slice(0,2)].join(' · '))}</span>`:''}${i.status==='pend'?'<span><span class="status s-pend">A confirmar</span></span>':i.status==='sug'?'<span><span class="status s-sug">Sugestão</span></span>':''}</button><button class="chip ${i.done?'on':''}" data-act="toggleDone" data-id="${i.id}" aria-label="${i.done?'Desmarcar realizado':'Marcar como realizado'}">${ic('check')}</button></div>`};
 return `<div><h1 class="ltitle">Roteiro</h1><div class="seg" role="group" aria-label="Dias">${segs}</div>
 <div class="dayhead"><h2>${esc(dLabel(sel))}</h2>${wxLine(t,sel)}${dw&&(dw.vista.length||dw.leve.length)?`<div class="dwear"><b>Para o dia</b>${esc([...dw.vista.slice(0,2),...dw.leve.slice(0,3)].join(' · '))}</div>`:''}</div>${guide}
 <div class="viewtog" role="group" aria-label="Ver como"><button data-act="pview" data-v="list" aria-pressed="${pv!=='map'}">${ic('route')}Lista</button><button data-act="pview" data-v="map" aria-pressed="${pv==='map'}">${ic('map')}Mapa</button></div>
 <form class="qadd" data-act="quickAdd"><span>${ic('plus')}</span><input name="q" placeholder="Rápido: jantar na Cervejaria 20h ARS 30000" autocomplete="off" enterkeyhint="done" aria-label="Adicionar item rápido em ${esc(dLabel(sel))}"><button aria-label="Adicionar">${ic('check')}</button></form>
 ${pv==='map'?planMapHtml(t,sel,list):`<div class="tl"><div class="group">${list.length?list.map(row).join(''):`<div class="row"><span class="txt"><span class="dd">Nada neste dia. Use a linha acima ou o + para adicionar.</span></span></div>`}</div></div>
 ${list.length?`<p class="tlhint">Toque num item para ver detalhes. Segure e arraste para mudar o horário; solte sobre outro dia, no topo, ou leve até a borda da tela para trocar de dia.</p>`:''}`}
 <button class="pbtn ghost" data-act="newItem">${ic('plus')}Adicionar ao ${dShort(sel)}</button>${g?'':`<button class="pbtn ghost" data-act="newDay" style="margin-top:8px">${ic('edit')}Escrever guia do dia</button>`}</div>`;
}

/* ================= TELA: MALAS ================= */
function vLists(t){
 const L=all(t.id,'list').sort((a,b)=>(a.order||0)-(b.order||0));const C=all(t.id,'check');
 const edit=DB.ui.editLists;
 return `<div><h1 class="ltitle">Malas e listas</h1><p class="lsub" style="display:flex;justify-content:space-between"><span>${C.filter(c=>c.done).length} de ${C.length} itens prontos</span><button class="h2 act" style="all:unset;color:var(--lake-2);cursor:pointer;font-weight:600" data-act="editLists">${edit?'OK':'Editar'}</button></p>
 ${L.map(l=>{const it=C.filter(c=>c.list===l.id).sort((a,b)=>(a.order||0)-(b.order||0)),n=it.filter(c=>c.done).length;
 return `<div class="group"><div class="ghead"><span class="t">${esc(l.title)}</span>${edit?`<button class="mini-del" data-act="delList" data-id="${l.id}" aria-label="Apagar lista">${ic('trash')}</button>`:`<span class="status ${it.length&&n===it.length?'s-ok':'s-pend'}">${n}/${it.length}</span>`}</div><div style="padding:0 16px 6px"><div class="bar"><i style="width:${it.length?n/it.length*100:0}%"></i></div></div>
 ${it.map(c=>`<label class="row lrow ${c.done?'x':''}"><input class="ck" type="checkbox" data-act="check" data-id="${c.id}" ${c.done?'checked':''}><span class="txt"><span class="tt" style="font-weight:400">${esc(c.text)}</span>${c.by&&c.done?`<span class="dd">por ${esc(c.by)}</span>`:''}</span>${edit?`<button class="mini-del" data-act="delCheck" data-id="${c.id}" aria-label="Apagar item">${ic('trash')}</button>`:''}</label>`).join('')}
 <form class="row" data-act="addCheck" data-list="${l.id}"><span style="width:24px;display:grid;place-items:center;color:var(--lake-2)">${ic('plus')}</span><input name="t" placeholder="Novo item" aria-label="Novo item em ${esc(l.title)}" style="flex:1;border:0;background:none;outline:none;font-size:17px;color:var(--ink)" maxlength="140"></form></div>`}).join('')||`<div class="empty"><b>Sem listas</b>Toque em + para criar a primeira.</div>`}
 <button class="pbtn ghost" data-act="packSuggest">${ic('sparkle')}Sugerir itens para ${esc(placeOf(t).city)}${seasonOf(t)?' no '+SEASON_N[seasonOf(t)].toLowerCase():''}</button>
 ${edit||!L.length?`<button class="pbtn ghost" data-act="copyLists">${ic('doc')}Copiar listas de outra viagem</button>`:''}</div>`;
}

/* ================= TELA: GASTOS ================= */
const CATIC={hosp:'bed',transp:'car',comida:'fork',passeios:'pin',compras:'suitcase',outros:'wallet'};
const toBRL=(t,e)=>{const v=+e.v||0;return e.cur==='BRL'?v:e.cur==='USD'?v*(t.rUsd||5.8):v/(t.rLoc||1)};
function vSpend(t){
 const E=all(t.id,'exp').sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.ts-a.ts));
 const tot=E.reduce((s,e)=>s+toBRL(t,e),0),cats=t.cats||[],bud=cats.reduce((s,c)=>s+(+c.budget||0),0);
 const td=todayIn(t),hoje=E.filter(e=>e.date===td).reduce((s,e)=>s+toBRL(t,e),0);
 return `<div><h1 class="ltitle">Gastos</h1><p class="lsub">Tudo convertido para reais pelas cotações da viagem.</p>
 <button class="xbig" data-act="newExp"><span class="xi">${ic('plus')}</span><span class="txt"><span class="tt">Lançar gasto</span><span class="dd">Valor, moeda e categoria em três toques</span></span></button>
 <form class="qadd" data-act="quickExp"><span>${ic('bolt')}</span><input name="q" placeholder="Ou escreva: almoço 45.000 pesos" autocomplete="off" enterkeyhint="done" aria-label="Lançar gasto escrevendo"><button aria-label="Lançar">${ic('check')}</button></form>
 ${converter(t)}
 <div class="mini"><div class="mcard"><div class="k">${ic('wallet')}Total</div><div class="v">${brl0(tot)}</div></div><div class="mcard"><div class="k">${ic('cal')}Hoje</div><div class="v">${brl0(hoje)}</div></div><div class="mcard"><div class="k">${ic('flag')}Orçamento</div><div class="v">${bud?brl0(bud):'—'}</div></div><div class="mcard"><div class="k">${ic('bolt')}Saldo</div><div class="v" style="color:${bud-tot<0?'var(--rose)':'var(--moss)'}">${bud?brl0(bud-tot):'—'}</div></div></div>
 ${E.length?`<h2 class="h2">Para onde vai o dinheiro</h2><div class="chartcard">${donut(t,E)}</div>`:''}
 <h2 class="h2">Por categoria<a class="act" href="#/t/${t.id}/mais/viagem">Orçamentos</a></h2><div class="group">${cats.map(c=>{const g=E.filter(e=>e.cat===c.id).reduce((s,e)=>s+toBRL(t,e),0),b=+c.budget||0;return `<div class="row"><span class="txt"><span class="tt">${esc(c.name)}</span><div class="bar"><i class="${b&&g>b?'over':''}" style="width:${b?Math.min(100,g/b*100):g?100:0}%"></i></div></span><span class="val">${brl0(g)}${b?` <span style="font-weight:400">/ ${brl0(b)}</span>`:''}</span></div>`}).join('')}</div>
 <h2 class="h2">Lançamentos</h2><div class="group">${E.length?E.map(e=>`<button class="row" data-act="openExp" data-id="${e.id}"><span class="tile">${ic(CATIC[e.cat]||'wallet')}</span><span class="txt"><span class="tt">${esc(e.desc)}</span><span class="dd">${dShort(e.date)} · ${esc(e.cur)} ${(+e.v).toLocaleString('pt-BR')}${(e.payer||e.by)?' · '+esc(e.payer||e.by):''}</span></span><span class="val">${brl(toBRL(t,e))}</span></button>`).join(''):`<div class="row"><span class="txt"><span class="dd">Nenhum gasto ainda. Toque em + para lançar.</span></span></div>`}</div></div>`;
}

/* ================= TELA: MAIS ================= */
function vMore(t){
 const R2=(href,i,c,tt,dd)=>`<a class="row" href="${href}"><span class="tile ${c}">${ic(i)}</span><span class="txt"><span class="tt">${tt}</span>${dd?`<span class="dd">${dd}</span>`:''}</span><span class="chev">${ic('chev')}</span></a>`;
 return `<div><h1 class="ltitle">Mais</h1><p class="lsub">${esc(t.name)}</p>
 <div class="group">${R2(`#/t/${t.id}/mais/pagar`,'card','t-lup','Pagamentos','Qual cartão ou conta usar')}${R2(`#/t/${t.id}/mais/cat-flight`,'plane','t-sky','Voos',all(t.id,'item').filter(i=>i.type==='flight').length+' item(ns)')}${R2(`#/t/${t.id}/mais/cat-stay`,'bed','t-moss','Hospedagem',all(t.id,'item').filter(i=>i.type==='stay').length+' item(ns)')}${R2(`#/t/${t.id}/mais/fotos`,'cam','t-rose','Memórias',`${all(t.id,'photo').length} de ${PHOTO_LIMIT} fotos`)}${R2(`#/t/${t.id}/mais/reservas`,'doc','t-lake','Reservas','Códigos de voo, hotel e carro')}${R2(`#/t/${t.id}/mais/pessoas`,'people','t-moss','Viajantes',all(t.id,'person').length+' pessoa(s) e documentos')}${R2(`#/t/${t.id}/mais/info`,'info','t-sun','Informações','Emergência, clima, regras e contatos')}${R2(`#/t/${t.id}/mais/viagem`,'gear','t-ink','Ajustes da viagem','Datas, cotações, orçamentos, exportar')}</div>
 <div class="group">${R2('#/ajustes','cloud','t-moss','Sincronização',syncOn()?'Ligada':'Desligada')}</div></div>`;
}

/* ---------- comparador de pagamentos ---------- */
const cardCost=(c,a)=>a*((+c.iof||0)+(+c.spread||0)-(+c.back||0))/100+(+c.fee||0);
function cards(){return all('_g','card').sort((a,b)=>(a.order||0)-(b.order||0))}
function bestCard(t){const a=+(DB.ui['amt:'+t.id])||defaultAmt(t);return cards().filter(c=>!/espécie/i.test(c.kind||'')).sort((x,y)=>cardCost(x,a)-cardCost(y,a))[0]||{}}
const defaultAmt=t=>{const b=(t.cats||[]).reduce((s,c)=>s+(+c.budget||0),0);return b||10000};
function vPay(t){
 const a=+(DB.ui['amt:'+t.id])||defaultAmt(t);
 if(!cards().length)return `<div><h1 class="ltitle">Pagamentos</h1><p class="lsub">Compare quanto cada cartão ou conta custa de verdade no exterior: IOF + spread − cashback ou pontos.</p><div class="empty"><b>Cadastre seus meios de pagamento</b>Responda algumas perguntas sobre cada cartão, conta global ou dinheiro em espécie que você tem. O app calcula o custo de cada um e indica o melhor.</div><button class="pbtn" data-act="newCard">${ic('plus')}Adicionar meio de pagamento</button></div>`;
 const C=cards().map(c=>({...c,cost:cardCost(c,a),pct:(+c.iof||0)+(+c.spread||0)-(+c.back||0)})).sort((x,y)=>x.cost-y.cost);
 const max=Math.max(...C.map(c=>c.cost),1),best=C.find(c=>!/espécie/i.test(c.kind||''))||C[0],worst=C[C.length-1];
 return `<div><h1 class="ltitle">Pagamentos</h1><p class="lsub">Custo real de cada cartão ou conta: IOF + spread − cashback/pontos. Toque para ajustar os números.</p>
 <div class="amount"><label for="amt">Quanto vocês devem gastar no exterior</label><div class="in"><span>R$</span><input id="amt" inputmode="decimal" data-act="amt" value="${Math.round(a).toLocaleString('pt-BR')}"></div></div>
 ${best?`<div class="verdict"><b>Use ${esc(best.name)}</b><p>Custo estimado de ${brl0(best.cost)} (${best.pct.toLocaleString('pt-BR',{maximumFractionDigits:2})}%)${worst&&worst!==best?`, ${brl0(worst.cost-best.cost)} a menos que ${esc(worst.name)}`:''}. Na maquininha, escolha sempre cobrar na moeda local.</p></div>`:''}
 <h2 class="h2">Ranking</h2><div class="group">${C.map((c,i)=>`<button class="row payrow" data-act="openCard" data-id="${c.id}"><span class="tile ${i===0?'t-lup':'t-ink'}">${ic(/espécie/i.test(c.kind||'')?'wallet':'card')}</span><span class="txt"><span class="tt">${esc(c.name)} ${c===best?'<span class="status s-best">Melhor</span>':''} ${c.ref?'<span class="status s-est">referência</span>':c.est?'<span class="status s-est">spread médio</span>':''}</span><span class="dd">${esc(c.kind||'')} · IOF ${String(c.iof).replace('.',',')}% + spread ${String(c.spread).replace('.',',')}%${c.back?` − ${(+c.back).toLocaleString('pt-BR',{maximumFractionDigits:2})}% de volta`:''} = ${c.pct.toLocaleString('pt-BR',{maximumFractionDigits:2})}%</span><div class="bar"><i class="${i===0?'lup':''}" style="width:${c.cost/max*100}%"></i></div></span><span class="val">${brl0(c.cost)}</span></button>`).join('')}</div>
 <p class="note">“Referência” indica custos de mercado (dez/2026) ainda não conferidos por você; “spread médio” indica que o spread não foi informado. IOF de 3,5% vale para cartão, conta global e espécie desde 2025. Pontos são convertidos em reais pelo valor do milheiro informado.</p></div>`;
}

/* ---------- informações ---------- */
function vInfo(t){const I=all(t.id,'info').sort((a,b)=>(a.order||0)-(b.order||0));
 return `<div><h1 class="ltitle">Informações</h1><p class="lsub">Toque para abrir. Edite com o lápis.</p><div class="group">${I.map(x=>`<div class="exp" data-x="${x.id}"><button type="button" data-act="exp">${'<span class="tile t-lake">'+ic('info')+'</span>'}<span class="txt"><span class="tt">${esc(x.title)}</span></span><span class="chev">${ic('chev')}</span></button><div class="body"><div><div class="pad">${nl(x.body)}<div class="chips"><button class="chip" data-act="openInfo" data-id="${x.id}">${ic('edit')}Editar</button></div></div></div></div></div>`).join('')||`<div class="row"><span class="txt"><span class="dd">Nada ainda. Toque em + para adicionar.</span></span></div>`}</div></div>`}

/* ---------- ajustes da viagem ---------- */
function vTripSet(t){
 return `<div><h1 class="ltitle">Ajustes da viagem</h1><p class="lsub">${esc(t.name)}</p>
 <div class="group"><button class="row" data-act="editTrip"><span class="tile t-lake">${ic('edit')}</span><span class="txt"><span class="tt">Dados da viagem</span><span class="dd">${dShort(t.start)} – ${dShort(t.end)} · ${esc(t.loc)} · ${SC[sceneOf(t)].n}${t.rating?' · '+'★'.repeat(t.rating):''}</span></span><span class="chev">${ic('chev')}</span></button>
 <button class="row" data-act="editRates"><span class="tile t-sun">${ic('wallet')}</span><span class="txt"><span class="tt">Cotações</span><span class="dd">US$ 1 = R$ ${(+t.rUsd).toLocaleString('pt-BR')} · R$ 1 = ${esc(t.loc)} ${(+t.rLoc).toLocaleString('pt-BR')}</span></span><span class="chev">${ic('chev')}</span></button>
 <button class="row" data-act="editBudget"><span class="tile t-moss">${ic('flag')}</span><span class="txt"><span class="tt">Orçamento por categoria</span></span><span class="chev">${ic('chev')}</span></button></div>
 <div class="group"><button class="row" data-act="ics"><span class="tile t-moss">${ic('cal')}</span><span class="txt"><span class="tt">Adicionar ao calendário</span><span class="dd">Arquivo .ics com todos os itens; horários críticos com alerta 2 h antes</span></span></button><button class="row" data-act="exportTrip"><span class="tile t-ink">${ic('share')}</span><span class="txt"><span class="tt">Exportar viagem</span><span class="dd">Arquivo .viazza.json para backup</span></span></button></div>
<div class="group"><button class="row" data-act="pickHero"><span class="tile t-sun">${ic('cam')}</span><span class="txt"><span class="tt">Foto da viagem</span><span class="dd">Foto real do destino${seasonOf(t)?' no '+SEASON_N[seasonOf(t)].toLowerCase():''} ou uma das suas memórias</span></span><span class="chev">${ic('chev')}</span></button>
 <button class="row" data-act="shareTrip"><span class="tile">${ic('share')}</span><span class="txt"><span class="tt">Compartilhar roteiro</span><span class="dd">Texto dia a dia para WhatsApp ou e-mail</span></span></button>
 <button class="row" data-act="printTrip"><span class="tile t-moss">${ic('doc')}</span><span class="txt"><span class="tt">Roteiro em PDF</span><span class="dd">Abre a impressão; no iPhone, escolha Salvar em Arquivos</span></span></button></div>
 <div class="group"><label class="row" style="cursor:pointer"><span class="tile t-lup">${ic('doc')}</span><span class="txt"><span class="tt">Importar arquivo de viagem</span><span class="dd">Arquivo .viazza.json (atualizações do roteiro, backup)</span></span><span class="chev">${ic('chev')}</span><input type="file" accept=".json,application/json" data-act="import" hidden></label><a class="row" href="#/ajustes"><span class="tile">${ic('gear')}</span><span class="txt"><span class="tt">Ajustes do app</span><span class="dd">Sincronização com a família, tema, backups</span></span><span class="chev">${ic('chev')}</span></a></div>
 <button class="pbtn danger" data-act="delTrip">${ic('trash')}Apagar viagem</button></div>`;
}

/* ---------- ajustes globais ---------- */
function vSettings(){
 return `<div><h1 class="ltitle">Ajustes do app</h1><p class="lsub">Sincronização com a sua planilha Google, para a família editar junto.</p>
 <form class="group form" data-act="saveCfg"><label><span>Seu nome</span><input name="name" value="${esc(DB.cfg.name)}" placeholder="Pedro" maxlength="30"></label><label><span>URL do app</span><input name="url" value="${esc(DB.cfg.url)}" placeholder="https://script.google.com/…/exec" inputmode="url" autocomplete="off"></label><label><span>Chave</span><input name="token" type="password" value="${esc(DB.cfg.token)}" placeholder="a mesma do Apps Script" autocomplete="off"><button type="button" class="chip" data-act="toggleTok" aria-label="Mostrar ou esconder a chave">Mostrar</button></label></form>
 <button class="pbtn" type="button" data-act="saveCfgBtn">${ic('cloud')}Salvar e sincronizar</button>
 <p class="note"><span class="syncdot"></span> ${syncOn()?`Ligada · ${DB.dirty.length} alteração(ões) aguardando envio${DB.cfg.lastErr?` · último erro: ${esc(DB.cfg.lastErr)}`:''}`:'Desligada: os dados ficam só neste aparelho.'}</p>
 ${syncOn()?`<button class="pbtn ghost" type="button" data-act="syncNow">${ic('cloud')}Sincronizar agora</button>`:''}
 <h2 class="h2">Cidade de origem</h2><div class="group form"><label><span>Cidade</span><input name="home" id="homeIn" value="${esc(DB.cfg.home?.q||'')}" placeholder="Cidade, País" autocomplete="address-level2"></label></div>
 <button class="pbtn ghost" type="button" data-act="saveHome">${ic('pin')}Salvar cidade</button><p class="note">Usada para desenhar as rotas no globo de Meu mundo.${DB.cfg.home?.lat!=null?` Localizada: ${esc(DB.cfg.home.name||DB.cfg.home.q)}.`:''}</p>
 <h2 class="h2">Cores do app</h2><div class="themes" role="radiogroup" aria-label="Tema">${Object.entries(THEMES).map(([k,x])=>`<button type="button" role="radio" aria-checked="${themeKey()===k}" data-act="theme" data-k="${k}" style="--c1:${x[1]};--c2:${x[2]};--c3:${x[3]}"><img src="icons/temas/${k}.png" alt=""><span>${x[0]}</span></button>`).join('')}</div>
 <p class="note">O ícone na tela inicial do iPhone segue o tema escolhido na publicação. Esta escolha muda as cores dentro do app neste aparelho.</p>
 <h2 class="h2">Importar</h2><div class="group"><label class="row" style="cursor:pointer"><span class="tile t-lup">${ic('doc')}</span><span class="txt"><span class="tt">Importar viagem</span><span class="dd">Arquivo .viazza.json</span></span><input type="file" accept=".json,.txt,application/json,text/plain" data-act="import" style="position:absolute;opacity:0;inset:0;cursor:pointer"></label></div>
 <h2 class="h2">Seus dados</h2><div class="group"><button class="row" data-act="showSnaps"><span class="tile">${ic('cal')}</span><span class="txt"><span class="tt">Backups automáticos</span><span class="dd">Uma cópia por dia neste aparelho, guardada por 7 dias</span></span><span class="chev">${ic('chev')}</span></button><button class="row" data-act="backupAll"><span class="tile t-moss">${ic('share')}</span><span class="txt"><span class="tt">Fazer backup de tudo</span><span class="dd">Todas as viagens e meios de pagamento em um arquivo</span></span></button></div>
 <p class="foot"><button class="linkbtn" data-act="showErrors">Viazza ${APPV}${(DB.ui.errors||[]).length?` · ${DB.ui.errors.length} erro(s) contornado(s)`:''}</button></p></div>`;
}

/* ================= FOLHAS ================= */
const sheetOpen=()=>!$('#sheet').classList.contains('hidden');
let SHEETN=0;
function openSheet(title,html,onSave,saveLabel='Salvar'){
 const s=$('#sheet'),b=$('#backdrop');clearTimeout(closeSheet.t);const was=sheetOpen()&&s.classList.contains('on');if(!sheetOpen())closeSheet.ret=document.activeElement;
 if(!was){SHEETN++;try{history.pushState({vzs:SHEETN},'')}catch(e){}}
 s.style.transform='';s.classList.toggle('has-foot',!!onSave);document.body.classList.toggle('sheet-foot',!!onSave);
 s.innerHTML=`<div class="grab" aria-hidden="true"></div><div class="sh"><h3 id="sheetTitle">${esc(title)}</h3><button class="xbtn" data-act="closeSheet" aria-label="Fechar">${ic('x')}</button></div><div class="sb">${html}</div>${onSave?`<div class="sf"><button class="pbtn" data-act="sheetSave">${esc(saveLabel)}</button></div>`:''}`;
 s.classList.remove('hidden');b.classList.remove('hidden');document.body.classList.add('noscroll');
 requestAnimationFrame(()=>{s.classList.add('on');b.classList.add('on')});
 if(!was)s.scrollTop=0;
 openSheet.save=onSave;sheetDirty=false;const f=s.querySelector('input:not([type=hidden]),textarea');setTimeout(()=>f&&!matchMedia('(pointer:coarse)').matches&&f.focus(),350);
}
function closeSheet(now){const s=$('#sheet'),b=$('#backdrop');clearTimeout(closeSheet.t);s.style.transform='';b.style.opacity='';s.classList.remove('on');b.classList.remove('on');document.body.classList.remove('noscroll','sheet-foot');const fin=()=>{s.classList.add('hidden');b.classList.add('hidden');s.innerHTML='';if(closeSheet.ret&&document.contains(closeSheet.ret))closeSheet.ret.focus({preventScroll:true});closeSheet.ret=null};if(now)fin();else closeSheet.t=setTimeout(fin,380)}
/* fechar pelo X, tocando fora, arrastando para baixo, Esc ou o gesto de voltar */
function userCloseSheet(){if(!sheetOpen())return;if(sheetDirty&&!confirm('Descartar as alterações?')){$('#sheet').style.transform='';$('#backdrop').style.opacity='';return}
 closeSheet.ok=1;if(history.state&&history.state.vzs===SHEETN)history.back();else{closeSheet.ok=0;closeSheet()}}
window.addEventListener('popstate',e=>{const st=e.state||{};
 if(sheetOpen()&&st.vzs!==SHEETN){if(sheetDirty&&!closeSheet.ok&&!confirm('Descartar as alterações?')){history.pushState({vzs:SHEETN},'');return}closeSheet.ok=0;closeSheet();if(st.vzs)history.back();return}
 if(st.vzs&&!sheetOpen())history.back()});
(()=>{const s=document.getElementById('sheet'),bd=document.getElementById('backdrop');if(!s)return;let y0=null,dy=0,t0=0,ok=false,head=false;
 const start=(y,tgt)=>{head=!!tgt.closest('.grab,.sh');ok=head||(s.scrollTop<=0&&!tgt.closest('input,textarea,select,.pmap,.vmap,.mvdays,.xchips,.wfil,.hgrid'));y0=y;dy=0;t0=Date.now()};
 const move=(y,ev)=>{if(y0==null||!ok)return;dy=y-y0;if(dy>0&&(head||s.scrollTop<=0)){ev&&ev.cancelable&&ev.preventDefault();s.style.transition='none';s.style.transform=`translateY(${dy}px)`;bd.style.opacity=String(Math.max(.15,1-dy/450))}else if(dy<-6&&!head){ok=false}};
 const end=()=>{if(y0==null)return;const v=dy/Math.max(1,Date.now()-t0);s.style.transition='';y0=null;if(ok&&(dy>120||(v>.55&&dy>36)))userCloseSheet();else{s.style.transform='';bd.style.opacity=''}dy=0};
 s.addEventListener('touchstart',e=>{if(e.touches.length===1)start(e.touches[0].clientY,e.target)},{passive:true});
 s.addEventListener('touchmove',e=>{if(e.touches.length===1)move(e.touches[0].clientY,e)},{passive:false});
 s.addEventListener('touchend',end);s.addEventListener('touchcancel',end);
 s.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||!e.target.closest('.grab,.sh')||e.target.closest('button'))return;start(e.clientY,e.target);const mv=ev=>move(ev.clientY,null),up=()=>{end();removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)});
})();
const fv=n=>{const e=$('#sheet [name="'+n+'"]');return e?(e.type==='checkbox'?e.checked:e.value.trim()):''};
const F=(lab,name,val,opt={})=>`<label${opt.area?' class="area"':''}><span>${lab}</span>${opt.area?`<textarea name="${name}" placeholder="${esc(opt.ph||'')}">${esc(val)}</textarea>`:opt.sel?`<select name="${name}">${opt.sel.map(o=>`<option value="${esc(o[0])}" ${String(o[0])===String(val)?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`:`<input name="${name}" value="${esc(val)}" type="${opt.type||'text'}" placeholder="${esc(opt.ph||'')}" ${opt.im?`inputmode="${opt.im}"`:''} ${opt.req?'required':''}>`}</label>`;

function sheetTrip(t,past){
 t=t||{name:'',dest:'',start:'',end:'',hue:195,tz:'-03:00',loc:'BRL',rLoc:1,rUsd:5.8,scene:'',rating:0,memo:''};
 const hues=[[195,'Lago'],[228,'Noite'],[160,'Floresta'],[18,'Deserto'],[48,'Savana'],[340,'Flor'],[265,'Lupino']];
 const scenes=[['','Automático'],...Object.entries(SC).map(([k,v])=>[k,v.n])];
 const showMem=past||t.id;
 openSheet(t.id?'Editar viagem':past?'Viagem que já fiz':'Nova viagem',`<div class="group form">${F('Nome','name',t.name,{ph:past?'Férias em Gramado':'Bariloche em família',req:1})}${F('Destino','dest',t.dest,{ph:'Cidade, país'})}${F('Início','start',t.start,{type:'date'})}${F('Fim','end',t.end,{type:'date'})}${F('Cenário','scene',t.scene||'',{sel:scenes})}${F('Cor','hue',t.hue,{sel:hues})}</div>
 ${past?'':`<div class="group form" style="margin-top:14px">${F('Moeda local','loc',t.loc,{sel:[['BRL','Real (BRL)'],['ARS','Peso argentino'],['USD','Dólar'],['EUR','Euro'],['CLP','Peso chileno'],['UYU','Peso uruguaio'],['GBP','Libra']]})}${F('Fuso (UTC)','tz',t.tz,{sel:[['-05:00','UTC−5'],['-04:00','UTC−4'],['-03:00','UTC−3 (Brasília)'],['-02:00','UTC−2'],['+00:00','UTC+0'],['+01:00','UTC+1'],['+02:00','UTC+2']]})}</div>`}
 ${showMem?`<div class="group form" style="margin-top:14px">${F('Avaliação','rating',t.rating||0,{sel:[[0,'Sem nota'],[5,'★★★★★'],[4,'★★★★'],[3,'★★★'],[2,'★★'],[1,'★']]})}${F('Lembranças','memo',t.memo||'',{area:1,ph:'O melhor momento, o que repetiria…'})}</div>`:''}
 <p class="note">O destino localiza a viagem no globo e define o clima. Escreva como “Cidade, País”.</p>`,
 ()=>{const f={name:fv('name'),dest:fv('dest'),start:fv('start'),end:fv('end'),hue:+fv('hue'),scene:fv('scene')};
  if(!past){f.loc=fv('loc');f.tz=fv('tz')}if(showMem){f.rating=+fv('rating')||0;f.memo=fv('memo')}
  if(!f.name||!f.start||!f.end){toast('Preencha nome e datas',false);return false}if(f.end<f.start){toast('A data final vem antes do início',false);return false}
  if(t.id){put({...t,...f});toast('Viagem atualizada')}else{const n=newTrip({...t,...f},past);location.hash=past?'#/mundo':`#/t/${n.id}/hoje`;toast(past?'Viagem adicionada ao histórico':'Viagem criada')}});
}
function sheetItem(t,it){
 const sel=DB.ui['day:'+t.id]||t.start;it=it||{type:'activity',date:sel,time:'',title:'',place:'',note:'',code:'',status:'',crit:0,map:'',link:''};
 const types=Object.entries(TYPES).filter(([k])=>k!=='home');
 openSheet(it.id?'Editar item':'Novo item',`<div class="typepick" role="group" aria-label="Tipo">${types.map(([k,v])=>`<button type="button" data-act="pickType" data-k="${k}" aria-pressed="${it.type===k}">${tile(k)}${v.n}</button>`).join('')}</div><input type="hidden" name="type" value="${esc(it.type)}">
 <div class="group form">${F('Título','title',it.title,{ph:'Voo para Bariloche',req:1})}${F('Data','date',it.date,{type:'date'})}${F('Hora','time',it.time,{type:'time'})}${F('Local','place',it.place,{ph:'Aeroporto, endereço…'})}${F('Código','code',it.code,{ph:'Reserva, voo…'})}${F('Situação','status',it.status,{sel:[['','Normal'],['sug','Sugestão'],['pend','Pendente / a confirmar'],['ok','Confirmado']]})}<label><span>Horário crítico</span><input type="checkbox" name="crit" class="ck" ${it.crit?'checked':''}></label></div>
 <div class="group form" style="margin-top:14px">${F('Anotações','note',it.note,{area:1,ph:'Detalhes, regras, o que levar'})}${F('Link do mapa','map',it.map,{ph:'https://maps…',im:'url'})}${F('Outro link','link',it.link,{ph:'https://…',im:'url'})}</div>
 ${it.id?`<div class="chips" style="margin-top:12px">${safeUrl(it.map)?`<a class="chip" href="${esc(safeUrl(it.map))}">${ic('map')}Abrir mapa</a>`:''}${safeUrl(it.link)?`<a class="chip" href="${esc(safeUrl(it.link))}">${ic('link')}Abrir link</a>`:''}</div><button class="pbtn danger" data-act="delItem" data-id="${it.id}">${ic('trash')}Apagar item</button>`:''}`,
 ()=>{const f={type:fv('type'),title:fv('title'),date:fv('date'),time:fv('time'),place:fv('place'),code:fv('code'),status:fv('status'),crit:fv('crit')?1:0,note:fv('note'),map:fv('map'),link:fv('link')};
  if(!f.title||!f.date){toast('Preencha título e data',false);return false}
  DB.ui['day:'+t.id]=f.date;put({...it,coll:'item',trip:t.id,...f,...(it.id&&f.place!==it.place&&it.geoS!=='manual'?{lat:null,lon:null,geoQ:'',geoS:''}:{})});toast(it.id?'Item atualizado':'Item adicionado')});
}
function sheetDay(t,date){const g=all(t.id,'day').find(x=>x.date===date)||{coll:'day',trip:t.id,date,title:'',drive:'',tips:'',rain:'',cost:'',blocks:[]};
 openSheet('Guia do dia',`<div class="group form">${F('Título','title',g.title,{ph:'Circuito Chico e lagos',req:1})}${F('Deslocamento','drive',g.drive,{ph:'~65 km de carro'})}${F('Programação','blocks',(g.blocks||[]).map(b=>b[0]+' '+b[1]).join('\n'),{area:1,ph:'09:30 Cerro Campanario\n12:45 Almoço…'})}${F('Com as crianças','tips',g.tips,{area:1})}${F('Se chover','rain',g.rain,{area:1})}${F('Custo estimado','cost',g.cost)}</div>`,
 ()=>{const blocks=fv('blocks').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const m=l.match(/^(\d{1,2}[:h]\d{2}(?:\s*[–-]\s*\d{1,2}[:h]\d{2})?)\s+(.*)$/);return m?[m[1].replace('h',':'),m[2]]:['',l]});
  if(!fv('title')){toast('Dê um título ao dia',false);return false}put({...g,title:fv('title'),drive:fv('drive'),tips:fv('tips'),rain:fv('rain'),cost:fv('cost'),blocks});toast('Guia salvo')})}
const KINDS=[['Crédito','Cartão de crédito'],['Débito / conta global','Conta global ou débito internacional'],['Pré-pago','Cartão pré-pago'],['Dinheiro em espécie','Dinheiro em espécie']];
/* Referências de mercado (dez/2026). IOF 3,5% unificado desde 2025 para cartão, conta global, pré-pago, saque e espécie.
   Spreads: ranking Melhores Destinos (atualizado set/2026), Nubank (site oficial), comparativo Nomad/Wise/Revolut (Melhores Destinos, set/2026);
   espécie: faixas de casas de câmbio e aeroportos (ARQ Finance, out/2026). */
const PRESETS=[
 ['Crédito',[
  ['Nubank Ultravioleta',0,3.5,'cb',1.25,'IOF devolvido na fatura em até 7 dias úteis; 1,25% de cashback ou 2,2 pontos por US$.'],
  ['Nubank (padrão)',3.5,4,'0',0,''],
  ['Banco do Brasil',3.5,4,'pts','',''],
  ['Banco do Brasil Premium (Altus, Visa Infinite)',1.1,4,'pts','','IOF reduzido em cartões premium.'],
  ['Caixa (cartões Visa)',0,4,'pts','','IOF coberto nos cartões Visa.'],
  ['Inter',3.5,4,'pts','',''],
  ['Porto Bank',0,4.99,'pts','','IOF coberto pelo banco.'],
  ['XP',3.5,5,'pts','',''],
  ['C6 Bank (inclui Carbon)',3.5,5.25,'pts','',''],
  ['Bradesco',3.5,5.3,'pts','',''],
  ['Itaú / Personnalité',3.5,5.5,'pts','',''],
  ['Credicard',3.5,5.5,'pts','',''],
  ['Santander',3.5,6,'pts','',''],
  ['BTG Pactual',0,6,'pts','','Programa IOF Zero do banco.'],
  ['Mercado Pago',3.5,0,'cb','','Cashback conforme o nível do cliente.'],
  ['Sicredi',3.5,1,'pts','',''],
  ['Sicoob / Unicred / Cresol',3.5,0,'pts','','Cooperativas sem spread.']]],
 ['Débito / conta global',[
  ['Nubank Conta Global (Ultravioleta)',3.5,0,'0',0,'Spread zero para clientes Ultravioleta.'],
  ['Revolut',3.5,0.6,'0',0,'Spread zero até o limite mensal do plano (Standard: R$ 1.000), 1,4% acima. Média de referência: 0,6%.'],
  ['Itaú Conta Global Personnalité',3.5,0.72,'0',0,''],
  ['Wise',3.5,0.8,'0',0,'A partir de 0,78%, varia por moeda. 1 saque grátis por mês, depois R$ 20.'],
  ['Santander Global',3.5,0.8,'0',0,''],
  ['Remessa Online',3.5,0.8,'0',0,''],
  ['Bradesco My Account',3.5,0.83,'0',0,''],
  ['C6 Conta Global',3.5,0.9,'0',0,'Desconto de spread por volume ou relacionamento.'],
  ['Inter Global Account',3.5,0.99,'0',0,''],
  ['Nomad (nível 1)',3.5,2,'0',0,'Spread cai até 1% no nível 5. Saques grátis na rede MoneyPass (EUA), US$ 5 fora dela.'],
  ['XP Global',3.5,2.25,'0',0,''],
  ['Avenue',3.5,2.5,'0',0,'']]],
 ['Dinheiro em espécie',[
  ['Casa de câmbio',3.5,4,'0',0,'Spread típico de 3% a 5%. Compare o VET no ranking do Banco Central.'],
  ['Câmbio no aeroporto',3.5,10,'0',0,'Spread típico de 8% a 12%: a opção mais cara.']]]
];
const SPREAD_AVG={'Crédito':4,'Débito / conta global':1,'Pré-pago':2,'Dinheiro em espécie':4};
const presetBy=name=>{for(const [k,L] of PRESETS)for(const p of L)if(p[0]===name)return {kind:k,p};return null};
function sheetCard(c){const t=T();const usd=t?+t.rUsd||5.8:5.8;
 c=c||{name:'',preset:'',kind:'Crédito',iof:3.5,spreadIn:'',bm:'0',cb:'',pts:'',mil:'',fee:'',note:''};
 const v=x=>x===undefined||x===null?'':String(x).replace('.',',');
 openSheet(c.id?'Ajustar meio de pagamento':'Novo meio de pagamento',`
 <p class="q">Qual é? <span>Escolha um dos mais usados para preencher os custos de referência, ou “Outro” para preencher você mesmo. Dá para editar tudo depois.</span></p>
 <div class="group form"><label><span>Sugestões</span><select name="preset" data-act="preset"><option value="">Outro (preencher)</option>${PRESETS.map(([k,L])=>`<optgroup label="${esc(KINDS.find(x=>x[0]===k)[1])}">${L.map(p=>`<option value="${esc(p[0])}" ${c.preset===p[0]?'selected':''}>${esc(p[0])} · ${(p[1]+p[2]).toLocaleString('pt-BR',{maximumFractionDigits:2})}%</option>`).join('')}</optgroup>`).join('')}</select></label>${F('Nome','name',c.name,{req:1,ph:'Ex.: meu cartão Itaú'})}</div>
 <p class="q">Modalidade de pagamento</p><div class="group form">${F('Modalidade','kind',c.kind,{sel:KINDS})}</div>
 <p class="q">Valor do IOF <span>3,5% é a alíquota padrão em 2026. Alguns cartões devolvem ou reduzem: nesse caso use 0 ou o valor reduzido.</span></p><div class="group form">${F('IOF %','iof',v(c.iof),{im:'decimal',ph:'3,5'})}</div>
 <p class="q">Valor do spread <span>Margem do banco sobre o câmbio comercial. Vazio = média da modalidade.</span></p><div class="group form">${F('Spread %','spreadIn',v(c.spreadIn),{im:'decimal',ph:'vazio = média'})}</div>
 <p class="q">Ganha algo de volta?</p><div class="group form">${F('Benefício','bm',c.bm||'0',{sel:[['0','Nada'],['cb','Cashback em %'],['pts','Pontos ou milhas']]})}${F('Cashback %','cb',v(c.cb),{im:'decimal',ph:'Ex.: 1,25'})}${F('Pontos por US$','pts',v(c.pts),{im:'decimal',ph:'Ex.: 2,2'})}${F('R$ por 1.000 pts','mil',v(c.mil),{im:'decimal',ph:'Ex.: 25'})}</div>
 <p class="q">Tem tarifa fixa? <span>Saque no exterior, envio, taxa da casa de câmbio. Valor total previsto na viagem.</span></p><div class="group form">${F('Tarifa R$','fee',v(c.fee),{im:'decimal',ph:'0'})}${F('Observação','note',c.note,{area:1,ph:'Ex.: usar para a caução do carro'})}</div>
 <p class="note" id="presetSrc">${c.preset?'Valores de referência de mercado (dez/2026). Confira no app do seu banco e ajuste se forem diferentes.':''}</p>
 ${c.id?`<button class="pbtn danger" data-act="delCard" data-id="${c.id}">${ic('trash')}Remover</button>`:''}`,
 ()=>{if(!fv('name')){toast('Dê um nome',false);return false}
  const n=k=>{const x=num(fv(k));return isFinite(x)&&x>=0?x:''};const kind=fv('kind'),bm=fv('bm');
  const iof=n('iof'),spreadIn=n('spreadIn'),cb=n('cb'),pts=n('pts'),mil=n('mil');
  if(iof===''){toast('Informe o IOF (3,5 se não tiver isenção)',false);return false}
  if(bm==='cb'&&cb===''){toast('Informe o % de cashback',false);return false}
  if(bm==='pts'&&(pts===''||mil==='')){toast('Informe pontos por US$ e o valor do milheiro, ou escolha “Nada”',false);return false}
  const back=bm==='cb'?cb:bm==='pts'?pts*(mil/1000)/usd*100:0;
  const pr=presetBy(fv('preset'));const same=pr&&pr.p[1]===iof&&pr.p[2]===spreadIn;
  put({...c,coll:'card',trip:'_g',name:fv('name'),preset:fv('preset'),kind,spreadIn,bm,cb,pts,mil,fee:n('fee')||0,note:fv('note'),
   iof,spread:spreadIn===''?SPREAD_AVG[kind]:spreadIn,back:+back.toFixed(3),est:spreadIn===''?1:0,ref:same?1:0,order:c.order??cards().length});toast('Meio de pagamento salvo')},'Salvar')}
function applyPreset(name){const r=presetBy(name);if(!r)return;const [nm,iof,sp,bm,cb,note]=r.p;const set=(k,v)=>{const e=$('#sheet [name="'+k+'"]');if(e)e.value=v};
 set('name',nm);set('kind',r.kind);set('iof',String(iof).replace('.',','));set('spreadIn',String(sp).replace('.',','));set('bm',bm==='pts'?'0':bm);set('cb',cb===''?'':String(cb).replace('.',','));if(note)set('note',note);
 $('#presetSrc').textContent=`Valores de referência de mercado (dez/2026).${bm==='pts'?' Este cartão dá pontos: informe quantos por US$ no seu plano.':''} Confira no app do seu banco e ajuste se forem diferentes.`}
function sheetInfo(t,x){x=x||{title:'',body:''};openSheet(x.id?'Editar informação':'Nova informação',`<div class="group form">${F('Título','title',x.title,{req:1})}${F('Texto','body',x.body,{area:1})}</div>${x.id?`<button class="pbtn danger" data-act="delInfo" data-id="${x.id}">${ic('trash')}Apagar</button>`:''}`,()=>{if(!fv('title')){toast('Dê um título',false);return false}put({...x,coll:'info',trip:t.id,title:fv('title'),body:fv('body'),order:x.order??all(t.id,'info').length});toast('Salvo')})}

/* ================= MEMÓRIAS (fotos da viagem) ================= */
const PHOTO_LIMIT=30;
const PH={db:null,open(){return this.db||(this.db=new Promise((ok,bad)=>{try{const r=indexedDB.open('viazza-fotos',1);r.onupgradeneeded=()=>r.result.createObjectStore('img',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)}catch(e){bad(e)}}))},
 async op(mode,fn){const db=await this.open();return new Promise((ok,bad)=>{const t=db.transaction('img',mode);const q=fn(t.objectStore('img'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>bad(t.error)})},
 get(id){return this.op('readonly',s=>s.get(id)).then(x=>x&&x.data).catch(()=>null)},put(id,data){return this.op('readwrite',s=>s.put({id,data}))},del(id){return this.op('readwrite',s=>s.delete(id)).catch(()=>{})}};
const photosOf=t=>all(t.id,'photo').sort((a,b)=>((a.date||'')+(a.time||'')).localeCompare((b.date||'')+(b.time||''))||(a.order||0)-(b.order||0));
const coverOf=t=>{const P=photosOf(t);return P.find(p=>p.id===t.cover)||P[0]||null};
/* data da foto (EXIF DateTimeOriginal), sem bibliotecas */
async function exifDate(file){try{const b=new DataView(await file.slice(0,196608).arrayBuffer());if(b.getUint16(0)!==0xFFD8)return null;let o=2;
 while(o<b.byteLength-4){const m=b.getUint16(o),len=b.getUint16(o+2);if(m===0xFFE1&&b.getUint32(o+4)===0x45786966){const t=o+10,le=b.getUint16(t)===0x4949,u16=x=>b.getUint16(x,le),u32=x=>b.getUint32(x,le);
   const ifd=(off,tag)=>{const n=u16(t+off);for(let i=0;i<n;i++){const e=t+off+2+i*12;if(u16(e)===tag)return e}return 0};
   let e=ifd(u32(t+4),0x8769);if(!e)return null;const sub=u32(e+8);e=ifd(sub,0x9003)||ifd(sub,0x9004);if(!e)return null;const p=t+u32(e+8);let s='';for(let i=0;i<19;i++)s+=String.fromCharCode(b.getUint8(p+i));
   const m2=/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2})/.exec(s);return m2?{date:`${m2[1]}-${m2[2]}-${m2[3]}`,time:`${m2[4]}:${m2[5]}`}:null}
  if((m&0xFF00)!==0xFF00)break;o+=2+len}}catch(e){}return null}
async function loadImg(file){if(window.createImageBitmap){try{return await createImageBitmap(file)}catch(e){}}const u=URL.createObjectURL(file);const im=new Image();im.src=u;try{await im.decode()}finally{setTimeout(()=>URL.revokeObjectURL(u),2000)}return im}
function jpeg(src,max,q){const w=src.width||src.naturalWidth,h=src.height||src.naturalHeight,k=Math.min(1,max/Math.max(w,h));const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
 const x=c.getContext('2d');x.drawImage(src,0,0,c.width,c.height);let d=c.toDataURL('image/jpeg',q);return {data:d,w:c.width,h:c.height}}
async function addPhotos(t,files){
 const have=all(t.id,'photo').length,room=PHOTO_LIMIT-have;if(room<=0){toast(`O álbum já tem ${PHOTO_LIMIT} fotos. Apague uma para trocar.`,false);return}
 const list=[...files].filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|heic|webp)$/i.test(f.name)).slice(0,room);
 if(files.length>room)toast(`Cabem só mais ${room} foto(s) neste álbum`,false);
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
 busySheet('Preparando as fotos…');let n=0,first='';
 for(const f of list){const st=$('#busyMsg');if(st)st.textContent=`Preparando foto ${n+1} de ${list.length}…`;
  try{const ex=await exifDate(f);const img=await loadImg(f);const full=jpeg(img,1600,.82);let th=jpeg(img,360,.7);if(th.data.length>38000)th=jpeg(img,300,.55);
   const lm=new Date(f.lastModified||Date.now()),loc=`${lm.getFullYear()}-${pad(lm.getMonth()+1)}-${pad(lm.getDate())}`;
   const date=ex?ex.date:loc,time=ex?ex.time:`${pad(lm.getHours())}:${pad(lm.getMinutes())}`;
   const rec=put({coll:'photo',trip:t.id,date,time,caption:'',thumb:th.data,w:full.w,h:full.h,fileId:'',order:have+n},true);
   await PH.put(rec.id,full.data);n++;if(!first||date<first)first=date}catch(e){logErr('foto: '+(e.message||e))}}
 closeSheet();render();toast(n?`${n} ${n===1?'foto guardada':'fotos guardadas'}`:'Não foi possível ler as fotos',!!n);uploadPhotos()}
let upBusy=false;
async function uploadPhotos(){if(!syncOn()||upBusy||!navigator.onLine)return;upBusy=true;
 try{for(const r of Object.values(DB.recs).filter(r=>r.coll==='photo'&&!r.del&&!r.fileId)){const d=await PH.get(r.id);if(!d)continue;
   const res=await (await fetch(DB.cfg.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'photoPut',token:DB.cfg.token,trip:r.trip,id:r.id,mime:'image/jpeg',data:d.split(',')[1]})})).json();
   if(res.ok&&res.fileId){const cur=get(r.id);if(cur)put({...cur,fileId:res.fileId},true)}else break}}catch(e){}upBusy=false}
async function fullPhoto(r){let d=await PH.get(r.id);if(d)return safeImg(d)===d?d:r.thumb;
 if(r.fileId&&syncOn()&&navigator.onLine){try{const res=await (await fetch(DB.cfg.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'photoGet',token:DB.cfg.token,fileId:r.fileId})})).json();
  if(res.ok){d=`data:${/^image\/(jpeg|png|webp)$/.test(res.mime)?res.mime:'image/jpeg'};base64,${res.data}`;if(safeImg(d)!==d)return r.thumb;PH.put(r.id,d);return d}}catch(e){}}
 return safeImg(r.thumb)}
const safeImg=d=>/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d||'')?d:'img/ilha-lagos-p.webp';
const thumbImg=(p,cls='')=>`<img class="${cls}" src="${safeImg(p.thumb)}" alt="${esc(p.caption||'Foto da viagem')}" loading="lazy" decoding="async">`;
const addPhotoBtn=(t,label='Adicionar fotos',cls='pbtn')=>{const full=all(t.id,'photo').length>=PHOTO_LIMIT;if(full)return `<button class="${cls} ghost" disabled>${ic('check')}Álbum completo (${PHOTO_LIMIT})</button>`;
 return `<div class="addph${cls==='pbtn'?'':' small'}" role="group" aria-label="${label}"><label class="${cls}">${ic('cam')}Tirar foto<input type="file" accept="image/*" capture="environment" data-act="addPhotos" class="fileover" aria-label="Tirar foto com a câmera"></label><label class="${cls} ${cls==='pbtn'?'ghost':''}">${ic('grid')}Da galeria<input type="file" accept="image/*" multiple data-act="addPhotos" class="fileover" aria-label="Escolher fotos da galeria"></label></div>`};
function vPhotos(t){const P=photosOf(t),days=[...new Set(P.map(p=>p.date))].sort();const cov=coverOf(t);
 return `<div><h1 class="ltitle">Memórias</h1><p class="lsub">${P.length} de ${PHOTO_LIMIT} fotos · guarde os melhores momentos de cada dia.</p>
 ${P.length?`<button class="showcard" data-act="slideshow" style="background-image:url('${safeImg(cov.thumb)}')"><span class="shade"></span><span class="in"><span class="plab">Relembrar</span><b>${esc(t.name)}</b><span>${P.length} ${P.length===1?'foto':'fotos'} · ${days.length} ${days.length===1?'dia':'dias'}</span></span><span class="play" aria-hidden="true">${PLAY}</span></button>`:`<div class="empty photoempty">${diorama(sceneOf(t))}<b>Comece o álbum da viagem</b>Escolha até ${PHOTO_LIMIT} fotos: uma ou duas por dia já contam a história. Elas ficam leves e aparecem para a família.</div>`}
 ${addPhotoBtn(t)}
 <div class="pbar"><i style="width:${P.length/PHOTO_LIMIT*100}%"></i></div>
 ${days.map(d=>{const g=all(t.id,'day').find(x=>x.date===d);const ps=P.filter(p=>p.date===d);return `<h2 class="h2 dayh"><span>${dLabel(d)}${g?`<small>${esc(g.title)}</small>`:''}</span></h2><div class="pgrid">${ps.map(p=>`<button class="ph" data-act="openPhoto" data-id="${p.id}" aria-label="Abrir foto${p.caption?': '+esc(p.caption):''}">${thumbImg(p)}${p.caption?'<span class="cap">'+ic('edit')+'</span>':''}${t.cover===p.id?'<span class="covb">Capa</span>':''}</button>`).join('')}</div>`}).join('')}
 ${P.length?'<p class="note">As fotos são reduzidas para cerca de 300 KB cada. Com a sincronização ligada, as originais reduzidas ficam na pasta "Viazza fotos" do seu Google Drive.</p>':''}</div>`}
const PLAY='<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>';
async function openPhoto(t,id){const p=get(id);if(!p)return;
 openSheet('Foto',`<div class="phview"><img id="phFull" src="${safeImg(p.thumb)}" alt=""></div>
 <div class="group form">${F('Legenda','caption',p.caption||'',{area:1,ph:'O que estava acontecendo?'})}${F('Dia','date',p.date,{type:'date'})}</div>
 <div class="chips" style="margin-top:12px"><button class="chip ${t.cover===p.id?'on':''}" data-act="setCover" data-id="${p.id}">${ic('flag')}${t.cover===p.id?'É a capa':'Usar como capa'}</button>${navigator.share?`<button class="chip" data-act="sharePhoto" data-id="${p.id}">${ic('share')}Compartilhar</button>`:''}</div>
 <button class="pbtn danger" data-act="delPhoto" data-id="${p.id}">${ic('trash')}Apagar foto</button>`,
 ()=>{put({...get(id),caption:fv('caption').slice(0,280),date:fv('date')||p.date});toast('Foto atualizada')});
 const d=await fullPhoto(p);const im=$('#phFull');if(im&&d)im.src=d}
/* ---------- apresentação "Relembrar" ---------- */
let SHOW=null;
async function slideshow(t){const P=photosOf(t);if(!P.length)return;
 const el=document.createElement('div');el.className='show';el.setAttribute('role','dialog');el.setAttribute('aria-label','Relembrar '+t.name);
 const slides=[{title:1},...P,{end:1}];
 el.innerHTML=`<div class="bars">${slides.map(()=>'<i><b></b></i>').join('')}</div><button class="sx" data-act="showClose" aria-label="Fechar">✕</button><div class="stage"></div><button class="sprev" aria-label="Anterior"></button><button class="snext" aria-label="Próxima"></button>`;
 document.body.appendChild(el);document.body.classList.add('noscroll');requestAnimationFrame(()=>el.classList.add('on'));
 const stage=el.querySelector('.stage'),bars=[...el.querySelectorAll('.bars i')];const cov=coverOf(t);let i=0,timer=null,paused=false;
 const DUR=matchMedia('(prefers-reduced-motion: reduce)').matches?6000:5000;
 async function show(k){i=Math.max(0,Math.min(slides.length-1,k));clearTimeout(timer);bars.forEach((b,j)=>{b.className=j<i?'done':j===i?'run':'';b.querySelector('b').style.animationDuration=DUR+'ms'});
  const s=slides[i];let html;
  if(s.title)html=`<div class="slide title" style="background-image:url('${safeImg(cov.thumb)}')"><div class="tin"><span class="plab">Relembrar</span><h2>${esc(t.name)}</h2><p>${dLabel(t.start)} a ${dLabel(t.end)}</p></div></div>`;
  else if(s.end)html=`<div class="slide endsl">${diorama(sceneOf(t))}<h2>Que viagem!</h2><p>${P.length} ${P.length===1?'foto':'fotos'} · ${nDays(t)} dias${t.rating?' · '+'★'.repeat(t.rating):''}</p>${t.memo?`<p class="memo">“${esc(t.memo)}”</p>`:''}<button class="pbtn" data-act="showClose">Fechar</button></div>`;
  else{const g=all(t.id,'day').find(x=>x.date===s.date);html=`<div class="slide photo"><div class="sbg" style="background-image:url('${safeImg(s.thumb)}')"></div><img class="kb ${['k1','k2','k3','k4'][i%4]}" src="${safeImg(s.thumb)}" alt=""><div class="scap"><span>${dLabel(s.date)}${g?' · '+esc(g.title):''}</span>${s.caption?`<b>${esc(s.caption)}</b>`:''}</div></div>`}
  stage.innerHTML=html;stage.firstElementChild.classList.add('in');
  if(!s.title&&!s.end){fullPhoto(s).then(d=>{const im=stage.querySelector('img.kb');if(im&&d&&slides[i]===s){im.src=d;const bg=stage.querySelector('.sbg');if(bg)bg.style.backgroundImage=`url('${d}')`}});const nx=slides[i+1];if(nx&&nx.id)fullPhoto(nx)}
  if(!s.end&&!paused)timer=setTimeout(()=>show(i+1),DUR)}
 function close(){clearTimeout(timer);el.classList.remove('on');document.body.classList.remove('noscroll');document.removeEventListener('keydown',key);setTimeout(()=>el.remove(),300);SHOW=null}
 const key=e=>{if(e.key==='Escape')close();if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)};
 document.addEventListener('keydown',key);
 el.querySelector('.snext').onclick=()=>show(i+1);el.querySelector('.sprev').onclick=()=>show(i-1);
 el.addEventListener('click',e=>{if(e.target.closest('[data-act=showClose]'))close()});
 let hold=null;el.addEventListener('pointerdown',()=>{hold=setTimeout(()=>{paused=true;clearTimeout(timer);el.classList.add('paused')},250)});
 el.addEventListener('pointerup',()=>{clearTimeout(hold);if(paused){paused=false;el.classList.remove('paused');timer=setTimeout(()=>show(i+1),DUR/2)}});
 SHOW={close};show(0);el.querySelector('.sx').focus()}
/* ---------- cartões de memória ---------- */
function memoryCard(t){const P=photosOf(t),td=todayIn(t),during=td>=t.start&&td<=t.end,past=td>t.end;
 if(!P.length&&!during&&!past)return '';
 const today=P.filter(p=>p.date===td);
 if(past&&P.length){const c=coverOf(t);return `<button class="showcard" data-act="slideshow" style="background-image:url('${safeImg(c.thumb)}')"><span class="shade"></span><span class="in"><span class="plab">Relembrar</span><b>${esc(t.name)}</b><span>${P.length} fotos · toque para assistir</span></span><span class="play" aria-hidden="true">${PLAY}</span></button>`}
 return `<div class="memcard"><div class="mh"><span><b>Memórias</b><span>${during?(today.length?`${today.length} foto(s) de hoje`:'Ainda sem foto de hoje'):`${P.length} de ${PHOTO_LIMIT} fotos`}</span></span><a class="act" href="#/t/${t.id}/mais/fotos">Ver álbum</a></div>
 ${P.length?`<div class="strip">${P.slice(-8).reverse().map(p=>`<button class="ph" data-act="openPhoto" data-id="${p.id}">${thumbImg(p)}</button>`).join('')}</div>`:''}
 ${during||P.length?addPhotoBtn(t,during&&!today.length?'Adicionar a foto do dia':'Adicionar fotos','chip big'):''}</div>`}
function onThisDay(){const now=new Date(),md=`${pad(now.getMonth()+1)}-${pad(now.getDate())}`,y=now.getFullYear();
 return trips().filter(t=>isPast(t)&&photosOf(t).length&&+t.start.slice(0,4)<y).find(t=>{const a=t.start.slice(5),b=t.end.slice(5);return a<=b?md>=a&&md<=b:(md>=a||md<=b)})}

/* ================= FOTOS REAIS DO DESTINO (Wikimedia Commons, livres para uso com crédito) ================= */
const SEASON_W={inverno:['snow','nevado','nevada','winter','invierno','inverno'],verao:['summer','verano','sunset','atardecer','lago','beach'],outono:['autumn','otoño','outono','fall'],primavera:['spring','primavera']};
const SEASON_N={inverno:'Inverno',verao:'Verão',outono:'Outono',primavera:'Primavera'};
function seasonOf(t){const lat=t.lat;if(lat!=null&&Math.abs(lat)<15)return '';const m=+String(t.start).slice(5,7)||1;
 const north=['inverno','inverno','primavera','primavera','primavera','verao','verao','verao','outono','outono','outono','inverno'];
 const south=['verao','verao','outono','outono','outono','inverno','inverno','inverno','primavera','primavera','primavera','verao'];
 return (lat!=null&&lat>0?north:south)[m-1]}
const HERO_BAD=/(mapa|\bmap\b|mural|logo|escudo|bras[aã]o|\bflag\b|bandera|bandeira|plano |diagram|interior|retrato|portrait|estatua|statue|placa|cartel|\bsign\b|tumba|grave|document|detalle|detail|nieves|ticket|\bbus\b|[oô]nibus|metro|estaci[oó]n|station|aeropuerto|airport|museo|museum|insect|close-?up|macro|selfie|people|pessoas|protest|marcha|accident|acidente|fire|incendio|sign|signal|license|coat of arms|stamp|selo|book|livro|painting|pintura|drawing|dibujo|ascii|graffiti)/i;
const okHero=u=>/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(u||'');
async function commonsSearch(q){
 const u='https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch='+encodeURIComponent(q+' filetype:bitmap filew:>1800')+'&prop=imageinfo&iiprop=url%7Csize%7Cextmetadata&iiextmetadatafilter=Artist%7CLicenseShortName&iiurlwidth=1920';
 const j=await (await fetch(u)).json();
 return ((j.query||{}).pages||[]).map(p=>{const ii=(p.imageinfo||[])[0];if(!ii)return null;const em=ii.extmetadata||{};
  return {title:p.title||'',w:ii.width,h:ii.height,u:ii.thumburl||ii.url,page:ii.descriptionurl,by:stripHtml(em.Artist&&em.Artist.value),lic:(em.LicenseShortName&&em.LicenseShortName.value)||''}}).filter(c=>c&&okHero(c.u))}
async function wikiLead(city,country){try{
 const u=`https://pt.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrlimit=1&gsrsearch=${encodeURIComponent(city+' '+country)}&prop=pageimages&piprop=original%7Cname`;
 const j=await (await fetch(u)).json();const p=((j.query||{}).pages||[])[0];if(!p||!p.original)return [];
 const name=p.pageimage;const im=await commonsSearch(`intitle:"${String(name||'').replace(/_/g,' ').replace(/\.\w+$/,'')}"`).catch(()=>[]);
 const c=im.find(x=>x.title.replace(/^File:/,'').replace(/ /g,'_')===name)||{title:name,w:p.original.width,h:p.original.height,u:p.original.source,page:'https://pt.wikipedia.org/wiki/'+encodeURIComponent(p.title),by:'Wikipedia',lic:'ver página'};
 return okHero(c.u)?[{...c,lead:1}]:[]}catch(e){return []}}
function heroScore(c,season,city){const T=(c.title||'').toLowerCase();let s=0;const r=c.w/c.h;
 if(r<1.05)s-=8;else if(r>=1.3&&r<=1.95)s+=4;else if(r<=2.4)s+=1;else s-=2;
 if(c.w>=3000)s+=2;if(c.w>=4500)s+=1;if(HERO_BAD.test(T))s-=20;if(/panoramio/.test(T))s-=1;
 if(season&&SEASON_W[season].some(w=>T.includes(w)))s+=5;
 if(season==='verao'&&/snow|nevad|nieve|invierno|inverno|winter/.test(T))s-=6;
 if(season==='inverno'&&/summer|verano|ver[aã]o|playa|praia/.test(T))s-=3;
 if(city&&T.includes(city.toLowerCase()))s+=2;if(c.lead)s+=3;return s}
const heroBusy={},heroTried={};
async function findHeroesOld(t){const p=placeOf(t),city=p.city,country=t.country||p.rest||'',season=seasonOf(t);
 const qs=[...(season?SEASON_W[season].slice(0,3).map(w=>`intitle:"${city}" ${w}`):[]),`intitle:"${city}" panorama`,`intitle:"${city}" vista`,`"${city}" ${country} paisaje`,`intitle:"${city}"`];
 const res=await Promise.allSettled([...qs.map(q=>commonsSearch(q)),wikiLead(city,country)]);
 const seen=new Set(),all_=[];res.forEach(r=>{if(r.status==='fulfilled')r.value.forEach(c=>{if(!seen.has(c.u)){seen.add(c.u);all_.push(c)}})});
 return all_.map(c=>({...c,score:heroScore(c,season,city)})).filter(c=>c.score>-10).sort((a,b)=>b.score-a.score).slice(0,18)}
/* ---- v2: pontos turísticos do Wikidata (monumentos, paisagens) com a foto oficial de cada um ---- */
const THUMB_STEPS=[250,330,500,960,1280,1920];
const heroSized=(u,w)=>{if(!okHero(u))return '';const s=THUMB_STEPS.find(x=>x>=w)||1920;return /\/thumb\//.test(u)?u.replace(/\/\d+px-/,`/${s}px-`):u};
const heroSmall=u=>heroSized(u,500);
const stripHtml=h=>{try{const b=new DOMParser().parseFromString(String(h||''),'text/html').body;const txt=(b.textContent||'').replace(/\s+/g,' ').trim();
 const a=b.querySelector('a');if(a&&(/machine-readable|assumed/i.test(txt)||txt.length>40))return (a.textContent||'').trim().slice(0,40);return txt.slice(0,40)}catch(e){return ''}};
const WD_SKIP=new Set('Q1248784 Q644371 Q94993988 Q55488 Q31855 Q13226383 Q170584 Q5 Q4830453 Q3914 Q16917 Q43229 Q3918 Q131734 Q11707 Q1802963 Q7075 Q1195942 Q18674739 Q2001305 Q1497364'.split(' '));
const WD_TOWN=new Set('Q486972 Q15284 Q3957 Q532 Q515 Q1549591 Q5770918 Q5119 Q2039348 Q1093829'.split(' '));
const WD_NAT=new Set('Q8502 Q23397 Q211302 Q46169 Q34038 Q35666 Q40080 Q23442 Q185113 Q6017969 Q8072 Q33837 Q150784 Q190429 Q39816 Q47521 Q54050 Q4421 Q179049 Q1286517 Q473972'.split(' '));
const WD_HER=new Set('Q4989906 Q2977 Q16970 Q16560 Q23413 Q174782 Q570116 Q839954 Q9259 Q12280 Q12518 Q44539 Q32815 Q2319498 Q1081138 Q358 Q27686 Q57821 Q1440300 Q5003624 Q811979 Q17350442 Q1370598 Q2065736'.split(' '));
async function wdLandmarks(t){const city=placeOf(t).city;
 const q=`SELECT ?p ?pLabel ?img ?sl (GROUP_CONCAT(DISTINCT STRAFTER(STR(?ty),"entity/");separator=",") AS ?types) WHERE { SERVICE wikibase:around { ?p wdt:P625 ?loc . bd:serviceParam wikibase:center "Point(${+t.lon} ${+t.lat})"^^geo:wktLiteral . bd:serviceParam wikibase:radius "25" . } ?p wdt:P18 ?img ; wikibase:sitelinks ?sl . FILTER(?sl>=3) OPTIONAL{?p wdt:P31 ?ty} SERVICE wikibase:label { bd:serviceParam wikibase:language "pt,es,en". ?p rdfs:label ?pLabel } } GROUP BY ?p ?pLabel ?img ?sl ORDER BY DESC(?sl) LIMIT 45`;
 const j=await (await fetch('https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(q))).json();
 const seen=new Set(),L=[];
 for(const b of (j.results||{}).bindings||[]){const id=b.p.value;if(seen.has(id))continue;seen.add(id);const types=(b.types&&b.types.value||'').split(',').filter(Boolean);const name=b.pLabel?b.pLabel.value:'';
  if(types.some(x=>WD_SKIP.has(x))||/^Q\d+$/.test(name))continue;const isCity=name.toLowerCase().includes(city.toLowerCase())||city.toLowerCase().includes(name.toLowerCase());
  if(types.some(x=>WD_TOWN.has(x))&&!isCity)continue;
  const file=decodeURIComponent(b.img.value.split('/').pop()).replace(/_/g,' ');
  L.push({name,file,sl:+b.sl.value,nat:types.some(x=>WD_NAT.has(x)),her:types.some(x=>WD_HER.has(x)),city:isCity})}
 if(!L.length)return [];
 const info=await commonsFiles(L.slice(0,40).map(l=>l.file));
 return L.map(l=>{const c=info[l.file.toLowerCase()];return c?{...c,name:l.name,lm:1,base:Math.log2(l.sl+1)*2+(l.nat?3:0)+(l.her?3:0)+(l.city?2:0)}:null}).filter(Boolean)}
async function commonsFiles(files){const out={};for(let i=0;i<files.length;i+=40){
 const u='https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=imageinfo&iiprop=url%7Csize%7Cextmetadata&iiextmetadatafilter=Artist%7CLicenseShortName&iiurlwidth=1920&titles='+encodeURIComponent(files.slice(i,i+40).map(f=>'File:'+f).join('|'));
 const j=await (await fetch(u)).json();((j.query||{}).pages||[]).forEach(p=>{const ii=(p.imageinfo||[])[0];if(!ii)return;const em=ii.extmetadata||{};const c={title:p.title,w:ii.width,h:ii.height,u:ii.thumburl||ii.url,page:ii.descriptionurl,by:stripHtml(em.Artist&&em.Artist.value),lic:(em.LicenseShortName&&em.LicenseShortName.value)||''};
  if(okHero(c.u))out[String(p.title).replace(/^File:/,'').toLowerCase()]=c})}
 return out}
function lmScore(c,season){const T=(c.title||'').toLowerCase();let s=c.base||0;const r=c.w/c.h;
 if(r<0.8)s-=1.5;else if(r>2.6)s-=2;if(c.w<1200)s-=3;if(HERO_BAD.test(T)&&!c.season)s-=12;
 if(season&&SEASON_W[season].some(w=>T.includes(w)))s+=4;if(c.season)s+=6;
 if(season==='verao'&&/snow|nevad|nieve|winter|invierno|inverno/.test(T))s-=8;return s}
async function findHeroes(t){const season=seasonOf(t);
 if(t.lat==null)return findHeroesOld(t);
 let L=[];try{L=await wdLandmarks(t)}catch(e){}
 if(!L.length)return findHeroesOld(t);
 L=L.map(c=>({...c,score:lmScore(c,season)})).sort((a,b)=>b.score-a.score);
 if(season==='inverno'||season==='outono'){const words=season==='inverno'?['snow','nevado','invierno']:['autumn','otoño'];
  const top=L.slice(0,3);
  const res=await Promise.allSettled(top.flatMap(c=>words.slice(0,2).map(w=>commonsSearch(`intitle:"${c.name.replace(/"/g,'')}" ${w}`).then(r=>r.map(x=>({...x,name:c.name,lm:1,season:1,base:c.base}))))));
  res.forEach(r=>{if(r.status==='fulfilled')r.value.forEach(x=>{if(!L.some(y=>y.u===x.u))L.push({...x,score:lmScore(x,season)})})});
  L.sort((a,b)=>b.score-a.score)}
 return L.filter(c=>c.score>-5).slice(0,18)}
/* um círculo por lugar, com a melhor foto de cada */
function landmarks(t){const C=DB.ui['heroC:'+t.id]||[],seen=new Set(),out=[];C.forEach((c,i)=>{const k=c.name||c.u;if(!seen.has(k)){seen.add(k);out.push({...c,i})}});return out.slice(0,6)}
const heroKey=t=>`v2|${placeOf(t).city}|${seasonOf(t)}`;
async function ensureHero(t){if(!t||heroBusy[t.id]||!navigator.onLine)return;const h=t.hero;
 if(h&&(h.pin||h.key===heroKey(t)))return;if(Date.now()-(heroTried[t.id]||0)<6e5)return;heroBusy[t.id]=1;heroTried[t.id]=Date.now();
 try{if(t.lat==null){try{t=await geocode(t)}catch(e){}}const C=await findHeroes(t);DB.ui['heroC:'+t.id]=C;save();
  if(C[0]){const c=C[0];put({...get(t.id),hero:{u:c.u,page:c.page,by:c.by,lic:c.lic,name:c.name||'',key:heroKey(t)}},true);if(!sheetOpen()&&(R.page==='home'||R.trip===t.id||R.page==='mundo'))render()}}
 catch(e){}finally{heroBusy[t.id]=0}}
function heroOf(t,small){const h=t&&t.hero;if(!h)return '';if(h.mem){const p=get(h.mem);return p&&!p.del?(FULLC[p.id]&&!small?FULLC[p.id]:safeImg(p.thumb)):''}return small?heroSmall(h.u):(okHero(h.u)?h.u:'')}
const heroFull=t=>t&&t.hero&&t.hero.mem?` data-full="${esc(t.hero.mem)}"`:'';
const FULLC={};let upT=0;function upgradeFull(){clearTimeout(upT);upT=setTimeout(()=>document.querySelectorAll('img[data-full]').forEach(async im=>{const id=im.dataset.full;if(FULLC[id]){if(im.src!==FULLC[id])im.src=FULLC[id];return}const r=get(id);if(!r||r.del)return;try{const d=await fullPhoto(r);if(d&&d!==safeImg(r.thumb)){FULLC[id]=d;im.src=d}}catch(e){}}),30)}
const heroCredit=t=>{const h=t.hero;if(!h||h.mem||!okHero(h.u))return '';return `<a class="credit" href="${esc(h.page||'https://commons.wikimedia.org')}" target="_blank" rel="noopener">Foto: ${esc(h.by||'Wikimedia Commons')}${h.lic?' · '+esc(h.lic):''}</a>`};
async function pickHero(t){let C=DB.ui['heroC:'+t.id]||[];const P=photosOf(t);
 const render_=()=>`<p class="lsub" style="margin:4px 4px 12px">Fotos livres do Wikimedia Commons para ${esc(placeOf(t).city)}${seasonOf(t)?` no ${SEASON_N[seasonOf(t)].toLowerCase()}`:''}. Toque para usar como capa.</p>
 ${P.length?`<h2 class="h2" style="margin-top:6px">Das suas memórias</h2><div class="pgrid">${P.slice(0,6).map(p=>`<button class="ph" data-act="setHeroMem" data-id="${p.id}">${thumbImg(p)}</button>`).join('')}</div><h2 class="h2">Do destino</h2>`:''}
 ${C.length?`<div class="hgrid">${C.map((c,i)=>`<button class="hpick-i" data-act="setHero" data-i="${i}" aria-label="Usar foto ${i+1}"><img src="${esc(heroSmall(c.u))}" alt="" loading="lazy">${c.name?`<span>${esc(c.name)}</span>`:''}</button>`).join('')}</div>`:'<div class="busybox"><span class="spin"></span><p>Buscando fotos…</p></div>'}`;
 openSheet('Foto da viagem',render_());
 if(!C.length&&navigator.onLine){try{C=await findHeroes(t);DB.ui['heroC:'+t.id]=C;save();const sb=document.querySelector('#sheet .sb');if(sb)sb.innerHTML=C.length?render_():'<div class="empty"><b>Nenhuma foto encontrada</b>Confira se o destino está escrito como "Cidade, País".</div>'}catch(e){}}}

/* ================= CATEGORIAS ================= */
const CATS=[['flight','Voos','plane'],['stay','Hospedagem','bed'],['car','Carro','car'],['transfer','Transporte','bus'],['activity','Passeios','pin'],['food','Restaurantes','fork'],['doc','Documentos','flag'],['note','Notas','info']];
function catGrid(t){const its=all(t.id,'item');return `<div class="catgrid" role="navigation" aria-label="Categorias">${CATS.map(([k,n,i])=>{const c=its.filter(x=>x.type===k).length;return `<a href="#/t/${t.id}/mais/cat-${k}" class="cat"><span class="ci">${ic(i)}${c?`<i>${c}</i>`:''}</span><span>${n}</span></a>`}).join('')}</div>`}
function vCat(t,type){const C=CATS.find(c=>c[0]===type)||CATS[4];const its=sortedItems(t).filter(i=>i.type===type);const days=[...new Set(its.map(i=>i.date))];
 return `<div><h1 class="ltitle">${C[1]}</h1><p class="lsub">${its.length} ${its.length===1?'item':'itens'} nesta viagem.</p>
 ${days.map(d=>`<h2 class="h2">${dLabel(d)}</h2><div class="group">${its.filter(i=>i.date===d).map(i=>`<button class="row" data-act="openItem" data-id="${i.id}">${tile(i.type)}<span class="txt"><span class="tt">${esc(i.title)}</span><span class="dd">${esc(i.time||'')}${i.place?' · '+esc(i.place):''}${i.code?` · <span class="code">${esc(i.code)}</span>`:''}</span></span>${i.status==='pend'?'<span class="status s-pend">Pendente</span>':''}<span class="chev">${ic('chev')}</span></button>`).join('')}</div>`).join('')||`<div class="empty"><b>Nada em ${C[1].toLowerCase()} ainda</b>Adicione manualmente ou importe um voucher.</div>`}
 <button class="pbtn" data-act="newItemType" data-type="${type}">${ic('plus')}Adicionar ${C[1].toLowerCase()==='voos'?'voo':C[1].toLowerCase()==='notas'?'nota':TYPES[type].n.toLowerCase()}</button>
 <button class="pbtn ghost" data-act="importOpen">${ic('doc')}Importar voucher</button></div>`}
/* ritmo do dia: conta só passeios e voos (deslocamentos, refeições e notas não pesam) */
const density=n=>n>=5?['full','lotado']:n>=3?['busy','cheio']:n?['calm','tranquilo']:['','livre'];
const dayLoad=L=>L.filter(i=>['activity','flight'].includes(i.type)&&!/^(pouso|chegada)/i.test(i.title)).length;

/* ================= ADIÇÃO RÁPIDA ================= */
const QUICK_TYPES=[[/\b(voo|flight|vuelo|embarque)\b/i,'flight'],[/\b(hotel|check-?in|check-?out|pousada|hospedagem)\b/i,'stay'],[/\b(transfer|t[aá]xi|uber|cabify|[oô]nibus|bus|trem|metr[oô])\b/i,'transfer'],[/\b(carro|locadora|aluguel)\b/i,'car'],[/\b(jantar|almo[cç]o|caf[eé]|restaurante|lanche|pizza|parrilla|cervejaria|sorvete|brunch)\b/i,'food'],[/\b(documento|passaporte|seguro|visto)\b/i,'doc']];
function quickParse(txt){let s=String(txt).trim(),time='',money=null,type='activity';
 const tm=/(?:\b(?:às|as|at)\s*)?\b([01]?\d|2[0-3])\s?(?::|h)\s?([0-5]\d)?\b/i.exec(s);if(tm){time=`${String(tm[1]).padStart(2,'0')}:${tm[2]||'00'}`;s=s.replace(tm[0],' ')}
 const mm=/(R\$|US\$|U\$|ARS|USD|BRL|\$|€|EUR|CLP)\s?([\d.,]+)|([\d.,]+)\s?(reais|pesos|d[oó]lares|ARS|USD|BRL)/i.exec(s);
 if(mm){const cur=(mm[1]||mm[4]||'').toUpperCase(),raw=mm[2]||mm[3];money={v:num(raw),cur:/R\$|BRL|REAIS/.test(cur)?'BRL':/US|DOL/.test(cur)?'USD':/EUR|€/.test(cur)?'EUR':'LOC'};s=s.replace(mm[0],' ')}
 for(const [re,k] of QUICK_TYPES)if(re.test(s)){type=k;break}
 const title=s.replace(/\s+/g,' ').replace(/^(no|na|em|de)\s/i,'').trim();
 return {title:title.charAt(0).toUpperCase()+title.slice(1),time,type,money}}

/* ================= GRÁFICO DE GASTOS ================= */
const CHART_C=['#E4572E','#F3A712','#2E86AB','#7FB069','#8E5572','#3D5A80','#DB2B39','#C17C74','#5C9EAD','#A44A3F'];
function donut(t,E){const cats=(t.cats||[]).map((c,i)=>({...c,col:CHART_C[i%CHART_C.length],v:E.filter(e=>e.cat===c.id).reduce((s,e)=>s+toBRL(t,e),0)}));
 const other=E.filter(e=>!(t.cats||[]).some(c=>c.id===e.cat)).reduce((s,e)=>s+toBRL(t,e),0);if(other)cats.push({id:'_',name:'Sem categoria',col:'#9A9CA8',v:other});
 const tot=cats.reduce((s,c)=>s+c.v,0);if(!tot)return '';
 const R=54,C=2*Math.PI*R;let off=0;const segs=cats.filter(c=>c.v>0).map(c=>{const len=c.v/tot*C;const s=`<circle r="${R}" cx="70" cy="70" fill="none" stroke="${c.col}" stroke-width="18" stroke-dasharray="${Math.max(0,len-1.5)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"><title>${esc(c.name)}: ${brl0(c.v)}</title></circle>`;off+=len;return s}).join('');
 return `<div class="donut"><svg viewBox="0 0 140 140" role="img" aria-label="Divisão dos gastos por categoria">${segs}<text x="70" y="66" text-anchor="middle" class="dt">Total</text><text x="70" y="84" text-anchor="middle" class="dv">${esc(brl0(tot))}</text></svg>
 <div class="dleg">${cats.filter(c=>c.v>0).sort((a,b)=>b.v-a.v).map(c=>`<div><i style="background:${c.col}"></i><span>${esc(c.name)}</span><b>${Math.round(c.v/tot*100)}%</b></div>`).join('')}</div></div>`}

/* ================= SUGESTÕES DE MALA ================= */
const PACK={base:['Documentos de todos','Carregadores e power bank','Remédios de uso contínuo','Adaptador de tomada','Cópia digital das reservas'],
 inverno:['Casaco impermeável','Segunda pele (térmica)','Luvas e gorro','Meias grossas','Bota impermeável','Hidratante e protetor labial'],
 verao:['Protetor solar','Óculos de sol e boné','Roupa de banho','Garrafinha de água','Repelente'],
 outono:['Casaco leve','Roupas em camadas','Guarda-chuva compacto'],primavera:['Casaco leve','Guarda-chuva compacto','Antialérgico'],
 praia:['Saída de praia','Chinelo','Bolsa estanque para celular'],neve:['Óculos para neve','Calça impermeável','Protetor solar (reflexo da neve)'],
 lagos:['Tênis de trilha','Corta-vento','Toalha de secagem rápida'],cidade:['Tênis confortável para caminhar','Mochila pequena'],deserto:['Lenço para poeira','Hidratante','Lanterna'],campo:['Tênis de trilha','Repelente'],
 criancas:['Lanches e brinquedos para o voo','Fraldas e lenços','Termômetro e antitérmico infantil','Muda de roupa extra na mochila']};
function packSuggest(t){const s=seasonOf(t),sc=sceneOf(t),kids=all(t.id,'person').some(p=>/\banos?\b|mes(es)?|beb[eê]/i.test(p.note||''));
 return [...new Set([...PACK.base,...(PACK[s]||[]),...(PACK[sc]||[]),...(kids?PACK.criancas:[])])]}

/* ================= QUERO CONHECER ================= */
const wishes=()=>all('_g','wish');
async function geoName(name){try{const g=await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name.split(',')[0].trim())}&count=1&language=pt`)).json();const r=(g.results||[])[0];return r?{lat:+r.latitude.toFixed(3),lon:+r.longitude.toFixed(3),country:r.country||'',cc:r.country_code||''}:null}catch(e){return null}}
async function addWish(name){const r=await geoName(name);put({coll:'wish',trip:'_g',name,lat:null,lon:null,country:'',cc:'',...(r||{})});return !!r}
let wishTried=0;function locateWishes(){if(!navigator.onLine||Date.now()-wishTried<6e5)return;const W=wishes().filter(w=>w.lat==null);if(!W.length)return;wishTried=Date.now();
 Promise.all(W.map(async w=>{const r=await geoName(w.name);if(r)put({...get(w.id),...r},true);return r})).then(x=>{if(x.some(Boolean)&&R.page==='mundo'&&!sheetOpen())render()})}
const flag=cc=>/^[A-Za-z]{2}$/.test(cc||'')?String.fromCodePoint(...[...cc.toUpperCase()].map(c=>127397+c.charCodeAt(0))):'';

/* ================= COMPARTILHAR E IMPRIMIR O ROTEIRO ================= */
function tripText(t){const its=sortedItems(t);const days=[...new Set(its.map(i=>i.date))];
 return `${t.name} · ${dShort(t.start)} a ${dShort(t.end)}\n\n`+days.map(d=>`${dLabel(d)}\n`+its.filter(i=>i.date===d).map(i=>`  ${i.time||'--:--'}  ${i.title}${i.place?' ('+i.place+')':''}`).join('\n')).join('\n\n')+'\n\nFeito com Viazza'}
function printTrip(t){let el=$('#print');if(!el){el=document.createElement('div');el.id='print';document.body.appendChild(el)}
 const its=sortedItems(t),days=[...new Set(its.map(i=>i.date))],img=heroOf(t);
 el.innerHTML=`<div class="pr-cover">${img?`<img src="${esc(img)}" alt="">`:''}<div><h1>${esc(t.name)}</h1><p>${esc(t.dest||'')} · ${dLabel(t.start)} a ${dLabel(t.end)}</p></div></div>
 ${days.map(d=>{const g=all(t.id,'day').find(x=>x.date===d);return `<section><h2>${dLabel(d)}${g?` · ${esc(g.title)}`:''}</h2><table>${its.filter(i=>i.date===d).map(i=>`<tr><td>${esc(i.time||'')}</td><td><b>${esc(i.title)}</b>${i.place?`<br><small>${esc(i.place)}</small>`:''}${i.code?`<br><small>Código ${esc(i.code)}</small>`:''}</td></tr>`).join('')}</table></section>`}).join('')}
 <p class="pr-foot">Gerado pelo Viazza em ${new Date().toLocaleDateString('pt-BR')}</p>`;
 setTimeout(()=>window.print(),300)}

/* ================= 4.0 · CLIMA POR DIA ================= */
function dayWx(t,date){const w=(DB.ui.wx||{})[t.id];if(!w||w.v!==2)return null;const d=w.days.find(x=>x[0]===date);if(!d||d[3]==null)return null;
 const ahead=Math.round((dObj(date)-dObj(todayIn(t)))/864e5);return {code:d[1],tmax:d[2],tmin:d[3],pop:d[4]||0,uv:d[5]||0,far:ahead>7}}
function wxLine(t,date){const w=dayWx(t,date);
 if(!w){const ahead=Math.round((dObj(date)-dObj(todayIn(t)))/864e5);return ahead>15?`<div class="dwx muted">${ic('cloud')}Previsão disponível a partir de ${dShort(addDays(date,-15))}</div>`:''}
 const [i,l]=WX(w.code);return `<div class="dwx">${ic(i)}<span>${l}</span><b>${w.tmax}°</b><span class="mn">${w.tmin}°</span>${w.pop>=20?`<span class="pp">${ic('rain')}${w.pop}%</span>`:''}${w.uv>=6?`<span class="pp">UV ${Math.round(w.uv)}</span>`:''}${w.far?'<em>previsão de longo prazo, pode mudar</em>':''}</div>`}
function peopleFlags(t){const N=all(t.id,'person').map(p=>(p.note||'')+' '+(p.age||'')).join(' | ').toLowerCase();
 return {kids:/\b([1-9]|1[0-2])\s*anos?\b|criança|filho|filha/.test(N),baby:/\bmes(es)?\b|beb[eê]|\b[01]\s*ano\b/.test(N)}}
const wearFor=(t,i)=>ViazzaRules.wear(dayWx(t,i.date),[i.title,i.place,i.note].join(' '),{season:seasonOf(t),...peopleFlags(t)});
function wearBox(t,i,w){const src=w.fonte==='previsão'?`Com base na previsão para ${dShort(i.date)}`:w.fonte==='estação'?`Com base no ${SEASON_N[seasonOf(t)].toLowerCase()} em ${placeOf(t).city} (previsão ainda indisponível)`:'Sugestão geral';
 return `<h2 class="h2">O que vestir e levar</h2><div class="wearbox">${w.vista.length?`<div><span class="k">${ic('people')}Vista</span><div class="chips">${w.vista.map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</div></div>`:''}${w.leve.length?`<div><span class="k">${ic('suitcase')}Leve</span><div class="chips">${w.leve.map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</div></div>`:''}<p class="note">${esc(src)}. São sugestões; confira as orientações do passeio.</p></div>`}

/* ================= 4.0 · ITEM: CARTÃO DE DETALHES ================= */
const itemEnd=(t,i)=>new Date(at(t,i.date,i.time).getTime()+((+i.dur||60)*6e4));
const itemPast=(t,i)=>!!(i.time&&!i.done&&!['note','doc','stay','home'].includes(i.type)&&itemEnd(t,i)<new Date());
const fmtMin=m=>{m=Math.max(0,Math.round(m));return m<60?`${m} min`:`${Math.floor(m/60)}h${m%60?String(m%60).padStart(2,'0'):''}`};
function viewItem(t,i){if(!i||i.del)return;const ty=TYPES[i.type]||TYPES.note,past=itemPast(t,i),w=['activity','flight','car','transfer'].includes(i.type)?wearFor(t,i):null;
 const mapU=safeUrl(i.map)||(i.place?`https://maps.apple.com/?q=${encodeURIComponent(i.place)}`:''),lk=safeUrl(i.link);let host='';try{host=lk?new URL(lk).hostname:''}catch(e){}
 openSheet(ty.n,`<div class="iv">
 <div class="ivh">${tile(i.type)}<div><span class="k">${esc(dLabel(i.date))}${i.time?' · '+esc(i.time):''}${i.dur?' · '+fmtMin(+i.dur):''}</span><h2>${esc(i.title)}</h2></div></div>
 ${i.by?`<p class="ivby">Alterado por ${esc(i.by)} · ${esc(new Date(i.ts).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}))}</p>`:''}
 <div class="ivst">${i.done?'<span class="status s-ok">Realizado</span>':past?'<span class="status s-pend">Já passou · foi realizado?</span>':''}${i.status==='ok'?'<span class="status s-ok">Confirmado</span>':i.status==='pend'?'<span class="status s-pend">A confirmar</span>':i.status==='sug'?'<span class="status s-sug">Sugestão</span>':''}${i.crit?'<span class="status s-est">Horário crítico</span>':''}</div>
 ${intel(t).filter(a=>a.ids.includes(i.id)&&a.lvl!=='info'&&a.kind!=='pendente').map(a=>`<div class="ivwarn ${a.lvl}">${ic('bolt')}<div><b>${esc(a.tt)}</b><span>${esc(a.dd)}</span></div></div>`).join('')}
 ${i.code?`<button class="ivcode" data-act="copy" data-v="${esc(i.code)}"><span>Código da reserva · toque para copiar</span><b>${esc(i.code)}</b></button>`:''}
 ${i.place||lk||i.note||!['note','doc','home'].includes(i.type)?`<div class="group">${i.place||hasGeo(i)?`<a class="row" href="${esc(hasGeo(i)?`https://maps.apple.com/?daddr=${i.lat},${i.lon}&dirflg=d`:mapU)}" target="_blank" rel="noopener"><span class="tile t-moss">${ic('map')}</span><span class="txt"><span class="tt">${esc(i.place||'Local marcado')}</span><span class="dd">Como chegar (Apple Maps)</span></span><span class="chev">${ic('chev')}</span></a>`:''}${!['note','doc','home'].includes(i.type)?`<button class="row" data-act="${hasGeo(i)?'showOnMap':'pickMap'}" data-id="${i.id}"><span class="tile t-sky">${ic('pin')}</span><span class="txt"><span class="tt">${hasGeo(i)?'Ver no mapa do roteiro':'Marcar no mapa'}</span><span class="dd">${hasGeo(i)?(i.geoS==='auto'?'Local achado pelo endereço · confira':i.geoS==='manual'?'Local marcado por você':'Local do link do mapa'):'Para ver no mapa e calcular distâncias'}</span></span><span class="chev">${ic('chev')}</span></button>`:''}${hasGeo(i)?`<button class="row" data-act="pickMap" data-id="${i.id}"><span class="txt"><span class="dd" style="color:var(--acc);font-weight:700">Corrigir o local</span></span></button>`:''}${lk?`<a class="row" href="${esc(lk)}" target="_blank" rel="noopener"><span class="tile">${ic('link')}</span><span class="txt"><span class="tt">Abrir link</span><span class="dd">${esc(host)}</span></span><span class="chev">${ic('chev')}</span></a>`:''}${i.note?`<div class="row"><span class="txt"><span class="dd ivnote">${esc(i.note)}</span></span></div>`:''}</div>`:''}
 ${w?wearBox(t,i,w):''}
 ${['note','home'].includes(i.type)?'':`<button class="donetog ${i.done?'on':''}" data-act="markDone" data-id="${i.id}" aria-pressed="${!!i.done}"><span class="ck">${ic('check')}</span><span class="txt"><b>${i.done?'Realizado':'Marcar como realizado'}</b><span>${i.done?'Toque para desmarcar':'Para acompanhar o que já foi feito na viagem'}</span></span></button>`}
 <div class="ivacts"><button data-act="editItem" data-id="${i.id}">${ic('edit')}<span>Editar</span></button><button data-act="dupItem" data-id="${i.id}">${ic('doc')}<span>Duplicar</span></button>${i.time?`<button data-act="icsItem" data-id="${i.id}">${ic('bell')}<span>Lembrete</span></button>`:''}</div>
 <h2 class="h2">Anexos <span class="hint">ficam neste aparelho</span></h2><div class="group" id="anx" data-item="${i.id}"><div class="row"><span class="txt"><span class="dd">Carregando…</span></span></div></div>
 <h2 class="h2">Mudar de dia</h2><div class="mvdays" role="group" aria-label="Mudar de dia">${dayRange(t.start,t.end).map(d=>`<button data-act="moveDay" data-id="${i.id}" data-d="${d}" aria-pressed="${d===i.date}"><span>${WD[dObj(d).getUTCDay()]}</span><b>${dObj(d).getUTCDate()}</b></button>`).join('')}</div>
 ${(i.status==='sug'||i.status==='pend')&&!['note','home'].includes(i.type)?`<button class="pbtn" data-act="confirmItem" data-id="${i.id}">${ic('check')}Marcar como confirmado</button>`:''}
 <button class="pbtn danger" data-act="delItem" data-id="${i.id}">${ic('trash')}Apagar</button></div>`);
 renderAnx(i.id)}
function moveItem(t,i,patch,label){const prev={...i};put({...i,...patch},true);render();toast(label,true,{label:'Desfazer',fn:()=>{put(prev,true);render()}})}

/* lembretes: arquivo de calendário com alarmes (o iPhone avisa mesmo com o app fechado) */
const icsEsc=s=>String(s||'').replace(/([,;\\])/g,'\\$1').replace(/\n/g,'\\n');
const icsZ=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
function icsEvent(t,i){const s=i.time?at(t,i.date,i.time):null,al=m=>['BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${icsEsc(i.title)}`,`TRIGGER:-PT${m}M`,'END:VALARM'];
 const alarms=s?[...al(60),...(i.type==='flight'||i.crit?al(180):[])]:[];
 return ['BEGIN:VEVENT',`UID:${i.id}@viazza`,`DTSTAMP:${icsZ(new Date())}`,s?`DTSTART:${icsZ(s)}`:`DTSTART;VALUE=DATE:${i.date.replace(/-/g,'')}`,s?`DTEND:${icsZ(itemEnd(t,i))}`:`DTEND;VALUE=DATE:${addDays(i.date,1).replace(/-/g,'')}`,`SUMMARY:${icsEsc(i.title)}`,i.place?`LOCATION:${icsEsc(i.place)}`:'',`DESCRIPTION:${icsEsc([i.code?'Código: '+i.code:'',i.note].filter(Boolean).join('\n'))}`,...alarms,'END:VEVENT'].filter(Boolean).join('\r\n')}
function icsFile(t,items,name){return {text:`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Viazza//PT-BR\r\nCALSCALE:GREGORIAN\r\nX-WR-CALNAME:${icsEsc(t.name)}\r\n${items.map(i=>icsEvent(t,i)).join('\r\n')}\r\nEND:VCALENDAR\r\n`,name:name.replace(/[^\w-]+/g,'-').toLowerCase()+'.ics'}}
async function shareIcs(f,label){const blob=new Blob([f.text],{type:'text/calendar'});
 try{const file=new File([blob],f.name,{type:'text/calendar'});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:label});return}}catch(e){if(e&&e.name==='AbortError')return}
 download(f.text,'text/calendar',f.name);toast(`${label}: abra o arquivo e toque em Adicionar`)}
function exportIcs(t){shareIcs(icsFile(t,sortedItems(t),t.name||'viagem'),'Calendário da viagem')}

/* ================= 4.0 · ANEXOS (vouchers, bilhetes) — só neste aparelho ================= */
const ANX={db(){return new Promise((res,rej)=>{const r=indexedDB.open('viazza-anexos',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})},
 async run(mode,fn){const db=await this.db();return new Promise((res,rej)=>{const tx=db.transaction('f',mode),q=fn(tx.objectStore('f'));tx.oncomplete=()=>{db.close();res(q&&q.result)};tx.onerror=()=>{db.close();rej(tx.error)}})},
 add(item,file){if(file.size>25e6){toast('Arquivo muito grande (máx. 25 MB)',false);return Promise.resolve()}return this.run('readwrite',s=>s.put({id:uid(),item,name:file.name||'arquivo',type:file.type||'application/octet-stream',size:file.size,blob:file,ts:Date.now()}))},
 async list(item){return ((await this.run('readonly',s=>s.getAll()))||[]).filter(x=>x.item===item)},
 get(id){return this.run('readonly',s=>s.get(id))},del(id){return this.run('readwrite',s=>s.delete(id))}};
async function renderAnx(item){const el=$('#anx');if(!el||el.dataset.item!==item)return;let L=[];try{L=await ANX.list(item)}catch(e){}
 const kb=n=>n>1e6?(n/1e6).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1e3))+' KB';
 el.innerHTML=L.map(a=>`<div class="row"><span class="tile ${/pdf/.test(a.type)?'t-rose':'t-sky'}">${ic(/pdf/.test(a.type)?'doc':'cam')}</span><button class="txt" data-act="anxOpen" data-id="${a.id}" style="all:unset;flex:1;display:grid;cursor:pointer"><span class="tt">${esc(a.name)}</span><span class="dd">${kb(a.size)} · toque para abrir</span></button><button class="mini-del" data-act="anxDel" data-id="${a.id}" data-item="${item}" aria-label="Remover ${esc(a.name)}">${ic('trash')}</button></div>`).join('')
 +`<label class="row anxadd"><span class="tile">${ic('plus')}</span><span class="txt"><span class="tt">Anexar voucher, bilhete ou ingresso</span><span class="dd">PDF ou foto</span></span><input type="file" accept="application/pdf,image/*" data-act="anxAdd" data-item="${item}" hidden multiple></label>`}

/* ================= 4.0 · AGORA: em breve e já aconteceu ================= */
function nudges(t){const its=sortedItems(t),now=new Date();let h='';
 const soon=its.filter(i=>i.time&&!i.done&&!['note','doc'].includes(i.type)).map(i=>({i,m:(at(t,i.date,i.time)-now)/6e4})).find(x=>x.m>-20&&x.m<=180);
 if(soon)h+=`<button class="nudge" data-act="openItem" data-id="${soon.i.id}">${tile(soon.i.type)}<span class="txt"><span class="k">${soon.m<=0?'Acontecendo agora':'Daqui a '+fmtMin(soon.m)}</span><span class="tt">${esc(soon.i.title)}</span>${soon.i.place?`<span class="dd">${esc(soon.i.place)}</span>`:''}</span><span class="chev">${ic('chev')}</span></button>`;
 const due=its.filter(i=>itemPast(t,i)&&(now-itemEnd(t,i))<4*864e5).slice(-3);
 if(due.length)h+=`<h2 class="h2">Já aconteceu?</h2><div class="group">${due.map(i=>`<div class="row"><span class="time">${esc(i.time)}</span>${tile(i.type)}<button class="txt" data-act="openItem" data-id="${i.id}" style="all:unset;flex:1;display:grid;gap:1px;cursor:pointer"><span class="tt">${esc(i.title)}</span><span class="dd">${esc(dShort(i.date))} · marque se foi realizado</span></button><button class="chip" data-act="markDone" data-id="${i.id}">${ic('check')}Realizado</button></div>`).join('')}</div>`;
 h+=prepCard(t)+intelHtml(t);
 const ca=cofreAlerts(t);if(ca.length)h+=`<h2 class="h2">Documentos</h2><div class="group">${ca.map(a=>`<a class="row" href="#/t/${t.id}/mais/cofre"><span class="tile t-rose">${ic('flag')}</span><span class="txt"><span class="tt">${esc(a.tt)}</span><span class="dd">${esc(a.dd)}</span></span><span class="chev">${ic('chev')}</span></a>`).join('')}</div>`;
 return h}

/* ================= 4.0 · ARRASTAR NO ROTEIRO ================= */
const DRAG={};
function dragStart(){const c=DRAG.cand;if(!c||!c.row.isConnected)return;const t=T();if(!t)return;
 const rows=[...document.querySelectorAll('.tl .tli')],i0=rows.indexOf(c.row);if(i0<0)return;
 DRAG.on=1;DRAG.t=t;DRAG.rows=rows;DRAG.i0=i0;DRAG.to=i0;DRAG.mode='';DRAG.rects=rows.map(r=>{const b=r.getBoundingClientRect();return {top:b.top+scrollY,h:b.height}});
 DRAG.sy=scrollY;c.row.classList.add('lift');document.body.classList.add('dragging');
 const days=dayRange(t.start,t.end),cur=c.row.dataset.date,ix=days.indexOf(cur);DRAG.prevD=days[ix-1]||'';DRAG.nextD=days[ix+1]||'';
 const z=document.createElement('div');z.className='dzs';z.innerHTML=`${DRAG.prevD?`<div class="dz l"><span>${ic('back')}${WD[dObj(DRAG.prevD).getUTCDay()]} ${dObj(DRAG.prevD).getUTCDate()}</span></div>`:''}${DRAG.nextD?`<div class="dz r"><span>${WD[dObj(DRAG.nextD).getUTCDay()]} ${dObj(DRAG.nextD).getUTCDate()}${ic('chev')}</span></div>`:''}`;document.body.appendChild(z);DRAG.z=z;
 try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
 DRAG.raf=requestAnimationFrame(dragTick)}
function dragTick(){if(!DRAG.on)return;const y=DRAG.y;if(y<130)scrollBy(0,-9);else if(y>innerHeight-150)scrollBy(0,9);DRAG.raf=requestAnimationFrame(dragTick);dragPaint()}
function dragMove(x,y){if(!DRAG.on)return;DRAG.x=x;DRAG.y=y;dragPaint()}
function dragPaint(){const c=DRAG.cand,x=DRAG.x,y=DRAG.y;if(x==null)return;const dx=x-c.x,dy=y-c.y+(scrollY-DRAG.sy);
 c.row.style.transform=`translate(${dx*.35}px,${dy}px) scale(1.03)`;
 let mode='',dayD='';const hit=document.elementFromPoint(x,y),chip=hit&&hit.closest('.seg [data-act=day]');
 if(chip&&chip.dataset.d!==c.row.dataset.date){mode='day';dayD=chip.dataset.d}else if(dx<-90&&DRAG.prevD&&x<90){mode='day';dayD=DRAG.prevD}else if(dx>90&&DRAG.nextD&&x>innerWidth-90){mode='day';dayD=DRAG.nextD}
 document.querySelectorAll('.seg .droptgt').forEach(b=>b.classList.remove('droptgt'));if(chip&&mode==='day')chip.classList.add('droptgt');
 if(DRAG.z){DRAG.z.querySelector('.l')?.classList.toggle('on',mode==='day'&&dayD===DRAG.prevD&&!chip);DRAG.z.querySelector('.r')?.classList.toggle('on',mode==='day'&&dayD===DRAG.nextD&&!chip)}
 DRAG.mode=mode;DRAG.day=dayD;
 const py=y+scrollY;let to=0;DRAG.rects.forEach((r,j)=>{if(j!==DRAG.i0&&py>r.top+r.h/2)to++});DRAG.to=mode?DRAG.i0:to;
 const h=DRAG.rects[DRAG.i0].h;DRAG.rows.forEach((r,j)=>{if(j===DRAG.i0)return;const oj=j<DRAG.i0?j:j-1;let s=0;if(!mode){if(j>DRAG.i0&&oj<DRAG.to)s=-h;else if(j<DRAG.i0&&oj>=DRAG.to)s=h}r.style.transform=s?`translateY(${s}px)`:''});
 const lab=c.row.querySelector('.time');if(lab){if(mode){lab.textContent=`${WD[dObj(dayD).getUTCDay()]} ${dObj(dayD).getUTCDate()}`}else{const n=dragNeighbors();lab.textContent=DRAG.to===DRAG.i0?(c.row.dataset.time||'—'):ViazzaRules.dropTime(n[0],n[1],c.row.dataset.time)||'—'}}}
function dragNeighbors(){const others=DRAG.rows.filter((r,j)=>j!==DRAG.i0).map(r=>r.dataset.time||''),k=DRAG.to;return [others[k-1]||'',others[k]||'']}
function dragEnd(commit){if(!DRAG.on)return;cancelAnimationFrame(DRAG.raf);const c=DRAG.cand,t=DRAG.t,i=get(c.row.dataset.id);DRAG.on=0;DRAG.t0=Date.now();
 document.body.classList.remove('dragging');DRAG.z&&DRAG.z.remove();document.querySelectorAll('.seg .droptgt').forEach(b=>b.classList.remove('droptgt'));
 DRAG.rows.forEach(r=>{r.style.transform='';r.classList.remove('lift')});
 if(!commit||!i){render();return}
 const fixed=i.code||['flight','stay'].includes(i.type);
 if(DRAG.mode==='day'&&DRAG.day){moveItem(t,i,{date:DRAG.day},`Movido para ${dLabel(DRAG.day)}${fixed?' · confira a reserva':''}`);return}
 if(DRAG.to===DRAG.i0){render();return}
 const n=dragNeighbors(),nt=ViazzaRules.dropTime(n[0],n[1],i.time);if(!nt||nt===i.time){render();return}
 moveItem(t,i,{time:nt},`Novo horário: ${nt}${fixed?' · horário de reserva, confira':''}`)}
document.addEventListener('pointerdown',e=>{const row=e.target.closest('.tl .tli');if(!row||e.button>0||e.target.closest('[data-act=toggleDone]'))return;
 DRAG.cand={row,x:e.clientX,y:e.clientY};clearTimeout(DRAG.timer);DRAG.timer=setTimeout(dragStart,e.pointerType==='mouse'?260:380)});
document.addEventListener('pointermove',e=>{if(DRAG.on){dragMove(e.clientX,e.clientY);return}if(DRAG.cand&&Math.hypot(e.clientX-DRAG.cand.x,e.clientY-DRAG.cand.y)>9){clearTimeout(DRAG.timer);DRAG.cand=null}},{passive:true});
document.addEventListener('pointerup',()=>{clearTimeout(DRAG.timer);if(DRAG.on)dragEnd(true);DRAG.cand=null});
document.addEventListener('pointercancel',()=>{clearTimeout(DRAG.timer);if(DRAG.on&&!DRAG.touch)dragEnd(false);if(!DRAG.on)DRAG.cand=null});
document.addEventListener('touchmove',e=>{if(DRAG.on){e.preventDefault();DRAG.touch=1;const p=e.touches[0];dragMove(p.clientX,p.clientY)}},{passive:false});
document.addEventListener('touchend',()=>{if(DRAG.on&&DRAG.touch){DRAG.touch=0;dragEnd(true);DRAG.cand=null}});
document.addEventListener('contextmenu',e=>{if(e.target.closest('.tl .tli'))e.preventDefault()});

/* ================= 4.0 · GASTOS: lançamento em poucos toques ================= */
const amt=s=>ViazzaRules.parseExpense(String(s||'')).v;
function guessCat(t){const h=new Date().getHours(),ids=(t.cats||[]).map(c=>c.id);return (h>=11&&h<=15||h>=19&&h<=23)&&ids.includes('comida')?'comida':DB.ui['lcat:'+t.id]&&ids.includes(DB.ui['lcat:'+t.id])?DB.ui['lcat:'+t.id]:ids[0]||''}
function xconv(t){const o=$('#xconv');if(!o)return;const v=amt(($('#xv')||{}).value),cur=fv('cur');o.textContent=isFinite(v)&&v>0&&cur!=='BRL'?`≈ ${brl(toBRL(t,{v,cur}))}`:isFinite(v)&&v>0?'':'Digite o valor'}
function sheetExp(t,e){const td=todayIn(t),isNew=!e;
 e=e||{desc:'',v:'',cur:DB.ui['lcur:'+t.id]||t.loc||'BRL',cat:guessCat(t),date:td>=t.start&&td<=t.end?td:t.start,payer:DB.ui['lby:'+t.id]||DB.cfg.name||'',pay:DB.ui['lpay:'+t.id]||''};
 const curs=[...new Set([t.loc,'BRL','USD'].filter(Boolean))],people=all(t.id,'person').map(p=>p.name).filter(Boolean),cds=cards().map(c=>c.name);
 const chips=(name,list,v)=>`<div class="xchips" role="radiogroup">${list.map(([k,n])=>`<button type="button" data-act="xPick" data-n="${name}" data-v="${esc(k)}" aria-pressed="${k===v}">${esc(n)}</button>`).join('')}</div><input type="hidden" name="${name}" value="${esc(v)}">`;
 openSheet(e.id?'Editar gasto':'Novo gasto',`<div class="xamt"><div class="xcur">${chips('cur',curs.map(c=>[c,c]),e.cur)}</div>
 <input id="xv" name="v" inputmode="decimal" placeholder="0" value="${e.v===''?'':esc(String(e.v).replace('.',','))}" aria-label="Valor" autocomplete="off" enterkeyhint="done"><div id="xconv" class="xconv" aria-live="polite"></div></div>
 <div class="xcats">${(t.cats||[]).map(c=>`<button type="button" data-act="xPick" data-n="cat" data-v="${esc(c.id)}" aria-pressed="${c.id===e.cat}">${ic(CATIC[c.id]||'wallet')}<span>${esc(c.name)}</span></button>`).join('')}</div><input type="hidden" name="cat" value="${esc(e.cat)}">
 <div class="group form">${F('Descrição','desc',e.desc,{ph:'Opcional · ex.: almoço na Colonia Suiza'})}${F('Dia','date',e.date,{type:'date'})}</div>
 ${people.length?`<div class="xrow"><span>Quem pagou</span>${chips('payer',people.map(p=>[p,p]),e.payer||e.by||'')}</div>`:''}
 ${cds.length?`<div class="xrow"><span>Pago com</span>${chips('pay',[['','Não informar'],...cds.map(c=>[c,c])],e.pay||'')}</div>`:''}
 ${e.id?`<button class="pbtn danger" data-act="delExp" data-id="${e.id}">${ic('trash')}Apagar gasto</button>`:''}`,
 ()=>{const v=amt(fv('v'));if(!isFinite(v)||v<=0){toast('Digite o valor',false);return false}
  const cat=fv('cat'),desc=fv('desc')||((t.cats||[]).find(c=>c.id===cat)||{}).name||'Gasto';
  Object.assign(DB.ui,{['lcur:'+t.id]:fv('cur'),['lby:'+t.id]:fv('payer'),['lpay:'+t.id]:fv('pay'),['lcat:'+t.id]:cat});
  put({...e,coll:'exp',trip:t.id,desc,v,cur:fv('cur'),cat,date:fv('date')||e.date,payer:fv('payer')||e.payer||e.by||'',pay:fv('pay')});toast(e.id?'Gasto atualizado':`${fv('cur')} ${v.toLocaleString('pt-BR')} lançado`)},e.id?'Salvar':'Lançar');
 setTimeout(()=>{xconv(t);const x=$('#xv');if(x&&isNew)x.focus()},360)}

/* ================= 4.0 · CARTEIRA ================= */
const WFIL=[['all','Tudo'],['flight','Voos'],['stay','Hospedagem'],['car','Carro'],['act','Passeios'],['doc','Seguro e docs']];
const wIn=(i,f)=>f==='all'||(f==='act'?['activity','food','transfer'].includes(i.type):i.type===f);
function wpass(t,i,big){const s=[i.title,i.code,i.place,i.note,TYPES[i.type]?.n].join(' ').toLowerCase();let mid='';
 if(i.type==='flight'){const m=String(i.title).split(/\s*(?:→|->)\s*/);if(m.length===2)mid=`<div class="wr"><span>${esc(m[0].replace(/^.*·\s*/,''))}</span><i>${ic('plane')}</i><span>${esc(m[1])}</span></div>`}
 return `<div class="wp ${big?'big':''} ty-${esc(i.type)}" data-act="openItem" data-id="${i.id}" data-s="${esc(s)}" role="button" tabindex="0"><div class="w1">${tile(i.type)}<span class="k">${esc(TYPES[i.type]?.n||'Reserva')}</span><span class="when">${esc(dShort(i.date))}${i.time?' · '+esc(i.time):''}</span></div>
 <div class="wt">${esc(mid?String(i.title).split('·')[0]:i.title)}</div>${mid}${i.place&&!mid?`<div class="wpl">${ic('pin')}${esc(i.place)}</div>`:''}
 <div class="wc">${i.code?`<button class="wcode" data-act="copy" data-v="${esc(i.code)}" aria-label="Copiar código ${esc(i.code)}"><span>Código</span><b>${esc(i.code)}</b></button>`:'<span class="nocode">Sem código</span>'}${i.done?'<span class="status s-ok">Feito</span>':i.status==='pend'?'<span class="status s-pend">Pendente</span>':''}</div></div>`}
function vCarteira(t){const f=DB.ui['wf:'+t.id]||'all',q=DB.ui['wq:'+t.id]||'';
 const its=sortedItems(t).filter(i=>i.code||['flight','stay','car','doc'].includes(i.type)),now=new Date(),next=its.find(i=>!i.done&&at(t,i.date,i.time||'23:59')>=now);
 const L=its.filter(i=>wIn(i,f)&&!(f==='all'&&next&&i.id===next.id)),P=all(t.id,'person'),I=all(t.id,'info'),bc=bestCard(t);
 const R2=(href,i,c,tt,dd)=>`<a class="row" href="${href}"><span class="tile ${c}">${ic(i)}</span><span class="txt"><span class="tt">${tt}</span>${dd?`<span class="dd">${dd}</span>`:''}</span><span class="chev">${ic('chev')}</span></a>`;
 return `<div><h1 class="ltitle">Carteira</h1><p class="lsub">Reservas, bilhetes e documentos da viagem num lugar só.</p>
 <div class="wsearch">${ic('search')}<input type="search" data-act="wq" placeholder="Buscar código, voo, hotel, lugar…" value="${esc(q)}" aria-label="Buscar na carteira" autocomplete="off"></div>
 <div class="wfil" role="group" aria-label="Filtrar">${WFIL.map(([k,n])=>{const c=its.filter(i=>wIn(i,k)).length;return c||k==='all'?`<button data-act="wf" data-f="${k}" aria-pressed="${k===f}">${n}<i>${c}</i></button>`:''}).join('')}</div>
 ${f==='all'&&next?`<h2 class="h2 wsec">Próxima</h2>${wpass(t,next,1)}`:''}
 ${L.length?`<h2 class="h2 wsec">${f==='all'?'Todas as reservas':WFIL.find(x=>x[0]===f)[1]}</h2><div class="wps">${L.map(i=>wpass(t,i)).join('')}</div>`:its.length?'':`<div class="empty"><b>Nenhuma reserva ainda</b>Importe o PDF ou o print do voucher e ele aparece aqui, com o código pronto para copiar.<button class="pbtn" data-act="importOpen" style="margin-top:12px">${ic('doc')}Importar reserva</button></div>`}
 <p class="wnone hidden">Nada encontrado para essa busca.</p>
 <h2 class="h2">Documentos pessoais</h2>${cofreEntry(t)}
 <h2 class="h2">Também na carteira</h2><div class="group">${R2(`#/t/${t.id}/mais/pagar`,'card','t-lup','Como pagar',bc&&bc.name?`Melhor agora: ${esc(bc.name)}`:'Compare seus cartões e contas')}${R2(`#/t/${t.id}/mais/pessoas`,'people','t-sky','Viajantes',P.length?P.map(x=>esc(x.name)).join(', '):'Ninguém cadastrado')}${R2(`#/t/${t.id}/mais/info`,'info','t-moss','Informações úteis',I.length?`${I.length} anotação(ões)`:'Endereços, telefones, emergência')}</div>
 <button class="pbtn ghost" data-act="exportIcs">${ic('bell')}Lembretes de toda a viagem no Calendário</button></div>`}
function wFilter(){const q=(DB.ui['wq:'+R.trip]||'').toLowerCase().trim();let n=0;document.querySelectorAll('.wp').forEach(p=>{const ok=!q||p.dataset.s.includes(q);p.classList.toggle('hidden',!ok);if(ok)n++});
 document.querySelectorAll('.wsec').forEach(h=>h.classList.toggle('hidden',!!q));const e=$('.wnone');if(e)e.classList.toggle('hidden',!q||n>0)}

/* ================= 4.0 · COFRE DE DOCUMENTOS (só neste aparelho, criptografado) ================= */
let CM=null;
async function cofreMeta(force){if(!window.ViazzaCofre||!ViazzaCofre.supported()||!ViazzaCofre.isSetup())return CM=[];if(CM&&!force)return CM;try{CM=await ViazzaCofre.list()}catch(e){CM=[]}return CM}
const DOCT=['Passaporte','RG','CNH','Seguro viagem','Autorização de viagem (menor)','Certidão de nascimento','Carteira de vacinação','Visto','Outro'];
function cofreAlerts(t){if(!CM)return [];const out=[];CM.forEach(d=>{const m=d.meta;if(!m.exp)return;const who=m.person?` de ${m.person}`:'';
 if(m.exp<t.end&&m.exp>=todayIn(t))out.push({tt:`${m.type}${who} vence ${m.exp<t.start?'antes':'durante'} a viagem`,dd:`Validade: ${dLabel(m.exp)}`});
 else if(m.exp<todayIn(t))out.push({tt:`${m.type}${who} está vencido`,dd:`Venceu em ${dLabel(m.exp)}`});
 else if(m.exp<addDays(t.end,183))out.push({tt:`${m.type}${who} vence até 6 meses depois da volta`,dd:'Alguns destinos exigem validade mínima. Confira as regras do país.'})});return out}
function cofreEntry(t){if(!window.ViazzaCofre||!ViazzaCofre.supported())return '<p class="note">Este navegador não oferece criptografia para o cofre.</p>';
 const n=(CM||[]).length,on=ViazzaCofre.isOpen();
 return `<a class="cofre-e" href="#/t/${t.id}/mais/cofre"><span class="ce-i">${ic('lock')}</span><span class="txt"><span class="tt">${ViazzaCofre.isSetup()?(on?'Cofre aberto':'Cofre fechado'):'Criar cofre de documentos'}</span><span class="dd">${ViazzaCofre.isSetup()?`${n} ${n===1?'documento':'documentos'} · só neste aparelho, com senha`:'Passaportes, RG, seguro e autorizações, protegidos por senha e guardados só neste aparelho'}</span></span><span class="chev">${ic('chev')}</span></a>`}
function vCofre(t){const C=window.ViazzaCofre;if(!C||!C.supported())return `<div><h1 class="ltitle">Cofre</h1><div class="empty"><b>Indisponível</b>Este navegador não oferece criptografia.</div></div>`;
 if(CM===null){cofreMeta().then(()=>R.sub==='cofre'&&render());}
 const head=`<h1 class="ltitle">Documentos</h1><p class="lsub">Guardados só neste aparelho e criptografados com a sua senha. Não vão para a planilha, para o Drive nem para o GitHub.</p>`;
 if(!C.isSetup())return `<div>${head}<div class="cofre-hero">${ic('lock')}<b>Crie a senha do cofre</b><p>Use uma senha que só você saiba, com pelo menos 6 caracteres. Se esquecê-la, não há como recuperar os documentos; dá para apagar o cofre e começar de novo.</p><button class="pbtn" data-act="cofreSetup">${ic('lock')}Criar cofre</button></div></div>`;
 if(!C.isOpen())return `<div>${head}<div class="cofre-hero">${ic('lock')}<b>Cofre fechado</b><p>${(CM||[]).length} ${(CM||[]).length===1?'documento guardado':'documentos guardados'}. O cofre fecha sozinho depois de alguns minutos sem uso.</p><button class="pbtn" data-act="cofreOpen">Abrir com a senha</button></div>${cofreAlertsHtml(t)}</div>`;
 const by={};(CM||[]).forEach(d=>{(by[d.meta.person||'Sem pessoa']=by[d.meta.person||'Sem pessoa']||[]).push(d)});
 return `<div>${head}${cofreAlertsHtml(t)}${Object.keys(by).length?Object.entries(by).map(([p,L])=>`<h2 class="h2">${esc(p)}</h2><div class="group">${L.map(d=>`<button class="row" data-act="cofreDoc" data-id="${esc(d.id)}"><span class="tile t-rose">${ic('flag')}</span><span class="txt"><span class="tt">${esc(d.meta.type)}</span><span class="dd">${d.meta.exp?'Validade '+esc(dLabel(d.meta.exp)):'Sem validade informada'}</span></span><span class="chev">${ic('chev')}</span></button>`).join('')}</div>`).join(''):'<div class="empty"><b>Cofre vazio</b>Adicione o passaporte ou o RG de cada viajante, o seguro e as autorizações.</div>'}
 <button class="pbtn" data-act="cofreAdd">${ic('plus')}Adicionar documento</button><button class="pbtn ghost" data-act="cofreLock">${ic('lock')}Fechar o cofre</button><button class="pbtn danger" data-act="cofreReset">${ic('trash')}Apagar o cofre</button></div>`}
const cofreAlertsHtml=t=>{const a=cofreAlerts(t);return a.length?`<div class="group">${a.map(x=>`<div class="row"><span class="tile t-rose">${ic('flag')}</span><span class="txt"><span class="tt">${esc(x.tt)}</span><span class="dd">${esc(x.dd)}</span></span></div>`).join('')}</div>`:''};
function readFile(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(f)})}
async function shrinkImg(f){if(!/^image\//.test(f.type)||f.size<1.5e6)return readFile(f);const bmp=await createImageBitmap(f);const k=Math.min(1,2200/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.86)}
function sheetCofreDoc(t,doc){doc=doc||{meta:{type:'Passaporte',person:'',exp:''},secret:{num:'',note:'',files:[]}};const P=all(t.id,'person').map(p=>p.name).filter(Boolean);
 openSheet(doc.id?'Editar documento':'Novo documento',`<div class="group form">${F('Tipo','ctype',doc.meta.type,{sel:DOCT.map(x=>[x,x])})}${P.length?F('Viajante','cperson',doc.meta.person,{sel:[['',''],...P.map(p=>[p,p])]}):F('Viajante','cperson',doc.meta.person,{ph:'Nome'})}${F('Número','cnum',doc.secret.num||'',{ph:'Opcional'})}${F('Validade','cexp',doc.meta.exp,{type:'date'})}${F('Anotações','cnote',doc.secret.note||'',{area:1})}</div>
 <h2 class="h2">Fotos ou PDF</h2><div class="group"><label class="row anxadd"><span class="tile">${ic('cam')}</span><span class="txt"><span class="tt">Escolher arquivos</span><span class="dd" id="cfn">${(doc.secret.files||[]).length?`${doc.secret.files.length} arquivo(s) guardado(s)`:'Foto da página do documento ou PDF'}</span></span><input type="file" name="cfiles" accept="image/*,application/pdf" multiple hidden></label></div><p class="note">Tudo é criptografado antes de ser salvo neste aparelho.</p>`,
 async()=>{const input=$('#sheet [name=cfiles]'),files=[...(input&&input.files||[])];let saved=doc.secret.files||[];
  if(files.length){try{saved=[...saved,...await Promise.all(files.map(async f=>({name:f.name,type:/^image\//.test(f.type)&&f.size>=1.5e6?'image/jpeg':f.type,data:await shrinkImg(f)})))]}catch(e){toast('Não foi possível ler o arquivo',false);return false}}
  try{await ViazzaCofre.put({id:doc.id,meta:{type:fv('ctype'),person:fv('cperson'),exp:fv('cexp')},secret:{num:fv('cnum'),note:fv('cnote'),files:saved}});await cofreMeta(true);closeSheet();render();toast('Documento guardado no cofre')}catch(e){toast(e.message||'Não foi possível salvar',false)}return false})}
async function viewCofreDoc(t,id){let d;try{d=await ViazzaCofre.get(id)}catch(e){toast('Abra o cofre de novo',false);render();return}if(!d)return;const s=d.secret;
 openSheet(d.meta.type,`<div class="iv"><div class="ivh"><span class="tile t-rose">${ic('flag')}</span><div><span class="k">${esc(d.meta.person||'')}</span><h2>${esc(d.meta.type)}</h2></div></div>
 ${s.num?`<button class="ivcode" data-act="copy" data-v="${esc(s.num)}"><span>Número · toque para copiar</span><b>${esc(s.num)}</b></button>`:''}
 <div class="group">${d.meta.exp?`<div class="row"><span class="txt"><span class="tt">Validade</span><span class="dd">${esc(dLabel(d.meta.exp))}</span></span></div>`:''}${s.note?`<div class="row"><span class="txt"><span class="dd ivnote">${esc(s.note)}</span></span></div>`:''}</div>
 <div class="cdocs">${(s.files||[]).map((f,k)=>/^data:image\/(jpeg|png|webp)/.test(f.data)?`<img src="${f.data}" alt="${esc(f.name)}">`:`<button class="pbtn ghost" data-act="cofrePdf" data-id="${esc(id)}" data-k="${k}">${ic('doc')}Abrir ${esc(f.name)}</button>`).join('')}</div>
 <div class="ivacts"><button data-act="cofreEdit" data-id="${esc(id)}">${ic('edit')}<span>Editar</span></button><button data-act="cofreDel" data-id="${esc(id)}">${ic('trash')}<span>Apagar</span></button></div></div>`)}
function dataUrlBlob(u){const [h,b]=u.split(',');const m=/data:([^;]+)/.exec(h);const bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:m?m[1]:'application/octet-stream'})}
function passSheet(title,label,confirm,fn){openSheet(title,`<div class="group form"><label><span>Senha</span><input type="password" name="p1" autocomplete="${confirm?'new-password':'current-password'}" minlength="6" aria-label="Senha do cofre"></label>${confirm?`<label><span>Repita</span><input type="password" name="p2" autocomplete="new-password" aria-label="Repita a senha"></label>`:''}</div>${confirm?'<p class="note">Sem recuperação: guarde essa senha com cuidado.</p>':''}`,async()=>{const a=$('#sheet [name=p1]').value,b=confirm?$('#sheet [name=p2]').value:a;if(a.length<6){toast('Use pelo menos 6 caracteres',false);return false}if(a!==b){toast('As senhas não conferem',false);return false}return fn(a)},label)}

/* ================= 4.1 · MAPA DO ROTEIRO ================= */
let MAP=null;
const PIN_LBL={stay:'H',flight:'✈',car:'C',transfer:'T'};
function coordsFromUrl(u){u=String(u||'');const m=/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/.exec(u)||/[?&](?:q|ll|daddr|query|destination)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/.exec(u);return m?[+m[1],+m[2]]:null}
const hasGeo=i=>i&&i.lat!=null&&i.lon!=null&&isFinite(i.lat)&&isFinite(i.lon);
function stayFor(t,date){return sortedItems(t).filter(i=>i.type==='stay'&&i.date<=date).pop()||null}
const GEOQ={busy:0,list:[]};
function geocodeQueue(t,its){its.forEach(i=>{if(!i||hasGeo(i)||(!i.place&&!i.map))return;if(i.geoQ===(i.place||i.map))return;if(!GEOQ.list.some(x=>x.id===i.id))GEOQ.list.push({id:i.id,trip:t.id})});runGeo()}
async function nominatim(q,t){const near=t.lat!=null?`&viewbox=${(+t.lon-1.2).toFixed(3)},${(+t.lat+1.2).toFixed(3)},${(+t.lon+1.2).toFixed(3)},${(+t.lat-1.2).toFixed(3)}`:'';
 const city=placeOf(t).city,qq=q.includes(',')||q.toLowerCase().includes(city.toLowerCase())?q:`${q}, ${city}`;
 const j=await (await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=pt${near}&q=${encodeURIComponent(qq)}`)).json();
 return j&&j[0]?{lat:+j[0].lat,lon:+j[0].lon,name:j[0].display_name||''}:null}
async function runGeo(){if(GEOQ.busy||!navigator.onLine)return;GEOQ.busy=1;let changed=0;
 while(GEOQ.list.length){const {id,trip}=GEOQ.list.shift(),i=get(id),t=get(trip);if(!i||!t||hasGeo(i))continue;
  const u=coordsFromUrl(i.map);let r=u?{lat:u[0],lon:u[1]}:null;
  if(!r&&i.place){try{r=await nominatim(i.place,t)}catch(e){}await new Promise(z=>setTimeout(z,1100))}
  const cur=get(id);if(!cur||hasGeo(cur))continue;
  put({...cur,...(r?{lat:+r.lat.toFixed(5),lon:+r.lon.toFixed(5),geoS:u?'link':'auto'}:{}),geoQ:cur.place||cur.map},true);if(r)changed++}
 GEOQ.busy=0;if(changed&&R.tab==='plano'&&DB.ui['pv:'+R.trip]==='map'&&!sheetOpen())render()}
function planMapHtml(t,sel,list){const scope=DB.ui['ms:'+t.id]||'day',its=scope==='all'?sortedItems(t):list,st=stayFor(t,sel);
 const loc=its.filter(hasGeo),miss=its.filter(i=>!hasGeo(i)&&!['note','doc','home'].includes(i.type));
 let prev=null;const rows=its.map((i,k)=>{let gap='';if(scope==='day'&&hasGeo(i)){if(prev){const d=ViazzaRules.km(prev,i);gap=`<div class="mgap">${ic('route')}${d<1?Math.round(d*1000)+' m':d.toFixed(d<10?1:0).replace('.',',')+' km'} em linha reta</div>`}prev=i}
  return `${gap}<div class="row mrow" data-id="${i.id}"><span class="mnum ty-${esc(i.type)}">${hasGeo(i)?(scope==='day'?k+1:dObj(i.date).getUTCDate()):'·'}</span><button class="txt" data-act="${hasGeo(i)?'mfocus':'pickMap'}" data-id="${i.id}" style="all:unset;flex:1;min-width:0;display:grid;gap:1px;cursor:pointer"><span class="tt">${esc(i.title)}</span><span class="dd">${scope==='all'?esc(dShort(i.date))+' · ':''}${esc(i.time||'')}${hasGeo(i)?(i.place?' · '+esc(i.place):''):' · sem local, toque para marcar'}</span></button><button class="chip" data-act="openItem" data-id="${i.id}" aria-label="Detalhes de ${esc(i.title)}">${ic('info')}</button></div>`}).join('');
 const route=loc.filter(i=>i.type!=='flight');
 return `<div class="mscope" role="group" aria-label="Mostrar no mapa"><button data-act="mscope" data-v="day" aria-pressed="${scope==='day'}">${esc(dShort(sel))}</button><button data-act="mscope" data-v="all" aria-pressed="${scope==='all'}">Viagem toda</button></div>
 <div class="mapwrap"><div id="pmap" class="pmap" role="application" aria-label="Mapa do roteiro"></div><div id="mcard" class="mcard2 hidden"></div></div>
 ${st&&scope==='day'&&!list.some(i=>i.id===st.id)?`<p class="mstay">${ic('bed')}Base do dia: ${esc(st.title)}${hasGeo(st)?'':' · sem local no mapa'}</p>`:''}
 <div class="group mlist">${rows||`<div class="row"><span class="txt"><span class="dd">Nada neste dia.</span></span></div>`}</div>
 ${miss.length?`<p class="note">${miss.length} ${miss.length===1?'item sem local':'itens sem local'}: o Viazza procura pelo endereço quando há internet; se não achar, toque no item para marcar no mapa.</p>`:''}
 ${route.length>1&&scope==='day'?`<a class="pbtn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/${route.map(i=>i.lat+','+i.lon).join('/')}">${ic('route')}Rota do dia no Google Maps (tempos reais)</a>`:''}`}
function mountPlanMap(t){const el=$('#pmap');if(!el||!window.ViazzaMapa)return;if(MAP){MAP.destroy();MAP=null}
 const scope=DB.ui['ms:'+t.id]||'day',sel=DB.ui['day:'+t.id],its=sortedItems(t).filter(i=>scope==='all'||i.date===sel),st=stayFor(t,sel);
 MAP=ViazzaMapa.create(el,{center:[+t.lat||-15,+t.lon||-50],zoom:t.lat!=null?11:4,onPick:id=>mapPick(t,id)});
 const L=its.map((i,k)=>({i,k})).filter(x=>hasGeo(x.i)).map(({i,k})=>({id:i.id,lat:i.lat,lon:i.lon,title:i.title,label:PIN_LBL[i.type]||(scope==='day'?k+1:dObj(i.date).getUTCDate()),cls:'ty-'+i.type+(i.done?' done':'')}));
 if(st&&hasGeo(st)&&scope==='day'&&!L.some(m=>m.id===st.id))L.push({id:st.id,lat:st.lat,lon:st.lon,title:st.title,label:'H',cls:'ty-stay base'});
 MAP.setMarkers(L).setRoute(scope==='day'?its.filter(i=>hasGeo(i)&&i.type!=='flight').map(i=>[i.lat,i.lon]):[]);
 if(L.length)MAP.fit(48);
 const f=DB.ui.mapFocus;if(f&&L.some(m=>m.id===f)){MAP.focus(f,15);mapPick(t,f);DB.ui.mapFocus=''}
 geocodeQueue(t,its.concat(st?[st]:[]))}
function mapPick(t,id){const i=get(id),c=$('#mcard');if(!i||!c)return;MAP&&MAP.select(id);
 document.querySelectorAll('.mrow').forEach(r=>r.classList.toggle('on',r.dataset.id===id));
 c.classList.remove('hidden');c.innerHTML=`${tile(i.type)}<div class="txt"><span class="k">${esc(dShort(i.date))}${i.time?' · '+esc(i.time):''}</span><b>${esc(i.title)}</b>${i.geoS==='auto'?'<span class="dd">Local achado pelo endereço; confira</span>':''}</div><div class="mca"><button class="chip" data-act="openItem" data-id="${i.id}">Detalhes</button><a class="chip solid" target="_blank" rel="noopener" href="https://maps.apple.com/?daddr=${i.lat},${i.lon}&dirflg=d">Como chegar</a></div>`}
/* marcar o local de um item no mapa, ou buscar um endereço */
function pickMap(t,i){let pt=hasGeo(i)?[i.lat,i.lon]:null,m=null;
 openSheet('Marcar no mapa',`<form class="wsearch" data-act="mapSearch">${ic('search')}<input name="mq" type="search" placeholder="Buscar endereço ou lugar" value="${esc(i.place||'')}" autocomplete="off" enterkeyhint="search" aria-label="Buscar endereço"></form>
 <div id="smap" class="pmap small" role="application" aria-label="Toque no mapa para marcar"></div><p class="note" id="smapn">Toque no mapa para marcar o local de “${esc(i.title)}”.</p>`,
 ()=>{if(!pt){toast('Toque no mapa para marcar o local',false);return false}put({...get(i.id),lat:+pt[0].toFixed(5),lon:+pt[1].toFixed(5),geoS:'manual',geoQ:i.place||i.map||''});toast('Local marcado')},'Salvar');
 setTimeout(()=>{const el=$('#smap');if(!el)return;m=ViazzaMapa.create(el,{center:pt||[+t.lat||-15,+t.lon||-50],zoom:pt?15:(t.lat!=null?12:4),onTap:(la,lo)=>{pt=[la,lo];m.setMarkers([{id:'p',lat:la,lon:lo,label:'',cls:'ty-'+i.type}]);const n=$('#smapn');if(n)n.textContent='Local marcado. Toque em Salvar.'}});if(pt)m.setMarkers([{id:'p',lat:pt[0],lon:pt[1],label:'',cls:'ty-'+i.type}]);pickMap.m=m;pickMap.set=(la,lo)=>{pt=[la,lo];m.setMarkers([{id:'p',lat:la,lon:lo,label:'',cls:'ty-'+i.type}]).focus('p',16)}},380)}

/* ================= 4.1 · INTELIGÊNCIA DA VIAGEM ================= */
function intel(t){const its=sortedItems(t),wx={};dayRange(t.start,t.end).forEach(d=>{const w=dayWx(t,d);if(w)wx[d]={pop:w.pop}});
 const E=all(t.id,'exp'),budget=(t.cats||[]).map(c=>({name:c.name,budget:+c.budget||0,spent:E.filter(e=>e.cat===c.id).reduce((s,e)=>s+toBRL(t,e),0)}));
 return ViazzaRules.analyze(its,{start:t.start,end:t.end,wx,budget})}
const LVL={alta:['t-rose','Importante'],media:['t-sun','Atenção'],info:['t-sky','Dica']};
function alertRow(a){return `<button class="row" data-act="${a.ids[0]?'openItem':'noop'}" data-id="${a.ids[0]||''}"><span class="tile ${LVL[a.lvl][0]}">${ic(a.lvl==='info'?'info':'bolt')}</span><span class="txt"><span class="tt">${esc(a.tt)}</span><span class="dd">${esc(a.dd)}</span></span>${a.ids[0]?`<span class="chev">${ic('chev')}</span>`:''}</button>`}
function intelHtml(t){const A=intel(t).filter(a=>phaseOf(t)!=='depois'||a.kind==='orcamento');if(!A.length)return '';const top=A.filter(a=>a.lvl!=='info').slice(0,3),rest=A.length-top.length;
 return top.length||rest?`<h2 class="h2">De olho na viagem${A.length>3?`<button class="act" data-act="intelAll">Ver ${A.length}</button>`:''}</h2><div class="group">${(top.length?top:A.slice(0,2)).map(alertRow).join('')}</div>`:''}
function prepData(t){const P=all(t.id,'person'),C=all(t.id,'check'),docsP=new Set((CM||[]).map(d=>d.meta.person).filter(Boolean));
 return ViazzaRules.prep({items:sortedItems(t),checks:{done:C.filter(c=>c.done).length,total:C.length},docs:docsP.size||(CM||[]).length,persons:P.length,docTypes:(CM||[]).map(d=>d.meta.type),na:t.prepNA||[]})}
function prepCard(t){if(phaseOf(t)!=='antes')return '';const p=prepData(t),miss=p.parts.filter(x=>!x.na&&x.v<1).sort((a,b)=>b.w-a.w).slice(0,3).map(x=>x.n);
 return `<button class="prep" data-act="prepSheet">${ring(p.pct/100)}<span class="pv">${p.pct}%</span><span class="txt"><span class="k">Preparação da viagem</span><span class="tt">${p.pct>=90?'Quase tudo pronto':p.pct>=60?'Bem encaminhada':'Ainda tem coisa para resolver'}</span>${miss.length?`<span class="dd">Falta: ${esc(miss.join(', '))}</span>`:''}</span><span class="chev">${ic('chev')}</span></button>`}
function prepSheet(t){const p=prepData(t);
 openSheet('Preparação',`<p class="lsub" style="margin:2px 4px 12px">O índice pesa mais o que é crítico: passagens, hospedagem e documentos valem mais que passeios. Desligue o que não se aplica a esta viagem.</p>
 <div class="group">${p.parts.map(x=>`<div class="row prow ${x.na?'na':''}"><span class="txt"><span class="tt">${esc(x.n)} <span class="w">${'●'.repeat(x.w)}</span></span><span class="dd">${esc(x.na?'Não se aplica':x.dd)}</span>${x.na?'':`<div class="bar"><i style="width:${Math.round(x.v*100)}%"></i></div>`}</span><label class="na"><input type="checkbox" class="ck" data-act="prepNA" data-k="${x.k}" ${x.na?'':'checked'} aria-label="${esc(x.n)} se aplica"></label></div>`).join('')}</div>
 <p class="note">Documentos contam os viajantes com documento no cofre deste aparelho.</p>`)}

/* ================= IMPORTAR VOUCHER ================= */
const loadScript=src=>new Promise((ok,bad)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>bad(new Error('Não foi possível carregar '+src));document.head.appendChild(s)});
let PDFJS=null;
async function pdfLib(){if(PDFJS)return PDFJS;PDFJS=await import(new URL('js/vendor/pdf.min.mjs',location.href).href);PDFJS.GlobalWorkerOptions.workerSrc=new URL('js/vendor/pdf.worker.min.mjs',location.href).href;return PDFJS}
async function ocr(img,status){
 if(!navigator.onLine)throw new Error('A leitura de imagens precisa de internet na primeira vez.');
 await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
 status('Lendo o texto da imagem…');
 const w=await Tesseract.createWorker(['por','spa','eng'],1,{logger:m=>{if(m.status==='recognizing text')status(`Lendo o texto da imagem… ${Math.round(m.progress*100)}%`)}});
 try{const r=await w.recognize(img);return r.data.text}finally{w.terminate()}}
async function fileToCanvas(file){const url=URL.createObjectURL(file);try{const im=new Image();im.src=url;await im.decode();const k=Math.min(1,2200/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(url)}}
async function extractText(file,status){
 const name=(file.name||'').toLowerCase(),type=file.type||'';
 if(type==='application/pdf'||name.endsWith('.pdf')){
  status('Abrindo o PDF…');const lib=await pdfLib();const doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
  let text='';const n=Math.min(doc.numPages,8);
  for(let i=1;i<=n;i++){const pg=await doc.getPage(i);const tc=await pg.getTextContent();let line='';tc.items.forEach(it=>{line+=it.str+(it.hasEOL?'\n':' ')});text+=line+'\n'}
  if(text.replace(/\s/g,'').length>60)return text;
  status('O PDF é uma imagem. Lendo com reconhecimento de texto…');let all='';
  for(let i=1;i<=Math.min(n,3);i++){const pg=await doc.getPage(i);const vp=pg.getViewport({scale:2});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;all+=await ocr(c,status)+'\n'}
  return all}
 if(type.startsWith('image/')||/\.(png|jpe?g|heic|webp)$/.test(name)){status('Preparando a imagem…');let src;try{src=await fileToCanvas(file)}catch(e){throw new Error('Formato de imagem não suportado. Tire um print da tela e importe o print.')}return ocr(src,status)}
 const raw=await file.text();return /<html|<body|<div/i.test(raw)?new DOMParser().parseFromString(raw,'text/html').body.innerText:raw.replace(/=\r?\n/g,'');
}
function openImport(t){
 openSheet('Importar reserva',`<p class="lsub" style="margin:4px 4px 14px">O Viazza lê vouchers de voo, hotel, carro e passeio e preenche tudo para você revisar.</p>
 <div class="group"><label class="row" style="cursor:pointer"><span class="tile">${ic('doc')}</span><span class="txt"><span class="tt">Arquivo ou foto</span><span class="dd">PDF do voucher, print da tela ou foto do papel</span></span><span class="chev">${ic('chev')}</span><input type="file" accept="application/pdf,image/*,.txt,.eml,.html" multiple data-act="importFile" class="fileover" aria-label="Escolher arquivo ou foto"></label>
 <button class="row" data-act="importPaste"><span class="tile t-sun">${ic('edit')}</span><span class="txt"><span class="tt">Colar texto</span><span class="dd">Copie o e-mail de confirmação e cole aqui</span></span><span class="chev">${ic('chev')}</span></button>
 <button class="row" data-act="newItemManual"><span class="tile t-ink">${ic('plus')}</span><span class="txt"><span class="tt">Preencher manualmente</span><span class="dd">Voo, hospedagem, passeio, nota…</span></span><span class="chev">${ic('chev')}</span></button></div>
 <p class="note">Os arquivos são lidos no próprio celular e não são guardados nem enviados. A leitura de fotos usa um componente baixado da internet na primeira vez.</p>`)}
function busySheet(msg){openSheet('Importar reserva',`<div class="busybox" role="status"><span class="spin" aria-hidden="true"></span><p id="busyMsg">${esc(msg)}</p></div>`)}
async function importFiles(t,files){
 busySheet('Preparando…');const st=m=>{const e=$('#busyMsg');if(e)e.textContent=m};
 let items=[],errs=[],kinds=[];
 for(const f of files){try{const text=await extractText(f,st);const r=ViazzaVoucher.parse(text,{year:+t.start.slice(0,4),start:t.start});kinds.push(r.kind);items.push(...r.items.map(x=>({...x,_f:f,src:f.name||'arquivo'})))}catch(e){errs.push(`${f.name||'Arquivo'}: ${e.message||e}`)}}
 reviewImport(t,items,errs)}
function isDup(t,x){const key=s=>String(s||'').toUpperCase().replace(/\s+/g,'');const fl=(/\b([A-Z0-9]{2})\s?(\d{2,4})\b/.exec(x.type==='flight'?x.title:'')||[]).slice(1).join('');
 return all(t.id,'item').some(i=>i.date===x.date&&((fl&&key(i.title).includes(fl))||(x.code&&key(i.code)===key(x.code)&&i.type===x.type&&(i.time||'')===(x.time||''))||key(i.title)===key(x.title)))}
function reviewImport(t,items,errs=[]){
 items=items.map(x=>({...x,dup:isDup(t,x)}));
 const TYP=Object.entries(TYPES).filter(([k])=>k!=='home').map(([k,v])=>[k,v.n]);
 if(!items.length){openSheet('Importar reserva',`<div class="empty"><b>Não encontramos uma reserva</b>${errs.length?esc(errs.join(' · ')):'O texto não tinha datas ou dados de voo, hotel ou carro que o Viazza reconheça.'}</div><button class="pbtn" data-act="importPaste">${ic('edit')}Colar o texto</button><button class="pbtn ghost" data-act="newItemManual">${ic('plus')}Preencher manualmente</button>`);return}
 openSheet(`Revisar ${items.length} ${items.length===1?'item':'itens'}`,`<p class="lsub" style="margin:4px 4px 12px">Confira os dados lidos. Desmarque o que não quiser adicionar.</p>${errs.length?`<p class="note warn">${esc(errs.join(' · '))}</p>`:''}
 ${items.map((x,i)=>`<div class="rev" data-i="${i}"><label class="revh"><input type="checkbox" class="ck" name="on_${i}" ${x.dup?'':'checked'} aria-label="Adicionar este item">${tile(x.type)}<span class="txt"><span class="tt">${esc(TYPES[x.type]?.n||'Item')}</span><span class="dd">${esc(x.src||'')}</span></span>${x.dup?'<span class="status s-est">Já está no plano</span>':''}</label>
 <div class="group form">${F('Tipo','ty_'+i,x.type,{sel:TYP})}${F('Título','ti_'+i,x.title,{req:1})}${F('Data','da_'+i,x.date,{type:'date'})}${F('Hora','ho_'+i,x.time,{type:'time'})}${F('Local','pl_'+i,x.place)}${F('Código','co_'+i,x.code)}${F('Anotações','no_'+i,x.note,{area:1})}</div></div>`).join('')}`,
 ()=>{let n=0,first='';for(let i=0;i<items.length;i++){if(!fv('on_'+i))continue;const f={type:fv('ty_'+i),title:fv('ti_'+i),date:fv('da_'+i),time:fv('ho_'+i),place:fv('pl_'+i),code:fv('co_'+i),note:fv('no_'+i)};
   if(!f.title||!f.date){toast(`Item ${i+1}: preencha título e data`,false);return false}}
  for(let i=0;i<items.length;i++){if(!fv('on_'+i))continue;const f={coll:'item',trip:t.id,type:fv('ty_'+i),title:fv('ti_'+i),date:fv('da_'+i),time:fv('ho_'+i),place:fv('pl_'+i),code:fv('co_'+i),note:fv('no_'+i),status:'ok',crit:items[i].crit||0};const rec=put(f,true);if(items[i]._f)ANX.add(rec.id,items[i]._f).catch(()=>{});n++;if(!first||f.date<first)first=f.date}
  if(!n){toast('Nenhum item marcado',false);return false}
  DB.ui['day:'+t.id]=first;save();toast(`${n} ${n===1?'item adicionado':'itens adicionados'}`);if(R.tab!=='plano')location.hash=`#/t/${t.id}/plano`;else render()},'Adicionar')}
function pasteSheet(t){openSheet('Colar texto',`<div class="group form">${F('Texto','paste','',{area:1,ph:'Cole aqui o e-mail ou o texto do voucher'})}</div><p class="note">Dica: no iPhone, toque e segure no texto do e-mail, escolha Selecionar tudo e Copiar.</p>`,
 ()=>{const txt=fv('paste');if(txt.length<20){toast('Cole o texto completo do voucher',false);return false}const r=ViazzaVoucher.parse(txt,{year:+t.start.slice(0,4),start:t.start});reviewImport(t,r.items.map(x=>({...x,src:'Texto colado'})));return false},'Ler')}

/* ================= AÇÕES ================= */
const T=()=>R.trip&&get(R.trip);
document.addEventListener('click',ev=>{
 if(Date.now()-(DRAG.t0||0)<450&&ev.target.closest('.tli')){ev.preventDefault();ev.stopPropagation();return}
 const el=ev.target.closest('[data-act]');if(!el)return;const a=el.dataset.act,t=T();
 if(['check','import','amt','cvv','importFile','preset','addPhotos'].includes(a))return;
 if(el.tagName==='BUTTON'||el.tagName==='A')ev.preventDefault&&el.tagName==='BUTTON'&&ev.preventDefault();
 switch(a){
  case 'newTrip':return sheetTrip();
  case 'welcomeGo':{const n=($('#welName')||{}).value||'';DB.cfg.name=n.trim();DB.ui.welcomed=1;save();render();return sheetTrip()}
  case 'newPast':return sheetTrip(null,1);
  case 'newPerson':return sheetPerson(t);
  case 'openPerson':return sheetPerson(t,get(el.dataset.id));
  case 'delPerson':closeSheet();return delUndo([el.dataset.id],'Viajante removido');
  case 'copy':{const v=el.dataset.v;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast('Código copiado')).catch(()=>toast('Código: '+v));return}
  case 'cvCur':DB.ui['cv:'+t.id]=el.dataset.c;save();document.querySelectorAll('.cvcur button').forEach(b=>b.setAttribute('aria-pressed',b===el));$('#cvout').innerHTML=convOut(t);return;
  case 'ics':return exportIcs(t);
  case 'theme':DB.cfg.theme=el.dataset.k;save();return render();
  case 'syncNow':toast('Sincronizando…');return syncNow().then(()=>{render();toast(syncState==='ok'?'Tudo sincronizado':'Não conectou. Confira a internet, a URL e a chave.',syncState==='ok')});
  case 'saveHome':{const q=$('#homeIn').value.trim();if(!q){DB.cfg.home=null;save();render();toast('Cidade removida');return}
   toast('Localizando…');fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.split(',')[0])}&count=1&language=pt`).then(r=>r.json()).then(g=>{const r=(g.results||[])[0];if(!r)throw 0;DB.cfg.home={q,name:`${r.name}${r.admin1?', '+r.admin1:''}, ${r.country||''}`,lat:r.latitude,lon:r.longitude};save();render();toast('Cidade salva')}).catch(()=>{DB.cfg.home={q};save();render();toast('Não localizei agora. Tente com internet.',false)});return}
  case 'openPhoto':return openPhoto(t,el.dataset.id);
  case 'slideshow':return slideshow(t);
  case 'slideshowTrip':return slideshow(get(el.dataset.id));
  case 'setCover':{put({...t,cover:el.dataset.id},true);document.querySelectorAll('[data-act=setCover]').forEach(b=>{b.classList.add('on');b.innerHTML=ic('flag')+'É a capa'});toast('Capa da viagem definida');return}
  case 'sharePhoto':{const p=get(el.dataset.id);fullPhoto(p).then(async d=>{try{const blob=await (await fetch(d)).blob();const f=new File([blob],'viazza-foto.jpg',{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],text:p.caption||t.name});else await navigator.share({title:t.name,text:p.caption||t.name})}catch(e){}});return}
  case 'delPhoto':{const id=el.dataset.id,fid=(get(id)||{}).fileId;closeSheet();delUndo([id],'Foto apagada');setTimeout(()=>{const r=DB.recs[id];if(r&&r.del){PH.del(id);if(fid&&syncOn())fetch(DB.cfg.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'photoDel',token:DB.cfg.token,fileId:fid})}).catch(()=>{})}},6000);return}
  case 'showSnaps':return BK.list().then(L=>openSheet('Backups automáticos',L.length?`<p class="lsub" style="margin:4px 4px 12px">Restaurar volta todas as viagens para aquele momento, inclusive na planilha da família. O estado atual é guardado antes.</p><div class="group">${L.map(x=>`<button class="row" data-act="restoreSnap" data-at="${x.at}"><span class="tile">${ic('cal')}</span><span class="txt"><span class="tt">${new Date(x.at).toLocaleString('pt-BR',{dateStyle:'medium',timeStyle:'short'})}</span><span class="dd">${esc(x.reason)} · ${x.n} registros</span></span><span class="chev">${ic('chev')}</span></button>`).join('')}</div>`:'<div class="empty"><b>Ainda não há backups</b>O primeiro é feito automaticamente hoje.</div>')).catch(()=>toast('Este navegador não permite backups locais',false));
  case 'restoreSnap':if(!confirm('Restaurar este backup? As alterações feitas depois dele serão desfeitas em todos os aparelhos.'))return;closeSheet();return restoreSnap(+el.dataset.at);
  case 'showErrors':return openSheet('Registro de erros',`<p class="lsub" style="margin:4px 4px 12px">Erros que o app encontrou e contornou. Se algo parecer errado, envie este texto para quem cuida do app.</p><div class="group form">${F('Registro','errlog',(DB.ui.errors||[]).map(e=>`${new Date(e.at).toLocaleString('pt-BR')} · ${e.msg}`).join('\n')||'Nenhum erro registrado.',{area:1})}</div>`);
  case 'backupAll':{const recs=Object.values(DB.recs);download(JSON.stringify({app:'viazza',v:2,at:new Date().toISOString(),records:recs},null,1),'application/json',`viazza-backup-${new Date().toISOString().slice(0,10)}.viazza.json`);toast('Backup gerado');return}
  case 'copyLists':{const others=trips().filter(x=>x.id!==t.id&&all(x.id,'list').length);if(!others.length){toast('Nenhuma outra viagem com listas',false);return}
   return openSheet('Copiar listas',`<div class="group form">${F('De qual viagem','src','',{sel:others.map(x=>[x.id,x.name])})}</div><p class="note">As listas vêm com todos os itens desmarcados.</p>`,()=>{const src=fv('src');const base=all(t.id,'list').length;all(src,'list').forEach((l,i)=>{const nl_=put({coll:'list',trip:t.id,title:l.title,order:base+i},true);all(src,'check').filter(c=>c.list===l.id).forEach((c,j)=>put({coll:'check',trip:t.id,list:nl_.id,text:c.text,order:j,done:0},true))});render();toast('Listas copiadas')},'Copiar')}
  case 'editTrip':return sheetTrip(t);
  case 'closeSheet':return userCloseSheet();
  case 'sheetSave':{const r=openSheet.save&&openSheet.save();if(r&&typeof r.then==='function'){el.disabled=true;r.then(v=>{el.disabled=false;if(v!==false)closeSheet()},()=>{el.disabled=false});return}if(r!==false)closeSheet();return}
  case 'newItem':return openImport(t);
  case 'quickSheet':return quickSheet(t);
  case 'toggleTok':{const i=$('[name=token]');if(i){const show=i.type==='password';i.type=show?'text':'password';el.textContent=show?'Esconder':'Mostrar'}return}
  case 'pview':DB.ui['pv:'+t.id]=el.dataset.v;save();return go(render);
  case 'mscope':DB.ui['ms:'+t.id]=el.dataset.v;save();return render();
  case 'mfocus':if(MAP){MAP.focus(el.dataset.id,Math.max(MAP.zoom(),14));mapPick(t,el.dataset.id);$('#pmap')&&$('#pmap').scrollIntoView({block:'nearest',behavior:'smooth'})}return;
  case 'pickMap':return pickMap(t,get(el.dataset.id));
  case 'showOnMap':{const i=get(el.dataset.id);closeSheet();Object.assign(DB.ui,{['pv:'+t.id]:'map',['ms:'+t.id]:'day',['day:'+t.id]:i.date,mapFocus:i.id});save();if(R.tab==='plano')return render();location.hash=`#/t/${t.id}/plano`;return}
  case 'intelAll':return openSheet('De olho na viagem',`<div class="group">${intel(t).map(alertRow).join('')}</div><p class="note">Distâncias em linha reta. Tempos reais de deslocamento, só no Apple Maps ou no Google Maps.</p>`);
  case 'prepSheet':return prepSheet(t);
  case 'noop':return;
  case 'newItemType':return sheetItem(t,{type:el.dataset.type,date:DB.ui['day:'+t.id]||t.start,time:'',title:'',place:'',note:'',code:'',status:'',crit:0,map:'',link:''});
  case 'pickHero':return pickHero(t);
  case 'setHero':{const c=(DB.ui['heroC:'+t.id]||[])[+el.dataset.i];if(c){put({...t,hero:{u:c.u,page:c.page,by:c.by,lic:c.lic,name:c.name||'',key:heroKey(t),pin:1}});if(sheetOpen())closeSheet();if(!el.closest('.lmrow'))toast('Foto da viagem atualizada')}return}
  case 'heroInfo':{const h=t.hero||{};if(h.mem){toast('Foto das suas Memórias');return}toast(`Foto: ${h.by||'Wikimedia Commons'}${h.lic?' · '+h.lic:''}`,true,h.page?{label:'Ver',fn:()=>window.open(h.page,'_blank','noopener')}:null);return}
  case 'setHeroMem':put({...t,hero:{mem:el.dataset.id,pin:1}});closeSheet();toast('Foto da viagem atualizada');return;
  case 'packSuggest':{const have=new Set(all(t.id,'check').map(c=>c.text.toLowerCase()));const add=packSuggest(t).filter(x=>!have.has(x.toLowerCase()));if(!add.length){toast('Suas listas já têm tudo o que sugerimos');return}
   const l=put({coll:'list',trip:t.id,title:`Sugestões para ${placeOf(t).city}`,order:all(t.id,'list').length},true);add.forEach((x,i)=>put({coll:'check',trip:t.id,list:l.id,text:x,order:i,done:0},true));render();toast(`${add.length} sugestões adicionadas`,true,{label:'Desfazer',fn:()=>{all(t.id,'check').filter(c=>c.list===l.id).forEach(c=>del(c.id,true));del(l.id);render()}});return}
  case 'shareTrip':{const txt=tripText(t);if(navigator.share)navigator.share({title:t.name,text:txt}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(txt);toast('Roteiro copiado')}return}
  case 'printTrip':return printTrip(t);
  case 'newWish':return openSheet('Quero conhecer',`<div class="group form">${F('Lugar','wname','',{ph:'Ex.: Kyoto, Japão',req:1})}</div><p class="note">O lugar aparece no globo com um pin de coração.</p>`,()=>{const n=fv('wname');if(!n){toast('Escreva o lugar',false);return false}addWish(n).then(ok=>{render();toast(ok?'Lugar adicionado ao globo':'Salvo. Ele aparece no globo quando houver internet.',ok)})},'Adicionar');
  case 'delWish':return delUndo([el.dataset.id],'Removido da lista');
  case 'newItemManual':closeSheet(true);return sheetItem(t);
  case 'importPaste':closeSheet(true);return pasteSheet(t);
  case 'importOpen':return openImport(t);
  case 'openItem':return viewItem(t,get(el.dataset.id));
  case 'editItem':return sheetItem(t,get(el.dataset.id));
  case 'confirmItem':{const i=get(el.dataset.id);closeSheet();return moveItem(t,i,{status:'ok'},'Marcado como confirmado. Edite para incluir código e detalhes.')}
  case 'markDone':{const i=get(el.dataset.id);if(!i)return;const inSheet=!!el.closest('#sheet');put({...i,done:i.done?0:1},true);if(inSheet)closeSheet();render();toast(i.done?'Desmarcado':'Marcado como realizado',true,{label:'Desfazer',fn:()=>{put(i,true);render()}});return}
  case 'dupItem':{const i=get(el.dataset.id);const {id,ts,srv,...r}=i;const n=put({...r,done:0},true);closeSheet();render();toast('Item duplicado',true,{label:'Desfazer',fn:()=>{del(n.id,true);render()}});return}
  case 'icsItem':{const i=get(el.dataset.id);return shareIcs(icsFile(t,[i],i.title),'Lembrete')}
  case 'exportIcs':return exportIcs(t);
  case 'moveDay':{const i=get(el.dataset.id);if(i.date===el.dataset.d)return;closeSheet();return moveItem(t,i,{date:el.dataset.d},`Movido para ${dLabel(el.dataset.d)}`)}
  case 'anxOpen':{ANX.get(el.dataset.id).then(a=>{if(!a)return;const u=URL.createObjectURL(a.blob);const w=window.open(u,'_blank');if(!w)location.href=u;setTimeout(()=>URL.revokeObjectURL(u),60000)});return}
  case 'anxDel':{const it=el.dataset.item;ANX.del(el.dataset.id).then(()=>renderAnx(it));toast('Anexo removido');return}
  case 'xPick':{const n=el.dataset.n;el.parentElement.querySelectorAll('[data-act=xPick]').forEach(b=>b.setAttribute('aria-pressed',b===el));const h=$('#sheet [name="'+n+'"]');if(h)h.value=el.dataset.v;if(n==='cur')xconv(t);return}
  case 'wf':DB.ui['wf:'+t.id]=el.dataset.f;save();return go(render);
  case 'cofreSetup':return passSheet('Criar cofre','Criar',true,async p=>{try{await ViazzaCofre.setup(p);await cofreMeta(true);render();toast('Cofre criado');return true}catch(e){toast(e.message,false);return false}});
  case 'cofreOpen':return passSheet('Abrir cofre','Abrir',false,async p=>{const ok=await ViazzaCofre.unlock(p);if(!ok){toast('Senha incorreta',false);return false}await cofreMeta(true);render();return true});
  case 'cofreLock':ViazzaCofre.lock();render();toast('Cofre fechado');return;
  case 'cofreAdd':return sheetCofreDoc(t);
  case 'cofreDoc':return viewCofreDoc(t,el.dataset.id);
  case 'cofreEdit':{ViazzaCofre.get(el.dataset.id).then(d=>d&&sheetCofreDoc(t,d));return}
  case 'cofreDel':{if(!confirm('Apagar este documento do cofre? Não há como desfazer.'))return;ViazzaCofre.del(el.dataset.id).then(()=>cofreMeta(true)).then(()=>{closeSheet();render();toast('Documento apagado')});return}
  case 'cofrePdf':{ViazzaCofre.get(el.dataset.id).then(d=>{const f=d&&d.secret.files[+el.dataset.k];if(!f)return;const u=URL.createObjectURL(dataUrlBlob(f.data));const w=window.open(u,'_blank');if(!w)location.href=u;setTimeout(()=>URL.revokeObjectURL(u),60000)});return}
  case 'cofreReset':{if(!confirm('Apagar o cofre inteiro e todos os documentos guardados nele? Não há como desfazer.'))return;ViazzaCofre.reset().then(()=>cofreMeta(true)).then(()=>{render();toast('Cofre apagado')});return}
  case 'pickType':{document.querySelectorAll('.typepick button').forEach(b=>b.setAttribute('aria-pressed',b===el));$('#sheet [name=type]').value=el.dataset.k;return}
  case 'delItem':closeSheet();return delUndo([el.dataset.id],'Item apagado');
  case 'toggleDone':{const i=get(el.dataset.id);put({...i,done:i.done?0:1});return}
  case 'day':DB.ui['day:'+t.id]=el.dataset.d;save();return go(render);
  case 'newDay':return sheetDay(t,DB.ui['day:'+t.id]);
  case 'newList':return openSheet('Nova lista',`<div class="group form">${F('Nome','title','',{ph:'Mala do Joaquim',req:1})}</div>`,()=>{if(!fv('title'))return false;put({coll:'list',trip:t.id,title:fv('title'),order:all(t.id,'list').length});toast('Lista criada')});
  case 'editLists':DB.ui.editLists=!DB.ui.editLists;save();return render();
  case 'delList':return delUndo([...all(t.id,'check').filter(c=>c.list===el.dataset.id).map(c=>c.id),el.dataset.id],'Lista apagada');
  case 'delCheck':ev.preventDefault();return delUndo([el.dataset.id],'Item removido da lista');
  case 'newExp':return sheetExp(t);
  case 'openExp':return sheetExp(t,get(el.dataset.id));
  case 'delExp':closeSheet();return delUndo([el.dataset.id],'Gasto apagado');
  case 'newCard':return sheetCard();
  case 'openCard':return sheetCard(get(el.dataset.id));
  case 'delCard':closeSheet();return delUndo([el.dataset.id],'Meio de pagamento removido');
  case 'newInfo':return sheetInfo(t);
  case 'openInfo':return sheetInfo(t,get(el.dataset.id));
  case 'delInfo':closeSheet();return delUndo([el.dataset.id],'Informação apagada');
  case 'exp':{const x=el.parentElement;x.classList.toggle('open');el.setAttribute('aria-expanded',x.classList.contains('open'));return}
  case 'editRates':return openSheet('Cotações',`<div class="group form">${F('R$ por US$ 1','rUsd',String(t.rUsd).replace('.',','),{im:'decimal'})}${F(esc(t.loc)+' por R$ 1','rLoc',String(t.rLoc).replace('.',','),{im:'decimal'})}</div><p class="note">Atualize quando trocar dinheiro ou ver a cotação na fatura.</p>`,()=>{const u=num(fv('rUsd')),l=num(fv('rLoc'));if(!(u>0)||!(l>0)){toast('Valores inválidos',false);return false}put({...t,rUsd:u,rLoc:l});toast('Cotações salvas')});
  case 'editBudget':return openSheet('Orçamento',`<div class="group form">${(t.cats||[]).map(c=>F(esc(c.name),'b_'+c.id,c.budget?String(c.budget):'',{im:'decimal',ph:'R$'})).join('')}</div><p class="note">Valores em reais. Deixe em branco para não acompanhar.</p>`,()=>{put({...t,cats:(t.cats||[]).map(c=>({...c,budget:num(fv('b_'+c.id))||0}))});toast('Orçamento salvo')});
  case 'exportTrip':return exportTrip(t);
  case 'delTrip':if(confirmDel('a viagem inteira')){Object.values(DB.recs).filter(r=>r.trip===t.id&&!r.del).forEach(r=>del(r.id,true));del(t.id,true);location.hash='#/';render()}return;
  case 'saveCfgBtn':{const f=$('form[data-act=saveCfg]');DB.cfg.name=f.name.value.trim();DB.cfg.url=f.url.value.trim();DB.cfg.token=f.token.value.trim();if(DB.cfg.url&&!/^https:\/\/script\.google(usercontent)?\.com\//.test(DB.cfg.url)){toast('Use a URL do Apps Script (/exec)',false);return}
   Object.values(DB.recs).forEach(r=>{if(!DB.dirty.includes(r.id))DB.dirty.push(r.id)});save();toast('Salvo. Sincronizando…');syncNow().then(()=>{render();toast(syncState==='ok'?'Sincronizado':'Não conectou: confira URL e chave',syncState==='ok')});return}
 }
});
function confirmDel(what){return window.confirm(`Apagar ${what}?`)}
function delUndo(ids,label){const prev=ids.map(id=>({...DB.recs[id]}));ids.forEach(id=>del(id,true));render();toast(label,true,{label:'Desfazer',fn:()=>{prev.forEach(r=>put({...r,del:0},true));render();toast('Restaurado')}})}
document.addEventListener('change',ev=>{const el=ev.target;
 if(el.dataset.act==='prepNA'){const t=T(),k=el.dataset.k,na=new Set(t.prepNA||[]);el.checked?na.delete(k):na.add(k);put({...t,prepNA:[...na]},true);prepSheet(get(t.id));render();return}
 if(el.dataset.act==='anxAdd'&&el.files.length){const it=el.dataset.item,fl=[...el.files];el.value='';Promise.all(fl.map(f=>ANX.add(it,f))).then(()=>{renderAnx(it);toast(fl.length>1?'Arquivos anexados':'Arquivo anexado')}).catch(()=>toast('Não foi possível anexar',false));return}
 if(el.name==='cfiles'){const n=$('#cfn');if(n)n.textContent=`${el.files.length} arquivo(s) escolhido(s)`;return}
 if(el.dataset.act==='preset'){applyPreset(el.value);return}
 if(el.dataset.act==='addPhotos'&&el.files.length){const fl=[...el.files];el.value='';return addPhotos(T(),fl)}
 if(el.dataset.act==='importFile'&&el.files.length){const fl=[...el.files];return importFiles(T(),fl)}
 if(el.dataset.act==='check'){const c=get(el.dataset.id);put({...c,done:el.checked?1:0},true);setTimeout(render,250)}
 if(el.dataset.act==='import'&&el.files[0]){const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);const recs=j.records||j;if(!Array.isArray(recs))throw 0;let n=0;recs.forEach(x=>{if(x&&x.id&&x.coll){put({...x},true);n++}});toast(`${n} registros importados`);if(R.page!=='t')location.hash='#/';render()}catch(e){toast('Arquivo inválido',false)}};r.readAsText(el.files[0])}
});
document.addEventListener('input',ev=>{const el=ev.target;if(el.id==='xv'){xconv(T());return}if(el.dataset.act==='wq'){DB.ui['wq:'+R.trip]=el.value;save();wFilter();return}if(el.dataset.act==='cvv'){DB.ui['cvv:'+R.trip]=el.value;save();$('#cvout').innerHTML=convOut(get(R.trip));return}if(el.dataset.act==='amt'){const v=num(el.value);DB.ui['amt:'+R.trip]=isFinite(v)&&v>0?v:'';save();clearTimeout(el._t);el._t=setTimeout(()=>{const pos=el.selectionStart;render();const n=$('#amt');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}},500)}});
document.addEventListener('submit',ev=>{const f=ev.target;
 if(f.dataset.act==='mapSearch'){ev.preventDefault();const t=T(),q=f.mq.value.trim();if(!q)return;nominatim(q,t).then(r=>{if(r&&pickMap.set){pickMap.set(r.lat,r.lon);const n=$('#smapn');if(n)n.textContent='Achamos: '+r.name.split(',').slice(0,3).join(',')+'. Ajuste tocando no mapa, se precisar.'}else toast('Endereço não encontrado. Toque no mapa para marcar.',false)}).catch(()=>toast('Sem conexão para buscar endereço',false));return}
 if(f.dataset.act==='quickExp'){ev.preventDefault();const t=T(),q=f.q.value.trim();if(!q)return;const r=ViazzaRules.parseExpense(q,t.cats||[],t.loc);
  if(!isFinite(r.v)||r.v<=0){toast('Inclua o valor, por exemplo: táxi 8.000 pesos',false);return}
  const cur=r.cur||DB.ui['lcur:'+t.id]||t.loc||'BRL',cat=r.cat||guessCat(t),td=todayIn(t);
  const e=put({coll:'exp',trip:t.id,desc:r.desc||((t.cats||[]).find(c=>c.id===cat)||{}).name||'Gasto',v:r.v,cur,cat,date:td>=t.start&&td<=t.end?td:t.start,payer:DB.ui['lby:'+t.id]||DB.cfg.name||'',pay:DB.ui['lpay:'+t.id]||''},true);
  f.q.value='';render();toast(`${cur} ${r.v.toLocaleString('pt-BR')} · ${((t.cats||[]).find(c=>c.id===cat)||{}).name||'Gasto'}`,true,{label:'Desfazer',fn:()=>{del(e.id,true);render()}});return}
 if(f.dataset.act==='quickAdd'){ev.preventDefault();const v=f.q.value.trim();if(!v)return;const t=T();const q=quickParse(v);if(!q.title){toast('Escreva o que vai acontecer',false);return}
  const date=DB.ui['day:'+t.id]||t.start;const it=put({coll:'item',trip:t.id,type:q.type,date,time:q.time,title:q.title,place:'',note:'',code:'',status:'',crit:0});const ids=[it.id];
  if(q.money&&q.money.v>0){const cat=(t.cats||[]).find(c=>q.type==='food'?/comida|alimenta/i.test(c.id+c.name):q.type==='activity'?/passeio/i.test(c.id+c.name):/transp|carro/i.test(c.id+c.name));const e=put({coll:'exp',trip:t.id,desc:q.title,v:q.money.v,cur:q.money.cur==='LOC'?t.loc:q.money.cur,cat:cat?cat.id:'outros',date,by:DB.cfg.name||''});ids.push(e.id)}
  f.q.value='';render();toast(`${TYPES[q.type].n}${q.time?' às '+q.time:''}${q.money?' + gasto':''} adicionado`,true,{label:'Desfazer',fn:()=>{ids.forEach(id=>del(id,true));render()}});setTimeout(()=>{const i=document.querySelector('.qadd input');i&&i.focus()},50);return}if(f.dataset.act==='addCheck'){ev.preventDefault();const v=f.t.value.trim();if(!v)return;const t=T();put({coll:'check',trip:t.id,list:f.dataset.list,text:v,done:0,order:all(t.id,'check').filter(c=>c.list===f.dataset.list).length});setTimeout(()=>{const n=document.querySelector(`form[data-list="${f.dataset.list}"] input`);n&&n.focus()},50)}if(f.dataset.act==='saveCfg'){ev.preventDefault();document.querySelector('[data-act=saveCfgBtn]').click()}});
$('#backdrop').addEventListener('click',userCloseSheet);
let sheetDirty=false;document.addEventListener('input',e=>{if(e.target.closest('#sheet'))sheetDirty=true},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheetOpen())userCloseSheet()});
function exportTrip(t){const recs=Object.values(DB.recs).filter(r=>r.trip===t.id||r.id===t.id);const blob=new Blob([JSON.stringify({app:'viazza',v:1,records:recs},null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(t.name||'viagem').replace(/[^\w-]+/g,'-').toLowerCase()+'.viazza.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

/* ================= INÍCIO ================= */
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
/* Captura de erros: registra, avisa com calma e tenta redesenhar a tela */
function logErr(msg){try{DB.ui.errors=[...(DB.ui.errors||[]),{at:Date.now(),msg:String(msg).slice(0,300),v:APPV,page:location.hash}].slice(-30);save()}catch(e){}}
let errBurst=0;
function onAppError(msg){logErr(msg);if(++errBurst>3)return;toast('Algo não saiu como esperado. Seus dados estão salvos.',false);setTimeout(()=>{try{if(!sheetOpen())render()}catch(e){}},300);setTimeout(()=>{errBurst=0},10000)}
window.addEventListener('error',e=>{if(e.message&&!/ResizeObserver|Script error/.test(e.message))onAppError(`${e.message} @${(e.filename||'').split('/').pop()}:${e.lineno}`)});
window.addEventListener('unhandledrejection',e=>{const m=e.reason&&(e.reason.message||e.reason);if(m&&!/Failed to fetch|NetworkError|Load failed|AbortError/i.test(String(m)))onAppError(m)});
(async()=>{
 if(BOOT_CORRUPT){try{const L=await BK.list();if(L[0]){DB.recs={};L[0].recs.forEach(r=>DB.recs[r.id]=r);repair();save();logErr('armazenamento corrompido: recuperado do backup');toast('Recuperamos seus dados do último backup')}}catch(e){}}
 if(REPAIRED){logErr(`autocorreção: ${REPAIRED} ajuste(s) nos dados`);save()}
 try{render()}catch(e){onAppError(e.message||e)}
 syncNow();BK.daily();
 cofreMeta().then(()=>{if(R.page==='t'&&!sheetOpen())render()});
 window.addEventListener('cofre-lock',()=>{if(R.sub==='cofre'&&!sheetOpen())render()});
})();
setInterval(()=>{if(!sheetOpen()&&R.page==='t'&&R.tab==='hoje')render()},60000);
})();
