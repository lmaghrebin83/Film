/* YS.TV — horaires locaux de Saint-Mandrier-sur-Mer, sans commande du lecteur. */
(()=> {
'use strict';
const text=document.getElementById('prayer-text'),banner=document.getElementById('prayer-ticker');if(!text||!banner)return;
const timeZone='Europe/Paris',names=[['Fajr','Fajr'],['Dhuhr','Dhohr'],['Asr','Asr'],['Maghrib','Maghreb'],['Isha','Icha']];
const dt=new Intl.DateTimeFormat('fr-FR',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const months=new Map(),fetching=new Set(),attempts=new Map();
const cacheKey='ystv-prayer-fr12-saint-mandrier-v1-';
function local(date=new Date()){const p=Object.fromEntries(dt.formatToParts(date).map(({type,value})=>[type,value]));return {year:Number(p.year),month:Number(p.month),day:Number(p.day),minute:Number(p.hour)*60+Number(p.minute),dayKey:p.year+'-'+p.month+'-'+p.day,monthKey:p.year+'-'+p.month};}
function monthKey(y,m){return y+'-'+String(m).padStart(2,'0')}
function parseTime(value){const m=String(value||'').match(/^(\d{2}):(\d{2})(?:\s.*)?$/);if(!m||Number(m[1])>23||Number(m[2])>59)return null;return {time:m[1]+':'+m[2],minute:Number(m[1])*60+Number(m[2])};}
function normalise(data,year,month){const days={};if(!Array.isArray(data))return days;for(const entry of data){const d=entry?.date?.gregorian?.date?.match(/^(\d{2})-(\d{2})-(\d{4})$/);if(!d||+d[2]!==month||+d[3]!==year||entry?.meta?.timezone!==timeZone||Number(entry?.meta?.method?.id)!==12)continue;const times=names.map(([key,label])=>({label,...parseTime(entry.timings?.[key])}));if(times.every(t=>typeof t.minute==='number')&&times.every((t,i)=>!i||t.minute>times[i-1].minute))days[Number(d[1])]=times;}return days;}
function cached(year,month){const key=monthKey(year,month);if(months.has(key))return months.get(key);try{const saved=JSON.parse(localStorage.getItem(cacheKey+key)||'null');if(saved?.days&&typeof saved.fetchedDay==='string'){months.set(key,saved);return saved;}}catch{}return null;}
async function load(year,month){const key=monthKey(year,month),now=local(),cache=cached(year,month);if(cache?.fetchedDay===now.dayKey||fetching.has(key)||(Date.now()-(attempts.get(key)||0)<60000))return;fetching.add(key);attempts.set(key,Date.now());
try{const url=new URL('https://api.aladhan.com/v1/calendar/'+year+'/'+month);url.search=new URLSearchParams({latitude:'43.078',longitude:'5.929',method:'12',school:'0',timezonestring:timeZone}).toString();const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),12000);let data;try{const response=await fetch(url,{signal:controller.signal,credentials:'omit',cache:'no-store'});if(!response.ok)throw Error('Horaires indisponibles');data=await response.json();}finally{clearTimeout(timeout)}const days=normalise(data?.data,year,month),count=new Date(Date.UTC(year,month,0)).getUTCDate();if(Object.keys(days).length!==count)throw Error('Calendrier incomplet');const result={fetchedDay:now.dayKey,days};months.set(key,result);try{localStorage.setItem(cacheKey+key,JSON.stringify(result));}catch{}}
catch(error){console.warn('YS.TV : horaires de prière indisponibles.',error?.message||'');}finally{fetching.delete(key);render();}}
// Affichage uniquement pendant la minute exacte de chaque prière.
function currentPrayer(now,times){return times?.find(t=>now.minute===t.minute)||null;}
let lastRadioPrayer='';
function render(){if(window.YSTVRadioMode&&!window.YSTVRadioReligion?.()){banner.hidden=true;return;}const now=local(),day=cached(now.year,now.month)?.days?.[now.day];load(now.year,now.month);
const prayer=currentPrayer(now,day);
if(!prayer){banner.hidden=true;banner.classList.remove('prayer-now');return;}
const copy='Il est l’heure de la prière de '+prayer.label+' — '+prayer.time+'  •  Saint-Mandrier-sur-Mer';
if(text.textContent!==copy)text.textContent=copy;
banner.classList.add('prayer-now');banner.hidden=false;if(window.YSTVRadioMode&&window.YSTVRadioReligion?.()){const key=now.dayKey+':'+prayer.label;if(key!==lastRadioPrayer){lastRadioPrayer=key;window.dispatchEvent(new CustomEvent('ystv-prayer',{detail:{text:copy,label:prayer.label,time:prayer.time,key}}));}}}

render();setInterval(render,1000);document.addEventListener('ystv-radio-religion-start',render);document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
})();