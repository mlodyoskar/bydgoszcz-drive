import * as T from "three"
import {clamp,TAU,rng} from "../util.js"

const paper=[0xd5a36d,0xcac0a6,0xc98152,0x829779,0x798897,0xd7b781,0xe5dfcf]
const cloth=[0x922535,0xc6932b,0x243241,0x415879,0x313336,0xbe4f3e,0x4d8177,0x672c43,0x2a4156,0x866383]
export function carrying(seed){
 const r=rng(seed*10573+7)
 const kind=r()
 return kind<.225?1:kind<.812?2:0
}

// Geometry is made once in the coordinate system of the palm. A separate
// attribute controls which parts keep the same colour across instances.
function kit(){
 const xyz=[],tint=[],mask=[]
 function triangle(a,b,c,shade,trim=0){
  xyz.push(...a,...b,...c)
  for(let i=0;i<3;i++){tint.push(shade,shade,shade);mask.push(trim)}
 }
 function panel(a,b,c,d,shade,trim=0){
  triangle(a,b,c,shade,trim);triangle(a,c,d,shade,trim)
 }
 function rod(a,b,r,shade,n=5){
  const A=new T.Vector3(...a),B=new T.Vector3(...b)
  const d=B.clone().sub(A).normalize()
  const u=new T.Vector3(Math.abs(d.x)<.8?1:0,Math.abs(d.x)<.8?0:1,0).cross(d).normalize()
  const v=d.clone().cross(u)
  function pt(o,i){
   return o.clone().addScaledVector(u,r*Math.cos(i*TAU/n)).addScaledVector(v,r*Math.sin(i*TAU/n)).toArray()
  }
  for(let i=0;i<n;i++)panel(pt(A,i),pt(B,i),pt(B,i+1),pt(A,i+1),shade,1)
 }
 // Shared rings keep the curved handle sealed on the outside of a bend.
 function tube(points,r,shade,n,axis){
  let previous
  const path=points.map(p=>new T.Vector3(...p))
  for(let i=0;i<path.length;i++){
   const t=new T.Vector3().subVectors(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]).normalize()
   const v=new T.Vector3().crossVectors(t,axis).normalize()
   const u=new T.Vector3().crossVectors(v,t)
   const ring=[]
   for(let j=0;j<n;j++)
    ring.push(path[i].clone().addScaledVector(u,r*Math.cos(TAU*j/n)).addScaledVector(v,r*Math.sin(TAU*j/n)).toArray())
   for(let j=0;j<n;j++){
    const next=(j+1)%n
    if(i===0)triangle(points[i],ring[j],ring[next],shade,.99)
    else panel(previous[j],previous[next],ring[next],ring[j],shade,1)
    if(i===path.length-1)triangle(points[i],ring[next],ring[j],shade,.99)
   }
   previous=ring
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute("color",new T.Float32BufferAttribute(tint,3))
  geo.setAttribute("trim",new T.Float32BufferAttribute(mask,1))
  geo.computeVertexNormals()
  return geo
 }
 return {triangle,panel,rod,tube,finish}
}
export function umbrella(){
 const {triangle,panel,rod,tube,finish}=kit()
 const slices=4,panels=8,rings=[.08,.39,.69,.94,1]
 // Curved fabric gores, shallow scallops between the tips and a turned hem.
 function clothPoint(j,s){
  const a=TAU*j/(panels*slices)
  const billow=Math.abs(Math.sin(j*Math.PI/slices))
  const radius=s*(.555-.036*billow*s)
  return [radius*Math.cos(a),.884-.238*s**1.87+billow*s*.021,radius*Math.sin(a)]
 }
 for(let j=0;j<panels*slices;j++){
  const shade=(j%slices===0?.81:j%slices===3?.9:1)*(Math.floor(j/slices)%2?.83:1)
  triangle([0,.884,0],clothPoint(j,rings[0]),clothPoint(j+1,rings[0]),shade)
  for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k]
   panel(clothPoint(j,a),clothPoint(j,b),clothPoint(j+1,b),clothPoint(j+1,a),shade*(b===1?.71:1),b===1?.085:0)
  }
  if(j%slices===0){
   const below=u=>{const p=clothPoint(j,u);p[1]-=.007;return p}
   for(let k=1;k<rings.length;k++)rod(below(rings[k-1]),below(rings[k]),.003,.047,3)
   rod([0,.503,0],below(.69),.0032,.087,3)
   rod(below(.987),below(1.02),.006,.052,4)
  }
 }
 rod([0,-.074,0],[0,.91,0],.007,.158,7)
 rod([0,.861,0],[0,.928,0],.013,.028,8)
 rod([0,.447,0],[0,.522,0],.015,.031,7)
 tube([[0,.074,0],[0,-.084,0]],.019,.051,8,new T.Vector3(1,0,0))
 rod([0,.057,0],[0,.063,0],.01925,.22,8)
 const grip=t=>[0,-.084-.041*Math.sin(t),.042-.042*Math.cos(t)]
 tube([...Array.from({length:11},(_,i)=>grip(i*Math.PI/10)),[0,-.068,.084]],.014,.042,6,new T.Vector3(1,0,0))
 return finish()
}
export function shoppingBag(){
 const {triangle,panel,tube,finish}=kit()
 for(const s of [-1,1]){
  const face=(y,z)=>[s*(.071+.009*Math.sin((y+.47)*9)),y,z]
  const strip=(a,b,k,t)=>panel(face(a,-.168),face(a,.168),face(b,.168),face(b,-.168),k,t)
  strip(-.457,-.423,.671,.09)
  strip(-.423,-.181,.98,.015)
  strip(-.181,-.163,1.08,.15)
  strip(-.163,-.137,.84,.025)
  // Three riverside granaries and two ripples on the kraft panel.
  // Place the print directly on the sloping face, below the handles.
  const a=face(-.423,0)[0],b=face(-.181,0)[0]
  const ink=(z,y,depth=.0011)=>[a+(b-a)*((y+.423)/.242)+s*depth,y,z]
  const rect=(z,y,w,h,tone,depth)=>panel(ink(z,y,depth),ink(z+w,y,depth),
   ink(z+w,y+h,depth),ink(z,y+h,depth),tone,.84)
  for(const [z,h] of [[-.067,.062],[0,.089],[.067,.073]]){
   const y=-.351+h
   rect(z-.028,-.351,.056,h,.137)
   triangle(ink(z-.032,y),ink(z,y+.041),ink(z+.032,y),.16,.83)
   for(let j=0;j<3;j++)for(const dz of [-.013,.013])
    rect(z+dz-.004,-.342+j*h*.286,.008,.010,.79,.0021)
   rect(z-.004,y+.006,.008,.011,.77,.0021)
  }
  for(const n of [0,1]){
   const wave=(i,d)=>ink((i-6)*.019,-.366-.013*n+.004*Math.sin(i*1.52)+d)
   for(let i=0;i<12;i++)
    panel(wave(i,0),wave(i+1,0),wave(i+1,.004),wave(i,.004),.16,.82)
  }
  const neck=[0,-.149,.139*s],bottom=[0,-.454,.163*s]
  for(const u of [-1,1])panel(neck,[u*.073,-.137,.168*s],[u*.071,-.457,.168*s],bottom,u>0?.59:.79)
  const strap=t=>[s*(.07-.048*Math.sin(t)),-.152+.159*Math.sin(t),.098*Math.cos(t)]
  tube(Array.from({length:17},(_,i)=>strap(Math.PI*i/16)),.005,.183,5,new T.Vector3(1,0,0))
 }
 panel([-.071,-.456,-.168],[.071,-.456,-.168],[.071,-.456,.168],[-.071,-.456,.168],.28,.04)
 return finish()
}

