/* network-first with offline cache */
const C='sasa-v8';
const PRE=['./','index.html','app.js','games.js','harakat.js','stories.js','scenes.js','version.json',
'img/sasa_a.webp','img/sasa_b.webp','img/sasa_c.webp','img/didi_a.webp','img/didi_b.webp','img/didi_c.webp','img/sasa_sheet.jpg','img/didi_sheet.jpg',
'fonts/b700a.woff2','fonts/b700l.woff2','fonts/b800a.woff2','fonts/lz.woff2','fonts/lzl.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(PRE)).catch(()=>{}));});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}return r;})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
});
