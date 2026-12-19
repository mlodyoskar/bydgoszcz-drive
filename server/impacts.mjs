import assert from "node:assert/strict"
import {DriveRoom} from "./room.js"
import {collide} from "./contact.js"
import {CAPACITY,COLORS,encodePose,readPose,stamp,uniqueName} from "../net/wire.js"
import {Track} from "../net/track.js"
import {mass} from "../net/hulls.js"
import {overlap} from "../net/sweep.js"
import {formation,launchSite} from "../net/formation.js"
import {grid,lane} from "../net/course.js"
import {runway} from "../strip.js"

const close=(a,b,tol=.001)=>assert(Math.abs(a-b)<tol,`${a} does not match ${b}`)
const vehicle=(k=0,x=0,v=0,z=0,y=60)=>({
 x,y,z,a:v<0?-Math.PI/2:Math.PI/2,vehicle:Math.min(k,3),v:Math.abs(v),vx:v,
 flying:k>3,helicopter:k===5,winged:k===6,flight:{morph:k===6?1:0,gear:0,agl:k>3?60:0}
})
const frame=(p,t,id=1,epoch=0)=>readPose(stamp(encodePose(p,0,epoch,!!p.paused),id,t))
const roll=2**32-51
const collision=(p,q,dt=100)=>collide(frame(p,roll),frame({...p,x:p.x+p.vx*dt/1000},roll+dt),frame(q,roll+dt,2))

assert.equal(CAPACITY,16)
assert.equal(new Set(COLORS).size,CAPACITY)
const names=[]
for(let i=0;i<CAPACITY;i++){
 const name=uniqueName(names,"ŹdźbłoBydgoszczy")
 assert([...name].length<=16&&!names.some(n=>n.name===name))
 names.push({name})
}
const bots=Array.from({length:CAPACITY},(_,i)=>({id:i+1,active:true,peers:new Map(names.map((_,j)=>[j+1,{id:j+1,track:{}}]))}))
const separated=(list,margin)=>{
 for(const [i,p] of list.entries())for(const q of list.slice(i+1))
  assert(Math.hypot(p.x-q.x,p.z-q.z)>margin)
}
for(const opt of [{},{heli:true},{approach:true}]){
 const starts=bots.map(net=>launchSite(net,opt))
 if(opt.heli)assert.equal(starts.filter(p=>p.air).length,CAPACITY-1)
 else for(const s of starts)assert(Math.abs(runway.local(s.x,s.z).v)<24)
 separated(starts.filter(p=>Number.isFinite(p.x)),16)
}
separated(bots.map(b=>{const [x,z]=formation(b.id,true,true).next().value;return {x,z}}),17)
const lanes=bots.map(b=>grid(lane(b.id-1,CAPACITY)))
separated(lanes,3.3)
assert(lanes.every(p=>Math.abs(runway.local(p.x,p.z).v)<runway.width/2-4))
console.log("Sixteen unique names, colours, sprint lanes, runway starts, helicopter spacing and flight formation passed")

const crawl=collision(vehicle(0,-4.5,.9),vehicle())
assert(crawl.first.impulse>0&&crawl.first.speed<1&&crawl.second.impulse>0)
const side=collision(vehicle(2,-5,32,1.3),{...vehicle(),a:0})
assert(Math.abs(side.second.twist)>.5)
const hit=collision(vehicle(3,-12,206),vehicle(2,-1,-140))
assert(hit.first.impulse<hit.second.impulse)
close(mass[3]*hit.first.impulse,mass[2]*hit.second.impulse)
assert(hit.first.x<hit.second.x&&hit.first.nx<-.99&&hit.second.nx>.99)
const wall=collision(vehicle(2,-6,32),{...vehicle(),paused:true})
assert(wall.second.parked&&wall.second.impulse===0&&wall.first.impulse>32)
assert(!collision(vehicle(2,-8,140),vehicle(2,0,0,2.1)))
assert(!collision(vehicle(2,-8,140),vehicle(2,0,0,0,64)))
assert(!collision(vehicle(4,-22,230),vehicle(4,-5,-230,0,88)))
const air=collision(vehicle(4,-22,230),vehicle(4,-5,-230))
assert(air.first.part==="nose"&&air.second.part==="nose"&&air.fx.motionA[7]&&air.fx.motionB[7])
const wing=collision(vehicle(4,-22,230),vehicle(4,-5,-230,8))
assert([wing.first.part,wing.second.part].includes("wing"))
const rotor=collision(vehicle(5,-12,23),vehicle(5,-2,-23))
assert.equal(rotor.first.part,"rotor")
assert(collision(vehicle(6,-18,207),vehicle(6,-2,-207,9)))
for(let a=0;a<7;a++)for(let b=0;b<7;b++){
 const p=vehicle(a,-12,157,0,a===4||a===5?61:60)
 const q=vehicle(b,0,0,0,b===4||b===5?61:60)
 const h=collision(p,q)
 assert(h&&h.first.impulse>0&&h.second.impulse>0,`contact ${a} => ${b}`)
 assert(!JSON.stringify(h).includes("null"))
 const apart={...q,y:75}
 assert(!overlap(frame(p,0),frame(apart,0))&&!collision(p,apart))
}
const track=new Track()
track.push(frame(vehicle(4,-22,230),roll),600)
track.strike(air.fx,true,690)
const held=track.sample(730)
assert(held.flight.crashed&&held.vx===0&&held.x<-7)
track.push(frame(vehicle(4,5,230),roll+115),740)
assert.equal(track.sample(751).x,held.x)
track.push(frame(vehicle(0,79),roll+160,1,1),760)
assert.equal(track.sample(760).x,79)
console.log("All 49 vehicle pairs, slow push, weight, rotation, parked car, clean passes, wings, rotors, height and clock wrap passed")

