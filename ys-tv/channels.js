/* YST — sélecteur des chaînes, bouquets et cartouches illustrées. */
(async()=>{'use strict';
const ysService=window.YouniversService,ysConfig=await ysService?.registry();
const art='var(--replay-art)';
const tvParam=new URLSearchParams(location.search).get('tv');
const tvAgent=navigator.userAgent||'';
const smartTV=document.documentElement.dataset.ysNativeRemote==='true'||tvParam==='1'||(tvParam!=='0'&&/\bAFT[A-Z0-9]*\b|Fire\s?TV|Android TV|Google\s?TV|Smart[- ]?TV|HbbTV|Tizen|WebOS|Web0S|NetCast|BRAVIA|Viera|Roku|TV Safari|TV;|MStar|Hisense|VIDAA|Ironmax/i.test(tvAgent));
if(smartTV)document.documentElement.classList.add('ystv-smart-tv');

const religion=window.YSTVReligion,groups=window.YSTVGroups,world=window.YSTVWorld;
const religionFamily={id:'religion',title:religion.title,categories:religion.ids};
const additionalMusic=window.YSTVMusicGenres.extras;
const cats=[
 ['film','Film'],['serie','Série'],['telefilm','Téléfilm'],['shortcom','Format court de fiction'],['documentaires','Documentaire'],
 ['animation','Animation'],['spectacles','Spectacle / captation'],['evenements','Événement spécial'],['archives','Archives'],['info','JT / Information'],
 ['flash_info','Flash info'],['edition_speciale','Édition spéciale'],['reportage','Reportage'],['live','Live / Direct'],['magazines','Magazine'],
 ['jeux','Jeu télévisé'],['divertissement','Divertissement et variétés'],['telerealite','Téléréalité'],['musique','YS Music Généraliste'],['sports','Sport'],
 ['meteo','Météo'],['service','Émission de service'],['cuisine','Cuisine'],['bricolage','Bricolage'],['mecanique','Mécanique'],['formats_courts','Programme court'],
 ['sciences','Sciences'],['jeunesse','Jeunesse'],['weekend','Programme du week-end'],['soutien_scolaire','Soutien scolaire'],['infotainment','Info-divertissement'],
 ['docufiction','Docufiction'],['publicite','Publicité'],['autre','Autre'],...religion.buckets.map(b=>[b.id,b.title]),["musique_orient","YS Music Oriental"],["musique_rap_rnb","YS Music Rap & RnB"],["musique_pop_kpop","YS Music Pop & K-Pop"],["musique_original","YS Music Original"],...[["musique_generations","YS Music Générations"],["musique_world","YS Music World"],["musique_electro","YS Music Electro"],["musique_rock","YS Music Rock"],["musique_jazz_classique","YS Music Jazz & Classique"],["science_fiction","Science-Fiction"],["histoire_civilisations","Histoire & Civilisations"],["mediterranee","Méditerranée"],["technologie_ia","Technologie & IA"],["metiers_entreprises","Métiers & Entreprises"],["nature_animaux","Nature & Animaux"],["voyages","Voyages"],["culture_arts","Culture & Arts"],["espace_astronomie","Espace & Astronomie"],["environnement","Environnement"]]
,...additionalMusic.map(g=>[g.category,'YS Music · '+g.name])
];
const families=[{"id":"cinetech","title":"Cinétech","categories":["film","serie","telefilm","shortcom","animation","musique","musique_orient","musique_rap_rnb","musique_pop_kpop","musique_original","musique_generations","musique_world","musique_electro","musique_rock","musique_jazz_classique",...window.YSTVMusicGenres.extras.map(g=>g.category),"spectacles","evenements"]},{"id":"info-direct","title":"Info & Direct","categories":["info","flash_info","edition_speciale","reportage","live","infotainment"]},{"id":"decouverte","title":"Découverte","categories":["documentaires","sciences","archives","docufiction"]},{"id":"divertissement","title":"Divertissement","categories":["magazines","jeux","divertissement","telerealite","sports","formats_courts","weekend"]},{"id":"atelier","title":"Atelier","categories":["bricolage","mecanique"]},{"id":"vie-pratique","title":"Vie pratique","categories":["meteo","service","cuisine"]},{"id":"jeunesse-education","title":"Jeunesse & Éducation","categories":["jeunesse","soutien_scolaire"]},{"id":"autres","title":"Autres programmes","categories":["publicite"]}];
families.push({id:"thematiques",title:"Chaînes thématiques",categories:["science_fiction","histoire_civilisations","mediterranee","technologie_ia","metiers_entreprises","nature_animaux","voyages","culture_arts","espace_astronomie","environnement"]});families.push(religionFamily);if(world)families.push({id:'monde',title:'Monde',categories:[]});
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

const musicCartouches=["musique","musique_orient","musique_rap_rnb","musique_pop_kpop","musique_original","musique_generations","musique_world","musique_electro","musique_rock","musique_jazz_classique"],themeCartouches=["science_fiction","histoire_civilisations","mediterranee","technologie_ia","metiers_entreprises","nature_animaux","voyages","culture_arts","espace_astronomie","environnement"];
function newCartouche(node,id){const extra=additionalMusic.find(g=>g.category===id);if(extra)return window.YSTVMusicGenres.applyArt(node,extra);let idx=musicCartouches.indexOf(id),path='music-cartouches.webp';if(idx<0){idx=themeCartouches.indexOf(id);path='theme-cartouches.webp'}if(idx<0)return false;node.style.backgroundImage='url("'+path+'?v=1")';node.style.backgroundSize='200% 500%';node.style.backgroundPosition=(idx%2*100)+'% '+(Math.floor(idx/2)*25)+'%';return true;}
function categoryArt(id){
 const picture=el('span','replay-card-art');
 const idx=cats.findIndex(([category])=>category===id);
 if(id==='tele7jours'){picture.style.cssText='display:grid;place-items:center;background:linear-gradient(145deg,#601820,#0c172d 60%,#b28b42);color:#fff;text-align:center';const mark=el('span','','▦  TÉLÉ 7 JOURS');mark.style.cssText='font:800 clamp(10px,1.3vw,20px) system-ui;color:#ffe8b1;padding:8px';picture.append(mark);return picture}
 if(newCartouche(picture,id))return picture;
 if(id==='jeux_interactifs'){picture.style.cssText='display:grid;place-items:center;background:radial-gradient(ellipse at 30% 20%,#826039,#18263c 60%,#400f24);color:#ffe0a2;text-align:center';picture.append(el('span','world-game-mark','♞ ▦ ⚃'),el('span','world-art-name','YS JEUX INTERACTIFS'));return picture}
 if(id==='monde'||world?.byId(id)){const station=world?.byId(id);picture.classList.add('world-card-art');const flag=el('span','world-emblem',station?station.flag:'🌐'),name=el('span','world-art-name',station?station.title:'MONDE');picture.append(flag,name);const logo=window.YSTVWorldLogos?.[id.replace(/^monde-/,'')];if(logo){const img=el('img','world-logo');img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.onload=()=>{picture.classList.add('has-logo')};img.onerror=()=>{if(logo.fallback&&!img.dataset.retried){img.dataset.retried='1';img.src=logo.fallback;return}img.remove();picture.classList.remove('has-logo')};picture.prepend(img);img.src=logo.url;picture.title='Logo · '+station.title;}return picture}
 const group=groups.byId(id);
 if(group)return categoryArt(({information:'info',divertissement_direct:'divertissement',jeunesse_education:'jeunesse',autres_programmes:'publicite'})[group.id]||group.anchor);
 else if(["musique","musique_orient","musique_rap_rnb","musique_pop_kpop","musique_original"].includes(id)){picture.classList.add('music-channel-art');const labels={musique:'YS MUSIC',musique_orient:'ORIENTAL · RAÏ',musique_rap_rnb:'RAP & RnB',musique_pop_kpop:'POP & K-POP',musique_original:'CRÉATIONS ORIGINALES'};const tint={musique:'#0b2338aa',musique_orient:'#3c25168a',musique_rap_rnb:'#1e1640aa',musique_pop_kpop:'#71185491',musique_original:'#172e26aa'};picture.style.cssText='display:grid;place-items:center;position:relative;background-image:linear-gradient('+tint[id]+','+tint[id]+'),url("promos/music-duo.png?v=1");background-size:cover,'+(id==='musique'?'cover':'200% auto')+';background-position:center,'+(id==='musique_orient'?'left center':'right center');const label=el('span','',labels[id]);label.style.cssText='padding:5px 8px;text-align:center;color:#fff;text-shadow:0 2px 6px #000;background:#071527c9;border-radius:4px;font:800 clamp(10px,1.3vw,20px) system-ui';picture.append(label);}
 else if(id==='mecanique')picture.classList.add('replay-mechanics-art');
 else if(religion.isBucket(id)||id==='religion_coran')religionArt(picture,id);
 else if(idx>=0)imageStyle(picture,idx-(idx>mechanicsIndex?1:0));else if(/^custom_/.test(id)){picture.style.backgroundImage='url("theme-cartouches.webp")';picture.style.backgroundSize='200% 500%';picture.style.backgroundPosition='0% 50%';}
 return picture
}
// Bouquet annoncé publiquement ; aucune source vidéo, aucun accès payé ni contrôle
// d'abonnement simulé dans le client public. Découverte fait partie de Science.
const premiumBouquet=Object.freeze([
 Object.freeze({id:'premium_cinema',title:'YS Cinéma Premium',art:'film',description:'Films et grands rendez-vous cinéma.',premium:true}),
 Object.freeze({id:'premium_music',title:'YS Music Premium',art:'musique',description:'Concerts, clips et programmes musicaux exclusifs.',premium:true}),
 Object.freeze({id:'premium_science',title:'YS Science Premium',art:'sciences',description:'Sciences, espace, technologies et documentaires de découverte.',premium:true})
]);
function previousPremiumEntry(c){
 const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 return /^(?:premium (?:cinema|music|musique|science|sciences|decouverte)|(?:cinema|music|musique|science|sciences|decouverte) premium)$/.test(fold(c.id))||/^(?:ys )?(?:cinema|music|musique|science|sciences|decouverte) premium$/.test(fold(c.title));
}
const channelToggle=$('viewer-channels'),channelMenu=$('channel-picker'),channelGrid=$('channel-grid'),channelNumber=$('channel-number'),channelToast=$('channel-tuned'),channelHeading=$('channel-heading'),live=$('live-iframe');
let channels=groups.collapse([{id:'general',title:'YS1',family:null,number:1},...families.filter(f=>f.id!=='religion').flatMap(family=>family.categories.map(id=>({id,title:cats.find(c=>c[0]===id)[1],family:family.id}))).map((channel,i)=>({...channel,number:i+2})),{id:'religion',title:religion.title,family:'religion'},...religion.thematicChannels.map(ch=>({id:ch.id,title:ch.title,family:'religion'})),...(world?world.stations.map(s=>({id:s.id,title:s.title,family:'monde'})):[]),{id:'tele7jours',title:'YS Télé 7 Jours',family:'guide'},{id:'jeux_interactifs',title:'YS Jeux Interactifs',family:'interactive'}]);
families.push({id:'guide',title:'Guide TV',categories:[]},{id:'interactive',title:'Jeux interactifs',categories:[]},{id:'custom',title:'Nouvelles antennes',categories:[]});
channels=(ysService?.apply(channels,ysConfig,'tv')||channels).filter(c=>groups.canonical(c.id)===c.id&&window.YSTVMusicGenres.publicTV(c.id)&&!previousPremiumEntry(c)).map((c,i)=>{
 const legacy=cats.find(x=>x[0]===c.id)?.[1],merged=groups.mergedTitles[c.id];
 // Les anciens noms par défaut ne doivent pas annuler les fusions ; un renommage propriétaire reste possible.
 return {...c,title:merged&&(!c.title||c.title===legacy)?merged:c.title,number:i+1};
});
if(ysConfig?.apps?.tv)document.title=ysConfig.apps.tv+' · Télévision';
const channelLabel=c=>String(c.number).padStart(2,'0');
const channelName=el('span','current-channel-name',channels[0].title);channelName.hidden=false;channelToggle.append(channelName);
const zapStyle=el('style');zapStyle.textContent=`
#viewer-channels{max-width:min(65vw,330px)}
#viewer-channels .current-channel-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.viewer-zap-controls{position:absolute;z-index:12;right:max(12px,env(safe-area-inset-right));bottom:max(86px,calc(env(safe-area-inset-bottom) + 86px));display:flex;gap:6px;align-items:center}
.viewer-zap-controls button{display:grid;place-items:center;width:44px;height:44px;padding:0;border:1px solid #65e8a4;border-radius:50%;background:#092a1fea;color:#fff;font:800 14px/1 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
.viewer-zap-controls button:hover,.viewer-zap-controls button:focus-visible{background:#075637;outline:2px solid #65e8a4;outline-offset:2px}
@media(max-width:620px){.viewer-zap-controls{right:8px;bottom:max(70px,calc(env(safe-area-inset-bottom) + 70px))}.viewer-zap-controls button{width:42px;height:42px}}

.world-card-art{position:relative;display:grid!important;place-content:center;justify-items:center;gap:2px;overflow:hidden;background:radial-gradient(ellipse at 68% 28%,#166b8a 0%,#123b54 26%,#06101f 65%);border:1px solid #d6b46d;isolation:isolate;color:#f8e5ad;text-shadow:0 2px 6px #000}
.world-card-art:before{content:'';position:absolute;inset:8% 6%;border:1px solid #75eaff55;border-radius:50%;transform:rotate(-18deg);box-shadow:0 0 18px #65e8ff40;z-index:-1}
.world-emblem{position:absolute;right:5px;bottom:4px;font-size:clamp(11px,1.8vw,22px);line-height:1;z-index:2;filter:drop-shadow(0 2px 3px #000)}
.world-card-art:not(.has-logo) .world-logo{opacity:0}.world-card-art .world-logo{display:block;width:85%;height:68%;min-height:0;object-fit:contain;position:absolute;left:7.5%;top:5%;background:#eef1f5;border-radius:4px;padding:3px;box-sizing:border-box}.world-card-art.has-logo .world-art-name{position:absolute;left:0;right:19%;bottom:3px;font-size:clamp(9px,1vw,14px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.world-card-art:not(.has-logo) .world-art-name{font-size:clamp(14px,2.1vw,26px);padding:10px;font-weight:850}.world-game-mark{font-size:clamp(22px,3vw,40px);font-weight:bold}
.world-art-name{font:800 clamp(10px,1.3vw,17px)/1.1 system-ui;text-align:center;padding:0 4px;max-width:100%;overflow-wrap:anywhere}
.world-country-heading{grid-column:1/-1;margin:8px 0 0;color:#eccc83;font:bold 14px/1.2 system-ui}
.world-card-mode{display:block;color:#a8e8f4;font:600 10px/1.2 system-ui;padding:0 4px 5px}
#channel-picker .replay-action[hidden]{display:none!important}
.ystv-smart-tv #channel-picker .world-card-mode{display:none}
.ystv-smart-tv #channel-picker .world-country-heading{margin:8px 0;color:#eccc83}
`;document.head.append(zapStyle);
const zapControls=el('div','viewer-zap-controls');zapControls.setAttribute('role','group');zapControls.setAttribute('aria-label','Zapping des chaînes');
const zapNext=el('button','','P+'),zapPrev=el('button','','P−');
zapNext.type=zapPrev.type='button';zapNext.setAttribute('aria-label','Chaîne suivante');zapPrev.setAttribute('aria-label','Chaîne précédente');
zapControls.append(zapNext,zapPrev);zapControls.hidden=true;channelMenu.before(zapControls);
let activeChannel=channels[0],activeBouquet=null,channelTimer;
// Cartouche permanente, discrète et accessible.
const viewerFrame=$('viewer-frame');
function revealChannelBadge(){viewerFrame.classList.remove('ystv-badge-idle');}
for(const type of ['pointerdown','touchstart','keydown','pointermove','wheel','focusin'])
 document.addEventListener(type,revealChannelBadge,{capture:true,passive:true});
live.addEventListener('load',revealChannelBadge);
live.addEventListener('pointerenter',revealChannelBadge);
window.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement===live)revealChannelBadge()},0));
window.addEventListener('message',e=>{
 if(e.origin===location.origin&&e.source===live.contentWindow&&e.data?.type==='ystv-viewer-activity')revealChannelBadge();
});
revealChannelBadge();
const channelButtons=new Map();
// Toutes les antennes thématiques utilisent la présentation des bouquets Religion.
const bouquetMenu=el('section','religion-bouquet-menu');bouquetMenu.hidden=true;channelGrid.after(bouquetMenu);
const bouquetActions=el('div','channel-head'),bouquetBack=el('button','replay-action','‹ Retour aux chaînes'),bouquetAll=el('button','replay-action','Regarder toute la chaîne');
bouquetBack.type='button';bouquetAll.type='button';bouquetActions.append(bouquetBack,bouquetAll);bouquetMenu.append(bouquetActions);
const bouquetGrid=el('div','channel-grid');bouquetMenu.append(bouquetGrid);
let selectedChannel=null,selectedReligiousGroup=null;

