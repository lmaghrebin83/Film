/* YST / YSR : catalogue commun de styles. Un identifiant stable par antenne. */
(()=>{'use strict';
const base=[["general","Généraliste"],["oriental","Oriental"],["rap_rnb","Rap & RnB"],["pop_kpop","Pop & K-Pop"],["original","Original"],["generations","Générations"],["world","World"],["electro","Electro"],["rock","Rock"],["jazz_classique","Jazz & Classique"]];
const extra=[["maroc","Musique marocaine",1,"#863a28","marocain|marocaine|maroc|moroccan|chaabi marocain|malhoun|melhoun|aissaoua|deqqa marrakchia"],["amazigh","Musique amazighe",1,"#23577e","amazigh[e]?|berbere|berber|tamazight|tachlhit|tachelhit|tarifit|rifain|ahwach|ahidous"],["gnawa","Gnawa",1,"#594021","gnawa|gnaoua|gnaaoua|gnaua|guembri"],["rai","Raï",1,"#8a392c","rai|rai moderne|rai traditionnel"],["reggae","Reggae",6,"#2e6a43","reggae|roots reggae|dub reggae|dancehall|ska"],["afro","Afro",6,"#925621","afrobeat[s]?|afropop|afro house|amapiano|soukous|highlife|afro fusion"],["salsa","Salsa",6,"#a33f49","salsa|salsa cubana|salsa romantica|son cubano|mambo|timba"],["flamenco","Flamenco",6,"#6e292c","flamenco|rumba flamenca|sevillanas|bulerias|solea"],["country","Country",7,"#725636","country|bluegrass|honky tonk|americana"],["blues","Blues",9,"#294a79","blues|rhythm and blues|delta blues|chicago blues"],["soul","Soul",9,"#965a44","soul|neo soul|motown"],["funk","Funk",7,"#885699","funk|p funk|funk rock"],["disco","Disco",7,"#853d83","disco|nu disco|italo disco"],["chanson_francaise","Chanson française",5,"#345b78","chanson francaise|chanson francophone|variete francaise|varietes francaises|french chanson"],["jazz","Jazz",9,"#473d69","jazz|bebop|swing|fusion jazz"],["classique","Classique",9,"#6f5947","classique|classical|baroque|romantique classique|orchestral classique"]];
const genres=Object.freeze(base.map(([id,name],art)=>Object.freeze({id,name,category:id==='general'?'musique':id==='oriental'?'musique_orient':'musique_'+id,art})).concat(extra.map(([id,name,art,tint,pattern])=>Object.freeze({id,name,category:'musique_'+id,art,tint,pattern}))));
const extras=Object.freeze(genres.slice(base.length));
const categories=Object.freeze([...genres.map(g=>g.category),'musique_international']);
const byCategory=id=>genres.find(g=>g.category===id);
const byStation=id=>genres.find(g=>g.id===id);
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const metadata=i=>normalize([i.genre,i.musicGenre,i.music_genre,i.musicChannel,i.music_channel,i.musicRegion,i.music_region,...(Array.isArray(i.tags)?i.tags:[])].filter(Boolean).join(' '));
function explicitMatches(g,item){return [item.category,item.musicChannel,item.music_channel,...(Array.isArray(item.musicChannels)?item.musicChannels:[])].some(x=>x===g.category||x===g.id||normalize(x)===normalize(g.name))}
function extraMatches(g,item){if(explicitMatches(g,item))return true;if(g.id==='maroc'&&/^(ma|maroc|morocco)$/.test(normalize(item.artistCountry??item.artist_country??item.musicCountry??item.music_country??item.country)))return true;return !!g.pattern&&new RegExp('(?:^| )('+g.pattern+')(?: |$)').test(metadata(item))}
function applyArt(node,g){
 if(!g)return false;
 const index=extras.indexOf(g);
 if(index>=0){
  node.style.backgroundImage='url("music-extra-cartouches.webp?v=1")';
  node.style.backgroundSize='200% 800%';
  node.style.backgroundPosition=(index%2*100)+'% '+(Math.floor(index/2)*100/7)+'%';
  node.style.display='flex';node.style.alignItems='flex-start';node.style.justifyContent='center';node.style.textAlign='center';
  const label=document.createElement('span');label.textContent=g.name;label.style.cssText='max-width:96%;padding:2px 6px;color:#fff;text-shadow:0 1px 2px #000,0 2px 7px #000;font:800 italic clamp(10px,1.3vw,17px)/1.15 system-ui;overflow-wrap:anywhere';node.append(label);
 }else{
  node.style.backgroundImage='url("music-cartouches.webp?v=1")';node.style.backgroundSize='200% 500%';node.style.backgroundPosition=(g.art%2*100)+'% '+(Math.floor(g.art/2)*25)+'%';
 }
 return true;
}
// Archivage réversible du 30/12 : les catégories et illustrations restent intactes.
const consolidated=true;
const isMusicAntenna=id=>typeof id==='string'&&(id==='musique'||id.startsWith('musique_'));
const publicTV=id=>!consolidated||!isMusicAntenna(id)||id==='musique';
const publicRadio=id=>!consolidated||id==='general'||id==='info'||id==='coran';
const tvRoute=id=>consolidated&&isMusicAntenna(id)?'musique':id;
window.YSTVMusicGenres=Object.freeze({genres,extras,categories,byCategory,byStation,normalize,metadata,extraMatches,applyArt,consolidated,isMusicAntenna,publicTV,publicRadio,tvRoute});
})();
