// Only road materials write less than one into the opaque HDR alpha
// channel. It carries a film thickness estimate, including the worn
// aggregate of each individual puddle. Trace the visible street and
// reserve a blurred view of the probe for disocclusions at the frame edge.
export const wetRoad=`
 uniform vec2 lens;
 uniform mat3 viewAxes;
 uniform samplerCube fallbackSky;
 uniform float wet,timeRain;
 float wetNoise(vec2 p);

 vec3 viewPoint(vec2 q,float z){
    return vec3((q*2.-1.)*z*lens,-z);
 }
 float chance(vec2 p){
   vec3 v=fract(p.xyx*vec3(.1321,.1031,.1463));
   v+=dot(v,v.zxy+34.89);
   return fract((v.x+v.z)*v.y);
 }
 float wetNoise(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(chance(i),chance(i+vec2(1.,0.)),f.x),mix(chance(i+vec2(0.,1.)),chance(i+1.),f.x),f.y);
 }
 vec2 projectUV(vec3 p){
   return .5-.5*p.xy/(lens*p.z);
 }
 vec2 rainRings(vec2 pos){
   vec2 i=floor(pos),q=fract(pos);
   float phase=fract(timeRain*1.846+chance(i));
   vec2 delta=q-vec2(.27+.46*chance(i+3.1),.26+.48*chance(i+1.23));
   float r=length(delta);
   float edge=1.-smoothstep(.0,.113,abs(phase*.31-r));
   return delta*edge*sin(68.*r-21.*phase)*(.97-phase);
 }
 vec3 film(vec3 src,vec2 uv,float z,float water){
   vec3 p=viewPoint(uv,z);
   float puddle=smoothstep(.241,.839,water);
   vec3 n=vec3(viewAxes[0].y,viewAxes[1].y,viewAxes[2].y);
   vec3 ray=normalize(p);
   float jitter=chance(floor(gl_FragCoord.xy));
   vec3 world=viewAxes*p+eyePos;
   float pools=wetNoise(world.xz*.78)*.49+wetNoise(world.xz*1.72)*.32+wetNoise(world.xz*7.2)*.19;
   float coverage=smoothstep(.327,.546,pools);
   water*=.45+.53*coverage;
   puddle*=coverage;
   float ringAmount=clamp(10.*(wet-.919),0.,1.);
   vec2 ring=rainRings(world.xz*1.648)*ringAmount;
   float blur=(.014+.048*(1.-puddle))*(.45+.55*smoothstep(3.,25.,z));
   vec2 perturbation=vec2(chance(world.xz*3.13)-.5,jitter-.5)*blur+ring*.18;
   vec3 r=reflect(ray,normalize(n+vec3(perturbation,0.)));
   float F=pow(1.-clamp(dot(n,-ray),0.,1.),4.19);
   float gain=(.2+.63*F)*water*(.38+.72*puddle);
   vec3 reflected=textureLod(fallbackSky,viewAxes*r,2.4+1.4*(1.-puddle)).rgb;
   float t=.105+.016*z;
   float beforeT=0.;
   if(r.z<-.032)for(int j=0;j<25;j++){
     vec3 q=p+t*r;
     vec2 hit=projectUV(q);
     if(any(greaterThan(abs(hit-.5),vec2(.5))))break;
     float s=linearDepth(hit);
     float diff=-q.z-s;
     if(diff>.009&&s>z-.027&&diff<max(1.13,.24*t+.39)&&t>.21){
       float edge=1.-smoothstep(.432,.5,max(abs(hit.x-.5),abs(hit.y-.5)));
       float behind=t,front=beforeT;
       for(int k=0;k<4;k++){
         float testT=(behind+front)*.5;
         vec3 m=p+testT*r;
         vec2 pixel=projectUV(m);
         if(-m.z>linearDepth(pixel))behind=testT;else front=testT;
       }
       hit=projectUV(p+behind*r);
       vec4 c=texture2D(image,hit);
       float cut=smoothstep(z-.017,z+.105,linearDepth(hit));
       vec2 size=inverseSize*(1.+(1.-puddle)*1.23)*min(3.,t*.123+.69);
       vec3 scattered=(texture2D(image,hit+size).rgb+texture2D(image,hit-size).rgb
               +texture2D(image,hit+vec2(-size.x,size.y)).rgb+texture2D(image,hit+vec2(size.x,-size.y)).rgb)*.25;
       vec3 object=mix(scattered,c.rgb,.31+.4*puddle);
       if(c.a>.983){
         reflected=mix(reflected,object,edge*cut*(1.-smoothstep(40.,73.,t)));
         break;
       }
     }
     beforeT=t;
     t=t*1.192+.135+.084*jitter;
     if(t>79.)break;
   }
   gain*=1.-smoothstep(82.,162.,z);
   return mix(src,reflected*vec3(.74,.798,.858),min(.821,gain));
 }
`
