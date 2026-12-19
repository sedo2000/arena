import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
function event(){const callbacks=[];return {addListener(fn){callbacks.push(fn)},emit(...args){return callbacks.map(fn=>fn(...args))}}}
function fixture(){
 const onConnect=event(),onMessage=event(),onActivated=event(),onUpdated=event(),onFocusChanged=event();const delivered=[];
 const chrome={runtime:{id:'test',getURL:p=>'chrome-extension://test/'+p,onConnect,onMessage},tabs:{onActivated,onUpdated,query:async()=>[{id:7,url:'https://example.com',active:true}],sendMessage:(id,msg)=>{delivered.push({id,msg});return Promise.resolve()}},windows:{onFocusChanged}};
 vm.runInNewContext(readFileSync(new URL('../extension/src/background.js',import.meta.url),'utf8'),{chrome,Number,Boolean,Math,URL,crypto:{randomUUID:()=> 'secret-token'}});
 const incoming=event(),disconnect=event();const port={name:'camera',sender:{url:'chrome-extension://test/camera.html'},onMessage:incoming,onDisconnect:disconnect,postMessage(){},disconnect(){}};
 onConnect.emit(port);
 const message=(m,s={id:'test',url:'chrome-extension://test/popup.html'})=>{let result;onMessage.emit(m,s,x=>result=x);return result};
 return {chrome,onConnect,incoming,delivered,message};
}
test('routes pointer only after explicit enable and release, and resets on pause',async()=>{
 const {incoming,delivered,message}=fixture();await new Promise(r=>setTimeout(r,0));incoming.emit({type:'READY',value:true});
 incoming.emit({type:'FRAME',frame:{visible:true,x:.2,y:.3,pressed:false}});assert.equal(delivered.filter(d=>d.msg.type==='FRAME').length,0);
 assert.equal(message({type:'SET_ENABLED',value:true}).enabled,true);
 incoming.emit({type:'FRAME',frame:{visible:true,x:.2,y:.3,pressed:true,down:true}});assert.equal(delivered.filter(d=>d.msg.type==='FRAME').length,0);
 incoming.emit({type:'FRAME',frame:{visible:true,x:.2,y:.3,pressed:false}});assert.equal(delivered.at(-1).msg.type,'FRAME');
 incoming.emit({type:'FRAME',frame:{visible:true,x:.3,y:.4,pressed:true,down:true}});assert.equal(delivered.at(-1).msg.frame.down,true);
 message({type:'PAUSE'},{id:'test',url:'https://example.com',tab:{id:7}});assert.ok(delivered.some(d=>d.msg.type==='RESET'));const count=delivered.filter(d=>d.msg.type==='FRAME').length;
 incoming.emit({type:'FRAME',frame:{visible:true,x:.1,y:.2,pressed:false}});assert.equal(delivered.filter(d=>d.msg.type==='FRAME').length,count);
});
test('sends camera preview only to an authorized extension iframe in the active tab',async()=>{
 const {incoming,delivered,message,onConnect}=fixture();await new Promise(r=>setTimeout(r,0));incoming.emit({type:'READY',value:true});
 const state=message({type:'SET_PREVIEW',value:true},{id:'test',url:'https://example.com',tab:{id:7}});assert.equal(state.viewerToken,'secret-token');
 let rejected=false;onConnect.emit({name:'preview',sender:{url:'chrome-extension://test/preview.html?token=wrong',tab:{id:7}},disconnect(){rejected=true}});assert.equal(rejected,true);
 const messages=[],view={name:'preview',sender:{url:'chrome-extension://test/preview.html?token=secret-token',tab:{id:7}},onDisconnect:event(),postMessage(m){messages.push(m)},disconnect(){}};onConnect.emit(view);
 const image='data:image/jpeg;base64,AAAA';incoming.emit({type:'PREVIEW',image});assert.equal(messages[0].image,image);assert.equal(delivered.some(d=>d.msg.image),false);
 message({type:'SET_PREVIEW',value:false},{id:'test',url:'https://example.com',tab:{id:7}});incoming.emit({type:'PREVIEW',image});assert.equal(messages.length,1);
});
test('rejects a camera port from a web page',()=>{
 const {onConnect}=fixture();let disconnected=false;onConnect.emit({name:'camera',sender:{url:'https://example.com'},disconnect(){disconnected=true}});assert.equal(disconnected,true);
});
