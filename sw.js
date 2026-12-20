/* Viazza service worker: abre offline com a última versão baixada. */
const CACHE='viazza-v12';
const CORE=['./','index.html','css/viazza.css','js/viazza.js','js/voucher.js','js/regras.js','js/cofre.js','js/mapa.js','js/geo.min.js','manifest.webmanifest',
 'icons/icon-192.png','icons/apple-touch-icon.png','icons/logo.png',
 'img/ilha-lagos.webp','img/ilha-praia.webp','img/ilha-cidade.webp','img/ilha-neve.webp','img/ilha-deserto.webp','img/ilha-campo.webp',
 'img/ilha-lagos-p.webp','img/ilha-praia-p.webp','img/ilha-cidade-p.webp','img/ilha-neve-p.webp','img/ilha-deserto-p.webp','img/ilha-campo-p.webp',
 'icons/temas/marinho.png','icons/temas/patagonia.png','icons/temas/terracota.png','icons/temas/safari.png','icons/temas/noite.png','icons/temas/lupino.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET')return;
 // mapa-múndi e leitor de imagens: guarda depois do primeiro download
 if(u.hostname.endsWith('basemaps.cartocdn.com')||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'||u.hostname==='cdn.jsdelivr.net'||u.hostname.endsWith('tessdata.projectnaptha.com')||u.hostname==='upload.wikimedia.org'||u.hostname==='thumb.wikimedia.org'){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return res})));return}
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):undefined))));
});
