// Run from the game source directory with "node flightcheck.mjs". Uses the
// actual relief, buildings, bridges and runway with rendering disabled.
import assert from 'node:assert/strict'
import {PerspectiveCamera,Quaternion,Vector3} from 'three'
import {fixture} from './fixture.mjs'
import {createFlight,runway} from './flight.js'

const d=fixture(),p={vehicle:2},impacts=[],events=[]
const jet=createFlight({d,player:p,impact:e=>impacts.push(e),toast:t=>events.push(t)})
const camera=new PerspectiveCamera(56,1.6,.035,14100)
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const close=(v,r,t=.00001)=>assert(Math.abs(v-r)<=t,'expected '+r+' ± '+t+', got '+v)
let clock=0,steps=0
function fly(seconds,keys=[],inspect=null,hz=60){
 const input=new Set(keys),dt=1/hz
 for(let i=0;i<Math.round(seconds*hz);i++){
  const prior=p.flight.distance,total=jet.step(dt,input),f=p.flight
  assert(total>=prior)
  close(total,f.distance)
  close(jet.attitude.length(),1)
  close(f.ias,p.v*3.6)
  close(f.heading,(p.a*180/Math.PI+360)%360)
  assert(p.y<=2200.00001&&p.v>=0&&p.v<278)
  assert([p.x,p.y,p.z,p.v,p.vx,p.vy,p.vz,p.pitch,p.a,p.bank,f.g,f.climb,f.agl,f.gear].every(Number.isFinite))
  clock+=dt;steps++
  inspect?.(f,dt,i)
 }
 return p.flight
}
const logs={}
function record(title,result){logs[title]=result}
function pose(cam=0,dt=1/60){
 jet.render(dt,clock,camera,{cam})
 assert(camera.matrixWorld.elements.every(Number.isFinite)&&camera.projectionMatrix.elements.every(Number.isFinite))
 close(camera.quaternion.length(),1)
 return camera.position.distanceTo(new Vector3(p.x,p.y,p.z))
}
function arrival(opt){
 const f=jet.start(opt)
 assert(jet.active&&jet.root.visible&&p.flying&&p.flight===jet.state&&p.vehicle===2)
 assert(!f.crashed&&(!f.warning||f.stall||opt?.pitch<0)&&f.distance===0&&!p.damage&&!p.boost&&!p.injecting)
 return f
}
for(const [x,z] of [[runway.x,runway.z],[runway.X,runway.Z],[-1402,3441]]){
 let {u,v}=runway.local(x,z),pt=runway.position(u,v)
 close(pt.x,x);close(pt.z,z)
}
assert(!jet.active&&!jet.root.visible&&!jet.key('KeyX'))
for(const hz of [30,60,120,144]){
 const f=arrival()
 assert(f.onGround&&f.gear===1&&f.runway==='08')
 close(f.heading,82.04,.01);close(f.agl,0,.03)
 assert(jet.key('KeyX')&&f.gearDown&&!jet.key('KeyZ'))
 assert(pose(0)>14&&pose(1)>24&&pose(2)<2.6&&pose(3)>6.3)
 let lift,brda
 fly(15,['KeyW'],(s,dt,i)=>{
  if(!s.onGround&&!lift)lift=(i+1)*dt
  if(s.ias>513&&!brda)brda=(i+1)*dt
 },hz)
 assert(lift>5&&lift<7&&brda<15)
 assert(!f.onGround&&!f.crashed&&f.agl>92&&f.gear===0)
 fly(30,['KeyW','ShiftLeft'],null,hz)
 assert(f.ias>963&&f.ias<1000&&p.injecting&&f.distance>7500)
 record(hz+' Hz',{liftoff:lift.toFixed(2),fasterThanBrdaRS:brda.toFixed(2),maxKmH:f.ias.toFixed(2)})
 if(hz===60){
  let maxX=p.x,turned=false
  fly(53,['KeyW'],s=>{maxX=Math.max(maxX,p.x);turned||=s.warning==='GRANICA MAPY'})
  assert(!f.crashed&&turned&&p.vx<0&&maxX<d.bounds[2]-400)
  record('boundary',{maxX:Math.round(maxX),returnHeading:Math.round(f.heading)})
 }
}
const air={air:true,x:180,z:300,a:0,speed:156,height:557}
for(const cam of [0,1,2,3]){
 let f=arrival(air),apex=0,inverted=false,rising=false,falling=false,peak=0
 let prior=new Quaternion()
 fly(11.25,['ArrowDown'],(s,dt,i)=>{
  pose(cam,dt)
  if(i)peak=Math.max(peak,camera.quaternion.angleTo(prior))
  prior.copy(camera.quaternion)
  apex=Math.max(apex,p.y);inverted||=Math.cos(p.bank)<-.99
  rising||=s.pitch>89;falling||=s.pitch< -89
 })
 assert(inverted&&rising&&falling&&Math.abs(p.a)<.01&&Math.abs(p.bank)<.01&&!f.crashed)
 assert(peak<.13,'camera discontinuity '+peak)
 fly(4,['ControlLeft']);assert(Math.abs(f.pitch)<.4&&Math.abs(f.bank)<.4)
 record('loop camera '+cam,{apex:Math.round(apex),peakAngularStepDeg:(peak*57.2958).toFixed(2)})
}
for(let sign of [-1,1]){
 let f=arrival(air),sum=0,prev=0
 const roll=sign<0?'ArrowLeft':'ArrowRight'
 fly(2.65,[roll],()=>{sum+=angle(p.bank-prev);prev=p.bank})
 fly(.5,[],()=>{sum+=angle(p.bank-prev);prev=p.bank})
 assert(sum*sign>Math.PI*1.94&&Math.abs(p.a)<.00001)
 fly(2,['ControlRight'])
 close(f.bank,0,.2)
 fly(1.7,[sign<0?'KeyA':'KeyD'])
 assert(p.a*sign>.45&&f.bank*sign>58)
 fly(3,['ControlLeft']);close(f.bank,0,.3)
 let prevYaw=p.a
 fly(.83,[sign<0?'KeyQ':'KeyE'])
 assert(angle(p.a-prevYaw)*sign>.142)
 assert(jet.key('KeyX')&&f.gearDown)
 fly(1.8);close(f.gear,1)
 assert(jet.key('KeyX')&&!f.gearDown)
 fly(1.8);close(f.gear,0)
}
let f=arrival({approach:true})
assert(f.approach&&f.gearDown&&jet.key('KeyB')&&!f.approach)
assert(jet.key('KeyB')&&f.approach)
fly(.1,['KeyQ']);assert(!f.approach)
for(const reverse of [false,true]){
 const opt=reverse?{air:true,...runway.position(runway.length+1230,64),a:runway.a-Math.PI-.16,height:79,speed:94}:{approach:true}
 f=arrival(opt)
 if(reverse)assert(jet.key('KeyB'))
 assert(f.approach&&f.runway===(reverse?'26':'08'))
 let station
 fly(34,['Space'],s=>{if(s.onGround)station??=-s.toRunway})
 assert(f.landings===1&&!f.crashed&&f.onGround&&station>200&&station<550)
 assert(f.landingRate<3.6&&f.landingSpeed<81&&p.v===0&&Math.abs(f.crossTrack)<1)
 record('RWY '+f.runway,{touchdown:Math.round(station),kmH:Math.round(f.landingSpeed*3.6),
  descent:f.landingRate.toFixed(2),stopped:Math.round(-f.toRunway)})
}
// Hand-fly a shallow approach, extending the wheels with X and making a
// short throttle correction. No approach director or course guidance.
f=arrival({air:true,...runway.position(-900),pitch:-.05236,height:65,speed:83})
assert(jet.key('KeyX')&&f.gearDown&&!f.approach)
fly(.117,['KeyW'])
fly(16,[],s=>assert(!s.approach))
assert(f.onGround&&f.landings===1&&!f.crashed&&f.landingRate<5)
fly(8,['Space'])
assert(p.v===0&&f.onGround)
record('manual landing',{kmH:Math.round(f.landingSpeed*3.6),descent:f.landingRate.toFixed(2),stopped:Math.round(-f.toRunway)})
arrival({...air,speed:43})
fly(.6);assert(p.flight.stall&&p.vy< -3)
fly(3.2,['ShiftRight']);assert(!p.flight.stall&&p.v>72)
f=arrival({...air,height:1730,speed:277,pitch:1.568})
let maximum=0
fly(8,['ArrowDown'],s=>{maximum=Math.max(maximum,p.y)})
assert(f.limit&&maximum<=2200&&Math.abs(p.vy)<1.8)
record('altitude limiter',{peak:Math.round(maximum),level:Math.round(p.y)})
// Fly at the south face of a surveyed tower, then clear the same roof.
for(const height of [21,50]){
 f=arrival({air:true,x:2450,z:377,a:0,speed:171,height})
 fly(.42)
 if(height===21){
  assert(f.crashed&&f.kind==='budynek'&&p.damage===1&&p.v===0&&impacts.at(-1)?.speed>165)
  const n=impacts.length;fly(.4,['KeyW']);assert(impacts.length===n)
 }else assert(!f.crashed)
}
f=arrival({air:true,...runway.position(440),speed:135,pitch:-.57,height:63})
fly(1.45,['ArrowUp'])
assert(f.crashed&&p.damage===1)
record('impacts',impacts.map(e=>e.kind))
arrival()
jet.stop()
assert(!jet.root.visible&&!jet.active&&!p.flying&&p.vehicle===2&&!p.flight&&!p.v&&!p.boost&&jet.key('KeyB')===false)
console.log('Brda Aero checks OK',steps,'frames',logs)
