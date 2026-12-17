import assert from "node:assert/strict"
import {fixture} from "./fixture.mjs"
import {populate} from "./decoration.mjs"
const d=fixture()
if(process.env.DETAIL)populate(d)
let started=performance.now(),failures=[],lengths=[],by=[],remote=[],unrelated=0,localBad=0
for(let p of d.addresses){
 const local=d.inGorz(p.x,p.z)
 if(process.env.LOCAL&&!local)continue
 let q=d.destination(p)
 if(!q||!d.clearPose(q,0)){failures.push(p);continue}
 let r=Math.hypot(q.x-p.x,q.z-p.z)
 lengths.push(r)
 if(local){
    if(q.s.name!==p.street)unrelated++
    by.push(r)
    if(!d.clearPose(q))localBad++
    if(r>66)remote.push([p.name,q.s.name,Math.round(r)])
 }
}
function distribution(a){
 a.sort((x,y)=>x-y)
 return {n:a.length,d:[.25,.5,.75,.9,.95,.99,1].map(p=>+a[Math.floor(p*(a.length-1))].toFixed(2))}
}
console.log({entire:distribution(lengths),local:distribution(by),localBad,unrelated,failed:failures.length,ms:Math.round(performance.now()-started)})
console.log(remote.slice(0,20))
if(failures.length)console.log(failures.slice(0,4))
assert(!failures.length&&!localBad)
