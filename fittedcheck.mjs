import {botanic} from "./parkGarden.js"
import {shopSigns} from "./kossakaShop.js"
import {gorzHistoryLabels} from "./gorzHistory.js"
import {hospitalsLabels} from "./hospitals.js"
import {waterTowerLabels} from "./water-tower.js"
import {philharmonicLabels} from "./philharmonic.js"
import {fordonLabels} from "./fordon.js"
import {stationLabels} from "./station.js"
import {fixture} from "./fixture.mjs"
import {building} from "./architecture.js"
import {Batch} from "./geo.js"
import {gdanskaLabels} from "./gdanska.js"
import assert from "node:assert/strict"
import {identify} from "./fittings.js"
import {breakData,objectKey,applyBreak} from "./net/damage.js"
import {collisions} from "./contact.js"
import {leisure} from "./gorzLeisure.js"

const d=fixture()
d.legend=new Map();d.stationLabels=new Map();gdanskaLabels(d,[])
stationLabels(d,[])
shopSigns(d,[])
gorzHistoryLabels(d,[])
hospitalsLabels(d,[])
waterTowerLabels(d,[])
philharmonicLabels(d,[])
fordonLabels(d,[])
// Validate the detailed frame and the far mesh against the very same key.
const fixtures=[...new Set([...d.grid.values()].flatMap(c=>c.solid.filter(o=>o.panels||o.kind==="szlaban"&&o.fragile)))]
const parts=fixtures.flatMap(o=>o.panels||[o])
const modes=[]
// The two negative IDs cover the separate botanical garden batches.
for(let detail of [false,true]){
 let sink=new Map()
 for(let id of [61168,25788,64425,8718,22202,22204,1078,4557,5816,5834,38206,38207,6179,55741,55742,25051,62630,5768,5762,6184,6527,5749,69982,5833,0,1508,50,-1,-2]){
  const g=new Batch(),panes=new Batch(),shade=new Batch(),f=new Batch()
  g.panes=panes;shade.drape=d.ground
  if(!id)leisure(g,d,detail)
  else if(id<0)botanic(g,d,{botanic:[-id]},detail,f)
  else building(g,shade,d,d.buildings[id],detail,f)
  for(const p of g.parts||[]){
    if(p.kind==='fence'||p.kind==='post'){
      assert(!sink.has(p.id),'duplicate mesh '+id+' '+p.id)
      sink.set(p.id,{ix:id,first:p.first,last:p.last})
      let data=g.buffer.xyz
      for(let j=p.first*5;j<p.last*5;j++){
        assert(Number.isFinite(data[j]))
        if(j%5===0)assert(Math.hypot(data[j]-p.x,data[j+2]-p.z)<3.87,"unrelated geometry "+id+" "+p.id)
      }
    }
  }
 }
 const unmatched=parts.filter(p=>!sink.has(identify(p)))
 assert(!unmatched.length,"missing panel "+(unmatched.length?identify(unmatched[0]):""))
 modes.push(sink)
}
// Exercise both normals of every piece, including the remote observer.
let keys=new Set(),hits=0,probes=0
for(let item of fixtures){
 const sections=item.panels||[item]
 for(let piece of sections){
   const {x,z,X=x,Z=z}=piece
   const id=identify(piece),cx=(x+X)/2,cz=(z+Z)/2,length=Math.hypot(X-x,Z-z)
   assert(!keys.has(id),"duplicate "+id);keys.add(id)
   for(let sign of [1,-1]){
     let ux=length?(Z-z)/length*sign:0,uz=length?(x-X)/length*sign:sign,a=Math.atan2(ux,-uz)
     let pose=t=>({x:cx+ux*t,z:cz+uz*t,y:d.ground(cx,cz),a,omega:0,vx:ux*22,vz:uz*22,vehicle:0})
     const events=[],c={houses:[],solid:[item],cars:[],trees:[],water:[]}
     const city={at:()=>c,ground:d.ground,cover:(x,z,X,Z,fn)=>fn(c)}
     const p=pose(-2.218),solver=collisions(city,null,h=>events.push(h))
     const direct=solver.solve(p)
     assert(!direct,"blocked "+id+" "+direct?.kind)
     assert(events.some(e=>e.id===id),"missing hit "+id)
     assert(!solver.solve(p)&&!solver.hit(p),"hit twice "+id)
     assert(p.vx*ux+p.vz*uz>8)
     assert(events.every(e=>objectKey(breakData(e))===e.id))
     for(const o of sections)o.broken=false;const remote={at:()=>c,ground:d.ground,cover:city.cover}
     for(const hit of events)applyBreak(remote,{impact(){}},p,breakData(hit),true)
     assert(!collisions(remote,null).hit(pose(-2.218)),"remote blocks gap "+id)
     for(const o of sections)o.broken=false
     hits+=events.length;probes++
   }
 }
}
assert(parts.length>=1193)
assert.equal(probes,parts.length*2)
assert(hits>=probes)
for(const m of modes)for(const k of keys)assert(m.has(k),'missing mesh '+k)
console.log(fixtures.length,"individual layouts,",parts.length,"panels and gates,",probes,"direct and remote impact probes passed at both levels of detail")
