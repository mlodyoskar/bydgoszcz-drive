import {radius as trunkRadius} from "../wood.js"
import {propPrefix,propType,markBroken,fell} from "../fittings.js"

// Never send an object index across worlds. Fixed centimetre coordinates
// identify each breakable fixture as its map sector streams in and out.
export const objects=["tree","lamp","post","signal","sign","bin","bench","rack","hydrant","bush","hedge","fence","planter","parasol","chair","table"]
export const legacyCount=9
export const batchLimit=48
export function breakData(h){
 return [Math.round(h.x*100),Math.round(h.z*100),objects.indexOf(h.prop),
  ...[h.y,h.ix,h.iz,h.twist,h.incident,h.speed,h.severity,h.impulse,h.height||0,h.radius||0].map(x=>Math.round(x*100)/100)]
}
const cap=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
export const objectKey=([x,z,i])=>propPrefix(objects[i])+x+":"+z
export function validateData(fields,p){
 if(!p||p.flying||!Array.isArray(fields)||fields.length!==13||!fields.every(Number.isFinite))return
 const [x,z,i,y,nx,nz,q,s,k,v,j,h,r]=fields
 if(!Number.isInteger(x)||!Number.isInteger(z)||!Number.isInteger(i)||i<0||i>=objects.length)return
 if(Math.hypot(p.x-x*.01,p.z-z*.01)>Math.min(74,17+Math.abs(p.v)*.42)||Math.abs(y-p.y)>9)return
 const tree=i===0,scenery=i>=legacyCount
 return [x,z,i,y,cap(nx,-1,1),cap(nz,-1,1),cap(q,-1,1),cap(s,0,240),cap(k,0,10),cap(v,0,100),cap(j,0,70),
  tree?cap(h,2,42):scenery?cap(h,.1,5):0,tree?cap(r,.05,1):scenery?cap(r,.04,2.5):0]
}
export function sceneryState(fields){
 const [x,z,i,,ix,iz]=fields,prop=objects[i]
 const result=[x,z,i]
 if((prop==="bush"||prop==="hedge")&&(ix||iz))result.push(Math.round(Math.atan2(iz,ix)*128/Math.PI)&255)
 return result
}
// Both a streamed grove and a hand-built tree on a square can carry a
// T key. Bind only the matching stem. Never turn its neighbour into a tree.
function bindTree(d,cell,h,X,Z){
 const trees=cell.trees||[]
 for(let j=0;j<trees.length;j+=3){
  const x=trees[j],z=trees[j+1]
  if(Math.round(x*100)!==X||Math.round(z*100)!==Z)continue
  h.x=x;h.z=z;h.index=j;h.ground=d.ground(x,z);h.height=trees[j+2]
  h.radius=trunkRadius(h.height)
  fell(d,cell,j)
  return true
 }
 for(const o of cell.solid||[]){
  if(propType(o)!=="tree"||Math.round(o.x*100)!==X||Math.round(o.z*100)!==Z)continue
  h.x=o.x;h.z=o.z;h.ground=d.ground(o.x,o.z)
  h.height=o.height??Math.max(3,o.r*56)
  h.radius=o.woodRadius??o.r
  markBroken(d,o)
  return true
 }
 return false
}
export function applyBreak(d,wrecks,player,fields,old=false){
 if(!Array.isArray(fields)||!objects[fields[2]])return
 const id=objectKey(fields)
 const broken=d.broken??=new Set()
 if(broken.has(id))return
 const [X,Z,i,y,ix,iz,twist,incident,speed,severity,impulse,height,radius]=fields
 const x=X*.01,z=Z*.01,prop=objects[i]
 const h={id,x,z,y,ix,iz,twist,incident,speed,severity,impulse,height,radius,prop,fragile:true,remote:true}
 if(old&&fields.length===4&&(prop==="bush"||prop==="hedge")){
  const a=fields[3]*Math.PI/128
  h.ix=Math.cos(a);h.iz=Math.sin(a)
 }
 if(prop==="tree"){
  if(!bindTree(d,d.at(x,z),h,X,Z)){
    // A coordinate rounded up to the next grid line can belong to the
    // adjacent sector. Almost all trees resolve with just one lookup.
    const left=X%16000===0,above=Z%16000===0
    if(!(left&&bindTree(d,d.at(x-.006,z),h,X,Z))&&
       !(above&&bindTree(d,d.at(x,z-.006),h,X,Z))&&
       !(left&&above&&bindTree(d,d.at(x-.006,z-.006),h,X,Z)))return
  }
 }else if(i<legacyCount||prop==="planter"||prop==="parasol"||prop==="chair"||prop==="table"){
  for(const o of d.at(x,z).solid||[]){
   if(propType(o)!==prop)continue
   if(Math.round((o.x+(o.X??o.x))*50)===X&&Math.round((o.z+(o.Z??o.z))*50)===Z)markBroken(d,o)
  }
 }
 broken.add(id)
 const range=old?Infinity:Math.hypot(player.x-x,player.z-z)
 const near=range<185
 wrecks.impact(h,near?{bridge:d.surface(x,z).bridge}:null,!near)
 return near?{...h,range}:null
}
