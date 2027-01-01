(()=>{'use strict';
const api=window.YSTVGridOrder,$=id=>document.getElementById(id),catalog=api.catalog.filter(c=>api.radioMode||new URLSearchParams(location.search).get('mode')==='officiel'||c.id!=='religion'||(()=>{try{return localStorage.getItem('ystv-religion-option-v1')==='1'}catch{return false}})()),defaults=catalog.map(c=>c.id),byId=new Map(catalog.map(c=>[c.id,c]));
const owner=new URLSearchParams(location.search).get('mode')==='officiel';
let official=defaults.slice(),order=defaults.slice(),selected=defaults[0],ready=false,officialOk=false;
if(owner){$('page-title').textContent='Organiser la grille officielle';$('description').textContent='Prépare l’ordre de présentation commun à tous les téléspectateurs. Les numéros officiels restent fixes.';$('back').href='regie.html';$('back').textContent='‹ Retour à la régie';$('return').href='regie.html';$('return').textContent='Retour à la régie';$('owner-panel').hidden=false;$('save').hidden=true;$('reset').textContent=api.radioMode?'Rétablir la grille publiée':'Réinitialiser la grille d’origine'}
if(api.radioMode){
 $('page-title').textContent=owner?'Organiser la grille officielle des radios':'Organiser mes radios';
 $('description').textContent=owner?'Prépare l’ordre de présentation commun à tous les auditeurs.':'Choisis l’emplacement de chaque station. Ton ordre reste propre à cet appareil.';
 $('back').href=owner?'regie.html':'radio/';$('back').textContent=owner?'‹ Retour à la régie':'‹ Retour aux radios';
 $('return').href=owner?'regie.html':'radio/';$('return').textContent=owner?'Retour à la régie':'Retour aux radios';
 document.querySelector('label[for="channel"]').textContent='Radio à déplacer';
 document.querySelector('#owner-panel p').innerHTML='Seul le propriétaire ou une personne autorisée sur GitHub peut modifier la grille visible par tous. Copie la configuration, ouvre GitHub, remplace le contenu de <b>radio-grille.json</b> et valide le commit sur la branche principale.';
 $('github').href='https://github.com/lmaghrebin83/Film/edit/main/ys-tv/radio-grille.json';
}
function say(text){$('status').textContent=text}
function paint(){
 const sel=$('channel');sel.replaceChildren();for(const id of order){const c=byId.get(id),o=document.createElement('option');o.value=id;o.textContent=(order.indexOf(id)+1)+' · '+c.title;sel.append(o)}sel.value=selected;
 const i=order.indexOf(selected);$('position').value=i+1;$('position').max=order.length;
 $('up').disabled=!ready||i<=0;$('down').disabled=!ready||i>=order.length-1;$('move').disabled=!ready;$('reset').disabled=!ready;$('save').disabled=!ready;$('copy').disabled=!ready||!officialOk;
 const list=$('order-list'),scroll=list.scrollTop;list.replaceChildren();for(const [n,id] of order.entries()){const c=byId.get(id),row=document.createElement('div'),pos=document.createElement('span'),btn=document.createElement('button'),num=document.createElement('span');row.className='row'+(id===selected?' selected':'');row.setAttribute('role','listitem');pos.className='position';pos.textContent=n+1;btn.textContent=c.title;btn.type='button';btn.setAttribute('aria-label','Sélectionner '+c.title+', emplacement '+(n+1));btn.onclick=()=>{selected=id;paint();$('channel').focus()};num.className='channel-number';num.textContent=api.radioMode?'':'N° '+String(c.number).padStart(2,'0');row.append(pos,btn,num);list.append(row)}list.scrollTop=scroll;
 if(owner)$('json').value=JSON.stringify({version:1,order},null,2)+'\n';
}
function move(pos){const n=Number(pos);if(!Number.isInteger(n)||n<1||n>order.length){say('Choisis un emplacement de 1 à '+order.length+'.');return;}order=api.move(order,selected,n);paint();say(byId.get(selected).title+' déplacée à l’emplacement '+n+'. '+(owner?'La configuration reste à publier.':'Enregistre ta grille pour conserver ce changement.'))}
$('channel').onchange=()=>{selected=$('channel').value;paint()};$('move').onclick=()=>move($('position').value);$('up').onclick=()=>move(order.indexOf(selected));$('down').onclick=()=>move(order.indexOf(selected)+2);
$('reset').onclick=()=>{order=owner&&!api.radioMode?defaults.slice():official.slice();if(owner){say(api.radioMode?'Ordre officiel publié rétabli dans l’éditeur.':'Grille d’origine rétablie. Publie la configuration pour l’appliquer à tous.')}else if(api.reset()){say('Ordre officiel rétabli sur cet appareil.')}else{say('Le stockage local est indisponible.')}paint()};
$('save').onclick=()=>{say(api.save(order,defaults)?'Grille personnelle enregistrée sur cet appareil.':'Impossible d’enregistrer : le stockage local est indisponible.')};
$('copy').onclick=async()=>{if(!officialOk)return;try{await navigator.clipboard.writeText($('json').value);say('Configuration copiée. Ouvre GitHub pour la publier.')}catch{$('json').focus();$('json').select();say('Sélectionne et copie la configuration manuellement.')}};
paint();api.official(defaults).then(r=>{official=r.order;officialOk=r.ok;ready=!owner||r.ok;order=owner?official.slice():api.personal(defaults)||official.slice();selected=order[0];paint();if(!r.ok)say(owner?'Impossible de charger la grille officielle. Actualise cette page avant de publier.':'Grille officielle inaccessible : ordre de secours affiché.');else if(!owner)say(api.personal(defaults)?'Grille personnelle chargée.':'Ordre officiel affiché.')});
})();