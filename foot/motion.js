import {clamp,lerp} from "../util.js"
import {footWorld,offset,turnBy} from "./ground.js"
import {startJet,flyJet} from "../jetpack/control.js"
import {exitPose} from "../skydive/exit.js"
import {startDive,deploy,fold,fly,pullWarning} from "../skydive/dive.js"

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const air=m=>m==="freefall"||m==="chute"
const locked=m=>m==="enter"||m==="exit"||m==="climb"
const smoothAngle=(a,b,g)=>a+turnBy(a,b)*(1-Math.exp(-g))
function horizontal(s,x,z,r){
 const length=Math.hypot(x-s.vx,z-s.vz)
 if(length<=r){s.vx=x;s.vz=z}
 else{s.vx+=(x-s.vx)*r/length;s.vz+=(z-s.vz)*r/length}
}
export const initialState=()=>({
 x:0,y:0,z:0,a:0,vx:0,vy:0,vz:0,bank:0,pitch:0,thrust:0,boost:0,overdrive:0,hyper:0,speed:0,
 mode:"idle",age:0,suit:false,grounded:true,wet:false,overWater:false,impact:0,waterY:0,depth:0,
 progress:0,side:-1,seat:.48,dive:0,open:0,flare:0,agl:0,shield:0,
 walkDistance:0,swimDistance:0,step:0
})
export function locomotion(d,s=initialState(),event=()=>{}){
 const world=footWorld(d)
 let transition,buffer=0,grace=0,stationary=0,rebound=0,phase=0
 function mode(m){
  if(m===s.mode)return
  if(s.mode==="jetpack"){s.suit=false;s.jetLift=null;s.lockedThrust=0;s.thrust=s.boost=s.overdrive=s.hyper=s.pitch=s.bank=s.open=0}
  s.mode=m;s.age=0;s.progress=0
 }
 function reset(start){
  world.reset()
  for(const key of Object.keys(s))delete s[key]
  Object.assign(s,initialState(),start)
  buffer=grace=stationary=rebound=phase=0;transition=null
 }
 function start(start,vehicle){
  reset(start)
  if(vehicle)world.setCar(vehicle)
  const q=world.level(s.x,s.z,s.y)
  s.grounded=!q.river&&s.y<=q.floor+.42;s.agl=Math.max(0,s.y-q.top)
  if(s.grounded)s.y=q.floor
  else if(q.river&&s.y<=q.top+.02)immerse(q.river,0)
  else mode("jump")
 }
 function door(way,seat,stand,car){
  const exit=way==="exit"
  const begin=exit?seat:{x:s.x,y:s.y,z:s.z}
  const end=exit?stand:seat
  mode(way)
  const heli=!!car.helicopter,jet=car.flying&&!heli&&!car.winged,kx=car.vehicle===3&&!car.flying
  s.a=car.a;s.side=stand.side;s.seat=heli?1.09:jet?1.89:kx?1.5:car.vehicle===1?.84:.48
  s.vx=s.vz=s.vy=s.speed=s.bank=0;s.grounded=true
  transition={duration:kx?2.36:heli?1.72:jet?2.24:1.04,begin,end,stand,seat,heli,jet,kx}
  buffer=0
 }
 function eject(flight){
  reset({...exitPose(flight,world),grounded:false})
  startDive(s,flight)
  s.agl=Math.max(0,s.y-world.level(s.x,s.z,s.y).top)
  event("exitAir",s.agl)
 }
 // Switching off does not inject the ejection kick from an aircraft.
 // Preserve the full velocity from the burn, even during emergency braking.
 function jet(flight,suit){
  // The two propulsion systems can exchange places in flight. Preserve
  // momentum and the rotor interlock during a handover.
  if(s.mode==="jetpack"&&suit!==undefined&&!!s.suit!==!!suit){
   s.suit=!!suit;s.age=0;s.overdrive=s.hyper=s.lockedThrust=0
   if(!s.suit)s.pitch=clamp(s.pitch,-.46,.46)
   if(s.suit&&s.jetLift!=null)s.jetLift+=2.07
   event("ignite",s.thrust)
   return true
  }
  if(locked(s.mode)||s.mode==="ragdoll"||s.mode==="recover")return false
  if(s.mode==="jetpack"){
   mode(s.agl>3.1||s.vy>4.5||s.target?"freefall":"jump")
   s.advised=s.deploySound=false
   s.dive=s.flare=0;grace=buffer=0
   event("shutdown",s.speed)
   return true
  }
  const height=s.wet?s.waterY:s.y
  if(d.ceiling(s.x,s.z,height,.22)<height+1.93)return false
  if(s.open>.04)event("fold",s.open)
  // Begin the burn with the feet in the water. Move the hover target,
  // not the body, above the surface so the pilot rises through it.
  const depth=s.wet?Math.max(0,s.waterY-s.y):0
  startJet(s,flight,suit)
  if(depth>0&&s.jetLift!=null)s.jetLift+=depth
  s.age=s.progress=s.dive=s.depth=s.stroke=s.swimSpeed=0
  s.overWater=s.advised=false
  grace=buffer=0
  event("ignite",s.thrust)
  return true
 }
 function action(){
  if(s.mode==="jetpack")return
  if(air(s.mode)){
   if(fold(s)){
    s.age=0;s.advised=false
    if(s.open>.015)event("fold",s.open)
   }else if(deploy(s)){
    s.age=0
    if(!s.rotorWait)event("deploy",s.agl)
    else s.deploySound=true
   }
   return
  }
  if(locked(s.mode)||s.mode==="ragdoll"||s.mode==="recover")return
  buffer=.155
 }
 function fall(h){
  if(locked(s.mode)||s.mode==="recover"||s.mode==="ragdoll"||s.wet||s.shield>0)return false
  // Small nudges move the pedestrian without throwing them. Keep the
  // kick from the same mass and contact calculation as pedestrians in traffic.
  if(!h.down){
   s.vx=h.vx;s.vz=h.vz;s.shield=.31;event("nudge",h.speed)
   return true
  }
  s.hit={vx:h.vx,vy:h.vy,vz:h.vz,spin:h.spin||0,pitch:h.pitch||0}
  const k=Math.min(1,43/Math.max(.001,Math.hypot(h.vx,h.vz)))
  s.vx=h.vx*k;s.vz=h.vz*k;s.vy=Math.max(s.vy||0,clamp(h.vy+.208*h.speed,.45,8.35))
  s.grounded=false;s.rotorWait=s.dive=s.bank=s.open=s.flare=0;s.speed=Math.hypot(s.vx,s.vz)
  mode("ragdoll")
  s.shield=.28;s.tumble=h.speed
  buffer=grace=stationary=rebound=0
  event("hit",h.speed)
  return true
 }
 function setDepth(river){
  // Separate thresholds avoid switching gaits on every wave near chest depth.
  const limit=s.mode==="wade"?1.22:1.10
  const depth=river.depth??3.1
  const shallow=depth<=limit
  s.grounded=shallow;s.wet=true;s.waterY=river.y;s.agl=0;s.vy=0
  s.depth=shallow?depth:1.4
  s.y=s.waterY-s.depth
  if(shallow){s.swimSpeed=0;s.stroke=phase=0}
  mode(shallow?"wade":"swim")
 }
 function immerse(river,speed){
  setDepth(river);s.impact=speed;s.overWater=false
  const factor=Math.min(s.grounded?.82:.57,3/(Math.hypot(s.vx,s.vz)||1))
  s.vx*=factor;s.vz*=factor;s.rotorWait=s.dive=s.bank=s.open=s.flare=0
  s.hit=null;buffer=0
  event("splash",speed)
 }
 function stepTransition(dt){
  const t=transition
  const u=s.progress=Math.min(1,s.age/t.duration)
  if(s.mode==="climb"){
   const horizontal=s.vault?ease((u-.34)/.60):ease((u-.17)/.81)
   if(s.vault){
    const before=u<.64,len=before?horizontal*2:horizontal*2-1
    s.x=before?lerp(t.begin.x,s.lip.x,len):lerp(s.lip.x,t.end.x,len)
    s.z=before?lerp(t.begin.z,s.lip.z,len):lerp(s.lip.z,t.end.z,len)
    const apex=s.lip.y+.09
    s.y=u<.63?lerp(t.begin.y,apex,ease(u/.63)):lerp(apex,t.end.y,ease((u-.63)/.37))
    s.wet=s.y<s.waterY
   }else{
    s.x=lerp(t.begin.x,t.end.x,horizontal)
    s.z=lerp(t.begin.z,t.end.z,horizontal)
    s.y=lerp(t.begin.y,t.end.y,ease(u/.84))+.133*Math.sin(u*Math.PI)
    s.wet=u<.37
   }
   s.depth=s.wet?Math.max(0,s.waterY-s.y):0
  }else if(t.kx||t.heli||t.jet){
   // Larger vehicles need a step up onto the track or over a cockpit rim.
   // Drive the same trajectory in reverse so a hand meets the same handle.
   const exit=s.mode==="exit",p=exit?1-u:u
   const f=t.kx?ease((p-.327)/.476):t.heli?ease((p-.24)/.54):ease((p-.175)/.632)
   const blend=exit?1:ease(u/.17)
   for(const k of ["x","z","y"])s[k]=lerp(t.begin[k],lerp(t.stand[k],t.seat[k],f),blend)
   if(t.jet)s.y+=1.77*ease((p-.14)/.35)*(1-ease((p-.631)/.19))
   s.door=t.kx?Math.min(ease((p-.132)/.179),ease((1-p)/.189)):
    Math.min(ease((p-.035)/.182),ease((1-p)/.179))
  }else{
   const exit=s.mode==="exit"
   const f=ease((u-(exit?.19:.14))/.64)
   const start=exit?t.begin:t.stand
   const target=exit?t.stand:t.end
   const blend=exit?1:ease(u/.25)
   for(const k of ["x","z","y"])s[k]=lerp(t.begin[k],lerp(start[k],target[k],f),blend)
   const clearance=Math.sin(f*Math.PI)*.11
   s.x-=Math.sin(s.a)*clearance;s.z+=Math.cos(s.a)*clearance
   s.door=Math.min(ease(u/.26),ease((1-u)/.26))
  }
  if(u>=1){
   const done=s.mode
   Object.assign(s,{x:t.end.x,y:t.end.y,z:t.end.z,vx:0,vy:0,vz:0,speed:0,grounded:true,door:0})
   s.lip=null;s.wet=false;s.depth=0;s.vault=false
   mode("idle");transition=null
   event(done,0)
  }
 }
 // Take the nearest point of the visible rail and land well inside it.
 // The motion is split into a two-hand pull and a short drop onto the deck.
 function boardwalk(deck,x,z){
  const u=x-s.x,v=z-s.z,len=Math.hypot(u,v)
  let pick
  for(const r of deck.footRails){
   const t=clamp((s.x-r.x)*r.ax+(s.z-r.z)*r.az,0,r.len)
   const X=r.x+t*r.ax,Z=r.z+t*r.az,distance=Math.hypot(X-s.x,Z-s.z)
   if(distance<.08||distance>1.22||pick&&distance>=pick.distance)continue
   const nx=(X-s.x)/distance,nz=(Z-s.z)/distance
   if((nx*u+nz*v)/len<.46)continue
   const lip={x:X,y:lerp(r.top,r.end,t/r.len),z:Z}
   const end={x:X+nx*.65,z:Z+nz*.65}
   const q=world.level(end.x,end.z,lip.y-1.13)
   if(!q.bridge||Math.abs(q.floor-lip.y+1.11)>.18||!world.clear(end.x,q.floor,end.z))continue
   if(d.ceiling(X,Z,lip.y,1.9)<lip.y+1.77)continue
   pick={a:Math.atan2(nx,-nz),distance,lip,end:{...end,y:q.floor}}
  }
  if(!pick)return false
  s.vault=true;s.lip=pick.lip;s.a=pick.a;s.vx=s.vy=s.vz=s.speed=0
  transition={duration:1.95,begin:{x:s.x,y:s.y,z:s.z},end:pick.end}
  mode("climb");buffer=0
  return true
 }
 function climb(x,z,rise){
  const q=world.level(x,z,s.waterY)
  const pier=buffer>0&&q.bridge?.cl===8&&q.floor-s.waterY<=1.55
  if(pier&&q.bridge.footRails?.length)return boardwalk(q.bridge,x,z)
  if(q.river||q.bridge&&!pier||q.roof||q.floor-s.waterY>rise||!world.clear(x,q.floor,z))return false
  const length=Math.hypot(x-s.x,z-s.z)
  const a=Math.atan2(x-s.x,s.z-z)
  for(let f=.14;f<length-.25;f+=.17){
   const test=offset({...s,a},0,f)
   if(world.contact(test.x,q.floor+.06,test.z,.21,1.35).best)return false
  }
  const h=clamp(q.floor-s.waterY,0,2.38)
  mode("climb")
  s.lip={...offset({x,z,a},0,-.39),y:q.floor}
  s.a=a;s.vx=s.vy=s.vz=s.speed=0
  transition={duration:.77+.19*h,begin:{x:s.x,y:s.y,z:s.z},end:{x,y:q.floor,z}}
  buffer=0
  return true
 }
 function swim(dt,input,q,magnitude,hx,hz){
  const r=q.river
  if(!r){
   s.y=q.floor;s.wet=false;s.depth=0;s.grounded=true;mode("idle")
   return
  }
  const wading=s.mode==="wade"
  const sub=clamp(s.depth/1.23,0,1)
  const speed=wading?(input.sprint?3.48-1.95*sub:1.84-.91*sub):input.sprint?2.97:1.62
  const stroke=wading?1:.934+.111*Math.sin(phase*Math.PI*2)
  const drift=wading?.14*sub*sub:1
  horizontal(s,hx*speed*stroke+r.vx*drift,hz*speed*stroke+r.vz*drift,dt*(wading?9.5:4.32))
  if(magnitude>.05)s.a=smoothAngle(s.a,Math.atan2(hx,-hz),dt*6.37)
  const oldX=s.x,oldZ=s.z
  const cur=world.move(s,s.vx*dt,s.vz*dt)
  if(!cur.river&&wading&&!cur.bridge&&!cur.roof&&cur.floor-s.y<.56&&world.clear(s.x,cur.floor,s.z)){
   s.wet=false;s.y=cur.floor;s.grounded=true;s.depth=0;grace=.1;buffer=0
   mode(s.speed<.085?"idle":s.speed>2.55?"run":"walk")
   event("step",s.speed);return
  }
  if(!cur.river||buffer>0){
   const force=buffer>0
   s.x=oldX;s.z=oldZ
   const heading=magnitude>.05?Math.atan2(hx,-hz):s.a
   if(magnitude>.05||force){
    for(const delta of force?[0,-.31,.31,-.64,.64]:[0]){
     for(let len=.46;len<(force?2.18:1.13);len+=.23){
      const site=offset({x:s.x,z:s.z,a:heading+delta},0,len)
      if(climb(site.x,site.z,force?2.55:1.47))return
     }
    }
   }
   if(!cur.river){s.vx=s.vz=0}
   if(force){
    buffer=0
    if(wading&&s.depth<.74){
     s.vy=4.61-1.33*s.depth;s.depth=0;s.wet=s.grounded=false;grace=0
     mode("jump");event("stroke",s.speed);return
    }
    event("bank",0)
   }
  }
  setDepth(cur.river||r)
  if(s.grounded){
   const distance=Math.hypot(s.x-oldX,s.z-oldZ)
   s.walkDistance+=distance
   s.step+=distance/(.829-.23*sub)
   if(s.step>=1){s.step%=1;event("wade",s.speed)}
   return
  }
  const speedInWater=Math.hypot(s.vx-r.vx,s.vz-r.vz)
  s.swimDistance+=speedInWater*dt
  phase+=dt*(.31+speedInWater*.32)
  if(phase>=1){phase-=1;if(speedInWater>.41)event("stroke",speedInWater)}
  s.stroke=phase;s.swimSpeed=speedInWater
 }
 function ragdoll(dt,q){
  s.a+=(s.hit?.spin||0)*dt*Math.exp(-s.age*2.35)
  const scale=s.grounded?Math.max(0,1-(4.33+.94*s.speed)*dt/(s.speed||1)):Math.exp(-dt*.242)
  s.vx*=scale;s.vz*=scale
  const site=world.move(s,s.vx*dt,s.vz*dt,.25)
  s.grounded=false
  s.vy-=dt*12.7;s.y+=s.vy*dt
  if(site.river&&s.y<=site.top){immerse(site.river,Math.max(3,-s.vy));return}
  if(s.y<=site.floor){
   s.y=site.floor
   if(s.vy< -3.1&&rebound<2){
    event("tumble",-s.vy)
    s.vy=-s.vy*.233;s.vx*=.78;s.vz*=.78;rebound++
   }else{s.vy=0;s.grounded=true}
  }
  s.agl=Math.max(0,s.y-site.top)
  if(s.grounded&&Math.hypot(s.vx,s.vz)<.38)stationary+=dt
  else stationary=0
  if(s.grounded&&((stationary>.58&&s.age>1.16)||s.age>4.33)){
   mode("recover")
   s.vx=s.vy=s.vz=s.speed=0
  }
 }
 function land(site,speed,wasFlight){
  s.y=site.floor;s.vy=0;s.grounded=true;s.agl=0
  const hard=speed>10.9||wasFlight&&s.speed>21
  if(hard){
   s.shield=0
   fall({down:true,speed:clamp(speed,6,20),vx:s.vx*.48,vy:-2.2,vz:s.vz*.48,spin:.98,pitch:.8})
  }else if(speed>2.66||wasFlight){
   if(wasFlight){s.vx*=.26;s.vz*=.26}
   mode("land");s.landing=speed
   event("land",speed)
  }else if(s.mode==="jump")mode("idle")
  s.rotorWait=s.dive=s.open=s.flare=s.bank=0
 }
 function tick(dt,input){
  s.age+=dt;s.shield=Math.max(0,s.shield-dt)
  if(locked(s.mode)){stepTransition(dt);return}
  if(s.mode==="recover"){
   s.progress=Math.min(1,s.age/1.26)
   if(s.progress>=1){mode("idle");s.hit=null;s.shield=1.32;event("recovered",0)}
   return
  }
  const q=world.level(s.x,s.z,s.y)
  s.surface=q.kind;s.bridge=q.bridge;s.roof=q.roof;s.runway=q.runway
  if(s.mode==="ragdoll"){ragdoll(dt,q);return}
  const inputLength=Math.hypot(input.turn,input.up-input.down)
  const n=Math.max(inputLength,1),sn=Math.sin(input.yaw),cs=Math.cos(input.yaw)
  const hx=(sn*(input.up-input.down)+cs*input.turn)/n,hz=(-cs*(input.up-input.down)+sn*input.turn)/n
  if(s.wet){swim(dt,input,q,inputLength,hx,hz);return}
  const canopy=air(s.mode),powered=s.mode==="jetpack"
  if(powered)flyJet(s,input,dt,Math.max(0,s.y-q.top))
  else if(canopy){
   fly(s,input,dt,Math.max(0,s.y-q.top))
   if(s.deploySound&&s.open>0){s.deploySound=false;event("deploy",s.agl)}
   if(!s.advised&&pullWarning(s)){s.advised=true;event("altimeter",s.agl)}
  }
  else{
   const speed=input.sprint?6.78:1.91
   if(inputLength>.05)s.a=smoothAngle(s.a,Math.atan2(hx,-hz),dt*(s.grounded?16:6))
   if(s.grounded)grace=.103
   else grace=Math.max(0,grace-dt)
   if(buffer>0&&grace>0&&(s.mode!=="land"||s.age>.12)){
    buffer=grace=0;s.grounded=false;s.vy=5.39
    mode("jump");event("jump",s.speed)
   }
   const acceleration=s.grounded?(inputLength?16.8:23.7):inputLength?5.8:1.12
   horizontal(s,hx*speed,hz*speed,dt*acceleration)
   if(s.grounded){
    if(s.mode==="land")s.progress=Math.min(1,s.age/.255)
   }else s.vy-=dt*11.83
  }
  const fromX=s.x,fromZ=s.z
  const site=world.move(s,s.vx*dt,s.vz*dt)
  // Do not blend to a running foot plant when a jump clears a bridge rail.
  s.overWater=!!site.river&&s.mode==="jump"
  if(site.river&&s.y<=site.top+.015&&s.vy<=0){immerse(site.river,Math.max(1.63,-s.vy));return}
  if(s.grounded&&(site.river||s.y>site.floor+.42)){s.grounded=false;mode("jump")}
  if(!s.grounded){
   const ceiling=s.vy>0||powered&&s.agl<30?d.ceiling(s.x,s.z,s.y):Infinity
   s.y+=dt*s.vy
   if(ceiling>s.y&&ceiling<s.y+1.78){s.y=ceiling-1.78;s.vy=Math.min(0,s.vy);s.jetLift=null}
   if(powered&&!input.descend&&s.vy>-.13&&!site.river&&s.y<=site.top&&s.y>=site.floor-.13){
    // Crossing a parapet by a few centimetres must not cut both engines.
    s.y=site.top+.027
   }
   if(s.y<=site.top&&s.vy<=0){
    if(site.river)immerse(site.river,Math.max(1.6,-s.vy))
    else land(site,-s.vy,canopy||powered)
   }
  }else{
   s.y=site.floor
   const length=Math.hypot(s.x-fromX,s.z-fromZ)
   if(s.mode!=="land"||s.progress>=1){
    const velocity=length/(dt||1)
    mode(velocity<.09?"idle":velocity>2.55?"run":"walk")
   }
   s.walkDistance+=length
   s.step+=length/(s.mode==="run"?1.57:.767)
   if(s.step>=1){s.step%=1;event("step",s.speed)}
  }
  s.agl=Math.max(0,s.y-site.top)
  // A step off a high roof can become a skydive too. Keep handrail
  // jumps to the river in the swimming animation at ordinary heights.
  if(s.mode==="jump"&&s.agl>10.5&&s.vy<=0){
   mode("freefall");s.rotorWait=0;s.advised=s.deploySound=false
   s.dive=s.open=s.bank=s.flare=0
  }
 }
 function step(dt,control={}){
  const input={yaw:s.a,turn:0,up:0,down:0,sprint:false,...control}
  const n=Math.max(1,Math.ceil(dt*Math.max(75,Math.hypot(s.vx,s.vz)*5.5)))
  for(let i=0;i<n;i++){
   tick(dt/n,input)
   buffer=Math.max(0,buffer-dt/n)
   s.speed=Math.hypot(s.vx,s.vz)
   if(s.attached)break
  }
 }
 return {s,world,reset,start,eject,door,step,action,jet,fall}
}

