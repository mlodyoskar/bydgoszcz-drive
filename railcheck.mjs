import {fixture} from "./fixture.mjs"
import {near} from "./util.js"
import assert from "node:assert/strict"
import {Batch} from "./geo.js"
import {tramway} from "./railway.js"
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
console.log(JSON.stringify(max.sort((a,b)=>b[3]-a[3]).slice(0,6)),end.length,JSON.stringify(end.slice(0,5)))

// The memorial on Mostowa should sit in the cobbles at both detail levels.
// Check the emitted vertices to catch floating wires even without a mast.
const memorial=d.segments.filter(s=>s.memorial)
assert.equal(memorial.length,1)
assert(!d.lines.some(r=>r[3].some(id=>Math.abs(id)-1===index.get(memorial[0].r))))
function railHeight(s,detail){
 const g=new Batch()
 tramway(g,s,detail,d)
 assert(g.count>=12)
 let max=-Infinity,min=Infinity
 const a=g.buffer.xyz
 for(let i=0;i<g.count*5;i+=5){
  const h=a[i+1]-d.ground(a[i],a[i+2])
  max=Math.max(max,h);min=Math.min(min,h)
 }
 return {min,max}
}
for(const detail of [false,true]){
 const {min,max}=railHeight(memorial[0],detail)
 assert(min>0&&max<.02,"Mostowa must not have a live contact wire")
}
const live=d.segments.find(s=>s.tram&&s.wire?.length)
assert(live&&railHeight(live,true).max>5,"Trams must retain their overhead lines")
