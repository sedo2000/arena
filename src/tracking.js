import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { GestureRecognizer } from './gestures.js';
import wasmLoader from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js?url';
import wasmBinary from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm?url';
import wasmNoSimdLoader from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.js?url';
import wasmNoSimdBinary from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.wasm?url';
const links=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
export class TrackingEngine extends EventTarget {
 constructor(video,canvas,{allowBackground=false}={}){super();this.allowBackground=allowBackground;this.onVisibilityChange=()=>{if(this.running){cancelAnimationFrame(this.raf);clearTimeout(this.timer);this.loop()}};this.video=video;this.canvas=canvas;this.running=false;this.facing='user';this.last=-1;this.smooth=[];this.recognizer=new GestureRecognizer();this.generation=0;this.starting=false;this.setQuality(localStorage.getItem('mystic-quality')||'balanced');}
 setQuality(mode){const rates={battery:100,balanced:50,high:33};this.quality=Object.hasOwn(rates,mode)?mode:'balanced';this.frameInterval=rates[this.quality]}
 emit(status,extra={}){this.dispatchEvent(new CustomEvent('update',{detail:{status,...extra}}))}
 async start(){
  if(this.running||this.starting)return;
  this.starting=true;const generation=++this.generation;this.emit('Starting camera…');let stream,stage='Camera';
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera requires HTTPS or localhost.');
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:this.facing,width:{ideal:640},height:{ideal:480}},audio:false});
   if(generation!==this.generation){stream.getTracks().forEach(t=>t.stop());return}
   this.stream=stream;stream.getVideoTracks()[0]?.addEventListener('ended',()=>{if(generation===this.generation){this.stop();this.emit('Camera stopped by the browser or device. Enable it again.',{error:true})}},{once:true});this.video.srcObject=stream;await this.video.play();if(generation!==this.generation)return;stage='Hand tracking model';this.emit('Loading hand tracking model…');
   if(!this.landmarker){
    const simd=await FilesetResolver.isSimdSupported();
    const vision={wasmLoaderPath:simd?wasmLoader:wasmNoSimdLoader,wasmBinaryPath:simd?wasmBinary:wasmNoSimdBinary};
    const baseOptions={modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'};
    try{this.landmarker=await HandLandmarker.createFromOptions(vision,{baseOptions:{...baseOptions,delegate:'GPU'},runningMode:'VIDEO',numHands:2})}
    catch{this.landmarker=await HandLandmarker.createFromOptions(vision,{baseOptions:{...baseOptions,delegate:'CPU'},runningMode:'VIDEO',numHands:2})}
   }
   if(generation!==this.generation)return;
   this.running=true;document.addEventListener('visibilitychange',this.onVisibilityChange);this.emit('Looking for hands');this.loop();
  }catch(e){if(generation===this.generation){this.stop();this.emit(stage+' unavailable: '+(e.message||String(e))+(stage==='Hand tracking model'?'. Check your internet connection and reload.':'. Check permission and HTTPS.'),{error:true})}}
  finally{if(generation===this.generation)this.starting=false}
 }
 stop(){this.generation++;this.starting=false;this.running=false;cancelAnimationFrame(this.raf);clearTimeout(this.timer);document.removeEventListener('visibilitychange',this.onVisibilityChange);this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.video.srcObject=null;this.last=0;this.lastVideoTime=undefined;this.smooth=[];this.recognizer.reset();this.canvas.getContext('2d').clearRect(0,0,this.canvas.width,this.canvas.height);this.emit('Camera off')}
 async switch(){this.facing=this.facing==='user'?'environment':'user';this.stop();await this.start()}
 loop(){
  if(!this.running)return;if(this.allowBackground&&document.hidden)this.timer=setTimeout(()=>this.loop(),this.frameInterval);else this.raf=requestAnimationFrame(()=>this.loop());const now=performance.now();
  if(now-this.last<this.frameInterval||this.video.readyState<2||(document.hidden&&!this.allowBackground))return;if(this.video.currentTime===this.lastVideoTime)return;this.lastVideoTime=this.video.currentTime;this.last=now;
  try{
   const started=performance.now();const result=this.landmarker.detectForVideo(this.video,now);const processingMs=performance.now()-started;
   const hands=result.landmarks.map((hand,i)=>hand.map((p,j)=>{const old=this.smooth[i]?.[j];return old?{x:old.x*.45+p.x*.55,y:old.y*.45+p.y*.55,z:old.z*.45+p.z*.55}:p}));
   this.smooth=hands;this.draw(hands);const {gesture,event}=this.recognizer.update(hands,now,this.facing==='user');
   this.emit(hands.length?'Tracking active':'Looking for hands',{hands,gesture,event,processingMs,handedness:result.handednesses?.[0]?.[0]?.categoryName||''});
  }catch(e){this.stop();this.emit('Tracking error: '+e.message,{error:true})}
 }
 draw(hands){const c=this.canvas,ctx=c.getContext('2d');c.width=this.video.videoWidth||640;c.height=this.video.videoHeight||480;ctx.clearRect(0,0,c.width,c.height);ctx.lineWidth=3;ctx.strokeStyle='#44e4ff';ctx.fillStyle='#d9bcff';for(const p of hands){for(const [a,b] of links){ctx.beginPath();ctx.moveTo(p[a].x*c.width,p[a].y*c.height);ctx.lineTo(p[b].x*c.width,p[b].y*c.height);ctx.stroke()}for(const point of p){ctx.beginPath();ctx.arc(point.x*c.width,point.y*c.height,4,0,Math.PI*2);ctx.fill()}}}
}
