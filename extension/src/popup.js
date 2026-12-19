import './style.css';
const $=s=>document.querySelector(s);
let state={};
function update(s){
 state=s||{};
 $('#status').textContent=!state.hubOpen?'افتح النافذة العائمة للبدء':!state.ready?'شغّل الكاميرا من النافذة':'الكاميرا جاهزة · التحكم متوقف';
 $('#dot').classList.toggle('on',!!state.enabled);
 $('#toggle').disabled=!state.ready;
 $('#toggle').textContent=state.enabled?'Ⅱ إيقاف التحكم':'✧ تفعيل التحكم';
}
chrome.runtime.sendMessage({type:'GET_STATE'}).then(update).catch(()=>update({}));
async function openOverlay(){
 const result=await chrome.runtime.sendMessage({type:'OPEN_HUB'});
 if(result?.ok)window.close();
 else $('#status').textContent=result?.error||'تعذر فتح النافذة. افتح صفحة ويب عادية ثم أعد المحاولة.';
}
$('#open').onclick=openOverlay;
$('#help').onclick=e=>{e.preventDefault();openOverlay()};
$('#toggle').onclick=()=>chrome.runtime.sendMessage({type:'SET_ENABLED',value:!state.enabled}).then(update);
