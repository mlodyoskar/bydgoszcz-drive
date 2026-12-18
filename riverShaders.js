export const vertexShader=`
 varying vec3 wp;
 varying vec4 proj;
 uniform mat4 projector;
 uniform sampler2D waves,wake,shore;
 uniform vec2 wakeOrigin,basin;
 uniform float time,wakeScale;
 attribute float tile;
 #include <shadowmap_pars_vertex>
 void main(){
   wp=position;
   if(tile<.0){
     vec2 p=wp.xz;
     float height=textureLod(waves,mat2(.8,-.6,.6,.8)*p*.031-vec2(.032,.006)*time,0.).b-.5;
     float fine=textureLod(waves,mat2(.28,.96,-.96,.28)*p*.185+vec2(-.076,.023)*time,0.).b-.5;
     float ripple=.009+.054*height+.016*fine;
     if(wakeScale>.0){
       vec2 q=(p-wakeOrigin)*wakeScale;
       float fade=smoothstep(.0,.08,.5-max(abs(q.x-.5),abs(q.y-.5)));
       ripple+=fade*(textureLod(wake,q,0.).a-128./255.)*.262;
     }
     float depth=textureLod(shore,(p-basin)/153.6,0.).r;
     wp.y+=clamp(ripple,.0,.115)*smoothstep(.0,.096,depth)*(-tile);
   }
   proj=projector*vec4(wp,1.);
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
     for(int i=0;i<NUM_DIR_LIGHT_SHADOWS;i++)
       vDirectionalShadowCoord[i]=directionalShadowMatrix[i]*vec4(wp+vec3(0.,.04,0.),1.);
   #endif
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`

