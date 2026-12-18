import * as T from "three"
import {outriggerRig} from "./hyper.js"
import {addRig} from "./vector.js"
import {livery} from "./livery.js"
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

// Rigid segments share a single indexed skin and one lighting pass. The
// joints are specified in metres in the neutral, straight-standing pose.
export const rig=[
 ["pelvis","",0,.942,0],
 ["chest","pelvis",0,1.131,0],
 ["helmet","chest",0,1.538,-.02],
 ["visor","helmet",0,1.538,-.02],
 ["cover","chest",0,1.131,0],
 ...[-1,1].flatMap(h=>[
  ["arm"+h,"chest",h*.232,1.419,.011],
  ["shoulder"+h,"arm"+h,h*.232,1.419,.011],
  ["elbow"+h,"arm"+h,h*.232,1.117,.011],
  ["hand"+h,"elbow"+h,h*.232,.852,.011],
  ["thigh"+h,"pelvis",h*.107,.925,0],
  ["knee"+h,"thigh"+h,h*.107,.509,0],
  ["boot"+h,"knee"+h,h*.107,.102,.018],
  ["foil"+h,"chest",h*.19,1.387,.237],
  ["wing"+h,"foil"+h,h*.4,1.3,.237],
  ["jet"+h,"chest",h*.148,1.227,.222]
 ]),
 ...addRig,...outriggerRig
]
export const finish={
 dark:[0x16212a,.48,.23],joint:[0x222e37,.79,.07],graphite:[0x354551,.314,.54],
 white:[0xd8dedb,.295,.192],pearl:[0x99acb1,.358,.47],stainless:[0x9eabb0,.229,.88],
 rubber:[0x10171c,.78,.09],black:[0x060b0f,.59,.22],visor:[0x184258,.081,.684],
 gold:[0xb98551,.27,.68],orange:[0xff5b13,.263,.21],
 glow:[0x51fff3,.24,.18,2.1],hot:[0xcfffff,.24,.18,5.7],red:[0xff4a29,.29,.12,1.67]
}
export function builder(low){
 const coords=[],faces=[],skin=[],weights=[],color=[],shading=[],print=[]
 const q=new T.Quaternion(),e=new T.Euler(),vec=new T.Vector3(),ink=new T.Color()
 let center,slot,paint,metal,shine,emissive
 function material(key){
  ;[paint,shine,metal,emissive=0]=finish[key]
  ink.set(paint)
 }
 function vertex(x,y,z){
  coords.push(x+center[2],y+center[3],z+center[4])
  if(!low)print.push(-1,-1)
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
  append(m,r>.004&&!low?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,1,1,1,rx,ry,rz)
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
 // Bend a decal into its parent panel without an alpha-blended draw.
 // A positive arc curves away from the pilot to the left and right.
 function label(slot,m,x,y,z,w,h,rx=0,ry=0,rz=0,arc=0){
  if(low)return
  material(m)
  const n=arc?12:1,base=coords.length/3
  q.setFromEuler(e.set(rx,ry,rz,"YXZ"))
  for(let i=0;i<=n;i++)for(let j=0;j<=1;j++){
   const u=i/n,v=j,a=(u-.5)*arc
   vec.set(arc?Math.sin(a)*w/arc:(u-.5)*w,(v-.5)*h,arc?(Math.cos(a)-1)*w/arc:0).applyQuaternion(q)
   vertex(x+vec.x,y+vec.y,z+vec.z)
   print[print.length-2]=(slot%2+.006+.988*u)/2
   print[print.length-1]=(3-Math.floor(slot/2)+.009+.982*v)/4
   if(i<n&&!j){
    const p=base+i*2
    faces.push(p,p+2,p+1,p+1,p+2,p+3)
   }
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
  if(!low)g.setAttribute("stencil",new T.Float32BufferAttribute(print,2))
  g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 return {low,part,shell,orb,slab,box,disk,label,finishMesh}
}

export function paint(env,remote,assembly){
 const atlas=remote?null:livery()
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,envMap:env,envMapIntensity:1.13})
 if(atlas)m.addEventListener("dispose",()=>atlas.dispose())
 m.onBeforeCompile=shader=>{
  shader.uniforms.sealTime=assembly
  shader.vertexShader="attribute vec3 coating; varying vec3 vCoating; varying vec3 vRest;\n"+shader.vertexShader.replace(
    "#include <begin_vertex>","#include <begin_vertex>\n vCoating=coating; vRest=position;")
  shader.fragmentShader="uniform float sealTime; varying vec3 vCoating; varying vec3 vRest;\n"+shader.fragmentShader
    .replace("#include <roughnessmap_fragment>","float roughnessFactor=vCoating.x;")
    .replace("#include <metalnessmap_fragment>","float metalnessFactor=vCoating.y;")
    .replace("#include <emissivemap_fragment>",`
     totalEmissiveRadiance+=diffuseColor.rgb*vCoating.z;
     if(sealTime<.72){
       // Close around the torso first, then the limbs and visor. Keep
       // the undersuit continuous during the short handoff from clothes.
       float gap=abs(vRest.y-1.11)+abs(vRest.x)*.37+max(.0,-vRest.z)*.18;
       if(sealTime<.129&&gap>.06+sealTime*9.1)discard;
       float line=abs(gap-(.011+sealTime*1.965));
       float lock=(1.-smoothstep(.0,.076,line))*(1.-smoothstep(.41,.718,sealTime));
       totalEmissiveRadiance+=vec3(.035,.938,1.39)*lock;
       diffuseColor.rgb*=mix(vec3(.39,.55,.69),vec3(1.),smoothstep(.0,.083,sealTime+.083-gap*.428));
     }
    `)
  if(atlas){
   shader.uniforms.decals={value:atlas}
   shader.vertexShader="attribute vec2 stencil; varying vec2 vStencil;\n"+shader.vertexShader
    .replace("#include <begin_vertex>","#include <begin_vertex>\n vStencil=stencil;")
   shader.fragmentShader=`
    varying vec2 vStencil;
    uniform sampler2D decals;
    float ceramic(vec3 p){
     vec3 k=fract(p*vec3(.113,.097,.128));
     k+=dot(k,k.yzx+36.41);
     return fract((k.x+k.z)*k.y);
    }
   `+shader.fragmentShader
    .replace("#include <color_fragment>",`
     #include <color_fragment>
     float micro=clamp(.0043/(length(fwidth(vRest))+.00001),0.,1.);
     float grain=(ceramic(floor(vRest*562.))-.5)*micro;
     diffuseColor.rgb*=1.+grain*(vCoating.x>.6?.224:.089);
     if(vStencil.x>=0.){
      vec4 mark=texture2D(decals,vStencil);
      if(mark.a<.036)discard;
      diffuseColor.rgb=mix(diffuseColor.rgb,mark.rgb,mark.a);
     }
    `)
    .replace("float roughnessFactor=vCoating.x;","float roughnessFactor=vCoating.x+grain*(vCoating.x>.16?.062:.017);")
  }
 }
 m.customProgramCacheKey=()=>atlas?"sokol-ceramic-v2":"sokol-ceramic-far"
 return m
}
