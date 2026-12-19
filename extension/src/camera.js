import './style.css';
import { TrackingEngine } from '../../src/tracking.js';
import { HandPointer, measuredRange, DEFAULT_RANGE } from '../../src/hand-pointer.js';
const $=s=>document.querySelector(s);
const tracker=new TrackingEngine($('#video'),$('#landmarks'),{allowBackground:true});
let range;try{range=JSON.parse(localStorage.getItem('mystic-extension-range'))||DEFAULT_RANGE}catch{range=DEFAULT_RANGE}
if(!['minX','maxX','minY','maxY'].every(k=>Number.isFinite(range[k]))||range.maxX-range.minX<.1||range.maxY-range.minY<.1)range=DEFAULT_RANGE;
const pointer=new HandPointer(range);let samples=null,calibrationTimer=null;
$('#quality').value=tracker.quality;$('#quality').onchange=e=>{tracker.setQuality(e.target.value);localStorage.setItem('mystic-quality',tracker.quality)};
$('#calibrate').onclick=()=>{if(!tracker.running){$('#hint').textContent='شغّل الكاميرا أولًا.';return}if(samples)return;samples=[];pointer.reset();$('#hint').textContent='حرّك سبابتك في جميع الاتجاهات المريحة لمدة خمس ثوانٍ، مع إبقاء يدك داخل الإطار.';calibrationTimer=setTimeout(()=>{const result=measuredRange(samples||[]);samples=null;if(!result){$('#hint').textContent='لم تكن الحركة كافية. تأكد من ظهور يدك وأعد المعايرة.';return}pointer.range=result;localStorage.setItem('mystic-extension-range',JSON.stringify(result));$('#hint').textContent='اكتملت المعايرة. انتقل إلى صفحة ويب لتجربة المؤشر.'},5000)};
let port=null,connected=false,enabled=false,retry=null,wantPreview=false,lastPreview=0;
const thumbnail=document.createElement('canvas');thumbnail.width=192;thumbnail.height=144;const thumbnailContext=thumbnail.getContext('2d');
function connect(){
 port=chrome.runtime.connect({name:'camera'});connected=true;
 port.onMessage.addListener(msg=>{if(msg.type==='STATE'){enabled=msg.enabled;wantPreview=msg.wantPreview;$('#toggle').disabled=!msg.ready;$('#toggle').textContent=enabled?'Ⅱ إيقاف التحكم في الصفحات':'✧ تفعيل التحكم في الصفحات';$('#dot').classList.toggle('on',enabled)}});
 port.onDisconnect.addListener(()=>{connected=false;enabled=false;$('#toggle').disabled=true;$('#status').textContent='انقطع اتصال الإضافة. جارٍ إعادة الاتصال…';retry=setTimeout(connect,1000)});
 if(tracker.running)port.postMessage({type:'READY',value:true});
}
connect();
function send(message){if(connected)try{port.postMessage(message)}catch{}}
tracker.addEventListener('update',e=>{
 const d=e.detail;$('#status').textContent=d.error?d.status:tracker.running?'الكاميرا تعمل · افتح صفحة ويب':'الكاميرا متوقفة أو جارٍ التشغيل';$('#empty').style.display=tracker.stream?'none':'flex';$('#gesture').textContent=d.status;$('#hands').textContent=d.hands?.length??'—';$('#gesture-name').textContent=d.gesture||'—';$('#latency').textContent=d.processingMs!==undefined?Math.round(d.processingMs)+' ms':'—';
 if(samples&&d.hands?.[0])samples.push({x:tracker.facing==='user'?1-d.hands[0][8].x:d.hands[0][8].x,y:d.hands[0][8].y});
 if(wantPreview&&tracker.running&&$('#video').readyState>=2&&performance.now()-lastPreview>300){lastPreview=performance.now();try{thumbnailContext.drawImage($('#video'),0,0,thumbnail.width,thumbnail.height);send({type:'PREVIEW',image:thumbnail.toDataURL('image/jpeg',.42),mirror:tracker.facing==='user'})}catch{}}
 if(d.hands){const state=pointer.update(d.hands[0],performance.now(),tracker.facing==='user');send({type:'FRAME',frame:{...state,event:d.event}})}
 if(!tracker.running&& !tracker.starting){pointer.reset();send({type:'READY',value:false})}
});
$('#start').onclick=async()=>{await tracker.start();if(tracker.running)send({type:'READY',value:true})};
$('#stop').onclick=()=>{tracker.stop();send({type:'READY',value:false})};
$('#toggle').onclick=()=>chrome.runtime.sendMessage({type:'SET_ENABLED',value:!enabled}).then(s=>{enabled=s.enabled;$('#toggle').textContent=enabled?'Ⅱ إيقاف التحكم في الصفحات':'✧ تفعيل التحكم في الصفحات';$('#dot').classList.toggle('on',enabled)});
window.addEventListener('beforeunload',()=>{clearTimeout(retry);clearTimeout(calibrationTimer);tracker.stop();port?.disconnect()});
