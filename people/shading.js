// A single near/mid program shades skin, glasses and textiles. Landmarks
// are in head-local millimetres. UVs stay on the face when the gaze moves.
export const patternVaryings=`
 varying vec4 vPattern;
 varying vec4 vExpression;
 varying vec4 vAccent;
`

export const patternVertex=`
 #include <color_vertex>
 vec4 dye=samplePart(36+int(part.y));
 if(part.y==1.&&surface.w>0.)dye.rgb=mix(dye.rgb,samplePart(36).rgb,surface.w);
 vColor.rgb*=dye.rgb;
 float tile=surface.z<0. ? dye.w : surface.z;
 float kind=part.y==0.?1.:part.y==1.?2.:part.y==11.?4.:tile==13.?5.:part.y==2.?(part.x>1.?7.:6.):3.;
 vPattern=vec4(clamp(surface.xy,.005,.995),tile,kind);
 if(kind==2. && part.z==0.){
   vec4 cut=samplePart(58);
   vPattern.x+=.091*sin(3.14*surface.y)*cut.z*cut.x;
   vPattern.x=clamp(vPattern.x,.005,.995);
 }
 vExpression=tile<4.?vec4(samplePart(61).xyz,samplePart(57).y):vec4(samplePart(57).w,0.,0.,0.);
 vAccent=tile<4.?samplePart(62):tile==13.?samplePart(46):samplePart(63);
`

export const patternColor=`
 #include <color_fragment>
 vec2 uv=vPattern.xy;
 float tile=floor(vPattern.z+.5);
 float kind=floor(vPattern.w+.5);
 bool head=tile<3.5;
 float cell=mod(tile,16.);
 vec2 coord=head?
  (vec2(2.+mod(tile,2.),floor(tile*.5))+uv)*vec2(.25,.5):
  (vec2(mod(cell,4.),floor(cell*.25))+uv)*vec2(.125,.25);
 vec3 tone=texture2D(patterns,coord).rgb*(255./184.);
 vec2 q=uv*vec2(198.,256.)-vec2(99.,134.);
 float pixel=clamp(fwidth(q.y)*.65,.23,1.65);
 float relief=0.,finish=.87,glint=0.;
 if(head){
   // The pigment varies across each face, unlike the lips and eyes.
   float lips=1.-smoothstep(.59,1.04,length((q-vec2(0.,63.))/vec2(25.,9.)));
   tone=mix(tone,tone*vec3(1.,.84,.85),lips*vAccent.w);
   diffuseColor.rgb*=tone*tone;
   finish=mix(.7,.47,lips);
   float tense=smoothstep(.22,.96,vExpression.w);
   if(lips>0.&&tense>0.){
     float mouth=length((q-vec2(0.,63.1))/vec2(17.,.46+1.84*tense));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.044,.014,.013),tense*(1.-smoothstep(.59,1.08,mouth)));
   }
   relief=(tone.g-1.)*.00016;
   float x=abs(q.x)-31.;
   if(abs(x)<19. && abs(q.y)<11.){
     // The iris moves behind both lids, independently of their shape.
     float u=x/14.35;
     float span=max(0.,1.-u*u);
     float tilt=.26-u*.86;
     float upper=tilt-((tile==1.?4.96:4.34)+.75*tense)*span;
     float lower=tilt+(tile==3.?2.45:3.37)*span;
     upper=mix(upper,tilt+1.91*span,vExpression.x);
     lower=mix(lower,tilt+1.91*span,vExpression.x);
     float edge=1.-smoothstep(12.1,15.3,abs(x));
     float lidA=q.y-upper,lidB=lower-q.y;
     float edgeFade=1.-smoothstep(.05,pixel+1.24,abs(lidA));
     float wet=1.-smoothstep(.01,.66+pixel,abs(lidB-.18));
     float open=smoothstep(-pixel,pixel,min(lidA,lidB))*edge;
     float fold=1.-smoothstep(.01,.73+pixel,abs(lidA+3.68));
     float t=1.-smoothstep(-2.,-.12,lidA);
     diffuseColor.rgb*=1.-edge*(.23*fold+.21*t*vExpression.x);
     vec2 iris=vec2(q.x-sign(q.x)*30.6,q.y+.67)-vExpression.yz;
     float r=length(iris),d=r/6.1;
     vec3 irisColor=vAccent.rgb*(.64+.47*smoothstep(-4.,3.,iris.y));
     if(d<1.18){
       // Irregular radial filaments with a darker limbal ring.
       float a=atan(iris.y,iris.x+.00001);
       float fiber=sin(a*27.+.34*r)*sin(a*36.-.09*r);
       irisColor*=1.+fiber*.34*(1.-smoothstep(.29,.83,pixel));
       irisColor*=1.-.84*smoothstep(.72,.97,d);
       irisColor=mix(vec3(.005,.004,.004),irisColor,smoothstep(2.37-pixel,2.72+pixel,r));
     }
     vec3 sclera=mix(vec3(.45,.425,.39),vec3(.44,.271,.217),smoothstep(.47,1.,abs(u)));
     sclera*=1.-.56*smoothstep(.69,1.56,pixel);
     vec3 eye=mix(irisColor,sclera,smoothstep(6.-pixel,6.14+pixel,r));
     eye*=.58+.42*smoothstep(-.4,2.65,lidA);
     diffuseColor.rgb=mix(diffuseColor.rgb,eye,open);
     diffuseColor.rgb*=1.-edge*min(.943,edgeFade*(tile==1.?.94:.85)+.21*wet);
     // A second, smaller reflection and the wet lower lid make the eye
     // legible even when the head is turned away from the sun.
     glint=open*(.79*(1.-smoothstep(.25,1.03+pixel,length(iris+vec2(1.75,1.63))))
               +.29*(1.-smoothstep(.03,.54+pixel,length(iris-vec2(1.37,1.52)))));
     glint+=edge*wet*.051*(1.-vExpression.x);
     glint*=1.-.89*smoothstep(.68,1.56,pixel);
     finish=mix(finish,.34,open);
     relief+=.00079*open*max(0.,1.-.74*d*d);
   }
 }else{
   if(kind==5.){
     float panel=smoothstep(.096,.41,tone.r-tone.g);
     float heel=smoothstep(.096,.41,tone.b-tone.g);
     float cut=floor(vAccent.w+.5);
     float ink=cut==0.?.17*panel:cut==1.?panel:.84*heel+.35*panel;
     diffuseColor.rgb=mix(diffuseColor.rgb,vAccent.rgb,min(ink,1.));
     tone=vec3(tone.g);
   }
   diffuseColor.rgb*=tone*tone;
   float ridge=tone.g-1.;
   if(kind==1.){
     finish=.71;
   }else if(kind==2.){
     finish=.67;
     relief=.00024*ridge;
   }else if(kind==4.){
     finish=.22;
   }else{
     float cloth=kind>=6.?floor(vAccent.w+.5):tile;
     finish=kind==5.?.64:cloth==6.?.69:cloth==16.?.67:tile==8.?.91:.84;
     relief=(tile==9.?.00039:tile==14.?.00073:.00105)*ridge;
     // Wet leather and shell fabrics darken and catch smaller, tighter
     // highlights. The more absorbent knits retain a rough finish.
     float rain=vExpression.x;
     float coated=kind==5.||cloth==6.||cloth==16.||cloth==18.?1.:.34;
     float wet=rain*coated;
     diffuseColor.rgb*=1.-rain*(.19+.078*coated);
     finish=mix(finish,.405,wet);
     bool sleeve=kind==7.;
     if(kind>=6.&&(sleeve||tile==cloth)){
       if(cloth==6.){
         // Padded channels. Continue the baffles around both sleeves.
         float quilt=smoothstep(.15,.23,uv.y)*(1.-smoothstep(.88,.94,uv.y));
         float strip=fract((uv.y*256.-52.)/29.);
         float arc=4.*strip*(1.-strip);
         relief+=quilt*(arc-.5)*.0085;
         if(sleeve)diffuseColor.rgb*=1.-quilt*.44*(1.-smoothstep(.01,.17,arc));
       }else if(cloth==16.){
         float offset=abs(uv.x-.5);
         float yoke=sleeve?.268:mix(.368,.212,smoothstep(.0,.24,offset));
         float edge=1.-smoothstep(yoke-.005,yoke+.005,uv.y);
         vec3 accent=vAccent.rgb*tone*tone;
         diffuseColor.rgb=mix(diffuseColor.rgb,accent,edge*.86);
         float stripe=1.-smoothstep(.006,.011,abs(uv.y-yoke-.024));
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.66,.59),stripe*.87);
       }else if(cloth==17.){
         float y=uv.y*256.;
         float weave=smoothstep(56.,61.,y)*(1.-smoothstep(110.,116.,y));
         diffuseColor.rgb=mix(diffuseColor.rgb,vAccent.rgb*tone*tone,weave*.65);
         if(sleeve){
           float lines=step(.51,abs(sin(y*.24)));
           diffuseColor.rgb*=1.+weave*(lines-.5)*.43;
         }
       }
     }
   }
 }
`

