import {fixture} from "./fixture.mjs"
import {itineraries} from "./itinerary.js"
import {near,clamp} from "./util.js"
const d=fixture(),lines=itineraries(d)
let total=0,bad=0,problems=new Map()
for(let r of lines){
 let L=r.rail?6.941:11.937
 for(let a=L/2;a<r.length-L/2;a+=2.2){
  let q=r.position(a,r.rail?5.938:5.964)
  for(let f of [-1,0,1])for(let s of [-1,1]){
    let u=f*L*.5,w=s*(r.rail?1.138:1.215)
    let x=q.x+q.ux*u-q.uz*w,z=q.z+q.uz*u+q.ux*w,y=q.y+q.slope*u
    let reason=d.blocking(x,z)
    let top=d.ceiling(x,z,y)
    if(top<y+(r.rail?3.322:3.164))reason="ceiling"
    if(d.submerged(x,z)&&!q.s.line&&!q.s.r.deck&&!d.onCrossing(x,z,y))reason="river"
    total++
    if(!reason)continue
    bad++
    let k=Math.round(x/8)+','+Math.round(z/8)
    if(!problems.has(k))problems.set(k,{r:r.number,id:r.id,t:Math.round(a),x:Math.round(x),z:Math.round(z),y:y.toFixed(1),kind:reason,ct:0})
    problems.get(k).ct++
  }
 }
}
console.log('body',total,bad,problems.size)
for(let p of Array.from(problems.values()).sort((a,b)=>b.ct-a.ct))console.log(Object.values(p).join(' '))
