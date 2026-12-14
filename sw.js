// MRJE – fonctionnement hors connexion
const V='mrje-v1';
const CORE=['./','index.html','logo.png','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','img/EXH01.jpg','img/ETU01.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.headers.has('range'))return;               // lecture audio en continu : réseau direct
  if(r.mode==='navigate'||r.url.endsWith('index.html')){   // page : réseau d'abord (contenus à jour), sinon copie
    e.respondWith(fetch(r).then(x=>{caches.open(V).then(c=>c.put('index.html',x.clone()));return x}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok&&!r.url.includes('/audio/')){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x})));
});
