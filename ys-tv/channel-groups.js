/* YS.TV — chaînes fusionnées. Les catégories d'origine restent les rubriques de publication. */
(()=>{'use strict';
const groups=[{"id":"jeunesse_education","anchor":"jeunesse","title":"Jeunesse & Éducation","number":32,"categories":["animation","jeunesse","soutien_scolaire"],"art":0},{"id":"autres_programmes","anchor":"publicite","title":"Autres programmes","number":34,"categories":["publicite","autre"],"art":1},{"id":"divertissement_direct","anchor":"magazines","title":"Divertissement & Direct","number":20,"categories":["reportage","live","infotainment","magazines","jeux","divertissement","telerealite","sports","formats_courts","weekend"],"art":2},{"id":"information","anchor":"info","title":"Information","number":10,"categories":["info","flash_info","edition_speciale"],"art":3}];
const byId=id=>groups.find(g=>g.id===id);
const forCategory=category=>groups.find(g=>g.categories.includes(category));
function canonical(id){return forCategory(id)?.id||id}
function accepts(channel,category){const g=byId(channel);return g?g.categories.includes(category):window.YSTVReligion.accepts(channel,category)}
// Garder le numéro historique du groupe et de toutes les autres chaînes.
// Retirer uniquement les anciennes antennes fusionnées.
function collapse(channels){return channels.flatMap(ch=>{const g=forCategory(ch.id);return !g?[ch]:g.anchor===ch.id?[{...ch,id:g.id,title:g.title,number:g.number}]:[]})}
window.YSTVGroups=Object.freeze({groups:Object.freeze(groups),byId,forCategory,canonical,accepts,collapse});
})();