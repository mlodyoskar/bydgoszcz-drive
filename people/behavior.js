import {watchTraffic} from "./awareness.js"
import {spaceToRise} from "./chassis.js"
import {carrying} from "./handheld.js"
import {clamp,damp,rng} from "../util.js"
import {advanceBody,recover,skeleton,stride} from "./body.js"
import {obstructed,walkHeight,green} from "./routes.js"

function turn(w,heading,dt,rate){
 const angle=heading-w.a
 const shift=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*10.4))
 w.a+=clamp(shift,-rate*dt,rate*dt)
}
const sq=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
export function actor(i,appearance,site){
 const r=rng(appearance+713),size=.917+r()*.151,build=.867+r()*.264
 return {i,appearance,size,build,style:carrying(appearance),item:0,lost:false,kg:(53+26*r()+23*(build-.85))*size*size,
  walker:true,halfLength:.23,halfWidth:.235,life:0,phase:r(),bias:(r()-.5)*.49,
  tempo:1.04+r()*.53,look:0,brace:0,avoid:0,flee:0,goal:0,
  wait:r()<.096?1.77+r()*3:0,check:0,speed:.57,vx:0,vz:0,cool:0,hold:0,
  pause:7+r()*23,down:null,stumble:0,joints:skeleton(),...site}
}

