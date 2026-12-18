import {excavator} from "./excavator.js"
import {models} from "./models.js"
import {trailBody,trailWheels} from "./trail.js"
import {rsBody} from "./rs.js"
import {nitrousExhaust} from "./nitro.js"
import {cockpit} from "./cockpit.js"
import {wipers} from "./windshield.js"
import {steeringAngle} from "./suspension.js"
import {undercarriage} from "./wheels.js"
import * as T from "three"
import {TAU,lerp,clamp,vec,canvas,shadowTex} from "./util.js"
import {group,tools,finishes,colorways} from "./coach.js"
import {hinges} from "./doors.js"
import {skin,frontAndRear} from "./coupe.js"
// Keep a single scene root for mirrors, shadows, photo mode and the reflection
// probe. Inactive cars are detached. Build and batch each mesh only on first use.
export function makeCar(env){
 const root=new T.Group(),cars=[]
 let current
 const api={root,change,get machine(){return cars[3]},repair(){for(let c of cars)if(c){c.repair();c.damage=0}}}
 function change(id,p){
   if(current?.spec.id===id)return
   if(current){
     current.damage=p?.damage||0
     current.driver.mode(false)
     current.doors?.set(0)
     root.remove(current.root)
   }
   const next=cars[id]??=assemble(env,models[id])
   current=next
   const {root:unit,repair,...active}=next
   root.add(unit)
   Object.assign(api,active)
   if(p){
     p.damage=next.damage||0
     p.vehicle=id
     let ratio=next.spec.max/Math.max(.001,Math.hypot(p.vx||0,p.vz||0))
     if(ratio<1){p.vx*=ratio;p.vz*=ratio;p.v*=ratio;p.spin*=ratio}
     if(p.contactY)next.step(p,0)
   }
 }
 change(0)
 return api
}
export function assemble(env,spec){
 if(spec.id===3)return {doors:null,...excavator(env,spec)}
 let root=new T.Group(),body=group(root),glazing=group(body)
 const m=finishes(env),builder=hinges(body,m,spec)
 const {rubber,red,led,stop:brake,paint,alloy,silver,trim,black,white}=m
 const {box,mesh:forge}=tools(body)
 function mesh(g,m,x=0,y=0,z=0,p=body){return forge(m,g,x,y,z,p)}
 if(spec.id===1)trailBody(body,glazing,m,builder)
 else if(spec.id===2)rsBody(body,glazing,m,builder)
 else {skin(body,glazing,m,builder);frontAndRear(body,m)}
 body.position.y=spec.ride
 const wipe=wipers(body,m)
 const driver=cockpit(root,body,glazing,m,spec)
  const wheels=spec.id===1?trailWheels(root,m):undercarriage(root,m,spec.id===2)
  let shadow = new T.Mesh(
    new T.PlaneGeometry(3.55, 7.36),
    new T.MeshBasicMaterial({
      map: shadowTex(),
      transparent: true,
      opacity: 0.99,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.044;
  root.add(shadow);
  const doors=builder.finish(glazing,driver.cabin)
  const panels=[...body.children,...glazing.children].filter(q=>q.isMesh)
  const nitro=nitrousExhaust(body,root,spec.id)
  let deformed=false;
  function repairPanels(){
    if(!deformed)return;
    for(const obj of panels){
      if(!obj.rest)continue;
      let a=obj.geometry.attributes
      a.position.array.set(obj.rest);a.normal.array.set(obj.restN)
      for(const attr of [a.position,a.normal]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(0,attr.array.length)
        attr.needsUpdate=true
      }
    }
    deformed=false
  }
  function dentPanels(p,event){
    let ux=Math.sin(p.a),uz=-Math.cos(p.a);
    let cx=-event.dx*uz+event.dz*ux,cz=-event.dx*ux-event.dz*uz
    let nx=-event.nx*uz+event.nz*ux,nz=-event.nx*ux-event.nz*uz
    let depth=clamp((event.speed-3)*.016,0,.38),spread=.56+depth*2.7
    let broad=event.kind==="budynek"||event.kind==="bariera"||event.kind==="auto"
    for(let obj of panels){
      let a=obj.geometry.attributes.position
      if(!obj.rest){obj.rest=a.array.slice();obj.restN=obj.geometry.attributes.normal.array.slice()}
      for(let i=0;i<a.count;i++){
        let x=obj.rest[3*i],z=obj.rest[3*i+2],y=obj.rest[3*i+1]
        let normal=(x-cx)*nx+(z-cz)*nz,tangent=(x-cx)*nz-(z-cz)*nx
        let r=(normal*normal*2.2+(y-.59)**2*2.85+tangent*tangent*(broad?.66:1.75))/(spread*spread)
        if(r>=1||y>1.18)continue
        let f=(1-r)**2*depth*(1-clamp((y-.85)*3,0,1))
        let ripple=Math.sin(x*15+z*13+2*Math.sin(y*18))
        let X=a.getX(i)+nx*f*(1+.085*ripple), Z=a.getZ(i)+nz*f*(1+.085*ripple)
        let Y=a.getY(i)+f*(.14+.131*ripple)
        a.setXYZ(i,clamp(X,x-.32,x+.32),clamp(Y,y-.095,y+.104),clamp(Z,z-.44,z+.44))
      }
      a.clearUpdateRanges()
      a.addUpdateRange(0,a.array.length)
      a.needsUpdate=true
    }
    deformed=true
  }
  function repair(){if(deformed)doors.atRest(repairPanels)}
  function dent(p,event){if(event.speed>=3.65)doors.atRest(dentPanels,p,event)}
  function step(p,dt) {
    shadow.visible=!p.air
    const ride=p.ridePose?.id===spec.id?p.ridePose:null
    for(let w of wheels){
      const rear=w.z>0
      const angular=p.omega||0
      const angle=rear?0:steeringAngle(p.steer,w.s)
      const spin=(rear?p.spin:p.v)-angular*w.wheel.position.x
      if(!rear||!p.hand||p.throttle)w.rot.rotation.x-=spin*dt/(spec.radius*Math.max(.84,Math.cos(angle)))
      if(!rear)w.wheel.rotation.y=-angle
      let i=(w.s>0?1:0)+(rear?2:0)
      let y=p.contactY[i]-p.y+Math.tan(p.pitch)*w.z-Math.tan(p.bank)*w.s*.805
      const travel=ride?ride.travel[i]:clamp(y,spec.id===1?-.166:-.093,spec.id===1?.147:.109)+(p.bump||0)*.69
      w.wheel.position.y=spec.radius+.001+travel
    }
    body.rotation.z=ride?ride.roll:lerp(body.rotation.z,clamp(p.lat*.00425,-.061,.061),Math.min(1,dt*11))
    body.rotation.x=ride?ride.pitch:lerp(body.rotation.x,clamp(p.acc*.0027,-.053,.052)+p.bump*.14,Math.min(1,dt*9))
    body.position.y=spec.ride+(p.suspension||0)+(ride?ride.heave:p.bump*.49)+Math.sin(p.recoil*46)*p.recoil*.09
    m.wet.value=p.wet||0
    led.color.set(0xff1124).multiplyScalar(p.brake?5.35:1.55)
    m.stop.color.set(0xff1523).multiplyScalar(p.brake?3.1:.105)
    m.white.color.set(0xe4f6ff).multiplyScalar(2.07)
    m.reverse.color.set(p.v<-.21?0xe5faff:0x6a6771).multiplyScalar(p.v<-.21?2.16:.42)
  }
  return {spec,root,body,nitro,wipe,driver,glazing,repair,step,dent,m,wheels,doors}
}
