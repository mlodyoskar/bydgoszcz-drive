import assert from "node:assert/strict"
import {Scene,Vector3} from "three"
import {createAvatar} from "./avatar.js"
import {stepSpan} from "./avatarMotion.js"
import {pedestrianHit,vehicleState} from "./impact.js"
import {bonnet} from "../foot/traffic.js"

const scene=new Scene()
const avatar=createAvatar(scene),remote=createAvatar(scene,{remote:true})
const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t))
const f=x=>+x.toFixed(4)
const pose=(s,dt=1/60,a=avatar)=>{
 const before={...s},j=a.joints
 const anchors=a.update(s,dt)
 assert.deepEqual(s,before)
 assert.equal(anchors.joints,j)
 assert.ok(a.root.visible&&anchors.body.visible)
 assert.ok(Math.abs(anchors.packQuaternion.length()-1)<.00001)
 for(const point of j)assert.ok(Number.isFinite(point.lengthSq()),s.mode)
 assert.equal(j.length,17)
 for(const v of Object.values(anchors))assert.ok(Number.isFinite(v.lengthSq()))
 for(const [x,y] of [[3,5],[4,6],[5,7],[6,8],[9,11],[10,12],[11,13],[12,14]]){
  const length=j[x].distanceTo(j[y])
  assert.ok(length>.063&&length<.67,s.mode+" joint "+x+" length "+length)
 }
 return j
}
const base={x:0,y:0,z:0,a:0,speed:0,age:0,mode:"idle"}
for(const a of [avatar,remote]){
 const j=pose(base,1/60,a)
 assert.ok(j[2].y>1.5&&j[2].y<1.7)
 const saved=j.map(p=>p.clone())
 pose(base,0,a)
 assert.deepEqual(j,saved)
}
const tris=a=>a.anchors.body.geometry.index.count/3
assert.ok(tris(avatar)<=17000&&tris(remote)<=3000)
console.log("Avatar triangles local / peer",tris(avatar),tris(remote))

// Pausing during a hard turn must not reset the body's lean. Additional
// camera passes must see the same pose, also during a collision.
for(const mode of ["run","jump","land","ragdoll"]){
 avatar.hide()
 const s={...base,mode,speed:5,progress:.25,hit:{vx:7,vy:1,vz:3,pitch:.6}}
 for(let n=0;n<45;n++){
  s.x=s.a=s.age=n/60
  pose(s)
 }
 const prev=avatar.joints.map(point=>point.clone())
 pose(s,0)
 assert.deepEqual(avatar.joints,prev)
}

// Check the contact point under the heel or ball, not the ankle that
// travels on an arc during toe-off. A planted shoe should not skate.
for(const speed of [1.91,3.8,6.78]){
 avatar.hide()
 const mode=speed>2.55?"run":"walk",span=stepSpan(speed)
 const dt=span/speed/200,last=[null,null],slip=[]
 let under=0
 for(let n=0;n<400;n++){
  const j=pose({...base,mode,speed,z:-n*speed*dt,age:n*dt},dt)
  if(n<200)continue
  for(let i=0;i<2;i++){
   const h=j[13+i],tip=j[15+i]
   const sn=Math.max(-1,Math.min(1,(tip.y-h.y+.049)/.177)),cs=Math.sqrt(1-sn*sn)
   const pivot=sn>0?-.081:.194
   const gap=h.y-.094*cs+pivot*sn,x=-h.z+pivot*cs+.094*sn
   under=Math.max(under,-gap)
   const prev=last[i]
   if(prev&&prev.pivot===pivot&&Math.max(prev.gap,gap)<.001)slip.push(Math.abs(x-prev.x)/dt)
   last[i]={x,gap,pivot}
  }
 }
 const quantile=slip.sort((a,b)=>a-b)[Math.floor(.9*slip.length)]
 assert.ok(under<.012&&slip.length>60&&quantile<.25)
 console.log("Ground speed, penetration and stance slip p90",speed,f(under),f(quantile))
}

