import {Texture,SRGBColorSpace} from 'three'
import {art} from './assets.js'

// CC0 materials for short grass, worn earth and unsealed paths. The original
// land-cover channels still determine where those surfaces occur. A single
// sheet carries four albedos plus their half-size normal and cavity data.
let tile
export function vergeScan(){
 if(!tile){
  const t=new Texture(art.pobocza)
  t.colorSpace=SRGBColorSpace;t.flipY=false;t.anisotropy=4;t.needsUpdate=true
  tile={vergeSheet:{value:t}}
 }
 return tile
}

export const vergeFunctions=`
 uniform sampler2D vergeSheet;
 vec3 vergeAt(vec2 offset,vec2 scale,vec2 pos,vec2 gx,vec2 gy){
    vec2 UV=(offset+.03125+.9375*fract(pos))*scale;
    return textureGrad(vergeSheet,UV,clamp(gx*scale*.9375,-.009,.009),clamp(gy*scale*.9375,-.009,.009)).rgb;
 }
 vec3 vergeColour(vec2 id,vec2 pos,vec2 gx,vec2 gy){
    return vergeAt(id,vec2(.5,.4),pos,gx,gy);
 }
 vec3 vergeRelief(float id,vec2 pos,vec2 gx,vec2 gy){
    vec3 surface=vergeAt(vec2(id,4.),vec2(.25,.2),pos,gx,gy);
    return vec3((surface.rg-.50)*1.25,surface.b);
 }
`

export const vergeFinish=`
 if(reach<115.&&soil+gravel>.005){
    const mat2 meadow=mat2(.901,.434,-.434,.901);
    const mat2 footRot=mat2(.558,-.830,.830,.558);
    float detail=1.-smoothstep(27.,115.,reach);
    float bump=1.-smoothstep(5.,24.,reach);
    vec2 warp=vec2(patchNoise*.122+splotch*.037,tiny*.014+splotch*.101);
    // Limit the parallax offset at grazing angles. The map height moves
    // albedo along the view ray for only the nearest blades and stones.
    vec2 eye=(cameraPosition.xz-p)/max(.36,reach);
    if(soil>.005){
       vec2 turfUV=meadow*p/1.77+warp;
       vec2 soilUV=footRot*p/2.19-warp;
       vec2 tx=meadow*px/1.77,ty=meadow*py/1.77;
       vec2 sx=footRot*px/2.19,sy=footRot*py/2.19;
       vec3 tufts=vec3(0.,0.,.34),stems=vec3(0.,0.,.323);
       if(bump>.0){
          tufts=vergeRelief(0.,turfUV,tx,ty);
          stems=vergeRelief(1.,soilUV,sx,sy);
          turfUV-=(tufts.z-.34)*.014*bump*(meadow*eye);
          soilUV-=(stems.z-.323)*.009*bump*(footRot*eye);
       }
       vec3 lawn=vergeColour(vec2(0.),turfUV,tx,ty);
       vec3 leaf=vergeColour(vec2(1.,0.),soilUV,sx,sy);
       // Wider patches interrupt the regular metre-scale repetition.
       float moisture=noise2(footRot*p*.116+patchNoise*.124);
       float thin=smoothstep(.354,.764,patchNoise*.369+splotch*.274+tiny*.137+(1.-moisture)*.22);
       float earth=clamp(.021+.74*thin+.149*(.5-splotch),0.,.91);
       vec3 blades=mix(lawn,leaf,earth);
       // Preserve some longer fallen blades between the shorter tufts.
       float tangle=.046+.171*smoothstep(.38,.783,splotch*.54+tiny*.46);
       vec3 dye=mix(vec3(.946,.998,.799),vec3(.69,1.106,.812),smoothstep(.17,.921,moisture));
       blades*=dye*(.882+.112*tiny+.116*(splotch-.5));
       grass=mix(grass,blades,detail*(1.-tangle));
       if(bump>.0){
          float ground=clamp((tint.r-.48)*2.34+.48+(tiny-.5)*.49,0.,1.);
          pavingSlope+=mix(tufts.xy*meadow,stems.xy*footRot,earth)*(.604*ground*soil*bump);
          grass*=1.+bump*(mix(tufts.z,stems.z,earth)-.331)*.395;
       }
    }
    if(gravel>.005||tint.g>.08){
       vec2 gritUV=meadow*p/1.37-warp;
       vec2 dirtUV=footRot*p/2.93+warp;
       vec2 dx0=meadow*px/1.37,dy0=meadow*py/1.37;
       vec2 dx1=footRot*px/2.93,dy1=footRot*py/2.93;
       vec3 stones=vec3(0.,0.,.49),sand=vec3(0.,0.,.49);
       if(bump>.0){
          stones=vergeRelief(2.,gritUV,dx0,dy0);
          sand=vergeRelief(3.,dirtUV,dx1,dy1);
          gritUV-=(stones.z-.49)*.012*bump*(meadow*eye);
          dirtUV-=(sand.z-.49)*.007*bump*(footRot*eye);
       }
       vec3 pebbles=vergeColour(vec2(0.,1.),gritUV,dx0,dy0);
       vec3 earth=vergeColour(vec2(1.),dirtUV,dx1,dy1);
       float tyre=clamp((1.-surfaceMask.a)*1.38,0.,.72)*gravel;
       float dust=clamp(.235+.51*(splotch-.5)+.412*(patchNoise-.5)+tyre*.345,.03,.87);
       vec3 compacted=mix(pebbles,earth,dust)*vec3(.978,.951,1.103);
       float looseStones=.123+.447*smoothstep(.327,.719,splotch*.592+patchNoise*.342+tiny*.066);
       compacted=mix(compacted,gravelAlbedo*vec3(.833,.857,.896),looseStones*(1.-tyre));
       compacted*=1.-tyre*(.316+.438*wetness)+.121*(splotch-.5);
       gravelAlbedo=mix(gravelAlbedo,compacted,detail);
       if(bump>.0){
          pavingSlope+=mix(stones.xy*meadow,sand.xy*footRot,dust)*(gravel*bump*(.83-tyre*.53));
          gravelAlbedo*=1.+bump*(mix(stones.z,sand.z,dust)-.49)*.231;
       }
    }
 }
`

