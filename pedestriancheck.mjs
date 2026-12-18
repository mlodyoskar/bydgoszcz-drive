import assert from "node:assert/strict"
import {traffic as streetTraffic} from "./traffic.js"
import {Scene,MeshBasicMaterial} from "three"
import {character} from "./people/model.js"
import {expression} from "./people/render.js"
import {footfalls,stepWave} from "./people/steps.js"
import {fixture,pois} from "./fixture.mjs"
import {populate} from "./decoration.mjs"
import {actor,groundWalker} from "./people/behavior.js"
import {pedestrians} from "./people/crowd.js"
import {advanceBody,stand} from "./people/body.js"
import {belongings,carrying} from "./people/handheld.js"
import {vehicleState,pedestrianHit,applyRecoil,react} from "./people/impact.js"
import {green,obstructed,walkHeight} from "./people/routes.js"
import {readStreet,streetFrame,streetPacket} from "./net/streetWire.js"
import {sharedWalkers} from "./net/walkers.js"
import {sharedTraffic} from "./net/streets.js"
import {poseBytes,walkLength} from "./net/walkWire.js"

const triangleCounts=[0,1,2].map(level=>{
 const g=character(level),count=g.attributes.position.count
 assert(g.isInstancedBufferGeometry&&g.index.count%3===0)
 assert(g.index.array.every(i=>i>=0&&i<count))
 for(const attr of Object.values(g.attributes)){
  assert.equal(attr.count,count)
  assert(attr.array.every(Number.isFinite))
 }
 const part=g.attributes.part
 for(let i=0;i<part.count;i++){
  assert(part.getX(i)>=0&&part.getX(i)<12)
  assert(part.getY(i)>=0&&part.getY(i)<12)
  assert(part.getZ(i)>=0&&part.getZ(i)<16)
  assert(part.getW(i)>=0&&part.getW(i)<=1)
 }
 return g.index.count/3
})
assert(triangleCounts[0]<12000&&triangleCounts[1]<2600&&triangleCounts[2]<450)
console.log("Character geometry passed. Triangles by level of detail",triangleCounts)
{
 const data=new Float32Array(4)
 const offsets=new Set()
 for(let n=1;n<101;n++){
  const w={appearance:n,look:Math.sin(n),turnHead:Math.cos(n),item:n%3}
  let first=-1,closed=0
  for(let i=0;i<720;i++){
   w.life=i/60
   expression(w,data,0)
   assert(data.every(Number.isFinite)&&data[0]>=0&&data[0]<=1)
   assert(Math.abs(data[1])<=3.81&&Math.abs(data[2])<1.01&&data[3]===w.item)
   if(data[0]>.96){if(first<0)first=i;closed++}
  }
  assert(first>=0&&closed<20)
  offsets.add(first)
 }
 assert(offsets.size>50)
 console.log("Independent eyelid and gaze motion passed for 100 appearances")
}
// Check the procedural step samples and triggering with a deterministic
// clock. Remembering the last phase must suppress network jitter and pauses.
{
 for(const hz of [44100,48000])for(const kind of [0,1,2]){
  const a=new Float32Array(Math.round(hz*.22))
  stepWave(a,hz,kind)
  assert(a.every(v=>Number.isFinite(v)&&Math.abs(v)<1))
  assert(a[0]===0&&a.at(-1)===0&&a.some(v=>Math.abs(v)>.2))
 }
 const fired=[]
 const link={connect(next){this.next=next},disconnect(){this.next=null}}
 const ctx={sampleRate:44100,currentTime:0,
  createBuffer(c,l){const data=new Float32Array(l);return {getChannelData:()=>data}},
  createBufferSource:()=>({...link,playbackRate:{},start(){fired.push(this)}}),
  createGain:()=>({...link,gain:{}}),createStereoPanner:()=>({...link,pan:{}})}
 const tick=footfalls(ctx,{}),camera={position:{x:0,y:1.55,z:0},matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1]}}
 const w={x:-3,y:0,z:0,speed:1.3,appearance:40}
 const frames=(phase,dt,wet=0,cabin=false)=>{
  ctx.currentTime+=dt;w.phase=phase
  tick([w],camera,{wet},cabin)
 }
 frames(.48,.02);frames(.51,.02)
 assert.equal(fired.length,1)
 assert(fired[0].next.next.pan.value<0)
 frames(.49,.02);frames(.52,.02);frames(.78,.28)
 assert.equal(fired.length,1)
 w.x=3
 frames(.88,.1);frames(.97,.1);frames(.04,.07,1,true)
 assert.equal(fired.length,2)
 assert(fired[1].next.next.pan.value>0)
 assert(fired[1].next.gain.value<fired[0].next.gain.value*.71)
 assert.notEqual(fired[0].buffer,fired[1].buffer)
 w.down={};frames(.49,.4);frames(.55,.06)
 w.down=null;w.x=14;frames(.98,.38);frames(.03,.07)
 assert.equal(fired.length,2)
 fired.forEach(n=>n.onended())
 console.log("Footstep cadence, surfaces, stereo, cabin, pauses and culling passed")
}
const empty={drawY:()=>0,kerb:()=>0,ground:()=>0,surface:()=>({y:0}),cover:()=>{},at:()=>({solid:[],r:[]}),
 hazard:()=>false,blocking:()=>false,submerged:()=>false}
