import assert from "node:assert/strict"
import {DriveRoom} from "./room.js"
import {Track} from "../net/track.js"
import {PROTOCOL,CAPACITY,randomString,encodeAuth,decodeAuth,normalizeName,normalizeCode,encodePose,poseOK,readPose,stamp,pretty} from "../net/wire.js"
const delay=1e5
let now=delay
class Wire{
 readyState=1
 received=[]
 send(data){this.received.push(typeof data==="string"?JSON.parse(data):data.slice(0))}
 serializeAttachment(data){this.stored=structuredClone(data)}
 close(){this.readyState=3}
}
function connect(room,name,create=false,key=randomString(26),resume=false){
 const hello={name,id:key,open:create,weather:0,resume}
 const seat=room.admit(hello)
 if(typeof seat==="string")return seat
 const ws=new Wire()
 room.add(ws,seat,hello)
 return {ws,id:seat.id,key}
}
const entry={name:"Zosia Łącka",id:randomString(26),code:randomString(10),auth:randomString(40),resume:false,weather:0}
assert.deepEqual(decodeAuth(PROTOCOL+", "+encodeAuth(entry)),entry)
assert.equal(normalizeName("  Żółw🛰️ <x>  "),"Żółw x")
assert.equal(decodeAuth("invalid"),null)
assert.equal(normalizeCode("https://example.test/#"+pretty(entry.code)),entry.code)
assert.equal(normalizeCode("ABCDE1234"),"")
const room=new DriveRoom(()=>now)
assert.equal(connect(room,"guest"),"gone")
const host=connect(room,"Tomek",true)
const guest=connect(room,"tomek")
assert.equal(guest.ws.stored.name,"tomek 2")
assert.equal(connect(room,"host2",true),"exists")
const pose={x:83.01,z:-245.88,y:48.2,a:-2.221,pitch:.7,bank:-.452,v:112,vz:-89,vx:11,rotor:.665,damage:.9,steer:.25,injecting:true,boost:.5,armHeight:.19,hand:true}
for(let kind=0;kind<=6;kind++){
 const f=encodePose({...pose,vehicle:Math.min(kind,3),flying:kind>=4,helicopter:kind===5,winged:kind===6,flight:{morph:.8,gear:1,agl:151,light:true,flaps:.476,elevator:.432}},7,19,true)
 assert(poseOK(f))
 const v=readPose(f)
 assert(v.kind===kind&&v.epoch===19&&v.paint===7&&v.flight.light&&v.hand&&v.injecting&&v.paused)
 for(const q of ["x","z","y","a","pitch","bank","rotor","steer","boost","armHeight","vx","vz"])assert(Math.abs(pose[q]-v[q])<.005)
 new Uint8Array(f)[0]=8
 room.message(host.ws,f)
 const reported=readPose(guest.ws.received.at(-1))
 assert.equal(reported.id,host.id)
 assert.equal(reported.stamp,now)
 now+=75
}
assert(!poseOK(encodePose({...pose,x:NaN})))
assert(!poseOK(encodePose({...pose,z:1e10})))
assert(!poseOK(new ArrayBuffer(16)))
const send=(client,obj,r=room)=>r.message(client.ws,JSON.stringify(obj))
send(guest,{t:"weather",index:3});assert.equal(room.meta.weather,0)
send(host,{t:"weather",index:4});assert.equal(room.meta.weather,4)
send(guest,{t:"mark",index:72})
assert.equal(room.meta.target.index,72)
send(host,{t:"mark",index:5746});assert.equal(room.meta.target.index,72)
const seats=[host,guest]
for(let i=3;i<=CAPACITY;i++)seats.push(connect(room,"Tomek"))
assert.equal(room.size,CAPACITY)
assert.equal(new Set(room.seats.map(s=>s.name.toLowerCase())).size,CAPACITY)
assert.equal(connect(room,"Extra"),"full")
const resumed=connect(room,"Tomek",true,host.key,true)
assert.equal(resumed.id,host.id);assert.equal(host.ws.readyState,3)
seats[0]=resumed
const wake=new DriveRoom(()=>now)
for(const {ws} of seats)wake.restore(ws,ws.stored)
wake.recover()
assert.equal(wake.size,CAPACITY)
assert.equal(wake.leader,host.id);assert.equal(wake.meta.weather,4)
wake.remove(resumed.ws)
assert.equal(wake.leader,guest.id)
wake.message(guest.ws,"not json");assert.equal(guest.ws.readyState,3)
for(const {ws} of seats)wake.remove(ws)
assert.equal(wake.size,0)
assert.equal(wake.meta.target,null)
const t=new Track(),at=2**32-80
for(let i=0;i<32;i++){
 const frame=readPose(stamp(encodePose({...pose,x:i*3.5,vx:50,a:i%2?3.13:-3.13}),1,at+70*i))
 t.push(frame,8000+70*i+(i%3)*15)
 const q=t.sample(8000+70*i+40)
 assert(Math.abs(q.a)>3.10)
 assert(q.x>=i*3.5-9&&q.x<=i*3.5+.01)
}
assert(t.sample(8e6).x<=31*3.5+8)
t.push(readPose(stamp(encodePose({...pose,x:7600},1,2),1,at+70*32)),10320)
assert(t.sample(10321).x>=7600)
console.log("Online rooms, 16 seats, identity, all vehicles, weather, marks, reconnection, sleep, jitter, rollover, bounds and teleport passed")

