/* YS.TV – un rail de rubriques et un lecteur replay dans le cadre TV. */
(()=>{'use strict';
const host='https://bible-officielle-you-space.neighborlygem16.chatgpt.site';
const art='var(--replay-art)';
const religion=window.YSTVReligion;
const religionFamily={id:'religion',title:religion.title,categories:religion.ids};
const cats=[
 ['film','Film'],['serie','Série'],['telefilm','Téléfilm'],['shortcom','Format court de fiction'],['documentaires','Documentaire'],
 ['animation','Animation'],['spectacles','Spectacle / captation'],['evenements','Événement spécial'],['archives','Archives'],['info','JT / Information'],
 ['flash_info','Flash info'],['edition_speciale','Édition spéciale'],['reportage','Reportage'],['live','Live / Direct'],['magazines','Magazine'],
 ['jeux','Jeu télévisé'],['divertissement','Divertissement et variétés'],['telerealite','Téléréalité'],['musique','Musique'],['sports','Sport'],
 ['meteo','Météo'],['service','Émission de service'],['cuisine','Cuisine'],['bricolage','Bricolage'],['mecanique','Mécanique'],['formats_courts','Programme court'],
 ['sciences','Sciences'],['jeunesse','Jeunesse'],['weekend','Programme du week-end'],['soutien_scolaire','Soutien scolaire'],['infotainment','Info-divertissement'],
 ['docufiction','Docufiction'],['publicite','Publicité'],['autre','Autre'],...religion.buckets.map(b=>[b.id,b.title])
];
const families=[{"id":"cinetech","title":"Cinétech","categories":["film","serie","telefilm","shortcom","animation","musique","spectacles","evenements"]},{"id":"info-direct","title":"Info & Direct","categories":["info","flash_info","edition_speciale","reportage","live","infotainment"]},{"id":"decouverte","title":"Découverte","categories":["documentaires","sciences","archives","docufiction"]},{"id":"divertissement","title":"Divertissement","categories":["magazines","jeux","divertissement","telerealite","sports","formats_courts","weekend"]},{"id":"atelier","title":"Atelier","categories":["bricolage","mecanique"]},{"id":"vie-pratique","title":"Vie pratique","categories":["meteo","service","cuisine"]},{"id":"jeunesse-education","title":"Jeunesse & Éducation","categories":["jeunesse","soutien_scolaire"]},{"id":"autres","title":"Autres programmes","categories":["publicite","autre"]}];
families.push(religionFamily);
const mechanicsIndex=cats.findIndex(([id])=>id==='mecanique');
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
const rail=$('replay-rail'),previous=$('replay-prev'),next=$('replay-next'),panel=$('replay-catalog'),list=$('replay-list'),heading=$('replay-title'),mount=$('replay-player'),live=$('live-iframe'),screen=$('replay-screen'),frame=$('viewer-frame'),end=$('replay-end'),top=$('replay-top');
const familyBack=$('replay-family-back'),familyHeading=$('replay-heading');
let currentFamily=null;
const allButton=document.createElement('button');allButton.type='button';allButton.className='replay-home';allButton.textContent='Tous les replays';allButton.id='replay-all';familyHeading.after(allButton);allButton.addEventListener('click',()=>showAll());
const showRail=elShowRail();
function elShowRail(){const n=document.createElement('div');n.className='replay-show-rail';n.id='replay-show-rail';n.setAttribute('aria-label','Émissions de cette rubrique');list.before(n);return n}
let showGroups={},selectedShow;
const freeChoice=new Set(['film','serie','sports','cuisine','bricolage','mecanique','telefilm']);
let queue=[],queueIndex=0,selectionVersion=0;
let selection=null,items=[],loaded=false,request=null,activeCard=null,current=null,yt=null,ytReady=null,captionTimer=null,serial=0;
const el=(tag,cls,label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label)n.textContent=label;return n};
function imageStyle(node,idx){const r=Math.floor(idx/5),c=idx%5,[xs,y0,y1]=boundaries[r];const x=xs[c]+2,y=y0+2,w=xs[c+1]-xs[c]-4,h=y1-y0-4;
 node.style.backgroundImage=art;node.style.backgroundSize=(1672/w*100)+'% '+(941/h*100)+'%';node.style.backgroundPosition=(x/(1672-w)*100)+'% '+(y/(941-h)*100)+'%';
}
function religionArt(node,id){node.classList.add('religion-card-art');node.dataset.religionArt=id;const title=id==='religion'?religion.title:religion.buckets.find(b=>b.id===id)?.title;node.append(el('span','religion-art-label',title));return node}
function religiousOrder(videos){return videos.length&&videos.every(i=>religion.isBucket(i.category))?religion.orderItems(videos):videos}
const categoryCards=new Map();
for(const [idx,[id,label]] of cats.entries()){
 const b=el('button','replay-card');b.type='button';b.setAttribute('aria-label',label);b.setAttribute('aria-pressed','false');b.title=label;
 const picture=el('span','replay-card-art');picture.setAttribute('aria-hidden','true');if(religion.isBucket(id))religionArt(picture,id);else if(id==='mecanique')picture.classList.add('replay-mechanics-art');else imageStyle(picture,idx-(idx>mechanicsIndex?1:0));b.append(picture,el('span','replay-card-name',label));
 b.addEventListener('click',()=>select(id,b));categoryCards.set(id,b);
}
const familyButtons=families.map((family,index)=>{
 const b=el('button','replay-card replay-family-card');b.type='button';b.setAttribute('aria-label',family.title);b.title=family.title;
 const picture=el('span','replay-card-art replay-family-art');picture.setAttribute('aria-hidden','true');
 if(family.id==='religion'){picture.classList.remove('replay-family-art');religionArt(picture,'religion')}else{picture.style.backgroundPosition=((index%2)*100)+'% '+(Math.floor(index/2)*100/3)+'%';picture.append(el('span','family-art-label',family.title));}b.append(picture,el('span','replay-card-name',family.title));
 b.addEventListener('click',()=>showFamily(family,true));return b
});
function fillRail(cards){rail.replaceChildren(...cards);rail.scrollLeft=0;requestAnimationFrame(arrows)}
function showFamilies(focus=false){closeCatalog();currentFamily=null;allButton.hidden=false;if(!familyBack){familyHeading.textContent='Replays';fillRail([...categoryCards.values()]);return;}familyBack.hidden=true;familyHeading.textContent='Replays';fillRail(familyButtons);if(focus)familyButtons[0]?.focus({preventScroll:true})}
function showFamily(family,focus=false){if(!familyBack)return;closeCatalog();currentFamily=family;allButton.hidden=false;familyBack.hidden=false;familyHeading.textContent=family.title;const cards=family.categories.map(id=>categoryCards.get(id));fillRail(cards);if(focus)cards[0]?.focus({preventScroll:true})}
familyBack?.addEventListener('click',()=>showFamilies(true));
function arrows(){previous.disabled=rail.scrollLeft<2;next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2}
rail.addEventListener('scroll',arrows,{passive:true});window.addEventListener('resize',arrows);previous.addEventListener('click',()=>rail.scrollBy({left:-rail.clientWidth*.8,behavior:'smooth'}));next.addEventListener('click',()=>rail.scrollBy({left:rail.clientWidth*.8,behavior:'smooth'}));showFamilies();arrows();
function valid(i){if(!i||typeof i.id!=='string'||typeof i.title!=='string'||!cats.some(c=>c[0]===i.category))return false;
 if(i.source==='youtube')return /^[A-Za-z0-9_-]{11}$/.test(i.youtubeId||'');
 try{const u=new URL(i.url);return u.origin===host&&(i.source==='mp4'&&/^\/api\/ystv\/media\/[a-f0-9-]{36}\.mp4$/i.test(u.pathname)||i.source==='banner'&&(i.category==='publicite'||religion.isImageSource(i.category))&&/^\/api\/ystv\/banner\/[a-f0-9-]{36}$/i.test(u.pathname))}catch{return false}
}
function parseWeatherVideo(v){
 if(!v||typeof v.id!=='string'||typeof v.title!=='string'||v.category!=='meteo'||v.source!=='mp4'||!/^\d{4}-\d{2}-\d{2}$/.test(v.forecastDate||'')||v.path!=='weather/media/meteo-'+v.forecastDate+'.mp4'||!Number.isFinite(v.durationSeconds)||v.durationSeconds<=0||v.durationSeconds>300||!Array.isArray(v.slots))return null;
 return {...v,url:new URL(v.path,location.href).href};
}
async function fetchWeatherVideos(){try{const r=await fetch('weather/videos.json',{cache:'no-store'});if(!r.ok)return null;const d=await r.json();return Array.isArray(d.items)?d.items.map(parseWeatherVideo).filter(Boolean):null}catch{return null}}
async function fetchDirectReplays(){
 try{const response=await fetch('direct-live.json',{cache:'no-store'});if(!response.ok)return [];const data=await response.json();if(data.schemaVersion!==1||!Array.isArray(data.items))return [];
 return data.items.filter(i=>i&&i.category==='live'&&i.published===true&&i.replay===true&&['real','premiere','recorded'].includes(i.directMode)&&['TP','10','12'].includes(i.ageRating)&&typeof i.title==='string'&&typeof i.id==='string'&&Number.isFinite(Date.parse(i.scheduledAt))&&Number.isFinite(i.durationSeconds)&&i.durationSeconds>0&&Date.now()>=Date.parse(i.scheduledAt)+i.durationSeconds*1000).flatMap(i=>{
 const item={...i,title:i.title+' · Replay'};
 if(i.directMode==='real'){if(!/^[A-Za-z0-9_-]{11}$/.test(i.replayYoutubeId||''))return [];return [{...item,source:'youtube',youtubeId:i.replayYoutubeId}]}
 if(i.source==='youtube'&&/^[A-Za-z0-9_-]{11}$/.test(i.youtubeId||''))return [item];
 if(i.directMode==='recorded'&&i.source==='mp4'&&/^regie-media\/(?:[a-zA-Z0-9][a-zA-Z0-9_-]*\/)?[a-zA-Z0-9][a-zA-Z0-9_.-]*\.mp4$/i.test(i.path||'')&&!i.path.includes('..'))return [{...item,url:new URL(i.path,location.href).href}];
 return [];
 });
 }catch{return []}
}
async function refresh(){if(request)return request;request=(async()=>{const [uploaded,directReplays,remote]=await Promise.all([fetchWeatherVideos(),fetchDirectReplays(),(async()=>{try{const r=await fetch(host+'/api/ystv/replays',{cache:'no-store',credentials:'omit'});if(!r.ok)throw Error();const d=await r.json();return Array.isArray(d.items)?d:null}catch{return null}})()]);if(!remote&&(!uploaded?.length||!['meteo','__all__'].includes(selection))&&(!directReplays.length||!['live','__all__'].includes(selection)))throw Error('Catalogue inaccessible');const data=remote||{items:[],shows:{}};items=[...(uploaded||[]),...directReplays,...data.items.map(religion.normalize).filter(Boolean).filter(valid)].filter((i,n,all)=>all.findIndex(j=>j.id===i.id)===n);showGroups={};for(const [id] of cats){const group=data.shows?.[id];if(Array.isArray(group))showGroups[id]=group.filter(s=>s&&typeof s.id==='string'&&typeof s.title==='string'&&s.id.startsWith(id+'-'))}loaded=true})().finally(()=>{request=null});return request}
async function select(id,card){const version=++selectionVersion;queue=[];selection=id;selectedShow=undefined;if(activeCard)activeCard.setAttribute('aria-pressed','false');activeCard=card;card.setAttribute('aria-pressed','true');heading.textContent=cats.find(c=>c[0]===id)[1];panel.hidden=false;showRail.replaceChildren();list.replaceChildren(el('p','muted','Chargement des émissions…'));
 try{await refresh();if(selection===id&&version===selectionVersion)renderShows()}catch{if(selection===id&&version===selectionVersion){list.replaceChildren(el('p','muted','Catalogue momentanément indisponible.'));const retry=el('button','replay-action','Réessayer');retry.onclick=()=>select(id,card);list.append(retry)}}
 if(panel.getBoundingClientRect().bottom>window.innerHeight)panel.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function catalogueCount(videos){return videos.length+' '+(videos.length===1?'vidéo':'vidéos')}
function renderShows(){
 showRail.replaceChildren();
 const group=showGroups[selection]||[],categoryVideos=items.filter(i=>i.category===selection);
 const choices=[{id:null,title:'Toutes les vidéos'},...group.map(s=>({id:s.id,title:s.title}))];
 selectedShow=null;
 for(const choice of choices){const n=categoryVideos.filter(i=>belongsToShow(i,choice.id)).length;const b=el('button','replay-show',choice.title+(n?' ('+n+')':''));b.type='button';b.setAttribute('aria-pressed',String(choice.id===null));b.onclick=()=>{selectedShow=choice.id;for(const btn of showRail.children)btn.setAttribute('aria-pressed',String(btn===b));render(false)};showRail.append(b)}
 render(false);
}
async function showAll(){const version=++selectionVersion;queue=[];selection='__all__';selectedShow=null;if(activeCard)activeCard.setAttribute('aria-pressed','false');activeCard=null;heading.textContent='Tous les replays';panel.hidden=false;showRail.replaceChildren();list.replaceChildren(el('p','muted','Chargement du catalogue…'));
try{await refresh();if(selection!=='__all__'||version!==selectionVersion)return;heading.textContent='Tous les replays — '+catalogueCount(items);list.replaceChildren();if(!items.length){list.append(el('p','muted','Aucun replay disponible.'));return}for(const [id,title] of cats){const videos=religiousOrder(items.filter(i=>i.category===id));if(!videos.length)continue;const section=el('section','replay-all-group');section.style.cssText='grid-column:1/-1;min-width:0';const button=el('button','replay-action',title+' · '+catalogueCount(videos));button.type='button';button.onclick=()=>{const family=families.find(f=>f.categories.includes(id));if(family)showFamily(family);select(id,categoryCards.get(id))};section.append(button);for(const item of videos){section.append(titleRow(item))}list.append(section)}}catch{if(selection==='__all__'&&version===selectionVersion){list.replaceChildren(el('p','muted','Catalogue momentanément indisponible.'));const retry=el('button','replay-action','Réessayer');retry.onclick=showAll;list.append(retry)}}}
function closeCatalog(){selectionVersion++;selection=null;selectedShow=undefined;showRail.replaceChildren();panel.hidden=true;activeCard?.setAttribute('aria-pressed','false');activeCard?.focus({preventScroll:true});activeCard=null;}
$('replay-catalog-close').onclick=closeCatalog;
function normalizedTitle(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function belongsToShow(item,showId){if(showId===null)return true;const groups=showGroups[item.category]||[];const assigned=[...(Array.isArray(item.showIds)?item.showIds:[]),...(typeof item.showId==='string'?[item.showId]:[])].filter(id=>groups.some(g=>g.id===id));if(assigned.length)return assigned.includes(showId);
 const show=groups.find(g=>g.id===showId);if(!show)return false;const name=normalizedTitle(show.title),title=normalizedTitle(item.title);return name.length>=4&&(' '+title+' ').includes(' '+name+' ');
}
function titleRow(item){const row=el('button','replay-video');row.type='button';row.style.cssText='cursor:pointer;margin-top:6px;width:100%';row.disabled=['16','18'].includes(String(item.ageRating));row.onclick=()=>{if(freeChoice.has(item.category)){queue=[];openVideo(item)}else{queue=religiousOrder(items.filter(i=>i.category===item.category&&!['16','18'].includes(String(i.ageRating))&&(selection==='__all__'||belongsToShow(i,selectedShow))));queueIndex=queue.findIndex(i=>i.id===item.id);if(queueIndex<0){queue=[item];queueIndex=0}openVideo(queue[queueIndex])}};row.append(el('span','replay-video-icon',item.source==='banner'?'▣':'▶'));const details=el('span','replay-video-label');details.append(el('strong','',item.title));if(['TP','10','12','16','18'].includes(item.ageRating))details.append(el('small','',item.ageRating==='TP'?'Tous publics':'−'+item.ageRating+' ans'));row.append(details);return row}
function render(){if(!selection||!loaded||selectedShow===undefined||selection==='__all__')return;const videos=religiousOrder(items.filter(i=>i.category===selection&&belongsToShow(i,selectedShow)));list.replaceChildren();
 if(selection==='meteo'&&(selectedShow===null||selectedShow==='meteo-1'))videos.push({id:'weather-latest',category:'meteo',source:'weatherArchive',title:'Dernier bulletin météo PACA disponible'});
 if(!videos.length){list.append(el('p','muted','Aucun replay disponible dans cette émission. Sélectionne Toutes les vidéos pour afficher toute la rubrique.'));return}
 if(!freeChoice.has(selection)){const available=videos.filter(i=>!['16','18'].includes(String(i.ageRating)));if(available.length){const start=el('button','replay-action','Lancer le replay en continu ('+catalogueCount(available)+')');start.type='button';start.onclick=()=>{queue=available;queueIndex=0;panel.hidden=true;openVideo(queue[0])};list.append(start)}else list.append(el('p','muted','Aucun replay accessible en lecture automatique.'));for(const item of videos)list.append(titleRow(item));return}
 for(const item of videos){const b=el('button','replay-video');b.type='button';b.append(el('span','replay-video-icon',item.source==='banner'?'▣':'▶'));const details=el('span','replay-video-label');details.append(el('strong','',item.title));if(['TP','10','12','16','18'].includes(item.ageRating))details.append(el('small','',item.ageRating==='TP'?'Tous publics':'−'+item.ageRating+' ans'));b.append(details);b.disabled=['16','18'].includes(String(item.ageRating));b.onclick=()=>{queue=[];openVideo(item)};list.append(b)}
}
function muteLive(on){live?.contentWindow?.postMessage({type:'ystv-replay-audio',muted:on},location.origin)}
function clearReplay(){serial++;clearTimeout(captionTimer);captionTimer=null;
 if(yt){try{yt.destroy()}catch{}yt=null}
 for(const media of mount.querySelectorAll('video')){media.pause();media.removeAttribute('src');media.load()}
 mount.replaceChildren();end.hidden=true;
}
function ytApi(){if(window.YT?.Player)return Promise.resolve(window.YT);if(ytReady)return ytReady;
 ytReady=new Promise((resolve,reject)=>{let script=document.createElement('script');const timer=setTimeout(()=>{script.remove();reject(Error('YouTube indisponible'))},12000);
 window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);resolve(window.YT)};
 script.src='https://www.youtube.com/iframe_api';script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('YouTube indisponible'))};document.head.append(script);
 }).catch(error=>{ytReady=null;throw error});return ytReady;
}
function finish(token,error=false){if(token!==serial||!current||end.hidden===false)return;if(!error&&queue.length){queueIndex=(queueIndex+1)%queue.length;openVideo(queue[queueIndex]);return}end.hidden=false;
 $('replay-end-title').textContent=error?'Replay indisponible':'Replay terminé';
 $('replay-end-message').textContent=error?'Tu peux réessayer ou choisir un autre programme.':current.title;
 $('replay-again').textContent=error?'Réessayer':'Revoir le replay';
 $('replay-again').focus({preventScroll:true});
}
async function openVideo(item){
 window.dispatchEvent(new Event('ystv:hide-replay-menu'));
 clearReplay();const token=serial;current=item;
 $('replay-video-title').textContent=item.title;const label=$('replay-age');label.textContent=['TP','10','12','16','18'].includes(item.ageRating)?(item.ageRating==='TP'?'Tous publics':'Déconseillé aux moins de '+item.ageRating+' ans'):'';
 top.hidden=false;screen.hidden=false;frame.classList.add('replay-active');live.setAttribute('aria-hidden','true');live.setAttribute('tabindex','-1');muteLive(true);
 $('direct').scrollIntoView({block:'start',behavior:'smooth'});
 if(item.source==='weatherArchive'){const f=el('iframe');f.title=item.title;f.src='embed.html?v=19&weatherArchive=1';f.style.cssText='width:100%;height:100%;border:0';mount.append(f);captionTimer=setTimeout(()=>finish(token),60000);return}
 if(item.source==='youtube'){
  const node=el('div');node.id='replay-youtube-'+token;mount.append(node);
  try{const YT=await ytApi();if(token!==serial)return;
   yt=new YT.Player(node,{videoId:item.youtubeId,host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',playerVars:{autoplay:1,controls:1,playsinline:1,rel:0,origin:location.origin},
    events:{onReady:e=>{if(token===serial)e.target.playVideo()},onStateChange:e=>{if(token===serial&&e.data===0)finish(token)},onError:()=>finish(token,true)}});
  }catch{finish(token,true)}
 }else if(item.source==='mp4'){
  const video=el('video');video.controls=true;video.autoplay=true;video.playsInline=true;video.src=item.url;
  video.addEventListener('ended',()=>finish(token));video.addEventListener('error',()=>finish(token,true));mount.append(video);video.play().catch(()=>{});
 }else{
  const img=el('img');img.alt=item.title;img.onload=()=>{if(token===serial)captionTimer=setTimeout(()=>finish(token),Math.max(3,Number(item.duration)||10)*1000)};img.onerror=()=>finish(token,true);img.src=item.url;mount.append(img);
 }
}
function returnLive(){window.dispatchEvent(new Event('ystv:hide-replay-menu'));queue=[];clearReplay();current=null;screen.hidden=true;top.hidden=true;frame.classList.remove('replay-active');live.removeAttribute('aria-hidden');live.removeAttribute('tabindex');muteLive(false);showFamilies();$('direct').scrollIntoView({block:'start',behavior:'smooth'});$('viewer-replays').focus({preventScroll:true})}
function chooseOther(){if(!current)return;if(queue.length){returnLive();window.dispatchEvent(new Event('ystv:show-replay-menu'));rail.scrollIntoView({block:'center',behavior:'smooth'});return}window.dispatchEvent(new Event('ystv:show-replay-menu'));const item=current;clearReplay();current=item;
 finish(serial);$('replay-end-title').textContent='Choisis un autre replay';$('replay-end-message').textContent='La liste des programmes est sous les cartouches.';
 const family=families.find(f=>f.categories.includes(item.category));if(family)showFamily(family);const card=categoryCards.get(item.category);
 if(card){card.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});select(item.category,card).then(()=>{if(panel.hidden===false){const first=showRail.querySelector('button')||list.querySelector('button');if(first)first.focus({preventScroll:true});else $('replay-catalog-close').focus({preventScroll:true})}})}
 else rail.scrollIntoView({block:'center',behavior:'smooth'});
}
$('replay-close').onclick=returnLive;$('replay-back-live').onclick=returnLive;
$('replay-again').onclick=()=>{if(current)openVideo(current)};
$('replay-other').onclick=chooseOther;
live.addEventListener('load',()=>{if(current)muteLive(true)});
/* Les anciennes rubriques deviennent aussi des chaînes linéaires, numérotées par famille.
   Le Replay reste disponible à la demande ; il ne change pas l'antenne sélectionnée. */
