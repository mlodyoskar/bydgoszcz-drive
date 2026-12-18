import assert from "node:assert/strict"
import {chassis} from "./physics.js"
import {styles} from "./fittings.js"
function run(type,kmh,hz,height,sign=1,off=0,nitro=false){
 const z=-sign*3.23
 const o={x:off,z,r:.111,kind:"test",fragile:type}
 const c={houses:[],solid:type==='tree'?[]:[o],cars:[],trees:type==='tree'?[off,z,height]:[],water:[]}
 const city={at:()=>c,cover:(x,z,X,Z,fn)=>fn(c),height:()=>0,surface:()=>({y:0,kind:0})}
 const p={x:0,z:0,a:0},hits=[],car=chassis(city,p,null,{impact:q=>hits.push(q)})
 function pass(){
   car.reset();car.contacts.invalidate()
   p.vz=-sign*kmh/3.6;p.v=sign*kmh/3.6
   for(let i=0;i<Math.ceil(hz*1.5)&&-p.z*sign<4.2;i++)car.update(1/hz,{nitro})
 }
 pass()
 const event=hits[0]
 assert.equal(hits.length,1,type+" at "+kmh)
 assert.equal(event.prop,type)
 assert(event.fragile&&event.impulse>0)
 const retained=event.incident-event.impulse
 assert(retained>event.incident*.5&&p.vz*sign<0)
 assert.equal(city.broken.size,1)
 if(nitro)assert(p.injecting)
 if(kmh>19)assert(p.damage>0)
 if(off)assert(Math.abs(event.twist)>.00001)
 if(type==="tree")assert(c.felled.has(0))
 pass()
 assert.equal(hits.length,1)
 assert.equal(p.damage,0)
 return retained
}
let cases=0
for(let hz of [20,30,60,120,144])for(let type of Object.keys(styles)){
 for(let v of [5,35,70,200,481])for(let offset of [0,.737]){
    run(type,v,hz,16,1,offset);cases++
 }
 run(type,13,hz,17,-1);run(type,47,hz,8,1,.41,true);cases+=2
}
const curve=[3,9,16,23,29].map(h=>run("tree",70,60,h)*3.6)
assert(curve.every((v,i)=>!i||curve[i-1]>v))
console.log("Passed",cases,"impacts and repeat passes. Tree retention",curve.map(x=>+x.toFixed(2)))

// No scene is needed for these tests. The real parcel records, per-bay
// collisions and state lookup are shared with both levels of detail.
import {collisions} from "./contact.js"
import {panels} from "./breakLines.js"
import {identify} from "./fittings.js"
function passage(solid,v,vehicle=0){
 const cell={solid,trees:[],cars:[],houses:[],water:[]}
 const city={at:()=>cell,cover:(x,z,X,Z,f)=>f(cell),ground:()=>0}
 const p={x:0,z:2.33,a:0,y:0,omega:0,vx:0,vz:-v,vehicle}
 const events=[],solver=collisions(city,null,h=>events.push(h))
 const direct=solver.solve(p)
 return {events,p,city,solver,direct}
}
const hedge=()=>({x:-10,z:0,X:10,Z:0,r:.29,kind:"żywopłot",flags:4})
const fence=()=>({...hedge(),r:.12,kind:"ogrodzenie",flags:3})
for(const make of [hedge,fence]){
 const o=make()
 const {p,city,events,solver,direct}=passage([o],18)
 assert(!direct&&events.length>0&&events.length<panels(o).length)
 assert.equal(city.broken.size,events.length)
 assert(p.vz< -14&&p.z===2.33)
 assert(!city.broken.has(identify(panels(o)[0])))
 assert(!solver.hit(p))
 // Fresh parcel after leaving and returning to the same tile.
 city.at().solid=[make()]
 solver.invalidate()
 assert(!solver.hit(p))
 assert(!solver.solve(p))
 assert.equal(city.broken.size,events.length)
 p.x=7
 assert(solver.hit(p)?.fixture)
 const gentle=passage([make()],0)
 assert.equal(gentle.p.z,2.33)
 assert(!gentle.direct&&!gentle.events.length)
}
const slower=passage([fence()],5),faster=passage([fence()],20),heavy=passage([fence()],20,3)
assert(faster.events[0].impulse>slower.events[0].impulse)
assert(faster.events[0].impulse>heavy.events[0].impulse)
for(const [flags,kind] of [[5,"mur"],[6,"mur"],[7,"bariera"],[8,"ogrodzenie"]]){
 const {events,direct,p}=passage([{...fence(),flags,kind}],21)
 assert(direct&&direct.kind===kind&&!events.length&&p.vz>=0)
}
const patch=Array.from({length:42},(_,i)=>({x:.03*i-.61,z:0,r:.291,height:.64,kind:"krzew",fragile:"bush"}))
const dense=passage(patch,19)
assert(!dense.direct&&dense.p.z===2.33)
dense.solver.solve(dense.p)
assert(dense.p.vz< -12)
assert.equal(dense.events.length,patch.length)
assert.equal(dense.city.broken.size,patch.length)
console.log("Hedges, fence gaps, heavy vehicles, dense brush and hard walls OK")