const traffic=()=>({fleet:[],transit:{bodies:[],pool:[]},neighbors:[]})
const standing=(x=0,z=0)=>({x,z,y:0,a:Math.PI,speed:0,leg:null,wait:60})
const makePlayer=(v=0,vehicle=0,z=v*.3+4)=>({x:0,z,y:0,a:0,v,vx:0,vz:-v,vehicle})
// The same appearance and the same weather must give the same props on
// every machine. Exercise the actual instanced transforms, including a fall.
{
 const player=makePlayer(0,0,-18),flow=traffic()
 const crowd=flow.people=pedestrians({d:empty,flow,player})
 const items=belongings(new Scene(),2)
 const group=[items.bag,items.shade]
 for(const mesh of group){
  const attributes=Object.values(mesh.geometry.attributes)
  assert(attributes.every(a=>a.count===attributes[0].count&&a.array.every(Number.isFinite)))
  assert(attributes[0].count<2500)
 }
 const seedFor=type=>{
  for(let n=1;n<128;n++)if(carrying(n)===type)return n
  assert.fail("Missing style "+type)
 }
 const bag=crowd.restore(0,seedFor(1),standing(-4))
 const shade=crowd.restore(1,seedFor(2),standing(4))
 const pair=[bag,shade]
 assert.equal(bag.item,1);assert.equal(shade.item,0)
 player.raining=1;crowd.step(1/60)
 assert.equal(shade.item,2)
 for(let n=0;n<64;n++){
  items.begin()
  for(const w of pair){
   w.a=n*.38;w.phase=n/64;w.speed=1.6
   stand(w);items.held(w)
   const hand=w.joints[w.item===1?7:8]
   const xyz=group[w.item-1].instanceMatrix.array
   assert(Math.hypot(hand.x-xyz[12],hand.y-xyz[13],hand.z-xyz[14])<.077)
  }
  items.end()
  assert(group.every(m=>m.visible&&m.count===1&&m.instanceMatrix.array.every(Number.isFinite)))
 }
 player.raining=0;crowd.step(1/60);assert.equal(shade.item,0)
 player.raining=1;crowd.step(1/60)
 for(const w of pair){
  const event={...standing(w.x,w.z),vx:.6,vy:1,vz:-4,spin:.2,pitch:.4,down:false}
  react(w,event)
  assert(!w.lost&&w.item&&!w.parcel)
  react(w,{...event,down:true})
  assert(w.lost&&w.parcel&&!w.item)
 }
 for(let n=0;n<740;n++){
  crowd.step(1/60)
  if(n===60)player.raining=0
  if(n===220)player.raining=1
  if(n===170)assert(pair.every(w=>w.parcel.rest&&w.parcel.z< -1))
  items.begin()
  for(const w of pair){
   assert(!w.item&&w.lost)
   items.dropped(w,player);items.held(w)
  }
  items.end()
  if(n<719)assert(group.every(m=>m.count===1&&m.instanceMatrix.array.every(Number.isFinite)))
 }
 assert(group.every(m=>!m.count&&!m.visible))
 assert(pair.every(w=>!w.down&&!w.item&&!w.parcel))
 const frame=readStreet(streetFrame(flow,player))
 assert(frame.walkers.every(w=>w.lost))
 const other=pedestrians({d:empty,flow:traffic(),player})
 const relay=sharedWalkers({active:true,id:2},other)
 relay.assign(1);relay.feed(frame,0);other.step(0,false,true)
 assert(other.walkers.slice(0,2).every(w=>!w.item&&w.lost))
 console.log("Bag, umbrella, weather, loose items, recovery and network state passed")
}
function strike(speed,kg,model=0,lateral=0,dir=1,height=0){
 const w=actor(0,2497,{...standing(lateral),kg})
 const player=makePlayer(speed*dir,model,2.2*dir)
 player.y=height
 const c=vehicleState(player,160)
 const h=pedestrianHit({...c,z:c.z+dir*speed*.16,stamp:0},c,w)
 if(!h)return
 applyRecoil(player,h)
 // The impulse along the contact normal transfers between both bodies.
 assert(Math.abs(c.kg*(player.vz-c.vz)+w.kg*h.event.vz)<1e-8)
 assert(Math.sign(player.v)===dir&&Math.abs(player.v)>.9*speed)
 return h
}
const gt=strike(20,72)
assert(gt.event.down&&gt.delta>.4&&gt.delta<.85)
assert.equal(strike(1.1,72).event.down,false)
assert.equal(strike(20,72,3).event.part,"bucket")
assert(strike(20,72,3).delta<strike(20,72,1).delta)
assert(strike(20,72,2).delta<gt.delta)
assert(strike(20,109).delta>strike(20,52).delta)
assert(strike(20,72,0,.8).twist*strike(20,72,0,-.8).twist<0)
assert(strike(15,72,0,0,-1).event.vz>3)
assert(!strike(15,72,0,1.8)&&!strike(15,72,0,0,1,6))
assert(!strike(0,72))
console.log("Impulse, mass, height, reverse, glancing contact and bucket passed")

