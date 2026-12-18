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
// Keep the low-cost cards in the distance. Nearby canopies split at the
// trunk and carry outward-facing shoots with a separate top layer.
// The maple reaches 0.772 across the atlas at the height of the
// pine's lower boughs. Reserve a margin so it never floats by itself.
const left=[.005,.255,.481,.777],right=[.248,.473,.756,.998],trunk=[.127,.354,.62,.878]
const bodyColor=[0xe9ddd4,0xfffcf6,0xdedbd2,0xe6bda8]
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
 if(f.local&&kind===6){
   for(let j=0;j<3;j++){
    const a=phi+j*2.0944,s=Math.sin(a),q=Math.cos(a)
    shoot(f,x+w*q*.106,y,z+w*s*.106,w*.963,-w*q*.086,h*(.98-.033*j),-w*s*.086,a+1.57,kind,c)
   }
   shoot(f,x-Math.sin(phi)*.34*w,y+h*.63,z+Math.cos(phi)*.34*w,w*.68,
     .71*w*Math.sin(phi),.12*h,-.71*w*Math.cos(phi),phi,kind,c,.2)
   return
 }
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
// One bark coordinate wraps the circumference instead of repeating an
// entire tree on each of seven narrow faces. The flared root line stays
// centred at the measured collision point, even when the top leans.
function stem(g,x,z,H,rad,kind,t,bend,skew) {
 const n=8,tint=bodyColor[kind],low=-.212,flare=clamp(rad*3,.27,.87)
 const U=(rad>.218?2:1)/n,offset=t/TAU
 let last
 for(let j=0;j<=n;j++){
   const a=t+TAU*(j%n)/n,s=Math.sin(a),q=Math.cos(a)
   const knot=.96+.074*Math.sin(a*3+1.171)
   const r=rad*(1.412+.361*(j%2)+.113*Math.cos(t+2*a))
   const root=[x+q*r,low,z+s*r]
   const ankle=[x+q*rad*knot*1.117,flare,z+s*rad*knot*1.117]
   const fork=[x+q*rad*knot*.885+bend*.134,H*.54,z+s*rad*knot*.885+skew*.134]
   const tip=[x+q*rad*.471+bend*.48,H,z+s*rad*.471+skew*.48]
   if(last){
    const u=offset+(j-1)*U
    g.quad(last[0],root,ankle,last[1],30,tint,U,(flare-low)*.5,offset+low*.5,u)
    g.quad(last[1],ankle,fork,last[2],30,tint,U,(H*.54-flare)*.5,offset+flare*.5,u)
    g.quad(last[2],fork,tip,last[3],30,tint,U,H*.23,offset+H*.27,u)
   }
   last=[root,ankle,fork,tip]
 }
}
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
  // A close street pine has an open fork and a tufted upper crown.
  // Build its profile entirely from branch sprays to avoid slicing a
  // full-height image across the player's view from below.
  const count=hi&&!wood&&pine?0:detail?3:2
  for(let i=0;i<count;i++){
   let a=t+i*Math.PI/count
   let size=detail?(hi&&!wood?.849:.94):1.04
   let dx=wid*Math.cos(a)*size,dz=wid*Math.sin(a)*size
   let l=(trunk[kind]-left[kind])/du,e=(right[kind]-trunk[kind])/du
   let v0=stop+.008,v1=.995
   let m=hi&&i===1?0xadb89e:c
   let xa=x+dx*e,xb=x-dx*l,za=z+dz*e,zb=z-dz*l
   if(hi&&!wood){
    // Pivot each wing about the trunk with a different roll. The broad
    // leaves fill a rounded shell, even when viewed down from a roof.
    const warp=.286+.097*Math.sin(1.519+i*2.39+t)
    const vx=-dz*warp,vz=dx*warp,H=h*(.989+.01*Math.cos(i*2.39+t))
    const y0=crownY+.019*h*i
    const base=[x,crownY,z],tip=[x+bend,H,z+skew]
    leaf.quad([xb+vx,y0,zb+vz],base,tip,[xb+bend-vx,H,zb+skew-vz],19,m,du*l,v1-v0,v0,left[kind])
    leaf.quad(base,[xa+vx,y0,za+vz],[xa+bend-vx,H,za+skew-vz],tip,19,m,du*e,v1-v0,v0,trunk[kind])
   }else leaf.quad([xb,crownY,zb],[xa,crownY,za],[xa+bend,h,za+skew],[xb+bend,h,zb+skew],19,m,2*du,v1-v0,v0,left[kind])
  }
  if(!detail)continue
  let tall=Math.max(2.04,h*(pine?.654:.573))
  if(hi&&!wood)stem(g,x,z,tall,rad,kind,t,bend,skew)
  else g.pole(x,z,-.237,tall,rad*1.13,rad*.615,bodyColor[kind],hi?7:4,30)
  if(hi){
   if(wood)g.pole(x,z,-.179,Math.min(.83,h*.1),rad*1.62,rad,bodyColor[kind],7,30)
   let n=wood?5:7
   for(let k=0;k<n;k++){
    let a=t+k*2.39
    let u=Math.sin(a),v=Math.cos(a),q=(k+r()*.74)/n
    let lower=level+q*(pine?.38:.35)
    let top=lower+.187
    let reach=(.32+.36*Math.sin(q*Math.PI))*wid
    let X=x+reach*u,Z=z+reach*v
    if(k<4)g.bar([x+bend*(wood?0:.24),(lower-.041)*h,z+skew*(wood?0:.24)],[X,top*h,Z],Math.max(.037,rad*(.52-.266*q)),bark[kind],4)
    let w=wid*(1.16-q*.21),H=h*(.277+r()*.126)
    let py=y+h*(lower-.038)
    if(kind===1){py-=.098*h;H*=1.24}
    if(wood){
     tuft(f,X,py,Z,w,H,branchKind[kind],a+.16,c,.067,.13)
     tuft(f,X,py+.036,Z,w*.89,H*.944,branchKind[kind],a+Math.PI*.52,c,.09,-.42)
    }else{
     // Lower pairs lean out from each fork, while four higher shoots
     // spread nearly horizontally over the crown. Never cross two full
     // tree cards at one point along a branch.
     const type=branchKind[kind],az=1.5708-a,tip=.94-.138*q
     const root=reach*.503,delta=wid*tip-root,baseY=py+.082*h
     const tx=x+u*root,tz=z+v*root
     const room=Math.max(.035*h,y+h-baseY-.117*w)
     shoot(f,tx,baseY,tz,w*.797,u*delta,Math.min(room,H*.638),v*delta,az+1.566,type,c,.296*Math.cos(a))
     // Low branchlets lean almost horizontally, counterbalancing the
     // upright silhouette when the player looks up from under the tree.
     if(kind===1){
      // Drooping birch twigs should hang off the ends of the boughs.
      shoot(f,X+v*.086*w,baseY+.172*h,Z-u*.086*w,w*.521,
         u*.139*w,-h*(.181+.046*Math.cos(t+a)),v*.139*w,az+1.343,type,c,.161*Math.sin(a))
     }else{
      const spread=wid*(.53-.163*q),rise=h*((pine?.022:.06)+.032*Math.sin(a*2.74))
      shoot(f,tx+v*.083*w,baseY+.038*h,tz-u*.083*w,w*.673,
        u*spread+v*.184*w,rise,v*spread-u*.184*w,az+1.171,type,c,.179*Math.sin(a))
     }
     shoot(f,tx-v*.079*w,baseY+.003*h,tz+u*.079*w,w*.787,
       u*delta*.61-v*.349*w,Math.min(room,H*.756),v*delta*.61+u*.349*w,az+2.35,type,c,-.19)
     if(pine&&k%2===1)shoot(f,x,y+h*(.473+.109*q),z,w*.711,
       -u*.691*wid,h*(.139+.071*q),-v*.691*wid,az+1.301,type,c,.154*Math.sin(t+a))
     if(pine&&k%3===0)shoot(f,x,y+h*.706,z,w*.746,
       u*.163*wid,h*(.236+.058*q),v*.163*wid,az+1.478,type,c,.109*Math.sin(a))
     if(k%2===0)shoot(f,x-u*.19*wid,y+h*(.746+q*.194),z-v*.19*wid,w*.979,
        u*.939*wid,h*(.107-.184*q),v*.939*wid,az+1.32,type,c,.261*Math.sin(t+a))
    }
   }
  }
  if(!wood||r()<.26){
   let w=wid*1.04
   shade.quad([x-w,.034,z-w],[x+w,.034,z-w],[x+w,.034,z+w],[x-w,.034,z+w])
   if(!wood){
    const u=rad*2.91+.165
    shade.quad([x-u,.04,z-u],[x+u,.04,z-u],[x+u,.04,z+u],[x-u,.04,z+u])
   }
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
