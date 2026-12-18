import {recordPart} from "./fittings.js"
import {clamp} from "./util.js"
// Index by streamed city tile. Expand the packed 32-bit records into local
// physics coordinates only when a cell enters the rendering/physics radius.
export function trees(bytes,cell,d){
 if(!bytes)return
 const header=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const n=header.getUint32(0,true),groups=header.getUint32(4,true)
 if(8+groups*4+n*4!==bytes.length)throw Error('Niekompletny indeks drzew')
 const plants=new Uint32Array(bytes.buffer,bytes.byteOffset+8+groups*4,n)
 let k=0
 const load=function(){
  let count=this.treeN,start=this.treeOffset,coords=new Float32Array(count*3),kinds=new Uint8Array(count)
  let x=this.i*160,z=this.j*160
  for(let t=0;t<count;t++){
   let packed=plants[start+t]
   coords[t*3]=x+(packed&1023)*.15625
   coords[t*3+1]=z+((packed>>10)&1023)*.15625
   coords[t*3+2]=((packed>>20)&255)*.2
   kinds[t]=packed>>>28
  }
  this.kinds=kinds
  Object.defineProperty(this,'trees',{value:coords,configurable:true})
  return coords
 }
 for(let i=8;i<8+groups*4;i+=4){
  const u=header.getInt8(i),v=header.getInt8(i+1),count=header.getUint16(i+2,true)
  const c=cell(u,v)
  c.treeOffset=k;c.treeN=count;k+=count
  Object.defineProperty(c,'trees',{get:load,configurable:true})
 }
 if(k!==n)throw Error('Nieprawidłowa liczba drzew')
 d.numTrees=n
}
export function radius(height){return clamp(height*.0127,.083,.392)}
import {hash,rng,lerp,TAU} from "./util.js"
// Transparent tree cards are kept for the middle distance only. Nearby
// branches use small crossed sprays around a tapered, forked trunk.
const left=[.005,.254,.478,.764],right=[.249,.476,.762,.998],trunk=[.127,.354,.62,.878]
const bodyColor=[0xbba691,0xfffcf6,0xb7aa9c,0xcc9b77]
const bark=[0x5e4d3e,0xbfc6bf,0x51483b,0x614d43]
const tones=[0xb4bdaf,0xe6e5d7,0xccd8bc,0xc0c199,0xd4e1ae,0xe1e0b0,0x99a59a,0xd4cfbf]
const branchKind=[0,2,1,3]
export function tuft(f,x,y,z,width,height,kind,angle,m=0xffffff,lean=0,tilt=0){
 let u=Math.cos(angle)*width*.5,v=Math.sin(angle)*width*.5
 let dx=u*lean+v*tilt,dz=v*lean-u*tilt
 const [l,b,r,t]=plantUV[kind]
 f.quad([x-u,y,z-v],[x+u,y,z+v],[x+u+dx,y+height,z+v+dz],[x-u+dx,y+height,z-v+dz],19,m,r-l,t-b,b,l)
}
// A short shoot can point across the crown or cascade down the side.
// Keep a single atlas and the same foliage batch, including wind and
// the range used by the damage system when a vehicle breaks a planter.
export function shoot(f,x,y,z,w,dx,dy,dz,angle,kind,c,roll=0){
 const u=Math.cos(angle)*w*.5,v=Math.sin(angle)*w*.5,rise=w*roll*.5
 const [l,b,r,t]=plantUV[kind]
 f.quad([x-u,y-rise,z-v],[x+u,y+rise,z+v],
        [x+u+dx,y+dy+rise,z+v+dz],[x-u+dx,y+dy-rise,z-v+dz],19,c,r-l,t-b,b,l)
}
export function sprays(f,x,y,z,w,h,kind=4,c=0xdbdfc1,seed=0){
 const n=hash(x*54+seed,z*41),phi=(n&65535)*.0001
 if(!f.local||h>w*1.52||kind>5){
   for(let j=0;j<3;j++)tuft(f,x,y,z,w,h,kind,phi+Math.PI*j/3,c,0,kind===6?0:.19)
   return
 }
 // The three sloping sides enclose space. Two offset shoots fill the top
 // when looking down from a car, a balcony or the jetpack.
 for(let j=0;j<3;j++){
   const a=phi+j*2.0944,s=Math.sin(a),q=Math.cos(a)
   const k=(n>>>(4+j*4)&15)*.01
   shoot(f,x+q*w*.178,y,z+s*w*.178,w*(.793+k),
       q*w*(.023-k),h*(.794+k),s*w*(.023-k),a+1.57+k,kind,c,k-.05)
 }
 for(let j=0;j<2;j++){
   const a=phi+j*2.74,s=Math.sin(a),q=Math.cos(a)
   shoot(f,x-w*q*.206,y+h*(.794+j*.079),z-w*s*.206,w*(.738-.06*j),
     w*q*.617,-h*(.214+.19*j),w*s*.617,a+1.54,kind,c,.14-j*.23)
 }
}
// Ground-level ornamental shrubs are placed by many independent building
// and street generators. The vegetation batch gives them temporary physics
// proxies. Window boxes, balcony plants and crowns stay out of this index.
export function bush(f,x,y,z,w,h,kind=4,c=0xdbdfc1,seed=0){
 const start=f.count
 sprays(f,x,y,z,w,h,kind,c,seed)
 if(!f.grade||h<.4||w<.52)return
 const floor=f.grade(x,z)
 if(Math.abs(y-floor)>.321)return
 const part=recordPart(f,start,x,z,"bush",null,floor)
 if(part&&f.local){
   part.stem={x,z,y:floor,kind:"krzew",r:brushRadius(w),height:h,fragile:"bush",
     resistance:brushStrength(w,h),key:part.id}
 }
}
export const brushRadius=w=>clamp(w*.274,.134,1.121)
export const brushStrength=(w,h)=>clamp(.19+w*.176+h*.247,.32,1.36)
export function grow(cell,g,leaf,f,shade,d,detail){
 const trees=cell.trees
 // Four offsets per tree, including a sentinel, regardless of polygon
 // count. A forest needs no individual objects, colliders or draw calls.
 const offsets=trees.length?new Uint32Array((trees.length/3+1)*4):null
 let idx=0
 function note(){
   offsets[idx++]=g.count;offsets[idx++]=leaf.count
   offsets[idx++]=f.count;offsets[idx++]=shade.count
 }
 for(let j=0;j<trees.length;j+=3){
  note()
  if(cell.felled?.has(j))continue
  let x=trees[j],z=trees[j+1],h=trees[j+2]
  const special=cell.botanical?.get(j)
  if(detail&&special){special(g,leaf,f,shade,d,x,z,h);continue}
  let r=rng(hash(x*10,z*10))
  let feature=cell.kinds?.[j/3]??Math.floor(r()*4)
  const kind=feature&3,wood=(feature&4)!==0,pine=kind===3
  const sparse=!wood||trees.length<230
  const hi=detail&&(sparse||r()<.32)
  if(!detail&&!sparse&&r()<.54)continue
  const c=tones[Math.floor(r()*tones.length)],t=r()*TAU
  let wid=h*(wood?(pine?.195:.237)+r()*.06:(pine?.226:.287)+r()*.093)
  wid=Math.min(cell.radii?.[j/3]||wid,7.73)
  let rad=radius(h)
  const y=d.ground(x,z)
  leaf.base=y;g.base=y;g.drape=null
  const bend=(r()-.5)*Math.min(1,.038*h),skew=(r()-.5)*Math.min(1.69,.062*h)
  let level=pine?.41:kind===1?.26:kind===0?.285:.202
  let stop=detail?Math.max(.15,level-.054):0
  stop=Math.min(stop,Math.max(0,1-2.8/h))
  // Crossed cards are cropped at their trunk, with the UV trunk above
  // the exact location of the solid tree. A second branch layer closes
  // gaps when seen from oblique and elevated viewpoints.
  const du=(right[kind]-left[kind])*.5
  const crownY=h*stop-.12
  const count=detail?3:2
  for(let i=0;i<count;i++){
   let a=t+i*Math.PI/count
   let size=detail?.94:1.04
   let dx=wid*Math.cos(a)*size,dz=wid*Math.sin(a)*size
   let l=(trunk[kind]-left[kind])/du,e=(right[kind]-trunk[kind])/du
   let v0=stop+.008,v1=.995
   let m=hi&&i===1?0xadb89e:c
   let xa=x+dx*e,xb=x-dx*l,za=z+dz*e,zb=z-dz*l
   leaf.quad([xb,crownY,zb],[xa,crownY,za],[xa+bend,h,za+skew],[xb+bend,h,zb+skew],19,m,2*du,v1-v0,v0,left[kind])
  }
  if(!detail)continue
  let tall=Math.max(2.04,h*.53)
  g.pole(x,z,-.237,tall,rad*1.13,rad*.615,bodyColor[kind],hi?7:4,30)
  if(hi){
   g.pole(x,z,-.179,Math.min(.83,h*.1),rad*1.62,rad,bodyColor[kind],7,30)
   let n=wood?5:7
   for(let k=0;k<n;k++){
    let a=t+k*2.39
    let u=Math.sin(a),v=Math.cos(a),q=(k+r()*.74)/n
    let lower=level+q*(pine?.38:.35)
    let top=lower+.187
    let reach=(.32+.36*Math.sin(q*Math.PI))*wid
    let X=x+reach*u,Z=z+reach*v
    if(k<4)g.bar([x,(lower-.041)*h,z],[X,top*h,Z],Math.max(.037,rad*(.52-.266*q)),bark[kind],5)
    let w=wid*(1.16-q*.21),H=h*(.277+r()*.126)
    let py=y+h*(lower-.038)
    if(kind===1){py-=.098*h;H*=1.24}
    tuft(f,X,py,Z,w,H,branchKind[kind],a+.16,c,.067,.13)
    tuft(f,X,py+.036,Z,w*.89,H*.944,branchKind[kind],a+Math.PI*.52,c,.09,-.42)
    if(!wood&&k%2===0)tuft(f,X,py+.16*h,Z,w*1.16,H*.486,branchKind[kind],a-.83,c,.126,-1.23)
   }
  }
  if(!wood||r()<.26){
   let w=wid*1.04
   shade.quad([x-w,.034,z-w],[x+w,.034,z-w],[x+w,.034,z+w],[x-w,.034,z+w])
  }
 }
 if(offsets)note()
 g.base=0;leaf.base=0
 return offsets
}
const plantUV=Array.from({length:8},(_,k)=>{
 let x=k%4*.25,y=(k<4?.5:0)
 return [x+.003,y+.006,x+.247,y+.494]
})
