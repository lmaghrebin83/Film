/* Automatic web-interface updates. No banners, dialogs or remote-control focus.
 * Content/catalogue updates must not increment the interface revision. */
(()=>{
 'use strict';
 const script=document.currentScript;
 if(!script||window.top!==window.self)return;
 const app=script.dataset.app,current=Number(script.dataset.version);
 if(!['yst','ysr','ysl','youpedia'].includes(app)||!Number.isSafeInteger(current))return;
 const root=document.documentElement;
 const versionURL=new URL('app-version.json',script.src);
 const attemptKey='younivers-web-update-attempt-'+app;
 const pendingKey='younivers-web-update-pending-'+app;
 const url=new URL(location.href),requested=Number(url.searchParams.get('_ys_update')||0);
 let attempt={revision:requested,at:Number(url.searchParams.get('_ys_refresh')||0)},busy=false,applying=false;
 try{
  const saved=JSON.parse(sessionStorage.getItem(attemptKey)||'null');
  if(saved&&Number.isSafeInteger(saved.revision)&&Number.isFinite(saved.at)&&saved.at>attempt.at)attempt=saved;
 }catch{}
 if(requested&&current>=requested){
  url.searchParams.delete('_ys_update');url.searchParams.delete('_ys_refresh');
  try{history.replaceState(history.state,'',url.href)}catch{}
 }
 if(current>=attempt.revision){
  attempt={revision:0,at:0};
  try{sessionStorage.removeItem(attemptKey);sessionStorage.removeItem(pendingKey)}catch{}
 }
 delete root.dataset.ysUpdateActive;
 // Retain the bridge required by the original Fire TV binary. The existing
 // radio and channel handlers must still run before legacy remote navigation.
 if(app==='yst'){
  let legacy=null;
  const bridge=cmd=>{
   if(window.YSTVRadioRemote?.(cmd))return true;
   if(window.YSTVChannelRemote?.(cmd)===true)return true;
   return typeof legacy==='function'?legacy(cmd):false;
  };
  const receive=fn=>{
   if(typeof fn!=='function'||fn===bridge)return;
   legacy=fn;root.dataset.ysNativeRemote='true';
  };
  try{const existing=window.YSTVRemote;Object.defineProperty(window,'YSTVRemote',{configurable:true,get:()=>legacy?bridge:undefined,set:receive});if(existing)receive(existing)}catch{}
 }
 function activate(revision){
  if(applying)return;
  const now=Date.now();
  // A stale server/cache must not cause a reload loop. Retry the same revision
  // only after ten minutes; a newer revision is eligible immediately.
  if(attempt.revision===revision&&attempt.at>0&&now-attempt.at<600000)return;
  applying=true;attempt={revision,at:now};
  try{sessionStorage.setItem(attemptKey,JSON.stringify(attempt));sessionStorage.setItem(pendingKey,String(revision))}catch{}
  const dest=new URL(location.href);
  dest.searchParams.set('_ys_update',String(revision));dest.searchParams.set('_ys_refresh',String(now));
  location.replace(dest.href);
 }
 async function check(){
  if(busy||document.hidden||applying)return;busy=true;let timer;
  try{
   const controller=typeof AbortController==='function'?new AbortController():null;
   if(controller)timer=setTimeout(()=>controller.abort(),10000);
   const response=await fetch(versionURL.href,{cache:'no-store',credentials:'same-origin',...(controller?{signal:controller.signal}:{})});
   if(!response.ok)return;
   const data=await response.json(),revision=data?.apps?.[app];
   if(Number.isSafeInteger(revision)&&revision>current)activate(revision);
  }catch{}finally{clearTimeout(timer);busy=false}
 }
 window.addEventListener('focus',check);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 setInterval(check,300000);check();
 if('serviceWorker'in navigator)navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{});
})();
