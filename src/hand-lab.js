import { HandPointer, DEFAULT_RANGE, measuredRange } from './hand-pointer.js';

const $ = (root, selector) => root.querySelector(selector);
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

export function mountHandLab(root, { tracker, openCamera, toast, icons }) {
  root.innerHTML = `<section class="lab" dir="rtl">
    <div class="lab-intro"><div><div class="lab-kicker">✦ &nbsp; مساحة التحكم الجديدة</div><h1>عالمك، بين يديك<span>.</span></h1><p>حرّك السبابة لتوجيه المؤشر، ثم قرّب الإبهام منها للاختيار أو السحب. كل شيء يعمل داخل هذه المساحة.</p></div><button class="lab-primary" id="lab-camera">◉ &nbsp; تشغيل الكاميرا</button></div>
    <div class="lab-bar"><div class="lab-status"><span class="lab-dot"></span><span id="lab-status">الكاميرا متوقفة</span><span class="lab-divider"></span><span id="lab-latency">زمن التحليل: —</span></div><div class="lab-settings"><label>الأداء <select id="lab-quality"><option value="battery">توفير البطارية</option><option value="balanced">متوازن</option><option value="high">أداء عالٍ</option></select></label><button id="lab-calibrate">◎ معايرة الحركة</button><button id="lab-pause">Ⅱ إيقاف التحكم</button></div></div>
    <p class="lab-instruction" id="lab-instruction">ابدأ بالكاميرا، ثم أبقِ يدك كاملة داخل الإطار. اضغط بالإبهام والسبابة معًا للاختيار؛ افتحهما للإفلات.</p>
    <div class="lab-surface" id="lab-surface"><div class="lab-surface-head"><div><span class="lab-overline">مساحة تفاعلية &nbsp; / &nbsp; 01</span><h2 id="lab-title">لوحة التحكم</h2></div><div class="lab-hand-badge">✧ &nbsp; HAND CONTROL</div></div>
    <div class="lab-tabs" role="tablist"><button class="is-active" data-tab="control" data-hand>⌘ <span>التحكم</span></button><button data-tab="board" data-hand>✎ <span>السبورة</span></button><button data-tab="slides" data-hand>▤ <span>العروض</span></button><button data-tab="model" data-hand>◇ <span>المجسم</span></button><button data-tab="media" data-hand>♫ <span>الوسائط</span></button></div>
    <div class="lab-content" id="lab-content"></div><div class="hand-cursor" id="hand-cursor" aria-hidden="true"><span></span></div></div>
    <div class="lab-tips"><div><b>01</b><span><strong>وجّه</strong><small>حرّك السبابة لتحريك المؤشر</small></span></div><div><b>02</b><span><strong>اضغط</strong><small>اجمع الإبهام والسبابة للحظة</small></span></div><div><b>03</b><span><strong>حرّك وأفلِت</strong><small>افتح أصابعك لإنهاء الحركة</small></span></div><div><b>✦</b><span><strong>خصوصيتك أولًا</strong><small>معالجة الكاميرا على جهازك</small></span></div></div>
  </section>`;
  const surface = $(root,'#lab-surface'), content = $(root,'#lab-content'), cursor = $(root,'#hand-cursor');
  const status = $(root,'#lab-status'), instruction = $(root,'#lab-instruction');
  let range; try { range=JSON.parse(localStorage.getItem('mystic-hand-range')) || DEFAULT_RANGE; } catch { range=DEFAULT_RANGE; }
  if (!['minX','maxX','minY','maxY'].every(k=>Number.isFinite(range[k])) || range.maxX-range.minX<.1 || range.maxY-range.minY<.1) range=DEFAULT_RANGE;
  const pointer = new HandPointer(range);
  let mode='control', paused=false, active=null, samples=null, timer=null, disposed=false, modelCleanup=()=>{}, updateModel=()=>{}, rotateModel=()=>{}, audioURL=null, slides=[];
  let slideIndex=0, lastHandTime=0;
  try { const saved=JSON.parse(localStorage.getItem('mystic-slides')); if(Array.isArray(saved)) slides=saved.filter(x=>typeof x==='string').slice(0,30); } catch {}
  if (!slides.length) slides=['مرحبًا بك في العرض التفاعلي\n\nاستخدم يديك للتنقل بين الشرائح.','اكتب أفكارك هنا\n\nيمكنك تعديل نص كل شريحة وحفظها على جهازك.'];
  const quality=$(root,'#lab-quality');quality.value=tracker.quality;
  quality.onchange=()=>{tracker.setQuality(quality.value);localStorage.setItem('mystic-quality',quality.value);};
  $(root,'#lab-camera').onclick=openCamera;
  $(root,'#lab-pause').onclick=()=>{paused=!paused;cancel();$(root,'#lab-pause').textContent=paused?'▶ استئناف التحكم':'Ⅱ إيقاف التحكم';instruction.textContent=paused?'التحكم باليد متوقف مؤقتًا. الكاميرا تبقى قيد التشغيل حتى تضغط Stop.':'حرّك السبابة وقرّب الإبهام للاختيار أو السحب.';};
  $(root,'#lab-calibrate').onclick=()=>{
    if(!tracker.running){instruction.textContent='شغّل الكاميرا أولًا، ثم ابدأ المعايرة.';return;}
    if(samples)return; cancel();samples=[]; instruction.textContent='المعايرة: حرّك سبابتك ببطء إلى أعلى وأسفل ويمين ويسار ضمن النطاق المريح خلال ٥ ثوانٍ.';
    timer=setTimeout(()=>{const result=measuredRange(samples||[]);samples=null;if(!result){instruction.textContent='لم تكن الحركة كافية. تأكد من ظهور اليد وحرّكها في الاتجاهات الأربعة، ثم أعد المحاولة.';return;}pointer.range=result;localStorage.setItem('mystic-hand-range',JSON.stringify(result));instruction.textContent='اكتملت المعايرة. نطاق الحركة محفوظ على هذا الجهاز.';},5000);
  };
  function cancel(){ if(active?.kind==='board') endStroke(); active=null;pointer.reset();cursor.hidden=true;cursor.classList.remove('pressed'); }
  function selectTab(name){cancel();const oldAudio=$(root,'#lab-audio');if(oldAudio)oldAudio.pause();modelCleanup();modelCleanup=()=>{};updateModel=()=>{};rotateModel=()=>{};mode=name;surface.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('is-active',b.dataset.tab===name));const titles={control:'لوحة التحكم',board:'السبورة الهوائية',slides:'مساحة العروض',model:'العارض ثلاثي الأبعاد',media:'مشغل الوسائط'};$(root,'#lab-title').textContent=titles[name];renderMode();}
  surface.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>selectTab(b.dataset.tab));
  let board,ctx,stroke=false,last=null,undo=[];
  function saveBoardState(){undo.push(ctx.getImageData(0,0,board.width,board.height));if(undo.length>10)undo.shift();}
  function boardPos(clientX,clientY){const r=board.getBoundingClientRect();return {x:clamp((clientX-r.left)/r.width,0,1)*board.width,y:clamp((clientY-r.top)/r.height,0,1)*board.height};}
  function beginStroke(x,y){saveBoardState();stroke=true;last=boardPos(x,y);}
  function moveStroke(x,y){if(!stroke)return;const p=boardPos(x,y);ctx.strokeStyle=$(root,'#lab-color').value;ctx.lineWidth=Number($(root,'#lab-brush').value);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;}
  function endStroke(){stroke=false;last=null;}
  function drawSaved(data){const img=new Image();img.onload=()=>{if(disposed||mode!=='board')return;ctx.clearRect(0,0,board.width,board.height);ctx.drawImage(img,0,0,board.width,board.height)};img.src=data;}
  function renderMode(){
    if(mode==='control'){
      content.innerHTML=`<div class="control-welcome"><div class="control-orbit">✧</div><div><span class="lab-overline">READY WHEN YOU ARE</span><h3>مساحة تتحرك معك</h3><p>جرّب إمساك البطاقات وسحبها إلى أي مكان داخل المساحة. يمكنك أيضًا استخدام الماوس أو اللمس.</p></div></div><div class="lab-playground"><div class="drag-card card-a" data-drag><span>✦</span><b>أفكار جديدة</b><small>اسحبني بيدك</small></div><div class="drag-card card-b" data-drag><span>◈</span><b>مساحة حرة</b><small>اجمع أصابعك للتحريك</small></div><div class="drag-card card-c" data-drag><span>✳</span><b>اكتشف أكثر</b><small>اتركها في أي مكان</small></div></div>`;
      content.querySelectorAll('[data-drag]').forEach(card=>{let drag=null;card.onpointerdown=e=>{drag={x:e.clientX-card.offsetLeft,y:e.clientY-card.offsetTop};card.setPointerCapture(e.pointerId)};card.onpointermove=e=>{if(drag)placeCard(card,e.clientX-drag.x,e.clientY-drag.y)};card.onpointerup=card.onpointercancel=()=>drag=null;});
    } else if(mode==='board'){
      content.innerHTML=`<div class="lab-toolrow"><span>ارسم بالقرص والتحريك</span><label>اللون <input type="color" id="lab-color" value="#b996ff"></label><label>الحجم <input type="range" id="lab-brush" min="2" max="30" value="6"></label><button data-hand id="board-undo">تراجع</button><button data-hand id="board-clear">مسح</button><button data-hand id="board-save">حفظ</button><button data-hand id="board-export">تنزيل PNG</button></div><canvas class="lab-board" id="lab-board" width="1000" height="500"></canvas>`;
      board=$(root,'#lab-board');ctx=board.getContext('2d');undo=[];const saved=localStorage.getItem('mystic-lab-board');if(saved)drawSaved(saved);
      board.onpointerdown=e=>{board.setPointerCapture(e.pointerId);beginStroke(e.clientX,e.clientY)};board.onpointermove=e=>moveStroke(e.clientX,e.clientY);board.onpointerup=board.onpointercancel=endStroke;
      $(root,'#board-undo').onclick=()=>{if(undo.length)ctx.putImageData(undo.pop(),0,0)};
      $(root,'#board-clear').onclick=()=>{saveBoardState();ctx.clearRect(0,0,board.width,board.height)};
      $(root,'#board-save').onclick=()=>{try{localStorage.setItem('mystic-lab-board',board.toDataURL());toast('تم حفظ السبورة على جهازك')}catch{toast('تعذر الحفظ: مساحة التخزين غير متاحة')}};
      $(root,'#board-export').onclick=()=>{const a=document.createElement('a');a.download='mystic-board.png';a.href=board.toDataURL();a.click()};
    } else if(mode==='slides'){
      content.innerHTML=`<div class="slide-wrap"><div class="slide-meta"><span>YOUR PRESENTATION</span><span id="slide-count"></span></div><textarea id="slide-text" aria-label="نص الشريحة"></textarea><div class="slide-actions"><button data-hand id="slide-prev">→ السابقة</button><button data-hand id="slide-next">التالية ←</button><button data-hand id="slide-add">＋ شريحة</button><button data-hand id="slide-save">حفظ العرض</button></div><p>اكتب النص باللمس أو لوحة المفاتيح، ثم استخدم اليد للتنقل. يُحفظ العرض محليًا فقط.</p></div>`;
      const text=$(root,'#slide-text');const refresh=()=>{text.value=slides[slideIndex];$(root,'#slide-count').textContent=`${slideIndex+1} / ${slides.length}`};text.oninput=()=>slides[slideIndex]=text.value;
      $(root,'#slide-prev').onclick=()=>{slideIndex=Math.max(0,slideIndex-1);refresh()};$(root,'#slide-next').onclick=()=>{slideIndex=Math.min(slides.length-1,slideIndex+1);refresh()};$(root,'#slide-add').onclick=()=>{if(slides.length>=30){toast('الحد الأقصى ٣٠ شريحة');return}slides.push('شريحة جديدة');slideIndex=slides.length-1;refresh()};$(root,'#slide-save').onclick=()=>{try{localStorage.setItem('mystic-slides',JSON.stringify(slides));toast('تم حفظ العرض')}catch{toast('تعذر حفظ العرض')}};refresh();
    } else if(mode==='model'){
      content.innerHTML=`<div class="model-wrap"><canvas id="lab-model"></canvas><div class="model-info"><b>استكشف الشكل</b><span>اقرص وحرّك بإصبع واحد للتدوير. قرّب يديك أو باعدهما للتكبير والتصغير.</span><small>يمكنك أيضًا السحب والتمرير بالماوس.</small></div></div>`;setupModel($(root,'#lab-model'));
    } else {
      content.innerHTML=`<div class="media-wrap"><div class="media-art">♫</div><h3>صوتك، بإيماءاتك.</h3><p>اختر ملفًا صوتيًا من جهازك. لا نرفع الملف إلى أي خادم.</p><label class="lab-file">＋ اختيار ملف صوتي <input id="lab-audio-file" type="file" accept="audio/*"></label><div id="audio-name">لم يتم اختيار ملف</div><audio id="lab-audio" controls></audio><div class="media-actions"><button data-hand id="audio-back">− ١٠ ث</button><button data-hand id="audio-play">تشغيل / إيقاف</button><button data-hand id="audio-next">＋ ١٠ ث</button><button data-hand id="audio-down">صوت −</button><button data-hand id="audio-up">صوت ＋</button></div><small>في بعض المتصفحات، اضغط تشغيل باللمس مرة أولى للسماح بالصوت.</small></div>`;
      const audio=$(root,'#lab-audio');$(root,'#lab-audio-file').onchange=e=>{const file=e.target.files[0];if(!file)return;if(audioURL)URL.revokeObjectURL(audioURL);audioURL=URL.createObjectURL(file);audio.src=audioURL;$(root,'#audio-name').textContent=file.name;};
      $(root,'#audio-play').onclick=()=>{if(!audio.src){toast('اختر ملفًا صوتيًا أولًا');return}if(audio.paused)audio.play().catch(()=>toast('اضغط تشغيل باللمس للسماح بالصوت'));else audio.pause()};
      $(root,'#audio-back').onclick=()=>{if(Number.isFinite(audio.duration))audio.currentTime=Math.max(0,audio.currentTime-10)};$(root,'#audio-next').onclick=()=>{if(Number.isFinite(audio.duration))audio.currentTime=Math.min(audio.duration,audio.currentTime+10)};
      $(root,'#audio-down').onclick=()=>{audio.volume=clamp(audio.volume-.1,0,1)};$(root,'#audio-up').onclick=()=>{audio.volume=clamp(audio.volume+.1,0,1)};
    }
    icons();
  }
  function placeCard(card,left,top){const parent=card.parentElement;card.style.left=clamp(left,0,parent.clientWidth-card.offsetWidth)+'px';card.style.top=clamp(top,0,parent.clientHeight-card.offsetHeight)+'px';card.style.right='auto';}
  async function setupModel(canvas){
    const THREE=await import('three');if(disposed||mode!=='model'||!canvas.isConnected)return;
    let renderer;try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})}catch{toast('المتصفح لا يدعم WebGL');return}
    renderer.setPixelRatio(Math.min(devicePixelRatio,tracker.quality==='high'?1.5:1));
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.position.z=5;
    const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(1.15,1),new THREE.MeshStandardMaterial({color:0xa77bff,metalness:.55,roughness:.22,flatShading:true}));scene.add(mesh);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.65,.012,8,100),new THREE.MeshBasicMaterial({color:0x7cdcff}));ring.rotation.x=1.05;ring.rotation.y=.2;scene.add(ring);scene.add(new THREE.AmbientLight(0xa9bfff,2));const light=new THREE.PointLight(0xffffff,35);light.position.set(3,4,4);scene.add(light);
    let raf, lastTwo=null, mouse=null;
    canvas.onpointerdown=e=>{mouse={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(mouse){mesh.rotation.y+=(e.clientX-mouse.x)*.01;mesh.rotation.x+=(e.clientY-mouse.y)*.01;mouse={x:e.clientX,y:e.clientY}}};canvas.onpointerup=canvas.onpointercancel=()=>mouse=null;
    canvas.onwheel=e=>{e.preventDefault();camera.position.z=clamp(camera.position.z+e.deltaY*.005,2.5,9)};
    rotateModel=(dx,dy)=>{mesh.rotation.y+=dx*.01;mesh.rotation.x+=dy*.01};
    updateModel=(hands)=>{if(hands.length<2){lastTwo=null;return}const a=hands[0][8],b=hands[1][8];const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},distance=Math.hypot(a.x-b.x,a.y-b.y);if(lastTwo){camera.position.z=clamp(camera.position.z-(distance-lastTwo.distance)*9,2.5,9);mesh.rotation.y+=(mid.x-lastTwo.mid.x)*4;mesh.rotation.x+=(mid.y-lastTwo.mid.y)*4}lastTwo={mid,distance}};
    function frame(){if(disposed)return;raf=requestAnimationFrame(frame);if(document.hidden)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const ratio=renderer.getPixelRatio();if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}ring.rotation.z+=.002;renderer.render(scene,camera)}frame();
    modelCleanup=()=>{cancelAnimationFrame(raf);scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose()};
  }
  function pointerFrame(detail){
    if(disposed)return;
    const hands=detail.hands||[];
    if(detail.processingMs!==undefined)$(root,'#lab-latency').textContent=`زمن التحليل: ${Math.round(detail.processingMs)} مللي ثانية`;
    status.textContent=detail.error?detail.status:(!tracker.running?'الكاميرا متوقفة':hands.length?`تتبع نشط · ${hands.length} يد`:'ابحث عن يدك داخل الإطار');
    if(!tracker.running||paused||document.hidden||document.querySelector('#camera-dialog')?.open){cancel();return}
    if(samples){if(hands[0])samples.push({x:tracker.facing==='user'?1-hands[0][8].x:hands[0][8].x,y:hands[0][8].y});cursor.hidden=true;return}
    if(mode==='model')updateModel(hands);
    if(mode==='model'&&hands.length>1){cancel();return}
    const state=pointer.update(hands[0],performance.now(),tracker.facing==='user');
    if(!state.visible){if(active)cancel();cursor.hidden=true;return}
    const rect=surface.getBoundingClientRect(),x=rect.left+state.x*rect.width,y=rect.top+state.y*rect.height;
    cursor.hidden=false;cursor.style.left=(state.x*100)+'%';cursor.style.top=(state.y*100)+'%';cursor.classList.toggle('pressed',state.pressed);lastHandTime=performance.now();
    if(state.down){
      const target=document.elementFromPoint(x,y);const button=target?.closest('[data-hand]');const card=target?.closest('[data-drag]');
      if(card&&surface.contains(card)){const cr=card.getBoundingClientRect();active={kind:'card',element:card,dx:x-cr.left,dy:y-cr.top};}
      else if(mode==='board'&&target===board){active={kind:'board'};beginStroke(x,y)}
      else if(mode==='model'&&target?.id==='lab-model')active={kind:'model',x,y};
      else if(button&&surface.contains(button))active={kind:'button',element:button,x,y};
    }
    if(state.pressed&&active){
      if(active.kind==='card'){const pr=active.element.parentElement.getBoundingClientRect();placeCard(active.element,x-pr.left-active.dx,y-pr.top-active.dy)}
      if(active.kind==='board')moveStroke(x,y);
      if(active.kind==='model'){rotateModel(x-active.x,y-active.y);active.x=x;active.y=y;}
    }
    if(state.up&&active){
      if(active.kind==='board')endStroke();
      if(active.kind==='button'){const target=document.elementFromPoint(x,y)?.closest('[data-hand]');if(target===active.element&&Math.hypot(x-active.x,y-active.y)<55)active.element.click()}
      active=null;
    }
  }
  // Pointer callbacks use the canvas' normal drag path without synthesizing a capture.
  // One-hand 3D dragging is handled separately from the two-hand zoom below.
  let watchdog=setInterval(()=>{if(lastHandTime&&performance.now()-lastHandTime>600)cancel()},300);
  renderMode();cursor.hidden=true;
  return { update:pointerFrame, destroy(){disposed=true;clearTimeout(timer);clearInterval(watchdog);cancel();$(root,'#lab-audio')?.pause();modelCleanup();if(audioURL)URL.revokeObjectURL(audioURL);} };
}
