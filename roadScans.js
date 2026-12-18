import * as T from "three"
import {art} from "./assets.js"
import {quarry} from "./quarry.js"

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
 const roadGrain=texture(art.granit,false)
 roadGrain.value.wrapS=roadGrain.value.wrapT=T.RepeatWrapping
 return surfaces={roadGrain,streetAlbedo:texture(art.szosy,true),streetNormal:texture(art.kruszywo,false)}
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
${quarry}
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
 float cutSurface=0.;
 vec2 px=dFdx(p),py=dFdy(p);
 vec2 ray=(p-cameraPosition.xz)/max(.125,max(abs(worldPos.y-cameraPosition.y),reach*.264));
 float reliefRange=1.-smoothstep(6.,19.,reach);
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
    float fracture=.0;
    if(reliefRange>.0) {
      // Height under the cracks remains tied to the weathered field.
      a=insetStone(vec2(0.),a,ax,ay,oldRot*ray*(.0028*reliefRange),fracture);
      fracture*=reliefRange;
    }
    vec3 aggregateOld=roadColour(vec2(0.),a,ax,ay);
    vec3 aggregateNew=roadColour(vec2(1.,0.),b,bx,by);
    vec3 bitumen=mix(aggregateNew*1.03,aggregateOld*vec3(.754,.793,.843),oldAge);
    float fade=smoothstep(.26,.64,patchNoise+.085*tiny);
    vec3 weathered=bitumen*(.896+.093*splotch+.079*fade);
    vec3 chips=vec3(0.);
    if(reliefDetail>.0){
     vec2 scale=vec2(1.17,1.755);
     chips=mineral(p*scale,px*scale,py*scale);
     float split=oldAge*smoothstep(.57,.98,fracture);
     float salt=smoothstep(.52,.81,.41*splotch+.34*patchNoise+.25*tiny);
     weathered*=1.+reliefDetail*(chips.x*(.879-.23*oldAge)-.31*split+.082*salt);
     stripe*=1.+.594*chips.x;
    }
    tarmac=mix(tarmac,weathered*(1.-polish*(.34+.16*splotch)),clarity);
    stripe*=1.-clarity*min(.42,polish*.53+smoothstep(.59,.87,.41*patchNoise+.31*tiny+.28*fleck)*.226);
    if(reliefDetail>.0){
     vec3 under=roadNormal(vec2(0.),a,ax,ay);
     vec3 sealed=roadNormal(vec2(1.,0.),b,bx,by);
     pavingSlope=mix(sealed.xy*fineRot,under.xy*oldRot,oldAge)*(1.12-.58*polish)+chips.yz*.611;
     microRough=mix(sealed.z,under.z,oldAge)-polish*.114+fracture*.074;
     hollow=clamp((.078-bitumen.g)*6.+fracture*oldAge*.42,-.31,.69);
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
    float bed=0.;
    if(reliefRange>.0)uv=insetStone(vec2(2.,1.),uv,gx,gy,(bearing*ray).yx*scale*(.0096*reliefRange),bed);
    bed*=reliefRange;
    vec3 surface=roadColour(vec2(2.,1.),uv,gx,gy);
    blockPavers=vec3(.034)+greyStone(surface,.104)*vec3(2.48,2.52,2.61);
    blockPavers*=(1.-polish*.341)*(.951+.075*splotch);
    if(reliefDetail>.0){
     vec3 micro=roadNormal(vec2(2.,1.),uv,gx,gy);
     // A real 11 by 22 running bond. Vary individual blocks but leave
     // their original grain and staggered mortar courses continuous.
     vec2 grid=uv*vec2(11.,22.);
     grid.x+=.5*mod(floor(grid.y),2.);
     vec2 id=floor(grid);
     float lot=cutHash(id);
     float tint=cutHash(id+vec2(.61,.708));
     float pores=smoothstep(.19,.93,bed);
     vec2 zoom=vec2(1.047,1.57);
     vec3 flake=mineral(p*zoom,px*zoom,py*zoom);
     float stain=smoothstep(.48,.81,.41*splotch+.34*patchNoise+.25*tiny);
     vec3 faceTone=mix(vec3(.958,.984,1.039),vec3(1.053,1.025,.963),tint);
     faceTone*=.857+.292*lot-.117*stain+flake.x*.982-.154*pores;
     blockPavers*=mix(vec3(1.),faceTone,reliefDetail);
     pavingSlope=micro.yx*bearing*1.41+flake.yz*.637;
     microRough=clamp(micro.z+.112*(tint-.6)+pores*.173-polish*.123,.48,.917);
     cutSurface=.857;
     hollow=clamp((.14-blockPavers.g)*3.+.271*pores,-.24,.634);
    }
    castStone=mix(castStone,blockPavers,clarity);
   }else if(rgb.b>.002||rgb.g>.002){
    // Granite setts and larger precast slabs. The staggered rows must not
    // inherit the grain warp that hides repetition on asphalt.
    float stone=rgb.b/max(.001,rgb.b+rgb.g);
    vec2 A=p/1.8,X=px/1.8,Y=py/1.8;
    vec2 C=p/2.5;
    float pit=0.;
    if(reliefRange>.0){
      if(stone>.5)C=insetStone(vec2(0.,1.),C,px*.4,py*.4,ray*(.0058*reliefRange),pit);
      else A=insetStone(vec2(2.,0.),A,X,Y,ray*(.0038*reliefRange),pit);
      pit*=reliefRange;
    }
    vec3 slab=roadColour(vec2(2.,0.),A,X,Y);
    vec3 older=roadColour(vec2(0.,1.),C,px*.4,py*.4);
    vec3 grains=vec3(0.);
    if(reliefDetail>.0){
     vec2 zoom=vec2(.942,1.413);
     grains=mineral(p*zoom,px*zoom,py*zoom);
     float f=1.+reliefDetail*(grains.x*1.06-pit*.289+.072*(splotch-.5));
     slab*=f;older*=f;
     vec3 micro=mix(roadNormal(vec2(2.,0.),A,X,Y),roadNormal(vec2(0.,1.),C,px*.4,py*.4),stone);
     float pavementWeight=min(1.,rgb.g+rgb.b);
     pavingSlope=mix(pavingSlope,micro.xy*mix(1.03,1.66,stone)+grains.yz*.777,pavementWeight);
     microRough=mix(microRough,micro.z-.026+pit*.117,pavementWeight);
     hollow=mix(hollow,clamp((.139-mix(slab.g,older.g,stone))*4.+pit*.237,-.27,.657),pavementWeight);
     cutSurface=.61*pavementWeight;
    }
    castStone=mix(castStone,greyStone(slab,.31)*vec3(1.47,1.53,1.60),clarity);
    granite=mix(granite,greyStone(older,.52)*vec3(1.653,1.701,1.797),clarity);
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
 normal=normalize(normal+(bump*reliefDetail-slope*strength*(1.-cutSurface*.87)/max(1e-8,abs(det)))*(1.-roadWater*.67));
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
 if(idx==-67.){
    float r=length(orig);
    vec3 chips=mineral(panePt.xz*vec2(1.17,1.755),dx*vec2(9.36,14.04),dy*vec2(9.36,14.04));
    float bed=smoothstep(.364,.386,r);
    float wear=patina(panePt.xz*9.56);
    vec3 bedColour=mix(vec3(.085,.074,.061),vec3(.166,.155,.132),wear);
    diffuseColor.rgb*=mix(vec3(.035,.031,.029),bedColour*(1.+chips.x*1.52),bed);
    deckSlope=vec3(chips.y,0.,chips.z);
    deckFinish=.786;deckSheen=.4;deckPond=.841;
 }else if(idx==49.||idx==48.||idx==50.||idx==-63.||idx==-64.||idx==-65.||idx==-66.){
   bool plaza=idx==-63.,setts=idx==-64.,kerb=idx==-65.,gutter=idx==-66.;
   vec3 background=plaza?vec3(.351,.345,.33):setts?vec3(.248,.231,.215):kerb?vec3(.392,.384,.372):gutter?vec3(.255,.239,.213):
       textureGrad(map,at,clamp(dx,vec2(-.025),vec2(.025)),clamp(dy,vec2(-.025),vec2(.025))).rgb;
   vec3 tangentX=dFdx(panePt),tangentY=dFdy(panePt);
   float norm=dot(cross(tangentX,tangentY),cross(tangentX,tangentY));
   float grade=abs(tangentX.x*tangentY.z-tangentX.z*tangentY.x);
   float dist=length(vViewPosition);
   if(dist<121.&&grade*grade>.80*norm){
     float clarity=1.-smoothstep(41.,121.,dist);
     float close=1.-smoothstep(5.,37.,dist);
     vec3 S=tangentX*dy.y-tangentY*dx.y;
     vec3 T=tangentY*dx.x-tangentX*dy.x;
     float side=sign(dx.x*dy.y-dx.y*dy.x);
     S=side*S*inversesqrt(max(1.e-24,dot(S,S)));
     T=side*T*inversesqrt(max(1.e-24,dot(T,T)));
     vec2 slope=vec2(0.);
     float hollow=0.;
     float coarse=.75;
     vec3 tinted;
     float stain=patina(panePt.xz*.428);
     float grit=patina(panePt.xz*1.72);
     if(plaza||kerb||gutter){
       // Shared metric axis on the Staromiejski deck and its abutment.
       // Only the longitudinal joint is cut through the kerb stone.
       float extent=plaza?2.796:1.;
       vec2 size=plaza?vec2(.932,.466):vec2(gutter?.328:1.16,28.);
       vec2 m=orig*extent;
       vec2 area=m;
       if(kerb)area.y+=.525;
       tinted=cutFlags(area,size,dx*(8.*extent),dy*(8.*extent),stain,slope,coarse,hollow);
       float lip=abs(abs(m.y-8.05)-2.94);
       float dust=1.-smoothstep(.194,.634,lip);
       tinted*=(kerb?1.12:.936)*(1.-dust*(.085+.123*grit));
       coarse-=kerb?.093:.012;
       if(gutter){
         // Waterborne dust collects where the gutter meets the riser.
         float tight=smoothstep(.091,.209,m.y);
         float scar=patina(vec2(m.x*1.41,m.y*6.92)+panePt.xz*.87);
         float green=smoothstep(.58,.792,.19*grit+.39*scar+.42*tight);
         tinted*=mix(vec3(.964,.931,.917),vec3(.55,.618,.346),green);
         tinted*=.82-tight*(.319+.234*scar);
         coarse=coarse*.88-.074*tight;
         hollow=max(hollow,tight*.624);
       }
     }else{
       float ratio=setts?1.:idx==49.?1.23:idx==50.?1.829:2.238;
       vec2 slot=setts?vec2(0.,1.):idx==49.?vec2(1.):idx==50.?vec2(2.,0.):vec2(1.,0.);
       vec2 uv=orig*ratio,gx=dx*8.*ratio,gy=dy*8.*ratio;
       if(close>.0){
         if(idx!=48.&&dist<19.){
            vec3 ray=panePt-cameraPosition;
            vec2 dir=vec2(dot(ray,S),dot(ray,T))/max(.098,max(abs(ray.y),dist*.245));
            float depth=(setts?.0061:idx==49.?.0048:.0028)*(1.-smoothstep(6.,19.,dist));
            uv=insetStone(slot,uv,gx,gy,dir*depth,hollow);
            hollow*=1.-smoothstep(6.,19.,dist);
         }
         vec3 micro=roadNormal(slot,uv,gx,gy);
         slope=micro.xy;
         coarse=micro.z;
       }
       vec3 stone=roadColour(slot,uv,gx,gy);
       tinted=idx==49.?greyStone(stone,.327)*vec3(1.11,1.14,1.18):
              idx==50.?greyStone(stone,.315)*1.31:stone*1.83;
       if(setts){
         vec2 m=orig*2.54;
         float off=abs(m.y-8.05-clamp(m.x,-38.,0.)*.016);
         float edge=1.-smoothstep(.0,.54,abs(off-(2.897-clamp(m.x,-38.,0.)*.0035)));
         float track=1.-smoothstep(.094,.69,abs(off-.852));
         vec2 scale=vec2(.886,1.32);
         vec3 flake=mineral(m*scale,dx*20.32*scale,dy*20.32*scale);
         float pore=clamp(hollow*.93-.113,.0,1.);
         vec3 granite=greyStone(stone,.456)*vec3(1.748,1.808,1.887);
         float margin=edge*(.17+.265*grit);
         float stainMark=smoothstep(.57,.84,stain*.47+grit*.53);
         tinted=granite*(1.+flake.x*.952-pore*.532-margin-.093*track-.154*stainMark);
         tinted=mix(tinted,tinted*vec3(.977,1.,.844),edge*grit);
         slope=slope*(1.73-.289*track)+flake.yz*.6;
         coarse=.743+.169*pore-.105*track-.066*grit;
       }else{
         if(idx==50.){
           vec2 block=uv*vec2(3.,6.);
           block.x+=.5*mod(floor(block.y)+1.,2.);
           float batch=cutHash(floor(block));
           float warm=.87+.23*batch;
           tinted*=vec3(warm,warm*.83+.17,warm*.68+.32);
         }
         slope*=idx==49.?1.36:1.04;
         tinted*=1.-.211*hollow;
       }
     }
     tinted*=.893+.157*stain+.071*grit;
     deckFinish=clamp(coarse,.447,.922);
     deckSheen=clarity*max(.15,1.-hollow*1.12);
     deckPond=.646+.326*smoothstep(.286,.673,.582*stain+.302*grit+.296*hollow);
     if(plaza||kerb)deckPond*=.69;
     background=mix(background,tinted,clarity);
     deckSlope=(S*slope.x+T*slope.y)*close;
   }
   diffuseColor.rgb*=background;
 }else `