const links=[[0,1,.518],[1,2,.202],[3,5,.318],[4,6,.318],[5,7,.296],[6,8,.296],[9,11,.433],[10,12,.433],[11,13,.433],[12,14,.433]]
let maxStretch=0
for(const hz of [30,60,144]){
 for(const speed of [1.1,3,7,17,28,45,70,145,208]){
  const player=makePlayer(speed,speed>150?3:speed>70?2:0)
  const flow=traffic(),crowd=pedestrians({d:empty,flow,player})
  const w=crowd.restore(0,2497,standing())
  const dt=1/hz
  let drops=0,up=false,shove=false,peak=0
  for(let n=0;n<10*hz;n++){
   // Keep the landing site loaded, even after a nitro pass.
   if(player.z< -162)player.v=player.vz=0
   crowd.begin(dt);player.z+=player.vz*dt
   const was=!!w.down
   crowd.driver(dt);crowd.step(dt)
   if(w.stumble>0)shove=true
   if(!was&&w.down)drops++
   if(was&&!w.down)up=true
   if(w.down){
    peak=Math.max(peak,w.joints[0].y)
    for(const j of w.joints)assert(Number.isFinite(j.x+j.y+j.z))
    for(const [a,b,l] of links)maxStretch=Math.max(maxStretch,w.joints[a].distanceTo(w.joints[b])/(l*w.size))
   }
  }
  assert(crowd.env.last?.delta>0)
  if(speed<2.1){
   assert(shove&&!drops&&Math.abs(w.x)>1&&player.v>.98)
  }else{
   assert.equal(drops,1)
   assert(up&&!w.down&&peak<8,JSON.stringify({speed,hz,up,peak}))
  }
 }
}
assert(maxStretch<1.12,maxStretch)
console.log("27 runs at 30, 60 and 144 Hz, one impulse, stable limbs and recovery passed. Maximum link ratio",maxStretch.toFixed(3))

