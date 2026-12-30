/* YST — habillages festifs, calendrier civil Europe/Paris. Aucun effet sur les antennes religieuses.
   CFCM : communiqué du 16/12/2026 (Ramadan 8/02/2027, Aïd 9/03/2027).
   Autres dates hégiriennes : calcul indicatif, ajustables par les autorités religieuses.
   Calendrier juif : diaspora, début la veille au coucher du soleil local estimé.
   Calendrier chrétien : calendrier occidental français + grandes fêtes orthodoxes.
   Maghrib : mêmes coordonnées et méthode AlAdhan 12 que prayer.js. */
(function(){
'use strict';
const DAY=86400000, FESTIVE_LEAD_DAYS=7, ZONE='Europe/Paris', DAYFMT=new Intl.DateTimeFormat('fr-FR',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const parts=(fmt,d)=>Object.fromEntries(fmt.formatToParts(d).map(p=>[p.type,p.value]));
const key=d=>d.toISOString().slice(0,10),date=k=>new Date(k+'T12:00:00Z'),add=(d,n)=>new Date(d.getTime()+n*DAY),pad=n=>String(n).padStart(2,'0');
const civil=now=>{const p=parts(DAYFMT,new Date(now));return p.year+'-'+p.month+'-'+p.day};
function parisTime(k,h=0,m=0){const raw=Date.parse(k+'T'+pad(h)+':'+pad(m)+':00Z');let guess=raw;for(let i=0;i<3;i++){const p=parts(DAYFMT,new Date(guess)),local=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);guess+=raw-local;}return guess;}
let HIJRI,HEBREW;try{HIJRI=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{timeZone:'UTC',month:'numeric',day:'numeric',year:'numeric'});if(!HIJRI.resolvedOptions().calendar.includes('islamic'))HIJRI=null;}catch{}if(!HIJRI)try{HIJRI=new Intl.DateTimeFormat('en-u-ca-islamic-civil',{timeZone:'UTC',month:'numeric',day:'numeric',year:'numeric'});}catch{}
try{HEBREW=new Intl.DateTimeFormat('en-u-ca-hebrew',{timeZone:'UTC',month:'long',day:'numeric',year:'numeric'});if(HEBREW.resolvedOptions().calendar!=='hebrew')HEBREW=null;}catch{}
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),v=h+l-7*m+114;return new Date(Date.UTC(y,Math.floor(v/31)-1,v%31+1,12));}
const dmy=(y,m,d)=>new Date(Date.UTC(y,m-1,d,12)),sunday=d=>add(d,(7-d.getUTCDay())%7);
function orthodox(y){const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,v=d+e+114;return add(dmy(y,Math.floor(v/31),v%31+1),Math.floor(y/100)-Math.floor(y/400)-2);}
const OVERRIDES={'2027-02-08':{id:'ramadan',title:'Ramadan',days:29},'2027-03-09':{id:'eid-fitr',title:'Aïd el-Fitr',days:1}};
// Horaires contrôlés auprès de l’API utilisée dans prayer.js ; sauvegarde autonome pour 2027.
const BACKUP={"2027-02-01":"17:48","2027-02-02":"17:50","2027-02-03":"17:51","2027-02-04":"17:52","2027-02-05":"17:54","2027-02-06":"17:55","2027-02-07":"17:56","2027-02-08":"17:58","2027-02-09":"17:59","2027-02-10":"18:00","2027-02-11":"18:02","2027-02-12":"18:03","2027-02-13":"18:04","2027-02-14":"18:06","2027-02-15":"18:07","2027-02-16":"18:08","2027-02-17":"18:10","2027-02-18":"18:11","2027-02-19":"18:12","2027-02-20":"18:14","2027-02-21":"18:15","2027-02-22":"18:16","2027-02-23":"18:17","2027-02-24":"18:19","2027-02-25":"18:20","2027-02-26":"18:21","2027-02-27":"18:23","2027-02-28":"18:24","2027-03-01":"18:25","2027-03-02":"18:26","2027-03-03":"18:28","2027-03-04":"18:29","2027-03-05":"18:30","2027-03-06":"18:31","2027-03-07":"18:32","2027-03-08":"18:34","2027-03-09":"18:35","2027-03-10":"18:36","2027-03-11":"18:37","2027-03-12":"18:39","2027-03-13":"18:40","2027-03-14":"18:41","2027-03-15":"18:42","2027-03-16":"18:43","2027-03-17":"18:45","2027-03-18":"18:46","2027-03-19":"18:47","2027-03-20":"18:48","2027-03-21":"18:49","2027-03-22":"18:50","2027-03-23":"18:52","2027-03-24":"18:53","2027-03-25":"18:54","2027-03-26":"18:55","2027-03-27":"18:56","2027-03-28":"19:58","2027-03-29":"19:59","2027-03-30":"20:00","2027-03-31":"20:01"};
function sunset(k){ // Coucher du soleil estimé (degrés, algorithme NOAA simplifié), uniquement pour l'entrée des fêtes.
 const d=date(k),y=d.getUTCFullYear(),n=Math.floor((d-dmy(y,1,1))/DAY)+1,r=Math.PI/180,lon=5.929,lat=43.078,lng=lon/15,t=n+(18-lng)/24,M=.9856*t-3.289,L=(M+1.916*Math.sin(M*r)+.020*Math.sin(2*M*r)+282.634+360)%360;
 let ra=(Math.atan(.91764*Math.tan(L*r))/r+360)%360;ra=(ra+Math.floor(L/90)*90-Math.floor(ra/90)*90)/15;
 const sinDec=.39782*Math.sin(L*r),cosDec=Math.cos(Math.asin(sinDec)),cosH=(Math.cos(90.833*r)-sinDec*Math.sin(lat*r))/(cosDec*Math.cos(lat*r));
 if(Math.abs(cosH)>1)return null;
 const h=Math.acos(cosH)/r/15,ut=((h+ra-.06571*t-6.622-lng)%24+24)%24;return Date.parse(k+'T00:00:00Z')+Math.round(ut*3600000/60000)*60000;
}
function eventCalendar(y){
 const list=[];const put=(d,id,title,tradition,opts={})=>{const k=key(d);if(!k.startsWith(y+'-'))return;list.push({date:k,id,title,tradition,days:1,evening:false,solemn:false,major:false,certainty:'Calendrier civil',...opts});};
 const C=(d,id,title,opts)=>put(d,id,title,'christian',opts),E=easter(y),O=orthodox(y);
 for(const [offset,id,title,major,solemn] of [[-46,'careme','Mercredi des Cendres — Carême',false,true],[-7,'rameaux','Dimanche des Rameaux',false,false],[-3,'jeudi-saint','Jeudi saint',false,true],[-2,'vendredi-saint','Vendredi saint',false,true],[0,'paques','Pâques',true,false],[39,'ascension','Ascension',true,false],[49,'pentecote','Pentecôte',true,false],[63,'fete-dieu','Fête-Dieu',false,false],[68,'sacre-coeur','Sacré-Cœur',false,false]])C(add(E,offset),id,title,{major,solemn});
 for(const [m,d,id,title,major,solemn] of [[1,1,'marie','Sainte Marie, Mère de Dieu',false,false],[2,2,'chandeleur','Chandeleur',false,false],[3,19,'saint-joseph','Saint Joseph',false,false],[3,25,'annonciation','Annonciation',false,false],[6,24,'saint-jean','Nativité de saint Jean-Baptiste',false,false],[6,29,'pierre-paul','Saint Pierre et saint Paul',false,false],[8,15,'assomption','Assomption',true,false],[11,1,'toussaint','Toussaint',true,false],[11,2,'defunts','Commémoration des défunts',false,true],[12,24,'veille-noel','Veillée de Noël',false,false],[12,25,'noel','Noël',true,false]]){let dt=dmy(y,m,d);if(id==='saint-joseph'&&dt>=add(E,-7)&&dt<=add(E,-1))dt=add(E,-8);else if(id==='saint-joseph'&&dt.getUTCDay()===0)dt=add(dt,1);if(id==='annonciation'&&dt>=add(E,-7)&&dt<=add(E,7))dt=add(E,8);else if(id==='annonciation'&&dt.getUTCDay()===0)dt=add(dt,1);C(dt,id,title,{major,solemn});}
 C(sunday(dmy(y,1,2)),'epiphanie','Épiphanie',{major:false});C(sunday(dmy(y,11,27)),'avent','Premier dimanche de l’Avent',{major:false});
 for(const [offset,id,title,major,solemn] of [[-48,'careme-orthodoxe','Grand Carême orthodoxe',false,true],[-7,'rameaux-orthodoxes','Rameaux orthodoxes',false,false],[-2,'vendredi-orthodoxe','Vendredi saint orthodoxe',false,true],[0,'paques-orthodoxes','Pâques orthodoxes',true,false],[39,'ascension-orthodoxe','Ascension orthodoxe',false,false],[49,'pentecote-orthodoxe','Pentecôte orthodoxe',false,false]])if(key(add(O,offset))!==key(add(E,offset)))C(add(O,offset),id,title,{major,solemn});
 C(dmy(y,1,7),'noel-orthodoxe','Noël (calendrier julien)',{major:true});
 for(let d=dmy(y,1,1);d.getUTCFullYear()===y;d=add(d,1)){
  const k=key(d),h=HIJRI?parts(HIJRI,d):{},m=+h.month,n=+h.day;
  const I=(id,title,opts={})=>put(d,id,title,'muslim',{certainty:'Date lunaire indicative',evening:true,...opts});
  if(OVERRIDES[k]){const v=OVERRIDES[k];I(v.id,v.title,{days:v.days,major:true,certainty:'Date annoncée par le CFCM'});}
  if(!(y===2027&&['ramadan','eid-fitr'].includes(m===9&&n===1?'ramadan':m===10&&n===1?'eid-fitr':''))){
   if(m===9&&n===1){const next=Array.from({length:31},(_,i)=>i+28).slice(0,3).find(i=>+parts(HIJRI,add(d,i)).month===10&&+parts(HIJRI,add(d,i)).day===1)||30;I('ramadan','Ramadan',{days:next,major:true});}
   if(m===10&&n===1)I('eid-fitr','Aïd el-Fitr',{major:true});
  }
  if(m===12&&n===10)I('eid-adha','Aïd el-Adha — fête du sacrifice',{major:true});
  if(m===12&&n===9)I('arafat','Jour d’Arafat',{solemn:true});
  if(m===1&&n===1)I('hijri','Nouvel An hégirien',{major:false});
  if(m===1&&n===10)I('achoura','Achoura',{solemn:true});
  if(m===3&&n===12)I('mawlid','Mawlid — commémoration',{solemn:true});
  if(m===7&&n===27)I('miraj','Al-Isra et Al-Mi’raj',{solemn:true});
  if((y===2027?k==='2027-03-06':m===9&&n===27))I('qadr','Nuit du Destin — nuit du 27 Ramadan',{solemn:true,certainty:'Nuit traditionnellement observée ; date indicative'});
  if(!HEBREW)continue;const j=parts(HEBREW,d),jm=j.month,jn=+j.day;
  const J=(id,title,opts={})=>put(d,id,title,'jewish',{certainty:'Calendrier juif — diaspora',evening:true,...opts});
  if(jm==='Tishri'&&jn===1)J('roch-hachana','Roch Hachana',{major:true,days:2});
  if(jm==='Tishri'&&jn===10)J('kippour','Yom Kippour',{solemn:true});
  if(jm==='Tishri'&&jn===15)J('soukkot','Soukkot',{major:true,days:7});
  if(jm==='Tishri'&&jn===22)J('chemini','Chemini Atséret',{days:1});
  if(jm==='Tishri'&&jn===23)J('simhat','Sim’hat Torah',{days:1});
  if(jm==='Kislev'&&jn===25)J('hanoucca','Hanoucca',{major:true,days:8});
  if(jm==='Shevat'&&jn===15)J('tou-bichvat','Tou Bichvat');
  if(['Adar','Adar II'].includes(jm)&&jn===14)J('pourim','Pourim',{major:true});
  if(jm==='Nisan'&&jn===15)J('pessah','Pessa’h',{major:true,days:8});
  if(jm==='Iyar'&&jn===18)J('lag-baomer','Lag BaOmer');
  if(jm==='Sivan'&&jn===6)J('chavouot','Chavouot',{major:true,days:2});
  if(jm==='Av'&&(jn===9&&d.getUTCDay()!==6||jn===10&&d.getUTCDay()===0))J('ticha-beav','Ticha BeAv',{solemn:true});
 }
 return list.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
let years=new Map();function calendar(y){if(!years.has(y))years.set(y,eventCalendar(y));return years.get(y);}
function localMaghrib(k,storage){const [y,m,d]=k.split('-');try{const saved=JSON.parse(storage?.getItem('ystv-prayer-fr12-saint-mandrier-v1-'+y+'-'+m)||'null'),t=saved?.days?.[+d]?.find(x=>x.label==='Maghreb');if(/^([01]\d|2[0-3]):[0-5]\d$/.test(t?.time||'')&&t.minute===+t.time.slice(0,2)*60+ +t.time.slice(3))return {at:parisTime(k,+t.time.slice(0,2),+t.time.slice(3)),time:t.time,source:'Horaires locaux · AlAdhan'};}catch{}
 const v=BACKUP[k];if(v)return {at:parisTime(k,+v.slice(0,2),+v.slice(3)),time:v,source:'Calendrier local · AlAdhan'};
 return null;
}
function eventStart(e,storage){if(!e.evening)return parisTime(e.date);const prev=key(add(date(e.date),-1));return e.tradition==='muslim'?(localMaghrib(prev,storage)?.at??sunset(prev)??parisTime(prev,18)):sunset(prev)??parisTime(prev,18);}
function eventEnd(e,storage){const last=key(add(date(e.date),e.days-1));if(e.evening)return e.tradition==='muslim'?(localMaghrib(last,storage)?.at??sunset(last)??parisTime(last,18)):(sunset(last)??parisTime(last,18))+60*60000;return parisTime(key(add(date(last),1)));}
function isProtected(c){return c.guide||[c.channel,c.rawChannel,c.bouquet,c.category,c.activeCategory,c.source].some(v=>/(?:religion|coran|quran|islam)/i.test(String(v||'')));}
const NY=Date.parse('2027-01-01T00:00:00+01:00');
let scheduleMemo=null;
function scheduledEvents(y,now,storage){const stamp=Math.floor(now/60000);if(scheduleMemo&&scheduleMemo.y===y&&scheduleMemo.stamp===stamp&&scheduleMemo.storage===storage)return scheduleMemo.events;const events=[...calendar(y-1),...calendar(y),...calendar(y+1)].map(e=>{const start=eventStart(e,storage),p=parts(DAYFMT,new Date(start)),leadDate=key(add(date(civil(start)),-FESTIVE_LEAD_DAYS));return {...e,start,end:eventEnd(e,storage),showFrom:parisTime(leadDate,+p.hour,+p.minute)};});scheduleMemo={y,stamp,storage,events};return events;}
function compute(now,context={},storage){
 if(isProtected(context)||now>=NY-10000&&now<NY+120000)return null;
 const today=civil(now),y=+today.slice(0,4),events=scheduledEvents(y,now,storage);
 const ram=events.find(e=>e.id==='ramadan'&&now>=e.start&&now<e.end),active=events.filter(e=>now>=e.start&&now<e.end),future=events.filter(e=>now<e.start&&now>=e.showFrom).sort((a,b)=>a.start-b.start);
 const imminent=events.filter(e=>e.major&&!e.solemn&&now>=e.start-10000&&now<e.start+(['ramadan','eid-fitr'].includes(e.id)?120000:60000)).sort((a,b)=>(b.id==='ramadan')-(a.id==='ramadan'))[0];
 let iftar=null;
 if(ram&&today>=ram.date&&today<=key(add(date(ram.date),ram.days-1))){
  const m=localMaghrib(today,storage);
  if(m&&now<m.at+60000)iftar={event:{...ram,title:'Iftar à Saint-Mandrier-sur-Mer'},kind:now>=m.at?'iftar-greeting':now>=m.at-10000?'final':'countdown',full:now>=m.at-10000,target:m.at,certainty:m.source+' · '+m.time};
  else if(!m){iftar={event:{...ram,title:'Iftar à Saint-Mandrier-sur-Mer'},kind:'unavailable',full:false,certainty:'Horaire local indisponible — vérifier auprès de votre mosquée'};}
  else iftar={event:{...ram,title:'Ramadan'},kind:'active',full:false,certainty:'Prochain iftar demain'};
 }
 if(iftar?.full)return iftar;
 if(imminent)return {event:imminent,kind:now<imminent.start?'final':'greeting',full:true,target:imminent.start,certainty:imminent.certainty};
 const selected=[...active.filter(e=>e.id!=='ramadan').sort((a,b)=>Number(b.major)-Number(a.major)).map(e=>({event:e,kind:'active',full:false,certainty:e.certainty})),...future.slice(0,3).map(e=>({event:e,kind:'countdown',full:false,target:e.start,certainty:e.certainty+(e.evening&&e.tradition==='jewish'?' · coucher du soleil estimé':'')}))];
 // Ramadan toujours prioritaire ; les autres célébrations restent visibles par alternance.
 const nextRam=future.find(e=>e.id==='ramadan');if(nextRam&&!selected.some(s=>s.event.id==='ramadan'))selected.push({event:nextRam,kind:'countdown',full:false,target:nextRam.start,certainty:nextRam.certainty});
 if(nextRam&&!iftar&&!ram&&Math.floor(now/1000)%60<30)return {event:nextRam,kind:'countdown',full:false,target:nextRam.start,certainty:nextRam.certainty};
 if(iftar){if(!selected.length||Math.floor(now/1000)%60<45)return iftar;return selected[Math.floor(now/15000)%selected.length];}
 if(ram)selected.unshift({event:ram,kind:'active',full:false,certainty:ram.certainty});
 if(!selected.length)return null;
 return selected[Math.floor(now/15000)%selected.length];
}
function countdown(now,target,final=false){const s=Math.max(0,Math.ceil((target-now)/1000));if(final)return String(s);if(s>=86400)return Math.floor(s/86400)+' j '+pad(Math.floor(s/3600)%24)+' h';if(s>=3600)return pad(Math.floor(s/3600))+' h '+pad(Math.floor(s/60)%60)+' min';return pad(Math.floor(s/60))+':'+pad(s%60);}
if(typeof module==='object'&&module.exports){module.exports={calendar,compute,countdown,parisTime,civil,localMaghrib,eventStart,eventEnd,isProtected};return;}
const stage=document.querySelector('.screen-stage');if(!stage||typeof broadcastNow!=='function'||typeof channelCategory==='undefined')return;
const query=new URLSearchParams(location.search),context=()=>({guide:query.get('guide')==='1',rawChannel:query.get('channel'),bouquet:query.get('bouquet'),channel:channelCategory,category:activeSegment?.item?.category,activeCategory,source:activeSegment?.item?.source});
if(isProtected({...context(),category:null,activeCategory:null,source:null}))return;
const el=(tag,cls)=>{const n=document.createElement(tag);n.className=cls;return n};
const panel=el('section','ysfest'),back=el('div','ysfest-bg'),glow=el('div','ysfest-glow'),ornaments=el('div','ysfest-ornaments'),copy=el('div','ysfest-copy'),caption=el('div','ysfest-caption'),title=el('div','ysfest-title'),num=el('div','ysfest-num'),note=el('div','ysfest-note');
panel.hidden=true;panel.setAttribute('aria-label','Calendrier des fêtes');ornaments.setAttribute('aria-hidden','true');
for(let i=0;i<18;i++){let p=el('span','ysfest-spark');p.style.setProperty('--x',((i*37+9)%100)+'%');p.style.setProperty('--y',((i*19+3)%100)+'%');p.style.setProperty('--d',((i%7)*-.8)+'s');ornaments.append(p)}
copy.append(caption,title,num,note);panel.append(back,glow,ornaments,copy);stage.append(panel);
const css=el('style','');css.textContent=`
.ysfest{--gold:#ffdf91;--ink:#071a2a;position:absolute;z-index:27;left:clamp(8px,2vw,24px);top:clamp(34px,8vh,82px);max-width:67%;display:flex;align-items:center;box-sizing:border-box;padding:clamp(8px,1.3vw,15px) clamp(12px,2vw,24px);border:1px solid #e6c47bba;border-left:3px solid var(--gold);border-radius:8px;overflow:hidden;background:linear-gradient(110deg,#082b30f2,#07182aef);box-shadow:0 6px 25px #0008;color:#fff4db;pointer-events:none;font-family:system-ui,sans-serif}
.ysfest[hidden]{display:none!important}
.ysfest[data-tradition="christian"]{--gold:#ffe5ac;background:linear-gradient(110deg,#38232de8,#151d37f2)}
.ysfest[data-tradition="jewish"]{--gold:#d8eaff;background:linear-gradient(110deg,#09265cf2,#141c35f2)}
.ysfest-copy{position:relative;z-index:3;max-width:100%;text-shadow:0 2px 6px #000a}
.ysfest-caption{font-size:clamp(8px,1vw,12px);font-weight:750;letter-spacing:.13em;color:var(--gold);text-transform:uppercase}
.ysfest-title{font-size:clamp(12px,1.8vw,23px);font-weight:750;line-height:1.15}
.ysfest-num{font-size:clamp(18px,3vw,38px);font-weight:850;font-variant-numeric:tabular-nums;color:var(--gold);line-height:1.12}
.ysfest-note{font-size:clamp(8px,1vw,13px);line-height:1.25;color:#e5e9f1;white-space:normal}
.ysfest-bg,.ysfest-glow,.ysfest-ornaments{display:none;position:absolute;inset:0;pointer-events:none}
.ysfest.ysfest-full{inset:0;max-width:none;z-index:119;justify-content:center;text-align:center;border:0;border-radius:0;padding:5%;background:#030b18}
.ysfest-full .ysfest-bg,.ysfest-full .ysfest-glow,.ysfest-full .ysfest-ornaments{display:block}
.ysfest-full .ysfest-bg{background:radial-gradient(ellipse at 50% 40%,#1d4e54,#030b18 75%);animation:ysfest-cinema 30s ease-in-out infinite alternate}
.ysfest-full[data-tradition="muslim"] .ysfest-bg{background:linear-gradient(90deg,#03152235,#030f2850,#03152235),url('ramadan-yst.webp?v=1') center/cover no-repeat}
.ysfest-full[data-tradition="christian"] .ysfest-bg{background:radial-gradient(ellipse at 50% 44%,#613f38,#1d1b32 56%,#070b1a)}
.ysfest-full[data-tradition="jewish"] .ysfest-bg{background:radial-gradient(ellipse at 50% 44%,#205095,#0a1a39 58%,#040914)}
/* Variantes originales pour distinguer les célébrations sans symboles imposés. */
.ysfest[data-event="eid-adha"]{--gold:#ffdf91;background:linear-gradient(110deg,#5f391df2,#132a32f2)}
.ysfest[data-event="eid-fitr"]{--gold:#fff0a8;background:linear-gradient(110deg,#176050f2,#09202ef2)}
.ysfest[data-event="noel"]{--gold:#ffe5a9;background:linear-gradient(110deg,#174331f2,#5b1727f2)}
.ysfest[data-event="paques"]{--gold:#f8e6ab;background:linear-gradient(110deg,#3b6338f2,#32405df2)}
.ysfest[data-event="hanoucca"]{--gold:#ffdfa0;background:linear-gradient(110deg,#253e76f2,#111935f2)}
.ysfest-full[data-event="noel"] .ysfest-bg{background:radial-gradient(ellipse at 50% 45%,#285d41,#321326 65%,#060b18)}
.ysfest-full[data-event="paques"] .ysfest-bg{background:radial-gradient(ellipse at 50% 46%,#6b7550,#293b54 62%,#09101a)}
.ysfest-full[data-event="hanoucca"] .ysfest-bg{background:radial-gradient(ellipse at 50% 45%,#365f9a,#151d45 62%,#060a17)}
.ysfest-full .ysfest-glow{background:radial-gradient(ellipse at 50% 50%,#02091aa8 0%,#02091a5a 34%,transparent 67%);box-shadow:inset 0 0 9vw #02060e8c}
.ysfest-full .ysfest-ornaments{border:clamp(6px,1.5vw,25px) double #f0c8798c;inset:2%;border-radius:2px}
.ysfest-spark{position:absolute;left:var(--x);top:var(--y);width:3px;height:3px;border-radius:50%;background:#ffe5a0;box-shadow:0 0 13px 3px #ffd373;animation:ysfest-light 4s var(--d) ease-in-out infinite alternate}
.ysfest-full .ysfest-copy{background:radial-gradient(ellipse,#0310249c 0%,transparent 75%);padding:4%;text-shadow:0 3px 20px #000,0 1px 5px #000}
.ysfest-full .ysfest-caption{font-size:clamp(10px,2vw,25px);letter-spacing:.25em}
.ysfest-full .ysfest-title{font-size:clamp(20px,5.7vw,80px);line-height:1.08;font-family:Georgia,serif;color:#fff7e2}
.ysfest-full .ysfest-num{font-size:clamp(42px,12vw,155px);line-height:1.1;letter-spacing:-.03em;color:var(--gold)}
.ysfest-full .ysfest-note{font-size:clamp(10px,1.9vw,22px);max-width:75vw;margin:auto}

/* Hors célébration : un micro-cartouche, sur une ligne si la largeur le permet. */
.ysfest:not(.ysfest-full){left:clamp(4px,.9vw,11px);top:clamp(30px,7vh,65px);max-width:min(48%,245px);padding:3px 6px;border-left-width:2px;border-radius:4px;box-shadow:0 2px 6px #0006}
.ysfest:not(.ysfest-full) .ysfest-copy{display:flex;align-items:baseline;flex-wrap:wrap;column-gap:5px;row-gap:1px;min-width:0}
.ysfest:not(.ysfest-full) .ysfest-caption{display:none}
.ysfest:not(.ysfest-full) .ysfest-title{font-size:clamp(9px,.9vw,12px);font-weight:650;line-height:1.15;overflow-wrap:anywhere;min-width:0}
.ysfest:not(.ysfest-full) .ysfest-num{font-size:clamp(10px,1vw,13px);line-height:1.15;white-space:normal;overflow-wrap:anywhere;max-width:100%}
.ysfest:not(.ysfest-full) .ysfest-note{font-size:clamp(8px,.7vw,10px);line-height:1.1}
.ysfest:not(.ysfest-full) .ysfest-note:empty{display:none}

@keyframes ysfest-cinema{from{transform:scale(1)}to{transform:scale(1.075)}}
@keyframes ysfest-light{from{opacity:.15;transform:scale(.6)}to{opacity:.9;transform:scale(1.15)}}
@media(prefers-reduced-motion:reduce){.ysfest-bg,.ysfest-spark{animation:none!important}}
`;document.head.append(css);
let muted=false,last='';
const setMute=value=>{if(value!==muted){muted=value;window.YSTVAudio?.setFestiveMuted?.(value);}};
function tick(){
 let storage;try{storage=window.localStorage;}catch{}const now=broadcastNow(),s=compute(now,context(),storage);
 if(!s){panel.hidden=true;setMute(false);last='';return;}
 panel.hidden=false;panel.classList.toggle('ysfest-full',s.full);panel.dataset.tradition=s.event.tradition;panel.dataset.event=s.event.id;setMute(s.full);
 const countdownMode=s.kind==='countdown'||s.kind==='final';
 const greeting=s.event.solemn?s.event.title:s.event.id==='ramadan'?'Ramadan Moubarak':s.event.id==='eid-fitr'||s.event.id==='eid-adha'?'Aïd Moubarak':s.event.tradition==='christian'?'Belle fête à toutes et à tous':'Nous vous souhaitons une belle fête';
 const values=['YST • '+(s.event.tradition==='muslim'?'CALENDRIER MUSULMAN':s.event.tradition==='jewish'?'CALENDRIER JUIF':'CALENDRIER CHRÉTIEN'),s.event.title,countdownMode?countdown(now,s.target,s.kind==='final'):s.kind==='iftar-greeting'?'Bon iftar !':s.kind==='greeting'?greeting:s.kind==='unavailable'?'Horaire indisponible':s.event.solemn?'Recueillement':s.event.id==='ramadan'?'Ramadan Moubarak':'Belle fête',s.certainty];
 if(!s.full)values[3]=s.certainty.includes('indicative')||s.certainty.includes('indicatif')?'Indicatif':s.certainty.includes('estimé')?'Heure estimée':'';
 panel.setAttribute('aria-label',s.event.title+' · '+values[2]+' · '+s.certainty);
 const encoded=JSON.stringify(values);if(encoded!==last){[caption,title,num,note].forEach((n,i)=>n.textContent=values[i]);last=encoded;}
}
tick();setInterval(tick,250);document.addEventListener('visibilitychange',tick);window.addEventListener('pagehide',()=>setMute(false));window.addEventListener('pageshow',tick);
})();