function group(n){
 let time=roll
 const room=new DriveRoom(()=>time)
 const clients=Array.from({length:n},(_,i)=>{
  const request={name:"Pilot",id:String(i),open:!i,weather:0}
  const ws={readyState:1,log:[],serializeAttachment(){},send(m){if(typeof m==="string")this.log.push(JSON.parse(m))}}
  room.add(ws,room.admit(request),request)
  return ws
 })
 function pose(i,p,epoch=0,ack=0){
  room.message(clients[i-1],encodePose(p,0,epoch,!!p.paused,ack))
 }
 const events=(i,t="hit")=>clients[i-1].log.filter(e=>e.t===t)
 return {room,clients,pose,events,advance:ms=>time+=ms}
}
// The first two pairs once shared a cooldown key when the capacity grew.
const pairs=[[1,13],[2,3],[4,16],[5,11],[6,14],[7,10],[8,15],[9,12]]
const all=group(CAPACITY)
for(const [i,[a,b]] of pairs.entries()){
 all.pose(a,vehicle(0,-7,65,300*i))
 all.pose(b,vehicle(0,0,0,300*i))
}
all.advance(90)
for(const [i,[a,b]] of pairs.entries()){
 all.pose(a,vehicle(0,-1.15,65,300*i))
 for(const id of [a,b]){
  assert.equal(all.events(id).length,1)
  assert.equal(all.events(id,"strike").length,1)
  assert.equal(all.events(id)[0].id,id===a?b:a)
 }
}
assert.equal(all.room.collisionTimes.size,8)
all.room.remove(all.clients[12])
assert.equal(all.room.collisionTimes.size,7)

// The farthest target deliberately registers first. The same incoming
// segment cuts both. A delayed pre-impact packet must not hit the far car.
const queue=group(4)
queue.pose(1,vehicle(0,7))
queue.pose(2,vehicle(0,0))
queue.pose(3,vehicle(2,-12,140))
queue.pose(4,vehicle(0,0,0,22))
queue.advance(160)
queue.pose(3,vehicle(2,10.4,140))
assert.equal(queue.events(3).length,1)
assert.equal(queue.events(3)[0].id,2)
assert.equal(queue.events(4,"strike").length,1)
assert.equal(queue.events(4).length,0)
const stopped=queue.room.seats[2].current
assert(stopped.x<-4.4&&stopped.vx<100)
queue.advance(21)
queue.pose(3,vehicle(2,13.34,140))
assert.equal(queue.room.seats[2].current,stopped)
assert.equal(queue.events(1).length,0)
const response=queue.events(2)[0]
queue.advance(35)
queue.pose(2,vehicle(0,4.6,response.vn),0,response.serial)
assert.equal(queue.events(1)[0].id,2)
assert.equal(queue.events(2).length,2)
assert.equal(queue.events(3).length,1)
queue.pose(3,vehicle(1,45),1)
assert.equal(queue.room.seats[2].current.x,45)

const spawning=group(2)
spawning.pose(1,vehicle())
spawning.pose(2,vehicle())
assert.equal(spawning.events(2,"space").length,1)
assert.equal(spawning.events(1,"space").length,0)
spawning.advance(80)
spawning.pose(2,vehicle(0,2,23))
assert.equal(spawning.events(1).length,0)
spawning.advance(180)
spawning.pose(2,vehicle(0,6,23))
assert.equal(spawning.room.overlappingSpawns.size,0)
spawning.advance(110)
spawning.pose(2,vehicle(0,4,-21))
assert.equal(spawning.events(1).length,1)
console.log("Eight simultaneous impacts, seat reuse, witness FX, delayed packets, chain reaction and safe respawn passed")

import {playerContacts} from "../net/contacts.js"
let clock=performance.now(),applied=0,reports=0
const driver=frame(vehicle(0,-4.49),clock),park=frame({...vehicle(),paused:true},clock,2)
const peer={id:2,track:{last:park,at:clock}}
const net={epoch:0,id:1,active:true,peers:new Map([[1,{id:1,track:{}}],[2,peer]]),
 now:()=>clock,confirm(){},tick(){reports++}}
const contact=playerContacts({net,player:driver,gamepad:{onlineHit(){applied++},mode:()=>"drive",toast(){}}})
contact.apply({...wall.first,time:clock,kind:0})
for(let i=0;i<100;i++){
 clock+=20
 contact.begin(clock,.02)
 driver.vx=driver.v=.75
 driver.x+=.015
 contact.constrain(clock)
}
close(driver.x,-4.45)
close(driver.v,0)
assert.equal(applied,1)
assert.equal(reports,1)
park.paused=false
for(let i=0;i<4;i++){
 clock+=20
 contact.begin(clock,.02)
 driver.vx=driver.v=.78
 driver.x+=.015
 contact.constrain(clock)
}
assert(driver.v>.5&&reports===2)
console.log("Steady bumper contact without repeated damage and release on resuming passed")
