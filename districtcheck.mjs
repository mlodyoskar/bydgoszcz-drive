import {fixture} from "./fixture.mjs"
import {populate} from "./decoration.mjs"
import {collisions} from "./contact.js"
import assert from "node:assert/strict"
const city=fixture(),probe=collisions(city,null)
populate(city)
// Grid corner cache entries must distinguish positions 128 m apart,
// including negative coordinates, both terrain triangles and revisits.
for(const [x,z] of [[-1560.2,1555.1],[-1560.1,1555.9],[-1651.8,1614.7],[0,0],[128,-128],[0,0]]){
 for(const shift of [0,128,-128,0]){
  const X=x+shift,Z=z-shift,u=Math.floor(X/2)*2,v=Math.floor(Z/2)*2
  const a=(X-u)*.5,b=(Z-v)*.5,h=city.terrainY
  const expected=a>b?h(u,v)*(1-a)+h(u+2,v+2)*b+h(u+2,v)*(a-b)
                     :h(u,v)*(1-b)+h(u+2,v+2)*a+h(u,v+2)*(b-a)
  assert.equal(city.drawY(X,Z),expected)
 }
}
const stat={regular:0,blue:0,ev:0,occupied:0,free:0,hatch:0,measured:0,other:0}
const issues=[]
function sample(x,z,a){
  probe.invalidate()
  return probe.hit({x,z,a,y:city.ground(x,z)})?.kind
}
for(const b of city.buildings)for(let {x,z,ux,uz,role,type} of b.shopBays||[]){
 let car=type!=null,a=Math.atan2(ux,-uz),hit=sample(x,z,a)
 let key=role==="blue"||role==="ev"||role==="hatch"?role:"regular"
 stat[key]++
 if(key!=="hatch")stat[car?'occupied':'free']++
 if(car?hit!=="auto":!!hit)issues.push([b.index,role,x,z,hit])
}
for(const p of city.districtCars){
 const {x,z,a}=p,kind=sample(x,z,a)
 if(kind!=="auto")issues.push(["centre",x,z,kind])
 stat.measured++
}
let counts=[0,0]
for(const b of city.residentBays){
 let hit=sample(b.x,b.z,b.a)
 if(b.occupied?hit!=="auto":!!hit)issues.push(["parking",b.x,b.z,b.a,hit])
 counts[b.occupied]++
}
console.log("Resident bays – free and occupied",counts)
assert.ok(counts[0]>300&&counts[1]>200)
// Check whether another model already occupies the candidate position.
for(const cell of city.grid.values()){
 if(!cell.cars.length)continue
 cell.cars=cell.cars.filter(p=>!p.surveyed)
}
for(const {x,z,a} of city.districtCars){
 let issue=sample(x,z,a)
 if(issue)issues.push(['duplicate',x,z,issue])
}
console.log("Górzyskowo parking",stat,"conflicts",issues.length,issues.slice(0,12))
assert.equal(issues.length,0)
assert.ok(stat.measured>450&&stat.free>250&&stat.occupied>150)

import {sides} from "./gorzFlatsShell.js"
import {residences} from "./gorzFlatsData.js"
import {palette} from "./gorzFlatsPalette.js"
import {estatePalette} from "./gorzFlatsEstate.js"
import {layout} from "./gorzFlatsPlan.js"
import {ApartmentFront} from "./gorzFlatsMaterial.js"

// Verify positions against the six entrance axes on the estate plan.
const id=4771,block=city.buildings[id],skin=palette(block,residences[id])
estatePalette(skin,id)
skin.entranceEdge=skin.primary
const expected={2:[7.5],11:[4.9,18.4,31.9],13:[7.8,19.6]}
for(const [i,[x,z,X,Z,h]] of sides(city,block).list.entries()){
 const l=Math.hypot(X-x,Z-z)
 if(l<1.53)continue
 const f=new ApartmentFront(null,city,block,skin,x,z,X,Z,l,h,true)
 f.face=i;f.grade=0;f.survey()
 const {cols,balconies}=layout(f),entries=cols.filter(c=>c.door)
 assert.deepEqual(entries.map(c=>Number(c.u.toFixed(2))),expected[i]||[])
 if(!entries.length)continue
 assert.equal(balconies.length,0)
 for(const col of entries){
   assert(col.vestibule&&Math.abs((col.a+col.e)*.5-col.u)<1e-5)
   const [X,,Z]=f.p(col.u,0,1.612)
   const collisions=city.at(X,Z).solid.filter(o=>o.kind==="wiatrołap"&&Math.hypot(.5*(o.x+o.X)-X,.5*(o.z+o.Z)-Z)<.01)
   assert.equal(collisions.length,1)
 }
}
console.log("Kossaka 51: four street and two garden vestibules agree with the stair windows and solid geometry")

