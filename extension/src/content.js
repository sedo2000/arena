// Floating controls stay in an isolated shadow tree. Camera images are delivered
// directly to an extension-origin iframe, not to this content script or the site.
(() => {
  let host,shadow,cursor,label,panel,frameBox,previewFrame,active=null,lastX=0,lastY=0,current={};
  function emit(target,type,x,y,buttons){if(!target?.isConnected)return;const opts={bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,button:0,buttons,view:window};try{target.dispatchEvent(type.startsWith('pointer')?new PointerEvent(type,{...opts,pointerId:1,pointerType:'mouse',isPrimary:true}):new MouseEvent(type,opts))}catch{}}
  function resetPointer(){if(active){emit(active.element,'pointercancel',lastX,lastY,0);active=null}if(cursor)cursor.hidden=true;}
  function request(message){return chrome.runtime.sendMessage(message).catch(()=>{if(label)label.textContent='أعد تحميل الصفحة بعد تثبيت الإضافة.'});}
  function button(text,handler){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',e=>{if(e.isTrusted)handler()});return b;}
  function ui(){
    if(host?.isConnected)return;
    host=document.createElement('div');host.id='mystic-hand-extension-overlay';Object.assign(host.style,{all:'initial',position:'fixed',inset:'0',zIndex:'2147483647',pointerEvents:'none'});
    shadow=host.attachShadow({mode:'closed'});const style=document.createElement('style');style.textContent=`:host{all:initial}.cursor{position:fixed;width:32px;height:32px;margin:-16px;border:2px solid #f1e5ff;border-radius:50%;background:#b48cff33;box-shadow:0 0 15px #ae7aff;pointer-events:none;display:grid;place-items:center}.cursor[hidden]{display:none}.cursor:after{content:'';width:5px;height:5px;border-radius:50%;background:white}.cursor.pressed{background:#60ddff77;border-color:#7feaff}.dock{position:fixed;left:12px;bottom:12px;direction:rtl;pointer-events:auto;color:#f5efff;font:12px system-ui,sans-serif}.launcher{border:1px solid #b68aea;background:#1c1229;color:#fff;border-radius:30px;padding:10px 14px;font:700 12px system-ui;box-shadow:0 4px 24px #0009;cursor:pointer}.panel{width:min(260px,calc(100vw - 24px));background:#15101ef5;border:1px solid #9873bf99;border-radius:12px;box-shadow:0 5px 24px #0009;margin-bottom:7px;padding:10px;box-sizing:border-box}.panel[hidden],.view[hidden]{display:none}.title{font-weight:bold;font-size:12px}.status{color:#cbbcd5;font-size:11px;margin:8px 0;line-height:1.6}.actions{display:flex;flex-wrap:wrap;gap:5px}.actions button{border:1px solid #7e638f;background:#281b35;color:#eee0ff;font:11px system-ui;padding:7px;border-radius:6px;cursor:pointer}.view{margin:9px 0 3px;height:145px;border:1px solid #8262a2;border-radius:7px;overflow:hidden;background:#08070d}.view iframe{display:block;width:100%;height:100%;border:0}.note{font-size:10px;color:#a79aae;line-height:1.5;margin-top:8px}`;
    cursor=document.createElement('div');cursor.className='cursor';cursor.hidden=true;const dock=document.createElement('div');dock.className='dock';panel=document.createElement('div');panel.className='panel';panel.hidden=true;
    const title=document.createElement('div');title.className='title';title.textContent='✦  MYSTIC HAND';label=document.createElement('div');label.className='status';label.textContent='افتح صفحة الكاميرا للبدء.';
    const actions=document.createElement('div');actions.className='actions';
    const camera=button('فتح الكاميرا',()=>request({type:'OPEN_HUB'}));
    const toggle=button('تفعيل التحكم',()=>request({type:'SET_ENABLED',value:!current.enabled}).then(update));toggle.dataset.id='toggle';
    const preview=button('عرض الكاميرا',()=>request({type:'SET_PREVIEW',value:!current.previewWanted}).then(update));preview.dataset.id='preview';
    actions.append(camera,toggle,preview);frameBox=document.createElement('div');frameBox.className='view';frameBox.hidden=true;
    const note=document.createElement('div');note.className='note';note.textContent='اترك تبويب الكاميرا مفتوحًا. بعض المواقع تمنع المعاينة أو التحكم.';
    panel.append(title,label,actions,frameBox,note);const launcher=button('✦ اليد',()=>{panel.hidden=!panel.hidden});launcher.className='launcher';dock.append(panel,launcher);shadow.append(style,cursor,dock);document.documentElement.appendChild(host);
  }
  function update(s){
    if(!s)return;ui();current=s;label.textContent=!s.hubOpen?'افتح صفحة الكاميرا وشغّلها أولًا.':!s.ready?'شغّل الكاميرا في تبويب الإضافة.':s.enabled?'التحكم باليد نشط.':'الكاميرا جاهزة · التحكم متوقف.';
    const toggle=panel.querySelector('[data-id="toggle"]'),preview=panel.querySelector('[data-id="preview"]');toggle.textContent=s.enabled?'إيقاف التحكم':'تفعيل التحكم';toggle.disabled=!s.ready;preview.textContent=s.previewWanted?'إخفاء الكاميرا':'عرض الكاميرا';preview.disabled=!s.ready;
    if(s.previewWanted&&s.ready&&s.viewerToken){const src=chrome.runtime.getURL('preview.html')+'?token='+encodeURIComponent(s.viewerToken);if(!previewFrame||previewFrame.src!==src){frameBox.replaceChildren();previewFrame=document.createElement('iframe');previewFrame.title='معاينة الكاميرا الخاصة بالإضافة';previewFrame.src=src;frameBox.append(previewFrame)}frameBox.hidden=false;panel.hidden=false;}
    else{frameBox.hidden=true;previewFrame?.remove();previewFrame=null}
    if(!s.enabled)resetPointer();
  }
  ui();request({type:'GET_STATE'}).then(update);
  chrome.runtime.onMessage.addListener((msg,sender)=>{
    if(sender.id!==chrome.runtime.id)return;
    if(msg?.type==='STATE'){update(msg);return}
    if(msg?.type==='RESET'){resetPointer();return}
    if(msg?.type!=='FRAME'||!msg.frame)return;
    const f=msg.frame;ui();const x=Math.max(0,Math.min(innerWidth-1,f.x*innerWidth)),y=Math.max(0,Math.min(innerHeight-1,f.y*innerHeight));lastX=x;lastY=y;cursor.hidden=false;cursor.style.left=x+'px';cursor.style.top=y+'px';cursor.classList.toggle('pressed',f.pressed);
    const target=document.elementFromPoint(x,y);if(!target||target===host)return;
    if(f.down&&!active){active={element:target,x,y,moved:false};target.focus?.({preventScroll:true});emit(target,'pointerdown',x,y,1);emit(target,'mousedown',x,y,1)}
    if(active&&f.pressed){if(Math.hypot(x-active.x,y-active.y)>18)active.moved=true;emit(active.element,'pointermove',x,y,1);emit(active.element,'mousemove',x,y,1)}
    if(f.up&&active){const held=active;active=null;emit(held.element,'pointerup',x,y,0);emit(held.element,'mouseup',x,y,0);if(!held.moved&&(target===held.element||held.element.contains(target)))emit(held.element,'click',x,y,0)}
    if(!active&&!f.pressed){if(f.event==='Swipe up')window.scrollBy({top:Math.round(innerHeight*.55),behavior:'smooth'});if(f.event==='Swipe down')window.scrollBy({top:-Math.round(innerHeight*.55),behavior:'smooth'})}
  });
  document.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Escape'&&current.enabled)request({type:'PAUSE'}).then(update)});
  window.addEventListener('pagehide',()=>{resetPointer();host?.remove()});
})();
