import {kindOf} from "./wire.js"
import {sweep,overlap,parked,velocity} from "./sweep.js"
import {reach} from "./hulls.js"
import {clamp} from "../util.js"

function snapshot(p,epoch,stamp){
 const kind=kindOf(p)
 return {kind,x:p.x,y:p.y,z:p.z,a:p.a,pitch:p.pitch,bank:p.bank,
  v:p.v,vx:p.vx,vy:p.vy,vz:p.vz,air:p.air,flying:p.flying,armHeight:p.armHeight,
  flight:p.flying?{gear:p.flight.gear,morph:p.flight.morph,crashed:p.flight.crashed}:null,
  epoch,stamp}
}
function advance(p,dt,stamp){
 const [x,y,z]=velocity(p)
 return {...p,x:p.x+dt*x,y:p.y+dt*y,z:p.z+dt*z,stamp}
}

// This short constraint closes the gap between a local physics tick and the
// server's reply. It cannot apply damage or request an impulse on a peer.
export function playerContacts({net,player:p,gamepad,cars,fx}){
 const seen=new Map()
 let before,notice=-Infinity
 function reset(){before=null;seen.clear()}
 function begin(now,dt){
  before=null
  if(!net.active||net.peers.size<2){seen.clear();return}
  for(const [id,r] of seen)if(net.peers.get(id)!==r.peer)seen.delete(id)
  if(dt>0&&!p.onFoot&&gamepad.mode()==="drive"&&!p.flight?.crashed)before=snapshot(p,net.epoch,now-dt*1000)
 }
 function constrain(now){
  if(!before||net.epoch!==before.epoch||kindOf(p)!==before.kind||p.flight?.crashed)return
  const a=snapshot(p,net.epoch,now)
  const dt=(now-before.stamp)*.001
  let nearest,seat
  for(const peer of net.peers.values()){
   const last=peer.track.last,q=last?.onFoot?last.parked:last
   if(peer.id===net.id||!q||now-peer.track.at>15000)continue
   const age=((net.now()-q.stamp)|0)*.001
   if(age>.37&&!parked(q)&&Math.abs(q.v)>1.3)continue
   const bound=reach[q.kind]+reach[a.kind]+Math.abs(a.v)*dt+(parked(q)?0:Math.abs(q.v)*.3)+8
   if(Math.abs(q.x-a.x)>bound||Math.abs(q.z-a.z)>bound||Math.abs(q.y-a.y)>bound){
    seen.delete(peer.id);continue
   }
   const b=advance(q,clamp(age,0,.19),now)
   let r=seen.get(peer.id)
   if(!r||r.epoch!==a.epoch||r.other!==q.epoch||r.kind!==q.kind||r.local!==a.kind){
    r={peer,epoch:a.epoch,other:q.epoch,kind:q.kind,local:a.kind,skip:overlap(before,advance(b,-dt,now)),until:0,waiting:0}
    seen.set(peer.id,r)
   }
   if(r.skip){
    if(!overlap(a,b))r.skip=false
    continue
   }
   if(r.until>now&&!r.confirmed)continue
   const hit=sweep(before,a,b)
   if(!hit)continue
   if(!nearest||hit.t<nearest.t){nearest=hit;seat=r}
  }
  if(!nearest)return
  const {n,pa,depth}=nearest
  // After a confirmed bump, sustained pressure against a parked player
  // is a resting contact. Remove only inward motion, without replaying
  // a crash every time the accelerator wins a fraction of a metre.
  const rest=seat.confirmed>now&&!p.flying&&!p.air&&Math.abs(n[1])<.01&&
   parked(seat.peer.track.last)&&nearest.speed<3.6
  if(rest){
   seat.confirmed=now+600;seat.waiting=0
   const vn=Math.min(0,p.vx*n[0]+p.vz*n[2])
   p.vx-=vn*n[0];p.vz-=vn*n[2]
   p.spin=p.vx*Math.sin(p.a)-p.vz*Math.cos(p.a)
   p.v=Math.hypot(p.vx,p.vz)*(p.spin<0?-1:1)
  }else if(!seat.waiting&&seat.until<=now){
   // Send the actual crossing immediately. Only the server can confirm
   // it, including on slow pushes and glancing contacts.
   net.tick(now,true)
   seat.waiting=now+clamp(155+(net.ping||0)*1.6,185,470)
  }else if(seat.waiting&&now>seat.waiting){
   seat.waiting=0;seat.until=now+90;return
  }
  // Retain tangential motion. The next server packet carries the normal
  // velocity and corrects any remaining penetration on both participants.
  const behind=(p.x-pa[0])*n[0]+(p.y-pa[1])*n[1]+(p.z-pa[2])*n[2]
  const move=Math.max(0,-behind+Math.min(.52,depth)+(rest?.0001:-.025))
  p.x+=move*n[0];p.z+=move*n[2]
  if(p.flying||p.air)p.y+=move*n[1]
 }
 function apply(m){
  if(!net.active||net.epoch!==m.epoch||kindOf(p)!==m.kind||p.flight?.crashed)return
  const age=((net.now()-m.time)|0)*.001
  if(age>.95)return
  const now=performance.now(),peer=net.peers.get(m.id)
  if(peer)seen.set(m.id,{peer,epoch:m.epoch,other:m.otherEpoch,kind:m.otherKind,local:m.kind,
   skip:false,until:now+(m.speed>4?186:64),waiting:0,confirmed:now+600})
  const {nx,ny,nz}=m
  let impulse=0
  if(!m.parked){
   // Only undo travel into the other shell. This preserves sideways motion
   // and does not teleport a stationary victim ahead into a wall.
   const relative=(p.x-m.x)*nx+(p.y-m.y)*ny+(p.z-m.z)*nz
   const offset=clamp(-relative,0,Math.min(110,6+Math.abs(p.v)*.44))
   p.x+=offset*nx;p.z+=offset*nz
   if(p.air||p.flying)p.y=clamp(p.y+offset*ny,-35,2200)
   const normal=p.vx*nx+(p.vy||0)*ny+p.vz*nz
   impulse=clamp(m.vn-normal,0,m.impulse+Math.min(4,m.impulse*.2))
  }
  const name=peer?.name||"gracz"
  const h={...m,kindId:m.kind,kind:"auto",x:p.x+m.dx,y:p.y+m.dy,z:p.z+m.dz,impulse,online:true,name}
  gamepad.onlineHit(h)
  net.confirm(m.serial)
  if(m.speed>2.65&&now-notice>960&&!p.flight?.crashed&&gamepad.mode()==="drive"){
   notice=now;gamepad.toast("Zderzenie · "+name+" · "+Math.round(m.closing*3.6)+" km/h")
  }
  net.tick(now,true)
 }
 function witness(m){
  const self=m.a===net.id||m.b===net.id
  cars.impact(m)
  if(self||gamepad.mode()!=="drive")return
  const range=Math.hypot(m.x-p.x,m.y-p.y,m.z-p.z)
  if(range>210)return
  fx.impact({...m,online:true})
  if(range<128)gamepad.collision({...m,speed:m.speed/(1+range*.13),kind:"auto"})
 }
 return {reset,begin,constrain,apply,witness}
}
