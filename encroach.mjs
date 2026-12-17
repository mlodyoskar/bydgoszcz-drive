import { mkdirSync as reportsFolder } from "node:fs"
reportsFolder("./reports",{recursive:true})
import {fixture,pois} from "./fixture.mjs"
import {collisions,frame,boundary} from "./contact.js"
import {clamp,contains,near} from "./util.js"
import fs from 'node:fs'
const d=fixture(),p=collisions(d,null),out=[],hist={},hitB=new Set()
for(let s of d.segments){
 if(!s.a?.main||s.cl>7||!d.at(s.x,s.z).houses.length&&!d.at(s.X,s.Z).houses.length)continue
 const a=Math.atan2(s.ux,-s.uz),cl=s.cl,tag=cl<4?"main":cl===4?"city":cl===5?"service":cl===6?"earth":"walk",N=Math.ceil(s.len/1.94)
 for(let j=0;j<N;j++){
  const t=(j+.5)/N,x=s.x+s.ux*s.len*t,z=s.z+s.uz*s.len*t
  for(let b of d.at(x,z).houses){
   if(b.pass>1.8)continue
   const [l,h,r,k]=b.bounds
   if(x<l-2.6||z<h-2.6||x>r+2.6||z>k+2.6)continue
   let f=frame({x,z,a}),q
   for(let loop of [b[3],...(b[4]||[])]){
    for(let i=0,m=loop.length-2;i<loop.length;m=i,i+=2){
     const u=boundary(f,loop[m],loop[m+1],loop[i],loop[i+1])
     if(u&&(!q||q.depth<u.depth))q=u
    }
   }
   if(!q&&(!contains(x,z,b[3])||b[4]?.some(v=>contains(x,z,v))))continue
   hitB.add(b.index)
   const cat=tag+'/'+s.flags+'/'+b[0]
   hist[cat]=(hist[cat]||0)+1
   out.push([s.name,s.flags,cl,+x.toFixed(1),+z.toFixed(1),b.index,b[0],b[1],b[2],+(q?.depth||8).toFixed(2),s.w])
  }
 }
}
console.log(hitB.size,out.length,Object.entries(hist).sort((a,b)=>b[1]-a[1]).slice(0,20))
fs.writeFileSync('./reports/encroach.json',JSON.stringify(out))
