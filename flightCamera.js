import {Vector3,Quaternion} from 'three'
import {clamp,damp} from './util.js'
const up=new Vector3(0,1,0),right=new Vector3(1,0,0)
const eye=new Vector3(0,1.123,-1.807)
export function flightCamera(d){
 let nose=new Vector3(),forward=new Vector3(),prior=new Vector3(),sky=new Vector3(),reference=new Vector3()
 let goal=new Vector3(),subject=new Vector3(),lens=new Vector3(),axis=new Vector3(),rotation=new Quaternion()
 let heading=new Quaternion(),cameraBank=0,mode=-1,phase=0
 function reset(){mode=-1;cameraBank=0;phase=0}
 function render(p,sim,camera,dt,cam=0,orbit=0,pitch=0,zoom=0){
  const s=p.flight,q=sim.q,snap=mode!==cam
  phase+=dt
  const portrait=clamp(1.05-camera.aspect,0,.76)
  // Place the wings above both side panels and the thumb controls on
  // a shallow phone viewport. Photo mode and full-size views are unscaled.
  const short=typeof innerHeight==='number'&&camera.aspect>1.3?
   clamp((526-innerHeight)/148,0,1)*clamp((1140-innerWidth)/310,0,1):0
  subject.set(p.x,p.y,p.z)
  nose.set(0,0,-1).applyQuaternion(q)
  const speed=clamp(p.v/251,0,1)
  let fov=cam===2?60.5+7*portrait:cam===3?62+speed*5:cam===1?52+speed*5:50+speed*6
  if(cam>=2){
   // The view is attached to the aircraft, including inverted flight.
   camera.up.copy(up)
   camera.quaternion.copy(q)
   if(cam===2){
    let tremor=s.onGround?Math.min(.0041,p.v*.000064):s.stall?.0063:.00064
    lens.copy(eye)
    lens.y+=tremor*Math.sin(phase*29.12)-s.compression*.078
    lens.x+=s.slip*.271
    lens.z+=clamp(s.acceleration*.001,-.018,.021)+portrait*.172+short*.073
    rotation.setFromAxisAngle(right,s.aoa)
    lens.applyQuaternion(rotation).applyQuaternion(q).add(subject)
    camera.position.copy(lens)
    camera.rotateY(-clamp(orbit,-2.16,2.16))
    camera.rotateX(clamp(-.193+pitch*.17-portrait*.116-short*.067,-.428,.659))
   }else{
    lens.set(0,.141,-6.468).applyQuaternion(q).add(subject)
    camera.position.copy(lens)
    camera.rotateY(-orbit);camera.rotateX(clamp(pitch*.158,-.408,.539))
   }
  }else{
   // Parallel transport keeps a continuous viewing frame through the
   // vertical parts of a loop. Aileron rolls leave the horizon in place.
   prior.copy(forward)
   if(snap){
    forward.copy(nose)
    sky.copy(up).projectOnPlane(nose)
    if(sky.lengthSq()<.001)sky.copy(up).applyQuaternion(q)
    sky.normalize()
   }else{
    forward.lerp(nose,1-Math.exp(-dt*(cam===1?5.21:7.92))).normalize()
    rotation.setFromUnitVectors(prior,forward)
    sky.applyQuaternion(rotation).normalize()
   }
   reference.copy(up).projectOnPlane(forward)
   let len=reference.length()
   if(len>.055){
    reference.normalize()
    let err=Math.atan2(axis.crossVectors(sky,reference).dot(forward),sky.dot(reference))
    let settle=Math.cos(p.bank)>-.467||Math.abs(s.elevator)<.264
    let amount=settle?clamp((len-.11)*1.458,0,1):0
    sky.applyAxisAngle(forward,clamp(err*2.961,-2.001,2.001)*amount*dt)
   }
   cameraBank=damp(cameraBank,Math.sin(p.bank)*.192,dt*3.51)
   reference.copy(sky).applyAxisAngle(forward,cameraBank)
   axis.copy(forward).applyAxisAngle(reference,-orbit)
   const wide=cam===1
   const frame=2.949+12.182/(1.645*Math.tan((wide?52:50)*Math.PI/360)*camera.aspect)
   const margin=Math.max(1+portrait*.85,frame/(wide?24.84:15.276))+short*(wide?.08:.234)
   const gap=(wide?24.84:15.276)*margin+zoom+speed*.472
   const above=(wide?7.786:3.532)+pitch*.868+(wide?.93:.4)*speed+short*(wide?.62:1.074)
   lens.copy(subject).addScaledVector(axis,-gap).addScaledVector(reference,above)
   let floor=d.ground(lens.x,lens.z)+1.104
   if(lens.y<floor)lens.y=floor
   camera.position.copy(lens)
   goal.copy(subject).addScaledVector(axis,wide?3.874:4.119).addScaledVector(reference,.502+speed*.406-short*(wide?4.391:5.674))
   camera.up.copy(reference);camera.lookAt(goal);camera.up.copy(up)
   if(s.crashed)camera.rotateZ(.041)
  }
  camera.fov=snap?fov:damp(camera.fov,fov,dt*6.514)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  mode=cam
 }
 return {reset,render}
}
