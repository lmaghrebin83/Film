/* YS.TV / YS.RADIO — rotation des titres publiés, heure de Paris. */
(()=>{'use strict';
const LIMIT=200,AFTER=5,DAY=86400000;
const fmt=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'});
const normalize=s=>String(s||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
function dayNumber(time=Date.now()){const p=Object.fromEntries(fmt.formatToParts(new Date(time)).map(x=>[x.type,x.value]));return Math.floor(Date.UTC(+p.year,+p.month-1,+p.day)/DAY);}
function trackKey(item){return [normalize(item.title),normalize(item.artist??item.artistName??item.artist_name)].join('|')||String(item.id);}
function hash(s){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function daily(items,day,channel,limit=LIMIT){
 const unique=new Map();for(const i of items){const key=trackKey(i);if(!unique.has(key))unique.set(key,i);}
 const sorted=[...unique.values()].sort((a,b)=>{const x=hash(channel+'|'+trackKey(a)),y=hash(channel+'|'+trackKey(b));return x-y||trackKey(a).localeCompare(trackKey(b),'en');});
 if(!sorted.length)return [];
 const count=Math.min(limit,sorted.length),step=sorted.length>count?count:1,start=((day*step+hash(channel))%sorted.length+sorted.length)%sorted.length;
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
window.YSTVMusicRotation=Object.freeze({LIMIT,AFTER,dayNumber,trackKey,daily,sponsorSpots,withSpots});
})();