export const fragmentShader=`
 #include <common>
 #include <packing>
 #include <shadowmap_pars_fragment>
 uniform samplerCube env;
 uniform sampler2D waves,mirror,flow,shore,wake,stones;
 uniform vec2 basin,wakeOrigin,landOrigin;
 uniform sampler2D riverLand;
 uniform vec4 bodyFocus;
 uniform sampler2D bodyImage,bodyDepth;
 uniform vec3 sun,haze;
 uniform float time,level,bright,rain,wakeScale,cityNight,fogDensity;
 varying vec3 wp;
 varying vec4 proj;

 // The bridge, trees and buildings shadow the backscattered light and
 // the sun glint. They do not darken reflected sky a second time.
 float illumination(){
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 2
     vec3 nearEdge=abs(vDirectionalShadowCoord[0].xyz*2.-1.);
     float fade=smoothstep(.745,.994,max(max(nearEdge.x,nearEdge.y),nearEdge.z));
     float a=1.,b=1.;
     if(fade<1.)
       a=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.,
          directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
     if(fade>.0){
       vec2 farEdge=abs(vDirectionalShadowCoord[1].xy*2.-1.);
       float farFalloff=1.-smoothstep(.76,.994,max(farEdge.x,farEdge.y));
       b=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,farFalloff,
          directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);
     }
     return mix(a,b,fade);
   #else
     return 1.;
   #endif
 }
 float hash21(vec2 p){
   vec3 h=fract(p.xyx*vec3(.1131,.103,.1099));
   h+=dot(h,h.yzx+31.13);
   return fract((h.x+h.y)*h.z);
 }
 vec2 rainDrop(vec2 uv,float t){
   vec2 id=floor(uv);
   vec2 q=fract(uv)-.28-.44*vec2(hash21(id),hash21(id+2.17));
   float r=length(q);
   float age=fract(t*1.78+hash21(id-6.73));
   float crest=r-.255*age;
   float ring=(1.-smoothstep(.006,.107,abs(crest)))*sin(89.*crest);
   return q/max(.019,r)*ring*(1.-age);
 }
 vec3 reflection(vec3 d,vec3 r,float distance,float margin){
   // Track a deflected reflected ray through the planar camera's
   // perspective. Compress its footprint close to the quay, where the
   // reflected object meets the water and cannot slide along its base.
   vec2 uv=proj.xy/max(.01,proj.w);
   vec3 delta=mat3(viewMatrix)*(r*vec3(1.,-1.,1.)-d);
   float lens=mix(.11,.87,smoothstep(.08,3.8,margin))/(1.+distance*.016);
   vec2 offs=delta.xy*vec2(.52,.92)+(uv-.5)*delta.z;
   vec2 q=uv+offs*(lens/(1.+3.*length(offs)));
   vec2 edge=smoothstep(vec2(.0),vec2(.043),min(q,1.-q));
   float onPlane=(1.-smoothstep(.15,.83,abs(wp.y-level)))*edge.x*edge.y;
   vec3 fallback=textureLod(env,r,2.1).rgb;
   vec3 reflected=texture2D(mirror,clamp(q,vec2(.001),vec2(.999))).rgb;
   return mix(fallback,reflected,onPlane);
 }
 vec3 detail(vec3 d,float distance){
   float t=time;
   vec2 p=wp.xz;
   vec2 at=(p-basin)/153.6;
   float inside=smoothstep(.0,.13,.5-max(abs(at.x-.5),abs(at.y-.5)));
   vec2 shelf=texture2D(shore,at).rg;
   float bank=mix(5.1,shelf.r*5.1,inside);
   float depth=mix(3.1,shelf.g*3.1,inside);
   float channel=smoothstep(.0,2.7,bank);
   vec3 drift=texture2D(flow,at).rgb;
   vec2 velocity=(drift.rg-128./255.)*1.5*inside*(.34+.66*channel);
   float drops=rain*mix(1.,drift.b,inside);
   float rapid=length(velocity);
   float near=1.-smoothstep(20.,91.,distance);

   // Two overlapping advection intervals transport the small ripples
   // downstream without stretching a texture indefinitely at a bend.
   mat2 wind=mat2(.8,-.6,.6,.8);
   mat2 back=mat2(.28,.96,-.96,.28);
   vec3 longWave=texture2D(waves,wind*p*.031-vec2(.032,.006)*t).rgb-.5;
   vec2 q=p+longWave.rg*.104;
   float phase=fract(t*.226);
   vec2 base=q-vec2(.19,-.12)*t;
   vec2 dv=velocity*4.425;
   float blend=smoothstep(.0,.5,abs(phase-.5));
   vec4 moving=mix(
      texture2D(waves,(base-(phase-.5)*dv)*vec2(.129,.092)),
      texture2D(waves,(base-(fract(phase+.5)-.5)*dv)*vec2(.129,.092)),blend);
   moving.rgb-=.5;
   vec3 crossWave=texture2D(waves,back*q*.185+vec2(-.076,.023)*t).rgb-.5;
   vec4 capillary=texture2D(waves,wind*(q+.11*moving.rg)*.448-vec2(.117,.041)*t);
   capillary.rgb-=.5;
   vec2 slope=transpose(wind)*longWave.rg*.062
     +moving.rg*vec2(.125,.093)
     +transpose(back)*crossWave.rg*.087
     +transpose(wind)*capillary.rg*(.052*near);
   float gust=.84+.26*longWave.b+.32*rapid+.23*rain;
   slope*=gust*(.74+.26*channel);
   float bubbles=0.;
   if(drops>.0&&near>.0){
     slope+=.109*drops*near*(rainDrop(p*2.35,t)+rainDrop(p*3.1+3.46,t*1.193));
   }
   if(wakeScale>.0){
     vec2 a=(p-wakeOrigin)*wakeScale;
     vec2 b=abs(a-.5);
     float mask=1.-smoothstep(.43,.5,max(b.x,b.y));
     vec2 swirl=(.19*moving.rg+.174*crossWave.rg+.073*capillary.rg)*wakeScale;
     vec3 wakeData=texture2D(wake,a+swirl).rgb;
     vec2 push=(wakeData.rg-128./255.)*mask*smoothstep(.02,.33,bank);
     bubbles=wakeData.b*mask;
     slope+=push*.667+(capillary.rg+crossWave.rg)*(.1*length(push)+.193*bubbles);
   }
   vec3 normal=normalize(vec3(slope.x,1.,slope.y));
   vec3 r=reflect(d,normal);
   vec3 reflected=reflection(d,r,distance,bank);
   float glare=pow(1.-clamp(abs(dot(normal,d)),.0,1.),3.8);
   float fresnel=.105+.781*glare;
   float light=illumination();
   float lit=bright*light;
   float occlusion=.42+.58*smoothstep(.0,.79,bank);
   float silt=clamp(.19+.29*longWave.b+.11*moving.b+.28*rapid,.0,1.);
   vec3 deep=mix(vec3(.021,.068,.063),vec3(.068,.103,.061),silt);
   deep=mix(deep,vec3(.079,.088,.058),.51*(1.-channel));
   deep*=.31+.17*bright+.72*lit+.39*rain;
   float scatter=clamp(dot(normal,sun)-sun.y,-.24,.24);
   // Even beneath a bridge, diffuse skylight enters on the sides.
   // Preserve the smaller waves where the planar view reflects dark piers.
   float shade=1.-light;
   float scatterLight=(.81+1.51*lit)*scatter+.074*crossWave.b+.084*moving.b;
   deep*=1.+scatterLight*(1.+.68*shade)+.048*capillary.b;
   deep+=vec3(.007,.012,.014)*shade*bright*max(.0,-moving.b+scatter*4.);
   if(depth<2.1&&near>.0){
     vec3 under=refract(d,normal,.75019);
     float reach=depth/max(.52,-under.y);
     vec2 ground=p+under.xz*min(reach,bank+.2);
     vec4 rock=texture2D(stones,ground*.462+.008*moving.rg);
     vec4 grit=texture2D(stones,back*ground*1.352);
     vec2 bump=rock.gb-.5+transpose(back)*(grit.gb-.5)*.49;
     float facing=clamp(dot(sun,normalize(vec3(bump.x,1.,bump.y))),.0,1.);
     float refocus=pow(max(.0,moving.a*capillary.a),4.);
     float lightOnBed=.26+.15*rain+lit*(.45+.53*facing+.36*refocus);
     vec3 bottom=mix(vec3(.166,.174,.144),vec3(.348,.249,.122),.12+.78*rock.a);
     bottom*=lightOnBed*(.22+.94*rock.r+.38*grit.r);
     vec3 transmission=exp(-vec3(2.84,1.67,1.49)*reach);
     float shallow=near*(1.-smoothstep(1.32,2.1,depth));
     deep=mix(deep,bottom,transmission*shallow);
     occlusion=mix(occlusion,.79+.21*occlusion,shallow);
   }
   float glint=max(0.,dot(r,sun));
   float sparkle=pow(glint,1320.)*4.8+.257*pow(glint,114.);
   vec3 color=mix(deep,reflected*vec3(.78,.83,.88),fresnel);
   if(bodyFocus.w>.5){
     vec2 local=p-bodyFocus.xy;
     if(dot(local,local)<4.&&abs(wp.y-bodyFocus.z)<.35){
       vec2 q=.5+local*vec2(.25,-.25);
       // The surface bends the image of a submerged foot much more
       // than a wrist crossing the waterline. Keep both halves attached.
       float submerged=texture2D(bodyDepth,q).r*2.;
       q+=slope*vec2(.129,-.129)*smoothstep(.0,.44,submerged);
       vec4 silhouette=texture2D(bodyImage,q);
       float skinDepth=texture2D(bodyDepth,q).r*2.;
       vec3 through=mix(deep*.93,silhouette.rgb*vec3(.71,.847,.924)*(.39+.48*lit),exp(-skinDepth*vec3(4.79,2.1,1.87)));
       float gain=(.864-.772*fresnel)*silhouette.a*(1.-smoothstep(.27,.85,skinDepth));
       float meniscus=(1.-smoothstep(.009,.051,skinDepth))*silhouette.a;
       color=mix(color,through,gain);
       color+=meniscus*(.118*reflected-.069*color);
     }
   }
   color+=vec3(1.,.858,.624)*sparkle*lit;

   // Broken, thin eddies along banks, plus the much denser air entrained
   // by a swimmer. The cellular field only shows up where water is moving.
   float lace=clamp(.68*capillary.a+.44*moving.a-.21*crossWave.b,.0,1.);
   float strip=1.-smoothstep(.048,.36+.21*moving.b,bank);
   float ebb=strip*smoothstep(.741,.978,lace)*(.091+.262*rapid);
   float froth=.0;
   if(bubbles>.023){
     vec4 grains=texture2D(waves,(p+.13*capillary.rg+.092*moving.rg)*1.47+vec2(-.28,.197)*t);
     float patchiness=.59*grains.a+.44*grains.b-.218*crossWave.r+.183*moving.g;
     froth=smoothstep(.072,.668,bubbles*(.35+.81*patchiness))
       *smoothstep(.0,.226,bubbles)*(.024+.50*patchiness);
   }
   float foam=min(.904,near*(ebb+froth));
   color*=occlusion;
   color=mix(color,vec3(.68,.786,.756)*(.28+.63*lit+.23*rain),foam);
   return color;
 }

 // Keep the colour and ripple coordinates of the panorama in horizon.js
 // at the high-altitude switch. Exact water polygons replace its coarse
 // 3.2 m land mask as soon as the street terrain is streamed back in.
 float distantNoise(vec2 p){
   vec3 r=fract(p.xyx*vec3(.1031,.1030,.0973));
   r+=dot(r,r.yzx+33.33);
   return fract((r.x+r.y)*r.z);
 }
 float distantRipples(vec2 p){
   vec2 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   float a=mix(distantNoise(i),distantNoise(i+vec2(1.,0.)),f.x);
   float b=mix(distantNoise(i+vec2(0.,1.)),distantNoise(i+1.),f.x);
   return mix(a,b,f.y);
 }
 vec3 distantSurface(vec3 d,float altitude,float distance){
   vec2 p=wp.xz;
   float facing=clamp(-d.y,.0,1.);
   float glitter=.761+.41*distantRipples(p*vec2(.052,.51));
   vec3 top=mix(vec3(.061,.154,.177),haze*.72,pow(1.-facing,2.81));
   vec3 panorama=top*glitter*(1.-.629*cityNight);
   float near=(1.-smoothstep(193.,578.,altitude))*(1.-smoothstep(449.,1030.,distance));
   if(near<=.0)return panorama;
   // At oblique angles a sun glitter path crosses the channel rather
   // than turning the whole river white. Use a filtered wave band so it
   // remains stable through the descent, including frames without a mirror.
   mat2 wind=mat2(.8,-.6,.6,.8);
   vec3 band=texture2D(waves,wind*p*.031-vec2(.032,.006)*time).rgb-.5;
   vec2 slope=transpose(wind)*band.rg*.107;
   vec3 r=reflect(d,normalize(vec3(slope.x,1.,slope.y)));
   float sunDot=max(.0,dot(r,sun));
   float spark=pow(sunDot,437.)*.61+pow(sunDot,66.)*.123;
   float pattern=distantRipples(p*vec2(.0091,.025));
   float grazing=pow(1.-facing,3.8);
   vec2 uv=(p-landOrigin)/1228.8;
   // Fade relative to the camera, so recentring the cache never moves
   // the edge of the shaded region past the player.
   float mapped=1.-step(.484,max(abs(uv.x-.5),abs(uv.y-.5)));
   float coverage=mapped*(1.-smoothstep(299.,423.,length(p-cameraPosition.xz)))*smoothstep(19.,48.,altitude);
   // At this height the real-time mirror no longer runs. Approximate
   // the loss of sky along quays, behind trees, and under bridge decks
   // using the known town footprint, filtered at three physical scales.
   float bank=textureLod(riverLand,uv,1.26).r*coverage;
   vec2 towardsSun=sun.xz*(6.2/1228.8)/max(.21,sun.y);
   float buildings=textureLod(riverLand,uv+towardsSun,1.18).g*coverage;
   vec2 ahead=(d.xz+.58*slope)*(8.3/1228.8)/max(.29,facing);
   float reflected=textureLod(riverLand,uv+ahead,1.47).g*coverage;
   float diffuse=(1.-.52*bank)*(1.-.36*buildings*bright);
   float shade=1.;
   if(altitude<182.&&distance<328.){
     float shadows=(1.-smoothstep(92.,182.,altitude))*(1.-smoothstep(194.,328.,distance));
     shade=mix(1.,illumination(),shadows);
   }
   vec3 mud=mix(vec3(.021,.071,.074),vec3(.073,.112,.069),pattern);
   mud*=diffuse*(.72+.28*shade);
   vec3 sky=mix(vec3(.161,.349,.517),haze*.77,.44+.29*band.b);
   sky*=1.-.62*reflected-.29*bank;
   vec3 river=mix(mud,sky,.133+.721*grazing);
   river*=(.89+.12*glitter+.135*band.b)*(1.-.629*cityNight);
   river+=vec3(.994,.827,.579)*spark*bright*shade*diffuse;
   return mix(panorama,river,near*.84);
 }
 void main(){
   vec3 path=wp-cameraPosition;
   float distance=max(length(path),.1);
   vec3 d=path/distance;
   float altitude=-path.y;
   float aerial=max(smoothstep(32.,99.,altitude),smoothstep(163.,394.,distance));
   vec3 color=vec3(0.);
   if(aerial<1.)color=detail(d,distance);
   if(aerial>.0)color=mix(color,distantSurface(d,altitude,distance),aerial);
   // Use the same view depth and weather-dependent fog as the city. In
   // free fall the visible horizon grows by several kilometres.
   float opticalDepth=fogDensity/gl_FragCoord.w;
   color=mix(color,haze,1.-exp(-opticalDepth*opticalDepth));
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
