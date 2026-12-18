import {crashLimit} from "./net/hulls.js"
import {kxCamera} from './kxCamera.js'
import {kxDynamics} from './kxDynamics.js'
import {Group} from 'three'
import {flightModel} from './flightDynamics.js'
import {makeJet} from './jet.js'
import {flightCamera} from './flightCamera.js'
import {helicopterModel} from './helicopterDynamics.js'
import {helicopterCamera} from './helicopterCamera.js'
import {createHelicopter} from './helicopterModel.js'
import {rotorEffects} from './rotorEffects.js'
export {runway} from './flightField.js'

// Each aircraft keeps their own controls, camera and meshes. The common
// parent can be hidden for the environment and photo passes in a single step.
export function createFlight({scene,d,player,car,env,toast,impact}){
 const root=new Group(),hangar=[new Group(),new Group(),new Group()]
 root.name='Brda · hangar';root.visible=false
 root.add(...hangar);scene?.add(root)
 const jets=flightModel(d,player,{toast,impact}),rotor=helicopterModel(d,player,{toast,impact})
 const jetCamera=flightCamera(d),heliCamera=helicopterCamera(d)
 const hybrid=kxDynamics(d,player,{toast,impact}),hybridView=kxCamera(d,car)
 let jet,heli,fx,sim=jets,view=jetCamera,rotary=false,winged=false
 function morph(dt,time,cam,external,parked){
   const unit=car?.machine
   if(!unit)return
   unit.root.position.set(player.x,player.y+.007,player.z)
   unit.root.quaternion.copy(sim.q);unit.root.visible=external||cam!==3
   unit.airStep(player,dt,time,cam===2&&!external,parked)
 }
 function helicopter(dt,time,cam,external){
  heli.root.position.set(player.x,player.y-.046*player.flight.compression,player.z)
  heli.root.quaternion.copy(sim.q)
  heli.step(player,dt,time,cam,external)
  fx.step(player,sim,dt,time,cam,external)
 }
 const api={
  root,
  get active(){return !!player.flying},
  get state(){return player.flight},
  get model(){return winged?car?.machine:rotary?heli:jet},
  get attitude(){return sim.q},
  get simulation(){return sim},
  start(options={}){
   if(player.flying)api.stop()
   winged=!!options.winged
   rotary=!winged&&!!options.heli
   hangar[0].visible=!rotary&&!winged;hangar[1].visible=rotary;hangar[2].visible=winged
   if(scene){
    if(rotary&&!heli){heli=createHelicopter(hangar[1],env,d);fx=rotorEffects(hangar[1],d)}
    if(winged)hangar[2].add(car.machine.root)
    if(!winged&&!rotary&&!jet)jet=makeJet(hangar[0],env,d)
   }
   sim=winged?hybrid:rotary?rotor:jets;view=winged?hybridView:rotary?heliCamera:jetCamera
   player.helicopter=rotary;player.winged=winged
   sim.start(options)
   root.visible=true
   view.reset()
   if(winged)morph(0,0,0,true,false)
   else if(rotary){
    if(heli){fx.reset();helicopter(0,0,0,true)}
   }else{
    jet?.reset()
    jet?.step(player,sim,0,0,false)
   }
   return player.flight
  },
  stop(){
   root.visible=false
   sim.stop()
   if(winged&&car?.machine){
     const machine=car.machine
     machine.driver.mode(false)
     machine.root.position.set(0,0,0)
     machine.root.quaternion.identity();machine.root.visible=true
     car.root.add(machine.root)
     machine.step(player,0);machine.nitro(player,0,true)
   }
   winged=false
   view.reset()
   if(fx)fx.reset()
  },
  // A parked aircraft retains its original simulation so boarding it does
  // not restart a flight at an airport or reset its instruments.
  unoccupied(q,dt,time){
   if(q.winged){
    const machine=car.machine
    machine.root.position.set(q.x,q.y+.007,q.z)
    machine.root.quaternion.copy(sim.q);machine.root.visible=true
    machine.airStep(q,dt,time,false,true)
   }else if(q.helicopter){
    heli.root.position.set(q.x,q.y-.046*q.flight.compression,q.z)
    heli.root.quaternion.copy(sim.q)
    heli.step(q,dt,time,0,true)
    fx.reset()
   }else{
    jet.aircraft.visible=true
    jet.step(q,sim,dt,time,false)
   }
  },
  onlineHit(h){
   if(!player.flying||player.flight.crashed)return
   const rotorHit=h.part==="rotor"
   const threshold=crashLimit(h.kindId,h.part)
   const hard=h.closing>=threshold
   if(h.parked){
    player.damage=Math.min(.94,player.damage+h.speed*.008)
    if(h.speed>1.3)impact(h)
    return
   }
   player.damage=Math.min(1,player.damage+Math.max(0,h.speed-.8)/(threshold*1.63))
   if(hard||player.damage>=1){
    sim.collision((rotorHit?"wirnik · ":"")+h.name,h)
    return
   }
   player.vx+=h.nx*h.impulse;player.vy+=h.ny*h.impulse;player.vz+=h.nz*h.impulse
   if(h.speed>2){player.injecting=false;player.boost=0}
   sim.deflect(h)
   if(h.speed>1.3)impact(h)
  },
  key:code=>sim.key(code),
  step:(dt,keys,pad)=>sim.step(dt,keys,pad),
  render(dt,time,camera,{cam=0,orbit=0,pitch=0,photo=false,parked=false,zoom=0}={}){
   if(!player.flying)return
   const external=photo||parked
   if(winged)morph(dt,time,cam,external,parked)
   else if(rotary){
    if(heli)helicopter(dt,time,cam,external)
   }else if(jet){
    jet.aircraft.visible=external||cam!==3
    jet.step(player,sim,dt,time,cam===2&&!external)
   }
   if(!external)view.render(player,sim,camera,dt,cam,orbit,pitch,zoom)
  }
 }
 return api
}
