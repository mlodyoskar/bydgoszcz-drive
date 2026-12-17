import * as T from "three"
import {group,batch,tools} from "./coach.js"
import {TAU} from "./util.js"
// Both the rubber blades and the clear area on the glass use the same
// cycle. Only precipitation accumulated since the last pass can be seen.
export function wipers(body,m){
 let hinges=[]
 for(let x of [-.612,.006]){
   const base=group(body,x,.851,-1.153)
   base.rotation.x=1.061
   const hinge=group(base)
   const {box,tube,disc}=tools(hinge)
   disc(m.seal,0,0,.0,.017,.024,hinge,'z',11)
   tube(m.trim,[[0,0,.0],[.12,.021,.0],[.276,.003,.012],[.391,.0,.013]],.0083,hinge,6,9)
   box(m.seal,.393,.0,.012,.054,.019,.016,.005)
   tube(m.seal,[[.115,.0,.0],[.36,0,.014],[.605,.0,.006],[.661,0,-.002]],.008,hinge,6,13)
   box(m.black,.405,.0,.018,.525,.007,.008,.003)
   batch(hinge,false)
   hinges.push(hinge)
 }
 return function update(on,time){
   let u=(time*.915)%1
   let f=on&&u<.766?.5-.5*Math.cos(TAU*u/.766):0
   for(let q of hinges)q.rotation.z=.057+1.48*f
 }
}
export const windWet=`
 uniform float drivingRain;
 uniform mat3 bodyFrame;
 float clearAge(vec2 p,float t){
   float r=length(p);
   float theta=(atan(p.y,p.x)-.057)/1.48;
   if(theta<0.||theta>1.||r<.114||r>.669)return 3.;
   float pass=.766*acos(clamp(1.-2.*theta,-1.,1.))/6.28318530718;
   float last=min(fract(t-pass),fract(t-.766+pass));
   return last;
 }
 vec4 condensation(vec2 pos,float tiled,float t,float age,float sparkle){
   vec2 scaled=pos*tiled;
   vec2 cell=floor(scaled);
   float id=chance(cell);
   float interval=.71+2.31*id;
   float born=fract(t/interval+chance(cell+4.32))*interval;
   if(born>=age)return vec4(.0);
   vec2 local=fract(scaled)-.5;
   vec2 center=vec2(chance(cell+1.8),chance(cell-4.9))-.5;
   local-=center*.72;
   local.y+=.043*born;
   float rad=(.038+.133*pow(chance(cell+.337),2.72))*(.36+.64*smoothstep(0.,.04,born));
   local.y*=.82;
   vec2 normal=local/rad;
   float r=length(normal),w=1.-smoothstep(.68,1.052,r);
   float light=smoothstep(.663,1.192,dot(normal,vec2(.76,.635)));
   return vec4(normal*w,w,w*light*1.4)*sparkle;
 }
 vec3 throughGlass(vec3 color,vec2 uv,float z){
   vec3 dir=bodyFrame*vec3((uv*2.-1.)*lens,-1.);
   vec3 seat=vec3(-.376,1.116,.218);
   vec3 normal=vec3(.0,.873,-.489);
   float cosine=dot(normal,dir);
   float distance=(1.298-dot(normal,seat))/max(.001,cosine);
   vec3 point=seat+distance*dir;
   vec2 p=vec2(point.x,(point.z+1.153)*1.146);
   float x=abs(p.x),width=.772-.107*p.y;
   if(x>width||p.y<.0||p.y>.963||z<distance-.083)return color;
   float t=timeRain*.915;
   float age=min(clearAge(p-vec2(-.612,0.),t),clearAge(p-vec2(.006,0.),t));
   float trails=sin(931.*length(p+vec2(.612,0.)))*.5+.5;
   float streak=(1.-smoothstep(.01,.161,age))*trails;
   vec4 drops=condensation(p,29.,t,age,1.);
   drops+=condensation(p*vec2(1.031,1.),62.,t+.386,age,.78);
   drops+=condensation(p*vec2(.94,1.),104.,t+.91,age,.54);
   float mask=clamp(drops.z,0.,1.);
   vec2 warp=drops.xy*vec2(.014,.026);
   vec3 refraction=texture2D(image,clamp(uv+warp,.001,.999)).rgb;
   vec3 film=vec3(.253,.31,.351)*streak*.072+vec3(.746,.891,1.)*drops.a;
   return mix(color,refraction*.75+vec3(.044,.067,.088),mask*.87)+film;
 }
`
