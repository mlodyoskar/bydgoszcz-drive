import assert from "node:assert/strict"
import {Quaternion} from "three"
import {fixture} from "./fixture.mjs"
import {building} from "./architecture.js"
import {frame} from "./masonry.js"
import {Batch} from "./geo.js"
import {bridge} from "./bridge.js"
import {aerodrome} from "./flightField.js"
import {collisions} from "./contact.js"
import {identify,propType} from "./fittings.js"
import {churchX,churchZ,churchAngle,towerDepth} from "./bobolaProfile.js"

const d=fixture()
const span=d.at(93.7,166).r.find(s=>s.name==="Most Staromiejski"&&s.y!=null&&s.cl<8)
assert(span&&Math.abs(span.len-44.72)<.1)
const seen=new Set()
for(const detail of [true,false,true]){
 const g=new Batch(),f=new Batch()
 bridge(g,span,detail,d,f)
 if(!detail)continue
 assert.equal(g.parts.filter(p=>p.kind==="planter").length,22)
 assert.equal(g.parts.filter(p=>p.kind==="lamp").length,6)
 assert.equal(new Set(g.parts.map(p=>p.id)).size,28)
 const boxes=g.parts.filter(p=>p.kind==="planter")
 for(const b of boxes){
  for(const a of g.parts)if(a.id!==b.id)assert(Math.hypot(a.x-b.x,a.z-b.z)>1.65)
 }
 const blooms=new Set(f.parts.map(p=>p.id))
 for(const p of g.parts){
   assert(p.first>=0&&p.last<=g.count&&p.last>p.first)
   const {id,x,y,z}=p
   if(p.kind==="planter")assert(blooms.has(id))
   else assert(g.bulbs.includes(p.bulb))
   const objects=d.at(x,z).solid.filter(o=>propType(o)===p.kind&&identify(o)===id)
   assert.equal(objects.length,1,"Duplicate after tile reload "+id)
   if(seen.has(id))continue
   seen.add(id)
   for(const direction of [1,-1]){
     const fx=span.ux*direction,fz=span.uz*direction
     const cell={houses:[],solid:objects,cars:[],trees:[],water:[]}
     const map={ground:d.ground,at:()=>cell,cover:(x,z,X,Z,fn)=>fn(cell)}
     const events=[],solver=collisions(map,null,h=>events.push(h))
     const p={x:x-fx*2.15,y,z:z-fz*2.15,a:Math.atan2(fx,-fz),omega:0,vx:fx*16,vz:fz*16,vehicle:0}
     assert(!solver.solve(p))
     assert.deepEqual(events.map(o=>o.id),[id])
     assert(!solver.hit(p))
     assert(p.vx*fx+p.vz*fz>9)
     objects[0].broken=false
   }
 }
}
assert.equal(seen.size,28)
const F=frame(null,churchX,churchZ,churchAngle)
const T=F.compose(0,-towerDepth),field=aerodrome(d),base=d.ground(churchX,churchZ)
const q=new Quaternion()
const close=(a,b)=>assert(Math.abs(a-b)<.0025,a+" against "+b)
const stations=[[0,0],[.5,0],[1,.3],[3,2],[4,4],[4.5,4.7],[5.3,-4.7],[6.02,1],[9,-14],[0,-19],[8,-27],[12,-12]]
for(const [u,v] of stations){
 const [x,,z]=T.P(u,0,v),top=field.roof(x,z),h=top-base
 const hazard=y=>field.hazard({x,y:base+y,z},q,y,[[0,0,0,.01]])
 assert(Number.isFinite(top))
 assert.equal(hazard(h-.04),"budynek")
 assert.equal(hazard(h+.16),null)
 if(!u&&!v)close(h,76.9)
 if(u>=5.3)assert(h<30)
}
for(const detail of [false,true]){
 const g=new Batch(),f=new Batch(),shade=new Batch()
 g.panes=new Batch();shade.drape=d.ground
 building(g,shade,d,d.buildings[2782],detail,f)
 let max=-Infinity
 for(let k=0;k<g.count*5;k+=5){
   const b=g.buffer.xyz
   assert(Number.isFinite(b[k]+b[k+1]+b[k+2]))
   max=Math.max(max,b[k+1])
 }
 const [x,,z]=T.P(0,0,0)
 close(max,field.roof(x,z))
}
console.log(`Most Staromiejski, ${seen.size*2} two-way collisions, no duplicate fittings on reload, 12 roof profiles and both steeple meshes passed`)

