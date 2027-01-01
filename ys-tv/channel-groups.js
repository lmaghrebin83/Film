/* YS.TV — 36 chaînes historiques. Les anciens liens fusionnés restent compatibles. */
(()=>{'use strict';
const groups=[{"id":"jeunesse_education","anchor":"jeunesse","title":"Jeunesse & Éducation","categories":["animation","jeunesse","soutien_scolaire"],"art":0},{"id":"autres_programmes","anchor":"publicite","title":"Autres programmes","categories":["publicite","autre"],"art":1},{"id":"divertissement_direct","anchor":"magazines","title":"Divertissement & Direct","categories":["reportage","live","infotainment","magazines","jeux","divertissement","telerealite","sports","formats_courts","weekend"],"art":2},{"id":"information","anchor":"info","title":"Information","categories":["info","flash_info","edition_speciale"],"art":3}];
const byId=id=>groups.find(g=>g.id===id);
const forCategory=category=>groups.find(g=>g.categories.includes(category));
// Fusion des antennes publiques du 29 décembre ; les catégories de contenu restent historiques.
const aliases=Object.freeze({"shortcom":"formats_courts","docufiction":"documentaires","archives":"histoire_civilisations","weekend":"magazines","spectacles":"divertissement","evenements":"live","espace_astronomie":"sciences","musique_jazz_classique":"musique_jazz"});
const mergedTitles=Object.freeze({"formats_courts":"YS Formats courts","documentaires":"YS Documentaires","histoire_civilisations":"Histoire & Civilisations","magazines":"YS Magazines","divertissement":"YS Divertissement","live":"YS Live","sciences":"Sciences, Espace & Astronomie"});
const mergedSources=Object.freeze({
 formats_courts:['formats_courts','shortcom'],documentaires:['documentaires','docufiction'],
 histoire_civilisations:['histoire_civilisations','archives'],magazines:['magazines','weekend'],
 divertissement:['divertissement','spectacles'],live:['live','evenements'],sciences:['sciences','espace_astronomie']
});
function canonical(id){return Object.prototype.hasOwnProperty.call(aliases,id)?aliases[id]:id}
function publicTitle(id,fallback){return mergedTitles[canonical(id)]||fallback}
function mergedCategories(id){return mergedSources[canonical(id)]||null}
const musicCategories=window.YSTVMusicGenres?.categories||["musique","musique_orient","musique_rap_rnb","musique_pop_kpop","musique_original","musique_generations","musique_world","musique_electro","musique_rock","musique_jazz_classique","musique_international"];
const themeRules={
 science_fiction:[['film','serie','telefilm','shortcom','animation','docufiction'],/\b(you space|science fiction|sci fi|univers atlas|fiction spatiale)\b/],
 histoire_civilisations:[['documentaires','reportage','archives','docufiction','magazines','sciences'],/\b(histoire|civilisations?|archeologie|antiquite|moyen age|prehistoire|empire romain|stonehenge|pharaons?|egypte ancienne|egypte|pyramides?|mayas?|incas?|olmèques?|olmeques?|neolithique|batisseurs?|mesopotamie|gobekli tepe)\b/],
 mediterranee:[['documentaires','reportage','magazines','archives','formats_courts','cuisine','meteo'],/\b(mediterranee|toulon|marseille|paca|saint mandrier|maghreb|maroc|meknes|algerie|tunisie|cote d azur|provence)\b/],
 technologie_ia:[['sciences','documentaires','reportage','magazines','formats_courts','infotainment'],/\b(intelligence artificielle|robotique|technologie|innovation technologique|informatique|cybersecurite|automatisation|ia generative)\b/],
 metiers_entreprises:[['reportage','magazines','documentaires','bricolage','service'],/\b(metiers?|artisans?|entrepris(es|e)|industrie|entrepreneur|formation professionnelle|savoir faire)\b/],
 nature_animaux:[['documentaires','reportage','sciences','magazines','formats_courts'],/\b(animaux|animal|faune|flore|nature|vie sauvage|biodiversite|oiseaux|mammiferes|forets?)\b/],
 voyages:[['documentaires','reportage','magazines','formats_courts'],/\b(voyages?|tourisme|destination|tour du monde|road trip|escapade|carnet de voyage)\b/],
 culture_arts:[['documentaires','reportage','magazines','spectacles','archives'],/\b(culture|arts?|peinture|sculpture|musee|theatre|patrimoine culturel|exposition)\b/],
 espace_astronomie:[['sciences','documentaires','reportage','magazines','formats_courts'],/\b(astronomie|astrophysique|espace|planetes?|univers|galaxies?|trous? noirs?|trous? blancs?|gravite quantique|systeme solaire|nasa|esa)\b/],
 environnement:[['sciences','documentaires','reportage','magazines','formats_courts'],/\b(environnement|ecologie|climat|rechauffement|pollution|recyclage|transition energetique|energies renouvelables|biodiversite)\b/]
};
// Grille publique RTY validée le 01/01/2027. Les identifiants historiques et leurs médias restent intacts.
const publicChannels=Object.freeze([
  {
    "id": "general",
    "title": "YS1",
    "number": 1,
    "family": null
  },
  {
    "id": "film",
    "title": "YS Ciné",
    "number": 2,
    "family": "cinetech"
  },
  {
    "id": "info",
    "title": "YS Info",
    "number": 3,
    "family": "info-direct"
  },
  {
    "id": "histoire_civilisations",
    "title": "YS Hist. & Civ.",
    "number": 4,
    "family": "thematiques"
  },
  {
    "id": "sciences",
    "title": "YS Sci. & Déc.",
    "number": 5,
    "family": "decouverte"
  },
  {
    "id": "jeunesse_education",
    "title": "YS Anime & Jeunesse",
    "number": 6,
    "family": "jeunesse-education"
  },
  {
    "id": "musique",
    "title": "YS Musique",
    "number": 7,
    "family": "cinetech"
  },
  {
    "id": "sports",
    "title": "YS Sport",
    "number": 8,
    "family": "divertissement"
  },
  {
    "id": "bricolage",
    "title": "Brico & Mécanique",
    "family": "atelier",
    "number": 9
  },
  {
    "id": "voyages",
    "title": "YS Voyage",
    "family": "thematiques",
    "number": 10
  },
  {
    "id": "religion",
    "title": "YS Religion & Coran",
    "number": 11,
    "family": "religion"
  },
  {
    "id": "premium_cinema",
    "title": "YS Ciné+",
    "number": 12,
    "premium": true,
    "description": "Films et grands rendez-vous cinéma."
  },
  {
    "id": "premium_music",
    "title": "YS Musique+",
    "number": 13,
    "premium": true,
    "description": "Concerts, clips et programmes musicaux exclusifs."
  },
  {
    "id": "premium_science",
    "title": "YS Découverte+",
    "number": 14,
    "premium": true,
    "description": "Sciences, espace, technologies et documentaires de découverte."
  }
].map(Object.freeze));
const publicAliases=Object.freeze({
 serie:'film',telefilm:'film',shortcom:'film',science_fiction:'film',
 flash_info:'info',edition_speciale:'info',reportage:'info',live:'info',infotainment:'info',information:'info',meteo:'info',
 archives:'histoire_civilisations',documentaires:'sciences',docufiction:'sciences',espace_astronomie:'sciences',technologie_ia:'sciences',nature_animaux:'sciences',environnement:'sciences',mediterranee:'sciences',culture_arts:'sciences',metiers_entreprises:'sciences',
 animation:'jeunesse_education',jeunesse:'jeunesse_education',soutien_scolaire:'jeunesse_education',
 mecanique:'bricolage',religion_coran:'religion',religion_coran_audio:'religion',religion_coran_images:'religion',religion_histoires:'religion',religion_mangas:'religion',religion_fetes:'religion'
});
function publicRoute(id){if(musicCategories.includes(id))return 'musique';return publicAliases[id]||publicAliases[canonical(id)]||canonical(id);}
const publicSubchannels=Object.freeze({info:['info','flash_info','edition_speciale','reportage','live','infotainment','meteo'],religion:['religion_coran','religion_coran_audio','religion_coran_images','religion_histoires','religion_mangas','religion_fetes'],religion_coran:['religion_coran_audio','religion_coran_images']});
const publicPools=Object.freeze({bricolage:['bricolage','mecanique'],film:['film','serie','telefilm','shortcom','science_fiction'],info:['info','flash_info','edition_speciale','reportage','live','infotainment'],sciences:['sciences','documentaires','docufiction','espace_astronomie','technologie_ia','nature_animaux','environnement','mediterranee','culture_arts','metiers_entreprises']});
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ');
function themeAccepts(channel,category,item){
 if(channel===category)return true;
 const rule=themeRules[channel];if(!rule)return false;
 const [categories,pattern]=rule;
 return (Array.isArray(item?.themeChannels)&&item.themeChannels.includes(channel)&&(categories.includes(category)||Object.prototype.hasOwnProperty.call(themeRules,category)))||(categories.includes(category)&&pattern.test(normalize([item?.title,item?.showTitle,item?.genre,item?.tags].filter(Boolean).join(' '))));
}
function accepts(channel,category,item){
 channel=canonical(channel);
 if(publicPools[channel]?.includes(category)||mergedSources[channel]?.includes(category))return true;
 if(channel==='sciences'&&themeAccepts('espace_astronomie',category,item))return true;
 if(/^custom_[a-z0-9]{12}$/.test(channel||''))return channel===category;
 if(musicCategories.includes(channel)){const candidate={...item,category};return window.YSTVMusicRotation?.matchesChannel(channel,candidate)??(channel==='musique'?musicCategories.includes(category):channel==='musique_original'?musicCategories.includes(category)&&(item?.ownerOriginal===true||item?.isOriginal===true):channel===category);}
 if(themeRules[channel])return themeAccepts(channel,category,item);
 const gr=byId(channel);return gr?gr.categories.includes(category):window.YSTVReligion.accepts(channel,category)
}
// Le premier emplacement d'une fusion est conservé ; le visuel de l'antenne cible est privilégié.
function collapse(channels){
 const originals=new Map(channels.map(ch=>[ch.id,ch])),seen=new Set(),out=[];
 for(const ch of channels){const id=canonical(ch.id);if(seen.has(id))continue;seen.add(id);const target=originals.get(id)||ch;out.push({...target,...(ch.family?{family:ch.family}:{}),id,title:publicTitle(id,target.title),number:out.length+1});}
 return out;
}
window.YSTVGroups=Object.freeze({groups:Object.freeze(groups),byId,forCategory,canonical,publicTitle,mergedCategories,aliases,mergedTitles,accepts,collapse,publicChannels,publicRoute,publicSubchannels});
})();
