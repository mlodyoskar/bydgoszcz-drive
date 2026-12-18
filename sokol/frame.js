import * as T from "three"
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

// Rigid segments share a single indexed skin and one lighting pass. The
// joints are specified in metres in the neutral, straight-standing pose.
export const rig=[
 ["pelvis","",0,.942,0],
 ["chest","pelvis",0,1.131,0],
 ["helmet","chest",0,1.538,-.02],
 ...[-1,1].flatMap(h=>[
  ["arm"+h,"chest",h*.232,1.419,.011],
  ["elbow"+h,"arm"+h,h*.232,1.117,.011],
  ["hand"+h,"elbow"+h,h*.232,.852,.011],
  ["thigh"+h,"pelvis",h*.107,.925,0],
  ["knee"+h,"thigh"+h,h*.107,.509,0],
  ["boot"+h,"knee"+h,h*.107,.102,.018],
  ["foil"+h,"chest",h*.19,1.387,.237],
  ["wing"+h,"foil"+h,h*.4,1.3,.237],
  ["jet"+h,"chest",h*.148,1.227,.222]
 ])
]
export const finish={
 dark:[0x16212a,.48,.23],joint:[0x222e37,.79,.07],graphite:[0x354551,.314,.54],
 white:[0xe8edeb,.259,.26],pearl:[0xaabdc1,.323,.48],stainless:[0x9eabb0,.229,.88],
 rubber:[0x10171c,.78,.09],black:[0x060b0f,.59,.22],visor:[0x133142,.079,.77],
 gold:[0xb98551,.27,.68],orange:[0xff5b13,.263,.21],
 glow:[0x51fff3,.24,.18,2.1],hot:[0xcfffff,.24,.18,5.7],red:[0xff4a29,.29,.12,1.67]
}
export function builder(low){
 const coords=[],faces=[],normals=[],skin=[],weights=[],color=[],shading=[]
 const q=new T.Quaternion(),e=new T.Euler(),vec=new T.Vector3(),ink=new T.Color()
 let center,slot,paint,metal,shine,emissive
 function material(key){
  ;[paint,shine,metal,emissive=0]=finish[key]
  ink.set(paint)
 }
 function vertex(x,y,z){
  coords.push(x+center[2],y+center[3],z+center[4])
  skin.push(slot,0,0,0);weights.push(1,0,0,0)
  color.push(ink.r,ink.g,ink.b);shading.push(shine,metal,emissive)
 }
 function append(m,g,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  material(m)
  const p=g.attributes.position,start=coords.length/3
  q.setFromEuler(e.set(rx,ry,rz,"YXZ"))
  for(let i=0;i<p.count;i++){
   vec.set(p.getX(i)*w,p.getY(i)*h,p.getZ(i)*d).applyQuaternion(q)
   vertex(x+vec.x,y+vec.y,z+vec.z)
  }
  if(g.index)for(const i of g.index.array)faces.push(start+i)
  else for(let i=0;i<p.count;i++)faces.push(start+i)
  g.dispose()
 }
 function box(m,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
  append(m,r&&!low?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,1,1,1,rx,ry,rz)
 }
 function disk(m,x,y,z,r,h,rx=0,rz=0){
  append(m,new T.CylinderGeometry(r,r,h,low?7:16),x,y,z,1,1,1,rx,0,rz)
 }
 function orb(m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  append(m,new T.SphereGeometry(1,low?7:14,low?4:8),x,y,z,w,h,d,rx,ry,rz)
 }
 // Each contour defines height, two radii, Z offset, front tilt and
 // optional X offset. Sector sweeps build overlapping rigid armour scales.
 function shell(m,profile,at=0,span=Math.PI*2,n=16,exp=1){
  material(m)
  const loop=span>6.28
  const count=Math.max(loop?7:3,low?Math.round(n*.53):n)
  const len=loop?count:count+1,begin=coords.length/3
  const shaper=x=>Math.sign(x)*Math.pow(Math.abs(x),exp)
  for(const [k,[y,xr,zr,z=0,slant=0,x=0]] of profile.entries()){
   for(let j=0;j<len;j++){
    const a=at+span*(j/count-.5),sn=Math.sin(a),cs=Math.cos(a)
    vertex(x+xr*shaper(sn),y+slant*cs,z-zr*shaper(cs))
    if(k&&j<count){
     const u=begin+(k-1)*len+j,v=j===len-1?u+1-len:u+1
     faces.push(u,u+len,v,v,u+len,v+len)
    }
   }
  }
 }
 // Chamfered planar extrusions in any orientation, used for the foil,
 // control flaps and the rescue chevrons. The contour must be convex.
 function slab(m,contour,thickness=.004){
  material(m)
  const n=contour.length,start=coords.length/3
  for(const z of [-thickness/2,thickness/2])for(const p of contour)vertex(p[0],p[1],(p[2]||0)+z)
  for(let k=1;k<n-1;k++)faces.push(start,start+k+1,start+k,start+n,start+n+k,start+n+k+1)
  for(let i=0;i<n;i++){
   const a=start+i,b=start+(i+1)%n
   faces.push(a,b,a+n,b,b+n,a+n)
  }
 }
 function part(name){
  slot=rig.findIndex(q=>q[0]===name);center=rig[slot]
  if(!center)throw new Error(name)
 }
 function finishMesh(){
  const g=new T.BufferGeometry()
  for(const [key,a] of [["position",coords],["color",color],["coating",shading]])g.setAttribute(key,new T.Float32BufferAttribute(a,3))
  g.setAttribute("skinIndex",new T.Uint16BufferAttribute(skin,4))
  g.setAttribute("skinWeight",new T.Float32BufferAttribute(weights,4))
  g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 return {low,part,shell,orb,slab,box,disk,finishMesh}
}

export function paint(env){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,envMap:env,envMapIntensity:1.13})
 m.onBeforeCompile=shader=>{
  shader.vertexShader="attribute vec3 coating; varying vec3 vCoating;\n"+shader.vertexShader.replace(
    "#include <begin_vertex>","#include <begin_vertex>\n vCoating=coating;")
  shader.fragmentShader="varying vec3 vCoating;\n"+shader.fragmentShader
    .replace("#include <roughnessmap_fragment>","float roughnessFactor=vCoating.x;")
    .replace("#include <metalnessmap_fragment>","float metalnessFactor=vCoating.y;")
    .replace("#include <emissivemap_fragment>","totalEmissiveRadiance+=diffuseColor.rgb*vCoating.z;")
 }
 m.customProgramCacheKey=()=>"sokol-ceramic-v1"
 return m
}
