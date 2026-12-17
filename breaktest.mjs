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
