import * as T from "three"
import {art} from "./assets.js"

// Authored and scanned materials share one metre scale across all sectors.
// Reuse the same GPU textures on the mesh terrain and the elevated bridges.
let surfaces
export function roadScans(){
 if(surfaces)return surfaces
 const texture=(image,color)=>{
  const t=new T.Texture(image)
  t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace
  t.flipY=false;t.anisotropy=color?6:4;t.needsUpdate=true
  return {value:t}
 }
 return surfaces={streetAlbedo:texture(art.szosy,true),streetNormal:texture(art.kruszywo,false)}
}
export const streetTexture=`
 uniform sampler2D streetAlbedo;
 uniform sampler2D streetNormal;
 const vec2 texScale=vec2(.3125,.46875);
 vec2 roadPlace(vec2 cell,vec2 p){return (cell+.03125+.9375*fract(p))*vec2(.3333333333,.5);}
 // Use gradients taken from the uninterrupted coordinates. Gutters contain
 // the opposite edge and prevent seams at the folds and atlas boundaries.
 vec3 roadColour(vec2 cell,vec2 uv,vec2 gx,vec2 gy){
    return textureGrad(streetAlbedo,roadPlace(cell,uv),clamp(gx*texScale,-.012,.012),clamp(gy*texScale,-.012,.012)).rgb;
 }
 vec3 roadNormal(vec2 cell,vec2 uv,vec2 gx,vec2 gy){
    vec3 n=textureGrad(streetNormal,roadPlace(cell,uv),clamp(gx*texScale,-.012,.012),clamp(gy*texScale,-.012,.012)).rgb;
    return vec3((n.rg-vec2(.502))*1.12,n.b);
 }
 vec3 greyStone(vec3 source,float saturation){
    return mix(vec3(dot(source,vec3(.275,.565,.16))),source,saturation);
 }
`
export function pavingCode(s){
 // The red and green bits continue to identify the paving class. Blue
 // stores a direction modulo pi, independent of the order of road nodes.
 const i=(24+Math.round(Math.atan2(s.uz,s.ux)*24/Math.PI))%24
 return "rgb(0,255,"+(40+7*i)+")"
}
export const roadFinish=`
 vec3 blockPavers=vec3(.153,.149,.143);
 float reach=length(vViewPosition);
 float clarity=1.-smoothstep(24.,123.,reach);
 float reliefDetail=1.-smoothstep(6.5,43.,reach);
 float polish=clamp(1.-surfaceMask.a,.0,.68)*clarity;
 vec2 pavingSlope=vec2(0.);
 float microRough=.75;
 float hollow=0.;
 vec2 px=dFdx(p),py=dFdy(p);
 if(reach<123.){
   if(rgb.r+bike+white>.002){
    // Break up the long tar seam in the older 3 m scan with two differently
    // oriented fields. The newer asphalt fills in repaired and worn sections.
    const mat2 oldRot=mat2(.867,.498,-.498,.867);
    const mat2 fineRot=mat2(.949,-.316,.316,.949);
    vec2 shift=vec2(patchNoise*.142+splotch*.031,splotch*.07+patchNoise*.202);
    vec2 a=(oldRot*p+shift)/3.,b=fineRot*p/2.1;
    vec2 ax=oldRot*px/3.,ay=oldRot*py/3.,bx=fineRot*px/2.1,by=fineRot*py/2.1;
    float oldAge=smoothstep(.22,.71,.71*patchNoise+.19*splotch+.10*tiny);
    vec3 aggregateOld=roadColour(vec2(0.),a,ax,ay);
    vec3 aggregateNew=roadColour(vec2(1.,0.),b,bx,by);
    vec3 bitumen=mix(aggregateNew*1.03,aggregateOld*vec3(.754,.793,.843),oldAge);
    float fade=smoothstep(.26,.64,patchNoise+.085*tiny);
    vec3 weathered=bitumen*(.896+.093*splotch+.079*fade);
    tarmac=mix(tarmac,weathered*(1.-polish*(.34+.16*splotch)),clarity);
    stripe*=1.-clarity*min(.42,polish*.53+smoothstep(.59,.87,.41*patchNoise+.31*tiny+.28*fleck)*.226);
    if(reliefDetail>.0){
     vec3 under=roadNormal(vec2(0.),a,ax,ay);
     vec3 sealed=roadNormal(vec2(1.,0.),b,bx,by);
     pavingSlope=mix(sealed.xy*fineRot,under.xy*oldRot,oldAge)*(.98-.58*polish);
     microRough=mix(sealed.z,under.z,oldAge)-polish*.114;
     hollow=clamp((.078-bitumen.g)*6.,-.31,.37);
    }
   }
   if(bricks){
    float angle=floor((blockCode*255.-40.)/7.+.5)*.130899694;
    mat2 bearing=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
    vec2 origin=vec2(0.);
    // The survey frame for Kossaka also anchors the transverse brick rows.
    vec2 k=mat2(.903467,.428659,-.428659,.903467)*(p-vec2(-1373.,1355.));
    if(k.x> -49.3&&k.x<118.542&&abs(k.y-7.15)<3.6){
     bearing=mat2(.903467,.428659,-.428659,.903467);origin=vec2(-1373.,1355.);
    }
    vec2 v=mat2(.835,.550,-.550,.835)*(p-vec2(-1430.7,1587.1));
    if(v.x> -52.&&v.x<67.5&&abs(v.y)<3.6){
     bearing=mat2(.835,.550,-.550,.835);origin=vec2(-1430.7,1587.1);
    }
    vec2 scale=vec2(1./2.134,1./2.312);
    vec2 uv=(bearing*(p-origin)).yx*scale;
    vec2 gx=(bearing*px).yx*scale,gy=(bearing*py).yx*scale;
    vec3 surface=roadColour(vec2(2.,1.),uv,gx,gy);
    blockPavers=vec3(.034)+greyStone(surface,.104)*vec3(2.48,2.52,2.61);
    blockPavers*=(1.-polish*.341)*(.951+.075*splotch);
    castStone=mix(castStone,blockPavers,clarity);
    if(reliefDetail>.0){
     vec3 micro=roadNormal(vec2(2.,1.),uv,gx,gy);
     pavingSlope=micro.yx*bearing*1.07;
     microRough=micro.z;
     hollow=clamp((.14-blockPavers.g)*3.,-.24,.34);
    }
   }else if(rgb.b>.002||rgb.g>.002){
    // Granite setts and larger precast slabs. The staggered rows must not
    // inherit the grain warp that hides repetition on asphalt.
    float stone=rgb.b/max(.001,rgb.b+rgb.g);
    vec2 A=p/1.8,X=px/1.8,Y=py/1.8;
    vec2 C=p/2.5;
    vec3 slab=roadColour(vec2(2.,0.),A,X,Y);
    vec3 older=roadColour(vec2(0.,1.),C,px*.4,py*.4);
    castStone=mix(castStone,greyStone(slab,.31)*vec3(1.47,1.53,1.60),clarity);
    granite=mix(granite,greyStone(older,.61)*vec3(1.59,1.63,1.69),clarity);
    if(reliefDetail>.0){
     vec3 micro=mix(roadNormal(vec2(2.,0.),A,X,Y),roadNormal(vec2(0.,1.),C,px*.4,py*.4),stone);
     float pavementWeight=min(1.,rgb.g+rgb.b);
     pavingSlope=mix(pavingSlope,micro.xy*mix(.83,1.43,stone),pavementWeight);
     microRough=mix(microRough,micro.z,pavementWeight);
     hollow=mix(hollow,clamp((.139-mix(slab.g,older.g,stone))*4.,-.27,.42),pavementWeight);
    }
   }
 }
`
export const wetRoad=`
 // Water accumulates in shallow depressions and polished wheel paths. The
 // same mask drives the screen-space reflections and the material itself.
 float pond=clamp(patchNoise*.59+splotch*.297+tiny*.095+polish*.254+hollow*.126,0.,1.);
 float pooling=smoothstep(.49,.716,pond);
 float roadWater=wetness*clamp(1.-soil*.977-gravel*.75-rgb.g*.414,.0,1.)*(.318+.646*pooling);
 diffuseColor.rgb*=1.-.485*roadWater;
 float oldRough=.77-.17*rgb.r+.084*soil-.16*rgb.b+.14*(splotch-.5);
 float finish=clamp(.19+.683*microRough+.048*(tiny-.5),.44,.912);
 roughnessFactor=clamp(mix(oldRough,finish,reliefDetail*(1.-soil-gravel))-.458*roadWater,.139,1.);
`
export const pavingRelief=`
 vec3 ex=dFdx(-vViewPosition),ey=dFdy(-vViewPosition);
 vec3 sx=cross(ey,normal),sy=cross(normal,ex);
 float det=dot(ex,sx);
 vec3 slope=sign(det)*(dFdx(relief)*sx+dFdy(relief)*sy);
 float strength=mix(.034,.009,clamp(rgb.r+rgb.g+rgb.b+white+bike,0.,1.))*(1.-smoothstep(18.,56.,reach));
 vec3 bump=mat3(viewMatrix)*vec3(pavingSlope.x,0.,pavingSlope.y);
 normal=normalize(normal+(bump*reliefDetail-slope*strength/max(1e-8,abs(det)))*(1.-roadWater*.67));
`

