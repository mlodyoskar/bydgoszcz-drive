import {stamp,readPose} from "../net/wire.js"
import {readStreet} from "../net/streetWire.js"

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const cap=(x,n)=>Math.max(-n,Math.min(n,x))

// One simulator per nearby group. Stay with the previous driver until
// the group separates or that page stops responding. Far apart = no relay.
export class Streets{
 constructor(room){this.room=room;this.next=0}
 plan(now,force=false){
  if(!force&&now<this.next)return
  this.next=now+350
  const members=this.room.seats.filter(p=>p.roads)
  const group=new Map()
  const driving=[]
  for(const p of members){
   if(!p.pose)continue
   p.here=readPose(p.pose)
   if(p.here.flying&&p.here.flight.agl>35)continue
   if(p.id===p.source&&now-p.trafficAt>1750)p.waitUntil=now+4000
   driving.push(p)
  }
  const score=p=>((p.waitUntil||0)>now?8:0)+(p.id===p.source?0:2)+(p.here.paused?1:0)
  driving.sort((a,b)=>score(a)-score(b))
  for(const p of driving){
   if(group.has(p)||p.waitUntil>now)continue
   for(const q of driving){
    if(q===p||group.has(q)||distance(q.here,p.here)>(q.source===p.id?228:163))continue
    group.set(p,p.id);group.set(q,p.id)
   }
  }
  for(const p of members){
   const source=group.get(p)||0
   if((p.source||0)===source)continue
   p.source=source;p.trafficAt=now;p.traffic=null
   this.room.send(p,{t:"street",source})
  }
 }
 relay(p,packet,now){
  if(p.source!==p.id||!p.pose||now-p.trafficAt<119&&p.traffic)return
  const frame=readStreet(stamp(packet,p.id,now))
  if(!frame||distance(frame,readPose(p.pose))>85)return
  p.trafficAt=now;p.traffic=frame
  for(const q of this.room.clients.values())if(q!==p&&q.source===p.id)this.room.send(q,packet)
 }
 pedestrian(p,m,now){
  if(!p.source||!p.pose||!Array.isArray(m.events)||m.events.length>8)return
  const src=this.room.seats.find(s=>s.id===p.source)
  if(!src?.traffic?.walkers||now-src.trafficAt>980)return
  const q=readPose(p.pose),seen=new Set(),events=[]
  if(p!==src&&(q.paused||q.flying&&q.flight.agl>17))return
  for(const entry of m.events){
   if(!Array.isArray(entry)||entry.length!==13||!entry.every(Number.isFinite))continue
   const [i,appearance,x,y,z,vx,vy,vz,spin,pitch,speed,down,driver]=entry
   if(!Number.isInteger(i)||seen.has(i)||driver!==1&&(driver!==0||p!==src))continue
   const w=src.traffic.walkers[i]
   if(!w||w.appearance!==appearance||Math.hypot(w.x-x,w.z-z)>8||Math.abs(w.y-y)>4)continue
   if(p!==src&&(Math.hypot(x-q.x,z-q.z)>Math.min(83,12+.31*Math.abs(q.v))||Math.abs(y-q.y)>12))continue
   const max=p===src?380:Math.min(364,12+Math.hypot(q.vx,q.vy,q.vz)*1.32)
   if(Math.hypot(vx,vy,vz)>max||Math.abs(spin)>9||Math.abs(pitch)>1||speed<0||speed>max||down!==0&&down!==1)continue
   seen.add(i);events.push(entry)
  }
  if(events.length)for(const peer of this.room.clients.values()){
   if(peer!==p&&peer.source===src.id)this.room.send(peer,{t:"ped",events,source:src.id,driver:p.id})
  }
 }
 bump(p,m,now){
  if(!p.source||p.source===p.id||!p.pose||!Number.isInteger(m.i)||m.i<0||m.i>=36)return
  const src=this.room.seats.find(s=>s.id===p.source)
  if(!src?.traffic||now-src.trafficAt>760||![m.x,m.z,m.jx,m.jz,m.w].every(Number.isFinite))return
  const q=readPose(p.pose)
  if(q.flying||q.paused||distance(m,q)>Math.min(47,11+.27*Math.abs(q.v)))return
  if(m.i<30){
   const last=src.traffic.fleet[m.i]
   if(!last||distance(last,m)>17)return
  }else if(!src.traffic.services[m.i-30])return
  const force=Math.min(135,18+Math.abs(q.v))
  this.room.send(src,{t:"bump",i:m.i,x:m.x,z:m.z,jx:cap(m.jx,force),jz:cap(m.jz,force),w:cap(m.w,4)})
 }
}
