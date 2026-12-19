// Runs in Chrome's isolated extension world. It never receives video or landmarks.
(() => {
  let host=null, cursor=null, label=null, active=null, lastX=0,lastY=0;
  function ui(){
    if(host?.isConnected)return;
    host=document.createElement('div');host.id='mystic-hand-extension-overlay';
    Object.assign(host.style,{all:'initial',position:'fixed',inset:'0',zIndex:'2147483647',pointerEvents:'none'});
    const shadow=host.attachShadow({mode:'closed'});
    const style=document.createElement('style');style.textContent=`:host{all:initial}.cursor{position:fixed;width:32px;height:32px;margin:-16px;border:2px solid #f1e5ff;border-radius:50%;background:#b48cff33;box-shadow:0 0 15px #ae7aff;pointer-events:none;display:grid;place-items:center}.cursor:after{content:'';width:5px;height:5px;border-radius:50%;background:white}.cursor.pressed{background:#60ddff77;border-color:#7feaff;box-shadow:0 0 24px #61dbff}.bar{position:fixed;left:14px;bottom:14px;background:#15101eed;border:1px solid #9873bf88;border-radius:9px;box-shadow:0 5px 24px #0008;color:white;font:11px system-ui,sans-serif;padding:8px 10px;display:flex;align-items:center;gap:9px;direction:rtl;pointer-events:auto}.dot{width:7px;height:7px;border-radius:50%;background:#68ddbb}.bar button{border:1px solid #7e638f;background:#281b35;color:#eee0ff;font:11px system-ui,sans-serif;padding:5px 8px;border-radius:5px;cursor:pointer}`;
    cursor=document.createElement('div');cursor.className='cursor';
    const bar=document.createElement('div');bar.className='bar';const dot=document.createElement('span');dot.className='dot';label=document.createElement('span');label.textContent='التحكم باليد نشط';const pause=document.createElement('button');pause.type='button';pause.textContent='إيقاف';pause.addEventListener('click',()=>chrome.runtime.sendMessage({type:'PAUSE'}).catch(()=>{}));bar.append(dot,label,pause);shadow.append(style,cursor,bar);document.documentElement.appendChild(host);
  }
  function reset(){if(active){emit(active.element,'pointercancel',lastX,lastY,0);active=null}host?.remove();host=cursor=label=null;}
  function emit(target,type,x,y,buttons){if(!target?.isConnected)return;const opts={bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,button:0,buttons,view:window};try{target.dispatchEvent(type.startsWith('pointer')?new PointerEvent(type,{...opts,pointerId:1,pointerType:'mouse',isPrimary:true}):new MouseEvent(type,opts))}catch{}}
  chrome.runtime.onMessage.addListener((msg,sender)=>{
    if(sender.id!==chrome.runtime.id)return;
    if(msg?.type==='RESET'){reset();return}
    if(msg?.type!=='FRAME'||!msg.frame)return;
    const f=msg.frame;ui();const x=Math.max(0,Math.min(innerWidth-1,f.x*innerWidth)),y=Math.max(0,Math.min(innerHeight-1,f.y*innerHeight));lastX=x;lastY=y;
    cursor.style.left=x+'px';cursor.style.top=y+'px';cursor.classList.toggle('pressed',f.pressed);label.textContent=f.pressed?'إمساك':'التحكم باليد نشط';
    const target=document.elementFromPoint(x,y);if(!target)return;
    if(f.down&&!active){active={element:target,x,y,moved:false};target.focus?.({preventScroll:true});emit(target,'pointerdown',x,y,1);emit(target,'mousedown',x,y,1);}
    if(active&&f.pressed){if(Math.hypot(x-active.x,y-active.y)>18)active.moved=true;emit(active.element,'pointermove',x,y,1);emit(active.element,'mousemove',x,y,1)}
    if(f.up&&active){const held=active;active=null;emit(held.element,'pointerup',x,y,0);emit(held.element,'mouseup',x,y,0);if(!held.moved&&(target===held.element||held.element.contains(target)))emit(held.element,'click',x,y,0)}
    if(!active&&!f.pressed){if(f.event==='Swipe up')window.scrollBy({top:Math.round(innerHeight*.55),behavior:'smooth'});if(f.event==='Swipe down')window.scrollBy({top:-Math.round(innerHeight*.55),behavior:'smooth'})}
  });
  document.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Escape'&&host)chrome.runtime.sendMessage({type:'PAUSE'}).catch(()=>{})});
  window.addEventListener('pagehide',reset);
})();
