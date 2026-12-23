// Only immutable, content-hashed build files are cached. Never cache HTML,
// API responses, authentication or customer data. New deployments use new URLs.
const CACHE='ray-static-v5';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('ray-static-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||req.mode==='navigate'||req.headers.has('authorization'))return;
 if(!/^\/assets\/[^/]+-[A-Za-z0-9_-]{8,}\.(?:js|css|woff2?|webp|png)$/.test(url.pathname))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);const cached=await cache.match(req);if(cached)return cached;
  const res=await fetch(req);
  const type=res.headers.get('content-type')||'';
  // Never cache a Figma hosting HTML fallback for a missing asset.
  if(res.ok&&!/text\/html/i.test(type))try{await cache.put(req,res.clone())}catch{}
  return res;
 })());
});
