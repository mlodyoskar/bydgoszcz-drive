import * as T from "three"
import {hash,clamp} from "./util.js"
import {climate} from "./weather.js"

// One material code per 3.2 m. The vector-derived layer carries water,
// forest and street geometry, never photographs or elevation shading.
// Nearby patches are replaced by the driveable survey on exactly the
// same grid. The colour alpha channel separates water and lit streets.
const land=[0x747c45,0x535f5b,0x888780,0xb5ab9f,0x97805d,0x9a8b65,0x858153,0x747c47,0x5b7140,0x3e542d,0x334225]
const masks=[0,0x315960,0x465933,0x677a3f,0x817b60,0x958f82,0x938f86,0x878850,0,0x524a42,0x99805f,0xa39c89,
 0x696b6b,0x727377,0x868589,0x505054,0x797977,0x3b3c30,0x817b72,0x904635,0,0x4f612f,0x405625,0x354923,0x4a602c]
const step=1280,pitch=32,width=step/pitch
const opts={side:T.FrontSide,flatShading:true,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:4}
// Distant surfaces are out of range of the headlights and both shadow
// cascades. Use the same sunlight and hemisphere lighting without PCF.
export function distantLighting(s){
 s.vertexShader=s.vertexShader.replace("#include <shadowmap_vertex>","")
 s.fragmentShader=s.fragmentShader.replace("#include <lights_fragment_begin>",`
 vec3 skylight=ambientLightColor;
 #if NUM_HEMI_LIGHTS > 0
 skylight+=getHemisphereLightIrradiance(hemisphereLights[0],normal);
 #endif
 #if NUM_DIR_LIGHTS > 0
 skylight+=directionalLights[0].color*max(0.0,dot(normal,directionalLights[0].direction));
 #endif
 reflectedLight.directDiffuse=skylight*BRDF_Lambert(material.diffuseColor);
 `).replace("#include <lights_fragment_maps>","").replace("#include <lights_fragment_end>","")
}
function modify(s,coverage){
 distantLighting(s)
 Object.assign(s.uniforms,climate,{coverage:{value:coverage}})
 s.vertexShader='varying vec3 atPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n atPoint=position;')
 s.fragmentShader=`
 varying vec3 atPoint;
 uniform float cityNight,wetness;
 uniform sampler2D coverage;
 float rnd(vec2 p){
  vec3 r=fract(p.xyx*vec3(.1031,.1030,.0973));
  r+=dot(r,r.yzx+33.33);
  return fract((r.x+r.y)*r.z);
 }
 float field(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+1.),f.x),f.y);
 }
 `+s.fragmentShader.replace('#include <map_fragment>',`
 vec2 p=atPoint.xz;
 // A coarse elevation sample must never stick through a riverside road.
 if(texture2D(coverage,(floor(p/160.)+96.5)/256.).r>.5)discard;
 vec4 area=texture2D(map,vMapUv);
 float lake=1.-smoothstep(.0,.361,area.a);
 float lamps=smoothstep(.561,.897,area.a);
 float shade=.675+.294*field(p*.0041)+.194*field(p*.027)+.19*field(p*.129);
 diffuseColor.rgb*=area.rgb*shade*(1.-wetness*.164);
 `).replace('#include <opaque_fragment>',`
 vec3 V=normalize(cameraPosition-atPoint);
 if(lake>.001){
    float glitter=.761+.41*field(p*vec2(.052,.51));
    vec3 surface=mix(vec3(.061,.154,.177),fogColor*.72,pow(1.-clamp(V.y,.0,1.),2.81));
    outgoingLight=mix(outgoingLight,surface*glitter*(1.-.629*cityNight),lake);
 }
 outgoingLight+=lamps*vec3(.88,.52,.201)*(.134+1.23*pow(field(p*.063),2.))*cityNight*cityNight;
 #include <opaque_fragment>
 `)
}
// Coarser rings retain every perimeter vertex of their neighbours. A fan
// along the edge links the lower-resolution interior to the survey grid.
function tileFaces(stride){
 const out=[]
 const index=(x,z)=>z*(width+1)+x
 for(let z=0;z<width;z+=stride)for(let x=0;x<width;x+=stride){
  const X=x+stride,Z=z+stride
  if(x&&z&&X!==width&&Z!==width){
   out.push(index(x,z),index(x,Z),index(X,z),index(x,Z),index(X,Z),index(X,z))
   continue
  }
  const center=index(x+stride/2,z+stride/2)
  const left=x?stride:1,right=X===width?1:stride,top=z?stride:1,bottom=Z===width?1:stride
  for(let i=0;i<stride;i+=left)out.push(center,index(x,z+i),index(x,z+i+left))
  for(let i=0;i<stride;i+=right)out.push(center,index(X,z+i+right),index(X,z+i))
  for(let i=0;i<stride;i+=bottom)out.push(center,index(x+i,Z),index(x+i+bottom,Z))
  for(let i=0;i<stride;i+=top)out.push(center,index(x+i+top,z),index(x+i,z))
 }
 return out
}
const faces=[null,null,tileFaces(2),null,tileFaces(4)]
export function terrainTile(d,i,j,stride=1,coverage=null){
 const N=400/stride,x=i*step,z=j*step,t=N+2,gx=i*400+2850-stride,gz=j*400+3150-stride
 const pixels=new Uint8Array(t*t*4),map=d.airCodes,soil=d.groundCodes
 let n=0
 const external=gx<0||gx+t*stride>=7350||gz<0||gz+t*stride>=6000
 for(let b=0;b<t;b++){
  const J=b*stride+gz,base=J*7350,row=Math.round(J*.8)*5881
  for(let a=0;a<t;a++){
   const I=a*stride+gx,key=Math.imul(hash(I,J)^hash(I,J)>>>12,0x45d9f3b)>>>0
   let tone=0,ch=128,tint=1
   if(external&&(I<0||I>=7350||J<0||J>=6000)){
    // Only distant scenery outside the playable survey, so the map
    // boundary dissolves into fields instead of a rectangular cliff.
    const u=.88*I+.48*J,v=-.48*I+.88*J
    const band=(hash(u*.014,v*.03)>>>21)%9
    tone=band<3?0x465830:band===3?0x91754c:band>6?0x7e813d:0x877d4c
    tint=.95+(key>>>24)*.0004
   }else{
    const code=map[base+I]
    const c=land[soil[row+Math.round(I*.8)]]||land[0],k=masks[code]
    if(code===1){tone=k;ch=0}
    else if(code>=12&&code<=16){tone=k;ch=code>14?143:code>13?201:255}
    else if(code===0||code===4||code===7||code===8){tone=c;tint=.82+(key>>>24)*.00127}
    else if(code>=21||code===2){tone=k;tint=.65+(key>>>24)*.00235}
    else {tone=k||c;tint=.93+(key>>>24)*.00056}
   }
   pixels[n++]=(tone>>16)*tint;pixels[n++]=(tone>>8&255)*tint
   pixels[n++]=(tone&255)*tint;pixels[n++]=ch
  }
 }
 const tex=new T.DataTexture(pixels,t,t,T.RGBAFormat)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true
 const mesh=new T.PlaneGeometry(step,step,width,width)
 const {position,uv}=mesh.attributes
 let a=0
 for(let k=0;k<=width;k++)for(let l=0;l<=width;l++){
  let X=x+l*pitch,Z=z+k*pitch,Y=d.terrainY(X,Z)
  if(external){
   let far=clamp(Math.max(-9080-X,X-14360,-10040-Z,Z-9080)*.00075,0,1)
   Y+=(74+7*Math.cos(Z*.0045)+13*Math.cos(X*.0012+Z*.0023)+4*Math.cos(Z*.0014+X*.0037)-Y)*far*(2-far)
  }
  position.setXYZ(a,X,Y-1.34,Z)
  uv.setXY(a++,(1.5+N*l/width)/t,(1.5+N*k/width)/t)
 }
 if(stride>1)mesh.setIndex(faces[stride])
 mesh.computeVertexNormals()
 let mat=new T.MeshLambertMaterial({...opts,map:tex})
 mat.onBeforeCompile=s=>modify(s,coverage)
 const tile=new T.Mesh(mesh,mat)
 tile.name="Teren · "+i+"/"+j
 tile.userData.dispose=()=>{tex.dispose();mat.dispose()}
 return tile
}
export const groundSize=step

