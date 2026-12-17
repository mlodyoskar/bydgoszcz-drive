import earcut from 'earcut'
import {clamp,lerp,near} from "./util.js"
const dot=(p,u)=>p[0]*u[0]+p[1]*u[1]+p[2]*u[2]
export function plane(loop){
 let x=0,y=0,z=0;
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  let a=loop[j],b=loop[i]
  x+=(a[1]-b[1])*(a[2]+b[2])
  y+=(a[2]-b[2])*(a[0]+b[0])
  z+=(a[0]-b[0])*(a[1]+b[1])
 }
 let len=Math.hypot(x,y,z)||1
 return [x/len,y/len,z/len]
}
// Use local coordinates on each measured plane. The same triangulation
// works for inclined roof faces, courtyard holes and stepped walls.
export function face(g,rings,tile,color,scale=3.4,vertical=scale){
 let loop=rings[0];if(!loop||loop.length<3)return
 let n=plane(loop),f=Math.hypot(n[0],n[2])
 let u=f<.04?[1,0,0]:[n[2]/f,0,-n[0]/f]
 let v=f<.04?[0,0,-1]:[-n[0]*n[1]/f,f,-n[2]*n[1]/f]
 let p=[],coords=[],holes=[]
 for(let ring of rings){
  if(p.length)holes.push(p.length)
  for(let q of ring){p.push(q);coords.push(dot(q,u),dot(q,v))}
 }
 let tris=p.length===3?[0,1,2]:earcut(coords,holes)
 for(let i of tris)g.v(p[i],coords[i*2]/scale,coords[i*2+1]/vertical,color,tile)
 return n
}
export function ridgeFrame(p){
 let best=-1,u=1,v=0,l,b,L,B
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
  let dx=p[i]-p[j],dz=p[i+1]-p[j+1],len=Math.hypot(dx,dz)
  if(len>best){best=len;u=dx/len;v=dz/len}
 }
 function extents(){
  l=b=Infinity;L=B=-Infinity
  for(let i=0;i<p.length;i+=2){
   let a=p[i]*u+p[i+1]*v,c=-p[i]*v+p[i+1]*u
   l=Math.min(l,a);L=Math.max(L,a);b=Math.min(b,c);B=Math.max(B,c)
  }
 }
 extents()
 if(B-b>L-l){let a=u;u=-v;v=a;extents()}
 let A=(l+L)/2,C=(b+B)/2
 const x=A*u-C*v,z=A*v+C*u
 return {x,z,u,v,len:(L-l)/2,w:(B-b)/2,P:(s,h,t)=>[x+u*s-v*t,h,z+v*s+u*t]}
}
export function material(b){
 const c=b.roof||0x625e56,r=c>>16,g=(c>>8)&255,h=c&255
 const red=r-g>24
 const tile=b.form===0?53:red?54:55
 // Tint relative to the measured material's mid tone, preserving patina.
 let gray=b.form===0?153:red?159:83
 let rf=clamp(Math.round(r*238/gray),90,255)
 let gf=clamp(Math.round(g*230/(red&&b.form!==0?76:gray)),100,255)
 let bf=clamp(Math.round(h*225/(red&&b.form!==0?57:gray)),100,255)
 return {tile,color:(rf<<16)+(gf<<8)+bf,trim:c}
}
function clip(input,dist){
 let out=[]
 for(let k=0,j=input.length-1;k<input.length;j=k++){
  let a=input[j],b=input[k],da=dist(a),db=dist(b)
  if((da<0)!==(db<0)){
   let t=da/(da-db)
   out.push([lerp(a[0],b[0],t),0,lerp(a[2],b[2],t)])
  }
  if(db>=0)out.push(b)
 }
 return out
}
export function projectedRoof(g,b,h,skin,detail){
 let p=b[3],loops=[p,...(b[4]||[])],{tile,color,trim}=material(b)
 let {x,z,u,v,w,len,P}=ridgeFrame(p)
 if(!b.form||b.rise<.25||w<1.6){
  let rings=loops.map(r=>{let a=[];for(let i=0;i<r.length;i+=2)a.push([r[i],h,r[i+1]]);return a})
  face(g,rings,53,color,5.1)
  if(detail&&w>4.6&&b[0]!==7&&b[0]!==10&&b[0]!==5&&b[0]!==8){
   let V=P(-len*.25,h,-w*.23)
   let a=Math.atan2(v,u)
   if(b[0]===6||b[0]===4||b[0]===3){
    g.block(V[0],h-.04,V[2],2.65,.84,1.8,0x9b9891,53,a)
    g.block(V[0],h+.78,V[2],2.74,.11,1.89,0x767779,19,a)
   }else if(b[0]===1)g.block(V[0],h-.08,V[2],.54,1.04,.47,0x9b624c,19,a)
  }
  return
 }
 const dist=p=>-(p[0]-x)*v+(p[2]-z)*u
 const along=p=>(p[0]-x)*u+(p[2]-z)*v
 let planes=[p=>1-dist(p)/w,p=>1+dist(p)/w]
 if(b.form!==1){planes.push(p=>(len-along(p))/w,p=>(len+along(p))/w)}
 function roofY(p){return h+b.rise*Math.max(0,Math.min(...planes.map(f=>f(p))))}
 let order=earcut(p),points=[]
 for(let i=0;i<p.length;i+=2)points.push([p[i],0,p[i+1]])
 for(let j=0;j<order.length;j+=3){
  let tri=[points[order[j]],points[order[j+1]],points[order[j+2]]]
  for(let f of planes){
   let cut=tri
   for(let other of planes)if(f!==other)cut=clip(cut,p=>other(p)-f(p))
   if(cut.length>=3){
    let ring=cut.map(p=>[p[0],h+f(p)*b.rise,p[2]])
    if(plane(ring)[1]<0)ring.reverse()
    face(g,[ring],tile,color,3.8,3.48)
   }
  }
 }
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  let a=points[j],q=points[i],where=[0,1]
  for(let k=0;k<planes.length;k++)for(let m=k+1;m<planes.length;m++){
   let f=planes[k],s=planes[m],r=f(a)-s(a),t=f(q)-s(q)
   if(r*t<0)where.push(r/(r-t))
  }
  where.sort((a,b)=>a-b)
  let prev
  for(let t of where){
   let pt=[lerp(a[0],q[0],t),0,lerp(a[2],q[2],t)];pt[1]=roofY(pt)
   if(prev&&Math.hypot(prev[0]-pt[0],prev[2]-pt[2])>.01){
    if(prev[1]>h+.02||pt[1]>h+.02)face(g,[[[prev[0],h,prev[2]],[pt[0],h,pt[2]],pt,prev]],skin.blank,skin.wall)
    if(detail)g.bar(prev,pt,.078,trim,5)
   }
   prev=pt
  }
 }
 if(detail&&points.length===4){
  const half=b.form===1?len:Math.max(.05,len-w)
  if(half>.1)g.bar(P(-half,h+b.rise,0),P(half,h+b.rise,0),.103,trim,7)
  if(len>3.9){
   let q=P(-len*.32,h+b.rise-.8,-.4)
   g.block(q[0],q[1],q[2],.66,1.65,.52,0xbd856d,56,Math.atan2(v,u))
   g.block(q[0],q[1]+1.62,q[2],.72,.085,.59,0x8e8680,19,Math.atan2(v,u))
  }
 }
}
