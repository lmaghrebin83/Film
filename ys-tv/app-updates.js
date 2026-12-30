/* Younivers — updates to the installed web interface, not to the native APK.
   A content/catalogue refresh does not change the interface revision. */
(()=>{
 'use strict';
 const script=document.currentScript;
 if(!script||window.top!==window.self)return;
 const app=script.dataset.app,current=Number(script.dataset.version);
 if(!['yst','ysr','ysl'].includes(app)||!Number.isSafeInteger(current))return;
 const root=document.documentElement;
 const versionURL=new URL('app-version.json',script.src);
 const pendingKey='younivers-web-update-pending-'+app,seenKey='younivers-web-update-seen-'+app;
 const tvParam=new URLSearchParams(location.search).get('tv');
 const isTV=()=>root.dataset.ysNativeRemote==='true'||tvParam==='1'||(tvParam!=='0'&&(root.classList.contains('ystv-smart-tv')||root.classList.contains('ysr-smart-tv')||/\bAFT[A-Z0-9]*\b|Android TV|Fire\s?TV|Google\s?TV|Smart[- ]?TV|HbbTV|Tizen|WebOS|Web0S|NetCast|BRAVIA|Viera|Roku|TV Safari|TV;|MStar|Hisense|VIDAA|Ironmax/i.test(navigator.userAgent||'')));
 let dismissed=0,busy=false,panel=null,priorFocus=null,available=0,countdown=null,applying=false,pending=0,seen=0;
 try{pending=Number(sessionStorage.getItem(pendingKey)||0);seen=Number(localStorage.getItem(seenKey)||0)}catch{}
 const url=new URL(location.href),requested=Number(url.searchParams.get('_ys_update')||0);
 if(requested||url.searchParams.has('_ys_refresh')){url.searchParams.delete('_ys_update');url.searchParams.delete('_ys_refresh');try{history.replaceState(history.state,'',url.href)}catch{}}
 function focus(b){if(b?.isConnected)try{b.focus({preventScroll:true})}catch{b.focus()}}
 function stopCountdown(){clearInterval(countdown);countdown=null}
 function hide(){
  stopCountdown();const restore=panel?.contains(document.activeElement);
  panel?.remove();panel=null;delete root.dataset.ysUpdateActive;
  if(restore)focus(priorFocus);
 }
 function activate(revision){
  if(applying)return;applying=true;stopCountdown();
  try{sessionStorage.setItem(pendingKey,String(revision))}catch{}
  const dest=new URL(location.href);dest.searchParams.set('_ys_update',String(revision));dest.searchParams.set('_ys_refresh',String(Date.now()));
  location.replace(dest.href);
 }
 function show(message,revision,success){
  hide();priorFocus=document.activeElement;
  const box=document.createElement('section');panel=box;
  box.setAttribute('aria-label','Mise à jour de l’application');
  box.style.cssText='position:fixed;z-index:2147483640;bottom:max(12px,env(safe-area-inset-bottom));right:12px;width:min(410px,calc(100vw - 24px));box-sizing:border-box;padding:14px;border:1px solid #82cfd6;border-radius:12px;background:#102234;color:#f6fafc;box-shadow:0 6px 24px #0009;font:500 15px/1.4 system-ui,sans-serif';
  const status=document.createElement('div');status.setAttribute('role','status');status.textContent=message;box.append(status);
  const actions=document.createElement('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:10px';box.append(actions);
  function button(label,fn,primary){
   const b=document.createElement('button');b.type='button';b.textContent=label;
   b.style.cssText='min-height:44px;padding:8px 13px;border:1px solid #82cfd6;border-radius:8px;font:inherit;cursor:pointer;background:'+(primary?'#9ae8df;color:#092332':'#172e40;color:#f6fafc');
   b.addEventListener('focus',()=>b.style.outline='3px solid #fff');
   b.addEventListener('blur',()=>b.style.outline='');
   b.addEventListener('click',fn);actions.append(b);return b;
  }
  let primary;
  if(success){primary=button('Fermer',hide,false)}
  else{
   root.dataset.ysUpdateActive='true';
   button('Plus tard',()=>{dismissed=revision;hide()},false);
   primary=button('Activer la mise à jour',()=>activate(revision),true);
   primary.dataset.ysUpdatePrimary='true';
   const hint=document.createElement('div');hint.style.cssText='margin-top:8px;font-size:13px;color:#d0e7eb';box.append(hint);
   if(Math.max(pending,requested)>=revision){
    // Avoid reloading endlessly if a server/cache still returns the previous revision.
    hint.textContent='La nouvelle version n’a pas encore été chargée. Réessayez ou relancez l’application.';
   }else{
    let seconds=30;
    const render=()=>{hint.textContent='Activation automatique dans '+seconds+' s · vous pouvez choisir Plus tard.'};
    render();countdown=setInterval(()=>{if(panel!==box||document.hidden||applying)return;if(--seconds<=0){activate(revision);return}render()},1000);
   }
  }
  document.body.append(box);
  // A TV must start on the primary button; normal remote navigation is suspended.
  if(isTV()&&!success)focus(primary);
  if(success)setTimeout(()=>{if(panel===box)hide()},6500);
 }
 function normalize(e){
  const code=e.keyCode||e.which||0;
  if([4,166,461,10009].includes(code))return 'Back';
  const keys={OK:'Enter',Accept:'Enter',Select:'Enter',DPAD_CENTER:'Enter',Up:'ArrowUp',Down:'ArrowDown',Left:'ArrowLeft',Right:'ArrowRight',DPAD_UP:'ArrowUp',DPAD_DOWN:'ArrowDown',DPAD_LEFT:'ArrowLeft',DPAD_RIGHT:'ArrowRight',Escape:'Back',Backspace:'Back',GoBack:'Back',BrowserBack:'Back'};
  const key=keys[e.key]||e.key||'';
  if(['Enter','Back','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab',' '].includes(key))return key;
  return ({13:'Enter',19:'ArrowUp',20:'ArrowDown',21:'ArrowLeft',22:'ArrowRight',23:'Enter',32:' ',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',66:'Enter'})[code]||key;
 }
 function updateRemoteKey(key,repeat=false){
  if(!panel||root.dataset.ysUpdateActive!=='true')return false;
  const buttons=[...panel.querySelectorAll('button')];
  const primary=buttons.find(b=>b.dataset.ysUpdatePrimary==='true')||buttons[0];
  if(key==='Back'){dismissed=available;hide();return true}
  if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Tab','ShiftTab'].includes(key)){
   const currentIndex=buttons.indexOf(document.activeElement),step=['ArrowLeft','ArrowUp','ShiftTab'].includes(key)?-1:1;
   focus(currentIndex<0?primary:buttons[(currentIndex+step+buttons.length)%buttons.length]);return true;
  }
  if(key==='Enter'||key===' '){if(!repeat)(buttons.includes(document.activeElement)?document.activeElement:primary)?.click();return true}
  return false
 }
 window.addEventListener('keydown',e=>{
  if(!panel||!(panel.contains(document.activeElement)||(root.dataset.ysUpdateActive==='true'&&isTV())))return;
  let key=normalize(e);if(key==='Tab'&&e.shiftKey)key='ShiftTab';
  if(updateRemoteKey(key,e.repeat)){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 // Le premier APK Fire TV ne transmet pas les événements DOM. Son Activity appelle
 // window.YSTVRemote(cmd) directement, puis injecte remote.js à onPageFinished.
 // Intercepter son affectation sans empêcher le script historique de s'initialiser.
 if(app==='yst'){
  const commands={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',ok:'Enter',back:'Back'};
  let legacy=null;
  const bridge=cmd=>{
   if(root.dataset.ysUpdateActive==='true'){
    if(commands[cmd])updateRemoteKey(commands[cmd]);
    return true; // aucune action derrière la boîte de mise à jour
   }
   if(window.YSTVRadioRemote?.(cmd))return true;
   const channel=window.YSTVChannelRemote?.(cmd);
   if(channel===true)return true;
   return typeof legacy==='function'?legacy(cmd):false;
  };
  const receive=fn=>{
   if(typeof fn!=='function'||fn===bridge)return;
   legacy=fn;root.dataset.ysNativeRemote='true';
   setTimeout(()=>{if(root.dataset.ysUpdateActive==='true')focus(panel?.querySelectorAll('button')[1])},0);
  };
  try{const existing=window.YSTVRemote;Object.defineProperty(window,'YSTVRemote',{configurable:true,get:()=>legacy?bridge:undefined,set:receive});if(existing)receive(existing)}catch{}
 }

 if((pending>0&&current>=pending)||(requested>0&&current>=requested)||(seen>0&&current>seen)){
  try{sessionStorage.removeItem(pendingKey)}catch{}
  pending=0;show('Mise à jour activée.',current,true);
 }
 try{localStorage.setItem(seenKey,String(current))}catch{}
 async function check(){
  if(busy||document.hidden||applying)return;busy=true;let timer;
  try{
   const controller=typeof AbortController==='function'?new AbortController():null;
   if(controller)timer=setTimeout(()=>controller.abort(),10000);
   const response=await fetch(versionURL.href,{cache:'no-store',credentials:'same-origin',...(controller?{signal:controller.signal}:{})});
   if(!response.ok)return;
   const data=await response.json(),revision=data?.apps?.[app];
   if(!Number.isSafeInteger(revision)||revision<=current||revision<=dismissed||revision===available)return;
   available=revision;show('Mise à jour disponible.',revision,false);
  }catch{}finally{clearTimeout(timer);busy=false}
 }
 window.addEventListener('focus',check);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 setInterval(check,300000);check();
 if('serviceWorker'in navigator)navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{});
})();
