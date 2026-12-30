/* YSL — speech engine. Native Android if available; browser speech otherwise. */
(()=>{
'use strict';
let port=null,ready=false,current=null,serial=0;
const browser=()=>('speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined');
function finish(id,error){if(current?.id!==id)return;const done=current.done;current=null;done(error||null)}
function send(obj){try{port.postMessage(JSON.stringify(obj));return true}catch{return false}}
window.addEventListener('message',e=>{
 if(e.data!=='ysl-voice-port-v1'||!e.ports?.length)return;
 if(port)try{port.close()}catch{}
 port=e.ports[0];ready=false;
 port.onmessage=event=>{let m;try{m=JSON.parse(event.data)}catch{return}if(m.type==='ready'){ready=m.ok===true;window.dispatchEvent(new Event('ysl-voice-ready'))}else if(m.type==='done'||m.type==='error')finish(m.id,m.type==='error'?'La synthèse vocale Android est indisponible.':null)};
 try{port.start()}catch{}send({type:'status'});
});
function stop(){const old=current;current=null;serial++;if(old?.engine==='native'||ready)send({type:'stop'});if(browser())window.speechSynthesis.cancel()}
function speak(text,rate,done){
 stop();const id=String(++serial);
 if(ready){current={id,done,engine:'native'};if(send({type:'speak',id,text,rate}))return;current=null;ready=false}
 if(!browser()){done('Aucune voix disponible. Ouvre le livre dans un navigateur compatible ou mets à jour YSL Android.');return}
 current={id,done,engine:'browser'};const u=new SpeechSynthesisUtterance(text);u.lang='fr-FR';u.rate=rate;
 const voices=window.speechSynthesis.getVoices();const french=voices.find(v=>v.lang.toLowerCase()==='fr-fr'&&v.localService)||voices.find(v=>v.lang.toLowerCase().startsWith('fr'));if(french)u.voice=french;
 u.onend=()=>finish(id);u.onerror=()=>finish(id,'La voix française est indisponible sur cet appareil.');
 window.speechSynthesis.speak(u)
}
window.YSLVoice=Object.freeze({speak,stop,available:()=>ready||browser()});
window.addEventListener('pagehide',stop);
})();