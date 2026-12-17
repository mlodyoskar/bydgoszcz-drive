import {fixture} from "./fixture.mjs"
import {populate} from "./decoration.mjs"
import {collisions} from "./contact.js"
import assert from "node:assert/strict"
const city=fixture(),probe=collisions(city,null)
populate(city)
const links=new Map()
let length=0,n=0,problems=0,bad=[]
for(let s of city.segments){
 if(!s.r.workId)continue
 let entry=links.get(s.r.workId)
 if(!entry)links.set(s.r.workId,entry={name:s.name,connected:s.a?.main,length:0,ends:[s.a?.e.length],maxGrade:0,objects:new Map()})
 entry.length+=s.len
 const a=Math.atan2(s.ux,-s.uz),N=Math.ceil(s.len/.25)
 let lastY=city.ground(s.x,s.z)
 for(let i=0;i<=N;i++){
   let x=s.x+s.ux*s.len*i/N,z=s.z+s.uz*s.len*i/N
   let y=city.ground(x,z),grade=Math.abs(y-lastY)/(s.len/N)
   lastY=y
   entry.maxGrade=Math.max(grade,entry.maxGrade)
   const sig=city.surface(x,z,y)
   const hit=probe.hit({x,z,y,a,bridge:sig.bridge,approach:sig.approach})
   const name=hit?.kind||city.blocking(x,z)||city.submerged(x,z)&&!city.onCrossing(x,z,y)&&"woda"
   if(name){
    problems++
    const obj=hit?.fixture
    if(!entry.objects.has(name))entry.objects.set(name,[x.toFixed(2),z.toFixed(2),obj?.x,obj?.z])
   }
   n++
 }
 if(s.last)entry.ends.push(s.b.e.length)
}
for(let [id,item] of links){
 const {name,connected,objects,ends,maxGrade}=item
 if(connected)length+=item.length
 if(!connected||objects.size||maxGrade>.184||process.env.DETAIL){
  console.log(id,name,Math.round(item.length),!!connected,ends,Math.round(maxGrade*100)+"%",...objects)
  if(!connected||objects.size||maxGrade>.184)bad.push(id)
 }
}
console.log("Restored",links.size,"ways,",Math.round(length),"m,",n,"probes,",problems,"hits,",bad.length,"problem ways")
assert.deepEqual(bad,[])
