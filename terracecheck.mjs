import assert from "node:assert/strict"
import {Batch} from "./geo.js"
import {building} from "./architecture.js"
import {market as fordonSquare} from "./fordonSquare.js"
import {courtyard} from "./fordonCampusGround.js"
import {marketStreet} from "./market.js"
import {riversideCafe} from "./riversideCafe.js"
import {shopSigns} from "./kossakaShop.js"
import {gorzHistoryLabels} from "./gorzHistory.js"
import {hospitalsLabels} from "./hospitals.js"
import {identify,propType,propKey,exchangeDamage} from "./fittings.js"
import {collisions} from "./contact.js"
import {square} from "./civic.js"
import {streetscape} from "./signs.js"
import {objectKey,objects} from "./net/damage.js"

// Pair actual vertex ranges with their physical and network identities.
// Test both detail levels of the square and the smaller quay terrace.
function scenery(d,site,detail,expected){
 const g=new Batch(),shade=new Batch(),f=new Batch()
 g.panes=new Batch();shade.drape=d.ground
 f.grade=d.ground;f.local=true
 if(site==="market")marketStreet(g,d,detail,f)
 else if(site==="fordon")fordonSquare(g,shade,d,detail,f)
 else if(site==="campus")courtyard(g,shade,d,{fordon:10},detail,f)
 else if(site==="quay"){
   for(const cell of d.grid.values())if(cell.riversideCafe)riversideCafe(g,d,cell,detail)
 }else building(g,shade,d,d.buildings[site],detail,f)
 const ids=new Set(),counts={}
 const radii={chair:.42,table:.802,parasol:3.2,planter:1.82,bench:2.1,rack:1.024,sign:2.33,tree:2.2}
 for(const {first,last,kind,x,y,z,id} of g.parts||[]){
   if(!(kind in radii))continue
   assert(!ids.has(id),"Repeated solid mesh "+id)
   ids.add(id)
   counts[kind]=(counts[kind]||0)+1
   const match=d.at(x,z).solid.filter(o=>propType(o)===kind&&identify(o)===id)
   assert.equal(match.length,1,"Collider count for "+site+" "+kind+" "+id)
   const [o]=match
   assert.equal(id,propKey(kind,(o.x+(o.X??o.x))*.5,(o.z+(o.Z??o.z))*.5))
   if(kind==="chair"||kind==="table")assert(Math.abs(y-d.drawY(x,z))<.173,"Raised deck "+id)
   assert(last>first&&last<=g.count&&first%3===0&&last%3===0)
   const radius=kind==="rack"?.316+o.r+Math.hypot((o.X??o.x)-o.x,(o.Z??o.z)-o.z)*.5:radii[kind]
   const xyz=g.buffer.xyz
   for(let i=first*5;i<last*5;i+=5){
     assert(Math.hypot(xyz[i]-x,xyz[i+2]-z)<radius,"Foreign vertices in "+kind+" "+id)
   }
 }
 for(const part of f.parts||[])if(part.kind==="planter")assert(ids.has(part.id))
 assert.deepEqual(counts,expected,"Terrace layout for "+site)
 return ids
}
export function terraceCheck(d){
 d.legend=new Map()
 shopSigns(d,[]);gorzHistoryLabels(d,[]);hospitalsLabels(d,[])
 for(const [site,expected] of [
   ["market",{parasol:21,table:84,chair:168,planter:17,bench:16}],
   ["quay",{parasol:3,table:9,chair:18,planter:6}],
   ["fordon",{planter:4,tree:9,bench:9}],
   ["campus",{sign:9,bench:7,tree:29,planter:14}],
   [8718,{table:13,chair:26,parasol:7,planter:5,bench:2,sign:1}],
   [22202,{planter:1,sign:1}],[22203,{sign:1,rack:5}],[22204,{bench:2,rack:12}],
   [39364,{table:3,chair:6,planter:3}],
   [68053,{table:2,chair:4,planter:3}],
   [61064,{planter:3,rack:7}],[4557,{planter:2}],[25996,{planter:2}],
   [5936,{table:2,chair:4}],[38120,{bench:2}],[67892,{bench:4}],
   [935,{planter:5,tree:5}],[1855,{bench:2,planter:2,rack:5}],
   [23421,{bench:4,rack:5,sign:1}],[37421,{rack:10}]
 ]){
   const ids=scenery(d,site,true,expected)
   if(typeof site==="string"&&site!=="campus")assert.deepEqual(scenery(d,site,false,expected),ids)
 }
 for(const kmh of [12,42,168,702])bistroDrive(d,kmh)
 shelterCheck(d)
 cartCheck(d)
}

