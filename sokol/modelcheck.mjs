import assert from "node:assert/strict"
import * as T from "three"
import {createSuit} from "./index.js"

const scene=new T.Scene(),env=new T.CubeTexture()
const local=createSuit(scene,{env}),remote=createSuit(scene,{env,remote:true}),twin=createSuit(scene,{env,remote:true})
const hull=s=>s.root.children.find(x=>x.isSkinnedMesh)
const disposed=[]
for(const [kind,obj] of [["local",hull(local).geometry],["remote",hull(remote).geometry],["env",env]])
 obj.addEventListener("dispose",()=>disposed.push(kind))
assert.notEqual(hull(local).geometry,hull(remote).geometry)
assert.equal(hull(twin).geometry,hull(remote).geometry)
for(const [suit,limit] of [[local,42000],[remote,9400]]){
 const mesh=hull(suit),g=mesh.geometry
 assert(g.index.count<limit*3)
 assert(!suit.root.visible)
 assert(mesh.skeleton.bones.length>=20)
 for(const a of Object.values(g.attributes)){
  assert.equal(a.count,g.attributes.position.count)
  for(const n of a.array)assert(Number.isFinite(n))
 }
 for(const i of g.index.array)assert(i<g.attributes.position.count)
 for(let i=0;i<g.attributes.skinIndex.count;i++){
  assert(g.attributes.skinIndex.getX(i)<mesh.skeleton.bones.length)
  assert.equal(g.attributes.skinWeight.getX(i),1)
 }
 const s={mode:"jetpack",suit:true,x:142,y:121,z:-564,a:0,speed:0,age:0,bank:0,pitch:0,thrust:.5,boost:0}
 for(let frame=0;frame<300;frame++){
   const t=frame/60,v=Math.max(0,Math.min(1,t-.8))
   Object.assign(s,{age:t,pitch:v*1.562,speed:v*87.5,boost:v,thrust:.5+.5*v,bank:v*Math.sin(t*5),a:t*1.7})
   suit.update(s,1/60)
   assert(suit.root.visible)
   for(const n of suit.nozzles){
    assert(Math.abs(n.direction.length()-1)<1e-6)
    assert(Math.hypot(n.origin.x-s.x,n.origin.y-s.y,n.origin.z-s.z)<2)
    if(t<.6)assert(n.direction.y<-.8)
    if(t>=2)assert(n.direction.dot(new T.Vector3(-Math.sin(s.a),0,Math.cos(s.a)))>.92)
   }
   for(const b of mesh.skeleton.bones)assert(b.matrixWorld.elements.every(Number.isFinite))
 }
 s.mode="freefall";suit.update(s,1/60)
 assert(!suit.root.visible)
 s.mode="jetpack";s.suit=false;suit.update(s,1/60)
 assert(!suit.root.visible)
 s.suit=true;s.a=0;s.pitch=1.562;s.bank=0;suit.update(s,1/60)
 const box=new T.Box3().setFromObject(mesh,true),span=box.getSize(new T.Vector3())
 assert(span.z>1.7&&span.y<.85&&span.x>1.3)
}
remote.dispose();remote.dispose()
assert.deepEqual(disposed,[])
twin.dispose()
assert.deepEqual(disposed,["remote"])
local.dispose();local.dispose()
assert.deepEqual(disposed,["remote","local"])
assert.equal(scene.children.length,0)
env.dispose()
console.log("Sokół geometry, bank, plume direction, horizontal attitude and shared lifetime passed")