// Resolve the walking capsule against parked cars and very slow bumpers.
// A contact with a faster vehicle was already swept by the impact solver.
// Each footprint uses the chassis heading, including in reverse and in a skid.
export function makeFootprints(traffic,out){
 let count=0
 for(const c of traffic){
  if(c.flying||c.vx*c.vx+c.vz*c.vz>3.7**2)continue
  const p=out[count]??={}
  count++
  p.x=c.x;p.y=c.y;p.z=c.z
  p.ux=c.ux??Math.sin(c.a);p.uz=c.uz??-Math.cos(c.a)
  const skin=c.vx*c.vx+c.vz*c.vz>.033?.132:.217
  p.width=(c.halfWidth??(c.vehicle===3?1.196:.949))+skin
  p.length=(c.halfLength??(c.vehicle===3?2.36:2.225))+skin
  p.speed=c.vx*p.ux+c.vz*p.uz
  p.bound=p.length+p.width
 }
 out.length=count
}
function place(w,x,z,{d,footprints},dt){
 // A glancing touch on the bucket can be too weak to knock somebody
 // over. Keep the stumbling pedestrian outside the following tracks.
 const c=w.stumble>0?w.by||w.hitter?.last:null
 if(c&&!c.paused&&!c.flying&&Math.abs(w.y-c.y)<1.9&&c.vx*c.vx+c.vz*c.vz>3.7**2){
  const ux=c.ux??Math.sin(c.a),uz=c.uz??-Math.cos(c.a)
  const dx=x-c.x,dz=z-c.z,u=dx*ux+dz*uz,v=dz*ux-dx*uz
  const length=(c.halfLength??(c.vehicle===3?2.36:2.225))+.19*w.size
  const width=(c.halfWidth??(c.vehicle===3?1.196:.949))+.218*w.size
  if(Math.abs(u)<length&&Math.abs(v)<width){
   const edge=width-Math.abs(v),nose=length-Math.abs(u)
   if(nose<edge){
    const shift=u>0?nose:-nose
    x+=ux*shift;z+=uz*shift
   }
   const push=(v>=0?1:-1)*Math.min(edge,nose<edge?dt*2.52:edge)
   x-=uz*push;z+=ux*push
  }
 }
 for(const box of footprints){
  const u=x-box.x,v=z-box.z
  if(Math.abs(u)>box.bound||Math.abs(v)>box.bound||Math.abs(w.y-box.y)>1.85)continue
  const along=u*box.ux+v*box.uz,side=v*box.ux-u*box.uz
  const forward=box.length-Math.abs(along),across=box.width-Math.abs(side)
  if(forward<=0||across<=0)continue
  const dir=side===0?(w.bias>0?1:-1):Math.sign(side)
  if(forward<across){
   const push=along>0?forward:-forward
   // Someone caught in front of a crawling car takes a step sideways.
   const slide=dir*dt*(box.speed*along>0?1.88:.84)
   x+=box.ux*push-box.uz*slide;z+=box.uz*push+box.ux*slide
  }else{
   x-=box.uz*dir*across;z+=box.ux*dir*across
  }
  w.brace=Math.max(w.brace,.28)
 }
 if(x===w.x&&z===w.z)return true
 if(obstructed(d,x,z))return false
 w.x=x;w.z=z
 return true
}
function assess(w,env){
 const {walkers,time,nav,random}=env
 const l=w.leg
 w.goal=w.tempo;w.avoid=w.bias;w.flee=0;w.turnHead=0;w.alert=0
 if(!l){
  w.goal=0
  watchTraffic(w,env)
  w.check=.119
  return
 }
 // Look both ways. A person already in the crossing continues to the other side.
 if(l.mark&&!w.crossed&&w.pace<.78){
  if(!green(l.mark,time,w.tempo))w.goal=0
  w.turnHead=Math.sin(time*2.9)
 }
 const fx=l.ux,fz=l.uz,active=l.mark&&w.pace>.78&&w.pace<l.length-.65
 for(const o of walkers){
  if(!o||o===w||Math.abs(w.y-o.y)>1.5||sq(o,w)>6.25)continue
  const dx=o.x-w.x,dz=o.z-w.z,u=dx*fx+dz*fz,v=dz*fx-dx*fz
  const shade=w.item===2&&o.item===2
  if(u<-.04||u>2.31||Math.abs(v)>(shade?1.18:.83))continue
  if(u<(shade?2.23:1.6)){
   const margin=shade?.684:.44
   w.avoid+=v>0?-margin:margin
   if(u<(shade?1.19:.77)&&Math.abs(v)<(shade?.91:.47)&&w.i>o.i)w.goal*=.33
  }
  if(o.down&&u<1.21)w.alert=.33
 }
 const left=l.ux*(w.z-l.z)-l.uz*(w.x-l.x)
 const blocked=watchTraffic(w,env)
 if(!blocked)w.blockedAt=null
 else if(!active){
  w.blockedAt??=w.life
  if(w.life-w.blockedAt>2.42){
   nav.continueAt(w,true)
   w.blockedAt=null;w.wait=.14
   return
  }
 }
 if(!active&&Math.abs(left)>.88)w.avoid*=.24
 if(w.surprise?.time>0&&!w.flee){
  const u=w.surprise.x-w.x,v=w.surprise.z-w.z
  const strength=Math.min(1,w.surprise.time*2)
  w.turnHead=clamp(Math.atan2(fx*v-fz*u,fx*u+fz*v),-1,1)*strength
  w.alert=Math.max(w.alert,.71*strength)
  if(!active&&!l.mark&&w.surprise.time>.62)w.goal=0
 }
 if(w.horn>0){
  const u=w.hornX-w.x,v=w.hornZ-w.z
  w.alert=Math.max(.54*Math.min(1,w.horn*2),w.alert)
  w.turnHead=clamp(Math.atan2(fx*v-fz*u,fx*u+fz*v),-1,1)
  if(!active)w.goal=0
 }
 if(w.pause<=0&&!active&&!l.mark&&w.flee===0){
  w.wait=.92+random()*3.8;w.pause=12+random()*27
 }
 if(active)w.crossed=true
 w.avoid=clamp(w.avoid,-.667,.667)
 w.check=.091+random()*.045
}

