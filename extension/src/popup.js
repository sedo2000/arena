import './style.css';
const $=s=>document.querySelector(s);
let state={};
function update(s){state=s||{};$('#status').textContent=!state.hubOpen?'افتح صفحة الكاميرا للبدء':!state.ready?'الكاميرا غير جاهزة':state.enabled?'التحكم مفعّل':'الكاميرا جاهزة · التحكم متوقف';$('#dot').classList.toggle('on',!!state.enabled);$('#toggle').disabled=!state.ready;$('#toggle').textContent=state.enabled?'Ⅱ إيقاف التحكم':'✧ تفعيل التحكم';}
chrome.runtime.sendMessage({type:'GET_STATE'}).then(update).catch(()=>update({}));
$('#open').onclick=()=>chrome.runtime.sendMessage({type:'OPEN_HUB'}).then(()=>window.close());
$('#help').onclick=e=>{e.preventDefault();chrome.runtime.sendMessage({type:'OPEN_HUB'}).then(()=>window.close())};
$('#toggle').onclick=()=>chrome.runtime.sendMessage({type:'SET_ENABLED',value:!state.enabled}).then(update);
