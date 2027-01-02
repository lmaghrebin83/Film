/* RTY: GitHub's authenticated issue confirmation; no personal access token. */
'use strict';
window.RTYPublication = (() => {
  const repository='https://github.com/lmaghrebin83/Film';
  const categories=new Set(["film","serie","telefilm","shortcom","animation","documentaires","spectacles","evenements","archives","info","flash_info","edition_speciale","reportage","magazines","jeux","divertissement","telerealite","sports","service","cuisine","bricolage","mecanique","formats_courts","sciences","jeunesse","weekend","soutien_scolaire","infotainment","docufiction","publicite"]);
  const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const civil=ms=>fmt.format(new Date(ms)).replace(' ','T');
  function scheduled(value){
    if(!value)return null;
    const target=value.length===16?value+':00':value, nominal=Date.parse(target+'Z');
    if(!Number.isFinite(nominal))throw Error('Date invalide.');
    const times=[...new Set([nominal-86400000,nominal+86400000].map(t=>nominal-(Date.parse(civil(t)+'Z')-t)).filter(t=>civil(t)===target))];
    if(times.length!==1)throw Error('Heure de Paris ambiguë ou inexistante.');
    return new Date(times[0]).toISOString();
  }
  function payload(row){
    if(row.service!=='YS.TV'||row.statut!=='Validé localement — non publié')throw Error('Validez d’abord ce brouillon TV.');
    if(!categories.has(row.tvCategory)||/coran|quran|qur.an|قرآن/i.test([row.titre,row.destination].join(' ')))throw Error('Rubrique non prise en charge ou Coran protégé.');
    const duration=Number(row.duration), title=String(row.titre||'').trim();
    if(!title||title.length>140||!Number.isInteger(duration)||duration<3||duration>86400||(row.tvCategory==='publicite'&&duration>60))throw Error('Vérifiez le titre et la durée réelle.');
    if(row.rightsConfirmed!=='on')throw Error('Confirmez vos droits de diffusion dans le brouillon.');
    let media=String(row.media||'').trim();
    media=media.replace(/^https:\/\/lmaghrebin83\.github\.io\/Film\/ys-tv\//,'');
    if(!media||media.length>500)throw Error('Indiquez un lien YouTube officiel ou un MP4 déjà chargé.');
    if(!['TP','10','12'].includes(row.ageRating))throw Error('Classification invalide.');
    return {operation:'publish-tv',id:row.id,title,category:row.tvCategory,media,durationSeconds:duration,ageRating:row.ageRating,scheduledAt:scheduled(row.date),includeYS1:row.includeYS1==='on',rightsConfirmed:true};
  }
  function open(title,data){
    const u=new URL(repository+'/issues/new');
    u.searchParams.set('title',title);
    u.searchParams.set('body',JSON.stringify(data));
    if(u.href.length>4000)throw Error('Demande trop longue.');
    window.open(u.href,'_blank','noopener,noreferrer');
  }
  return {payload,openRequest(row){const data=payload(row);if(confirm('Ouvrir la confirmation GitHub pour « '+data.title+' » ? Seules les métadonnées publiables sont transmises.'))open('RTY — Publication TV',data)},test(){open('RTY — Test de connexion',{operation:'test'})}};
})();
