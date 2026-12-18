import assert from "node:assert/strict"
import {Track} from "../net/track.js"
import {DriveRoom} from "./room.js"
import {crossing} from "./foot.js"
import {encodePose,readPose,poseOK,stamp,randomString,WIDTH} from "../net/wire.js"
import {vehicleState,applyRecoil} from "../people/impact.js"

const frame=(p,t=1000,epoch=5)=>readPose(stamp(encodePose(p,3,epoch,!!p.paused),p.onFoot?2:1,t))
const car=(x=-4,speed=19,vehicle=0,z=0)=>({x,y:39,z,a:speed>=0?Math.PI/2:-Math.PI/2,
 v:Math.abs(speed),vx:speed,vy:0,vz:0,omega:0,vehicle})
const person=(p={})=>({...car(0,0),onFoot:true,walker:true,mode:"idle",age:.41,grounded:true,shield:0,...p})
const near=(x,v,e=.001)=>assert(Math.abs(x-v)<e,JSON.stringify({x,v}))

// A parked model and all avatar states share the existing packet, with no
// extra per-joint messages. Pose switching must not consume the next car.
for(const mode of ["idle","walk","run","jump","land","wade","swim","freefall","chute","enter","exit","climb","ragdoll","recover","jetpack"]){
 const lip=mode==="climb"?{x:1.04,y:42.33,z:-.91}:null,wet=mode==="wade"||mode==="swim"
 const p=person({mode,open:.44,dive:.822,thrust:.59,boost:.89,pitch:-.319,wet,overWater:mode==="jump",waterY:39.75,parked:car(-16,0,2),progress:.69,lip,vault:!!lip})
 const b=encodePose(p)
 assert.equal(b.byteLength,WIDTH);assert(poseOK(b))
 const q=frame(p)
 assert(q.onFoot&&q.walker);assert.equal(q.kind,7);assert.equal(q.parked.kind,2)
 assert.equal(q.wetFeet,wet);assert.equal(q.mode,mode);assert.equal(q.vault,!!lip)
 near(q.progress,.69,.005)
 assert.equal(q.overWater,mode==="jump")
 near(q.open,.44,.005)
 near(q.dive,mode==="freefall"||mode==="chute"?.822:0,.005)
 if(mode==="jetpack"){
  near(q.pitch,-.319);near(q.thrust,.59,.005);near(q.boost,.89,.005)
  near(q.swimSpeed,0);near(q.stroke,0)
 }
 if(wet)near(q.depth,.75)
 if(lip)for(const k of ["x","y","z"])near(q.lip[k],lip[k])
}
for(const mode of ["jump","freefall","chute","jetpack"]){
 const track=new Track()
 track.push(frame(person({mode,overWater:true,y:34,vy:-13})),500)
 track.push(frame(person({mode:"swim",wet:true,y:31.6,waterY:33}),1080),580)
 const mid=track.sample(540,true)
 near(mid.y,33.5);near(mid.vy,-13);near(mid.agl,.5)
}
for(const [offset,value] of [[9,70],[10,12],[56,7],[56,38]]){
 const q=encodePose(person())
 new DataView(q).setUint8(offset,value)
 assert(!poseOK(q))
}
for(const field of [12,16,20,48,60,64,68]){
 const q=encodePose(person({parked:car(-20)}))
 new DataView(q).setFloat32(field,NaN,true)
 assert(!poseOK(q))
}
for(const model of [0,1,2,3]){
 for(const sign of [-1,1])for(const speed of [15,30,87]){
  const v=sign*speed,dt=100
  const p=car(sign*(-3.12-speed*.031),v,model)
  const q={...p,x:p.x+dt*.001*v}
  const hit=crossing(frame(p),frame(q,1000+dt),frame(person()))
  assert(hit?.event.down,JSON.stringify({model,v,p,q,hit}))
  const kg=vehicleState(q,0).kg
  near(kg*hit.delta,hit.impulse,.0001)
  applyRecoil(q,hit)
  assert(q.v>speed*.9&&q.v<speed)
  assert(hit.event.vx*sign>0)
 }
}
const check=(patch={},prev={},cur={},t=1000)=>crossing(frame({...car(-3.3,20),...prev},t),frame({...car(-1.3,20),...cur},t+100,cur.epoch),frame(person(patch),t))
assert(check()?.event.down);assert(check({}, {}, {},2**32-50)?.event.down)
for(const mode of ["climb","swim","wade","exit","enter","recover","ragdoll"])assert(!check({mode}))
for(const skip of [{y:47},{z:2.2},{shield:.3}])assert(!check(skip))
assert(!check({},{},{paused:true}));assert(!check({},{},{epoch:6}))
const slow=check({},{vx:1.61,v:1.61,x:-2.48},{vx:1.61,v:1.61,x:-2.32})
assert(!slow||!slow.event.down)
assert(!crossing(frame(car()),frame(car(-1,20),20004),frame(person())))
let clock=40000
class Wire{
 readyState=1
 events=[]
 send(x){this.events.push(typeof x==="string"?JSON.parse(x):readPose(x))}
 serializeAttachment(){}
 close(){this.readyState=3}
 count(t){return this.events.filter(e=>e.t===t).length}
}
const room=new DriveRoom(()=>clock)
function connect(name){
 const hello={id:randomString(26),name,weather:0,open:room.size===0,resume:false}
 const seat=room.admit(hello)
 assert.equal(typeof seat,"object")
 const wire=new Wire()
 room.add(wire,seat,hello)
 return wire
}
const driver=connect("Maja"),ped=connect("Adam")
const move=(client,q,epoch=4)=>room.message(client,encodePose(q,1,epoch))
move(ped,person({parked:car(-28,0,1)}));move(driver,car(-3,19))
clock+=64;move(driver,car(-1.78,19))
assert.equal(driver.count("brush"),1);assert.equal(ped.count("fall"),1)
assert.equal(ped.count("hit")+driver.count("hit"),0)
const impact=ped.events.find(e=>e.t==="fall")
assert(impact.event.down&&impact.epoch===4&&impact.driver===1)
for(let i=0;i<4;i++){clock+=55;move(driver,car(-3,19));clock+=55;move(driver,car(-1.95,19))}
assert.equal(ped.count("fall"),1)
const late=connect("Piotr")
assert(late.events.some(e=>e.onFoot&&e.parked?.kind===1))
clock+=1900;move(driver,car(-3,19));clock+=65;move(driver,car(-1.73,19),6)
assert.equal(ped.count("fall"),1)
clock+=1900;move(driver,car(-3,19),7);clock+=65;move(driver,car(-1.73,19),7)
assert.equal(ped.count("fall"),2)
console.log("Passed local room checks for the 15 avatar states, 24 moving impacts, frame wrap, shielding, respawn and late joins.")