const channelToggle=$('viewer-channels'),channelMenu=$('channel-picker'),channelGrid=$('channel-grid'),channelNumber=$('channel-number'),channelToast=$('channel-tuned'),channelHeading=$('channel-heading');
const channels=[{id:'general',title:'YS.TV généraliste',family:null,number:1},...families.filter(f=>f.id!=='religion').flatMap(family=>family.categories.map(id=>({id,title:cats.find(c=>c[0]===id)[1],family:family.id}))).map((channel,i)=>({...channel,number:i+2})),{id:'religion',title:religion.title,family:'religion',number:36}];
const channelLabel=c=>String(c.number).padStart(2,'0');
let activeChannel=channels[0],activeBouquet=null,channelTimer;
const channelButtons=new Map();
const religionMenu=el('section','religion-bouquet-menu');religionMenu.hidden=true;channelGrid.after(religionMenu);
const religionActions=el('div','channel-head'),religionBack=el('button','replay-action','‹ Retour aux chaînes'),religionAll=el('button','replay-action','Regarder toute la chaîne');
religionBack.type='button';religionAll.type='button';religionActions.append(religionBack,religionAll);religionMenu.append(religionActions);
const bouquetGrid=el('div','channel-grid'),bouquetButtons=new Map();
for(const bouquet of religion.buckets){
 const b=el('button','channel-card');b.type='button';b.setAttribute('aria-label',bouquet.title);b.setAttribute('aria-pressed','false');
 b.append(religionArt(el('span','replay-card-art'),bouquet.id),el('span','replay-card-name',bouquet.description));
 b.addEventListener('click',()=>tuneChannel(channels[channels.length-1],bouquet));bouquetButtons.set(bouquet.id,b);bouquetGrid.append(b)
}
religionMenu.append(bouquetGrid);
religionBack.addEventListener('click',()=>showChannelList(true));
religionAll.addEventListener('click',()=>tuneChannel(channels[channels.length-1]));
function showChannelList(focus=false){channelGrid.hidden=false;religionMenu.hidden=true;channelHeading.textContent='Choisir une chaîne';if(focus){const card=channelButtons.get('religion');card?.focus({preventScroll:true});card?.scrollIntoView({block:'nearest',inline:'nearest'})}}
function showReligionChoices(){
 channelGrid.hidden=true;religionMenu.hidden=false;channelHeading.textContent='36 · '+religion.title;
 for(const [id,b] of bouquetButtons)b.setAttribute('aria-pressed',String(activeBouquet?.id===id));
 channelMenu.scrollTop=0;religionBack.focus({preventScroll:true})
}
function makeChannelCard(channel){
 const b=el('button','channel-card');b.type='button';b.setAttribute('aria-pressed',String(channel.id===activeChannel.id));b.setAttribute('aria-label','Chaîne '+channelLabel(channel)+' — '+channel.title);
 const picture=channel.id==='general'?el('span','replay-card-art channel-main-art','YS.TV'):channel.id==='religion'?religionArt(el('span','replay-card-art'),'religion'):categoryCards.get(channel.id).querySelector('.replay-card-art').cloneNode(true);
 picture.setAttribute('aria-hidden','true');b.append(picture,el('span','channel-num',channelLabel(channel)),el('span','replay-card-name',channel.title));
 b.addEventListener('click',()=>channel.id==='religion'?showReligionChoices():tuneChannel(channel));channelButtons.set(channel.id,b);return b
}
const firstGroup=el('div','channel-grid');firstGroup.append(makeChannelCard(channels[0]));channelGrid.append(firstGroup);
for(const family of families){
 const group=el('section','channel-family'),title=el('h3','',family.id==='religion'?'Religion':family.title),grid=el('div','channel-grid');
 for(const channel of channels.filter(c=>c.family===family.id))grid.append(makeChannelCard(channel));
 group.append(title,grid);channelGrid.append(group)
}
function setChannelMenu(open,focus=false){
 if(open){window.dispatchEvent(new Event('ystv:hide-replay-menu'));channelToast.hidden=true;showChannelList()}
 channelMenu.hidden=!open;channelToggle.setAttribute('aria-expanded',String(open));
 if(focus){if(open){const selected=channelButtons.get(activeChannel.id);selected?.focus({preventScroll:true});selected?.scrollIntoView({block:'nearest',inline:'nearest'});}else channelToggle.focus({preventScroll:true})}
}
function tuneChannel(channel,bouquet=null){
 if(!channel)return;
 const changed=channel.id!==activeChannel.id||bouquet?.id!==activeBouquet?.id;
 if(current)returnLive();
 setChannelMenu(false,true);
 activeChannel=channel;activeBouquet=bouquet;
 for(const [id,b] of channelButtons)b.setAttribute('aria-pressed',String(id===channel.id));
 const title=channel.title+(bouquet?' · '+bouquet.title:'');
 channelNumber.textContent=channelLabel(channel);
 channelToggle.setAttribute('aria-label','Changer de chaîne — actuellement '+channelLabel(channel)+' '+title);
 channelToggle.title=channelLabel(channel)+' · '+title;
 live.title='YS.TV — '+channelLabel(channel)+' '+title;
 if(changed){
  const url=new URL('embed.html',location.href);url.searchParams.set('v','23');if(channel.id!=='general')url.searchParams.set('channel',bouquet?.id||channel.id);
  live.src=url.href;
 }
 clearTimeout(channelTimer);channelToast.textContent=channelLabel(channel)+' · '+title;channelToast.hidden=false;channelTimer=setTimeout(()=>{channelToast.hidden=true},3500);
}
function zap(step){const i=channels.indexOf(activeChannel);tuneChannel(channels[(i+step+channels.length)%channels.length]);}
channelToggle.addEventListener('click',()=>setChannelMenu(channelMenu.hidden,true));
$('channel-close').addEventListener('click',()=>setChannelMenu(false,true));
$('channel-prev').addEventListener('click',()=>zap(-1));
$('channel-next').addEventListener('click',()=>zap(1));
window.addEventListener('ystv:hide-channel-menu',()=>setChannelMenu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!channelMenu.hidden){e.preventDefault();e.stopImmediatePropagation();if(!religionMenu.hidden)showChannelList(true);else setChannelMenu(false,true)}},true);
channelToggle.setAttribute('aria-label','Changer de chaîne — actuellement 01 YS.TV généraliste');
})();