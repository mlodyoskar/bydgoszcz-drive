import assert from "node:assert/strict"
import * as T from "three"
import {fixture} from "./fixture.mjs"
import {waterAt,waterSeam} from "./riverFlow.js"
import {wavePatch,shoreAtlas,aerialAtlas} from "./riverSurface.js"
import {wakes} from "./riverWake.js"
import {jetContact} from "./riverJet.js"
import {river} from "./water.js"

const d=fixture()
let triangles=0,ramps=0,joins=0,lockSteps=0
for(const area of d.areas){
 if(area[0]!==1)continue
 const p=area[1],tri=area[2]
 for(let k=0;k<tri.length;k+=3){
   const i=tri[k],j=tri[k+1],m=tri[k+2]
   const x=(p[2*i]+p[2*j]+p[2*m])/3,z=(p[2*i+1]+p[2*j+1]+p[2*m+1])/3
   const y=(d.pool(area,i)+d.pool(area,j)+d.pool(area,m))/3
   const water=waterAt(d,x,z)
   assert.equal(!!water,d.submerged(x,z))
   const det=(p[2*i]-p[2*m])*(p[2*j+1]-p[2*m+1])-(p[2*j]-p[2*m])*(p[2*i+1]-p[2*m+1])
   if(Math.abs(det)<1e-6)continue
   assert.ok(water,`Missing water at ${x},${z}`)
   // At an overlap it is the uppermost rendered triangle that matters.
   assert.ok(water.y>=y-1e-5,`Water below the rendered surface at ${x},${z}`)
   if(area[5]){assert.ok(Math.abs(water.y-y)<1e-5);ramps++}
   assert.ok(Math.hypot(water.vx,water.vz)<.85)
   assert.ok(water.depth>=.149&&water.depth<=3.1)
   triangles++
 }
 let start=0
 for(const end of area[3]){
   for(let i=start;i<end;i++){
     const j=i+1<end?i+1:start
     if(p[2*i]===51.9&&p[2*i+1]===186.4&&p[2*j]===40.3){
       assert.equal(waterSeam(d,area,i,j),true)
       joins++
     }
     if(p[2*i]===-57.7&&p[2*i+1]===200.1&&p[2*j]===-63.4){
       assert.equal(waterSeam(d,area,i,j),false)
       lockSteps++
     }
   }
   start=end
 }
}
assert.ok(triangles>18000&&ramps>30&&joins>0&&lockSteps>0)
assert.equal(waterAt(d,8,169),null) // Island inside an outer water polygon
assert.equal(waterAt(d,116,170),null)
const brda=waterAt(d,92,170)
assert.equal(brda.y,33.05)
assert.ok(brda.vx>.28&&brda.vz>0)
assert.equal(brda.depth,3.1)
assert.ok(d.surface(92,170).y>brda.y+4)
assert.ok(waterAt(d,-200,270).y>waterAt(d,-194,224).y+1)
assert.ok(waterAt(d,9060,1260).vz<-.44)
assert.equal(waterAt(d,318,3).vx,0)

// Clipped T-junction at the northern branch of Mill Island. A centimetre
// of exposed terrain here used to drop a swimmer on a single frame.
for(let i=1;i<200;i++){
 const x=-17.2+29.1*i/200,z=157.6-1.5*i/200
 for(const dz of [-.0001,.0001]){
   assert.ok(d.submerged(x,z+dz))
   assert.equal(waterAt(d,x,z+dz).y,33.05)
 }
}
// Shallow shelves should have a continuous walkable slope on both sides.
// The procedural bed visible in the shader follows the same depth.
const atlas=shoreAtlas()
atlas.update(d,10,165)
const {basin,shore}=atlas.uniforms
const {data,width}=shore.value.image
for(const [start,sign] of [[161.84,-1],[174.68,1]]){
 let previous=.15
 for(let i=0;i<180;i++){
   const z=start+sign*i*.025
   const {depth}=waterAt(d,10,z)
   assert.ok(depth>=previous-1e-5&&depth-previous<.04)
   const ix=Math.floor((10-basin.value.x)*2.5),iz=Math.floor((z-basin.value.y)*2.5)
   const texel=data[2*(iz*width+ix)+1]*3.1/255
   assert.ok(Math.abs(depth-texel)<.31)
   previous=depth
 }
 assert.equal(previous,3.1)
}

