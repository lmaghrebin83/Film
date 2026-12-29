/* YS.TV : toujours revalider l'interface, y compris depuis l'application installée. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 if(request.mode==='navigate'||/\/(?:embed\.html|audience\.js|younivers-service\.js|app\.js|replay\.js|replay-viewer\.js|religion\.js|channels\.js|music-genres\.js|music-rotation\.js|channel-groups\.js|world\.js|monde\.html|radio\.html|grid-order\.js|grid-editor\.js|manifest\.webmanifest|style\.css)$/.test(url.pathname)){
  event.respondWith(fetch(request,{cache:'no-store'}));return;
 }
 event.respondWith(fetch(request));
});
