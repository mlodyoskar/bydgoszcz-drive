import {sharedWalkers} from "./walkers.js"
import {streetFrame} from "./streetWire.js"
import {clamp} from "../util.js"

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const approach=(from,to,t)=>from+(to-from)*t
const turn=(from,to,t)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*t

export function sharedTraffic({net,flow,player,gamepad}){
 let source=0,frame=null,received=-Infinity,last=-Infinity,lastHit=-Infinity
 let fresh=false
 const {fleet,transit,neighbors}=flow
 // Map and pause screens freeze the chassis but keep its previous speed
 // for resuming play. Street traffic needs a stationary obstacle instead.
 const frozen=new WeakMap()
 function parked(c){
  let q=frozen.get(c)
  if(!q){q={vx:0,vy:0,vz:0,v:0,paused:true};frozen.set(c,q)}
  q.x=c.x;q.y=c.y;q.z=c.z;q.a=c.a;q.vehicle=c.vehicle
  return q
 }
 const crowds=sharedWalkers(net,flow.people)
 function assign(id){
  source=id||0;crowds.assign(source)
  flow.network.parked=null
  fresh=true;frame=null;last=-Infinity
  neighbors.length=0
 }
 function receive(m){
  if(m.frame.id!==source||source===net.id)return
  frame=m.frame;received=m.now
  frame.age=clamp(((net.now()-frame.time)|0)*.001,0,.24)
 }
 function updateServices(elapsed,alpha,dt){
  for(const [i,h] of transit.pool.entries()){
   const q=frame.services[i],r=transit.routes[q?.id]
   if(!q||!r||r.rail!==h.rail||!Number.isFinite(q.t)||q.t<0||q.t>r.length+2){
    if(h.active)transit.setVisible(h,false)
    continue
   }
   const t=clamp(q.t+elapsed*q.speed,0,r.length)
   const pos=r.at(t)
   if(dist(pos,frame)>385){transit.setVisible(h,false);continue}
   if(!h.active||h.r!==r)transit.start(h,r,t,q.speed)
   h.t=approach(h.t+h.speed*dt,t,Math.abs(h.t-t)>5?1:alpha)
   h.speed=q.speed;h.idx=r.stopAfter(h.t+(q.stay>0?.35:-.08))
   h.travel=q.travel+elapsed*q.speed
   h.open=approach(h.open,q.open,alpha)
   h.stay=Math.max(0,q.stay-elapsed);h.stop=q.stop
   transit.pose(h)
  }
 }
 function apply(dt){
  if(!net.active||!frame||!source||source===net.id)return false
  const gap=performance.now()-received
  if(gap>1040||dist(player,frame)>263){frame=null;fresh=true;return false}
  const elapsed=Math.min(.32,frame.age+gap*.001)
  const alpha=fresh?1:1-Math.exp(-dt*18)
  for(const [i,car] of fleet.entries()){
   const q=frame.fleet[i]
   if(!q||dist(q,frame)>349||Math.abs(q.vx)>230||Math.abs(q.vz)>230||!flow.adopt(car,q)){
    car.group.visible=false;continue
   }
   const k=!car.group.visible||dist(car,q)>7?1:alpha
   car.free=q.free;car.spin=q.spin
   car.x=approach(car.x+car.vx*dt,q.x+q.vx*elapsed,k)
   car.z=approach(car.z+car.vz*dt,q.z+q.vz*elapsed,k)
   car.y=q.y;car.vx=q.vx;car.vz=q.vz
   car.angle=turn(car.angle,q.angle-q.spin*elapsed,k)
   car.group.visible=true;car.lights(q.brake)
   flow.place(car)
  }
  updateServices(elapsed,alpha,dt)
  crowds.feed(frame,elapsed)
  fresh=false
  return true
 }
 function impact(car,jx,jz,w){
  if(!net.active||!frame||!source||net.id===source||performance.now()-lastHit<158)return
  if(Math.hypot(jx,jz)<.12)return
  const i=car.transit?30+transit.pool.indexOf(car.transit):fleet.indexOf(car)
  if(i<0)return
  lastHit=performance.now()
  net.send({t:"bump",i,x:car.x,z:car.z,jx,jz,w})
 }
 function bump(m){
  if(!source||source!==net.id)return
  const car=m.i<30?fleet[m.i]:transit.pool[m.i-30]?.members.find(c=>dist(c,m)<9)
  if(!car?.group.visible||dist(car,m)>16)return
  flow.push(car,m.jx,m.jz,m.w)
 }
 function step(now,dt){
  neighbors.length=0
  flow.network.parked=net.active&&!player.onFoot&&!player.flying&&gamepad.mode()!=="drive"?parked(player):null
  if(!net.active)return
  for(const p of net.peers.values()){
   const q=p.track.last
   if(p.id===net.id||!q||q.flying)continue
   if(q.onFoot&&q.parked&&!q.parked.flying&&dist(player,q.parked)<370)neighbors.push(q.parked)
   if(dist(player,q)<370)neighbors.push(q.paused&&!q.onFoot?parked(q):q)
  }
  crowds.flush(now)
  if(!source||source!==net.id||document.hidden)return
  // Keep the shared street moving while the host is looking at the map.
  if(gamepad.mode()!=="drive")flow.update(dt)
  if(now-last>199&&net.send(streetFrame(flow,player)))last=now
 }
 flow.network={apply,impact}
 return {step,receive,assign,bump,pedestrian:crowds.receive,get source(){return source},get stamp(){return received}}
}
