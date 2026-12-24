/* YS.TV — diffusion en boucle, pilotée par la régie propriétaire. */
const YSTV_HOST='https://bible-officielle-you-space.neighborlygem16.chatgpt.site';
const playerBox=document.getElementById('live-player');
const nextProgram=document.getElementById('next-program');
const schedule=document.getElementById('schedule');
const note=playerBox?.parentElement.querySelector('.hint');
const badge=document.querySelector('#direct .section-header .tag');
const labels={info:'Journal TV',documentaires:'Documentaire',sciences:'Sciences',meteo:'Météo',archives:'Archives',jeunesse:'Jeunesse',musique:'Musique',publicite:'Publicité',autre:'Programme'};
let playlist=[],activeId=null,media=null,yt=null,muted=true,serial=0,ytReady=null,hasLoaded=false,failures=0,timer=null,lastProgramme=null,lastAd=null,activeCategory=null;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
const button=el('button','btn ghost','Activer le son');button.type='button';
const start=el('button','btn primary','Démarrer la lecture');start.type='button';start.hidden=true;
const controls=el('div','actions');controls.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin-top:12px';controls.append(button,start);
const visibilityStyle=el("style");visibilityStyle.textContent="[hidden]{display:none!important}";document.head.append(visibilityStyle);
if(playerBox){if(playerBox.classList.contains('wrap')){controls.style.cssText+=';position:absolute;bottom:12px;left:12px;z-index:5';(playerBox.closest('.screen-stage')||document.body).append(controls)}else playerBox.after(controls)}
function status(text){if(note)note.textContent=text}
button.onclick=()=>{muted=!muted;if(media)media.muted=muted;if(yt)try{muted?yt.mute():yt.unMute()}catch{}button.textContent=muted?'Activer le son':'Couper le son'}
start.onclick=()=>{start.hidden=true;if(media)media.play().catch(()=>{start.hidden=false});else if(yt)try{yt.playVideo()}catch{start.hidden=false}else if(programmes().length)play(programmes()[0])}
function stop(){clearTimeout(timer);timer=null;if(media){media.onended=null;media.onerror=null;media.pause();media.removeAttribute('src');media.load();media=null}if(yt){try{yt.destroy()}catch{}yt=null}}
function standby(msg){serial++;stop();activeId=null;activeCategory=null;if(playerBox){const box=el('div','standby');box.append(el('strong','','YS.TV'),el('p','',msg));playerBox.replaceChildren(box)}start.hidden=true;controls.hidden=true;status(msg);if(nextProgram)nextProgram.textContent='Programme à venir';if(badge)badge.textContent='Hors antenne';hideBroadcastNotices()}
function renderSchedule(){if(!schedule)return;schedule.replaceChildren();if(!playlist.length){schedule.append(el('p','muted','Aucune émission à l’antenne.'));return}for(const item of playlist){const row=el('p','');row.append(el('strong','',labels[item.category]||'Programme'),document.createTextNode(' — '+item.title));schedule.append(row)}}
function valid(i){if(!i||typeof i.id!=='string'||typeof i.title!=='string')return false;if(i.source==='youtube')return /^[A-Za-z0-9_-]{11}$/.test(i.youtubeId||'');if(i.source==='banner'){try{const u=new URL(i.url);return i.category==='publicite'&&u.origin===YSTV_HOST&&/^\/api\/ystv\/banner\/[a-f0-9-]{36}$/.test(u.pathname)&&Number.isInteger(i.duration)&&i.duration>=3&&i.duration<=30}catch{return false}}if(i.source==='mp4'){try{const u=new URL(i.url);return u.origin===YSTV_HOST&&/^\/api\/ystv\/media\/[a-f0-9-]{36}\.mp4$/.test(u.pathname)}catch{}}return false}
function programmes(){return playlist.filter(i=>i.category!=='publicite')}
function ads(){return playlist.filter(i=>i.category==='publicite')}
function following(items,last){const index=items.findIndex(i=>i.id===last);return items.length?items[(index+1)%items.length]:null}
function upcoming(){const p=programmes(),a=ads();if(!p.length)return null;if(activeCategory!=='publicite'&&activeId&&a.length)return following(a,lastAd);return following(p,lastProgramme)}
function next(){const item=upcoming();if(!item){standby('Aucune émission programmée.');return}play(item)}
function failure(token){if(token!==serial)return;failures++;status('Une vidéo ou publicité est momentanément indisponible.');if(failures>=playlist.length){standby('Le signal est momentanément indisponible.');return}clearTimeout(timer);timer=setTimeout(()=>{if(token===serial)next()},1500)}
const nextNotice=document.getElementById('broadcast-next'),nextTitle=document.getElementById('broadcast-next-title'),flashNotice=document.getElementById('broadcast-flash'),flashTitle=document.getElementById('broadcast-flash-title');
let nextShown=-1,flashTimer=null,observedHour=Math.floor(Date.now()/3600000),flashPending=Date.now()%3600000<20000;
function hideNextNotice(){if(nextNotice)nextNotice.hidden=true;nextShown=-1}
function hideBroadcastNotices(){hideNextNotice();clearTimeout(flashTimer);if(flashNotice)flashNotice.hidden=true}
function nextLabel(){const next=following(programmes(),lastProgramme);if(nextProgram)nextProgram.textContent=next?.title||'Programme à venir';if(nextTitle)nextTitle.textContent=next?.title||'';if(!next&&nextNotice)nextNotice.hidden=true}
function nextJournal(){const p=programmes();if(!p.length)return null;const idx=p.findIndex(v=>v.id===lastProgramme);for(let n=1;n<=p.length;n++){const item=p[(idx+n)%p.length];if(item.category==='info')return item}return null}
function playbackPosition(){if(media&&!media.paused&&!media.ended)return [media.duration,media.currentTime];if(yt)try{if(yt.getPlayerState()===1)return [yt.getDuration(),yt.getCurrentTime()]}catch{}return null}
function broadcastTick(){
 const hour=Math.floor(Date.now()/3600000);if(hour!==observedHour){observedHour=hour;flashPending=true}
 if(!activeCategory||activeCategory==='publicite')return;
 const position=playbackPosition();if(!position)return;
 const [duration,current]=position,remaining=duration-current;
 if(!Number.isFinite(duration)||duration<=0||!Number.isFinite(current))return;
 if(nextNotice&&nextShown!==serial&&remaining>0&&remaining<=Math.min(12,Math.max(1,duration*.25))&&following(programmes(),lastProgramme)){nextLabel();nextNotice.hidden=false;nextShown=serial}
 if(flashPending&&flashNotice&&flashTitle&&remaining>2){const journal=nextJournal();if(journal){flashPending=false;flashTitle.textContent=journal.title;flashNotice.hidden=false;clearTimeout(flashTimer);flashTimer=setTimeout(()=>{flashNotice.hidden=true},15000)}}
}