const group=new DriveRoom(()=>now)
const driver=connect(group,"Jedynka",true),parked=connect(group,"Dwójka")
const sendPosition=(v,x,speed,epoch=0,kind=0)=>{
 const b=encodePose({x,y:59,z:548,a:Math.PI*.5,v:speed,vx:speed,vehicle:kind},3,epoch)
 group.message(v.ws,b)
}
sendPosition(parked,80,0)
sendPosition(driver,71,206)
now+=64
sendPosition(driver,84,206)
const events=p=>p.ws.received.filter(m=>m.t==="hit")
assert.equal(events(driver).length,1)
assert.equal(events(parked).length,1)
assert(events(parked)[0].nx>.99&&events(driver)[0].nx<-.99)
now+=760
sendPosition(driver,64,200)
now+=79
sendPosition(driver,79,200,1)
assert.equal(events(parked).length,1)
send(driver,{t:"break",item:[8000,54800,0,59,1,0,.03,45,5,45,7,9,.2]},group)
assert.equal(parked.ws.received.at(-1).t,"break")
send(driver,{t:"break",item:[82112,54800,0,59,1,0,.03,45,5,45,7,9,.2]},group)
assert.equal(group.broken.size,1)
const recent=connect(group,"Trzecia")
assert.deepEqual(recent.ws.received[0].broken,[[8000,54800,0]])
console.log("Swept contact at 742 km/h, teleport exclusion, nearby breakage and late join passed")

import {grid,countdown,timeout,start,rankOrder} from "../net/course.js"
import {runway} from "../strip.js"
const race=new DriveRoom(()=>now),one=connect(race,"Sowa",true),two=connect(race,"Dzik"),fan=connect(race,"Kot")
const lobby=(driver,t="ready")=>send(driver,{t,on:true},race)
const stage=(driver,u,epoch=1,k=0,v=0)=>{
 const lane=race.sprint.entries.find(r=>r.id===driver.id)?.lane||0
 const f=runway.position(start+u,lane+v)
 race.message(driver.ws,encodePose({...f,y:70,v:100*(u>0),vehicle:k},1,epoch))
}
function newHeat(){
 now+=10000
 stage(one,0);stage(two,0);stage(fan,-220)
 lobby(two);lobby(one);lobby(two,"start")
 assert(!race.sprint.running)
 lobby(one,"start")
 assert.equal(race.sprint.at,now+countdown)
 assert.equal(race.sprint.entries.length,2)
 assert.equal(race.sprint.entries[1].lane,2.675)
 stage(one,0);stage(two,0)
}
newHeat()
now+=countdown
for(let n=1;n<12;n++){
 now+=1000
 stage(one,n*97);stage(two,n*100)
}
let winners=race.sprint.state().racers.sort(rankOrder)
assert.equal(winners[0].name,"Dzik")
assert.equal(winners[0].result,10000)
assert.equal(winners[1].result,10309)
assert(!race.sprint.running)
newHeat()
now+=300
stage(one,4)
stage(two,1000,2)
assert.deepEqual(race.sprint.entries.map(r=>r.fault),["early","switch"])
newHeat()
now+=countdown
stage(one,1000);stage(two,0,1,1)
assert.deepEqual(race.sprint.entries.map(r=>r.fault),["jump","switch"])
newHeat()
now+=countdown
stage(one,0,1,0,40)
const restored=new DriveRoom(()=>now)
for(const {ws} of [one,two,fan])restored.restore(ws,ws.stored)
restored.recover()
assert(restored.sprint.running)
restored.remove(two.ws)
assert.deepEqual(restored.sprint.entries.map(r=>r.fault),["out","left"])
now+=timeout+1
lobby(fan,"sync")
assert.equal(race.sprint.entries[1].fault,"timeout")
assert(!race.sprint.running)
console.log("Sprint opt-in, lanes, host start, finish interpolation, recovery, timeout and invalid laps passed")

