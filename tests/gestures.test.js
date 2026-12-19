import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyHand, GestureRecognizer } from '../src/gestures.js';
function pose(extended) {
 const p=Array.from({length:21},()=>({x:0,y:0}));
 p[0]={x:0,y:0};p[5]={x:-.1,y:.2};p[9]={x:-.03,y:.2};p[13]={x:.03,y:.2};p[17]={x:.1,y:.2};p[4]={x:.3,y:.3};
 [8,12,16,20].forEach((tip,i)=>p[tip]={x:p[[5,9,13,17][i]].x,y:extended[i]?.45:.08});
 return p;
}
test('classifies poses and prioritizes pinch',()=>{
 assert.equal(classifyHand(pose([1,1,1,1])),'Open palm');
 assert.equal(classifyHand(pose([0,0,0,0])),'Fist');
 assert.equal(classifyHand(pose([1,0,0,0])),'Pointing');
 assert.equal(classifyHand(pose([1,1,0,0])),'Victory');
 const p=pose([1,1,1,1]);p[4]={...p[8]};assert.equal(classifyHand(p),'Pinch');
});
test('debounces, triggers once, and clears on tracking loss',()=>{
 const r=new GestureRecognizer({debounce:180,cooldown:900});const p=pose([1,1,1,1]);
 assert.equal(r.update([p],0).gesture,'None');
 assert.deepEqual(r.update([p],200),{gesture:'Open palm',event:'Open palm'});
 assert.equal(r.update([p],1200).event,null);
 assert.equal(r.update([],1250).gesture,'None');
});
test('recognizes swipe direction and applies cooldown',()=>{
 const r=new GestureRecognizer({debounce:600,cooldown:900});
 const p=pose([1,1,1,1]);r.update([p],0,false);p[0]={x:.1,y:0};r.update([p],100,false);p[0]={x:.3,y:0};
 assert.equal(r.update([p],200,false).event,'Swipe right');
 p[0]={x:.6,y:0};assert.equal(r.update([p],300,false).event,null);
});
