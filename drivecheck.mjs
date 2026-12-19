import assert from "node:assert/strict"
import {fixture,pois} from "./fixture.mjs"
import {populate} from "./decoration.mjs"
import {drives,approach,startFromView,arrivalMessage} from "./approaches.js"

const d=fixture()
populate(d)
assert.equal(pois.length,98)
assert.equal(drives.length,16)
const keys=new Set()
for(const point of drives){
  const key=point.key
  assert.match(key,/^[a-z0-9-]+$/)
  assert(!keys.has(key))
  keys.add(key)
  assert.equal(point.id,undefined)
  const open=startFromView(d,pois,"#jazda-"+key)
  assert.equal(open.point,point)
  assert.equal(open.pose.show,key==="twardowski")
  assert.equal(arrivalMessage(point).includes("okno"),key==="twardowski")
  for(let vehicle=0;vehicle<4;vehicle++){
    const pose=approach(d,point,vehicle)
    assert(pose,`${vehicle} cannot spawn at ${key}`)
    assert.equal(pose.vehicle,vehicle)
    assert(d.clearPose(pose,0),key)
    const {x,z,a}=pose
    const front=(point.x-x)*Math.sin(a)-(point.z-z)*Math.cos(a)
    const side=(point.x-x)*Math.cos(a)+(point.z-z)*Math.sin(a)
    assert(front>6&&front<45&&Math.abs(side)<1e-4,key)
    if(!vehicle)assert.deepEqual(pose,open.pose)
  }
}
for(const [name,index] of Object.entries({kossaka:51,rynek:1,niemcz:29,gersona:53})){
 const nav=startFromView(d,pois,"#jazda-"+name)
 assert.equal(nav.point,pois[index])
 assert(d.clearPose(nav.pose,0))
}
for(const key of ["", "#jazda-", "#jazda-%62istro","#jazda-Bistro","#jazda-bistro?x=3","#jazda-constructor","#jazda-__proto__","#jazda-0,43,0","#diagnostyka","#online"]){
 assert(!startFromView(d,pois,key))
}
console.log(keys.size,"starts x 4 vehicles, 4 standard destinations, 10 ignored fragments, 98 POIs unchanged")
