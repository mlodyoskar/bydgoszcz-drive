import * as T from "three"
import {vehicleState,pedestrianHit} from "./people/impact.js"
import {actor} from "./people/behavior.js"
import assert from "node:assert/strict"
import {traffic} from "./traffic.js"
import {streetFrame,readStreet} from "./net/streetWire.js"
import {sharedTraffic} from "./net/streets.js"

// One isolated road and a configurable exit. Use the actual car bodies,
// lane curves, collision sweeps and multiplayer snapshots.

function segment(i,x,z,X,Z,a,b){
 const len=Math.hypot(X-x,Z-z)
 return {x,z,X,Z,len,ux:(X-x)/len,uz:(Z-z)/len,cl:2,speed:80,w:6.5,lanes:1,flags:1,segmentId:i,a,b}
}
function road(heading=0){
 const a={},b={},c={},along=segment(0,0,20,0,-130,a,b)
 const end=segment(1,0,-130,150*Math.sin(heading),-130-150*Math.cos(heading),b,c)
 const city={r:[],solid:[],signals:[],markings:[],cars:[]}
 const floor=()=>0
 const d={lines:[],roads:[],segments:[along,end],at:()=>city,ground:floor,drawY:floor,surface:()=>({y:0}),height:floor,hazard:()=>false,kerb:floor}
 const scene=new T.Scene(),mat=new T.MeshBasicMaterial(),clock={value:0}
 const player={x:24,z:-20,y:0,a:0,vx:0,vz:0,v:0,vehicle:0}
 const flow=traffic(scene,d,{mat,shadow:mat,wind:clock},player)
 const people=flow.people={avoid:[],walkers:[],step(){}}
 function carAt(i,distance=0,speed=15){
  const car=flow.fleet[i]
  car.group.visible=false;car.aggression=1
  flow.adopt(car,{segment:0,dir:1,vx:0,vz:-speed,t:20+distance})
  car.group.visible=true;car.free=false;car.lights(false)
  flow.place(car)
  return car
 }
 return {along,city,d,flow,clock,people,player,carAt}
}
{
 // The last 22.8 m of Mostowa lead to a 1.6 m dead end in the driving
 // graph. A car waiting there cannot leave and would block every spawn.
 const {flow,d,along,city,player}=road()
 const last=d.segments[1]
 Object.assign(along,segment(0,0,20,0,-2.8,along.a,along.b))
 Object.assign(last,segment(1,0,-2.8,0,-4.4,last.a,last.b))
 player.x=78;city.r.push(along)
 flow.update(0,true)
 assert(!flow.fleet.some(c=>c.group.visible))
 // When the far end is open the same lane must receive traffic.
 last.b.drives=[{s:segment(2,0,-4.4,0,-244,last.b,{}),dir:1}]
 flow.update(0,true)
 assert(flow.fleet.some(c=>c.group.visible))
 console.log("Closed approach rejected, open continuation still receives traffic")
}

for(const hz of [30,60,144]){
 const {flow,carAt,clock,city,along}=road()
 city.signals.push({x:0,z:-83,axis:0,s:along})
 const cars=Array.from({length:6},(_,i)=>carAt(i,50-10*i,11))
 let minGap=40,first=Infinity,peak=0
 for(let k=0;k<27*hz;k++){
  const t=k/hz,last=cars.map(c=>c.speed)
  clock.value=16+t;flow.update(1/hz)
  if(t===15)assert(cars.every(c=>c.speed<.17&&c.braking))
  if(t<16)first=Math.min(first,83+cars[0].z-cars[0].halfLength)
  for(const [i,c] of cars.entries()){
   if(i)minGap=Math.min(minGap,c.z-cars[i-1].z-c.halfLength-cars[i-1].halfLength)
   peak=Math.max(peak,(last[i]-c.speed)*hz)
  }
 }
 assert(first>2.91&&first<3.07&&minGap>1.16&&peak<6.4)
 assert(cars.every(c=>c.z< -83))
 console.log("Queue",hz,"Hz, stop from centre",first.toFixed(2),"m, minimum gap",minGap.toFixed(2),"m")
}

for(const distance of [19,38]){
 const {clock,city,along,flow,carAt}=road(),car=carAt(0)
 city.signals.push({x:0,z:-distance,s:along,axis:0})
 for(let i=0;i<420;i++){
  clock.value=12.4+i/60;flow.update(1/60)
  if(!i)assert.equal(car.braking,distance===38)
 }
 assert(distance===19?car.z< -75:car.speed<.11&&distance+car.z-car.halfLength>2.9)
}

