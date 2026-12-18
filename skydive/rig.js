import * as T from 'three'
import {clamp} from '../util.js'
import {makePack} from './gear.js'
import {makeWing,smooth} from './wing.js'
import {makeLines} from './lines.js'

const vec=()=>new T.Vector3()

/**
 * Follow the body after the avatar has sampled its pose. The optional
 * anchors are in world space. A remote who joined mid-glide can render
 * directly at the received opening fraction with no local animation replay.
 */
export function createCanopy(scene,{remote=false}={}){
 const root=new T.Group()
 root.name='Brda Aero · spadochron'
 root.visible=false
 scene?.add(root)
 const local={shoulders:[vec(),vec()],hands:[vec(),vec()],pack:vec()}
 const inv=new T.Quaternion()
 let wing,lines,pack,t=0,open=0,bank=0,flare=0,speed=0,land=0
 function equip(){
  if(pack)return
  pack=makePack(remote)
  wing=makeWing(remote)
  lines=makeLines(wing,remote)
  root.add(pack,wing.mesh,lines.mesh)
 }
 function pose(s,anchors){
  root.position.set(s.x,s.y,s.z)
  root.rotation.y=-s.a
  inv.copy(root.quaternion).invert()
  const relative=(dst,q)=>dst.copy(q).sub(root.position).applyQuaternion(inv)
  const hanging=smooth(.2,.765,open)
  if(anchors?.pack)relative(local.pack,anchors.pack)
  else local.pack.set(bank*.12,1.175+.077*(1-hanging),.214*hanging-.241*(1-hanging))
  pack.position.copy(local.pack)
  if(anchors?.packQuaternion)pack.quaternion.copy(inv).multiply(anchors.packQuaternion)
  else pack.rotation.set(-1.398*(1-hanging),0,-bank*.63)
  pack.scale.z=1-.36*smooth(.104,.44,open)
  for(let i=0;i<2;i++){
   const h=i?anchors?.rightHand:anchors?.leftHand
   const j=i?anchors?.rightShoulder:anchors?.leftShoulder
   const sign=i?1:-1
   if(h)relative(local.hands[i],h)
   else local.hands[i].set(sign*.38,1.83-.34*Math.max(flare,sign*bank/.6),-.125)
   if(j)relative(local.shoulders[i],j)
   else local.shoulders[i].set(sign*.192,1.385,.037)
  }
 }
 function update(s,dt=0,anchors){
  const jumping=s.mode==='freefall'||s.mode==='chute'
  if(!jumping&&!root.visible)return
  if(jumping){
   equip()
   land=0
   open=clamp(s.open??(s.mode==='chute'?1:0),0,1)
   bank=clamp(s.bank||0,-.8,.8)
   speed=s.speed??Math.hypot(s.vx||0,s.vz||0)
   flare=clamp(s.flare||0,0,1)
   pose(s,anchors)
   root.visible=pack.visible=true
  }else{
   // Leave the released rig at touchdown and let the canopy lose pressure.
   // Walking away does not drag the wing along behind the player.
   if(!land){
    const water=s.mode==='swim'||s.mode==='wade'
    const level=water?(s.waterY??s.y+(s.depth??1.4)):s.y
    // On the last airborne frame the feet can still be a metre above
    // the surface, especially with a low frame rate or a very late pull.
    if(Number.isFinite(level)&&Math.abs(level-root.position.y)<3.5)root.position.y=level
   }
   land+=dt/1.065
   if(land>=.984||open<.47||Math.abs(s.x-root.position.x)+Math.abs(s.z-root.position.z)>21){
    hide()
    return
   }
   pack.visible=false
  }
  t+=dt
  wing.mesh.visible=open>.136
  if(open>0){
   wing.update(open,bank,flare,speed,t,local.pack,land)
   lines.update(local,open,t,land,bank,s.mode==='freefall')
  }else lines.mesh.visible=false
 }
 function hide(){root.visible=false;t=open=land=0}
 function dispose(){
  hide()
  root.removeFromParent()
  for(const item of root.children){
   item.geometry.dispose()
   item.material.dispose()
  }
  root.clear()
  wing=lines=pack=null
 }
 return {root,update,hide,dispose}
}
