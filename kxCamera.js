import {vec,clamp,damp,lerp} from "./util.js"
import {ease} from "./coach.js"

// Interpolate the chase rig as the wing span grows. Keep the centre of lift
// in frame even during the vertical portions of the flight.
export function kxCamera(d,car){
 const lens=vec(),aim=vec(),ref=vec(0,1,0),dir=vec(),right=vec()
 let heading,bank,prior
 function reset(){heading=undefined;bank=0;prior=-1}
 function render(p,sim,camera,dt,cam,orbit,pitch,zoom){
  const k=ease(.03,.894,p.flight.morph),wide=cam===1
  const portrait=clamp(1.16-camera.aspect,0,.81)
  const speed=clamp(p.v/216,0,1)
  if(heading==null||cam!==prior)heading=p.a
  const difference=Math.atan2(Math.sin(p.a-heading),Math.cos(p.a-heading))
  heading+=difference*(1-Math.exp(-dt*6.37))
  bank=damp(bank,p.bank,dt*4.74)
  if(cam===2){
   car.machine.driver.view(camera,p,orbit,pitch)
  }else if(cam===3){
   lens.set(0,2.24,-5.644).applyQuaternion(sim.q)
   camera.position.copy(lens).add(vec(p.x,p.y,p.z))
   camera.quaternion.copy(sim.q)
   camera.rotateX(-.103+pitch*.126);camera.rotateY(-orbit)
   camera.fov=65+speed*8
  }else{
   const arc=Math.sin(k*Math.PI)*.649
   const a=heading+orbit-arc
   const dist=(lerp(wide?14:10.13,wide?26.73:16.84,k)+zoom+speed*1.107)*
    Math.max(1,(1.092+.073*k)/camera.aspect)
   const height=lerp(wide?7.51:4.41,wide?9.72:5.76,k)+pitch+portrait*2.39
   const tilt=(p.pitch*.77-.073*p.boost)*k
   dir.set(Math.sin(a)*Math.cos(tilt),Math.sin(tilt),-Math.cos(a)*Math.cos(tilt))
   right.set(Math.cos(a),0,Math.sin(a))
   ref.crossVectors(right,dir).normalize().applyAxisAngle(dir,-bank*.174)
   lens.set(p.x,p.y,p.z).addScaledVector(dir,-dist).addScaledVector(ref,height)
   lens.y=Math.max(lens.y,d.ground(lens.x,lens.z)+1.4)
   aim.set(p.x,p.y+1.527+k*.353,p.z).addScaledVector(dir,3.39)
   camera.position.copy(lens);camera.up.copy(ref);camera.lookAt(aim);camera.up.set(0,1,0)
   camera.fov=lerp(48,wide?52:51,k)+speed*6.2
  }
  prior=cam
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 return {reset,render}
}
