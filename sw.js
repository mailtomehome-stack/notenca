const C='notenca-1.25.0';
const FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png?v=4','icons/icon-512.png?v=4','icons/apple-touch-icon.png?v=4'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(notenca|noticito|notito)-/.test(n)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(/^(no-store|reload)$/.test(e.request.cache)&&e.request.mode!=='navigate')return; // bouton « Mise à jour » : toujours le serveur
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(e.request.mode==='navigate'){ // une page d'erreur du site n'est ni gardée ni montrée à la place de l'appli
  const appli=/\/(index\.html)?$/.test(new URL(e.request.url).pathname);
  e.respondWith(fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}).then(async r=>{
   if(!appli)return r;
   if(!r.ok)return await caches.match('index.html')||r;
   const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put('index.html',cp)).catch(()=>{}));return r}).catch(async()=>await caches.match('index.html')||Response.error()));return}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