export function walk(w,dt,env){
 const {d,nav,random,traffic}=env
 w.life+=dt;w.cool-=dt;w.pause-=dt;w.wait-=dt;w.check-=dt
 if(w.surprise&&((w.surprise.time-=dt)<=0))w.surprise=null
 if(w.horn>0)w.horn-=dt
 if(w.down){
  const r=w.down
  const done=advanceBody(w,dt,d,(x,z)=>d.blocking(x,z)||d.submerged(x,z)&&!d.onCrossing?.(x,z),traffic)
  if(!env.mirrored&&!done&&!r.up&&r.age>2.1){
   const clear=spaceToRise(w,dt,(x,z)=>obstructed(d,x,z))
   if(clear&&r.age>2.84&&(r.rest>.56||r.age>6.48)&&(!obstructed(d,w.x,w.z)||r.age>8.5))recover(w)
  }
  return
 }
 if(w.stumble>0){
  w.stumble-=dt
  const x=w.x+dt*w.vx,z=w.z+dt*w.vz
  place(w,x,z,env,dt)
  w.vx*=Math.exp(-dt*2.2);w.vz*=Math.exp(-dt*2.2)
  w.speed=Math.hypot(w.vx,w.vz)
  w.phase=(w.phase+.92*dt)%1
  if(w.stumble<=0){w.vx=w.vz=w.speed=0;w.check=0}
  return
 }
 if(!w.leg&&w.wait<=0)nav.reconnect(w)
 if(w.check<=0)assess(w,env)
 const l=w.leg
 const waiting=!l||w.wait>0
 const v=waiting?0:w.goal
 let vx=0,vz=0
 if(l&&v>0){
  const lateral=(w.z-l.z)*l.ux-(w.x-l.x)*l.uz
  const slip=clamp((w.avoid*clamp((l.length-w.pace)/1.9,0,1)-lateral)*1.87,-1.13,1.13)
  vx=v*l.ux-l.uz*slip;vz=v*l.uz+l.ux*slip
 }
 if(w.flee>0){
  vx=vx*.16+w.flee*w.escapeX;vz=vz*.16+w.flee*w.escapeZ
 }
 const k=1-Math.exp(-dt*(w.flee?6.48:8.3))
 w.vx+=(vx-w.vx)*k;w.vz+=(vz-w.vz)*k
 w.speed=Math.hypot(w.vx,w.vz)
 // A sidestep can reverse instantly. The pelvis takes a short pivot
 // before the next planted step can face the original route again.
 if(w.speed>.12)turn(w,Math.atan2(w.vx,-w.vz),dt,w.flee?8.51:5.82)
 else if(l&&w.hesitate>w.life&&w.hesitate-w.life<.15)turn(w,Math.atan2(l.ux,-l.uz),dt,3.8)
 w.look=damp(w.look,w.turnHead||Math.sin(w.life*1.6+w.i)*(waiting?.61:.16),dt*6.92)
 w.brace=damp(w.brace,w.alert,dt*9.25)
 if(w.speed>.02||env.footprints.length){
  if(!place(w,w.x+w.vx*dt,w.z+w.vz*dt,env,dt)){
   w.vx=w.vz=w.speed=w.flee=0
   w.wait=.22+random()*.52
   if(l)nav.continueAt(w,true)
   return
  }
  const {x,z}=w
  w.phase=(w.phase+dt*w.speed/(stride(w.speed/w.size)*w.size))%1
  if(l){
   w.pace=(x-l.x)*l.ux+(z-l.z)*l.uz
   if(w.pace>l.length-.14)nav.continueAt(w)
   else if(w.pace< -1.6||Math.abs((z-l.z)*l.ux-(x-l.x)*l.uz)>3.1){w.leg=null;w.check=0}
  }
 }
}

export function groundWalker(w,d,instant,dt){
 let deck=w.leg?.s?.y!=null?w.leg.s:null
 let h=walkHeight(d,w.x,w.z,deck)
 if(w.down||!w.leg||Math.abs(w.y-h)>1.04){
  const sf=d.surface(w.x,w.z,w.y)
  if(sf.bridge){deck=sf.bridge;h=walkHeight(d,w.x,w.z,deck)}
  // If the body moves beyond the edge and back while still above a deck,
  // the ground below the bridge is not a suitable reference for landing.
  if(w.down&&!deck&&w.joints[0].y>w.y+1.6){
   for(const s of d.at(w.x,w.z).r){
    if(s.y==null||s.cl===9)continue
    const dx=w.x-s.x,dz=w.z-s.z,u=dx*s.ux+dz*s.uz
    if(u<-.11||u>s.len+.11||Math.abs(dx*s.uz-dz*s.ux)>s.radius)continue
    const level=walkHeight(d,w.x,w.z,s)
    if(level>h&&level<=w.joints[0].y+.08){deck=s;h=level}
   }
  }
 }
 w.deck=deck
 if(Math.abs(w.y-h)>1.54&&!w.down&&!instant){
  w.leg=null;w.wait=.44
 }
 w.y=instant||w.down&&h<=w.joints[0].y-.085&&h>w.y?h:w.y+clamp(h-w.y,-7.2*dt,6.6*dt)
}
