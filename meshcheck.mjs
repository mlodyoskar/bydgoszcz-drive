import {fixture,pois} from './fixture.mjs'
import {plane} from './shell.js'
import {contains} from './util.js'
import assert from "node:assert/strict"
const d=fixture(),stats={count:0,new:0,faces:0,degenerate:0,zero:0,peak:0,empty:0,niemcz:0,n_m:0,span:0,low:0,below:0}
let trace=[]
for(let b of d.buildings){
 let [l,t,r,v]=b.bounds,x=(l+r)/2,z=(t+v)/2,n=contains(x,z,d.niemcz)
 if(n)stats.niemcz++
 if(b.form!==6)continue
 if(n)stats.n_m++
 let q=d.shape(b)
 stats.count++
 if(b.style&2048)stats.new++
 let max=0,min=1e5
 for(let arr of [q.roof,q.walls]){
  if(arr.length===0)stats.empty++
  for(let f of arr){
   stats.faces++
   let len=f[0].length
   if(len<3)stats.degenerate++
   let normal=plane(f[0])
   if(Math.hypot(...normal)<.5)stats.zero++
   for(let p of f)for(let [x,y,z] of p){
    assert(Number.isFinite(x+y+z))
    min=Math.min(min,y);max=Math.max(max,y)
    assert(x>l-6&&x<r+6&&z>t-6&&z<v+6,"unexpected vertex in "+b.index)
   }
  }
 }
 if(max<1.6){stats.low++;trace.push([b.index,max])}
 if(min<-.5)stats.below++
 stats.peak=Math.max(max,stats.peak)
}
console.log({stats,examples:trace.slice(0,6)})
assert.equal(stats.empty,0)
assert.equal(stats.degenerate,0)
