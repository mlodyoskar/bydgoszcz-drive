import {Vector3} from "three"
import {chassisAround,projectChassis} from "./chassis.js"
import {surroundings,constrainScene} from "./surfaces.js"
import {clamp,TAU} from "../util.js"
import {footwork} from "./gait.js"

// All rigs use metre-scaled joint positions. At rest +X is right, -Z is forward.
// Pelvis, clavicles, head, then pairs of shoulders, elbows, hands, hip sockets,
// knees, ankles and toes. Walking and dynamic motion drive the same joints.
export const JOINTS=17
export const skeleton=()=>Array.from({length:JOINTS},()=>new Vector3())
const curve=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const stride=speed=>clamp(.97+speed*.343,1.08,2.1)

export function stand(p,j=p.joints,crouch=0,contact=false){
 const a=p.a,cs=Math.cos(a),sn=Math.sin(a),s=p.size
 const place=(i,x,y,f)=>j[i].set(p.x+s*(cs*x+sn*f),p.y+s*y,p.z+s*(sn*x-cs*f))
 const neutral=!!p.down||contact
 const g=footwork(p,cs,sn,crouch,stride,neutral)
 const {w,quick,feet,brace,wave}=g
 const phase=p.phase%1,swing=Math.cos(TAU*phase)*w
 const breathe=Math.sin(p.life*2.7+p.appearance)*.008
 const look=p.look||0,idle=Math.sin(p.life*1.06+p.appearance)
 const bank=g.bank*w-g.stagger*.061
 const sway=-.036*wave+.021*(1-w)*idle+.27*bank
 // A startled walker lowers the chest but keeps the chin forward of
 // the collar. The dynamic body uses the original braced landing pose.
 const lean=neutral?.025+.285*crouch+brace*.091+.005*idle:
  .022+.021*g.speed+.031*quick+brace*.047+.005*idle
 const shoulderX=sway*.7+bank
 let pelvis=(neutral?.93:.925)-(.5+.5*Math.cos(TAU*2*(phase-.033)))*.042*w-.466*crouch+g.ground
 for(let i=0;i<2;i++){
  const side=i*2-1,k=feet[i]
  k.hipX=side*.095+sway
  k.hipF=-.043*side*swing
  k.tilt=-side*.007*wave
  // Use the last few millimetres of reach gradually, without locking
  // the knee when the leading shoe lands on the lower side of a kerb.
  if(neutral)continue
  const span=(k.hipF-k.forward)**2+(k.hipX-k.side)**2
  const limit=k.up+Math.sqrt(Math.max(.04,.856**2-span))-k.tilt
  const d=Math.max(0,.026-Math.abs(pelvis-limit))
  pelvis=Math.min(pelvis,limit)-d*d/.104
 }
 const shoulders=pelvis+.516+breathe-.125*crouch-(neutral?.052:.032)*brace
 place(0,sway,pelvis,0)
 place(1,shoulderX,shoulders,lean)
 place(2,shoulderX+.055*look+bank*.11,shoulders+.196-.027*brace-.038*crouch,lean+.031+.054*crouch+(neutral?0:.106*lean))
 for(let i=0;i<2;i++){
  const side=i*2-1,k=feet[i],hipY=pelvis+k.tilt
  place(9+i,k.hipX,hipY,k.hipF)
  // Two equal links. The distance from the mid-point to the knee is
  // perpendicular to the hip-to-ankle vector, including during turns.
  const gap=hipY-k.up,run=k.forward-k.hipF,cross=k.side-k.hipX
  const l=Math.max(.16,Math.hypot(gap,run)),span=l*l+cross*cross
  const out=neutral?0:side*(.113+.158*crouch+.08*brace)
  const along=out*cross/span
  const half=neutral?Math.sqrt(Math.max(.0002,.433**2-l*l*.25)):
   Math.sqrt(Math.max(.00002,.433**2-span*.25)/(1+out*out-along*along*span))
  const sideBend=neutral?side*(.015+.052*crouch):half*(out-cross*along)
  place(11+i,(k.hipX+k.side)*.5+sideBend,
   (hipY+k.up)*.5+half*(run/l+gap*along),
   k.hipF+run*.5+half*(gap/l-run*along))
  place(13+i,k.side,k.up,k.forward)
  place(15+i,k.toeX,k.toeY,k.toeF)
  const arm=side*swing*(1-.39*brace),off=side*(p.build*.184)
  const baseF=lean+.045*arm-.024*look*side+.012*idle*(1-w)*side
  const angle=arm*(.35+.16*quick+.013*(p.appearance%9))-.13-.27*brace+.39*crouch+.054*side*idle*(1-w)
  const elbowX=off+shoulderX+side*(.051+(neutral?.16:.122)*brace)
  const elbowY=shoulders-.313*Math.cos(angle)+brace*.074+crouch*.012
  const elbowF=baseF+.313*Math.sin(angle)+brace*.109
  place(3+i,off+shoulderX,shoulders,baseF)
  if(i===1&&p.item===2&&!p.down){
   // Right forearm bends upwards to the umbrella grip. Keeping the hand
   // just ahead of the chest leaves room between the shaft and the face.
   const rotate=.027*arm+.024*brace
   place(6,off+shoulderX+.081,shoulders-.304,baseF-.022+rotate)
   place(8,off+shoulderX+.042,shoulders-.207+.01*idle,baseF+.257+rotate)
   continue
  }
  if(i===0&&p.item===1&&!p.down){
   // The loaded arm stays clear of the coat and swings a shorter arc.
   const carry=.265*arm-.091
   const x=off+shoulderX-.093
   const y=shoulders-.304*Math.cos(carry),z=baseF+.304*Math.sin(carry)
   place(5,x,y,z)
   place(7,x-.079,y-.285*Math.cos(carry+.24),z+.285*Math.sin(carry+.24))
   continue
  }
  place(5+i,elbowX,elbowY,elbowF)
  const bend=angle+.35+.76*quick*(1-.64*brace)+.35*Math.max(0,arm)+1.55*brace+.41*crouch
  place(7+i,elbowX-side*(.023+.11*brace),elbowY-.298*Math.cos(bend),elbowF+.298*Math.sin(bend))
 }
 return j
}

