import {assembly,bellows} from "./fleetwork.js"
import * as T from "three"
let m={mat:new T.MeshBasicMaterial(),glass:new T.MeshBasicMaterial(),shadow:new T.MeshBasicMaterial()}
let n=0
for(let i=-1;i<5;i++){
 let t=performance.now(),a=assembly(m,i>=0,Math.max(i,0))
 a.service(277)
 for(let u of [0,.5,1,.75,0])a.update(u,true,12,.18)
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
