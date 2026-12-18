import assert from "node:assert/strict"
import {PerspectiveCamera,Scene} from "three"
import {createAvatar} from "../people/avatar.js"
import {fixture} from "../fixture.mjs"
import {populate} from "../decoration.mjs"
import {runway} from "../strip.js"
import {offset,turnBy} from "./ground.js"
import {locomotion} from "./motion.js"
import {followCamera} from "./camera.js"
import {walks} from "./walks.js"
import {playerTraffic} from "./traffic.js"
import {parkingBox,boxContact} from "./ground.js"
import {jumpRun} from "../skydive/spot.js"
import {reversingView} from "../chase.js"

const d=fixture()
populate(d)
const events=[]
const m=locomotion(d,undefined,(kind,value)=>{events.push({kind,value});if(kind==="enter")s.attached=true})
const {s,world}=m
function site(x,z,a){
 const q=world.level(x,z,d.surface(x,z).y)
 return {x,z,a,y:q.top}
}
function start(place,car){
 m.start(place,car)
 events.length=0
}
const base=runway.position(836,-12)
const ground=site(base.x,base.z,base.a)
const turnInput=(turn=0,up=0,down=0,sprint=false)=>({turn,up,down,sprint,analog:false})
const near=(x,v,e=.001)=>assert(Math.abs(x-v)<e,JSON.stringify({x,v,tolerance:e,mode:s.mode}))
function time(t,control={},rate=60,onFrame){
 const n=Math.max(1,Math.round(t*rate))
 for(let i=0;i<n;i++){
  m.step(t/n,control)
  assert(Number.isFinite(s.x+s.y+s.z+s.vx+s.vz+s.vy+s.speed+s.a))
  onFrame?.(s)
  if(s.attached)break
 }
}
function tested(key){return events.some(e=>e.kind===key)}
// One of the eaves on the turn east of the start used to block a pilot
// 87 m above the roof. Check both ends of the wall and both flight speeds.
{
 const x=405.6,z=211.8,y=d.ground(x,z)+3
 assert(world.contact(x,y,z,.398).best,"ground-level brickwork must still block")
 for(let i=0;i<96;i++){
  const a=i*Math.PI/48
  assert(!world.contact(x+.296*Math.cos(a),131.45,z+.296*Math.sin(a),.398).best)
 }
 for(const v of [175,277.5])for(const rate of [24,60,120]){
  start({x:405.26,z:207.8,y:131.45,a:Math.PI})
  m.jet(null,true)
  Object.assign(s,{age:5,vx:0,vz:v,speed:v,pitch:1.562,boost:1,overdrive:1,hyper:v>175?1:0})
  time(.12,{up:1,overdrive:1,hyper:v>175?1:0},rate)
  near(s.speed,v,.001);near(s.x,405.26,.001);near(s.z,207.8+v*.12,.01)
 }
}
for(const p of walks){
 const q=site(p.x,p.z,p.a)
 start(q)
 assert(world.clear(s.x,s.y,s.z),p.name)
 assert(["swim","idle","wade"].includes(s.mode),p.name)
}
const angle=ground.a
const away=offset(ground,-1.96,-.66),inside=offset(ground,-.41,-.1)
const car={...ground,vehicle:0}
const stand={...site(away.x,away.z,angle),side:-1},seat={...site(inside.x,inside.z,angle),y:ground.y}
start(seat,car);m.door("exit",seat,stand,car);time(.52)
near(s.door,1)
time(.65);assert.equal(s.mode,"idle");assert(tested("exit"));near(s.door,0)
time(.9,{up:1,yaw:angle+Math.PI/2})
assert(!world.contact(s.x,s.y,s.z).best)
assert(Math.hypot(s.x-ground.x,s.z-ground.z)>1.2)
m.door("enter",seat,stand,car);time(1.13)
assert(tested("enter"));near(s.x,seat.x);near(s.z,seat.z);near(s.door,0)