// Launch at several stride phases. A moving landing continues the gait.
for(const hz of [30,60,120])for(const phase of [.05,.275,.53,.73]){
 avatar.hide()
 const dt=1/hz,speed=6.78
 const sample={...base,mode:"run",speed}
 let prev=pose({...sample,phase},dt).map(v=>v.clone())
 let vy=5.39,y=0,age=0,contact=0
 for(let k=0;k<1.4*hz;k++){
  vy-=11.83*dt;y=Math.max(0,y+vy*dt)
  const mode=y>0?"jump":age<.255?"land":"run"
  const j=pose({...sample,mode,age:y>0?k*dt:age,z:-(k+1)*speed*dt,y,vy,agl:y,progress:age/.255},dt)
  for(let i=0;i<17;i++){
   const change=new Vector3().subVectors(j[i],prev[i])
   change.z+=dt*speed
   if(y>0)change.y-=dt*vy
   assert.ok(change.length()<dt*22,"discontinuous joint "+i+" at "+hz+" Hz")
   prev[i].copy(j[i])
  }
  if(mode==="land"){
   if(Math.min(j[13].y,j[14].y)<.117)contact++
   age+=dt
  }
 }
 assert.ok(contact>=2&&contact<hz*.24)
}

// The last step from the bridge rail starts 7.7 m above the Brda.
// A remote character uses the last descent speed, without a splash event.
for(const hz of [30,60,120])for(const a of [avatar,remote]){
 a.hide()
 const dt=1/hz,speed=6.78,waterY=33.05
 const start={...base,y:waterY+7.7,speed,mode:"run"}
 let last=pose(start,dt,a)[2].clone(),y=start.y,age=0,z=0,vy=0
 let folded=0,ankles=0,dip=1
 while(y>waterY){
  vy-=11.83*dt;y+=vy*dt;age+=dt;z-=speed*dt
  if(y<=waterY)break
  const agl=y-waterY
  const j=pose({...start,mode:"jump",y,z,age,vy,agl,overWater:true},dt,a)
  folded=Math.max(folded,j[11].y-y,j[12].y-y)
  if(agl<1.38){
   assert.ok(j[13].distanceTo(j[14])<.17)
   for(let i=0;i<2;i++)assert.ok(Math.abs(j[15+i].y-y)<.04)
   ankles++
  }
  last.copy(j[2])
 }
 assert.ok(ankles>1&&folded>.59)
 for(let n=0;n<hz*.81;n++){
  const t=n*dt,s={...base,mode:"swim",y:waterY-1.4,waterY,z:z-3*t,
   age:t,stroke:t*1.25,speed:3,impact:a===avatar?-vy:0}
  const j=pose(s,dt,a)
  assert.ok(j[2].distanceTo(last)<dt*16,"head jumps at water entry")
  last.copy(j[2])
  dip=Math.min(dip,j[2].y-waterY)
  if(t>.68)assert.ok(j[2].y>waterY+.085)
  if(n===4){
   const saved=j.map(v=>v.clone())
   pose(s,0,a)
   assert.deepEqual(j,saved)
  }
 }
 assert.ok(dip<-.12&&dip>-.44,"submersion "+dip)
}

for(const depth of [.15,.52,.86,1.19]){
 avatar.hide()
 const wet={...base,y:-depth,waterY:0,wet:true,mode:"wade",speed:1.55,depth}
 let raised=0
 for(let i=0;i<60;i++){
  const j=pose({...wet,z:-i*wet.speed/60,phase:i/60})
  raised=Math.max(raised,j[13].y+depth)
  assert.ok(j[2].y>.33)
 }
 assert.ok(raised>.153)
}
for(const speed of [0,.45,1.68,2.98]){
 avatar.hide()
 let low=1,high=-1
 for(let i=0;i<90;i++){
  const j=pose({...base,mode:"swim",y:-1.4,waterY:0,speed,stroke:i/90,swimSpeed:speed})
  assert.ok(j[2].y>.085&&j[2].y<.24)
  low=Math.min(low,avatar.anchors.rightHand.y)
  high=Math.max(high,avatar.anchors.rightHand.y)
 }
 assert.ok(low<-.05&&high>0)
}
for(const h of [.22,.88,1.31]){
 avatar.hide()
 const lip={x:0,y:h,z:0}
 for(let i=0;i<=100;i++){
  const t=i/100,y=-1.4+(h+1.4)*ease(t/.84)+Math.sin(Math.PI*t)*.133
  const z=.53-.92*ease((t-.17)/.81)
  const j=pose({...base,mode:"climb",y,z,progress:t,waterY:0,lip},.01)
  if(t>.28&&t<.56){
   const hand=avatar.anchors.rightHand
   assert.ok(Math.abs(hand.y-h-.036)<.006&&Math.abs(hand.z+.159)<.006)
  }
  if(t===1)assert.ok(j[13].y>h+.09&&j[14].y>h+.09)
 }
}

