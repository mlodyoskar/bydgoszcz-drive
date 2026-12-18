import {flySuit} from "../sokol-flight.js"

// Velocity controller only. The pedestrian solver owns integration, terrain
// and collisions, including the consequences of starting a burn too late.
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const approach=(source,target,rate,dt)=>target+(source-target)*Math.exp(-rate*dt)
const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t))
const level=v=>clamp(+v||0,0,1)
export const jetCeiling=2000

// Toggling the pack must not bypass the helicopter's rotor interlock.
// Hold only the current local reference, never a vehicle in a network packet.
const rotors=new WeakMap()
function clearance(s,guard){
 const f=guard.flight
 if(!f){
  // Headless replays may have only the remaining clearance countdown.
  return Math.min(guard.left,Math.max(guard.wait,1.08+Math.max(0,s.vy)*.055))
 }
 const dx=s.x-f.x,dz=s.z-f.z
 if(dx*dx+dz*dz>10.2*10.2||s.y-f.y>3.7)return 0
 const roll=Math.abs(f.bank||0)+.063*Math.abs(f.flight?.cyclicX||0)
 const pitch=Math.abs(f.pitch||0)+.071*Math.abs(f.flight?.cyclicZ||0)
 const tilt=Math.min(Math.PI*.5,Math.hypot(pitch,roll))
 const disk=f.y+1.926*Math.cos(tilt)-5.22*Math.sin(tilt)
 const gap=8.17-(disk-s.y)
 if(gap<=0)return 0
 // Same relative acceleration and bridle extension time as rotorDelay.
 const relative=clamp(f.vy||0,-4,12)-s.vy
 const wait=(Math.sqrt(relative*relative+21.4*gap)-relative)/10.7-.33
 return clamp(wait,0,Math.min(guard.left,2.1))
}

export function startJet(s,flight,suit=false){
 s.suit=!!suit
 const launch=s.wet||s.grounded||((s.agl??Infinity)<1.36&&(s.vy||0)>-2.1)
 s.mode='jetpack'
 s.bank=clamp(s.bank||0,-.62,.62)
 s.pitch=s.boost=s.overdrive=s.hyper=s.lockedThrust=0
 s.thrust=launch?.72:.51
 s.open=level(s.open)
 s.vx=s.vx||0;s.vz=s.vz||0;s.vy=s.vy||0
 s.speed=Math.hypot(s.vx,s.vz)
 s.a=s.a||0
 // Capture a short take-off once, never auto-climb to match a descending
 // roofline. Releasing the controls in flight holds the current altitude.
 s.jetLift=launch?(s.y||0)+(s.suit?3.62:1.55)-clamp(s.agl||0,0,1.35):null
 if(launch)s.vy=Math.max(2.4,s.vy)
 s.grounded=s.wet=false
 s.flare=0
 rotors.delete(s)
 const active=flight?.helicopter&&!flight.flight?.onGround
 if(!launch&&(active||flight===undefined&&s.rotorWait>0)){
  const guard={flight:active?flight:null,left:active?13.05:3.05,wait:s.rotorWait||0}
  s.rotorWait=clearance(s,guard)
  if(active||s.rotorWait>0)rotors.set(s,guard)
 }else s.rotorWait=0
 s.deploySound=false
 return s
}

export function flyJet(s,input={},dt,agl=s.agl){
 if(s.mode!=='jetpack'||!(dt>0)||!Number.isFinite(dt))return
 if(s.suit){
  flySuit(s,input,dt,agl,jetCeiling)
  updateGuard(s,dt)
  return
 }
 const height=Number.isFinite(agl)?Math.max(0,agl):100
 const turn=clamp(+input.turn||0,-1,1)
 const drive=level(input.up)-level(input.down)
 const climb=level(input.ascend)-level(input.descend)
 const accelerate=level(input.boost)*(drive||climb?1:0)
 const ground=ease((height-.47)/9.6)
 const landing=climb<0?ground:1
 const n=Math.ceil(dt*120),h=dt/n
 if(climb)s.jetLift=null
 for(let i=0;i<n;i++){
  // Differential vectoring controls yaw even at zero airspeed.
  s.open=Math.max(0,s.open-3*h)
  s.boost=approach(s.boost,accelerate,accelerate?4.7:7.8,h)
  const speed=Math.hypot(s.vx,s.vz)
  const load=clamp(speed/27,0,1)
  s.bank=approach(s.bank,turn*(.33+.29*load),8.8,h)
  const yaw=s.bank*(2.08-.71*load)/(.33+.29*load)
  const heading=s.a+yaw*h*.5,sn=Math.sin(heading),cs=Math.cos(heading)
  s.a+=yaw*h
  const forward=s.vx*sn-s.vz*cs
  const cruise=drive*(drive>0?17+18*s.boost:8+6*s.boost)*(.19+.81*landing)
  const targetX=sn*cruise,targetZ=-cs*cruise
  const dx=targetX-s.vx,dz=targetZ-s.vz
  const error=Math.hypot(dx,dz)
  const braking=!drive||forward*drive<0
  // A change from the high-speed suit to a pack opens the air brakes.
  // Normal pack flight below 35 m/s is unaffected by this drag.
  const drag=Math.max(0,speed-35)*2.14
  const force=(braking?24:14)+s.boost*10+load*Math.abs(turn)*20+(1-landing)*16+drag
  const gain=Math.min(1-Math.exp(-(braking?5.3:3.85)*h),force*h/Math.max(.00001,error))
  s.vx+=dx*gain;s.vz+=dz*gain
  const trim=clamp((cruise-forward)*.018,-.255,.227)
  const lean=clamp(cruise*.0144+trim,-.46,.46)
  s.pitch=approach(s.pitch,lean,6.16,h)

  // A finite stopping distance matters during a head-down dive. The
  // emergency burn recovers from -85 m/s in about 2 s given enough air.
  let vertical=climb>0?climb*(7+7*s.boost):climb*(1.12+ground*(4.58+3.1*s.boost))
  if(s.jetLift!=null){
   const remaining=s.jetLift-(s.y||0)
   if(remaining<.024)s.jetLift=null
   else vertical=Math.min(3.43,remaining*3.14)
  }
  // Fade the climb before the service ceiling. After crossing lower
  // terrain, settle back towards the envelope without resetting position.
  vertical=Math.min(vertical,clamp((jetCeiling-height)*1.24,-7,14))
  const old=s.vy
  const up=Math.min(54,17+11*s.boost+Math.max(0,-old-4)*4.5)
  const down=13.8+4.4*s.boost
  const response=vertical>old?7.56:5.72
  const acceleration=clamp((vertical-old)*(1-Math.exp(-response*h))/h,-down,up)
  s.vy+=acceleration*h
  const power=.48+Math.max(0,acceleration)*.014+Math.min(0,acceleration)*.019+
   vertical*.023+Math.min(1,error*.09)*.086+Math.abs(s.bank)*.091+load*.1+s.boost*.115
  s.thrust=approach(s.thrust,clamp(power,.14,1),12.8,h)
 }
 if(!drive&&s.vx*s.vx+s.vz*s.vz<1e-6)s.vx=s.vz=0
 if(!climb&&s.jetLift==null&&Math.abs(s.vy)<.001)s.vy=0
 s.speed=Math.hypot(s.vx,s.vz)
 updateGuard(s,dt)
}
function updateGuard(s,dt){
 const guard=rotors.get(s)
 if(guard){
  guard.left=Math.max(0,guard.left-dt)
  s.rotorWait=clearance(s,guard)
  if(!guard.left||!guard.flight&&!s.rotorWait)rotors.delete(s)
 }
}
