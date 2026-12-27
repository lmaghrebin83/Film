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
 channelGrid.hidden=true;religionMenu.hidden=false;channelHeading.textContent=channelLabel(channels[channels.length-1])+' · '+religion.title;
 for(const [id,b] of bouquetButtons)b.setAttribute('aria-pressed',String(activeBouquet?.id===id));
 channelMenu.scrollTop=0;religionBack.focus({preventScroll:true})
}
function makeChannelCard(channel){
 const b=el('button','channel-card');b.type='button';b.setAttribute('aria-pressed',String(channel.id===activeChannel.id));b.setAttribute('aria-label','Chaîne '+channelLabel(channel)+' — '+channel.title);
 const picture=channel.id==='general'?el('span','replay-card-art channel-main-art',''):channel.id==='religion'?el('span','replay-card-art channel-religion-art'):categoryArt(channel.id);
 picture.setAttribute('aria-hidden','true');b.append(picture,el('span','channel-num',channelLabel(channel)),el('span','replay-card-name',channel.title));
 b.addEventListener('click',()=>channel.id==='religion'?showReligionChoices():tuneChannel(channel));channelButtons.set(channel.id,b);return b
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
 channelMenu.hidden=!open;channelToggle.setAttribute('aria-expanded',String(open));
 if(focus){if(open){const selected=channelButtons.get(activeChannel.id);selected?.focus({preventScroll:true});selected?.scrollIntoView({block:'nearest',inline:'nearest'});}else channelToggle.focus({preventScroll:true})}
}
function tuneChannel(channel,bouquet=null){
 if(!channel)return;
 const changed=channel.id!==activeChannel.id||bouquet?.id!==activeBouquet?.id;
 setChannelMenu(false,true);
 activeChannel=channel;activeBouquet=bouquet;
 for(const [id,b] of channelButtons)b.setAttribute('aria-pressed',String(id===channel.id));
 const title=channel.title+(bouquet?' · '+bouquet.title:'');
 channelNumber.textContent=channelLabel(channel);
 channelToggle.setAttribute('aria-label','Changer de chaîne — actuellement '+channelLabel(channel)+' '+title);
 channelToggle.title=channelLabel(channel)+' · '+title;
 live.title='YS.TV — '+channelLabel(channel)+' '+title;
 if(changed){
  const url=new URL('embed.html',location.href);url.searchParams.set('v','30');if(channel.id!=='general')url.searchParams.set('channel',bouquet?.id||channel.id);
  live.src=url.href;
 }
 clearTimeout(channelTimer);channelToast.textContent=channelLabel(channel)+' · '+title;channelToast.hidden=false;channelTimer=setTimeout(()=>{channelToast.hidden=true},3500);
}
function zap(step){const i=channels.indexOf(activeChannel);tuneChannel(channels[(i+step+channels.length)%channels.length]);}
channelToggle.addEventListener('click',()=>setChannelMenu(channelMenu.hidden,true));
$('channel-close').addEventListener('click',()=>setChannelMenu(false,true));
$('channel-prev').addEventListener('click',()=>zap(-1));
$('channel-next').addEventListener('click',()=>zap(1));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!channelMenu.hidden){e.preventDefault();e.stopImmediatePropagation();if(!religionMenu.hidden)showChannelList(true);else setChannelMenu(false,true)}},true);
channelToggle.setAttribute('aria-label','Changer de chaîne — actuellement 01 YS1');
})();