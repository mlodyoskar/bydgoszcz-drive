import {identify,recordPart} from "./fittings.js"
import assert from "node:assert/strict"
import {Group,MeshBasicMaterial} from "three"
import {Batch} from "./geo.js"
import {breakage} from "./falling.js"
import {fences} from "./gardens.js"
import {bush} from "./wood.js"
import {fractureWave} from "./scenerySound.js"

const material=new MeshBasicMaterial()
function scene(flags){
 const cell={edges:[{x:0,z:0,X:3.64,Z:0,kind:flags===4?"żywopłot":"ogrodzenie",flags}]}
 const grade=(x,z)=>56+.026*x+.021*z
 const d={at:()=>cell,ground:grade,height:grade,drawY:grade,hazard:()=>true,broken:new Set()}
 const group=new Group(),g=new Batch(),screens=new Batch(),plants=new Batch(),shade=new Batch()
 plants.local=true;plants.grade=d.ground
 if(flags===-1)bush(plants,1.82,grade(1.82,0)-.12,0,2.4,2.65,6)
 else fences(d,cell,g,screens,plants,shade,true)
 for(const batch of [g,screens,plants,shade])batch.build(material,group)
 const wrecks=breakage(new Group(),d)
 wrecks.bind(group)
 const [id,parts]=wrecks.visible.entries().next().value
 const p=parts.find(q=>!q.shadow)
 function impact(speed){
   const h={x:p.x,y:p.y,z:p.z,id,fragile:true,prop:p.kind,incident:speed,ix:0,iz:1,twist:.04,impulse:.4,
     speed:Math.min(10,speed*.3),severity:speed}
   d.broken.add(id)
   wrecks.impact(h,{bridge:null})
   assert(!wrecks.visible.has(id))
   return h
 }
 return {id,d,wrecks,impact,p,group}
}
const observer={x:22,z:42,a:0,y:56,vx:0,vz:0}
for(const flags of [1,2,3,10,19,25]){
 for(const speed of [3,11,45,177]){
   const {wrecks,impact,d,id}=scene(flags)
   const hit=impact(speed),bodies=wrecks.bodies
   if((flags&15)===3){
     const sections=bodies.filter(b=>b.planks)
     assert.equal(hit.panel,"timber")
     assert.equal(sections.length,speed<5?3:speed<14?5:7)
     assert.equal(sections.reduce((sum,b)=>sum+b.planks,0),14)
     assert(new Set(sections.map(b=>b.velocity.x)).size>2)
   }else{
     assert.equal(hit.panel,flags===1?"wire":"iron")
     assert(bodies.length===2&&bodies[0].vertices===(flags===1?144:96))
     assert(bodies[0].mesh.geometry.boundingSphere.radius>1.6)
   }
   for(let j=0;j<320;j++)wrecks.step(1/30,observer)
   for(const body of bodies){
     assert(body.asleep&&body.hull.length>=4)
     assert(body.position.toArray().every(Number.isFinite))
     for(const v of body.hull){
       const p=v.clone().applyQuaternion(body.q).add(body.position)
       assert(p.y>=d.ground(p.x,p.z)-.04)
     }
   }
   const solo=wrecks.exchange()
   assert(!d.broken&&solo.broken.has(id)&&!bodies.length)
   wrecks.exchange(solo)
   assert(d.broken.has(id))
 }
}
for(const flags of [-1,4]){
 const {wrecks,p,d,impact}=scene(flags)
 const a=p.mesh.geometry.attributes.position
 const maxY=()=>Math.max(...Array.from({length:p.last-p.first},(_,k)=>{
    const i=p.first+k
    return a.getY(i)-d.ground(a.getX(i),a.getZ(i))
 }))
 const height=maxY()
 impact(12)
 const offsets=[]
 for(let i=0;i<60;i++){wrecks.step(1/60,observer);offsets.push(maxY())}
 assert(maxY()<height*.257&&maxY()>.075)
 assert(offsets.some((v,i)=>i>0&&v>offsets[i-1]+.01&&v>maxY()+.05))
 assert(Math.max(...offsets)>height*.4&&!wrecks.bodies.length)
 const copy=scene(flags)
 const save=wrecks.exchange()
 copy.wrecks.exchange(save)
 copy.wrecks.unbind(copy.group)
 copy.wrecks.bind(copy.group)
 const back=copy.p.mesh.geometry.attributes.position
 assert.deepEqual(back.array,a.array)
}
for(const hz of [44100,48000])for(let i=0;i<6;i++)for(let v=0;v<3;v++){
 const wave=new Float32Array(hz/2)
 fractureWave(wave,hz,i,v)
 let peak=0,sum=0
 for(const y of wave){peak=Math.max(peak,Math.abs(y));sum+=y*y}
 assert(peak>.88&&peak<.95&&sum>9&&wave.at(-1)===0)
}
console.log("24 dynamic fence impacts, 14 planks per wooden bay, flexible metal, sloping ground, shrub spring-back, tile reloads and 36 sound variants passed")
function terrace({speed=14,remote=false,wall=4.02,across=0,dt=1/60}={}){
 const group=new Group(),g=new Batch()
 const solid=[
   {x:0,z:0,r:.34,fragile:"table",height:.77,broken:true},
   {x:across,z:1.04,r:.29,fragile:"chair",height:.86},
   {x:across,z:2.08,r:.29,fragile:"chair",height:.86},
 ]
 const facade={bounds:[-20,wall,20,wall+10],3:[-20,wall,20,wall,20,wall+10,-20,wall+10]}
 const cell={solid,houses:[facade]}
 const d={at:()=>cell,ground:()=>0,height:()=>0,drawY:()=>0,broken:new Set()}
 for(let i=0;i<3;i++){
   const {x,z,fragile}=solid[i],first=g.count
   g.block(x,.015,z,.054,.78,.054,0x444444)
   g.block(x,.71,z,i?.533:.61,.061,i?.49:.57,0x554433)
   recordPart(g,first,x,z,fragile,null,0)
 }
 g.build(material,group)
 const wrecks=breakage(new Group(),d)
 wrecks.bind(group)
 const p={x:0,z:-5.72,v:0,vx:0,vz:0,a:0,y:0}
 const changes=[]
 wrecks.onSecondary(h=>changes.push(h))
 const id=identify(solid[0])
 d.broken.add(id)
 wrecks.impact({prop:"table",id,fragile:true,x:0,y:0,z:0,ix:0,iz:1,incident:speed,twist:0,
   speed:speed*.31,severity:speed,remote},p)
 let maxZ=0
 for(let j=0;j<Math.ceil(4/dt);j++){
   wrecks.step(dt,p)
   for(const body of wrecks.bodies){
     for(const pt of body.hull)maxZ=Math.max(maxZ,body.position.z+pt.clone().applyQuaternion(body.q).z)
   }
 }
 assert(maxZ<=wall+.066,'A falling table entered the café wall by '+(maxZ-wall))
 assert(!solid[2].broken)
 assert(!changes.length||changes.length===1&&changes[0].id===identify(solid[1]))
 return {hits:changes.length,maxZ}
}
for(const dt of [1/120,1/60,1/30]){
 assert.equal(terrace({dt}).hits,1)
 assert.equal(terrace({dt,speed:1}).hits,0)
 assert.equal(terrace({dt,remote:true}).hits,0)
 assert.equal(terrace({dt,across:1.36}).hits,0)
 assert(terrace({dt,wall:2.65,speed:56}).maxZ>2.24)
}
console.log("Furniture chains, glancing passes, no remote duplication and rebounds off the building passed at 30, 60 and 120 Hz")