// Brake near a falling pedestrian at different moments. A stopped car
// must leave space to stand by a door, even within its old bounding circle.
{
 let cases=0,falls=0,glances=0,deepest=0
 const heading=-1.274,s=Math.sin(heading),c=Math.cos(heading)
 for(let vehicle=0;vehicle<4;vehicle++)for(const speed of [3.7,6.15,15.2]){
  for(const side of [0,.48,.855,-.89])for(const delay of [.22,.88,1.35])for(const dir of [1,-1]){
   const hz=[30,60,144][((delay>.5?1:0)+vehicle+(dir>0?1:0))%3],dt=1/hz
   const player={...makePlayer(dir*speed,vehicle,0),a:heading}
   const group=pedestrians({d:empty,flow:traffic(),player})
   const w=group.restore(0,3113,{...standing(s*7.8*dir+c*side,-c*7.8*dir+s*side),a:heading+1.31})
   let start=0,down=false,completed=false
   const width=vehicle===3?1.196:.949,length=vehicle===3?2.36:2.225
   for(let i=0;i<11*hz;i++){
    const t=i/hz
    group.begin(dt)
    player.v=dir*Math.max(0,Math.abs(player.v)-(start&&t-start>=delay?12.4:.22)*dt)
    player.vx=player.v*s;player.vz=-player.v*c
    player.x+=dt*player.vx;player.z+=dt*player.vz
    group.driver(dt);group.step(dt)
    if(!start&&(w.down||w.stumble>0))start=t
    if(w.down){
     down=true
     for(const [a,b,l] of links)assert(w.joints[a].distanceTo(w.joints[b])<1.135*l*w.size)
     for(const j of w.joints){
      const x=j.x-player.x,z=j.z-player.z
      const depth=Math.min(length-Math.abs(x*s-z*c),width-Math.abs(x*c+z*s),(vehicle===3?1.86:.885)-j.y)
      deepest=Math.max(deepest,depth)
      if(!player.v&&w.down.age>2)assert(depth<.02)
     }
    }else if(start&&(down||t-start>2.1)){
     const x=w.x-player.x,z=w.z-player.z
     assert(Math.abs(x*s-z*c)>=length||Math.abs(x*c+z*s)>=width)
     completed=true;break
    }
   }
   assert(completed,JSON.stringify({speed,vehicle,side,delay,dir,hz,start,down}))
   cases++
   if(down)falls++;else glances++
  }
 }
 assert(cases===288&&falls>266&&glances>0&&deepest<.03)
 console.log("Braking beside a fallen pedestrian, glancing contacts and standing up passed",{cases,falls,glances,deepest})
}

// Static obstacles should stop individual joints without adding energy.
for(const type of ["wall","tree","fence","car","broken"])for(const speed of [6,12,30,65,136]){
 const wall={x:-40,z:-1.55,X:40,Z:-1.55,r:.09,height:type==="fence"?1.2:18,broken:type==="broken"}
 const tile={solid:type==="tree"||type==="car"?[]:[wall],trees:type==="tree"?[0,-1.55,13]:[],
  cars:type==="car"?[{x:0,z:-2.55,ux:1,uz:0}]:[]}
 const d={ground:()=>0,at:()=>tile,cover:(x,z,X,Z,f)=>f(tile)}
 const w=actor(0,2497,standing())
 react(w,{...standing(),vx:0,vy:1.55,vz:-speed,spin:.6,pitch:.42,down:true})
 let back=Infinity,low=Infinity,top=0
 for(let n=0;n<200;n++){
  advanceBody(w,1/60,d,()=>false)
  for(const j of w.joints)back=Math.min(back,j.z)
  low=Math.min(low,w.z);top=Math.max(top,w.joints[0].y)
  for(const [a,b,l] of links)assert(w.joints[a].distanceTo(w.joints[b])<1.12*l*w.size)
 }
 assert(top<5)
 if(type==="wall")assert(back> -1.55)
 if(type==="car"||type==="tree")assert(low> -1.6)
 if(type==="broken")assert(back< -4)
}
console.log("Wall, tree, rail, parked vehicle and removed object tests passed")

