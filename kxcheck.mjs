import assert from "node:assert/strict"
import {PerspectiveCamera} from "three"
import {fixture,pois} from "./fixture.mjs"
import {chassis} from "./physics.js"
import {createFlight,runway} from "./flight.js"
import {trials} from "./models.js"

const d=fixture(),impacts=[]
const at=(x,z,a)=>({x,z,a,vehicle:3})
const p=at(...trials[3].slice(1))
const drive=chassis(d,p,null),f=createFlight({d,player:p,impact:e=>impacts.push(e)})
const press=(t,hz,keys=[])=>{
 const input=new Set(keys)
 for(let i=0;i<Math.round(t*hz);i++){
   const prev=p.flight.distance,total=f.step(1/hz,input)
   assert(total>=prev&&p.winged&&p.flying&&!p.helicopter)
   const {morph,ias,agl,g}=p.flight
   assert([p.x,p.y,p.z,p.a,p.v,p.pitch,p.bank,ias,agl,g].every(Number.isFinite))
   assert(morph>=0&&morph<=1&&Math.abs(f.attitude.length()-1)<1e-6)
 }
 return p.flight
}
function takeoff(o){
 if(f.active)f.stop()
 Object.assign(p,o);drive.reset()
 f.start({winged:true})
 assert.equal(p.flight.morph,0)
}
function down(hz){
 assert(f.key("KeyX")&&p.flight.landing)
 const s=press(8,hz)
 assert(s.finished&&s.onGround&&!s.crashed&&s.morph===0)
 assert(d.clearPose(p,0))
 const [x,z,km,damage]=[p.x,p.z,drive.distance,p.damage]
 f.stop();drive.land()
 assert(!p.flying&&!p.winged&&!p.flight&&p.v===0&&p.vehicle===3)
 assert.deepEqual([p.x,p.z,drive.distance,p.damage],[x,z,km,damage])
 for(let i=0;i<hz;i++)drive.update(1/hz,{forward:true})
 assert(p.v>0&&drive.distance>km)
}
for(const hz of [30,60,120,144]){
 const start=runway.position(105)
 takeoff(start)
 let s=press(1,hz)
 assert(s.agl>15&&s.morph>.5&&s.morph<.6)
 s=press(3,hz)
 assert(s.morph===1&&s.agl>60&&!s.crashed)
 const y=p.y
 press(1,hz,["ArrowDown","KeyD","KeyW"])
 assert(p.a>start.a+.5&&p.y>y+18)
 s=press(6,hz,["ShiftRight"])
 const boosted=s.ias
 assert(boosted>910&&boosted<915&&p.injecting)
 const h=p.y
 press(1,hz,["ArrowUp","KeyS"])
 assert(p.y<h-20)
 press(5,hz,["Space"])
 assert(p.v<.5&&Math.abs(p.vy)<.1)
 const camera=new PerspectiveCamera(55,1.63,.045,15000)
 for(let cam of [0,1,3]){
  f.render(1/hz,0,camera,{cam})
  assert(camera.matrixWorld.elements.every(Number.isFinite))
 }
 assert(f.key("KeyX"))
 press(1,hz)
 assert(s.landing&&f.key("KeyX")&&!s.landing)
 press(.6,hz,["Space"])
 down(hz)
 console.log(hz,"Hz • deployed, flew at",boosted.toFixed(2),"km/h, hovered, landed and drove again")
}
Object.assign(p,runway.position(115));drive.reset()
for(let i=0;i<300;i++)drive.update(1/60,{nitro:true})
assert(p.v*3.6>740)
const before=[p.x,p.y,p.z,p.v]
f.start({winged:true})
assert.deepEqual([p.x,p.y,p.z,p.v],before)
press(3,60,["ShiftLeft"])
assert(p.flight.ias>900)
down(60)
console.log("Full-speed road to flight and back on the runway")
for(const i of [0,21,29,67,72,86]){
 takeoff(d.destination(pois[i]))
 const s=press(5,60,["Space"])
 assert(!s.crashed&&s.agl>30,pois[i].name)
 down(60)
}
assert.equal(impacts.length,0)
console.log("Assisted takeoffs and landings in the city, Niemcz and at EPBY")
// A rolling launch must still collide before the wings reach full span.
const road=d.destination(pois[72])
Object.assign(p,road);drive.reset()
const h=d.surface(p.x,p.z).y
const post={x:p.x+24*Math.sin(p.a),z:p.z-24*Math.cos(p.a),r:.32,y:h,height:28,kind:"maszt KX"}
d.obstacle(post)
p.v=36
f.start({winged:true})
press(.94,60)
assert(p.flight.crashed&&p.flight.morph<.6)
assert.equal(p.flight.kind,post.kind)
assert.equal(impacts.length,1)
f.stop()
console.log("Rolling departure collision before full deployment")
