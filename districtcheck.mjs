import {fixture} from "./fixture.mjs"
import {populate} from "./decoration.mjs"
import {collisions} from "./contact.js"
import assert from "node:assert/strict"
const city=fixture(),probe=collisions(city,null)
populate(city)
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