// East wall, BISTRO. The front corner first brushes a single chair.
// Isolate bumper contact from throttle, braking and steering assistance.
function bistroDrive(d,kmh){
 const [x,,z]=square(null).P(45.016,0,-14.016)
 const a=Math.PI*.5+.297,dx=Math.sin(a),dz=-Math.cos(a),speed=kmh/3.6
 const saved=exchangeDamage(d),hits=[]
 const p={x:x-dx*8.15,z:z-dz*8.15,a,omega:0,y:d.ground(x,z),vx:dx*speed,vz:dz*speed}
 const dot=()=>((p.x-x)*dx+(p.z-z)*dz)
 const solver=collisions(d,null,h=>hits.push(h))
 function advance(){
   p.x+=p.vx/120;p.z+=p.vz/120
   return solver.solve(p)
 }
 for(let i=0;i<1000&&dot()<3.3;i++){
   const first=!hits.length
   assert.equal(advance(),undefined,"Invisible wall before bistro")
   if(first&&hits.length&&kmh<=42)assert.deepEqual(hits.map(h=>h.prop),["chair"])
 }
 assert(dot()>=3.3&&Math.hypot(p.vx,p.vz)<speed)
 assert.equal(new Set(hits.map(h=>h.id)).size,hits.length)
 assert(hits.every(h=>h.fragile&&d.broken.has(h.id)))
 assert.equal(hits.filter(h=>h.prop==="parasol").length,1)
 assert.equal(hits.filter(h=>h.prop==="table").length,4)
 assert(hits.filter(h=>h.prop==="chair").length>=4)
 // The next umbrella and the flower box remain intact. The facade is rigid.
 for(const [kind,u,v] of [["parasol",45.016,-18.502],["planter",45.017,-10.738]]){
   const [X,,Z]=square(null).P(u,0,v)
   assert(!d.broken.has(propKey(kind,X,Z)))
 }
 let wall
 for(let i=0;i<900&&!wall&&dot()<12;i++)wall=advance()
 assert.equal(wall?.kind,"budynek")
 exchangeDamage(d,saved)
}

// Transit fixtures are built on demand. Streaming the stop in twice must
// preserve the mesh keys without reinserting its physical pieces.
function shelterCheck(d){
 const g=new Batch(),panes=g.panes=new Batch(),f=new Batch(),solid=[]
 const scene={...d,stationLabels:new Map(),obstacle:o=>solid.push(o)}
 let shelters=0,racks=0
 for(const cell of [...d.grid.values()])for(const p of cell.props||[]){
   if(p.type!==1&&p.type!==2&&p.type!==16)continue
   const c={props:[{...p,built:false}]}
   solid.length=0
   for(let pass=0;pass<2;pass++){
     g.count=panes.count=0;g.parts=[];panes.parts=[]
     streetscape(scene,c,g,f,true)
     assert.equal(g.parts.length,solid.length)
     const ids=new Map(solid.map(o=>[identify(o),propType(o)]))
     for(const a of g.parts){
       assert.equal(ids.get(a.id),a.kind)
       assert.equal(a.id,objectKey([Math.round(a.x*100),Math.round(a.z*100),objects.indexOf(a.kind)]))
     }
     if(solid.some(o=>o.kind==="wiata")){
       assert.equal(ids.size,5)
       assert.equal(panes.parts.length,3)
       for(const a of panes.parts){
         assert.equal(ids.get(a.id),a.kind)
         assert(a.glass&&Math.abs(a.y-g.base)<.001)
         assert.equal(a.last-a.first,a.kind==="rack"?12:6)
       }
       shelters+=pass
     }else if(p.type===16&&solid.length){
       assert.equal(ids.size,3)
       racks+=pass
     }
   }
 }
 assert(shelters>400&&racks>175)
}

function cartCheck(d){
 for(const [site,rows] of [[22663,12],[11800,3],[25448,2],[38339,4],[62499,2]]){
   let far
   for(const detail of [false,true]){
     const g=new Batch(),shade=new Batch(),f=new Batch()
     g.panes=new Batch();shade.drape=d.ground;f.grade=d.ground;f.local=true
     building(g,shade,d,d.buildings[site],detail,f)
     const ids=new Set(),carts=[]
     for(const part of g.parts){
       if(!["rack","fence"].includes(part.kind))continue
       const o=d.at(part.x,part.z).solid.find(o=>propType(o)===part.kind&&identify(o)===part.id)
       if(!o&&part.kind==="fence")continue // Other fences are compound lines.
       assert(o&&!ids.has(part.id))
       ids.add(part.id)
       if(o.kind==="wózki")carts.push(part.id)
     }
     assert.equal(carts.length,rows)
     if(!detail)far=carts
     else assert.deepEqual(carts,far)
     const glass=(g.panes.parts||[]).filter(p=>p.glass)
     assert.equal(glass.length,detail&&site===22663?11:0)
     for(const pane of glass)assert(ids.has(pane.id)&&pane.last-pane.first===6)
   }
 }
}
