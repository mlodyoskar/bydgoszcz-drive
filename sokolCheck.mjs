import assert from "node:assert/strict"
import {startJet,flyJet,jetCeiling} from "./jetpack/control.js"
import {shiftTap,selectedBurn,cancelBurn,suitTurn} from "./sokol-keys.js"
import {steering} from "./foot/steering.js"
import {suitCruise,suitBoost,suitOverdrive,suitHyper} from "./sokol-flight.js"
import {encodePose,readPose,poseOK,stamp,WIDTH} from "./net/wire.js"

function begin(suit=true,y=0,vy=0){
 return startJet({x:0,z:0,y,agl:y,a:0,vx:0,vz:0,vy,age:0,grounded:y===0},null,suit)
}
function run(hz){
 const dt=1/hz
 function go(s,time,input={}){
  for(let n=0;n<Math.round(time*hz);n++){
   const {x,y,z,age}=s
   flyJet(s,input,dt,Math.max(0,y))
   assert(s.x===x&&s.y===y&&s.z===z&&s.age===age)
   s.x+=dt*s.vx;s.z+=dt*s.vz;s.y+=dt*s.vy;s.age+=dt;s.agl=Math.max(0,s.y)
   for(const k of ["x","y","z","a","pitch","bank","thrust","boost","overdrive","hyper","speed"])assert(Number.isFinite(s[k]))
  }
  return s
 }
 const speed=(pilot,goal)=>assert(Math.abs(pilot.speed-goal)<.036,`${pilot.speed} expected ${goal} at ${hz} Hz`)
 const cycle=(s)=>{
  const raw=encodePose({onFoot:true,person:s,x:s.x,y:s.y,z:s.z,a:s.a,vx:s.vx,vy:s.vy,vz:s.vz,v:s.speed,air:true,vehicle:0},1,2,false)
  assert(poseOK(raw));assert.equal(raw.byteLength,WIDTH)
  const q=readPose(stamp(raw,2,900))
  assert.equal(q.suit,s.suit);assert.equal(q.mode,"jetpack")
  assert(Math.abs(q.pitch-s.pitch)<.0002)
  assert(Math.abs(q.speed-s.speed)<.018)
  assert(Math.abs(q.boost-s.boost)<.005)
  assert(Math.abs(q.overdrive-s.overdrive)<.004);assert(Math.abs(q.hyper-s.hyper)<.004)
 }
 for(const boost of [0,1]){
  const keys={up:1,boost}
  const a=go(begin(false),6,keys),b=go(begin(),6,keys)
  speed(a,boost?35:17);speed(b,boost?suitBoost:suitCruise)
  assert(Math.abs(b.speed/a.speed-2.5)<.004)
  assert(Math.abs(b.pitch-Math.PI/2)<.018)
  assert(b.y>3&&b.y<5&&b.z<a.z)
  cycle(a);cycle(b)
  go(b,5);assert(b.speed<.001&&b.vy===0&&Math.abs(b.pitch)<.001)
 }
 const stage2={up:1,overdrive:1}
 const fast=go(begin(true,98),4,stage2)
 speed(fast,suitOverdrive)
 assert.equal(suitOverdrive,2*suitBoost)
 assert(Math.abs(fast.pitch-Math.PI/2)<.018&&fast.overdrive>.999&&-fast.z>462)
 cycle(fast)
 go(fast,.13,{up:1,boost:1})
 assert(fast.speed<suitOverdrive&&fast.overdrive<.49&&fast.overdrive>.18)
 cycle(fast)
 go(fast,2.4,{up:1,boost:1});speed(fast,suitBoost)
 assert.equal(fast.overdrive,0)
 const ground=go(begin(),6,stage2)
 speed(ground,suitOverdrive)
 go(ground,5)
 assert(ground.speed<.001&&ground.overdrive===0&&Math.abs(ground.pitch)<.001)
 const turn=go(begin(true,110),5,{...stage2,turn:-1})
 assert(turn.bank<-1&&turn.speed>160&&turn.speed<=suitOverdrive)
 const brake=go(turn,3,{down:1,overdrive:1})
 assert(brake.speed<11&&brake.overdrive===0)
 const normal=go(begin(false,100),4,{up:1,boost:1,overdrive:1})
 speed(normal,35);assert(normal.overdrive===0)
 const full={up:1,overdrive:1,hyper:1}
 const hyper=go(begin(true,104),5,full)
 assert.equal(suitHyper*3.6,999)
 speed(hyper,suitHyper);cycle(hyper)
 assert(hyper.hyper>.999&&hyper.overdrive>.999&&-hyper.z>895)
 go(hyper,3,stage2);speed(hyper,suitOverdrive)
 assert.equal(hyper.hyper,0)
 const pack=go(begin(false,100),4,full)
 speed(pack,17);assert.equal(pack.hyper,0)
 for(const thrust of [stage2,full]){
   const turn=go(begin(true,95),5,thrust),view=steering()
   let heading=0
   const response=k=>{
    go(turn,1/hz,{...thrust,turn:k})
    heading=view.follow(heading,turn,1/hz,true)
    return [turn.a,Math.atan2(turn.vx,-turn.vz),heading]
   }
   for(let i=1;i<hz;i++)response(1)
   const prev=response(1)
   assert(prev[0]>1.78&&prev[1]>1.76)
   let now=response(-1)
   assert(now[0]<prev[0]&&now[1]<prev[1],"reversal must start in one simulation frame")
   for(let i=0;i<Math.ceil(.11*hz);i++)now=response(-1)
   assert(now[2]<prev[2],"camera must respond during the reversal")
   assert(turn.speed>(thrust.hyper?274:172))
 }
 const r=go(begin(true,90),2.1,{up:1,turn:1,boost:1})
 const l=go(begin(true,90),2.1,{up:1,turn:-1,boost:1})
 assert(r.bank>0&&l.bank<0&&Math.abs(r.a+l.a)<.00001)
 assert(Math.abs(r.x+l.x)<.001&&Math.abs(r.z-l.z)<.001)
 const down=go(begin(true,100),4.6,{descend:1,up:1,boost:1})
 assert(down.vy<0&&down.pitch>1.45)
 const takeoff=go(begin(),4,{up:1,ascend:1,boost:1})
 assert(takeoff.vy>34.98&&takeoff.pitch<1.34)
 const high=go(begin(true,jetCeiling-67),14,{ascend:1,boost:1})
 assert(Math.abs(jetCeiling-high.y)<.043)
 const fall=go(begin(true,160,-83),3)
 assert(fall.vy>-.01&&fall.y<144&&fall.y>70)
 const short=go(begin(true,11,-83),.54)
 assert(short.y<0&&short.vy< -28,"no instantaneous rescue from a late dive")
}
const keys=new Set()
const press=(ms,code="ShiftLeft")=>{
 shiftTap(keys,ms);keys.add(code)
 shiftTap(keys,ms+4);keys.delete(code)
 return selectedBurn(keys)
}
assert.equal(press(10),0);assert.equal(press(156),2)
assert.equal(press(311,"ShiftRight"),3)
assert.equal(press(435),0);assert.equal(press(1234),0)
assert.equal(press(1398),2);keys.clear()
assert.equal(press(1432),0)
assert.equal(press(1560),2);cancelBurn(keys);assert.equal(selectedBurn(keys),0)
keys.add("KeyD");keys.add("KeyA")
assert.equal(suitTurn(keys,1,1,1),-1)
keys.delete("KeyD");keys.add("ArrowRight")
assert.equal(suitTurn(keys,1,1,-1),1)
assert.equal(suitTurn(keys,0,1,-1),1)
assert.equal(suitTurn(keys,0,0,-.653),-.653)
for(const hz of [24,30,40,50,60,90,120,165])run(hz)
console.log("Sokół · 8 simulation rates, horizontal trim, turns, descent, braking, ceiling, late burn, Shift x2/x3, 630/999 km/h, reversal response, staged braking and 80-byte poses")
