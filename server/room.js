import {CAPACITY,chatText,uniqueName,poseOK,encodePose,stamp,readPose} from "../net/wire.js"
import {legacyCount,batchLimit} from "../net/damage.js"
import {Debris} from "./debris.js"
import {streetPacket} from "../net/streetWire.js"
import {Streets} from "./streets.js"
import {Sprint} from "./sprint.js"
import {overlap} from "../net/sweep.js"
import {collide} from "./contact.js"
import {crossing} from "./foot.js"

function peerInfo(p){return {id:p.id,name:p.name,joined:p.joined}}
const codec=message=>message instanceof ArrayBuffer?message:JSON.stringify(message)
const active=p=>p.socket.readyState===1
const pairKey=(a,b)=>Math.min(a,b)*CAPACITY+Math.max(a,b)

// Logical room, independent of the WebSocket runtime for deterministic tests.
export class DriveRoom {
 constructor(now=()=>Date.now(),kv){
  // Unit tests can share this store across simulated hibernations.
  if(!kv){const memory=new Map();kv={get:k=>memory.get(k),put:(k,v)=>memory.set(k,v),delete:k=>memory.delete(k)}}
  this.now=now
  this.clients=new Map()
  this.collisionTimes=new Map()
  this.serial=0
  this.overlappingSpawns=new Set()
  this.sprint=new Sprint(this)
  this.streets=new Streets(this)
  this.broken=new Debris(kv)
  this.meta={weather:0,target:null}
 }
 get size(){return this.clients.size}
 get seats(){return [...this.clients.values()].sort((a,b)=>a.joined-b.joined||a.id-b.id)}
 get leader(){return this.seats[0]?.id}
 restore(socket,seat){
  const {meta,pose,broken,checkpoint,race,...entry}=seat
  this.sprint.restore(race)
  this.broken.restore(broken,checkpoint)
  this.meta=meta
  this.clients.set(socket,{...entry,socket,pose,last:this.now(),credit:40,saved:0,actions:{}})
 }
 recover(){this.sprint.tick(this.now());this.streets.plan(this.now(),true)}
 save(p){
  const {token,pose}=p
  if(!active(p))return
  p.socket.serializeAttachment({...peerInfo(p),token,pose,meta:this.meta,scenery:p.scenery,broken:this.broken.recent,checkpoint:this.broken.saved,roads:p.roads,ready:p.ready,race:this.sprint.store(p)})
  p.saved=this.now()
 }
 update(){
  for(const p of this.clients.values())this.save(p)
  this.broadcast({t:"settings",...this.meta})
 }
 admit(entry){
  for(const p of this.clients.values())if(!active(p))this.remove(p.socket)
  const seats=this.seats
  const old=seats.find(p=>p.token===entry.id)
  if(entry.open&&seats.length&&!entry.resume)return "exists"
  if(!entry.open&&!seats.length)return "gone"
  if(old){
   if(!entry.resume)return "duplicate"
   return {...peerInfo(old),token:old.token,ready:old.ready,pose:old.pose,replace:old.socket}
  }
  if(seats.length>=CAPACITY)return "full"
  let id=1
  while(seats.some(p=>p.id===id))id++
  return {id,name:uniqueName(seats,entry.name),token:entry.id,joined:this.now(),pose:null}
 }
 add(socket,{replace,...entry},request){
  if(replace){
   this.clients.delete(replace)
   try{replace.close(4001,"replaced")}catch{}
  }
  if(!this.size)this.meta={weather:request.weather,target:null}
  const p={...entry,scenery:request.scenery===1,socket,last:this.now(),credit:40,saved:0,actions:{}}
  this.clients.set(socket,p)
  this.save(p)
  this.send(p,{t:"hello",id:p.id,time:this.now(),leader:this.leader,people:this.seats.map(peerInfo),race:this.sprint.state(),broken:this.broken.snapshot(p.scenery),...this.meta})
  for(const other of this.clients.values())if(other!==p&&other.pose)this.send(p,other.pose)
  this.broadcast({t:"joined",player:peerInfo(p),leader:this.leader,resume:!!replace},p)
 }
 send(p,msg){this.sendEncoded(p,codec(msg))}
 sendEncoded(p,data){
  try{if(active(p))p.socket.send(data)}catch{this.remove(p.socket)}
 }
 broadcast(msg,except=null){
  const data=codec(msg)
  for(const p of this.clients.values())if(p!==except&&active(p)){
   try{p.socket.send(data)}catch{this.remove(p.socket)}
  }
 }
 remove(ws){
  const p=this.clients.get(ws)
  if(!p)return
  this.clients.delete(ws)
  for(const other of this.clients.values()){
   const key=pairKey(p.id,other.id)
   this.collisionTimes.delete(key);this.overlappingSpawns.delete(key)
  }
  if(!this.size){this.meta={weather:0,target:null};this.collisionTimes.clear();this.overlappingSpawns.clear();this.broken.clear();this.sprint=new Sprint(this);return}
  this.broadcast({t:"left",id:p.id,leader:this.leader})
  this.sprint.forfeit(p,"left")
  this.streets.plan(this.now(),true)
 }
 reject(p){
  this.remove(p.socket)
  try{p.socket.close(4002,"invalid")}catch{}
 }
 // A fast approach can have several unprocessed poses in transit. Replace
 // the old path immediately, then wait for the driver's first corrected pose.
 // This also gives a third vehicle the correct velocity for a chain reaction.
 resolve(p,h,motion,now){
  const q=p.current
  h.serial=++this.serial>>>0
  if(!h.parked){
   const [x,y,z,vx,vy,vz,twist,crashed]=motion
   const speed=Math.hypot(vx,q.flying?vy:0,vz)
   const v=q.flying||vx*Math.sin(q.a)-vz*Math.cos(q.a)>=0?speed:-speed
   const omega=Math.max(-3.54,Math.min(3.54,q.omega+twist))
   const next={...q,x,y,z,vx,vy,vz,v,omega,flight:{...q.flight,crashed}}
   const packet=encodePose(next,q.paint,q.epoch,false)
   if(poseOK(packet)){
    p.pose=stamp(packet,p.id,now)
    p.current=readPose(p.pose)
    p.pending={serial:h.serial,until:now+650}
   }
  }
  this.send(p,h)
 }
 contacts(p,prev,now){
  const pose=p.current=readPose(p.pose)
  if(this.size<2)return
  const spawn=!prev||prev.kind!==pose.kind||prev.epoch!==pose.epoch
  let contact,blocked
  for(const other of this.clients.values()){
   if(other===p||!other.pose)continue
   const pair=pairKey(p.id,other.id)
   let q=other.current??=readPose(other.pose)
   if(pose.onFoot)continue
   if(q.onFoot){
    if(!spawn&&now>=(other.protectedUntil??0)){
     const h=crossing(prev,pose,q)
     if(h){
      other.protectedUntil=now+(h.event.down?1600:360)
      this.send(other,{t:"fall",epoch:q.epoch,driver:p.id,time:now,...h})
      this.send(p,{t:"brush",epoch:pose.epoch,person:other.id,time:now,...h})
     }
    }
    // A parked vehicle is a second, stationary object. Damage to it
    // must not move its pedestrian owner or overwrite the owner's pose.
    if(!q.parked)continue
    q=q.parked
   }
   if(spawn){
    this.collisionTimes.delete(pair)
    if(overlap(pose,q)){
     this.overlappingSpawns.add(pair)
     if(!pose.flying&&Math.abs(pose.v)<.15&&(q.paused||Math.abs(q.v)<.4))blocked=q
    }
    else this.overlappingSpawns.delete(pair)
    continue
   }
   if(this.overlappingSpawns.has(pair)){
    if(!overlap(pose,q))this.overlappingSpawns.delete(pair)
    continue
   }
   if((this.collisionTimes.get(pair)??-Infinity)>now)continue
   const hit=collide(prev,pose,q)
   if(hit&&(!contact||hit.t<contact.t||hit.t===contact.t&&hit.first.closing>contact.first.closing))
    contact={...hit,other,pair}
  }
  // Two people can reset simultaneously to the same location, or join
  // before the others' coordinates have reached them. Only the later
  // arrival should look for a different parking spot on the local map.
  if(blocked)this.send(p,{t:"space",epoch:pose.epoch,kind:pose.kind,x:blocked.x,z:blocked.z,other:blocked.kind})
  if(!contact)return
  const {first,second,fx,other,pair}=contact
  this.collisionTimes.set(pair,now+(first.speed>4?210:78))
  this.resolve(p,first,fx.motionA,now)
  if(!other.current.onFoot)this.resolve(other,second,fx.motionB,now)
  if(fx.speed>1.3){
   for(const seat of this.clients.values()){
    const s=seat.current
    if(seat===p||seat===other||s&&Math.hypot(s.x-fx.x,s.y-fx.y,s.z-fx.z)<240)this.send(seat,fx)
   }
  }
 }
 message(socket,data){
  const p=this.clients.get(socket)
  if(!p)return
  const now=this.now()
  p.credit=Math.min(40,p.credit+(now-p.last)*.035)
  p.last=now
  if(--p.credit<0)return this.reject(p)
  this.sprint.tick(now)
  if(typeof data!=="string"){
   if(streetPacket(data))return this.streets.relay(p,data,now)
   if(!poseOK(data))return this.reject(p)
   const prev=p.current||(p.pose?readPose(p.pose):null)
   if(p.pending){
    const incoming=new DataView(data)
    if(now<p.pending.until&&incoming.getUint8(8)===prev.epoch&&incoming.getUint8(1)===prev.kind&&
     incoming.getUint32(4,true)!==p.pending.serial)return
    p.pending=null
   }
   p.pose=stamp(data,p.id,now)
   this.contacts(p,prev,now)
   if(this.sprint.running)this.sprint.pose(p,now)
   if(now-p.saved>2400||!p.reported){this.save(p);p.reported=true}
   this.broadcast(p.pose,p)
   if(p.roads)this.streets.plan(now,!prev||prev.epoch!==p.current.epoch)
   return
  }
  if(data.length>(p.scenery?5200:1100))return this.reject(p)
  let m
  try{m=JSON.parse(data)}catch{return this.reject(p)}
  if(!m||typeof m.t!=="string"||data.length>1100&&m.t!=="break")return this.reject(p)
  // A mobile connection may deliver several accepted client ticks at once.
  const cooldown=(ms,burst=1)=>{
   const next=p.actions[m.t]??-Infinity
   if(next>now+(burst-1)*ms)return false
   p.actions[m.t]=Math.max(next,now)+ms
   return true
  }
  if(m.t==="leave"){
   try{socket.close(1000,"leave")}catch{}
   this.remove(socket)
  }else if(m.t==="say"){
   const text=chatText(m.text)
   if(text&&cooldown(720))this.broadcast({t:"say",id:p.id,text})
   else this.send(p,{t:"slow"})
  }else if(m.t==="street"&&cooldown(1000)){
   p.roads=true;this.streets.plan(now,true)
  }else if(m.t==="ped"&&cooldown(64)){
   this.streets.pedestrian(p,m,now)
  }else if(m.t==="bump"&&cooldown(140)){
   this.streets.bump(p,m,now)
  }else if(m.t==="ready"&&cooldown(120)){
   this.sprint.ready(p,m.on)
  }else if(m.t==="start"&&cooldown(360)){
   this.sprint.start(p,now)
  }else if(m.t==="withdraw"&&cooldown(180)){
   this.sprint.forfeit(p,"quit")
  }else if(m.t==="break"&&p.pose&&cooldown(80,4)){
   const items=Array.isArray(m.items)?m.items.slice(0,p.scenery?batchLimit:8):[m.item]
   const records=this.broken.record(items,readPose(p.pose))
   if(!records.length)return
   const batch=codec({t:"break",items:records})
   for(const seat of this.clients.values()){
    this.save(seat)
    if(seat===p)continue
    if(seat.scenery)this.sendEncoded(seat,batch)
    else for(const item of records)if(item[2]<legacyCount)this.send(seat,{t:"break",item})
   }
  }else if(m.t==="sync"&&Number.isFinite(m.at)&&cooldown(200)){
   this.send(p,{t:"sync",at:m.at,time:now})
  }else if(m.t==="weather"&&p.id===this.leader&&Number.isInteger(m.index)&&m.index>=0&&m.index<5&&cooldown(120)){
   this.meta.weather=m.index
   this.update()
  }else if(m.t==="mark"&&Number.isInteger(m.index)&&m.index>=-1&&m.index<98&&cooldown(650)){
   this.meta.target=m.index===-1?null:{id:p.id,index:m.index}
   this.update()
  }else if(m.t==="signal"&&Number.isInteger(m.index)&&m.index>=0&&m.index<6&&cooldown(1200)){
   this.broadcast({t:"signal",index:m.index,id:p.id})
  }
 }
}
