import * as T from "three"
import {clamp,damp} from "../util.js"
import {actor} from "./behavior.js"
import {fall,recover,advanceBody,skeleton,stand} from "./body.js"
import {walkHeight} from "./routes.js"
import {breakFall,limitFall} from "./avatarBalance.js"
import {outfit,avatarSkin,ambient} from "./render.js"
import {animate,stepSpan,blendPose} from "./avatarMotion.js"
import {harness} from "./avatarStraps.js"
import {playerStyle} from "./avatarStyle.js"

const {Vector3,Matrix4}=T
const V=()=>new Vector3()
const flat={drawY:()=>0,ground:()=>0}
const right=V(),up=V(),back=V(),offset=V(),scale=V(),center=V()
const matrix=new Matrix4()
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t))
const fallen=mode=>mode==="ragdoll"||mode==="recover"
function transitionTime(p,mode,state){
 if(p.mode==="land"&&p.landingStride||mode==="land"&&p.mode==="jump"&&state.speed>.35)return 0
 if(mode==="land")return .078
 if(mode==="jetpack")return p.mode==="freefall"||p.mode==="chute"?.317:.194
 if(p.mode==="jetpack"&&(mode==="freefall"||mode==="chute"))return .276
 if(mode==="jump")return .189
 if(mode==="chute")return state.dive>0?0:.032
 if(mode==="swim"||p.mode==="swim")return .285
 if(mode==="exit"||mode==="enter")return .101
 return .153
}
function clothes(seed){
 const fabric=outfit(seed)
 // No shopping bag or leisure pack on the player's harness.
 fabric[52]=0
 if(seed===115){
  const dye=(slot,hex)=>new T.Color(hex).toArray(fabric,slot*4)
  dye(0,0xe3b394);dye(1,0x3e2d25);dye(2,0xb35434);dye(3,0x33465b)
  dye(4,0xe6e1d4);dye(5,0x354151);dye(10,0x7d463a)
  fabric[43]=1;fabric[11]=fabric[111]=16;dye(27,0x294961)
 }
 return fabric
}
function torsoFrame(j,dest){
 up.subVectors(j[1],j[0]).normalize()
 right.subVectors(j[4],j[3]).normalize()
 back.crossVectors(right,up).normalize()
 right.crossVectors(up,back)
 return dest.setFromRotationMatrix(matrix.makeBasis(right,up,back))
}

// A head-down diver can ignite the pack at nearly 180 degrees from
// upright. Rotate the harness as one piece and only then blend the
// limbs, so the neck, shoulders and hips all turn around the same axis.
const turned=skeleton(),finish=new T.Quaternion(),turn=new T.Quaternion()
const mid=new T.Quaternion(),rotation=new T.Quaternion(),angles=new T.Euler()
function turnJoints(to,source,start){
 rotation.copy(start).invert().premultiply(turn)
 to[0].copy(source[0])
 for(let i=1;i<17;i++)to[i].subVectors(source[i],source[0]).applyQuaternion(rotation).add(source[0])
}
function packPose(p,from,start,t){
 torsoFrame(p.joints,finish)
 if(from[1].y<from[0].y-.13){
  // Use the normal prone posture as an intermediate orientation. This
  // removes the half-turn ambiguity even when banking on the way out.
  mid.setFromEuler(angles.set(-1.493,-p.a,0,"YZX"))
  turn.copy(start).slerp(mid,t)
  turn.slerp(mid.slerp(finish,t),t)
 }else turn.copy(start).slerp(finish,t)
 turnJoints(turned,from,start)
 turnJoints(p.joints,p.joints,finish)
 blendPose(p,turned,t,offset)
}
function attachments(p,a){
 const j=p.joints
 a.hips.copy(j[0])
 torsoFrame(j,a.packQuaternion)
 a.pack.copy(j[0]).addScaledVector(up,.29).addScaledVector(back,.206)
 a.leftShoulder.copy(j[3]);a.rightShoulder.copy(j[4])
 a.leftHand.subVectors(j[7],j[5]).setLength(.053).add(j[7])
 a.rightHand.subVectors(j[8],j[6]).setLength(.053).add(j[8])
 if(p.plant){
  scale.set(.053*Math.sin(p.a),-.056,-.053*Math.cos(p.a))
  a.leftHand.lerp(offset.copy(j[7]).add(scale),p.plant)
  a.rightHand.lerp(offset.copy(j[8]).add(scale),p.plant)
 }
}
function contact(shadow,root,p,state,remote){
 const deck=p.mode==="wade"||p.mode==="swim"||p.mode==="freefall"||p.mode==="chute"||p.mode==="climb"
 shadow.visible=!deck&&(state.agl??0)<1.9
 if(!shadow.visible)return
 shadow.count=0
 const j=p.joints
 function shade(point,y,yaw,width,length){
  matrix.makeRotationY(-yaw).scale(scale.set(width,.025,length))
  matrix.setPosition(point.x-root.position.x,y-root.position.y,point.z-root.position.z)
  shadow.setMatrixAt(shadow.count++,matrix)
 }
 if(p.down){
  const length=Math.hypot(j[0].x-j[2].x,j[0].z-j[2].z)
  center.copy(j[0]).lerp(j[2],.43)
  shade(center,p.y+.016,Math.atan2(j[2].x-j[0].x,j[0].z-j[2].z),.93,.89+1.6*length)
 }else{
  const k=1-clamp((state.agl||0)*.62,0,.92)
  shade(j[0],p.y+.019-(state.agl||0),p.a,1.08*k,.82*k)
  if(!remote)for(let i=0;i<2;i++){
   const ankle=j[13+i]
   const y=p.sole?.(ankle.x,ankle.z,p.deck)??p.y
   const touch=clamp((.236-ankle.y+y)/.138,0,1)
   if(touch<.065||Math.abs(y-p.y)>.25)continue
   center.copy(ankle).lerp(j[15+i],.29)
   shade(center,y+.009,p.a,.235*touch,.446*touch)
  }
 }
 shadow.instanceMatrix.needsUpdate=true
}
function tumble(p,state,dt,d,start){
 const flight=clamp(state.agl||0,0,2000)
 p.y=state.y-flight
 if(start||!p.down){
  const hit=state.hit||state
  p.down=null
  fall(p,{vx:hit.vx||0,vy:hit.vy||0,vz:hit.vz||0,spin:hit.spin||0,pitch:hit.pitch??.49})
  breakFall(p)
 }
 if(p.mode==="recover"){
  recover(p)
  if(state.progress!=null){p.down.up=clamp(state.progress,.0001,1);dt=0}
 }
 advanceBody(p,dt,d,()=>false)
 // Horizontal motion and the ballistic arc come from the authoritative
 // driver. Keep the angular impulse and joint contacts of the NPC solver.
 const center=p.joints[0]
 let dy=0
 if(flight>.01&&p.down&&!p.down.up){
  const desired=state.y+.193+.73*Math.exp(-2.86*p.down.age)
  dy=desired-center.y
  for(let i=0;i<17;i++)dy=Math.max(dy,p.down.floor[i]-p.joints[i].y)
 }
 offset.set(state.x-center.x,dy,state.z-center.z)
 for(const j of p.joints)j.add(offset)
 p.x=state.x;p.z=state.z
 if(p.down&&!p.down.up&&(dt>0||start))limitFall(p,state.support)
 p.item=0;p.freeFeet=false;p.headPitch=0;p.plant=0
}

