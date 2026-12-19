import {sweep} from "../net/sweep.js"
import {kindOf} from "../net/wire.js"
import {mass,reach} from "../net/hulls.js"
import {clamp} from "../util.js"
import {fallingItem} from "./handheld.js"
import {fall,articulate} from "./body.js"

// Vehicle weights use the same ratios as multiplayer. The cars are
// fictional, so 1460 kg is the reference mass of the GT.
export function vehicleState(p,stamp){
 const npc=p.halfLength!=null,k=npc?0:kindOf(p)
 const a=npc?Math.atan2(p.ux,-p.uz):p.a
 const shape=npc?[[0,p.transit?1.44:.74,0,p.halfWidth,p.transit?1.39:.69,p.halfLength,"body"]]:null
 return {x:p.x,y:p.y,z:p.z,a,pitch:p.pitch||0,bank:p.bank||0,kind:k,stamp,
  flight:p.flight,air:p.air,flying:p.flying,v:p.v??Math.hypot(p.vx,p.vz),vx:p.vx,vy:p.vy||0,vz:p.vz,
  armHeight:p.armHeight,boxes:shape,reach:npc?p.halfLength+2:reach[k],
  kg:npc?p.transit?p.transit.rail?33500:11600:1460/(p.inverseMass||1):1460*mass[k]}
}
export function humanState(w,stamp){
 const s=w.size
 let boxes=w.shape
 if(!boxes){
  boxes=w.shape=[[0,.435*s,0,.159*s,.411*s,.158*s,"legs"],
   [0,1.176*s,0,.224*s,.358*s,.143*s,"torso"],
   [0,1.632*s,-.054*s,.107*s,.136*s,.119*s,"head"]]
 }
 if(w.down){
  const j=w.joints,root=j[0]
  boxes=[0,1,2,11,12,13,14].map(i=>{
   const r=(i<2?.166:i===2?.133:.092)*s
   return [j[i].x-root.x,j[i].y-w.y,j[i].z-root.z,r,r,r,"body"]
  })
 }
 return {kind:7,x:w.x,y:w.y,z:w.z,a:w.down?0:w.a,pitch:0,bank:0,
  vx:w.vx,vz:w.vz,vy:w.down?.v[0].y||0,v:w.speed,reach:2.33*s+(w.down?Math.abs(w.joints[0].y-w.y):0),boxes,stamp}
}
export function pedestrianHit(prev,car,w){
 if(!prev||prev.kind!==car.kind||Math.hypot(car.vx,car.vy,car.vz)<.18)return
 const reach=car.reach+2.52
 if(w.x+reach<Math.min(car.x,prev.x)||w.x-reach>Math.max(car.x,prev.x)||
    w.z+reach<Math.min(car.z,prev.z)||w.z-reach>Math.max(car.z,prev.z))return
 const q=humanState(w,car.stamp)
 const h=sweep(prev,car,q)
 if(!h)return
 const [nx,ny,nz]=h.n,[x,y,z]=h.point
 // Ignore contact caused entirely by somebody walking into a stopped car.
 const inward=-car.vx*nx-car.vy*ny-car.vz*nz
 if(inward<.1||h.speed<.14)return
 const dx=x-h.pa[0],dz=z-h.pa[2],lever=dx*nz-dz*nx
 const height=clamp((y-w.y)/w.size,.11,1.73)
 const spinArm=.927-height
 const inertia=(car.kind===3?3.6:car.kind===4?14:2.06)*car.kg
 const restitution=h.speed>3?.074:.013
 // The force acts off the centre of mass on both bodies. The translational
 // impulse is equal and opposite, the remaining energy goes into rotation.
 const inv=(1+spinArm*spinArm/.356)/w.kg+1/car.kg+lever*lever/inertia
 const impulse=(1+restitution)*h.speed/inv
 const kick=impulse/w.kg,delta=impulse/car.kg
 const lift=clamp((.091+.097*Math.max(0,spinArm))*kick,0,6.1)
 const cx=x-h.pb[0],cz=z-h.pb[2]
 const event={lag:h.lag,x:h.pb[0],y:w.y,z:h.pb[2],speed:h.speed,part:h.partA,
  vx:q.vx-nx*kick,vy:q.vy-ny*kick+lift,vz:q.vz-nz*kick,
  spin:clamp((cz*nx-cx*nz)*kick*4,-8,8),pitch:clamp(spinArm*1.83,-.93,.98),
  down:!!w.down||h.speed>=2.16||kick>2.65}
 return {event,nx,ny,nz,x,y,z,dx,dz,impulse,delta,twist:lever*impulse/inertia,lag:h.lag}
}
export function applyRecoil(p,h){
 p.vx+=h.nx*h.delta;p.vz+=h.nz*h.delta
 if(p.flying||p.air)p.vy+=h.ny*h.delta
 if(p.halfLength!=null){
  if(p.transit)p.transit.speed=Math.max(0,p.transit.speed-h.delta)
  else p.speed=Math.hypot(p.vx,p.vz)
  return
 }
 p.spin=p.vx*Math.sin(p.a)-p.vz*Math.cos(p.a)
 p.v=Math.hypot(p.vx,p.vz,p.flying?p.vy:0)*(p.flying||p.spin>=0?1:-1)
 if(!p.flying){
  p.omega=clamp((p.omega||0)+h.twist,-3.6,3.6)
  p.recoil=Math.max(p.recoil||0,Math.min(.22,h.delta*.09))
 }
 p.damage=clamp((p.damage||0)+Math.max(0,h.delta-.81)*.016,0,1)
}
export function react(w,e){
 w.x=e.x;w.y=e.y;w.z=e.z
 w.vx=e.vx;w.vz=e.vz
 w.look=0;w.brace=1;w.speed=0;w.leg=null;w.wait=.56
 if(e.down){fall(w,e);fallingItem(w,e)}
 else w.stumble=.51
}

// Slide an already falling body over a bonnet rather than allowing a second
// impulse from the same bumper on each simulation tick.
export function support(w,c){
 if(!w.down||w.down.up||c.flying||Math.abs(c.y-w.y)>2.7)return
 const sn=Math.sin(c.a),cs=Math.cos(c.a)
 let changed=false
 const wide=c.boxes?.[0][3]??(c.kind===3?1.19:.93)
 const long=c.boxes?.[0][5]??(c.kind===3?2.36:2.19)
 for(let i=0;i<w.joints.length;i++){
  const p=w.joints[i],v=w.down.v[i],dx=p.x-c.x,dz=p.z-c.z
  const side=dx*cs+dz*sn,u=dx*sn-dz*cs
  if(Math.abs(side)>wide+.063||Math.abs(u)>long+.06)continue
  const top=c.y+(c.boxes?.[0][4]!==undefined?c.boxes[0][4]*2:c.kind===3?1.91:
   .84+clamp((1.69-Math.abs(u))/.76,0,1)*[.53,.92,.49][c.kind])+.057
  if(p.y>=top)continue
  changed=true
  if(p.y<top-.59){
   const f=long+.09-Math.abs(u),l=wide+.091-Math.abs(side)
   const sign=(f<l?u:side)>=0?1:-1
   const nx=(f<l?sn:cs)*sign,nz=(f<l?-cs:sn)*sign
   p.x+=nx*Math.min(l,f,.219);p.z+=nz*Math.min(l,f,.219)
   const speed=Math.max(0,(c.vx-v.x)*nx+(c.vz-v.z)*nz)
   v.x+=nx*speed;v.z+=nz*speed
  }else{
   p.y=Math.min(top,p.y+.227);v.y=Math.max(v.y,0)
  }
 }
 if(changed)articulate(w,9)
}
