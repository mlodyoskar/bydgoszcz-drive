import {strict as assert} from 'node:assert'
import {Euler,Group,Quaternion,Vector3} from 'three'
import {createAvatar} from '../people/avatar.js'
import {heliShape} from '../helicopterModel.js'
import {rotorFootprint} from '../helicopterGround.js'
import {kxFootprint} from '../kxDynamics.js'
import {startDive,deploy,fly} from './dive.js'
import {coast,exitPose} from './exit.js'

const empty={level:()=>({top:0}),clear:()=>true}
const vector=()=>new Vector3()
const cameraPoint=vector(),local=vector(),rotor=vector()
const avatar=createAvatar(new Group())
let trials=0
let nearest=Infinity
function exercise(helicopter,winged,v,vy,pitch,bank,lateral,a,immediate,hz){
 const c=Math.cos(a),s=Math.sin(a)
 const vx=v*s+lateral*c,vz=-v*c+lateral*s
 const jet=!helicopter&&!winged
 const roll=helicopter?Math.sign(bank):0,cyclic=helicopter?-Math.sign(pitch):0
 const f={x:279,z:-335,y:640,a,bank,pitch,helicopter,winged,v,vy,vx,vz,
   flight:{gear:0,aoa:jet?.032:0,cyclicX:roll,cyclicZ:cyclic}}
 const attitude=new Quaternion().setFromEuler(new Euler(pitch,-a,-bank,'YXZ'))
 attitude.multiply(new Quaternion().setFromEuler(new Euler(f.flight.aoa,0,0))).invert()
 const disk=new Quaternion().setFromEuler(new Euler(-.071*cyclic,0,-.063*roll)).invert()
 const p=exitPose(f,empty)
 assert.equal(p.a,a)
 assert(Math.abs(p.side)===1)
 if(helicopter)assert(Number.isFinite(p.exitYaw))
 if(helicopter&&Math.abs(lateral)>3)assert.equal(p.side,-Math.sign(lateral))
 startDive(p,f)
 if(immediate)assert(deploy(p))
 const dt=1/hz
 avatar.hide()
 for(let n=0;n<hz*1.14;n++){
  const t=n*dt
  if(n){
   fly(p,{},dt)
   p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz
   const before=[p.x,p.y,p.z,p.vx,p.vy,p.vz]
   assert(coast(f,p,dt,t,empty))
   assert.deepEqual([p.x,p.y,p.z,p.vx,p.vy,p.vz],before,'aircraft must never push its former pilot')
  }
  p.age=t
  const body=avatar.update(p,dt)
  if(body.hips.distanceToSquared(f)>225)break
  function check(point,r){
   local.subVectors(point,f).applyQuaternion(attitude)
   if(helicopter){
    rotor.copy(local).sub(heliShape.hub).applyQuaternion(disk)
    if(Math.hypot(rotor.x,rotor.z)<heliShape.rotorRadius+r){
     nearest=Math.min(nearest,-rotor.y-r)
     assert(rotor.y<-.108-r,'clear of the tilted rotor disk')
    }
    if(local.y> -1.32&&local.z> -1.57&&local.z<1.6)assert(local.x*p.side>1.09+r,'clear of the skids')
   }else if(Math.abs(local.x)<1.72&&local.z> -2.35&&local.z<.64){
    assert(local.y>(winged?3.13:2.56)+r,'clear of the cabin and lifted canopy')
   }
  }
  check(body.pack,.15)
  check(body.hips,.15)
  check(body.leftHand,.054)
  check(body.rightHand,.054)
  check(avatar.joints[2],.132)
  for(const k of [11,12,15,16])check(avatar.joints[k],.073)
  // The initial third-person view must not start inside the rotor.
  if(!n&&helicopter){
   const angle=p.exitYaw
   cameraPoint.set(p.x-4.43*Math.sin(angle),p.y+3.498,p.z+4.43*Math.cos(angle))
   local.subVectors(cameraPoint,f).applyQuaternion(attitude).sub(heliShape.hub).applyQuaternion(disk)
   assert(Math.hypot(local.x,local.z)>heliShape.rotorRadius+.1||Math.abs(local.y)>.198)
  }
 }
 trials++
}
for(const hz of [30,90,144])for(const immediate of [false,true])for(const yaw of [0,1.67,-2.62]){
 for(const [speed,vy,pitch,bank,slide] of [[0,0,0,0,0],[72,-4,-.23,-.27,0],[9,-12.56,-.52,.47,-25],
  [0,9,.45,.51,40],[0,0,-.566,-.566,51],[-19,0,-.34,.42,0]])
  exercise(true,false,speed,vy,pitch,bank,slide,yaw,immediate,hz)
 for(const [speed,pitch,bank] of [[277,.21,1.15],[112,0,0],[181,-.977,0],[59,.53,Math.PI],
  [277,1.4,1.57],[15,0,Math.PI],[120,-.29,-1.15]])
  exercise(false,false,speed*Math.cos(pitch),speed*Math.sin(pitch),pitch,bank,0,yaw,immediate,hz)
 for(const [speed,vy,pitch,bank] of [[0,34,.04,0],[178,-106,-.512,1],[254,152,.61,-1.023]])
  exercise(false,true,speed,vy,pitch,bank,0,yaw,immediate,hz)
}
avatar.dispose()

const h={x:0,y:8,z:0,a:0,helicopter:true}
const wall={...empty,clear:x=>x<0}
assert.equal(exitPose(h,wall).side,-1,'use the other door when a wall blocks the pilot side')
const low={x:0,y:3,z:0,a:0,pitch:.1,bank:Math.PI,v:181}
const jumper=exitPose(low,empty)
assert(jumper.y>0)
assert(!coast(low,jumper,.016,.016,empty),'hide a trapped aircraft on a low inverted exit')
const jet={x:0,y:12,z:0,a:0,vz:-178}
const pose=exitPose(jet,empty)
assert(!coast(jet,pose,.02,.02,{...empty,field:{roof:()=>42}}),'no flight through a building')
assert(!coast(jet,pose,.02,.04,empty),'a retired model cannot flash back')
const heli={x:0,y:1.302,z:0,a:0,helicopter:true,vy:-12}
const pos=exitPose(heli,empty)
for(let n=1;n<9;n++)assert(coast(heli,pos,1/90,n/90,empty)&&heli.y>=1.285,'skids stay above terrain')
// The broad phase at the origin alone misses a swept wing or rotor tip.
for(const [helicopter,winged,shape] of [[true,false,rotorFootprint],[false,true,kxFootprint],[false,false,undefined]]){
 const q={x:0,y:8,z:0,a:.6,pitch:-.2,bank:.32,helicopter,winged,v:51,vx:23,vz:-45}
 const pose=exitPose(q,empty)
 let sampled=false
 const field={
  roof:()=>-Infinity,ground:()=>0,
  hazard(position,orientation,height,shell){
   sampled=true
   assert.equal(position,q)
   assert(orientation.isQuaternion&&height>0)
   assert.equal(shell,shape)
   return helicopter?null:'budynek'
  },
  sweep(){assert(helicopter);return 'latarnia'}
 }
 assert(!coast(q,pose,.016,.016,{...empty,field})&&sampled,'retire at a wing or rotor strike')
}
console.log('Wyskoki · '+trials+' prób BH-03, BA-08 i KX · wirnik, kamera, owiewka i podłoże · min. '+nearest.toFixed(2)+' m pod tarczą')
