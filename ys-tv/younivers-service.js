/* Service central Younivers : uniquement réglages publics et compteurs agrégés. */
(()=>{'use strict';const ROOT="https://younivers-service.neighborlygem16.chatgpt.site",key='younivers-public-registry-v1';
function valid(c){return c&&Number.isInteger(c.revision)&&c.apps&&['tv','radio'].every(k=>Array.isArray(c[k])&&c[k].length<=500&&c[k].every(x=>x&&/^[a-z0-9][a-z0-9_-]{0,62}$/.test(x.id)&&typeof x.title==='string'&&x.title.length<=75&&typeof x.visible==='boolean'))}
// One shared in-flight request. Observe changes on return to the foreground and while open,
// without reloading the player or clearing local data. Keep the last valid registry offline.
let promise, pending, lastCheck=0;
function registry(options={}){
 if(pending)return pending;
 if(promise&&(!options.refresh||Date.now()-lastCheck<10000))return promise;
 lastCheck=Date.now();
 const job=(async()=>{try{const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),3000);try{const res=await fetch(ROOT+'/v1/registry',{cache:'no-store',credentials:'omit',signal:controller.signal});if(!res.ok)throw Error('HTTP');const c=await res.json();if(!valid(c))throw Error('Format');try{localStorage.setItem(key,JSON.stringify(c))}catch{}return c}finally{clearTimeout(timer)}}catch{try{const c=JSON.parse(localStorage.getItem(key)||'null');return valid(c)?c:null}catch{return null}}})();
 promise=pending=job;job.finally(()=>{if(pending===job)pending=null});return job;
}
function watchRegistry(callback){
 let last=null,stopped=false,busy=false;
 async function refresh(){if(stopped||busy||document.hidden)return;busy=true;try{const c=await registry({refresh:true});if(stopped||!valid(c))return;const stamp=JSON.stringify(c);if(stamp!==last){last=stamp;callback(c)}}catch{}finally{busy=false}}
 const timer=setInterval(refresh,300000);window.addEventListener('focus',refresh);window.addEventListener('pageshow',refresh);document.addEventListener('visibilitychange',refresh);refresh();
 return ()=>{stopped=true;clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener('pageshow',refresh);document.removeEventListener('visibilitychange',refresh)};
}
function appName(config,kind,fallback){const value=config?.apps?.[kind];return typeof value==='string'&&value.trim()&&value.trim().length<=75?value.trim():fallback}

function apply(list,c,kind){if(!valid(c))return list;const rows=new Map(c[kind].map(x=>[x.id,x])),result=list.filter(x=>rows.get(x.id)?.visible!==false||x.id==='general').map(x=>{const row=rows.get(x.id);return row?{...x,...(kind==='tv'?{title:row.title}:{name:row.title})}:x});for(const x of c[kind])if(x.custom&&x.visible&&!result.some(y=>y.id===x.id))result.push(kind==='tv'?{id:x.id,title:x.title,family:'custom',custom:true}:{id:x.id,name:x.title,glyph:'♪',custom:true});return result}
function measure(surface,kind,channel){if(!/^(yst|ysr|ysl)_(android|web)$/.test(surface)||!['open','presence'].includes(kind)||typeof channel!=='string')return;fetch(ROOT+'/v1/measure',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({surface,kind,channel}),credentials:'omit',keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{})}
function start(surface,channel,active){measure(surface,'open',channel());let last=-1;function sample(){if(!active())return;const minute=Math.floor(Date.now()/60000);if(last===minute)return;last=minute;measure(surface,'presence',channel())}sample();setInterval(sample,15000)}
window.YouniversService=Object.freeze({registry,watchRegistry,appName,apply,measure,start,root:ROOT});
})();