// Replay the two-stage vault at the rail on the Brda, then vary the
// approach distance and deck height. Measure contacts in the rail frame.
for(const [a,distance,height] of [[-3.06551,.551,1.169],[.64,1.2,.22],[0,.21,1.55]]){
 avatar.hide()
 const lip={x:-401.76,y:38.339,z:235.23},waterY=lip.y-1.11-height
 const c=Math.cos(a),r=Math.sin(a)
 const forward=v=>r*(v.x-lip.x)-c*(v.z-lip.z)
 let compression=0
 for(let n=0;n<=117;n++){
  const t=n/117,u=ease((t-.34)/.60)
  const f=t<.64?distance*(2*u-1):.65*(2*u-1)
  const start=waterY-1.4
  const y=t<.63?start+(lip.y+.09-start)*ease(t/.63):lip.y+.09-1.2*ease((t-.63)/.37)
  const j=pose({...base,mode:"climb",vault:true,lip,waterY,a,x:lip.x+r*f,z:lip.z-c*f,y,progress:t})
  for(const [i,hand] of [avatar.anchors.leftHand,avatar.anchors.rightHand].entries()){
   if(t>.35&&t<.51){
    const x=(i*2-1)*.318
    assert.ok(hand.distanceTo(new Vector3(lip.x+c*x,lip.y+.061,lip.z+r*x))<.003)
   }
   for(const k of [11+i,13+i,15+i]){
    const q=j[k]
    if(Math.abs(forward(q))<.074)assert.ok(q.y>lip.y+(k>=15?.113:.148))
   }
   if(t>.947)assert.ok(Math.abs(j[13+i].y-lip.y+1.016)<.003)
  }
  if(t>.933)compression=Math.max(compression,lip.y-.188-j[0].y)
  if(t===1)assert.ok(Math.abs(j[0].y-lip.y+.188)<.003)
 }
 assert.ok(compression>.1&&compression<.23)
}

