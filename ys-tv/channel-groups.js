/* YS.TV — 36 chaînes historiques. Les anciens liens fusionnés restent compatibles. */
(()=>{'use strict';
const groups=[{"id":"jeunesse_education","anchor":"jeunesse","title":"Jeunesse & Éducation","categories":["animation","jeunesse","soutien_scolaire"],"art":0},{"id":"autres_programmes","anchor":"publicite","title":"Autres programmes","categories":["publicite","autre"],"art":1},{"id":"divertissement_direct","anchor":"magazines","title":"Divertissement & Direct","categories":["reportage","live","infotainment","magazines","jeux","divertissement","telerealite","sports","formats_courts","weekend"],"art":2},{"id":"information","anchor":"info","title":"Information","categories":["info","flash_info","edition_speciale"],"art":3}];
const byId=id=>groups.find(g=>g.id===id);
const forCategory=category=>groups.find(g=>g.categories.includes(category));
function canonical(id){return id}
const musicCategories=window.YSTVMusicGenres?.categories||["musique","musique_orient","musique_rap_rnb","musique_pop_kpop","musique_original","musique_generations","musique_world","musique_electro","musique_rock","musique_jazz_classique","musique_international"];
const themeRules={
 science_fiction:[['film','serie','telefilm','shortcom','animation','docufiction'],/\b(you space|science fiction|sci fi|univers atlas|fiction spatiale)\b/],
 histoire_civilisations:[['documentaires','reportage','archives','docufiction','magazines'],/\b(histoire|civilisations?|archeologie|antiquite|moyen age|prehistoire|empire romain|stonehenge|pharaons?|egypte ancienne)\b/],
 mediterranee:[['documentaires','reportage','magazines','archives','formats_courts','cuisine','meteo'],/\b(mediterranee|toulon|marseille|paca|saint mandrier|maghreb|maroc|meknes|algerie|tunisie|cote d azur|provence)\b/],
 technologie_ia:[['sciences','documentaires','reportage','magazines','formats_courts','infotainment'],/\b(intelligence artificielle|robotique|technologie|innovation technologique|informatique|cybersecurite|automatisation|ia generative)\b/],
 metiers_entreprises:[['reportage','magazines','documentaires','bricolage','service'],/\b(metiers?|artisans?|entrepris(es|e)|industrie|entrepreneur|formation professionnelle|savoir faire)\b/],
 nature_animaux:[['documentaires','reportage','sciences','magazines','formats_courts'],/\b(animaux|animal|faune|flore|nature|vie sauvage|biodiversite|oiseaux|mammiferes|forets?)\b/],
 voyages:[['documentaires','reportage','magazines','formats_courts'],/\b(voyages?|tourisme|destination|tour du monde|road trip|escapade|carnet de voyage)\b/],
 culture_arts:[['documentaires','reportage','magazines','spectacles','archives'],/\b(culture|arts?|peinture|sculpture|musee|theatre|patrimoine culturel|exposition)\b/],
 espace_astronomie:[['sciences','documentaires','reportage','magazines','formats_courts'],/\b(astronomie|astrophysique|espace|planetes?|univers|galaxies?|trous? noirs?|trous? blancs?|gravite quantique|systeme solaire|nasa|esa)\b/],
 environnement:[['sciences','documentaires','reportage','magazines','formats_courts'],/\b(environnement|ecologie|climat|rechauffement|pollution|recyclage|transition energetique|energies renouvelables|biodiversite)\b/]
};
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ');
function accepts(channel,category,item){
 if(/^custom_[a-z0-9]{12}$/.test(channel||''))return channel===category;
 if(musicCategories.includes(channel)){const candidate={...item,category};return window.YSTVMusicRotation?.matchesChannel(channel,candidate)??(channel==='musique'?musicCategories.includes(category):channel==='musique_original'?musicCategories.includes(category)&&(item?.ownerOriginal===true||item?.isOriginal===true):channel===category);}
 if(themeRules[channel]){if(channel===category)return true;const [categories,pattern]=themeRules[channel];return (Array.isArray(item?.themeChannels)&&item.themeChannels.includes(channel)&&(categories.includes(category)||Object.prototype.hasOwnProperty.call(themeRules,category)))||(categories.includes(category)&&pattern.test(normalize([item?.title,item?.showTitle,item?.genre,item?.tags].filter(Boolean).join(' '))));}
 const gr=byId(channel);return gr?gr.categories.includes(category):window.YSTVReligion.accepts(channel,category)
}
// Conserver chaque catégorie comme une chaîne autonome et rétablir les numéros historiques.
function collapse(channels){return channels.map((ch,i)=>({...ch,number:i+1}))}
window.YSTVGroups=Object.freeze({groups:Object.freeze(groups),byId,forCategory,canonical,accepts,collapse});
})();