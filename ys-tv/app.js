/* YST — diffusion en boucle, pilotée par la régie propriétaire. */
const YSTV_HOST='https://bible-officielle-you-space.neighborlygem16.chatgpt.site';
const playerBox=document.getElementById('live-player');
const nextProgram=document.getElementById('next-program');
const schedule=document.getElementById('schedule');
const note=playerBox?.parentElement.querySelector('.hint');
const badge=document.querySelector('#direct .section-header .tag');
const labels={"film":"Film","serie":"Série","telefilm":"Téléfilm","shortcom":"Format court de fiction (shortcom)","documentaires":"Documentaire","animation":"Animation","spectacles":"Spectacle / captation","evenements":"Événement spécial","archives":"Archives","info":"JT / Information","flash_info":"Flash info","edition_speciale":"Édition spéciale","reportage":"Reportage","live":"Live / Direct","magazines":"Magazine","jeux":"Jeu télévisé","divertissement":"Divertissement et variétés","telerealite":"Téléréalité","musique":"Musique","sports":"Sport","meteo":"Météo","service":"Émission de service","cuisine":"Cuisine","bricolage":"Bricolage","mecanique":"Mécanique","formats_courts":"Programme court","sciences":"Sciences","jeunesse":"Jeunesse","weekend":"Programme du week-end","soutien_scolaire":"Soutien scolaire","infotainment":"Info-divertissement","docufiction":"Docufiction","publicite":"Publicité","autre":"Autre"};
const religion=window.YSTVReligion,groups=window.YSTVGroups;
const MUSIC_ORIENT='musique_orient',MUSIC_INTL='musique_international',MUSIC_RAP='musique_rap_rnb',MUSIC_POP='musique_pop_kpop',MUSIC_ORIGINAL='musique_original',musicCategories=window.YSTVMusicGenres.categories,isMusic=i=>musicCategories.includes(i?.category);
labels.musique='YS Music Généraliste';labels[MUSIC_INTL]='YS Music International (catalogue historique)';labels["musique_orient"]="YS Music Oriental";labels["musique_rap_rnb"]="YS Music Rap & RnB";labels["musique_pop_kpop"]="YS Music Pop & K-Pop";labels["musique_original"]="YS Music Original";
Object.assign(labels,{"musique_generations":"YS Music Générations","musique_world":"YS Music World","musique_electro":"YS Music Electro","musique_rock":"YS Music Rock","musique_jazz_classique":"YS Music Jazz & Classique","science_fiction":"Science-Fiction","histoire_civilisations":"Histoire & Civilisations","mediterranee":"Méditerranée","technologie_ia":"Technologie & IA","metiers_entreprises":"Métiers & Entreprises","nature_animaux":"Nature & Animaux","voyages":"Voyages","culture_arts":"Culture & Arts","espace_astronomie":"Espace & Astronomie","environnement":"Environnement"});
for(const g of window.YSTVMusicGenres.extras)labels[g.category]='YS Music · '+g.name;
Object.assign(labels,groups.mergedTitles);
const PAID_AD='publicite_revenus';labels[PAID_AD]='Publicité';const isAdvertising=i=>['publicite',PAID_AD].includes(i?.category);
for(const bouquet of religion.buckets)labels[bouquet.id]=bouquet.title;
labels.religion=religion.title;
for(const ch of religion.thematicChannels||[])labels[ch.id]=ch.title;
for(const group of groups.groups)labels[group.id]=group.title;
// Chaque chaîne thématique utilise exclusivement les programmes publiés de sa catégorie ou de son bouquet.
const channelParams=new URLSearchParams(location.search);
const guideOnly=channelParams.get('guide')==='1';
const rawChannel=window.YSTVMusicGenres.tvRoute(groups.canonical(channelParams.get('channel')));
const parentChannel=rawChannel===MUSIC_INTL?'musique':rawChannel==='autre'?null:rawChannel;
const requestedBouquet=channelParams.get('bouquet');
// Le choix explicite d’une sous-rubrique ne doit pas être redirigé vers sa chaîne fusionnée.
const requestedChannel=groups.canonical(parentChannel===PAID_AD||parentChannel==='publicite'?'publicite':(groups.byId(parentChannel)?.categories.includes(requestedBouquet)||parentChannel==='musique'&&!window.YSTVMusicGenres.consolidated&&musicCategories.includes(requestedBouquet))?requestedBouquet:parentChannel);
if(/^custom_[a-z0-9]{12}$/.test(requestedChannel||''))labels[requestedChannel]='Nouvelle antenne';
const publicLabel=channelParams.get('label');if(publicLabel&&publicLabel.length<=75&&!(window.YSTVMusicGenres.consolidated&&requestedChannel==='musique')&&(!groups.mergedTitles[requestedChannel]||channelParams.get('channel')===requestedChannel)&&Object.prototype.hasOwnProperty.call(labels,requestedChannel))labels[requestedChannel]=publicLabel;
const channelCategory=Object.prototype.hasOwnProperty.call(labels,requestedChannel)?requestedChannel:null;
const channelTitle=channelCategory?'YST · '+labels[channelCategory]:'YS1';
// Horloge de diffusion commune : Date HTTPS du serveur, corrigée du délai réseau.
let broadcastOffset=0;
function broadcastNow(){return Date.now()+broadcastOffset}
async function syncBroadcastClock(){
 try{
  const sent=Date.now(),r=await fetch('clock.json?t='+sent,{cache:'no-store'}),received=Date.now();
  const server=Date.parse(r.headers.get('date')||''),age=Number(r.headers.get('age')||0);
  if(r.ok&&Number.isFinite(server)&&age>=0&&age<=2&&received-sent<3000){
   broadcastOffset=Math.round(server+500+age*1000-(sent+received)/2);
  }
 }catch{}
}
let radioMuted=false;
try{radioMuted=window.frameElement?.dataset.ysRadioMuted==='true'}catch{}
let replayMuted=false,newYearMuted=false,festiveMuted=false,audioBlocked=false,playBlocked=false,lastAudioGesture=0;const effectiveMute=()=>replayMuted||radioMuted||newYearMuted||festiveMuted;const actualMute=()=>effectiveMute()||audioBlocked;
let youtubeSession=null,directOverlayTimer=null,startupWatchdog=null;
function clearStartupWatchdog(){clearTimeout(startupWatchdog);startupWatchdog=null;}
function armStartupWatchdog(token){clearStartupWatchdog();startupWatchdog=setTimeout(()=>{if(token===serial)failure(token)},30000);}
let playlist=[],activeId=null,media=null,yt=null,serial=0,ytReady=null,hasLoaded=false,failures=0,timer=null,lastProgramme=null,lastAd=null,activeCategory=null;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
const visibilityStyle=el("style");visibilityStyle.textContent="[hidden]{display:none!important}";document.head.append(visibilityStyle);
function status(text){if(note)note.textContent=text}
// Sous-titres désactivés pour la diffusion linéaire hors dessins animés islamiques étrangers.
// Ne pas toucher aux bandeaux, aux textes incrustés ni aux chaînes et radios du Coran.
function islamicMangaCaptions(item){
 if(item?.category!=='religion_mangas')return false;
 const language=String(item.language||item.audioLanguage||'').trim().toLowerCase();
 return !/^fr(?:[-_]|$)/.test(language)&&!(/madrass/i.test(String(item.sourceName||''))&&!language);
}
function youtubeCaptionPreferences(item){
 // Paramètres officiels YouTube : sous-titres français à l’ouverture si une piste existe.
 // Le menu d’origine permet de choisir l’arabe ou la traduction automatique si proposée.
 // Aucun contournement de restrictions et aucune promesse de piste inexistante.
 return islamicMangaCaptions(item)?{controls:1,cc_load_policy:1,cc_lang_pref:'fr',hl:'fr'}:{controls:0,cc_load_policy:0};
}
const captionBusy=new WeakSet();
function disableYoutubeCaptions(player){if(!player||captionBusy.has(player))return;try{const modules=player.getOptions?.()||[];if(modules.includes('captions')){captionBusy.add(player);try{player.setOption?.('captions','track',{})}catch{}try{player.unloadModule?.('captions')}catch{}}}catch{}}
function disableVideoCaptions(video){for(const track of Array.from(video.textTracks||[]))if(['subtitles','captions'].includes(track.kind)&&track.mode!=='disabled')track.mode='disabled'}

// Son demandé au démarrage. Sur un navigateur qui impose le mode muet,
// un seul repli est autorisé par tentative, puis seul un geste réel réessaie.
function applyAudio(){
 const muted=actualMute();
 if(media&&media.muted!==muted)media.muted=muted;
 if(yt)try{if(muted&&!yt.isMuted())yt.mute();else if(!muted&&yt.isMuted())yt.unMute()}catch{}
}
function playNative(video,token,allowMutedFallback=true){
 playBlocked=false;
 video.play().catch(err=>{
  if(token!==serial||media!==video)return;
  if(err?.name==='NotAllowedError'&&allowMutedFallback&&!actualMute()){
   audioBlocked=true;applyAudio();playNative(video,token,false);
  }else playBlocked=true;
 });
}
function resumeAudio(){
 if(!audioBlocked&&!playBlocked)return false;
 const now=Date.now();if(now-lastAudioGesture<1000)return false;lastAudioGesture=now;
 const needsPlay=playBlocked;playBlocked=false;
 if(!effectiveMute())audioBlocked=false;
 if(youtubeSession)youtubeSession.mutedFallback=false;
 applyAudio();
 if(needsPlay&&media&&media.paused)playNative(media,serial);
 else if(needsPlay&&yt)try{const state=yt.getPlayerState();if([-1,2,5].includes(state))yt.playVideo()}catch{playBlocked=true}
 return true;
}
function audioPlaying(token){if(token===serial){clearStartupWatchdog();playBlocked=false;}}
// Laisser le lecteur et le navigateur conserver leur état audio après le démarrage.
function setRadioMuted(muted){
 const wasMuted=radioMuted;radioMuted=!!muted;applyAudio();
 if(wasMuted&&!radioMuted&&!replayMuted&&!guideOnly){
  // Ne pas reconstruire le lecteur. Si le système audio l'a suspendu,
  // reprendre la lecture existante, jamais la recréer à zéro.
  clockTick();alignMedia();
  if(audioBlocked||playBlocked)resumeAudio();
  else if(media?.paused&&!media.ended)playNative(media,serial);
  else if(yt)try{if(yt.getPlayerState()===2)yt.playVideo()}catch{}
 }
}
window.YSTVAudio={resume:resumeAudio,setRadioMuted,setNewYearMuted(value){newYearMuted=!!value;applyAudio();},setFestiveMuted(value){festiveMuted=!!value;applyAudio();}};
playerBox?.addEventListener('click',e=>{if(e.isTrusted)resumeAudio()});
document.addEventListener('keydown',e=>{if(e.isTrusted&&!e.repeat)resumeAudio()},true);
// Relayer l'activité de l'iframe sans intercepter les contrôles du lecteur externe.
let lastViewerActivity=0;
function notifyViewerActivity(){
 if(window.parent===window||Date.now()-lastViewerActivity<200)return;
 lastViewerActivity=Date.now();window.parent.postMessage({type:'ystv-viewer-activity'},location.origin);
}
for(const type of ['pointerdown','touchstart','pointermove','keydown','wheel','volumechange'])
 document.addEventListener(type,notifyViewerActivity,{capture:true,passive:true});
window.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement?.tagName==='IFRAME')notifyViewerActivity()},0));
let previousYoutubeVolume=null;
setInterval(()=>{if(!yt){previousYoutubeVolume=null;return}try{const current=yt.getVolume()+':'+yt.isMuted();if(previousYoutubeVolume!==null&&current!==previousYoutubeVolume)notifyViewerActivity();previousYoutubeVolume=current}catch{}},500);
function stop(){clearStartupWatchdog();clearInterval(directOverlayTimer);directOverlayTimer=null;if(youtubeSession)clearTimeout(youtubeSession.metadataTimer);youtubeSession=null;hideRating();clearTimeout(timer);timer=null;if(media){media.onended=null;media.onerror=null;media.pause();media.removeAttribute('src');media.load();media=null}if(yt){try{yt.destroy()}catch{}yt=null}}
function standby(msg){serial++;stop();activeId=null;activeCategory=null;if(playerBox){playerBox.classList.add('landscape-standby');const box=el('div','standby');box.setAttribute('role','status');box.append(el('p','','En maintenance. Veuillez nous excuser, nous revenons dans quelques instants.'));playerBox.replaceChildren(box)}playBlocked=false;status(msg);if(nextProgram)nextProgram.textContent='Programme à venir';if(badge)badge.textContent='Hors antenne';hideBroadcastNotices()}
function renderSchedule(){if(!schedule)return;schedule.replaceChildren();if(!playlist.length){schedule.append(el('p','muted','Aucune émission à l’antenne.'));return}let programmes=playlist.filter(i=>channelCategory==='publicite'?isAdvertising(i)&&publicSafe(i):channelCategory?groups.accepts(channelCategory,i.category,i):i.category!==PAID_AD);if(channelCategory&&musicCategories.includes(channelCategory)&&window.YSTVMusicRotation){programmes=window.YSTVMusicRotation.daily(programmes.filter(i=>publicSafe(i)&&durationOf(i)>0),window.YSTVMusicRotation.periodNumber(window.YSTVMusicRotation.dayNumber(broadcastNow())),channelCategory);schedule.append(el('p','muted',programmes.length+' titres distincts · cycle de 3 jours · objectif 50'));}for(const item of programmes){const row=el('p','');row.append(el('strong','',labels[item.category]||'Programme'),document.createTextNode(' — '+item.title));schedule.append(row)}}
// Spots vidéo publiés dans le dépôt GitHub : chemin local strict, sans source extérieure.
const localAdPath=/^ads\/[a-z0-9][a-z0-9-]*\.mp4$/;
function parseLocalAd(i){
 if(!i||typeof i.id!=='string'||typeof i.title!=='string'||!isAdvertising(i)||i.source!=='mp4'||i.published!==true||typeof i.path!=='string'||!localAdPath.test(i.path)||!Number.isFinite(i.durationSeconds)||i.durationSeconds<=0||i.durationSeconds>60)return null;
 return {...i,url:new URL(i.path,location.href).href};
}
function validLocalAd(i){const parsed=parseLocalAd(i);return !!parsed&&parsed.url===i.url}
// Clips musicaux fournis par le propriétaire et publiés dans le dépôt GitHub.
const localMusicPath=/^music\/[a-z0-9][a-z0-9-]*\.mp4$/;const localAudioPath=/^(?:music|radio)\/[a-z0-9][a-z0-9-]*\.(mp3|m4a|aac|ogg|opus|wav)$/;
function parseLocalMusic(i){
 if(!i||typeof i.id!=='string'||typeof i.title!=='string'||!musicCategories.includes(i.category)||i.published!==true||typeof i.path!=='string'||!(i.source==='mp4'&&localMusicPath.test(i.path)||i.source==='audio'&&localAudioPath.test(i.path))||!(i.ownerOriginal===true||i.distributionAuthorized===true)||!Number.isFinite(i.durationSeconds)||i.durationSeconds<=0||i.durationSeconds>86400)return null;
 return {...i,url:new URL(i.path,location.href).href};
}
function validLocalMusic(i){const parsed=parseLocalMusic(i);return !!parsed&&parsed.url===i.url}
function valid(i){if(!i||typeof i.id!=='string'||typeof i.title!=='string')return false;if(i.category===PAID_AD&&(!['mp4','banner'].includes(i.source)||i.provisional))return false;if(i.source==='youtube')return /^[A-Za-z0-9_-]{11}$/.test(i.youtubeId||'');if(i.source==='quran-page')return i.category==='religion_coran_images'&&Number.isInteger(i.religionOrder)&&i.religionOrder>=1&&i.religionOrder<=604&&i.url===religion.quranPageBase+i.religionOrder+'.png'&&i.duration===120;if(i.source==='banner'){try{const u=new URL(i.url);return (isAdvertising(i)||religion.isImageSource(i.category))&&u.origin===YSTV_HOST&&/^\/api\/ystv\/banner\/[a-f0-9-]{36}$/.test(u.pathname)&&Number.isInteger(i.duration)&&i.duration>=3&&i.duration<=30}catch{return false}}if(i.source==='audio')return validLocalMusic(i)||!!window.YSTVOpenMedia?.parse(i);if(i.source==='mp4'){if(validLocalAd(i)||validLocalMusic(i))return true;try{const u=new URL(i.url);return u.origin===YSTV_HOST&&/^\/api\/ystv\/media\/[a-f0-9-]{36}\.mp4$/.test(u.pathname)}catch{}}return false}
function programmes(){return playlist.filter(i=>!isAdvertising(i))}

