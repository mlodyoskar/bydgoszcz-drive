import {fixture} from "./fixture.mjs"
import {near} from "./util.js"
const d=fixture(),index=new Map(d.roads.map((r,i)=>[r,i]))
let n=0,num=0,total=0,max=[],water=0,grade=0,end=[],cnt=0
for(let s of d.segments){
 if(!s.tram||s.cl!==9)continue
 n++;total+=s.len
 const N=Math.ceil(s.len/2)
 let first
 for(let j=0;j<=N;j++){
  const t=j/N,x=s.x+t*s.ux*s.len,z=s.z+t*s.uz*s.len
  const y=d.tramY?.(s,x,z)??d.deckY(s,x,z)
  if(j===0)first=y
  const dy=Math.abs(y-first)
  let a=dy*N/s.len
  if(j&&a>.146){grade+=s.len/N;max.push([index.get(s.r),Math.round(x),Math.round(z),+a.toFixed(2),s.flags])}
  let l=d.ground(x,z)
  if(s.y!=null&&(s.first&&j===0||s.last&&j===N)&&Math.abs(l-y)>.4)end.push([index.get(s.r),Math.round(x),Math.round(z),+(l-y).toFixed(2)])
  if(s.y==null&&d.submerged(x,z))water++
  first=y;num++
 }
 if(s.wire)cnt++
}
console.log(n,Math.round(total),num,water,Math.round(grade),cnt)
console.log(JSON.stringify(max.sort((a,b)=>b[3]-a[3]).slice(0,6)),end.length,JSON.stringify(end),[...new Set(max.map(q=>q[0]))].join(','))