for(const rate of [18,30,60,120,165]){
 start(ground)
 time(.7,{up:1},rate);assert.equal(s.mode,"walk");near(s.speed,1.91)
 time(1,{up:1,sprint:true},rate);assert.equal(s.mode,"run");near(s.speed,6.78)
 m.action()
 let max=0
 time(1.27,{up:1,sprint:true},rate,q=>max=Math.max(max,q.agl))
 assert(max>1.17&&max<1.27)
 assert(tested("jump")&&tested("land")&&tested("step"))
 assert.equal(s.mode,"run");assert(s.grounded)
 time(.5,{},rate);assert.equal(s.mode,"idle")
 const pushed=m.fall({down:false,vx:.98,vy:0,vz:0,speed:.98})
 assert(pushed&&s.mode==="idle")
 time(.5,{},rate)
 const old={x:s.x,z:s.z}
 const strike={down:true,vx:12,vy:1.75,vz:1.13,speed:16.5,spin:2.1,pitch:.6}
 assert(m.fall(strike))
 assert(!m.fall(strike));assert.equal(s.mode,"ragdoll")
 let highest=0,rise=0
 time(4.7,{},rate,q=>{
  highest=Math.max(highest,q.agl)
  if(q.mode==="recover")rise++
 })
 assert(highest>.86&&highest<1.16)
 assert(rise>=rate*1.14&&rise<1.4*rate)
 assert.equal(s.mode,"idle");assert(tested("recovered"))
 const travel=Math.hypot(old.x-s.x,old.z-s.z)
 assert(travel>7&&travel<19)
 console.log(rate,"Hz",max.toFixed(2),"m jump,",travel.toFixed(2),"m after impact")

 // A single held key bends the camera once, and never starts a feedback
 // loop. Diagonal running, reversing and applying the brake also converge.
 for(const input of [turnInput(1),turnInput(-1),turnInput(0,0,1)]){
  start(ground)
  const camera=new PerspectiveCamera(55,1.6,.1,1000),view=followCamera(camera,world)
  view.reset(s)
  let velocity=0,prior=s.a
  const steer=(i,t)=>{
   for(let j=0;j<Math.round(rate*t);j++){
    m.step(1/rate,view.controls(s,1/rate,i))
    view.pose(s,1/rate)
    velocity=Math.max(velocity,Math.abs(turnBy(prior,view.yaw))*rate)
    prior=view.yaw
   }
  }
  steer(input,2.1)
  const expected=ground.a+Math.atan2(input.turn,input.up-input.down)
  near(turnBy(view.yaw,expected),0,.005)
  near(turnBy(s.a,expected),0,.005)
  assert(velocity<5.02)
  const hold=s.a
  steer(input,1)
  near(turnBy(s.a,hold),0,.005)
  steer(turnInput(0,1,0,true),.44)
  steer(turnInput(1,1,0,true),.48)
  steer(turnInput(0,1,0,true),.81)
  assert(turnBy(hold,s.a)>.81&&turnBy(hold,s.a)<1.49)
  near(turnBy(view.yaw,s.a),0,.015)
 }
 // Even if the other driver brakes directly underneath the player,
 // allow the hips to settle on the bonnet, slide off, and stand in free space.
 for(const vehicle of [0,1,3]){
  start(ground)
  const stopped={...ground,vehicle,v:0,vx:0,vz:0}
  const link={net:{sharing:true},cars:{slots:new Map([[2,{p:stopped}]])}}
  const traffic=playerTraffic({motion:m,player:{onFoot:true},online:()=>link,
   flow:{fleet:[],transit:{bodies:[]},people:{walkers:[]}}})
  m.fall({down:true,speed:5,vx:0,vy:1,vz:0})
  let supported=false
  time(6,{},rate,q=>{
   traffic.update(1/rate)
   if(s.mode==="ragdoll"&&q.agl>1.16&&q.support)supported=true
   if(s.mode==="recover")assert(!boxContact(s.x,s.z,parkingBox(stopped),.19))
  })
  assert(supported&&s.mode==="idle")
 }
 // A tap, deliberate reverse, coasting, and re-accelerating. A bounce in
 // reverse with no throttle must not trigger the automatic swing.
 const carView=reversingView({blocking:(x,z)=>x>1&&Math.abs(z)<5})
 const sim={x:0,z:0,a:0,turn:1,recoil:0,v:-6,throttle:0}
 const pose=(t,forward=false)=>{
  let angle
  for(let i=0;i<Math.round(rate*t);i++)angle=carView.turn(sim,1/rate,forward)
  return angle
 }
 near(pose(.82),0)
 sim.throttle=-1
 near(pose(.093),0)
 near(pose(1.47),Math.PI)
 sim.throttle=0
 near(pose(.6),Math.PI)
 near(pose(1.46,true),0)
 sim.recoil=.2;sim.throttle=-1
 near(pose(.87),0)
 // Start without forward speed, fly on boost and let the controller hover.
 start(ground)
 assert(m.jet()&&s.mode==="jetpack")
 time(2.2,{},rate)
 near(s.agl,1.69,.06);near(s.vy,0,.002)
 time(2.1,{up:1,boost:true,ascend:true},rate)
 assert(s.speed>32&&s.vy>13&&s.thrust>.7&&s.agl>23)
 time(2.3,{},rate)
 near(s.speed,0,.04);near(s.vy,0,.002)
 m.action();assert.equal(s.mode,"jetpack")
 assert(m.jet()&&s.mode==="freefall")
 time(.67,{dive:true},rate);assert(s.vy< -6&&s.dive>.9)
 m.action();assert.equal(s.mode,"chute")
 time(.61,{},rate)
 const partial=s.open
 assert(m.jet()&&partial>.44&&s.open===partial)
 time(1.37,{},rate);assert(s.open===0&&Math.abs(s.vy)<.13)
 time(13,{descend:true},rate)
 assert(s.grounded&&s.mode==="idle"&&tested("ignite")&&tested("shutdown")&&tested("land"))
 assert(s.boost===0&&s.thrust===0)
 // A burn out of the river raises the feet through the surface without
 // teleporting to dry land. Descending again must restore swimming.
 start(site(61.5,167,1.91));assert(s.wet&&s.mode==="swim")
 const feet=s.y
 assert(m.jet());near(s.y,feet)
 time(2.56,{},rate)
 assert(!s.wet&&s.mode==="jetpack");near(s.agl,1.70,.065)
 time(3,{descend:true},rate);assert(s.wet&&s.mode==="swim")
 // Jet and helicopter exits, followed by an early pull and a full landing.
 for(const helicopter of [true,false]){
  m.eject({...ground,y:ground.y+122,v:helicopter?0:145,helicopter})
  assert.equal(s.mode,"freefall");time(1.48,{},rate);assert(s.vy< -9)
  const free=-s.vy
  m.action();assert.equal(s.mode,"chute");time(2.84,{},rate)
  assert(s.open===1&&-s.vy<4&&free>2.8*-s.vy)
  time(40,{up:1},rate)
  assert(s.grounded&&s.mode!=="ragdoll"&&s.open===0)
 }
 m.eject({...ground,y:ground.y+44,helicopter:true})
 time(7.5,{},rate)
 assert(tested("hit")&&tested("recovered"));assert.equal(s.mode,"idle")
}
// A flat mock without d.kerb never plants the shoes. Use the actual
// pavement solver and a long straight, then change gait and start flying.
{
 const pilot=createAvatar(new Scene(),{d})
 let frames=0,worst=0
 for(const hz of [18,30,45,59,60,90,120,165]){
  const check=u=>{
   const {joints:j}=pilot.update(u,1/hz)
   for(let i=9;i<=12;i++){
    const length=j[i].distanceTo(j[i+2])
    worst=Math.max(worst,Math.abs(length-.433))
    assert(Math.abs(length-.433)<.0008,hz+" Hz "+u.mode+" leg "+i+" length "+length)
   }
   frames++
  }
  const go=(seconds,keys={})=>time(seconds,{yaw:ground.a,...keys},hz,check)
  pilot.hide();start(ground)
  go(.42);go(5,{up:1,sprint:true});go(1.7,{up:1});go(.33)
  go(8.86,{up:1,sprint:true});go(.27);go(1,{up:1});go(.63)
  go(1.74,{up:1,sprint:true});m.action();go(1.52,{up:1,sprint:true});go(.6)
  assert(m.jet());go(.95,{ascend:true});go(.46);go(6,{descend:true});go(.52)
  assert.equal(s.mode,"idle")
 }
 pilot.dispose()
 console.log("Leg length across transitions",frames,"frames, max error",worst.toExponential(2),"m")
}
// A fast F → J → F sequence is still under the helicopter's rotor.
m.eject({...ground,y:ground.y+138,helicopter:true})
assert(s.rotorWait>.3);m.jet();time(.084);m.jet()
m.action();time(.035)
assert(s.mode==="chute"&&s.open===0&&s.rotorWait>.07)
time(3.92);assert(s.open===1&&s.rotorWait===0)
// Deploying engines during a full dive must take time and altitude.
m.eject({...ground,y:ground.y+1000,helicopter:true})
time(15,{dive:true})
const dive={...s}
assert(dive.vy< -80&&dive.dive>.99&&dive.agl>150)
assert(m.jet());near(s.vy,dive.vy)
time(2.5)
assert(s.mode==="jetpack"&&s.agl>68&&dive.agl-s.agl>55&&Math.abs(s.vy)<.1)
const groundAt=world.level(s.x,s.z,s.y)
start({...dive,y:groundAt.top+13,agl:13})
Object.assign(s,{mode:"freefall",vy:dive.vy,grounded:false})
m.jet();time(.35)
assert(s.mode==="ragdoll"&&tested("hit"))
assert(!m.jet());time(6);assert(s.mode==="idle")
// A pilot may pass on either side of the Staromiejski deck. Trying to
// fly straight through the girders leaves the pilot outside their rim.
for(const [height,clear] of [[1.7,true],[3.8,false],[4.7,false],[11.3,true]]){
 start(site(61.5,167,1.91));m.jet()
 s.y=33.05+height;s.vy=0;s.jetLift=null
 time(3.64,{up:1})
 assert.equal(s.mode,"jetpack")
 assert(clear?s.x>104:s.x<83)
 near(s.y,33.05+height,.01)
}
// A high jump from the map uses the same aircraft exit and terrain.
for(const target of [{x:-8999,z:8899},{x:14199,z:-9899},...walks]){
 const spots=[]
 for(let id=0;id<16;id++){
  const launch=jumpRun(target,d.bounds,id)
  assert(launch&&launch.height===1000)
  assert(launch.x>=-8980&&launch.x<=14180&&launch.z>=-9880&&launch.z<=8880)
  const point=offset(launch,2.16,296)
  near(point.x,target.x);near(point.z,target.z)
  for(const other of spots)assert(Math.hypot(launch.x-other.x,launch.z-other.z)>11)
  spots.push(launch)
 }
}
for(const place of [walks[5],walks[7]]){
 const q=jumpRun(place,d.bounds)
 const aircraft={...q,y:d.ground(q.x,q.z)+1001.28,helicopter:true,flight:{},v:0}
 events.length=0
 m.eject(aircraft)
 assert(s.mode==="freefall")
 for(let i=0;i<34*120&&s.agl>94;i++)m.step(1/120)
 assert.equal(events.filter(e=>e.kind==="altimeter").length,1)
 assert(s.agl<=94&&s.vy< -47)
 m.action()
 time(32,{},60)
 assert(s.grounded&&s.mode==="idle"&&tested("land"))
 const gap=Math.hypot(s.x-place.x,s.z-place.z)
 assert(gap<22,place.name+" "+gap.toFixed(1))
}
m.eject({...ground,y:ground.y+310,v:143})
m.action();time(2)
near(s.open,1)
m.action();time(.195)
assert(s.open>.54&&s.open<.64&&s.mode==="freefall")
const open=s.open
m.action();near(s.open,open)
time(1.71)
const brake=s.vy
m.action();time(1.61)
assert(s.vy<brake-12&&s.open===0)
m.action();time(2.13)
near(s.open,1)
assert(s.vy> -4&&tested("fold"))
start(site(91.9,181.4,1.2916))
const run={up:1,yaw:1.2916,sprint:true}
time(.53,run);m.action()
let approachingWater=false
time(2.08,run,60,q=>{if(q.mode==="jump"&&q.vy< -1.2&&q.overWater)approachingWater=true})
assert(approachingWater&&!s.overWater)
assert.equal(s.mode,"swim");assert(tested("splash"));assert(s.x>97)
start(site(10,165,0));const modes=new Set()
time(5,{up:1,yaw:0},60,q=>modes.add(q.mode))
assert(modes.has("wade")&&modes.has("walk")&&modes.has("swim"))
time(5,{up:1,yaw:Math.PI})
assert.equal(s.mode,"walk");assert(!s.wet&&s.grounded);assert(tested("wade"))
start(site(61.5,167,1.91))
time(3)
assert.equal(s.mode,"swim");assert(s.x>62.36);near(s.y,31.65,.014)
time(14,{up:1,sprint:true,yaw:1.91})
assert.equal(s.mode,"swim");assert(s.x>98)
start(site(123,197,Math.PI));time(5.2,{up:1,sprint:true,yaw:Math.PI})
assert(s.mode==="swim"&&s.z<208.6)
for(const [x,z,a] of [[-401.3,230.3,-3.066],[-374.58,350.11,-2.334]]){
 start(site(x,z,a));time(6,{up:1,yaw:a})
 assert.equal(s.mode,"swim")
 m.action();time(.34)
 assert(s.mode==="climb"&&s.vault&&s.lip)
 const lip=s.lip
 time(.9)
 assert(s.y>lip.y)
 time(1)
 assert.equal(s.mode,"idle");assert(s.bridge);near(s.y,lip.y-1.11,.12)
}
console.log("Passed scenic spawns, walk/run, steering and camera, skydives, jetpack, safe doors, recovery, bridge jump, current, shallows, mooring and low piers.")

