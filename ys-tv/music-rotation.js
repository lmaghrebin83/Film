/* YS.TV / YS.RADIO — rotation des titres publiés, heure de Paris. */
(()=>{'use strict';
const MINIMUM_TARGET=50,LIMIT=Number.MAX_SAFE_INTEGER,AFTER=5,DAY=86400000,PERIOD_DAYS=3,PERIOD_ANCHOR=Math.floor(Date.UTC(2026,11,29)/DAY);
const fmt=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'});
const normalize=s=>String(s||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
function dayNumber(time=Date.now()){const p=Object.fromEntries(fmt.formatToParts(new Date(time)).map(x=>[x.type,x.value]));return Math.floor(Date.UTC(+p.year,+p.month-1,+p.day)/DAY);}
function periodNumber(day=dayNumber()){return Math.floor((day-PERIOD_ANCHOR)/PERIOD_DAYS);}
function periodStartDay(day=dayNumber()){return PERIOD_ANCHOR+periodNumber(day)*PERIOD_DAYS;}
// Fonds historique fourni par le propriétaire, préservé sans présumer que de nouvelles publications sont chantées.
const ownerPaths=new Set(["music/bab-mansour-f-l-ghroub.mp4","music/baba-mimoun.mp4","music/touhacht-bladi.mp4","music/qahwa-merra-f-lghorba.mp4","music/yallah-bouge-le-corps.mp4","music/avant-que-le-silence.mp4","music/cavale-a-sens-unique.mp4","music/la-meme-flamme.mp4","music/sous-les-gyrophares.mp4","music/sur-le-balcon-du-monde.mp4","music/masques-d-argile.mp4","music/plus-haut-que-tous.mp4","music/le-trone-invisible.mp4","music/plus-haut-que-vous-tous-horizon-d-or.mp4","music/plus-haut-que-vous-tous-ascension-des-oublies.mp4","music/le-trone-plus-haut.mp4","music/commandant-de-ma-destinee.mp4","music/a-l-ombre-des-decombres.mp4","radio/coeur-de-meknes.mp3","radio/danse-avec-le-regret.mp3","radio/danser-les-coeurs.mp3","radio/dhek-3la-l-bahr.mp3","radio/l-moussem-bda-f-meknes.mp3","radio/la-priere-du-coeur.mp3","radio/le-passeport-sur-la-table.mp3","radio/lila-f-ddamna.mp3","radio/sourires-dores.mp3","radio/yallah-ce-soir.mp3","radio/les-pieds-bien-ancres.m4a"]);
const retiredIds=new Set(["provisoire-youtube-yrR7jYyQuko","provisoire-youtube-GkGIfVIYBNc","provisoire-youtube-ym54T89qhn8","provisoire-youtube-YIDe9a-Ix8E","provisoire-youtube-CnzNqGh24bc","provisoire-youtube-5pbMzALFeVA","provisoire-youtube-eJs_qShUo1E","provisoire-youtube-jjlKifAiACM","provisoire-youtube-jJ-q_tdDNsk","provisoire-youtube-je7VZNJf5-g","provisoire-youtube-kZy73YoSMlo","ystv-open-arpeggio-dreamer","ystv-open-the-true-last-boss","ystv-open-rock-alternatif-haute-qualite","ystv-open-strike-monplaisir"]);
const retiredYoutubeIds=new Set(["yrR7jYyQuko","GkGIfVIYBNc","ym54T89qhn8","YIDe9a-Ix8E","CnzNqGh24bc","5pbMzALFeVA","eJs_qShUo1E","jjlKifAiACM","jJ-q_tdDNsk","je7VZNJf5-g","kZy73YoSMlo"]);
const isRetired=item=>retiredIds.has(String(item?.id||''))||retiredYoutubeIds.has(String(item?.youtubeId||''));
function instrumental(item){
 if(!item)return false;
 const meta=normalize([item.title,item.genre,item.musicGenre,item.music_genre,item.generationSource,item.vocalType,item.musicChannel,item.music_channel,item.artist,item.artistName,item.artist_name,item.path,item.url,item.mediaUrl,item.sourceUrl,item.id,item.scope,...(Array.isArray(item.tags)?item.tags:[])].filter(Boolean).join(' '));
 return item.station==='instrumental'||item.category==='musique_instrumental'||item.scope==='instrumental_only'||item.instrumental===true||item.hasVocals===false||/^ystv-ys-studio-/i.test(String(item.id||''))||/(?:^|[^a-z0-9])ys[-_ ]*studio(?:[^a-z0-9]|$)/.test(meta)||/\b(instrumental(?:e|es|s)?|karaoke|sans voix|sans paroles|no vocals|no voice|backing track|type beat|piano solo|beat only)\b/.test(meta);
}
function verifiedVocal(item){return item?.hasVocals===true||/^(vocal|vocals|chant|chante|chantee|sung)$/i.test(normalize(item?.vocalType));}
function documentedSong(item){
 if(!item||instrumental(item)||isRetired(item))return false;
 // Les liens provisoires et médias externes n'entrent jamais par défaut.
 return (verifiedVocal(item)&&(item.ownerOriginal===true||item.distributionAuthorized===true))||(!item.provisional&&!item.externalOpen&&item.source!=='youtube'&&ownerPaths.has(item.path)&&(item.ownerOriginal===true||item.distributionAuthorized===true));
}
const musicGenres=window.YSTVMusicGenres,categories=musicGenres.categories;
function matchesChannel(channel,item){
 if(!item||!categories.includes(item.category)||!documentedSong(item))return false;
 if(channel==='musique')return true;
 if(channel==='musique_original')return item.ownerOriginal===true||item.isOriginal===true;
 if(channel===item.category)return true;
 const extra=musicGenres.byCategory(channel);
 if(extra?.pattern)return musicGenres.extraMatches(extra,item);
 const extraMatches=id=>{const g=musicGenres.byStation(id);return g&&musicGenres.extraMatches(g,item)};
 if(channel==='musique_orient'&&['maroc','amazigh','gnawa','rai'].some(extraMatches))return true;
 if(channel==='musique_world'&&['maroc','amazigh','gnawa','rai','reggae','afro','salsa','flamenco'].some(extraMatches))return true;
 if(channel==='musique_jazz_classique'&&['jazz','classique','blues'].some(extraMatches))return true;
 if(channel==='musique_rap_rnb'&&['soul'].some(extraMatches))return true;
 const genre=normalize([item.genre,item.musicGenre,item.music_genre,item.musicChannel,item.music_channel].filter(Boolean).join(' '));
 const year=Number(item.releaseYear??item.release_year??item.year??0);
 switch(channel){
 case 'musique_generations':return Number.isInteger(year)&&year>=1970&&year<=2009;
 case 'musique_world':return /\b(afrobeat[s]?|afropop|reggae|dancehall|zouk|salsa|soukous|bachata|merengue|samba|bossa nova|world music|musiques du monde|kizomba)\b/.test(genre);
 case 'musique_electro':return /\b(electro|electronic|electronique|techno|house|edm|trance|jersey club|drum and bass|dubstep|dance music|synthwave)\b/.test(genre);
 case 'musique_rock':return /\b(rock|metal|punk|grunge|hard rock)\b/.test(genre);
 case 'musique_jazz_classique':return /\b(jazz|classical|classique|blues|swing|baroque|orchestral)\b/.test(genre);
 default:return false;
 }
}
function trackKey(item){return [normalize(item.title),normalize(item.artist??item.artistName??item.artist_name)].join('|')||String(item.id);}
function hash(s){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function daily(items,day,channel,limit=LIMIT){
 const unique=new Map();for(const i of items){const key=trackKey(i);if(!unique.has(key))unique.set(key,i);}
 const sorted=[...unique.values()].sort((a,b)=>{const x=hash(channel+'|'+trackKey(a)),y=hash(channel+'|'+trackKey(b));return x-y||trackKey(a).localeCompare(trackKey(b),'en');});
 if(!sorted.length)return [];
 const count=Math.min(limit,sorted.length),step=sorted.length>count?count:(count>MINIMUM_TARGET?MINIMUM_TARGET:1),start=((day*step+hash(channel))%sorted.length+sorted.length)%sorted.length;
 return Array.from({length:count},(_,i)=>sorted[(start+i)%sorted.length]);
}
function sponsorSpots(items){
 const eligible=items.filter(i=>i&&i.category==='publicite'&&i.source==='mp4'&&i.published===true&&i.ageRating==='TP'&&Number.isFinite(i.durationSeconds)&&i.durationSeconds>0&&i.durationSeconds<=60);
 return ['htm','you-tex'].map(c=>eligible.filter(i=>i.campaign===c).sort((a,b)=>String(b.id).localeCompare(String(a.id),'en'))[0]||eligible.find(i=>c==='htm'?/^htm\s+services$/i.test(i.title):/^you\s*&?\s*tex$/i.test(i.title))).filter(Boolean);
}
function withSpots(tracks,spots,day=0){
 if(!tracks.length||!spots.length)return tracks.slice();
 const breaks=Math.ceil(tracks.length/AFTER),laps=spots.length>1&&breaks%spots.length!==0?spots.length:1;
 let cursor=((day%spots.length)+spots.length)%spots.length;const queue=[];
 for(let lap=0;lap<laps;lap++)for(let i=0;i<tracks.length;i++){queue.push(tracks[i]);if((i+1)%AFTER===0||i===tracks.length-1)queue.push(spots[cursor++%spots.length]);}
 return queue;
}
window.YSTVMusicRotation=Object.freeze({LIMIT,MINIMUM_TARGET,AFTER,PERIOD_DAYS,periodNumber,periodStartDay,instrumental,isRetired,verifiedVocal,documentedSong,categories:Object.freeze(categories),matchesChannel,dayNumber,trackKey,daily,sponsorSpots,withSpots});
})();
