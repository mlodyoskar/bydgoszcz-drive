import {rangeProbe,rangeOutput} from "./coatProbe.js"
import {deckLight,pavingShadow} from "./quarry.js"
import {roadScans,streetTexture,bridgeStone} from "./roadScans.js"
import {bayPaving} from "./districtBays.js"
import {readJoinery,drawJoinery} from "./fenestraDistant.js"
import {fenestraGlazing,fenestraPatina} from "./fenestraGlazing.js"
import {coachwork} from "./showroom.js"
import {climate,commonWeather} from "./weather.js"
import {surfacing,masonryColor,masonryNormal,mineralCoat} from "./surfacing.js"
import {legends} from "./legends.js"
import {river} from "./water.js"
import {art} from "./assets.js"
import * as T from "three";
import { TAU, lerp, clamp, vec, shadowTex } from "./util.js";
import { atlas } from "./textures.js";
const palette = new Map();
function color(m) {
  if (!palette.has(m)) palette.set(m, new T.Color(m));
  return palette.get(m);
}
export function materials(env,d) {
  const vanities=coachwork(),finishes=surfacing(),panels=legends(d),glazing={value:env},eye={value:vec()};
  const common = { side: T.DoubleSide, vertexColors: true };
  const tiles = atlas(), grain=mineralCoat();
  const mat = new T.MeshLambertMaterial({ ...common, map: tiles });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms,climate,roadScans())
    shader.uniforms.paintCapture=rangeProbe(env)?.capturing||{value:0}
    shader.uniforms.facadeMineral={value:grain};
    shader.fragmentShader="uniform float paintCapture; uniform sampler2D facadeMineral;\n"+shader.fragmentShader;
    shader.uniforms.cityEnv=glazing;shader.uniforms.autoAtlas={value:vanities};shader.uniforms.probeEye=eye;
    shader.uniforms.surfaces={value:finishes};shader.uniforms.panels={value:panels};shader.uniforms.signalClock=signalClock;
    shader.vertexShader =
      "attribute float tile; varying float cell; varying vec3 panePt;\n" +
      shader.vertexShader.replace("#include <shadowmap_vertex>",pavingShadow(true)).replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n cell=tile; panePt=(modelMatrix*vec4(position,1.)).xyz;",
      );
    shader.fragmentShader =
      commonWeather+streetTexture+"uniform sampler2D autoAtlas;uniform samplerCube cityEnv; varying vec3 panePt; uniform vec3 probeEye; uniform sampler2D panels; uniform sampler2D surfaces; uniform float signalClock; varying float cell;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
 float idx=floor(cell+.5);
 vec2 wallSlope=vec2(0.);
 vec3 deckSlope=vec3(0.);
 float deckFinish=0.,deckSheen=0.,deckPond=0.;
 vec2 orig=vMapUv;
 vec2 at=(vec2(mod(idx,8.),7.-floor(idx/8.))+.016+fract(orig)*.968)/8.;
 vec2 dx=dFdx(orig)/8.; vec2 dy=dFdy(orig)/8.;
 ${bridgeStone}${bayPaving}if(idx==-60.||idx==-61.){
   vec2 surfaceUV=(vec2(5.,1.)+.016+fract(orig)*.968)/8.;
   vec3 slab=textureGrad(map,surfaceUV,dx,dy).rgb;
   vec2 a=vec2(5.,1.);
   vec2 uv0=(a+.016+fract(.243*orig+.062)*.968)/8.;
   vec3 old=textureGrad(map,uv0,dx*.243,dy*.243).rgb;
   diffuseColor.rgb*=idx==-60.?vec3(.392,.381,.373)+slab*.28+old*.317:vec3(.777)+slab*.497;
 }else if(idx<=-40.){
   float p=-idx-40.;
   vec2 atlasUV=(vec2(mod(p,4.),4.-floor(p*.25))+(p>=16.?orig:.004+fract(orig)*.992))/vec2(4.,5.);
   diffuseColor*=textureGrad(autoAtlas,atlasUV,clamp(dx*vec2(2.,1.6),vec2(-.024),vec2(.024)),clamp(dy*vec2(2.,1.6),vec2(-.024),vec2(.024)));
 }else if(idx<=-30.){
   ${masonryColor}
   ${fenestraPatina}
 }else if(idx<0.){}else if(idx>63.5){
   float p=idx-64.;
   vec2 panelUV=(vec2(mod(p,16.),127.-floor(p/16.))+vec2(.019,.046)+fract(orig)*vec2(.962,.908))/vec2(16.,128.);
   diffuseColor*=textureGrad(panels,panelUV,dx*vec2(.481,.05675),dy*vec2(.481,.05675));
 }else diffuseColor*=textureGrad(map,at,clamp(dx,vec2(-.025),vec2(.025)),clamp(dy,vec2(-.025),vec2(.025)));
 if(idx==13.||idx==15.||idx==17.) {
 vec2 q=vec2(0.167*orig.x-0.09*orig.y,.09*orig.x+.167*orig.y);
 float l=textureGrad(map,(vec2(mod(idx,8.),7.-floor(idx/8.))+.03+fract(q)*.94)/8.,dx*.2,dy*.2).r;
 diffuseColor.rgb*=clamp(.93+l*.69,.90,1.21);
 if(idx==15.) diffuseColor.rgb=min(diffuseColor.rgb,vec3(.23,.25,.13));
 if(idx==13.) diffuseColor.rgb=min(diffuseColor.rgb,vec3(.174));
 if(idx==17.) diffuseColor.rgb=min(diffuseColor.rgb,vec3(.287));
 }
 `,
      );
    shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n"+masonryNormal+"\n if(dot(deckSlope,deckSlope)>.0)normal=normalize(normal+mat3(viewMatrix)*deckSlope*(1.-wetness*.54));")
    shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",`
     outgoingLight+=diffuseColor.rgb*localLamps(panePt);
     // Local specular probe, parallax corrected with a finite room proxy.
     // Pane-to-pane shifts and double glazing avoid a single flat blue strip.
     if(idx==-21.||idx==-22.){
       ${readJoinery}
       vec3 E=normalize(vViewPosition);
       float f=pow(clamp(1.-abs(dot(E,normal)),.0,1.),3.);
       vec3 R=inverseTransformDirection(reflect(-E,normal),viewMatrix);
       float roomTransmission=1.;
       vec2 grid=floor(orig);
       float jitter=fract(sin(dot(grid,vec2(23.4,64.04)))*483.7)-.5;
       R.y+=.018*jitter+.014*sin(orig.x*3.14159);
       if(orig.x>=256.&&orig.x<896.){
         // Separate panes in older joinery are not optically coplanar.
         vec2 local=fract(orig)-.5;
         float bend=local.y*(.061-local.y*local.y)*.13;
         R.y+=bend+.007*sign(local.x)*jitter;
         R.xz+=vec2(R.z,-R.x)*local.x*(.033+.027*jitter);
       }
       vec3 px=panePt-probeEye;
       vec3 dir=normalize(R*max(62.,length(px)*1.8)+px*.62);
       vec3 sharp=textureLod(cityEnv,dir,idx==-22.?1.39:.61).rgb;
       vec3 bloom=textureLod(cityEnv,normalize(R+vec3(.031,.018,.01)),2.3).rgb;
       vec3 envLight=(.81*sharp+.19*bloom)*vec3(.74,.91,1.);
       {
        vec2 st=fract(orig);float pane=1.-.33*pow(abs(st.y-.5)*2.,5.);
        float tint=clamp(diffuseColor.g*1.6,.12,.74);
        float sky=.26+.74*smoothstep(-.45,.31,R.y);
        vec3 interior=mix(vec3(.006,.009,.012),diffuseColor.rgb,.23+.08*jitter);
        float visibility=.43+f*.55;
        outgoingLight=interior*(.75-f*.48)+envLight*(visibility*sky*(.33+tint*.98))*pane;
        if(idx==-22.)outgoingLight*=.7;
        ${fenestraGlazing}
       }
       if(cityNight>.07&&idx!=-22.){
        vec2 st=fract(orig);
        vec2 m=min(st,1.-st);
        float glassMask=1.-smoothstep(.043,.21,diffuseColor.g);
        float pane=smoothstep(.03,.112,min(m.x,m.y))*glassMask;
        vec3 faceNormal=inverseTransformDirection(normal,viewMatrix);
        float planeId=floor(dot(faceNormal,panePt)*.97+.1);
        vec2 uid=vec2(planeId,sign(planeId));
        float lampSeed=fract(sin(dot(grid,vec2(68.51,78.81))+dot(uid,vec2(39.,8.21)))*236.);
        float lit=smoothstep(.636,.669,lampSeed);
        vec3 amber=mix(vec3(1.7,.74,.24),vec3(1.2,1.14,.91),smoothstep(.86,.95,lampSeed));
        vec3 inside=amber*(.48+.92*diffuseColor.rgb)*(.28+.73*st.y);
        outgoingLight+=pane*lit*inside*cityNight*cityNight*roomTransmission;
       }
       ${drawJoinery}
     }
     if(idx==-26.){
       float delta=sin(.536*panePt.y+dot(panePt.xz,vec2(.067,.093)));
       float spot=.671+.239*delta;
       outgoingLight+=vec3(.014,.581,.434)*cityNight*spot;
     }
     if(idx==-25.){
       vec3 E=normalize(vViewPosition);
       float f=pow(clamp(1.-abs(dot(E,normal)),.0,1.),3.);
       vec3 R=inverseTransformDirection(reflect(-E,normal),viewMatrix);
       vec3 reflection=textureLod(cityEnv,R,.85).rgb;
       outgoingLight=outgoingLight*.89+reflection*(.037+.236*f+wetness*.042);
     }
     if(idx==-27.)outgoingLight+=vec3(.632,.718,.795)*(1.+cityNight*5.31);
     if(idx==-28.)outgoingLight+=vec3(.761,.021,.017)*(.41+cityNight*2.15);
     if(idx==-29.)outgoingLight+=vec3(3.2,.063,.029);
     if(idx==-23.)outgoingLight+=vec3(7.7,4.35,1.81)*cityNight;
     if(idx==-24.)outgoingLight+=vec3(5.43,4.77,3.98)*cityNight;

     if(idx>=${d.destinationFirst}.&&idx<${d.destinationEnd}.){
         vec2 cell=fract(orig*vec2(109.,15.));
         float dotShape=1.-smoothstep(.277,.514,length(cell-.5));
         float brightness=mix(dotShape,1.,smoothstep(.00002,.00039,length(dx)+length(dy)));
         outgoingLight=diffuseColor.rgb*(1.73+cityNight*.832)*(.711+.29*brightness);
     }
     if(idx==-19.)outgoingLight+=diffuseColor.rgb*(.125+cityNight*3.2);
     if(idx==-20.)outgoingLight=diffuseColor.rgb*2.35;
     if(idx<0. && idx>=-6.){
       float n=-idx-1.;float cycle=mod(signalClock+floor(n/3.)*16.,32.);
       float phase=cycle<12.?2.:cycle<15.?1.:0.;
       float on=1.-step(.3,abs(phase-mod(n,3.)));
       outgoingLight=diffuseColor.rgb*(.034+on*3.1)+vec3(.01);
     }
     ${deckLight}
     bool isDeck=(idx>=-67.&&idx<=-60.)||(idx>=48.&&idx<=50.)||idx==13.||idx==17.;
     float roadWater=0.;
     if(isDeck&&wetness>.0){
       vec3 face=inverseTransformDirection(normal,viewMatrix);
       roadWater=wetness*smoothstep(.75,.999,abs(face.y))*(deckFinish>0.?deckPond:idx==50.?.55:.83);
       outgoingLight*=1.-roadWater*.413;
     }
     #include <opaque_fragment>
     if(roadWater>.0)gl_FragColor.a=1.-roadWater;
     ${rangeOutput}

    `)
  };
  const wind={value:0},signalClock={value:0},focus={value:vec()},rotorDraft={value:new T.Vector4(0,0,0,0)}
  function canopy(texture,branch=false){
   const shaderMat=new T.MeshLambertMaterial({
      ...common,
      map:new T.Texture(texture),
      alphaTest:branch?.48:.45,
      alphaToCoverage:true,
   });
   shaderMat.map.needsUpdate=true
   shaderMat.map.colorSpace=T.SRGBColorSpace
   shaderMat.map.anisotropy=4
   shaderMat.defines={SPRAY_BATCH:branch?1:0}
   shaderMat.onBeforeCompile=shader=>{
     shader.uniforms.wind=wind
     shader.uniforms.rotorDraft=rotorDraft
     shader.uniforms.focus=focus
     shader.vertexShader="varying vec3 worldPos;uniform vec4 rotorDraft;uniform float wind;\n"+shader.vertexShader.replace(
       "#include <begin_vertex>",`
       #include <begin_vertex>
       worldPos=(modelMatrix*vec4(position,1.)).xyz;
       float gust=sin(position.x*.29+position.z*.232+wind*1.27)+.46*sin(position.z*.78-wind*1.63+position.y*1.7);
       transformed.x+=.029*gust*smoothstep(.08,.75,uv.y);
       transformed.z+=.013*gust*smoothstep(.08,.75,uv.y);
       if(abs(rotorDraft.w)>.001){
         vec3 delta=worldPos-rotorDraft.xyz;
         float radial=length(delta.xz),below=-delta.y;
         // Negative power denotes the narrow jetpack wake. A rotor disk
         // and two nozzles have very different ground footprints.
         float plume;
         if(rotorDraft.w<0.){
           plume=(-rotorDraft.w)*.81*(1.-smoothstep(1.7,8.,below))*smoothstep(-.4,.85,below);
           plume*=1.-smoothstep(.72,2.1+.2*max(0.,below),radial);
         }else{
           plume=rotorDraft.w*(1.-smoothstep(6.,21.,below))*smoothstep(-2.,1.4,below);
           plume*=1.-smoothstep(3.,11.5+.24*max(0.,below),radial);
         }
         if(plume>.0001){
           float spring=smoothstep(.09,.85,fract(uv.y*2.));
           float pulse=.91+.115*sin(wind*20.-radial*1.468)+.113*sin(wind*29.1+position.z*2.37);
           vec2 dir=delta.xz/max(1.13,radial);
           float force=plume*spring*pulse;
           transformed.xz+=(dir*.243+vec2(dir.y,-dir.x)*.052)*force;
           transformed.y-=force*(.231-.106*smoothstep(1.,7.,radial));
         }
       }
       `)
     shader.fragmentShader="varying vec3 worldPos;uniform vec3 focus;\n"+shader.fragmentShader
     shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_begin>",`
       #include <normal_fragment_begin>
       // Rounded foliage volumes retain indirect skylight even when an
       // individual shoot happens to be edge-on to the sun.
       vec3 skyUp=mat3(viewMatrix)*vec3(.0,1.,.0);
       vec3 faceLight=normal*.16;
       normal=normalize(faceLight+skyUp+.41*leafEye);
       `).replace("#include <map_fragment>",`
       #include <map_fragment>
       vec3 cameraToTarget=focus-cameraPosition;
       vec3 rel=worldPos-cameraPosition;
       float g=clamp(dot(rel,cameraToTarget)/max(.001,dot(cameraToTarget,cameraToTarget)),0.,1.);
       if(length(cameraToTarget)<18.&&g<.982&&length(rel-cameraToTarget*g)<1.17)discard;
       // A profile compressed to a few pixels is not an opaque needle.
       // Fade grazing coverage only at close range. The overlapping
       // shoots preserve the silhouette over camera movement.
       vec3 leafEye=normalize(vViewPosition);
       float viewAngle=abs(dot(normalize(vNormal),leafEye));
       float rangeFade=smoothstep(3.,21.,length(rel));
       float grazing=smoothstep(.04,.319,viewAngle+rangeFade*.197);
       diffuseColor.a*=mix(.127,1.,grazing);
       float luma=dot(diffuseColor.rgb,vec3(.28,.62,.1));
       float green=smoothstep(.0,.11,diffuseColor.g-diffuseColor.b);
       float localHeight=vMapUv.y;
       #if SPRAY_BATCH==1
         localHeight=fract(vMapUv.y*2.);
       #endif
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(luma),.161)
           *vec3(.996,.935,.987)*(.674+.572*smoothstep(.015,.893,localHeight));
       #if NUM_DIR_LIGHTS > 0
         // Thin leaves transmit a fraction of the incoming sunlight.
         // Keep that term tied to the active sun for rain and twilight.
         float transmission=smoothstep(-.32,.951,-dot(leafEye,directionalLights[0].direction));
         totalEmissiveRadiance+=directionalLights[0].color*diffuseColor.rgb
            *mix(.009,.099,transmission)*mix(.45,1.,green)*vec3(1.05,1.,.78);
       #endif
       `)
   }
   return shaderMat
  }
  const leaf=canopy(art.drzewa),plant=canopy(art.rosliny,true)
  const shadow = new T.MeshBasicMaterial({
    map: shadowTex(),
    transparent: true,
    opacity: 0.66,
    depthWrite: false,
    ...common,
  });
  const water=river(env)
  return {mat,leaf,plant,shadow,water,wind,signalClock,focus,rotorDraft,glazing,eye};
}
// A small slab pool avoids growing ordinary numeric arrays into tens of
// megabytes. Batches interleave the coordinates and UVs, and transfer a
// linear 16-bit colour plus a signed material index per vertex.
const slabs=new Map()
function acquire(n){
 let pool=slabs.get(n)
 if(pool?.length)return pool.pop()
 return {n,xyz:new Float32Array(5*n),ink:new Uint16Array(3*n),idx:new Int16Array(n)}
}
function release(pool){
 let list=slabs.get(pool.n)
 if(!list)slabs.set(pool.n,list=[])
 if(list.length<(pool.n<8192?9:pool.n<32768?3:1))list.push(pool)
}
// Reserve an entire primitive in one step. Vertex offsets are stable
// because damage, curved normals and vegetation use the original order.
function point(dst,i,x,y,z,u,v){
 const k=i*5
 dst[k]=x;dst[k+1]=y;dst[k+2]=z;dst[k+3]=u;dst[k+4]=v
}
function face(dst,i,x,z,X,Z,y,h,Y,H,u,v){
 point(dst,i,x,y,z,0,0)
 point(dst,i+1,X,Y,Z,u,0)
 point(dst,i+2,X,H,Z,u,v)
 point(dst,i+3,x,y,z,0,0)
 point(dst,i+4,X,H,Z,u,v)
 point(dst,i+5,x,h,z,0,v)
}
const circles=[]
function ring(n){
 let a=circles[n]
 if(a)return a
 a=circles[n]=new Float64Array(2*n+2)
 a[0]=1
 for(let i=1;i<=n;i++){
  const t=(i*TAU)/n
  a[2*i]=Math.cos(t);a[2*i+1]=Math.sin(t)
 }
 return a
}
export class Batch {
  constructor() {
    this.base=0;
    this.drape=null;
    this.buffer=acquire(384)
    this.count=0
  }
  reserve(n,m,k) {
    const start=this.count,end=start+n
    let a=this.buffer
    if(end>a.n){
      const b=acquire(a.n*2)
      b.xyz.set(a.xyz);b.ink.set(a.ink);b.idx.set(a.idx)
      release(a);a=this.buffer=b
    }
    const colors=a.ink,tiles=a.idx,c=color(m)
    const r=Math.round(c.r*65535),g=Math.round(c.g*65535),b=Math.round(c.b*65535)
    for(let i=start,j=3*start;i<end;i++,j+=3){
      colors[j]=r;colors[j+1]=g;colors[j+2]=b;tiles[i]=k
    }
    this.count=end
    return a.xyz
  }
  height(p){
    return p[1]+(this.drape?this.drape(p[0],p[2]):this.base)
  }
  v(p,u,v,m,k) {
    const i=this.count,a=this.reserve(1,m,k)
    point(a,i,p[0],this.height(p),p[2],u,v)
  }
  tri(a,b,c,k=19,m=0xffffff,u=1,v=1){
    const i=this.count,t=this.reserve(3,m,k)
    point(t,i,a[0],this.height(a),a[2],0,0)
    point(t,i+1,b[0],this.height(b),b[2],u,0)
    point(t,i+2,c[0],this.height(c),c[2],u*.5,v)
  }
  quad(a,b,c,d,k=19,m=0xffffff,u=1,v=1,v0=0,u0=0){
    const i=this.count,t=this.reserve(6,m,k)
    const y=this.height(a),Y=this.height(c),U=u+u0,V=v+v0
    point(t,i,a[0],y,a[2],u0,v0)
    point(t,i+1,b[0],this.height(b),b[2],U,v0)
    point(t,i+2,c[0],Y,c[2],U,V)
    point(t,i+3,a[0],y,a[2],u0,v0)
    point(t,i+4,c[0],Y,c[2],U,V)
    point(t,i+5,d[0],this.height(d),d[2],u0,V)
  }
  wall(x, z, X, Z, y, h, k = 19, m = 0xffffff, u = 1, v = 1) {
    const i=this.count,t=this.reserve(6,m,k)
    const a=this.drape?this.drape(x,z):this.base,b=this.drape?this.drape(X,Z):this.base
    face(t,i,x,z,X,Z,y+a,h+a,y+b,h+b,u,v)
  }
  floor(a,b,c,k,m,s){
    const i=this.count,t=this.reserve(3,m,k)
    point(t,i,a[0],this.height(a),a[2],a[0]/s,a[2]/s)
    point(t,i+1,b[0],this.height(b),b[2],b[0]/s,b[2]/s)
    point(t,i+2,c[0],this.height(c),c[2],c[0]/s,c[2]/s)
  }
  path(x, z, X, Z, y, w, k, m = 0xffffff, s = 6) {
    let l = Math.hypot(X - x, Z - z);
    if (l < 0.005) return;
    let vx = ((Z - z) * w) / (2 * l),
      vz = ((x - X) * w) / (2 * l);
    let a = [x + vx, y, z + vz],
      b = [X + vx, y, Z + vz],
      c = [X - vx, y, Z - vz],
      d = [x - vx, y, z - vz];
    this.floor(a, b, c, k, m, s);
    this.floor(a, c, d, k, m, s);
  }
  circle(x, z, y, r, k, m = 0xffffff, s = 6, n = 12) {
    const arc=ring(n)
    let a = [x + r, y, z];
    for (let j = 1; j <= n; j++) {
      const b=[x+r*arc[2*j],y,z+r*arc[2*j+1]]
      this.floor([x, y, z], a, b, k, m, s);
      a = b;
    }
  }
  block(x,y,z,w,h,d,m=0xffffff,k=19,a=0){
    // All five faces share the same four terrain samples. Keep each
    // vertex in its original slot for normals and destructible parts.
    const i=this.count,t=this.reserve(30,m,k)
    const c=Math.cos(a),s=Math.sin(a)
    const u=c*w*.5,v=s*w*.5,U=-s*d*.5,V=c*d*.5
    const ax=x-u-U,az=z-v-V,bx=x+u-U,bz=z+v-V
    const cx=x+u+U,cz=z+v+V,dx=x-u+U,dz=z-v+V
    const A=this.drape?this.drape(ax,az):this.base,B=this.drape?this.drape(bx,bz):this.base
    const C=this.drape?this.drape(cx,cz):this.base,D=this.drape?this.drape(dx,dz):this.base
    const H=y+h
    point(t,i,ax,H+A,az,0,0)
    point(t,i+1,bx,H+B,bz,1,0)
    point(t,i+2,cx,H+C,cz,1,1)
    point(t,i+3,ax,H+A,az,0,0)
    point(t,i+4,cx,H+C,cz,1,1)
    point(t,i+5,dx,H+D,dz,0,1)
    face(t,i+6,ax,az,bx,bz,y+A,H+A,y+B,H+B,1,1)
    face(t,i+12,bx,bz,cx,cz,y+B,H+B,y+C,H+C,1,1)
    face(t,i+18,cx,cz,dx,dz,y+C,H+C,y+D,H+D,1,1)
    face(t,i+24,dx,dz,ax,az,y+D,H+D,y+A,H+A,1,1)
  }
  pole(x,z,y,h,r,R,m,n=7,k=19){
    const arc=ring(n)
    let a=[x+r,y,z],b=[x+R,h,z]
    for(let i=1;i<=n;i++){
      const u=arc[2*i],v=arc[2*i+1],c=[x+r*u,y,z+r*v],d=[x+R*u,h,z+R*v]
      this.quad(a,c,d,b,k,m)
      a=c;b=d
    }
  }
  bar(a,b,r,m,n=5){
    // Build the same orthonormal frame as the old per-face vector
    // products, without cloning four vectors for each side of the bar.
    const arc=ring(n),dir=vec(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
    const u=vec(0,1,0).cross(dir).normalize().multiplyScalar(r)
    if(!u.lengthSq())u.set(r,0,0)
    const v=dir.clone().cross(u)
    let p=[a[0]+u.x,a[1]+u.y,a[2]+u.z],q=[b[0]+u.x,b[1]+u.y,b[2]+u.z]
    for(let i=1;i<=n;i++){
      const c=arc[i*2],s=arc[i*2+1]
      const x=u.x*c+v.x*s,y=u.y*c+v.y*s,z=u.z*c+v.z*s
      const P=[a[0]+x,a[1]+y,a[2]+z],Q=[b[0]+x,b[1]+y,b[2]+z]
      this.quad(p,q,Q,P,19,m)
      p=P;q=Q
    }
  }
  build(material, group, cast = true, receive = true, prepare = null) {
    let n=this.count,data=this.buffer
    if(!n){release(data);return}
    const geo=new T.BufferGeometry(),a=data.xyz.slice(0,n*5)
    let interleaved=new T.InterleavedBuffer(a,5)
    geo.setAttribute("position",new T.InterleavedBufferAttribute(interleaved,3,0))
    geo.setAttribute("uv",new T.InterleavedBufferAttribute(interleaved,2,3))
    geo.setAttribute("color",new T.BufferAttribute(data.ink.slice(0,n*3),3,true))
    geo.setAttribute("tile",new T.BufferAttribute(data.idx.slice(0,n),1))
    release(data);this.buffer=null
    let ns=new Int8Array(n*3)
    for(let i=0,k=0;i<a.length;i+=15,k+=9){
      let ux=a[i+5]-a[i],uy=a[i+6]-a[i+1],uz=a[i+7]-a[i+2]
      let vx=a[i+10]-a[i],vy=a[i+11]-a[i+1],vz=a[i+12]-a[i+2]
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
      let f=127/Math.sqrt(x*x+y*y+z*z+1e-30)
      ns[k]=ns[k+3]=ns[k+6]=Math.round(x*f)
      ns[k+1]=ns[k+4]=ns[k+7]=Math.round(y*f)
      ns[k+2]=ns[k+5]=ns[k+8]=Math.round(z*f)
    }
    for(let [from,to] of this.curves||[])smoothNormals(ns,a,geo.attributes.tile.array,from,to)
    geo.setAttribute("normal",new T.BufferAttribute(ns,3,true))
    if(!prepare)geo.computeBoundingSphere();
    let o = new T.Mesh(geo, material);
    if(this.parts?.length)o.userData.fittings=this.parts
    o.castShadow = cast;
    o.receiveShadow = receive;
    group.add(o);
    if(prepare)prepare(o)
    return o;
  }
}

// Average matching vertices across the lengthwise profile strips without
// rounding the panel gaps or vertical shut faces. Each side can be mirrored.
function smoothNormals(ns,xyz,tiles,from,to){
 const slots=new Map()
 for(let i=from;i<to;i++){
   let k=tiles[i]
   if(k!==-25&&k!==-22&&(k>-56||k<-59))continue
   let x=Math.round(xyz[i*5]*1000),y=Math.round(xyz[i*5+1]*1000),z=Math.round(xyz[i*5+2]*1000)
   let h=(Math.imul(x,2166136261)^Math.imul(y,374761393)^Math.imul(z,92837111))^k
   let slot=slots.get(h)
   if(slot==null){slots.set(h,[i*3]);continue}
   slot.push(i*3)
 }
 for(let list of slots.values())if(list.length>1){
   const buffer=[]
   for(let i of list){
     let x=0,y=0,z=0
     for(let q of list){
       const f=(ns[i]*ns[q]+ns[i+1]*ns[q+1]+ns[i+2]*ns[q+2])*.000062
       if(Math.abs(f)<.479)continue
       const v=Math.sign(f)
       x+=v*ns[q];y+=v*ns[q+1];z+=v*ns[q+2]
     }
     let m=127/Math.sqrt(x*x+y*y+z*z+1e-12)
     buffer.push(Math.round(m*x),Math.round(m*y),Math.round(m*z))
   }
   for(let i=0;i<list.length;i++){
     let k=i*3,q=list[i]
     ns[q]=buffer[k];ns[q+1]=buffer[k+1];ns[q+2]=buffer[k+2]
   }
 }
}
