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
for(const [suit,limit] of [[local,27000],[remote,6300]]){
 const mesh=hull(suit),g=mesh.geometry
 assert(g.index.count<limit*3)
 assert(!suit.root.visible)
 assert(mesh.skeleton.bones.length>=42)
 const flame=suit.root.children.find(x=>x.material?.uniforms?.power)
 assert.equal(suit.ports.length,5)
 assert(flame&&!flame.visible)
 const regularCount=flame.geometry.drawRange.count
 assert(regularCount<1000&&flame.geometry.index.count<=1800)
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
 assert(!flame.visible)
 const {ports}=suit
 const compact=ports[0].tip.clone()
 for(let frame=0;frame<210;frame++){
   const t=frame/60,v=Math.min(1,t,Math.max(0,3.5-t))
   Object.assign(s,{age:5+t,overdrive:v,pitch:1.562,speed:87.5*(1+v),bank:Math.sin(4*t),a:t*.82})
   suit.update(s,1/60)
   assert.equal(flame.visible,v>.17)
   for(const port of ports){
    assert(port.tip.length()<1.47)
    assert(Math.abs(port.axis.length()-1)<1e-6)
    if(v>.99)assert(port.axis.z>.81)
   }
   if(v>.99)assert(ports[0].tip.distanceTo(compact)>.16)
 }
 delete s.overdrive
 suit.update(s,1/60)
 assert(!flame.visible)
 Object.assign(s,{bank:0,a:0,speed:175,overdrive:1})
 suit.update(s,1/60)
 assert(ports[0].tip.y>.39)
 assert(ports[1].tip.x<-.42&&ports[2].tip.x>.42)
 assert(ports[3].tip.z>1&&ports[4].tip.z>1)
 assert(ports[1].tip.distanceTo(ports[2].tip)>.95)
 const wake=suit.root.children.find(m=>m.geometry?.attributes.along)
 for(let i=0;i<6;i++){s.z-=175/15;suit.update(s,1/15)}
 assert(wake.visible)
 const line=wake.geometry.attributes.position
 assert(line.getZ(6)-line.getZ(0)>30)
 s.z-=127;suit.update(s,1/15)
 assert(Math.abs(line.getZ(6)-line.getZ(0))<.01)
 assert.equal(flame.geometry.drawRange.count,regularCount)
 assert.equal(suit.root.children.filter(x=>x.isSkinnedMesh).length,1)
 const {pods}=suit
 assert.equal(pods.length,4)
 const shortWake=wake.geometry.drawRange.count
 for(let frame=0;frame<205;frame++){
  const t=frame/60,v=Math.max(0,Math.min(1,t,3.376-t))
  Object.assign(s,{age:9+t,hyper:v,speed:175+v*102.5,bank:1.26*Math.sin(t*7.15),a:t*1.52})
  suit.update(s,1/60)
  assert.equal(flame.geometry.drawRange.count>regularCount,v>.201)
  if(v>.01)for(const p of pods){
   assert(p.tip.length()<1.55)
   assert(Math.abs(p.axis.length()-1)<1e-6)
   if(v>.99)assert(p.axis.z>.94)
  }
 }
 const rails=suit.root.children.find(x=>x.isSkinnedMesh&&x!==mesh)
 assert(rails&&!rails.visible)
 assert.equal(rails.skeleton,mesh.skeleton)
 assert.equal(rails.material,mesh.material)
 assert(rails.geometry.index.count<(suit===local?15000:4700))
 for(const a of Object.values(rails.geometry.attributes)){
  assert.equal(a.count,rails.geometry.attributes.position.count)
  for(const n of a.array)assert(Number.isFinite(n))
 }
 Object.assign(s,{speed:277.5,hyper:1,a:0,bank:0})
 for(let i=0;i<6;i++){s.z-=277.5/15;suit.update(s,1/15)}
 assert(rails.visible)
 assert.equal(wake.geometry.drawRange.count,shortWake*2)
 assert.equal(flame.geometry.drawRange.count,flame.geometry.index.count)
 assert(pods[0].tip.x<-.439&&pods[1].tip.x>.439&&pods[2].tip.x<-.875&&pods[3].tip.x>.875)
 assert(pods[2].tip.y>pods[0].tip.y+.073)
 assert(line.getZ(6)-line.getZ(0)>50)
 delete s.hyper
 for(let i=0;i<12;i++)suit.update(s,1/60)
 assert(!rails.visible)
 assert.equal(flame.geometry.drawRange.count,regularCount)
 assert.equal(wake.geometry.drawRange.count,shortWake)
 s.mode="freefall";suit.update(s,1/60)
 assert(!flame.visible&&!wake.visible)
 delete s.overdrive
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
console.log("Sokół geometry, flight, turbine deployment, eleven plumes, wake and shared lifetime passed")
