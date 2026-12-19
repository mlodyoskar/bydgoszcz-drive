import { Texture, SRGBColorSpace } from 'three'
import { art } from './assets.js'

// 4 × 3 atlas, 640 px per tile including eight wrapped texels at each edge.
// The top rows retain the established IDs (-30 to -37). The third row is
// the tangent XY data for brick, weathered brick, Gothic brick and plaster.
// The XY channels are pre-encoded with the sRGB transfer curve, so filtering
// the whole atlas in linear light doesn't require another material or sampler.
export function surfacing() {
  const tiles = new Texture(art.elewacje)
  tiles.colorSpace = SRGBColorSpace
  tiles.anisotropy = 8
  tiles.needsUpdate = true
  return tiles
}

export const masonryColor = `
   float p=-idx-30.;
   vec2 repeatUV=p==0.?vec2(1.37,1.63):p==5.?vec2(1.05,1.29):p==7.?vec2(1.43,1.27):vec2(1.);
   vec2 site=fract(orig*repeatUV)*.975+.0125;
   vec2 cellUV=(vec2(mod(p,4.),2.-floor(p*.25))+site)/vec2(4.,3.);
   vec2 scaleUV=repeatUV*vec2(1.95,2.6);
   vec2 gx=clamp(dx*scaleUV,vec2(-.008),vec2(.008));
   vec2 gy=clamp(dy*scaleUV,vec2(-.008),vec2(.008));
   diffuseColor*=textureGrad(surfaces,cellUV,gx,gy);
   float dist2=dot(vViewPosition,vViewPosition);
   if(dist2<3600. && (p<2.||p>4.)){
     float reliefCell=p==7.?3.:p==5.?2.:min(1.,p);
     vec2 reliefUV=(vec2(reliefCell,0.)+site)/vec2(4.,3.);
     vec2 slope=textureGrad(surfaces,reliefUV,gx,gy).rg-.5;
     wallSlope=slope*(p==7.?.92:1.55)*(1.-smoothstep(324.,3600.,dist2));
   }
`

// U runs along the wall and V goes up. Fade on horizontal copings where the
// tangent convention no longer applies. No per-vertex tangent buffer needed.
export const masonryNormal = `
 if(any(notEqual(wallSlope,vec2(0.)))){
   vec3 up=viewMatrix[1].xyz;
   vec3 tangent=cross(up,normal);
   normal=normalize(normal+tangent*wallSlope.x+cross(normal,tangent)*wallSlope.y);
 }
`