// The shoulder girdle and the pelvis are braced. The extremities have
// free hinges with limited extension. Links carry distance, minimum and
// maximum length in neutral-size metres.
const links=[
 [0,1,.518],[1,2,.202],[0,2,.613,.718],[3,4,.368],[9,10,.19],
 [3,10,.589],[4,9,.589],[5,6,.189,.948],[11,12,.103,.773]
]
for(let i=0;i<2;i++)links.push(
 [1,3+i,.184],[0,3+i,.55],[2,3+i,.268],[0,9+i,.095],[1,9+i,.527],[3+i,9+i,.525],
 [3+i,5+i,.318],[5+i,7+i,.296],[3+i,7+i,.182,.608],
 [9+i,11+i,.433],[11+i,13+i,.433],[9+i,13+i,.262,.856],
 [13+i,15+i,.182],[11+i,15+i,.432,.548],[1,11+i,.366,.97],[2,5+i,.196,.61]
)
const inv=[.33,.3,.64,.65,.65,1.02,1.02,1.47,1.47,.66,.66,.89,.89,1.15,1.15,1.72,1.72]
const totalMass=inv.reduce((sum,k)=>sum+1/k,0)
const radii=[.142,.155,.132,.095,.095,.07,.07,.052,.052,.104,.104,.084,.084,.073,.073,.049,.049]
function project(points,size){
 for(const [a,b,lo,hi=lo] of links){
  const u=points[a],v=points[b],x=v.x-u.x,y=v.y-u.y,z=v.z-u.z
  const l=Math.sqrt(x*x+y*y+z*z)||1e-5
  const m=(1-clamp(l,size*lo,size*hi)/l)/(inv[a]+inv[b])
  const p=m*inv[a],q=m*inv[b]
  u.x+=x*p;u.y+=y*p;u.z+=z*p
  v.x-=x*q;v.y-=y*q;v.z-=z*q
 }
}

// Correct lengths again after surface projection and while blending back
// to standing. Never leave a limb stretched to a contact point for a frame.
export function articulate(p,passes=6,boxes=null){
 const j=p.joints
 for(let k=0;k<passes;k++){
  project(j,p.size)
  if(boxes?.length&&k<passes-1)projectChassis(boxes,j,j,radii,p.size,0)
  for(let i=0;i<JOINTS;i++)j[i].y=Math.max(j[i].y,p.y+p.size*radii[i])
 }
}

// The impact is distributed by proximity to the contact point. The mean
// linear velocity is preserved while a low hit rotates the upper body.
export function fall(p,event){
 let r=p.down
 if(!r){
  const g=p.gait
  if(g&&g.age>=0&&p.life-g.age<.09){
   g.release={at:p.life,joints:p.joints.map(q=>q.clone()),look:g.look}
  }
  // Bind the new dynamic body from the same neutral stance on every
  // peer, independent of visibility, camera history or visual foot locks.
  stand(p,p.joints,0,true)
  r=p.down={v:skeleton(),floor:new Float64Array(JOINTS),age:0,rest:0,up:0,hold:0}
 }
 r.age=0;r.up=r.rest=0
 const w=p.joints,rot=clamp(event.spin,-9,9)
 r.pending=event.lag??null
 for(let i=0;i<JOINTS;i++){
  const t=w[i],v=r.v[i]
  const height=(t.y-w[0].y)/p.size
  const arm=i>=5&&i<=8
  const k=clamp(1-height*event.pitch,.36,1.79)
  const lateral=arm?(i%2?1:-1)*.86:0
  v.set(event.vx*k+rot*(t.z-p.z)+Math.cos(p.a)*lateral,
   event.vy+height*.48+(arm?.73:0),event.vz*k-rot*(t.x-p.x)+Math.sin(p.a)*lateral)
 }
 p.speed=0;p.brace=0;p.vx=event.vx;p.vz=event.vz
 return r
}

