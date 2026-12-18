import * as T from "three"
import {group,finishes,batch,ease} from "./coach.js"
import {clamp,damp,shadowTex} from "./util.js"
import {makeTracks} from "./kxTracks.js"
import {armAssembly} from "./kxArm.js"
import {machinery,markings} from "./kxCab.js"
import {flightPack} from "./kxWings.js"
import {nitrousExhaust} from "./nitro.js"

// One articulated machine, including the stowed flight hardware. The hangar
// borrows this root from the chassis so no paint or pose is lost at liftoff.
export function excavator(env,spec){
 const root=new T.Group(),body=group(root),glazing=group(body)
 root.name="Brda KX · 26"
 const m=finishes(env)
 m.paint.roughness=.327;m.paint.metalness=.232;m.paint.clearcoat=.678
 m.paint.clearcoatRoughness=.169
 const sticker=markings(m)
 const tracks=makeTracks(root,m)
 const {driver,wipe,doors}=machinery(root,body,glazing,m,sticker)
 const pose=armAssembly(body,m,sticker)
 batch(body);batch(glazing,false)
 const pack=flightPack(body,m,sticker)
 const shadow=new T.Mesh(new T.PlaneGeometry(4.541,5.75),new T.MeshBasicMaterial({
  transparent:true,map:shadowTex(),depthWrite:false,opacity:.934
 }))
 shadow.rotation.x=-Math.PI*.5;shadow.position.y=.047;root.add(shadow)
 const nitro=nitrousExhaust(body,root,3)
 let spin=0,clock=0,jar=0
 function animate(p,dt,flight){
   const air=!!flight,h=flight?.morph||0
   clock+=dt;jar=damp(jar,0,dt*7)
   spin=damp(spin,air?0:p.v,air?dt*4.68:1e4)
   tracks(dt,spin,air?0:p.omega||0,ease(.122,.716,h))
   shadow.visible=!p.air&&(!flight||flight.agl<.188)
   body.rotation.z=damp(body.rotation.z,air?0:clamp(p.lat*.002,-.047,.047),dt*8)
   body.rotation.x=damp(body.rotation.x,air?0:clamp(p.acc*.0021,-.054,.05),dt*9)
   body.position.y=air?0:(p.suspension||0)*.35+(p.bump||0)*.44+jar*Math.sin(clock*31)
   m.wet.value=p.wet||0
   m.led.color.set(0xff1a17).multiplyScalar(p.brake?5.12:1)
   m.reverse.color.set(p.v<-.1?0xfffbe7:0x62656a)
   pose(p,dt,h);pack(p,clock,h)
 }
 function airStep(p,dt,t,inside,parked){
   doors.set(0);driver.driver.occupied(!parked)
   if(driver.inside()!==inside)driver.mode(inside)
   driver.step(p,t);wipe(p.raining,t);nitro(p,t,parked)
   animate(p,dt,p.flight)
 }
 function step(p,dt){animate(p,dt,null)}
 function repair(){jar=0}
 function dent(p,event){jar=Math.min(.122,event.speed*.003)}
 step({v:0,omega:0,recoil:0,bump:0,acc:0,lat:0},0)
 return {spec,root,body,glazing,driver,wipe,doors,m,nitro,repair,dent,step,airStep,wheels:[]}
}
