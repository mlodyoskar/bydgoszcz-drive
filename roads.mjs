import { mkdirSync as reportsFolder } from "node:fs"
reportsFolder("./reports",{recursive:true})
import {fixture,pois} from "./fixture.mjs"
import {collisions,frame} from "./contact.js"
import {clamp} from "./util.js"
import fs from 'node:fs'
const d=fixture(),probe=collisions(d,null)
const stats={},samples={},full=[],grades=[],step=+process.argv[2]||4
let n=0,faults=0,names={},tot=0
for(let s of d.segments){
 if(!s.a?.main||s.cl>7||s.flags&8192)continue
 const a=Math.atan2(s.ux,-s.uz),cl=s.cl,tag=cl<4?"main":cl===4?"city":cl===5?"service":cl===6?"earth":"walk"
 let c=stats[tag]??={positions:0,len:0,grade:0,steep:0,fail:0}
 const N=Math.ceil(s.len/step),dl=s.len/N
 let prev=s.y??d.ground(s.x,s.z)
 for(let j=0;j<N;j++){
  const t=(j+.5)/N,x=s.x+s.ux*s.len*t,z=s.z+s.uz*s.len*t
  const y=s.y!=null?d.deckY(s,x,z):d.ground(x,z)
  const Y=s.y!=null?d.deckY(s,x+s.ux*dl/2,z+s.uz*dl/2):d.ground(x+s.ux*dl/2,z+s.uz*dl/2)
  let grad=Math.abs(prev-Y)/dl
  if(grad>.12){c.grade+=dl;if(grad>.18)c.steep+=dl;if(cl<6)grades.push([+grad.toFixed(3),tag,s.name,+x.toFixed(1),+z.toFixed(1),+prev.toFixed(1),+Y.toFixed(1),s.flags])}
  prev=Y
  let sf=d.surface(x,z,y),p={x,z,a,y,bridge:s.y!=null?s:sf.bridge,approach:sf.approach}
  let fault=probe.hit(p)?.kind||d.blocking(x,z)||(!p.bridge&&d.submerged(x,z)&&!d.onCrossing(x,z,y)?'woda':false)
  n++;c.positions++;c.len+=dl;tot+=dl
  if(fault){
   faults++;c.fail+=dl
   c[fault]=(c[fault]||0)+dl
   let ex=[s.name,s.cl,s.flags,Math.round(x),Math.round(z),fault]
   if(s.name&&s.cl<5)(samples[fault]??=[]).push(ex)
   full.push(ex)
  }
 }
}
for(let c of Object.values(stats))for(let k in c)c[k]=Math.round(c[k])
grades.sort((a,b)=>b[0]-a[0])
fs.writeFileSync('./reports/roadissues.json',JSON.stringify({samples,full,grades}))
console.log(JSON.stringify({n,km:Math.round(tot/1000),stats,grades:grades.slice(0,6)}))
