/* YS.TV — routage des contenus du bouquet Religieux / Religion.
   La régie existante publie via son catalogue : aucun brouillon n'est lu par ce module. */
(function(){
'use strict';
const buckets=[
 {id:'religion_coran_audio',title:'Coran — récitations',tag:'CORAN-AUDIO',description:'Récitations du Coran uniquement'},
 {id:'religion_coran_images',title:'Coran — images dans l’ordre',tag:'CORAN-IMAGES',description:'Pages ou images numérotées, dans l’ordre de publication choisi'},
 {id:'religion_histoires',title:'Le Prophète et ses compagnons',tag:'HISTOIRES-ISLAMIQUES',description:'Récits de la vie du Prophète et de ses compagnons'},
 {id:'religion_mangas',title:'Mangas et dessins animés islamiques',tag:'MANGAS-ISLAMIQUES',description:'Animations, dessins animés et mangas islamiques'},
 {id:'religion_fetes',title:'Autres religions, fêtes et événements',tag:'RELIGIONS',description:'Judaïsme, christianisme, Noël, Hanoukka et autres traditions'}
];
const ids=buckets.map(b=>b.id), aliases={'coran_audio':ids[0],'coran_images':ids[1],'histoires_islamiques':ids[2],'mangas_islamiques':'religion_mangas','religions_fetes':'religion_fetes'};
const thematicChannels=[{id:'religion_coran',title:'Coran',description:'Récitations et lecture des pages',categories:[ids[0],ids[1]]},...buckets.slice(2).map(b=>({...b,categories:[b.id]}))];
const mangaTitle=/\b(mangas?|dessins?\s+animes?|animation|cartoons?)\b/i;
const quranPageBase='https://www.quranhub.app/quran-pages-images/ayat/warsh/';
const quranPages=()=>Array.from({length:604},(_,i)=>({id:'quran-warsh-page-'+String(i+1).padStart(3,'0'),category:'religion_coran_images',source:'quran-page',title:'Coran — Warsh · Page '+(i+1)+' / 604',url:quranPageBase+(i+1)+'.png',sourceName:'QuranHub — Ayat / Warsh',religionOrder:i+1,duration:120,published:true,ageRating:'TP'}));
function isBucket(id){return ids.includes(id)}
function normalize(item){
 if(!item||typeof item.title!=='string')return null;
 const match=item.title.match(/^\s*\[(CORAN-AUDIO|CORAN-IMAGES|HISTOIRES-ISLAMIQUES|MANGAS-ISLAMIQUES|RELIGIONS)(?:\s+(\d{1,5}))?\]\s*/i);
 const explicit=match?buckets.find(b=>b.tag===match[1].toUpperCase())?.id:null;
 const structured=item.religionBouquet??item.religion_bouquet??item.category;
 let id=explicit||(isBucket(structured)?structured:(Object.prototype.hasOwnProperty.call(aliases,structured)?aliases[structured]:null));
 if(!id)return item;
 // Réaffecter uniquement les anciens contenus clairement animés ; les récits restent dans leur rubrique.
 if(id==='religion_histoires'&&mangaTitle.test(item.title.replace(/^\s*\[[^\]]+\]\s*/,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')))id='religion_mangas';
 // Les images prennent un numéro explicite : ne jamais deviner l'ordre ni lire une page sans numéro.
 const value=match?.[2]??item.religionOrder??item.religion_order??item.pageNumber??item.surahNumber;
 const order=Number(value),ordered=Number.isInteger(order)&&order>0&&order<=99999;
 if(id===ids[1]&&!ordered)return null;
 if(id===ids[0]&&item.source==='banner')return null;
 const title=match?item.title.slice(match[0].length).trim():item.title;
 return {...item,category:id,title:title||buckets.find(b=>b.id===id).title,religionOrder:ordered?order:null,...(id===ids[1]&&item.source==='banner'?{durationSeconds:120}:{})}
}
function accepts(channel,category){return channel==='religion'?isBucket(category):channel==='religion_coran'?['religion_coran_audio','religion_coran_images'].includes(category):channel===category}
function orderItems(items){
 return [...items].sort((a,b)=>{
 const group=ids.indexOf(a.category)-ids.indexOf(b.category);
 if(group)return group;
 const aOrder=Number.isInteger(a.religionOrder)?a.religionOrder:Number.MAX_SAFE_INTEGER;
 const bOrder=Number.isInteger(b.religionOrder)?b.religionOrder:Number.MAX_SAFE_INTEGER;
 return aOrder-bOrder||String(a.id).localeCompare(String(b.id),'en');
 })
}
function generalOrder(items,seed=0,channels=thematicChannels){
 // Chaque thématique a une sélection tournante, pour éviter des heures de Coran avant les autres rubriques.
 const pick=(p,n)=>{if(!p.length)return [];const offset=((seed*n)%p.length+p.length)%p.length;return [...p.slice(offset),...p.slice(0,offset)].slice(0,Math.min(n,p.length))};
 const pools=channels.map(ch=>ch.id==='religion_coran'?[...pick(orderItems(items.filter(i=>i.category===ids[0])),2),...pick(orderItems(items.filter(i=>i.category===ids[1])),1)]:pick(orderItems(items.filter(i=>ch.categories.includes(i.category))),3));
 return Array.from({length:3},(_,n)=>pools.map(p=>p[n]).filter(Boolean)).flat();
}
function isImageSource(category){return isBucket(category)&&category!==ids[0]}
window.YSTVReligion=Object.freeze({title:'Religion',buckets:Object.freeze(buckets),ids:Object.freeze(ids),thematicChannels:Object.freeze(thematicChannels),quranPages,quranPageBase,isBucket,normalize,accepts,orderItems,generalOrder,isImageSource});
})();
