/* YS.TV — sélecteur des chaînes, bouquets et cartouches illustrées. */
(()=>{'use strict';
const art='var(--replay-art)';
const religion=window.YSTVReligion,groups=window.YSTVGroups;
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
const el=(tag,cls,label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label)n.textContent=label;return n};
function imageStyle(node,idx){const r=Math.floor(idx/5),c=idx%5,[xs,y0,y1]=boundaries[r];const x=xs[c]+2,y=y0+2,w=xs[c+1]-xs[c]-4,h=y1-y0-4;
 node.style.backgroundImage=art;node.style.backgroundSize=(1672/w*100)+'% '+(941/h*100)+'%';node.style.backgroundPosition=(x/(1672-w)*100)+'% '+(y/(941-h)*100)+'%';
}
function religionArt(node,id){node.classList.add('religion-card-art');node.dataset.religionArt=id;const title=id==='religion'?religion.title:religion.buckets.find(b=>b.id===id)?.title;node.append(el('span','religion-art-label',title));return node}

function categoryArt(id){
 const picture=el('span','replay-card-art');
 const idx=cats.findIndex(([category])=>category===id);
 const group=groups.byId(id);
 if(group)return categoryArt(({information:'info',divertissement_direct:'divertissement',jeunesse_education:'jeunesse',autres_programmes:'autre'})[group.id]||group.anchor);
 else if(id==='mecanique')picture.classList.add('replay-mechanics-art');
 else if(religion.isBucket(id))religionArt(picture,id);
 else if(idx>=0)imageStyle(picture,idx-(idx>mechanicsIndex?1:0));
 return picture
}
const channelToggle=$('viewer-channels'),channelMenu=$('channel-picker'),channelGrid=$('channel-grid'),channelNumber=$('channel-number'),channelToast=$('channel-tuned'),channelHeading=$('channel-heading'),live=$('live-iframe');
const channels=groups.collapse([{id:'general',title:'YS1',family:null,number:1},...families.filter(f=>f.id!=='religion').flatMap(family=>family.categories.map(id=>({id,title:cats.find(c=>c[0]===id)[1],family:family.id}))).map((channel,i)=>({...channel,number:i+2})),{id:'religion',title:religion.title,family:'religion'}]);
const channelLabel=c=>String(c.number).padStart(2,'0');
const channelName=el('span','current-channel-name','YS1');channelToggle.replaceChildren(channelNumber,channelName);
const zapStyle=el('style');zapStyle.textContent=`
#viewer-channels{max-width:min(65vw,330px)}
#viewer-channels .current-channel-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.viewer-zap-controls{position:absolute;z-index:12;right:max(12px,env(safe-area-inset-right));bottom:max(86px,calc(env(safe-area-inset-bottom) + 86px));display:flex;gap:6px;align-items:center}
.viewer-zap-controls button{display:grid;place-items:center;width:44px;height:44px;padding:0;border:1px solid #65e8a4;border-radius:50%;background:#092a1fea;color:#fff;font:800 14px/1 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
.viewer-zap-controls button:hover,.viewer-zap-controls button:focus-visible{background:#075637;outline:2px solid #65e8a4;outline-offset:2px}
@media(max-width:620px){.viewer-zap-controls{right:8px;bottom:max(70px,calc(env(safe-area-inset-bottom) + 70px))}.viewer-zap-controls button{width:42px;height:42px}}
`;document.head.append(zapStyle);
const zapControls=el('div','viewer-zap-controls');zapControls.setAttribute('role','group');zapControls.setAttribute('aria-label','Zapping des chaînes');
const zapNext=el('button','','P+'),zapPrev=el('button','','P−');
zapNext.type=zapPrev.type='button';zapNext.setAttribute('aria-label','Chaîne suivante');zapPrev.setAttribute('aria-label','Chaîne précédente');
zapControls.append(zapNext,zapPrev);channelMenu.before(zapControls);
let activeChannel=channels[0],activeBouquet=null,channelTimer;
const channelButtons=new Map();
// Toutes les antennes thématiques utilisent la présentation des bouquets Religion.
const bouquetMenu=el('section','religion-bouquet-menu');bouquetMenu.hidden=true;channelGrid.after(bouquetMenu);
const bouquetActions=el('div','channel-head'),bouquetBack=el('button','replay-action','‹ Retour aux chaînes'),bouquetAll=el('button','replay-action','Regarder toute la chaîne');
bouquetBack.type='button';bouquetAll.type='button';bouquetActions.append(bouquetBack,bouquetAll);bouquetMenu.append(bouquetActions);
const bouquetGrid=el('div','channel-grid');bouquetMenu.append(bouquetGrid);
let selectedChannel=null;
const descriptions={
 film:'Films et longs métrages',serie:'Séries et épisodes',telefilm:'Téléfilms et fictions télévisées',shortcom:'Fictions de courte durée',documentaires:'Documentaires et découvertes',animation:'Dessins animés et films d’animation',spectacles:'Spectacles et captations',evenements:'Événements et programmes spéciaux',info:'Journaux télévisés et actualité',flash_info:'Bulletins et flashs d’information',edition_speciale:'Éditions spéciales de la rédaction',reportage:'Reportages et enquêtes',live:'Émissions en direct',infotainment:'Actualité et divertissement',magazines:'Magazines et émissions thématiques',jeux:'Jeux et quiz télévisés',divertissement:'Émissions de divertissement et variétés',telerealite:'Émissions de téléréalité',sports:'Sport et programmes sportifs',formats_courts:'Vidéos et émissions de courte durée',weekend:'Sélection de programmes du week-end',musique:'Clips, musique et concerts',meteo:'Bulletins et prévisions météo',service:'Conseils et émissions de service',cuisine:'Recettes et émissions culinaires',bricolage:'Travaux, astuces et bricolage',mecanique:'Mécanique et entretien',sciences:'Sciences et découvertes scientifiques',jeunesse:'Programmes destinés à la jeunesse',soutien_scolaire:'Cours et soutien scolaire',docufiction:'Documentaires mis en scène'
};
function bouquetsFor(channel){
 if(channel.id==='general')return [];
 if(channel.id==='religion')return religion.buckets;
 const ids=groups.byId(channel.id)?.categories||[channel.id];
 return ids.map(id=>({id,title:cats.find(c=>c[0]===id)?.[1]||channel.title,description:descriptions[id]||'Programmes de cette rubrique'}));
}
function bouquetArt(channel,bouquet,index){
 // Conserver les illustrations d’origine, y compris les anciennes chaînes fusionnées.
 const picture=categoryArt(bouquet.id);
 if(channel.id==='religion'){
  picture.classList.add('religion-illustrated-art');
  picture.style.backgroundPosition='center '+(index*100/3)+'%';
 }
 picture.setAttribute('aria-hidden','true');
 return picture;
}
bouquetBack.addEventListener('click',()=>showChannelList(true));
bouquetAll.addEventListener('click',()=>tuneChannel(selectedChannel));
function showChannelList(focus=false){
 const previous=selectedChannel;selectedChannel=null;
 channelGrid.hidden=false;bouquetMenu.hidden=true;channelHeading.textContent='Choisir une chaîne';
 if(focus){const card=channelButtons.get(previous?.id||activeChannel.id);card?.focus({preventScroll:true});card?.scrollIntoView({block:'nearest',inline:'nearest'})}
}
function showBouquetChoices(channel){
 selectedChannel=channel;
 channelGrid.hidden=true;bouquetMenu.hidden=false;channelHeading.textContent=channelLabel(channel)+' · '+channel.title;
 const bouquets=bouquetsFor(channel);
 bouquetGrid.replaceChildren();
 // Une antenne sans sous-catégorie reste une seule rubrique de taille normale.
 bouquetGrid.style.gridTemplateColumns=bouquets.length===1?'repeat(auto-fill,minmax(150px,1fr))':'';
 bouquets.forEach((bouquet,index)=>{
  const b=el('button','channel-card');b.type='button';b.setAttribute('aria-label',bouquet.title);
  b.setAttribute('aria-pressed',String(activeChannel.id===channel.id&&(activeBouquet?.id===bouquet.id||(!activeBouquet&&bouquet.id===channel.id))));
  b.append(bouquetArt(channel,bouquet,index),el('span','replay-card-name',bouquet.description));
  b.addEventListener('click',()=>tuneChannel(channel,bouquet.id===channel.id?null:bouquet));bouquetGrid.append(b)
 });
 channelMenu.scrollTop=0;bouquetBack.focus({preventScroll:true})
}
function makeChannelCard(channel){
 const b=el('button','channel-card');b.type='button';b.setAttribute('aria-pressed',String(channel.id===activeChannel.id));b.setAttribute('aria-label','Chaîne '+channelLabel(channel)+' — '+channel.title);
 const picture=channel.id==='general'?el('span','replay-card-art channel-main-art',''):channel.id==='religion'?el('span','replay-card-art channel-religion-art'):categoryArt(channel.id);
 picture.setAttribute('aria-hidden','true');b.append(picture,el('span','channel-num',channelLabel(channel)),el('span','replay-card-name',channel.title));
 b.addEventListener('click',()=>channel.id==='general'?tuneChannel(channel):showBouquetChoices(channel));channelButtons.set(channel.id,b);return b
}
const firstGroup=el('div','channel-grid');firstGroup.append(makeChannelCard(channels[0]));channelGrid.append(firstGroup);
for(const family of families){
 if(!channels.some(c=>c.family===family.id))continue;
 const group=el('section','channel-family'),title=el('h3','',family.id==='religion'?'Religion':family.title),grid=el('div','channel-grid');
 for(const channel of channels.filter(c=>c.family===family.id))grid.append(makeChannelCard(channel));
 group.append(title,grid);channelGrid.append(group)
}
function setChannelMenu(open,focus=false){
 if(open){channelToast.hidden=true;showChannelList()}
 channelMenu.hidden=!open;zapControls.hidden=open;channelToggle.setAttribute('aria-expanded',String(open));
 if(focus){if(open){const selected=channelButtons.get(activeChannel.id);selected?.focus({preventScroll:true});selected?.scrollIntoView({block:'nearest',inline:'nearest'});}else channelToggle.focus({preventScroll:true})}
}
function tuneChannel(channel,bouquet=null,focus=true){
 if(!channel)return;
 const changed=channel.id!==activeChannel.id||bouquet?.id!==activeBouquet?.id;
 setChannelMenu(false,focus);
 activeChannel=channel;activeBouquet=bouquet;
 for(const [id,b] of channelButtons)b.setAttribute('aria-pressed',String(id===channel.id));
 const title=channel.title+(bouquet?' · '+bouquet.title:'');
 channelNumber.textContent=channelLabel(channel);channelName.textContent=channel.title;
 channelToggle.setAttribute('aria-label','Changer de chaîne — actuellement '+channelLabel(channel)+' '+title);
 channelToggle.title=channelLabel(channel)+' · '+title;
 live.title='YS.TV — '+channelLabel(channel)+' '+title;
 if(changed){
  const url=new URL('embed.html',location.href);url.searchParams.set('v','31');if(channel.id!=='general'){url.searchParams.set('channel',channel.id==='religion'?(bouquet?.id||channel.id):channel.id);if(bouquet&&channel.id!=='religion')url.searchParams.set('bouquet',bouquet.id);}
  live.src=url.href;
 }
 clearTimeout(channelTimer);channelToast.textContent=channelLabel(channel)+' · '+title;channelToast.hidden=false;channelTimer=setTimeout(()=>{channelToast.hidden=true},3500);
}
function zap(step,focus=true){const i=channels.indexOf(activeChannel);tuneChannel(channels[(i+step+channels.length)%channels.length],null,focus);}
zapNext.addEventListener('click',()=>zap(1,false));zapPrev.addEventListener('click',()=>zap(-1,false));
channelToggle.addEventListener('click',()=>setChannelMenu(channelMenu.hidden,true));
$('channel-close').addEventListener('click',()=>setChannelMenu(false,true));
$('channel-prev').addEventListener('click',()=>zap(-1));
$('channel-next').addEventListener('click',()=>zap(1));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!channelMenu.hidden){e.preventDefault();e.stopImmediatePropagation();if(!bouquetMenu.hidden)showChannelList(true);else setChannelMenu(false,true)}},true);
channelToggle.setAttribute('aria-label','Changer de chaîne — actuellement 01 YS1');channelToggle.title='01 · YS1';
})();