for(const mode of ["crossing","leaving","above","parallel"]){
 const {flow,carAt,people,city,along}=road(),car=carAt(0,0,19)
 const mark={x:0,z:-50,s:along}
 city.markings.push(mark)
 const w=actor(0,984,{x:mode==="leaving"?.66:-3.99,z:-50,y:mode==="above"?5:0,
   vx:1.4,vz:0,leg:{mark,ux:1,uz:0},speed:1.4,wait:0,pace:1.04,a:Math.PI*.5})
 if(mode==="parallel")Object.assign(w,{x:-2.68,vx:0,vz:-1.4,leg:{ux:0,uz:-1}})
 people.avoid.push(w)
 let brake=0,gap=Infinity
 for(let k=0;k<300;k++){
  const prev=vehicleState(car,k*1000/60)
  w.x+=w.vx/60;w.z+=w.vz/60;flow.update(1/60)
  assert(!pedestrianHit(prev,vehicleState(car,(k+1)*1000/60),w))
  const room=50+car.z-car.halfLength
  if(!brake&&car.braking)brake=room
  if(Math.abs(w.x)<car.halfWidth+.23)gap=Math.min(gap,room)
 }
 if(mode==="crossing")assert(brake>35&&gap>3.1)
 else assert.equal(brake,0)
 assert(car.speed>9&&car.z< -50)
}
console.log("Amber commitment, crossing prediction, clear sidewalk and separate deck passed")

{
 // A pedestrian looks out from the curb while the car is stationary
 // on the crossing. It can creep clear only after they step back.
 const {flow,carAt,people,along}=road()
 const car=carAt(0,0,0),mark={x:0,z:-car.halfLength-.24,s:along}
 const w=actor(0,984,{x:car.halfWidth+.59,z:mark.z,y:0,a:-Math.PI/2,
  leg:{mark,ux:-1,uz:0},speed:0,wait:0,pace:.1})
 people.avoid.push(w)
 for(let n=0;n<150;n++)flow.update(1/60)
 assert(car.speed===0&&car.braking)
 w.vx=.43
 for(let n=0;n<50;n++){
  const prev=vehicleState(car,n*1000/60)
  w.x+=w.vx/60;flow.update(1/60)
  assert(car.speed<=.64&&!pedestrianHit(prev,vehicleState(car,(n+1)*1000/60),w))
 }
 assert(car.z< -.2)
 console.log("Blocked crossing cleared at walking pace after the pedestrian withdrew")
}

for(const mode of ["side","broadside","queue","remote"]){
 const {flow,carAt,city,player,along}=road(),car=carAt(0)
 const q=mode==="remote"?{...player}:player
 if(q!==player)flow.neighbors.push(q)
 q.z=-44;q.x=mode==="side"?3.46:mode==="broadside"?2.42:0
 if(mode==="broadside")q.a=Math.PI/2
 if(mode==="queue")city.markings.push({x:0,z:-38,s:along})
 for(let k=0;k<540;k++)flow.update(1/60)
 if(mode==="side"){assert(car.z< -50);continue}
 const room=44+car.z-car.halfLength
 assert(car.speed<.1&&car.braking)
 if(mode==="queue")assert(room>8.91&&room<9.09)
 else assert(Math.abs(room-(mode==="broadside"?.949:2.225)-1.28)<.14)
 q.x=9
 for(let k=0;k<240;k++)flow.update(1/60)
 assert(car.z< -44&&car.speed>9&&!car.braking)
}
console.log("Oblique and remote vehicles, unblocked zebra, departure after release passed")

{
 // Bring a second, perpendicular stream from the right. Check every
 // approach has cleared without ever intersecting either chassis.
 const {flow,carAt}=road()
 let trials=0
 for(const hz of [30,60,144])for(let n=-10;n<=10;n++){
  const a=carAt(0,0,14),b=carAt(1,0,14)
  Object.assign(b.leg,{x:58+n*2.8,z:-38,ux:-1,uz:0})
  Object.assign(b,{next:null,x:38+n*2.8,z:-38,angle:Math.PI*.5,vx:-14,vz:0})
  flow.place(b)
  for(let f=0;f<8*hz;f++){
   flow.update(1/hz)
   const gapX=Math.abs(a.x-b.x)-a.halfWidth-b.halfLength
   const gapZ=Math.abs(a.z-b.z)-a.halfLength-b.halfWidth
   assert(Math.max(gapX,gapZ)>0)
  }
  assert(a.z< -40&&b.x< -2)
  trials++
 }
 console.log("Clear crossing in",trials,"perpendicular arrivals")
}