const zebra={s:{ux:1,uz:0,w:8},signal:true}
assert(green(zebra,1)&&!green(zebra,12)&&!green(zebra,17))
const line={ux:1,uz:0,x:0,z:0,X:18,Z:0,length:18,mark:zebra,s:zebra.s}
{
 const player=makePlayer(0,0,-19),clock={value:17}
 const crowd=pedestrians({d:empty,flow:traffic(),player,signalClock:clock})
 const w=crowd.restore(1,317,{...standing(),wait:0,leg:line,pace:0})
 for(let i=0;i<80;i++)crowd.step(.02)
 assert.equal(w.x,0)
 clock.value=1
 for(let i=0;i<80;i++)crowd.step(.02)
 assert(w.x>1)
 crowd.horn(w.x,w.z)
 assert(w.horn>1)
 // A stationary car cannot be walked through.
 player.x=6;player.z=0
 for(let i=0;i<320;i++){
  crowd.step(.02)
  assert(Math.abs(w.x-player.x)>.94||Math.abs(w.z)>2.225)
 }
}

{
 const flow=traffic(),player=makePlayer(9,0,-12)
 const guest=Object.assign(makePlayer(34,3,7),{paused:true})
 const net={id:1,active:true,peers:new Map([[2,{id:2,track:{last:guest}}]])}
 const gamepad={mode:()=>"map"}
 const shared=sharedTraffic({net,flow,player,gamepad})
 shared.step(0,1/60)
 assert.equal(flow.neighbors.length,1)
 assert.equal(flow.neighbors[0].vehicle,3)
 assert.equal(flow.neighbors[0].vz,0);assert.equal(flow.network.parked.vz,0)
 assert.equal(guest.vz,-34);assert.equal(player.vz,-9)
 gamepad.mode=()=>"drive";guest.paused=false
 shared.step(22,.022)
 assert.equal(flow.network.parked,null);assert.equal(flow.neighbors[0].vz,-34)
 shared.assign(0)
 assert.equal(flow.neighbors.length,0)
 console.log("Map and pause leave both player vehicles as stationary street obstacles")
}
function poseSync(){
 const player=makePlayer(18)
 const flow=traffic()
 const crowd=flow.people=pedestrians({d:empty,flow,player})
 const w=crowd.restore(0,4173,standing())
 const witness=crowd.restore(1,71,standing(5,1))
 const normal=streetFrame(flow,player)
 assert.equal(normal.byteLength,832+walkLength)
 for(let i=0;i<59;i++){
  crowd.begin(.02);player.z+=player.vz*.02
  crowd.driver(.02);crowd.step(.02)
 }
 assert(w.down&&witness.surprise)
 const packet=streetFrame(flow,player)
 assert(streetPacket(packet))
 assert.equal(packet.byteLength,normal.byteLength+poseBytes)
 const frame=readStreet(packet)
 assert(frame.walkers[0].pose&&frame.walkers[0].appearance===w.appearance)
 assert(!readStreet(packet.slice(0,-1)))
 const fake=packet.slice()
 new Uint8Array(fake)[normal.byteLength]=59
 assert(!readStreet(fake))
 const other=pedestrians({d:empty,flow:traffic(),player:makePlayer()})
 const relay=sharedWalkers({active:true,id:2},other)
 relay.assign(1);relay.feed(frame,0);other.step(0,false,true)
 const body=other.walkers[0]
 assert(body.down)
 for(let i=0;i<17;i++)assert(body.joints[i].distanceTo(w.joints[i])<.045)
 assert.equal(other.walkers[1].appearance,witness.appearance)
 assert.equal(other.walkers[1].kg,witness.kg)
}
poseSync()
console.log("Signals, blocked pavement, horn, witness response and late arrival during a fall passed")

// Check the production paths, kerbs, obstacles and water at every destination.
const d=fixture()
populate(d)
for(const [x,z] of [[97,180],[94,192],[102,164]]){
 const foot=d.at(x,z).r.find(s=>s.sharedDeck)
 assert(foot)
 const road=foot.sharedDeck
 const height=walkHeight(d,x,z,foot)
 assert(Math.abs(height-walkHeight(d,x,z,road))<.001)
 assert(Math.abs(d.surface(x,z,height).y-height)<.15)
}
const player=makePlayer(),signalClock={value:0}
const crowd=pedestrians({d,flow:traffic(),player,signalClock})
let people=0,signals=0,moved=0
for(const [i,poi] of pois.entries()){
 const s=d.destination(poi)
 Object.assign(player,{x:s.x,z:s.z,a:s.a,y:d.surface(s.x,s.z).y})
 crowd.step(0,true)
 const group=crowd.walkers.filter(Boolean)
 if(i===67){assert.equal(group.length,0);continue}
 assert(group.length>0,poi.name||String(i))
 const start=group.map(w=>[w.x,w.z])
 for(const w of group){
  people++
  if(w.leg?.mark?.signal)signals++
  assert(!obstructed(d,w.x,w.z))
  assert(!d.submerged(w.x,w.z)||d.onCrossing?.(w.x,w.z))
 }
 for(let n=0;n<180;n++){signalClock.value+=1/30;crowd.step(1/30)}
 for(const [j,w] of group.entries()){
  assert(Number.isFinite(w.x+w.z+w.y+w.speed))
  assert(!obstructed(d,w.x,w.z))
  if(Math.hypot(w.x-start[j][0],w.z-start[j][1])>1.3)moved++
 }
}
assert(signals>0&&moved>people*.69)
console.log("Street network passed",{sites:pois.length,people,signals,moved})

