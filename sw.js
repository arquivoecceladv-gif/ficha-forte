// Guarda o app no celular para funcionar sem internet na academia.
const VERSAO="ficha-forte-v2";
const ARQUIVOS=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png",
  "img/abdutor.jpg","img/flexao.jpg","img/anim-supino.webp","img/anim-puxador.webp","img/anim-elevacao.webp","img/anim-rosca.webp","img/anim-extensao.webp","img/anim-leg.webp","img/anim-panturrilha.webp","img/anim-prancha.webp"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSAO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  if(e.request.mode==="navigate"){ // página: tenta a versão nova, senão usa a guardada
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(VERSAO).then(x=>x.put("index.html",c));return r}).catch(()=>caches.match("index.html")));return}
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok||r.type==="opaque"){const c=r.clone();caches.open(VERSAO).then(x=>x.put(e.request,c))}return r})));
});
