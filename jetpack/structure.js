import * as T from 'three'
import {parts} from './parts.js'
import {markings} from './markings.js'
export const axis={x:.298,y:-.182,z:.091,length:.128}
const ice=0xe7ece8,navy=0x143457,blue=0x145998,orange=0xfb5226,carbon=0x202838,
 black=0x101822,steel=0x7d8b98,alloy=0xc4d1d6,copper=0xc07743,soot=0x423e42,cyan=0x64efff

function chassis(m,f,l,remote){
 // Shoulder yoke and padded backplate, with a central composite fuel tank.
 m.box(black,0,.002,-.049,.354,.525,.122,.043)
 m.box(carbon,0,.004,.008,.386,.558,.134,.042)
 m.box(navy,0,.018,.104,.323,.535,.193,.054)
 m.box(black,0,.112,.187,.262,.275,.066,.029)
 m.box(ice,0,.139,.194,.252,.222,.066,.027)
 m.box(orange,0,.062,.229,.249,.026,.008)
 m.box(navy,0,.161,.228,.216,.104,.008,.003)
 m.box(black,0,-.077,.203,.25,.19,.044,.018)
 m.box(carbon,0,-.094,.225,.213,.115,.011,.004)
 for(let i=0;i<7;i++){
  const y=-.049-i*.0146
  m.box(black,0,y,.231,.197,.0104,.01)
  f.box(steel,0,y+.004,.236,.195,.003,.012,0,-.31)
 }
 m.box(carbon,0,-.212,.16,.289,.061,.095,.016)
 f.box(steel,0,-.208,.206,.166,.022,.005)
 // Seven individual windows in the rear turbine load indicator.
 for(let i=0;i<7;i++)l.box(i===6?orange:cyan,(i-3)*.024,-.006,.232,.018,.012,.007)
 for(let i=0;i<7;i++)m.box(black,(i-3)*.024,-.006,.227,.023,.019,.006)
 for(const s of [-1,1]){
  f.box(steel,s*.149,.027,.161,.018,.406,.045,.009)
  m.box(black,s*.173,-.012,-.003,.036,.461,.096,.014)
  m.box(black,s*.144,.242,-.068,.046,.09,.056,.014)
  for(const y of [.19,-.138]){
   f.box(steel,s*.184,y,.093,.132,.049,.097,.009)
   m.box(carbon,s*.172,y,.137,.036,.061,.036,.012)
  }
  if(!remote){
   for(const y of [.23,.058]){
    f.box(steel,s*.11,y,.233,.009,.009,.004)
    m.box(black,s*.11,y,.235,.006,.0016,.001,0,0,0,s*.57)
   }
   for(let i=0;i<4;i++)f.box(steel,s*.147,.115-i*.067,.185,.011,.011,.006,0,0,0,.785)
   f.rod(steel,s*.113,-.182,.174,s*.113,-.186,.209,.016)
   f.rod(steel,s*.231,-.059,.145,s*.221,-.08,.17,.014)
   f.rod(steel,s*.109,.201,.18,s*.102,.235,.216,.018)
   f.cable(copper,[[s*.113,-.188,.205],[s*.159,-.203,.218],[s*.197,-.167,.215],[s*.221,-.08,.168]],.008)
   f.cable(steel,[[s*.102,.235,.213],[s*.126,.288,.202],[s*.184,.289,.144],[s*.239,.242,.118]],.0095)
   m.cable(black,[[s*.148,.168,.176],[s*.176,.124,.194],[s*.181,.04,.205],[s*.248,.026,.167]],.0125)
  }
 }
}
function controls(m,f,l,s,remote){
 const x=s*.355
 // A rigid pressure line from the yoke supports each throttle.
 m.cable(carbon,[[s*.142,-.18,.026],[s*.216,-.193,-.051],[s*.337,-.193,-.129],[x,-.187,-.355],[x,-.157,-.532]],.019,12,8)
 f.rod(steel,x,-.186,-.228,x,-.167,-.452,.021,10)
 m.box(navy,x,-.156,-.522,.058,.052,.09,.015)
 m.box(black,x,-.069,-.537,.041,.163,.044,.012,-.131)
 m.box(carbon,x,.012,-.55,.068,.054,.072,.016,-.16)
 l.box(s<0?orange:cyan,x,.039,-.541,.023,.009,.021,.004)
 if(!remote){
  f.rod(alloy,x,-.141,-.571,x,-.029,-.583,.006)
  m.rod(carbon,x,-.123,-.573,x,-.021,-.59,.01)
  f.cable(steel,[[x,-.156,-.565],[x,-.157,-.607],[x,-.013,-.608],[x,.026,-.574]],.005,9)
 }
}
function engine(m,f,l,s,remote){
 const x=s*axis.x,z=axis.z,n=remote?12:32
 // Rounded intake lip, convergent inner duct and compressor spinner.
 m.shell(black,x,z,[[.321,.099],[.256,.089],[.256,.002]],n)
 f.shell(alloy,x,z,[[.284,.112],[.312,.114],[.323,.111],[.328,.105],[.324,.099],[.307,.095,steel],[.275,.088,soot]],n)
 f.shell(steel,x,z,[[.251,.029],[.277,.027],[.301,.014,alloy],[.305,0]],n)
 m.shell(navy,x,z,[[.047,.096],[.08,.102],[.174,.103],[.193,.105,blue],[.287,.11,ice],[.292,.11]],n)
 m.shell(orange,x,z,[[.202,.106],[.224,.107]],n)
 f.shell(steel,x,z,[[-.183,.079],[-.162,.094],[-.093,.096,soot],[.041,.095,steel],[.066,.099]],n)
 for(const [a,b,r] of [[.267,.012,.111],[.167,.017,.106],[.061,.013,.103],[-.036,.016,.099],[-.146,.018,.098]]){
  f.sleeve(alloy,x,a,z,r,b,n)
 }
 m.sleeve(black,x,-.187,z,.086,.036,n,true)
 f.sleeve(copper,x,-.164,z,.091,.007,n)
 // Left/right position lights mounted in outboard nacelle guards.
 m.box(black,x+s*.096,.228,z+.038,.031,.067,.046,.01)
 l.box(s<0?0xff2714:0x34ff98,x+s*.109,.231,z+.04,.016,.038,.036,.006)
 if(remote)return
 for(let i=0;i<6;i++)f.sleeve(i%2?steel:alloy,x,-.058-i*.013,z,.098,.005,n)
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5
  const p=Math.sin(a),b=Math.cos(a)
  m.box(black,x+.103*p,.114,z+.103*b,.023,.054,.003,0,0,a)
  for(const y of [.101,.116,.131])f.box(steel,x+.105*p,y,z+.105*b,.022,.003,.004,0,0,a)
  f.box(alloy,x+.106*p,.168,z+.106*b,.007,.008,.005,0,0,a)
  f.box(soot,x+.098*p,.008,z+.098*b,.014,.078,.006,0,0,a)
 }
 for(const y of [.182,-.019]){
  f.rod(steel,x+s*.074,y,z+.032,x+s*.095,y,z+.057,.013,6)
 }
 f.cable(copper,[[x+s*.083,.182,z+.044],[x+s*.11,.135,z+.067],[x+s*.114,.012,z+.066],[x+s*.081,-.019,z+.04]],.007)
}
function nozzle(n){
 const bell=parts('Dysza wektorowa')
 bell.shell(steel,0,0,[[-.126,.074],[-.089,.066],[-.063,.062,soot],[-.037,.079,steel],[-.011,.089],[-.001,.079,alloy]],n)
 bell.shell(black,0,0,[[-.124,.068],[-.126,.076,alloy],[-.119,.075,steel]],n)
 bell.shell(soot,0,0,[[-.044,.048],[-.093,.059],[-.126,.068]],n)
 for(let j=0;j<n/2;j++){
  const a=j*4*Math.PI/n
  bell.box(j%2?alloy:steel,.0695*Math.sin(a),-.094,.0695*Math.cos(a),.018,.056,.004,0,0,a)
 }
 bell.sleeve(copper,0,-.042,0,.079,.011,n)
 return bell.geometry()
}
function compressor(n){
 const fan=parts('Sprężarka')
 for(let j=0;j<n;j++){
  const a=j*2*Math.PI/n
  fan.box(j%2?steel:alloy,.056*Math.sin(a),.276,.056*Math.cos(a),.022,.003,.066,0,0,a,.582)
 }
 return fan.geometry()
}
// One instanced pair for the nozzle petals, one for the rotors.
function pair(source,env,root,metalness,roughness){
 const material=new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,envMap:env,envMapIntensity:.68})
 const mesh=new T.InstancedMesh(source,material,2)
 mesh.name=source.name
 mesh.boundingSphere=new T.Sphere(new T.Vector3(),.72)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(mesh)
 return mesh
}
// Multiplayer shares only the immutable shells. Rotor matrices, thrust
// axes and the pressure gauge remain local to each pilot.
let fleet=null
function hardware(remote){
 const body=parts('Zbiornik i stelaż',remote),metal=parts('Osprzęt silników',remote),lamps=parts('Światła pozycyjne',remote)
 chassis(body,metal,lamps,remote)
 for(const s of [-1,1]){
  controls(body,metal,lamps,s,remote)
  engine(body,metal,lamps,s,remote)
 }
 const shell=body.geometry(),trim=metal.geometry(),bell=nozzle(remote?12:24),fan=compressor(remote?8:17)
 return {shell,trim,bell,fan,lamps:lamps.geometry(),count:0,shared:new Set([shell,trim,bell,fan])}
}
export function structure(root,remote,env){
 const kit=remote?(fleet??=hardware(true)):hardware(false)
 kit.count++
 const bell=pair(kit.bell,env,root,.55,.359)
 const fan=pair(kit.fan,env,root,.46,.34)
 const bells=[],fans=[]
 for(const s of [-1,1]){
  const b=new T.Object3D(),c=new T.Object3D()
  b.position.set(s*axis.x,axis.y,axis.z)
  c.position.set(s*axis.x,0,axis.z)
  bells.push(b);fans.push(c)
 }
 const lights=new T.MeshBasicMaterial({vertexColors:true})
 const led=new T.Mesh(remote?kit.lamps.clone():kit.lamps,lights)
 led.name=kit.lamps.name
 const strip=led.geometry.attributes.color
 const original=strip.array.slice(0,7*24*3)
 const painted=new T.MeshStandardMaterial({vertexColors:true,metalness:.167,roughness:.375,envMap:env,envMapIntensity:.35})
 const chrome=new T.MeshStandardMaterial({vertexColors:true,metalness:env?.76:.54,roughness:.304,envMap:env,envMapIntensity:.72})
 for(const [geo,finish] of [[kit.shell,painted],[kit.trim,chrome]]){
  const mesh=new T.Mesh(geo,finish)
  mesh.name=geo.name;mesh.castShadow=mesh.receiveShadow=!remote
  root.add(mesh)
 }
 root.add(led)
 if(!remote){const decal=markings();if(decal)root.add(decal)}
 let lit=-1
 function step(time,thrust,boost){
  lights.color.setScalar(1.47+thrust*.8+boost*.39)
  const amount=Math.max(1,Math.round(7*thrust))
  if(lit!==amount){
   lit=amount
   const active=lit*24*3
   for(let j=0;j<original.length;j++)strip.array[j]=original[j]*(j<active?1:.017)
   strip.needsUpdate=true
  }
  for(let i=0;i<2;i++){
   fans[i].rotation.y=time*(i?.86:-.88)*134
   fans[i].updateMatrix();bells[i].updateMatrix()
   fan.setMatrixAt(i,fans[i].matrix);bell.setMatrixAt(i,bells[i].matrix)
  }
  fan.instanceMatrix.needsUpdate=bell.instanceMatrix.needsUpdate=true
 }
 function release(){
  if(!remote)return
  if(--kit.count>0)return kit.shared
  kit.lamps.dispose()
  fleet=null
 }
 return {bells,step,release}
}
