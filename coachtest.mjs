import {assembly,bellows} from "./fleetwork.js"
import * as T from "three"
import assert from "node:assert/strict"
let m={mat:new T.MeshBasicMaterial(),glass:new T.MeshBasicMaterial(),shadow:new T.MeshBasicMaterial()}
let n=0
for(let i=-1;i<5;i++){
 let t=performance.now(),a=assembly(m,i>=0,Math.max(i,0))
 // Replay only the flagged GPU subranges. A service change and a brake
 // light can occur while invisible, then be drawn together on re-entry.
 const tracked=[]
 a.object.traverse(child=>{
   const attr=child.geometry?.attributes
   if(attr)for(const b of [attr.position.data,attr.tile]){
     tracked.push({b,copy:b.array.slice(),version:b.version})
   }
 })
 a.service(277)
 for(let u of [0,.5,1,.75,0]){
   a.update(u,u!==1,12,.18)
   if(u===1)a.service(306)
   for(const state of tracked){
     const {b,copy}=state
     if(b.version!==state.version){
       assert(b.updateRanges.length)
       for(const {start,count} of b.updateRanges){
         assert(start>=0&&count>0&&start+count<=b.array.length)
         copy.set(b.array.subarray(start,start+count),start)
       }
       b.clearUpdateRanges()
       state.version=b.version
     }
     assert.deepEqual(copy,b.array)
   }
 }
 let box=new T.Box3().setFromObject(a.object),tri=0
 a.object.traverse(child=>{
   if(!child.geometry)return
   tri+=child.geometry.attributes.position.count/3
   for(let val of child.geometry.attributes.position.data.array)if(!Number.isFinite(val))throw Error('wrong geometry')
 })
 console.log(i,'bounds',box.min.toArray().map(n=>n.toFixed(2)),box.max.toArray().map(n=>n.toFixed(2)),tri,Math.round(performance.now()-t))
 n+=tri
}
console.log("total",n)
