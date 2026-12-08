const V="kakeibo-mxebraku";
const SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(r,res)=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res};
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(u.origin===location.origin){
    const net=fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(res=>put(r,res));
    const cached=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("./index.html"):undefined));
    e.respondWith(Promise.race([net,new Promise(ok=>setTimeout(ok,3500))]).then(res=>res||cached().then(m=>m||net)).catch(()=>cached().then(m=>m||Response.error())));
    return}
  if(u.hostname==="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/"))
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(r,res))));
});
