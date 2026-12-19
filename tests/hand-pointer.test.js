import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HandPointer, measuredRange, normalizePoint } from '../src/hand-pointer.js';
function hand(x=.5,y=.5,pinch=.3){const p=Array.from({length:21},()=>({x,y}));p[5]={x:x-.1,y};p[17]={x:x+.1,y};p[8]={x,y};p[4]={x:x+.2*pinch,y};return p}
test('calibrated mapping mirrors and clamps within bounds',()=>{
 const range={minX:.2,maxX:.8,minY:.2,maxY:.8};
 assert.deepEqual(normalizePoint({x:.8,y:.2},range,true),{x:0,y:0});
 assert.deepEqual(normalizePoint({x:.2,y:.8},range,false),{x:0,y:1});
});
test('pinch must be held, uses hysteresis, and releases once',()=>{
 const p=new HandPointer();assert.equal(p.update(hand(),0).down,false);
 assert.equal(p.update(hand(),119).down,false);assert.equal(p.update(hand(),120).down,true);
 assert.equal(p.update(hand(.5,.5,.6),200).pressed,true);
 const released=p.update(hand(.5,.5,.8),250);assert.equal(released.up,true);assert.equal(released.pressed,false);
 assert.equal(p.update(hand(.5,.5,.8),300).up,false);
});
test('tracking loss cancels rather than activates a press',()=>{
 const p=new HandPointer();p.update(hand(),0);p.update(hand(),150);
 assert.deepEqual(p.update(null,200),{visible:false,cancel:true});
 assert.deepEqual(p.update(null,250),{visible:false,cancel:false});
});
test('calibration rejects insufficient movement and accepts a usable range',()=>{
 assert.equal(measuredRange(Array.from({length:25},()=>({x:.5,y:.5}))),null);
 const points=Array.from({length:40},(_,i)=>({x:.2+(i/39)*.6,y:.15+(i/39)*.7}));
 const range=measuredRange(points);assert.ok(range.maxX-range.minX>.4);assert.ok(range.maxY-range.minY>.5);
});
