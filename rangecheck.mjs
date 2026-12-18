import assert from "node:assert/strict"
import * as T from "three"
import {Batch} from "./geo.js"
import {terrainTile,groundSize} from "./horizon.js"
import {recordPart} from "./fittings.js"
import {breakage} from "./falling.js"
import {partition} from "./range.js"
import {cityView} from "./panorama.js"

// Every triangle has exactly one owner even when it crosses a partition.
// Clipping one group must not affect its neighbour, or the next view.
const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,1950)
const x=-248,z=77,ground=(x,z)=>Math.sin(x*.1)+Math.cos(z*.03)
const cell={i:-2,j:0,b:[],trees:[x,z,16,x+30,z+17,9]}
const d={grid:new Map([[-20000,cell]]),broken:new Set(),ground,terrainY:ground,airCodes:[],groundCodes:[]}
for(const count of [12,12000,29000,80100]){
 const b=new Batch(),group=new T.Group()
 for(let n=0;n<count;n++){
  const u=-320+(n%160),v=(n*31%161)
  b.tri([u,1,v],[u+2,1,v],[u,2,v+2])
 }
 recordPart(b,0,x,z,"lamp",null,1)
 const mesh=b.build(new T.MeshBasicMaterial(),group,true,true,o=>partition(o,cell,true))
 const p=mesh.geometry.attributes.position
 const seen=new Uint8Array(p.count),vec=new T.Vector3()
 assert.equal(group.children.length,count<12000?1:count<29000?4:count<80100?9:16)
 for(const child of group.children){
  const g=child.geometry
  assert.equal(g.attributes.position,p)
  for(let n=0;n<(g.index?.count||p.count);n++){
   const k=g.index?.array[n]??n
   assert.equal(k%3,n%3)
   assert.equal(seen[k]++,0)
   vec.fromBufferAttribute(p,k)
   assert(g.boundingBox.containsPoint(vec)&&g.boundingSphere.containsPoint(vec))
  }
  camera.position.set(x,5,z+613)
  camera.lookAt(x,0,z+1200);camera.updateMatrixWorld()
  child.onBeforeRender(null,scene,camera,g)
  assert.equal(g.drawRange.count,0)
  camera.lookAt(x,0,z);camera.updateMatrixWorld()
  child.onBeforeShadow(null,child,camera,camera,g)
  assert.equal(g.drawRange.count,Infinity)
 }
 assert(seen.every(v=>v===1))
 const wrecks=breakage(scene,d)
 wrecks.bind(group)
 const id=mesh.userData.fittings[0].id
 assert.equal(wrecks.visible.get(id).length,1)
 wrecks.impact({fragile:true,id,prop:"lamp"},{},true)
 assert(!wrecks.visible.has(id))
 for(let i=0;i<p.count;i++)assert.equal(p.getX(i),x)
 wrecks.unbind(group)
}

// Crossing a slab boundary in one block must preserve vertex addresses.
// The five faces share four unique terrain samples.
{
 const batch=new Batch(),group=new T.Group()
 for(let n=0;n<125;n++)batch.tri([0,0,0],[1,0,0],[0,0,1])
 let calls=0
 batch.drape=(x,z)=>{calls++;return x+z}
 batch.block(10,5,20,2,4,6,0xc0c0c0,-23)
 assert.equal(calls,4)
 const g=batch.build(new T.MeshBasicMaterial(),group).geometry
 const {position:p,tile}=g.attributes
 assert.equal(p.count,405)
 assert.equal(p.getY(375),35)
 assert.equal(p.getY(381),31)
 assert.equal(p.getY(404),41)
 assert.equal(tile.getX(374),19)
 assert.equal(tile.getX(375),-23)
 assert.equal(tile.getX(404),-23)
 g.dispose()
}

// All terrain levels must share the same perimeter, with consistent
// winding, no interior holes and the same projected area.
const sizes=[],edges=[]
for(const stride of [1,2,4]){
 const tile=terrainTile(d,-1,0,stride),g=tile.geometry
 const p=g.attributes.position,indices=g.index.array
 let area=0
 const hits=new Map()
 for(let k=0;k<indices.length;k+=3){
  const a=indices[k],b=indices[k+1],c=indices[k+2]
  const da=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))
  assert(da>0)
  area+=da/2
  for(const [u,v] of [[a,b],[b,c],[c,a]]){
   const key=Math.min(u,v)*p.count+Math.max(u,v)
   hits.set(key,(hits.get(key)||0)+1)
  }
 }
 assert.equal(area,groundSize**2)
 assert([...hits.values()].every(n=>n===1||n===2))
 const boundary=[...hits].filter(([,n])=>n===1).map(([id])=>id).sort()
 if(stride===1)edges.push(...boundary)
 assert.deepEqual(boundary,edges)
 sizes.push(indices.length/3)
 tile.userData.dispose();g.dispose()
}
assert(sizes[0]>sizes[1]&&sizes[1]>sizes[2])

// Remote tree damage at a fixed camera position must expire a cached
// skyline tile, even when the detailed city layer is unchanged.
const world={revision:()=>0,loaded:new Map(),streaming:()=>false}
const pan=cityView(scene,d,world,camera)
pan.drive(x,z,true)
const trees=()=>pan.root.children.find(o=>o.name.startsWith("Zadrzewienie"))
// Switching between ground and flight preserves compatible parcels and
// their damage state. The return trip leaves no distant terrain resident.
const parcelState=()=>[...pan.blocks].map(([key,b])=>[key,b.level]).sort((a,b)=>a[0]-b[0])
const road=parcelState(),cached=trees()
pan.update(x,z,230,true)
assert(pan.blocks.size>road.length)
assert.equal(trees(),cached)
pan.drive(x,z,true)
assert.deepEqual(parcelState(),road)
assert.equal(trees(),cached)
const before=trees().geometry.index.count
cell.felled=new Set([0]);d.broken.add("tree")
for(let i=0;i<30;i++){
 pan.drive(x,z)
 if(!pan.pending())break
}
assert.equal(trees().geometry.index.count,before/2)
pan.hide()
assert.equal(pan.root.children.length,0)
assert.equal(pan.pending(),false)
console.log("Podział geometrii, zniszczenia i krawędzie terenu OK",sizes)
