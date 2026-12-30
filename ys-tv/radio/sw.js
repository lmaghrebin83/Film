/* Younivers : interface et données fraîches sans stockage des médias. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 if(request.mode==='navigate'||/\.(?:html|js|json|webmanifest|css)$/.test(url.pathname)){
  event.respondWith(fetch(request,{cache:'no-store'}));return;
 }
 event.respondWith(fetch(request));
});
