import * as T from "three"
import {Reflector} from "three/examples/jsm/objects/Reflector.js"
import {rng,clamp,near,contains} from "./util.js"
// Periodic slope fields carried by the current and by the surface wind. Using
// gradients instead of a normal sampled from the sky keeps the ripples stable.
function slopes(){
 const size=256,n=size*size,grid=new Float32Array(n),data=new Uint8Array(n*2),rand=rng(4113)
 for(let scale of [8,16,32,64,128]){
  const values=Float32Array.from({length:scale*scale},()=>rand()-.5)
  function f(x,y){return values[(x%scale)+scale*(y%scale)]}
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    let x=i*scale/size,y=j*scale/size,X=x|0,Y=y|0,u=x-X,v=y-Y
    u*=u*(3-2*u);v*=v*(3-2*v)
    grid[i+size*j]+=((1-v)*((1-u)*f(X,Y)+u*f(X+1,Y))+v*((1-u)*f(X,Y+1)+u*f(X+1,Y+1)))*Math.pow(8/scale,.85)
  }
 }
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const k=(i+j*size)*2
  data[k]=clamp(128+823*(grid[((i+1)&255)+j*size]-grid[((i-1)&255)+j*size]),0,255)
  data[k+1]=clamp(128+823*(grid[i+((j+1)&255)*size]-grid[i+((j-1)&255)*size]),0,255)
 }
 const t=new T.DataTexture(data,size,size,T.RGFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 return t
}
export function river(env){
 let proxy=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:840,textureHeight:480,multisample:0,clipBias:.001})
 proxy.rotation.x=-Math.PI*.5
 const uniforms={
  time:{value:0},bright:{value:1},env:{value:env},waves:{value:slopes()},mirror:{value:proxy.getRenderTarget().texture},
  level:{value:-900},projector:{value:new T.Matrix4()},sun:{value:new T.Vector3(.91,.56,-.39).normalize()},
  haze:{value:new T.Color(0xd3e0ee)}
 }
 const mat=new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,
  vertexShader:`
  varying vec3 wp;varying vec4 proj;
  uniform mat4 projector;
  void main(){wp=position;proj=projector*vec4(wp,1.);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:`
  uniform samplerCube env;
  uniform sampler2D waves,mirror;
  uniform vec3 sun,haze;
  uniform float time,level,bright;
  varying vec3 wp;varying vec4 proj;
  vec2 slope(vec2 p){return texture2D(waves,p).rg-.5;}
  void main(){
   vec3 path=wp-cameraPosition;
   float l=max(length(path),.1);
   vec3 d=path/l;
   float t=time;
   vec2 p=wp.xz;
   vec2 uv=proj.xy/max(.01,proj.w);
   vec2 n=slope(p*vec2(.055,.105)+t*vec2(-.024,.018))
      +.72*slope((mat2(.8,.6,-.6,.8)*p)*.125+vec2(-.037,-.014)*t)
      +.32*slope(p.yx*vec2(.27,.2)-vec2(.058,.071)*t)
      +.41*slope(p*.017+vec2(-.005,.011)*t);
   vec3 N=normalize(vec3(n.x*.116,1.,n.y*.122));
   vec3 r=reflect(d,N);
   vec2 offs=vec2(dot(n,viewMatrix[0].xz),dot(n,normalize(vec2(.001)+d.xz)));
   vec2 perturbed=uv+offs*vec2(.035,.087)*clamp(33./l,.2,1.7);
   vec2 border=smoothstep(vec2(.0),vec2(.037),min(perturbed,vec2(1.)-perturbed));
   float usePlane=(1.-smoothstep(.15,.83,abs(wp.y-level)))*border.x*border.y;
   vec3 fallback=textureLod(env,r,2.1).rgb;
   vec3 reflected=mix(fallback,texture2D(mirror,clamp(perturbed,vec2(.001),vec2(.999))).rgb,usePlane);
   float f=pow(clamp(1.-abs(dot(N,d)),.0,1.),4.48);
   float turbidity=.78+.15*n.x+.18*n.y;
   vec3 deep=mix(vec3(.016,.052,.044),vec3(.034,.121,.109),turbidity);
   float solar=pow(max(0.,dot(r,sun)),1459.);
   vec3 color=mix(deep*(.52+.48*bright),reflected*vec3(.67,.75,.78),.25+.58*f)+vec3(3.43,2.65,1.81)*solar*bright;
   color=mix(color,haze,1.-exp(-.0000099*l*l));
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 })
 let old=-3,oldX=Infinity,oldZ=Infinity,last=-3,y=-900,dir=new T.Vector3(),probe=new T.Vector3(),inv=new T.Matrix4()
 function plane(d,x,z){
  let dist=145*145,level=-900
  let seen=new Set()
  d.cover(x-145,z-145,x+145,z+145,c=>{
   for(let a of c.water){
    if(seen.has(a))continue
    seen.add(a)
    let [l,t,r,b]=a.bounds
    if(Math.max(0,l-x,x-r)**2+Math.max(0,t-z,z-b)**2>dist)continue
    let p=a[1]
    if(contains(x,z,p)){level=a.y;dist=0;continue}
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
     const ds=near(x,z,p[i],p[i+1],p[j],p[j+1]).d
     if(ds<dist){dist=ds;level=a.y}
    }
   }
  })
  return level
 }
 mat.userData.reflect=(r,scene,camera,d,t)=>{
  uniforms.time.value=t
  const {x,z}=camera.position
  let dx=x-oldX,dz=z-oldZ
  let moved=dx*dx+dz*dz
  if(t<last){last=-3;old=-3}
  if(moved>49||t-old>.84){
   let h=plane(d,x,z)
   if(Math.abs(h-y)>.1||moved>49*49)last=-3
   old=t;oldX=x;oldZ=z;y=h
  }
  if(y<-500||camera.position.y<y+.12){uniforms.level.value=-900;return}
  camera.updateMatrixWorld()
  camera.getWorldDirection(probe)
  if(t-last<.048&&probe.dot(dir)>.9997)return
  if(moved<.02&&t-last<.22&&probe.dot(dir)>.999992)return
  dir.copy(probe);last=t
  proxy.position.y=y;proxy.updateMatrixWorld()
  mat.visible=false
  proxy.onBeforeRender(r,scene,camera)
  mat.visible=true
  uniforms.level.value=y
  uniforms.projector.value.multiplyMatrices(proxy.material.uniforms.textureMatrix.value,inv.copy(proxy.matrixWorld).invert())
 }
 return mat
}
