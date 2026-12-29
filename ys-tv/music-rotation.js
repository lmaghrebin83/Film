/* YS.TV / YS.RADIO — rotation des titres publiés, heure de Paris. */
(()=>{'use strict';
const MINIMUM_TARGET=50,LIMIT=Number.MAX_SAFE_INTEGER,AFTER=5,DAY=86400000,PERIOD_DAYS=3,PERIOD_ANCHOR=Math.floor(Date.UTC(2026,11,29)/DAY);
const fmt=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'});
const normalize=s=>String(s||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
function dayNumber(time=Date.now()){const p=Object.fromEntries(fmt.formatToParts(new Date(time)).map(x=>[x.type,x.value]));return Math.floor(Date.UTC(+p.year,+p.month-1,+p.day)/DAY);}
function periodNumber(day=dayNumber()){return Math.floor((day-PERIOD_ANCHOR)/PERIOD_DAYS);}
function periodStartDay(day=dayNumber()){return PERIOD_ANCHOR+periodNumber(day)*PERIOD_DAYS;}
function instrumental(item){if(!item)return false;const meta=normalize([item.title,item.genre,item.musicGenre,item.music_genre,item.generationSource,item.vocalType,item.musicChannel,item.music_channel,...(Array.isArray(item.tags)?item.tags:[])].filter(Boolean).join(' '));return item.station==='instrumental'||item.instrumental===true||item.hasVocals===false||String(item.id||'').startsWith('ystv-ys-studio-')||/\b(instrumental(?:e|es|s)?|karaoke|sans voix|sans paroles|no vocals|backing track|type beat|piano solo)\b/.test(meta);}
function documentedSong(item){return !instrumental(item)&&(!item.externalOpen||item.hasVocals===true||item.instrumental===false||/^(vocal|vocals|chant|chante|chantee|sung)$/i.test(String(item.vocalType||'')));}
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
window.YSTVMusicRotation=Object.freeze({LIMIT,MINIMUM_TARGET,AFTER,PERIOD_DAYS,periodNumber,periodStartDay,instrumental,documentedSong,categories:Object.freeze(categories),matchesChannel,dayNumber,trackKey,daily,sponsorSpots,withSpots});
})();