export function advanceBody(p,dt,d,blocked,traffic){
 const r=p.down,j=p.joints,s=p.size
 r.age+=dt
 if(r.up>0){
  r.up+=dt/1.53
  if(r.up>=1){
   p.down=null;p.brace=.39;p.wait=.66;p.vx=p.vz=0;p.leg=null
   stand(p);return true
  }
  stand(p,j,1-curve((r.up-.32)/.68))
  const mix=1-curve(r.up/.53)
  for(let i=0;i<JOINTS;i++)j[i].lerp(r.from[i],mix)
  const nearby=traffic&&chassisAround(p,traffic,0)
  articulate(p,nearby?.length?14:6,nearby)
  return false
 }
 const remaining=Math.max(0,Math.min(dt,r.pending??dt))
 r.pending=null
 const scene=d.at&&d.cover?surroundings(d,p,remaining):null
 const nearby=scene&&(scene.walls.length||scene.cars.length)
 const boxes=traffic?chassisAround(p,traffic,remaining):null
 const cars=!!boxes?.length
 const hz=nearby||cars?clamp(Math.hypot(p.vx,p.vz)*7,150,840):150
 const layers=Math.max(1,Math.ceil(remaining*hz)),h=remaining/layers
 // Sample the surface once per rendered frame, then solve at a fixed
 // maximum step. Bridge decks are evaluated on the correct level.
 const floor=p.deck?(x,z)=>d.deckY(p.deck,x,z):d.drawY??d.ground
 const base=p.y-floor(p.x,p.z)
 let raised=false
 for(let i=0;i<JOINTS;i++){
  const o=j[i]
  r.floor[i]=floor(o.x,o.z)+base+s*radii[i]
  if(o.y+.012<r.floor[i])raised=true
 }
 // Streaming a raised kerb or a steep embankment into the contact patch
 // must not turn a position correction into a launch velocity.
 if(raised)for(let k=0;k<5;k++){
  project(j,s)
  for(let i=0;i<JOINTS;i++)j[i].y=Math.max(j[i].y,r.floor[i])
 }
 let moving=0
 if(h>0)for(let it=0;it<layers;it++){
  const old=r.old??=skeleton()
  let energy=0,contact=false
  for(let i=0;i<JOINTS;i++){
   const o=j[i],v=r.v[i]
   old[i].copy(o)
   v.y-=9.81*h
   v.multiplyScalar(1/(1+h*(.098+.012*v.length())))
   energy+=v.lengthSq()/inv[i]
   o.addScaledVector(v,h)
  }
  for(let m=0;m<(contact?9:5);m++){
   project(j,s)
   if(nearby&&m%2===0&&constrainScene(scene,j,old,radii,s))contact=true
   if(cars&&m%2===0&&projectChassis(boxes,j,old,radii,s,remaining-h*(it+1)))contact=true
   for(let i=0;i<JOINTS;i++){
    const o=j[i]
    if(o.y<r.floor[i])o.y=r.floor[i]
   }
  }
  moving=0
  let after=0,vertical=0
  for(let i=0;i<JOINTS;i++){
   const o=j[i],v=r.v[i]
   const impact=v.y
   v.subVectors(o,old[i]).multiplyScalar(1/h)
   if(o.y<=r.floor[i]+.002){
    const slip=Math.hypot(v.x,v.z)
    const friction=Math.max(0,1-h*(3.74+4.54/Math.max(.018,slip)))
    v.x*=friction;v.z*=friction
    v.y=impact< -1.65?-.123*impact:0
   }
   if(v.lengthSq()>180**2)v.setLength(180)
   moving+=v.lengthSq()
   after+=v.lengthSq()/inv[i];vertical+=v.y/inv[i]
  }
  // Corrections of a pre-existing overlap may not create kinetic energy.
  if(after>energy){
   const ratio=Math.sqrt(energy/after)
   for(const v of r.v)v.multiplyScalar(ratio)
   moving*=ratio*ratio
  }
  // Absorb excess lift from sharp scenery at arcade nitro speeds.
  // Limit only the centre of mass, retaining the relative joint motion.
  if(vertical>totalMass*7.65){
   const loss=vertical/totalMass*(after>energy?Math.sqrt(energy/after):1)-7.65
   if(loss>0)for(const v of r.v)v.y-=loss
  }
  if(contact&&it===layers-1)articulate(p,cars?14:6)
 }
 if(blocked(j[0].x,j[0].z)){
  const dx=p.x-j[0].x,dz=p.z-j[0].z
  for(let i=0;i<JOINTS;i++){
   j[i].x+=dx;j[i].z+=dz
   r.v[i].x*=-.23;r.v[i].z*=-.23
  }
 }
 p.x=j[0].x;p.z=j[0].z
 p.vx=r.v[0].x;p.vz=r.v[0].z
 r.rest=moving<4&&j[0].y-p.y<.56?r.rest+dt:0
 return false
}
export function recover(p){
 const r=p.down
 if(!r||r.up)return
 r.from=p.joints.map(q=>q.clone())
 r.up=.0001;p.speed=0;p.vx=p.vz=0
}
