import * as T from "three"
import {buildBody} from "./model.js"
import {boosterHardware,openBooms} from "./hyper.js"
import {builder,paint,rig} from "./frame.js"
import {vortices} from "./vortices.js"
import {actuators} from "./vector.js"
import {flames} from "./flames.js"
import {stream} from "./stream.js"

const shapeCache=new Map()
function loadShape(remote){
 let cache=shapeCache.get(remote)
 if(!cache){
  cache={geometry:buildBody(remote),users:0}
  shapeCache.set(remote,cache)
 }
 cache.users++
 return cache.geometry
}
function freeShape(remote){
 const cache=shapeCache.get(remote)
 if(cache&&--cache.users===0){
  cache.geometry.dispose()
  cache.hardware?.dispose()
  shapeCache.delete(remote)
 }
}
const vec=()=>new T.Vector3(),clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>(x=clamp(x),x*x*(3-2*x))
export function createSuit(scene,{remote=false,env=null}={}){
 const root=new T.Group()
 root.name="Brda Aero · Sokół"
 root.visible=false
 scene?.add(root)
 const assembly={value:0},hinge=new T.Vector3(0,.096,.029),joint=vec()
 const mesh=new T.SkinnedMesh(loadShape(remote),paint(env,remote,assembly))
 mesh.name="Sokół · ratownictwo lotnicze"
 mesh.frustumCulled=true
 mesh.boundingSphere=new T.Sphere(vec(),2.4)
 mesh.castShadow=mesh.receiveShadow=true
 root.add(mesh)
 const bones={},points={}
 for(const [name,parent,x,y,z] of rig){
  const bone=bones[name]=new T.Bone()
  bone.name=name
  bone.position.set(x,y,z)
  if(parent)bone.position.sub(points[parent])
  points[name]=new T.Vector3(x,y,z)
  ;(bones[parent]||mesh).add(bone)
 }
 const skeleton=new T.Skeleton(Object.values(bones))
 mesh.bind(skeleton)
 const nozzles=[-1,1].map(side=>({side,origin:vec(),direction:vec(),axis:vec(),tip:vec()}))
 const motors=actuators(bones),fire=flames(root,[...motors.ports,...motors.pods],remote)
 // Engines only appear at stage III. Share skinning and surface finish,
 // and leave the first two stages at their original triangle budgets.
 let hardware=null
 function deploy(hyper,bank){
  if(hyper<=.01){
   if(hardware)hardware.visible=false
   return
  }
  if(!hardware){
   const cache=shapeCache.get(remote)
   cache.hardware??=boosterHardware(builder(remote))
   hardware=new T.SkinnedMesh(cache.hardware,mesh.material)
   hardware.name="Sokół · teleskopowe gondole"
   hardware.boundingSphere=mesh.boundingSphere
   hardware.castShadow=hardware.receiveShadow=true
   hardware.bind(skeleton,mesh.bindMatrix)
   root.add(hardware)
  }
  openBooms(bones,hyper,bank)
  hardware.visible=true
 }
 const vapor=stream(root,remote),wake=vortices(root,remote)
 const inv=new T.Matrix4(),local=new T.Matrix4()
 let time=0,disposed=false
 function update(s,dt=0){
  if(disposed||s?.mode!=="jetpack"||!s.suit){hide();return}
  root.visible=true
  time+=Math.max(0,Math.min(.1,dt))
  const pitch=s.pitch||0,bank=s.bank||0,thrust=s.thrust??.4,boost=s.boost||0
  const power=clamp(s.overdrive||0),hyper=Math.min(power,clamp(s.hyper||0))
  const gliding=ease((pitch-.26)/1.12)
  const stage=s.age??time
  assembly.value=stage
  const lock=1-ease((stage-.05)/.524)
  const idle=Math.sin(time*3.2)*.012*(1-gliding)
  const span=ease(((s.speed||0)-3)/26)*(1-lock)
  root.position.set(s.x,s.y+.939,s.z)
  root.rotation.y=-(s.a||0)
  const {pelvis,chest,helmet,visor,cover}=bones
  pelvis.position.set(0,.018*Math.sin(time*2.7)*(1-gliding),0)
  pelvis.rotation.set(-pitch,bank*gliding,-bank*(1-gliding),"ZXY")
  chest.rotation.x=.207*gliding+idle
  helmet.position.y=.407+.018*lock
  helmet.rotation.set(.061+1.031*gliding-.24*lock,-bank*.095,-bank*.167)
  const shield=1-ease((stage-.184)/.29),plate=1-ease((stage-.08)/.25)
  visor.rotation.x=shield*.739
  visor.position.copy(hinge).sub(joint.copy(hinge).applyQuaternion(visor.quaternion))
  cover.position.set(0,-.038*plate,-.069*plate)
  cover.rotation.x=-.19*plate
  motors.extend(power,gliding,bank,dt)
  deploy(hyper,bank)
  for(const n of nozzles){
   const h=n.side,osc=Math.sin(time*2.29+h*1.6)*(1-gliding)
   const arm=bones["arm"+h]
   arm.position.x=h*(.232+.021*lock)
   const cap=1-ease((stage-.096-.027*h)/.282)
   bones["shoulder"+h].position.set(h*.045*cap,.083*cap,-.021*cap)
   bones["shoulder"+h].rotation.z=-h*.45*cap
   arm.rotation.set(-.159-.12*gliding-.25*lock+bank*h*.099+osc*.064-.093*power,h*.143,
    h*(.214+.075*lock-.09*gliding+.031*osc+.075*boost+.18*power)+bank*.066)
   bones["elbow"+h].rotation.set(.398-.241*gliding+.107*lock,h*.115,h*.065)
   bones["hand"+h].rotation.set(-.129+.054*power,h*(.18+.16*boost-.136*power),-h*(.102+.205*power))
   bones["thigh"+h].rotation.set(.16-.215*gliding+h*.123*(1-gliding)+osc*.052,
    h*.018,h*(.061-.035*gliding+.031*power)+bank*.067)
   bones["knee"+h].rotation.x=-.21+.199*gliding-.15*(1-h)*(1-gliding)+h*.017*osc
   bones["boot"+h].rotation.x=-.066-(1.153+.23*power)*gliding
   bones["foil"+h].rotation.set(.052+.083*bank*h-.104*power,-h*.102*power,-h*(1-span)*.902)
   bones["wing"+h].rotation.set(.089+bank*h*.281+power*.047,-h*(.25+.22*(1-span)+.193*power),
      -h*((1-span)*1.79+.307*power)+.134*bank)
   bones["jet"+h].rotation.set(-.083-.162*gliding-.03*boost,0,h*.039+.205*bank*(1-gliding))
  }
  root.updateMatrixWorld(true)
  inv.copy(root.matrixWorld).invert()
  for(const n of nozzles){
   local.multiplyMatrices(inv,bones["jet"+n.side].matrixWorld)
   n.tip.set(0,-.209,0).applyMatrix4(local)
   n.axis.set(0,-1,0).transformDirection(local)
   n.origin.copy(n.tip).applyMatrix4(root.matrixWorld)
   n.direction.copy(n.axis).transformDirection(root.matrixWorld)
  }
  motors.resolve(inv)
  if(hyper>.01)motors.resolve(inv,motors.pods)
  fire.update(time,power,stage,hyper)
  vapor.update(nozzles,time,thrust,boost*(1-.83*power),stage)
  wake.update(bones,inv,s,dt,span,hyper)
 }
 function hide(){root.visible=false;time=0;vapor.reset();wake.reset();fire.reset();if(hardware)hardware.visible=false}
 function dispose(){
  if(disposed)return
  hide();disposed=true
  root.removeFromParent()
  vapor.dispose();wake.dispose();fire.dispose()
  mesh.material.dispose()
  skeleton.dispose()
  freeShape(remote)
  root.clear()
 }
 return {root,nozzles,ports:motors.ports,pods:motors.pods,update,hide,dispose}
}
