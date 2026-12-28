// najprv sieť, bez signálu posledná uložená verzia; databázu nikdy neukladáme
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&u.hostname!=='img.cenyslovensko.sk'))return;
  e.respondWith(caches.open('nakupy').then(c=>
    fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r})
    .catch(()=>c.match(e.request))));
});
