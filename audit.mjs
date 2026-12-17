import { mkdirSync as reportsFolder } from "node:fs"
reportsFolder("./reports",{recursive:true})
import {populate} from "./decoration.mjs"
import {fixture,pois} from "./fixture.mjs"
import {collisions,frame} from "./contact.js"
import {clamp,near} from "./util.js"
import fs from 'node:fs'
const d=fixture(),probe=collisions(d,null)
if(process.env.DETAIL)populate(d)
const tally={},issues=[],metrics=new Map(),step=+process.argv[2]||1
const numbers=new Map(d.roads.map((r,i)=>[r,i]))
let n=0,faults=0,names={},tot=0
for(let s of d.segments){
 if(!s.a?.main||s.cl>7)continue
 const a=Math.atan2(s.ux,-s.uz),cl=s.cl,tag=cl<4?"main":cl===4?"city":cl===5?"service":cl===6?"earth":"walk"
 let stat=tally[tag]??={positions:0,len:0,fail:0,edge:0}
 const N=Math.ceil(s.len/step),dl=s.len/N
 for(let j=0;j<N;j++){
  const t=(j+.5)/N,x=s.x+s.ux*s.len*t,z=s.z+s.uz*s.len*t
  const y=s.y!=null?d.deckY(s,x,z):d.ground(x,z)
  let sf=d.surface(x,z,y),p={x,z,a,y,bridge:s.y!=null?s:sf.bridge,approach:sf.approach}
  let raw=probe.hit(p)
  let fault=raw?.kind||d.blocking(x,z)||(!p.bridge&&d.submerged(x,z)&&!d.onCrossing(x,z,y)?'woda':false)
  n++;stat.positions++;stat.len+=dl;tot+=dl
  if(!fault)continue
  if(fault==='granica'){stat.edge+=dl;continue}
  faults++;stat.fail+=dl;stat[fault]=(stat[fault]||0)+dl
  let nearest=1e5,B=-1
  for(let b of d.at(x,z).houses){
    let r=b[3],dt
    for(let i=0,k=r.length-2;i<r.length;k=i,i+=2){
      let q=near(x,z,r[k],r[k+1],r[i],r[i+1])
      if(q.d<nearest){nearest=q.d;B=b.index}
    }
  }
  let id=numbers.get(s.r),key=[id,B,fault].join("-")
  let res=metrics.get(key)
  if(!res){
    res={id,cl,flags:s.flags,name:s.name,B,x:+x.toFixed(2),z:+z.toFixed(2),a:+a.toFixed(3),fault,L:0,depth:0,start:s.offset+t*s.len,stop:0,max:s.r.length,seg:s.index}
    issues.push(res);metrics.set(key,res)
  }
  res.stop=s.offset+t*s.len
  res.L+=dl
  if(raw?.depth>res.depth)res.depth=raw.depth
 }
}
for(let c of Object.values(tally))for(let k in c)c[k]=Math.round(c[k]*10)*.1
console.log(n,JSON.stringify(tally))
console.log("issues",issues.length)
fs.writeFileSync(process.env.DETAIL?'./reports/inspectfull.json':'./reports/inspect.json',JSON.stringify(issues))
