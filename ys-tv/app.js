/* YS.TV catalogue : toute la gestion s'effectue dans content.json, sur le dépôt GitHub du propriétaire. */
const ACCEPTED = new Set(['info','sciences','documentaires','archives']);
const escapeURL = (value) => {
 try { const u=new URL(String(value),document.baseURI); return (u.protocol==='https:' || u.protocol==='http:') ? u : null; }catch{return null;}
};
function makeMedia(url,parent){
 const u=escapeURL(url);if(!u)return false;
 let videoId='';
 if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname))videoId=u.searchParams.get('v')||'';
 if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)&&u.pathname.startsWith('/live/'))videoId=u.pathname.split('/')[2]||'';
 if(u.hostname==='youtu.be')videoId=u.pathname.slice(1);
 if(videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)){
  const frame=document.createElement('iframe');frame.title='Lecteur vidéo YS.TV';frame.loading='lazy';frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allowFullscreen=true;frame.src='https://www.youtube-nocookie.com/embed/'+videoId;parent.replaceChildren(frame);return true;
 }
 if(/\.mp4($|\?)/i.test(u.href)){
  const player=document.createElement('video');player.controls=true;player.playsInline=true;player.preload='metadata';player.src=u.href;parent.replaceChildren(player);return true;
 }
 return false;
}
function el(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
let allVideos=[],filter='all';
function renderCatalog(){const target=document.getElementById('catalog');if(!target)return;const q=(document.getElementById('search')?.value||'').trim().toLowerCase();target.replaceChildren();let filtered=allVideos.filter(v=>(filter==='all'||v.category===filter)&&[v.title,v.description,v.category].join(' ').toLowerCase().includes(q));if(!filtered.length){const p=el('div','panel','Aucune vidéo publiée dans cette sélection pour le moment.');target.append(p);return;}for(const v of filtered){const card=el('article','card');card.append(el('div','num',(v.category||'replay').toUpperCase()));card.append(el('h3','',v.title||'Sans titre'));card.append(el('p','',v.description||''));const media=el('div','videobox');media.style.marginTop='18px';if(!makeMedia(v.url,media))media.append(el('p','muted','Lien vidéo non reconnu'));card.append(media);target.append(card);}}
async function initialize(){try{const res=await fetch('content.json',{cache:'no-store'});if(!res.ok)throw Error('catalogue indisponible');const data=await res.json();allVideos=Array.isArray(data.videos)?data.videos.filter(v=>v&&typeof v==='object'&&ACCEPTED.has(v.category)&&typeof v.url==='string'):[];
const player=document.getElementById('live-player');if(player&&Array.isArray(data.settings?.test_playlist)&&data.settings.test_playlist.length){
const ids=data.settings.test_playlist.filter(id=>/^[a-zA-Z0-9_-]{11}$/.test(id));
if(ids.length){const frame=document.createElement('iframe');frame.title='YS.TV — diffusion test en boucle';frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.src='https://www.youtube-nocookie.com/embed/'+ids[0]+'?autoplay=1&mute=1&playsinline=1&loop=1&playlist='+ids.join(',');player.replaceChildren(frame);const note=player.parentElement.querySelector('.hint');if(note)note.textContent='Diffusion test en boucle. Activez le son ou appuyez sur Lecture si nécessaire. Lecture indépendante pour chaque spectateur.';}
}else if(player&&data.settings?.live_video_url)makeMedia(data.settings.live_video_url,player);
const next=document.getElementById('next-program');if(next&&data.settings?.next_program)next.textContent=String(data.settings.next_program);
const schedule=document.getElementById('schedule');if(schedule&&Array.isArray(data.programmes)&&data.programmes.length){schedule.replaceChildren();for(const p of data.programmes){const row=el('p','');row.append(el('strong','',String(p.date||'Date à venir')));row.append(document.createTextNode(' — '+String(p.title||'Émission')));schedule.append(row);}}
renderCatalog();}catch(e){const catalog=document.getElementById('catalog');if(catalog)catalog.textContent='Impossible de charger le catalogue. Vérifiez le fichier content.json.';}}
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',b===button));renderCatalog();}));document.getElementById('search')?.addEventListener('input',renderCatalog);initialize();
