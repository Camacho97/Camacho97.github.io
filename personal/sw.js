/* Service worker: guarda la app (y la librería de Supabase y las fuentes) para que abra sin cobertura.
   Primero intenta la red; si no hay, usa lo guardado. Los datos de planta e imágenes los guarda comun/nube.js
   en cachés aparte (op-*), que se borran al cerrar sesión. */
const V='personal-v13',SHELL=['./','index.html','manifest.webmanifest','../config.js','../comun/app.css','../comun/app.js','../comun/nube.js','../icons/icon-192.png','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
const FUERA=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(x=>new Request(x,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('personal-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin!==location.origin&&!FUERA.includes(u.hostname))return;
  if(u.origin===location.origin&&u.pathname.startsWith('/__op/'))return;
  e.respondWith(fetch(u.origin===location.origin&&r.mode!=='navigate'?new Request(r,{cache:'no-cache'}):r).then(x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(V).then(ch=>ch.put(r,c))}return x})
    .catch(()=>caches.match(r,{ignoreVary:true}).then(h=>h||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});