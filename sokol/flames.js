import * as T from "three"

// All five afterburners, their ignition flares and ejected embers travel
// in the same transparent pass. The outlets stay fixed to the skeleton.
// View-facing strips give each jet a resolved transverse temperature
// profile even when the camera is just a few degrees off its axis.
const vertexShader=`
 uniform vec3 tip[5],axis[5];
 uniform float time,power;
 attribute float mode;
 varying vec2 uvJet;
 varying vec3 fire;
 varying float kind;

 float hash(float x){return fract(sin(x*12.98+5.416)*3927.31);}
 void main(){
   int i=int(position.z+.01);
   float j=position.z;
   float fuel=smoothstep(.17+.023*j,.847,power);
   float t=time*2.35+j*3.721;
   float L=i==0?2.04:(i<3?.956:1.168);
   float R=i==0?.127:(i<3?.039:.048);
   L*=(.15+.85*fuel)*(.982+.023*sin(t*24.)+.042*sin(t*13.7));
   R*=.43+.57*fuel;
   vec3 N=normalize(normalMatrix*axis[i]);
   vec3 eye=(modelViewMatrix*vec4(tip[i],1.)).xyz;
   vec3 crossEye=cross(N,normalize(eye));
   float view=length(crossEye);
   vec3 right=view>.0001?crossEye/view:vec3(1.,0.,0.);
   vec3 around=cross(right,N);
   uvJet=position.xy;kind=mode;
   fire=vec3(t,fuel,1.);
   if(mode<.5){
     float u=position.x;
     float bend=sin(21.*u-t*18.)*.145+cos(6.7*u-t*5.)*.156;
     eye+=N*(u*L-.004)+right*R*(2.45*position.y+bend*u);
     fire.z=.14+.86*smoothstep(.032,.38,view);
   }else if(mode<1.5){
     eye.xy+=position.xy*R*2.36;
     eye.z+=R*.12;
   }else{
     float id=mode+37.537*j;
     float seed=hash(id);
     float a=fract(time*(3.+2.63*seed)+seed*91.);
     float spark=hash(id+floor(time*(3.+2.63*seed)+seed*91.));
     float phi=31.42*spark+1.6*a;
     float span=(1.03+seed*3.2)*a+.66;
     vec3 offset=(sin(phi)*right+cos(phi)*around)*R*span;
     float dist=a*L*(.37+.97*spark);
     eye+=N*dist+offset;
     float scale=i==0?1.18:.82;
     eye+=N*position.x*(.018+.056*seed)*scale+right*(.003+.004*seed)*position.y*scale;
     fire.z=smoothstep(.04,.22,a)*(1.-smoothstep(.41,1.,a));
   }
   gl_Position=projectionMatrix*vec4(eye,1.);
 }`

const fragmentShader=`
 varying vec2 uvJet;
 varying vec3 fire;
 varying float kind;

 float noise(vec2 p){
   vec3 k=fract(p.xyx*vec3(.1031,.1021,.0973));
   k+=dot(k,k.yzx+33.33);
   return fract((k.x+k.y)*k.z);
 }
 float field(vec2 p){
   vec2 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   float a=mix(noise(i),noise(i+vec2(1.,0.)),f.x);
   float b=mix(noise(i+vec2(0.,1.)),noise(i+1.),f.x);
   return mix(a,b,f.y)-.5;
 }
 void main(){
   float a=0.;
   vec3 color=vec3(0.);
   if(kind<.5){
     float t=fire.x,u=clamp(uvJet.x,0.,1.);
     vec2 p=vec2(u*8.-t*11.,uvJet.y*6.2-t*.47);
     float eddy=field(p)+.43*field(2.84*p-t);
     float r=abs(uvJet.y*2.45);
     float pulse=sin(35.*u-t*.39);
     float width=.94+.15*pulse+.277*sin(u*3.14159)+(.29+u*1.25)*eddy;
     float radial=r/max(.26,width*(1.-u*.69));
     float fade=1.-smoothstep(.19,1.,u-.197*eddy);
     float veil=exp(-1.28*radial*radial);
     float core=(1.-smoothstep(.23,.645,radial))*(1.-smoothstep(.32,.89,u-.271*eddy));
     float diamond=pow(max(0.,-pulse),3.)*exp(-8.*radial*radial);
     float hot=clamp(.19*core+diamond*(1.-u)+exp(-16.*u),0.,1.);
     vec3 copper=mix(vec3(1.64,.065,.008),vec3(3.57,.412,.027),veil);
     vec3 blue=mix(vec3(.066,.853,2.472),vec3(1.96,3.64,4.78),hot);
     color=mix(copper,blue,smoothstep(.093,.624,core));
     a=fade*(.99*veil+.196*core+.137*exp(-.53*r*r));
   }else if(kind<1.5){
     float r=length(uvJet);
     color=mix(vec3(3.1,.321,.017),vec3(1.47,3.009,4.61),1.-smoothstep(.236,.457,r));
     a=exp(-4.3*r*r)*.417+(1.-smoothstep(.273,.46,r))*.598;
   }else{
     color=mix(vec3(4.2,1.43,.133),vec3(2.83,.123,.009),uvJet.x*.5+.5);
     a=(1.-smoothstep(.29,1.,length(uvJet)))*(1.-smoothstep(-.4,.95,uvJet.x)*.71);
   }
   gl_FragColor=vec4(color,clamp(a,0.,1.)*fire.y*fire.z);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`

export function flames(root,ports,remote){
 const pts=[],roles=[],idx=[]
 function strip(i,mode,n){
  for(let k=0;k<=n;k++){
   const j=roles.length,u=k/n
   for(let h of [-1,1]){
    pts.push(mode?u*2-1:u,h,i)
    roles.push(mode)
   }
   if(k<n)idx.push(j,j+1,j+2,j+2,j+1,j+3)
  }
 }
 for(let i=0;i<5;i++){
  strip(i,0,remote?4:14)
  strip(i,1,1)
  for(let j=0;j<(remote?2:i?11:35);j++)strip(i,2+j,1)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute("position",new T.Float32BufferAttribute(pts,3))
 geometry.setAttribute("mode",new T.Float32BufferAttribute(roles,1))
 geometry.setIndex(idx)
 geometry.boundingSphere=new T.Sphere(new T.Vector3(),3.4)
 const uniforms={
  time:{value:0},power:{value:0},
  tip:{value:ports.map(p=>p.tip)},axis:{value:ports.map(p=>p.axis)}
 }
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:true,
  side:T.DoubleSide,forceSinglePass:true,depthWrite:false})
 const plume=new T.Mesh(geometry,mat)
 root.add(plume)
 plume.name="Dopalacze drugiego stopnia"
 plume.visible=false
 function update(time,power,age){
  uniforms.time.value=time%180
  uniforms.power.value=power
  plume.visible=power>.17&&age>.126
 }
 function reset(){plume.visible=false}
 function dispose(){mat.dispose();geometry.dispose()}
 return {update,reset,dispose}
}