{
 const {flow,carAt,player}=road()
 player.y=25
 function junction(degrees,gap,u,v,shift,hz,late=false){
  const angle=degrees*Math.PI/180,ux=-Math.sin(angle),uz=-Math.cos(angle)
  const a=carAt(0,0,u),b=carAt(1,0,v)
  const distance=gap+shift*v
  const x=-ux*distance,z=-gap-uz*distance
  Object.assign(b.leg,{x:x-ux*20,z:z-uz*20,ux,uz})
  Object.assign(b,{next:null,x,z,angle,vx:v*ux,vz:v*uz})
  flow.place(b)
  // Separating axes of the two oriented chassis, tested in both frames.
  const gapOn=(p,q)=>{
   const dx=q.x-p.x,dz=q.z-p.z,cos=Math.abs(uz),sin=Math.abs(ux)
   return Math.max(Math.abs(dx*p.ux+dz*p.uz)-p.halfLength-q.halfLength*cos-q.halfWidth*sin,
     Math.abs(dx*p.uz-dz*p.ux)-p.halfWidth-q.halfWidth*cos-q.halfLength*sin)
  }
  for(let f=0;f<12*hz;f++){
   const beforeA=a.speed,beforeB=b.speed
   flow.update(1/hz)
   assert(Math.max(beforeA-a.speed,beforeB-b.speed)*hz<12.301)
   if(!late)assert(Math.max(gapOn(a,b),gapOn(b,a))>0)
   if(a.z< -gap-8&&b.x<ux*8)return
  }
  assert.fail("Unresolved crossing at "+degrees+" degrees")
 }
 for(const hz of [30,60,144]){
  for(const angle of [10,30,60,120,135,150,165,170]){
   junction(angle,38,5,5,0,hz)
   junction(angle,38,13,8,.33,hz)
   junction(angle,53,17,13,-.7,hz)
  }
  // With less than a stopping distance remaining a collision can be
  // unavoidable. Neither car should freeze or brake beyond its limit.
  junction(170,26,19,19,0,hz,true)
 }
 console.log("Oblique approaches, unequal speeds and late arrivals cleared")
}

for(const side of [-1,1]){
 const {flow,clock,player,carAt}=road(side*Math.PI/2)
 const guest=road(-side*Math.PI/2)
 delete guest.flow.people
 const net={id:2,active:true,peers:new Map(),now:()=>400}
 const relay=sharedTraffic({net,flow:guest.flow,player:guest.player})
 relay.assign(1)
 for(const c of flow.fleet)assert.equal(c.lenses.length,4)
 const car=carAt(0,100),copy=guest.flow.fleet[0]
 let on=false,off=false,exit=false
 for(let k=0;k<300;k++){
  clock.value=guest.clock.value=k/60;flow.update(1/60)
  if(k%12)continue
  const packet=streetFrame(flow,player),v=new DataView(packet)
  v.setUint8(0,1);v.setUint32(4,400,true)
  relay.receive({frame:readStreet(packet),now:performance.now()})
  guest.flow.update(k===0?0:.2)
  assert.equal(copy.indicator,car.indicator)
  assert.equal(copy.litSide,car.litSide)
  assert.equal(copy.braking,car.braking)
  if(car.indicator){
   assert.equal(car.indicator,side)
   if(car.litSide)on=true
   else off=true
   if(car.s.segmentId===1)exit=true
   for(const lens of copy.lenses){
    const lit=copy.lampColors.array[lens.first*3]===65535
    assert.equal(lit,lens.side===car.litSide)
   }
  }
 }
 assert(on&&off&&exit)
 assert.equal(car.indicator,0)
 relay.assign(2);guest.flow.update(1/60)
 assert(Number.isFinite(copy.x+copy.z+copy.speed)&&copy.group.visible)
}
console.log("All shapes have four lenses. Both directions, blink phases, brake lights and handover passed")

{
 // The host can hand over just before a fork, with an exit different
 // from the guest's own initial plan. Its declared direction must win.
 const {flow,d,along,carAt}=road(-Math.PI/2)
 const right=segment(2,0,-130,150,-130,along.b,{})
 d.segments.push(right);along.b.drives.push({s:right,dir:1})
 const car=carAt(0,100,10)
 const side=car.next.s===right?-1:1
 flow.adopt(car,{segment:0,dir:1,x:0,z:-100,vx:0,vz:-10,t:120,indicator:side})
 car.z=-101.4
 flow.update(1/60)
 assert.equal(car.indicator,side)
 assert.equal(Math.sign(car.next.ux),side)
 assert(car.z< -101.4&&car.z> -101.62)
 console.log("Announced exit and extrapolated position preserved at host change")
}

