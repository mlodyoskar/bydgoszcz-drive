import {Group} from 'three'
import {flightModel} from './flightDynamics.js'
import {makeJet} from './jet.js'
import {flightCamera} from './flightCamera.js'
import {helicopterModel} from './helicopterDynamics.js'
import {helicopterCamera} from './helicopterCamera.js'
import {createHelicopter} from './helicopterModel.js'
import {rotorEffects} from './rotorEffects.js'
export {runway} from './flightField.js'

// Both aircraft keep their own controls, camera and meshes. The common
// parent can be hidden for the environment and photo passes in a single step.
export function createFlight({scene,d,player,env,toast,impact}){
 const root=new Group(),hangar=[new Group(),new Group()]
 root.name='Brda · hangar';root.visible=false
 root.add(...hangar);scene?.add(root)
 const jets=flightModel(d,player,{toast,impact}),rotor=helicopterModel(d,player,{toast,impact})
 const jetCamera=flightCamera(d),heliCamera=helicopterCamera(d)
 let jet,heli,fx,sim=jets,view=jetCamera,rotary=false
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
  get model(){return rotary?heli:jet},
  get attitude(){return sim.q},
  get simulation(){return sim},
  start(options={}){
   if(player.flying)api.stop()
   rotary=!!options.heli
   hangar[0].visible=!rotary;hangar[1].visible=rotary
   if(scene){
    if(rotary&&!heli){heli=createHelicopter(hangar[1],env,d);fx=rotorEffects(hangar[1],d)}
    if(!rotary&&!jet)jet=makeJet(hangar[0],env,d)
   }
   sim=rotary?rotor:jets;view=rotary?heliCamera:jetCamera
   player.helicopter=rotary
   sim.start(options)
   root.visible=true
   view.reset()
   if(rotary){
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
   view.reset()
   if(fx)fx.reset()
  },
  key:code=>sim.key(code),
  step:(dt,keys)=>sim.step(dt,keys),
  render(dt,time,camera,{cam=0,orbit=0,pitch=0,photo=false,parked=false,zoom=0}={}){
   if(!player.flying)return
   const external=photo||parked
   if(rotary){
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
