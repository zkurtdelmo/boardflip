const prefix='bf-ui-'+self.registration.scope+'-', cache=prefix+'fb4a2f7af149';
const absolute=p=>new URL(p,self.registration.scope).href;
const assets=['index.html','icon-192.png','icon-512.png','manifest.webmanifest'].map(absolute);
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const store=await caches.open(cache);
  await store.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cache)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);url.search='';
  const key=url.href===absolute('./')?absolute('index.html'):url.href;
  if(!assets.includes(key))return;
  e.respondWith((async()=>{
    const store=await caches.open(cache);
    try{
      const res=await fetch(e.request);
      if(res.ok&&url.href===e.request.url)await store.put(key,res.clone());
      return res;
    }catch{
      return (await store.match(key))||Response.error();
    }
  })());
});
