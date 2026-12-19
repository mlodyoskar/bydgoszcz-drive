import {runway} from "../strip.js"
import {start,metres,lane,countdown,timeout} from "../net/course.js"
import {readPose} from "../net/wire.js"

const racing=r=>r&&!r.result&&!r.fault
// The client chooses whether to race. Its only other input is the regular
// position stream. Start time, lane, finish times and order come from here.
export class Sprint{
 constructor(room){
  this.room=room
  this.at=0
  this.entries=[]
 }
 get running(){return this.entries.some(racing)}
 byPlayer(p){return this.entries.find(r=>r.id===p.id&&r.joined===p.joined)}
 state(){
  return {t:"race",at:this.at,running:this.running,ready:this.room.seats.filter(p=>p.ready).map(p=>p.id),
   racers:this.entries.map(({id,name,joined,lane,result,fault})=>({id,name,joined,lane,result,fault}))}
 }
 store(p){
  const racer=this.byPlayer(p)
  return racer?{at:this.at,racer}:undefined
 }
 restore(data){
  if(!data||data.at<this.at)return
  if(data.at>this.at){this.at=data.at;this.entries=[]}
  this.entries.push(data.racer)
 }
 publish(){
  for(const p of this.room.clients.values())this.room.save(p)
  this.room.broadcast(this.state())
 }
 ready(p,on){
  if(this.running||typeof on!=="boolean"||!!p.ready===on)return
  p.ready=on
  this.publish()
 }
 start(p,now){
  if(this.running||p.id!==this.room.leader)return
  const grid=this.room.seats.filter(p=>p.ready&&p.pose)
  if(grid.length<2)return
  this.at=now+countdown
  this.entries=grid.map(({id,name,joined},i)=>({id,name,joined,lane:lane(i,grid.length)}))
  for(const q of this.room.clients.values())q.ready=false
  this.publish()
 }
 forfeit(p,why){
  const r=this.byPlayer(p)
  if(racing(r)){r.fault=why;this.publish()}
  else if(p.ready){p.ready=false;this.publish()}
 }
 tick(now){
  if(!this.running)return
  let dirty=false
  for(const r of this.entries){
   if(!racing(r))continue
   if(now>this.at+timeout||(!r.last&&now>this.at+3000)){
    r.fault=r.last?"timeout":"dns";dirty=true
   }
  }
  if(dirty)this.publish()
 }
 pose(p,now){
  const r=this.byPlayer(p)
  if(!racing(r))return
  const q=readPose(p.pose),{u,v}=runway.local(q.x,q.z),dist=u-start,ms=now-this.at
  if(!r.last){
   // Ignore the old in-flight packets already travelling to the server
   // while this browser is still streaming the airport terrain.
   if(Math.abs(dist)>1||Math.abs(v-r.lane)>1||q.flying||Math.abs(q.v)>1)return
   r.epoch=q.epoch;r.kind=q.kind
   r.last={dist,v,ms:Math.max(ms,0)}
   return
  }
  if(q.epoch!==r.epoch||q.kind!==r.kind)return this.forfeit(p,"switch")
  if(Math.abs(v)>runway.width*.5||dist< -10)return this.forfeit(p,"out")
  if(ms< -70&&dist>1)return this.forfeit(p,"early")
  const prev=r.last,delta=Math.max(0,ms-prev.ms)
  // Allow for WebSocket bursts while rejecting unannounced long jumps.
  if(Math.hypot(dist-prev.dist,v-prev.v)>Math.min(delta*.244+58,340)||dist>Math.max(0,ms)*.236+6)
    return this.forfeit(p,"jump")
  if(dist>=metres){
   const ratio=(metres-prev.dist)/(dist-prev.dist)
   r.result=Math.round(prev.ms+delta*ratio)
   this.publish()
   return
  }
  r.last={dist,v,ms:Math.max(ms,0)}
 }
}
