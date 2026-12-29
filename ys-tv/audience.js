/* YS.TV : ancien suivi GA4 retiré. La mesure Younivers distincte utilise younivers-service.js, sans identifiant. */
(()=>{
'use strict';
if(window.top!==window||window.__ystvAudience)return;
window.__ystvAudience=true;
// Nettoyage de la configuration précédente, sans envoyer d'événement.
window['ga-disable-G-J8735MJBDS']=true;
try{localStorage.removeItem('ystv-audience-consent-v1')}catch{}
try{
 for(const part of document.cookie.split(';')){
  const name=part.trim().split('=')[0];
  if(!/^_ga(?:_|$)/.test(name))continue;
  for(const path of ['/Film/ys-tv','/Film/ys-tv/']){
   document.cookie=name+'=; Max-Age=0; Path='+path+'; SameSite=Lax';
   document.cookie=name+'=; Max-Age=0; Path='+path+'; Domain='+location.hostname+'; SameSite=Lax';
  }
 }
}catch{}
// Remplace l'ancien lien de préférences, sans fenêtre ni cartouche.
const footer=document.querySelector('.viewer-footer');
if(footer){
 const link=document.createElement('a');
 link.href='confidentialite.html';
 link.textContent='Confidentialité';
 link.style.cssText='font:12px system-ui;color:inherit;text-decoration:underline;padding:7px;flex-basis:100%';
 footer.append(link);
}
})();
