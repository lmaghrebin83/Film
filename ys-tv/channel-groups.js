/* YS.TV — 36 chaînes historiques. Les anciens liens fusionnés restent compatibles. */
(()=>{'use strict';
const groups=[{"id":"jeunesse_education","anchor":"jeunesse","title":"Jeunesse & Éducation","categories":["animation","jeunesse","soutien_scolaire"],"art":0},{"id":"autres_programmes","anchor":"publicite","title":"Autres programmes","categories":["publicite","autre"],"art":1},{"id":"divertissement_direct","anchor":"magazines","title":"Divertissement & Direct","categories":["reportage","live","infotainment","magazines","jeux","divertissement","telerealite","sports","formats_courts","weekend"],"art":2},{"id":"information","anchor":"info","title":"Information","categories":["info","flash_info","edition_speciale"],"art":3}];
const byId=id=>groups.find(g=>g.id===id);
const forCategory=category=>groups.find(g=>g.categories.includes(category));
function canonical(id){return id}
const musicCategories=["musique","musique_orient","musique_rap_rnb","musique_pop_kpop","musique_original","musique_international"];
function accepts(channel,category,item){if(channel==='musique')return musicCategories.includes(category);if(channel==='musique_original')return category==='musique_original'||musicCategories.includes(category)&&(item?.ownerOriginal===true||item?.isOriginal===true);const g=byId(channel);return g?g.categories.includes(category):window.YSTVReligion.accepts(channel,category)}
// Conserver chaque catégorie comme une chaîne autonome et rétablir les numéros historiques.
function collapse(channels){return channels.map((ch,i)=>({...ch,number:i+1}))}
window.YSTVGroups=Object.freeze({groups:Object.freeze(groups),byId,forCategory,canonical,accepts,collapse});
})();