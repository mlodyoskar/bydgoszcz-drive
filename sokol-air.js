import * as T from "three"
import {clamp,rng} from "./util.js"

// Airborne droplets streak through the peripheral view. A single instanced
// strip follows each droplet, using the pilot's actual velocity and a short
// shutter interval. Depth testing hides the streaks behind buildings.
const vertex=`
 attribute vec4 spray;
 uniform float travelled,exposure,gain,plasma;
 uniform vec3 axis,right,vertical;
 uniform vec2 pixel;
 varying vec2 uvTrail;
 varying float brightness;
 void main(){
   float along=mod(spray.z-travelled,48.);
   vec3 drift=spray.x*right+spray.y*vertical;
   vec3 at=axis*(along+2.2)+drift;
   vec3 local=mat3(viewMatrix)*at;
   vec4 head=projectionMatrix*vec4(local,1.);
   vec4 tail=projectionMatrix*vec4(local+mat3(viewMatrix)*axis*exposure*spray.w,1.);
   vec2 v=head.xy/max(.01,head.w)-tail.xy/max(.01,tail.w);
   vec2 side=vec2(-v.y/pixel.y,v.x/pixel.x);
   side/=max(.01,length(side));
   vec4 q=mix(head,tail,position.x);
   vec2 ndc=q.xy/max(.01,q.w);
   q.xy+=position.y*side*pixel*(.56+.56*spray.w)*q.w;
   uvTrail=position.xy;
   brightness=gain*smoothstep(0.,2.8,along)*(1.-smoothstep(24.,46.,along))
     *smoothstep(.39,.89,length(ndc))*smoothstep(.012,.065,length(v))
     *smoothstep(1.8,4.2,head.w);
   gl_Position=q;
 }`
const fragment=`
 varying vec2 uvTrail;
 varying float brightness;
 uniform float plasma;
 void main(){
   float t=uvTrail.x;
   float fade=(1.-abs(uvTrail.y))*smoothstep(.0,.14,t)*(1.-smoothstep(.16,1.,t));
   vec3 tint=mix(vec3(.74,.884,1.),mix(vec3(.26,.86,1.),vec3(.85,.53,1.),t),plasma);
   gl_FragColor=vec4(tint,fade*brightness);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
function create(scene){
 const g=new T.InstancedBufferGeometry()
 g.setAttribute("position",new T.Float32BufferAttribute([0,-1,0,1,-1,0,0,1,0,1,1,0],3))
 g.setIndex([0,1,2,2,1,3])
 const random=rng(439252),n=148,seed=new Float32Array(4*n)
 for(let i=0;i<n;i++){
  const a=random()*Math.PI*2,r=2.3+Math.sqrt(random())*13
  seed.set([r*Math.cos(a)*1.32,r*Math.sin(a),48*random(),.47+.72*random()],4*i)
 }
 g.setAttribute("spray",new T.InstancedBufferAttribute(seed,4))
 g.instanceCount=n
 const u={plasma:{value:0},axis:{value:new T.Vector3()},right:{value:new T.Vector3()},vertical:{value:new T.Vector3()},
  pixel:{value:new T.Vector2()},travelled:{value:0},exposure:{value:0},gain:{value:0}}
 const shader=new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:fragment,
   side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 shader.forceSinglePass=true
 const mesh=new T.Mesh(g,shader)
 mesh.visible=mesh.frustumCulled=false
 mesh.renderOrder=19
 mesh.name="Sokół · pęd powietrza"
 scene.add(mesh)
 return {mesh,u}
}
export function airstream(scene,renderer){
 let spray
 const reduce=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")
 return function stream(s,dt,rain){
   if(!s||s.speed<89||reduce?.matches)return
   const {mesh,u}=spray??=create(scene)
   const speed=clamp((s.speed-89)/86,0,1)
   const length=Math.hypot(s.vx,s.vy,s.vz)
   const {width,height}=renderer.domElement
   u.axis.value.set(s.vx,s.vy,s.vz).normalize()
   u.right.value.set(-s.vz,0,s.vx).normalize()
   u.vertical.value.crossVectors(u.right.value,u.axis.value)
   u.pixel.value.set(2/width,2/height)
   u.travelled.value=(u.travelled.value+length*dt)%48
   u.exposure.value=.012*length
   u.plasma.value=s.hyper||0
   u.gain.value=(rain?.319:.186)*speed*(1+.64*u.plasma.value)
   mesh.visible=true
   return mesh
 }
}
