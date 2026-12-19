import {handheld,compact} from "./device.js"
import * as T from "three"
import {freeze} from "./range.js"
import {terrainTile,groundSize} from "./horizon.js"
import {skyline,citySize,panoramaSurface} from "./skyline.js"

// Distances are in metres from the driver. City cells have a 160 m side,
// every backdrop parcel belongs to exactly one of those cells.
const street=handheld?[1160,860,550]:[1820,1580,1230]
const flight=handheld?(compact?[3250,1690,750]:[5250,2320,1040]):[10150,4770,2220]
const width=[groundSize,citySize*2,citySize]
function quality(k,r,road,prior=-1){
 const margin=k===0?670:180
 const a=k===0?3700:k===1?2020:1370,b=k===0?7250:3460
 if(road)return k===2?0:1
 if(r<a+(prior===0?margin:0))return 0
 return r<b+(prior===1?margin:0)?1:2
}
// A fallen tree may be beyond the near meshes in multiplayer. Keep the
// cached canopy in sync even when only the set of damaged objects changed.
function treeLosses(d,i,j){
 let n=0
 for(let x=2*i;x<2*i+2;x++)for(let z=2*j;z<2*j+2;z++){
  n+=d.grid.get(x*10000+z)?.felled?.size||0
 }
 return n
}
export function cityView(scene,d,world,camera){
 const bytes=new Uint8Array(256*256),texture=new T.DataTexture(bytes,256,256,T.RedFormat)
 texture.needsUpdate=true
 const walls=panoramaSurface(texture)
 const root=new T.Group()
 root.name="Bydgoszcz · horyzont"
 root.visible=false;scene.add(root)
 // The detail in a 128 px mirror or reflection probe comes from the
 // street meshes. Keep the distant decorative layer out of those passes.
 camera?.layers.enable(1)
 const blocks=new Map()
 let jobs=[],X=Infinity,Z=Infinity,rev=-1,alt=0,driving=false,broken=0
 const forward=new T.Vector3()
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
 function update(x,z,y,force=false,road=false){
  // Crossing the flight threshold used to discard even the nearby tree
  // meshes. Keep matching parcels and retain the old surface until the
  // replacement is ready, with the same target LOD as a fresh view.
  const transition=driving!==road
  driving=road
  root.visible=true
  if(rev!==world.revision()){
   rev=world.revision();bytes.fill(0)
   for(let [key] of world.loaded){
    let i=Math.round(key/10000),j=key-10000*i
    bytes[i+96+(j+96)*256]=255
   }
   texture.needsUpdate=true
  }
  const damage=world.wrecks?.treeRevision?.()??d.broken?.size??0
  if(force||transition||damage!==broken||Math.abs(alt-y)>210||Math.hypot(X-x,Z-z)>(road?98:144)){
   broken=damage
   X=x;Z=z;alt=y;jobs=[]
   const extent=road?street:flight
   if(camera)camera.getWorldDirection(forward)
   for(let [key,b] of blocks){
    const margin=transition?width[b.k]*.7072:width[b.k]*.94+172
    if(Math.hypot(b.x-x,b.z-z)>extent[b.k]+margin){
     remove(b.model);blocks.delete(key)
    }
   }
   for(let k=0;k<3;k++){
    const step=width[k],radius=extent[k]+step*.7072
    const m=Math.ceil(radius/step)
    let w=Math.floor(x/step),l=Math.floor(z/step)
    for(let i=w-m;i<=w+m;i++)for(let j=l-m;j<=l+m;j++){
     const cx=(i+.5)*step,cz=(j+.5)*step
     const dist=Math.hypot(cx-x,cz-z)
     if(dist>radius)continue
     const key=(i+120)*1000+j+k*1000000,old=blocks.get(key)
     const level=Math.max(quality(k,dist,road,transition?-1:old?.level),handheld&&dist>650?1:0)
     const loss=k===2?treeLosses(d,i,j):0
     if(old?.level===level&&old.loss===loss)continue
     const ahead=((cx-x)*forward.x+(cz-z)*forward.z)/Math.max(dist,1)
     const near=k===0?Math.max(0,dist-1360)*.417:dist*(k===1?1:1.381)
     const score=near*(1.12-.46*ahead)+(old?1200:0)
     jobs.push({x:cx,z:cz,k,i,j,key,score,level,loss})
    }
   }
   jobs.sort((a,b)=>b.score-a.score)
  }
  const start=performance.now(),budget=road?(world.streaming() ? .64 : 1.63):2.83
  while(jobs.length){
   if(!force&&performance.now()-start>budget)break
   const b=jobs.pop(),{i,j,k,level}=b
   b.model=k===0?terrainTile(d,i,j,1<<level,texture):skyline(d,i,j,walls,k===2,level,k===1?2:1)
   remove(blocks.get(b.key)?.model)
   blocks.set(b.key,b)
   if(b.model){
    if(camera)b.model.layers.set(1)
    freeze(b.model)
    root.add(b.model)
   }
  }
 }
 const drive=(x,z,force=false)=>update(x,z,0,force,true)
 return {root,update,drive,hide,blocks,pending:()=>jobs.length>0,status:()=>[jobs.length,blocks.size,root.children.length]}
}