// State is read-only. Angles use the same yaw as the vehicle, distances
// are in metres, phase and progress are fractions of a complete cycle.
export function createAvatar(scene,opts={}){
 const {d=flat,remote=false}=opts
 const seed=opts.appearance??115
 const p=actor(0,seed,{size:1,build:1,wait:0,a:0,x:0,y:0,z:0,phase:0,turn:0,mode:"idle"})
 p.outfit=clothes(seed)
 const anchors={leftHand:V(),rightHand:V(),leftShoulder:V(),rightShoulder:V(),
  hips:V(),pack:V(),packQuaternion:new T.Quaternion()}
 const root=new T.Group()
 root.name=remote?"Pieszo online":"Postać gracza"
 root.visible=false
 scene.add(root)
 const skin=avatarSkin(root,remote?1:0,!remote&&seed===115?playerStyle:null)
 Object.defineProperties(anchors,{body:{value:skin.mesh},joints:{value:p.joints}})
 const shadow=ambient(root,remote?1:3)
 let straps=null,active=false,disposed=false,blend=0,duration=0,wet=0
 const from=skeleton(),base=V(),start=new T.Quaternion()
 let sink=0,drop=0,head=0,velocity=0,packChange=false
 const sample=(x,z,deck)=>walkHeight(d,x,z,deck)+p.shoeOffset
 stand(p)
 function update(state,dt=0){
  if(disposed||!state)return
  dt=clamp(dt,0,.095)
  const mode=state.mode||"idle"
  const x=state.x,y=state.y,z=state.z,a=state.a||0
  const far=active&&Math.hypot(x-p.x,z-p.z)>Math.max(3,dt*110)
  const reset=!active||far
  const changed=mode!==p.mode||reset
  // A paused view or a second camera can revisit a collision after the
  // vehicle has already separated the joints. Never solve it twice.
  if(!dt&&!changed&&mode==="ragdoll"&&(state.age==null||state.age===p.age)&&
   x===root.position.x&&y===root.position.y&&z===root.position.z&&a===p.a)return anchors
  if(changed){
   sink=0
   if(!reset&&!fallen(mode)&&!fallen(p.mode)){
    base.copy(root.position)
    for(let i=0;i<17;i++)from[i].copy(p.joints[i])
    duration=transitionTime(p,mode,state)
    packChange=mode==="jetpack"||p.mode==="jetpack"
    if(packChange)start.copy(anchors.packQuaternion)
    head=p.headPitch
    // The controller switches from a point at the soles to a submerged
    // reference 1.4 m below the surface in one tick. Carry momentum
    // through the splash, arrest the fall, then roll into breaststroke.
    if((mode==="swim"||mode==="wade")&&
      (p.mode==="jump"||p.mode==="chute"||p.mode==="freefall"||p.mode==="jetpack")){
     const speed=clamp(state.impact||-velocity,2,18)
     const force=ease((speed-3)/11),swim=mode==="swim"
     const depth=swim?.617+.665*force:state.depth??.55
     drop=Math.max(0,swim?from[0].y-(state.waterY??y+1.4)+depth:base.y-y)
     duration=swim?.398+.237*force:.19+.15*depth
     sink=clamp(2*drop/speed,.102,duration*.87)
    }
    blend=0
   }else duration=0
   if(reset||!fallen(mode))p.down=null
   if(reset){p.gait=null;p.phase=0;p.look=0;p.turn=0}
   if(mode==="jump"){
    const l=p.joints[11],r=p.joints[12]
    p.lead=(l.x-r.x)*Math.sin(a)-(l.z-r.z)*Math.cos(a)>0?-1:1
   }
   else if(!p.lead)p.lead=1
   if(mode==="land"){
    p.jetLanding=!reset&&p.mode==="jetpack"
    p.flared=p.jetLanding||!reset&&p.mode==="chute"
    p.landingStride=(state.speed??Math.hypot(state.vx||0,state.vz||0))>.35
    if(p.landingStride)p.phase=p.lead<0?0:.5
   }
   p.mode=mode;p.age=0
  }
  active=true;root.visible=true
  root.position.set(x,y,z)
  p.turn=reset?0:dt?damp(p.turn,clamp(angle(a-p.a)/dt,-4,4),dt*8.6):p.turn
  p.x=x;p.y=y;p.z=z;p.a=a
  velocity=state.vy||0
  p.waterBlend=mode!=="jump"?0:reset?Number(!!state.overWater):
   clamp(p.waterBlend+dt*(state.overWater?4.7:-7.1),0,1)
  p.deck=state.bridge||state.deck||null
  p.car=mode==="enter"||mode==="exit"?state.parked??opts.parked?.():null
  const footwork=!remote&&d.kerb&&d.drawY&&mode!=="wade"&&mode!=="jump"&&!state.roof
  p.sole=footwork?sample:null
  // A runway or ramp can be raised above the surveyed street surface.
  // Transfer only the relative slope beneath the shoe, keeping the player
  // on the layer selected by their controller.
  p.shoeOffset=footwork&&!p.deck?y-(state.agl||0)-walkHeight(d,x,z,null):0
  p.life+=dt;p.age=state.age??(p.age+dt)
  p.speed=Math.abs((mode==="swim"?state.swimSpeed:null)??state.speed??Math.hypot(state.vx||0,state.vz||0))
  p.vx=state.vx??Math.sin(a)*p.speed;p.vz=state.vz??-Math.cos(a)*p.speed
  p.brace=mode==="jump"?.16:mode==="land"?.51*(1-(state.progress||0)):0
  const glance=mode==="idle"?.224*Math.sin(.63*p.life)*Math.sin(.36*p.life):0
  p.turnHead=clamp((state.look??0)+.105*p.turn+.095*Math.sin(p.life*1.89)+glance,-.78,.78)
  p.look=damp(p.look,p.turnHead,dt*9.5)
  const rate=mode==="swim"?.56+.17*Math.min(p.speed,3.8):
   mode==="walk"||mode==="wade"||mode==="run"||mode==="land"&&p.landingStride?p.speed/stepSpan(p.speed):0
  p.phase=((state.phase??(mode==="swim"?state.stroke:null)??p.phase+dt*rate)%1+1)%1
  if(fallen(mode))tumble(p,state,dt,d,changed&&mode==="ragdoll")
  else{
   animate(p,state)
   if(duration>blend){
    blend+=dt
    offset.subVectors(root.position,base)
    const delay=sink*.338
    const weight=ease((blend-delay)/(duration-delay))
    if(sink){
     const u=Math.min(1,blend/sink)
     offset.y=-drop*u*(2-u)
    }
    if(sink||packChange)p.headPitch=head+(p.headPitch-head)*weight
    if(packChange){
     packPose(p,from,start,weight)
     if(mode==="jetpack"&&weight<.81)p.item=0
    }else blendPose(p,from,weight,offset)
   }
  }
  const dampness=mode==="wade"?clamp(.19+.57*(state.depth??.65),.23,.9):mode==="swim"?1:Number(state.wet||0)
  wet=Math.max(dampness,wet-dt*.069)
  skin.update(p,clamp(wet,0,1))
  attachments(p,anchors)
  const flying=mode==="freefall"||mode==="chute"||mode==="jetpack"
  if(flying)straps??=harness(root)
  straps?.update(anchors,flying)
  contact(shadow,root,p,state,remote)
  return anchors
 }
 function hide(){active=root.visible=false}
 function dispose(){
  if(disposed)return
  hide();disposed=true;root.removeFromParent()
  skin.dispose();straps?.dispose()
  shadow.geometry.dispose();shadow.material.map.dispose();shadow.material.dispose();shadow.dispose()
 }
 return {root,update,hide,dispose,anchors,joints:p.joints}
}