// Seated head and hand clearance across GT, Trail and RS, either door.
// The driver grips the real steering rim at the seated end of the arc.
for(const vehicle of [0,1,2])for(const side of [-1,1])for(const mode of ["enter","exit"]){
 avatar.hide()
 const parked={...base,vehicle},lift=vehicle===1?.36:0
 for(let k=0;k<=120;k++){
  const t=k/120,exit=mode==="exit",door=ease(Math.min(t,1-t)/.26)
  const amount=ease((t-(exit?.19:.14))/.64),out=exit?amount:1-amount
  const x=side*(.41+out*(vehicle===1?1.41:1.56))
  const z=.102+out*(vehicle===1?.278:.558)+.11*Math.sin(amount*Math.PI)
  const j=pose({...base,x,z,mode,parked,side,seat:.48+lift,door,progress:t},1/120)
  if(Math.abs(j[2].x)<.81)assert.ok(j[2].y+.158<1.28+lift)
  if(side<0&&(exit?k===0:k===120)){
   for(const [hand,s] of [[avatar.anchors.leftHand,-1],[avatar.anchors.rightHand,1]]){
    assert.ok(hand.distanceTo(new Vector3(-.376+s*.157,.819+lift,-.363))<.006)
   }
  }
 }
}
// The KX cab has one side door and two steps. The operator must stay
// outside its side pane until it opens and clear the sill and ceiling.
for(const a of [avatar,remote])for(const mode of ["enter","exit"]){
 a.hide()
 const parked={...base,vehicle:3}
 for(let k=0;k<=200;k++){
  const t=k/200,entry=mode==="enter"?t:1-t,u=ease((entry-.327)/.476)
  const door=Math.min(ease((entry-.132)/.179),ease((1-entry)/.189))
  const j=pose({...base,x:-2.106+1.469*u,z:-.394+.123*u,progress:t,
   seat:1.5,mode,parked,side:-1,door},2.36/200,a)
  const c=Math.cos(door*1.52),r=Math.sin(door*1.52)
  for(const i of [0,1,2,9,10,11,12,13,14]){
   const q=j[i],along=-(q.x+1.211)*r+(q.z+1.209)*c
   const gap=(q.x+1.211)*c+(q.z+1.209)*r-.073
   if(along>.04&&along<.967&&q.y>1.575)assert.ok(Math.abs(gap)>.069,[i,entry,q.x,q.y,q.z,gap,along].join(" "))
   if(q.x>-1.166)assert.ok(q.y>1.61&&q.y<2.683)
  }
  if(entry>.401&&entry<.477)assert.ok(Math.abs(j[13].y-.588)<.004)
  if(entry>.55&&entry<.634)assert.ok(Math.abs(j[14].y-1.265)<.004)
  if(entry>.46&&entry<.606){
   assert.ok(Math.abs(a.anchors.leftHand.x+1.189)<.005)
   assert.ok(Math.abs(a.anchors.rightHand.x+1.204)<.005)
  }
  if(entry===1){
   assert.ok(j[0].distanceTo(new Vector3(-.637,2.016,-.267))<.003)
   assert.ok(a.anchors.rightHand.distanceTo(new Vector3(-.296,2.218,-.661))<.003)
   assert.ok(a.anchors.leftHand.distanceTo(new Vector3(-.978,2.218,-.661))<.003)
  }
 }
}
// The rotorcraft uses the right skid. The BA-08 has a folding step on
// either side, with the pilot braced on the fixed bow while crossing.
for(const [kind,side] of [[5,1],[4,-1],[4,1]])for(const a of [avatar,remote])for(const mode of ["enter","exit"]){
 a.hide()
 const heli=kind===5,dt=(heli?1.72:2.24)/160
 const parked={...base,kind,vehicle:a===avatar?3:kind,flying:true,helicopter:heli,y:heli?1.285:1.434}
 for(let n=0;n<=160;n++){
  const progress=n/160,t=mode==="enter"?progress:1-progress
  const door=Math.min(ease((t-.035)/.182),ease((1-t)/.179))
  const u=heli?ease((t-.24)/.54):ease((t-.175)/.632)
  const x=side*(heli?2.05-1.612*u:2.3*(1-u))
  const z=heli?-.55-.13*u:-1.7+.02*u
  const y=heli?0:1.77*ease((t-.14)/.35)*(1-ease((t-.631)/.19))
  const j=pose({...base,x,y,z,progress,mode,parked,side,door,seat:heli?1.09:1.89},dt,a)
  const {leftHand,rightHand}=a.anchors
  assert.ok(j[11].distanceTo(j[12])>.136)
  if(heli){
   if(t>.324&&t<.407)assert.ok(j[13].distanceTo(new Vector3(1.035,.388,-.396))<.006)
   if(t>.472&&t<.687)assert.ok(j[2].y<2.017)
  }else{
   const front=side<0?13:14,rear=side<0?14:13
   if(t>.292&&t<.393)assert.ok(j[front].distanceTo(new Vector3(side*1.227,1.006,-1.952))<.004)
   if(t>.48&&t<.586)assert.ok(j[rear].distanceTo(new Vector3(side*.986,1.593,-1.564))<.006)
   if(t>.562&&t<.735)assert.ok((side<0?leftHand:rightHand).distanceTo(new Vector3(side*.523,2.586,-2.133))<.005)
   for(const i of [13,14])if(Math.abs(Math.abs(j[i].x)-.698)<.087&&t>.542)assert.ok(j[i].y>2.112)
  }
  if(t===1){
   assert.ok(j[0].distanceTo(heli?new Vector3(.438,1.206,-.686):new Vector3(0,1.986,-1.75))<.003)
   assert.ok(leftHand.distanceTo(heli?new Vector3(.194,1.145,-1.15):new Vector3(-.316,1.99,-2.39))<.004)
   assert.ok(rightHand.distanceTo(heli?new Vector3(.456,1.251,-1.135):new Vector3(.201,2.003,-2.4))<.004)
  }
 }
}
for(const a of [avatar,remote]){
 a.hide()
 const air={...base,y:143.7,agl:145,a:.44,vy:-32,mode:"freefall"}
 const j=pose(air,1/60,a)
 assert.ok(Math.abs(j[2].y-j[0].y)<.28)
 for(let k=0;k<75;k++)pose({...air,mode:"chute",open:Math.min(1,k/66)},1/60,a)
 const {leftHand,rightHand,pack,hips}=a.anchors
 assert.ok(leftHand.y>j[2].y&&rightHand.y>j[2].y)
 assert.ok(Math.abs(pack.distanceTo(hips)-Math.hypot(.29,.206))<.001)
 pose({...air,mode:"chute",open:1,bank:.6},1/60,a)
 assert.ok(leftHand.y-rightHand.y>.265)
 pose({...air,mode:"chute",open:1,bank:-.6},1/60,a)
 assert.ok(rightHand.y-leftHand.y>.265)
}

