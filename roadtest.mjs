import {fixture,pois} from "./fixture.mjs"
import {populate} from "./decoration.mjs"
import {collisions} from "./contact.js"
import assert from "node:assert/strict"
const d=fixture()
populate(d)
const start=d.destination(pois[0])
const probe=collisions(d,null)
for (const target of [29,1,18,14,24,21,6,9,22,32,51,52,53,54,55,56]){
  const r=d.route(start.x,start.z,pois[target],d.ground(start.x,start.z))
  assert(r?.length)
  let length=0,steps=0,issues=[]
  for(let i=1;i<r.length;i++){
    const {x,z}=r[i-1],{x:X,z:Z}=r[i]
    const len=Math.hypot(X-x,Z-z)
    if(len<.1)continue
    length+=len
    const a=Math.atan2(X-x,z-Z)
    for(let j=2.3;j<len-2.3;j+=1.25){
       const u=x+(X-x)*j/len,v=z+(Z-z)*j/len
       const pose={x:u,z:v,a,...d.surface(u,v)}
       const issue=probe.hit(pose)
       if(issue)issues.push([issue.kind,Math.round(u),Math.round(v)])
       steps++
    }
  }
  console.log(pois[target].name,Math.round(length),"m",steps,"samples",issues.length,"contacts",issues.slice(0,3))
}