export const patternNormal=`
 #include <normal_fragment_maps>
 // Recover a small height gradient from seam/knit detail already in the
 // atlas. The bound avoids sparkling around sharp stitching at a distance.
 vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
 vec3 tx=cross(dy,normal),ty=cross(normal,dx);
 float det=dot(dx,tx);
 vec3 slope=(dFdx(relief)*tx+dFdy(relief)*ty)*(sign(det)/max(abs(det),1.e-9));
 float micro=1.-smoothstep(5.,17.,length(vViewPosition));
 normal=normalize(normal-slope*micro*inversesqrt(1.+18.*dot(slope,slope)));
 roughnessFactor=finish;
`

export const patternLight=`
 if(kind==1.){
   // Keep some warmth in indirect skin lighting and roll off sunlit skin.
   float exposure=max(totalDiffuse.r,max(totalDiffuse.g,totalDiffuse.b));
   outgoingLight+=reflectedLight.indirectDiffuse*vec3(.133,.082,.054);
   outgoingLight*=1.-.311*smoothstep(.48,1.41,exposure);
   outgoingLight+=vec3(.9,.95,1.)*glint*clamp(.24+exposure*2.,.24,1.);
 }else if(kind==4.){
   vec3 sky=reflect(-normalize(vViewPosition),normal);
   float horizon=smoothstep(-.05,.35,sky.y);
   outgoingLight+=mix(vec3(.006,.009,.012),vec3(.034,.056,.078),horizon);
 }else if(kind==2.){
   float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
   outgoingLight+=reflectedLight.indirectDiffuse*(.22+.58*edge);
 }
 #include <opaque_fragment>
`

