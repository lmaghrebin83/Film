'use strict';
const $=id=>document.getElementById(id);
const form=$('f');
const fields=['titre','service','destination','media','date','statut','notes','tvCategory','duration','ageRating'];
const services=['YS.TV','YS.Radio','YS Library','Applications','Calendrier'];
const nav=[['▦','Tableau de bord'],['▤','Contenus'],['▣','Programmation'],['◷','Replays'],['▣','YS.TV'],['◉','YS.Radio'],['▥','YS Library'],['▧','Applications'],['✓','Publications'],['□','Calendrier']];
let rows=[],storageIssue=false,view='Tableau de bord',edit=null,published=null,habitual=[],live=false;
try{const saved=JSON.parse(localStorage.getItem('rty-drafts')||'[]');if(Array.isArray(saved))rows=saved.filter(r=>r&&typeof r==='object');else storageIssue=true}catch{storageIssue=true}
const parisClock=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const parisDate=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const clock=()=>{$('clock').textContent=parisClock.format(new Date())};
clock();setInterval(clock,1000);
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function button(label,fn,cls='secondary'){const b=el('button',cls,label);b.type='button';b.onclick=fn;return b}
function empty(parent,message){parent.append(el('p','empty',message))}
function safeSave(){if(storageIssue){alert('Les brouillons existants ne sont pas lisibles. Aucun écrasement effectué.');return false}try{localStorage.setItem('rty-drafts',JSON.stringify(rows));return true}catch{alert('Stockage indisponible : exportez vos brouillons.');return false}}
function publishedItem(r){return published?.find(i=>i.id==='regie-'+r.id)}
function isTV(){return form.elements.service.value==='YS.TV'}
function showTV(){$('tv-fields').hidden=!isTV()}
function clearForm(service){edit=null;form.reset();if(services.includes(service))form.elements.service.value=service;showTV();$('form-title').textContent='Préparer un contenu';$('editor-note').textContent='Les brouillons restent sur cet appareil.'}
function setView(next,{keep=false}={}){
 view=next;
 for(const p of document.querySelectorAll('.view'))p.hidden=true;
 const id=next==='Tableau de bord'?'dashboard':next==='Programmation'?'schedule-view':next==='Replays'?'replay-view':next==='Connexion'?'login-view':'content-view';
 $(id).hidden=false;$('view').textContent=next;
 for(const b of $('nav').querySelectorAll('button')){b.classList.toggle('active',b.dataset.view===next);if(b.dataset.view===next)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 if(id==='content-view'&&!keep&&!edit&&services.includes(next))clearForm(next);
 if(next!=='Tableau de bord'&&live)stopLive();
 render();
 window.scrollTo({top:0,behavior:'auto'});
}
for(const [icon,label] of nav){const b=button(label,()=>setView(label),'nav-btn');b.replaceChildren(el('span','nav-icon',icon),el('span','',label));b.dataset.view=label;$('nav').append(b)}
for(const b of document.querySelectorAll('[data-view]'))if(!b.classList.contains('nav-btn'))b.onclick=()=>setView(b.dataset.view);
$('import').onclick=()=>{clearForm(services.includes(view)?view:'YS.TV');setView('Contenus',{keep:true});$('editor').scrollIntoView({block:'start'});form.elements.titre.focus()};
$('cancel-edit').onclick=()=>clearForm(services.includes(view)?view:'YS.TV');
form.elements.service.onchange=showTV;
function editRow(r){if(publishedItem(r)){alert('Ce programme est déjà inscrit au catalogue public. Le brouillon local est conservé.');return}
 clearForm(r.service);edit=r.id;
 for(const k of fields)if(r[k]!=null)form.elements[k].value=r[k];
 if(!form.elements.statut.value)form.elements.statut.value='À valider';
 for(const k of ['includeYS1','rightsConfirmed'])form.elements[k].checked=r[k]==='on';
 showTV();$('form-title').textContent='Modifier le brouillon';$('editor-note').textContent='Après modification, valide à nouveau le brouillon.';
 setView('Contenus',{keep:true});$('editor').scrollIntoView({block:'start'});form.elements.titre.focus();
}
form.onsubmit=e=>{e.preventDefault();const r=Object.fromEntries(new FormData(form));if(/coran|quran|qur.an|قرآن/i.test(r.destination||'')){alert('Destination Coran protégée.');return}
 const old=rows.find(x=>x.id===edit);r.id=edit||crypto.randomUUID();r.historique=[...(Array.isArray(old?.historique)?old.historique:[]),new Date().toISOString()+' : enregistrement'];const previous=rows;rows=rows.filter(x=>x.id!==r.id);rows.push(r);if(!safeSave()){rows=previous;return}clearForm(r.service);render();
};
function validate(r){const previous=r.statut,history=r.historique;r.statut='Validé localement — non publié';r.historique=[...(Array.isArray(history)?history:[]),new Date().toISOString()+' : validation locale'];if(!safeSave()){r.statut=previous;r.historique=history}render()}
function renderDrafts(){const p=$('list');p.replaceChildren();let filtered=rows.filter(r=>(!services.includes(view)||r.service===view)&&JSON.stringify(r).toLowerCase().includes($('q').value.toLowerCase()));
 if(view==='Publications')filtered=filtered.filter(r=>r.statut==='Validé localement — non publié'||publishedItem(r));
 if(!filtered.length){empty(p,storageIssue?'Stockage de brouillons illisible.':'Aucun brouillon dans cette vue.');return}
 for(const r of filtered){const a=el('article','draft');a.append(el('h3','',r.titre||'Sans titre'),el('p','',[r.service,r.destination,publishedItem(r)?'Publié (catalogue)':r.statut,r.date?.replace('T',' ')].filter(Boolean).join(' · ')));
 const actions=el('div','row-actions');
 if(!publishedItem(r)){actions.append(button('Modifier',()=>editRow(r)),button('Valider localement',()=>validate(r)));
 if(r.service==='YS.TV'&&r.statut==='Validé localement — non publié')actions.append(button('Publier sur GitHub',()=>{try{RTYPublication.openRequest(r)}catch(e){alert(e.message)}},'primary'))}
 a.append(actions);p.append(a)}
}
$('q').oninput=renderDrafts;
$('export').onclick=()=>{if(storageIssue){alert('Brouillons illisibles : export annulé.');return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));a.download='rty-brouillons.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('test-login').onclick=()=>RTYPublication.test();
const channelList=(window.YSTVGroups?.publicChannels||[{id:'general',title:'YS1',number:1}]).filter(c=>!c.premium);
for(const c of channelList){const option=new Option(String(c.number).padStart(2,'0')+' · '+c.title,c.id);$('channel').append(option)}
function previewURL(){const c=$('channel').value;return '../ys-tv/embed.html'+(c==='general'?'':'?channel='+encodeURIComponent(c))}
function startLive(){live=true;$('standby').hidden=true;$('preview').hidden=false;$('preview').src=previewURL();$('stop-live').hidden=false}
function stopLive(){live=false;$('preview').hidden=true;$('preview').removeAttribute('src');$('standby').hidden=false;$('stop-live').hidden=true}
$('show-live').onclick=startLive;$('stop-live').onclick=stopLive;
$('channel').onchange=()=>{$('channel-label').textContent=$('channel').selectedOptions[0]?.textContent||'YS1';if(live)startLive()};
$('expand').onclick=()=>{const monitor=$('screen').closest('.monitor');const expanded=monitor.classList.toggle('expanded');$('expand').textContent=expanded?'Réduire le moniteur':'Agrandir le moniteur'};
for(const b of document.querySelectorAll('[data-quick]'))b.onclick=()=>{const key=b.dataset.quick;if(key==='weather'){setView('Programmation');return}if(key==='music'){setView('YS.TV');$('editor-note').textContent='Catalogue musical : circuit spécifique inchangé, hors publication TV de cette régie.';return}
 clearForm('YS.TV');form.elements.tvCategory.value=key;setView('Contenus',{keep:true});$('editor').scrollIntoView({block:'start'})};
function programRow(parent,time,title,sub){const r=el('div','program-row'),t=el('time','',time),d=el('div');d.append(el('strong','',title),el('small','',sub));r.append(t,d);parent.append(r)}
function upcomingSlots(){return (published||[]).filter(i=>i.regieMode==='slot'&&Number.isFinite(Date.parse(i.scheduledAt))&&Date.parse(i.scheduledAt)>Date.now()).sort((a,b)=>Date.parse(a.scheduledAt)-Date.parse(b.scheduledAt))}
function habitualNext(){if(!habitual.length)return[];const p=parisClock.format(new Date()).split(':').map(Number),minute=p[0]*60+p[1];return [...habitual.filter(x=>x.minute>minute),...habitual.filter(x=>x.minute<=minute)].map(x=>({...x,tomorrow:x.minute<=minute}))}
function hhmm(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function replayItems(){return (published||[]).filter(i=>i.regieMode==='loop'||i.regieMode==='replay'||i.replay===true)}
function renderSchedule(){
 const upcoming=upcomingSlots(),replays=replayItems();
 $('draft-count').textContent=storageIssue?'—':rows.filter(r=>!publishedItem(r)&&r.statut!=='Archivé').length;
 $('slot-count').textContent=published===null?'—':upcoming.length;
 $('replay-count').textContent=published===null?'—':replays.length;
 $('published-note').textContent=published===null?'Catalogue régie indisponible ou en chargement.':upcoming.length?upcoming.length+' créneau(x) confirmé(s) à venir.':'Aucun passage supplémentaire validé.';
 const next=$('next-list');next.replaceChildren();
 for(const item of upcoming.slice(0,3))programRow(next,parisDate.format(new Date(item.scheduledAt)),item.title,'Catalogue régie · '+item.category);
 if(upcoming.length<3)for(const h of habitualNext().slice(0,3-upcoming.length))programRow(next,hhmm(h.minute),h.label,'Grille habituelle · YS1'+(h.tomorrow?' · demain':''));
 if(!next.children.length)empty(next,'Pas de programme confirmé à afficher.');
 const schedule=$('schedule-list');schedule.replaceChildren();for(const i of upcoming)programRow(schedule,parisDate.format(new Date(i.scheduledAt)),i.title,'Catalogue régie · '+i.category);
 if(published===null)empty(schedule,'Catalogue régie non chargé.');else if(!upcoming.length)empty(schedule,'Aucun créneau supplémentaire confirmé.');
 for(const h of habitualNext())programRow(schedule,hhmm(h.minute),h.label,'Grille habituelle · YS1'+(h.tomorrow?' · demain':''));
 const drafts=$('draft-schedule');drafts.replaceChildren();for(const r of rows.filter(r=>r.date&&!publishedItem(r)))programRow(drafts,r.date.replace('T',' '),r.titre,r.statut||'Brouillon');if(!drafts.children.length)empty(drafts,'Aucun brouillon programmé.');
 const replay=$('replay-list');replay.replaceChildren();for(const i of replays)programRow(replay,'↻',i.title,i.regieMode==='loop'?'Rotation': 'Replay');if(!replay.children.length)empty(replay,published===null?'Catalogue régie non chargé.':'Aucun replay ou rotation dans le catalogue régie.');
 const draftReplay=$('draft-replays');draftReplay.replaceChildren();for(const r of rows.filter(r=>r.statut==='Replay'&&!publishedItem(r)))programRow(draftReplay,'↻',r.titre,r.service);if(!draftReplay.children.length)empty(draftReplay,'Aucun brouillon replay.');
}
function render(){renderDrafts();renderSchedule()}
async function fetchJSON(path){const r=await fetch(path,{cache:'no-store'});if(!r.ok)throw Error('catalogue');const data=await r.json();if(data.schemaVersion!==1||!Array.isArray(data.items))throw Error('format');return data.items}
async function loadCatalogues(){try{const result=await Promise.all([fetchJSON('../ys-tv/regie-programmes.json'),fetchJSON('../ys-tv/direct-live.json')]);published=result.flat().filter(i=>i&&i.published===true&&typeof i.title==='string')}catch{published=null}
 try{const response=await fetch('../ys-tv/app.js',{cache:'no-store'});if(!response.ok)throw Error();const raw=await response.text();const source=raw.match(/const SLOT_ROWS=\[([\s\S]*?)\n\];/)?.[1]||'';habitual=Array.from(source.matchAll(/^\s*\[(\d+),\s*(?:'([^']+)'|(religion\.title)),/gm),m=>({minute:Number(m[1]),label:m[2]||'Religion'})).filter(h=>h.minute>=0&&h.minute<1440);if(!habitual.length)throw Error()}catch{habitual=[]}
 render();
}
$('reload-catalogue').onclick=loadCatalogues;
showTV();setView('Tableau de bord');loadCatalogues();setInterval(renderSchedule,30000);
