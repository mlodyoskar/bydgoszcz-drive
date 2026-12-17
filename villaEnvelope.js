import {clamp,lerp,near,hash,rng} from './util.js'
import {frame} from './masonry.js'
import {plane,ridgeFrame} from './shell.js'
import earcut from 'earcut'

// Supplement measured LoD2 buildings with a pitched/hipped mesh for parcels
// where the survey only gives an outline, ridge rise and a cornice height.
// The same planes intersect both the roof and the top of the external walls.
function shell(b) {
 const h=b[1]*.1,paths=[b[3],...(b[4]||[])],roof=[],walls=[]
 const {x,z,u,v,len,w}=ridgeFrame(b[3])
 const rise=b.form&&w>=1.55?b.rise:0
 const p=q=>(q[0]-x)*u+(q[2]-z)*v,t=q=>-(q[0]-x)*v+(q[2]-z)*u
 const planes=rise?[q=>1-t(q)/w,q=>1+t(q)/w]:[]
 if(rise&&b.form===2)planes.push(q=>(len-p(q))/w,q=>(len+p(q))/w)
 const mix=(a,c,k)=>[lerp(a[0],c[0],k),0,lerp(a[2],c[2],k)]
 const top=q=>rise?h+rise*Math.max(0,Math.min(...planes.map(f=>f(q)))):h
 function cut(ring,m,n) {
  let out=[]
  for(let i=0,j=ring.length-1;i<ring.length;j=i++) {
   let a=ring[j],c=ring[i],A=m(a)-n(a),C=m(c)-n(c)
   if(A*C<0)out.push(mix(a,c,A/(A-C)))
   if(C>=0)out.push(c)
  }
  return out
 }
 let pts=[],holes=[]
 for(let a of paths){
  let ring=[]
  for(let i=0;i<a.length;i+=2)ring.push([a[i],0,a[i+1]])
  if((plane(ring)[1]<0)===(a===paths[0]))ring.reverse()
  if(!rise)roof.push(ring.map(q=>[q[0],h,q[2]]))
  if(pts.length)holes.push(pts.length)
  pts.push(...ring)
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   let l=ring[j],r=ring[i],wall=[l,r,[r[0],top(r),r[2]]],steps=[]
   for(let m=0;m<planes.length;m++)for(let n=m+1;n<planes.length;n++) {
    let a=planes[m],c=planes[n],L=a(l)-c(l),R=a(r)-c(r)
    if(L*R<0)steps.push(L/(L-R))
   }
   steps.sort((a,c)=>c-a)
   let prev=1
   for(let s of steps)if(s>.0001&&prev-s>.0001){
    let pt=mix(l,r,s);pt[1]=top(pt);wall.push(pt);prev=s
   }
   wall.push([l[0],top(l),l[2]])
   walls.push([wall])
  }
 }
 if(!rise)return {walls,roof:[roof]}
 let order=earcut(pts.flatMap(q=>[q[0],q[2]]),holes)
 for(let i=0;i<order.length;i+=3)for(let f of planes){
  let poly=[pts[order[i]],pts[order[i+1]],pts[order[i+2]]]
  for(let other of planes)if(f!==other)poly=cut(poly,other,f)
  if(poly.length<3)continue
  let loop=poly.map(q=>[q[0],h+rise*f(q),q[2]])
  let y=plane(loop)[1]
  if(Math.abs(y)<.01)continue
  if(y<0)loop.reverse()
  roof.push([loop])
 }
 return {roof,walls}
}

// Identify wings actually exposed to a street or a driveway. Garden walls
// and adjoining roofs frequently block the shortest line to the road.
function street(d,x,z,ux,uz) {
 let dist=125,road=null,level=105
 for(let s of d.at(x,z).r){
  if(s.cl>7||s.flags&2)continue
  let h=near(x,z,s.x,s.z,s.X,s.Z)
  if(h.d>56*56)continue
  let len=Math.sqrt(h.d),angle=(-(h.x-x)*uz+(h.z-z)*ux)/(len||1)
  if(angle<.09)continue
  let score=len+14*(1-angle)+(s.cl>=5?4.8:0)+(s.cl===7?4:0)
  if(score<dist){dist=score;road=s}
  level=Math.min(level,len-s.w*.5)
 }
 return {dist,road,level}
}

function elevation(g,d,rings){
 let loop=rings[0],n=plane(loop),f=Math.hypot(n[0],n[2])
 if(f<.95||rings.length!==1)return {rings}
 let u=n[2]/f,v=-n[0]/f,l=1e6,r=-1e6,o=0,low=1e6,eave=1e6,high=0
 let local=loop.map(([x,y,z])=>{
  o+=z*u-x*v
  let t=x*u+z*v
  l=Math.min(l,t);r=Math.max(r,t)
  low=Math.min(low,y);high=Math.max(high,y)
  if(y>.28)eave=Math.min(eave,y)
  return [t,y]
 })
 if(r-l<.09||low>.27||eave<.95||eave===1e6)return {rings}
 let m=(l+r)*.5
 for(let q of local)q[0]-=m
 o/=loop.length
 let x=m*u-o*v,z=m*v+o*u,width=r-l
 let F=frame(g,x,z,Math.atan2(v,u))
 let R=rng(hash(x*35,z*31)),front=street(d,x,z,u,v)
 let blocked=d.blocking(x-v*.61,z+u*.61)
 let hidden=blocked||d.blocking(x-v*2.35,z+u*2.35)
 let score=front.dist-Math.min(width*.51,6)+(blocked?160:hidden?48:0)+(width<2.1?70:0)+(eave<2.35?45:0)
 return {rings,local,x,z,u,v,F,R,width,low,eave,high,score,blocked,hidden,...front}
}

