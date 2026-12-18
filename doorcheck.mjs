import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {makeCar} from './car.js'

// Headless geometry test. The paint, leather and number-plate generators
// only need a drawing surface. No pixels or WebGL context are required.
const noop=()=>{},gradient=()=>({addColorStop:noop})
function surface(){
 const c={createLinearGradient:gradient,createRadialGradient:gradient}
 for(const name of ['arc','beginPath','closePath','fill','fillRect','fillText','lineTo',
  'moveTo','restore','rotate','roundRect','save','scale','stroke','transform','translate'])c[name]=noop
 return {getContext:()=>c}
}
globalThis.document={body:{classList:{toggle:noop}},createElement:tag=>{
 assert.equal(tag,'canvas')
 return surface()
}}

const car=makeCar(null)
const player={a:0,damage:0}
const geometry=()=>[...car.body.children,...car.glazing.children].filter(q=>q.isMesh&&q.geometry.attributes.normal)
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
const copy=()=>geometry().map(m=>{
 const {position,normal}=m.geometry.attributes
 return [position.array.slice(),normal.array.slice()]
})
function same(image,reason){
 const parts=geometry()
 assert.equal(parts.length,image.length)
 for(const [i,m] of parts.entries()){
  const {position,normal}=m.geometry.attributes
  assert(bytes(position.array).equals(bytes(image[i][0])),reason+' · position '+i)
  assert(bytes(normal.array).equals(bytes(image[i][1])),reason+' · normal '+i)
 }
}
function column(side){
 car.body.updateWorldMatrix(true,true)
 const result=[]
 for(const y of [.571,1.044]){
  const ray=new Raycaster(new Vector3(3*side,y+car.spec.ride,0),new Vector3(-side,0,0))
  const hit=ray.intersectObjects(geometry(),false)[0]
  result.push(hit?hit.point.x*side:-4)
 }
 return result
}
function displacement(material,closed,side){
 let furthest=0
 for(const [i,m] of geometry().entries()){
  if(m.material!==material)continue
  const rest=closed[i][0],moved=m.geometry.attributes.position.array
  for(let k=0;k<rest.length;k+=3){
   if(rest[k]*side<.46)continue
   const gap=Math.hypot(rest[k]-moved[k],rest[k+2]-moved[k+2])
   assert(Number.isFinite(gap))
   furthest=Math.max(furthest,gap)
  }
 }
 return furthest
}