// Dive without folding the arms through the chest. The head leads,
// ankles trail close together and the pack stays behind the shoulders.
for(const a of [avatar,remote]){
 a.hide()
 const air={...base,mode:"freefall",vy:-65,agl:350,a:1.393,open:0}
 let prev
 for(let n=0;n<=90;n++){
  const j=pose({...air,dive:n/90},1/60,a)
  if(prev)for(let k=0;k<j.length;k++)assert.ok(j[k].distanceTo(prev[k])<.055)
  prev=j.map(v=>v.clone())
 }
 const j=a.joints
 assert.ok(j[2].y<j[0].y-.65&&j[13].y>j[0].y+.78)
 assert.ok(j[13].distanceTo(j[14])<.33)
 assert.ok(Math.abs(j[7].y-j[0].y)<.12&&Math.abs(j[8].y-j[0].y)<.12)
 for(let n=1;n<80;n++){
  pose({...air,mode:"chute",open:Math.min(1,n/66),dive:Math.exp(-9.8*n/60)},1/60,a)
  for(let k=0;k<j.length;k++)assert.ok(j[k].distanceTo(prev[k])<.28)
  prev=j.map(v=>v.clone())
 }
 assert.ok(j[7].y>j[2].y&&j[8].y>j[2].y)
 for(let n=1;n<=29;n++){
  const open=Math.max(0,1-n/28)
  pose({...air,open,dive:ease((n-20)/22)},1/60,a)
  if(open>.77)assert.ok(j[7].y>j[2].y&&j[8].y>j[2].y)
 }
}

// During the flare the soles must reach ground level before line release.
// Compare all joints across touchdown and check the knees take the load.
for(const hz of [30,60,120]){
 avatar.hide()
 const dt=1/hz
 let low=1,prev
 for(let n=-Math.round(.7*hz);n<.25*hz;n++){
  const t=n*dt,y=Math.max(0,-1.45*t)
  const s=t<0?{...base,mode:"chute",vy:-1.45,open:1,flare:1,y,agl:y,speed:2.5,z:-2.5*t}:
   {...base,mode:"land",progress:t/.255,age:t,speed:.63,z:-.63*t,landing:1.45}
  const j=pose(s,dt)
  if(t>=0){
   for(let k=0;k<j.length;k++)assert.ok(j[k].distanceTo(prev[k])<dt*10)
   low=Math.min(low,j[0].y)
  }
  if(Math.abs(t)<.06)for(let k=13;k<=14;k++)assert.ok(Math.abs(j[k].y-y-.094)<.024)
  prev=j.map(v=>v.clone())
 }
 assert.ok(low<.79&&low>.65)
}

