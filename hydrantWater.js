import * as T from "three"
import {hash,rng} from "./util.js"

// Ballistic ribbons become smaller, nearly spherical drops at the apex.
// Their projected length follows their apparent velocity, including when
// the player views the fountain from above. Each plume is one draw call.
const vertex=`
 attribute vec4 spray;
 uniform float elapsed;
 varying vec2 offset;
 varying float opacity;
 varying float flash;
 void main(){
  float t=mod(elapsed+spray.x*2.19,2.19);
  float launch=elapsed-t;
  float pressure=1.-smoothstep(5.52,7.63,launch);
  float mist=step(.826,spray.z),core=1.-step(.304,spray.z);
  float angle=spray.y*6.2831853;
  vec2 dir=vec2(cos(angle),sin(angle));
  float spread=(.054+.86*pow(spray.z,2.1)+.14*spray.w)*pressure;
  float v=(6.62+2.42*spray.w-.57*mist+.283*sin(launch*13.))*pressure;
  vec3 velocity=vec3(dir.x*spread,v,dir.y*spread);
  float impact=2.*v/9.81;
  vec3 c=velocity*t;
  c.y-=4.905*t*t;
  c.xz+=dir*.034+vec2(.124,-.072)*t*t;
  velocity.y-=9.81*t;
  vec2 ripple=vec2(sin(launch*24.+1.8*c.y),cos(launch*15.+c.y));
  c.xz+=ripple*(.09*t+.037*c.y);
  float off=0.;
  float landed=step(impact,t);
  if(landed>.5){
   float s=t-impact;
   float rebound=(.52+spray.w*1.35)*pressure;
   c.y=s*(rebound-4.905*s);
   c.xz+=dir*s*1.35;
   velocity.y=rebound-9.81*s;
   off=1.-step(0.,c.y);
  }
  c.y+=.083;
  vec4 eye=modelViewMatrix*vec4(c,1.);
  vec3 relative=mat3(modelViewMatrix)*velocity;
  vec2 axis=relative.xy+relative.z*eye.xy/max(.01,-eye.z);
  vec2 tangent=normalize(axis+vec2(.0001,.0003));
  float size=(.006+spray.w*.013+mist*.066+core*.015);
  size+=.00029*max(0.,-eye.z-12.);
  float streak=.48*min(.28,length(axis)*.023)*(1.-.91*mist);
  vec2 radius=vec2(size,size+streak+core*.032);
  eye.xy+=(position.x*radius.x*vec2(tangent.y,-tangent.x)+position.y*radius.y*tangent);
  gl_Position=projectionMatrix*eye;
  offset=position.xy;
  opacity=(.54-mist*.439+core*.165)*(1.-.16*landed)*min(1.,pressure*3.);
  flash=fract(spray.w*93.6+.098*sin(elapsed*13.4+angle));
  if(launch<0.||pressure<.062||off>.5)gl_Position=vec4(2.,2.,2.,1.);
 }`
