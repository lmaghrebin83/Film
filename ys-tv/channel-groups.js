/* YS.TV — chaînes fusionnées. Les catégories d'origine restent les rubriques de publication. */
(()=>{'use strict';
const groups=[{"id":"jeunesse_education","anchor":"jeunesse","title":"Jeunesse & Éducation","categories":["animation","jeunesse","soutien_scolaire"],"art":0},{"id":"autres_programmes","anchor":"publicite","title":"Autres programmes","categories":["publicite","autre"],"art":1},{"id":"divertissement_direct","anchor":"magazines","title":"Divertissement & Direct","categories":["reportage","live","infotainment","magazines","jeux","divertissement","telerealite","sports","formats_courts","weekend"],"art":2},{"id":"information","anchor":"info","title":"Information","categories":["info","flash_info","edition_speciale"],"art":3}];
const retired=new Set(['archives','autres_programmes']);
const byId=id=>groups.find(g=>g.id===id);
const forCategory=category=>groups.find(g=>g.categories.includes(category));
function canonical(id){const mapped=forCategory(id)?.id||id;return retired.has(mapped)?null:mapped}
function accepts(channel,category){const g=byId(channel);return g?g.categories.includes(category):window.YSTVReligion.accepts(channel,category)}
// Retirer les anciennes antennes fusionnées et les chaînes retirées par le propriétaire.
function collapse(channels){return channels.flatMap(ch=>{const g=forCategory(ch.id);return !g?[ch]:g.anchor===ch.id?[{...ch,id:g.id,title:g.title}]:[]}).filter(ch=>!retired.has(ch.id)).map((ch,i)=>({...ch,number:i+1}))}
window.YSTVGroups=Object.freeze({groups:Object.freeze(groups),byId,forCategory,canonical,accepts,collapse});
})();