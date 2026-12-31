// Zuerst das Netz, damit Neues sofort da ist. Ohne Netz kommt die gespeicherte Fassung.
const K='sonne-1',D=['./','manifest.webmanifest','icon-192.png','icon-512.png',...[400,600,800].map(w=>`fonts/overpass-latin-${w}-normal.woff2`)];
addEventListener('install',e=>e.waitUntil(caches.open(K).then(c=>c.addAll(D)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('sonne-')&&k!==K).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(K).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});