function api(){if(window.YT?.Player)return Promise.resolve(window.YT);if(ytReady)return ytReady;ytReady=new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('YouTube non disponible')),15000);window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);resolve(window.YT)};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{clearTimeout(timeout);reject(Error('YouTube non disponible'))};document.head.append(s)}).catch(e=>{ytReady=null;throw e});return ytReady}
async function play(item){if(!playerBox||!item)return;const token=++serial;stop();hideNextNotice();activeId=item.id;activeCategory=item.category;if(activeCategory==='publicite')lastAd=item.id;else lastProgramme=item.id;playerBox.replaceChildren();controls.hidden=false;start.hidden=true;button.disabled=false;
 if(badge)badge.textContent=item.category==='publicite'?'Publicité':'À l’antenne';status('À l’antenne : '+item.title+' · Diffusion en boucle');nextLabel();
 if(item.category==='publicite'){const label=el('span','','PUBLICITÉ');label.style.cssText='position:absolute;left:12px;top:12px;z-index:4;padding:6px 10px;background:#06101de8;border:1px solid #65e8ff80;border-radius:6px;color:white;font:700 12px system-ui;letter-spacing:.08em;pointer-events:none';playerBox.append(label)}
 if(item.source==='banner'){const pic=el('img');pic.alt=item.title;pic.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#071527';pic.onload=()=>{if(token!==serial)return;failures=0;clearTimeout(timer);timer=setTimeout(()=>{if(token===serial)next()},item.duration*1000)};pic.onerror=()=>failure(token);playerBox.prepend(pic);timer=setTimeout(()=>{if(token===serial)failure(token)},10000);pic.src=item.url;return}
 if(item.source==='mp4'){const video=el('video','');video.src=item.url;video.autoplay=true;video.playsInline=true;video.muted=muted;video.controls=false;video.disablePictureInPicture=true;video.preload='auto';video.oncontextmenu=e=>e.preventDefault();video.onended=()=>{if(token===serial){failures=0;next()}};video.onerror=()=>failure(token);video.onplaying=()=>{if(token===serial){failures=0;start.hidden=true}};media=video;playerBox.append(video);video.play().catch(()=>{if(token===serial)start.hidden=false});return}
 const host=el('div');host.id='ystv-youtube-'+token;host.style.cssText='position:absolute;inset:0;width:100%;height:100%';playerBox.append(host);
 try{const YT=await api();if(token!==serial)return;
 yt=new YT.Player(host,{videoId:item.youtubeId,host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',playerVars:{autoplay:1,controls:0,disablekb:1,playsinline:1,rel:0,fs:0,origin:location.origin},events:{onReady:e=>{if(token!==serial)return;muted?e.target.mute():e.target.unMute();e.target.playVideo();timer=setTimeout(()=>{if(token===serial&&e.target.getPlayerState()!==1)start.hidden=false},2500)},onStateChange:e=>{if(token!==serial)return;if(e.data===0){failures=0;next()}else if(e.data===1){failures=0;start.hidden=true;clearTimeout(timer)}},onError:()=>failure(token)}});
 }catch{if(token!==serial)return;const ids=playlist.filter(i=>i.source==='youtube').map(i=>i.youtubeId);if(!ads().length&&ids.length===playlist.length&&ids.length){const frame=el('iframe');frame.title='YS.TV — diffusion en boucle';frame.allow='autoplay; encrypted-media; fullscreen';frame.src='https://www.youtube-nocookie.com/embed/'+ids[0]+'?autoplay=1&mute=1&controls=0&disablekb=1&loop=1&playlist='+ids.join(',');playerBox.replaceChildren(frame);button.disabled=true;status('Diffusion YouTube en boucle.')}else failure(token)}
}
async function loadPlaylist(){let incoming;try{const r=await fetch(YSTV_HOST+'/api/ystv/playlist',{cache:'no-store',credentials:'omit'});if(!r.ok)throw Error();const data=await r.json();if(!Array.isArray(data.items))throw Error();incoming=data.items.filter(valid)}catch{if(hasLoaded)return;try{const r=await fetch('content.json',{cache:'no-store'});if(!r.ok)throw Error();const d=await r.json();incoming=(d.settings?.test_playlist||[]).map((youtubeId,i)=>({id:'test-'+(i+1),source:'youtube',youtubeId,title:'Vidéo de test '+(i+1),category:'autre'})).filter(valid)}catch{standby('La programmation est inaccessible.');return}}
 const changed=JSON.stringify(incoming)!==JSON.stringify(playlist);playlist=incoming;hasLoaded=true;renderSchedule();if(!programmes().length){standby('Aucune émission programmée.');return}if(!activeId){failures=0;play(programmes()[0])}else if(changed)nextLabel();
}
loadPlaylist();setInterval(loadPlaylist,30000);setInterval(broadcastTick,500);
