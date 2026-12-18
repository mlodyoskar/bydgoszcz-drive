import {helicopterDoors} from './aircraftAccess.js'
import {batch} from './helicopterModelParts.js'
import {Vector3,Group} from 'three'
import {group} from './coach.js'
import {heliFinishes} from './helicopterModelPaint.js'
import {pressureHull,cowling,undercarriage} from './helicopterModelSkin.js'
import {empennage} from './helicopterModelTail.js'
import {rotors} from './helicopterModelRotor.js'
import {cabin} from './helicopterModelCabin.js'
import {beacons} from './helicopterModelLights.js'

const V=(...q)=>new Vector3(...q)
const skidY=-1.285,skids=[]
for(let s of [-1,1])for(let z of [-1.403,-.746,.666,1.394])skids.push(V(s*1.028,skidY,z))
// All hard points are metres in the same frame used by the simulation.
// The rotor disk, skid wear strips and the pilot's lens share this datum.
export const heliShape={
 eye:V(.438,.455,-.845),hub:V(0,1.926,0),tail:V(0,.48,5.88),
 rotorRadius:5.22,skidY,skids,
 tips:[V(0,-.315,-2.51),V(0,-.879,-.393),V(0,1.589,6.127),V(0,.45,6.72),
  V(0,-.355,6.081),V(-1.054,.116,-.289),V(1.054,.116,-.289),V(-1.24,.583,4.267),V(1.24,.583,4.267)]
}
export function createHelicopter(scene,env,d){
 const root=new Group()
 root.name='Brda Heli · BH-03'
 root.rotation.order='YXZ'
 scene?.add(root)
 const body=group(root),hull=group(body),m=heliFinishes(env)
 const panels=pressureHull(hull,m)
 cowling(hull,m)
 const skids=undercarriage(hull,m)
 empennage(hull,m)
 const drive=rotors(body,m,heliShape,hull),deck=cabin(body,m,d),pulse=beacons(body,m,hull)
 const doors=helicopterDoors(hull,panels,batch)
 return {
  root,body,...heliShape,
  step(p,dt,time,cam=0,photo=false){
   const f=p.flight||{},inside=cam===2&&!photo
   body.visible=!!photo||cam!==3
   m.clear.opacity=inside?.046:.478
   m.tint.opacity=inside?.162:.581
   doors(p)
   drive(p,dt,time)
   deck(p,dt,time,inside,photo)
   pulse(p,time)
   skids(f)
  }
 }
}
