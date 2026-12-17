import measured from "./gorzCrowns.json" with {type:"json"}
import {hash} from "./util.js"
// Peaks from the 2024 height survey supplement the national tree inventory.
// Insert them before physics and render batches take ownership of indices.
export function supplementTrees(d){
 const extra=new Map()
 for(const entry of measured){
   const c=d.at(entry[0],entry[1])
   if(!extra.has(c))extra.set(c,[])
   extra.get(c).push(entry)
 }
 for(const [c,trees] of extra){
   const prev=c.trees,idx=prev.length/3,m=idx+trees.length
   const positions=new Float32Array(m*3),types=new Uint8Array(m),radii=new Float32Array(m)
   positions.set(prev);if(c.kinds)types.set(c.kinds)
   for(let j=0;j<trees.length;j++){
    const [x,z,height,span]=trees[j]
    positions.set([x,z,height],(idx+j)*3)
    radii[idx+j]=span*.5
    types[idx+j]=hash(x*53,z*29)%3
   }
   c.kinds=types;c.radii=radii;c.treeN=m
   Object.defineProperty(c,"trees",{value:positions,configurable:true})
 }
 d.numTrees+=measured.length
}