export function envelope(g,d,b,detail,foliage){
 let mesh=b.form===6?d.shape(b):shell(b)
 let walls=mesh.walls.map(rings=>elevation(g,d,rings))
 let usable=walls.filter(w=>w.local&&w.width>1.36&&!w.blocked)
 usable.sort((a,c)=>a.score-c.score)
 let primary=usable[0]
 if(primary){
  primary.entry=true
  let garage=usable.find(w=>w.width>3.04&&w.width<6.9&&w.high<4.75&&w.eave>2.26&&w.score<primary.score+7&&w!==primary)
  if(garage)garage.garage=true
  if(b[0]===0||b[0]===4){
   primary.garage=primary.width>2.6
   primary.entry=!primary.garage
  }
 }
 let crest=0,fall=0
 for(let [ring] of mesh.roof){
  let lo=1e6,hi=0
  for(let p of ring){hi=Math.max(hi,p[1]);lo=Math.min(lo,p[1])}
  fall=Math.max(fall,hi-lo);crest=Math.max(crest,hi)
 }
 let R=rng(hash(b[3][0]*31,b[3][1]*29)),pick=items=>items[Math.floor(R()*items.length)]
 let k=b[0],apartment=k===6||k===3,service=k===0||k===4
 let red=(b.roof>>16)-(b.roof>>8&255)>23,flat=fall<.55
 let contemporary=apartment||flat&&R()<.68||!red&&R()<.41
 let lintel=contemporary?1:R()
 let sash=contemporary?pick([0x34383a,0x444645,0x2d3034,0xe8e5da]):pick([0x65402a,0xf6f1e5,0xe9e5db,0xdedbcf,0x4a2d24])
 let metal=contemporary?pick([0x36393b,0x292c30,0x484b4a]):pick([0x593a2e,0x472e25,0x353639,0x4e3b2e])
 let plaster=contemporary?pick([0xfffdfb,0xfffcf6,0xfdfdfc,0xefe9de,0xe6e5df]):pick([0xfff7e7,0xf9ebce,0xfffdf2,0xfaf3ee,0xefd6ae,0xe3ceb9,0xf2cec1,0xf5eddb,0xe7dcae])
 let special=R()
 let accent=special<.4?-33:special<.65?-34:-37
 let accentColor=accent===-37?pick([0x777a7b,0xbda991,0x666a6e]):pick([0xf9ebd3,0xf0f1ee,0xbdaca2])
 let edge=red?0x8c4a34:metal
 let sill=contemporary?metal:pick([0xd7d1c1,0xe7e2d7,0x846455])
 // The register 'levels' omits many inhabited attics. Infer room for
 // an additional row of windows from each measured roof profile.
 let h=b[1]*.1
 let storey=clamp(h/Math.max(1,Math.round(h/3.08)),2.78,3.32)
 if(crest>5.1&&crest<6.4)storey=Math.min(storey,crest*.5)
 let base=primary?clamp(d.drawY(primary.x,primary.z)-g.base+.225,.09,.63):.18
 return {g,d,b,detail,foliage,mesh,walls,primary,crest,fall,flat,red,service,apartment,contemporary,metal,sash,plaster,accent,accentColor,sill,edge,storey,base,lintel}
}

// Intersect horizontal slices at both lintels and sills, plus every
// intervening corner. This admits an opening only if the entire reveal
// fits inside a gable, stepped soffit or concave outline.
export function spans(loop,y,Y){
 function slice(h){
  let xs=[]
  for(let i=0,j=loop.length-1;i<loop.length;j=i++){
   let a=loop[j],c=loop[i]
   if((a[1]<=h)!==(c[1]<=h))xs.push(lerp(a[0],c[0],(h-a[1])/(c[1]-a[1])))
  }
  xs.sort((a,b)=>a-b)
  return xs
 }
 let ranges=[[ -1e6,1e6 ]]
 function intersect(h){
  let cut=slice(h),next=[]
  for(let [a,c] of ranges)for(let i=1;i<cut.length;i+=2){
    let left=Math.max(a,cut[i-1]),right=Math.min(c,cut[i])
    if(right-left>.08)next.push([left,right])
  }
  ranges=next
 }
 intersect(y);intersect(Y)
 for(let [,h] of loop)if(h>y+.001&&h<Y-.001){intersect(h-.0003);intersect(h+.0003)}
 return ranges
}