/* Mini-guide en lecture seule : la diffusion actuelle continue. */
const gs=el('style');gs.textContent=`
#ystv-mini-guide{position:absolute;z-index:24;right:0;top:52px;width:min(48%,600px);max-height:calc(100% - 65px);box-sizing:border-box;overflow:auto;overscroll-behavior:contain;background:linear-gradient(155deg,#102b44,#07101f 80%);color:white;border:1px solid #d6b46d;border-radius:10px 0 0 10px;box-shadow:-12px 0 40px #0009;padding:16px;touch-action:pan-y;font:500 14px/1.35 system-ui}
#ystv-mini-guide[hidden]{display:none!important}
#ystv-mini-guide .guide-head{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #d6b46d;padding-bottom:10px}
#ystv-mini-guide h2{margin:0;color:#eccc83;font-size:clamp(17px,2vw,28px)}
#ystv-mini-guide .guide-row{padding:10px 0;border-bottom:1px solid #31516a}
#ystv-mini-guide small{display:block;color:#a8e8f4;font-size:.82em}
#ystv-mini-guide strong{display:block;font-size:1.04em;margin-top:3px;overflow-wrap:anywhere}
#ystv-mini-guide p{margin:12px 0;color:#c5d5e0;font-size:.85em}
#ystv-mini-guide button{color:white;background:#102840;border:1px solid #d6b46d;border-radius:7px;padding:8px 12px;font:600 1em system-ui;cursor:pointer}
#channel-picker .channel-card{touch-action:pan-y}
#channel-picker .guide-hint{margin:0 0 8px;font:600 12px system-ui;color:#b9daef}
.ystv-smart-tv #ystv-mini-guide{top:0;width:clamp(320px,44vw,800px);max-height:100%;padding:2.5vh 1.5vw;font-size:clamp(17px,1.65vw,27px)}
.ystv-smart-tv #ystv-mini-guide h2{font-size:clamp(21px,2.4vw,36px)}
.ystv-smart-tv #channel-picker .guide-hint{display:none}
@media(max-width:620px){html:not(.ystv-smart-tv) #ystv-mini-guide{width:calc(100% - 16px);right:8px;top:56px;max-height:calc(100% - 65px);border-radius:10px;padding:12px}}
`;document.head.append(gs);
const guide=el('section');guide.id='ystv-mini-guide';guide.hidden=true;guide.setAttribute('role','region');guide.setAttribute('aria-label','Grille des programmes');guide.tabIndex=-1;
const gh=el('div','guide-head'),gt=el('h2','','Grille des programmes'),gc=el('button','','‹ Retour');gc.type='button';gh.append(gt,gc);
const gr=el('div'),gn=el('p'),gw=el('button','','Regarder la chaîne');gw.type='button';guide.append(gh,gr,gn,gw);channelMenu.after(guide);
channelGrid.before(el('p','guide-hint','→ ou + : grille des programmes · ← ou − : retour'));
let guideTarget=null,guideOrigin=null,guideSig='',guideTimer=null;
const gf=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function refreshGuide(){
 if(!guideTarget||guide.hidden)return;
 let d;if(guideTarget.channel.premium){d={rows:[{label:'À venir · Bouquet Premium',title:guideTarget.channel.description}],note:'Antenne en préparation. L’accès et les programmes seront ouverts après validation des droits et du service d’abonnement. Aucun paiement n’est proposé actuellement.'};gw.textContent='Fermer'}else if(guideTarget.channel.id==='jeux_interactifs'){d={rows:[{label:'En continu',title:'Jeux interactifs et défis du jour'}],note:'Joue directement depuis ton téléviseur.'};gw.textContent='Ouvrir les jeux'}else if(guideTarget.channel.id==='tele7jours'){d={rows:[{label:'En continu',title:'Guide des programmes sur 7 jours'}],note:'Retrouvez les horaires prévisionnels de toutes les antennes YST.'};gw.textContent='Ouvrir le guide'}else if(world?.byId(guideTarget.channel.id)||guideTarget.channel.id==='monde'){const station=world?.byId(guideTarget.channel.id)||guideTarget.bouquet||world.byId(world.defaultId);d={rows:[{label:'Direct officiel · '+station.country,title:station.title}],note:station.note+' · Horaires et accès gérés par le diffuseur.'};gw.textContent='Ouvrir le site officiel'}else{gw.textContent='Regarder la chaîne';try{d=live.contentWindow?.YSTVGuide?.get(guideTarget.bouquet?.id||guideTarget.channel.id)}catch{}}
 d=d||{rows:[],note:'Chargement de la programmation…'};
 const sig=JSON.stringify(d);if(sig===guideSig)return;guideSig=sig;gr.replaceChildren();
 for(const r of d.rows||[]){const line=el('div','guide-row');line.append(el('small','',(Number.isFinite(r.at)?gf.format(new Date(r.at))+' · ':'')+r.label),el('strong','',r.title));gr.append(line);}
 gn.textContent=d.note||'';
}
function closeGuide(restore=false){if(guide.hidden)return;guide.hidden=true;clearInterval(guideTimer);guideTimer=null;guideTarget=null;guideSig='';const o=guideOrigin;guideOrigin=null;if(restore&&o?.isConnected)o.focus({preventScroll:true})}
function openGuide(channel,bouquet=null,origin=null,keyboard=false){if(!channel)return;closeGuide();guideTarget={channel,bouquet};guideOrigin=origin;gt.textContent=channel.premium?channel.title:channelLabel(channel)+' · '+(bouquet?.title||channel.title);guide.hidden=false;guide.scrollTop=0;refreshGuide();guideTimer=setInterval(refreshGuide,2500);if(keyboard)(smartTV?gw:guide).focus({preventScroll:true})}
function tuneGuide(){const t=guideTarget;if(!t)return;if(t.channel.premium){closeGuide(true);return}if(world?.byId(t.channel.id)||t.channel.id==='monde'){const station=world?.byId(t.channel.id)||t.bouquet||world.byId(world.defaultId);tuneChannel(t.channel,station);window.open(station.url,'_blank','noopener,noreferrer');return}tuneChannel(t.channel,t.bouquet||null)}
gc.addEventListener('click',()=>closeGuide(true));gw.addEventListener('click',tuneGuide);
function bindGuideCard(card,channel,bouquet=null){card._guideSelection={channel,bouquet};card.setAttribute('aria-keyshortcuts','ArrowRight');let p=null,suppress=0;
 card.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen'){p={x:e.clientX,y:e.clientY,id:e.pointerId};try{card.setPointerCapture(e.pointerId)}catch{}}});
 card.addEventListener('pointercancel',()=>{p=null});
 card.addEventListener('pointerup',e=>{if(!p||p.id!==e.pointerId)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p=null;if(dx>45&&dx>Math.abs(dy)*1.25){suppress=Date.now()+650;openGuide(channel,bouquet,card);}});
 card.addEventListener('click',e=>{if(Date.now()<suppress){e.preventDefault();e.stopImmediatePropagation()}},true);
}
let gp=null;guide.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')gp={x:e.clientX,y:e.clientY}});
guide.addEventListener('pointerup',e=>{if(!gp)return;const dx=e.clientX-gp.x,dy=e.clientY-gp.y;gp=null;if(dx< -45&&-dx>Math.abs(dy)*1.25)closeGuide(true)});
guide.addEventListener('pointercancel',()=>{gp=null});
function guideFromFocus(){const card=document.activeElement,s=card?._guideSelection;if(!s)return false;openGuide(s.channel,s.bouquet,card,true);return true}
function guideForCurrent(){openGuide(activeChannel,activeBouquet,channelToggle,true)}
function normalRemoteKey(e){
 const code=e.keyCode||e.which||0;
 const named={Guide:'Guide',TVGuide:'Guide',ProgramGuide:'Guide',Favorite:'Favorites',Favorites:'Favorites',Favourite:'Favorites',Favourites:'Favorites',DPAD_CENTER:'Enter',OK:'Enter',Up:'ArrowUp',Down:'ArrowDown',Left:'ArrowLeft',Right:'ArrowRight',DPAD_UP:'ArrowUp',DPAD_DOWN:'ArrowDown',DPAD_LEFT:'ArrowLeft',DPAD_RIGHT:'ArrowRight',NumpadAdd:'+',NumpadSubtract:'-',Add:'+',Subtract:'-',Plus:'+',Minus:'-'};
 const key=named[e.key]||e.key||'';
 if(code===457)return 'Guide';
 if([37,38,39,40,427,428,461,10009,107,109].includes(code))return ({37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',427:'ChannelUp',428:'ChannelDown',461:'Back',10009:'Back',107:'+',109:'-'})[code];
 if(key==='+'||key==='-'||key==='−')return key==='−'?'-':key;
 if(key&&key!=='Unidentified'&&key!=='Process')return key;
 return ({13:'Enter',19:'ArrowUp',20:'ArrowDown',21:'ArrowLeft',22:'ArrowRight',23:'Enter',166:'BrowserBack',187:'+',189:'-'})[code]||'';
}
function navigateGuide(key,e){
 if(guide.hidden)return false;
 if(['ArrowLeft','-','Escape','Back','Backspace','GoBack','BrowserBack'].includes(key)){closeGuide(true);return true}
 if(['ArrowUp','ArrowDown','PageUp','PageDown'].includes(key)){const delta=['ArrowUp','PageUp'].includes(key)?-1:1;guide.scrollTop+=delta*(Math.abs(guide.clientHeight*.65)||120);return true}
 if(key==='Tab'||key==='ArrowRight'||key==='+'){const options=[gc,gw];const i=options.indexOf(document.activeElement);options[(i+(e?.shiftKey?-1:1)+options.length)%options.length].focus({preventScroll:true});return true}
 if(['Enter','Accept','Select'].includes(key)){if(document.activeElement===gw)tuneGuide();else if(document.activeElement===gc)closeGuide(true);else gw.focus({preventScroll:true});return true}
 return false;
}

const descriptions={
 film:'Films et longs métrages',serie:'Séries et épisodes',telefilm:'Téléfilms et fictions télévisées',shortcom:'Fictions de courte durée',documentaires:'Documentaires et découvertes',animation:'Dessins animés et films d’animation',spectacles:'Spectacles et captations',evenements:'Événements et programmes spéciaux',info:'Journaux télévisés et actualité',flash_info:'Bulletins et flashs d’information',edition_speciale:'Éditions spéciales de la rédaction',reportage:'Reportages et enquêtes',live:'Émissions en direct',infotainment:'Actualité et divertissement',magazines:'Magazines et émissions thématiques',jeux:'Jeux et quiz télévisés',divertissement:'Émissions de divertissement et variétés',telerealite:'Émissions de téléréalité',sports:'Sport et programmes sportifs',formats_courts:'Vidéos et émissions de courte durée',weekend:'Sélection de programmes du week-end',musique:'Clips, musique et concerts',meteo:'Bulletins et prévisions météo',service:'Conseils et émissions de service',cuisine:'Recettes et émissions culinaires',bricolage:'Travaux, astuces et bricolage',mecanique:'Mécanique et entretien',sciences:'Sciences et découvertes scientifiques',jeunesse:'Programmes destinés à la jeunesse',soutien_scolaire:'Cours et soutien scolaire',docufiction:'Documentaires mis en scène'
};
function bouquetsFor(channel){
 if(channel.id==='monde')return world.stations;
 if(channel.id==='publicite')return [];
 if(channel.id==='general')return [];
 if(channel.id==='musique'&&window.YSTVMusicGenres.consolidated)return [];
 if(channel.id==='musique')return window.YSTVMusicGenres.genres.map(g=>({id:g.category,title:'YS Music · '+g.name,description:'YS Music · '+g.name}));
 if(channel.id==='religion_coran')return religion.buckets.filter(b=>b.id==='religion_coran_audio');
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
  else if(bouquet.id==='religion_mangas'){picture.classList.add('religion-manga-art');picture.replaceChildren();}
 }
 picture.setAttribute('aria-hidden','true');
 return picture;
}
function goBackBouquet(){if(selectedReligiousGroup){showBouquetChoices(selectedChannel);return}showChannelList(true)}
bouquetBack.addEventListener('click',goBackBouquet);
bouquetAll.addEventListener('click',()=>tuneChannel(selectedChannel,selectedReligiousGroup?religion.thematicChannels.find(b=>b.id===selectedReligiousGroup):null));
function showChannelList(focus=false){
 closeGuide();
 favoritesPanel.hidden=true;
 const previous=selectedChannel;selectedChannel=null;selectedReligiousGroup=null;
 channelGrid.hidden=false;bouquetMenu.hidden=true;channelHeading.textContent='Choisir une chaîne';
 if(focus){const card=channelButtons.get(previous?.id||activeChannel.id);card?.focus({preventScroll:true});card?.scrollIntoView({block:'nearest',inline:'nearest'})}
}
function showBouquetChoices(channel,subgroup=null){
 closeGuide();
 favoritesPanel.hidden=true;
 selectedChannel=channel;selectedReligiousGroup=subgroup;
 bouquetBack.textContent=subgroup?'‹ Retour à Religion':'‹ Retour aux chaînes';
 bouquetAll.textContent=subgroup?'Regarder toute la chaîne Coran':'Regarder toute la chaîne';bouquetAll.hidden=['monde','musique'].includes(channel.id);
 channelGrid.hidden=true;bouquetMenu.hidden=false;channelHeading.textContent=channelLabel(channel)+' · '+(subgroup?'Coran':channel.title);
 const bouquets=bouquetsFor(channel);
 bouquetGrid.replaceChildren();
 // Une antenne sans sous-catégorie reste une seule rubrique de taille normale.
 bouquetGrid.style.gridTemplateColumns=bouquets.length===1?'repeat(auto-fill,minmax(150px,1fr))':'';
 let country=null;
 bouquets.forEach((bouquet,index)=>{
  if(channel.id==='monde'&&country!==bouquet.country){country=bouquet.country;bouquetGrid.append(el('h3','world-country-heading',bouquet.flag+' '+country));}
  const b=el('button','channel-card');b.type='button';b.setAttribute('aria-label',bouquet.title);
  b.setAttribute('aria-pressed',String(activeChannel.id===channel.id&&(activeBouquet?.id===bouquet.id||(!activeBouquet&&bouquet.id===channel.id))));
  b.append(bouquetArt(channel,bouquet,index),el('span','replay-card-name',channel.id==='monde'?bouquet.title:bouquet.description));if(channel.id==='monde')b.append(el('span','world-card-mode',bouquet.description));
  b.addEventListener('click',()=>{if(channel.id==='monde'){tuneChannel(channel,bouquet);if(!bouquet.embed)window.open(bouquet.url,'_blank','noopener,noreferrer');return}if(bouquet.id==='religion_coran'&&!subgroup)showBouquetChoices(channel,'religion_coran');else tuneChannel(channel,bouquet.id===channel.id?null:bouquet)});bindGuideCard(b,channel,bouquet.id===channel.id?null:bouquet);bouquetGrid.append(b)
 });
 channelMenu.scrollTop=0;bouquetBack.focus({preventScroll:true})
}
function makeChannelCard(channel,register=true){
 const b=el('button','channel-card');b.type='button';b.setAttribute('aria-pressed',String(channel.id===activeChannel.id));b.setAttribute('aria-label','Chaîne '+channelLabel(channel)+' — '+channel.title);
 const picture=channel.id==='general'?el('span','replay-card-art channel-main-art',''):channel.id==='religion'?el('span','replay-card-art channel-religion-art'):channel.family==='religion'?bouquetArt(channel,channel,0):categoryArt(channel.id);
 picture.setAttribute('aria-hidden','true');b.append(picture,el('span','channel-num',channelLabel(channel)),el('span','replay-card-name',channel.title));
 b.addEventListener('click',()=>{tuneChannel(channel);const station=world?.byId(channel.id);if(station&&!station.embed)window.open(station.url,'_blank','noopener,noreferrer')});if(register)channelButtons.set(channel.id,b);bindGuideCard(b,channel);return b
}
// Favoris: uniquement sur cet appareil, sans compte ni transmission réseau.
const favoriteKey='ystv-favorite-channels-v1';
let favoriteIds=new Set();
try{const saved=JSON.parse(localStorage.getItem(favoriteKey)||'[]');if(Array.isArray(saved))favoriteIds=new Set(saved.map(groups.canonical).filter(id=>channels.some(c=>c.id===id)))}catch{}
const favoriteEntry=el('button','channel-card ystv-favorites-entry');favoriteEntry.type='button';
const favoriteEntryTitle=el('span','','★  Mes favoris'),favoriteCount=el('span','ystv-favorite-count');favoriteEntry.append(favoriteEntryTitle,favoriteCount);
const quickActions=el('div','ystv-quick-actions');quickActions.append(favoriteEntry);channelGrid.append(quickActions);
// Entrée unique YSR : page audio de premier niveau, au lieu du lecteur vidéo.
const radioEntry=el('button','channel-card ystv-radio-entry');radioEntry.type='button';
radioEntry.setAttribute('aria-label','YSR — Music, Info et Coran');
const radioArt=el('span','ystv-radio-shortcut-art');radioArt.setAttribute('aria-hidden','true');const radioLabel=el('span','ystv-radio-shortcut-label');radioLabel.append(el('span','ystv-radio-shortcut-name','YSR'),el('span','ystv-radio-shortcut-sub','Music · Info · Coran'));radioEntry.append(radioArt,radioLabel);
// Ouvrir la radio dans le même écran, sans demander à un ancien APK d'autoriser une navigation externe.
let radioOverlay=null,radioFrame=null,radioBack=null,radioStatus=null,savedTVSrc=null,radioReadyTimer=0;
function radioFocus(){try{radioFrame?.focus({preventScroll:true});radioFrame?.contentWindow?.focus()}catch{}}
// Le lecteur interne reste vivant, y compris les files à durée encore inconnue.
function setRadioTVMute(muted){
 if(muted)live.dataset.ysRadioMuted='true';else delete live.dataset.ysRadioMuted;
 try{
  const w=live.contentWindow;
  if(typeof w?.YSTVAudio?.setRadioMuted==='function')w.YSTVAudio.setRadioMuted(muted);
  else if(w){w.postMessage({type:w.YSTVAudio?'ystv-replay-audio':'ystv-radio-audio',muted},location.origin)}
 }catch{}
}
live.addEventListener('load',()=>{if(radioOverlay&&savedTVSrc===null)setRadioTVMute(true)});
function closeRadioView(){
 if(!radioOverlay)return;
 clearTimeout(radioReadyTimer);
 radioOverlay.remove();radioOverlay=radioFrame=radioBack=radioStatus=null;
 if(savedTVSrc!==null){delete live.dataset.ysRadioMuted;live.src=savedTVSrc;savedTVSrc=null;}
 else setRadioTVMute(false);
 channelToggle.focus({preventScroll:true});
}
function openRadioView(event){
 if(radioOverlay){radioFocus();return}
 setChannelMenu(false,false);
 const url=new URL('radio/',location.href);
 url.searchParams.set('embedded','yst');
 if(smartTV||event?.detail===0||/\bAFT[A-Z0-9]*\b|\bwv\b|Android TV/i.test(navigator.userAgent||''))url.searchParams.set('tv','1');
 radioOverlay=el('section');radioOverlay.id='ystv-radio-view';radioOverlay.setAttribute('role','dialog');radioOverlay.setAttribute('aria-label','YSR — Radio');radioOverlay.setAttribute('aria-modal','true');
 radioOverlay.style.cssText='position:fixed;inset:0;z-index:2147483600;background:#071426;display:flex;flex-direction:column;overflow:hidden';
 radioStatus=el('div');radioStatus.style.cssText='display:flex;align-items:center;gap:12px;padding:8px 14px;background:#102234;color:#fff;font:600 16px system-ui';
 const wait=el('span','','Ouverture de YSR…');wait.setAttribute('role','status');radioStatus.append(wait);
 radioBack=el('button','','Retour à YST');radioBack.type='button';radioBack.style.cssText='margin-left:auto;min-height:44px;padding:8px 14px;color:#fff;background:#173846;border:1px solid #65e8ff;border-radius:8px;font:inherit';radioBack.addEventListener('click',closeRadioView);radioStatus.append(radioBack);
 radioFrame=el('iframe');radioFrame.title='YSR — La radio de Younivers';radioFrame.style.cssText='display:block;width:100%;height:100%;flex:1;min-height:0;border:0;background:#071426';radioFrame.setAttribute('allow','autoplay; fullscreen');radioFrame.setAttribute('tabindex','0');
 radioOverlay.append(radioStatus,radioFrame);
 // Garder le reportage et son horloge; couper uniquement le son.
 // Les lecteurs MONDE de diffuseurs tiers n'exposent pas de commande audio universelle:
 // pour eux uniquement, arrêter le lecteur externe et rejoindre leur direct au retour.
 const currentSrc=live.getAttribute('src')||live.src;
 if(/\/monde\.html$/.test(new URL(currentSrc,location.href).pathname)){
  savedTVSrc=currentSrc;live.src='about:blank';
 }else{savedTVSrc=null;setRadioTVMute(true);}
 const holder=document.fullscreenElement||document.webkitFullscreenElement||document.body;
 holder.append(radioOverlay);
 radioFrame.addEventListener('load',radioFocus,{once:true});radioFrame.src=url.href;
 radioBack.focus({preventScroll:true});
 radioReadyTimer=setTimeout(()=>{if(radioOverlay)wait.textContent='YSR charge encore. Vous pouvez revenir à YST.'},10000);
}
radioEntry.addEventListener('click',openRadioView);
// L'ancien APK appelle directement YSTVRemote au lieu d'émettre un keydown.
window.YSTVRadioRemote=cmd=>{
 if(!radioOverlay)return false;
 if(cmd==='back'&&(!radioStatus?.hidden||!radioFrame?.contentDocument)){closeRadioView();return true}
 if(!radioStatus?.hidden){if(cmd==='ok'&&document.activeElement===radioBack)closeRadioView();else radioFocus();return true}
 const key={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',ok:'Enter',back:'Escape',plus:'ChannelUp',minus:'ChannelDown',menu:'Guide',play:'Enter'}[cmd];
 if(!key)return true;
 try{const w=radioFrame.contentWindow,doc=radioFrame.contentDocument;doc.dispatchEvent(new w.KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))}catch{if(cmd==='back')closeRadioView()}
 return true;
};
window.YSTVChannelRemote=cmd=>{
 if(cmd==='ok'&&document.activeElement===radioEntry){openRadioView({detail:0});return true}
 if(!smartTV||cmd==='menu')return false;
 const key={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',ok:'Enter',back:'Escape',plus:'ChannelUp',minus:'ChannelDown',play:'MediaPlay'}[cmd];
 if(!key)return false;
 return !document.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
};
window.addEventListener('message',e=>{
 if(!radioFrame||e.origin!==location.origin||e.source!==radioFrame.contentWindow)return;
 if(e.data?.type==='ystv-radio-ready'){clearTimeout(radioReadyTimer);radioStatus.hidden=true;radioStatus.style.display='none';radioFocus();}
 if(e.data?.type==='ystv-radio-return')closeRadioView();
});
window.addEventListener('keydown',e=>{
 if(!radioOverlay)return;
 const key=normalRemoteKey(e),code=e.keyCode||e.which||0;
 if(['Escape','Back','Backspace','GoBack','BrowserBack'].includes(key)||[4,461,10009].includes(code)){e.preventDefault();e.stopImmediatePropagation();closeRadioView();return}
 if(document.activeElement===radioBack&&['Enter','Accept','Select'].includes(key))return;
 if(['Enter','Accept','Select','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ChannelUp','ChannelDown'].includes(key)){e.preventDefault();e.stopImmediatePropagation();radioFocus();}
},true);
const radioShortcutGrid=el('div','ystv-radio-shortcut-grid');radioShortcutGrid.append(radioEntry);quickActions.append(radioShortcutGrid);
const orderEntry=el('button','channel-card ystv-favorites-entry','Organiser ma grille');orderEntry.type='button';orderEntry.addEventListener('click',()=>location.assign(new URL('grille.html',location.href).href));quickActions.append(orderEntry);
const resetEntry=el('button','replay-action','↺ Réinitialiser');resetEntry.type='button';resetEntry.setAttribute('aria-label','Réinitialiser ma grille à l’ordre officiel');resetEntry.addEventListener('click',()=>{if(gridOrder?.reset()){renderChannelGrid();resetEntry.textContent='✓ Grille rétablie';setTimeout(()=>resetEntry.textContent='↺ Réinitialiser',2500)}else{resetEntry.textContent='Réinitialisation impossible'}});quickActions.append(resetEntry);
const favoritesPanel=el('section','ystv-favorites-panel');favoritesPanel.hidden=true;channelGrid.after(favoritesPanel);
const favoritesHeader=el('div','channel-head'),favoritesBack=el('button','replay-action','‹ Retour aux chaînes'),favoritesEdit=el('button','replay-action','Modifier mes favoris');
favoritesBack.type=favoritesEdit.type='button';favoritesHeader.append(favoritesBack,favoritesEdit);
const favoritesMessage=el('p','ystv-favorites-message'),favoritesGrid=el('div','channel-grid');favoritesPanel.append(favoritesHeader,favoritesMessage,favoritesGrid);
let editingFavorites=false;
function refreshFavoriteCount(){favoriteCount.textContent=favoriteIds.size+' / '+channels.length;favoriteEntry.setAttribute('aria-label','Mes favoris, '+favoriteIds.size+' chaînes sélectionnées')}
function saveFavorites(){try{localStorage.setItem(favoriteKey,JSON.stringify([...favoriteIds]))}catch{}refreshFavoriteCount()}
function showFavorites(edit=false,focus=true){
 closeGuide();editingFavorites=edit;channelGrid.hidden=true;bouquetMenu.hidden=true;favoritesPanel.hidden=false;channelHeading.textContent='Mes favoris';
 favoritesEdit.textContent=edit?'Terminer':'Modifier mes favoris';
 favoritesMessage.textContent=edit?'Sélectionnez ou désélectionnez librement vos chaînes avec OK.':'Retrouvez ici vos chaînes préférées.';
 favoritesGrid.replaceChildren();
 for(const channel of effectiveChannels){
  if(!edit&&!favoriteIds.has(channel.id))continue;
  if(!edit){favoritesGrid.append(makeChannelCard(channel,false));continue}
  const choice=el('button','ystv-favorite-choice');choice.type='button';
  const label=el('span','',channelLabel(channel)+' · '+channel.title),star=el('span','ystv-favorite-star');choice.append(label,star);
  function paint(){const selected=favoriteIds.has(channel.id);choice.setAttribute('aria-pressed',String(selected));choice.setAttribute('aria-label',(selected?'Retirer ':'Ajouter ')+channel.title+' des favoris');star.textContent=selected?'★':'☆';}
  paint();choice.addEventListener('click',()=>{if(favoriteIds.has(channel.id))favoriteIds.delete(channel.id);else favoriteIds.add(channel.id);saveFavorites();paint()});favoritesGrid.append(choice);
 }
 if(!edit&&!favoriteIds.size)favoritesMessage.textContent='Aucun favori pour le moment. Choisissez vos chaînes avec « Modifier mes favoris ».';
 favoritesPanel.scrollTop=0;channelMenu.scrollTop=0;if(focus){favoritesEdit.focus({preventScroll:true});favoritesEdit.scrollIntoView({block:'nearest',inline:'nearest'})}
}
favoriteEntry.addEventListener('click',()=>showFavorites());
favoritesBack.addEventListener('click',()=>{showChannelList();favoriteEntry.focus({preventScroll:true})});
favoritesEdit.addEventListener('click',()=>showFavorites(!editingFavorites));
refreshFavoriteCount();
const premiumStyle=el('style');premiumStyle.textContent=`
#channel-picker .ystv-premium-section{border:1px solid #b69149;border-radius:10px;padding:8px;margin:6px 0 12px;background:linear-gradient(145deg,#2c2118,#101723 70%);min-width:0}
#channel-picker .ystv-premium-section h3{display:block;color:#f6dfa3;font:800 clamp(13px,1.35vw,22px)/1.3 system-ui;margin:0 0 7px;letter-spacing:.025em}
#channel-picker .ystv-premium-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
#channel-picker .ystv-premium-card{border:1px solid #c9a35a;background:#131b2b;box-shadow:inset 0 0 0 1px #7f5d2555;text-align:left;min-width:0}
#channel-picker .ystv-premium-card .replay-card-art{position:relative;display:block;width:100%;aspect-ratio:2.55/1;filter:saturate(.85)}
#channel-picker .ystv-premium-card .replay-card-name{color:#fff3d3;font-weight:750;min-height:0;padding:5px 6px 2px}
#channel-picker .ystv-premium-status{display:block;color:#f4d18c;font:650 clamp(10px,1.05vw,16px)/1.2 system-ui;padding:0 6px 6px;white-space:nowrap}
#channel-picker .ystv-premium-card:focus-visible{outline:3px solid #65e8ff;outline-offset:2px}
.ystv-smart-tv #channel-picker .ystv-premium-section{padding:7px}
.ystv-smart-tv #channel-picker .ystv-premium-grid{display:flex;flex-direction:column;gap:6px}
.ystv-smart-tv #channel-picker .ystv-premium-card{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;min-height:clamp(54px,8vh,84px);height:auto;padding:5px 8px;isolation:isolate}
.ystv-smart-tv #channel-picker .ystv-premium-card .replay-card-art{position:absolute;inset:0 0 0 auto;width:55%;height:100%;aspect-ratio:auto;z-index:-1;opacity:.72}
.ystv-smart-tv #channel-picker .ystv-premium-card .replay-card-name{font-size:clamp(14px,1.45vw,26px);padding:0 0 3px}
.ystv-smart-tv #channel-picker .ystv-premium-status{padding:0;white-space:normal}
@media(max-width:349px){#channel-picker .ystv-premium-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;document.head.append(premiumStyle);
const premiumSection=el('section','channel-family ystv-premium-section');premiumSection.setAttribute('aria-label','Bouquet Premium');
const premiumTitle=el('h3','','Bouquet Premium'),premiumGrid=el('div','channel-grid ystv-premium-grid');premiumSection.append(premiumTitle,premiumGrid);
for(const c of premiumBouquet){
 const card=el('button','channel-card ystv-premium-card');card.type='button';card.dataset.premium=c.id;
 card.setAttribute('aria-label',c.title+' — à venir, accès non ouvert');
 const art=categoryArt(c.art);art.setAttribute('aria-hidden','true');
 card.append(art,el('span','replay-card-name',c.title),el('span','ystv-premium-status','🔒  À venir'));
 card.addEventListener('click',()=>openGuide(c,null,card,true));bindGuideCard(card,c);premiumGrid.append(card);
}
channelGrid.append(premiumSection);
const orderContent=el('div','ystv-order-content');channelGrid.append(orderContent);
const gridOrder=window.YSTVGridOrder,defaultOrder=channels.map(ch=>ch.id);let publicOrder=defaultOrder.slice(),effectiveChannels=channels.slice();
window.YSTVChannelNumber=id=>channels.find(c=>c.id===groups.canonical(id))?.number;
function renderChannelGrid(){
 const personal=gridOrder?.personal(defaultOrder),order=personal||publicOrder;
 const focused=document.activeElement,wasFocused=orderContent.contains(focused),focusId=wasFocused?focused?._guideSelection?.channel?.id:null;
 channelButtons.clear();orderContent.replaceChildren();
 const byId=new Map(channels.map(ch=>[ch.id,ch]));
 effectiveChannels=order.map(id=>byId.get(id)).filter(Boolean);effectiveChannels.forEach((ch,i)=>ch.number=i+1);
 channelNumber.textContent=channelLabel(activeChannel);channelToggle.setAttribute('aria-label','Changer de chaîne — actuellement '+channelLabel(activeChannel)+' '+activeChannel.title);
 if(gridOrder?.same(order,defaultOrder)??true){
  const firstGroup=el('div','channel-grid');firstGroup.append(makeChannelCard(channels[0]));orderContent.append(firstGroup);
  for(const family of families){
   const members=channels.filter(ch=>ch.family===family.id);if(!members.length)continue;
   const group=el('section','channel-family'),title=el('h3','',family.id==='religion'?'Religion':family.title),grid=el('div','channel-grid');
   for(const channel of members)grid.append(makeChannelCard(channel));
   if(family.id==='monde'){const credits=el('a','','Sources des logos');credits.href='world-logo-sources.html';credits.target='_blank';credits.rel='noopener';credits.style.cssText='font-size:11px;color:#d9c99c;margin-left:10px';title.append(credits)}group.append(title,grid);orderContent.append(group);
  }
 }else{
  const grid=el('div','channel-grid');for(const id of order){const ch=byId.get(id);if(ch)grid.append(makeChannelCard(ch));}orderContent.append(grid);
 }
 if(wasFocused)channelButtons.get(focusId||activeChannel.id)?.focus({preventScroll:true});
 if(!favoritesPanel.hidden)showFavorites(editingFavorites,false);
}
renderChannelGrid();
if(gridOrder)gridOrder.official(defaultOrder).then(result=>{if(result.ok){publicOrder=result.order;renderChannelGrid()}});
window.addEventListener('pageshow',()=>renderChannelGrid());
window.addEventListener('storage',e=>{if(e.key===gridOrder?.key)renderChannelGrid()});
function setChannelMenu(open,focus=false){
 if(!open)closeGuide();
 if(open){channelToast.hidden=true;showChannelList()}
 channelMenu.hidden=!open;zapControls.hidden=true;channelToggle.setAttribute('aria-expanded',String(open));revealChannelBadge();
 if(focus&&document.documentElement.dataset.ysUpdateActive!=='true'){if(open){const selected=channelButtons.get(activeChannel.id);selected?.focus({preventScroll:true});selected?.scrollIntoView({block:'nearest',inline:'nearest'});}else channelToggle.focus({preventScroll:true})}
}
/* Le canal guide utilise un lecteur de données sans lecture vidéo. */
const gamesRoot=el('section');gamesRoot.hidden=true;viewerFrame.append(gamesRoot);const gameUI=window.YSTVGames?.mount(gamesRoot);
const weekly=el('section');weekly.id='ystv-weekly-guide';weekly.hidden=true;weekly.setAttribute('aria-label','YS Télé 7 Jours');viewerFrame.append(weekly);
const weeklyStyle=el('style');weeklyStyle.textContent=`
#ystv-weekly-guide[hidden]{display:none!important}
#ystv-weekly-guide{position:absolute;inset:0;z-index:10;padding:60px 12px 16px;overflow:auto;background:linear-gradient(150deg,#371017,#071527 55%);color:#fff;font:clamp(14px,1.5vw,22px)/1.4 system-ui;overscroll-behavior:contain}
#ystv-weekly-guide h2{color:#f5d28a;margin:0 0 8px;font-size:clamp(21px,3vw,36px)}#ystv-weekly-guide h3{margin:8px 0;color:#ffe2a8}
#ystv-weekly-guide button{color:#fff;border:1px solid #d6b66e99;border-radius:7px;background:#172b3d;min-height:44px;padding:7px 10px;font:inherit;cursor:pointer}
#ystv-weekly-guide button[aria-pressed=true]{background:#854024;border-color:#ffe2a8}
#ystv-weekly-guide button:focus-visible{outline:3px solid #65e8ff}
#ystv-weekly-guide .weekly-days{display:flex;gap:6px;overflow-x:auto;padding:3px 0 8px}
#ystv-weekly-guide .weekly-days button{flex:0 0 auto}#ystv-weekly-guide .weekly-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #38516a}
#ystv-weekly-guide .weekly-row small{display:block;color:#b8d7e8;overflow-wrap:anywhere}
#ystv-weekly-guide .weekly-row button:first-child{text-align:left}
#ystv-weekly-guide .weekly-note{color:#c6dce9;font-size:.86em}
`;document.head.append(weeklyStyle);
let weeklyDay=0,weeklySelected=null,weeklyTimer=null,weeklyRun=0;
const dayFmt=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'short',day:'numeric',month:'short'});
const wh=el('h2','','YS Télé 7 Jours'),wd=el('div','weekly-days'),wb=el('div'),wn=el('p','weekly-note','Horaires prévisionnels · heure de Paris. Les chaînes Monde sont gérées par leurs diffuseurs.');weekly.append(wh,wd,wn,wb);
function drawWeekly(refresh=false){
 if(weekly.hidden)return;
 const api=(()=>{try{return live.contentWindow?.YSTVGuide}catch{return null}})();
 const run=++weeklyRun,scroll=weekly.scrollTop,focusIndex=[...weekly.querySelectorAll('button')].indexOf(document.activeElement);
 wd.replaceChildren();for(let i=0;i<7;i++){const btn=el('button','',i===0?'Aujourd’hui':dayFmt.format(new Date(Date.now()+i*86400000)));btn.type='button';btn.setAttribute('aria-pressed',String(i===weeklyDay));btn.onclick=()=>{weeklyDay=i;drawWeekly()};wd.append(btn)}
 wb.replaceChildren();
 const own=effectiveChannels.filter(c=>c.id!=='tele7jours'&&c.family!=='monde');
 const button=(label,action)=>{const b=el('button','',label);b.type='button';b.onclick=action;return b};
 const format=r=>(Number.isFinite(r.at)?gf.format(new Date(r.at))+' · ':'')+r.title;
 if(weeklySelected){
  const c=own.find(x=>x.id===weeklySelected);if(!c){weeklySelected=null;drawWeekly();return}
  wb.append(button('‹ Toutes les chaînes',()=>{weeklySelected=null;drawWeekly()}),el('h3','',channelLabel(c)+' · '+c.title),button('Regarder la chaîne',()=>tuneChannel(c)));
  let data;if(c.id==='jeux_interactifs')data={rows:[{label:'En continu',title:'Jeux interactifs et défis du jour'}],note:'Accessible à tout moment.'};else try{data=api?.week?.(c.id,weeklyDay,true)}catch{}
  for(const r of data?.rows||[]){const row=el('div','weekly-row');const col=el('div');col.append(el('strong','',format(r)),el('small','',r.label));row.append(col);wb.append(row)}
  wb.append(el('p','weekly-note',data?.note||'Chargement de la programmation…'));
 }else{
  const entries=own.map(c=>{const row=el('div','weekly-row'),detail=button(channelLabel(c)+' · '+c.title,()=>{weeklySelected=c.id;drawWeekly();weekly.scrollTop=0}),desc=el('small','','Chargement…');detail.append(desc);row.append(detail,button('Regarder',()=>tuneChannel(c)));wb.append(row);return {c,desc}});
  const batch=(start)=>{if(run!==weeklyRun||weekly.hidden)return;for(const {c,desc} of entries.slice(start,start+4)){let data;if(c.id==='jeux_interactifs')data={rows:[{label:'En continu',title:'Jeux interactifs et défis du jour'}]};else try{data=api?.week?.(c.id,weeklyDay,false)}catch{}desc.textContent=data?.rows?.length?data.rows.map(format).join('  ·  '):(data?.note||'Chargement de la programmation…')}if(start+4<entries.length)setTimeout(()=>batch(start+4),0)};
  batch(0);
 }
 if(refresh){weekly.scrollTop=scroll;if(focusIndex>=0)weekly.querySelectorAll('button')[focusIndex]?.focus({preventScroll:true})}else weekly.scrollTop=0;
}
live.addEventListener('load',()=>{if(!weekly.hidden){drawWeekly();setTimeout(()=>drawWeekly(true),3500);setTimeout(()=>drawWeekly(true),12000)}});
function tuneChannel(channel,bouquet=null,focus=true){
 if(!channel)return;
 if(channel.id==='publicite')bouquet=null;
 const station=world?.byId(channel.id)||(channel.id==='monde'?world?.byId(bouquet?.id)||world?.byId(world.defaultId):null);if(station)bouquet=null;
 const changed=channel.id!==activeChannel.id||bouquet?.id!==activeBouquet?.id;
 setChannelMenu(false,focus);
 activeChannel=channel;activeBouquet=bouquet;
 for(const [id,b] of channelButtons)b.setAttribute('aria-pressed',String(id===channel.id));
 const title=channel.title+(bouquet?' · '+bouquet.title:'');
 channelNumber.textContent=channelLabel(channel);channelName.textContent=['religion','monde','musique'].includes(channel.id)&&bouquet?bouquet.title:channel.title;
 channelToggle.setAttribute('aria-label','Changer de chaîne — actuellement '+channelLabel(channel)+' '+title);
 channelToggle.title='YST — Liste des chaînes';
 live.title='YST — '+channelLabel(channel)+' '+title;
 const isGames=channel.id==='jeux_interactifs';if(isGames&&changed)gameUI?.open();else if(!isGames&&!gamesRoot.hidden)gameUI?.close();
 weekly.hidden=channel.id!=='tele7jours';live.style.visibility=weekly.hidden&&!isGames?'':'hidden';if(weekly.hidden){clearInterval(weeklyTimer);weeklyTimer=null;weeklyRun++;}else if(changed){weeklyDay=0;weeklySelected=null;drawWeekly();clearInterval(weeklyTimer);weeklyTimer=setInterval(()=>drawWeekly(true),60000);}
 if(changed&&isGames){live.src='about:blank';}else if(changed){
  const url=new URL(station?'monde.html':'embed.html',location.href);url.searchParams.set('v',station?'1':'70');if(channel.id==='tele7jours')url.searchParams.set('guide','1');if(station){url.searchParams.set('station',station.id)}else if(channel.id!=='general'&&channel.id!=='tele7jours'){url.searchParams.set('channel',['religion','religion_coran','musique'].includes(channel.id)?(bouquet?.id||channel.id):channel.id);if(bouquet&&!['religion','religion_coran','musique'].includes(channel.id))url.searchParams.set('bouquet',bouquet.id);}
  if(channel.id!=='general'&&channel.id!=='tele7jours'&&!station)url.searchParams.set('label',channel.title);live.src=url.href;
 }
 clearTimeout(channelTimer);channelToast.textContent=channelLabel(channel)+' · '+title;channelToast.hidden=false;channelTimer=setTimeout(()=>{channelToast.hidden=true},3500);
}
function zap(step,focus=true){const i=effectiveChannels.indexOf(activeChannel);tuneChannel(effectiveChannels[(i+step+effectiveChannels.length)%effectiveChannels.length],null,focus);}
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
 .ystv-smart-tv #channel-picker .channel-card{display:flex;flex:none;align-items:center;min-height:clamp(44px,7.5vh,80px);height:clamp(44px,7.5vh,80px);padding:0 7px;isolation:isolate;border:1px solid #9a8159;border-radius:8px;background:#07101c;overflow:hidden}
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
 const help=el('div','tv-help','↑ ↓ Naviguer · → Guide · OK Choisir');const help2=el('div','','← / Retour Fermer · P+ / P− Zapper · 0 YSR');help.append(help2);channelMenu.append(help);
 const hint=el('div','tv-remote-hint','OK / ← Chaînes · → Guide · ↑ ↓ ou P+ / P− Zapper');hint.hidden=true;channelMenu.before(hint);
 live.tabIndex=-1;
 let idleTimer,infoTimer,digits='',digitTimer;
 const menuOpen=()=>!channelMenu.hidden;
 const visibleOptions=()=>!favoritesPanel.hidden?[favoritesBack,favoritesEdit,...favoritesGrid.querySelectorAll('button')]:!bouquetMenu.hidden?[bouquetBack,bouquetAll,...bouquetGrid.querySelectorAll('button')].filter(b=>!b.hidden):[...channelGrid.querySelectorAll('button')];
 function retainFocus(){if(root.dataset.ysUpdateActive!=='true'&&!radioOverlay&&!menuOpen()&&guide.hidden&&weekly.hidden&&gamesRoot.hidden)channelToggle.focus({preventScroll:true});}
 function syncMenu(){root.classList.toggle('ystv-tv-menu',menuOpen());}
 function showInfo(message){
  if(!message){hint.hidden=true;return;}
  root.classList.add('ystv-tv-info');hint.textContent=message;hint.hidden=false;
  clearTimeout(infoTimer);infoTimer=setTimeout(()=>{root.classList.remove('ystv-tv-info');hint.hidden=true},5500);
 }
 function resetIdle(){clearTimeout(idleTimer);syncMenu();if(menuOpen())idleTimer=setTimeout(()=>{if(root.dataset.ysUpdateActive==='true'){resetIdle();return}setChannelMenu(false,true);syncMenu();retainFocus()},guide.hidden?15000:60000);}
 function chooseOption(delta){const list=visibleOptions();if(!list.length)return;let idx=list.indexOf(document.activeElement);idx=idx<0?(delta<0?list.length-1:0):(idx+delta+list.length)%list.length;const next=list[idx];next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});}
 function back(){if(!guide.hidden){closeGuide(true);resetIdle();return}if(menuOpen()&&!favoritesPanel.hidden){if(editingFavorites)showFavorites(false);else{showChannelList();favoriteEntry.focus({preventScroll:true})}resetIdle()}else if(menuOpen()&&!bouquetMenu.hidden){goBackBouquet();resetIdle()}else if(menuOpen()){setChannelMenu(false,true);resetIdle()}else showInfo();}
 live.addEventListener('load',retainFocus);
 new MutationObserver(resetIdle).observe(channelMenu,{attributes:true,attributeFilter:['hidden']});
 channelMenu.addEventListener('focusin',resetIdle);channelMenu.addEventListener('click',resetIdle);
 function jumpNumber(){const n=Number(digits);digits='';clearTimeout(digitTimer);if(n===0){openRadioView({detail:0});return}const ch=channels.find(c=>c.number===n);if(ch){tuneChannel(ch);resetIdle();showInfo()}else showInfo('Chaîne non disponible');}
 document.addEventListener('keydown',e=>{
  if(radioOverlay)return;
  let key=normalRemoteKey(e);const code=e.keyCode||e.which||0;
  if(code===10009||code===461||code===4)key='Back';
  if(code===427||code===92)key='ChannelUp';if(code===428||code===93)key='ChannelDown';
  if(code>=48&&code<=57&&!/^\d$/.test(key))key=String(code-48);
  const number=/^\d$/.test(key),known=number||['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Accept','Select','Escape','Back','Backspace','GoBack','BrowserBack','ChannelUp','ChannelDown','PageUp','PageDown','MediaPlayPause','MediaPlay','ContextMenu','Tab','+','-','Guide','Favorites'].includes(key);
  if(!known)return;
  if(!gamesRoot.hidden&&!menuOpen()&&guide.hidden){if(['Escape','Back','Backspace','GoBack','BrowserBack','ContextMenu'].includes(key)){e.preventDefault();e.stopImmediatePropagation();setChannelMenu(true,true);return}if(gameUI?.remote(key,e)){e.preventDefault();e.stopImmediatePropagation();return}}
  if(!weekly.hidden&&!menuOpen()&&guide.hidden&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab','Enter','Accept','Select','Escape','Back','Backspace','GoBack','BrowserBack'].includes(key)){if(['Escape','Back','Backspace','GoBack','BrowserBack'].includes(key)){e.preventDefault();setChannelMenu(true,true);return}const options=[...weekly.querySelectorAll('button'),channelToggle];if(['Enter','Accept','Select'].includes(key)){e.preventDefault();(options.includes(document.activeElement)?document.activeElement:options[0])?.click();return}e.preventDefault();const step=['ArrowLeft','ArrowUp'].includes(key)||key==='Tab'&&e.shiftKey?-1:1;const next=options[(options.indexOf(document.activeElement)+step+options.length)%options.length];next?.focus({preventScroll:true});next?.scrollIntoView({block:'nearest'});return}
  try{live.contentWindow?.YSTVAudio?.resume()}catch{}
  if(!menuOpen()&&guide.hidden&&['Escape','Back','Backspace','GoBack','BrowserBack','-'].includes(key))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(key==='Guide'){if(!guide.hidden)closeGuide(true);else if(!guideFromFocus())guideForCurrent();resetIdle();return}
  if(key==='Favorites'){if(!guide.hidden)closeGuide();if(!menuOpen())setChannelMenu(true,false);showFavorites();resetIdle();return}
  if(['ChannelUp','PageUp','ChannelDown','PageDown'].includes(key)){zap(['ChannelUp','PageUp'].includes(key)?1:-1);resetIdle();showInfo();return}
  if(navigateGuide(key,e)){resetIdle();return}
  if(!guide.hidden)return;
  if(number){digits=(digits+key).slice(0,String(channels.length).length);clearTimeout(digitTimer);showInfo('Chaîne '+digits);if(digits.length===String(channels.length).length||!channels.some(ch=>String(ch.number).startsWith(digits)&&String(ch.number).length>digits.length))jumpNumber();else digitTimer=setTimeout(jumpNumber,1200);return}
  if(['Escape','Back','Backspace','GoBack','BrowserBack'].includes(key)){digits='';clearTimeout(digitTimer);back();return;}
  if(['MediaPlayPause','MediaPlay'].includes(key))return;
  if(menuOpen()){
   resetIdle();
   if(!guide.hidden){if(key==='ArrowLeft'){closeGuide(true);resetIdle();return}if(['Enter','Accept','Select'].includes(key)){if(document.activeElement===gc)closeGuide(true);else tuneGuide();resetIdle();return}if(key==='ArrowUp'||key==='ArrowDown'){guide.scrollBy({top:key==='ArrowUp'?-120:120,behavior:'auto'});return}return}
    if(key==='ArrowUp'||key==='ArrowDown'||key==='Tab'){chooseOption(key==='ArrowUp'||key==='Tab'&&e.shiftKey?-1:1);return}
   if(key==='ArrowLeft'||key==='-'){back();return}
   if(key==='ArrowRight'||key==='+'){if(!guideFromFocus()&&key==='+')guideForCurrent();resetIdle();return}
   if(['Enter','Accept','Select'].includes(key)){const list=visibleOptions();const selected=list.includes(document.activeElement)?document.activeElement:list[0];selected?.click();resetIdle();showInfo();return}
  }else{
   if(key==='ArrowUp'||key==='ArrowDown'){zap(key==='ArrowUp'?1:-1);resetIdle();showInfo();return}
   if(key==='ArrowRight'||key==='+'){guideForCurrent();resetIdle();return}
   if(['ArrowLeft','Enter','Accept','Select','ContextMenu','Tab'].includes(key)){setChannelMenu(true,true);resetIdle();return}
  }
 },true);
 // Ne pas laisser un iframe YouTube capturer les flèches de la télécommande.
 window.addEventListener('focus',retainFocus);
 channelToggle.addEventListener('focus',()=>{if(!menuOpen())root.classList.remove('ystv-tv-menu')});
 setChannelMenu(false,false);retainFocus();syncMenu();
}
document.addEventListener('keydown',e=>{
 if(smartTV||radioOverlay)return;
 const key=normalRemoteKey(e),stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
 if(!gamesRoot.hidden&&channelMenu.hidden&&guide.hidden){if(key==='Escape'){setChannelMenu(true,true);stop();return}if(gamesRoot.contains(document.activeElement)&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)&&gameUI?.remote(key,e)){stop();return}}
 if(navigateGuide(key,e)){stop();return}
 if(!guide.hidden)return;
 if((key==='ArrowRight'||key==='+')&&(!channelMenu.hidden||document.activeElement===channelToggle)){if(guideFromFocus()||channelMenu.hidden){if(guide.hidden)guideForCurrent();stop();return}}
 if(!channelMenu.hidden&&['ArrowUp','ArrowDown'].includes(key)){
  const list=!favoritesPanel.hidden?[favoritesBack,favoritesEdit,...favoritesGrid.querySelectorAll('button')]:!bouquetMenu.hidden?[bouquetBack,bouquetAll,...bouquetGrid.querySelectorAll('button')].filter(b=>!b.hidden):[...channelGrid.querySelectorAll('button')];
  if(list.includes(document.activeElement)){const next=list[(list.indexOf(document.activeElement)+(key==='ArrowUp'?-1:1)+list.length)%list.length];next?.focus({preventScroll:true});next?.scrollIntoView({block:'nearest',inline:'nearest'});stop();return}
 }
 if(['Escape','ArrowLeft','-'].includes(key)&&!channelMenu.hidden){stop();if(!favoritesPanel.hidden){if(editingFavorites)showFavorites(false);else{showChannelList();favoriteEntry.focus()}}else if(!bouquetMenu.hidden)goBackBouquet();else setChannelMenu(false,true)}
},true);
const favoritesCSS=el('style');favoritesCSS.textContent=`
.ystv-favorites-entry{display:flex;align-items:center;justify-content:space-between;margin:0 0 12px;padding:12px 15px;min-height:44px;background:linear-gradient(115deg,#183349,#101b2c);border-color:#d6b66e;color:#ffe0a2;font:750 clamp(15px,1.5vw,25px)/1.2 system-ui}
.ystv-favorite-count{font-size:.8em;color:#e3edf6}
.ystv-favorites-panel{overflow:auto;min-height:0}
.ystv-favorites-message{color:#dbe8f5;font:500 clamp(13px,1.35vw,22px)/1.3 system-ui;margin:0 0 12px}
.ystv-favorite-choice{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:48px;padding:9px 12px;border:1px solid #456682;border-radius:8px;background:#0d2135;color:#fff;text-align:left;font:600 clamp(14px,1.45vw,24px)/1.25 system-ui}
.ystv-favorite-choice[aria-pressed=true]{border-color:#e5bc64;background:#193541;color:#fff}
.ystv-favorite-star{font-size:1.55em;color:#f5cc77}
.ystv-favorite-choice:focus,.ystv-favorites-entry:focus{outline:3px solid #28ebff;outline-offset:1px}
.ystv-smart-tv .ystv-favorites-panel{flex:1;overflow:auto;padding:5px;scrollbar-width:none}
.ystv-smart-tv .ystv-favorites-panel .channel-head{display:flex;flex-direction:column;align-items:stretch}
.ystv-smart-tv .ystv-favorites-panel .replay-action{min-height:44px;font-size:clamp(15px,1.35vw,25px)}
`;document.head.append(favoritesCSS);
channelToggle.setAttribute('aria-label','Changer de chaîne — actuellement '+channelLabel(activeChannel)+' '+activeChannel.title);channelToggle.title='YST — Liste des chaînes';
ysService?.start(new URLSearchParams(location.search).get('app')==='yst_android'?'yst_android':'yst_web',()=>activeChannel.id,()=>!document.hidden);
{const id=window.YSTVMusicGenres.tvRoute(groups.canonical(new URLSearchParams(location.search).get('channel')));const c=channels.find(c=>c.id===id);if(c&&c.id!=='general')tuneChannel(c,null,false)}
})();