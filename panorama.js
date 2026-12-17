import * as T from "three"
import {terrainTile,groundSize} from "./horizon.js"
import {skyline,citySize,panoramaSurface} from "./skyline.js"

export function cityView(scene,d,world){
 const bytes=new Uint8Array(256*256),texture=new T.DataTexture(bytes,256,256,T.RedFormat)
 texture.needsUpdate=true
 const walls=panoramaSurface(texture)
 const root=new T.Group()
 root.name="Bydgoszcz z lotu ptaka"
 root.visible=false;scene.add(root)
 const blocks=new Map()
 let jobs=[],X=Infinity,Z=Infinity,rev=-1,alt=0
 function remove(o){
  if(!o)return
  root.remove(o);o.userData.dispose?.();o.geometry.dispose()
 }
 function hide(){
  if(!root.visible)return
  root.visible=false
  for(let {model} of blocks.values())remove(model)
  jobs.length=0;blocks.clear()
  X=Infinity;rev=-1
 }
 function update(x,z,y,force=false){
  root.visible=true
  if(rev!==world.revision()){
   rev=world.revision();bytes.fill(0)
   for(let [key] of world.loaded){
    let i=Math.round(key/10000),j=key-10000*i
    bytes[i+96+(j+96)*256]=255
   }
   texture.needsUpdate=true
  }
  if(force||Math.abs(alt-y)>210||Math.hypot(X-x,Z-z)>134){
   X=x;Z=z;alt=y;jobs=[]
   const extent=[8190,3350,1660]
   for(let [key,b] of blocks){
    if(Math.hypot(b.x-x,b.z-z)>extent[b.k]+(b.k===0?1220:510)){
     remove(b.model);blocks.delete(key)
    }
   }
   for(let k=0;k<3;k++){
    const step=k===0?groundSize:citySize
    const radius=extent[k]+step*.63
    const m=Math.ceil(radius/step)
    let w=Math.floor(x/step),l=Math.floor(z/step)
    for(let i=w-m;i<=w+m;i++)for(let j=l-m;j<=l+m;j++){
     let key=(i+120)*1000+j+k*1000000
     if(blocks.has(key))continue
     const cx=(i+.5)*step,cz=(j+.5)*step
     const dist=Math.hypot(cx-x,cz-z)
     if(dist>radius)continue
     const score=k===0?Math.max(0,dist-1960)*.417:dist*(k===1?1:1.381)
     jobs.push({x:cx,z:cz,k,i,j,key,score,dist})
    }
   }
   jobs.sort((a,b)=>b.score-a.score)
  }
  const start=performance.now()
  while(jobs.length){
   const b=jobs[jobs.length-1]
   if(!force&&performance.now()-start>3.32)break
   jobs.pop()
   const {i,j,k}=b
   b.model=k===0?terrainTile(d,i,j):skyline(d,i,j,walls,k===2)
   blocks.set(b.key,b)
   if(b.model)root.add(b.model)
  }
 }
 return {root,update,hide,blocks,status:()=>[jobs.length,blocks.size,root.children.length]}
}

