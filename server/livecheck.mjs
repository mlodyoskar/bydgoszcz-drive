import {readFileSync} from "node:fs"
import assert from "node:assert/strict"
import {setTimeout as wait} from "node:timers/promises"
import {streetFrame,streetPacket,readStreet} from "../net/streetWire.js"
import {actor} from "../people/behavior.js"
import {fall} from "../people/body.js"
import {randomString,PROTOCOL,encodeAuth,encodePose,readPose,CAPACITY} from "../net/wire.js"

const config=JSON.parse(readFileSync(".env.multiplayer.json","utf8"))
const url=process.env.BRDA_ORIGIN||config.origin
if(url!==config.origin&&!/^http:\/\/(127\.0\.0\.1|localhost):[0-9]+$/.test(url))throw Error("Server does not match the private configuration.")
const code=randomString(10),clients=[],other=randomString(10)
const http=async(path,key)=>fetch(url+path,{headers:key?{"X-Brda-Code":key}:{},cache:"no-store"})
const here=()=>Date.now()
async function expect(predicate,explain,deadline=8500){
 const t=here()
 while(!predicate()){
  if(here()-t>deadline)throw Error("Timeout: "+explain)
  await wait(25)
 }
}
async function join({room=code,auth="",id=randomString(26),resume=false,error=null,protocol=PROTOCOL}={}){
 const proto=encodeAuth({code:room,id,auth,name:"Jazda testowa",scenery:1,resume})
 const ws=new WebSocket(url.replace(/^http/,"ws")+"/live",[protocol,proto])
 const messages=[],poses=[],street=[]
 const player={ws,messages,poses,street,id,send:m=>ws.send(JSON.stringify(m))}
 clients.push(player)
 ws.binaryType="arraybuffer"
 ws.onmessage=e=>{
  if(typeof e.data==="string")messages.push(JSON.parse(e.data))
  else if(streetPacket(e.data))street.push(readStreet(e.data))
  else poses.push(readPose(e.data))
 }
 await expect(()=>messages.length||ws.readyState===3,"handshake")
 assert.equal(messages[0]?.t,error?"error":"hello")
 if(error)assert.equal(messages[0]?.error,error)
 else player.number=messages[0].id
 return player
}
try{
 assert.deepEqual(await (await http("/health")).json(),{ok:true,protocol:PROTOCOL,capacity:CAPACITY})
 await join({protocol:"brda.1",error:"version"})
 await join({protocol:"brda.2",error:"version"})
 for(const [path,key] of [["/join",code],["/pack/1",code],["/bundle.json"],["/piece-0.bin"],["/pack/3"]]){
  const r=await http(path,key)
  assert([403,404].includes(r.status))
 }
 await join({error:"gone"})
 await join({auth:randomString(40),error:"access"})
 const host=await join({auth:config.key}),privateDrive=await join({auth:config.key,room:other})
 const progress=await http("/join",code)
 assert.equal(progress.status,200)
 assert((await progress.json()).size>50000000)
 const visitors=await Promise.all(Array.from({length:CAPACITY-1},()=>join()))
 const active=[host,...visitors]
 await expect(()=>host.messages.filter(m=>m.t==="joined").length===CAPACITY-1,"all guests")
 assert.equal(new Set(active.map(q=>q.number)).size,CAPACITY)
 assert.equal((await http("/join",code)).status,409)
 await join({error:"full"})
 const start=here()
 for(let n=0;n<18;n++){
  for(const p of active){
   p.ws.send(encodePose({x:900+n*5,y:30,z:p.number*30,a:0,v:100,vx:100},(p.number-1)%8))
  }
  await wait(68)
 }
 await expect(()=>active.every(p=>p.poses.length===18*(CAPACITY-1)),"broadcast")
 for(const p of active){
  const each=p.poses.slice(-2*(CAPACITY-1))
  assert(each.every(q=>q.id!==p.number&&q.id>0&&q.id<=CAPACITY&&q.z===q.id*30&&q.paint===(q.id-1)%8))
  assert.equal(new Set(p.poses.map(q=>q.id)).size,CAPACITY-1)
 }
 console.log(CAPACITY,"sockets,",18*CAPACITY,"poses,",18*CAPACITY*(CAPACITY-1),"verified deliveries in",here()-start,"ms")
 host.send({t:"weather",index:3});visitors[2].send({t:"mark",index:72})
 await expect(()=>active.every(p=>p.messages.some(m=>m.t==="settings"&&m.target?.index===72)),"waypoint")
 assert.equal(privateDrive.poses.length,0)
 assert.equal(privateDrive.messages.length,1)
 const first=visitors[0]
 host.send({t:"say",text:"Do zobaczenia przy Operze!"})
 await expect(()=>active.every(p=>p.messages.some(m=>m.t==="say"&&m.id===1)),"chat")
 assert(!privateDrive.messages.some(m=>m.t==="say"))
 for(const p of [host,first])p.send({t:"street"})
 await expect(()=>first.messages.some(m=>m.t==="street"&&m.source===1),"traffic group")
 const fleet=[{group:{visible:true},x:985,y:29,z:43,s:{segmentId:4},angle:1.55,dir:1,indicator:-1,vx:3,vz:0,spin:0,t:24.6}]
 host.ws.send(streetFrame({fleet,transit:{pool:[]}},{x:985,z:30}))
 await expect(()=>first.street.length,"traffic")
 assert.equal(first.street[0].fleet[0].x,985)
 assert.equal(first.street[0].fleet[0].indicator,-1)
 // Bring the whole room onto one street. Check all 60 walkers and the
 // largest pose extension, then a confirmed guest report and its audience.
 for(const [i,p] of active.entries())p.ws.send(encodePose({x:985+i%4*7,z:30+Math.floor(i/4)*9,y:30,a:0,v:0,vx:0,vz:0},0,4))
 await expect(()=>active.every(p=>p.poses.filter(q=>q.epoch===4).length===CAPACITY-1),"group placement")
 for(const p of active.slice(2))p.send({t:"street"})
 await expect(()=>active.every(p=>p.messages.findLast(m=>m.t==="street")?.source===1),"shared group")
 const walkers=Array.from({length:60},(_,i)=>{
  const w=actor(i,5515+i,{x:992+i%10*5,z:30+Math.floor(i/10)*7,y:30,a:.73})
  if(i>=52)fall(w,{vx:1.75,vy:1,vz:-4,spin:.15,pitch:.32})
  return w
 })
 await wait(135)
 host.ws.send(streetFrame({fleet,transit:{pool:[]},people:{walkers}},{x:985,z:30}))
 await expect(()=>visitors.every(p=>p.street.at(-1)?.walkers?.length===60),"pedestrian snapshots")
 for(const p of visitors){
  const crowd=p.street.at(-1).walkers
  assert.equal(crowd.filter(w=>w.pose).length,8)
  assert.equal(crowd[0].appearance,5515)
 }
 first.send({t:"ped",events:[[0,5515,992,30,30,1,1.66,-3.3,.15,.65,6,1,1]]})
 await expect(()=>active.every(p=>p===first||p.messages.some(m=>m.t==="ped"&&m.driver===first.number&&m.source===1)),"guest contact relay")
 assert(!first.messages.some(m=>m.t==="ped")&&!privateDrive.messages.some(m=>m.t==="ped"))
 console.log("60 shared walkers, eight simultaneous poses and a guest report to 15 clients passed")
 // Exercise a full socket tail and a checkpoint with old and new object keys.
 const broken=p=>p.messages.filter(m=>m.t==="break").flatMap(m=>m.items||[m.item])
 for(let i=0;i<8;i++){
  const items=Array.from({length:8},(_,j)=>[98500+i*8+j,3000,0,30,1,0,.03,45,5,45,7,9,.2])
  host.send({t:"break",items})
  await expect(()=>broken(first).length>=8*(i+1),"debris batch")
  await wait(85)
 }
 const batch=Array.from({length:48},(_,j)=>[98500+j,3000,9+j%7,30,1,0,.03,45,1.15,45,.11,1.5,.6])
 host.send({t:"break",items:batch})
 await expect(()=>visitors.every(p=>broken(p).length===112),"shared scenery")
 assert.deepEqual(broken(first).slice(-48),batch)
 await wait(100)
 const tail=Array.from({length:48},(_,j)=>[98700+j,3000,9+j%7,30,0,-1,.03,45,1.15,45,.12,1.44,.57])
 host.send({t:"break",items:tail})
 await expect(()=>visitors.every(p=>broken(p).length===160),"checkpoint and tail")
 assert(!broken(host).length&&!broken(privateDrive).length)
 // Exercise eight distinct contacts in a burst, with every participant
 // close enough to witness all eight strikes. This room belongs to the test.
 const car=(i,x)=>encodePose({x,y:45,z:26*Math.floor(i/2),a:Math.PI/2,
  v:i%2?0:120,vx:i%2?0:120,vehicle:i%2?0:2},0,23)
 active.forEach((p,i)=>p.ws.send(car(i,i%2?100:85)))
 await expect(()=>active.every(p=>p.poses.filter(q=>q.epoch===23).length===CAPACITY-1),"impact staging")
 await wait(102)
 active.forEach((p,i)=>{if(!(i%2))p.ws.send(car(i,97))})
 await expect(()=>active.every(p=>p.messages.some(m=>m.t==="hit")),"full room contacts")
 await expect(()=>active.every(p=>p.messages.filter(m=>m.t==="strike").length===CAPACITY/2),"strike witnesses")
 for(const [i,p] of active.entries()){
  const hits=p.messages.filter(m=>m.t==="hit")
  assert.equal(hits.length,1)
  assert.equal(hits[0].id,active[i^1].number)
  assert(hits[0].impulse>0&&hits[0].nx*(i%2?1:-1)>.999)
 }
 assert(!privateDrive.messages.some(m=>m.t==="strike"))
 console.log("Eight paired impacts, 16 responses and 128 local strike events passed")
 for(const p of active)p.send({t:"ready",on:true})
 await expect(()=>host.messages.some(m=>m.t==="race"&&m.ready.length===CAPACITY),"sprint roster")
 host.send({t:"start"})
 await expect(()=>active.every(p=>p.messages.some(m=>m.t==="race"&&m.running&&m.racers.length===CAPACITY)),"sprint start")
 assert.equal(new Set(active.map(q=>q.messages.findLast(m=>m.t==="race").at)).size,1)
 console.log("Isolated chat, shared traffic, 160 objects, full starting grid and common sprint clock passed")
 const swapped=await join({id:visitors[2].id,resume:true})
 assert.equal(swapped.number,visitors[2].number)
 assert.equal(swapped.messages[0].broken.length,160)
 const restored=swapped.messages[0].broken.slice(-96)
 assert.deepEqual(restored.map(item=>item.slice(0,3)),[...batch,...tail].map(item=>item.slice(0,3)))
 assert.equal(restored[0][3],0)
 assert.equal(restored[49][3],192)
 assert.equal(restored[50].length,3)
 assert(swapped.messages[0].race.running)
 await expect(()=>visitors[2].ws.readyState===3,"replacement")
 host.ws.close()
 await expect(()=>swapped.messages.some(m=>m.t==="left"&&m.id===1&&m.leader>1),"host migration")
 console.log("Private asset gate, wrong code, full room, independent rooms, resumption and new host passed")
}finally{
 for(const c of clients){
  if(c.ws.readyState===1)c.send({t:"leave"})
  else if(c.ws.readyState===0)c.ws.close(1000,"ok")
 }
}
try{
 await expect(()=>clients.every(p=>p.ws.readyState===3),"closing sockets")
}catch(e){
 console.warn("Close status",clients.map(p=>[p.number,p.ws.readyState,p.messages.at(-1)?.t]),"room", (await http("/join",code)).status)
 throw e
}
assert.equal((await http("/join",code)).status,404)
console.log("Closed room no longer available")
