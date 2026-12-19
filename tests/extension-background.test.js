import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
function event(){const callbacks=[];return {addListener(fn){callbacks.push(fn)},emit(...args){return callbacks.map(fn=>fn(...args))}}}
test('routes frames only after explicit enable and a release, and clears on pause', async()=>{
 const onConnect=event(),onMessage=event(),onActivated=event(),onUpdated=event(),onFocusChanged=event();const delivered=[];
 const chrome={runtime:{id:'test',getURL:p=>'chrome-extension://test/'+p,onConnect,onMessage},tabs:{onActivated,onUpdated,query:async()=>[{id:7,url:'https://example.com',active:true}],sendMessage:(id,msg)=>{delivered.push({id,msg});return Promise.resolve()}},windows:{onFocusChanged}};
 vm.runInNewContext(readFileSync(new URL('../extension/src/background.js',import.meta.url),'utf8'),{chrome,Number,Boolean,Math});
 const incoming=event(),disconnect=event(),outgoing=[];const port={name:'camera',sender:{url:'chrome-extension://test/camera.html'},onMessage:incoming,onDisconnect:disconnect,postMessage:msg=>outgoing.push(msg),disconnect(){}};
 onConnect.emit(port);incoming.emit({type:'READY',value:true});incoming.emit({type:'FRAME',frame:{visible:true,x:.2,y:.3,pressed:false}});assert.equal(delivered.length,0);
 let result;onMessage.emit({type:'SET_ENABLED',value:true},{id:'test',url:'chrome-extension://test/popup.html'},x=>result=x);assert.equal(result.enabled,true);await new Promise(r=>setTimeout(r,0));
 incoming.emit({type:'FRAME',frame:{visible:true,x:.2,y:.3,pressed:true,down:true}});assert.equal(delivered.length,0);
 incoming.emit({type:'FRAME',frame:{visible:true,x:.2,y:.3,pressed:false}});assert.equal(delivered.at(-1).msg.type,'FRAME');
 incoming.emit({type:'FRAME',frame:{visible:true,x:.3,y:.4,pressed:true,down:true}});assert.equal(delivered.at(-1).msg.frame.down,true);
 onMessage.emit({type:'PAUSE'},{id:'test',url:'https://example.com'},()=>{});assert.equal(delivered.at(-1).msg.type,'RESET');const count=delivered.length;incoming.emit({type:'FRAME',frame:{visible:true,x:.1,y:.2,pressed:false}});assert.equal(delivered.length,count);
});
test('rejects a camera port from a web page',()=>{
 const onConnect=event();let disconnected=false;
 const chrome={runtime:{id:'test',getURL:p=>'chrome-extension://test/'+p,onConnect,onMessage:event()},tabs:{onActivated:event(),onUpdated:event()},windows:{onFocusChanged:event()}};
 vm.runInNewContext(readFileSync(new URL('../extension/src/background.js',import.meta.url),'utf8'),{chrome});onConnect.emit({name:'camera',sender:{url:'https://example.com'},disconnect(){disconnected=true}});assert.equal(disconnected,true);
});
