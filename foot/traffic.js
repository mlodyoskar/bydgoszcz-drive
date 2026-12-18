import {human,vulnerable} from "../net/pedestrian.js"
import {vehicleState,pedestrianHit,applyRecoil} from "../people/impact.js"
import {boxContact,parkingBox} from "./ground.js"

// Support a tumbling body on the bonnet and roof until the vehicle has
// actually cleared it, so a standing-up animation never begins in a cabin.
export function bonnet(s,car){
 if(!car||car.flying||car.onFoot||car.group&&!car.group.visible||Math.abs(s.y-car.y)>3.4)return
 const dx=s.x-car.x,dz=s.z-car.z
 if(Math.abs(dx)>12||Math.abs(dz)>12)return
 const ux=car.ux??Math.sin(car.a),uz=car.uz??-Math.cos(car.a)
 const along=Math.abs(dx*ux+dz*uz),side=Math.abs(dz*ux-dx*uz)
 const wide=car.halfWidth??(car.vehicle===3?1.19:.944),long=car.halfLength??(car.vehicle===3?2.36:2.22)
 if(along>long+.51||side>wide+.39)return
 const k=vehicleState(car,0)
 const cab=Math.min(1,Math.max(0,(long-.38-along)/.79))
 const height=car.transit?2.74:car.vehicle===3?2.85:.81+cab*(car.vehicle===1?1.02:.584)
 k.roof=along<long+.04&&side<wide+.07?car.y+height:-Infinity
 return k
}
export function playerTraffic({flow,player:p,motion,online}){
 const s=motion.s
 let past=new WeakMap(),stamp=0
 function clear(){past=new WeakMap()}
 function repel(x,z,r){
  const u=s.x-x,v=s.z-z,g=u*u+v*v
  if(g>=r*r||g<1e-8)return
  const w=Math.sqrt(g),push=Math.min(r-w,.088)
  motion.world.move(s,u/w*push,v/w*push)
 }
 function vehicle(car,dt){
  if(!car.group.visible)return
  const old=past.get(car),next=vehicleState(car,stamp)
  past.set(car,next)
  if(Math.abs(s.x-car.x)>19||Math.abs(s.z-car.z)>19||Math.abs(s.y-car.y)>5)return
  if(vulnerable(s)&&old&&stamp-old.stamp<140&&Math.hypot(next.x-old.x,next.z-old.z)<7){
   const h=pedestrianHit(old,next,human(s))
   if(h&&motion.fall(h.event)){
    applyRecoil(car,h)
    flow.network?.impact(car,h.nx*h.delta,h.nz*h.delta,h.twist)
    return
   }
  }
  if(Math.hypot(car.vx,car.vz)<2.1&&Math.abs(s.y-car.y)<1.64&&s.mode!=="ragdoll"){
   const box={x:car.x,z:car.z,ux:car.ux,uz:car.uz,long:car.halfLength,wide:car.halfWidth}
   const h=boxContact(s.x,s.z,box)
   if(h)motion.world.move(s,h.nx*h.depth,h.nz*h.depth)
  }
 }
 function update(dt){
  if(!p.onFoot||!dt)return
  stamp+=dt*1000
  if(s.wet||s.agl>6||s.mode==="enter"||s.mode==="exit"||s.mode==="climb")return
  s.support=null
  for(const car of flow.fleet)vehicle(car,dt)
  for(const bus of flow.transit.bodies)vehicle(bus,dt)
  if(s.mode==="ragdoll"){
   let support,carrier
   const catchBy=car=>{
    const c=bonnet(s,car)
    if(c&&(!support||c.roof>support.roof)){support=c;carrier=car}
   }
   for(const car of flow.fleet)catchBy(car)
   for(const bus of flow.transit.bodies)catchBy(bus)
   if(online()?.net.sharing)for(const slot of online().cars.slots.values())catchBy(slot.p)
   if(support){
    s.support=support
    const base=s.y-s.agl
    const low=support.roof+.153-.73*Math.exp(-2.86*s.age)
    // A car may brake under the body. Roll off the closest edge before
    // starting to get up, even when the driver has come to a full stop.
    if(Number.isFinite(support.roof)&&s.age>.53&&s.y<low+.27&&
       Math.hypot(s.vx-support.vx,s.vz-support.vz)<2.64){
     const box=carrier.halfLength!=null?{...carrier,long:carrier.halfLength,wide:carrier.halfWidth}:parkingBox(carrier)
     const side=boxContact(s.x,s.z,box,.27)
     if(side){
      s.vx+=side.nx*dt*4.86;s.vz+=side.nz*dt*4.86
     }
    }
    if(s.y<low&&s.age<3.36){
     s.y=low;s.agl=Math.max(0,s.y-base);s.vy=Math.max(s.vy,0);s.grounded=false
    }
   }
   return
  }
  if(s.mode==="recover")return
  for(const w of flow.people.walkers){
   if(w&&!w.down&&Math.abs(w.y-s.y)<1.33)repel(w.x,w.z,.469)
  }
  const net=online()?.net
  if(!net?.active)return
  for(const peer of net.peers.values()){
   const q=peer.track.last
   if(!q||peer.id===net.id)continue
   if(q.onFoot&&Math.abs(q.y-s.y)<1.33)repel(q.x,q.z,.49)
   const obj=q.onFoot?q.parked:q
   if(!obj||Math.abs(obj.y-s.y)>1.49||Math.abs(obj.v||0)>.74)continue
   const h=boxContact(s.x,s.z,parkingBox(obj))
   if(h)motion.world.move(s,h.nx*h.depth,h.nz*h.depth)
  }
 }
 return {update,clear}
}

