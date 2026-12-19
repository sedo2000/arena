// Only normalized hand coordinates leave the camera page; video frames stay local.
let hub=null,ready=false,enabled=false,target=null,waitForRelease=true;
let currentFrame=0;
const hubUrl=chrome.runtime.getURL('camera.html');
function state(){return {ready,enabled,hubOpen:Boolean(hub)}}
function send(tabId,message){if(tabId!=null)chrome.tabs.sendMessage(tabId,message).catch(()=>{});}
function clearTarget(){if(target!=null)send(target,{type:'RESET'});target=null;waitForRelease=true;currentFrame++;}
async function refreshTarget(){
  const seq=++currentFrame;
  const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});
  if(seq!==currentFrame)return;
  const url=tab?.url||'';
  const next=enabled&&ready&&(url.startsWith('http://')||url.startsWith('https://'))?tab.id:null;
  if(next!==target){clearTarget();target=next;}
}
chrome.tabs.onActivated.addListener(refreshTarget);
chrome.tabs.onUpdated.addListener((id,info,tab)=>{if(tab.active&&(info.url||info.status==='complete'))refreshTarget()});
chrome.windows.onFocusChanged.addListener(refreshTarget);
chrome.runtime.onConnect.addListener(port=>{
  if(port.name!=='camera' || port.sender?.url!==hubUrl){port.disconnect();return}
  if(hub&&hub!==port)hub.disconnect();
  hub=port;ready=false;enabled=false;clearTarget();
  port.onMessage.addListener(message=>{
    if(port!==hub)return;
    if(message.type==='READY'){
      ready=Boolean(message.value);
      if(!ready){enabled=false;clearTarget()}
      port.postMessage({type:'STATE',...state()});
    }
    if(message.type==='FRAME'&&ready&&enabled&&target!=null){
      const frame=message.frame;
      if(!frame||typeof frame.visible!=='boolean')return;
      if(!frame.visible){waitForRelease=true;send(target,{type:'RESET'});return}
      if(!Number.isFinite(frame.x)||!Number.isFinite(frame.y))return;
      if(waitForRelease){if(!frame.pressed)waitForRelease=false;else return}
      send(target,{type:'FRAME',frame:{
        x:Math.max(0,Math.min(1,frame.x)),y:Math.max(0,Math.min(1,frame.y)),
        pressed:!!frame.pressed,down:!!frame.down,up:!!frame.up,
        event:typeof frame.event==='string'?frame.event:''
      }});
    }
  });
  port.onDisconnect.addListener(()=>{if(hub===port){hub=null;ready=false;enabled=false;clearTarget()}});
  port.postMessage({type:'STATE',...state()});
});
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if(sender.id!==chrome.runtime.id)return;
  if(message?.type==='GET_STATE'){reply(state());return}
  if(message?.type==='PAUSE'){enabled=false;clearTarget();hub?.postMessage({type:'STATE',...state()});reply(state());return}
  if(!sender.url?.startsWith(chrome.runtime.getURL('')))return;
  if(message?.type==='SET_ENABLED'){
    enabled=!!message.value&&ready&&Boolean(hub);
    clearTarget();
    if(enabled)refreshTarget();
    hub?.postMessage({type:'STATE',...state()});
    reply(state());return;
  }
  if(message?.type==='OPEN_HUB'){
    chrome.tabs.query({active:true,lastFocusedWindow:true}).then(([tab])=>{
      if(!tab?.id||!((tab.url||'').startsWith('http://')||(tab.url||'').startsWith('https://')))throw new Error('افتح صفحة ويب عادية أولاً.');
      chrome.tabs.sendMessage(tab.id,{type:'SHOW_OVERLAY'});
      reply({ok:true});
    }).catch(e=>reply({ok:false,error:e.message}));
    return true;
  }
});