// Quatre campagnes prioritaires : utiliser les spots publiés d'abord,
// sinon un cartouche d'antenne sobre, sans inventer de coordonnées ni de prestations.
const preferredCampaigns=[
 {id:'ys-tv',title:'YST',copy:'La télévision de younivers',detail:'Retrouvez toutes vos chaînes',match:/\b(?:ys\s*tv|yst)\b/},
 {id:'you-space',title:'YOU Space',copy:'Le film et la série',detail:'Découvrez l’univers YOU Space',match:/\byou\s*space\b/},
 {id:'htm',title:'HTM Services',copy:'',detail:'',match:/\bhtm\b/},
 {id:'you-tex',title:'You&Tex',copy:'',detail:'',match:/\byou\s*(?:and\s*)?tex(?:t)?\b/}
];
function usableAd(i){return i.category==='publicite'&&publicSafe(i)&&['mp4','youtube','banner','regie-image','ystv-promo'].includes(i.source)&&durationOf(i)>0&&durationOf(i)<=60}
function normalizeAdTitle(title){return String(title||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function priorityAds(all,seed=0,includeOther=true){
 const available=ordered(all.filter(usableAd),seed),selected=new Set();
 const priority=preferredCampaigns.map(c=>{
  const matching=available.find(i=>!selected.has(i.id)&&i.campaign===c.id)||available.find(i=>!selected.has(i.id)&&!i.campaign&&c.match.test(normalizeAdTitle(i.title)));
  if(matching){selected.add(matching.id);return matching}
  return {id:'ystv-promo-'+c.id,category:'publicite',title:c.title,copy:c.copy,detail:c.detail,campaign:c.id,source:'ystv-promo',durationSeconds:8,ageRating:'TP'};
 });
 const other=available.filter(i=>!selected.has(i.id)&&!preferredCampaigns.some(c=>c.match.test(normalizeAdTitle(i.title))));
 if(includeOther&&other.length){priority.push(other[0]);selected.add(other[0].id);}
 // Les autopromotions validées restent disponibles dans les intercalaires,
 // même si plusieurs spots relèvent de la même campagne YST.
 if(includeOther)for(const item of available){
  if(item.includeInBreaks===true&&!selected.has(item.id)){priority.push(item);selected.add(item.id);}
 }
 return priority;
}
// Cartouches publicitaires du bouquet, numérotation officielle du sélecteur au 27/12.
const channelPromotions=[{"id":"general","title":"YS1","number":1,"path":"promos/01-general.webp"},{"id":"film","title":"Film","number":2,"path":"promos/02-film.webp"},{"id":"serie","title":"Série","number":3,"path":"promos/03-serie.webp"},{"id":"telefilm","title":"Téléfilm","number":4,"path":"promos/04-telefilm.webp"},{"id":"shortcom","title":"Format court de fiction","number":5,"path":"promos/05-shortcom.webp"},{"id":"animation","title":"Animation","number":6,"path":"promos/06-animation.webp"},{"id":"musique","title":"YS Music Généraliste","path":"promos/music-duo.png","artSide":"right","number":7},{"id":"musique_orient","title":"YS Music Oriental","path":"promos/music-duo.png","artSide":"left","number":8},{"id":"musique_rap_rnb","title":"YS Music Rap & RnB","path":"promos/music-duo.png","artSide":"right","number":9},{"id":"musique_pop_kpop","title":"YS Music Pop & K-Pop","path":"promos/music-duo.png","artSide":"right","number":10},{"id":"musique_original","title":"YS Music Original","path":"promos/music-duo.png","artSide":"right","number":11},{"id":"musique_generations","title":"YS Music Générations","path":"promos/music-duo.png","artSide":"full","number":12},{"id":"musique_world","title":"YS Music World","path":"promos/music-duo.png","artSide":"full","number":13},{"id":"musique_electro","title":"YS Music Electro","path":"promos/music-duo.png","artSide":"full","number":14},{"id":"musique_rock","title":"YS Music Rock","path":"promos/music-duo.png","artSide":"full","number":15},{"id":"musique_jazz_classique","title":"YS Music Jazz & Classique","path":"promos/music-duo.png","artSide":"full","number":16},{"id":"spectacles","title":"Spectacle / captation","number":17,"path":"promos/08-spectacles.webp"},{"id":"evenements","title":"Événement spécial","number":18,"path":"promos/09-evenements.webp"},{"id":"info","title":"JT / Information","number":19,"path":"promos/10-info.webp"},{"id":"flash_info","title":"Flash info","number":20,"path":"promos/11-flash-info.webp"},{"id":"edition_speciale","title":"Édition spéciale","number":21,"path":"promos/12-edition-speciale.webp"},{"id":"reportage","title":"Reportage","number":22,"path":"promos/13-reportage.webp"},{"id":"live","title":"Live / Direct","number":23,"path":"promos/14-live.webp"},{"id":"infotainment","title":"Info-divertissement","number":24,"path":"promos/15-infotainment.webp"},{"id":"documentaires","title":"Documentaire","number":25,"path":"promos/16-documentaires.webp"},{"id":"sciences","title":"Sciences","number":26,"path":"promos/17-sciences.webp"},{"id":"archives","title":"Archives","number":27,"path":"promos/18-archives.webp"},{"id":"docufiction","title":"Docufiction","number":28,"path":"promos/19-docufiction.webp"},{"id":"magazines","title":"Magazine","number":29,"path":"promos/20-magazines.webp"},{"id":"jeux","title":"Jeu télévisé","number":30,"path":"promos/21-jeux.webp"},{"id":"divertissement","title":"Divertissement et variétés","number":31,"path":"promos/22-divertissement.webp"},{"id":"telerealite","title":"Téléréalité","number":32,"path":"promos/23-telerealite.webp"},{"id":"sports","title":"Sport","number":33,"path":"promos/24-sports.webp"},{"id":"formats_courts","title":"Programme court","number":34,"path":"promos/25-formats-courts.webp"},{"id":"weekend","title":"Programme du week-end","number":35,"path":"promos/26-weekend.webp"},{"id":"bricolage","title":"Bricolage","number":36,"path":"promos/27-bricolage.webp"},{"id":"mecanique","title":"Mécanique","number":37,"path":"promos/28-mecanique.webp"},{"id":"meteo","title":"Météo","number":38,"path":"promos/29-meteo.webp"},{"id":"service","title":"Émission de service","number":39,"path":"promos/30-service.webp"},{"id":"cuisine","title":"Cuisine","number":40,"path":"promos/31-cuisine.webp"},{"id":"jeunesse","title":"Jeunesse","number":41,"path":"promos/32-jeunesse.webp"},{"id":"soutien_scolaire","title":"Soutien scolaire","number":42,"path":"promos/33-soutien-scolaire.webp"},{"id":"publicite","title":"Publicité","number":43,"path":"promos/34-publicite.webp"},{"id":"science_fiction","title":"Science-Fiction","path":"promos/02-film.webp","artSide":"full","number":44},{"id":"histoire_civilisations","title":"Histoire & Civilisations","path":"promos/18-archives.webp","artSide":"full","number":45},{"id":"mediterranee","title":"Méditerranée","path":"promos/16-documentaires.webp","artSide":"full","number":46},{"id":"technologie_ia","title":"Technologie & IA","path":"promos/17-sciences.webp","artSide":"full","number":47},{"id":"metiers_entreprises","title":"Métiers & Entreprises","path":"promos/27-bricolage.webp","artSide":"full","number":48},{"id":"nature_animaux","title":"Nature & Animaux","path":"promos/16-documentaires.webp","artSide":"full","number":49},{"id":"voyages","title":"Voyages","path":"promos/13-reportage.webp","artSide":"full","number":50},{"id":"culture_arts","title":"Culture & Arts","path":"promos/08-spectacles.webp","artSide":"full","number":51},{"id":"espace_astronomie","title":"Espace & Astronomie","path":"promos/17-sciences.webp","artSide":"full","number":52},{"id":"environnement","title":"Environnement","path":"promos/16-documentaires.webp","artSide":"full","number":53},{"id":"religion","title":"Religion","number":54,"path":"promos/36-religion.webp"},{"id":"religion_coran","title":"Coran","number":55,"path":"promos/37-religion-coran.webp"},{"id":"religion_histoires","title":"Le Prophète et ses compagnons","number":56,"path":"promos/38-religion-histoires.webp"},{"id":"religion_mangas","title":"Mangas et dessins animés islamiques","number":57,"path":"promos/39-religion-mangas.webp"},{"id":"religion_fetes","title":"Autres religions, fêtes et événements","number":58,"path":"promos/40-religion-fetes.webp"},{"id":"religion_coran_images","title":"Regardez le Coran","number":59,"path":"promos/41-religion-coran-images.webp"}];
for(const c of channelPromotions)if(c.number>=17)c.number+=16;
channelPromotions.push(...window.YSTVMusicGenres.extras.map((g,i)=>({id:g.category,title:labels[g.category],path:'promos/music-duo.png',artSide:g.art===1?'left':'full',number:17+i})));channelPromotions.sort((a,b)=>a.number-b.number);
const channelNumberFor=(id,fallback)=>{try{return window.parent!==window?window.parent.YSTVChannelNumber?.(id)||fallback:fallback}catch{return fallback}};
const channelPromoItems=groups.collapse(channelPromotions).map(c=>({id:'ystv-channel-promo-'+c.id,get title(){return 'YST '+String(channelNumberFor(c.id,c.number)).padStart(2,'0')+' — '+c.title},channel:c.id,get number(){return channelNumberFor(c.id,c.number)},artSide:groups.mergedTitles[c.id]?'full':c.artSide,category:'publicite',source:'ystv-channel-promo',url:new URL(c.path,location.href).href,durationSeconds:8,ageRating:'TP'}));
const ownChannelPromo=id=>channelPromoItems.find(c=>c.channel===(id==='religion_coran_audio'?'religion_coran':groups.canonical(id)));
const groupPromo={id:'ystv-groupe-younivers',title:'Le groupe younivers vous remercie — toutes les chaînes YST',category:'publicite',source:'ystv-group-promo',slides:channelPromoItems,durationSeconds:channelPromoItems.length*2.5,ageRating:'TP'};
function regularAdCycle(all,seed){const priority=priorityAds(all,seed,false),ids=new Set(priority.map(i=>i.id));return [...priority,...ordered(all.filter(i=>usableAd(i)&&!ids.has(i.id)),seed)]}
function adCycle(all,seed){
 // Le générique dynamique suit la numérotation actuelle ; le film d'origine est conservé dans le dépôt.
 // La chaîne Publicité conserve son propre identifiant et toutes les campagnes prioritaires.
 const regular=regularAdCycle(all,seed),seen=new Set(regular.map(i=>i.id));
 // Même antenne pour tous les spots publiés ; aucune distinction commerciale côté téléspectateur.
 const remaining=ordered(all.filter(i=>isAdvertising(i)&&publicSafe(i)&&['mp4','youtube','banner','regie-image','ystv-promo'].includes(i.source)&&!seen.has(i.id)),seed);
 return uniqueRotationItems([groupPromo,ownChannelPromo('publicite'),...regular,...remaining].filter(Boolean));
}
function themeAdsFor(channel,all){
 let preferred=priorityAds(all,0);const own=ownChannelPromo(channel);
 // HTM est sponsor thématique de Bricolage : plus de passages, jamais comme émission.
 if(channel==='bricolage'){
  const htm=preferred.find(i=>i.campaign==='htm');
  if(htm){const others=preferred.filter(i=>i!==htm);preferred=[htm,...others.slice(0,2),htm,...others.slice(2)];}
 }
 // Les spots ciblés passent en tête de la rotation thématique, sans remplacer
 // les émissions ni être ajoutés une deuxième fois au catalogue publicitaire.
 const targeted=preferred.filter(i=>Array.isArray(i.targetChannels)&&i.targetChannels.includes(channel));
 if(targeted.length)preferred=[...targeted,...preferred.filter(i=>!targeted.includes(i))];
 if(!own)return preferred;
 return preferred.flatMap(ad=>[own,ad]);
}
// En continuité, tourner de vrais spots et autopromotions, sans inventer d'émission.
const unavailableMedia=new Map();
const unavailable=(item,t=broadcastNow())=>!!item&&(unavailableMedia.get(rotationMediaKey(item))||0)>t;
function noteUnavailable(item,t=broadcastNow()){if(!item)return;unavailableMedia.set(rotationMediaKey(item),t+300000);if(unavailableMedia.size>1024)for(const [k,v] of unavailableMedia)if(v<=t)unavailableMedia.delete(k);}
const continuityCards=preferredCampaigns.map(c=>({id:'ystv-continuity-'+c.id,category:'publicite',title:c.title,copy:c.copy,detail:c.detail,campaign:c.id,source:'ystv-promo',durationSeconds:8,ageRating:'TP'}));
// Les antennes journalistiques ne basculent jamais sur les clips ou autopromotions.
const newsCategories=new Set(['info','flash_info','edition_speciale','reportage','live','infotainment']);
const currentNewsCategories=new Set(['info','flash_info','edition_speciale']);
const newsChannels=new Set(['information',...Array.from(newsCategories).filter(c=>c!=='reportage')]);
function newsContext(channel,base){return channel?newsChannels.has(channel):!!base?.slot?.row?.[2]?.some(c=>currentNewsCategories.has(c));}
function editorialItem(i,t){return !!i&&newsCategories.has(i.category)&&publicSafe(i)&&!isAdvertising(i)&&!isMusic(i)&&(!i.expiresAt||Date.parse(i.expiresAt)>t);}
const officialNewsLive={id:'ystv-info-france24-direct',category:'info',source:'youtube',youtubeId:'a47ckXKZjxI',title:'France 24 — information en direct',sourceName:'France 24',sourceUrl:'https://www.youtube.com/watch?v=a47ckXKZjxI',directMode:'real',noSponsor:true};
const newsStandby={id:'ystv-info-standby',category:'info',source:'ystv-news-standby',title:'Information — recherche d’un flux officiel disponible',noSponsor:true};
function newsContinuityPlan(t,base,channel){
 const live=!unavailable(officialNewsLive,t);
 const {rotation,...stable}=base;
 // Créneau stable pour éviter les réinitialisations périodiques du direct.
 const start=live&&channel?Math.floor(t/86400000)*86400000:live&&Number.isFinite(base.slot?.start)?base.slot.start:Math.floor(t/60000)*60000;
 const limit=live&&channel?start+86400000:live&&Number.isFinite(base.slot?.end)?base.slot.end:Math.floor(t/60000)*60000+60000;
 const end=Math.min(limit,Number.isFinite(base.end)&&base.end>t?base.end:limit);
 return {...stable,item:live?officialNewsLive:newsStandby,start,end,label:live?'France 24 · direct officiel':'Information · continuité',repeat:false,continuity:true,newsContinuity:true};
}
function renderNewsStandby(){
 const frame=el('section');frame.style.cssText='position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;padding:6%;color:white;background:#071527;font-family:system-ui;gap:12px';
 const brand=el('strong','','YST · INFORMATION');brand.style.cssText='color:#65e8ff;font-size:clamp(18px,3vw,34px)';
 const heading=el('h2','','Le flux d’information est temporairement indisponible.');heading.style.cssText='font-size:clamp(16px,2.4vw,27px);margin:0';
 frame.append(brand,heading,el('p','','Nouvelle tentative automatique. Retrouvez aussi les sources officielles :'));
 for(const [name,url] of [['France 24','https://www.france24.com/fr/direct'],['LCI','https://www.tf1.fr/lci/direct'],['franceinfo','https://www.francetvinfo.fr/en-direct/']]){const link=el('a','',name);link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.style.cssText='color:#bcecff;font-weight:700';frame.append(link)}
 playerBox.append(frame);if(badge)badge.textContent='Information';status(newsStandby.title);
}
// Animation : ne jamais remplacer un dessin animé par un clip ou un spot musical.
const animationChannels=new Set(['animation','religion_mangas','jeunesse_education']);
function animationContext(channel,base){return channel?animationChannels.has(channel):!!base?.slot?.row?.[2]?.includes('animation');}
function islamicMangaWindow(t){
 const p=parisParts(t),m=p.hour*60+p.minute;
 const boundaries=[0,360,480,1080,1200,1440],i=boundaries.findIndex((v,index)=>index<boundaries.length-1&&m>=v&&m<boundaries[index+1]);
 return {youth:i===1||i===3,start:boundaries[i],end:boundaries[i+1],i};
}
function animationEligible(item,channel,base,t){
 if(!item||!publicSafe(item)||isAdvertising(item)||isMusic(item)||!['youtube','mp4'].includes(item.source)||item.isMusic===true||item.mediaType==='music'||(item.expiresAt&&!(Date.parse(item.expiresAt)>t)))return false;
 if(/^(?:clip musical|anashid|nasheed|musique |comptine (?:musicale|chantée)|générique (?:de début|de fin))/i.test(String(item.title||'').trim()))return false;
 if(channel==='religion_mangas'){
  const youth=item.audienceSegment==='jeunesse'||/madrass/i.test(String(item.sourceName||''));
  if(islamicMangaWindow(t).youth!==youth)return false;
 }
 return channel?groups.accepts(channel,item.category,item):!!base?.slot?.row?.[2]?.includes(item.category);
}
function animationContinuityPlan(t,base,channel){
 const islamic=channel==='religion_mangas';
 const start=Math.floor(t/60000)*60000,end=Math.min(start+60000,Number.isFinite(base.end)&&base.end>t?base.end:start+60000);
 const {rotation,...stable}=base;
 const item={id:islamic?'ystv-manga-islamique-standby':'ystv-animation-standby',source:'ystv-animation-standby',category:islamic?'religion_mangas':'animation',title:islamic?'Mangas islamiques — recherche d’un épisode disponible':'Animation — recherche d’un épisode disponible',noSponsor:true};
 return {...stable,item,start,end,label:'Animation · continuité',repeat:false,continuity:true,animationContinuity:true};
}
function renderAnimationStandby(item){
 const islamic=item.category==='religion_mangas';
 const frame=el('section');frame.style.cssText='position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;padding:6%;color:white;background:#071527;font-family:system-ui;gap:12px';
 const brand=el('strong','',islamic?'YST · MANGAS ISLAMIQUES':'YST · ANIMATION');brand.style.cssText='color:#65e8ff;font-size:clamp(18px,3vw,34px)';
 const heading=el('h2','','Un épisode sera disponible dès que la source répondra.');heading.style.cssText='font-size:clamp(16px,2.4vw,27px);margin:0';
 frame.append(brand,heading,el('p','','Nouvelle tentative automatique — aucun interlude musical.'));
 playerBox.append(frame);if(badge)badge.textContent=islamic?'Mangas islamiques':'Animation';status(item.title);
}
function continuityPlan(t,base,channel=channelCategory,all=playlist,skipUnavailable=false){
 if(animationContext(channel,base))return animationContinuityPlan(t,base,channel);
 if(newsContext(channel,base))return newsContinuityPlan(t,base,channel);
 const epoch=Number.isFinite(base.start)&&base.start<=t?base.start:Math.floor(t/60000)*60000;
 const cutoff=Number.isFinite(base.end)&&base.end>t?base.end:t+60000;
 const own=ownChannelPromo(channel||'general');
 const queue=uniqueRotationItems([own,...regularAdCycle(all,base.slot?.day||0),...continuityCards].filter(i=>i&&durationOf(i)>0&&(!skipUnavailable||!unavailable(i,t))));
 const safeQueue=queue.length?queue:continuityCards;
 const {rotation,...stable}=base;
 return {...cycleAt(safeQueue,t,epoch,cutoff,stable),label:'Publicité · continuité',continuity:true};
}
function emptyChannelPromo(t,base,channel=channelCategory,all=playlist){return continuityPlan(t,base,channel,all);}
function ensureContinuity(t,plan,channel,all){return plan?.item?plan:continuityPlan(t,plan||{},channel,all);}
function renderChannelPromo(item,token){
 const frame=el('div');frame.style.cssText='position:absolute;inset:0;display:grid;place-items:center;background:#071527;overflow:hidden';playerBox.append(frame);
 function paint(card){
  const canvas=el('div');canvas.style.cssText='position:relative;width:100%;width:min(100%,177.777cqh);aspect-ratio:16/9;max-height:100%;overflow:hidden;background:#071527';frame.style.containerType='size';
  if(card.artSide){const picture=el('div');picture.style.cssText='position:absolute;inset:10% 7% 18%;border:2px solid #d5b567;border-radius:12px;background-image:url('+card.url+');background-size:'+(card.artSide==='full'?'cover':'200% auto')+';background-position:'+(card.artSide==='full'?'center':card.artSide+' center')+';background-repeat:no-repeat';canvas.append(picture);const promoLabel=el('span','','PUBLICITÉ');promoLabel.style.cssText='position:absolute;top:4%;left:0;right:0;text-align:center;color:#eac374;font:700 14px system-ui;letter-spacing:.18em';canvas.append(promoLabel);const heading=el('strong','',labels[card.channel]||card.title);heading.style.cssText='position:absolute;bottom:5%;left:0;right:0;text-align:center;color:#fff;font:800 24px system-ui;font-size:clamp(18px,3cqw,42px)';canvas.append(heading);}
  else{const pic=el('img');pic.alt=card.title;pic.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#071527';pic.src=card.url;canvas.append(pic);}
  const number=el('span','','YST  |  '+String(channelNumberFor(card.channel,card.number)).padStart(2,'0'));number.style.cssText='position:absolute;top:4%;left:3.0%;width:16.5%;height:8.3%;display:grid;place-items:center;border:2px solid #d6b66e;border-radius:8px;background:#071527;color:white;font:800 16px system-ui;font-size:clamp(9px,1.8cqw,30px);box-sizing:border-box';canvas.append(number);frame.replaceChildren(canvas);
 }
 const start=activeSegment?.start??broadcastNow(),end=activeSegment?.rotation?start+durationOf(item)*1000:(activeSegment?.end??start+durationOf(item)*1000);
 function show(){if(token!==serial)return;const now=broadcastNow();if(now>=end){next();return}if(item.slides){const i=Math.min(item.slides.length-1,Math.max(0,Math.floor((now-start)/2500)));paint(item.slides[i]);timer=setTimeout(show,Math.max(20,Math.min(end-now,start+(i+1)*2500-now)));}else{paint(item);timer=setTimeout(()=>{if(token===serial)next()},Math.max(20,end-now));}}
 show();
}
function breakAllowed(item,index){if(item.noSponsor===true)return false;return item.source!=='quran-page'||(index+1)%30===0||item.religionOrder===604}
function interleaveAds(items,ads,seed=0,repeatLaps=false){
 if(!items.length||!ads.length)return items;
 const result=[];let cursor=((seed%ads.length)+ads.length)%ads.length;
 // Sur plusieurs tours, toutes les marques passent même avec un catalogue court.
 const laps=repeatLaps&&!items.every(i=>i.source==='quran-page')?ads.length:1;
 for(let lap=0;lap<laps;lap++)for(let n=0;n<items.length;n++){
  const item=items[n];result.push(item);
  if(breakAllowed(item,n))result.push(ads[cursor++%ads.length]);
 }
 return result;
}
function renderPriorityPromo(item,token){
 const screen=el('section','ystv-priority-ad'),brand=el('strong','ystv-ad-brand',item.title);
 screen.dataset.campaign=item.campaign;
 screen.style.cssText='position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;padding:8%;color:#fff;background:radial-gradient(ellipse at 70% 20%,#174b67,#061425 64%,#030812);font-family:system-ui,sans-serif;overflow:hidden';
 if(item.campaign==='ys-tv')screen.style.background="linear-gradient(125deg,#061425d9,#061425b0),url('ys1.webp') center/cover no-repeat";
 if(item.campaign==='you-space')screen.style.background='radial-gradient(ellipse at 65% 0%,#1d5a89,#080e26 55%,#02040c)';
 if(item.campaign==='htm')screen.style.background='linear-gradient(125deg,#101e2b,#263b4a 48%,#101e2b)';
 if(item.campaign==='you-tex')screen.style.background='radial-gradient(ellipse at center,#374049,#11141a 72%)';
 const label=el('span','','PUBLICITÉ');label.style.cssText='color:#eac374;font-weight:700;font-size:clamp(10px,1.5vw,19px);letter-spacing:.24em;margin-bottom:1.6em';
 brand.style.cssText='font-size:clamp(30px,min(7.5vw,14vh),100px);line-height:1.1;letter-spacing:.04em;text-shadow:0 3px 14px #0009;border-block:1px solid #d6b66e;padding:.25em .4em';
 screen.append(label,brand);
 if(item.copy){const copy=el('p','',item.copy);copy.style.cssText='color:#fff;font-size:clamp(15px,3vw,34px);font-weight:600;margin:.7em 0 0';screen.append(copy)}
 if(item.detail){const detail=el('p','',item.detail);detail.style.cssText='color:#c6e5f2;font-size:clamp(12px,1.8vw,22px);margin:.5em 0 0';screen.append(detail)}
 playerBox.append(screen);
 const remaining=activeSegment?.rotation?durationOf(item)*1000:Math.max(1,(activeSegment?.end??broadcastNow()+durationOf(item)*1000)-broadcastNow()+30);
 timer=setTimeout(()=>{if(token===serial)next()},remaining);
}

/* Grille YST validée : heure civile Europe/Paris, même programme pour chaque visiteur. */
const ZONE='Europe/Paris';
const SLOT_ROWS=[
[0,'Nuit',[...musicCategories,'archives','spectacles','serie']],
[330,religion.title,[...religion.ids]],
[360,'Météo PACA',['meteo']],
[365,'Réveil musical',[...musicCategories]],
[420,'JT du matin',['info'], 'matin'],
[450,'Jeunesse',['jeunesse','animation']],
[540,'Soutien scolaire',['soutien_scolaire','sciences']],
[600,'Documentaires et reportages',['documentaires','reportage','sciences','docufiction','infotainment','archives']],
[720,'Cuisine et magazines',['cuisine','magazines','service']],
[780,'Publicité',['publicite']],
[785,'Actualités, flash info et directs',['info','flash_info','edition_speciale','live']],
[805,'Météo PACA',['meteo']],
[810,'JT du midi',['info'],'midi'],
[840,'Films et téléfilms',['film','telefilm','shortcom']],
[960,'Jeunesse',['jeunesse','animation']],
[1020,'Divertissement et séries',['divertissement','serie','jeux','sports','bricolage','mecanique','telerealite','formats_courts','weekend','autre','evenements']],
[1135,'Météo PACA',['meteo']],
[1140,'JT du soir',['info'],'soir'],
[1170,'Séries et magazines',['serie','magazines']],
[1260,'Météo du lendemain',['meteo']],
[1265,'Grand film ou événement',['film','evenements','spectacles','telefilm']],
[1380,'Séries et spectacles',['serie','spectacles']]
];
const parisFmt=new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function parisParts(t){return Object.fromEntries(parisFmt.formatToParts(new Date(t)).filter(p=>p.type!=='literal').map(p=>[p.type,+p.value]))}
function civilEpoch(p,minute){const desired=Date.UTC(p.year,p.month-1,p.day,0,minute); let guess=desired; for(let n=0;n<4;n++){const q=parisParts(guess),actual=Date.UTC(q.year,q.month-1,q.day,q.hour,q.minute,q.second);const delta=desired-actual;if(!delta)break;guess+=delta;}return guess}
function timeSlot(t){const p=parisParts(t),m=p.hour*60+p.minute;let i=0;for(let n=1;n<SLOT_ROWS.length;n++)if(SLOT_ROWS[n][0]<=m)i=n;return {i,row:SLOT_ROWS[i],start:civilEpoch(p,SLOT_ROWS[i][0]),end:civilEpoch(p,SLOT_ROWS[i+1]?.[0]??1440),day:Math.floor(Date.UTC(p.year,p.month-1,p.day)/86400000)}}
// Aucune durée estimée : durée publiée ou mesurée par le lecteur.
const durationCache=new Map();
try{for(const [k,v] of Object.entries(JSON.parse(localStorage.getItem('ystv-real-durations-v1')||'{}')))if(!k.startsWith('yt:')&&typeof v==='number'&&v>0&&v<=86400)durationCache.set(k,v);for(const [k,v] of Object.entries(JSON.parse(localStorage.getItem('ystv-real-durations-v2')||'{}')))if(typeof v==='number'&&v>0&&v<=86400)durationCache.set(k,v)}catch{}
function durationOf(i){const measured=durationCache.get(rotationMediaKey(i)),n=Number(i.durationSeconds??i.duration_seconds??i.duration??measured);return Number.isFinite(n)&&n>0&&n<=86400?n:0}
function learnDuration(item,d){
 if(!Number.isFinite(d)||d<=0||d>86400||Number(item.durationSeconds??item.duration_seconds??item.duration)>0)return;
 const key=rotationMediaKey(item),value=Math.round(d*1000)/1000;
 if(durationCache.get(key)===value||item.source==='youtube'&&durationCache.has(key))return;
 durationCache.set(key,value);
 try{localStorage.setItem('ystv-real-durations-v2',JSON.stringify(Object.fromEntries(durationCache)))}catch{}
}
// Cycle absolu, indépendant de l'heure d'ouverture du lecteur et du changement de chaîne.
const THEME_EPOCH=Date.UTC(2026,0,1);
function cycleAt(items,t,epoch,cutoff,base){
 const durations=items.map(i=>Math.round(durationOf(i)*1000)),total=durations.reduce((a,b)=>a+b,0);
 if(!items.length||durations.some(d=>d<=0)||total<=0)return {...base,item:null};
 const elapsed=t-epoch,position=((elapsed%total)+total)%total;
 let start=t-position,offset=position;
 for(let i=0;i<items.length;i++){
  const d=durations[i];if(offset<d)return {...base,item:items[i],start,end:Math.min(cutoff,start+d),repeat:false};
  offset-=d;start+=d;
 }
 return {...base,item:null};
}
const INTRO_SECONDS=4;
const introductionFor=(item,slot)=>item&&!item.directMode&&item.category!=='publicite'&&item.source!=='quran-page'?{id:'ystv-intro:'+item.id,category:item.category,title:item.title,source:'ystv-intro',durationSeconds:INTRO_SECONDS,programme:item,introLabel:item.category==='info'&&slot?.row?.[3]?slot.row[1]:item.category==='meteo'?slot?.row?.[1]||'Météo PACA':labels[item.category]||'Programme'}:null;
function withIntroduction(p,t){
 const intro=introductionFor(p.item,p.slot);
 if(!intro||p.end-p.start<=INTRO_SECONDS*1000)return p;
 const start=p.start+INTRO_SECONDS*1000;
 return t<start?{...p,item:intro,end:start,repeat:false}:{...p,start};
}
function publicSafe(i){return !['16','18','-16','-18'].includes(String(i.ageRating??i.age_rating??''))}
function ordered(items,seed){const a=[...items].sort((a,b)=>a.id.localeCompare(b.id,'en'));if(!a.length)return a;const n=((seed%a.length)+a.length)%a.length;return a.slice(n).concat(a.slice(0,n))}
function newsMatch(i,part){const s=[i.title,i.showTitle,i.broadcastSlot,...(Array.isArray(i.showIds)?i.showIds:[])].join(' ').toLowerCase();return part==='matin'?/matin|7\s*h\b|07:00/.test(s):part==='midi'?/midi|13\s*h\s*30|13:30/.test(s):/soir|19\s*h\b|19:00/.test(s)}
/* Cartes météo de secours datées, dans le lecteur existant. Une vidéo du propriétaire correspondant à la date et au créneau reste prioritaire.
   Manifestes JSON : weather/YYYY-MM-DD.json ; maps: morning, afternoon, evening ; presenters facultatifs. */
const weatherManifests=new Map();
let weatherVideos=[];
function parseWeatherVideo(v){
 if(!v||typeof v.id!=='string'||typeof v.title!=='string'||v.category!=='meteo'||v.source!=='mp4'||!/^\d{4}-\d{2}-\d{2}$/.test(v.forecastDate||'')||v.path!=='weather/media/meteo-'+v.forecastDate+'.mp4'||!Number.isFinite(v.durationSeconds)||v.durationSeconds<=0||v.durationSeconds>300||!Array.isArray(v.slots))return null;
 return {...v,url:new URL(v.path,location.href).href};
}
async function fetchWeatherVideos(){try{const r=await fetch('weather/videos.json',{cache:'no-store'});if(!r.ok)return null;const d=await r.json();return Array.isArray(d.items)?d.items.map(parseWeatherVideo).filter(Boolean):null}catch{return null}}

const weatherDate=n=>new Date(n*86400000).toISOString().slice(0,10);
const weatherImage=v=>typeof v==='string'&&v.length<1500000&&/^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v);
function weatherTargetDay(s){return s.day+(s.row[0]===1260?1:0)}
function weatherPart(s){return [360,1260].includes(s.row[0])?'morning':s.row[0]===805?'afternoon':'evening'}
function publishedWeatherFor(s){if(!s?.row?.[2]?.includes('meteo'))return null;const date=weatherDate(weatherTargetDay(s));return weatherVideos.find(i=>i.forecastDate===date&&i.slots.includes(s.row[0]))||null}
function weatherFallbackFor(s){
 if(!s?.row?.[2]?.includes('meteo'))return null;
 const target=weatherTargetDay(s),date=weatherDate(target),part=weatherPart(s),d=weatherManifests.get(date);
 const next=part==='morning'?d?.maps?.afternoon:part==='afternoon'?d?.maps?.evening:weatherManifests.get(weatherDate(target+1))?.maps?.morning;
 const current=d?.maps?.[part];if(!weatherImage(current))return null;
 const slides=[d?.presenters?.[part],current,next].filter(weatherImage);
 return {id:'meteo-secours-'+date+'-'+part,category:'meteo',title:'Météo PACA — '+({morning:'matin',afternoon:'après-midi',evening:'soir'}[part]),source:'weather-slides',slides};
}
function weatherVideoMatches(i,s){
 const date=weatherDate(weatherTargetDay(s)),[y,m,d]=date.split('-'),p=weatherPart(s);
 const title=[i.title,i.showTitle,i.broadcastSlot,i.edition].filter(Boolean).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const official=[i.broadcastDate,i.forecastDate,i.scheduledDate,i.scheduledAt,i.publishAt,i.publishedAt,i.date].filter(Boolean).join(' ');
 const dated=official.includes(date)||title.includes(date)||title.includes(d+'/'+m+'/'+y)||title.includes(d+'-'+m+'-'+y);
 if(!dated)return false;
 const morning=/\bmatin\b|\b06[:h]\s?00\b|\b08[:h]\s?00\b/.test(title);
 const afternoon=/\bmidi\b|apres[- ]midi|\b13[:h]\s?25\b|\b15[:h]\s?00\b/.test(title);
 const evening=/\bsoir\b|\b18[:h]\s?55\b|\b19[:h]\s?00\b|\b21[:h]\s?00\b/.test(title);
 return !(morning||afternoon||evening)||(p==='morning'&&morning)||(p==='afternoon'&&afternoon)||(p==='evening'&&evening);
}
async function loadWeatherFallback(){
 const day=timeSlot(broadcastNow()).day;
 const uploaded=await fetchWeatherVideos();if(uploaded!==null)weatherVideos=uploaded;
 await Promise.all([day,day+1].map(async n=>{
   const date=weatherDate(n);
   try{const r=await fetch('weather/'+date+'.json',{cache:'no-store'});if(!r.ok)return;const d=await r.json();if(d?.date===date&&d.maps&&typeof d.maps==='object')weatherManifests.set(date,d)}catch{}
 }));
 for(const key of weatherManifests.keys())if(key!==weatherDate(day)&&key!==weatherDate(day+1))weatherManifests.delete(key);
 const archive=document.getElementById('ys-weather-archive');if(archive){
   const current=weatherManifests.get(weatherDate(day))||weatherManifests.get(weatherDate(day+1));
   if(current&&archive.dataset.cardsDate!==current.date){
     const existing=archive.querySelector('[data-weather-cards]');existing?.remove();
     const section=el('section');section.dataset.weatherCards='1';section.append(el('h2','','Cartes météo — '+current.date.split('-').reverse().join('/')));
     for(const [part,label] of [['morning','Matin'],['afternoon','Après-midi'],['evening','Soir']]){
       if(!weatherImage(current.maps[part]))continue;
       const pic=el('img');pic.alt='Carte météo — '+label;pic.style.cssText='display:block;width:100%;height:auto;margin:8px 0 16px';pic.src=current.maps[part];section.append(el('h3','',label),pic);
     }
     archive.append(section);archive.dataset.cardsDate=current.date;
   }
 }
 clockTick();
}
// Sur la chaîne généraliste, déplacer chaque jour le bouquet placé en tête.
// Les pages du Coran restent toujours dans leur ordre numérique à l'intérieur de leur bouquet.
function generalReligionOrder(items,seed){return religion.generalOrder?religion.generalOrder(items,seed):religion.orderItems(items)}
function basePlanAt(t,all,preview=false){const s=timeSlot(t),[,label,categories,part]=s.row;const seed=s.day+s.i;const safe=all.filter(publicSafe);
if(categories.includes('publicite')){
  const groupEnd=Math.min(s.end,s.start+Math.round(durationOf(groupPromo)*1000));
  if(t<groupEnd)return {item:groupPromo,start:s.start,end:groupEnd,label:'Publicité',slot:s,repeat:false};
  const others=[ownChannelPromo('general'),...regularAdCycle(safe,seed)].filter(Boolean);
  return cycleAt(others,t,groupEnd,s.end,{label,slot:s,start:groupEnd,end:s.end});
 }
 let chosen=safe.filter(i=>categories.includes(i.category));
if(categories.some(c=>currentNewsCategories.has(c)))chosen=chosen.filter(i=>editorialItem(i,t));
if(animationContext(null,{slot:s}))chosen=chosen.filter(i=>animationEligible(i,null,{slot:s},t));
if(categories.includes('meteo')){
 const uploaded=publishedWeatherFor(s),fallback=weatherFallbackFor(s);
 if(uploaded){const videoEnd=Math.min(s.end,s.start+INTRO_SECONDS*1000+Math.round(uploaded.durationSeconds*1000));if(t<videoEnd)return withIntroduction({item:uploaded,start:s.start,end:videoEnd,label,slot:s,repeat:false},t);return {item:fallback,start:videoEnd,end:s.end,label,slot:s,repeat:!!fallback}}
 chosen=chosen.filter(i=>weatherVideoMatches(i,s));if(fallback&&!chosen.length)return withIntroduction({item:fallback,start:s.start,end:s.end,label,slot:s,repeat:true},t);
}
if(part){const explicit=chosen.filter(i=>newsMatch(i,part));if(explicit.length)chosen=explicit;else {const generic=chosen.filter(i=>!['matin','midi','soir'].some(p=>newsMatch(i,p)));const idx=['matin','midi','soir'].indexOf(part);chosen=generic.length>=3?[ordered(generic,s.day)[idx]]:[];}}
if(!chosen.length)return {item:null,start:s.start,end:s.end,label,slot:s};
const end=s.end,ads=categories.includes('publicite')||categories.some(c=>currentNewsCategories.has(c))||animationContext(null,{slot:s})?[]:[ownChannelPromo('general'),...priorityAds(safe,seed)].filter(Boolean);
// La chaîne 01 mutualise le catalogue publié : toutes les catégories ont un créneau.
const religious=chosen.every(i=>religion.isBucket(i.category));
let sorted=uniqueRotationItems(categories.includes('publicite')?chosen:religious?generalReligionOrder(chosen,seed):preferOwned(ordered(chosen,seed)));
// YS1 utilise les mêmes programmes que les chaînes thématiques, exclusivement dans leur tranche d'origine.
const known=sorted.every(i=>durationOf(i)>0),key=s.start+'-'+end;
if(!known||!sorted.some(i=>i.regieMode)&&!preview&&rotationState?.key===key&&(rotationState.current||rotationState.currentAd||rotationState.pendingAd)){
 return {item:sorted[0]??null,start:s.start,end,label,slot:s,repeat:false,rotation:{key,pool:sorted,loop:true,ads}};
}
// Ne jamais faire tourner une unique vidéo en boucle pendant une tranche de YS1.
const withAds=interleaveAds(sorted,ads,seed,true);
 const opened=withAds.flatMap(item=>{const intro=introductionFor(item,s);return intro?[intro,item]:[item];});
 if(!categories.includes('publicite')&&sorted.length===1){
  const first=sorted[0],intro=introductionFor(first,s),programmeEnd=s.start+Math.round((durationOf(first)+(intro?INTRO_SECONDS:0))*1000),ad=withAds[1];
  if(t>=programmeEnd){const adEnd=programmeEnd+(ad?Math.round(durationOf(ad)*1000):0);if(ad&&ad.category==='publicite'&&adEnd<=end&&t<adEnd)return {item:ad,start:programmeEnd,end:adEnd,label:'Publicité',slot:s};return {item:null,start:programmeEnd,end,label,slot:s}}
 }
 return cycleAt(opened,t,s.start,end,{label,slot:s,start:s.start,end});
}
function rotationMediaKey(item){
 if(item.source==='youtube')return 'yt:'+item.youtubeId;
 if(item.source==='audio'||item.source==='mp4'||item.source==='banner'||item.source==='regie-image')return item.source+':'+item.url;
 return item.source+':'+item.id;
}
function uniqueRotationItems(items){const keys=new Set();return items.filter(item=>{const key=rotationMediaKey(item);if(keys.has(key))return false;keys.add(key);return true})}
function preferOwned(items){return [...items.filter(i=>!i.provisional),...items.filter(i=>i.provisional)]}
let musicSeen=new Set(),lastMusicKey=null;
try{const saved=JSON.parse(sessionStorage.getItem('ystv-music-rotation-v1')||'null');if(saved&&Array.isArray(saved.seen))musicSeen=new Set(saved.seen);if(saved&&typeof saved.last==='string')lastMusicKey=saved.last}catch{}
function saveMusicRotation(){try{sessionStorage.setItem('ystv-music-rotation-v1',JSON.stringify({seen:[...musicSeen],last:lastMusicKey}))}catch{}}
let rotationState=null;
// Repère local uniquement pour les rotations à durées incomplètes: les grilles
// à durées connues restent calculées sur l'horloge commune. Aucun identifiant personnel.
const checkpointKey='ystv-rotation-resume-v1-'+(channelCategory||'general');
const checkpointAllowed=()=>!guideOnly&&!String(channelCategory||'').startsWith('religion_coran');
function restoredRotation(p,state,now){
 if(!checkpointAllowed())return;
 let stored;try{stored=JSON.parse(localStorage.getItem(checkpointKey)||'null')}catch{return}
 if(!stored||stored.key!==p.rotation.key||!Number.isFinite(stored.at)||now<stored.at-3000||now-stored.at>6*3600000)return;
 const item=p.rotation.pool.find(i=>rotationMediaKey(i)===stored.current);
 if(!item||item.directMode||String(item.category).startsWith('religion_coran')||!Number.isFinite(stored.position)||stored.position<0)return;
 const d=durationOf(item);
 if(!d)return; // sans durée vérifiée, ne pas inventer un point de lecture.
 const elapsed=Math.max(0,now-stored.at)/1000+stored.position;
 const availableKeys=new Set(p.rotation.pool.map(rotationMediaKey));
 state.done=new Set((Array.isArray(stored.done)?stored.done:[]).filter(k=>availableKeys.has(k)).slice(0,1000));
 if(elapsed<d-1){
  state.current=stored.current;state.startedAt=now-elapsed*1000-(channelCategory?0:INTRO_SECONDS*1000);state.restored=true;
 }else state.done.add(stored.current);
}
function saveRotationCheckpoint(){
 if(!checkpointAllowed()||!rotationState?.current||rotationState.currentAd||!activeSegment?.rotation||activeSegment.rotation.key!==rotationState.key||!activeSegment.item||activeSegment.item.directMode||String(activeSegment.item.category).startsWith('religion_coran')||rotationMediaKey(activeSegment.item)!==rotationState.current)return;
 const position=playbackPosition();if(!position||!Number.isFinite(position[1])||position[1]<0||!durationOf(activeSegment.item))return;
 try{localStorage.setItem(checkpointKey,JSON.stringify({key:rotationState.key,current:rotationState.current,at:broadcastNow(),position:position[1],done:[...rotationState.done].slice(-1000)}))}catch{}
}
// Une file demeure stable pendant le créneau et les actualisations de la régie.
function resolveRotation(p,now){
 if(!p.rotation)return p;
 const {key,pool}=p.rotation;
 if(!rotationState||rotationState.key!==key){rotationState={key,done:new Set(),failed:new Set(),current:null,startedAt:null,lastFailureAt:0,loop:!!p.rotation.loop,adCursor:0,programmeCount:0,pendingAd:false,currentAd:null,restored:false};restoredRotation(p,rotationState,now);}
 const state=rotationState;
 if(state.currentAd)return {...p,item:state.currentAd,start:state.startedAt};
 if(state.pendingAd){
  state.pendingAd=false;const ads=p.rotation.ads||[],ad=ads[state.adCursor++%ads.length];
  if(ad&&(channelCategory||now+durationOf(ad)*1000<=p.end)){
   state.currentAd=ad;state.startedAt=now;return {...p,item:ad,start:now}
  }
 }
 if(p.rotation.loop&&state.failed.size&&now-state.lastFailureAt>=300000){state.failed.clear();state.done.clear();}
 const viable=pool.filter(i=>!state.failed.has(rotationMediaKey(i))&&!unavailable(i,now));
 let current=viable.find(i=>rotationMediaKey(i)===state.current);
 if(current){const plan={...p,item:current,start:state.startedAt,resumeRotation:!!state.restored};return channelCategory?plan:withIntroduction(plan,now);}
 state.current=null;
 let remaining=viable.filter(i=>!state.done.has(rotationMediaKey(i)));
 if(!remaining.length){
  // Les chaînes thématiques bouclent leur cycle entier ; la chaîne 01 conserve ses règles.
  if(!viable.length||(!p.rotation.loop&&viable.length<2))return {...p,item:null};
  state.done.clear();remaining=viable;
 }
 const music=viable.filter(i=>isMusic(i));
 if(music.length){
  // Mémoriser les clips joués d'un créneau à l'autre et après actualisation de la page.
  if(music.every(i=>musicSeen.has(rotationMediaKey(i)))){for(const i of music)musicSeen.delete(rotationMediaKey(i));saveMusicRotation();}
  const unseen=i=>!isMusic(i)||!musicSeen.has(rotationMediaKey(i));
  const eligible=remaining.filter(unseen);
  if(eligible.length)remaining=eligible;
  else {const fresh=viable.filter(i=>isMusic(i)&&unseen(i));if(fresh.length)remaining=fresh;}
 }
 if(!remaining.length)return {...p,item:null};
 current=remaining[0];
 if(isMusic(current)&&rotationMediaKey(current)===lastMusicKey){const alternative=remaining.find(i=>rotationMediaKey(i)!==lastMusicKey);if(alternative)current=alternative;}
 const mediaKey=rotationMediaKey(current);state.current=mediaKey;state.startedAt=now;state.restored=false;
 if(isMusic(current)){musicSeen.add(mediaKey);lastMusicKey=mediaKey;saveMusicRotation()}
 const plan={...p,item:current,start:now};return channelCategory?plan:withIntroduction(plan,now);
}
function finishRotation(failed=false){
 const state=rotationState;if(!state||activeSegment?.rotation?.key!==state.key)return;
 if(state.currentAd){state.currentAd=null;state.startedAt=null;return}
 const key=state.current;if(key){state.done.add(key);if(failed){state.failed.add(key);state.lastFailureAt=broadcastNow();}
  else if(activeSegment.item?.category!=='publicite'&&activeSegment.rotation.ads?.length){
   state.programmeCount++;state.pendingAd=breakAllowed(activeSegment.item,state.programmeCount-1);
  }
 }
 state.current=null;state.startedAt=null;state.restored=false;
}
let activeSegment=null,failedSegment=null,lastSync=0;
function segmentKey(p){return p&&p.item?p.item.id+'@'+p.start+'-'+(p.rotation?p.rotation.key:p.end):null}
/* Antennes thématiques : boucle complète par catégorie, sans horaire imposé.
   Chaque vidéo va jusqu'à sa fin réelle ; le premier programme ne revient qu'après les autres. */
function themeSlot(t,weather=false,channel=channelCategory){
 const p=parisParts(t),day=Math.floor(Date.UTC(p.year,p.month-1,p.day)/86400000),m=p.hour*60+p.minute;
 const row=weather?(m<720?[360,'Météo PACA',['meteo']]:m<1080?[805,'Météo PACA',['meteo']]:[1135,'Météo PACA',['meteo']]):[0,labels[channel]||'Programme',[channel]];
 if(channel==='religion_mangas'){const w=islamicMangaWindow(t);return {i:w.i,row,start:civilEpoch(p,w.start),end:civilEpoch(p,w.end),day};}
 const musicCycle=!weather&&musicCategories.includes(channel)&&window.YSTVMusicRotation;
 const cycleDay=musicCycle?musicCycle.periodStartDay(day):day;
 const start=civilEpoch(p,musicCycle?(cycleDay-day)*1440:weather?(m<720?0:m<1080?720:1080):0),end=civilEpoch(p,musicCycle?(cycleDay-day+musicCycle.PERIOD_DAYS)*1440:weather?(m<720?720:m<1080?1080:1440):1440);
 return {i:weather?(m<720?0:m<1080?1:2):0,row,start,end,day}
}
const titleOrder=new Intl.Collator('fr',{numeric:true,sensitivity:'base'});
function episodeOrder(item){
 const title=String(item.title||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const match=title.match(/^(.*?)\b(?:saison|s)\s*[-_.]?\s*(\d+)\s*[-_.]?\s*(?:episode|ep|e)\s*[-_.]?\s*(\d+)/i);
 return match?{series:match[1].replace(/[^a-z0-9]+/gi,' ').trim(),season:Number(match[2]),episode:Number(match[3])}:null
}
function themeOrder(items){
 return [...items].sort((a,b)=>{
  if(a.category==='serie'&&b.category==='serie'){
   const x=episodeOrder(a),y=episodeOrder(b);
   if(x&&y)return titleOrder.compare(x.series,y.series)||x.season-y.season||x.episode-y.episode||a.id.localeCompare(b.id,'en')
  }
  return titleOrder.compare(a.title,b.title)||a.id.localeCompare(b.id,'en')
 })
}
function weatherDateMatches(i,date){
 const [y,m,d]=date.split('-');
 const declared=[i.forecastDate,i.broadcastDate,i.scheduledDate,i.date].filter(Boolean).join(' ');
 const title=String(i.title||'');
 return declared.includes(date)||title.includes(date)||title.includes(d+'/'+m+'/'+y)||title.includes(d+'-'+m+'-'+y);
}
function dailyMusicPlan(t,all,channel,slot,base,pool){
 const rotation=window.YSTVMusicRotation;if(!rotation)return null;
 const eligible=uniqueRotationItems(pool).filter(i=>durationOf(i)>0&&rotation.documentedSong(i));
 const period=rotation.periodNumber(slot.day),tracks=rotation.daily(eligible,period,channel);
 if(!tracks.length)return null;
 const spots=rotation.sponsorSpots(all.filter(usableAd));
 const queue=rotation.withSpots(tracks,spots,period),p=cycleAt(queue,t,slot.start,slot.end,base);
 // Ne pas tronquer un titre à minuit : une courte publicité peut occuper l'interstice final.
 if(p.item&&p.start+Math.round(durationOf(p.item)*1000)>slot.end){
  const fit=spots.filter(i=>durationOf(i)*1000<=slot.end-p.start);
  if(fit.length){const q=cycleAt(fit,t,p.start,slot.end,base);if(q.item&&q.start+Math.round(durationOf(q.item)*1000)<=slot.end)return q;}
  return {...base,start:p.start,end:slot.end,item:null};
 }
 return p;
}
function baseThemePlanAt(t,all,channel=channelCategory,preview=false){
 const weather=channel==='meteo',slot=themeSlot(t,weather,channel),label=labels[channel],base={label,slot,start:slot.start,end:slot.end,repeat:false};
 let pool=channel==='publicite'?adCycle(all,slot.day):all.filter(i=>groups.accepts(channel,i.category,i)&&publicSafe(i));
 // Les journaux récents peuvent être rediffusés sur les autres antennes d'information, sans les rebaptiser.
 if(newsChannels.has(channel)){
  pool=pool.filter(i=>editorialItem(i,t));
  if(!pool.some(i=>!unavailable(i,t)))pool=all.filter(i=>currentNewsCategories.has(i.category)&&editorialItem(i,t)&&!unavailable(i,t));
 }
 if(animationContext(channel,base))pool=pool.filter(i=>animationEligible(i,channel,base,t));
 if(musicCategories.includes(channel)){const daily=dailyMusicPlan(t,all,channel,slot,base,pool);return daily?.item?daily:emptyChannelPromo(t,daily||base,channel,all);}
 if(weather){
  // Les bulletins périmés ne reviennent jamais à l'antenne. Prévisions du jour et de demain seulement.
  const day=weatherDate(slot.day),tomorrow=weatherDate(slot.day+1),dates=[day,tomorrow];
  const local=weatherVideos.filter(i=>dates.includes(i.forecastDate)&&publicSafe(i));
  const remote=pool.filter(i=>dates.some(date=>weatherDateMatches(i,date)));
  pool=[...local,...remote];
  if(!pool.length){const fallback=weatherFallbackFor(slot);return fallback?{...base,item:fallback,repeat:true}:emptyChannelPromo(t,base,channel,all)}
 }
 const isReligious=channel==='religion'||channel==='religion_coran'||religion.isBucket(channel);
 const sorted=uniqueRotationItems(channel==='religion'?religion.generalOrder(pool,slot.day):channel==='religion_coran'?religion.generalOrder(pool,slot.day,religion.thematicChannels.filter(ch=>ch.id==='religion_coran')):isReligious?religion.orderItems(pool):channel==='publicite'?pool:preferOwned(themeOrder(pool)));
 if(!sorted.length)return emptyChannelPromo(t,base,channel,all);
 const ads=['publicite',PAID_AD].includes(channel)||newsChannels.has(channel)||animationContext(channel,base)?[]:themeAdsFor(channel,all);
 // Même avec un seul programme, la chaîne le rediffuse après ses intercalaires.
 const key='theme-'+channel+'-continuous'+(weather?'-'+slot.day:'')+(animationContext(channel,base)?'-animation-v1':'')+(channel==='religion_mangas'?'-'+slot.start:'');
 const hasRegie=sorted.some(i=>i.regieMode);
 if(sorted.every(i=>durationOf(i)>0)&&(hasRegie||!(!preview&&rotationState?.key===key&&(rotationState.current||rotationState.currentAd||rotationState.pendingAd))))return cycleAt(interleaveAds(sorted,ads,0,true),t,weather||channel==='religion_mangas'?slot.start:THEME_EPOCH,weather||channel==='religion_mangas'?slot.end:Infinity,base);
 // En attendant les métadonnées réelles, conserver la file complète et ne pas couper la vidéo en cours.
 return {...base,item:sorted[0],rotation:{key,pool:sorted,loop:true,ads}};
}

/* Programmation privée validée par la régie, publiée atomiquement dans le dépôt. */
let regieCatalog=[],directCatalog=[],standardRegieCatalog=[];
const regieOccurrenceCache=new Map();
const regieCivilFmt=new Intl.DateTimeFormat('sv-SE',{
 timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'
});
const regieCivil=t=>regieCivilFmt.format(new Date(t)).replace(' ','T');
const regieMediaPath=/^(?:regie-media|ads|music|weather\/media)\/(?:[a-zA-Z0-9][a-zA-Z0-9_-]*\/)?[a-zA-Z0-9][a-zA-Z0-9_.-]*\.(?:mp4|png|jpe?g|webp)$/i;
function parseRegieItem(i){
 if(!i||!/^regie-[0-9a-f-]{36}$/.test(i.id)||typeof i.title!=='string'||i.published!==true||
    !Object.hasOwn(labels,i.category)||['religion','autre'].includes(i.category)||groups.byId(i.category)||
    !['loop','slot','replay'].includes(i.regieMode)||!publicSafe(i)||window.YSTVMusicRotation.isRetired(i)||window.YSTVMusicRotation.instrumental(i)||isMusic(i)&&!window.YSTVMusicRotation.documentedSong(i))return null;
 const d=durationOf(i);
 if(d<=0||(isAdvertising(i)&&d>60)||(i.category==='meteo'&&(d>300||!/^\d{4}-\d{2}-\d{2}$/.test(i.forecastDate||''))))return null;
 if(i.regieMode==='slot'&&(!Number.isFinite(Date.parse(i.scheduledAt))||!['once','daily','weekly'].includes(i.recurrence)))return null;
 if(i.category==='religion_coran_images'&&!(Number.isInteger(i.religionOrder)&&i.religionOrder>=1&&i.religionOrder<=604))return null;
 if(i.source==='youtube')return i.category!==PAID_AD&&/^[A-Za-z0-9_-]{11}$/.test(i.youtubeId||'')?i:null;
 if(!regieMediaPath.test(i.path||'')||i.path.includes('..'))return null;
 const image=i.source==='regie-image'&&/\.(?:png|jpe?g|webp)$/i.test(i.path);
 if(image&&(!isAdvertising(i)&&i.category!=='religion_coran_images'||d<3||d>30))return null;
 if(!image&&(i.source!=='mp4'||!/\.mp4$/i.test(i.path)))return null;
 return {...i,url:new URL(i.path,location.href).href};
}
function parseDirectLive(raw){
 if(!raw||raw.category!=='live'||raw.regieMode!=='slot'||raw.recurrence!=='once'||!['real','premiere','recorded'].includes(raw.directMode)||!['TP','10','12'].includes(raw.ageRating)||typeof raw.startsAtLocal!=='string'||!Number.isFinite(Date.parse(raw.scheduledAt))||regieCivil(Date.parse(raw.scheduledAt))!==raw.startsAtLocal)return null;
 if(raw.directMode!=='recorded'&&raw.source!=='youtube')return null;
 const item=parseRegieItem({...raw,includeYS1:false,replay:false});if(!item)return null;
 const questions=Array.isArray(raw.questions)?raw.questions.filter(q=>q&&Number.isFinite(q.at)&&q.at>=0&&q.at<durationOf(item)&&Number.isFinite(q.seconds)&&q.seconds>=3&&q.seconds<=30&&typeof q.text==='string'&&q.text.trim()&&q.text.length<=240).slice(0,100):[];
 return {...item,questions,directReplay:raw.replay===true&&(raw.directMode!=='real'||/^[A-Za-z0-9_-]{11}$/.test(raw.replayYoutubeId||''))};
}
function regieOccurrence(item,day){
 const key=item.id+'@'+day;
 if(regieOccurrenceCache.has(key))return regieOccurrenceCache.get(key);
 const first=Date.parse(item.scheduledAt);
 const local=item.startsAtLocal;
 let result=null;
 if(Number.isFinite(first)&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(local||'')){
  const firstDay=local.slice(0,10),targetDay=weatherDate(day);
  if(targetDay===firstDay)result=first;
  else if(targetDay>firstDay&&item.recurrence!=='once'&&
    (item.recurrence!=='weekly'||(Date.parse(targetDay)-Date.parse(firstDay))%604800000===0)){
   const civil=targetDay+local.slice(10)+(local.length===16?':00':'');
   const nominal=Date.parse(civil+'Z');
   const offsets=[nominal-86400000,nominal+86400000].map(time=>Date.parse(regieCivil(time)+'Z')-time);
   const times=offsets.map(offset=>nominal-offset).filter(time=>regieCivil(time)===civil);
   if(times.length)result=Math.min(...times);
  }
 }
 if(regieOccurrenceCache.size>8192)regieOccurrenceCache.clear();
 regieOccurrenceCache.set(key,result);
 return result;
}
function regieAccepts(item,channel){
 if(!channel)return item.includeYS1===true&&item.regieMode!=='replay';
 return channel==='publicite'?isAdvertising(item):groups.accepts(channel,item.category,item);
}
function regieWeatherValid(item,day){
 if(item.category!=='meteo')return true;
 const earliest=item.edition==='lendemain'?weatherDate(day+1):weatherDate(day);
 return item.forecastDate>=weatherDate(day)&&item.forecastDate<=earliest;
}
function regieMediaIdentity(item){return item.url?'url:'+item.url:rotationMediaKey(item)}
function regieConflict(item,list){
 const media=regieMediaIdentity(item);
 const music=musicCategories;
 return list.some(other=>regieMediaIdentity(other)===media&&(
  religion.isBucket(item.category)!==religion.isBucket(other.category)||
  music.includes(item.category)&&music.includes(other.category)&&item.category!==other.category||
  !publicSafe(other)
 ));
}
let cachedRegieSelection=null;
function regieItemsFor(all){
 if(cachedRegieSelection?.legacy===all&&cachedRegieSelection.catalog===regieCatalog)return cachedRegieSelection.items;
 const items=regieCatalog.filter(item=>!regieConflict(item,all));
 cachedRegieSelection={legacy:all,catalog:regieCatalog,items};
 return items;
}
function regiePlanAt(t,all,channel,preview){
 if(!regieCatalog.length)return channel?baseThemePlanAt(t,all,channel,preview):basePlanAt(t,all,preview);
 const regularSlot=channel?themeSlot(t,channel==='meteo',channel):timeSlot(t);
 const day=regularSlot.day;
 const items=regieItemsFor(all);
 const applicable=items.filter(i=>regieAccepts(i,channel)&&regieWeatherValid(i,day)&&(!channel||!animationContext(channel,{slot:regularSlot})||animationEligible(i,channel,{slot:regularSlot},t)));
 let nextStart=Infinity,scheduled=null;
 for(const item of applicable.filter(i=>i.regieMode==='slot')){
  for(const d of [day-1,day,day+1]){
   const start=regieOccurrence(item,d);
   if(start===null)continue;
   if(start>t){nextStart=Math.min(start,nextStart);continue;}
   const lead=introductionFor(item,regularSlot)?INTRO_SECONDS:0;
   const end=start+Math.round((durationOf(item)+lead)*1000);
   if(t<end&&(!scheduled||start>scheduled.start||start===scheduled.start&&item.id<scheduled.item.id)){
    scheduled={item,start,end,label:labels[item.category],slot:regularSlot,repeat:false,regieTimed:true};
   }
  }
 }
 if(scheduled){
  scheduled.end=Math.min(scheduled.end,nextStart);
  return withIntroduction(scheduled,t);
 }
 const rotations=applicable.filter(item=>{
  const first=Date.parse(item.scheduledAt);
  if(Number.isFinite(first)){
   let ready=first;
   if(item.regieMode==='slot')ready+=Math.round((durationOf(item)+(introductionFor(item,regularSlot)?INTRO_SECONDS:0))*1000);
   if(t<ready){nextStart=Math.min(nextStart,ready);return false;}
  }
  return !item.directMode&&(item.regieMode!=='slot'||item.replay&&Boolean(channel));
 });
 // Les spots en rotation peuvent aussi servir d'intercalaire sur les antennes existantes.
 const spots=items.filter(item=>isAdvertising(item)&&item.regieMode==='loop'&&
   (item.includeYS1||channel)&&(!item.scheduledAt||Date.parse(item.scheduledAt)<=t));
 const catalog=[...new Map([...rotations,...spots,...all].map(item=>[item.id,item])).values()];
 const selected=rotations.length?catalog.filter(item=>item.regieMode||!regieConflict(item,rotations)):catalog;
 const plan=channel?baseThemePlanAt(t,selected,channel,preview):basePlanAt(t,selected,preview);
 if(nextStart<=plan.start||nextStart>=plan.end)return plan;
 return {...plan,end:nextStart};
}
function planAt(t,all,preview=false){return ensureContinuity(t,regiePlanAt(t,all,null,preview),null,all)}
// YS Info : véritable antenne unique, météo aux créneaux existants de Paris (pas de sous-chaîne).
function infoWeatherPlan(t,all,preview=false){
 const slot=timeSlot(t);
 if(!slot.row[2].includes('meteo'))return null;
 const candidates=[...all,...regieItemsFor(all).filter(i=>i.category==='meteo'&&(!i.scheduledAt||Date.parse(i.scheduledAt)<=t))];
 const p=basePlanAt(t,candidates,preview);
 if(p?.item?.category==='meteo')return {...p,infoWeather:true};
 // En l'absence de vidéo ou cartes, le texte vérifié du jour reste diffusable ; aucune date ancienne.
 const date=weatherDate(weatherTargetDay(slot)),bulletin=window.YSTVWeatherBulletin?.(date,weatherPart(slot));
 if(!bulletin)return null;
 return {item:{id:'ystv-info-meteo-'+date+'-'+weatherPart(slot),category:'meteo',source:'weather-text',title:slot.row[1],bulletin},start:slot.start,end:slot.end,slot,label:slot.row[1],repeat:true,infoWeather:true};
}
function themePlanAt(t,all,channel=channelCategory,preview=false){
 if(channel==='info'){const weather=infoWeatherPlan(t,all,preview);if(weather)return weather;}
 return ensureContinuity(t,regiePlanAt(t,all,channel,preview),channel,all)
}

/* Guide en lecture seule : aucune lecture en arrière-plan, aucun changement de chaîne. */
function programmeGuide(channelId){
 const channel=channelId==='general'||channelId==='autre'?null:channelId===PAID_AD?'publicite':channelId===MUSIC_INTL?'musique':window.YSTVMusicGenres.tvRoute(groups.canonical(channelId));
 if(channel!==null&&!Object.prototype.hasOwnProperty.call(labels,channel))return {rows:[],note:'Chaîne indisponible.'};
 const now=broadcastNow(),isActive=channel===channelCategory,rows=[];
 const itemOf=p=>p?.item?.programme||p?.item;
 const add=(label,title,at=null)=>{if(title)rows.push({label,title,at:Number.isFinite(at)?at:null});};
 const actual=isActive&&activeId?itemOf(activeSegment):null;
 if(!channel){
  const current=timeSlot(now),plan=planAt(now,playlist,true),item=itemOf(plan);
  add(actual?'En cours':'Créneau en cours',actual?.title||(!plan.rotation&&item?.title)||current.row[1]);
  let cursor=Math.min(current.end,plan.end);
  for(let n=0;n<5;n++){
   const slot=timeSlot(cursor+5),planned=planAt(cursor+5,playlist,true),first=itemOf(planned);
   add(slot.row[1],!planned.rotation&&first?.title&&first.title!==slot.row[1]?first.title:slot.row[1],cursor);
   cursor=Math.max(cursor+1,Math.min(slot.end,planned.end));
  }
  return {rows,note:'Grille YS1 · heure de Paris. Les titres non confirmés restent indiqués par rubrique.'};
 }
 if(!hasLoaded&&!localWeatherAvailable()&&channel!=='publicite')return {rows,note:'Chargement de la programmation…'};
 const p=themePlanAt(now,playlist,channel,true),candidate=itemOf(p);
 if(p.rotation||isActive&&activeSegment?.rotation){
  if(actual)add('En cours',actual.title);
  if(actual&&isActive){const next=followingScheduled();if(next&&next.id!==actual.id)add('À suivre',next.title);}
  const pool=(isActive&&activeSegment?.rotation?.pool)||p.rotation?.pool||[];
  const seen=new Set(rows.map(r=>r.title));
  for(const item of pool){if(rows.length>=5)break;if(!seen.has(item.title)){seen.add(item.title);add('Programme disponible',item.title);}}
  return {rows,note:rows.length?'Horaires non confirmés : la liste dépend de la rotation et des durées réelles.':'Aucun programme publié disponible.'};
 }
 if(actual)add('En cours',actual.title);
 else if(candidate)add('À l’antenne (prévu)',candidate.title);
 let cursor=p.end,previous=(actual||candidate)?.id;
 for(let n=0;n<20&&rows.length<5&&Number.isFinite(cursor)&&cursor>=now&&cursor-now<86400000;n++){
  const next=themePlanAt(cursor+5,playlist,channel,true),item=itemOf(next);
  if(next.rotation)break;
  if(item&&item.id!==previous){add('À suivre',item.title,next.start);previous=item.id;}
  if(next.end<=cursor||!Number.isFinite(next.end))break;
  cursor=next.end;
 }
 return {rows,note:rows.length?'Horaires prévisionnels · heure de Paris.':'Aucun programme publié disponible.'};
}
/* Vue hebdomadaire fondée sur le même moteur de diffusion, sans démarrer de média. */
function weekGuide(channelId,offset=0,full=false){
 const channel=channelId==='general'||channelId==='autre'?null:channelId===PAID_AD?'publicite':channelId===MUSIC_INTL?'musique':window.YSTVMusicGenres.tvRoute(groups.canonical(channelId));
 if(channel!==null&&!Object.prototype.hasOwnProperty.call(labels,channel))return {rows:[],note:'Chaîne indisponible.'};
 if(!hasLoaded)return {rows:[],note:'Chargement de la programmation…'};
 const now=broadcastNow(),p=parisParts(now),d=new Date(Date.UTC(p.year,p.month-1,p.day+Math.max(0,Math.min(6,Number(offset)||0))));
 const civil={year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate()},start=civilEpoch(civil,0),end=civilEpoch(civil,1440);
 const rows=[],seen=new Set();let cursor=full?start:Math.max(start,now),uncertain=false;
 if(cursor>=end)return {rows:[],note:'Journée passée.'};
 for(let i=0;i<(full?300:2)&&cursor<end;i++){
  const plan=channel?themePlanAt(cursor,playlist,channel,true):planAt(cursor,playlist,true);
  const item=plan.item?.programme||plan.item;
  if(plan.rotation){
   uncertain=true;
   if(!channel){rows.push({at:cursor,label:'Créneau · horaires non confirmés',title:timeSlot(cursor).row[1]});}
   else for(const entry of plan.rotation.pool||[]){if(!seen.has(entry.id)){seen.add(entry.id);rows.push({at:null,label:'Disponible en rotation',title:entry.title});if(rows.length>=(full?40:3))break;}}
   if(channel)break;
  }else{
   const title=item?.title||(!channel?timeSlot(cursor).row[1]:'En maintenance');
   const label=!item?'Créneau / attente':cursor<=now&&now<plan.end?'En cours (prévu)':'Programme prévu';
   rows.push({at:Math.max(start,item&&Number.isFinite(plan.start)?plan.start:cursor),label,title});
  }
  let next=plan.end;
  if(!channel)next=Math.min(next,timeSlot(cursor).end);
  if(!Number.isFinite(next)||next<=cursor)break;
  cursor=next;
 }
 return {rows,note:uncertain?'Rotation : horaires non confirmés.':full&&cursor<end&&rows.length>=300?'Horaires prévisionnels · aperçu limité aux 300 premiers événements.':'Horaires prévisionnels · heure de Paris.'};
}
window.YSTVGuide=Object.freeze({get:programmeGuide,week:weekGuide});

function selectedPlanAt(t){return channelCategory?themePlanAt(t,playlist):planAt(t,playlist)}
let recovery=null;
function recoveryPlan(t,p){
 const primaryKey=segmentKey(p);
 if(recovery?.primaryKey===primaryKey&&t<recovery.end&&!unavailable(recovery.item,t))return recovery;
 const channel=channelCategory,category=p.item?.category;
 const scope=i=>channel?groups.accepts(channel,i.category,i):p.slot?.row?.[2]?.includes(i.category);
 const candidates=uniqueRotationItems(playlist.filter(i=>scope(i)&&publicSafe(i)&&!isAdvertising(i)&&!unavailable(i,t)&&i.id!==p.item?.id&&(!isMusic(i)||window.YSTVMusicRotation.documentedSong(i))&&i.category!=='meteo'));
 const eligible=candidates.filter(i=>category!=='meteo'&&!isAdvertising(p.item)&&(!isMusic(p.item)||isMusic(i))&&(!newsContext(channel,p)||editorialItem(i,t))&&(!animationContext(channel,p)||animationEligible(i,channel,p,t)));
 const candidate=preferOwned(themeOrder(eligible))[0];
 const cutoff=Number.isFinite(p.end)&&p.end>t?p.end:t+300000;
 const {rotation,...base}=p;
 if(candidate){
  const d=durationOf(candidate),end=Math.min(cutoff,d>0?t+d*1000:cutoff);
  return recovery={...base,item:candidate,start:t,end,repeat:false,primaryKey,recovery:true};
 }
 return recovery={...continuityPlan(t,base,channel,playlist,true),primaryKey,recovery:true};
}
function scheduledNow(){
 const now=broadcastNow(),raw=resolveRotation(selectedPlanAt(now),now);
 if(!raw?.item){recovery=null;return continuityPlan(now,raw||{},channelCategory,playlist,true);}
 if(segmentKey(raw)===failedSegment||unavailable(raw.item,now))return recoveryPlan(now,raw);
 recovery=null;return raw;
}
function localWeatherAvailable(){
 const now=broadcastNow();
 if(channelCategory==='meteo'){const s=themeSlot(now,true);return weatherVideos.some(i=>[weatherDate(s.day),weatherDate(s.day+1)].includes(i.forecastDate))||!!weatherFallbackFor(s)}
 if(channelCategory==='info')return !!infoWeatherPlan(now,playlist,true);
 if(channelCategory)return false;
 const s=timeSlot(now);return !!(weatherFallbackFor(s)||publishedWeatherFor(s));
}
function offsetFor(p,d){if(!p||!Number.isFinite(d)||d<=0)return 0;const offset=Math.max(0,(broadcastNow()-p.start)/1000);return p.repeat?offset%d:Math.min(offset,Math.max(0,d-.2))}
// Le lecteur YouTube rejoint l'antenne au chargement, mais ne reçoit jamais de seek périodique
// pendant ses interruptions publicitaires ou son buffering. Les vidéos propres restent synchronisées.
let lastNativeSeek=0;
function alignMedia(initial=false){
 if(!activeSegment||!media||(activeSegment.rotation&&(!initial||!activeSegment.resumeRotation)))return;
 try{
  if(media.readyState<1||!Number.isFinite(media.duration)||media.seeking)return;
  const target=offsetFor(activeSegment,media.duration),difference=Math.abs(media.currentTime-target);
  if(initial){if(difference>1){media.currentTime=target;lastNativeSeek=Date.now()}return}
  // Ne jamais réamorcer la mémoire tampon par des seeks répétés en cours de chargement.
  if(media.paused||media.ended||media.readyState<3||difference<6||Date.now()-lastNativeSeek<30000)return;
  let buffered=false;for(let i=0;i<media.buffered.length;i++){if(media.buffered.start(i)<=target&&media.buffered.end(i)>=Math.min(media.duration,target+2)){buffered=true;break}}
  if(buffered){media.currentTime=target;lastNativeSeek=Date.now()}
 }catch{}
}
function youtubePosition(player,id,expected=0){
 try{
  const url=new URL(player.getVideoUrl()),videoId=url.searchParams.get('v')||(url.hostname==='youtu.be'?url.pathname.slice(1):'');
  if(videoId!==id)return null;
  const duration=Number(player.getDuration()),current=Number(player.getCurrentTime());
  if(!Number.isFinite(duration)||duration<=0||duration>86400||!Number.isFinite(current)||current<0)return null;
  if(expected>0&&Math.abs(duration-expected)>Math.max(2,expected*.015))return null;
  return {duration,current};
 }catch{return null}
}
function holdYoutubeTransition(plan,key,force){
 if(force||plan.infoWeather||activeSegment?.infoWeather||plan.animationContinuity||activeSegment?.animationContinuity||plan.newsContinuity||activeSegment?.newsContinuity||plan.regieTimed||activeSegment?.regieTimed||plan.item?.regieMode||activeSegment?.item?.regieMode||!youtubeSession||youtubeSession.ended||!activeSegment||!activeId||key===segmentKey(activeSegment))return false;
 // Les horaires fixes de YS1 restent prioritaires. À l'intérieur d'une tranche (ou d'une
 // chaîne thématique), laisser jusqu'à deux minutes de marge aux transitions du lecteur.
 if((!channelCategory||channelCategory==='religion_mangas')&&plan.slot?.start!==activeSegment.slot?.start)return false;
 const end=activeSegment.end;
 return !Number.isFinite(end)||broadcastNow()<end+120000;
}
function clockTick(force=false){if(guideOnly)return;if(!hasLoaded&&!localWeatherAvailable())return;const p=scheduledNow(),key=segmentKey(p);if(holdYoutubeTransition(p,key,force))return;if(!key)return;if(force||key!==segmentKey(activeSegment)||!activeId){activeSegment=p;play(p.item);return}if(broadcastNow()-lastSync>10000){lastSync=broadcastNow();alignMedia()}}
function followingScheduled(){
 const p=activeSegment||scheduledNow();
 if(p.item?.source==='ystv-intro')return p.item.programme;
 if(p.rotation){
  if(!rotationState?.currentAd&&p.item&&p.item.category!=='publicite'&&p.rotation.ads?.length&&breakAllowed(p.item,rotationState?.programmeCount||0))return p.rotation.ads[(rotationState?.adCursor||0)%p.rotation.ads.length];
 const viable=p.rotation.pool.filter(i=>!rotationState?.failed.has(rotationMediaKey(i))&&rotationMediaKey(i)!==rotationState?.current);
  return viable.find(i=>!rotationState?.done.has(rotationMediaKey(i)))||viable[0]||null
 }
 const next=selectedPlanAt(p.end+5).item;return next?.programme||next
}
function openingProgram(){return scheduledNow().item}
function next(){if(activeSegment?.recovery&&!isAdvertising(activeSegment.item)){noteUnavailable(activeSegment.item);recovery=null;}if(activeSegment?.rotation){finishRotation();clockTick(true);return}if(activeSegment&&!activeSegment.repeat){const remaining=activeSegment.end-broadcastNow();if(remaining>1500){if(activeSegment.recovery){noteUnavailable(activeSegment.item);recovery=null;}else{failedSegment=segmentKey(activeSegment);noteUnavailable(activeSegment.item);}clockTick(true);return}if(remaining>0){clearTimeout(timer);timer=setTimeout(()=>clockTick(),remaining+30);return}}clockTick()}

function failure(token){if(token!==serial)return;noteUnavailable(activeSegment?.item);if(activeSegment?.rotation){finishRotation(true);clockTick(true);return}if(activeSegment?.recovery){recovery=null;}else failedSegment=segmentKey(activeSegment);if(activeCategory==='meteo'){const fallback=weatherFallbackFor(activeSegment?.slot);if(fallback&&activeId!==fallback.id&&!unavailable(fallback)){activeSegment={...activeSegment,item:fallback,repeat:true};play(fallback);return}}clockTick(true)}
const ratingBadge=document.getElementById('age-rating');let ratingTimer=null,ratingShown=-1;
function hideRating(){clearTimeout(ratingTimer);ratingTimer=null;if(ratingBadge)ratingBadge.hidden=true;ratingShown=-1}
function showRating(item,token){if(!ratingBadge||token!==serial||ratingShown===token||['info','flash_info','edition_speciale','publicite',PAID_AD].includes(item.category))return;const age=item.ageRating;if(!['TP','10','12','16','18'].includes(age))return;ratingShown=token;ratingBadge.textContent=age==='TP'?'Tous publics':'−'+age;ratingBadge.setAttribute('aria-label',age==='TP'?'Tous publics':'Déconseillé aux moins de '+age+' ans');ratingBadge.hidden=false;ratingTimer=setTimeout(()=>{ratingBadge.hidden=true},12000)}
const nextNotice=document.getElementById('broadcast-next'),nextTitle=document.getElementById('broadcast-next-title'),flashNotice=document.getElementById('broadcast-flash'),flashTitle=document.getElementById('broadcast-flash-title');
let nextShown=-1,flashTimer=null,observedHour=Math.floor(broadcastNow()/3600000),flashPending=broadcastNow()%3600000<20000;
function hideNextNotice(){if(nextNotice)nextNotice.hidden=true;nextShown=-1}
function hideBroadcastNotices(){hideNextNotice();clearTimeout(flashTimer);if(flashNotice)flashNotice.hidden=true}
const nextArt=el('div','ystv-programme-art');if(nextNotice&&!channelCategory){nextNotice.classList.add('ys1-next-notice');nextNotice.prepend(nextArt);}
function nextLabel(){const next=followingScheduled();if(nextArt){nextArt.hidden=!!channelCategory||!next;if(next&&!channelCategory)programmeArt(nextArt,next.category);}if(nextProgram)nextProgram.textContent=next?.title||'Programme à venir';if(nextTitle){const end=activeSegment?.end??scheduledNow().end;const clock=activeSegment?.rotation?'':new Intl.DateTimeFormat('fr-FR',{timeZone:ZONE,hour:'2-digit',minute:'2-digit'}).format(new Date(end))+' · ';nextTitle.textContent=next?clock+(labels[next.category]||'Programme')+' — '+next.title:'';}if(!next&&nextNotice)nextNotice.hidden=true}
function nextJournal(){return playlist.filter(i=>i.category==='flash_info'&&publicSafe(i)).sort((a,b)=>a.id.localeCompare(b.id))[0]||null}
function playbackPosition(){if(media&&!media.paused&&!media.ended)return [media.duration,media.currentTime];if(yt&&youtubeSession)try{if(yt.getPlayerState()===1){const p=youtubePosition(yt,youtubeSession.videoId,durationOf(youtubeSession.item));if(p){youtubeSession.started=true;youtubeSession.learnFromPlaying?.(yt,p);return [p.duration,p.current]}}}catch{}return null}
function broadcastTick(){
 const hour=Math.floor(broadcastNow()/3600000);if(hour!==observedHour){observedHour=hour;flashPending=true}
 if(!activeCategory||activeCategory==='publicite')return;
 const position=playbackPosition();if(!position)return;
 const [duration,current]=position,remaining=activeSegment&&!activeSegment.rotation?Math.max(0,(activeSegment.end-broadcastNow())/1000):duration-current;
 if(!Number.isFinite(duration)||duration<=0||!Number.isFinite(current))return;
 if(nextNotice&&nextShown!==serial&&remaining>0&&remaining<=30&&followingScheduled()&&followingScheduled().id!==activeId){nextLabel();nextNotice.hidden=false;nextShown=serial}
 if(flashPending&&broadcastNow()%3600000<20000&&flashNotice&&flashTitle&&remaining>2){const journal=nextJournal();if(journal){flashPending=false;flashTitle.textContent=journal.title;flashNotice.hidden=false;clearTimeout(flashTimer);flashTimer=setTimeout(()=>{flashNotice.hidden=true},15000)}}
}

function api(){if(window.YT?.Player)return Promise.resolve(window.YT);if(ytReady)return ytReady;ytReady=new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('YouTube non disponible')),15000);window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);resolve(window.YT)};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{clearTimeout(timeout);reject(Error('YouTube non disponible'))};document.head.append(s)}).catch(e=>{ytReady=null;throw e});return ytReady}
const introArtCategories=['film','serie','telefilm','shortcom','documentaires','animation','spectacles','evenements','archives','info','flash_info','edition_speciale','reportage','live','magazines','jeux','divertissement','telerealite','musique','sports','meteo','service','cuisine','bricolage','formats_courts','sciences','jeunesse','weekend','soutien_scolaire','infotainment','docufiction','publicite','autre'];
const introArtBounds=[[[0,335,672,1008,1344,1672],0,144],[[0,335,672,1008,1344,1672],144,288],[[0,335,672,1008,1344,1672],288,430],[[0,334,672,1007,1344,1672],430,561],[[0,334,666,1007,1344,1672],561,683],[[0,334,666,1007,1344,1672],683,807],[[0,420,837,1255],807,941]];
function programmeArt(node,category){
 const index=introArtCategories.indexOf(category==='mecanique'?'bricolage':category);
 if(musicCategories.includes(category)){node.className='ystv-programme-art';node.style.backgroundImage="linear-gradient(#07152766,#071527cc),url('promos/music-duo.png?v=1')";node.style.backgroundSize='cover,200% auto';node.style.backgroundPosition='center,'+(category===MUSIC_ORIENT?'left center':'right center');node.textContent=labels[category];return;}
 node.className='ystv-programme-art';node.style.backgroundImage='';node.style.backgroundSize='';node.style.backgroundPosition='';node.textContent='';
 if(index>=0){const r=Math.floor(index/5),c=index%5,[xs,y0,y1]=introArtBounds[r],x=xs[c]+2,y=y0+2,w=xs[c+1]-xs[c]-4,h=y1-y0-4;
 node.style.backgroundImage='var(--replay-art)';node.style.backgroundSize=(1672/w*100)+'% '+(941/h*100)+'%';node.style.backgroundPosition=(x/(1672-w)*100)+'% '+(y/(941-h)*100)+'%';}
 else if(religion.isBucket(category)){node.style.backgroundImage="url('religion.webp?v=2')";node.style.backgroundSize='cover';node.style.backgroundPosition='center';}
 else node.textContent=labels[category]||'YS1';
}
function directOverlay(item,token){
 if(!item.directMode)return;
 const box=el('div');box.style.cssText='position:absolute;z-index:9;left:2%;top:3%;max-width:76%;display:flex;gap:8px;align-items:center;color:white;font:700 clamp(10px,1.5vw,16px) system-ui;pointer-events:none';
 const label=el('span','',({real:item.sourceName?'DIRECT · '+item.sourceName:'DIRECT RÉEL · flux YouTube',premiere:'PREMIÈRE INTERACTIVE · préenregistrée',recorded:'ÉMISSION ENREGISTRÉE'})[item.directMode]);
 label.style.cssText='background:#101827e8;padding:5px 9px;border-radius:4px';box.append(label);
 if(item.directMode!=='recorded'&&item.source==='youtube'){
  const chat=el('a','',item.sourceName?'Source officielle':'Chat YouTube');chat.href='https://www.youtube.com/watch?v='+item.youtubeId;chat.target='_blank';chat.rel='noopener noreferrer';chat.style.cssText='pointer-events:auto;background:#143d52;color:white;padding:5px 9px;border-radius:4px';box.append(chat);
 }
 const question=el('div');question.hidden=true;question.style.cssText='position:absolute;z-index:9;left:3%;bottom:12%;max-width:80%;background:#101827ed;color:white;border-left:3px solid #65e8ff;padding:7px 12px;font:600 clamp(12px,2vw,22px) system-ui;pointer-events:none;overflow-wrap:anywhere';
 playerBox.append(box,question);
 function update(){
  if(token!==serial)return;
  let elapsed=(broadcastNow()-(activeSegment?.start??broadcastNow()))/1000;
  if(item.directMode==='recorded'){if(media)elapsed=media.currentTime;else if(yt)try{elapsed=yt.getCurrentTime()}catch{}}
  const q=(item.questions||[]).find(q=>elapsed>=q.at&&elapsed<q.at+q.seconds);
  question.hidden=!q;question.textContent=q?'QUESTION PRÉPARÉE — '+q.text:'';
 }
 update();directOverlayTimer=setInterval(update,250);
}
function renderIntroduction(item,token){
 playBlocked=false;
 const screen=el('section','ystv-intro'),art=el('div',''),name=el('p','ystv-intro-title',item.title),label=el('div','ystv-intro-label',item.introLabel);
 programmeArt(art,item.category);screen.append(label,art,name);playerBox.append(screen);
 timer=setTimeout(()=>{if(token===serial)clockTick()},Math.max(1,(activeSegment?.end??broadcastNow()+INTRO_SECONDS*1000)-broadcastNow()+20));
}
async function play(item){if(!playerBox||!item)return;playerBox.classList.remove('landscape-standby');const token=++serial;stop();cancelMetadataProbe?.();audioBlocked=false;playBlocked=false;lastAudioGesture=0;hideNextNotice();activeId=item.id;activeCategory=item.category;if(isAdvertising(item))lastAd=item.id;else lastProgramme=item.id;playerBox.replaceChildren();playBlocked=false;
 if(badge)badge.textContent=isAdvertising(item)?'Publicité':'À l’antenne';status('À l’antenne : '+item.title+' · Heure de Paris');nextLabel();directOverlay(item,token);
 if(item.source==='ystv-news-standby'){renderNewsStandby();return}
 if(item.source==='ystv-animation-standby'){renderAnimationStandby(item);return}
 if(item.source==='ystv-intro'){renderIntroduction(item,token);return}
 if(item.source==='ystv-promo'){renderPriorityPromo(item,token);return}
 if(item.source==='ystv-channel-promo'||item.source==='ystv-group-promo'){renderChannelPromo(item,token);return}
 if(isAdvertising(item)&&item.id!==groupPromo.id){const label=el('span','','PUBLICITÉ');label.style.cssText='position:absolute;left:12px;top:12px;z-index:4;padding:6px 10px;background:#06101de8;border:1px solid #65e8ff80;border-radius:6px;color:white;font:700 12px system-ui;letter-spacing:.08em;pointer-events:none';playerBox.append(label)}
 if(item.source==='weather-text'){
   playBlocked=false;const b=item.bulletin,rows=Array.isArray(b.rows)?b.rows:[],frame=el('section');
   frame.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:clamp(5px,1.3vh,14px);padding:4%;box-sizing:border-box;background:linear-gradient(130deg,#08182b,#174369);color:white;font-family:system-ui;overflow:auto';
   const header=el('strong','','YS INFO · MÉTÉO PACA');header.style.cssText='color:#a5eaff;font:800 clamp(16px,3vw,34px)/1.1 system-ui';
   const date=el('p','',b.label+' · '+b.title);date.style.cssText='margin:0;font:600 clamp(12px,1.8vw,22px)/1.2 system-ui';
   const body=el('div'),footer=el('small','','');footer.style.cssText='color:#cae4f7;font-size:clamp(10px,1.2vw,15px)';
   if(typeof b.source==='string'&&/^https?:\/\//.test(b.source)){const link=el('a','','Source des prévisions');link.href=b.source;link.target='_blank';link.rel='noopener noreferrer';link.style.color='inherit';footer.append(link);}else footer.textContent='Prévisions vérifiées · YS.TV';
   frame.append(header,date,body,footer);playerBox.append(frame);
   const pages=[['Synthèse',b.summary||b.title],...rows].filter(row=>Array.isArray(row)&&row.length>=2);
   function render(){if(token!==serial)return;const elapsed=Math.max(0,broadcastNow()-(activeSegment?.slot?.start??broadcastNow())),page=pages[Math.floor(elapsed/24000)%pages.length];
    const h=el('h2','',String(page[0]));h.style.cssText='margin:3px 0 8px;font:800 clamp(14px,2.4vw,27px)/1.2 system-ui';body.replaceChildren(h);
    const list=el('div');list.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:5px 17px;font:500 clamp(11px,1.35vw,18px)/1.25 system-ui';
    for(const entry of String(page[1]).split(/\s*;\s*/)){const p=el('div','',entry);p.style.cssText='border-top:1px solid #ffffff36;padding:3px 0';list.append(p);}body.append(list);timer=setTimeout(render,24000-elapsed%24000);
   }render();return;
 }
 if(item.source==='weather-slides'){
   playBlocked=false;
   const picture=el('img');picture.alt=item.title;picture.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#071527';playerBox.append(picture);
   const interval=15000;
   function show(){if(token!==serial)return;const elapsed=Math.max(0,broadcastNow()-(activeSegment?.slot?.start??broadcastNow()));const index=Math.floor(elapsed/interval)%item.slides.length;picture.src=item.slides[index];timer=setTimeout(show,interval-elapsed%interval)}
   picture.onerror=()=>{if(token===serial)failure(token)};
   show();return;
 }
 if(item.source==='quran-page'){
 playBlocked=false;
 const pic=el('img');pic.alt=item.title;pic.style.cssText='position:absolute;inset:0;width:100%;height:calc(100% - 30px);object-fit:contain;background:#fff';
 const caption=el('span','',item.title+' · Source : QuranHub');caption.style.cssText='position:absolute;left:0;right:0;bottom:0;height:30px;text-align:center;background:#071527;color:#fff;padding:5px;font:600 clamp(10px,1vw,17px) system-ui;pointer-events:none;box-sizing:border-box';
 playerBox.append(pic,caption);pic.onload=()=>{if(token!==serial)return;failures=0;clearTimeout(timer);timer=setTimeout(()=>{if(token===serial)next()},activeSegment&&!activeSegment.rotation?Math.max(1,activeSegment.end-broadcastNow()):item.duration*1000)};pic.onerror=()=>failure(token);timer=setTimeout(()=>{if(token===serial)failure(token)},12000);pic.src=item.url;return;
 }
 if(item.source==='banner'||item.source==='regie-image'){const pic=el('img');pic.alt=item.title;pic.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#071527';pic.onload=()=>{if(token!==serial)return;failures=0;clearTimeout(timer);timer=setTimeout(()=>{if(token===serial)next()},activeSegment&&!activeSegment.rotation?Math.max(1,activeSegment.end-broadcastNow()):item.duration*1000)};pic.onerror=()=>failure(token);playerBox.prepend(pic);timer=setTimeout(()=>{if(token===serial)failure(token)},10000);pic.src=item.url;return}
 if(item.source==='audio'||item.source==='mp4'){armStartupWatchdog(token);const video=el(item.source==='audio'?'audio':'video','');if(item.source==='audio'){const frame=el('section');frame.style.cssText='position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;padding:8%;color:white;background:linear-gradient(#07152799,#071527ee),url("promos/music-duo.png") center/cover';const brand=el('strong','',labels[channelCategory]||'YS MUSIC');brand.style.cssText='font:700 clamp(16px,3vw,32px) system-ui;color:#65e8ff';const title=el('p','',item.title);title.style.cssText='font:700 clamp(20px,5vw,52px) system-ui';if(Number.isInteger(item.coverIndex)&&item.coverIndex>=0&&item.coverIndex<9&&!item.externalOpen){const cover=el('div');cover.style.cssText='width:min(39vh,46vw,300px);aspect-ratio:1;background:url("music/user-covers-20261229.webp?v=1") '+(item.coverIndex%3*50)+'% '+(Math.floor(item.coverIndex/3)*50)+'%/300% 300%;border-radius:8px;box-shadow:0 6px 24px #0009';frame.style.padding='3%';brand.style.font='700 clamp(13px,2vw,24px) system-ui';title.style.cssText='font:700 clamp(15px,3vw,34px) system-ui;margin:4px 0';frame.append(brand,cover,title)}else frame.append(brand,title);if(item.artist)frame.append(el('span','',item.artist));if(item.externalOpen){const credit=el('a','','Wikimedia Commons · '+item.license+' · enregistrement non modifié');credit.href=item.sourceUrl;credit.target='_blank';credit.rel='noopener noreferrer';credit.style.cssText='color:#bcecff;font:500 clamp(10px,1.3vw,16px) system-ui;margin-top:8px';frame.append(credit);}playerBox.append(frame);video.style.display='none';}video.src=item.url;video.autoplay=false;video.playsInline=true;video.muted=actualMute();video.defaultMuted=actualMute();video.volume=1;video.controls=false;video.disablePictureInPicture=true;video.preload='auto';disableVideoCaptions(video);video.textTracks?.addEventListener?.('addtrack',()=>disableVideoCaptions(video));video.textTracks?.addEventListener?.('change',()=>disableVideoCaptions(video));video.oncontextmenu=e=>e.preventDefault();video.onloadedmetadata=()=>{if(token===serial){disableVideoCaptions(video);learnDuration(item,video.duration);alignMedia(true)}};video.onended=()=>{if(token===serial){failures=0;next()}};video.onerror=()=>failure(token);video.onplaying=()=>{if(token===serial){failures=0;playBlocked=false;audioPlaying(token);showRating(item,token)}};media=video;playerBox.append(video);playNative(video,token);return}
 armStartupWatchdog(token);const host=el('div');host.id='ystv-youtube-'+token;host.style.cssText='position:absolute;inset:0;width:100%;height:100%';playerBox.append(host);
 try{const YT=await api();if(token!==serial)return;
 const session={item,videoId:item.youtubeId,ended:false,started:false,mutedFallback:false,metadataTimer:null};youtubeSession=session;
 const mangaCaptions=islamicMangaCaptions(item);
 const startAt=['real','premiere'].includes(item.directMode)?0:activeSegment&&(!activeSegment.rotation||activeSegment.resumeRotation)?Math.max(0,Math.floor(offsetFor(activeSegment,durationOf(item)))):0;
 const learnFromPlaying=(player,p)=>{
  if(item.directMode==='real'||durationOf(item)>0||session.metadataTimer||!p)return;
  session.metadataTimer=setTimeout(()=>{
   session.metadataTimer=null;
   if(token!==serial||youtubeSession!==session||session.ended)return;
   try{if(player.getPlayerState()!==1)return;const q=youtubePosition(player,item.youtubeId);if(q&&Math.abs(q.duration-p.duration)<.5&&q.current>p.current+.5)learnDuration(item,q.duration)}catch{}
  },5000);
 };
 session.learnFromPlaying=learnFromPlaying;
 const complete=(player,allowUnknown=false)=>{
  if(token!==serial||youtubeSession!==session||session.ended)return;
  const expected=durationOf(item),p=youtubePosition(player,item.youtubeId,expected);
  // Un changement d'état sans position de fin fiable n'est pas une fin de programme.
  if(!p||!session.started||p.current<p.duration-2)return;
  if(expected<=0&&!allowUnknown)return; // sans métadonnées confirmées, attendre une fin stable avant de passer au suivant.
  session.ended=true;failures=0;next();
 };
 yt=new YT.Player(host,{videoId:item.youtubeId,host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',
 playerVars:{autoplay:0,disablekb:1,playsinline:1,...youtubeCaptionPreferences(item),rel:0,fs:0,...(item.directMode==='real'?{}:{start:startAt}),origin:location.origin},
 events:{
  onReady:e=>{
   if(token!==serial||youtubeSession!==session)return;
   if(!mangaCaptions)disableYoutubeCaptions(e.target);
   try{e.target.getIframe().setAttribute('allow','autoplay; encrypted-media; fullscreen; picture-in-picture')}catch{}
   try{if(actualMute())e.target.mute();else if(e.target.isMuted())e.target.unMute()}catch{}
   e.target.playVideo();
   // Pas de commande de relance en boucle : une lecture qui charge est laissée intacte.
   if(!session.started)timer=setTimeout(()=>{if(token===serial&&youtubeSession===session&&!session.started){try{if([-1,2,5].includes(e.target.getPlayerState()))playBlocked=true}catch{}}},8000);
  },
  onApiChange:e=>{if(token===serial&&youtubeSession===session&&!mangaCaptions)disableYoutubeCaptions(e.target)},
  onStateChange:e=>{
   if(token!==serial||youtubeSession!==session)return;
   if(e.data===2&&session.started)notifyViewerActivity();
   if(e.data===0&&item.directMode==='real'){next();return;}
    if(e.data===0){complete(e.target);if(!session.ended)setTimeout(()=>{if(token===serial&&youtubeSession===session&&e.target.getPlayerState()===0)complete(e.target,true)},12000)}
   else if(e.data===1){
    failures=0;clearTimeout(timer);audioPlaying(token);
    const p=youtubePosition(e.target,item.youtubeId,durationOf(item));
    if(p){if(session.started)notifyViewerActivity();session.started=true;showRating(item,token);learnFromPlaying(e.target,p)}
   }
  },
  onAutoplayBlocked:e=>{
   if(token!==serial||youtubeSession!==session)return;
   if(!actualMute()&&!session.mutedFallback){
    session.mutedFallback=true;audioBlocked=true;applyAudio();
    try{if(e.target.getPlayerState()!==1)e.target.playVideo()}catch{playBlocked=true}
   }else playBlocked=true;
  },
  onError:()=>failure(token)
 }});
 }catch{failure(token)}
}
/* Une bibliothèque commune : les anciens replays publics deviennent les programmes des chaînes.
   Aucun déplacement ni duplication du fichier à la régie. Une publication future reste verrouillée jusqu'à startsAt. */
// Mesure de métadonnées seulement : aucun clip n'est lancé en arrière-plan.
const probing=new Map();let probeRunning=false,cancelMetadataProbe=null;
async function probeDuration(item){
 if(activeId)return;
 if(item.source==='mp4'){
  await new Promise(resolve=>{const video=document.createElement('video');video.preload='metadata';video.muted=true;let done=false;const finish=()=>{if(done)return;done=true;if(cancelMetadataProbe===finish)cancelMetadataProbe=null;clearTimeout(timeout);video.onloadedmetadata=null;video.onerror=null;video.removeAttribute('src');video.load();resolve()};const timeout=setTimeout(finish,10000);cancelMetadataProbe=finish;video.onloadedmetadata=()=>{learnDuration(item,video.duration);finish()};video.onerror=finish;video.src=item.url;});
 }else if(item.source==='youtube')try{
  const YT=await api();if(activeId)return;
  await new Promise(resolve=>{const holder=el('div');holder.style.cssText='position:fixed;left:-10000px;top:0;width:240px;height:240px;pointer-events:none';holder.setAttribute('aria-hidden','true');const host=el('div');holder.append(host);document.body.append(holder);let player,done=false,poll=null;const finish=()=>{if(done)return;done=true;if(cancelMetadataProbe===finish)cancelMetadataProbe=null;clearTimeout(timeout);clearInterval(poll);try{player?.destroy()}catch{}holder.remove();resolve()};const timeout=setTimeout(finish,12000);cancelMetadataProbe=finish;const measure=()=>{try{if(player?.getPlayerState()!==5)return;const p=youtubePosition(player,item.youtubeId);if(p){learnDuration(item,p.duration);finish()}}catch{}};try{player=new YT.Player(host,{host:'https://www.youtube-nocookie.com',width:240,height:240,playerVars:{autoplay:0,controls:0,playsinline:1,origin:location.origin},events:{onReady:e=>{if(done)return;try{e.target.cueVideoById(item.youtubeId);poll=setInterval(measure,300)}catch{finish()}},onStateChange:measure,onError:finish}})}catch{finish()}});
 }catch{}
}
async function primeDurations(items){
 if(probeRunning||activeId)return;probeRunning=true;
 try{
  const pending=uniqueRotationItems(items.filter(i=>publicSafe(i)&&!durationOf(i)&&['mp4','youtube'].includes(i.source)&&(!channelCategory||(channelCategory==='publicite'?isAdvertising(i):groups.accepts(channelCategory,i.category,i)))));
  for(let n=0;n<pending.length;n+=1){
   if(activeId)break;
   await Promise.all(pending.slice(n,n+1).map(async i=>{const key=rotationMediaKey(i);if(durationOf(i)||(probing.get(key)||0)>broadcastNow()-300000)return;probing.set(key,broadcastNow());await probeDuration(i);}));
  }
 }finally{probeRunning=false}
}
const publicCatalogs=new Map();
let catalogRequest=null;
function publishedForAntenna(i,now){
 if(!i||typeof i.title!=='string')return false;
 const state=String(i.status??i.state??'').toLowerCase(),visibility=String(i.visibility??'').toLowerCase();
 if(['draft','brouillon','unpublished','private','deleted','archived','pending','disabled'].includes(state)||['private','draft','hidden'].includes(visibility)||i.published===false||i.isPublished===false||i.draft===true||i.isDraft===true)return false;
 if(i.onAir===false&&i.replay===false)return false;
 for(const starts of [i.startsAt,i.publishAt,i.scheduledAt].filter(Boolean)){const when=Date.parse(starts);if(!Number.isFinite(when)||when>now)return false}
 return true;
}
function ratingLevel(i){const value=String(i.ageRating??i.age_rating??'').replace(/^[-−]/,'');return ['10','12','16','18'].includes(value)?Number(value):0}
// Le titre préparé par la régie GitHub indique la chaîne et l'émission, même si
// le catalogue propriétaire ne possède pas encore de champ spécifique pour la chaîne.
function routePublication(raw){
 const m=String(raw.title||'').match(/^\s*\[YSTV:([a-z_]+):([^\]]{0,240})\]\s*/);
 if(m?.[1]===PAID_AD&&(!isAdvertising(raw)||raw.provisional||!['mp4','banner'].includes(raw.source)))return null;
 if(!m||m[1]==='religion'||groups.byId(m[1])||religion.isBucket(m[1])||!Object.prototype.hasOwnProperty.call(labels,m[1]))return raw;
 try{const showTitle=decodeURIComponent(m[2]).trim(),title=raw.title.slice(m[0].length).trim();if(!title||!showTitle||showTitle.length>120)return m[1]===PAID_AD?null:raw;return {...raw,category:m[1],showTitle,title};}catch{return m[1]===PAID_AD?null:raw}
}
// Une ancienne publication sans classification reste disponible dans YS1, sans classement arbitraire.
// Classement initial des publications déjà présentes dans la régie (titres/indices de style), modifiable via le préfixe de publication ou les métadonnées explicites.
const legacyMusicRouting=Object.freeze({"fdd9bbfb-ace5-4053-a5df-680603283c8f":"musique_orient","f8ec46fa-404e-4159-8c94-0e0247279b6d":"musique_orient","b7adb20a-164d-47da-955e-0ffacdf8465a":"musique_orient","fde036f1-edc3-47ad-9854-5afe2a0494a5":"musique_orient","1b142700-9ddf-4ff6-ae4c-3f30dac8f959":"musique_international","49d0fabc-9f3e-439f-a902-3e3f771c0bba":"musique_international","1b2fbda5-0524-44bd-877f-629f21ebb6b4":"musique_international","2ced3954-05af-46a3-b635-3ac8e9a1d9d4":"musique_international","07fb5e17-6220-4b8c-a182-54e0a4fb538f":"musique_international"});
function classifyMusic(item){
 if(!isMusic(item))return item;
 if([MUSIC_RAP,MUSIC_POP,MUSIC_ORIGINAL,...window.YSTVMusicGenres.genres.filter(g=>g.art>=5||g.pattern).map(g=>g.category)].includes(item.category))return item;
 const norm=v=>String(v||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const explicit=norm(item.musicChannel??item.music_channel??item.musicRegion??item.music_region);
 const genre=norm(item.genre??item.musicGenre??item.music_genre);
 const country=norm(item.artistCountry??item.artist_country??item.musicCountry??item.music_country??item.country);
 const original=item.isOriginal===true||item.ownerOriginal===true||/^(musique_original|original|creation originale|ys music original)$/.test(explicit);
 let category;
 if(item.category===MUSIC_ORIENT)category=MUSIC_ORIENT;
 else if(/^(musique_rap_rnb|rap|rnb|r&b|hip hop|hip-hop|ys music rap & rnb)$/.test(explicit)||/\brap\b|\btrap\b|hip[- ]?hop|r\s*&\s*b|\brnb\b/.test(genre))category=MUSIC_RAP;
 else if(/^(musique_pop_kpop|pop|k-pop|kpop|ys music pop & k-pop)$/.test(explicit))category=MUSIC_POP;
 else if(/^(orient|oriental|orientale|arabe|arabic|maghreb|musique_orient|ys music orient|ys music oriental)$/.test(explicit)||/rai|chaabi|gnawa|gnaaoua|andalou|musique arabe|arabic pop|pop arabe|musique orientale/.test(genre))category=MUSIC_ORIENT;
 else if(/pop/.test(genre))category=MUSIC_POP;
 else if(/^(ma|dz|tn|ly|eg|mr|lb|sy|iq|jo|ps|sa|ae|qa|kw|om|bh|ye|sd|morocco|maroc|algeria|algerie|tunisia|tunisie|libye|egypt|egypte|liban|syrie|irak|jordanie|palestine|arabie saoudite)$/.test(country)||legacyMusicRouting[item.id]===MUSIC_ORIENT)category=MUSIC_ORIENT;
 // Les anciennes musiques sans style vérifié restent dans l'antenne généraliste.
 return {...item,...(category?{category}:{}),...(original?{ownerOriginal:true}:{})};
}
function combinePublishedCatalogs(catalogs,now){
 const accepted=[];const restrictions=new Map();
 for(const catalog of catalogs)for(const raw of catalog){
  if(!publishedForAntenna(raw,now))continue;
  const routed=routePublication(raw);if(!routed)continue;const item=religion.normalize(classifyMusic(routed));
  if(!item||!Object.prototype.hasOwnProperty.call(labels,item.category)||item.category==='religion'||groups.byId(item.category)||!valid(item)||window.YSTVMusicRotation.isRetired(item)||window.YSTVMusicRotation.instrumental(item)||isMusic(item)&&!window.YSTVMusicRotation.documentedSong(item))continue;
  accepted.push(item);
  const key=rotationMediaKey(item),rating=ratingLevel(item);
  if(rating>(restrictions.get(key)||0))restrictions.set(key,rating);
 }
 // Le même lien ou fichier ne doit pas revenir deux fois dans une chaîne simplement parce que deux titres l'utilisent.
 const ids=new Set(),mediaKeys=new Set(),result=[];
 const religiousSources=new Set(accepted.filter(i=>religion.isBucket(i.category)).map(rotationMediaKey));
 for(const item of accepted){
  const mediaKey=rotationMediaKey(item),key=item.category+'|'+mediaKey;
  if(religiousSources.has(mediaKey)&&['publicite','autre'].includes(item.category))continue;
  if(ids.has(item.id)||mediaKeys.has(key))continue;
  ids.add(item.id);mediaKeys.add(key);
  const rating=restrictions.get(mediaKey)||0;
  result.push(rating>ratingLevel(item)?{...item,ageRating:String(rating)}:item)
 }
 return result;
}
async function loadPlaylist(){
 if(catalogRequest)return catalogRequest;
 catalogRequest=(async()=>{
  const sources=['music','open-media','playlist','replays','ads','religion-youtube','provisional-youtube','regie-programmes','direct-live'];
  const results=await Promise.allSettled(sources.map(async name=>{
   const local=name==='music'||name==='open-media'||name==='ads'||name==='religion-youtube'||name==='provisional-youtube'||name==='regie-programmes'||name==='direct-live';
   const r=await fetch(local?name+'.json':YSTV_HOST+'/api/ystv/'+name,{cache:'no-store',credentials:'omit'});
   if(!r.ok)throw Error(name);
   const data=await r.json();if(!Array.isArray(data.items))throw Error(name);
   if(name==='direct-live'){
     if(data.schemaVersion!==1)throw Error(name);
     directCatalog=data.items.map(parseDirectLive).filter(Boolean);regieCatalog=[...standardRegieCatalog,...directCatalog];regieOccurrenceCache.clear();return;
    }
    if(name==='regie-programmes'){
    if(data.schemaVersion!==1)throw Error(name);
    standardRegieCatalog=data.items.map(parseRegieItem).filter(Boolean);regieCatalog=[...standardRegieCatalog,...directCatalog];regieOccurrenceCache.clear();return;
   }
   // Les vidéos extérieures sont des liens YouTube explicitement sélectionnés, jamais des copies.
   publicCatalogs.set(name,name==='music'?data.items.map(parseLocalMusic).filter(Boolean):name==='open-media'?data.items.map(i=>window.YSTVOpenMedia?.parse(i)).filter(i=>i?.mediaType==='music'):name==='ads'?data.items.map(parseLocalAd).filter(Boolean):name==='religion-youtube'?data.items.filter(i=>i.source==='youtube'&&religion.isBucket(i.category)&&i.published===true):name==='provisional-youtube'?data.items.filter(i=>i.source==='youtube'&&i.provisional===true&&i.published===true):data.items);
  }));
  if(results.every(r=>r.status==='rejected')&&!hasLoaded&&!['religion','religion_coran','religion_coran_images'].includes(channelCategory)){
   hasLoaded=true;if(!guideOnly)clockTick();
   return;
  }
  const now=broadcastNow();
  const ownedCatalogs=sources.filter(name=>name!=='provisional-youtube'&&name!=='regie-programmes'&&name!=='direct-live').map(name=>publicCatalogs.get(name)||[]);
  const owned=combinePublishedCatalogs(ownedCatalogs,now);
  const ownedCount=new Map();for(const i of owned.filter(publicSafe))ownedCount.set(i.category,(ownedCount.get(i.category)||0)+1);
  // Compléter les petites bibliothèques sans écarter les publications du propriétaire.
  const excluded=new Set(['film','serie',...musicCategories,'meteo','publicite',PAID_AD,'autre','religion_coran_audio','religion_coran_images']);
  const provisional=(publicCatalogs.get('provisional-youtube')||[]).filter(i=>
   (
    (!excluded.has(i.category)&&(ownedCount.get(i.category)||0)<(religion.isBucket(i.category)?6:10))||
    (!musicCategories.includes(i.category)&&i.source==='youtube'&&i.curatedCollection==='yst-enrichissement-continu-2026-12-29')||
    (musicCategories.includes(i.category)&&i.category!==MUSIC_ORIGINAL&&i.source==='youtube'&&window.YSTVMusicRotation.verifiedVocal(i)&&window.YSTVMusicRotation.documentedSong(i)&&i.license==='CC0-1.0'&&i.distributionAuthorized===true&&typeof i.licenseSourceUrl==='string'&&durationOf(i)>0)||
    (['cuisine','bricolage','mecanique'].includes(i.category)&&i.source==='youtube'&&i.curatedCollection==='yst-enrichissement-2026-12-29'&&durationOf(i)>0)
   )&&
   (!i.expiresAt||(Number.isFinite(Date.parse(i.expiresAt))&&Date.parse(i.expiresAt)>now)));
  const pageNumbers=new Set(owned.filter(i=>i.category==='religion_coran_images').map(i=>i.religionOrder));
  const pages=typeof religion.quranPages==='function'?religion.quranPages().filter(i=>!pageNumbers.has(i.religionOrder)):[];
  playlist=combinePublishedCatalogs([...ownedCatalogs,provisional,pages],now);
  hasLoaded=true;if(!guideOnly){renderSchedule();clockTick();nextLabel();primeDurations(playlist)}
 })().finally(()=>{catalogRequest=null});
 return catalogRequest
}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==window.parent||typeof e.data?.muted!=='boolean')return;
 if(e.data.type==='ystv-radio-audio'){setRadioMuted(e.data.muted);return}
 if(e.data.type==='ystv-replay-audio'){replayMuted=e.data.muted;applyAudio()}
});
syncBroadcastClock();setInterval(syncBroadcastClock,300000);loadWeatherFallback();setInterval(loadWeatherFallback,30000);loadPlaylist();setInterval(loadPlaylist,30000);if(!guideOnly)setInterval(()=>{clockTick();broadcastTick()},500);document.addEventListener('visibilitychange',()=>{if(!document.hidden){clockTick();alignMedia()}});
if(checkpointAllowed()){
 setInterval(saveRotationCheckpoint,5000);
 window.addEventListener('pagehide',saveRotationCheckpoint);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)saveRotationCheckpoint()});
}
/* Accès au replay uniquement sur Direct Live, sans modifier les autres chaînes. */
if(channelCategory==='live'){
 const replayLink=el('a','','Replays Direct Live');replayLink.href='direct-replay.html';replayLink.target='_blank';replayLink.rel='noopener';replayLink.hidden=true;replayLink.style.cssText='position:absolute;z-index:11;right:2%;bottom:3%;background:#102131e8;color:white;border:1px solid #65e8ff80;border-radius:4px;padding:5px 9px;font:600 clamp(10px,1.3vw,16px) system-ui;text-decoration:none';playerBox?.closest('.screen-stage')?.append(replayLink);
 setInterval(()=>{replayLink.hidden=!directCatalog.some(i=>i.directReplay&&Date.parse(i.scheduledAt)+durationOf(i)*1000<=broadcastNow())},1000);
}
/* Publicités illustrées : superposition temporaire, sans réduire le lecteur. */
const adOverlay=el('img');adOverlay.alt='Publicité';adOverlay.hidden=true;adOverlay.style.cssText='position:absolute;z-index:8;right:12px;top:12px;max-width:38%;max-height:24%;object-fit:contain;pointer-events:none;border-radius:4px';
playerBox?.closest('.screen-stage')?.append(adOverlay);
let overlayKey='';
setInterval(()=>{const p=activeSegment,now=broadcastNow();if(!p?.slot){adOverlay.hidden=true;return}const pool=ordered([...playlist,...regieItemsFor(playlist).filter(i=>i.regieMode==='loop'&&i.includeYS1&&(!i.scheduledAt||Date.parse(i.scheduledAt)<=now))].filter(i=>['banner','regie-image'].includes(i.source)&&i.category==='publicite'&&publicSafe(i)),p.slot.day+p.slot.i);const ad=pool[0];const eligible=ad&&p.item&&p.item.source!=='youtube'&&p.item.source!=='ystv-intro'&&!isAdvertising(p.item)&&!['info','meteo','flash_info','religion_coran_images'].includes(p.item.category)&&now-p.slot.start>=60000&&now-p.slot.start<60000+durationOf(ad)*1000;
if(!eligible){adOverlay.hidden=true;return}const key=ad.id+'@'+p.slot.start;if(key!==overlayKey){overlayKey=key;adOverlay.src=ad.url;adOverlay.alt='Publicité — '+ad.title}adOverlay.hidden=false},500);

