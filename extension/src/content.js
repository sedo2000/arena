// In-page floating camera panel. Camera processing runs in the extension page.
(() => {
  let host=null,shadow=null,panel=null,frame=null,cursor=null,label=null,active=null;
  let lastX=0,lastY=0,minimized=false;
  const css=`
    :host{all:initial}
    .panel{position:fixed;top:14px;right:14px;width:390px;height:590px;max-width:calc(100vw - 24px);max-height:calc(100vh - 28px);display:flex;flex-direction:column;overflow:hidden;background:#070b14;border:1px solid #168cff99;border-radius:15px;box-shadow:0 12px 48px #000b,0 0 22px #087bff33;color:#eaf5ff;font:13px system-ui,sans-serif;pointer-events:auto;z-index:2}
    .top{height:42px;min-height:42px;display:flex;align-items:center;gap:9px;padding:0 11px;background:linear-gradient(100deg,#071426,#0b1c32);border-bottom:1px solid #168cff55;cursor:move;user-select:none;touch-action:none}
    .mark{color:#48b8ff;font-size:20px;text-shadow:0 0 12px #168cff}.brand{font-weight:800;letter-spacing:1.5px;font-size:11px;flex:1}.sub{font-size:10px;color:#83a9c8;letter-spacing:0}
    .top button{width:27px;height:27px;border:1px solid #25527a;background:#0b2037;color:#d8efff;border-radius:7px;cursor:pointer;font-size:15px}
    iframe{border:0;width:100%;height:calc(100% - 42px);background:#070b14;flex:1;min-height:0}
    .panel.small{height:42px!important;width:240px!important;min-height:42px}
    .panel.small iframe{display:none}
    .cursor{position:fixed;width:30px;height:30px;margin:-15px;border:2px solid #e4f7ff;border-radius:50%;background:#138dff44;box-shadow:0 0 16px #159dff;pointer-events:none;display:grid;place-items:center;z-index:3}
    .cursor:after{content:'';width:5px;height:5px;border-radius:50%;background:#fff}
    .cursor.pressed{background:#00c8ff88;border-color:#8af0ff;box-shadow:0 0 24px #00c8ff}
    .status{position:fixed;left:14px;bottom:14px;padding:8px 11px;border:1px solid #168cff66;border-radius:9px;background:#071426ed;color:#d9efff;font:11px system-ui,sans-serif;pointer-events:none;z-index:1}
    .status i{display:inline-block;width:7px;height:7px;margin-left:7px;border-radius:50%;background:#39d6a0;box-shadow:0 0 8px #39d6a0}
    `;
  function build(){
    if(host?.isConnected)return;
    host=document.createElement('div');host.id='mystic-hand-floating-host';
    Object.assign(host.style,{all:'initial',position:'fixed',inset:'0',zIndex:'2147483647',pointerEvents:'none'});
    shadow=host.attachShadow({mode:'closed'});
    const style=document.createElement('style');style.textContent=css;
    panel=document.createElement('section');panel.className='panel';
    const top=document.createElement('header');top.className='top';
    const mark=document.createElement('span');mark.className='mark';mark.textContent='✧';
    const brand=document.createElement('span');brand.className='brand';brand.textContent='MYSTIC HAND';
    const sub=document.createElement('span');sub.className='sub';sub.textContent='LIVE';
    const minimize=document.createElement('button');minimize.type='button';minimize.title='تصغير';minimize.textContent='−';
    const close=document.createElement('button');close.type='button';close.title='إغلاق';close.textContent='×';
    top.append(mark,brand,sub,minimize,close);
    frame=document.createElement('iframe');frame.title='Mystic Hand camera controls';frame.allow='camera';
    frame.src=chrome.runtime.getURL('camera.html');
    cursor=document.createElement('div');cursor.className='cursor';cursor.style.display='none';
    const status=document.createElement('div');status.className='status';const dot=document.createElement('i');label=document.createElement('span');label.textContent='التحكم باليد جاهز';status.append(dot,label);
    panel.append(top,frame);shadow.append(style,panel,cursor,status);document.documentElement.appendChild(host);
    minimize.addEventListener('click',()=>{minimized=!minimized;panel.classList.toggle('small',minimized);minimize.textContent=minimized?'+':'−';minimize.title=minimized?'تكبير':'تصغير'});
    close.addEventListener('click',()=>{chrome.runtime.sendMessage({type:'PAUSE'}).catch(()=>{});reset()});
    let drag=null;
    top.addEventListener('pointerdown',e=>{if(e.target===minimize||e.target===close)return;const r=panel.getBoundingClientRect();drag={x:e.clientX-r.left,y:e.clientY-r.top};top.setPointerCapture(e.pointerId)});
    top.addEventListener('pointermove',e=>{if(!drag)return;const x=Math.max(0,Math.min(innerWidth-panel.offsetWidth,e.clientX-drag.x));const y=Math.max(0,Math.min(innerHeight-42,e.clientY-drag.y));panel.style.left=x+'px';panel.style.top=y+'px';panel.style.right='auto'});
    top.addEventListener('pointerup',()=>drag=null);top.addEventListener('pointercancel',()=>drag=null);
  }
  function reset(){if(active){emit(active.element,'pointercancel',lastX,lastY,0);active=null}host?.remove();host=shadow=panel=frame=cursor=label=null;minimized=false}
  function emit(target,type,x,y,buttons){
    if(!target?.isConnected)return;
    const opts={bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,button:0,buttons,view:window};
    try{target.dispatchEvent(type.startsWith('pointer')?new PointerEvent(type,{...opts,pointerId:1,pointerType:'mouse',isPrimary:true}):new MouseEvent(type,opts))}catch{}
  }
  chrome.runtime.onMessage.addListener((msg,sender)=>{
    if(sender.id!==chrome.runtime.id)return;
    if(msg?.type==='SHOW_OVERLAY'){build();return}
    if(msg?.type==='RESET'){if(cursor)cursor.style.display='none';if(active){emit(active.element,'pointercancel',lastX,lastY,0);active=null}return}
    if(msg?.type!=='FRAME'||!msg.frame)return;
    if(!host?.isConnected)build();
    const f=msg.frame,x=Math.max(0,Math.min(innerWidth-1,f.x*innerWidth)),y=Math.max(0,Math.min(innerHeight-1,f.y*innerHeight));
    lastX=x;lastY=y;cursor.style.display='grid';cursor.style.left=x+'px';cursor.style.top=y+'px';cursor.classList.toggle('pressed',f.pressed);
    if(label)label.textContent=f.pressed?'إمساك':'التحكم باليد نشط';
    const target=document.elementFromPoint(x,y);if(!target||host.contains(target))return;
    if(f.down&&!active){active={element:target,x,y,moved:false};target.focus?.({preventScroll:true});emit(target,'pointerdown',x,y,1);emit(target,'mousedown',x,y,1)}
    if(active&&f.pressed){if(Math.hypot(x-active.x,y-active.y)>18)active.moved=true;emit(active.element,'pointermove',x,y,1);emit(active.element,'mousemove',x,y,1)}
    if(f.up&&active){const held=active;active=null;emit(held.element,'pointerup',x,y,0);emit(held.element,'mouseup',x,y,0);if(!held.moved&&(target===held.element||held.element.contains(target)))emit(held.element,'click',x,y,0)}
    if(!active&&!f.pressed){if(f.event==='Swipe up')window.scrollBy({top:Math.round(innerHeight*.55),behavior:'smooth'});if(f.event==='Swipe down')window.scrollBy({top:-Math.round(innerHeight*.55),behavior:'smooth'})}
  });
  document.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Escape'&&host)chrome.runtime.sendMessage({type:'PAUSE'}).catch(()=>{})});
  window.addEventListener('pagehide',reset);
})();