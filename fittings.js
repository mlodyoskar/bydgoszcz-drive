import {clamp} from "./util.js"
// The placement, collider and vertex range share a key even if a different
// detail level or streamed neighbour builds the same object again.
export const styles={
  tree:   {mass:1,spin:0,pole:true,loss:.123,crumple:1.02},
  sign:   {mass:.28,spin:1.04,pole:true,  loss:.028,crumple:.38},
  signal: {mass:.74,spin:.85,pole:true,   loss:.062,crumple:.78},
  lamp:   {mass:1,  spin:.83,pole:true,   loss:.088,crumple:1.06},
  post:   {mass:.53,spin:1.19,pole:false,loss:.049,crumple:.58},
  bin:    {mass:.18,spin:1.36,pole:false,loss:.017,crumple:.26},
  bench:  {mass:.52,spin:.91,pole:false,loss:.047,crumple:.59},
  rack:   {mass:.31,spin:1.15,pole:false,loss:.035,crumple:.45},
  hydrant:{mass:.81,spin:1.07,pole:false,loss:.076,crumple:.89}
}
const family=new Map([
 ['drzewo','tree'],['latarnia','lamp'],['lamp','lamp'],['znak','sign'],['drogowskaz','sign'],['sign','sign'],
 ['słupek','post'],['kosz','bin'],['hydrant','hydrant'],['stojak','rack'],['ławka','bench']
])
export const fittingKey=(x,z)=>Math.round(x*100)+":"+Math.round(z*100)
export function propType(o){
 if(o.fragile!=null)return o.fragile
 return family.get(o.kind)
}
export function identify(o){
 return o.key??=(propType(o)==="tree"?"T":"")+fittingKey((o.x+(o.X??o.x))*.5,(o.z+(o.Z??o.z))*.5)
}
export function recordPart(g,start,x,z,kind,bulb,y){
 if(!Number.isFinite(start)||g.count<=start)return
 const id=(kind==="tree"?"T":"")+fittingKey(x,z)
 let part={first:start,last:g.count,id,x,z,y:y??(g.drape?g.drape(x,z):g.base),kind,bulb}
 ;(g.parts??=[]).push(part)
}
export function markPart(g,start,F,u,v,kind,bulb,y){
 const [x,,z]=F.P(u,0,v)
 recordPart(g,start,x,z,kind,bulb,y)
}
// A frangible mounting yields immediately. Its impulse takes energy from
// the moving bumper and applies a small yaw moment at an off-centre hit.
// This is separate from the rigid collision response (no positional shove,
// reverse bounce, boost lockout or sticky contact on a subsequent tick).
export function shear(d,p,hit,report){
 const o=hit.fixture,kind=propType(o)
 const timber=kind==="tree"
 const gauge=timber?clamp(((o.woodRadius??o.r)-.066)/.32,0,1):0
 const m=timber?{mass:.31+gauge*1.35,loss:.05+gauge*.156,crumple:.44+gauge*1.068}:styles[kind]
 let {dx,dz,nx,nz}=hit
 let vx=p.vx-p.omega*dz,vz=p.vz+p.omega*dx,at=Math.hypot(vx,vz)
 let normal=-(vx*nx+vz*nz),speed=Math.hypot(p.vx,p.vz)
 if(at<.003||normal<-.01&&hit.depth<.002)return false
 const id=identify(o)
 o.broken=true
 const record=d.broken??=new Set()
 if(record.has(id))return true
 record.add(id)
 if(o.cell)(o.cell.felled??=new Set()).add(o.treeIndex)
 let approach=clamp(normal/Math.max(.001,at),0,1)
 let ax=vx/at,az=vz/at
 let ix=ax*.67-nx*.33,iz=az*.67-nz*.33
 let size=Math.max(.001,Math.hypot(ix,iz))
 ix/=size;iz/=size
 const severity=Math.min(at,90)*(.32+.68*approach)
 let effort=(.15+m.mass*.49)*Math.sqrt(severity*.42)+severity*m.loss
 // A gentle push still pushes the object over. Never reverse an axle.
 const impulse=Math.min(effort,speed*(.105+.185*m.mass))
 let drag=impulse/Math.max(.001,speed)
 const oldX=p.vx,oldZ=p.vz
 p.vx=oldX*(1-drag*.72)-ix*impulse*.28
 p.vz=oldZ*(1-drag*.72)-iz*impulse*.28
 const yaw=dz*ix-dx*iz
 let twist=clamp(yaw*impulse*.097,-.24,.24)
 p.omega+=twist
 let damage=clamp((severity-1.6)*m.crumple*.00121,0,.073)
 p.damage=clamp((p.damage||0)+damage,0,1)
 let kick=Math.min(9.4,1.14+Math.sqrt(severity)*(.61+m.crumple*.63))
 p.kickX=-ix*kick*.33;p.kickZ=-iz*kick*.33
 let x=(o.x+(o.X??o.x))*.5,z=(o.z+(o.Z??o.z))*.5
 const event={id,kind:hit.kind,prop:kind,fragile:true,x,z,y:o.y??p.y,dx,dz,nx,nz,
     ix,iz,twist,incident:at,speed:kick,severity,impulse,damage}
 if(timber){
    event.height=o.height??Math.max(3,o.r*56)
    event.radius=o.woodRadius??o.r
    event.index=o.treeIndex
    event.ground=d.ground?.(x,z)??p.y
 }
 report?.(event)
 return true
}
