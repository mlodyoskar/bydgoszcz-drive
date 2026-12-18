import assert from 'node:assert/strict'
import {Group,MeshLambertMaterial,PerspectiveCamera,Vector3} from 'three'
import {marketView} from './marketView.js'
import {fixture} from './fixture.mjs'
import {building} from './architecture.js'
import {marketStreet} from './market.js'
import {identify,propType} from './fittings.js'
import {Batch} from './geo.js'
import {legend,legendTarget,scheduledAt} from './twardowski.js'

const d=fixture(),scene=new Group(),material=new MeshLambertMaterial()
let ms=Date.parse('2026-12-18T11:00:00Z')
const update=legend(scene,d,material,()=>ms)
const visit=(force=false)=>update(52.293073,326.140156,force,0)
visit(true)
assert.equal(legendTarget(d),undefined)
let triangles=0
for(let detail of [false,true])for(const id of [1881,46743,1882]){
 const g=new Batch(),s=new Batch(),f=new Batch()
 g.panes=new Batch();s.drape=d.ground
 building(g,s,d,d.buildings[id],detail,f)
 assert(g.count&&g.count%3===0)
 for(let i=0;i<g.count*5;i++)assert(Number.isFinite(g.buffer.xyz[i]))
 if(detail)triangles+=g.count/3
}
let fittings
for(const detail of [false,true]){
 const g=new Batch(),f=new Batch()
 marketStreet(g,d,detail,f)
 const ids=new Set(g.parts.map(p=>p.id))
 assert.equal(ids.size,g.parts.length)
 if(fittings)assert.deepEqual(ids,fittings)
 fittings=ids
 const lamps=g.parts.filter(p=>p.kind==='lamp')
 assert.equal(lamps.length,18)
 for(const p of lamps){
  const lights=d.at(p.x,p.z).solid.filter(o=>propType(o)==='lamp'&&identify(o)===p.id)
  assert.equal(lights.length,1)
  assert(g.bulbs.includes(p.bulb))
  let top=-Infinity
  for(let i=p.first;i<p.last;i++){
    const xyz=g.buffer.xyz,offset=i*5
    assert(Math.hypot(xyz[offset]-p.x,xyz[offset+2]-p.z)<1.238)
    top=Math.max(top,xyz[offset+1]-p.y)
  }
  assert(top>5.47&&top<5.72)
 }
}
const p=legendTarget(d)
assert(Math.hypot(p.x-77.58567,p.y-52.40177,p.z-332.16382)<.002)
const shutter=()=>scene.children[0].children[0]
const actor=()=>scene.children[0].children[2]
update(93.7,166,true,0)
assert.equal(scene.children.length,0)
visit(true)
assert.equal(p.t,0)
assert.equal(scene.children.length,1)
assert(shutter().rotation.y===0&&!actor())
ms+=1150;visit()
assert(actor()&&actor().position.z<-.83)
ms+=4450;visit()
assert.equal(p.t,5.6)
assert(shutter().rotation.y<-1.85&&actor().position.z>0)
const hand=actor().children[0],head=actor().children[1]
const phase=hand.rotation.z,gaze=head.rotation.y
let rendered=0,faces=0,disposed=0
scene.traverse(o=>{
 if(!o.isMesh)return
 faces+=o.geometry.attributes.position.count/3
 assert(Number.isFinite(o.geometry.boundingSphere.radius))
 o.geometry.addEventListener('dispose',()=>disposed++)
 rendered++
})
assert.equal(rendered,5)
ms+=450;visit()
assert(Math.abs(phase-hand.rotation.z)>.012&&Math.abs(gaze-head.rotation.y)>.012)
ms+=9300;visit()
assert(actor().rotation.x>.4)
ms+=7000;visit()
assert.equal(disposed,3)
assert.equal(p.t,-1)
assert(shutter().rotation.y===0&&!actor())
ms+=8000;visit()
assert.equal(p.t,-1)
visit(true)
assert.equal(p.t,0)
update(52.293073,326.140156,false,90)
assert.equal(disposed,5)
assert.equal(scene.children.length,0)
assert.equal(p.t,-1)
// A distance of ~65 m is outside the arrival trigger but within sight.
const stand=()=>update(14,318,false,0)
for(const hour of ['2026-12-18T12','2026-12-18T20','2026-07-12T11','2026-07-12T19']){
 ms=Date.parse(hour+':12:59.750Z')
 stand()
 assert.equal(scheduledAt(ms),-1)
 assert.equal(p.t,-1)
 ms+=250;stand()
 assert.equal(p.t,0)
 ms+=6400;stand()
 assert.equal(p.t,6.4)
 assert(actor())
 visit(true)
 assert.equal(p.t,6.4)
 ms+=15600;stand()
 assert.equal(p.t,-1)
 assert(!actor())
 update(93.7,166,true,0)
 assert.equal(scene.children.length,0)
}
console.log("Rynek 15–21, both LODs, "+triangles+" detailed triangles, "+faces+" active triangles in "+rendered+" meshes. Arrival, gestures, teardown, summer and winter showtimes passed.")

// Preserve the normal lens across the tour, including interruption by the
// driver. Project the aperture corners, not only its centre, on each screen.
for(const aspect of [320/640,390/844,1,1.6,844/390]){
 const camera=new PerspectiveCamera(52,aspect,.125,1950)
 const lens=marketView(camera)
 const position=()=>{
  lens.restore()
  assert.equal(camera.fov,52)
  camera.position.set(45.34,41.695,324.3)
  camera.lookAt(54.9,41.36,326.37)
 }
 lens.reset(true)
 for(const t of [0,.5,1.1,2.1,3.8,5.5,15,17.4,19.5,21.8]){
  position()
  lens.update({...p,t},true)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  assert(Number.isFinite(camera.fov)&&camera.fov>=5&&camera.fov<=52)
  if(t===0||t===21.8)assert.equal(camera.fov,52)
  if(t>=3.8&&t<=17.4){
   assert(camera.fov<18)
   for(const u of [-1,1])for(const h of [.02,2.11]){
    const target=new Vector3(p.x-.285-u*.25,p.y+h,p.z-.075+u*.966).project(camera)
    assert(Math.max(Math.abs(target.x),Math.abs(target.y))<.945&&target.z>0&&target.z<1)
   }
  }
 }
 for(const show of [true,false]){
  lens.reset(show)
  position()
  lens.update({...p,t:0},true)
  position()
  lens.update({...p,t:5},true)
  assert.equal(camera.fov<18,show)
  position()
  lens.update({...p,t:6},false)
  position()
  lens.update({...p,t:7},true)
  assert.equal(camera.fov,52)
 }
}
console.log("Five aspect ratios, window framing, seconds 0–21.8, driver interruption and unassisted drive-by passed")
