import * as T from 'three'
import {structure,axis} from './structure.js'
import {exhaust} from './exhaust.js'

const vector=()=>new T.Vector3()
const clip=v=>Math.max(0,Math.min(1,v||0))
const localDown=new T.Vector3(0,-1,0)
const q=new T.Quaternion(),e=new T.Euler()
export function createJetpack(scene,{remote=false,env=null}={}){
 const root=new T.Group()
 root.name='Brda Aero · JP-02'
 root.visible=false
 scene?.add(root)
 const nozzles=[-1,1].map(side=>({side,origin:vector(),direction:vector(),tip:vector(),axis:vector()}))
 let model,plumes,time=0,disposed=false
 function update(s,dt=0,anchors){
  if(disposed||s?.mode!=='jetpack'){hide();return}
  if(!model){model=structure(root,remote,env);plumes=exhaust(root,remote)}
  root.visible=true
  time+=Math.min(.1,Math.max(0,dt))
  const bank=s.bank||0,pitch=s.pitch||0,t=clip(s.thrust??.48),boost=clip(s.boost)
  if(anchors?.packQuaternion)root.quaternion.copy(anchors.packQuaternion)
  else root.rotation.set(-pitch,-(s.a||0),-bank,'YZX')
  if(anchors?.pack)root.position.copy(anchors.pack)
  else{
   root.position.set(0,.29,.206).applyQuaternion(root.quaternion)
   root.position.x+=s.x;root.position.y+=s.y+.91;root.position.z+=s.z
  }
  for(const nozzle of nozzles){
   const {side}=nozzle
   const tilt=.061*side+bank*.35
   // The two thrust axes yaw in opposite directions and cant slightly
   // outward, keeping the hot cores outside the pilot's boots.
   q.setFromEuler(e.set(-.32*pitch+.144*side*bank,0,tilt))
   nozzle.axis.copy(localDown).applyQuaternion(q)
   nozzle.tip.set(side*axis.x,axis.y,axis.z).addScaledVector(nozzle.axis,axis.length)
   nozzle.direction.copy(nozzle.axis).applyQuaternion(root.quaternion)
   nozzle.origin.copy(nozzle.tip).applyQuaternion(root.quaternion).add(root.position)
   model.bells[side<0?0:1].quaternion.copy(q)
  }
  model.step(time,t,boost)
  plumes.step(nozzles,time,t,boost,s)
 }
 function hide(){root.visible=false;time=0}
 function dispose(){
  if(disposed)return
  hide();disposed=true
  root.removeFromParent()
  const resources=new Set(),shared=model?.release()
  root.traverse(m=>{
   if(!m.isMesh)return
   if(!shared?.has(m.geometry))resources.add(m.geometry)
   resources.add(m.material)
   if(m.material.map)resources.add(m.material.map)
   if(m.isInstancedMesh)m.dispose()
  })
  for(const r of resources)r.dispose()
  root.clear();model=plumes=null
 }
 return {root,nozzles,update,hide,dispose}
}
