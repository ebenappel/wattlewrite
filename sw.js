const key='wattle-v2.0.0',shell=['./','./index.html','./icon.png','./icon512.png','./manifest.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==key).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&shell.some(s=>new URL(s,self.registration.scope).href===e.request.url))e.respondWith(fetch(e.request).catch(()=>caches.open(key).then(c=>c.match(e.request))))});
