/* YST — édition du Nouvel An 2027, heure de Paris, sans modification des programmes. */
(function(){
'use strict';
const START=Date.parse('2026-12-25T00:00:00+01:00');
const EVE=Date.parse('2026-12-31T00:00:00+01:00');
const LAST_HOUR=Date.parse('2026-12-31T23:00:00+01:00');
const MIDNIGHT=Date.parse('2027-01-01T00:00:00+01:00');
const END=MIDNIGHT+120000;
const pad=n=>String(n).padStart(2,'0');
const protectedCategory=value=>/(?:religion|coran|quran|islam)/i.test(String(value||''));
function phase(now,context={}){
 if(!Number.isFinite(now)||now<START||now>=END||context.guide||
    [context.channel,context.rawChannel,context.bouquet,context.category,context.source].some(protectedCategory))return 'off';
 if(now>=MIDNIGHT)return 'fireworks';
 if(now>=MIDNIGHT-10000)return 'final';
 if(now>=LAST_HOUR)return 'seconds';
 return now>=EVE?'hours':'days';
}
function countdown(now,state){
 const seconds=Math.max(0,Math.ceil((MIDNIGHT-now)/1000));
 if(state==='final')return String(seconds);
 if(state==='seconds')return pad(Math.floor(seconds/60))+':'+pad(seconds%60);
 if(state==='hours')return pad(Math.floor(seconds/3600))+' h '+pad(Math.floor(seconds/60)%60)+' min';
 const days=Math.floor(seconds/86400),hours=Math.floor(seconds/3600)%24;
 return days+' '+(days===1?'jour':'jours')+' '+pad(hours)+' h';
}
if(typeof module==='object'&&module.exports){module.exports={phase,countdown,START,EVE,LAST_HOUR,MIDNIGHT,END};return;}
const stage=document.querySelector('.screen-stage');
if(!stage||typeof broadcastNow!=='function'||typeof channelCategory==='undefined')return;
const query=new URLSearchParams(location.search);
const context=()=>({guide:query.get('guide')==='1',rawChannel:query.get('channel'),bouquet:query.get('bouquet'),
 channel:channelCategory,category:activeSegment?.item?.category||activeCategory,source:activeSegment?.item?.source});
// Ne jamais créer d'incrustation sur les antennes religieuses, même via un ancien lien.
const initial=context();
if(phase(MIDNIGHT,{...initial,category:null,source:null})==='off')return;
const make=(tag,cls,value)=>{const node=document.createElement(tag);node.className=cls;if(value)node.textContent=value;return node};
const panel=make('section','ysny-panel');
panel.hidden=true;
panel.setAttribute('aria-label','Nouvel An 2027');
const canvas=make('canvas','ysny-sky');
canvas.setAttribute('aria-hidden','true');
const copy=make('div','ysny-copy');
const eyebrow=make('div','ysny-eyebrow','YST • NOUVEL AN');
const number=make('div','ysny-number');
const subtitle=make('div','ysny-subtitle','avant 2027 · heure de Paris');
copy.append(eyebrow,number,subtitle);panel.append(canvas,copy);
const css=document.createElement('style');css.textContent=`
.ysny-panel{position:absolute;bottom:clamp(10px,2.4vw,27px);left:clamp(10px,2.4vw,27px);z-index:28;display:flex;align-items:center;justify-content:center;box-sizing:border-box;max-width:60%;padding:clamp(7px,1.3vw,16px) clamp(12px,2vw,24px);border:1px solid #e6bf6599;border-left:3px solid #f4d184;background:linear-gradient(125deg,#06162cec,#102c45f2);border-radius:8px;box-shadow:0 3px 22px #0007;color:#fff4d5;font-family:system-ui,sans-serif;pointer-events:none}
.ysny-panel[hidden]{display:none!important}
.ysny-copy{position:relative;z-index:1;text-align:left;min-width:0}
.ysny-eyebrow{font-size:clamp(8px,1.25vw,15px);font-weight:750;letter-spacing:.13em;color:#e4d8b8}
.ysny-number{font-variant-numeric:tabular-nums;font-weight:850;font-size:clamp(18px,3.8vw,48px);line-height:1.13;color:#ffdc91;white-space:nowrap;letter-spacing:-.02em}
.ysny-subtitle{font-size:clamp(8px,1.2vw,14px);color:#e1e9fa}
.ysny-sky{display:none;position:absolute;inset:0;width:100%;height:100%}
.ysny-panel.ysny-full{inset:0;max-width:none;padding:0;border:0;border-radius:0;z-index:120;background:radial-gradient(ellipse at 50% 46%,#142b46 0%,#071426 47%,#02060f 95%);overflow:hidden}
.ysny-full .ysny-copy{text-align:center;padding:clamp(12px,4vw,45px);text-shadow:0 3px 22px #020510,0 0 42px #000}
.ysny-full .ysny-eyebrow{font-size:clamp(11px,2.4vw,28px);letter-spacing:.25em;color:#f5dc9c}
.ysny-full .ysny-number{font-size:clamp(60px,23vw,300px);line-height:1.04;font-weight:900;color:#ffe4a0}
.ysny-full .ysny-subtitle{font-size:clamp(13px,3vw,34px);letter-spacing:.08em;font-weight:600}
.ysny-full.ysny-celebrate .ysny-number{font-size:clamp(54px,18vw,220px);letter-spacing:.015em}
.ysny-celebrate .ysny-sky{display:block}

/* Décompte discret ; la mise en scène plein écran demeure inchangée à minuit. */
.ysny-panel:not(.ysny-full){bottom:clamp(4px,.9vw,11px);left:clamp(4px,.9vw,11px);max-width:min(48%,220px);padding:3px 6px;border-left-width:2px;border-radius:4px;box-shadow:0 2px 6px #0006}
.ysny-panel:not(.ysny-full) .ysny-copy{display:flex;align-items:baseline;flex-wrap:wrap;column-gap:5px;row-gap:1px}
.ysny-panel:not(.ysny-full) .ysny-eyebrow{font-size:clamp(9px,.9vw,12px);letter-spacing:0;font-weight:650}
.ysny-panel:not(.ysny-full) .ysny-number{font-size:clamp(10px,1vw,13px);line-height:1.15;letter-spacing:0;white-space:normal}
.ysny-panel:not(.ysny-full) .ysny-subtitle{display:none}

`;
document.head.append(css);
const ctx=canvas.getContext('2d');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let lastPhase='',lastText='',frame=0,lastPaint=-1,muting=false,paintedStatic=false;
const palette=['#ffdb85','#f8b94f','#fcebd0','#6ddafa','#4b8cff','#e5f4ff'];
// Une animation générative originale ; les trajectoires dépendent de l'heure de diffusion.
function random(seed){let n=seed|0;return ()=>{n=Math.imul(n^n>>>15,1|n);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296}}
function drawSky(elapsed){
 if(!ctx)return;
 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const ratio=Math.min(1.65,window.devicePixelRatio||1),w=rect.width,h=rect.height;
 const width=Math.round(w*ratio),height=Math.round(h*ratio);
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 const dim=Math.min(w,h),t=reduced.matches?5.7:Math.max(0,elapsed);
 // Ciel, étoiles discrètes et silhouette stylisée, entièrement dessinés localement.
 const stars=random(2027);ctx.fillStyle='#b8d5fa';
 for(let i=0;i<70;i++){ctx.globalAlpha=.16+stars()*.38;const x=stars()*w,y=stars()*h*.86;ctx.fillRect(x,y,1,1)}
 ctx.globalAlpha=1;
 const skyline=random(927);ctx.fillStyle='#030913';let x=0;
 while(x<w){const bw=dim*(.024+skyline()*.065),bh=h*(.045+skyline()*.09);ctx.fillRect(x,h-bh,bw+1,bh);x+=bw;}
 const latest=Math.floor(t/0.75);
 for(let k=Math.max(0,latest-5);k<=latest;k++){
  const burst=random(9127+k*197),age=t-k*.75;if(age<0||age>3.9)continue;
  const bx=w*(.12+burst()*.76),by=h*(.12+burst()*.57),radius=dim*(.16+burst()*.15),color=palette[k%2===0?Math.floor(burst()*3):3+Math.floor(burst()*3)],count=70+Math.floor(burst()*24);
  if(age<.36&&!reduced.matches){ctx.strokeStyle=color;ctx.globalAlpha=.7;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(bx,h);ctx.lineTo(bx, h+(by-h)*(age/.36));ctx.stroke();continue;}
  const a=Math.max(0,age-.36),spread=1-Math.exp(-a*1.35),fade=Math.max(0,1-a/3.5);
  for(let i=0;i<count;i++){
   const angle=Math.PI*2*i/count+(burst()-.5)*.11,vel=.5+burst()*.5,dist=radius*vel*spread,tail=Math.max(0,dist-dim*(.013+.027*fade));
   const dx=Math.cos(angle),dy=Math.sin(angle),gravity=dim*.050*a*a;
   ctx.globalAlpha=fade*(.40+burst()*.57);ctx.strokeStyle=color;ctx.lineWidth=1.1+burst()*1.25;ctx.beginPath();ctx.moveTo(bx+dx*tail,by+dy*tail+gravity);ctx.lineTo(bx+dx*dist,by+dy*dist+gravity);ctx.stroke();
   if(i%3===0){ctx.fillStyle='#fff4d4';ctx.beginPath();ctx.arc(bx+dx*dist,by+dy*dist+gravity,1.1,0,Math.PI*2);ctx.fill();}
  }
 }
 ctx.globalAlpha=1;
}
function setMute(value){if(value===muting)return;muting=value;window.YSTVAudio?.setNewYearMuted?.(value);}
function paint(time){
 frame=0;if(lastPhase!=='fireworks'||document.hidden)return;
 if(time-lastPaint>=40||lastPaint<0){lastPaint=time;drawSky((broadcastNow()-MIDNIGHT)/1000);}
 if(!reduced.matches)frame=requestAnimationFrame(paint);else paintedStatic=true;
}
function tick(){
 const now=broadcastNow(),state=phase(now,context()),full=state==='final'||state==='fireworks';
 if(state!==lastPhase){
  if(state!=='off'){stage.querySelector('.festive-garland')?.remove();const other=stage.querySelector('.ysfest');if(other){other.hidden=true;other.remove();}if(!panel.isConnected)stage.append(panel);}else{panel.remove();}
  panel.hidden=state==='off';
  panel.classList.toggle('ysny-full',full);
  panel.classList.toggle('ysny-celebrate',state==='fireworks');
  eyebrow.textContent=state==='fireworks'?'BONNE ANNÉE !':full?'YST • NOUVEL AN':'Nouvel An';
  subtitle.textContent=state==='fireworks'?'YST vous souhaite une excellente année':state==='final'?'Bienvenue en 2027':'avant 2027 · heure de Paris';
  lastPhase=state;lastText=null;paintedStatic=false;
  if(state!=='fireworks'&&frame){cancelAnimationFrame(frame);frame=0;}
 }
 setMute(full);
 const value=state==='off'?'':state==='fireworks'?'2027':countdown(now,state);
 if(value!==lastText){number.textContent=value;panel.setAttribute('aria-label','Nouvel An 2027 · '+value+' · heure de Paris');lastText=value;}
 if(state==='fireworks'&&!frame&&!document.hidden&&(!reduced.matches||!paintedStatic)){lastPaint=-1;frame=requestAnimationFrame(paint);}
}
tick();const timer=setInterval(()=>{tick();if(broadcastNow()>=END+1000)clearInterval(timer);},100);
document.addEventListener('visibilitychange',tick);
window.addEventListener('resize',()=>{paintedStatic=false;tick();});
window.addEventListener('pagehide',()=>{if(frame)cancelAnimationFrame(frame);frame=0;setMute(false);});
window.addEventListener('pageshow',tick);
})();
