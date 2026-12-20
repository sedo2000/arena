import './style.css';
import * as THREE from 'three';
import { TrackingEngine } from './tracking.js';

const $ = (s, root=document) => root.querySelector(s);
const app = $('#app');
app.innerHTML = `
<div class="shell">
  <header class="topbar">
    <a class="brand" href="#" aria-label="VOLDEN"><span class="brand-mark">V</span><span><b>VOLDEN</b><small>FLIGHT & CREATIVE INTELLIGENCE</small></span></a>
    <div class="system-state"><i></i><span id="system-status">SYSTEM STANDBY</span></div>
    <div class="top-actions"><button class="icon-btn" id="voice-btn" title="تفعيل الأوامر الصوتية">◉ <span>الصوت</span></button><button class="icon-btn" id="camera-btn" title="تفعيل التحكم باليد">⌁ <span>الكاميرا</span></button><button class="icon-btn" id="fullscreen-btn" title="ملء الشاشة">⛶</button></div>
  </header>
  <main>
    <section class="welcome" id="welcome">
      <div class="welcome-grid"></div><div class="welcome-copy"><div class="eyebrow">AUTONOMOUS CREATIVE SYSTEM <span>V.01</span></div><div class="logo-word">VOLDEN<span>®</span></div><h1>Beyond the limits<br><em>of control.</em></h1><p>ارسم أفكارك. حرّك السماء. تحكّم بعالمك دون حدود.</p><button id="activate-btn" class="activate"><span>✦</span> تشغيل نظام فولدن <b>↗</b></button><small class="permission-note">يبدأ الصوت والكاميرا بعد تفعيلك الصريح.</small></div>
      <div class="welcome-orbit"><div class="orbit o1"></div><div class="orbit o2"></div><div class="orbit-core">V</div><span class="orbit-label">CREATIVE FLIGHT ENGINE</span></div>
      <div class="welcome-foot"><span>01 / INTERACTIVE ENVIRONMENT</span><span>DESIGNED TO RESPOND TO YOU</span></div>
    </section>
    <section class="console hidden" id="console">
      <aside class="sidebar">
        <div class="side-heading">CONTROL DECK <span>01—03</span></div>
        <button class="side-link active" data-view="flight"><i>✧</i><span><b>Flight simulator</b><small>التحكم بالطائرة</small></span><kbd>01</kbd></button>
        <button class="side-link" data-view="board"><i>▧</i><span><b>Whiteboard</b><small>السبورة البيضاء</small></span><kbd>02</kbd></button>
        <div class="side-divider"></div>
        <div class="side-heading">INPUT SOURCES</div>
        <div class="input-row"><span>Hand tracking</span><b id="hand-state">OFF</b></div>
        <div class="input-row"><span>Voice recognition</span><b id="voice-state">OFF</b></div>
        <div class="side-help">ارفع كفك للتحليق، اقبض يدك للتوقف، وحرّك يدك لتوجيه الطائرة.</div>
        <div class="side-bottom"><span class="live-dot"></span> VOLDEN CORE ONLINE</div>
      </aside>
      <div class="main-stage">
        <div class="stage-head"><div><div class="eyebrow" id="view-kicker">FLIGHT CONTROL / 01</div><h2 id="view-title">Sky command<span>.</span></h2><p id="view-subtitle">وجه الطائرة بحركة يدك أو باستخدام أدوات التحكم.</p></div><div class="stage-tools"><button class="small-btn" id="reset-btn">↺ إعادة ضبط</button><button class="small-btn" id="pause-btn">Ⅱ إيقاف مؤقت</button></div></div>
        <div class="flight-view" id="flight-view"><div class="sky-grid"></div><div class="hud hud-left"><small>ALTITUDE</small><b id="altitude">1,200 <i>FT</i></b><small class="hud-gap">AIRSPEED</small><b id="speed">240 <i>KM/H</i></b><small class="hud-gap">HEADING</small><b id="heading">090°</b></div><div class="hud hud-right"><span class="hud-tag">LIVE FLIGHT MODEL</span><div class="compass">N<span>+</span></div><small>FLIGHT MODE</small><b id="flight-mode">MANUAL</b></div><div id="three-scene"></div><div class="flight-bottom"><span><i class="live-dot"></i> SIMULATION ACTIVE</span><span id="gesture-hint">AWAITING INPUT</span><span>WEBGL / THREE.JS</span></div></div>
        <div class="flight-controls" id="flight-controls"><div class="control-cluster"><label>THROTTLE <b id="throttle-label">55%</b></label><input id="throttle" type="range" min="0" max="100" value="55"></div><div class="control-cluster"><label>PITCH <b id="pitch-label">0°</b></label><input id="pitch" type="range" min="-35" max="35" value="0"></div><div class="control-cluster"><label>ROLL <b id="roll-label">0°</b></label><input id="roll" type="range" min="-60" max="60" value="0"></div><div class="flight-buttons"><button id="takeoff-btn" class="accent-btn">✦ إقلاع</button><button id="land-btn" class="small-btn">هبوط</button></div></div>
        <section id="board-view" class="board-view hidden">
          <div class="board-toolbar"><div class="tool-group"><button class="tool active" data-tool="pen">✎ قلم</button><button class="tool" data-tool="eraser">⌫ ممحاة</button><button class="tool" data-tool="line">／ خط</button><button class="tool" data-tool="rect">□ مستطيل</button><button class="tool" data-tool="circle">◯ دائرة</button></div><div class="tool-group"><label class="color-label">اللون <input type="color" id="color" value="#171b25"></label><label class="size-label">الحجم <input type="range" id="brush-size" min="1" max="40" value="5"></label><button class="small-btn" id="undo-btn">↶ تراجع</button><button class="small-btn" id="clear-btn">مسح الكل</button><button class="accent-btn" id="export-btn">↓ حفظ PNG</button></div></div>
          <div class="palette-wrap"><span>COLOR SPECTRUM</span><div class="swatches" id="swatches"></div><label>HEX <input id="hex-input" value="#171b25" maxlength="7"></label><label>RGB <input id="rgb-input" value="23, 27, 37" readonly></label></div>
          <div class="whiteboard-wrap"><canvas id="whiteboard"></canvas><div class="board-watermark">VOLDEN / CREATIVE SPACE</div></div>
        </section>
      </div>
      <aside class="right-panel"><div class="panel-title">SYSTEM MONITOR <span>● LIVE</span></div><div class="monitor-card"><small>ACTIVE MODULE</small><b id="active-module">FLIGHT ENGINE</b><div class="meter"><i id="power-meter"></i></div><small>PROCESS LOAD <strong id="power-label">42%</strong></small></div><div class="panel-title">VOICE COMMANDS</div><div class="command-list"><p>“تشغيل نظام فولدن”</p><p>“ابدأ التحليق”</p><p>“ارفع الطائرة”</p><p>“انعطف يميناً”</p><p>“غيّر اللون إلى أحمر”</p><p>“امسح السبورة”</p><p>“أوقف النظام”</p></div><div class="assistant-card"><div class="assistant-orb">V</div><small>VOLDEN ASSISTANT</small><p id="assistant-message">أنا بانتظار أوامرك سيدي.</p><button id="speak-btn" class="small-btn">▶ إعادة الترحيب الصوتي</button></div><div class="privacy">الكاميرا تُعالج محلياً داخل متصفحك. لا يتم رفع الفيديو.</div></aside>
    </section>
  </main>
  <div class="camera-float hidden" id="camera-float"><video id="camera-video" autoplay muted playsinline></video><canvas id="camera-overlay"></canvas><span id="camera-caption">HAND TRACKING</span></div>
  <div class="toast" id="toast"></div>
</div>`;

