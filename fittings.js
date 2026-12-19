import {mass} from "./net/hulls.js"
import {clamp} from "./util.js"
// The placement, collider and vertex range share a key even if a different
// detail level or streamed neighbour builds the same object again.
export const styles={
  bush:   {mass:.012,spin:0,pole:false,loss:.0021,crumple:.012,leaves:true},
  hedge:  {mass:.046,spin:0,pole:false,loss:.0068,crumple:.038,leaves:true},
  fence:  {mass:.38,spin:.57,pole:false,loss:.047,crumple:.5},
  planter:{mass:.51,spin:.91,pole:false,loss:.058,crumple:.63},
  chair:  {mass:.006,spin:1.04,pole:false,loss:.0031,crumple:.008,loose:true},
  table:  {mass:.026,spin:.98,pole:false,loss:.0117,crumple:.048,loose:true},
  parasol:{mass:.162,spin:1.04,pole:true,loss:.023,crumple:.218},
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
 ['żywopłot','hedge'],['krzak','bush'],['krzew','bush'],
 ['drzewo','tree'],['latarnia','lamp'],['lamp','lamp'],['znak','sign'],['drogowskaz','sign'],['sign','sign'],
 ['słupek','post'],['kosz','bin'],['hydrant','hydrant'],['stojak','rack'],['ławka','bench']
])
export const fittingKey=(x,z)=>Math.round(x*100)+":"+Math.round(z*100)
const prefixes={tree:"T",bush:"B",hedge:"H",fence:"F",planter:"P",parasol:"U",chair:"C",table:"D"}
export const propPrefix=kind=>prefixes[kind]??""
export const propKey=(kind,x,z)=>propPrefix(kind)+fittingKey(x,z)
export function propType(o){
 if(o.fragile!=null)return o.fragile
 return family.get(o.kind)
}
export function identify(o){
 return o.key??=propKey(propType(o),(o.x+(o.X??o.x))*.5,(o.z+(o.Z??o.z))*.5)
}
export function recordPart(g,start,x,z,kind,bulb,y){
 if(!Number.isFinite(start)||g.count<=start)return
 const id=propKey(kind,x,z)
 let part={first:start,last:g.count,id,x,z,y:y??(g.drape?g.drape(x,z):g.base),kind,bulb}
 ;(g.parts??=[]).push(part)
 return part
}
export function markPart(g,start,F,u,v,kind,bulb,y){
 const [x,,z]=F.P(u,0,v)
 recordPart(g,start,x,z,kind,bulb,y)
}
// Keep object references for fast queries in loaded sectors. A separate
// history per play session prevents solo damage from leaking into rooms.
export function markBroken(d,o){
 o.broken=true
 ;(d.fractured??=new Set()).add(o)
}
export function fell(d,cell,index){
 ;(cell.felled??=new Set()).add(index)
 ;(d.cleared??=new Set()).add(cell)
}
export function exchangeDamage(d,saved){
 const current={broken:d.broken,fixtures:d.fractured,trees:new Map()}
 for(const o of d.fractured||[])o.broken=false
 for(const c of d.cleared||[]){
  current.trees.set(c,c.felled)
  c.felled=undefined
 }
 d.broken=saved?.broken
 d.fractured=saved?.fixtures
 d.cleared=new Set()
 for(const o of d.fractured||[])o.broken=true
 for(const [cell,items] of saved?.trees||[]){
  cell.felled=items;d.cleared.add(cell)
 }
 d.gardenRevision=(d.gardenRevision||0)+1
 return current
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
 // Mass is relative to the GT, as in pedestrian and multiplayer contacts.
 // Foliage flexes rather than coupling the whole body to the bumper.
 const relativeMass=mass[p.vehicle]||1
 const resistance=(o.resistance??1)/relativeMass
 let {dx,dz,nx,nz}=hit
 let vx=p.vx-p.omega*dz,vz=p.vz+p.omega*dx,at=Math.hypot(vx,vz)
 let normal=-(vx*nx+vz*nz),speed=Math.hypot(p.vx,p.vz)
 if(at<.003||normal<-.01&&hit.depth<.002)return false
 const id=identify(o)
 markBroken(d,o)
 const record=d.broken??=new Set()
 if(record.has(id))return true
 record.add(id)
 if(o.cell)fell(d,o.cell,o.treeIndex)
 let approach=clamp(normal/Math.max(.001,at),0,1)
 let ax=vx/at,az=vz/at
 let ix=ax*.67-nx*.33,iz=az*.67-nz*.33
 let size=Math.max(.001,Math.hypot(ix,iz))
 ix/=size;iz/=size
 const severity=Math.min(at,90)*(.32+.68*approach)
 let effort=((m.leaves?.008:.15)+m.mass*.49)*Math.sqrt(severity*.42)+severity*m.loss
 if(m.loose)effort=m.mass*(.93*severity+.38*Math.sqrt(severity))
 // A gentle push still pushes the object over. Never reverse an axle.
 const impulse=Math.min(effort,speed*((m.leaves?.008:.105)+.185*m.mass))*Math.min(1.38,resistance)
 let drag=impulse/Math.max(.001,speed)
 const oldX=p.vx,oldZ=p.vz
 p.vx=oldX*(1-drag*.72)-ix*impulse*.28
 p.vz=oldZ*(1-drag*.72)-iz*impulse*.28
 const yaw=dz*ix-dx*iz
 let twist=clamp(yaw*impulse*.097,-.24,.24)
 p.omega+=twist
 let damage=clamp((severity-(m.leaves?9:1.6))*m.crumple*resistance*.00121,0,.073)
 p.damage=clamp((p.damage||0)+damage,0,1)
 let kick=m.leaves?Math.min(1.45,.09+Math.sqrt(severity)*(.052+m.mass*2)):
     Math.min(9.4,1.14+Math.sqrt(severity)*(.61+m.crumple*.63))
 if(m.loose)kick*=kind==="chair"?.203:.435
 kick*=Math.min(1,Math.sqrt(resistance))
 p.kickX=-ix*kick*.33;p.kickZ=-iz*kick*.33
 let x=(o.x+(o.X??o.x))*.5,z=(o.z+(o.Z??o.z))*.5
 const event={id,kind:hit.kind,prop:kind,fragile:true,x,z,y:o.y??p.y,dx,dz,nx,nz,
     ix,iz,twist,incident:at,speed:kick,severity,impulse,damage}
 if(m.leaves){
    event.height=o.height??(kind==="hedge"?1.5:1)
    event.radius=o.r
 }else if(timber){
    event.height=o.height??Math.max(3,o.r*56)
    event.radius=o.woodRadius??o.r
    event.index=o.treeIndex
    event.ground=d.ground?.(x,z)??p.y
 }
 report?.(event)
 return true
}
