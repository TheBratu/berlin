// Berlin 12–14 dec: offline cache
const V="berlin-v2";
const CORE=["./","index.html","icon.png","berlin.ics","fonts/fira-sans-condensed-latin-700-normal.woff2","fonts/fira-sans-condensed-latin-ext-700-normal.woff2","fonts/fira-sans-latin-400-normal.woff2","fonts/fira-sans-latin-500-normal.woff2","fonts/fira-sans-latin-600-normal.woff2","fonts/fira-sans-latin-ext-400-normal.woff2","fonts/fira-sans-latin-ext-500-normal.woff2","fonts/fira-sans-latin-ext-600-normal.woff2"];
const CACHE_FIRST=/^https:\/\/(upload\.wikimedia\.org|tile\.openstreetmap\.org|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    if(r.mode==="navigate"||u.pathname.endsWith(".html")||u.pathname.endsWith("/")){
      // pagina: întâi rețeaua (ca să vină actualizările), apoi copia salvată
      e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put("index.html",c));return res}).catch(()=>caches.match("index.html")));
    }else{
      e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res})));
    }
    return;
  }
  if(CACHE_FIRST.test(r.url)){
    e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}))));
  }
});
