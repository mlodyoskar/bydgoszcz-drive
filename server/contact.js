import {sweep,dot,parked,shift} from "../net/sweep.js"
import {mass,crashLimit} from "../net/hulls.js"

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const inertia=[1.93,2.13,1.87,3.54,16,5.1,7.36]
// Split by inverse mass. A car in the garage or a wreck is a fixed body.
// Apply a shared contact time so very fast vehicles stay on their own side
// of the collision even if a WebSocket frame crosses the entire opponent.
export function collide(prev,a,b){
 const hit=sweep(prev,a,b)
 if(!hit)return
 const {n,pa,pb,point,va,vb,speed,lag,partA,partB}=hit
 const wa=1/mass[a.kind],wb=parked(b)?0:1/mass[b.kind]
 const bounce=.13+.135*Math.min(1,speed/28)
 const force=(1+bounce)*speed/(wa+wb)
 const penetration=Math.min(3.9,hit.depth+.045)
 const [nx,ny,nz]=n
 const injury=Math.min(170,speed)
 const rotor=partA==="rotor"||partB==="rotor"
 function response(p,peer,center,v,weight,sign,part){
  const impulse=force*weight
  const projected=dot(v,n)*sign+impulse
  const offset=penetration*weight/(wa+wb)
  const [x,y,z]=shift(center,n,sign*offset)
  const [dx,dy,dz]=point.map((c,i)=>c-center[i])
  const twist=clamp((dx*nz-dz*nx)*sign*impulse*.52/inertia[p.kind],-3.54,3.54)
  return {t:"hit",id:peer.id,kind:p.kind,epoch:p.epoch,time:a.stamp,part,rotor,parked:!weight,
   nx:nx*sign,ny:ny*sign,nz:nz*sign,x,y,z,dx,dy,dz,twist,lag,
   impulse,vn:projected,speed:injury,closing:speed,otherKind:peer.kind,otherEpoch:peer.epoch}
 }
 const first=response(a,b,pa,va,wa,1,partA),second=response(b,a,pb,vb,wb,-1,partB)
 function rebound(p,r,v){
  const crashed=p.flying&&!r.parked&&speed>=crashLimit(p.kind,r.part)
  const speedCap=[72,63,144,210,278,86,254][p.kind]
  let [vx,vy,vz]=crashed||r.parked?[0,0,0]:shift(v,[r.nx,r.ny,r.nz],r.impulse)
  if(!p.flying&&!p.air)vy=0
  const k=Math.min(1,speedCap/Math.max(.001,Math.hypot(vx,vy,vz)))
  return [r.x,r.y,r.z,k*vx,k*vy,k*vz,r.twist,crashed,r.impulse]
 }
 const fx={t:"strike",a:a.id,b:b.id,kindA:a.kind,kindB:b.kind,epochA:a.epoch,epochB:b.epoch,
  time:a.stamp,motionA:rebound(a,first,va),motionB:rebound(b,second,vb),
  x:point[0],y:point[1],z:point[2],speed:injury,nx,ny,nz,
  armA:[first.dx,first.dy,first.dz],armB:[second.dx,second.dy,second.dz]}
 return {first,second,fx,t:hit.t}
}
