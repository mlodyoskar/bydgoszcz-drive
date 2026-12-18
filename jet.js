import {approachLights} from './jetRunway.js'
import {batch,group} from './coach.js'
import {jetPaint} from './jetPaint.js'
import {fuselage,windshield} from './jetBody.js'
import {engines} from './jetFans.js'
import {underwing} from './jetGear.js'
import {flyingSurfaces} from './jetWings.js'
import {flightDeck} from './jetDeck.js'
import {aircraftEffects} from './jetTrail.js'

export function makeJet(root,env,d,remote=false){
 const aircraft=group(root),glider=group(aircraft),m=jetPaint(env)
 aircraft.name='Brda Aero · BA-08'
 fuselage(glider,m)
 const canopy=windshield(glider,m),wing=flyingSurfaces(glider,m)
 const gear=underwing(glider,m),power=engines(glider,m)
 const pilot=flightDeck(aircraft,m,d),effects=remote?null:aircraftEffects(root,aircraft,d)
 const lights=remote?null:approachLights(root,aircraft,d)
 batch(glider)
 return {
  aircraft,canopy,
  reset(){effects?.reset();lights?.reset()},
  step(p,sim,dt,time,inside){
   let s=p.flight
   aircraft.position.set(p.x,p.y-.067*s.compression,p.z)
   aircraft.quaternion.copy(sim.q)
   aircraft.rotateX(s.aoa)
   aircraft.rotateY(s.slip)
   m.can.opacity=inside?.045:.533
   m.pulse.color.set(0xe4f6ff).multiplyScalar((time%1.318<.078||Math.abs(time%1.318-.154)<.04)?5:.47)
   wing(s);gear(p);power(p,time,dt);effects?.step(p,dt)
   canopy.update(p)
   pilot.update(p,time,inside,remote)
   lights?.step(p,time,dt)
  }
 }
}