for(const id of [0,1,2]){
 car.change(id,player)
 const initial=copy()
 const {doors}=car
 for(const side of [-1,1]){
  const shut=column(side),other=column(-side)
  assert(shut[0]>.78&&shut[1]>.62,'closed sheet and window')
  for(const mat of [car.m.paint,car.m.sideGlass,car.m.mirror,car.driver.cabin.leather]){
   doors.set(1,side)
   assert(displacement(mat,initial,side)>.12,'the whole assembly must turn')
   assert.equal(displacement(mat,initial,-side),0,'only one leaf should turn')
  }
  const open=column(side)
  assert(open[0]<0&&open[1]<0,'the aperture is clear of bodywork and glass')
  assert.deepEqual(column(-side),other)
  doors.set(0,side)
  same(initial,'first closure')
  for(let i=0;i<320;i++)doors.set(Math.abs(Math.sin(.154*i)),side)
  doors.set(0,side)
  same(initial,'no accumulated hinge error')
  for(const m of geometry())for(const k of ['position','normal'])
   assert(m.geometry.attributes[k].updateRanges.length<=2,'bounded pending uploads')
  const hit={dx:side*.873,dz:.022,nx:-side,nz:.08,speed:18.54,kind:'auto'}
  car.dent(player,hit)
  assert(displacement(car.m.paint,initial,side)>.11,'side panel must deform')
  const crashed=copy()
  const finish=geometry().find(mesh=>mesh.material===car.m.paint)
  const {abrasion}=finish.geometry.attributes
  assert(abrasion?.count>0)
  let chips=0,changedNormal=0
  for(let i=0;i<abrasion.count;i++){
   if(abrasion.array[i*4+3]>0)chips++
   const n=finish.geometry.attributes.normal
   const x=n.getX(i),y=n.getY(i),z=n.getZ(i)
   const d=Math.hypot(x-finish.restN[3*i],y-finish.restN[3*i+1],z-finish.restN[3*i+2])
   assert(Number.isFinite(d))
   if(d>.003){changedNormal++;assert(Math.abs(Math.hypot(x,y,z)-1)<1e-5)}
  }
  assert(chips>0&&changedNormal>0,"local abrasion and normal response")
  const keep=Buffer.from(bytes(abrasion.array))
  car.body.updateWorldMatrix(true,true)
  const inside=new Raycaster(new Vector3(3*side,.581+car.spec.ride,-.5),new Vector3(-side,0,0))
  const nearest=inside.intersectObject(car.body,true)[0]
  assert.equal(nearest.object.parent===car.body,true,"dashboard stays behind the dented door")
  doors.set(.83,side);doors.set(.42,-side);doors.set(0,side)
  same(crashed,'closed dent retained')
  assert(bytes(abrasion.array).equals(keep),'abrasion retained while opening the door')
  car.repair()
  same(initial,'closed repair')
  for(let i=3;i<abrasion.array.length;i+=4)assert.equal(abrasion.array[i],0)
  doors.set(.91,side)
  car.dent(player,hit)
  assert.equal(doors.open,.91)
  assert.equal(doors.side,side)
  doors.set(0,side)
  same(crashed,'same impact during exit')
  assert(bytes(abrasion.array).equals(keep),'same wear during exit')
  const dent=displacement(car.m.paint,initial,side)
  car.dent(player,hit)
  assert(displacement(car.m.paint,initial,side)>=dent,'second impact should not repair the body')
  doors.set(.84,side);car.repair()
  assert.equal(doors.open,.84)
  doors.set(0)
  same(initial,'repair while open')
 }
 doors.set(.49,-1)
}
// The KX has a separate, left-only hinge. Test the final meshes rather
// than their local coordinates, since the complete door moves as a group.
const rs=car.doors
car.change(3,player)
const kx=car.doors,operator=car.body.getObjectByName('KX · operator')
assert.notEqual(kx,rs)
assert.equal(rs.open,0)
assert.equal(kx.open,0)
assert.equal(kx.side,-1)
function sideGlass(z,left=true){
 car.body.updateWorldMatrix(true,true)
 const ray=new Raycaster(new Vector3(left?-3:0,2.308,z),new Vector3(left?1:-1,0,0),0,left?2.16:.38)
 return ray.intersectObject(car.body,true).find(hit=>hit.object.material===car.m.sideGlass)?.point.x
}
const pane=sideGlass(-.647),quarter=sideGlass(.126),opposite=sideGlass(-.647,false)
assert(pane<-1.13&&quarter<-1.13&&opposite>-.15)
car.driver.driver.occupied(false)
assert.equal(operator.visible,false)
kx.set(1,-1)
assert.equal(rs.open,0)
assert.equal(kx.open,1)
for(const z of [-1.017,-.647,-.355])assert.equal(sideGlass(z),undefined,'clear access to KX cab')
assert.equal(sideGlass(.126),quarter)
assert.equal(sideGlass(-.647,false),opposite)
car.driver.driver.occupied(true)
assert.equal(operator.visible,true)
car.driver.mode(true)
assert.equal(operator.visible,false)
car.driver.mode(false)
assert.equal(operator.visible,true)
for(let i=0;i<320;i++)kx.set(Math.abs(Math.sin(.154*i)),-1)
car.change(2,player)
assert.equal(kx.open,0)
assert.equal(car.doors,rs)
rs.set(.8,1)
assert.equal(kx.open,0)
car.change(3,player)
assert.equal(car.doors,kx)
assert.equal(rs.open,0)
assert.equal(sideGlass(-.647),pane,'model switch restores original cab')
kx.set(.83,-1)
for(const id of [0,1,2]){
 car.change(id,player)
 assert.equal(car.doors.open,0,'model change resets the angle')
}
assert.equal(kx.open,0)
delete globalThis.document
console.log('Drzwi GT, Trail, RS i KX · obie strony, szyby, lusterka, wnętrza, kolizje i naprawy')
