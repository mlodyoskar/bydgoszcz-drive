import {fixture,pois} from "./fixture.mjs"
import {chassis} from "./physics.js"
import assert from "node:assert/strict"
const d=fixture()
const distances=[]
for(const hz of [30,60,120,144])for(const vehicle of [0,1,2]){
 let dest=d.destination(pois[57])
 assert.equal(dest.site,57)
 let {x,z,a}=dest,p={x,z,a,vehicle},hits=[],jumps=[]
 let model=chassis(d,p,null,{impact:q=>hits.push(q.kind),touchdown:q=>jumps.push(q)})
 let peak=0,lift=false
 for(let j=0;j<hz*6&&!jumps.length;j++){
  model.update(1/hz,{forward:true})
  assert(Number.isFinite(p.y+p.v+p.vy+p.pitch+p.bank))
  lift||=p.air
  peak=Math.max(peak,p.y)
 }
 assert.deepEqual(hits,[])
 assert(lift&&!p.air&&peak>71.8)
 assert.equal(jumps.length,1)
 let {distance,apex,time,speed}=jumps[0]
 assert(distance>(vehicle===2?29:16)&&distance<(vehicle===2?34:20))
 assert(apex>1.1&&time>1.12&&speed>5)
 distances[vehicle]??=distance
 assert(Math.abs(distances[vehicle]-distance)<.001)
 model.reset()
 assert(!p.air&&!p.jump&&p.vy===0)
}
console.log("Skatepark 12/12, 30–144 Hz",distances.map(v=>+v.toFixed(3)))
