import {refraction} from "./riverOptics.js"
import {wakes} from "./riverWake.js"
import * as T from "three"
import {Reflector} from "three/examples/jsm/objects/Reflector.js"
import {near} from "./util.js"
import {waterAt} from "./riverFlow.js"
import {climate} from "./weather.js"
import {spectrum,gravel,shoreAtlas,aerialAtlas,wavePatch} from "./riverSurface.js"
import {vertexShader,fragmentShader} from "./riverShaders.js"

export function river(env){
 const proxy=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:840,textureHeight:480,multisample:0,clipBias:.001})
 proxy.rotation.x=-Math.PI*.5
 const atlas=shoreAtlas(),air=aerialAtlas()
 const uniforms={
  ...T.UniformsUtils.clone(T.UniformsLib.lights),...atlas.uniforms,...air.uniforms,
  ...T.UniformsUtils.clone(T.UniformsLib.fog),cityNight:climate.cityNight,
  bodyFocus:{value:new T.Vector4(0,0,0,0)},bodyImage:{value:null},bodyDepth:{value:null},
  wakeScale:{value:0},wakeOrigin:{value:new T.Vector2()},wake:{value:null},
  time:{value:0},bright:{value:1},rain:{value:0},env:{value:env},waves:{value:spectrum()},stones:{value:gravel()},mirror:{value:proxy.getRenderTarget().texture},
  level:{value:-900},projector:{value:new T.Matrix4()},sun:{value:new T.Vector3(.91,.56,-.39).normalize()},
  haze:{value:new T.Color(0xd3e0ee)}
 }
 const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,lights:true,fog:true,vertexShader,fragmentShader})
 let old=-3,oldX=Infinity,oldZ=Infinity,last=-3,y=-900
 const dir=new T.Vector3(),probe=new T.Vector3(),inv=new T.Matrix4(),wide=new T.PerspectiveCamera()
 function plane(d,x,z){
  const water=waterAt(d,x,z)
  if(water)return water.y
  let dist=145*145,level=-900
  const seen=new Set()
  d.cover(x-145,z-145,x+145,z+145,c=>{
   for(const a of c.water){
    if(seen.has(a))continue
    seen.add(a)
    const [l,t,r,b]=a.bounds
    if(Math.max(0,l-x,x-r)**2+Math.max(0,t-z,z-b)**2>dist)continue
    const p=a[1]
    let k=0
    for(const n of a[3]){
     for(let i=k,j=n-1;i<n;j=i++){
       const q=near(x,z,p[2*j],p[2*j+1],p[2*i],p[2*i+1])
       if(q.d<dist){
         dist=q.d
         level=d.pool(a,j)*(1-q.t)+d.pool(a,i)*q.t
       }
     }
     k=n
    }
   }
  })
  return level
 }
 // The aerial colour is complete at 99 m and the planar blend is zero
 // outside a ±0.83 m water band. Beyond 100 m no fragment uses the mirror.
 const mirrorLimit=100
 const foam=wakes(uniforms),lens=refraction(uniforms),patch=wavePatch(mat)
 let viewer
 function hideMirror(){
   patch.hide()
   uniforms.level.value=-900
   last=-3
 }
 mat.userData.swimmer=(scene,d,t,p)=>{
   // The main loop intentionally skips the planar render in high flight.
   // The camera object is shared with the last close view.
   if(viewer){
     air.update(d,viewer.x,viewer.z,viewer.y)
     // A jump can skip the entire transition in a single frame.
     if(uniforms.level.value>-500&&viewer.y-uniforms.level.value>=mirrorLimit)hideMirror()
   }
   lens.watch(foam(scene,d,t,p,viewer))
 }
 mat.userData.reflect=(r,scene,camera,d,t)=>{
  viewer=camera.position
  uniforms.time.value=t
  uniforms.rain.value=d.wet>.95?1:0
  const {x,z}=camera.position
  const dx=x-oldX,dz=z-oldZ,moved=dx*dx+dz*dz
  if(t<last){last=-3;old=-3}
  if(moved>49||t-old>.84){
   const h=plane(d,x,z)
   if(Math.abs(h-y)>.1||moved>49*49)last=-3
   old=t;oldX=x;oldZ=z;y=h
  }
  // By this height the shader has fully transitioned to the distant
  // surface. A residual planar image must never survive a climb/descent.
  if(y<-500||camera.position.y<y+.12||camera.position.y-y>=mirrorLimit)return hideMirror()
  atlas.update(d,x,z)
  lens.update(r,camera,d)
  camera.updateMatrixWorld()
  camera.getWorldDirection(probe)
  if(camera.position.y-y<5.4)patch.update(scene,d,x+probe.x*2.7,z+probe.z*2.7,y)
  else patch.hide()
  if(t-last<.048&&probe.dot(dir)>.9997)return
  if(moved<.02&&t-last<.22&&probe.dot(dir)>.999992)return
  dir.copy(probe);last=t
  proxy.position.y=y;proxy.updateMatrixWorld()
  // Overscan the planar pass so normal perturbations at the bottom of the
  // image still reflect the bridge instead of the distant sky probe.
  wide.far=camera.far
  wide.matrixWorld.copy(camera.matrixWorld)
  wide.projectionMatrix.copy(camera.projectionMatrix)
  wide.projectionMatrix.elements[0]*=.9
  wide.projectionMatrix.elements[5]*=.847
  mat.visible=false
  try {proxy.onBeforeRender(r,scene,wide)} finally {mat.visible=true}
  uniforms.level.value=y
  uniforms.projector.value.multiplyMatrices(proxy.material.uniforms.textureMatrix.value,inv.copy(proxy.matrixWorld).invert())
 }
 return mat
}
