(()=>{if(window.YSTVRemote)return;
 const $=id=>document.getElementById(id);
 const menu=$('channel-picker'),toggle=$('viewer-channels'),frame=$('viewer-frame');
 if(!menu||!toggle||!frame)return;
 const style=document.createElement('style');style.textContent='body{overflow:hidden!important;background:#000}.viewer-frame{width:100vw!important;height:100vh!important;max-width:none!important;aspect-ratio:auto!important;border:0!important;border-radius:0!important}.viewer-footer{display:none!important}.viewer-screen-actions{top:24px!important;right:32px!important}.viewer-zap-controls{right:32px!important;bottom:40px!important}button:focus{outline:3px solid #65e8ff!important;outline-offset:3px!important}#channel-picker{padding:24px!important}';document.head.append(style);
 const visible=b=>b&&!b.disabled&&!b.closest('[hidden]')&&b.getClientRects().length>0&&getComputedStyle(b).visibility!=='hidden';
 let sound=document.createElement('button');sound.type='button';sound.className='viewer-share';sound.style.cssText='position:absolute;z-index:10;bottom:40px;left:32px;border:1px solid #65e8ff;border-radius:8px;background:#071527;color:#fff;padding:8px 14px';sound.textContent='Son / Lecture';sound.setAttribute('aria-label','Activer ou couper le son et relancer la lecture');frame.append(sound);
 function media(){try{const d=$('live-iframe').contentDocument;const bs=[...d.querySelectorAll('.actions button')];const start=bs.find(b=>!b.hidden&&b.textContent.includes('Démarrer'));const volume=bs.find(b=>!b.hidden&&/son/i.test(b.textContent));(start||volume)?.click()}catch(e){}}
 sound.onclick=media;
 const candidates=()=>[...(!menu.hidden?menu:frame).querySelectorAll('button')].filter(b=>visible(b)&&(menu.hidden||menu.contains(b)));
 let last=toggle;
 function focus(b){if(!visible(b))return;b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',inline:'nearest'});last=b}
 function move(dir){const all=candidates();const cur=all.includes(document.activeElement)?document.activeElement:all.includes(last)?last:null;if(!cur){focus(all[0]);return}
 const a=cur.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height/2;
 const vertical=dir==='up'||dir==='down',sign=dir==='up'||dir==='left'?-1:1;
 const ranked=all.filter(b=>b!==cur).map(b=>{const r=b.getBoundingClientRect(),dx=r.left+r.width/2-x,dy=r.top+r.height/2-y;const p=(vertical?dy:dx)*sign,q=Math.abs(vertical?dx:dy);return {b,p,score:p+2*q}}).filter(v=>v.p>3).sort((a,b)=>a.score-b.score);
 if(ranked.length)focus(ranked[0].b);
 }
 function zap(dir){const b=[...document.querySelectorAll('.viewer-zap-controls button')][dir==='plus'?0:1];if(b)b.click();focus(toggle)}
 window.YSTVRemote=cmd=>{
  if(cmd==='back'){if(!menu.hidden){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return true}return false}
  if(cmd==='menu'){toggle.click();if(menu.hidden)focus(toggle);return true}
  if(cmd==='plus'||cmd==='minus'){zap(cmd);return true}
  if(cmd==='play'){media();return true}
  if(cmd==='ok'){const all=candidates();const b=all.includes(document.activeElement)?document.activeElement:all.includes(last)?last:toggle;b.click();return true}
  move(cmd);return true
 };
 focus(toggle);
})();