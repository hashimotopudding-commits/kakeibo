// Builds the installable (PWA + Firebase) version into ./web from index.html.
// Usage: node build.js   (reads firebase-config.json next to this file)
const fs = require("fs"), path = require("path");
const D = __dirname, OUT = path.join(D, "web");
const conf = JSON.parse(fs.readFileSync(path.join(D, "firebase-config.json"), "utf8"));
for (const k of ["apiKey", "authDomain", "projectId", "appId"]) if (!conf[k]) throw new Error("firebase-config.json: missing " + k);
fs.mkdirSync(OUT, { recursive: true });

let html = fs.readFileSync(path.join(D, "index.html"), "utf8");
const head = [
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="icon" href="icon-192.png">',
  '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black">',
  '<script>if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))</script>'
].join("\n");
const need = (s, a) => { if (!html.includes(a)) throw new Error("marker not found: " + a); return s; };
need(html, "<!--PWA-->"); need(html, "const FBCONF=null;/*FBCONF*/");
html = html.replace("<!--PWA-->", head).replace("const FBCONF=null;/*FBCONF*/", "const FBCONF=" + JSON.stringify(conf) + ";");
fs.writeFileSync(path.join(OUT, "index.html"), html);

fs.writeFileSync(path.join(OUT, "manifest.webmanifest"), JSON.stringify({
  name: "わたしの家計簿", short_name: "家計簿", lang: "ja",
  start_url: "./", scope: "./", display: "standalone", orientation: "portrait",
  background_color: "#1f1f1f", theme_color: "#333333",
  icons: [
    { src: "icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
  ]
}, null, 2));

const ver = "kakeibo-" + Date.now().toString(36);
fs.writeFileSync(path.join(OUT, "sw.js"), `const V=${JSON.stringify(ver)};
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
`);
for (const f of ["icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"]) {
  const src = path.join(D, "icons", f);
  if (!fs.existsSync(src)) throw new Error("missing icon " + src + " (run node make-icons.js)");
  fs.copyFileSync(src, path.join(OUT, f));
}
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
console.log("built", OUT, ver);
