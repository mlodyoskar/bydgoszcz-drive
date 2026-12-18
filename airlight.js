// In-scattering close to the camera. The two shadow cascades already
// contain the blockers. Sample the larger one once per step at quarter
// resolution and reconstruct across the nearest silhouette using depth.
// Outside the city shadow area the existing distance fog takes over.
export const scatter=`
 #include <packing>
 varying vec2 uv0;
 uniform vec2 lens,clipDepth;
 uniform vec3 eyePos;
 uniform mat3 viewAxes;
 uniform mat4 worldToSun;
 uniform sampler2D depth,occluders;
 float sampleVisibility(vec3 p){
   float edge=max(abs(p.x-.5),abs(p.y-.5));
   if(edge>.495||p.z<0.||p.z>1.)return 1.;
   float z=unpackRGBAToDepth(texture2D(occluders,p.xy));
   return mix(step(p.z-.00012,z),1.,smoothstep(.41,.495,edge));
 }
 void main(){
  float z=1./mix(clipDepth.x,clipDepth.y,texture2D(depth,uv0).x);
  vec3 ray=viewAxes*vec3((uv0*2.-1.)*lens,-1.);
  float lengthMetres=min(119.,z*length(ray));
  vec3 start=(worldToSun*vec4(eyePos,1.)).xyz;
  vec3 path=(worldToSun*vec4(normalize(ray)*lengthMetres,0.)).xyz;
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float visibility=0.;
  for(int i=0;i<16;i++){
   float t=(float(i)+.086+.822*noise)/16.;
   visibility+=sampleVisibility(start+t*path);
  }
  gl_FragColor=vec4(visibility*(1./16.),min(z,250.),0.,1.);
 }
`
export const aerialLight=`
 uniform vec3 sunTint,lightDirection;
 uniform float particulate;
 uniform sampler2D airField;
 float airVisibility(float z){
   vec2 dim=vec2(textureSize(airField,0));
   vec2 p=uv0*dim-.5,q=floor(p);
   float lum=0.,area=0.;
   for(int j=0;j<=1;j++){
    for(int i=0;i<=1;i++){
     vec2 offset=q+vec2(float(i),float(j));
     vec2 s=texture2D(airField,(offset+.5)/dim).rg;
     vec2 dx=1.-abs(offset-p);
     float gap=abs(s.y-min(z,250.))/(.55+.18*z);
     float weight=dx.x*dx.y/(1.+gap*gap);
     area+=weight;lum+=weight*s.x;
    }
   }
   return lum/max(.006,area);
 }
 vec3 haze(vec3 color,float z){
   if(particulate<=0.||z<.45)return color;
   vec3 path=viewAxes*vec3((uv0*2.-1.)*lens,-1.);
   float sn=clamp(dot(normalize(path),lightDirection),-1.,1.);
   float incidence=.31+.076*sn*sn+.86*pow(max(sn,0.),5.)+1.12*pow(max(sn,0.),26.);
   float opacity=1.-exp(-particulate*min(119.,z*length(path)));
   // No hard boundary at sky pixels. The atmospheric panorama already
   // accounts for the unshadowed part of the column above the horizon.
   float sky=1.-smoothstep(148.,396.,z);
   float visible=airVisibility(z);
   float shafts=incidence*(visible-.55);
   vec3 upscatter=vec3(.39,.5,.68)*.53+sunTint*incidence*visible;
   return max(vec3(0.),color*(1.-opacity*sky)+opacity*
       mix(sunTint*min(.0,shafts),upscatter,sky));
 }
`