// Encode track wear into the alpha channel already present on a road
// class tile. One stroke for the outer tyre haze, a second for rubber.
// No extra image or geometry is regenerated during the render loop.
export function wheelPaths(ctx,segments){
 ctx.save()
 ctx.globalCompositeOperation="destination-out"
 ctx.lineCap="round"
 ctx.beginPath()
 function path(offset,s){
  const u=-s.uz*offset,v=s.ux*offset
  ctx.moveTo(s.x+u,s.z+v)
  ctx.lineTo(s.X+u,s.Z+v)
 }
 for(const s of segments){
  if(s.cl>5||s.flags&10||s.flags&4&&!(s.flags&256)||s.track||s.w<2.8)continue
  const count=Math.max(1,Math.min(6,s.lanes||1,Math.floor(s.w/2.56)))
  for(let j=0;j<count;j++){
   const off=((j+.5)/count-.5)*s.w
   path(off-.755,s);path(off+.755,s)
  }
 }
 for(const [w,a] of [[1.14,.085],[.72,.091],[.431,.135]]){
  ctx.strokeStyle="rgba(0,0,0,"+a+")";ctx.lineWidth=w;ctx.stroke()
 }
 ctx.restore()
}

// Elevated decks use a road-relative UV following the spline. Resolve the
// tangent from local derivatives so both carriageways share the same light.
export const bridgeStone=`
 if(idx==49.||idx==48.||idx==50.||idx==-63.||idx==-64.){
   vec3 background=textureGrad(map,at,clamp(dx,vec2(-.025),vec2(.025)),clamp(dy,vec2(-.025),vec2(.025))).rgb;
   bool plaza=idx==-63.,setts=idx==-64.;
   if(plaza||setts)background=plaza?vec3(.445,.431,.41):vec3(.306,.28,.249);
   vec3 tangentX=dFdx(panePt),tangentY=dFdy(panePt);
   float norm=dot(cross(tangentX,tangentY),cross(tangentX,tangentY));
   float grade=abs(tangentX.x*tangentY.z-tangentX.z*tangentY.x);
   float dist=length(vViewPosition);
   if(dist<121.&&grade*grade>.80*norm){
     float ratio=idx==49.?1.23:idx==50.?1.829:2.238;
     vec2 slot=idx==49.?vec2(1.):idx==50.?vec2(2.,0.):vec2(1.,0.);
     if(plaza){ratio=1.;slot=vec2(2.,0.);}
     if(setts){ratio=1.;slot=vec2(0.,1.);}
     vec2 uv=orig*ratio;
     vec3 stone=roadColour(slot,uv,dx*8.*ratio,dy*8.*ratio);
     vec3 tinted=idx==49.?greyStone(stone,.327)*vec3(1.11,1.14,1.18):
                 idx==50.?greyStone(stone,.315)*1.31:stone*1.83;
     if(plaza){
       // The scans of sawn stone have hard joints every third of a tile.
       // Give the exposed flags their own slight tint and a worn margin.
       vec2 grid=uv*vec2(3.,6.);
       grid.x+=.5*mod(floor(grid.y),2.);
       vec2 id=floor(grid);
       float age=fract(52.982*fract(dot(id,vec2(.06711056,.00583715))));
       vec2 edge=min(fract(grid),1.-fract(grid))*vec2(.932,.466);
       float cut=min(edge.x,edge.y);
       vec2 pixel=max(abs(dx),abs(dy))*22.37;
       float width=clamp(max(pixel.x,pixel.y),.002,.08);
       float seam=(1.-smoothstep(.005-width,.005+width,cut))*min(1.,.017/width);
       vec3 stoneTint=mix(vec3(.914,.935,.968),vec3(1.039,1.02,.985),age);
       tinted=(greyStone(stone,.21)*1.769+vec3(.083,.088,.097))*stoneTint;
       tinted*=1.-.39*seam-.071*(1.-smoothstep(.005,.032,cut))*(1.-smoothstep(14.,42.,dist));
     }
     if(setts)tinted=greyStone(stone,.68)*vec3(1.69,1.72,1.81);
     float clarity=1.-smoothstep(41.,121.,dist);
     background=mix(background,tinted,clarity);
     if(dist<37.){
       vec2 slope=roadNormal(slot,uv,dx*8.*ratio,dy*8.*ratio).xy;
       float side=sign(dx.x*dy.y-dx.y*dy.x);
       vec3 S=tangentX*dy.y-tangentY*dx.y;
       vec3 T=tangentY*dx.x-tangentX*dy.x;
       if(dot(S,S)*dot(T,T)>1.e-24)deckSlope=side*(normalize(S)*slope.x+normalize(T)*slope.y)*
         (1.-smoothstep(5.,37.,dist))*(idx==49.||setts?1.43:.94);
     }
   }
   diffuseColor.rgb*=background;
 }else `
