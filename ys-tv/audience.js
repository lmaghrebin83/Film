/* YS.TV : mesure d'audience facultative (GA4), sans mesure avant accord. */
(()=>{
'use strict';
if(window.top!==window||window.__ystvAudience)return;
window.__ystvAudience=true;
const ID='G-J8735MJBDS',KEY='ystv-audience-consent-v1',ORIGIN=location.origin,SAFE=new Set(['general','film','serie','telefilm','shortcom','documentaires','animation','spectacles','evenements','archives','info','flash_info','edition_speciale','reportage','live','magazines','jeux','divertissement','telerealite','musique','musique_orientale','musique_occidentale','sports','meteo','service','cuisine','bricolage','mecanique','formats_courts','sciences','weekend','soutien_scolaire','infotainment','docufiction','publicite','monde']);
const live=document.getElementById('live-iframe');
if(!live)return;
let choice=null,loaded=false,counted=false,channel=null,position=null,started=false,watched=0,lastTick=0;
try{choice=localStorage.getItem(KEY)}catch{}
const cleanUrl=ORIGIN+location.pathname.replace(/index\.html$/,'');
const consent={ad_storage:'denied',ad_personalization:'denied',ad_user_data:'denied',analytics_storage:'denied'};
function tag(){window.dataLayer=window.dataLayer||[];window.dataLayer.push(arguments)}
function send(name,params={}){if(choice==='yes'&&loaded)tag('event',name,{send_to:ID,page_location:cleanUrl,...params})}
function currentChannel(){
 try{const u=new URL(live.src,location.href);if(u.origin!==ORIGIN)return 'other';if(u.pathname.endsWith('/monde.html'))return 'monde';
 const val=u.searchParams.get('channel')||'general';return SAFE.has(val)?val:'other'}catch{return 'other'}
}
function watchReset(){position=null;started=false;watched=0;lastTick=0}
function channelChanged(){
 if(choice!=='yes')return;
 const value=currentChannel();if(value!==channel){channel=value;watchReset();send('ystv_channel_view',{ystv_channel:value})}
}
function normalize(){if(choice!=='yes'||document.visibilityState!=='visible'){position=null;lastTick=0;return}
 channelChanged();let p;try{const w=live.contentWindow;if(typeof w.playbackPosition==='function')p=w.playbackPosition();
 else{const v=w.document.querySelector('video');if(v&&!v.paused&&!v.ended)p=[v.duration,v.currentTime]}}catch{}
 const now=performance.now(),cur=Array.isArray(p)?Number(p[1]):NaN;
 if(!Number.isFinite(cur)){position=null;lastTick=0;return}
 if(position!==null&&cur>position+0.15&&cur-position<15){
 if(!started){started=true;send('ystv_watch_start',{ystv_channel:channel})}
 watched+=Math.min(cur-position,Math.max(0,(now-lastTick)/1000),6);
 if(watched>=30){const seconds=Math.floor(watched);watched-=seconds;send('ystv_watch_time',{ystv_channel:channel,value:seconds})}
 }
 position=cur;lastTick=now;
}
function enable(){
 window['ga-disable-'+ID]=false;
 if(!loaded){
 loaded=true;window.gtag=tag;
 tag('consent','default',consent);
 tag('consent','update',{...consent,analytics_storage:'granted'});
 tag('js',new Date());
 tag('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:cleanUrl,page_title:'YS.TV',page_referrer:'',cookie_path:'/Film/ys-tv/'});
 const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ID);document.head.append(script);
 }else{tag('consent','update',{...consent,analytics_storage:'granted'})}
 if(!counted){counted=true;send('page_view',{page_title:'YS.TV'})}
 channelChanged();
}
function disable(){
 window['ga-disable-'+ID]=true;
 if(loaded)tag('consent','update',consent);
 watchReset();channel=null;
 for(const part of document.cookie.split(';')){
 const name=part.trim().split('=')[0];if(!/^_ga(?:_|$)/.test(name))continue;
 for(const path of ['/','/Film','/Film/','/Film/ys-tv','/Film/ys-tv/']){document.cookie=name+'=; Max-Age=0; Path='+path+'; SameSite=Lax';document.cookie=name+'=; Max-Age=0; Path='+path+'; Domain='+location.hostname+'; SameSite=Lax'}
 }
}
const style=document.createElement('style');style.textContent='.ystv-audience-panel{position:fixed;z-index:10001;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(480px,calc(100% - 24px));box-sizing:border-box;padding:14px;background:#071426f5;color:#fff;border:1px solid #65e8ff;border-radius:12px;box-shadow:0 6px 24px #0009;font:14px/1.45 system-ui,sans-serif}.ystv-audience-panel p{margin:0 0 9px}.ystv-audience-panel .ystv-choice{display:flex;gap:8px;flex-wrap:wrap}.ystv-audience-panel button{flex:1;background:#172b3b;color:white;border:1px solid #65e8ff;padding:10px;border-radius:7px;cursor:pointer;font:inherit}.ystv-audience-setting{background:none;color:#b9d1e4;border:0;text-decoration:underline;font:12px system-ui;cursor:pointer;padding:7px}.viewer-footer .ystv-audience-setting{flex-basis:100%}.ystv-audience-panel[hidden]{display:none!important}';document.head.append(style);
const panel=document.createElement('section');panel.className='ystv-audience-panel';panel.setAttribute('aria-label','Mesure d’audience facultative');panel.hidden=choice==='yes'||choice==='no';panel.innerHTML='<p><strong>Mesure d’audience (facultative)</strong></p><p>Autorises-tu YS.TV à utiliser Google Analytics pour mesurer les visites et le visionnage ? Tu peux refuser et changer ce choix à tout moment. Aucune mesure avant accord.</p><div class="ystv-choice"><button type="button" data-choice="no">Refuser</button><button type="button" data-choice="yes">Accepter</button></div>';document.body.append(panel);
function setting(target){if(!target)return;const b=document.createElement('button');b.type='button';b.className='ystv-audience-setting';b.textContent='Préférences d’audience';b.addEventListener('click',()=>{panel.hidden=false;panel.querySelector('button').focus()});target.append(b)}
setting(document.querySelector('.viewer-footer'));setting(document.querySelector('#channel-picker'));
panel.addEventListener('click',e=>{const val=e.target.closest('button[data-choice]')?.dataset.choice;if(!val)return;choice=val;try{localStorage.setItem(KEY,val)}catch{}panel.hidden=true;val==='yes'?enable():disable()});
const observer=new MutationObserver(channelChanged);observer.observe(live,{attributes:true,attributeFilter:['src']});
live.addEventListener('load',watchReset);
document.addEventListener('visibilitychange',()=>{position=null;lastTick=0});
setInterval(normalize,5000);
if(choice==='yes')enable();else if(choice==='no')disable();
})();
