import {strict as assert} from 'node:assert'
import {Group,Quaternion,Vector3} from 'three'
import {startJet,flyJet,createJetpack,jetCeiling} from './index.js'
import {createAvatar} from '../people/avatar.js'

function begin(y=80,other={}){
 const s={x:0,y,z:0,a:0,vx:0,vy:0,vz:0,age:0,agl:y,grounded:y===0,...other}
 assert.equal(startJet(s),s)
 assert.equal(s.mode,'jetpack')
 assert(!s.grounded&&!s.wet)
 return s
}
function simulate(hz){
 const h=1/hz
 function go(s,time,input={}){
  for(let n=0;n<Math.round(time*hz);n++){
   const {x,y,z,age}=s
   flyJet(s,input,h,s.y)
   assert(s.x===x&&s.y===y&&s.z===z&&s.age===age,'position and timer belong to the controller')
   s.x+=h*s.vx;s.z+=h*s.vz;s.y+=h*s.vy;s.age+=h
   assert(Number.isFinite(s.x+s.y+s.z+s.a+s.speed+s.pitch+s.bank))
   assert(s.thrust>=0&&s.thrust<=1&&s.boost>=0&&s.boost<=1)
   assert(Math.abs(s.pitch)<=.461&&Math.abs(s.bank)<=.621)
   if(s.y<=0&&s.vy<0)break
  }
  return s
 }
 const lift=go(begin(0),3)
 assert(lift.y>1.4&&lift.y<1.81&&Math.abs(lift.vy)<.005)
 const water=begin(-1.28,{wet:true,agl:0})
 water.jetLift+=1.28
 go(water,3)
 assert(water.y>1.43&&water.y<1.85)
 const forward=go(begin(),4,{up:1})
 assert(Math.abs(forward.speed-17)<.02&&forward.z<0&&forward.pitch>0)
 go(forward,3,{up:1,boost:true})
 assert(Math.abs(forward.speed-35)<.03&&forward.boost>.97)
 go(forward,4)
 assert(forward.speed===0&&forward.vy===0)
 const reverse=go(begin(),3,{down:1})
 assert(reverse.z>15&&reverse.vz>7.95&&reverse.pitch<0)
 const right=go(begin(),.7,{turn:1,up:1})
 const left=go(begin(),.7,{turn:-1,up:1})
 assert(right.bank>0&&right.a>0&&right.x>0&&left.x<0)
 assert(Math.abs(right.x+left.x)<1e-5)
 const climb=go(begin(),3,{ascend:1,boost:true})
 assert(climb.vy>13.96)
 go(climb,3)
 assert(!climb.vy)
 const high=go(begin(jetCeiling-33),10,{ascend:1,boost:1})
 assert(high.y>jetCeiling-.02&&high.y<=jetCeiling+.01)
 const descent=go(begin(20),9,{descend:1,boost:1,up:1})
 assert(descent.y<=0&&descent.vy<-.95&&descent.vy> -1.32&&descent.speed<8)
 const dive=go(begin(140,{vy:-85}),2)
 assert(Math.abs(dive.vy)<.36&&dive.y>70&&dive.y<75,'emergency braking requires finite height')
 const late=go(begin(30,{vy:-85}),1)
 assert(late.y<=0&&late.vy< -48,'late ignition must not mask a collision')
 const chute=begin(230,{mode:'chute',open:1,bank:-.32,vx:11.2,vy:-3.37})
 assert.equal(chute.vy,-3.37)
 assert.equal(chute.vx,11.2)
 go(chute,.19)
 assert(chute.open>0&&chute.open<1)
 go(chute,.43)
 assert.equal(chute.open,0)
 const frozen={...chute}
 for(const h of [0,-1,NaN,Infinity])flyJet(chute,{up:1},h)
 assert.deepEqual(chute,frozen)
 chute.mode='freefall'
 flyJet(chute,{ascend:1},.2)
 assert.deepEqual(chute,{...frozen,mode:'freefall'})
}
const rates=[18,30,60,90,120,144,240]
for(const hz of rates)simulate(hz)

const rotor={helicopter:true,x:0,y:100,z:0,pitch:.16,bank:-.2,vy:0}
const jumper={x:2.16,y:99,z:0,a:0,agl:80,vy:-.8,rotorWait:.2}
startJet(jumper,rotor)
assert(jumper.rotorWait>.4)
flyJet(jumper,{},.1)
assert(jumper.rotorWait>.3)
rotor.x=21
flyJet(jumper,{},.1)
assert.equal(jumper.rotorWait,0,'clear immediately beyond the rotor envelope')
rotor.x=0
startJet(jumper,rotor)
assert(jumper.rotorWait>.4)
startJet(jumper,null)
assert.equal(jumper.rotorWait,0,'a retired aircraft cannot delay another pull')
Object.assign(jumper,{grounded:true,agl:0,rotorWait:.25})
startJet(jumper,rotor)
assert.equal(jumper.rotorWait,0,'no stale interlock after landing')