import {terrace as cafe} from "./outdoors.js"
import {frame as localFrame} from "./masonry.js"
import {fixtureGlass} from "./fixtureGlass.js"

// Render the same real folding ribs and supports that are attached to a
// market stall. Verify both mesh levels, including the 120 Hz substeps.
function setup(){
 const cell={solid:[],houses:[]}
 const d={at:()=>cell,ground:()=>0,height:()=>0,drawY:()=>0,broken:new Set()}
 const scene=new Group(),wrecks=breakage(scene,d)
 const group=new Group(),g=new Batch()
 return {g,d,group,scene,wrecks}
}
function drive(wrecks,d,id,prop,speed,quiet=false){
 const h={prop,id,ix:0,iz:1,x:0,z:0,y:0,twist:.036,incident:speed,speed:speed*.24,severity:speed,fragile:true}
 d.broken.add(id)
 wrecks.impact(h,observer,quiet)
 return h
}
for(const detail of [true,false])for(const speed of [2.4,11.67,48])for(const hz of [30,60,120]){
 const {g,d,group,wrecks}=setup()
 cafe(g,localFrame(g,0,0,.297),detail,0xf3ecd1,4.289,19)
 g.build(material,group)
 wrecks.bind(group)
 const id="U0:0"
 assert(wrecks.visible.has(id))
 drive(wrecks,d,id,"parasol",speed)
 assert.equal(wrecks.bodies.length,1)
 const b=wrecks.bodies[0],attr=b.mesh.geometry.attributes.position
 const radius=()=>Math.max(...b.hull.map(pt=>Math.hypot(pt.x,pt.z)))
 const before=radius()
 assert(b.fold&&before>2.9)
 for(let i=0;i<hz;i++)wrecks.step(1/hz,observer)
 assert(!b.fold&&radius()<before-.039)
 const buf=attr.data.array
 assert(buf.every(Number.isFinite))
 assert(b.hull.every(v=>Number.isFinite(v.lengthSq())))
 assert.equal(wrecks.stats().hits,1)
}
for(const silent of [true,false])for(const hz of [30,60,120]){
 const {g,d,group,scene,wrecks}=setup()
 const first=g.count
 g.block(.821,0,0,.12,2.1,.2,0x354760)
 recordPart(g,first,0,0,"fence",null,0)
 g.panes=new Batch()
 fixtureGlass(g,0,0,"fence",[[[-.8,.22,0],[.8,.22,0],[.8,2.04,0],[-.8,2.04,0]]])
 g.build(material,group);g.panes.build(material,group,false,false)
 wrecks.bind(group)
 const parts=wrecks.visible.get("F0:0")
 assert.equal(parts.length,2)
 const hit=drive(wrecks,d,"F0:0","fence",16,silent)
 assert.equal(!!hit.glass,!silent)
 assert(parts.every(part=>part.hidden))
 assert.equal(wrecks.bodies.length,silent?0:1)
 if(silent){assert.equal(wrecks.stats().glass,0);continue}
 const amount=wrecks.stats().glass
 assert(amount>=300&&amount<=2048)
 wrecks.step(1/hz,observer)
 const pool=scene.getObjectByName("Odłamki szyb")
 assert(pool.visible&&pool.geometry.drawRange.count===amount*3)
 const buffer=pool.geometry.attributes.position.array
 assert(buffer.every(Number.isFinite))
 assert(Math.max(...buffer.slice(0,amount*9))<2.6)
 for(let j=0;j<hz*6;j++)wrecks.step(1/hz,observer)
 assert(!pool.visible&&!wrecks.stats().glass)
}
console.log("18 actual shade collapses, 3 glass bursts and 3 silent reloads passed")

