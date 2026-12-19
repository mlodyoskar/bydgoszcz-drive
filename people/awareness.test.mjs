import assert from "node:assert/strict"
import {pedestrians} from "./crowd.js"
import {readStreet,streetFrame} from "../net/streetWire.js"
import {sharedWalkers} from "../net/walkers.js"
import {walkLength} from "../net/walkWire.js"

const street=()=>({fleet:[],transit:{bodies:[],pool:[]},neighbors:[]})
const flat={drawY:()=>0,kerb:()=>0,ground:()=>0,surface:()=>({y:0}),cover:()=>{},at:()=>({solid:[],r:[]}),
 hazard:()=>false,blocking:()=>false,submerged:()=>false}

// Drive towards the same crossing on an empty test road. Use the actual
// sweep and crowd scheduler, with a second instance driven by packets.
function passage(hz,{x,lead=1.28,speed=9,mode="cross",angle=0,wall=0,height=0,other=false,mirror=false}){
 const dt=1/hz
 const driver={x:0,z:2.24+lead*speed,y:height,a:angle,v:speed*Math.cos(angle),vx:0,vz:-speed,vehicle:0}
 const flow=street()
 if(other)flow.neighbors.push({a:Math.PI,x:2.12,y:0,z:-18,vehicle:0,vx:0,vz:12})
 const d=wall?{...flat,hazard:(u,z)=>wall<0?u<wall:u>wall}:flat
 const host=flow.people=pedestrians({d,flow,player:driver})
 const ux=mode==="cross"?1:0,uz=mode==="cross"?0:1,v=mode==="stand"?0:1.39
 const line={x:x-10*ux,z:-uz*10,X:x+20*ux,Z:20*uz,len:30,ux,uz,plaza:true}
 const w=host.restore(0,293,{x,z:0,y:.039,a:Math.atan2(ux,-uz),speed:v,wait:v?0:15,
  vx:v*ux,vz:v*uz,leg:{...line,dir:1,length:30,s:line},pace:10,tempo:1.39,bias:0})
 const guest=mirror&&pedestrians({d,flow:street(),player:{...driver}})
 const relay=mirror&&sharedWalkers({active:true,id:2},guest)
 if(mirror)relay.assign(1)
 let frame,last=0,peerError=0,seen=0
 let hit=false,slide=0,turn=0,braced=0,front,side=0,pivot=0
 for(let i=0;i<4*hz;i++){
  const px=w.x,pz=w.z,a=w.a,t=i*dt
  host.begin(dt)
  driver.z+=driver.vz*dt
  for(const o of flow.neighbors)o.z+=o.vz*dt
  host.driver(dt);host.step(dt)
  if(w.down||w.stumble){hit=true;break}
  assert(Math.hypot(w.x-px,w.z-pz)<2.79*dt,"Pedestrian moved without taking a step")
  if(w.flee){
   if(side)assert.equal(Math.sign(w.escapeX),side,"Changed sides halfway through a dodge")
   side=Math.sign(w.escapeX);slide++
  }
  pivot=Math.max(pivot,Math.abs(w.a-a)*hz)
  turn=Math.max(turn,Math.abs(w.look));braced=Math.max(braced,w.brace)
  if(driver.z<2.24&&front==null)front=w.x
  if(mirror){
   if(!frame||t-last>=.2-1e-8){
    const packet=streetFrame(flow,driver)
    assert.equal(packet.byteLength,832+walkLength)
    frame=readStreet(packet);last=t
   }
   relay.feed(frame,t-last);guest.step(dt,false,true)
   const remote=guest.walkers[0]
   assert.equal(remote.appearance,w.appearance)
   assert.equal(remote.flee,0)
   seen=Math.max(seen,Math.abs(remote.look))
   peerError=Math.max(peerError,Math.hypot(remote.x-w.x,remote.z-w.z))
  }
 }
 assert(pivot<8.52)
 return {hit,slide,turn,braced,front,end:w.x,seen,peerError}
}

for(const hz of [30,60,144]){
 const wait=passage(hz,{x:-2.5})
 assert(!wait.hit&&!wait.slide&&wait.front< -2&&wait.turn>.7&&wait.end>0)
 const reverse=passage(hz,{x:-1.95,angle:Math.PI})
 assert(!reverse.hit&&!reverse.slide&&reverse.front< -1.5)
 const clear=passage(hz,{x:.18})
 assert(!clear.hit&&!clear.slide&&clear.front>1.75)
 for(const sign of [-1,1]){
  const wall=passage(hz,{x:.26*sign,lead:1.72,mode:"approach",wall:.62*sign,mirror:true})
  assert(!wall.hit&&wall.slide&&wall.front*sign< -1.19&&wall.braced>.55)
  assert(wall.peerError<.47&&wall.seen>.7)
 }
 const lane=passage(hz,{x:.28,speed:12,lead:1.57,mode:"approach",other:true})
 assert(!lane.hit&&lane.front< -1.19)
 const sideways=passage(hz,{x:1.53,angle:Math.PI/2,mode:"stand"})
 assert(!sideways.hit&&sideways.slide&&sideways.front>2.42)
 const deck=passage(hz,{x:-1.95,height:5})
 assert(!deck.hit&&!deck.slide&&deck.turn<.2)
 const past=passage(hz,{x:-.8,lead:-.45,mode:"stand"})
 assert(!past.slide&&past.end===-.8)
 const late=passage(hz,{x:.05,speed:18,lead:.21})
 assert(late.hit&&late.braced>.4)
 console.log("Pedestrian reactions passed",hz,"Hz")
}

