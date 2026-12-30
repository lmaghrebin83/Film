/* Younivers — updates to the installed web interface, not to the native APK.
   A content/catalogue refresh does not change the interface revision. */
(()=>{
 'use strict';
 const script=document.currentScript;
 if(!script||window.top!==window.self)return;
 const app=script.dataset.app;
 const current=Number(script.dataset.version);
 if(!['yst','ysr'].includes(app)||!Number.isSafeInteger(current))return;
 const versionURL=new URL('app-version.json',script.src);
 const pendingKey='younivers-web-update-pending-'+app;
 const seenKey='younivers-web-update-seen-'+app;
 let dismissed=0,busy=false,panel=null,priorFocus=null,available=0;

 function hide(){
  const restore=panel?.contains(document.activeElement);
  panel?.remove();panel=null;
  if(restore&&priorFocus?.isConnected)try{priorFocus.focus({preventScroll:true})}catch{}
 }
 function show(message,revision,success){
  hide();priorFocus=document.activeElement;
  const box=document.createElement('section');panel=box;
  box.setAttribute('aria-label','Mise à jour de l’application');
  box.style.cssText='position:fixed;z-index:2147483640;bottom:max(12px,env(safe-area-inset-bottom));right:12px;width:min(390px,calc(100vw - 24px));box-sizing:border-box;padding:14px;border:1px solid #82cfd6;border-radius:12px;background:#102234;color:#f6fafc;box-shadow:0 6px 24px #0009;font:500 15px/1.4 system-ui,sans-serif';
  const status=document.createElement('div');status.setAttribute('role','status');status.textContent=message;box.append(status);
  const actions=document.createElement('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:10px';box.append(actions);
  function button(label,fn,primary){
   const b=document.createElement('button');b.type='button';b.textContent=label;
   b.style.cssText='min-height:44px;padding:8px 13px;border:1px solid #82cfd6;border-radius:8px;font:inherit;cursor:pointer;background:'+(primary?'#9ae8df;color:#092332':'#172e40;color:#f6fafc');
   b.addEventListener('focus',()=>b.style.outline='3px solid #fff');
   b.addEventListener('blur',()=>b.style.outline='');
   b.addEventListener('click',fn);actions.append(b);return b;
  }
  let later;
  if(success){later=button('Fermer',hide,false)}
  else{
   later=button('Plus tard',()=>{dismissed=revision;hide()},false);
   button('Activer la mise à jour',()=>{
    try{sessionStorage.setItem(pendingKey,String(revision))}catch{}
    // No uninstall, no deletion of storage; reload only after explicit acceptance.
    const dest=new URL(location.href);dest.searchParams.set('_ys_update',String(revision));
    location.replace(dest.href);
   },true);
  }
  document.body.append(box);
  // Only TV mode needs explicit focus: its remote handler normally intercepts OK and arrows.
  const tv=new URLSearchParams(location.search).get('tv')==='1'||document.documentElement.classList.contains('ystv-smart-tv')||document.documentElement.classList.contains('ysr-smart-tv')||/\bAFT[A-Z0-9]*\b|Android TV|Fire\s?TV|Google\s?TV|Smart[- ]?TV|HbbTV|Tizen|WebOS|BRAVIA|VIDAA/i.test(navigator.userAgent||'');
  if(tv&&!success)later.focus({preventScroll:true});
  if(success)setTimeout(()=>{if(panel===box)hide()},6500);
 }
 // Capture deliberately applies only while focus is inside the update notification.
 window.addEventListener('keydown',e=>{
  if(!panel?.contains(document.activeElement))return;
  const key=e.key, code=e.keyCode||e.which||0;
  const buttons=[...panel.querySelectorAll('button')];
  if(['Escape','Back','Backspace','GoBack','BrowserBack'].includes(key)||[4,461,10009].includes(code)){
   e.preventDefault();e.stopImmediatePropagation();dismissed=available;hide();return;
  }
  if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','DPAD_LEFT','DPAD_RIGHT','DPAD_UP','DPAD_DOWN','Tab'].includes(key)||[37,38,39,40].includes(code)){
   e.preventDefault();e.stopImmediatePropagation();
   const step=['ArrowLeft','ArrowUp','DPAD_LEFT','DPAD_UP'].includes(key)||[37,38].includes(code)||(key==='Tab'&&e.shiftKey)?-1:1;
   buttons[(buttons.indexOf(document.activeElement)+step+buttons.length)%buttons.length]?.focus({preventScroll:true});return;
  }
  if(['Enter','Accept','Select','OK','DPAD_CENTER',' '].includes(key)||[13,23,32,66].includes(code)){
   e.preventDefault();e.stopImmediatePropagation();document.activeElement?.click();return;
  }
 },true);
 let pending=0,seen=0;
 try{pending=Number(sessionStorage.getItem(pendingKey)||0);seen=Number(localStorage.getItem(seenKey)||0)}catch{}
 const url=new URL(location.href);const requested=Number(url.searchParams.get('_ys_update')||0);
 if(requested){
  url.searchParams.delete('_ys_update');
  try{history.replaceState(history.state,'',url.href)}catch{}
 }
 if((pending>0&&current>=pending)||(requested>0&&current>=requested)||(seen>0&&current>seen)){
  try{sessionStorage.removeItem(pendingKey)}catch{}
  show('Mise à jour activée.',current,true);
 }
 try{localStorage.setItem(seenKey,String(current))}catch{}
 async function check(){
  if(busy||document.hidden)return;busy=true;
  let timer;
  try{
   const controller=typeof AbortController==='function'?new AbortController():null;
   if(controller)timer=setTimeout(()=>controller.abort(),10000);
   const response=await fetch(versionURL.href,{cache:'no-store',credentials:'same-origin',...(controller?{signal:controller.signal}:{})});
   if(!response.ok)return;
   const data=await response.json(),revision=data?.apps?.[app];
   if(!Number.isSafeInteger(revision)||revision<=current||revision<=dismissed||revision===available)return;
   available=revision;
   show('Mise à jour disponible. Activez-la quand vous le souhaitez.',revision,false);
  }catch{}finally{clearTimeout(timer);busy=false}
 }
 window.addEventListener('focus',check);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 setInterval(check,300000);check();
 if('serviceWorker'in navigator)navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{});
})();
