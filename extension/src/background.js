// Coordinates go to the isolated content script; preview images only go to an
// extension-origin iframe authorized for the active tab, never to page scripts.
let hub=null,ready=false,enabled=false,target=null,waitForRelease=true;
let viewerWanted=false,viewerToken=null,viewerPorts=new Set(),currentFrame=0;
const hubUrl=chrome.runtime.getURL('camera.html'),previewUrl=chrome.runtime.getURL('preview.html');
function state(tabId=null){return {ready,enabled,hubOpen:Boolean(hub),previewWanted:viewerWanted,wantPreview:viewerWanted&&ready&&target!=null,viewerToken:tabId===target?viewerToken:null}}
function send(tabId,message){if(tabId!=null)chrome.tabs.sendMessage(tabId,message).catch(()=>{});}
function notify(){send(target,{type:'STATE',...state(target)});hub?.postMessage({type:'STATE',...state()});}
function disconnectViewers(){for(const port of viewerPorts)port.disconnect();viewerPorts.clear()}
function clearTarget(){if(target!=null){send(target,{type:'RESET'});send(target,{type:'STATE',...state(null)});}target=null;viewerToken=null;disconnectViewers();waitForRelease=true;currentFrame++;}
async function refreshTarget(){
  const seq=++currentFrame;const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});if(seq!==currentFrame)return;
  const next=/^https?:\/\//i.test(tab?.url||'')?tab.id:null;
  if(next!==target){clearTarget();target=next;viewerToken=target!=null?crypto.randomUUID():null;notify()}
}
chrome.tabs.onActivated.addListener(refreshTarget);
chrome.tabs.onUpdated.addListener((id,info,tab)=>{if(tab.active&&(info.url||info.status==='complete'))refreshTarget()});
chrome.windows.onFocusChanged.addListener(refreshTarget);
chrome.runtime.onConnect.addListener(port=>{
  if(port.name==='preview'){
    let url;try{url=new URL(port.sender?.url)}catch{port.disconnect();return}
    if(!port.sender.url.startsWith(previewUrl+'?')||url.pathname!==new URL(previewUrl).pathname||!ready||!viewerWanted||port.sender?.tab?.id!==target||!viewerToken||url.searchParams.get('token')!==viewerToken){port.disconnect();return}
    viewerPorts.add(port);port.onDisconnect.addListener(()=>viewerPorts.delete(port));return;
  }
  if(port.name!=='camera'||port.sender?.url!==hubUrl){port.disconnect();return}
  if(hub&&hub!==port)hub.disconnect();hub=port;ready=false;enabled=false;viewerWanted=false;disconnectViewers();notify();refreshTarget();
  port.onMessage.addListener(message=>{
    if(port!==hub)return;
    if(message.type==='READY'){ready=Boolean(message.value);if(!ready){enabled=false;viewerWanted=false;disconnectViewers();send(target,{type:'RESET'});}notify();}
    if(message.type==='PREVIEW'&&ready&&viewerWanted&&target!=null&&typeof message.image==='string'&&message.image.length<100000&&message.image.startsWith('data:image/jpeg;base64,')){
      for(const viewer of viewerPorts)try{viewer.postMessage({type:'IMAGE',image:message.image,mirror:!!message.mirror})}catch{}
    }
    if(message.type==='FRAME'&&ready&&enabled&&target!=null){
      const frame=message.frame;if(!frame||typeof frame.visible!=='boolean')return;
      if(!frame.visible){waitForRelease=true;send(target,{type:'RESET'});return}
      if(!Number.isFinite(frame.x)||!Number.isFinite(frame.y))return;
      if(waitForRelease){if(!frame.pressed)waitForRelease=false;else return;}
      send(target,{type:'FRAME',frame:{x:Math.max(0,Math.min(1,frame.x)),y:Math.max(0,Math.min(1,frame.y)),pressed:!!frame.pressed,down:!!frame.down,up:!!frame.up,event:typeof frame.event==='string'?frame.event:''}});
    }
  });
  port.onDisconnect.addListener(()=>{if(hub===port){hub=null;ready=false;enabled=false;viewerWanted=false;disconnectViewers();send(target,{type:'RESET'});notify()}});
  port.postMessage({type:'STATE',...state()});
});
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if(sender.id!==chrome.runtime.id)return;
  if(message?.type==='GET_STATE'){
    if(sender.tab){refreshTarget().then(()=>reply(state(sender.tab.id)));return true}
    reply(state());return;
  }
  if(message?.type==='PAUSE'){enabled=false;waitForRelease=true;send(target,{type:'RESET'});notify();reply(state(sender.tab?.id));return}
  const extensionPage=sender.url?.startsWith(chrome.runtime.getURL(''))&&!sender.tab;
  const hubPage=sender.url===hubUrl;
  const activeContent=sender.tab?.id===target&&/^https?:\/\//i.test(sender.url||'');
  if(message?.type==='OPEN_HUB'&&(extensionPage||hubPage||activeContent)){
    chrome.tabs.query({}).then(tabs=>{const existing=tabs.find(t=>t.url===hubUrl);return existing?chrome.tabs.update(existing.id,{active:true}):chrome.tabs.create({url:hubUrl})}).then(()=>reply({ok:true})).catch(e=>reply({ok:false,error:e.message}));return true;
  }
  if(message?.type==='SET_ENABLED'&&(extensionPage||hubPage||activeContent)){
    enabled=!!message.value&&ready&&Boolean(hub);waitForRelease=true;if(!enabled)send(target,{type:'RESET'});notify();reply(state(sender.tab?.id));return;
  }
  if(message?.type==='SET_PREVIEW'&&activeContent){viewerWanted=Boolean(message.value)&&ready;if(!viewerWanted)disconnectViewers();notify();reply(state(sender.tab.id));return;}
});
