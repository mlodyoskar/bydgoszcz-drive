import * as T from 'three'

// Both volumes share one draw. The radial pressure oscillation tapers
// downstream, and the final part of the plume is deflected by airspeed.
const vertexShader=`
uniform vec3 origins[2],axes[2];
uniform float clock,power,turbo,drift,lit[2];
varying vec4 stream;
varying float ignition;
void main(){
 float u=position.x,phi=position.y;
 int j=int(mod(position.z,2.)+.01);
 ignition=lit[j];
 vec3 dir=axes[j];
 vec3 X=normalize(cross(vec3(0.,0.,1.),dir));
 vec3 Z=cross(dir,X);
 float phase=clock*42.+position.z*2.1;
 float pulsation=1.+.037*sin(phase)+.022*cos(phase*1.63);
 float length=(.185+.665*power+.48*turbo)*pulsation*ignition;
 float ripple=sin(u*26.-clock*4.8);
 float radius=.061*(1.-.73*u+.06*ripple+.16*u*sin(4.*phi+phase+u*21.));
 vec3 radial=X*cos(phi)+Z*sin(phi);
 if(position.z>=2.0){
  // Incandescent flame holder recessed inside the nozzle.
  vec3 burner=origins[j]-.045*dir+u*.064*radial;
  stream=vec4(u,0.,0.,-1.);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(burner,1.);
  return;
 }
 vec3 point=origins[j]+dir*(u*length-.006)+radius*radial;
 point.z+=drift*u*u*length;
 vec4 eye=modelViewMatrix*vec4(point,1.);
 float depth=abs(dot(normalize(normalMatrix*radial),normalize(-eye.xyz)));
 stream=vec4(u,ripple,cos(phi*4.+u*31.-phase*1.5),depth);
 gl_Position=projectionMatrix*eye;
}`
const fragmentShader=`
uniform float power,turbo;
varying vec4 stream;
varying float ignition;
void main(){
 float u=stream.x;
 float shock=pow(max(0.,-stream.y),3.);
 float wave=.85+.37*shock+.17*stream.z;
 float core=stream.w*stream.w;
 float hot=exp(-19.*u)+.072*core*(1.-u);
 vec3 cold=mix(vec3(.002,.19,1.21),vec3(.003,.56,1.97),turbo);
 vec3 color=mix(cold,vec3(3.1,1.67,.67),hot)+vec3(.08,.38,.95)*shock;
 float alpha=(.48+power*.34)*wave*(1.-smoothstep(.013,1.,u))*(1.-.57*u)*(.07+core*.93);
 if(stream.w<0.){
  float ring=exp(-abs(u-.76)*9.);
  color=mix(vec3(2.4,.33,.041),vec3(.27,1.21,3.8),.16+turbo*.66)*(.44+ring*3.)*power;
  alpha=.92;
 }
 gl_FragColor=vec4(color,alpha*ignition);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function exhaust(root,remote){
 const nx=remote?7:13,ny=remote?12:32
 const points=[],indices=[]
 for(let j=0;j<2;j++)for(let v=0;v<=ny;v++)for(let i=0;i<nx;i++){
  const p=points.length/3
  points.push(v/ny,i*Math.PI*2/nx,j)
  if(v<ny){
   const q=p+(i===nx-1?1-nx:1)
   indices.push(p,p+nx,q,q,p+nx,q+nx)
  }
 }
 for(let j=2;j<4;j++)for(let i=0;i<nx;i++){
  const p=points.length/3
  points.push(0,0,j,1,i*Math.PI*2/nx,j,1,(i+1)*Math.PI*2/nx,j)
  indices.push(p,p+1,p+2)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setIndex(indices)
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,-.8,0),1.53)
 const pair=()=>({value:[new T.Vector3(),new T.Vector3()]})
 const uniforms={lit:{value:[0,0]},origins:pair(),axes:pair(),clock:{value:0},power:{value:0},turbo:{value:0},drift:{value:0}}
 const shader=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,
  depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.NormalBlending})
 const plume=new T.Mesh(geo,shader)
 plume.name='Strumienie obu dysz'
 root.add(plume)
 function step(nozzles,time,thrust,boost,s){
  for(let i=0;i<2;i++){
   uniforms.origins.value[i].copy(nozzles[i].tip)
   uniforms.axes.value[i].copy(nozzles[i].axis)
   // During a head-down recovery the turbines spool up only as the
   // pilot swings the nozzles below the horizon.
   const tilt=Math.max(0,Math.min(1,-nozzles[i].direction.y*1.72))
   uniforms.lit.value[i]=tilt*tilt*(3-2*tilt)
  }
  plume.visible=uniforms.lit.value[0]+uniforms.lit.value[1]>.005
  uniforms.clock.value=time%1000
  uniforms.power.value=thrust
  uniforms.turbo.value=boost
  uniforms.drift.value=.008*((s.vx||0)*Math.sin(s.a||0)-(s.vz||0)*Math.cos(s.a||0))
 }
 return {step}
}
