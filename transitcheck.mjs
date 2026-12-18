import {fixture,pois} from "./fixture.mjs"
import {services} from "./transit.js"
import {traffic} from "./traffic.js"
import {collisions,box,frame} from "./contact.js"
import {chassis} from "./physics.js"
import {near} from "./util.js"
import * as T from "three"
import assert from "node:assert/strict"
const d=fixture(),m={mat:new T.MeshBasicMaterial(),glass:new T.MeshBasicMaterial(),shadow:new T.MeshBasicMaterial(),wind:{value:0}}
const p={x:1488,y:200,z:3461,a:0}
let f=traffic(new T.Scene(),d,m,p),t=f.transit
const clear=()=>{for(const a of t.pool)t.setVisible(a,false)}
for(let r of t.routes){
 assert(r.length>3000&&r.stops.length>2)
 assert(r.gap<.15)
 assert(r.stops.every((k,j)=>k>0&&(!j||k>r.stops[j-1])&&k<r.length+2))
 // Block pruning must preserve the earliest leg at a tie, and the same
 // spawn radius as a full scan, including positions on the boundary.
 for(const {x,z} of [r.legs[0],r.legs[r.legs.length>>1],pois[0],pois[53]]){
   let best=Infinity,t=0
   for(const leg of r.legs){
     const p=near(x,z,leg.x,leg.z,leg.X,leg.Z)
     if(p.d<best){best=p.d;t=leg.a+p.t*leg.s.len}
   }
   const hit={t,d:Math.sqrt(best)}
   assert.deepEqual(r.closest(x,z),hit)
   assert.deepEqual(r.closest(x,z,hit.d),hit)
   assert.deepEqual(r.closest(x,z,286),hit.d<=286?hit:null)
 }
}
// Compare the traffic shortcuts to the same full queries used by the
// player, on the ground, on decks, and in the area around their ends.
for(let i=0;i<d.segments.length;i+=67){
 const s=d.segments[i]
 if(s.cl>7)continue
 const x=s.X-s.uz*s.w*.5,z=s.Z+s.ux*s.w*.5
 const level=s.y==null?null:d.deckY(s,x,z)
 const a=d.surface(x,z,level??d.ground(x,z)),b=d.surface(x,z,level,true)
 assert.equal(a.y,b.y)
 assert(a.bridge===b.bridge&&a.approach===b.approach)
 assert.equal(d.kerb(x,z),d.kerb(x,z,d.at(x,z).lips))
}
console.log("directional route lengths",t.routes.reduce((a,b)=>a+b.length,0).toFixed(1), "stops",t.routes.reduce((a,b)=>a+b.stops.length,0))
for(let id of [1,18]){
 let r=t.routes[id],t0=r.stops[Math.floor(r.stops.length*.53)]
 clear()
 let h=t.deploy(id,t0-53,8.5),open=false,moved=false,departure=0,stopped=false,doorStart,site
 for(let j=0;j<60*96;j++){
   let step=1/60
   m.wind.value+=step;t.step(h,step)
   assert(Number.isFinite(h.x+h.y+h.z+h.speed+h.t))
   if(h.open>.001){
     if(!doorStart)doorStart=j
     if(h.open>.9)open=true
     site=h.t
     assert(h.speed<.24&&Math.abs(h.t-t0)<.24,"Doors in motion")
   }
   if(open&&h.open===0&&h.speed>.5){
     departure=j
     break
   }
 }
 assert(open&&departure>0,"did not depart "+id+" "+h.t+" at "+t0)
 console.log(r.number,"doors",((departure-doorStart)/60).toFixed(2),"s",Math.round((site-t0)*100),"cm from stop")
}
for(let id of [1,18]){
 clear()
 let r=t.routes[id],v=r.closest(...(id===1?[243,-111]:[2231,-6421]))
 let h=t.deploy(id,v.t,0),q=h.members.at(-1),a=Math.atan2(q.ux,-q.uz)
 Object.assign(p,{x:q.x-q.ux*(q.halfLength+2.151),z:q.z-q.uz*(q.halfLength+2.151),a,y:q.y})
 let b=box(frame(p),q,q)
 assert(b&&b.kind===q.kind)
 let contacts=collisions(d,f)
 Object.assign(p,{vx:q.ux*27,vz:q.uz*27,omega:0})
 let hit=contacts.solve(p)
 assert.equal(hit?.kind,q.kind)
 assert(h.breakTime>0&&hit.speed>26.9)
 assert(!contacts.hit(p))
 console.log(hit.kind,"direct impact",(hit.speed*3.6).toFixed(1),"km/h")
}
let average=0,high=0
for(let idx of pois.map(o=>o.id)){
 let dest=d.destination(pois[idx])
 Object.assign(p,{...dest,y:d.surface(dest.x,dest.z).y})
 f.update(0,true)
 let start=performance.now(),excess=0
 for(let i=0;i<60*24;i++){
   let dt=1/60
   m.wind.value+=dt;f.update(dt)
   for(let h of t.pool)if(h.active){
     assert(Number.isFinite(h.x+h.y+h.z+h.speed))
     if(h.open>.11&&h.speed>.32)excess++
     for(let q of h.members){
       if(Math.abs(q.y-p.y)>2.57)continue
       if(box(frame(p),q))console.log('overlap', [idx,i,p.x,p.z,p.a,p.y,q.x,q.z,q.y,q.ux,q.uz,h.r.id,h.t,h.speed].map(v=>+v.toFixed(3)))
       assert(!box(frame(p),q),"Transit invaded stationary player at "+idx)
     }
   }
 }
 let elapsed=(performance.now()-start)/1440
 average+=elapsed;high=Math.max(high,elapsed)
 console.log(idx,elapsed.toFixed(3),"ms",t.pool.filter(h=>h.active).map(h=>h.r.number+" @"+h.speed.toFixed(1)).join(", "),excess)
}
console.log("peak cost",high.toFixed(3))
// Line 94 turns onto Bydgoska at Urocza. Its front corner briefly
// occupies the opposing lane. Use the actual service and chassis, with
// the observer overhead, and let both vehicles clear the bend naturally.
{
 const dest=d.destination(pois[30])
 Object.assign(p,{...dest,y:d.surface(dest.x,dest.z).y+25,flying:true,flight:{agl:25}})
 const segment=d.segments[28243],car=f.fleet[14]
 assert.equal(segment.name,"Bydgoska")
 for(const hz of [30,60,144]){
  clear()
  for(const other of f.fleet)other.group.visible=false
  const h=t.deploy(18,6245,8.13),bus=h.members[0]
  Object.assign(car,{aggression:1,free:false})
  assert(f.adopt(car,{segment:segment.segmentId,dir:1,vx:0,vz:-6.1,t:9}))
  car.group.visible=true;f.place(car)
  let yielded=false
  for(let n=0;n<12*hz;n++){
   m.wind.value+=1/hz;f.update(1/hz)
   assert(h.active&&car.group.visible)
   if(car.speed<1.4&&car.braking)yielded=true
   // Leave a 10 cm safety margin on all four sides of the car.
   const pose={x:car.x,z:car.z,fx:car.ux,fz:car.uz,rx:-car.uz,rz:car.ux,
     h:car.halfLength+.1,w:car.halfWidth+.1}
   assert(!box(pose,bus),"Line 94 clipped oncoming traffic at "+hz+" Hz")
   if(h.t>6285&&car.s!==segment)break
  }
  assert(yielded&&h.t>6285&&car.s!==segment&&car.speed>2)
 }
 console.log("Line 94 and oncoming traffic clear the Bydgoska bend at 30, 60 and 144 Hz")
}