// Stress the solver on sloping terrain and multi-level crossings using
// controlled starting velocities. This is separate from tests of game input.
{
 const player=makePlayer(),crowd=pedestrians({d,flow:traffic(),player})
 let falls=0,frames=0,peak=0,stretch=0
 for(const i of [0,1,7,9,25,29,39,51,53,64,76,90]){
  const site=d.destination(pois[i])
  Object.assign(player,{x:site.x,z:site.z,a:site.a,y:d.surface(site.x,site.z).y})
  crowd.step(0,true)
  for(const [index,w] of crowd.walkers.filter(Boolean).slice(0,20).entries()){
   const speed=[7,12,23,37,55,123,180][index%7],a=(w.i+i)*5.0733
   const hz=[30,60,144][index%3]
   react(w,{x:w.x,y:w.y,z:w.z,vx:speed*Math.sin(a),vy:Math.min(5,.1*speed),vz:speed*Math.cos(a),spin:1.04,pitch:.42,down:true})
   falls++
   for(let n=0;n<Math.ceil(hz*1.6);n++){
    advanceBody(w,1/hz,d,(x,z)=>d.blocking(x,z)||d.submerged(x,z)&&!d.onCrossing(x,z))
    groundWalker(w,d,false,1/hz)
    frames++
    peak=Math.max(peak,w.joints[0].y-w.y)
    assert(w.joints.every(v=>Number.isFinite(v.x+v.z+v.y)))
    for(const [a,b,l] of links)stretch=Math.max(stretch,w.joints[a].distanceTo(w.joints[b])/(l*w.size))
   }
  }
 }
 assert(falls===240&&peak<11&&stretch<1.14,JSON.stringify({peak,stretch,falls}))
 console.log("Urban recovery surfaces passed",{falls,frames,peak,stretch})
}

// An NPC driving in Niemcz must approach a pedestrian, brake before the
// bumper reaches them, then set off again after the lane has cleared.
{
 const s=d.destination(pois[29]),sig={value:0}
 const driver={...makePlayer(),x:s.x,y:d.ground(s.x,s.z),z:s.z,a:s.a}
 const mat=new MeshBasicMaterial()
 const flow=streetTraffic(new Scene(),d,{mat,glass:mat,shadow:mat,wind:sig},driver)
 const crowd=flow.people=pedestrians({d,flow,player:driver,signalClock:sig})
 flow.update(0,true)
 const car=flow.fleet.filter(c=>c.group.visible&&c.s.len-c.t>22&&c.speed>5).sort((a,b)=>(b.s.len-b.t)-(a.s.len-a.t))[0]
 assert(car)
 crowd.walkers.fill(null)
 const x=car.x+car.ux*22,z=car.z+car.uz*22
 const w=crowd.restore(0,291,{...standing(x,z),y:d.ground(x,z)})
 const advance=()=>{sig.value+=1/60;flow.update(1/60)}
 for(let i=0;i<316;i++)advance()
 assert(car.group.visible&&car.braking&&car.speed<.25&&!w.down)
 const clear=Math.hypot(w.x-car.x,w.z-car.z)-car.halfLength
 assert(clear>1&&clear<2.5)
 crowd.walkers[0]=null
 for(let i=0;i<170;i++)advance()
 assert(car.speed>4&&!car.braking)
 console.log("NPC yielded with",clear.toFixed(2),"m to spare, then continued")
}
