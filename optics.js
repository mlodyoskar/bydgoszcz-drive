import {scatter,aerialLight} from "./airlight.js"
import {windWet} from "./windshield.js"
import {wetRoad} from "./reflections.js"
import * as T from "three"
// All shading is evaluated in linear scene space before exposure. Reuse
// the multisampled scene depth for contact shadows, so no geometry needs
// to be submitted a second time for ambient occlusion.
const fullscreen=`
 varying vec2 uv0;
 void main(){ uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.); }
`
const occlusion=`
 varying vec2 uv0;
 uniform sampler2D depth,illumination;
 uniform vec2 inverseSize;
 uniform vec2 lens;
 uniform vec2 clipDepth;
 float linearDepth(vec2 p){
   return 1./mix(clipDepth.x,clipDepth.y,texture2D(depth,p).x);
 }
 vec3 pos(vec2 uv){
   float z=linearDepth(uv);
   return vec3((2.*uv-1.)*z*lens,-z);
 }
 vec3 axis(vec2 uv,vec2 delta,vec3 p){
   vec3 x=pos(uv+delta)-p, y=p-pos(uv-delta);
   return abs(x.z)<abs(y.z)?x:y;
 }
 // Every sample represents a small angular slice of the hemisphere.
 // Along each slice keep the nearest visible horizon and the radiance
 // of its surface. A sunlit wall reflects more sky light back onto the
 // street than a dark occluder. Work in linear light before exposure.
 vec3 sampleHorizon(vec3 p,vec3 n,vec2 uv,vec2 stepUV,float noise,float radius,float bias){
   float horizon=0.;
   vec2 source=uv;
   for(int i=0;i<5;i++){
     float t=(float(i)+noise+.51)/5.33;
     vec2 q=uv+stepUV*(t*t*.87+t*.13);
     vec3 D=pos(q)-p;
     float dist2=dot(D,D);
     float fall=max(0.,1.-dist2/(radius*radius));
     float elevation=(dot(n,D)-bias)*inversesqrt(max(dist2,0.000004));
     float rise=(elevation-.042)*fall;
     if(rise>horizon){
       source=q;
       horizon=rise;
     }
   }
   vec3 flux=max(vec3(.0),texture2D(illumination,source).rgb);
   vec3 reflected=flux/(flux+vec3(.34));
   // Limit screen-edge leakage from bright windows and small lamps.
   return horizon*(1.12-.49*reflected);
 }
 void main(){
   vec2 uv=(floor(uv0/inverseSize)+.5)*inverseSize;
   vec3 p=pos(uv);
   float z=-p.z;
   if(z>184.||z<.22){gl_FragColor=vec4(0.,0.,0.,z);return;}
   vec3 n=normalize(cross(axis(uv,vec2(inverseSize.x,0.),p),axis(uv,vec2(0.,inverseSize.y),p)));
   float hash=fract(52.982*.999*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   float angle=hash*1.04719755;
   vec2 v=vec2(cos(angle),sin(angle));
   vec3 ao=vec3(0.);
   float bias=min(.119,.008+z*.00085);
   float radius=min(5.1,1.57+z*.033);
   float size=min(.156,radius/(2.*z*lens.y));
   vec2 pixels=size*vec2(lens.y/lens.x,1.);
   for(int j=0;j<3;j++){
     float jitter=fract(hash*1.672+float(j)*.381966);
     vec2 dir=v*pixels;
     vec3 x=sampleHorizon(p,n,uv,dir,jitter,radius,bias);
     vec3 y=sampleHorizon(p,n,uv,-dir,1.-jitter,radius,bias);
     ao+=x+y;
     v=mat2(.5,.8660254,-.8660254,.5)*v;
   }
   // Contact and corner shadows decay toward the aerial perspective.
   ao*=.1666667*(1.-smoothstep(68.,182.,z));
   gl_FragColor=vec4(min(ao,.84),z);
 }
`
const glow=`
 varying vec2 uv0;
 uniform sampler2D image;
 uniform vec2 size;
 uniform float extract;
 vec3 gather(vec2 p){
   vec3 c=texture2D(image,p).rgb;
   return min(c,vec3(7.5));
 }
 void main(){
   vec3 c=4.*gather(uv0);
   c+=gather(uv0+size)+gather(uv0-size);
   c+=gather(uv0+vec2(size.x,-size.y))+gather(uv0+vec2(-size.x,size.y));
   c*=.125;
   float peak=max(c.b,max(c.r,c.g));
   c*=mix(1.,smoothstep(.72,2.38,peak),extract);
   gl_FragColor=vec4(c,1.);
 }
`
const combine=`
 varying vec2 uv0;
 uniform sampler2D image,coarse,depth,bloom1,bloom2,bloom3;
 uniform vec2 clipDepth,inverseSize;
 uniform float occlusionStrength,glowStrength,grade,boost;
 uniform vec4 jetRush;
 float linearDepth(vec2 p){return 1./mix(clipDepth.x,clipDepth.y,texture2D(depth,p).x);}
 uniform vec3 eyePos;
 ${wetRoad}
 ${windWet}
 ${aerialLight}
 vec3 resolve(vec2 uv,float z){
   if(z>184.||occlusionStrength<.0001)return vec3(0.);
   vec2 s=vec2(textureSize(coarse,0));
   vec2 p=uv*s-.5;
   vec2 center=floor(p+.5);
   vec2 d=p-center;
   vec3 acc=vec3(0.);float area=0.;
   for(int j=-1;j<=1;j++){
    for(int i=-1;i<=1;i++){
     vec2 a=vec2(float(i),float(j));
     vec2 q=(center+a+.5)/s;
     vec4 value=texture2D(coarse,q);
     float r=(z-value.a)/(.047+.016*z);
     float w=exp2(-.87*dot(a-d,a-d)-1.41*r*r);
     area+=w;acc+=value.rgb*w;
    }
   }
   return acc/max(area,.06);
 }
 float luma(vec3 x){return dot(x,vec3(.2126,.7152,.0722));}
 // Restore contrast in mid-frequency texture detail. Suppress the
 // correction at silhouettes, specular highlights and high-contrast type.
 vec3 localDetail(vec3 c){
   vec3 e=texture2D(image,uv0+vec2(inverseSize.x,0.)).rgb;
   vec3 w=texture2D(image,uv0-vec2(inverseSize.x,0.)).rgb;
   vec3 n=texture2D(image,uv0+vec2(0.,inverseSize.y)).rgb;
   vec3 s=texture2D(image,uv0-vec2(0.,inverseSize.y)).rgb;
   vec3 hi=max(c,max(max(e,w),max(n,s)));
   vec3 lo=min(c,min(min(e,w),min(n,s)));
   float contrast=luma(hi-lo)/(.05+luma(hi));
   float amount=.51*(1.-smoothstep(.39,.92,contrast));
   vec3 residual=c-.25*(e+w+n+s);
   return c+amount*clamp(residual,-.126*c,.126*c);
 }
 void main(){
   vec4 layer=texture2D(image,uv0);
   vec3 color=layer.rgb;
   float z=linearDepth(uv0);
   if(z<133.&&boost<.4)color=mix(color,localDetail(color),grade*(1.-smoothstep(42.,130.,z)));
   if(wet>.01&&z<162.&&layer.a<.927)color=film(color,uv0,z,1.-layer.a);
   vec3 occ=resolve(uv0,z);
   float luminance=luma(color);
   vec3 ambient=exp(-2.482*vec3(1.,.944,.81)*occ*occlusionStrength);
   color*=mix(ambient,vec3(1.),.38*smoothstep(.35,1.52,luminance));
   vec2 p2=2.*(uv0-.5);
   float radial=dot(p2,p2);
   vec3 bloom=.31*texture2D(bloom1,uv0).rgb+.36*texture2D(bloom2,uv0).rgb+.33*texture2D(bloom3,uv0).rgb;
   color+=max(vec3(0.),bloom)*glowStrength;
   // Mild peripheral motion only. Keep the centre of the road, mirrors
   // and the instruments stable while using nitrous.
   if(jetRush.w>.002&&z>4.5&&radial>.134){
     // Per-pixel translation through the previous shutter interval. The
     // projected focus follows the flight path during a bank or a dive.
     // A short cap keeps nearby windows and road edges recognisable.
     vec2 trail=(jetRush.xy+p2*jetRush.z)*(.0125/max(8.,z));
     trail*=min(1.,.049/max(.0001,length(trail)));
     float edge=smoothstep(.134,.98,radial)*jetRush.w;
     vec3 blur=texture2D(image,uv0+trail*.125).rgb;
     blur+=texture2D(image,uv0+trail*.25).rgb;
     blur+=texture2D(image,uv0+trail*.375).rgb;
     blur+=texture2D(image,uv0+trail*.5).rgb;
     blur+=texture2D(image,uv0+trail*.625).rgb;
     blur+=texture2D(image,uv0+trail*.75).rgb;
     blur+=texture2D(image,uv0+trail*.875).rgb;
     blur+=texture2D(image,uv0+trail).rgb;
     color=mix(color,blur*.125,.86*edge);
     color*=1.-edge*.134;
   }else if(boost>.006&&z>4.5&&radial>.302){
     vec2 stride=p2*(.00185*boost*min(1.3,radial));
     vec3 smear=texture2D(image,uv0-stride).rgb;
     smear+=texture2D(image,uv0-2.*stride).rgb;
     smear+=texture2D(image,uv0-3.*stride).rgb;
     smear+=texture2D(image,uv0-4.*stride).rgb;
     color=mix(color,smear*.25,boost*.48*smoothstep(.31,1.54,radial));
   }
   color=haze(color,z);
   if(drivingRain>.01)color=throughGlass(color,uv0,z);
   // Soft lens falloff and a measured split between cool shade and warm sun.
   color*=1.-grade*(.047*radial+.025*radial*radial);
   color*=mix(vec3(1.),mix(vec3(.942,1.,1.044),vec3(1.05,1.,.931),smoothstep(.081,.698,luminance)),grade);
   color=mix(color,vec3(luma(color)),.045*grade);
   gl_FragColor=vec4(max(vec3(0.),color),1.);
   #include <tonemapping_fragment>
   vec3 x=gl_FragColor.rgb;
   x=mix(x,x*x*(3.-2.*x),.083*grade);
   gl_FragColor.rgb=x+grade*vec3(.0026,.0036,.0051)*(1.-x)*(1.-x);
   #include <colorspace_fragment>
   float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   gl_FragColor.rgb+=grade*(noise-.5)*.005;
 }
`
export function optics(r){
 const can=r.extensions.has("EXT_color_buffer_float")&&r.capabilities.isWebGL2!==false
 const options={boost:0,suit:null,body:null,wet:0,env:null,rainTime:0,enabled:can,ao:.978,glow:.075,grade:1,samples:4}
 if(!can)return {options,draw:(scene,camera)=>r.render(scene,camera)}
 let unit=new T.BufferGeometry()
 unit.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const quad=new T.Mesh(unit,null),cam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 quad.frustumCulled=false
 const inverseSize={value:new T.Vector2()},clipDepth={value:new T.Vector2()},lens={value:new T.Vector2()}
 function layer(w=1,h=1,samples=0,z=false){
  return new T.WebGLRenderTarget(w,h,{samples,depthTexture:z?new T.DepthTexture(w,h,T.UnsignedIntType):null,depthBuffer:z,type:T.HalfFloatType,format:T.RGBAFormat,generateMipmaps:false})
 }
 const color=layer(1,1,options.samples,true)
 const air=layer()
 air.texture.magFilter=air.texture.minFilter=T.NearestFilter
 const shade=layer(),down=[layer(),layer(),layer()]
 shade.texture.magFilter=shade.texture.minFilter=T.NearestFilter
 const texture=o=>({value:o.texture})
 const depth={value:color.depthTexture},image=texture(color)
 const pass=(shader,uniforms,toneMapped=false)=>new T.ShaderMaterial({vertexShader:fullscreen,fragmentShader:shader,depthTest:false,depthWrite:false,uniforms,toneMapped})
 const ao=pass(occlusion,{depth,lens,inverseSize,clipDepth,illumination:image})
 const blur=pass(glow,{image:{value:null},size:{value:new T.Vector2()},extract:{value:0}})
 const viewAxes={value:new T.Matrix3()},eyePos={value:new T.Vector3()}
 const mist=pass(scatter,{depth,lens,clipDepth,viewAxes,eyePos,worldToSun:{value:new T.Matrix4()},occluders:{value:null}})
 const jetRush={value:new T.Vector4(0,0,0,0)}
 const final=pass(combine,{jetRush,particulate:{value:0},sunTint:{value:new T.Color()},lightDirection:{value:new T.Vector3()},airField:texture(air),boost:{value:0},lens,drivingRain:{value:0},bodyFrame:{value:new T.Matrix3()},viewAxes,wet:{value:0},timeRain:{value:0},fallbackSky:{value:null},eyePos,depth,image,coarse:texture(shade),bloom1:texture(down[0]),bloom2:texture(down[1]),bloom3:texture(down[2]),inverseSize,clipDepth,occlusionStrength:{value:1},glowStrength:{value:.07},grade:{value:1}},true)
 function drawFull(target,mat){
   quad.material=mat;r.setRenderTarget(target);r.render(quad,cam)
 }
 function draw(scene,camera){
   if(!options.enabled){r.render(scene,camera);return}
   const w=r.domElement.width,h=r.domElement.height
   const samples=Math.min(options.samples,r.capabilities.maxSamples)
   if(samples!==color.samples){color.samples=samples;color.dispose()}
   if(w!==color.width||h!==color.height){
     color.setSize(w,h)
     air.setSize(Math.ceil(w/4),Math.ceil(h/4))
     shade.setSize(Math.ceil(w/2),Math.ceil(h/2))
     for(let [i,t] of down.entries())t.setSize(Math.max(1,w>>(2+i)),Math.max(1,h>>(2+i)))
     inverseSize.value.set(1/w,1/h)
   }
   r.setRenderTarget(color)
   r.render(scene,camera)
   const {triangles,calls}=r.info.render
   lens.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
   clipDepth.value.set(1/camera.near,1/camera.far)
   depth.value=color.depthTexture
   const auto=r.autoClear
   r.autoClear=false
   if(options.ao>0)drawFull(shade,ao)
   if(options.glow>0)for(let [i,t] of down.entries()){
     let src=i===0?color:down[i-1]
     blur.uniforms.image.value=src.texture;blur.uniforms.extract.value=i===0?1:0
     let size=i?1.19:1.51
     blur.uniforms.size.value.set(size/src.width,size/src.height)
     drawFull(t,blur)
   }
   final.uniforms.eyePos.value.copy(camera.position)
   final.uniforms.viewAxes.value.setFromMatrix4(camera.matrixWorld)
   const sun=options.sun,clouds=sun?.far.shadow
   const density=clouds?.map&&camera.position.y<300?options.particulate*(1.-T.MathUtils.smoothstep(camera.position.y,129,300)):0
   final.uniforms.particulate.value=density||0
   if(density){
     final.uniforms.sunTint.value.copy(sun.light.color).multiplyScalar(sun.light.intensity*.29)
     final.uniforms.lightDirection.value.copy(sun.sunDir)
     mist.uniforms.worldToSun.value.copy(clouds.matrix)
     mist.uniforms.occluders.value=clouds.map.texture
     drawFull(air,mist)
   }
   final.uniforms.drivingRain.value=options.body&&options.wet>.962?1:0
   if(options.body)final.uniforms.bodyFrame.value.setFromMatrix4(options.body.matrixWorld).transpose().multiply(final.uniforms.viewAxes.value)
   final.uniforms.wet.value=options.wet
   final.uniforms.timeRain.value=options.rainTime
   final.uniforms.fallbackSky.value=options.env
   final.uniforms.occlusionStrength.value=options.ao
   final.uniforms.glowStrength.value=options.glow
   final.uniforms.grade.value=options.grade
   final.uniforms.boost.value=options.boost
   const suit=options.suit
   if(suit&&(suit.overdrive>.015||suit.speed>89)){
     // w=0 cancels the camera translation, leaving a velocity in view space.
     const velocity=jetRush.value.set(suit.vx,suit.vy,suit.vz,0).applyMatrix4(camera.matrixWorldInverse)
     velocity.x/=lens.value.x;velocity.y/=lens.value.y
     velocity.w=Math.min(1,.41*suit.overdrive+.72*T.MathUtils.smoothstep(suit.speed,76,165))
   }else jetRush.value.set(0,0,0,0)
   drawFull(null,final)
   r.autoClear=auto
   // With autoReset disabled Three already accumulated all passes.
   // In the default mode only the final fullscreen triangle survives.
   if(r.info.autoReset){
    const passes=(density?1:0)+(options.ao>0?1:0)+(options.glow>0?down.length:0)
    r.info.render.calls+=calls+passes
    r.info.render.triangles+=triangles+passes
   }
 }
 return {draw,options}
}
