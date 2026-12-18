import {replacesKerb} from './mostowa.js'
import {ironCover} from "./ironwork.js"
import {lotKerb} from "./kossakaStreet.js"
import {clamp,lerp,near,hash,rng,TAU} from "./util.js"
import {tuft,bush} from "./wood.js"
function trafficCircle(d){
 // A roundabout often has separate ways for every exit. Join the pieces
 // first. Only plant regular islands clear of all crossing roads.
 let atNode=new Map(),parts=[],seen=new Set()
 for(let s of d.segments){
  if(!(s.flags&16)||!s.a)continue
  parts.push(s)
  for(let n of [s.a,s.b]){
   if(!atNode.has(n))atNode.set(n,[])
   atNode.get(n).push(s)
  }
 }
 d.circles=[]
 for(let s of parts){
  if(seen.has(s))continue
  let chain=[s];seen.add(s)
  for(let t of chain)for(let k of [t.a,t.b])for(let q of atNode.get(k)){
   if(!seen.has(q)){seen.add(q);chain.push(q)}
  }
  if(chain.length<5)continue
  let L=0,x=0,z=0
  for(let s of chain){L+=s.len;x+=(s.x+s.X)*.5*s.len;z+=(s.z+s.Z)*.5*s.len}
  x/=L;z/=L
  let outside=0,radius=1e6,ring=0
  for(let a of chain){
   const f=Math.hypot(a.x-x,a.z-z)
   ring+=f*a.len/L
   outside=Math.max(outside,f+a.w*.5)
   radius=Math.min(radius,Math.sqrt(near(x,z,a.x,a.z,a.X,a.Z).d)-a.w*.5)
  }
  if(radius<1.65||radius>64||outside>ring*1.67)continue
  for(let a of d.at(x,z).r){
   if(a.flags&16||a.cl>=8)continue
   radius=Math.min(radius,Math.sqrt(near(x,z,a.x,a.z,a.X,a.Z).d)-a.w*.5-.24)
  }
  if(radius<1.1)continue
  let q={x,z,r:radius,ring,edge:outside,lanes:s.lanes}
  d.circles.push(q)
  ;(d.at(x,z).islands??=[]).push(q)
  d.cover(x-outside-5,z-outside-5,x+outside+5,z+outside+5,c=>(c.round??=[]).push(q))
  for(let a of chain)a.circle=q
 }
}
function lowered(d,x,z){
 let h=x>-1416&&x<-1332&&z>1348&&z<1386?lotKerb(x,z):1
 const c=d.at(x,z)
 for(let p of c.markings||[]){
  let r=Math.abs((x-p.x)*p.s.ux+(z-p.z)*p.s.uz)
  if(r<3.6&&Math.abs((x-p.x)*p.s.uz-(z-p.z)*p.s.ux)<p.s.w*.5+.92)h=Math.min(h,.15+.85*clamp((r-2.003)*1.59,0,1))
 }
 for(let q of c.drives||[]){
  const r=near(x,z,q.x,q.z,q.X,q.Z).d
  if(r<8)h=Math.min(h,.23+.77*clamp((r-3.85)/3.2,0,1))
 }
 return h
}
export function kerbs(d,bytes){
 trafficCircle(d)
 if(!bytes){d.kerb=()=>0;return}
 const a=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const groups=a.getUint32(0,true)
 let k=8
 for(let g=0;g<groups;g++){
  let i=a.getInt8(k),j=a.getInt8(k+1),n=a.getUint16(k+2,true);k+=4
  let c=d.cell(i,j)
  let edges=c.kerbs=[]
  for(let h=0;h<n;h++){
   let x=i*160+a.getInt16(k,true)*.05,z=j*160+a.getInt16(k+2,true)*.05
   let dx=a.getInt16(k+4,true)*.05,dz=a.getInt16(k+6,true)*.05,r=d.roads[a.getUint16(k+8,true)];k+=10
   let L=Math.hypot(dx,dz),X=x+dx,Z=z+dz
   if(L<.01)continue
   const flags=r[3],cl=r[1],inOld=Math.abs(x)<526&&z>-411&&z<539
   const trim=flags&16?.65:flags&2048?.29:cl===5?.5:inOld?1.87:cl===4?1.278:1.55
   const rise=flags&16?.123:inOld?.088:cl===5?.069:.113
   let f={x,z,X,Z,ux:dx/L,uz:dz/L,L,trim,rise,old:inOld,flags,cl}
   if(inOld&&replacesKerb(x,z))f.mostowa=true
   edges.push(f)
   d.cover(Math.min(x,X)-2.4,Math.min(z,Z)-2.4,Math.max(x,X)+2.4,Math.max(z,Z)+2.4,c=>(c.lips??=[]).push(f))
  }
 }
 if(k!==bytes.length)throw Error('Niekompletny indeks krawężników')
 // Wheel samples only need kerbs. Keep a bounded 1 km window around
 // moving traffic, without indexing all the other scenery for each tyre.
 const wheelTiles=new Array(4096)
 function kerbEdges(x,z){
  const edges=d.at(x,z).lips
  if(!edges||edges.length<8)return edges
  const i=Math.floor(x/16),j=Math.floor(z/16),key=(i&63)|((j&63)<<6)
  let t=wheelTiles[key]
  if(t&&t.i===i&&t.j===j&&t.source===edges&&t.n===edges.length)return t.local
  const a=i*16,b=j*16,local=[]
  for(const f of edges){
    const r=f.trim+.38
    if(Math.max(f.x,f.X)>=a-r&&Math.min(f.x,f.X)<=a+16+r&&
       Math.max(f.z,f.Z)>=b-r&&Math.min(f.z,f.Z)<=b+16+r)local.push(f)
  }
  wheelTiles[key]={i,j,source:edges,n:edges.length,local}
  return local
 }
 d.kerb=(x,z,edges=kerbEdges(x,z))=>{
  if(!edges)return 0
  let h=0
  for(let f of edges){
   if(f.mostowa)continue
   let u=x-f.x,v=z-f.z
   let normal=v*f.ux-u*f.uz
   if(normal<-.089||normal>f.trim+.28)continue
   let t=u*f.ux+v*f.uz
   if(t<-.08||t>f.L+.08)continue
   let alpha=clamp((normal+.089)*6.54,0,1)*clamp(1-(normal-.224)/f.trim,0,1)
   if(alpha*f.rise>h)h=Math.max(h,alpha*f.rise*lowered(d,x,z))
  }
  return h
 }
}
const concrete=0xefe9df
export function curbSection(d,cell,g,marks){
 g.base=0;g.drape=null
 for(let f of cell.kerbs||[]){
  if(f.mostowa)continue
  let {x,z,ux,uz,L,flags,old,trim,rise,cl}=f
  const p=(u,v,h=0)=>{
    let a=x+ux*u-uz*v,b=z+uz*u+ux*v
    return [a,d.drawY(a,b)+h,b]
  }
  const span=(a,b,v,V,y,Y,h,H,m,k,s=1.88)=>{
    g.quad(p(a,v,y),p(b,v,Y),p(b,V,H),p(a,V,h),k,m,(b-a)/s,Math.max(.05,Math.abs(V-v)/s),0,a/s)
  }
  const n=Math.max(1,Math.ceil(L/1.716))
  let h=rise*lowered(d,x,z)
  let random=rng(hash(x*31,z*27))
  // Reduce the sidewalk on narrow medians and when the next road is close.
  let shoulder=trim
  if(shoulder>.64){
   let [X,,Z]=p(L*.5,shoulder+.239)
   for(let s of d.at(X,Z).r){
     if(s.cl>=8||s.flags&2)continue
     let r=near(X,Z,s.x,s.z,s.X,s.Z)
     if((r.x-X)*(-uz)+(r.z-Z)*ux< -1.35)continue
     if(r.d<(s.w*.5+.15)**2){shoulder=.248;break}
   }
   for(let a of d.at(X,Z).lips||[]){
    if(a===f||ux*a.ux+uz*a.uz>-.71)continue
    let dist=Math.sqrt(near(x+ux*L*.5,z+uz*L*.5,a.x,a.z,a.X,a.Z).d)
    if(dist>5)continue
    if((a.x-x)*-uz+(a.z-z)*ux>0)shoulder=Math.min(shoulder,Math.max(.04,dist*.45-.19))
   }
  }
  for(let i=0;i<n;i++){
   let a=i*L/n,e=(i+1)*L/n
   let H=rise*lowered(d,x+ux*e,z+uz*e)
   let m=old?0xd4cabc:random()<.76?0xd1cdc3:0xbbbaba
   let w=old?.225:.178,dy=.013
   let left=p(a-.013,.003,-.04),right=p(e+.013,.003,-.04)
   let hi=p(a-.013,.003,h-dy),end=p(e+.013,.003,H-dy)
   g.quad(left,right,end,hi,53,0xb6aea1,(e-a)/2.5,.081,.097)
   span(a-.023,e+.023,.003,.031,h-dy,H-dy,h,H,0xe7ded4,53,1.3)
   span(a-.011,e+.011,.031,w,h,H,h,H,m,-65,1)
   span(a-.021,e+.021,w,w+shoulder,h-.008,H-.008,.005,.005,old?0xcec4b8:0xcac8c4,old?-63:50,old?2.796:3.376)
   span(a-.014,e+.014,-.21,.006,.009,.012,.014,.017,old?0x9d978e:0xa09d95,old?49:-66,old?1.85:1)
   // End joints and bedding are now shaded on the actual kerb top.
   // Avoid lifting a wide, separate black strip above every block.
   if(i%11===5&&L>14&&random()<.61&&H>.091){
    let u=(a+e)*.5
    span(u-.363,u+.363,-.419,-.013,.019,.019,.019,.019,0x565a59,19)
    for(let k=0;k<8;k++)span(u-.319+k*.079,u-.275+k*.079,-.381,-.045,.025,.025,.025,.025,0x161b1f,19)
   }
   h=H
  }
  if(L>20&&cl<=4&&random()>.441&&!(flags&20)){
    // Cast iron access covers with grooves and a dark repair rim.
    let [a,,b]=p(L*(.316+.54*random()),-1.42),angle=Math.atan2(uz,ux)
    marks.drape=d.drawY
    ironCover(marks,a,b,angle)
    marks.drape=null
  }
 }
}
export function crossingsGreen(d,c,g,f,detail){
 g.drape=null;g.base=0
 for(let a of c.islands||[]){
  const {x,z,r}=a,rand=rng(hash(x,z))
  const radius=r*.77
  g.drape=d.ground
  g.circle(x,z,.089,r-.146,49,0x968d83,2.1,39)
  g.circle(x,z,.13,radius,51,0xc0c299,3.1,36)
  g.drape=null
  if(!detail)continue
  if(r>=4){
   let n=Math.max(3,Math.floor(radius*1.73))
   for(let j=0;j<n;j++){
    let t=j*TAU/n
    let u=x+radius*.69*Math.cos(t),v=z+radius*.69*Math.sin(t)
    bush(f,u,d.ground(u,v)+.032,v,1.9,.76+rand()*.45,j%4?4:5,0xe1e0c3)
   }
   if(!d.at(x,z).trees.length||!d.hazard(x,z,true))for(let j of [-1,0,1]){
    let u=x+j*.99,z0=z+j*.78
    bush(f,u,d.ground(u,z0)+.023,z0,2.73,j===0?2.49:1.93,6,0xb4bd90)
   }
  }
 }
}