function fit(){
 const scene=new Group(),jet=createJetpack(scene),avatar=createAvatar(scene)
 const s=begin(72,{x:312,z:57,a:1.55})
 const offset=new Vector3()
 let nearest=Infinity
 for(const bank of [-.62,-.3,0,.24,.62])for(const pitch of [-.46,-.2,0,.39,.46])
 for(const boost of [0,1])for(const vy of [-8,0,13]){
  Object.assign(s,{pitch,bank,boost,vy,speed:Math.abs(pitch)*71,thrust:boost?.95:.48})
  const anchors=avatar.update(s,.031)
  jet.update(s,.031,anchors)
  for(const nozzle of jet.nozzles){
   const hand=nozzle.side>0?anchors.rightHand:anchors.leftHand
   offset.set(nozzle.side*.355,-.07,-.536).applyQuaternion(anchors.packQuaternion).add(anchors.pack)
   assert(offset.distanceTo(hand)<.01,'both hands rest on the controls')
   for(let i=11;i<=16;i++){
    offset.subVectors(avatar.joints[i],nozzle.origin)
    const length=offset.dot(nozzle.direction)
    if(length<0||length>1.3)continue
    nearest=Math.min(nearest,offset.addScaledVector(nozzle.direction,-length).length())
   }
  }
 }
 assert(nearest>.158&&nearest<.36,'knees and ankles clear the exhaust')
 avatar.dispose()
 jet.dispose()
}
fit()

function verify(remote){
 const scene=new Group(),jet=createJetpack(scene,{remote})
 assert(!jet.root.visible&&jet.root.children.length===0)
 const s=begin(50)
 const anchors={pack:new Vector3(1500,35,200),packQuaternion:new Quaternion()}
 jet.update(s,.03,anchors)
 assert(jet.root.visible)
 assert.deepEqual(jet.root.position.toArray(),anchors.pack.toArray())
 const meshes=jet.root.children.filter(c=>c.isMesh)
 assert(meshes.length<=7)
 const resources=new Set()
 let tris=0
 for(const m of meshes){
  const geom=m.geometry
  resources.add(geom);resources.add(m.material)
  for(const a of Object.values(geom.attributes))assert(a.array.every(Number.isFinite))
  for(const i of geom.index.array)assert(i<geom.attributes.position.count)
  tris+=geom.index.count/3*(m.isInstancedMesh?m.count:1)
 }
 assert(tris<(remote?5100:17000))
 for(const nozzle of jet.nozzles){
  const p=nozzle.origin.clone().sub(anchors.pack)
  assert(Math.abs(p.x*nozzle.side-.306)<.002)
  assert(Math.abs(p.y+.31)<.002&&Math.abs(p.z-.091)<.002)
  assert(nozzle.direction.y<-.99&&nozzle.direction.x*nozzle.side>0)
 }
 const exhaust=meshes.find(m=>m.material.isShaderMaterial)
 assert(exhaust.visible)
 anchors.packQuaternion.setFromAxisAngle(new Vector3(1,0,0),Math.PI)
 jet.update(s,.02,anchors)
 assert(!exhaust.visible,'no inverted flame during a dive-to-hover transition')
 anchors.packQuaternion.identity()
 s.pitch=.453;s.bank=-.61;s.boost=1;s.thrust=.91
 jet.update(s,.02,anchors)
 assert(exhaust.visible)
 for(const nozzle of jet.nozzles)assert(Math.abs(nozzle.direction.length()-1)<1e-6)
 const original=jet.root.children.slice()
 jet.update({...s,mode:'chute'},.01,anchors)
 assert(!jet.root.visible)
 jet.update(s,0)
 assert(jet.root.visible&&jet.root.children.every((m,i)=>m===original[i]))
 for(const item of resources)item.addEventListener('dispose',()=>resources.delete(item))
 jet.dispose();jet.dispose()
 assert(!resources.size&&!scene.children.length)
 jet.update(s,.02,anchors)
 assert(!jet.root.visible)
 return tris
}
function fleet(){
 const scene=new Group(),a=createJetpack(scene,{remote:true}),b=createJetpack(scene,{remote:true})
 a.update(begin(),.02)
 b.update({...begin(),thrust:1,boost:1},.02)
 const common=a.root.children.map(m=>m.geometry).filter(g=>b.root.children.some(m=>m.geometry===g))
 assert.equal(common.length,4)
 const gauge=jet=>jet.root.children.find(m=>m.material.isMeshBasicMaterial).geometry.attributes.color
 assert.notEqual(gauge(a).getX(24*5),gauge(b).getX(24*5),'independent gauges')
 let released=0
 for(const g of common)g.addEventListener('dispose',()=>released++)
 a.dispose()
 assert.equal(released,0)
 b.update(begin(),.02)
 b.dispose()
 assert.equal(released,4,'shared geometry is released after the last pilot')
}
fleet()
const local=verify(false),remote=verify(true)
console.log('JP-02 · '+rates.length+' częstotliwości · zawis, pułap, dopalacz, hamowanie po nurkowaniu, zejście i uchwyty · '+local+' / '+remote+' trójkątów')
