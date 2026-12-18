import assert from 'node:assert/strict'
import {Group,Quaternion,Raycaster,Vector3} from 'three'
import {makeJet} from './jet.js'
import {createHelicopter} from './helicopterModel.js'

// Only the instruments and stencils need a 2D context. Intersections run
// on the final batched aircraft meshes with the same transforms as the game.
const noop=()=>{},gradient=()=>({addColorStop:noop})
function surface(){
 const c={createLinearGradient:gradient,createRadialGradient:gradient}
 for(const name of ['arc','arcTo','beginPath','closePath','clip','drawImage','ellipse','fill','fillRect','fillText','lineTo',
  'moveTo','restore','rotate','roundRect','save','scale','stroke','strokeText','strokeRect','setLineDash','transform','translate','rect','clearRect'])c[name]=noop
 return {getContext:()=>c}
}
globalThis.document={createElement:tag=>{
 assert.equal(tag,'canvas')
 return surface()
}}
const scene=new Group(),jet=makeJet(scene,null,{},true),heli=createHelicopter(scene,null,{})
const local=makeJet(new Group(),null,{drawY:()=>-1.434})
const hull=heli.body.children[0]
const {glass,bones}=jet.canopy
const q=new Quaternion()
const p={x:0,y:0,z:0,a:0,bank:0,pitch:0,v:0,steer:0,rotor:.56,boost:0,vx:0,vy:0,vz:0,side:1,door:0,vacant:false,
 flight:{agl:0,climb:0,g:1,heading:0,altitude:0,ias:0,toRunway:0,crossTrack:0,compression:0,aoa:0,slip:0,flaps:1,rudder:0,roll:0,elevator:0,power:0,thrust:0,
  brake:0,gear:1,spin:0,light:false,collective:0,cyclicX:0,cyclicZ:0,pedal:0,onGround:true}}
function update(door,side=1,vacant=true,ground=true){
 Object.assign(p,{door,side,vacant})
 p.flight.onGround=ground
 heli.step(p,1/60,.1)
 jet.step(p,{q},1/60,.1,false)
 for(const name of ['BA-08 · pilot','BH-03 · pilot'])
  assert.equal(scene.getObjectByName(name).visible,!vacant)
 assert.equal(scene.getObjectByName('BA-08 · stopień').visible,ground&&door>.03)
 scene.updateMatrixWorld(true)
}
function hit(mesh,origin,direction){
 const ray=new Raycaster(new Vector3(...origin),new Vector3(...direction))
 return ray.intersectObjects(mesh.children.filter(o=>o.isMesh),false)[0]?.point
}
const horizontal=(side,y,z)=>side*(hit(hull,[side*3,y,z],[-side,0,0])?.x??-side*4)
const vertical=z=>hit(glass,[0,4,z],[0,-1,0])?.y??-4
const all=[hull,glass,bones].flatMap(o=>o.children.filter(m=>m.isMesh))
const attributes=all.flatMap(m=>[m.geometry.attributes.position,m.geometry.attributes.normal])
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
const initial=attributes.map(a=>a.array.slice())
function restored(){
 for(const [i,a] of attributes.entries()){
  assert(bytes(a.array).equals(bytes(initial[i])),'closing retains all vertices and normals')
  assert(a.updateRanges.length<=2,'no queued duplicate uploads')
 }
}
for(const inside of [true,false]){
 heli.step(p,1/60,.1,inside?2:0)
 local.step(p,{q},1/60,.1,inside)
 assert.equal(heli.root.getObjectByName('BH-03 · pilot').visible,!inside)
 assert.equal(local.aircraft.getObjectByName('BA-08 · pilot').visible,!inside)
}
update(0,1,false)
const front=vertical(-2.542),back=vertical(-.536)
assert(front>1&&back>1&&vertical(-1.68)>1.4)
for(const side of [-1,1]){
 const heights=[-.476,-.317,.125,.432,.72],places=[-.425,-.662,-.847]
 for(const z of places)for(const y of heights)assert(horizontal(side,y,z)>.667,'closed shell')
 const rear=horizontal(side,.2,.365)
 update(1,side)
 assert.equal(horizontal(side,.2,.365),rear)
 for(const z of places)for(const y of heights){
  assert(horizontal(side,y,z)<0,'empty opening')
  assert(horizontal(-side,y,z)>.667,'opposite shell intact')
 }
 assert.equal(vertical(-2.542),front)
 assert.equal(vertical(-.536),back)
 for(const z of [-1.987,-1.701,-1.511])assert(vertical(z)<0,'ejection clearance')
 update(1,side,true,false)
 local.step(p,{q},1/60,.1,false)
 assert(!local.aircraft.getObjectByName("BA-08 · pilot").visible)
 for(const z of [-1.987,-1.701,-1.511])assert(vertical(z)<0,'open in flight')
 update(.68,-side)
 for(let k=0;k<120;k++)update(Math.sin(.083*k)**2,side)
 for(const a of attributes)assert(a.array.every(Number.isFinite))
 update(0,side)
 restored()
 update(0,side,false)
 restored()
}
delete globalThis.document
console.log('Kabiny BH-03 i BA-08 · obie strony, szyby, prześwit, stopień, pilot i ponowne wejście')
