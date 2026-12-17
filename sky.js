import * as T from "three"
import {rng,clamp} from "./util.js"
// The sky and its reflection use the same angular radiance field. Integrate
// the atmosphere and a layer of water droplets once per weather change.
// Distances inside this shader are in km, not the metres of the street.
const atmosphere=`
 varying vec2 uv0;
 uniform highp sampler3D vapor;
 uniform vec3 light;
 uniform float cover,storm,twilight;
 const float pi=3.14159265359;
 const vec3 molecular=vec3(.00581,.01354,.0331);
 const vec3 aerosol=vec3(.0127,.0132,.0135);
 const vec3 ozone=vec3(.0019,.0042,.0002);
 float column(float mu){
   return .997/(max(.0,mu)+.0265*exp(-max(.0,mu)*15.9));
 }
 float hg(float c,float g){
   float k=1.+g*g-2.*c*g;
   return (1.-g*g)*.07957747/(k*sqrt(k));
 }
 vec3 clearAir(vec3 ray,float mu){
   float cosZ=max(.0,ray.y);
   float path=column(cosZ),angle=column(light.y);
   vec3 extinction=molecular*8.15+aerosol*1.22+ozone*6.35;
   vec3 attenuation=exp(-angle*extinction);
   float stepLen=min(435.,path*45.)/14.;
   vec3 transmission=vec3(1.);
   vec3 source=vec3(0.);
   float pr=.0596831*(1.+mu*mu);
   float pm=.76*hg(mu,.745)+.24*hg(mu,.48);
   float previous=0.;
   for(int a=1;a<=14;a++){
     float s=stepLen*float(a*a)/14.;
     float t=(s+previous)*.5;
     float ds=s-previous;previous=s;
     float h=t*(cosZ+t*.00007848);
     float r=exp(-h/8.15),m=exp(-h/1.22);
     vec3 dr=molecular*r;
     vec3 dm=aerosol*m;
     vec3 loss=exp(-.5*ds*(dr+dm));
     vec3 lit=exp(-angle*((dr+ozone)*8.15+dm*1.22));
     source+=transmission*loss*ds*(dr*pr+dm*.916*pm)*lit;
     transmission*=loss*loss;
   }
   vec3 back=(1.-transmission)*vec3(.077,.143,.27)*(.6+.4*light.y);
   vec3 rgb=source*16.8+back;
   rgb=rgb*vec3(.79,1.,1.24);
   rgb+=pow(max(.0,mu),15.)*.246*attenuation;
   vec3 hazy=mix(vec3(.738,.816,.909),vec3(.19,.254,.344),1.-exp(-cosZ*3.89))+.33*max(.0,mu*mu*mu);
   rgb=mix(rgb,hazy,storm);
   vec3 dusk=mix(vec3(.49,.27,.198),vec3(.034,.064,.148),1.-exp(-cosZ*7.9));
   dusk+=vec3(.93,.298,.103)*pow(max(0.,mu),7.);
   return mix(rgb,dusk,twilight);
 }
 float n(vec3 p){
   return textureLod(vapor,(p+.5)/64.,0.).r;
 }
 float fade;
 float shape(vec3 p,int lod){
   // Temperature inversion at the base, slower falloff at the cloud top.
   float h=(p.y-1.42)*.84;
   if(h<=.0||h>=1.)return .0;
   vec3 v=p+vec3(.153*h,0.,-.107*h)+vec3(7.31,13.07,-1.711);
   float a=n(vec3(v.x*.47,.461,v.z*.47));
   float b=n(v*1.229+vec3(-7.09,3.54,8.1));
   float c=n(v*3.6+vec3(1.,17.63,-3.07));
   float field=.44*a+.36*b+.20*c+cover-.553;
   float envelope=smoothstep(.0,.147,h)*(1.-smoothstep(.387,1.,h));
   field-=.248*(1.-envelope)+.086*h;
   if(field<-.112)return .0;
   field+=.182*(n(v*7.2)-.5);
   if(lod==0)field+=.109*(n(v*16.72)-.5)+fade*(.043*(n(v*36.46)-.5)+.021*(n(v*77.74)-.5));
   return smoothstep(-.012,.194,field)*envelope;
 }
 float shade(vec3 p){
   float z=0.,r=.047,s=.072;
   for(int i=0;i<5;i++){
     z+=shape(p+light*r,1)*s;
     r+=s;s*=1.51;
   }
   return z*19.;
 }
 vec4 skyRay(vec3 eye){
   float mu=clamp(dot(eye,light),-1.,1.);
   vec3 clear=clearAir(eye,mu);
   vec3 solar=mix(vec3(1.47,1.278,1.084),vec3(1.91,.73,.291),1.-smoothstep(.005,.4,light.y));
   solar*=1.-.86*storm;
   solar*=1.-.83*twilight;
   float y=eye.y;
   float altitude=smoothstep(.012,.14,y);
   if(altitude<=.0)return vec4(clear,1.);
   // Very thin ice streaks higher up.
   vec3 ice=vec3(eye.xz*(6.85/max(y,.056)),.67);
   float veil=n(ice*vec3(.427,1.071,.91))*.61+n(ice*vec3(1.09,2.4,.91))*.27+n(ice*4.3)*.12;
   clear=mix(clear,solar*.84,.182*altitude*smoothstep(.535,.859,veil));
   fade=smoothstep(.03,.34,y);
   int steps=int(mix(118.,46.,smoothstep(.012,.43,y)));
   float dt=1.19/(y*float(steps));
   float start=1.42/y;
   float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   float t=start+(.446+.108*dither)*dt;
   vec3 color=vec3(.0);
   float trans=1.;
   float hgFront=hg(mu,.67);
   float forward=.68+.45*hgFront+.19*hg(mu,-.61);
   vec3 sky=mix(vec3(.56,.715,.94),vec3(.211,.244,.326),storm);
   sky=mix(sky,vec3(.104,.104,.172),twilight);
   for(int i=0;i<steps;i++){
     vec3 p=eye*t;
     float rho=shape(p,0);
     if(rho>.001){
       float through=exp(-rho*dt*28.);
       float od=shade(p);
       float soft=exp(-od*.197);
       float direct=exp(-od);
       float angle=(p.y-1.42)*.844;
       float powder=1.-exp(-rho*6.);
       float multiple=(.43*soft+.203*exp(-od*.051))*(.44+.56*powder);
       vec3 scattered=(solar*(direct*forward+multiple)+sky*(.216+angle*.529+.122*soft));
       color+=scattered*(1.-through)*trans;
       trans*=through;
       if(trans<.011)break;
     }
     t+=dt;
   }
   float air=altitude*exp(-.033*max(0.,start-1.5));
   return vec4(mix(clear,clear*trans+color,air),trans);
 }
 void main(){
   float heading=(uv0.x-.5)*(2.*pi);
   float h=uv0.y*uv0.y*(pi*.5);
   vec3 d=vec3(sin(heading)*cos(h),sin(h),cos(heading)*cos(h));
   vec4 ray=skyRay(d);
   gl_FragColor=vec4(ray.rgb/(1.+ray.rgb),ray.a);
 }
`
const sphere=`
 varying vec3 vDir;
 uniform sampler2D hdr;
 uniform vec3 sun,fogLight;
 uniform float brilliance,wind;
 const float pi=3.14159265359;
 void main(){
   vec3 d=normalize(vDir);
   vec3 r=normalize(d+vec3(.82,.0,.61)*sin(wind*.0043)*d.y*.176);
   float alpha=atan(r.x,r.z)/ (2.*pi)+.5;
   float beta=sqrt(asin(clamp(r.y,0.,1.))/(pi*.5));
   vec2 b=vec2(alpha,beta);
   vec2 px=1./vec2(textureSize(hdr,0));
   vec4 sky=texture2D(hdr,b);
   vec2 e=px*vec2(.787,.991);
   vec4 sample4=texture2D(hdr,b+e)+texture2D(hdr,b-e)
               +texture2D(hdr,b+vec2(e.x,-e.y))+texture2D(hdr,b+vec2(-e.x,e.y));
   float low=1.-smoothstep(.18,.689,d.y);
   sky=mix(sky,sample4*.25,.419+.328*low);
   vec3 field=sky.rgb/max(1.-sky.rgb,.001);
   float g=clamp(dot(d,sun),0.,1.);
   float disc=smoothstep(.999976,.999994,g);
   field+=vec3(1.,.817,.623)*brilliance*sky.a*(26.*disc+.42*pow(g,1800.)+2.42*pow(g,12600.));
   field=mix(fogLight,field,smoothstep(-.119,.061,d.y));
   gl_FragColor=vec4(field,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
export function sky(scene,dir,renderer){
 const seed=rng(7478)
 const data=new Uint8Array(64**3)
 for(let i=0;i<data.length;i++)data[i]=seed()*256
 const tex=new T.Data3DTexture(data,64,64,64)
 tex.format=T.RedFormat;tex.needsUpdate=true
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping
 const width=Math.min(renderer.capabilities.maxTextureSize,3072)
 const panorama=new T.WebGLRenderTarget(width,Math.ceil(width*.318),{
  depthBuffer:false,type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
  wrapS:T.RepeatWrapping,minFilter:T.LinearFilter,magFilter:T.LinearFilter
 })
 const uniforms={vapor:{value:tex},light:{value:dir},cover:{value:.05},storm:{value:0},twilight:{value:0}}
 const forge=new T.ShaderMaterial({
  uniforms,
  vertexShader:`varying vec2 uv0; void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,.5,1.);}`,
  fragmentShader:atmosphere,
  depthTest:false,depthWrite:false,toneMapped:false
 })
 const panel=new T.Mesh(new T.PlaneGeometry(2,2),forge)
 panel.frustumCulled=false
 const lens=new T.OrthographicCamera(-1,1,1,-1,.1,2)
 const wind={value:0},brilliance={value:1}
 const mat=new T.ShaderMaterial({
  uniforms:{hdr:{value:panorama.texture},sun:{value:dir},fogLight:{value:scene.fog.color},wind,brilliance},
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 vDir;
   void main(){vDir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w;}`,
  fragmentShader:sphere
 })
 const mesh=new T.Mesh(new T.SphereGeometry(12,48,20),mat)
 mesh.frustumCulled=false;mesh.renderOrder=990;scene.add(mesh)
 function bake(cover=.015,storm=0,evening=0){
  uniforms.cover.value=cover;uniforms.storm.value=storm;uniforms.twilight.value=evening
  brilliance.value=(1-storm*.99)*(1-evening*.964)
  const target=renderer.getRenderTarget()
  renderer.setRenderTarget(panorama)
  renderer.render(panel,lens)
  renderer.setRenderTarget(target)
 }
 bake()
 return {wind,bake,panorama,uniforms}
}
