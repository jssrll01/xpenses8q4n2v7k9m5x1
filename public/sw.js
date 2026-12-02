const C='xp-v3';
const CORE=['./','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
const RX=/assets\/[\w.\-]+\.(?:js|css)/g;
async function warm(){
const c=await caches.open(C);const seen=new Set();const q=[];
const put=async(u,scan)=>{const url=new URL(u,self.registration.scope).href;if(seen.has(url))return;seen.add(url);
try{const r=await fetch(url,{cache:'reload'});if(!r.ok)return;await c.put(url,r.clone());
if(scan){const t=await r.text();for(const m of (t.match(RX)||[]))q.push(m)}}catch(e){}};
for(const u of CORE)await put(u,u==='./');
let g=0;while(q.length&&g++<100){const m=q.shift();await put(m,/\.js$/.test(m))}}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(warm().catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.location.origin))return;
const scope=self.registration.scope;
if(r.mode==='navigate'){
const net=fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(scope,cp))}return res});
const slow=new Promise(res=>setTimeout(res,4000)).then(()=>caches.match(scope).then(h=>h||net));
e.respondWith(Promise.race([net,slow]).catch(()=>caches.match(scope)));return}
e.respondWith(caches.match(r).then(h=>{const n=fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>h);return h||n}))});
