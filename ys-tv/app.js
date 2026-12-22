/* YS.TV — diffusion en boucle, pilotée par la régie propriétaire. */
const YSTV_HOST='https://bible-officielle-you-space.neighborlygem16.chatgpt.site';
const playerBox=document.getElementById('live-player');
const nextProgram=document.getElementById('next-program');
const schedule=document.getElementById('schedule');
const note=playerBox?.parentElement.querySelector('.hint');
const badge=document.querySelector('#direct .section-header .tag');
const labels={info:'Journal TV',documentaires:'Documentaire',sciences:'Sciences',meteo:'Météo',archives:'Archives',autre:'Programme'};
let playlist=[],activeId=null,media=null,yt=null,muted=true,serial=0,ytReady=null,hasLoaded=false,failures=0,timer=null;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
const button=el('button','btn ghost','Activer le son');button.type='button';
const start=el('button','btn primary','Démarrer la lecture');start.type='button';start.hidden=true;
const controls=el('div','actions');controls.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin-top:12px';controls.append(button,start);
const visibilityStyle=el("style");visibilityStyle.textContent="[hidden]{display:none!important}";document.head.append(visibilityStyle);
if(playerBox){if(playerBox.classList.contains('wrap')){controls.style.cssText+=';position:absolute;bottom:12px;left:12px;z-index:5';document.body.append(controls)}else playerBox.after(controls)}
function status(text){if(note)note.textContent=text}
button.onclick=()=>{muted=!muted;if(media)media.muted=muted;if(yt)try{muted?yt.mute():yt.unMute()}catch{}button.textContent=muted?'Activer le son':'Couper le son'}
start.onclick=()=>{start.hidden=true;if(media)media.play().catch(()=>{start.hidden=false});else if(yt)try{yt.playVideo()}catch{start.hidden=false}else if(playlist.length)play(playlist[0])}
function stop(){clearTimeout(timer);timer=null;if(media){media.onended=null;media.onerror=null;media.pause();media.removeAttribute('src');media.load();media=null}if(yt){try{yt.destroy()}catch{}yt=null}}
function standby(msg){serial++;stop();activeId=null;if(playerBox){const box=el('div','standby');box.append(el('strong','','YS.TV'),el('p','',msg));playerBox.replaceChildren(box)}start.hidden=true;controls.hidden=true;status(msg);if(nextProgram)nextProgram.textContent='Programme à venir';if(badge)badge.textContent='Hors antenne'}
function renderSchedule(){if(!schedule)return;schedule.replaceChildren();if(!playlist.length){schedule.append(el('p','muted','Aucune émission à l’antenne.'));return}for(const item of playlist){const row=el('p','');row.append(el('strong','',labels[item.category]||'Programme'),document.createTextNode(' — '+item.title));schedule.append(row)}}
function valid(i){if(!i||typeof i.id!=='string'||typeof i.title!=='string')return false;if(i.source==='youtube')return /^[A-Za-z0-9_-]{11}$/.test(i.youtubeId||'');if(i.source==='mp4'){try{const u=new URL(i.url);return u.origin===YSTV_HOST&&/^\/api\/ystv\/media\/[a-f0-9-]{36}\.mp4$/.test(u.pathname)}catch{}}return false}
function next(){if(!playlist.length){standby('Aucune émission programmée.');return}const index=playlist.findIndex(i=>i.id===activeId);play(playlist[(index+1)%playlist.length])}
function failure(token){if(token!==serial)return;failures++;status('Une vidéo est momentanément indisponible.');if(failures>=playlist.length){standby('Le signal est momentanément indisponible.');return}timer=setTimeout(()=>{if(token===serial)next()},1500)}
function nextLabel(){if(!nextProgram)return;const i=playlist.findIndex(v=>v.id===activeId);nextProgram.textContent=playlist.length?playlist[(i+1)%playlist.length].title:'Programme à venir'}
function api(){if(window.YT?.Player)return Promise.resolve(window.YT);if(ytReady)return ytReady;ytReady=new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('YouTube non disponible')),15000);window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);resolve(window.YT)};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{clearTimeout(timeout);reject(Error('YouTube non disponible'))};document.head.append(s)}).catch(e=>{ytReady=null;throw e});return ytReady}
async function play(item){if(!playerBox||!item)return;const token=++serial;stop();activeId=item.id;playerBox.replaceChildren();controls.hidden=false;start.hidden=true;button.disabled=false;
 if(badge)badge.textContent='À l’antenne';status('À l’antenne : '+item.title+' · Diffusion en boucle');nextLabel();
 if(item.source==='mp4'){const video=el('video','');video.src=item.url;video.autoplay=true;video.playsInline=true;video.muted=muted;video.controls=false;video.disablePictureInPicture=true;video.preload='auto';video.oncontextmenu=e=>e.preventDefault();video.onended=()=>{if(token===serial){failures=0;next()}};video.onerror=()=>failure(token);video.onplaying=()=>{if(token===serial){failures=0;start.hidden=true}};media=video;playerBox.append(video);video.play().catch(()=>{if(token===serial)start.hidden=false});return}
 const host=el('div');host.id='ystv-youtube-'+token;host.style.cssText='position:absolute;inset:0;width:100%;height:100%';playerBox.append(host);
 try{const YT=await api();if(token!==serial)return;
 yt=new YT.Player(host,{videoId:item.youtubeId,host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',playerVars:{autoplay:1,controls:0,disablekb:1,playsinline:1,rel:0,fs:0,origin:location.origin},events:{onReady:e=>{if(token!==serial)return;muted?e.target.mute():e.target.unMute();e.target.playVideo();timer=setTimeout(()=>{if(token===serial&&e.target.getPlayerState()!==1)start.hidden=false},2500)},onStateChange:e=>{if(token!==serial)return;if(e.data===0){failures=0;next()}else if(e.data===1){failures=0;start.hidden=true;clearTimeout(timer)}},onError:()=>failure(token)}});
 }catch{if(token!==serial)return;const ids=playlist.filter(i=>i.source==='youtube').map(i=>i.youtubeId);if(ids.length===playlist.length&&ids.length){const frame=el('iframe');frame.title='YS.TV — diffusion en boucle';frame.allow='autoplay; encrypted-media; fullscreen';frame.src='https://www.youtube-nocookie.com/embed/'+ids[0]+'?autoplay=1&mute=1&controls=0&disablekb=1&loop=1&playlist='+ids.join(',');playerBox.replaceChildren(frame);button.disabled=true;status('Diffusion YouTube en boucle.')}else failure(token)}
}
async function loadPlaylist(){let incoming;try{const r=await fetch(YSTV_HOST+'/api/ystv/playlist',{cache:'no-store',credentials:'omit'});if(!r.ok)throw Error();const data=await r.json();if(!Array.isArray(data.items))throw Error();incoming=data.items.filter(valid)}catch{if(hasLoaded)return;try{const r=await fetch('content.json',{cache:'no-store'});if(!r.ok)throw Error();const d=await r.json();incoming=(d.settings?.test_playlist||[]).map((youtubeId,i)=>({id:'test-'+(i+1),source:'youtube',youtubeId,title:'Vidéo de test '+(i+1),category:'autre'})).filter(valid)}catch{standby('La programmation est inaccessible.');return}}
 const changed=JSON.stringify(incoming)!==JSON.stringify(playlist);playlist=incoming;hasLoaded=true;renderSchedule();if(!playlist.length){standby('Aucune émission programmée.');return}if(!activeId||!playlist.some(i=>i.id===activeId)){failures=0;play(playlist[0])}else if(changed)nextLabel();
}
loadPlaylist();setInterval(loadPlaylist,30000);
