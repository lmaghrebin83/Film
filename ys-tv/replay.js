/* YS.TV – un rail de rubriques et un lecteur replay séparé. */
(()=>{'use strict';
const host='https://bible-officielle-you-space.neighborlygem16.chatgpt.site';
const art='var(--replay-art)';
const cats=[
 ['film','Film'],['serie','Série'],['telefilm','Téléfilm'],['shortcom','Format court de fiction'],['documentaires','Documentaire'],
 ['animation','Animation'],['spectacles','Spectacle / captation'],['evenements','Événement spécial'],['archives','Archives'],['info','JT / Information'],
 ['flash_info','Flash info'],['edition_speciale','Édition spéciale'],['reportage','Reportage'],['live','Live / Direct'],['magazines','Magazine'],
 ['jeux','Jeu télévisé'],['divertissement','Divertissement et variétés'],['telerealite','Téléréalité'],['musique','Musique'],['sports','Sport'],
 ['meteo','Météo'],['service','Émission de service'],['cuisine','Cuisine'],['bricolage','Bricolage'],['formats_courts','Programme court'],
 ['sciences','Sciences'],['jeunesse','Jeunesse'],['weekend','Programme du week-end'],['soutien_scolaire','Soutien scolaire'],['infotainment','Info-divertissement'],
 ['docufiction','Docufiction'],['publicite','Publicité'],['autre','Autre']
];
const boundaries=[
 [[0,335,672,1008,1344,1672],0,144],
 [[0,335,672,1008,1344,1672],144,288],
 [[0,335,672,1008,1344,1672],288,430],
 [[0,334,672,1007,1344,1672],430,561],
 [[0,334,666,1007,1344,1672],561,683],
 [[0,334,666,1007,1344,1672],683,807],
 [[0,420,837,1255],807,941]
];
const $=id=>document.getElementById(id);
const rail=$('replay-rail'),previous=$('replay-prev'),next=$('replay-next'),panel=$('replay-catalog'),list=$('replay-list'),heading=$('replay-title'),dialog=$('replay-dialog'),mount=$('replay-player'),live=document.querySelector('#viewer-frame iframe');
let selection=null,items=[],loaded=false,request=null,activeCard=null;
const el=(tag,cls,label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label)n.textContent=label;return n};
function imageStyle(node,idx){const r=Math.floor(idx/5),c=idx%5,[xs,y0,y1]=boundaries[r];const x=xs[c]+2,y=y0+2,w=xs[c+1]-xs[c]-4,h=y1-y0-4;
 node.style.backgroundImage=art;node.style.backgroundSize=(1672/w*100)+'% '+(941/h*100)+'%';node.style.backgroundPosition=(x/(1672-w)*100)+'% '+(y/(941-h)*100)+'%';
}
for(const [idx,[id,label]] of cats.entries()){
 const b=el('button','replay-card');b.type='button';b.setAttribute('aria-label',label);b.setAttribute('aria-pressed','false');b.title=label;
 const picture=el('span','replay-card-art');picture.setAttribute('aria-hidden','true');imageStyle(picture,idx);b.append(picture,el('span','replay-card-name',label));
 b.addEventListener('click',()=>select(id,b));rail.append(b);
}
function arrows(){previous.disabled=rail.scrollLeft<2;next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2}
rail.addEventListener('scroll',arrows,{passive:true});window.addEventListener('resize',arrows);previous.addEventListener('click',()=>rail.scrollBy({left:-rail.clientWidth*.8,behavior:'smooth'}));next.addEventListener('click',()=>rail.scrollBy({left:rail.clientWidth*.8,behavior:'smooth'}));arrows();
function valid(i){if(!i||typeof i.id!=='string'||typeof i.title!=='string'||!cats.some(c=>c[0]===i.category))return false;
 if(i.source==='youtube')return /^[A-Za-z0-9_-]{11}$/.test(i.youtubeId||'');
 try{const u=new URL(i.url);return u.origin===host&&(i.source==='mp4'&&/^\/api\/ystv\/media\/[a-f0-9-]{36}\.mp4$/i.test(u.pathname)||i.source==='banner'&&i.category==='publicite'&&/^\/api\/ystv\/banner\/[a-f0-9-]{36}$/i.test(u.pathname))}catch{return false}
}
async function refresh(){if(request)return request;request=(async()=>{const r=await fetch(host+'/api/ystv/replays',{cache:'no-store',credentials:'omit'});if(!r.ok)throw Error('Catalogue inaccessible');const data=await r.json();if(!Array.isArray(data.items))throw Error('Catalogue invalide');items=data.items.filter(valid);loaded=true})().finally(()=>{request=null});return request}
async function select(id,card){selection=id;if(activeCard)activeCard.setAttribute('aria-pressed','false');activeCard=card;card.setAttribute('aria-pressed','true');heading.textContent=cats.find(c=>c[0]===id)[1];panel.hidden=false;list.replaceChildren(el('p','muted','Chargement des replays…'));
 try{await refresh();if(selection===id)render()}catch{if(selection===id){list.replaceChildren(el('p','muted','Catalogue momentanément indisponible.'));const retry=el('button','replay-action','Réessayer');retry.onclick=()=>select(id,card);list.append(retry)}}
 if(panel.getBoundingClientRect().bottom>window.innerHeight)panel.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function closeCatalog(){selection=null;panel.hidden=true;activeCard?.setAttribute('aria-pressed','false');activeCard?.focus({preventScroll:true});activeCard=null;}
$('replay-catalog-close').onclick=closeCatalog;
function render(){if(!selection||!loaded)return;const videos=items.filter(i=>i.category===selection);list.replaceChildren();
 if(!videos.length){list.append(el('p','muted','Aucun replay disponible pour le moment.'));return}
 for(const item of videos){const b=el('button','replay-video');b.type='button';const picture=el('span','replay-video-art');if(item.source==='youtube'){const img=el('img');img.src='https://i.ytimg.com/vi/'+item.youtubeId+'/hqdefault.jpg';img.alt='';img.loading='lazy';img.onerror=()=>img.remove();picture.append(img)}else if(item.source==='banner'){const img=el('img');img.src=item.url;img.alt='';img.loading='lazy';picture.append(img)}else imageStyle(picture,cats.findIndex(c=>c[0]===item.category));picture.append(el('span','replay-play',item.source==='banner'?'Voir':'▶'));
 const details=el('span','replay-video-label');details.append(el('strong','',item.title));if(['TP','10','12','16','18'].includes(item.ageRating))details.append(el('small','',item.ageRating==='TP'?'Tous publics':'−'+item.ageRating+' ans'));b.append(picture,details);b.onclick=()=>openVideo(item);list.append(b)}
}
function muteLive(on){live?.contentWindow?.postMessage({type:'ystv-replay-audio',muted:on},location.origin)}
function openVideo(item){mount.replaceChildren();$('replay-video-title').textContent=item.title;const label=$('replay-age');label.textContent=['TP','10','12','16','18'].includes(item.ageRating)?(item.ageRating==='TP'?'Tous publics':'Déconseillé aux moins de '+item.ageRating+' ans'):'';
 if(item.source==='youtube'){const frame=el('iframe');frame.title=item.title;frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.src='https://www.youtube-nocookie.com/embed/'+item.youtubeId+'?autoplay=1&playsinline=1&rel=0';mount.append(frame)}
 else if(item.source==='mp4'){const video=el('video');video.controls=true;video.autoplay=true;video.playsInline=true;video.src=item.url;mount.append(video);video.play().catch(()=>{})}
 else{const img=el('img');img.src=item.url;img.alt=item.title;mount.append(img)}
 muteLive(true);dialog.showModal();
}
$('replay-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{mount.replaceChildren();muteLive(false)});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
})();