import * as T from "three"
import {distantLighting} from "./horizon.js"
import {climate} from "./weather.js"
import {face,projectedRoof} from "./shell.js"
import {theme} from "./fenestraForm.js"
import {hash} from "./util.js"

// Each block records the city cell that owns it. When a detailed building
// arrives the coarser one drops out at the very same frame. A vertex lookup
// handles this for thousands of lots without splitting the drawing batches.
export function panoramaSurface(coverage){
 const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  distantLighting(s)
  const varying='varying vec3 site; varying vec2 parcel;\n'
  Object.assign(s.uniforms,climate,{coverage:{value:coverage}})
  s.vertexShader=varying+'uniform sampler2D coverage; attribute vec4 house;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   site=position;parcel=house.zw;
   if(texture2D(coverage,(house.xy+.5)/256.).r>.5)transformed=vec3(50000.,-2500.,-52500.);
  `)
  s.fragmentShader=varying+'uniform float cityNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 norm=inverseTransformDirection(normal,viewMatrix);
   float height=parcel.y*.25;
   if(parcel.x>.5&&parcel.x<1.5){
     float along=dot(site.xz,vec2(norm.z,-norm.x));
     vec2 q=vec2(along*.329,height*.332);
     vec2 aa=clamp(fwidth(q),.001,1.);
     vec2 f=abs(fract(q)-.5);
     vec2 d=1.-smoothstep(vec2(.25,.275)-aa*.5,vec2(.25,.275)+aa*.5,f);
     float mask=mix(d.x*d.y,.3,smoothstep(.35,1.14,max(aa.x,aa.y)));
     float id=fract(sin(dot(mod(floor(q),421.),vec2(1.121,4.782)))*9412.4);
     vec3 glass=vec3(.048,.065,.079)+.052*id;
     glass+=mix(vec3(1.,.51,.245),vec3(.91,.838,.629),id)*.94*cityNight*cityNight*step(.61,id);
     outgoingLight=mix(outgoingLight,glass,mask*.884);
     outgoingLight*=.73+.27*smoothstep(-1.,4.,height);
   }
   if(parcel.x>1.5&&parcel.x<2.5){
     vec2 p=site.xz;
     float sheets=.87+.13*smoothstep(.0,.053,abs(fract((p.x+p.y*.41)*.246)-.5));
     outgoingLight*=sheets;
   }
   if(parcel.x>2.5){
    float angle=clamp(norm.y*.36+.54,.11,1.);
    float fleck=.5+.5*cos(site.x*1.6+sin(site.z*2.7))*sin(site.z*2.+site.y*2.);
    outgoingLight=outgoingLight*(.38+.51*angle)*(.8+.34*fleck)+diffuseColor.rgb*(.25+.13*angle);
   }
   #include <opaque_fragment>
  `)
 }
 return mat
}
const trees=[0x4f622f,0x697940,0x4f6836,0x355438,0x536732,0x53813a,0x62783b,0x36472a]
const palette=Array.from({length:256},(_,i)=>Math.round(T.ColorManagement.colorSpaceToWorking(new T.Color(i/255,0,0),T.SRGBColorSpace).r*255))
const linear=c=>palette[Math.min(255,c|0)]
const scale=2
export const citySize=160*scale
// Skyline meshes are built synchronously. Reuse typed scratch space between
// parcels, then hand each mesh its own compact buffers. The tree fans have
// the most indices (30 per 7 vertices), so 5 per vertex covers every shape.
function workspace(size){
 return {
  size,points:new Float32Array(size*3),colors:new Uint8Array(size*3),
  attributes:new Uint8Array(size*4),indices:new Uint32Array(size*5)
 }
}
let scratch=workspace(4096)
// The same measured roof faces as at street level. These meshes omit
// recesses, eaves, furnishings and glazing but keep the roof silhouette.
export function skyline(d,I,J,mat,woodOnly=false,level=0,span=1){
 let {size,points,colors,attributes,indices}=scratch
 let vertices=0,count=0,i=0,j=0,base=0,mode=0
 function grow(){
  scratch=workspace(2*size)
  scratch.points.set(points);scratch.colors.set(colors)
  scratch.attributes.set(attributes);scratch.indices.set(indices)
  ;({size,points,colors,attributes,indices}=scratch)
 }
 function six(a,b,c,d,e,f){
  indices[count++]=a;indices[count++]=b;indices[count++]=c
  indices[count++]=d;indices[count++]=e;indices[count++]=f
 }
 const v=(x,y,z,c,light=1)=>{
  if(vertices===size)grow()
  const n=vertices++,p=n*3,q=n*4
  points[p]=x;points[p+1]=y;points[p+2]=z
  colors[p]=linear((c>>16)*light)
  colors[p+1]=linear((c>>8&255)*light)
  colors[p+2]=linear((c&255)*light)
  attributes[q]=i+96;attributes[q+1]=j+96;attributes[q+2]=mode
  attributes[q+3]=Math.max(0,Math.min(255,(y-base)*4))
  return n
 }
 let wall,roof,windows
 const g={v(point,u,t,c,tile){
   const [x,y,z]=point
   const onWall=c===wall&&tile===-37
   mode=onWall?windows:2
   const n=v(x,base+(y<.201&&onWall?-2:y),z,onWall?wall:roof,onWall?.836:1.04)
   indices[count++]=n
 }}
 const skin={}
 function row(r,h){
  mode=windows
  let n=vertices,l=r.length
  for(let k=0;k<l;k+=2){
    let x=r[k],z=r[k+1]
    v(x,base-2.59,z,wall,.612);v(x,base+h,z,wall,.898)
    let a=n+k,b=n+(k+2)%l;six(a,b,b+1,a,b+1,a+1)
  }
 }
 // At a few pixels per roof preserve orientation, roof colour, footprint
 // and measured height without evaluating individual roof planes.
 function prism(b){
  const ring=b[3],L=ring.length
  let dx=1,dz=0,longest=0
  for(let t=0,k=L-2;t<L;k=t,t+=2){
    const u=ring[t]-ring[k],v=ring[t+1]-ring[k+1],l=u*u+v*v
    if(l>longest){dx=u;dz=v;longest=l}
  }
  if(!longest)return
  const factor=1/Math.sqrt(longest);dx*=factor;dz*=factor
  let l=Infinity,r=-Infinity,a=Infinity,c=-Infinity
  for(let t=0;t<L;t+=2){
   const u=ring[t]*dx+ring[t+1]*dz,v=ring[t+1]*dx-ring[t]*dz
   if(u<l)l=u;if(u>r)r=u;if(v<a)a=v;if(v>c)c=v
  }
  const h=b[1]*.1+Math.min(5,b.rise||0)*.43
  if(level>1&&h<4.2&&(r-l)*(c-a)<67)return
  const n=vertices
  mode=windows
  for(let k=0;k<4;k++){
   const u=k===1||k===2?r:l,w=k>1?c:a
   const x=dx*u-dz*w,z=dz*u+dx*w
   v(x,base-2.59,z,wall,.612);v(x,base+h,z,wall,.898)
   const left=n+2*k,right=n+2*((k+1)%4)
   six(left,right,right+1,left,right+1,left+1)
  }
  mode=2
  for(let k=0;k<4;k++){
   const j=(n+1+2*k)*3
   v(points[j],base+h,points[j+2],roof,1.04)
  }
  six(n+8,n+9,n+10,n+8,n+10,n+11)
 }
 const blocks=scale*span
 for(i=I*blocks;i<I*blocks+blocks;i++)for(j=J*blocks;j<J*blocks+blocks;j++){
  const c=d.grid.get(i*10000+j)
  if(!c)continue
  if(!woodOnly){
   for(let b of c.b){
    const t=theme(b)
    wall=t.brick?0xa06349:t.wall
    roof=b.roof||0x776b62
    windows=t.shed||t.plant?0:1
    base=b.origin??b.datum??d.ground(b[3][0],b[3][1])
    if(level>0&&b[1]<380&&(b.bounds[2]-b.bounds[0])*(b.bounds[3]-b.bounds[1])<3700){
     prism(b)
    }else if(b.form===6){
     const sh=d.shape(b)
     for(let r of sh.walls)face(g,r,-37,wall)
     for(let r of sh.roof)face(g,r,53,roof)
    }else{
     let h=b[1]*.1
     row(b[3],h)
     if(b[4])for(let ring of b[4])row(ring,h)
     skin.wall=wall;skin.blank=-37
     projectedRoof(g,b,h,skin,false)
    }
   }
   continue
  }
  mode=3
  const p=c.trees
  for(let k=0;k<p.length;k+=3){
   if(c.felled?.has(k))continue
   let x=p[k],z=p[k+1],h=p[k+2],id=hash(x*10,z*10)
   if(h<3.12||(p.length>900&&id%5<2)||level&&h<5.6&&id%4)continue
   const kind=c.kinds?.[k/3]??(id%4),pine=(kind&3)===3
   const color=trees[kind&7],r=Math.min(8.17,c.radii?.[k/3]||h*(pine?.26:.355))*(.92+((id>>>8)%127)*.0019)
   let y=base=d.ground(x,z),g=y+(pine?.42:.652)*h
   let t=.831+(id>>>24)*.00145
   // Alternating ring heights, and a displaced tip varied by specimen.
   let n=v(x+r*.16,y+h,z-r*.14,color,t*1.24)
   v(x,y+h*.127,z,color,t*.512)
   let a=(id%104)*.055
   const sides=level?3:5
   for(let q=0;q<sides;q++){
    let angle=a+q*(2*Math.PI/sides)
    let l=v(x+r*Math.sin(angle),g+(q%2?.083:-.052)*h,z+r*Math.cos(angle),color,t)
    let m=q===sides-1?n+2:l+1
    six(n,l,m,n+1,m,l)
   }
  }
 }
 if(!vertices)return
 const geo=new T.BufferGeometry()
 geo.setAttribute("position",new T.BufferAttribute(points.slice(0,vertices*3),3))
 geo.setAttribute("color",new T.BufferAttribute(colors.slice(0,vertices*3),3,true))
 geo.setAttribute("house",new T.BufferAttribute(attributes.slice(0,vertices*4),4))
 const faces=vertices>65535?indices.slice(0,count):new Uint16Array(indices.subarray(0,count))
 geo.setIndex(new T.BufferAttribute(faces,1));geo.computeBoundingSphere()
 const o=new T.Mesh(geo,mat)
 o.name=(woodOnly?"Zadrzewienie":"Panorama")+" · "+I+"/"+J
 return o
}

