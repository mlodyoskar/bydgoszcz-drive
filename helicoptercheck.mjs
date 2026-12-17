import assert from "node:assert/strict"
import {PerspectiveCamera,Vector3} from "three"
import {fixture,pois} from "./fixture.mjs"
import {createFlight} from "./flight.js"
import {pads} from "./helipads.js"
const d=fixture(),p={vehicle:1},events=[],contacts=[]
const f=createFlight({d,player:p,impact:e=>contacts.push(e),toast:v=>events.push(v)})
const relative=()=>Math.hypot(p.vx,p.vz,p.vy)
let steps=0,time=0
function run(t,hz,keys=[],check=null){
 const input=new Set(keys),dt=1/hz
 for(let i=0;i<Math.round(t*hz);i++){
   const prev=p.flight.distance,total=f.step(dt,input),s=p.flight
   assert(total>=prev&&p.flight===f.state)
   assert(p.x>=-9000&&p.x<=14200&&p.z>=-9900&&p.z<=8900&&p.y<=1200.001)
   assert([p.x,p.y,p.z,p.a,p.v,p.vx,p.vy,p.vz,p.pitch,p.bank,p.rotor,s.clearance,s.agl,s.rpm,s.thrust,s.g].every(Number.isFinite))
   assert(Math.abs(f.attitude.length()-1)<1e-6)
   assert(p.flying&&p.helicopter&&s.helicopter)
   assert(p.rotor>=0&&p.rotor<=1.001)
   if(check)check(s,dt,i)
   steps++;time+=dt
 }
 return p.flight
}
function line(...a){console.log(...a)}
function at(x,z,a,h=120){f.start({heli:true,air:true,x,z,a,height:h})}
for(let pad of pads){
 f.start({heli:true,pad:pad.id})
 assert.equal(p.flight.pad.id,pad.id)
 run(.7,60)
 assert(p.flight.onGround&&!p.flight.crashed)
 run(4,60,["KeyW"]);assert(p.flight.clearance>20)
 run(5,60);assert(p.flight.hover)
 assert(f.key("KeyB"))
 run(13,60)
 assert(!p.flight.crashed&&p.flight.onGround&&p.flight.landings===1,pad.name)
 assert.equal(p.flight.pad.id,pad.id)
 assert(p.flight.landingRate<1.6)
}
line("Vertical departure and landing",pads.length,"pads")
let previous=null
for(let hz of [30,60,120,144]){
 at(-1314,1632,.292,172)
 const speed=run(13,hz,["ShiftRight"]).ias
 assert(speed>260&&speed<263)
 const alt=p.y
 run(4,hz,["KeyD","ArrowUp","ArrowLeft"])
 assert(p.a>.86)
 run(1.5,hz,["ArrowRight"])
 run(8,hz,["Space"])
 assert(p.flight.hover&&p.v===0&&Math.abs(alt-p.y)<.52)
 const end=new Vector3(p.x,p.y,p.z)
 if(previous)assert(previous.distanceTo(end)<.002)
 previous=end
 const camera=new PerspectiveCamera(55,1.631,.044,15500)
 for(let cam=0;cam<4;cam++){
   for(let j=0;j<20;j++){
    f.render(1/hz,time,camera,{cam,orbit:j*.012})
    assert(camera.matrixWorld.elements.every(Number.isFinite))
   }
 }
 line(hz,"Hz, speed and final position",speed.toFixed(2),end.toArray().map(x=>x.toFixed(3)))
}
for(let control of [false,true]){
 const pad=pads[0]
 at(pad.x+(control?0:8),pad.z-(control?0:9),pad.a,121)
 if(!control)f.key("KeyB")
 run(23,60,control?["KeyS"]:[])
 line(control?"Manual":"Guided",p.flight.landings,p.flight.kind,p.flight.landingRate,Math.hypot(p.x-pad.x,p.z-pad.z))
 assert(!p.flight.crashed&&p.flight.landings===1)
 assert(Math.hypot(p.x-pad.x,p.z-pad.z)<.06)
}
f.start({heli:true})
run(4,60,["KeyW"])
f.key("KeyB");run(.5,60);assert(p.flight.landing)
f.key("KeyB");run(4,60);assert(!p.flight.landing&&p.flight.hover)
f.key("KeyX");assert(p.flight.light);f.key("KeyX");assert(!p.flight.light)
at(1200,-866,.13,1094)
run(11,60,["KeyW"])
assert(p.y>1198)
for(let [x,z,a] of [[-8769,11,-Math.PI/2],[14088,21,Math.PI/2],[14,-9592,0],[108,8589,Math.PI]]){
 at(x,z,a,163)
 run(14,60,["ShiftLeft"])
 assert(p.flight.warning==="GRANICA MAPY")
 assert(relative()<6.11)
}
line("Ceiling and four boundaries passed")
for(let site of pois){
 at(site.x,site.z,.886,82)
 run(.3,60)
 assert(p.flight.hover&&!p.flight.crashed,site.name)
}
line("Hovering safely above",pois.length,"locations")
f.start({heli:true,pad:1})
run(3,60,["KeyW"])
f.start({})
assert(!p.helicopter&&p.flying&&p.flight.onGround)
f.start({heli:true,pad:2})
f.stop()
assert(!f.active&&!f.root.visible&&!p.flying&&!p.helicopter&&p.vehicle===1)
assert.equal(contacts.length,0)
line("Pilot controls, aircraft and car switching",steps,"frames")
// A narrow post can touch the moving rotor without touching the cabin.
// The same vertical line is clear after an automobile has broken it.
const pad=pads[0]
const post={x:pad.x+3.156,z:pad.z+.31,r:.041,y:pad.altitude,height:5.76,kind:"latarnia"}
d.obstacle(post)
f.start({heli:true,pad:0});run(.2,60)
assert(p.flight.crashed&&p.flight.kind===post.kind&&contacts.length===1)
post.broken=true
f.start({heli:true,pad:0});run(.3,60)
assert(!p.flight.crashed&&p.flight.onGround)
post.broken=false;post.height=2.515
f.start({heli:true,pad:0});run(.2,60)
assert(!p.flight.crashed)
line("Rotor sweep, low clearance and persistent breakage passed")
