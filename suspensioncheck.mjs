import assert from "node:assert/strict"
import {axleStep,steeringAngle} from "./suspension.js"
import {chassis} from "./physics.js"

const dt=1/120
function level(vehicle=0){
 const p={x:0,z:0,pitch:0,bank:0,acc:0,lat:0,y:0,contactY:[0,0,0,0],v:11,vehicle}
 axleStep(p,0)
 return p
}
const near=(a,b,tol=.0002)=>assert(Math.abs(a-b)<tol, a+" vs "+b)
const step=(p,n)=>{for(let i=0;i<n;i++)axleStep(p,dt)}
const results=[]
for(const Vehicle of [0,1,2]){
 const p=level(Vehicle)
 p.acc=-9.81
 step(p,44)
 const dive=p.ridePose.pitch
 assert(dive<-.012&&dive>-.065)
 near(p.ridePose.roll,0)
 near(p.ridePose.heave,0)
 p.acc=0
 p.lat=-9.81
 step(p,115)
 const roll=p.ridePose.roll
 assert(roll<-.021&&roll>-.095)
 results.push([dive,roll])
 p.lat=0
 step(p,170)
 near(p.ridePose.pitch,0);near(p.ridePose.roll,0)
 // A level shift under a single front tyre is not copied to the other three.
 p.contactY[1]=.093
 step(p,1)
 const {travel}=p.ridePose
 assert(travel[1]>.068&&[0,2,3].every(i=>!travel[i]))
 p.air=true
 step(p,10)
 assert.equal(p.ridePose,null)
 p.air=false
 p.y=47
 p.pitch=.063;p.bank=-.074
 const x=1.38*Math.tan(p.pitch),z=.805*Math.tan(p.bank)
 p.contactY=[47+x-z,47+x+z,47-x-z,47-x+z]
 step(p,30)
 near(p.ridePose.pitch,0);near(p.ridePose.roll,0);near(p.ridePose.heave,0)
 assert(p.ridePose.travel.every(t=>Math.abs(t)<.00001))
}
for(let j of [0,1])assert(results[1][j]<results[0][j]&&results[0][j]<results[2][j])
for(const angle of [.1,.32,.49]){
 const inner=steeringAngle(angle,1),outer=steeringAngle(angle,-1)
 assert(inner>angle&&outer<angle)
 near(2.76/Math.tan(outer)-2.76/Math.tan(inner),1.61)
 near(inner,-steeringAngle(-angle,-1))
}
assert(!level(3).ridePose)
function drive(rate,vehicle){
 const cell={houses:[],solid:[],trees:[],cars:[],water:[]}
 const d={wet:0,at:()=>cell,cover:(x,z,X,Z,fn)=>fn(cell),
    height:(x,z)=>x>0&&z<-6&&z>-14?.109:0,
    surface:()=>({y:0,kind:0})}
 const p={x:0,z:0,a:0,vehicle}
 const hits=[]
 const car=chassis(d,p,null,{wheelHit:(wheel,level,up)=>hits.push([wheel,level,up,p.z])})
 p.v=p.spin=11;p.vz=-11
 let max=0
 for(let i=0;i<rate*3;i++){
   car.update(1/rate,{})
   const r=p.ridePose
   assert(Number.isFinite(r.heave+r.pitch+r.roll))
   max=Math.max(max,Math.abs(r.heave))
 }
 assert.deepEqual(hits.map(([i,,up])=>[i,up]),[[1,true],[3,true],[1,false],[3,false]])
 assert(max>.007&&max<.1)
 near(p.ridePose.heave,0);near(p.ridePose.roll,0)
 const out=[p.z,p.v,...hits.flat()]
 car.reset()
 near(p.ridePose.heave,0)
 return out
}
for(const v of [0,1,2]){
 const baseline=drive(120,v)
 for(const hz of [30,60,144])assert.deepEqual(drive(hz,v),baseline)
}
console.log("GT, Trail, RS • cornering load, brake dive, Ackermann angles, right-side kerb and four rate-independent tyre impacts at 30, 60, 120 and 144 Hz passed")

import {encodePose,readPose,stamp,poseOK} from "./net/wire.js"
import {Track} from "./net/track.js"
for(const vehicle of [0,1,2]){
 const track=new Track()
 const p=level(vehicle)
 const legacy=encodePose({...p,ridePose:undefined})
 assert.equal(legacy.byteLength,80)
 assert.equal(readPose(legacy).ridePose,null)
 for(const i of [0,1]){
  const r=p.ridePose
  Object.assign(r,{pitch:.034*i,roll:-.045*i,heave:.072*i,travel:[-.081*i,.01*i,.08*i,-.064*i]})
  const bytes=stamp(encodePose(p),1,1000+i*50)
  assert(poseOK(bytes)&&bytes.byteLength===80)
  const out=readPose(bytes)
  near(out.ridePose.pitch,r.pitch);near(out.ridePose.heave,r.heave)
  near(out.ridePose.roll,r.roll)
  for(let j=0;j<4;j++)near(out.ridePose.travel[j],r.travel[j])
  track.push(out,1000+i*50)
 }
 const midway=track.sample(1110,false).ridePose
 near(midway.pitch,.017);near(midway.roll,-.0225);near(midway.travel[0],-.0405)
 near(track.frames[0].ridePose.travel[0],0)
 const air=readPose(encodePose({...p,flying:true,flight:{roll:.83,flaps:.61}}))
 assert.equal(air.ridePose,null);near(air.flight.roll,.83);near(air.flight.flaps,.61,.004)
}
console.log("80-byte packet • all four contacts, heave, pitch, roll, interpolation, aircraft and older car packets passed")

