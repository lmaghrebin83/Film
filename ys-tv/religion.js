/* YS.TV — routage des contenus du bouquet Religieux / Religion.
   La régie existante publie via son catalogue : aucun brouillon n'est lu par ce module. */
(function(){
'use strict';
const buckets=[
 {id:'religion_coran_audio',title:'Coran — récitations',tag:'CORAN-AUDIO',description:'Récitations du Coran uniquement'},
 {id:'religion_coran_images',title:'Coran — images dans l’ordre',tag:'CORAN-IMAGES',description:'Pages ou images numérotées, dans l’ordre de publication choisi'},
 {id:'religion_histoires',title:'Histoires et mangas islamiques',tag:'HISTOIRES-ISLAMIQUES',description:'Récits et mangas islamiques'},
 {id:'religion_fetes',title:'Autres religions, fêtes et événements',tag:'RELIGIONS',description:'Judaïsme, christianisme, Noël, Hanoukka et autres traditions'}
];
const ids=buckets.map(b=>b.id), aliases={'coran_audio':ids[0],'coran_images':ids[1],'histoires_islamiques':ids[2],'religions_fetes':ids[3]};
function isBucket(id){return ids.includes(id)}
function normalize(item){
 if(!item||typeof item.title!=='string')return null;
 const match=item.title.match(/^\s*\[(CORAN-AUDIO|CORAN-IMAGES|HISTOIRES-ISLAMIQUES|RELIGIONS)(?:\s+(\d{1,5}))?\]\s*/i);
 const explicit=match?buckets.find(b=>b.tag===match[1].toUpperCase())?.id:null;
 const structured=item.religionBouquet??item.religion_bouquet??item.category;
 const id=explicit||(isBucket(structured)?structured:(Object.prototype.hasOwnProperty.call(aliases,structured)?aliases[structured]:null));
 if(!id)return item;
 // Les images prennent un numéro explicite : ne jamais deviner l'ordre ni lire une page sans numéro.
 const value=match?.[2]??item.religionOrder??item.religion_order??item.pageNumber??item.surahNumber;
 const order=Number(value),ordered=Number.isInteger(order)&&order>0&&order<=99999;
 if(id===ids[1]&&!ordered)return null;
 if(id===ids[0]&&item.source==='banner')return null;
 const title=match?item.title.slice(match[0].length).trim():item.title;
 return {...item,category:id,title:title||buckets.find(b=>b.id===id).title,religionOrder:ordered?order:null}
}
function accepts(channel,category){return channel==='religion'?isBucket(category):channel===category}
function orderItems(items){
 return [...items].sort((a,b)=>{
 const group=ids.indexOf(a.category)-ids.indexOf(b.category);
 if(group)return group;
 const aOrder=Number.isInteger(a.religionOrder)?a.religionOrder:Number.MAX_SAFE_INTEGER;
 const bOrder=Number.isInteger(b.religionOrder)?b.religionOrder:Number.MAX_SAFE_INTEGER;
 return aOrder-bOrder||String(a.id).localeCompare(String(b.id),'en');
 })
}
function isImageSource(category){return isBucket(category)&&category!==ids[0]}
window.YSTVReligion=Object.freeze({title:'Religieux / Religion',buckets:Object.freeze(buckets),ids:Object.freeze(ids),isBucket,normalize,accepts,orderItems,isImageSource});
})();