// Rain is screened by the same bridge deck as the player, and resumes
// on both sides while the current keeps flowing below the bridge.
atlas.update(d,92,177)
const air=atlas.uniforms.flow.value.image
for(const x of [70,86,92,96,108]){
 const i=Math.floor((x-basin.value.x)*air.width/153.6),j=Math.floor((177-basin.value.y)*air.height/153.6)
 const k=4*(i+air.width*j)
 assert.equal(air.data[k+2],Number.isFinite(d.ceiling(x,177,brda.y))?0:255)
 assert.ok(air.data[k]>128)
}

// The airborne footprint must stay aligned to the city as the cache
// shifts. Test a known water texel next to a roof without loading all the
// panorama assets into this test.
const airTile=aerialAtlas(),offset=3150*7350+2850
const map={airCodes:{[offset]:1,[offset+1]:19}}
for(const x of [0,220,-155]){
 airTile.update(map,x,0,180)
 const {riverLand,landOrigin}=airTile.uniforms,{data,width}=riverLand.value.image
 const i=Math.floor(-landOrigin.value.x/3.2),j=Math.floor(-landOrigin.value.y/3.2)
 const k=2*(i+j*width)
 assert.deepEqual([...data.slice(k,k+4)],[0,0,255,255])
}

const scene=new T.Scene(),mat=river(new T.CubeTexture()),u=mat.uniforms
assert.ok(mat.fog&&u.fogDensity)
const patch=wavePatch(mat)
patch.update(scene,d,92,170,brda.y)
assert.equal(scene.children.length,1)
const mesh=scene.children[0]
assert.ok(mesh.visible&&mesh.geometry.drawRange.count>0)
assert.ok(mesh.geometry.drawRange.count/3<=28800)
patch.hide()
assert.equal(mesh.visible,false)
const {swimmer}=mat.userData
const p={id:0,x:123,z:195,a:1.946,wet:true,impact:9,vx:2.5,vz:1.1}
const crowd=[p,{id:5,x:125,z:198,wet:true,vx:-.3,vz:-.1}]
const stamp=t=>swimmer(scene,d,t,crowd)
swimmer(scene,d,0,null)
assert.equal(u.wakeScale.value,0)
stamp(.01)
assert.ok(u.wakeScale.value>0)
const bytes=u.wake.value.image.data
const foam=()=>{
 let n=0
 for(let k=2;k<bytes.length;k+=4)n+=bytes[k]
 return n
}
assert.ok(foam()>3000)
p.impact=0
for(let i=1;i<=240;i++){
 p.x+=p.vx/60;p.z+=p.vz/60
 stamp(.01+i/60)
}
assert.ok(foam()>100)
assert.ok(Math.abs((p.x-u.wakeOrigin.value.x)*u.wakeScale.value-.5)<.2)
const count=scene.children.length
for(let i=1;i<=240;i++)swimmer(scene,d,4.01+i/60,null)
assert.equal(u.wakeScale.value,0)
assert.ok(scene.children.every(m=>!m.visible))
stamp(9)
assert.equal(scene.children.length,count)
// No distant multiplayer traffic should allocate a wave field. Local
// wading must keep the focus even when a remote participant is closer.
const particles=new T.Scene(),wet=wakes(u)
const remote={...p,id:8}
const eye={x:10,z:160}
const wader={id:0,x:10,z:161,a:0,y:32.62,depth:.43,vx:0,vz:-1.4,wet:true,mode:"wade"}
const next={...wader,id:7,z:160}
assert.equal(wet(particles,d,0,[remote],eye),undefined)
assert.equal(particles.children.length,0)
assert.equal(wet(particles,d,.05,[remote,next,wader],eye),wader)
let t=.05
for(let i=0;i<48;i++){
 const dt=[1/30,1/144,1/60][i%3]
 t+=dt;wader.z+=dt*wader.vz
 wader.depth=waterAt(d,wader.x,wader.z).depth
 wader.y=33.05-wader.depth
 wet(particles,d,t,[wader],eye)
}
assert.ok(u.wake.value.image.data.some((v,i)=>i%4===2&&v>10))
assert.equal(wet(particles,d,t+.1,[remote,next],eye),next)
wet(particles,d,0,null,eye)
assert.equal(u.wakeScale.value,0)
assert.ok(particles.children.every(m=>!m.visible))
// The nozzle footprints follow the two animated bells independently.
const flight={id:0,mode:"jetpack",wet:false,x:123,z:195,a:0,y:34.75,agl:1.7,thrust:.48}
const hit=jetContact(d,flight)
assert.ok(hit.jets[0].x<122.7&&hit.jets[1].x>123.3&&hit.water.y===33.05)
const nozzles=[-1,1].map(side=>({
 origin:new T.Vector3(123+.298*side,35.4,195),direction:new T.Vector3(.1*side,-1,0)
}))
const directed=jetContact(d,{...flight,nozzles})
for(const i of [0,1]){
 const j=directed.jets[i]
 assert.ok(Math.abs(j.x-123-(i*2-1)*.533)<1e-6&&j.z===195)
}
assert.ok(jetContact(d,{...flight,x:92,z:170})) // below the bridge
const isolated=[
 {x:92,z:170,y:41.5}, // above the same bridge
 {x:125,z:211,y:38}, // above Lemara
 {x:10,z:165}, // island
 {thrust:0},
 {y:43.1,agl:10.05}
]
const jetScene=new T.Scene(),jetMat=river(new T.CubeTexture()),ju=jetMat.uniforms
const jetWake=wakes(ju)
for(const v of isolated){
 const pilot={...flight,...v}
 assert.equal(jetContact(d,pilot),undefined)
 jetWake(jetScene,d,0,pilot)
}
assert.equal(ju.wakeScale.value,0)
assert.equal(jetScene.children.length,0)
// A swimmer launching out of the river first aerates the water. When
// the nozzles emerge a burst of spray follows once. Refraction stops
// with the feet, and airborne pilots never trigger a water-entry crown.
const immersed={...flight,mode:"swim",wet:true,y:31.65}
const launch={...flight,y:31.77,agl:0,vy:2.5,anchors:{body:{}}}
assert.ok(jetContact(d,launch).submerged)
assert.equal(jetWake(jetScene,d,0,immersed),immersed)
assert.equal(jetWake(jetScene,d,.033,launch).anchors,launch.anchors)
const spray=jetScene.getObjectByName("Bryzgi wody")
const afloat=spray.geometry.drawRange.count
launch.y=32.55
jetWake(jetScene,d,.067,launch)
const burst=spray.geometry.drawRange.count
assert.ok(burst>afloat+80)
t=.067
for(let i=0;i<120;i++){
 t+=[1/30,1/144,1/60][i%3]
 assert.equal(jetWake(jetScene,d,t,flight),undefined)
}
assert.ok(spray.visible&&spray.geometry.drawRange.count<burst)
assert.ok(!jetScene.getObjectByName("Korona rozbryzgu"))
assert.ok(ju.wake.value.image.data.some((v,i)=>i%4===2&&v>50))
const nearby={...immersed,id:37,x:124}
assert.equal(jetWake(jetScene,d,t+.01,[flight,nearby],flight),nearby)
jetWake(jetScene,d,t+4,null)
assert.ok(!spray.visible&&ju.wakeScale.value===0)

// Above the mirror fade-out, a previous close-up cannot leak into a
// frame and the high view must not start another render pass.
const camera=new T.PerspectiveCamera()
camera.position.set(92,brda.y+100.5,170)
u.level.value=brda.y
mat.userData.reflect(null,scene,camera,d,10)
assert.equal(u.level.value,-900)
u.level.value=brda.y
camera.position.y=1033
swimmer(scene,d,10.2,null)
assert.equal(u.level.value,-900)
console.log("Hydrology, river flow, islands, wading, waterline, wake, jetpack downwash and aerial coverage OK",{triangles,ramps})