// A head-down pilot can switch directly to the powered harness. The
// rotation through a half turn should not twist the neck or flip the rig.
for(const a of [avatar,remote])for(const bank of [-.62,.62]){
 a.hide()
 const dt=1/60,s={...base,x:142,y:52,z:83,agl:25,a:.47,bank,speed:32,vy:-40}
 const j=pose({...s,mode:"freefall",dive:1},dt,a)
 const anchors=a.anchors,q=anchors.packQuaternion.clone()
 const grip=side=>new Vector3(.355*side,-.07,-.536).applyQuaternion(anchors.packQuaternion).add(anchors.pack)
 const previous=j.map(v=>v.clone())
 for(const mode of ["jetpack","freefall","jetpack","chute","jetpack"]){
  const jet=mode==="jetpack"
  for(let n=0;n<47;n++){
   const age=n*dt,open=mode==="chute"?age:0
   const pitch=jet?-.2+.66*ease((n-20)/25):0
   const st={...s,mode,age,open,pitch,boost:jet?.9:0,thrust:jet?.93:0}
   pose(st,dt,a)
   assert.ok(q.angleTo(anchors.packQuaternion)<dt*18)
   const head=j[2].clone().sub(j[0]).applyQuaternion(anchors.packQuaternion.clone().invert())
   assert.ok(head.y>.675&&Math.abs(head.x)<.01)
   for(let k=0;k<j.length;k++){
    assert.ok(j[k].distanceTo(previous[k])<dt*20,"harness transition "+mode+" joint "+k)
    previous[k].copy(j[k])
   }
   q.copy(anchors.packQuaternion)
   if(jet&&age>.321){
    assert.ok(anchors.leftHand.distanceTo(grip(-1))<.0001)
    assert.ok(anchors.rightHand.distanceTo(grip(1))<.0001)
    for(let i=11;i<17;i++){
     const leg=j[i].clone().sub(j[0]).applyQuaternion(q.clone().invert())
     assert.ok(Math.abs(leg.x)<.184,"leg in exhaust")
    }
   }
   if(jet&&n===6){
    pose(st,0,a)
    assert.deepEqual(j,previous)
   }
  }
 }
 for(let n=0;n<=60;n++){
  const y=1.6*(1-n/60)
  pose({...s,mode:"jetpack",y,agl:y,pitch:.16,speed:1,vy:-1.6},dt,a)
 }
 for(let k=13;k<=14;k++)assert.ok(Math.abs(j[k].y-.094)<.003)
 for(let n=0;n<16;n++){
  const last=j.map(point=>point.clone())
  pose({...base,x:s.x,z:s.z,a:s.a,mode:"land",landing:1.6,progress:n/15,age:n*dt},dt,a)
  for(let i=0;i<j.length;i++)assert.ok(j[i].distanceTo(last[i])<dt*10)
 }
 assert.ok(j[2].y>1.56)
}

// Reproduce the test-lane sedan contact from the visible car dimensions,
// followed by the same ballistic flight, body roll and recovery sequence.
for(const hz of [30,60,120]){
 avatar.hide()
 const dt=1/hz
 const car={x:0,y:0,z:2.13,ux:0,uz:-1,vx:0,vz:-18.15,halfLength:2.222,halfWidth:.91}
 const s={...base,a:Math.PI,vx:0,vz:0,size:1,kg:79}
 pose(s,dt)
 const previous=vehicleState({...car,z:2.94},0)
 const hit=pedestrianHit(previous,vehicleState(car,42),s).event
 assert.ok(hit.down)
 Object.assign(s,{hit,mode:"ragdoll",vy:hit.vy+.208*hit.speed,vz:hit.vz,agl:0})
 let contacts=0
 for(let i=0;i<2.8*hz;i++){
  if(i){
   s.age+=dt;s.vz*=Math.exp(-dt*.242)
   s.z+=s.vz*dt;car.z+=car.vz*dt
   s.vy-=12.7*dt
   s.y=Math.max(0,s.y+s.vy*dt)
  }
  s.support=bonnet(s,car)
  if(s.support){
   const low=s.support.roof+.153-.73*Math.exp(-2.86*s.age)
   if(s.y<low){s.y=low;s.vy=Math.max(s.vy,0)}
  }
  s.agl=s.y;s.speed=Math.abs(s.vz)
  const j=pose(s,dt)
  if(!s.support)continue
  for(const [k,r] of [[0,.128],[1,.124],[2,.123],[13,.061],[14,.061]]){
   const q=j[k],u=car.z-q.z
   if(Math.abs(q.x)>.66||u>1.17||u< -1.61)continue
   const roof=1.006+.464*Math.min(1,(u+1.647)/.795,(1.2-u)/.837)
   assert.ok(q.y>roof+r-.039,"joint "+k+" inside the cabin at "+hz+" Hz")
   contacts++
  }
 }
 assert.ok(contacts>hz)
 for(let i=0;i<=hz;i++)pose({...s,mode:"recover",progress:i/hz,speed:0},dt)
 assert.ok(avatar.anchors.hips.y>.85)
}
for(const a of [avatar,remote]){
 a.hide()
 assert.equal(a.root.visible,false)
 a.dispose();a.dispose()
}
assert.equal(scene.children.length,0)
console.log("Locomotion, water, climbing, KX and aircraft access, cabin clearance, parachute grips, dive, jetpack, impact and recovery OK")

