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
 #if defined( USE_LIGHT_PROBES )
 skylight+=getLightProbeIrradiance(lightProbe,normal);
 #endif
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
// Keep only the immutable topology and UV data in common. Each tile owns
// its BufferAttributes, so retiring it never deletes another tile's buffers.
const grids=[]
function grid(stride,N,t){
 if(grids[stride])return grids[stride]
 const index=stride===1?new T.PlaneGeometry(step,step,width,width).index.array:new Uint16Array(tileFaces(stride))
 const uv=new Float32Array((width+1)*(width+1)*2)
 let n=0
 for(let k=0;k<=width;k++)for(let l=0;l<=width;l++){
  uv[n++]=(1.5+N*l/width)/t;uv[n++]=(1.5+N*k/width)/t
 }
 return grids[stride]={index,uv}
}
// One of 256 tints is chosen by the hash at each pixel. Evaluate the
// tint and lamp mask once per colour instead of millions of times in flight.
// Write via bytes so the packed pixel is portable across byte orders.
const codes=masks.length+2,outer=codes*land.length
let palette
function swatches(){
 const words=new Uint32Array((outer+9)*256),pixels=new Uint8Array(words.buffer)
 let n=0
 for(let row=0;row<outer+9;row++){
  const band=row-outer,code=row%codes,c=land[Math.floor(row/codes)],k=masks[code]
  let tone=k,ch=128,bias=1,slope=0
  if(band>=0){
   tone=band<3?0x465830:band===3?0x91754c:band>6?0x7e813d:0x877d4c
   bias=.95;slope=.0004
  }else if(code===1)ch=0
  else if(code>=12&&code<=16)ch=code>14?143:code>13?201:255
  else if(code===0||code===4||code===7||code===8){tone=c;bias=.82;slope=.00127}
  else if((code>=21&&code!==codes-1)||code===2){bias=.65;slope=.00235}
  else {tone=k||c;bias=.93;slope=.00056}
  for(let key=0;key<256;key++){
   const tint=bias+key*slope
   pixels[n++]=(tone>>16)*tint;pixels[n++]=(tone>>8&255)*tint
   pixels[n++]=(tone&255)*tint;pixels[n++]=ch
  }
 }
 return words
}
export function terrainTile(d,i,j,stride=1,coverage=null){
 const N=400/stride,x=i*step,z=j*step,t=N+2,gx=i*400+2850-stride,gz=j*400+3150-stride
 const pixels=new Uint32Array(t*t),map=d.airCodes,soil=d.groundCodes
 const colors=palette??=swatches()
 let n=0
 const external=gx<0||gx+t*stride>=7350||gz<0||gz+t*stride>=6000
 for(let b=0;b<t;b++){
  const J=b*stride+gz,base=J*7350,row=Math.round(J*.8)*5881,seed=Math.imul(J,19349663)
  for(let a=0;a<t;a++){
   const I=a*stride+gx,h=Math.imul(I,73856093)^seed,key=Math.imul(h^h>>>12,0x45d9f3b)>>>24
   let swatch
   if(external&&(I<0||I>=7350||J<0||J>=6000)){
    // Only distant scenery outside the playable survey, so the map
    // boundary dissolves into fields instead of a rectangular cliff.
    const u=.88*I+.48*J,v=-.48*I+.88*J
    swatch=outer+(hash(u*.014,v*.03)>>>21)%9
   }else{
    const code=map[d.airStride===2?(J>>1)*3675+(I>>1):base+I],ground=soil[row+Math.round(I*.8)]
    swatch=(ground<land.length?ground:0)*codes+(code<masks.length?code:code===undefined?codes-1:codes-2)
   }
   pixels[n++]=colors[(swatch<<8)+key]
  }
 }
 const tex=new T.DataTexture(new Uint8Array(pixels.buffer),t,t,T.RGBAFormat)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true
 const mesh=new T.BufferGeometry(),{index,uv}=grid(stride,N,t)
 const position=new T.BufferAttribute(new Float32Array(uv.length/2*3),3)
 mesh.setIndex(new T.BufferAttribute(index,1))
 mesh.setAttribute("uv",new T.BufferAttribute(uv,2))
 mesh.setAttribute("position",position)
 let a=0
 for(let k=0;k<=width;k++)for(let l=0;l<=width;l++){
  let X=x+l*pitch,Z=z+k*pitch,Y=d.terrainY(X,Z)
  if(external){
   let far=clamp(Math.max(-9080-X,X-14360,-10040-Z,Z-9080)*.00075,0,1)
   Y+=(74+7*Math.cos(Z*.0045)+13*Math.cos(X*.0012+Z*.0023)+4*Math.cos(Z*.0014+X*.0037)-Y)*far*(2-far)
  }
  position.setXYZ(a++,X,Y-1.34,Z)
 }
 mesh.computeVertexNormals()
 let mat=new T.MeshLambertMaterial({...opts,map:tex})
 mat.onBeforeCompile=s=>modify(s,coverage)
 const tile=new T.Mesh(mesh,mat)
 tile.name="Teren · "+i+"/"+j
 tile.userData.dispose=()=>{tex.dispose();mat.dispose()}
 return tile
}
export const groundSize=step

