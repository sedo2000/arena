import './preview.css';
const port=chrome.runtime.connect({name:'preview'}),image=document.querySelector('#preview'),waiting=document.querySelector('#waiting');
port.onMessage.addListener(message=>{if(message.type==='IMAGE'&&typeof message.image==='string'&&message.image.startsWith('data:image/jpeg;base64,')){image.src=message.image;image.classList.toggle('mirror',message.mirror);waiting.hidden=true}});
port.onDisconnect.addListener(()=>{image.removeAttribute('src');waiting.hidden=false;waiting.textContent='المعاينة غير متاحة؛ افتحها مجددًا.'});
