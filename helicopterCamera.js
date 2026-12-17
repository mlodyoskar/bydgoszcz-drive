import {Vector3} from "three"
import {clamp,damp} from "./util.js"
// Damped heading in exterior views. Keep the horizon stable while orbiting.
// The belly camera looks down the vertical projection of the rotor hub.
export function helicopterCamera(d){
 const up=new Vector3(0,1,0),eye=new Vector3(.438,.455,-.845),target=new Vector3()
 const subject=new Vector3()
 let mode=-1,time=0,heading=0,tilt=0,bank=0
 function reset(){mode=-1;time=bank=tilt=0}
 function render(p,sim,camera,dt,cam=0,orbit=0,pitch=0,zoom=0){
  const snap=cam!==mode,f=p.flight,attitude=sim.q
  const portrait=clamp(1.09-camera.aspect,0,.81),mobile=typeof innerHeight==="number"&&innerHeight<=530
  const vel=clamp(p.v/74,0,1)
  let fov=cam===2?62+portrait*7:cam===3?64:cam===1?52+4*vel:48+.71*vel
  time+=dt
  subject.set(p.x,p.y,p.z)
  if(snap){heading=p.a;tilt=pitch;bank=0}
  const angle=Math.atan2(Math.sin(p.a-heading),Math.cos(p.a-heading))
  heading+=angle*(1-Math.exp(-dt*7.33))
  bank=damp(bank,p.bank,dt*4.77)
  tilt=damp(tilt,pitch,dt*7.7)
  const rpm=p.rotor
  let shimmer=.0016*rpm*(1+Math.abs(f.collective-.54)*.6)
  camera.up.copy(up)
  if(cam===2){
    camera.position.copy(eye)
    camera.position.z+=.14*portrait+.014*vel
    camera.position.y+=shimmer*Math.cos(time*34)*.91
    camera.position.applyQuaternion(attitude).add(subject)
    camera.quaternion.copy(attitude)
    camera.rotateY(.12-clamp(orbit,-2.16,2.27))
    camera.rotateX(clamp(-.17+tilt*.23-portrait*.093,-.695,.768))
    camera.rotateZ(shimmer*Math.sin(time*33.6)*.71)
  }else if(cam===3){
    camera.position.copy(subject)
    camera.position.y-=.53
    camera.rotation.set(-Math.PI*.5+clamp(tilt*.326,-.426,1.52),-p.a-orbit,0,"YXZ")
    fov=clamp(65+zoom*7.4,49,92)
  }else{
    const wide=cam===1
    let a=heading+orbit
    const scale=Math.max(1,(wide?.746:.978)/camera.aspect)
    let gap=(wide?24.56:14.234)*scale+zoom+.921*vel
    let above=(wide?10.968:4.047)+tilt*1.911+(mobile?.586:.037)
    let y=Math.max(1.46,above+gap*clamp((f.clearance-5)*.032,0,1)*(wide?.287:.124))
    let lead=wide?2.54:2.72
    const ux=Math.sin(a),uz=-Math.cos(a)
    // Lift above nearby rooflines. The sweep is performed only at low
    // altitude and uses the same survey planes as the landing solver.
    if(f.agl<145){
      for(let t=.31;t<=1.047;t+=.097){
       const x=p.x-ux*gap*t,z=p.z-uz*gap*t
       let dh=sim.field.floor(x,z,true,p.y)+.428-p.y
       if(dh>y*t)y=Math.min(1.92*gap,dh/t)
      }
    }
    const vertical=.44-shimmer*Math.sin(time*23.4)
    camera.position.set(p.x-ux*gap,p.y+y,p.z-uz*gap)
    target.copy(subject)
    target.y+=vertical+vel*.49-(mobile?1.12:0)
    target.x+=ux*lead;target.z+=uz*lead
    camera.lookAt(target)
    camera.rotateZ((f.crashed?.061:0)-bank*.074)
  }
  camera.fov=snap?fov:damp(camera.fov,fov,dt*6.831)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  mode=cam
 }
 return {reset,render}
}
