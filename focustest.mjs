import {fixture,pois} from "./fixture.mjs"
import {populate} from "./decoration.mjs"
import {site} from "./focusHeritage.js"
import {chassis} from "./physics.js"
import {building} from "./architecture.js"
import {Batch} from "./geo.js"
import {collisions} from "./contact.js"
import assert from "node:assert/strict"
let d=fixture(),F=site(null)
for(let id of [935,47058])building(new Batch(),new Batch(),d,d.buildings[id],true,new Batch())
const point=(x,z,a)=>{let [X,,Z]=F.P(x,0,z);return {x:X,z:Z,a:.305+a}}
const u=(x,z)=>(x-1196)*Math.cos(.305)+(z-44)*Math.sin(.305)
const v=(x,z)=>(z-44)*Math.cos(.305)-(x-1196)*Math.sin(.305)
if(process.env.FULL)populate(d)
let total=0
for(let [n,x,z,a,stop] of [['in',72.23,-116.6,Math.PI+.0302,-34.2],['out',76.77,-45.1,.044,-113.4],['aisle',59.011,-27.774,Math.PI-.00258,75.2]]){
 let p=point(x,z,a),hits=[]
 let h=chassis(d,p,null,{impact:q=>hits.push(q.kind)})
 let minHead=100
 for(let j=0;j<800;j++){
  h.update(1/60,{forward:Math.abs(p.v)<13.7})
  minHead=Math.min(minHead,d.ceiling(p.x,p.z,p.y)-p.y)
  if((stop-z)*(stop-v(p.x,p.z))<=0)break
 }
 total+=Math.abs(v(p.x,p.z)-z)
 console.log(n,u(p.x,p.z).toFixed(2),v(p.x,p.z).toFixed(2),hits,p.v.toFixed(2),minHead.toFixed(2))
 assert.equal(hits.length,0);assert.ok(Math.abs(v(p.x,p.z)-stop)<.28);assert.ok(minHead>2.42)
}
let free=0,used=0,probe=collisions(d,null)
for(let b of d.buildings){
 if(!b.stalls)continue
 for(let [x,z,a,type] of b.stalls){
   let p={x,z,a:Math.PI*.5+a,y:d.ground(x,z)}
   probe.invalidate()
   let c=probe.hit(p)
   if(type==null){assert.ok(!c,'Free spot '+[b.index,x,z,c?.kind]);free++}
   else{assert.ok(c);used++}
 }
}
console.log('metres',total,'open',free,'occupied',used)