export const vergeWater=`
// Damp depressions in compacted dirt feed the same screen-space water mask
// as city roads. The polished gravel is darker even where no puddle forms.
 if(wetness>.0&&gravel>.004&&clarity>.0){
   float wetRut=wetness*gravel*clarity*min(1.,1.97*(1.-surfaceMask.a));
   float pools=wetRut*smoothstep(.486,.693,patchNoise*.71+splotch*.22+tiny*.07);
   diffuseColor.rgb*=1.-wetRut*.118-pools*.131;
   roughnessFactor=max(.161,roughnessFactor-.265*wetRut-.441*pools);
   roadWater=min(.851,roadWater+pools*.792);
 }
`

// Compress the wheel tracks on a mapped unsealed lane. Use the existing
// near-field map alpha only. Paved footpaths and cycling lanes are excluded.
export function dirtTracks(ctx,segments){
 ctx.save()
 ctx.globalCompositeOperation="destination-out"
 ctx.lineCap="round"
 ctx.beginPath()
 let active=false
 for(const s of segments){
  if(!(s.flags&8)||s.flags&2||s.cl>=8||s.cycle||s.track||s.w<2.66)continue
  active=true
  const spread=Math.min(.824,s.w*.24)
  for(const side of [-spread,spread]){
   const u=-s.uz*side,v=s.ux*side
   ctx.moveTo(s.x+u,s.z+v)
   ctx.lineTo(s.X+u,s.Z+v)
  }
 }
 if(active)for(const [w,a] of [[1.24,.11],[.791,.151],[.492,.182]]){
  ctx.strokeStyle="rgba(0,0,0,"+a+")";ctx.lineWidth=w;ctx.stroke()
 }
 ctx.restore()
}