const toast = (msg)=>{const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600)};
let activeView='flight',active=false,paused=false,throttle=55,pitch=0,roll=0,heading=90,altitude=1200;
let scene,camera,renderer,plane,clouds=[],raf,lastHand=null;
const sceneHost=$('#three-scene');
function makeAircraft(){
 const g=new THREE.Group();
 const bodyMat=new THREE.MeshStandardMaterial({color:0xdce7f1,metalness:.72,roughness:.26});
 const darkMat=new THREE.MeshStandardMaterial({color:0x26384b,metalness:.8,roughness:.22});
 const glassMat=new THREE.MeshPhysicalMaterial({color:0x48b8e9,metalness:.35,roughness:.08,transparent:true,opacity:.8});
 const fuselage=new THREE.Mesh(new THREE.CapsuleGeometry(.34,3.6,8,16),bodyMat);fuselage.rotation.x=Math.PI/2;g.add(fuselage);
 const wing=new THREE.Mesh(new THREE.BoxGeometry(5.6,.12,1.1),darkMat);wing.position.z=.05;g.add(wing);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(2.0,.1,.65),bodyMat);tail.position.z=1.65;g.add(tail);
 const fin=new THREE.Mesh(new THREE.BoxGeometry(.12,.85,.85),darkMat);fin.position.set(0,.45,1.65);g.add(fin);
 const cockpit=new THREE.Mesh(new THREE.SphereGeometry(.38,24,16),glassMat);cockpit.scale.set(.75,.65,1.35);cockpit.position.set(0,.28,-.7);g.add(cockpit);
 for(const x of [-.18,.18]){const engine=new THREE.Mesh(new THREE.CylinderGeometry(.13,.18,.7,16),darkMat);engine.rotation.x=Math.PI/2;engine.position.set(x,-.05,2.0);g.add(engine)}
 const glow=new THREE.PointLight(0x49caff,3,5);glow.position.set(0,0,2.6);g.add(glow);
 return g;
}
function initFlight(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x82b9dc);scene.fog=new THREE.Fog(0x9bcbe5,45,150);
 camera=new THREE.PerspectiveCamera(66,1,.1,260);camera.position.set(0,1.55,0);camera.rotation.order='YXZ';camera.lookAt(0,1.55,-30);
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;sceneHost.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xeaf8ff,0x172b40,2.1));const sun=new THREE.DirectionalLight(0xffffff,2.6);sun.position.set(-5,12,-20);scene.add(sun);
 plane=new THREE.Group();scene.add(plane);
 const cabin=new THREE.Group();scene.add(cabin);
 const dark=new THREE.MeshStandardMaterial({color:0x071321,metalness:.78,roughness:.32}),trim=new THREE.MeshStandardMaterial({color:0x142c43,metalness:.82,roughness:.24});
 function panel(w,h,d,x,y,z,mat=dark){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);cabin.add(m);return m}
 panel(15,.55,2.1,0,.28,-2.5);panel(15,.16,1.2,0,.65,-2.25,trim);
 panel(.32,3.8,.5,-7.2,2.2,-3,trim);panel(.32,3.8,.5,7.2,2.2,-3,trim);panel(14,.22,.5,0,4,-3,trim);
 const pillarGeo=new THREE.BoxGeometry(.22,4.1,.28);for(const x of [-4.8,0,4.8]){const p=new THREE.Mesh(pillarGeo,trim);p.position.set(x,2,-3.1);p.rotation.z=x===0?0:x<0?-.15:.15;cabin.add(p)}
 panel(14,.75,1.1,0,4.55,-2);
 const screenMat=color=>new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.65,metalness:.25,roughness:.25});
 for(let i=0;i<7;i++){const x=-5.7+i*1.9;const bezel=new THREE.Mesh(new THREE.BoxGeometry(1.58,.9,.09),dark);bezel.position.set(x,.82,-2.19);bezel.rotation.x=-.12;cabin.add(bezel);const scr=new THREE.Mesh(new THREE.BoxGeometry(1.42,.75,.07),screenMat(i%2?0x087caa:0x0a9b91));scr.position.set(x,.82,-2.12);scr.rotation.x=-.12;cabin.add(scr)}
 for(let i=0;i<18;i++){const light=new THREE.Mesh(new THREE.BoxGeometry(.18,.07,.04),screenMat(i%3?0xff9b36:0x28cfff));light.position.set(-6+i*.7,.38,-1.82);cabin.add(light)}
 const yoke=new THREE.Group(),ring=new THREE.Mesh(new THREE.TorusGeometry(.72,.095,10,32),dark);ring.position.set(0,1.05,-1.25);yoke.add(ring);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.1,.14,.85,12),trim);stem.position.set(0,.55,-1.25);yoke.add(stem);cabin.add(yoke);
 panel(2.8,.3,3.8,0,-.25,-.3);for(let i=0;i<8;i++){const key=new THREE.Mesh(new THREE.BoxGeometry(.22,.1,.22),screenMat(i%2?0x16b6c8:0xff9b37));key.position.set(-1.05+(i%4)*.7,-.03,-1-Math.floor(i/4)*.65);cabin.add(key)}
 const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.9});
 for(let i=0;i<34;i++){const cloud=new THREE.Group();for(let j=0;j<6;j++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.9+Math.random()*1.5,12,10),cloudMat);puff.position.set((j-2.5)*1.05,Math.random()*.5,Math.random()*.7);puff.scale.y=.42;cloud.add(puff)}cloud.position.set((Math.random()-.5)*95,(Math.random()-.5)*16-8,-18-Math.random()*155);scene.add(cloud);clouds.push(cloud)}
 resizeFlight();window.addEventListener('resize',resizeFlight);animate();
}
function resizeFlight(){if(!renderer||!sceneHost.clientWidth)return;const w=sceneHost.clientWidth,h=sceneHost.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
function animate(){raf=requestAnimationFrame(animate);if(!scene||!renderer)return;const t=performance.now()*.001;if(active&&!paused){camera.rotation.z+=( -roll*Math.PI/180-camera.rotation.z)*.045;camera.rotation.x+=(pitch*.006-camera.rotation.x)*.04;camera.rotation.y+=(Math.sin(t*.25)*.018-camera.rotation.y)*.025;clouds.forEach(c=>{c.position.x-=.012+throttle*.0004;if(c.position.x< -55)c.position.x=55});altitude=Math.max(0,altitude+pitch*.025+(throttle-50)*.003);heading=(heading+roll*.0008+360)%360;$('#altitude').innerHTML=Math.round(altitude).toLocaleString()+' <i>FT</i>';$('#speed').innerHTML=Math.round(120+throttle*2.2)+' <i>KM/H</i>';$('#heading').textContent=String(Math.round(heading)).padStart(3,'0')+'°'}renderer.render(scene,camera)}
function setFlight(p={}){if(p.pitch!==undefined){pitch=Math.max(-35,Math.min(35,p.pitch));$('#pitch').value=pitch;$('#pitch-label').textContent=Math.round(pitch)+'°'}if(p.roll!==undefined){roll=Math.max(-60,Math.min(60,p.roll));$('#roll').value=roll;$('#roll-label').textContent=Math.round(roll)+'°'}if(p.throttle!==undefined){throttle=Math.max(0,Math.min(100,p.throttle));$('#throttle').value=throttle;$('#throttle-label').textContent=Math.round(throttle)+'%'}if(p.heading!==undefined)heading=(p.heading+360)%360}
function takeoff(){active=true;paused=false;$('#flight-mode').textContent='AUTOPILOT';$('#pause-btn').textContent='Ⅱ إيقاف مؤقت';$('#system-status').textContent='FLIGHT ENGINE ACTIVE';$('#gesture-hint').textContent='FLIGHT CONTROLS ENGAGED';say('تم تشغيل المحركات. نحن الآن في وضع التحليق سيدي.')}
function land(){active=false;$('#flight-mode').textContent='LANDING';$('#system-status').textContent='FLIGHT ENGINE STANDBY';say('تم إيقاف التحليق والعودة إلى وضع الاستعداد.')}
function switchView(v){activeView=v;$('#flight-view').classList.toggle('hidden',v!=='flight');$('#flight-controls').classList.toggle('hidden',v!=='flight');$('#board-view').classList.toggle('hidden',v!=='board');document.querySelectorAll('.side-link').forEach(b=>b.classList.toggle('active',b.dataset.view===v));$('#view-kicker').textContent=v==='flight'?'FLIGHT CONTROL / 01':'CREATIVE BOARD / 02';$('#view-title').innerHTML=v==='flight'?'Sky command<span>.</span>':'Your canvas<span>.</span>';$('#view-subtitle').textContent=v==='flight'?'وجه الطائرة بحركة يدك أو باستخدام أدوات التحكم.':'مساحة بيضاء للرسم الحر والألوان والأشكال.';$('#active-module').textContent=v==='flight'?'FLIGHT ENGINE':'WHITEBOARD';if(v==='board')resizeBoard()}
function activate(){if(active)return;active=true;$('#welcome').classList.add('hidden');$('#console').classList.remove('hidden');$('#system-status').textContent='VOLDEN CORE ONLINE';say('مرحباً بك سيدي، نظام VOLDEN جاهز للعمل. أنا أنتظر أوامرك للتحكم بي.');initFlight()}
function say(text){$('#assistant-message').textContent=text;if(!('speechSynthesis'in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ar-IQ';u.rate=.92;u.pitch=.92;u.volume=1;const voices=window.speechSynthesis.getVoices();u.voice=voices.find(v=>v.lang==='ar-IQ')||voices.find(v=>v.lang.startsWith('ar'))||null;window.speechSynthesis.speak(u)}
$('#activate-btn').onclick=activate;$('#speak-btn').onclick=()=>say('مرحباً بك سيدي، نظام VOLDEN جاهز للعمل. أنا أنتظر أوامرك للتحكم بي.');
$('#takeoff-btn').onclick=takeoff;$('#land-btn').onclick=land;$('#pause-btn').onclick=()=>{paused=!paused;$('#pause-btn').textContent=paused?'▶ استئناف':'Ⅱ إيقاف مؤقت';$('#flight-mode').textContent=paused?'PAUSED':'MANUAL'};$('#reset-btn').onclick=()=>{setFlight({pitch:0,roll:0,throttle:55});heading=90;altitude=1200;plane.position.set(0,0,0);plane.rotation.set(0,0,0);say('تمت إعادة ضبط أنظمة الطيران.')};
$('#throttle').oninput=e=>setFlight({throttle:+e.target.value});$('#pitch').oninput=e=>setFlight({pitch:+e.target.value});$('#roll').oninput=e=>setFlight({roll:+e.target.value});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
$('#fullscreen-btn').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
let recognition=null,voiceOn=false;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function startVoice(){if(!SR){toast('التعرف الصوتي غير مدعوم في هذا المتصفح. جرّب Chrome.');return}if(recognition){try{recognition.stop()}catch{}}recognition=new SR();recognition.lang='ar-IQ';recognition.continuous=true;recognition.interimResults=false;recognition.onresult=e=>{const phrase=e.results[e.results.length-1][0].transcript.trim().toLowerCase();$('#assistant-message').textContent='سمعت: '+phrase;handleVoice(phrase)};recognition.onerror=()=>{$('#voice-state').textContent='ERROR'};recognition.onend=()=>{if(voiceOn)setTimeout(()=>{try{recognition.start()}catch{}},500)};voiceOn=true;$('#voice-state').textContent='LISTENING';$('#voice-btn').classList.add('active');try{recognition.start();toast('الأوامر الصوتية جاهزة')}catch{toast('تعذر تشغيل الميكروفون')}}
function stopVoice(){voiceOn=false;recognition?.stop();$('#voice-state').textContent='OFF';$('#voice-btn').classList.remove('active')}
function handleVoice(s){const has=(...words)=>words.some(w=>s.includes(w));if(has('تشغيل نظام فولدن','شغل نظام فولدن','تشغيل فولدن','يا فولدن')){if(!active)activate();say('مرحباً بك سيدي، نظام فولدن جاهز للعمل. أنا أنتظر أوامرك للتحكم بي.')}else if(has('ابدأ التحليق','ابدأ الطيران','أقلع','انطلق'))takeoff();else if(has('أوقف النظام','أوقف التحليق','توقف','إيقاف')){paused=true;$('#flight-mode').textContent='PAUSED';say('تم إيقاف الحركة سيدي.')}else if(has('استأنف','تابع','اكمل')){paused=false;takeoff()}else if(has('ارفع الطائرة','اصعد','ارتفاع')){setFlight({pitch:Math.min(35,pitch+12),throttle:Math.min(100,throttle+8)});say('أمر الارتفاع قيد التنفيذ.')}else if(has('اخفض','انزل')){setFlight({pitch:Math.max(-35,pitch-12)});say('تم خفض مستوى الطيران.')}else if(has('يمين','انعطف يمين')){setFlight({roll:Math.min(60,roll+20)});say('انعطاف إلى اليمين.')}else if(has('يسار','انعطف يسار')){setFlight({roll:Math.max(-60,roll-20)});say('انعطاف إلى اليسار.')}else if(has('سبورة','لوحة الرسم')){switchView('board');say('تم فتح السبورة البيضاء.')}else if(has('طائرة','الطيران')){switchView('flight');say('تم فتح وحدة الطيران.')}else if(has('امسح السبورة','امسح الرسم')){clearBoard();say('تم مسح السبورة.')}else if(has('أحمر','اللون الأحمر')){setColor('#ef4444');say('تم اختيار اللون الأحمر.')}else if(has('أزرق','اللون الأزرق')){setColor('#2563eb');say('تم اختيار اللون الأزرق.')}else if(has('أخضر','اللون الأخضر')){setColor('#16a34a');say('تم اختيار اللون الأخضر.')}else say('لم أفهم الأمر بالكامل سيدي. حاول مرة أخرى.')}
$('#voice-btn').onclick=()=>voiceOn?stopVoice():startVoice();
function setColor(hex){$('#color').value=hex;$('#hex-input').value=hex;const n=parseInt(hex.slice(1),16);$('#rgb-input').value=[n>>16,(n>>8)&255,n&255].join(', ');document.querySelectorAll('.swatch').forEach(b=>b.classList.toggle('selected',b.dataset.color===hex))}
const palette=['#171b25','#ffffff','#ef4444','#f97316','#f59e0b','#eab308','#84cc16','#22c55e','#14b8a6','#06b6d4','#0ea5e9','#2563eb','#4f46e5','#7c3aed','#a855f7','#ec4899','#f43f5e','#854d0e','#64748b','#cbd5e1','#94a3b8','#334155','#0f172a','#020617','#ff6b6b','#ffb4a2','#f7d794','#b8e994','#78e08f','#82ccdd','#60a3bc','#6a89cc','#4a69bd','#786fa6','#f8a5c2','#e77f67','#cf6a87','#574b90','#303952','#596275'];
$('#swatches').innerHTML=palette.map(c=>`<button class="swatch" data-color="${c}" style="--swatch:${c}" title="${c}"></button>`).join('');
$('#swatches').onclick=e=>{const b=e.target.closest('[data-color]');if(b)setColor(b.dataset.color)};$('#color').oninput=e=>setColor(e.target.value);$('#hex-input').onchange=e=>{if(/^#[0-9a-f]{6}$/i.test(e.target.value))setColor(e.target.value)};
let board,ctx,drawing=false,startPoint=null,tool='pen',history=[];
function resizeBoard(){if(!board)return;const r=board.getBoundingClientRect();if(!r.width||!r.height)return;const old=document.createElement('canvas');old.width=board.width;old.height=board.height;old.getContext('2d').drawImage(board,0,0);board.width=Math.round(r.width*devicePixelRatio);board.height=Math.round(r.height*devicePixelRatio);ctx=board.getContext('2d');ctx.scale(devicePixelRatio,devicePixelRatio);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,r.width,r.height);if(old.width)ctx.drawImage(old,0,0,old.width,old.height,0,0,r.width,r.height)}
function initBoard(){board=$('#whiteboard');ctx=board.getContext('2d');resizeBoard();board.addEventListener('pointerdown',e=>{drawing=true;const r=board.getBoundingClientRect();startPoint={x:e.clientX-r.left,y:e.clientY-r.top};history.push(board.toDataURL());ctx.beginPath();ctx.moveTo(startPoint.x,startPoint.y);board.setPointerCapture(e.pointerId)});board.addEventListener('pointermove',e=>{if(!drawing)return;const r=board.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;ctx.strokeStyle=tool==='eraser'?'#ffffff':$('#color').value;ctx.lineWidth=tool==='eraser'?28:+$('#brush-size').value;ctx.lineCap='round';ctx.lineJoin='round';if(tool==='pen'||tool==='eraser'){ctx.lineTo(x,y);ctx.stroke()} });const finish=e=>{if(!drawing)return;drawing=false;const r=board.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(['line','rect','circle'].includes(tool)){ctx.strokeStyle=$('#color').value;ctx.lineWidth=+$('#brush-size').value;ctx.beginPath();if(tool==='line'){ctx.moveTo(startPoint.x,startPoint.y);ctx.lineTo(x,y)}else if(tool==='rect')ctx.rect(startPoint.x,startPoint.y,x-startPoint.x,y-startPoint.y);else{const radius=Math.hypot(x-startPoint.x,y-startPoint.y);ctx.arc(startPoint.x,startPoint.y,radius,0,Math.PI*2)}ctx.stroke()}ctx.closePath()};board.addEventListener('pointerup',finish);board.addEventListener('pointercancel',finish);window.addEventListener('resize',()=>{if(activeView==='board')resizeBoard()});document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=b.dataset.tool;document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('active',x===b))});$('#undo-btn').onclick=()=>{const src=history.pop();if(!src)return;const img=new Image();img.onload=()=>{ctx.clearRect(0,0,board.width,board.height);ctx.drawImage(img,0,0,board.clientWidth,board.clientHeight)};img.src=src};$('#clear-btn').onclick=clearBoard;$('#export-btn').onclick=()=>{const a=document.createElement('a');a.download='volden-whiteboard.png';a.href=board.toDataURL('image/png');a.click()}}
function clearBoard(){if(!ctx)return;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#fff';ctx.fillRect(0,0,board.width,board.height);ctx.restore();history=[]}
$('#camera-btn').onclick=async()=>{try{await tracker.start()}catch(e){toast('تعذر تشغيل الكاميرا: '+e.message)}};
const tracker=new TrackingEngine($('#camera-video'),$('#camera-overlay'));tracker.addEventListener('update',e=>{const d=e.detail;$('#hand-state').textContent=d.hands?.length?'TRACKING':'SEARCHING';$('#camera-float').classList.toggle('hidden',!tracker.stream);if(!d.hands?.length){lastHand=null;return}const p=d.hands[0],index=p[8],thumb=p[4],pinch=Math.hypot(index.x-thumb.x,index.y-thumb.y)<.055;if(lastHand){const dx=index.x-lastHand.x,dy=index.y-lastHand.y;if(activeView==='flight'&&active&&!paused){setFlight({roll:Math.max(-60,Math.min(60,roll+dx*210)),pitch:Math.max(-35,Math.min(35,pitch-dy*150))});$('#gesture-hint').textContent=pinch?'PINCH CONTROL':'HAND MOTION DETECTED'}if(activeView==='board'&&pinch&&lastHand.pinch&&drawing){const r=board.getBoundingClientRect(),x=(1-index.x)*r.width,y=index.y*r.height;ctx.lineTo(x,y);ctx.stroke()}}if(activeView==='flight'&&d.gesture==='Open palm'&&!active)takeoff();if(d.gesture==='Fist'&&active){paused=true;$('#flight-mode').textContent='PAUSED'}lastHand={x:index.x,y:index.y,pinch}});$('#camera-btn').onclick=()=>tracker.running?tracker.stop():tracker.start();
let handBoardDown=false;
tracker.addEventListener('update',e=>{
 const d=e.detail,h=d.hands?.[0];
 if(activeView!=='board'||!h||!tracker.running){if(handBoardDown){ctx.closePath();handBoardDown=false}return}
 const pinch=Math.hypot(h[8].x-h[4].x,h[8].y-h[4].y)<.055;
 const rect=board.getBoundingClientRect(),x=(1-h[8].x)*rect.width,y=h[8].y*rect.height;
 if(pinch&&!handBoardDown){history.push(board.toDataURL());ctx.beginPath();ctx.moveTo(x,y);ctx.strokeStyle=$('#color').value;ctx.lineWidth=+$('#brush-size').value;ctx.lineCap='round';ctx.lineJoin='round';handBoardDown=true}
 else if(pinch&&handBoardDown){ctx.lineTo(x,y);ctx.stroke()}
 else if(!pinch&&handBoardDown){ctx.closePath();handBoardDown=false}
});
initBoard();setColor('#171b25');
window.addEventListener('beforeunload',()=>{cancelAnimationFrame(raf);tracker.stop();stopVoice();renderer?.dispose()});
