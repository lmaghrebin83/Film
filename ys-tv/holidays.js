/* YS.TV — calendriers religieux. Référence civile : Europe/Paris.
   Fêtes juives : Hebcal (diaspora, français), avec un calendrier principal de secours.
   Fêtes chrétiennes : calendrier occidental français + grandes fêtes orthodoxes,
   calculées chaque année. Pas de géolocalisation et aucune commande du lecteur. */
(()=>{
'use strict';
const zone='Europe/Paris';
const dateFmt=new Intl.DateTimeFormat('fr-FR',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
const hebFmt=new Intl.DateTimeFormat('en-u-ca-hebrew',{timeZone:'UTC',month:'long',day:'numeric',year:'numeric'});
const box=document.getElementById('holiday-ticker'),rail=document.getElementById('holiday-rail'),title=document.getElementById('holiday-text');
if(!box||!rail||!title)return;
const islamOptions={timeZone:'UTC',month:'numeric',day:'numeric',year:'numeric'};
let islamFmt;try{islamFmt=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',islamOptions)}catch{islamFmt=new Intl.DateTimeFormat('en-u-ca-islamic-civil',islamOptions)};
const toKey=d=>d.toISOString().slice(0,10);
function localKey(now=new Date()){const p=Object.fromEntries(dateFmt.formatToParts(now).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;}
function day(y,m,d){return new Date(Date.UTC(y,m-1,d,12));}
function add(d,n){return new Date(d.getTime()+n*86400000);}
function sundayOnOrAfter(d){return add(d,(7-d.getUTCDay())%7);}
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),v=h+l-7*m+114;return day(y,Math.floor(v/31),v%31+1);}
function julianGap(y,m){const n=m<3?y-1:y;return Math.floor(n/100)-Math.floor(n/400)-2;}
function julianDate(y,m,d){return add(day(y,m,d),julianGap(y,m));}
function orthodoxEaster(y){const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,v=d+e+114;return julianDate(y,Math.floor(v/31),v%31+1);}
function christian(y){const dates={};function put(d,label){const k=toKey(d);if(!dates[k])dates[k]=[];if(!dates[k].includes(label))dates[k].push(label);}
const pas=easter(y),op=orthodoxEaster(y);
for(const [offset,label] of [[-46,'Mercredi des Cendres — début du Carême'],[-7,'Dimanche des Rameaux'],[-3,'Jeudi saint'],[-2,'Vendredi saint'],[-1,'Samedi saint'],[0,'Pâques'],[1,'Lundi de Pâques'],[39,'Ascension'],[49,'Pentecôte'],[50,'Lundi de Pentecôte'],[56,'Sainte-Trinité'],[63,'Fête-Dieu'],[68,'Sacré-Cœur']])put(add(pas,offset),label);
for(const [m,d,label] of [[1,1,'Sainte Marie, Mère de Dieu'],[2,2,'Présentation du Seigneur — Chandeleur'],[6,24,'Nativité de saint Jean-Baptiste'],[6,29,'Saints Pierre et Paul'],[8,6,'Transfiguration'],[8,15,'Assomption'],[9,8,'Nativité de Marie'],[9,14,'Exaltation de la Croix'],[11,1,'Toussaint'],[11,2,'Commémoration des défunts'],[11,21,'Présentation de Marie'],[12,8,'Immaculée Conception'],[12,24,'Veillée de Noël'],[12,25,'Noël'],[12,26,'Saint Étienne']])put(day(y,m,d),label);
// Transferts des deux solennités lorsque la Semaine sainte ou l’octave les empêche.
const joseph=day(y,3,19),ann=day(y,3,25);
put(joseph>=add(pas,-7)&&joseph<=add(pas,7)?add(pas,-8):joseph.getUTCDay()===0?add(joseph,1):joseph,'Saint Joseph');
put(ann>=add(pas,-7)&&ann<=add(pas,7)?add(pas,8):ann.getUTCDay()===0?add(ann,1):ann,'Annonciation');
const ep=sundayOnOrAfter(day(y,1,2));put(ep,'Épiphanie');put(ep.getUTCDate()>=7?add(ep,1):add(ep,7),'Baptême du Seigneur');
const advent=sundayOnOrAfter(day(y,11,27));put(advent,'Premier dimanche de l’Avent');put(add(advent,-7),'Christ Roi');
const noel=day(y,12,25),fam=sundayOnOrAfter(add(noel,1));put(fam.getUTCMonth()===11?fam:day(y,12,30),'Sainte Famille');
put(day(y,10,31),'Fête de la Réformation (protestants)');
for(const [offset,label] of [[-48,'Début du Grand Carême orthodoxe'],[-7,'Rameaux orthodoxes'],[-2,'Vendredi saint orthodoxe'],[0,'Pâques orthodoxes'],[39,'Ascension orthodoxe'],[49,'Pentecôte orthodoxe']]){const d=add(op,offset);const common=label.replace(' orthodoxes','').replace(' orthodoxe','');if(!(dates[toKey(d)]||[]).includes(common))put(d,label);}
for(const [m,d,label] of [[1,6,'Théophanie (orthodoxes)'],[2,2,'Présentation du Seigneur (orthodoxes)'],[3,25,'Annonciation (orthodoxes)'],[8,6,'Transfiguration (orthodoxes)'],[8,15,'Dormition de la Mère de Dieu'],[9,8,'Nativité de la Mère de Dieu'],[9,14,'Exaltation de la Croix (orthodoxes)'],[11,21,'Entrée au Temple de la Mère de Dieu'],[12,25,'Noël (calendrier julien)']]){
 if(m!==12&&!((dates[toKey(day(y,m,d))]||[]).some(x=>x===label||label.startsWith(x+' ('))))put(day(y,m,d),label);
 for(const yr of [y-1,y]){const old=julianDate(yr,m,d);if(old.getUTCFullYear()===y)put(old,label+' — ancien calendrier');}
}return dates;}
function heb(d){const p=Object.fromEntries(hebFmt.formatToParts(d).map(x=>[x.type,x.value]));return {m:p.month,n:+p.day};}
function jewishFallback(d){const {m,n}=heb(d),out=[];const addIf=(yes,s)=>{if(yes)out.push(s)};
 addIf(m==='Elul'&&n===29,'Veille de Roch Hachana');addIf(m==='Tishri'&&n>=1&&n<=2,'Roch Hachana');addIf(m==='Tishri'&&n===9,'Veille de Yom Kippour');addIf(m==='Tishri'&&n===10,'Yom Kippour');addIf(m==='Tishri'&&n===14,'Veille de Soukkot');addIf(m==='Tishri'&&n>=15&&n<=21,'Soukkot');addIf(m==='Tishri'&&n===22,'Chemini Atséret');addIf(m==='Tishri'&&n===23,'Simhat Torah');
 for(let i=0;i<8;i++){const h=heb(add(d,-i));if(h.m==='Kislev'&&h.n===25){out.push('Hanoucca — jour '+(i+1));break;}}
 addIf(m==='Kislev'&&n===24,'Veille de Hanoucca');addIf(m==='Shevat'&&n===15,'Tou Bichvat');addIf((m==='Adar'||m==='Adar II')&&n===14,'Pourim');addIf((m==='Adar'||m==='Adar II')&&n===15,'Chouchan Pourim');addIf(m==='Nisan'&&n===14,'Veille de Pessa’h');addIf(m==='Nisan'&&n>=15&&n<=22,'Pessa’h');addIf(m==='Iyar'&&n===18,'Lag BaOmer');addIf(m==='Sivan'&&n===5,'Veille de Chavouot');addIf(m==='Sivan'&&n>=6&&n<=7,'Chavouot');addIf(m==='Av'&&n===15,'Tou BeAv');return out;}
// Ramadan et Aïd 2027 : dates annoncées par le CFCM le 16/12/2026.
// Pour les autres dates, calendrier hégirien calculé indicatif (observation locale possible).
function islamic(d){const k=toKey(d),v=Object.fromEntries(islamFmt.formatToParts(d).map(x=>[x.type,x.value]));const month=+v.month,n=+v.day;
if(k==='2027-02-07')return ['Demain commence le Ramadan — bon Ramadan à toutes et à tous !'];
if(k>='2027-02-08'&&k<='2027-03-08')return ['Ramadan — bon Ramadan à toutes et à tous !'+(k==='2027-03-08'?' Demain, Aïd el-Fitr.':'')];
if(k==='2027-03-09')return ['Aïd el-Fitr — joyeuse fête à toutes les personnes qui la célèbrent !'];
const indicative=' (date indicative selon l’observation lunaire)';
const tomorrow=Object.fromEntries(islamFmt.formatToParts(add(d,1)).map(x=>[x.type,x.value]));
if(month===8&&+tomorrow.month===9)return ['Demain, début prévu du Ramadan — bon Ramadan !'+indicative];
if(month===9)return ['Ramadan — bon Ramadan à toutes et à tous !'+indicative+(+tomorrow.month===10?' Demain, Aïd el-Fitr attendu.':'')];
if(month===10&&n===1)return ['Aïd el-Fitr — joyeuse fête à toutes les personnes qui la célèbrent !'+indicative];
if(month===12&&n===9)return ['Jour d’Arafat'+indicative];
if(month===12&&n===10)return ['Aïd el-Adha — joyeuse fête à toutes les personnes qui la célèbrent !'+indicative];
if(month===1&&n===1)return ['Nouvel An hégirien'+indicative];
if(month===1&&n===10)return ['Achoura'+indicative];
if(month===3&&n===12)return ['Mawlid — commémoration de la naissance du Prophète'+indicative];
if(month===7&&n===27)return ['Al-Isra et Al-Mi’raj — commémoration du voyage nocturne'+indicative];
return [];}
const memory=new Map(),inflight=new Set(),attempts=new Map();
function saved(y){if(memory.has(y))return memory.get(y);try{const v=JSON.parse(localStorage.getItem('ystv-holidays-hebcal-v1-'+y)||'null');if(v?.days&&Number.isFinite(v.saved)){memory.set(y,v);return v}}catch{}return null;}
async function load(y){const cached=saved(y);if(inflight.has(y)||Date.now()-(attempts.get(y)||0)<600000||cached&&Date.now()-cached.saved<7*86400000)return;inflight.add(y);attempts.set(y,Date.now());
try{const url=new URL('https://www.hebcal.com/hebcal');url.search=new URLSearchParams({v:'1',cfg:'json',year:String(y),month:'x',maj:'on',min:'on',mf:'on',nx:'on',ss:'on',i:'off',lg:'fr'}).toString();const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);let data;try{const res=await fetch(url,{signal:controller.signal,credentials:'omit',cache:'no-store'});if(!res.ok)throw Error('Calendrier indisponible');data=await res.json()}finally{clearTimeout(timeout)}
if(!Array.isArray(data?.items)||data.items.length<20)throw Error('Calendrier incomplet');const days={};for(const item of data.items){const date=item.date,name=item.title;if(typeof date!=='string'||!date.startsWith(y+'-')||!/^\d{4}-\d{2}-\d{2}$/.test(date)||typeof name!=='string'||!name.trim()||name.length>200)continue;(days[date]??=[]).push(name.trim());}if(Object.keys(days).length<20)throw Error('Calendrier incomplet');const rec={saved:Date.now(),days};memory.set(y,rec);try{localStorage.setItem('ystv-holidays-hebcal-v1-'+y,JSON.stringify(rec))}catch{}
}catch(e){console.warn('YS.TV calendrier juif : calendrier principal de secours utilisé.');}finally{inflight.delete(y);tick();}}
const every=2*60*60*1000;
const radioMode=window.YSTVRadioMode===true,displayKey=radioMode?'ystv-radio-holidays-last-v1':'ystv-holidays-last-v2';
let visibleUntil=0,started=Date.now(),cachedYear=0,christianDays={},lastShown=0;
function priorDisplay(){try{return Math.max(lastShown,Number(localStorage.getItem(displayKey))||0)}catch{return lastShown}}
function markShown(now){lastShown=now;try{localStorage.setItem(displayKey,String(now))}catch{}}
function eligible(now,last){return !last||now-last>=every||now<last;}
function hide(){box.hidden=true;rail.classList.remove('walking');}
function tick(){if(radioMode?!window.YSTVRadioReligion?.():document.hidden)return;const now=Date.now(),key=localKey(),y=+key.slice(0,4);if(cachedYear!==y){christianDays=christian(y);cachedYear=y}const cache=saved(y);load(y);
const prayer=document.getElementById('prayer-ticker');
if(!box.hidden){if(now>=visibleUntil||prayer&&!prayer.hidden)hide();return;}
if(now-started<8000||!eligible(now,priorDisplay())||prayer&&!prayer.hidden)return;
if(['broadcast-flash','broadcast-next'].some(id=>{const el=document.getElementById(id);return el&&!el.hidden}))return;
const d=new Date(key+'T12:00:00Z');
const jewish=cache?cache.days[key]||[]:inflight.has(y)?[]:jewishFallback(d);
const christ=(christianDays[key]||[]).map(t=>t==='Noël'||t==='Veillée de Noël'?t+' — joyeux Noël à toutes et à tous !':t);
const jewishGreetings=jewish.map(t=>/hanou[ck]/i.test(t)?t+' — joyeuse Hanoucca !':t);
const segments=[['Calendrier chrétien',christ],['Calendrier juif',jewishGreetings],['Calendrier musulman',islamic(d)],['Autres fêtes religieuses',radioMode?(window.YSTVRadioHolidayMessages?.(key)||[]):[]]].filter(([,items])=>items.length);
if(!segments.length)return;
title.textContent=segments.map(([label,items])=>label.toUpperCase()+' : '+[...new Set(items)].join(' · ')).join('  •  ');
box.hidden=false;rail.classList.remove('walking');
if(radioMode){window.dispatchEvent(new CustomEvent('ystv-holiday',{detail:{key,text:title.textContent}}));visibleUntil=now+15000;markShown(now);return;}
// Calcule la durée de passage selon la largeur réelle du texte. Un seul défilement.
const distance=box.clientWidth+rail.scrollWidth;
const duration=Math.max(15,Math.ceil(distance/72));
rail.style.setProperty('--holiday-duration',duration+'s');rail.getBoundingClientRect();
rail.classList.add('walking');visibleUntil=now+duration*1000+100;markShown(now);
}
tick();setInterval(tick,1000);document.addEventListener('ystv-radio-religion-start',tick);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
})();