import {fixture,pois} from "./fixture.mjs"
import {chassis} from "./physics.js"
import {square} from "./civic.js"
import assert from "node:assert/strict"
let d=fixture(),F=square(null)
function run(x,z,a,target,kmh=53,start=11){
 let [X,,Z]=F.P(x,0,z),angle=a+.297
 let ax=Math.sin(angle),az=-Math.cos(angle)
 let p={x:X-ax*start,z:Z-az*start,a:angle}
 let impacts=[]
 let h=chassis(d,p,null,{impact:q=>impacts.push(q.kind)})
 p.vx=ax*kmh/3.6;p.vz=az*kmh/3.6
 for(let j=0;j<90;j++)h.update(1/60,{turn:0,back:false,forward:false,hand:false})
 console.log(target,impacts,+(Math.hypot(X-p.x,Z-p.z)).toFixed(2),kmh,Math.round(p.damage*100))
 assert.equal(impacts[0],target)
 assert(p.damage>.02)
 assert(Math.hypot(X-p.x,Z-p.z)>1.7)
}
run(-38.846,-25.347,-Math.PI/2,'pomnik')
run(31.944,33.316,Math.PI,'fontanna')
run(-2.086,30.778,Math.PI,'ogródek')
run(16.503,-17.389,0,'donica')
run(-33.783,27.184,Math.PI,'zegar')
run(39.292,39.441,Math.PI,'ławka',70,12)
run(45.595,38.489,-Math.PI/2,'schody',46,7)
let q=d.destination(pois[1])
assert.equal(q.site,1)
let hits=[],p={x:q.x,z:q.z,a:q.a},h=chassis(d,p,null,{impact:i=>hits.push(i.kind)})
for(let j=0;j<145;j++)h.update(1/60,{forward:true,turn:0,hand:false,back:false})
console.log("drive", hits, p.x,p.z,p.v)
assert.equal(hits.length,0)