import {hydrantWater} from "./hydrantWater.js"
import {hydrantSocket} from "./cityFittings.js"
{
 const {d,scene,g,wrecks}=setup()
 const streams=()=>scene.children.filter(n=>n.name==="Woda z hydrantu")
 const pools=()=>scene.children.filter(n=>n.name==="Mokra nawierzchnia")
 hydrantSocket(g,0,0)
 assert(g.count>120)
 const off=wrecks.prime()
 assert.equal(streams().length,1)
 const initial=streams()[0]
 off()
 assert.equal(streams().length,0)
 drive(wrecks,d,"0:0","hydrant",12,true)
 assert.equal(streams().length,0)
 drive(wrecks,d,"0:1","hydrant",12)
 assert.equal(streams()[0],initial)
 assert.equal(streams()[0].geometry.instanceCount,2632)
 for(let i=0;i<9*60;i++)wrecks.step(1/60,observer)
 assert(!streams()[0].visible&&pools()[0].visible)
 for(let i=0;i<9*60;i++)wrecks.step(1/60,observer)
 assert(!streams().length&&!pools().length)
 const spray=hydrantWater(scene,{ground:()=>5,kerb:x=>x>0?.12:0,drawY:()=>5.04})
 for(let i=0;i<8;i++)spray.release({x:i-7,y:5,z:0})
 assert.equal(streams().length,4)
 assert.equal(pools().length,4)
 const patch=pools()[3].geometry.attributes.position
 const ys=Array.from({length:patch.count},(_,i)=>patch.getY(i))
 assert(Math.abs(Math.max(...ys)-Math.min(...ys)-.12)<1e-5)
 spray.update(.1,{x:420,z:0})
 assert(!streams().length&&!pools().length)
 spray.release({x:0,y:5,z:1})
 spray.clear()
 assert(!streams().length&&!pools().length)
 console.log("Hydrant warmup and reuse, no jet on a silent join, kerb, plume limit, camera range and expiry passed")
}