import {streetFrame,streetPacket,readStreet} from "../net/streetWire.js"
const city=new DriveRoom(()=>now)
const a=connect(city,"Ada",true),b=connect(city,"Beata"),c=connect(city,"Czarek")
const place=(q,x,epoch=0)=>city.message(q.ws,encodePose({x,z:10,y:63,a:1},0,epoch))
const scene={fleet:[{group:{visible:true},x:684.29,y:63,z:11,angle:-1.16,vx:8.3,vz:-4.7,spin:0,s:{segmentId:16123},t:79,dir:-1}],transit:{routes:[17],pool:[{active:true,r:17,t:126,speed:13,open:.58,stay:0,travel:64}]}}
for(const [i,p] of [a,b,c].entries()){
 place(p,[650,681,2600][i])
 send(p,{t:"street"},city)
}
const frame=streetFrame(scene,{x:650,z:10})
assert(streetPacket(frame))
city.message(a.ws,frame)
const last=b.ws.received.at(-1),v=readStreet(last)
assert.equal(v.id,a.id)
assert.equal(v.fleet[0].segment,16123)
assert.equal(v.fleet[0].indicator,0)
for(const indicator of [1,-1,0]){
 const car={...scene.fleet[0],braking:true,free:true,indicator}
 const test=streetFrame({...scene,fleet:[car]},{x:650,z:10})
 assert.equal(test.byteLength,frame.byteLength)
 const out=readStreet(test).fleet[0]
 assert.equal(out.indicator,indicator)
 assert.equal(out.dir,-1)
 assert(out.brake&&out.free)
}
assert(Math.abs(v.fleet[0].x-684.29)<.009)
assert.equal(v.services[0].t,126)
assert(Math.abs(v.services[0].open-.58)<.002)
assert(!c.ws.received.some(streetPacket))
send(b,{t:"bump",i:0,x:684,z:11,jx:4,jz:7,w:-.6},city)
assert.equal(a.ws.received.at(-1).t,"bump")
now+=160
send(b,{t:"bump",i:0,x:940,z:500,jx:1e6,jz:0,w:4},city)
assert.equal(a.ws.received.filter(m=>m.t==="bump").length,1)
// A guest may report a collision with a real, nearby member of the
// shared crowd. Reject a stale appearance, fabricated driver and remote hit.
scene.people={walkers:[{x:684.29,y:63,z:11,appearance:4531,a:1.04,vx:.1,vz:-1.22,phase:.36,look:-.61,brace:.45}]}
const inTown=streetFrame(scene,{x:650,z:10})
assert(streetPacket(inTown))
city.message(a.ws,inTown)
const person=readStreet(b.ws.received.at(-1)).walkers[0]
assert.equal(person.appearance,4531)
assert(Math.abs(person.vz+1.22)<.02)
const event=[0,4531,684.29,63,11,5,1.77,-2.16,-.25,.25,6,1,1]
const report=entry=>{now+=75;send(b,{t:"ped",events:[entry,entry]},city)}
report(event)
const received=a.ws.received.filter(m=>m.t==="ped")
assert.equal(received.length,1)
assert.equal(received[0].driver,b.id)
assert.equal(received[0].events.length,1)
assert.equal(received[0].source,a.id)
assert.equal(c.ws.received.filter(m=>m.t==="ped").length,0)
for(const [k,v] of [[0,70],[1,1234],[2,985],[3,86],[5,137],[9,9],[11,4],[12,0]]){
 const entry=event.slice();entry[k]=v;report(entry)
}
assert.equal(a.ws.received.filter(m=>m.t==="ped").length,1)
const invalid=streetFrame(scene,{x:NaN,z:10})
assert(!readStreet(invalid))
place(b,2650,2)
assert.equal(a.ws.received.filter(m=>m.t==="street").at(-1).source,0)
assert.equal(b.ws.received.filter(m=>m.t==="street").at(-1).source,c.ws.received.filter(m=>m.t==="street").at(-1).source)
now+=2300
place(b,2650)
assert.equal(b.ws.received.filter(m=>m.t==="street").at(-1).source,c.id)
console.log("Shared road traffic, transit, local impacts, group separation, handover and malformed packets passed")

import {chatText} from "../net/wire.js"
assert.equal(chatText("Cześć  \n ekipo!\u202e \u0000"),"Cześć ekipo!")
assert.equal(chatText(null),"")
assert.equal([...chatText("🌲".repeat(220))].length,140)
send(a,{t:"say",text:"\n  Dzień dobry!  ",id:6},city)
assert.deepEqual(b.ws.received.at(-1),{t:"say",text:"Dzień dobry!",id:a.id})
send(a,{t:"say",text:"Drugie"},city)
assert.equal(a.ws.received.at(-1).t,"slow")
const late=connect(city,"Dominika")
assert(!JSON.stringify(late.ws.received).includes("Dzień dobry!"))
console.log("Ephemeral chat, Unicode, length cap, sender identity and cooldown passed")
