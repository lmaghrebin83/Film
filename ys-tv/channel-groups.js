/* YS.TV — 36 chaînes historiques. Les anciens liens fusionnés restent compatibles. */
(()=>{'use strict';
const groups=[{"id":"jeunesse_education","anchor":"jeunesse","title":"Jeunesse & Éducation","categories":["animation","jeunesse","soutien_scolaire"],"art":0},{"id":"autres_programmes","anchor":"publicite","title":"Autres programmes","categories":["publicite","autre"],"art":1},{"id":"divertissement_direct","anchor":"magazines","title":"Divertissement & Direct","categories":["reportage","live","infotainment","magazines","jeux","divertissement","telerealite","sports","formats_courts","weekend"],"art":2},{"id":"information","anchor":"info","title":"Information","categories":["info","flash_info","edition_speciale"],"art":3}];
const byId=id=>groups.find(g=>g.id===id);
const forCategory=category=>groups.find(g=>g.categories.includes(category));
function canonical(id){return id}
function accepts(channel,category){if(channel==='musique')return ["musique","musique_orient","musique_rap_rnb","musique_pop_kpop","musique_original","musique_international"].includes(category);const g=byId(channel);return g?g.categories.includes(category):window.YSTVReligion.accepts(channel,category)}
// Conserver chaque catégorie comme une chaîne autonome et rétablir les numéros historiques.
function collapse(channels){return channels.map((ch,i)=>({...ch,number:i+1}))}
window.YSTVGroups=Object.freeze({groups:Object.freeze(groups),byId,forCategory,canonical,accepts,collapse});
})();