// The wrist joint ends at the cuff. Advance a little way along the forearm
// to the actual grip, so handles stay attached throughout the gait.
const grip=new T.Vector3(),rotation=new T.Euler(0,0,0,"YXZ")
function hand(w,type){
 const index=type===1?7:8
 return grip.copy(w.joints[index]).lerp(w.joints[index-2],type===1?-.173:-.203)
}
export function equipment(w,raining){
 return w.lost||w.down?0:w.style===1?1:w.style===2&&raining?2:0
}

export function fallingItem(w,e){
 if(w.lost||!w.item)return
 const q=hand(w,w.item)
 const limit=w.item===1?9.5:6.25
 const k=Math.min(.57,limit/Math.max(.01,Math.hypot(e.vx,e.vz)))
 w.parcel={x:q.x,y:q.y,z:q.z,angle:w.a,item:w.item,age:0,floor:w.y,
  vx:k*e.vx,vy:clamp(e.vy*.24,.44,1.67),vz:k*e.vz,twist:clamp(e.spin,-4,4)}
 w.lost=true;w.item=0
}
export function tickParcel(q,dt,d){
 q.age+=dt
 if(q.rest)return
 const y=q.y
 const x=q.x+dt*q.vx,z=q.z+dt*q.vz
 if(!d.hazard(x,z,true)){q.x=x;q.z=z}
 else{q.vx*=-.23;q.vz*=-.23}
 const sf=d.surface(q.x,q.z,q.floor)
 q.floor=sf.bridge?sf.y+.113:d.drawY(q.x,q.z)+d.kerb(q.x,q.z)+.037
 const t=Math.min(1,q.age/.586)
 q.tilt=t*t*(3-2*t)
 q.angle+=dt*q.twist
 q.vy-=9.81*dt
 q.y+=q.vy*dt
 const angle=q.item===1?q.tilt*1.49:.23+q.tilt*.772
 const pad=q.item===1?.457*Math.cos(angle)+.081*Math.sin(angle):
  Math.max(.084*Math.cos(angle)+.042*Math.sin(angle)+.056,.566*Math.sin(angle)-.636*Math.cos(angle)+.006)
 const bottom=q.floor+pad
 const touch=q.y<=bottom
 if(touch){
  q.y=bottom
  q.vy=y<bottom+.04||q.vy>-.83?0:-q.vy*.18
  if(q.tilt>=1&&!q.vy&&Math.hypot(q.vx,q.vz)<.048)q.rest=true
 }
 const drag=Math.exp(-dt*(touch?6.75:q.item===2?.87:.43))
 q.vx*=drag;q.vz*=drag;q.twist*=drag
}
function instanced(geometry,count,colours){
 const material=new T.MeshStandardMaterial({roughness:.79,side:T.DoubleSide,vertexColors:true})
 material.onBeforeCompile=shader=>{
  shader.vertexShader="attribute float trim;\n"+shader.vertexShader.replace("#include <color_vertex>",`
   #include <color_vertex>
   vColor.rgb=mix(vColor.rgb,color.rgb,trim);
  `)
 }
 material.customProgramCacheKey=()=>"pedestrian-accessories"
 const group=new T.InstancedMesh(geometry,material,count)
 group.userData.palette=colours.map(v=>new T.Color(v))
 group.castShadow=true;group.receiveShadow=true;group.frustumCulled=false
 group.instanceMatrix.setUsage(T.DynamicDrawUsage)
 group.count=0;group.visible=false
 return group
}
// Upload the active prefix only. A second camera can refocus before the
// renderer consumes a previous range, so always replace it.
export function uploadInstances(group){
 group.visible=group.count>0
 if(!group.visible)return
 for(const a of [group.instanceMatrix,group.instanceColor]){
  if(!a)continue
  a.clearUpdateRanges()
  a.addUpdateRange(0,group.count*a.itemSize)
  a.needsUpdate=true
 }
}
export function belongings(root,count){
 const bag=instanced(shoppingBag(),count,paper),shade=instanced(umbrella(),count,cloth)
 bag.name="Torby na zakupy";shade.name="Parasole"
 root.add(bag,shade)
 const matrix=new T.Matrix4(),q=new T.Quaternion(),scale=new T.Vector3()
 const groups=[null,bag,shade]
 function add(type,who,pos,angle,rx,rz,size){
  const mesh=groups[type],palette=mesh.userData.palette
  rotation.set(rx,-angle,rz,"YXZ")
  q.setFromEuler(rotation)
  matrix.compose(pos,q,scale.setScalar(size))
  mesh.setMatrixAt(mesh.count,matrix)
  mesh.setColorAt(mesh.count,palette[who.appearance%palette.length])
  mesh.count++
 }
 function held(w){
  if(!w.item||w.down)return
  const phase=TAU*w.phase,motion=clamp(w.speed/w.size*.776,0,1.21)
  const bob=Math.cos(phase-.817)*motion
  if(w.item===1)add(1,w,hand(w,1),w.a+.07*Math.sin(phase),-.204*bob,-.091,1)
  else add(2,w,hand(w,2),w.a+.047*Math.sin(phase),.231+.025*bob,.173+.021*bob,w.size)
 }
 function dropped(w,eye){
  const p=w.parcel
  if(!p||p.age>=12||(eye.x-p.x)**2+(eye.z-p.z)**2>76**2)return
  const k=p.tilt??0
  add(p.item,w,p,p.angle,p.item===1?0:.23+.772*k,p.item===1?-1.49*k:.173*(1-k),
   Math.min(1,(12-p.age)*1.8))
 }
 function end(){
  uploadInstances(bag)
  uploadInstances(shade)
 }
 return {bag,shade,held,dropped,begin(){bag.count=shade.count=0},end}
}
