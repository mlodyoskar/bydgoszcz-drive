import {streetPixels} from "./device.js"
import {lawn} from "./lawn.js"
import {pavingShadow} from "./quarry.js"
import {vergeScan,vergeFunctions,vergeFinish,vergeWater,dirtTracks} from "./verges.js"
import {roadScans,streetTexture,roadFields,roadFinish,pavingRelief,wetRoad,wheelPaths,pavingCode} from "./roadScans.js"
import {kerbMaterials} from "./kossakaStreet.js"
import {parkSurfacing} from "./gorzPaving.js"
import {paintLanes} from "./taxiways.js"
import {marketFrame,marketPaving,cityPaving} from "./municipal.js"
import {climate,commonWeather} from "./weather.js"
import * as T from "three"
import { art } from './assets.js'
import { clamp,near,lerp } from './util.js'
import { S } from "./data.js"
// Land cover is sampled at four metre intervals. Road boundaries are
// rasterised separately at up to 10 px / m and evaluated on the same
// terrain mesh, eliminating intersecting sheets of polygonal asphalt.
const dirt="#ffff00",road="#ff0000",street="#0000ff",walk="#00ff00",cycle="#00ffff",paint="#ffffff",river="#ff00ff";
const padding=3
function polygon(c,a,fill){
 let start=0,p=a[1]
 c.beginPath()
 for(let n of a[3]){
  c.moveTo(p[start],p[start+1])
  for(let i=start+2;i<n*2;i+=2)c.lineTo(p[i],p[i+1])
  start=n*2;c.closePath()
 }
 c.fillStyle=fill;c.fill('evenodd')
}
export function sideWidth(s){
 if(s.flags&2056||s.cl>5||s.track)return 0
 if(s.cl===0)return .57
 if(s.cl===5)return .45
 let old=Math.abs(s.x)<490&&s.z>-330&&s.z<560
 if(old)return 3.27
 return s.cl===4?1.54:1.9
}
export function materials(d){
 // Texture-free classification and local shelter estimated at 1 m.
 const values=d?.districtField
 const local=values?new T.DataTexture(values,2400/(d.districtStride||1),2170/(d.districtStride||1),T.RGFormat):new T.DataTexture(new Uint8Array([126,0]),1,1,T.RGFormat)
 local.minFilter=local.magFilter=T.LinearFilter;local.needsUpdate=true
 const samples=new T.Texture(art.nawierzchnie)
 samples.colorSpace=T.SRGBColorSpace;samples.needsUpdate=true;samples.anisotropy=6
 const modify=(shader)=>{
 Object.assign(shader.uniforms,climate,roadScans(),vergeScan())
 shader.uniforms.paving={value:samples};
 shader.uniforms.districtLand={value:local}
 shader.vertexShader='varying vec3 worldPos;\n'+shader.vertexShader.replace('#include <shadowmap_vertex>',pavingShadow(false)).replace('#include <begin_vertex>','#include <begin_vertex>\nworldPos=position;')
 shader.fragmentShader=commonWeather+streetTexture+vergeFunctions+`
 varying vec3 worldPos;
 uniform sampler2D paving;
 uniform sampler2D districtLand;
 vec3 tileAt(vec2 xy,vec2 origin){
   vec2 dims=vec2(1./3.,.5);
   vec2 UV=(origin+.011+fract(xy)*.978)*dims;
   vec2 scale=.978*dims;
   return textureGrad(paving,UV,clamp(dFdx(xy)*scale,-.012,.012),clamp(dFdy(xy)*scale,-.012,.012)).rgb;
 }
 float hash2(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(13.137,29.415)))*7842.156);}
 float noise2(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1)),f.x),f.y);
 }
 `+shader.fragmentShader.replace('#include <map_fragment>',`
 vec3 tint=vColor; vec4 surfaceMask=texture2D(map,vMapUv);vec3 mask=surfaceMask.rgb;
 if(mask.r>.49 && mask.b>.49 && mask.g<.35)discard;
 float blockCode=mask.b;
 bool bricks=mask.g>.48&&mask.r<.35&&blockCode>.137&&blockCode<.827;
 if(bricks)mask.b=.0;
 vec2 p=worldPos.xz;
 float white=min(mask.r,min(mask.g,mask.b));
 vec3 rgb=mask-vec3(white);
 float gravel=min(rgb.r,rgb.g);rgb.rg-=vec2(gravel);
 float bike=min(rgb.g,rgb.b);rgb.gb-=vec2(bike);
 float soil=max(0.,1.-max(max(mask.r,mask.g),mask.b));
 float total=soil+gravel+bike+dot(rgb,vec3(1.))+white;
 vec2 l=mat2(.79,.613,-.613,.79)*p;
 float patchNoise=noise2(l*.21),splotch=noise2(l*.83);
 float tiny=noise2(p*3.1);
 ${roadFields}
 ${marketFrame}
 if(squareEdge.x<=35.05&&squareEdge.y<=21.33){
   ${marketPaving}
 }else{
   float fleck=noise2(p*16.);
   float wear=clamp(.79+.18*patchNoise+.105*splotch+.083*tiny,.77,1.14);
   vec3 aggregate=tileAt((l*.193+.009*vec2(splotch,tiny)),vec2(0,1));
   vec3 grass=tileAt(.286*l+.021*vec2(splotch,patchNoise),vec2(0,0));
   vec3 gravelAlbedo=tileAt(.25*p+.009*vec2(tiny,splotch),vec2(1,0));
   vec3 pavingSlabs=tileAt(.296*p,vec2(2,1));
   vec3 setts=tileAt(.269*p,vec2(1,1));
   vec3 concrete=tileAt(.165*p+.013*vec2(splotch,patchNoise),vec2(2,0));
   vec3 tarmac=mix(aggregate*(.47+.28*splotch),aggregate*aggregate.b*4.,.23);
   vec3 castStone=mix(pavingSlabs,concrete*.72,.25)*vec3(.80,.86,.92);
   vec3 granite=setts*vec3(.77,.74,.72);
   vec3 stripe=vec3(.64,.65,.63)*(.74+fleck*.31)*(1.-.56*smoothstep(.73,.91,patchNoise*.33+tiny*.33+fleck*.34));
   ${roadFinish}
   ${vergeFinish}
   vec3 turf=mix(grass,vec3(dot(grass,vec3(.26,.64,.1))),.24);
   turf*=vec3(1.04,.91,.87)*(.68+patchNoise*.47+tint.x*.12);
   vec3 base=mix(mix(concrete*.62,gravelAlbedo*vec3(.98,.91,.77),tint.g),
   turf,clamp((tint.r-.48)*2.34+.48+(tiny-.5)*.49,0.,1.))*(.4+1.11*tint.b);
   float shelter=0.;
   if(p.x>-2730. && p.x< -330. && p.y>470. && p.y<2640.){
     vec2 local=texture2D(districtLand,(p-vec2(-2730.,470.))/vec2(2400.,2170.)).rg;
     float nature=local.r-.494;
     float v=clamp(2.44*abs(nature),0.,1.);
     shelter=local.g;
     float lawn=smoothstep(.35,.68,local.r+.129*(tiny-.5)+.095*(splotch-.5));
     vec3 slab=mix(concrete*.667,castStone*.92,.17+.36*splotch);
     vec3 sward=turf*mix(vec3(1.11,1.,.876),vec3(.785,.862,.707),local.r);
     base=mix(base,mix(slab,sward,lawn),v*.939);
   }
   vec3 albedo=soil*base+rgb.r*tarmac+rgb.g*castStone+rgb.b*granite
   +gravel*gravelAlbedo+bike*tarmac*vec3(1.9,.53,.42)+white*stripe;
   diffuseColor.rgb=albedo*wear/max(.5,total);
   ${cityPaving}
   ${kerbMaterials}
   ${parkSurfacing}
   diffuseColor.rgb*=1.-shelter*.49;
 }
 float relief=dot(diffuseColor.rgb,vec3(.29,.55,.16));
 `).replace('#include <color_fragment>','').replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 ${pavingRelief}
 `).replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 ${wetRoad}
 ${vergeWater}
 `).replace('#include <opaque_fragment>',`
 outgoingLight+=diffuseColor.rgb*localLamps(worldPos);
 #include <opaque_fragment>
 gl_FragColor.a=1.-roadWater;
 `)
 }
 function make(tex){
  let mat=new T.MeshStandardMaterial({map:tex,vertexColors:true,metalness:0,roughness:.8})
  mat.onBeforeCompile=modify
  return mat
 }
 return {make}
}
export function mask(d,c,detail,far=false){
 let el=document.createElement("canvas")
 const size=streetPixels(detail,far),scale=size/S,extent=size+padding*2
 el.width=el.height=extent
 let ctx=el.getContext("2d",{alpha:!!detail,willReadFrequently:true})
 if(detail){ctx.fillStyle="#000";ctx.fillRect(0,0,extent,extent)}
 let x=c.i*S,z=c.j*S
 ctx.setTransform(scale,0,0,scale,padding-x*scale,padding-z*scale)
 for(let a of c.land)if(a[0]===6)polygon(ctx,a,a.paving||walk)
 function line(a,b,X,Z,w,color,rounded=true){
  ctx.strokeStyle=color;ctx.lineWidth=w
  ctx.lineCap=rounded?"round":"butt"
  ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(X,Z);ctx.stroke()
 }
 for(let a of c.drives||[])line(a.x,a.z,a.X,a.Z,3.542,walk,false)
 if(x>=-320&&x<0&&z===0){
   ctx.fillStyle=walk
   ctx.beginPath();ctx.moveTo(-158,34);ctx.lineTo(-93,42);ctx.lineTo(-21,57);ctx.lineTo(-30,121);ctx.lineTo(-145,124);ctx.lineTo(-153,99);ctx.fill()
 }
 paintLanes(ctx,x,z)
 let segments=c.r
 for(let s of segments){
  if((s.flags&2)||s.cl>=8)continue
  if(s.r.bore)line(s.x,s.z,s.X,s.Z,s.r.bore.width*2+.57,s.cl===0?road:walk)
  let edge=sideWidth(s)
  if(edge>0&&!s.r.bore)line(s.x,s.z,s.X,s.Z,s.w+edge*2,s.cl===0?dirt:walk)
 }
 for(let s of segments){
  if(s.flags&2)continue
  if(s.cl===8)line(s.x,s.z,s.X,s.Z,s.w,s.flags&8?dirt:s.cycle?cycle:walk)
  else if(s.cl===9)line(s.x,s.z,s.X,s.Z,2.44,dirt)
 }
 // Paint low-priority ways first. A path crossing a primary road
 // should never interrupt the driving surface.
 for(let level=2;level>=0;level--)for(let s of segments){
  if(s.cl>=8||s.flags&2||(s.cl>=5?2:s.cl===4?1:0)!==level)continue
  let color=s.flags&8?dirt:s.flags&256?pavingCode(s):s.flags&4?street:road
  line(s.x,s.z,s.X,s.Z,s.w,color)
 }
 if(!far){
  for(let s of segments){
   let {x,z,X,Z,ux,uz,len,offset,w,flags,cl}=s
   if(cl>3||flags&30||s.track)continue
   const strip=(u,t,l,h)=>line(x-uz*u+ux*t,z+ux*u+uz*t,x-uz*u+ux*l,z+ux*u+uz*l,h,paint,false)
   const start=s.a?.e.length>2?Math.min(len*.5,3.8):0
   const stop=s.b?.e.length>2?Math.max(len*.5,len-3.8):len
   let lanes=flags&1?s.lanes:Math.max(s.lanes,2)
   for(let j=1;j<lanes;j++){
    let where=(j/lanes-.5)*w
    if(s.double&&j*2===lanes){
      strip(where-.114,start,stop,.106)
      strip(where+.114,start,stop,.106)
    }else{
      let length=cl===0?12:8
      for(let u=-offset%length;u<stop;u+=length){
       let a=Math.max(start,u),b=Math.min(stop,u+length*.414)
       if(b>a)strip(where,a,b,.141)
      }
    }
   }
   if(cl<3&&stop>start){
    strip(w*.5-.24,start,stop,.117)
    strip(.24-w*.5,start,stop,.117)
   }
  }
  for(let p of c.yieldLine||[]){
   let {x,z,ux,uz,width}=p
   function point(u,v){return [x+ux*u-uz*v,z+uz*u+ux*v]}
   ctx.fillStyle=paint
   const n=Math.max(2,Math.round((width-.25)/.522))
   let step=(width-.29)/n
   for(let i=0;i<n;i++){
    const t=(i+.5-n*.5)*step
    ctx.beginPath();ctx.moveTo(...point(0,t-step*.359))
    ctx.lineTo(...point(0,t+step*.359))
    ctx.lineTo(...point(-.591,t))
    ctx.closePath();ctx.fill()
   }
  }
  for(let o of c.markings||[]){
   let {x,z,s}=o
   if(s.flags&2||s.track)continue
   let {ux,uz,w}=s
   let side=w*.5-.28
   // Polish P-10: stripes run in the direction of traffic.
   for(let u=-side+.29;u<side-.08;u+=.94)line(x-uz*u-ux*1.94,z+ux*u-uz*1.94,x-uz*u+ux*1.94,z+ux*u+uz*1.94,.48,paint,false)
  }
 }
 for(let a of c.water)polygon(ctx,a,river)
 // Leave the culvert under a mapped surface street. Reapply just the
 // bridge cover, preserving the canal mask on both sides.
 if(c.water.length)for(let s of segments)if(s.culvert){
    let h=s.w*.5+1.63
    if(!c.water.some(a=>a.bounds[2]+h>=Math.min(s.x,s.X)&&a.bounds[0]-h<=Math.max(s.x,s.X)&&a.bounds[3]+h>=Math.min(s.z,s.Z)&&a.bounds[1]-h<=Math.max(s.z,s.Z)))continue
    for(let o of [-1,1]){
     let x=-s.uz*(s.w*.5+.62)*o,z=s.ux*(s.w*.5+.62)*o
     line(s.x+x,s.z+z,s.X+x,s.Z+z,1.34,walk,false)
    }
    line(s.x,s.z,s.X,s.Z,s.w,s.flags&4?street:road)
 }
 if(detail&&!far){wheelPaths(ctx,segments);dirtTracks(ctx,segments)}
 let tex=new T.CanvasTexture(el)
 tex.colorSpace=T.NoColorSpace;tex.anisotropy=detail?6:2
 tex.flipY=false
 return tex
}
const looks=[
 [1,0,.49],[.01,.04,.16],[.09,.17,.56],[0,.12,.87],[.21,.85,.58],[.25,1,.46],[.86,.79,.69],[1,0,.48],[1,.1,.79],[1,.14,.245],[1,.1,.11]
]
// Adjoining tiles have the same topology. Keep one CPU index and UV
// template per resolution. Each geometry still owns its WebGL attributes.
const templates=new Map()
function topology(n,size,ext){
 if(templates.has(n))return templates.get(n)
 const count=(n+1)*(n+5)
 const uv=new Float32Array(count*2),idx=new Uint16Array(6*(n*n+4*n))
 let k=0
 function connect(a,b,c){idx[k++]=a;idx[k++]=b;idx[k++]=c}
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const a=j*(n+1)+i
  uv[a*2]=(i*size/n+padding)/ext;uv[a*2+1]=(j*size/n+padding)/ext
  if(i&&j){connect(a-n-2,a-1,a);connect(a-n-2,a,a-n-1)}
 }
 const skirt=new Uint16Array((n+1)*4)
 for(let side=0;side<4;side++)for(let i=0;i<=n;i++){
   let u=side===0?i:side===1?n:side===2?n-i:0
   let v=side===0?0:side===1?i:side===2?n:n-i
   let a=v*(n+1)+u,p=side*(n+1)+i,b=(n+1)**2+p
   skirt[p]=a;uv[b*2]=uv[a*2];uv[b*2+1]=uv[a*2+1]
   if(i){connect(skirt[p-1],a,b);connect(skirt[p-1],b,b-1)}
 }
 const layout={count,idx,uv,skirt}
 templates.set(n,layout)
 return layout
}
const lookBytes=looks.map(a=>a.map(v=>Math.round(255*v)))
export function terrainPatch(d,c,m,detail,far=false){
 let geom=new T.BufferGeometry(),x=c.i*S,z=c.j*S
 const size=streetPixels(detail,far),ext=size+padding*2
 const n=far?16:detail?80:40,step=S/n
 const {count,idx,uv,skirt}=topology(n,size,ext)
 const pos=new Float32Array(count*3),normal=new Int16Array(count*3),colors=new Uint8Array(count*3)
 let a=0
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  let xx=x+i*step,zz=z+j*step
  pos[a]=xx;pos[a+1]=d.terrainY(xx,zz);pos[a+2]=zz
  const rgb=lookBytes[d.biome(xx,zz)]
  colors[a]=rgb[0];colors[a+1]=rgb[1];colors[a+2]=rgb[2]
  let nx=d.ground(xx-1,zz)-d.ground(xx+1,zz),nz=d.ground(xx,zz-1)-d.ground(xx,zz+1)
  let t=32767/Math.sqrt(4+nx*nx+nz*nz)
  normal[a]=nx*t;normal[a+1]=2*t;normal[a+2]=nz*t
  a+=3
 }
 for(let i=0;i<skirt.length;i++){
  let b=3*skirt[i]
  for(let j=0;j<3;j++,a++,b++){pos[a]=pos[b];colors[a]=colors[b];normal[a]=normal[b]}
  pos[a-2]-=far?5:1.1
 }
 geom.setIndex(new T.BufferAttribute(idx,1))
 geom.setAttribute('position',new T.BufferAttribute(pos,3))
 geom.setAttribute('uv',new T.BufferAttribute(uv,2))
 geom.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 geom.setAttribute('color',new T.BufferAttribute(colors,3,true))
 let tex=mask(d,c,detail,far)
 let mat=m.make(tex)
 let mesh=new T.Mesh(geom,mat)
 mesh.receiveShadow=!far
 if(detail&&!far)lawn(mesh,d,c,x,z,S,padding,n)
 mesh.userData.cleanup=()=>{
   for(const tuft of mesh.children)tuft.geometry.dispose()
   tex.dispose();mat.dispose();tex.image.width=tex.image.height=1
 }
 return mesh
}
