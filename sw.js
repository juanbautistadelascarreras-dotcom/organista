// Organista de bolsillo: funciona sin conexión.
const V='organista-708dab733f', LIB='organista-lib-e719ae20da';
const CORE=["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "data/index.json", "data/core.json", "data/propers.json", "data/psalms.json", "data/lh.json", "data/gloss.json"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==LIB&&k!=='organista-horas').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(/liturgiadelashoras\.github\.io$|raw\.githubusercontent\.com$/.test(u.hostname)){
    e.respondWith(caches.open('organista-horas').then(c=>c.match(r).then(hit=>{
      const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res});
      if(hit){e.waitUntil(net.catch(()=>{}));return hit}
      return net})));return}
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp));return res}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(/\/data\/g\d+\.json$/.test(u.pathname)?LIB:V).then(c=>c.put(r,cp))}
    return res})));
});
