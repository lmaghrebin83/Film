/* YS.TV — sélecteur des chaînes, bouquets et cartouches illustrées. */
(()=>{'use strict';
const art='var(--replay-art)';
const tvParam=new URLSearchParams(location.search).get('tv');
const tvAgent=navigator.userAgent||'';
const smartTV=tvParam==='1'||(tvParam!=='0'&&/\bAFT[A-Z0-9]*\b|Fire\s?TV|Android TV|Google\s?TV|Smart[- ]?TV|HbbTV|Tizen|WebOS|Web0S|NetCast|BRAVIA|Viera|Roku|TV Safari|TV;|MStar|Hisense|VIDAA|Ironmax/i.test(tvAgent));
if(smartTV)document.documentElement.classList.add('ystv-smart-tv');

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
function religionArt(node,id){node.classList.add('religion-card-art');node.dataset.religionArt=id;const title=id==='religion'?religion.title:(religion.thematicChannels?.find(b=>b.id===id)||religion.buckets.find(b=>b.id===id))?.title;node.append(el('span','religion-art-label',title));return node}

function categoryArt(id){
 const picture=el('span','replay-card-art');
 const idx=cats.findIndex(([category])=>category===id);
 const group=groups.byId(id);
 if(group)return categoryArt(({information:'info',divertissement_direct:'divertissement',jeunesse_education:'jeunesse',autres_programmes:'autre'})[group.id]||group.anchor);
 else if(id==='mecanique')picture.classList.add('replay-mechanics-art');
 else if(religion.isBucket(id)||id==='religion_coran')religionArt(picture,id);
 else if(idx>=0)imageStyle(picture,idx-(idx>mechanicsIndex?1:0));
 return picture
}
const channelToggle=$('viewer-channels'),channelMenu=$('channel-picker'),channelGrid=$('channel-grid'),channelNumber=$('channel-number'),channelToast=$('channel-tuned'),channelHeading=$('channel-heading'),live=$('live-iframe');
const channels=groups.collapse([{id:'general',title:'YS1',family:null,number:1},...families.filter(f=>f.id!=='religion').flatMap(family=>family.categories.map(id=>({id,title:cats.find(c=>c[0]===id)[1],family:family.id}))).map((channel,i)=>({...channel,number:i+2})),{id:'religion',title:religion.title,family:'religion'},...religion.thematicChannels.map(ch=>({id:ch.id,title:ch.title,family:'religion'}))]);
const channelLabel=c=>String(c.number).padStart(2,'0');
const channelName=el('span','current-channel-name','YS1');channelName.hidden=true;channelToggle.append(channelName);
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
zapControls.append(zapNext,zapPrev);zapControls.hidden=true;channelMenu.before(zapControls);
let activeChannel=channels[0],activeBouquet=null,channelTimer;
const channelButtons=new Map();
const coranModeButtons=[];
// Toutes les antennes thématiques utilisent la présentation des bouquets Religion.
const bouquetMenu=el('section','religion-bouquet-menu');bouquetMenu.hidden=true;channelGrid.after(bouquetMenu);
const bouquetActions=el('div','channel-head'),bouquetBack=el('button','replay-action','‹ Retour aux chaînes'),bouquetAll=el('button','replay-action','Regarder toute la chaîne');
bouquetBack.type='button';bouquetAll.type='button';bouquetActions.append(bouquetBack,bouquetAll);bouquetMenu.append(bouquetActions);
const bouquetGrid=el('div','channel-grid');bouquetMenu.append(bouquetGrid);
let selectedChannel=null,selectedReligiousGroup=null;
const descriptions={
 film:'Films et longs métrages',serie:'Séries et épisodes',telefilm:'Téléfilms et fictions télévisées',shortcom:'Fictions de courte durée',documentaires:'Documentaires et découvertes',animation:'Dessins animés et films d’animation',spectacles:'Spectacles et captations',evenements:'Événements et programmes spéciaux',info:'Journaux télévisés et actualité',flash_info:'Bulletins et flashs d’information',edition_speciale:'Éditions spéciales de la rédaction',reportage:'Reportages et enquêtes',live:'Émissions en direct',infotainment:'Actualité et divertissement',magazines:'Magazines et émissions thématiques',jeux:'Jeux et quiz télévisés',divertissement:'Émissions de divertissement et variétés',telerealite:'Émissions de téléréalité',sports:'Sport et programmes sportifs',formats_courts:'Vidéos et émissions de courte durée',weekend:'Sélection de programmes du week-end',musique:'Clips, musique et concerts',meteo:'Bulletins et prévisions météo',service:'Conseils et émissions de service',cuisine:'Recettes et émissions culinaires',bricolage:'Travaux, astuces et bricolage',mecanique:'Mécanique et entretien',sciences:'Sciences et découvertes scientifiques',jeunesse:'Programmes destinés à la jeunesse',soutien_scolaire:'Cours et soutien scolaire',docufiction:'Documentaires mis en scène'
};
function bouquetsFor(channel){
 if(channel.id==='general')return [];
 if(channel.id==='religion_coran')return religion.buckets.filter(b=>['religion_coran_audio','religion_coran_images'].includes(b.id));
 if(channel.id==='religion')return selectedReligiousGroup==='religion_coran'?religion.buckets.filter(b=>['religion_coran_audio','religion_coran_images'].includes(b.id)):religion.thematicChannels;
 const ids=groups.byId(channel.id)?.categories||[channel.id];
 return ids.map(id=>({id,title:cats.find(c=>c[0]===id)?.[1]||channel.title,description:descriptions[id]||'Programmes de cette rubrique'}));
}
function bouquetArt(channel,bouquet,index){
 // Conserver les illustrations d’origine, y compris les anciennes chaînes fusionnées.
 const picture=categoryArt(bouquet.id);
 if(channel.family==='religion'){
  const artIndex={religion_coran:0,religion_coran_audio:0,religion_coran_images:1,religion_histoires:2,religion_fetes:3}[bouquet.id];
  if(artIndex!==undefined){picture.classList.add('religion-illustrated-art');picture.style.backgroundPosition='center '+(artIndex*100/3)+'%';}
  else if(bouquet.id==='religion_mangas'){picture.classList.add('religion-manga-art');imageStyle(picture,cats.findIndex(([id])=>id==='animation'));picture.style.setProperty('background-size',picture.style.backgroundSize,'important');}
 }
 picture.setAttribute('aria-hidden','true');
 return picture;
}
function goBackBouquet(){if(selectedReligiousGroup){showBouquetChoices(selectedChannel);return}showChannelList(true)}
bouquetBack.addEventListener('click',goBackBouquet);
bouquetAll.addEventListener('click',()=>tuneChannel(selectedChannel,selectedReligiousGroup?religion.thematicChannels.find(b=>b.id===selectedReligiousGroup):null));
function showChannelList(focus=false){
 const previous=selectedChannel;selectedChannel=null;selectedReligiousGroup=null;
 channelGrid.hidden=false;bouquetMenu.hidden=true;channelHeading.textContent='Choisir une chaîne';
 if(focus){const card=channelButtons.get(previous?.id||activeChannel.id);card?.focus({preventScroll:true});card?.scrollIntoView({block:'nearest',inline:'nearest'})}
}
function showBouquetChoices(channel,subgroup=null){
 selectedChannel=channel;selectedReligiousGroup=subgroup;
 bouquetBack.textContent=subgroup?'‹ Retour à Religion':'‹ Retour aux chaînes';
 bouquetAll.textContent=subgroup?'Regarder toute la chaîne Coran':'Regarder toute la chaîne';
 channelGrid.hidden=true;bouquetMenu.hidden=false;channelHeading.textContent=channelLabel(channel)+' · '+(subgroup?'Coran':channel.title);
 const bouquets=bouquetsFor(channel);
 bouquetGrid.replaceChildren();
 // Une antenne sans sous-catégorie reste une seule rubrique de taille normale.
 bouquetGrid.style.gridTemplateColumns=bouquets.length===1?'repeat(auto-fill,minmax(150px,1fr))':'';
 bouquets.forEach((bouquet,index)=>{
  const b=el('button','channel-card');b.type='button';b.setAttribute('aria-label',bouquet.title);
  b.setAttribute('aria-pressed',String(activeChannel.id===channel.id&&(activeBouquet?.id===bouquet.id||(!activeBouquet&&bouquet.id===channel.id))));
  b.append(bouquetArt(channel,bouquet,index),el('span','replay-card-name',bouquet.description));
  b.addEventListener('click',()=>bouquet.id==='religion_coran'&&!subgroup?showBouquetChoices(channel,'religion_coran'):tuneChannel(channel,bouquet.id===channel.id?null:bouquet));bouquetGrid.append(b)
 });
 channelMenu.scrollTop=0;bouquetBack.focus({preventScroll:true})
}
function makeChannelCard(channel){
 const b=el('button','channel-card');b.type='button';b.setAttribute('aria-pressed',String(channel.id===activeChannel.id));b.setAttribute('aria-label','Chaîne '+channelLabel(channel)+' — '+channel.title);
 const picture=channel.id==='general'?el('span','replay-card-art channel-main-art',''):channel.id==='religion'?el('span','replay-card-art channel-religion-art'):channel.family==='religion'?bouquetArt(channel,channel,0):categoryArt(channel.id);
 picture.setAttribute('aria-hidden','true');b.append(picture,el('span','channel-num',channelLabel(channel)),el('span','replay-card-name',channel.title));
 b.addEventListener('click',()=>tuneChannel(channel));channelButtons.set(channel.id,b);return b
}
const firstGroup=el('div','channel-grid');firstGroup.append(makeChannelCard(channels[0]));channelGrid.append(firstGroup);
for(const family of families){
 if(!channels.some(c=>c.family===family.id))continue;
 const group=el('section','channel-family'),title=el('h3','',family.id==='religion'?'Religion':family.title),grid=el('div','channel-grid');
 for(const channel of channels.filter(c=>c.family===family.id)){
  grid.append(makeChannelCard(channel));
  if(channel.id==='religion_coran'){
   const modes=el('div','coran-mode-links');modes.setAttribute('role','group');modes.setAttribute('aria-label','Modes de lecture du Coran');
   for(const [id,label] of [['religion_coran_audio','Récitations'],['religion_coran_images','Pages du Coran']]){
    const b=el('button','replay-action',label);b.type='button';
    b.addEventListener('click',()=>tuneChannel(channel,religion.buckets.find(x=>x.id===id)));
    modes.append(b);coranModeButtons.push(b);
   }
   grid.append(modes);
  }
 }
 group.append(title,grid);channelGrid.append(group)
}
function setChannelMenu(open,focus=false){
 if(open){channelToast.hidden=true;showChannelList()}
 channelMenu.hidden=!open;zapControls.hidden=true;channelToggle.setAttribute('aria-expanded',String(open));
 if(focus){if(open){const selected=channelButtons.get(activeChannel.id);selected?.focus({preventScroll:true});selected?.scrollIntoView({block:'nearest',inline:'nearest'});}else channelToggle.focus({preventScroll:true})}
}
function tuneChannel(channel,bouquet=null,focus=true){
 if(!channel)return;
 const changed=channel.id!==activeChannel.id||bouquet?.id!==activeBouquet?.id;
 setChannelMenu(false,focus);
 activeChannel=channel;activeBouquet=bouquet;
 for(const [id,b] of channelButtons)b.setAttribute('aria-pressed',String(id===channel.id));
 const title=channel.title+(bouquet?' · '+bouquet.title:'');
 channelNumber.textContent=channelLabel(channel);channelName.textContent=channel.id==='religion'&&bouquet?bouquet.title:channel.title;
 channelToggle.setAttribute('aria-label','Changer de chaîne — actuellement '+channelLabel(channel)+' '+title);
 channelToggle.title='YS.TV — Liste des chaînes';
 live.title='YS.TV — '+channelLabel(channel)+' '+title;
 if(changed){
  const url=new URL('embed.html',location.href);url.searchParams.set('v','31');if(channel.id!=='general'){url.searchParams.set('channel',['religion','religion_coran'].includes(channel.id)?(bouquet?.id||channel.id):channel.id);if(bouquet&&!['religion','religion_coran'].includes(channel.id))url.searchParams.set('bouquet',bouquet.id);}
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

if(smartTV){
 const root=document.documentElement;
 const css=el('style');css.textContent=`
 html.ystv-smart-tv,html.ystv-smart-tv body{overflow:hidden!important;width:100%;height:100%;overscroll-behavior:none}
 .ystv-smart-tv .viewer-footer,.ystv-smart-tv .viewer-zap-controls,.ystv-smart-tv #viewer-fullscreen{display:none!important}
 .ystv-smart-tv #viewer-frame>#live-iframe{pointer-events:none}
 .ystv-smart-tv body>.viewer-header.viewer-shell{top:3%;left:3%;opacity:.85}
 .ystv-smart-tv .viewer-logo{font-size:clamp(18px,2.1vw,38px);color:#eac374;background:#060a11c9}
 .ystv-smart-tv #viewer-channels{font-size:clamp(16px,1.9vw,34px);max-width:45vw;min-height:44px;background:#07101de8;border-color:#d6b46d;padding:.5em .9em;color:#fff}
 .ystv-smart-tv .viewer-screen-actions{top:3%;right:3%}
 .ystv-smart-tv:not(.ystv-tv-info) .viewer-screen-actions{opacity:0}
 .ystv-smart-tv.ystv-tv-menu .viewer-screen-actions{visibility:hidden}
 .ystv-smart-tv.ystv-tv-menu body>.viewer-header{visibility:hidden}
 .ystv-smart-tv #channel-picker{position:absolute;inset:0 auto 0 0;width:clamp(275px,29vw,570px);height:100%;max-height:none;box-sizing:border-box;padding:2.6vh 1.15vw;display:flex;flex-direction:column;overflow:hidden;border:0;border-right:1px solid #b49a65;background:linear-gradient(155deg,#081b30,#060b15 70%);box-shadow:12px 0 45px #000b;animation:none;z-index:20;color:white}
 .ystv-smart-tv #channel-picker[hidden]{display:none!important}
 .ystv-smart-tv .tv-brand{font:bold clamp(28px,3.8vw,64px)/1 system-ui,sans-serif;letter-spacing:.04em;color:#eccc83;text-align:center;padding:0 0 1.5vh;border-bottom:1px solid #d5aa5c}
 .ystv-smart-tv #channel-picker>.channel-head{margin:1vh 0;justify-content:center;text-align:center}
 .ystv-smart-tv #channel-picker>.channel-head h2{flex:1;font-size:clamp(20px,2.2vw,40px);color:#fff}
 .ystv-smart-tv #channel-close,.ystv-smart-tv #channel-next,.ystv-smart-tv #channel-prev{display:none}
 .ystv-smart-tv #channel-grid,.ystv-smart-tv .religion-bouquet-menu{flex:1;min-height:0;overflow:auto;scrollbar-width:none;overscroll-behavior:contain;padding:5px 5px 8px;scroll-behavior:auto}
 .ystv-smart-tv #channel-grid::-webkit-scrollbar,.ystv-smart-tv .religion-bouquet-menu::-webkit-scrollbar{display:none}
 .ystv-smart-tv #channel-picker .channel-grid{display:flex;flex-direction:column;gap:1vh}
 .ystv-smart-tv #channel-picker .channel-family{margin-top:1vh}
 .ystv-smart-tv #channel-picker .channel-family h3{display:none}
 .ystv-smart-tv #channel-picker .channel-card{display:flex;flex:none;align-items:center;min-height:clamp(58px,11vh,125px);height:clamp(58px,11vh,125px);padding:0 7px;isolation:isolate;border:1px solid #9a8159;border-radius:8px;background:#07101c;overflow:hidden}
 .ystv-smart-tv #channel-picker .channel-card .replay-card-art{position:absolute;inset:0 0 0 auto;width:56%;height:100%;aspect-ratio:auto;opacity:.78;z-index:-1}
 .ystv-smart-tv #channel-picker .channel-card:before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#08121f 22%,#08121feb 44%,#08121f30 100%)}
 .ystv-smart-tv #channel-picker .channel-card .channel-num{position:static;flex:none;background:none;border:0;border-right:1px solid #d0aa60;border-radius:0;color:#ebc579;padding:0 .45em 0 .1em;font-size:clamp(19px,2.3vw,42px)}
 .ystv-smart-tv #channel-picker .channel-card .replay-card-name{font-weight:750;font-size:clamp(15px,1.55vw,29px);min-height:0;padding:0 .45em;color:white;text-shadow:0 2px 4px #000;line-height:1.15}
 .ystv-smart-tv #channel-picker .channel-card[aria-pressed=true]{border-color:#65e8ff}
 .ystv-smart-tv #channel-picker .channel-card:focus,.ystv-smart-tv #channel-picker .replay-action:focus{outline:3px solid #28ebff;outline-offset:1px;box-shadow:0 0 9px 3px #14cfe288}
 .ystv-smart-tv #channel-picker .religion-bouquet-menu .channel-head{display:flex;flex-direction:column;align-items:stretch}
 .ystv-smart-tv #channel-picker .religion-bouquet-menu .channel-head button{font-size:clamp(15px,1.35vw,25px);min-height:44px;color:#fff}
 .ystv-smart-tv .tv-help{margin-top:1.4vh;padding-top:1.2vh;border-top:1px solid #d0aa60;color:#f6e1aa;line-height:1.5;font:bold clamp(12px,1.15vw,22px) system-ui,sans-serif;text-align:center}
 .ystv-smart-tv .tv-remote-hint{position:absolute;right:3%;bottom:8%;z-index:13;background:#07101de8;border-left:3px solid #e8c06e;border-radius:5px;color:white;padding:.5em .8em;max-width:60%;font:600 clamp(14px,1.5vw,27px)/1.45 system-ui,sans-serif;pointer-events:none}
 .ystv-smart-tv .channel-tuned{left:3%;bottom:9%;font-size:clamp(18px,2vw,36px);border-color:#d6b46d;padding:.55em .9em;max-width:62%}
 .ystv-smart-tv.ystv-tv-menu .channel-tuned,.ystv-smart-tv.ystv-tv-menu .tv-remote-hint{display:none!important}
 @media(max-width:850px){.ystv-smart-tv #channel-picker{width:37vw;min-width:215px}.ystv-smart-tv #channel-picker .channel-card .replay-card-name{font-size:14px}}
 `;document.head.append(css);
 // Le logo unique est déjà le bouton d'ouverture du menu, au-dessus du lecteur.
 const help=el('div','tv-help','↑ ↓ Naviguer  ·  OK Regarder');const help2=el('div','','← / Retour Fermer');help.append(help2);channelMenu.append(help);
 const hint=el('div','tv-remote-hint','OK / ← Chaînes  ·  ↑ ↓ Zapper  ·  → Son / lecture');hint.hidden=true;channelMenu.before(hint);
 live.tabIndex=-1;
 let idleTimer,infoTimer,digits='',digitTimer;
 const menuOpen=()=>!channelMenu.hidden;
 const visibleOptions=()=>!bouquetMenu.hidden?[bouquetBack,bouquetAll,...bouquetGrid.querySelectorAll('button')]:[...channelGrid.querySelectorAll('button')];
 function retainFocus(){if(!menuOpen())channelToggle.focus({preventScroll:true});}
 function syncMenu(){root.classList.toggle('ystv-tv-menu',menuOpen());}
 function showInfo(message){
  if(!message){hint.hidden=true;return;}
  root.classList.add('ystv-tv-info');hint.textContent=message;hint.hidden=false;
  clearTimeout(infoTimer);infoTimer=setTimeout(()=>{root.classList.remove('ystv-tv-info');hint.hidden=true},5500);
 }
 function resetIdle(){clearTimeout(idleTimer);syncMenu();if(menuOpen())idleTimer=setTimeout(()=>{setChannelMenu(false,true);syncMenu();retainFocus()},15000);}
 function chooseOption(delta){const list=visibleOptions();if(!list.length)return;let idx=list.indexOf(document.activeElement);idx=idx<0?0:(idx+delta+list.length)%list.length;const next=list[idx];next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});}
 function back(){if(menuOpen()&&!bouquetMenu.hidden){goBackBouquet();resetIdle()}else if(menuOpen()){setChannelMenu(false,true);resetIdle()}else showInfo();}
 let desiredSound=false;
 function soundOrPlay(){
  try{const doc=live.contentDocument;const play=doc?.querySelector('.actions .btn.primary');const audio=doc?.querySelector('.actions .btn.ghost');if(play&&!play.hidden&&!play.parentElement.hidden){play.click();desiredSound=true;showInfo('Lecture demandée · Son activé');return}
   if(audio&&!audio.hidden&&!audio.parentElement.hidden){audio.click();desiredSound=audio.textContent.trim()==='Couper le son';showInfo(desiredSound?'Son activé':'Son coupé');return}
  }catch{}showInfo('Lecture / son momentanément indisponible');
 }
 function restoreAudio(attempt=0){if(!desiredSound||attempt>14)return;try{const doc=live.contentDocument;const audio=doc?.querySelector('.actions .btn.ghost');if(audio&&!audio.hidden&&!audio.parentElement.hidden){if(audio.textContent.trim()==='Activer le son')audio.click();return}}catch{}setTimeout(()=>restoreAudio(attempt+1),700)}
 live.addEventListener('load',()=>{retainFocus();restoreAudio()});
 new MutationObserver(resetIdle).observe(channelMenu,{attributes:true,attributeFilter:['hidden']});
 channelMenu.addEventListener('focusin',resetIdle);channelMenu.addEventListener('click',resetIdle);
 function jumpNumber(){const n=Number(digits);digits='';clearTimeout(digitTimer);const ch=channels.find(c=>c.number===n);if(ch){tuneChannel(ch);resetIdle();showInfo()}else showInfo('Chaîne non disponible');}
 document.addEventListener('keydown',e=>{
  let key=e.key||'';const code=e.keyCode||e.which||0;
  if(!key||key==='Unidentified'){key=({13:'Enter',19:'ArrowUp',20:'ArrowDown',21:'ArrowLeft',22:'ArrowRight',23:'Enter',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',166:'BrowserBack',461:'Back',10009:'Back',427:'ChannelUp',428:'ChannelDown'})[code]||'';}
  if(code===10009||code===461||code===4)key='Back';
  if(code===427||code===92)key='ChannelUp';if(code===428||code===93)key='ChannelDown';
  if(code>=48&&code<=57&&!/^\d$/.test(key))key=String(code-48);
  const number=/^\d$/.test(key),known=number||['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Accept','Select','Escape','Back','Backspace','GoBack','BrowserBack','ChannelUp','ChannelDown','PageUp','PageDown','MediaPlayPause','MediaPlay','AudioVolumeMute','ContextMenu','Tab'].includes(key);
  if(!known)return;
  if(!menuOpen()&&['Escape','Back','Backspace','GoBack','BrowserBack'].includes(key))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(number){digits=(digits+key).slice(0,2);clearTimeout(digitTimer);showInfo('Chaîne '+digits);if(digits.length===2)jumpNumber();else digitTimer=setTimeout(jumpNumber,1200);return}
  if(['Escape','Back','Backspace','GoBack','BrowserBack'].includes(key)){digits='';clearTimeout(digitTimer);back();return;}
  if(['ChannelUp','PageUp','ChannelDown','PageDown'].includes(key)){zap(['ChannelUp','PageUp'].includes(key)?1:-1);resetIdle();showInfo();return}
  if(['MediaPlayPause','MediaPlay','AudioVolumeMute'].includes(key)){soundOrPlay();return}
  if(menuOpen()){
   resetIdle();
   if(key==='ArrowUp'||key==='ArrowDown'||key==='Tab'){chooseOption(key==='ArrowUp'||key==='Tab'&&e.shiftKey?-1:1);return}
   if(key==='ArrowLeft'){back();return}
   if(key==='ArrowRight'){if(bouquetMenu.hidden){const ch=channels.find(c=>channelButtons.get(c.id)===document.activeElement);if(ch&&groups.byId(ch.id))showBouquetChoices(ch);}return}
   if(['Enter','Accept','Select'].includes(key)){const list=visibleOptions();const selected=list.includes(document.activeElement)?document.activeElement:list[0];selected?.click();resetIdle();showInfo();return}
  }else{
   if(key==='ArrowUp'||key==='ArrowDown'){zap(key==='ArrowUp'?1:-1);resetIdle();showInfo();return}
   if(key==='ArrowRight'){soundOrPlay();return}
   if(['ArrowLeft','Enter','Accept','Select','ContextMenu','Tab'].includes(key)){setChannelMenu(true,true);resetIdle();return}
  }
 },true);
 // Ne pas laisser un iframe YouTube capturer les flèches de la télécommande.
 window.addEventListener('focus',retainFocus);
 channelToggle.addEventListener('focus',()=>{if(!menuOpen())root.classList.remove('ystv-tv-menu')});
 setChannelMenu(false,false);retainFocus();syncMenu();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!channelMenu.hidden){e.preventDefault();e.stopImmediatePropagation();if(!bouquetMenu.hidden)goBackBouquet();else setChannelMenu(false,true)}},true);
channelToggle.setAttribute('aria-label','Changer de chaîne — actuellement 01 YS1');channelToggle.title='YS.TV — Liste des chaînes';
})();