import assert from "node:assert/strict"
import {inputState,stick,supported,A,B,X,Y,RT,LT,DOWN,LEFT,RIGHT} from "./standard.js"
import {automaticResolution,renderScale} from "../resolution.js"
function device(index=1,id="Xbox Wireless Controller"){
 return {index,id,mapping:"standard",connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))}
}
function hold(q,b,value=1){
 q.buttons[b]={value,pressed:value>.5}
}
const s=inputState(),q=device(),other=device(2)
assert(supported(q))
assert(!supported({mapping:"xr-standard",axes:q.axes,buttons:q.buttons,id:"Joystick"}))
assert(supported({...q,mapping:"",id:"045e-0b13"}))
assert(!supported({...q,connected:false}))
assert(!supported({...q,axes:[0,0]}))
const step=(focus=true)=>s.update([null,q,null],focus)
assert.equal(s.update([]),"none")
assert.equal(step(),"connected")
for(const n of [.01,.035,.092]){
 q.axes=[n,-n,-n,n];hold(q,LT,n/3)
 assert.equal(step(),"held")
 assert.deepEqual(s.signals,{mask:0,x:0,y:0,u:0,v:0,lt:0,rt:0})
}
q.axes=[0,0,0,0];hold(q,RT,.5)
assert.equal(step(),"active");assert(Math.abs(s.signals.rt-.49)<.001)
for(let i=0,last=0;i<=100;i++){
 const n=i/100,f=stick(n,0)*n
 assert(f>=last&&f<=1);last=f
 const len=Math.SQRT2*n*stick(n,-n)
 assert(len<=1.00001&&len>=0)
}
hold(q,RT,0)
for(const b of [A,B,X,Y]){
 hold(q,b)
 assert.equal(step(),"active");assert(s.tap(b));assert(s.held(b))
 for(let i=0;i<60;i++){step();assert(!s.tap(b));assert(s.held(b))}
 hold(q,b,0);step();assert(!s.tap(b));assert(!s.held(b))
}
q.axes[0]=-.99;step();assert.equal(s.cross(0),LEFT)
assert.equal(s.cross(170),0)
assert.equal(s.cross(360),LEFT)
assert.equal(s.cross(419),0)
hold(q,DOWN);step();assert.equal(s.cross(450),DOWN)
s.release()
assert.equal(step(),"neutral");assert(!s.armed)
assert(!s.signals.x&&!s.pressed)
hold(q,DOWN,0);q.axes[0]=0;step();assert(s.armed)
hold(q,A);step(false);assert(!s.armed)
assert.equal(step(),"neutral");assert(!s.held(A));assert(!s.tap(A))
hold(q,A,0);step();hold(q,A);assert.equal(step(),"active")
assert(s.tap(A))
assert.equal(s.update([]),"lost");assert(!s.held(A));assert(!s.connected)
assert.equal(s.update([]),"none")
hold(q,A,0)
step()
hold(other,RIGHT)
s.update([null,q,other])
assert.equal(s.index,other.index);assert(s.tap(RIGHT))
assert.equal(s.cross(900),RIGHT)
const res=automaticResolution()
for(const scale of [1,1.42]){
 res.reset(scale)
 const tick=(fps,seconds,active=true)=>{for(let i=0;i<fps*seconds;i++)res.step(1000/fps,active)}
 tick(15,9,false);assert.equal(res.scale,scale)
 tick(27,2);tick(60,6);assert.equal(res.scale,scale)
 tick(24,7);assert(res.scale<scale);assert(res.scale>=.78)
 tick(60,42)
 assert.equal(res.scale,scale)
 tick(20,120);assert.equal(res.scale,.78)
 tick(60,60);assert.equal(res.scale,scale)
}
for(const [w,h,dpr] of [[1440,900,2],[1600,1024,1],[390,844,3],[4096,2160,2],[5120,2880,1.5]]){
 for(let i=0;i<4;i++){
  const scale=renderScale(i,w,h,dpr)
  assert(scale<=2&&scale>0)
  assert(scale*scale*w*h<=[2950001,1250001,4110001,6900001][i])
  if(i<3)assert(scale<=dpr)
 }
}
console.log("Pad input, radial sticks, analog triggers, repeats, blur, device handover, adaptive resolution and recovery passed.")