const fragment=`
 uniform vec3 skyLight;
 varying vec2 offset;
 varying float opacity;
 varying float flash;
 void main(){
  float rr=dot(offset,offset);
  float a=1.-smoothstep(.012,.98,rr);
  float rim=exp(-19.*dot(offset+vec2(.28,-.16),offset+vec2(.28,-.16)));
  vec3 col=mix(vec3(.096,.235,.31),vec3(.84,.966,1.),flash);
  col+=rim*(.37+1.6*pow(flash,8.));
  gl_FragColor=vec4(col*(.095+1.38*skyLight),a*opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
function drops(seed){
 const g=new T.InstancedBufferGeometry()
 g.setIndex([0,1,2,0,2,3])
 g.setAttribute("position",new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 const n=2632,seeds=new Float32Array(n*4),rand=rng(seed)
 for(let i=0;i<seeds.length;i+=4){
  seeds[i]=i/seeds.length
  seeds[i+1]=rand();seeds[i+2]=rand();seeds[i+3]=rand()
 }
 g.setAttribute("spray",new T.InstancedBufferAttribute(seeds,4))
 g.instanceCount=n
 return g
}
// Conform the dark, spreading wet patch to pavement and kerb heights.
function conform(g,d,x,y,z){
 const a=g.attributes.position
 for(let i=0;i<a.count;i++){
   const X=x+a.getX(i),Z=z+a.getZ(i)
   const level=(d.drawY?.(X,Z)??d.ground(X,Z))+(d.kerb?.(X,Z)||0)
   a.setY(i,level-y+.054)
 }
 a.needsUpdate=true
}
const puddle=`
 varying vec2 coord;
 void main(){
  coord=position.xz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const wet=`
 varying vec2 coord;
 uniform float elapsed;
 uniform vec3 skyLight;
 void main(){
  vec2 p=coord*vec2(.92,1.12);
  float r=length(p)+.066*sin(12.*p.x+sin(7.*p.y))+.048*cos(11.*p.y+sin(17.*p.x));
  float a=(1.-smoothstep(0.,.61,r-.08-1.08*(1.-exp(-.51*elapsed))))*(1.-smoothstep(10.,17.,elapsed));
  float wave=pow(.5+.5*cos(r*29.-elapsed*14.),12.)*(1.-smoothstep(5.5,8.,elapsed));
  vec3 col=mix(vec3(.011,.026,.043),skyLight,.056+wave*.195);
  gl_FragColor=vec4(col,a*.49);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`

export function hydrantWater(scene,d){
 const active=[]
 let spare
 function create(){
  const elapsed={value:0},uniforms={elapsed,skyLight:{value:scene.fog?.color||new T.Color(.74,.82,.92)}}
  const node=(g,vert,frag,order)=>{
   const m=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,transparent:true,
      depthWrite:false,polygonOffset:order===2,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
   const o=new T.Mesh(g,m)
   o.frustumCulled=false;o.renderOrder=order
   return o
  }
  const stream=node(drops(hash(316,202)),vertex,fragment,3)
  stream.name="Woda z hydrantu"
  const patch=node(new T.PlaneGeometry(3.88,3.88,18,18).rotateX(-Math.PI*.5),puddle,wet,2)
  patch.name="Mokra nawierzchnia"
  return {elapsed,stream,puddle:patch}
 }
 // Exercise the real material variants during the initial loading frame,
 // then reuse the pair. Both meshes are outside the city and cast no shadow.
 function prime(){
  const entry=spare??=create()
  for(const node of [entry.stream,entry.puddle]){
    node.position.set(0,-20000,0)
    scene.add(node)
  }
  return ()=>scene.remove(entry.stream,entry.puddle)
 }
 function remove(i){
  const entry=active[i]
  for(const node of [entry.stream,entry.puddle]){
    scene.remove(node)
    if(spare){
      node.material.dispose()
      node.geometry.dispose()
    }
  }
  spare??=entry
  active.splice(i,1)
 }
 function release(h){
  const {x,z}=h
  const y=Math.max(d.ground(x,z),d.drawY?.(x,z)??h.y)+(d.kerb?.(x,z)||0)
  if(active.length>=4)remove(0)
  const entry=spare||create()
  spare=null
  entry.elapsed.value=0
  conform(entry.puddle.geometry,d,x,y,z)
  for(const node of [entry.stream,entry.puddle]){
   node.position.set(x,y,z);node.visible=true
   scene.add(node)
  }
  active.push(entry)
 }
 function update(dt,p){
  for(let i=active.length-1;i>=0;i--){
    const {elapsed,stream,puddle}=active[i],v=stream.position
    elapsed.value+=dt
    const dist=Math.hypot(p.x-v.x,p.z-v.z)
    if(elapsed.value>17||dist>387){remove(i);continue}
    stream.visible=dist<178&&elapsed.value<8.4
    puddle.visible=dist<109
  }
 }
 return {prime,release,update,clear(){while(active.length)remove(active.length-1)}}
}