/* Autopromotion de la semaine (d'après le catalogue réellement disponible). */
const promo=el('aside','broadcast-notice');promo.hidden=true;promo.style.cssText='position:absolute;z-index:7;right:12px;top:24%;max-width:min(27%,320px);pointer-events:none;background:#071527db;border-left:3px solid #65e8ff;animation:ystv-promo-in .5s ease-out';const promoHeading=el('h2','','À venir sur YST'),promoCopy=el('p');promo.append(promoHeading,promoCopy);playerBox?.closest('.screen-stage')?.append(promo);
const promoStyle=el('style');promoStyle.textContent='@keyframes ystv-promo-in{from{transform:translateY(12px);opacity:0}to{transform:translateY(0);opacity:1}}@media(prefers-reduced-motion:reduce){.broadcast-notice{animation:none!important}}';document.head.append(promoStyle);
function primeAnnouncements(now){const local=parisParts(now),start=Date.UTC(local.year,local.month-1,local.day);const result=[];for(let n=0;n<7;n++){const d=new Date(start+n*86400000),p={year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate()},when=civilEpoch(p,1265);if(when<=now)continue;const item=planAt(when+1000,playlist).item;if(!item||!['film','evenements','spectacles','telefilm'].includes(item.category))continue;const day=new Intl.DateTimeFormat('fr-FR',{timeZone:ZONE,weekday:'long',day:'numeric',month:'short'}).format(new Date(when));result.push(day+' à 21h05 : '+item.title)}return result}
setInterval(()=>{const now=broadcastNow(),p=parisParts(now),minute=p.hour*60+p.minute;const allowed=!channelCategory&&activeSegment?.item?.source!=='ystv-intro'&&[765,1125].includes(minute)&&p.second<20&&activeId&&activeCategory!=='publicite'&&activeCategory!=='religion_coran_images'&&(!nextNotice||nextNotice.hidden)&&(!flashNotice||flashNotice.hidden);if(!allowed){promo.hidden=true;return}const titles=primeAnnouncements(now);if(!titles.length){promo.hidden=true;return}const index=Math.floor(p.second/7)%titles.length;promoCopy.textContent=titles[index];promo.hidden=false},1000);
