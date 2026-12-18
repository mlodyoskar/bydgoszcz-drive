import {panels} from "./breakLines.js"
import {nearbyShrubs} from "./districtGarden.js"
import {shear,identify,propType} from "./fittings.js"
import {radius} from "./wood.js"
/* Contact solver in metres. Car axes: f is forward and r points right.
   Broad phase uses the map tiles. Narrow phase tests the separating axes
   of the car against boundary segments, posts and other cars. */
import { clamp, near, contains } from "./util.js";
export const halfLength=2.225, halfWidth=.949, inertia=1.94;
const H=halfLength,W=halfWidth;
export function frame(p){
 const fx=Math.sin(p.a),fz=-Math.cos(p.a);
 const crawler=p.vehicle===3
 return {x:p.x,z:p.z,fx,fz,rx:-fz,rz:fx,h:crawler?2.36:H,w:crawler?1.196:W}
}
function record(f,nx,nz,depth,dx,dz,kind,other=null){
 return {nx,nz,depth,dx,dz,kind,other};
}
export function post(f,x,z,r,kind="słup"){
 const H=f.h??halfLength,W=f.w??halfWidth
 let dx=x-f.x,dz=z-f.z;
 if(Math.abs(dx)>2.73+r||Math.abs(dz)>2.73+r) return;
 const a=dx*f.fx+dz*f.fz, b=dx*f.rx+dz*f.rz;
 const u=clamp(a,-H,H),v=clamp(b,-W,W);
 const da=u-a, db=v-b, d2=da*da+db*db;
 if(d2>=r*r)return;
 let e=Math.sqrt(d2),ix=da/(e||1),iz=db/(e||1);
 if(e<1e-7){
  if(H-Math.abs(a)<W-Math.abs(b)){ix=-Math.sign(a||1);e=Math.abs(a)-H;}
  else{iz=-Math.sign(b||1);e=Math.abs(b)-W;}
 }
 return record(f,f.fx*ix+f.rx*iz,f.fz*ix+f.rz*iz,r-e,u*f.fx+v*f.rx,u*f.fz+v*f.rz,kind)
}
export function boundary(f,x,z,X,Z,r=0,kind="ściana"){
 x-=f.x;X-=f.x;z-=f.z;Z-=f.z;
 const H=f.h??halfLength,W=f.w??halfWidth,m=2.73+r;
 if((x>m&&X>m)||(x< -m&&X< -m)||(z>m&&Z>m)||(z< -m&&Z< -m))return;
 let dx=X-x,dz=Z-z,l=Math.sqrt(dx*dx+dz*dz);
 if(l<1e-6)return post(f,x+f.x,z+f.z,r||.06,kind);
 const a=x*f.fx+z*f.fz,b=X*f.fx+Z*f.fz,c=x*f.rx+z*f.rz,d=X*f.rx+Z*f.rz;
 const start=H+r-Math.min(a,b),end=H+r+Math.max(a,b);
 if(start<=0||end<=0)return;
 const left=W+r-Math.min(c,d),right=W+r+Math.max(c,d);
 if(left<=0||right<=0)return;
 let nx=-dz/l,nz=dx/l,offset=x*nx+z*nz;
 let projF=nx*f.fx+nz*f.fz, projR=nx*f.rx+nz*f.rz;
 let depth=r+H*Math.abs(projF)+W*Math.abs(projR)-Math.abs(offset);
 if(depth<=0)return;
 if(offset>0){nx=-nx;nz=-nz;projF=-projF;projR=-projR}
 let t=clamp(-(x*dx+z*dz)/(l*l),0,1);
 let u=clamp(a+(b-a)*t,-H,H),v=clamp(c+(d-c)*t,-W,W);
 if(Math.min(start,end)<Math.min(depth,left,right)-.0001){
  let s=start<end?-1:1;
  nx=f.fx*s;nz=f.fz*s;depth=Math.min(start,end);u=-H*s;
  v=clamp((a-b)*s>0?c:d,-W,W)
 }else if(Math.min(left,right)<depth-.0001){
  let s=left<right?-1:1;
  nx=f.rx*s;nz=f.rz*s;depth=Math.min(left,right);v=-W*s;
  u=clamp((c-d)*s>0?a:b,-H,H)
 }else{
  // Preserve a centred hit on a perpendicular face. A glancing impact
  // shifts the point of application to the forward or rear corner.
  u+=( -Math.sign(projF)*H-u)*Math.min(1,Math.abs(projF)*5.5);
  v+=( -Math.sign(projR)*W-v)*Math.min(1,Math.abs(projR)*4);
 }
 return record(f,nx,nz,depth,u*f.fx+v*f.rx,u*f.fz+v*f.rz,kind)
}
export function box(f,o,other=null){
 const H=f.h??halfLength,W=f.w??halfWidth
 let x=o.x-f.x,z=o.z-f.z;if(x*x+z*z>((o.halfLength??2.108)+3.42)**2)return;
 const h=o.halfLength??2.108,w=o.halfWidth??.91;
 let ux=o.ux,uz=o.uz,depth=Infinity,nx,nz;
 function axis(a,b){
  const u=x*a+z*b;
  const delta=H*Math.abs(f.fx*a+f.fz*b)+W*Math.abs(f.rx*a+f.rz*b)+h*Math.abs(ux*a+uz*b)+w*Math.abs(ux*b-uz*a)-Math.abs(u)
  if(delta<=0)return false;
  if(delta<depth){depth=delta;let s=u<0?1:-1;nx=a*s;nz=b*s}
  return true
 }
 if(!axis(f.fx,f.fz)||!axis(f.rx,f.rz)||!axis(ux,uz)||!axis(-uz,ux))return;
 let u=clamp((x*f.fx+z*f.fz)*.5,-H,H),v=clamp((x*f.rx+z*f.rz)*.5,-W,W);
 let pf=nx*f.fx+nz*f.fz,pr=nx*f.rx+nz*f.rz
 if(Math.abs(pf)>.1)u=-H*Math.sign(pf);
 if(Math.abs(pr)>.1)v=-W*Math.sign(pr);
 return record(f,nx,nz,depth,u*f.fx+v*f.rx,u*f.fz+v*f.rz,o.kind||"auto",other)
}
function polygon(f,pts,kind,best,from=0,to=pts.length){
 for(let i=from,j=to-2;i<to;j=i,i+=2){
  let h=boundary(f,pts[j],pts[j+1],pts[i],pts[i+1],pts[j]==pts[i]&&pts[j+1]==pts[i+1]?0:.012,kind)
  if(h&&(!best||h.depth>best.depth))best=h
 }
 return best
}
export function collisions(d,flow,fracture){
 let posts=[],walls=[],parked=[],buildings=[],water=[],anchorX=Infinity,anchorZ=Infinity;
 let gardenRevision
 function invalidate(){anchorX=Infinity}
 function gather(x,z){
  posts.length=walls.length=parked.length=buildings.length=water.length=0;
  let c=d.at(x,z);anchorX=x;anchorZ=z;gardenRevision=d.gardenRevision
  for(let b of c.houses){
   let [l,t,r,q]=b.bounds;
   if(x+5>=l&&x-5<=r&&z+5>=t&&z-5<=q)buildings.push(b)
  }
  for(let ob of c.cars)if(Math.abs(ob.x-x)<7&&Math.abs(ob.z-z)<7)parked.push(ob)
  for(let a of c.water){
   let [l,t,r,q]=a.bounds;
   if(x+5>=l&&x-5<=r&&z+5>=t&&z-5<=q)water.push(a)
  }
  d.cover(x-5.4,z-5.4,x+5.4,z+5.4,cell=>{
   if(cell.planting)nearbyShrubs(cell.planting,x,z,posts)
   if(cell.shrubs)for(const o of cell.shrubs){
     if(!o.broken&&Math.abs(o.x-x)<5.4&&Math.abs(o.z-z)<5.4)posts.push(o)
   }
   let a=cell.trees
   for(let i=0;i<a.length;i+=3)if(Math.abs(a[i]-x)<5&&Math.abs(a[i+1]-z)<5&&!cell.felled?.has(i)){
     posts.push({x:a[i],z:a[i+1],r:radius(a[i+2]),kind:"drzewo",height:a[i+2],treeIndex:i,cell})
   }
  });
  for(let o of c.solid||[]){
   const r=4+(o.r||0)
   if(o.X!=null){
    if(x<Math.min(o.x,o.X)-r||x>Math.max(o.x,o.X)+r||z<Math.min(o.z,o.Z)-r||z>Math.max(o.z,o.Z)+r)continue
    if(o.broken||o.hidden)continue
    const parts=panels(o)
    if(parts)for(const q of parts){
      if(x>=Math.min(q.x,q.X)-r&&x<=Math.max(q.x,q.X)+r&&z>=Math.min(q.z,q.Z)-r&&z<=Math.max(q.z,q.Z)+r)walls.push(q)
    }
    else walls.push(o)
   }else if(Math.abs(o.x-x)<r&&Math.abs(o.z-z)<r)posts.push(o)
  }
 }
 function hit(p,ignore,moving=false){
  let {x,z,y}=p;
  if(gardenRevision!==d.gardenRevision||Math.abs(x-anchorX)>1.15||Math.abs(z-anchorZ)>1.15)gather(x,z);
  let f=frame(p),best;
  function take(h){if(h&&(!best||h.depth>best.depth))best=h}
  for(let b of buildings){
   if(b.pass&&!b.supports&&b.pass>1.8)continue;
   let [l,t,r,q]=b.bounds;
   if(x+2.75<l||x-2.75>r||z+2.75<t||z-2.75>q)continue;
   if(b.supports){
    for(let poly of b.supports)for(let loop of poly)best=polygon(f,loop,'ściana przejazdu',best)
    continue
   }
   best=polygon(f,b[3],"budynek",best)
   if(b[4])for(let ring of b[4])best=polygon(f,ring,"budynek",best)
  }
  function fixture(h,o){
   if(!h||o.broken||o.hidden)return
   if(propType(o)){
      if(ignore===true||ignore?.has(o)||d.broken?.has(identify(o)))return
      h.fixture=o
   }
   take(h)
  }
  for(let o of posts){
   // A grass verge or low ground cover does not invalidate a parking
   // position. It still folds under a moving bumper when driving there.
   if(!moving&&o.fragile==="bush"&&o.height<.68)continue
   if(p.air&&y>(o.y??d.ground(o.x,o.z))+(o.height??(o.kind==="latarnia"?8.7:2.16)))continue
   if(p.bridge&&o.y==null&&o.kind!=="drzewo"&&Math.abs(d.ground(x,z)-y)>2.38)continue
   if(p.air||o.y==null||Math.abs(y-o.y)<2.9)fixture(post(f,o.x,o.z,o.r,o.kind),o)
  }
  for(let o of walls){
   if(p.air&&y>(o.y??d.ground(x,z))+(o.height??1.8))continue
   if(p.bridge&&o.y==null&&Math.abs(d.ground(x,z)-y)>2.38)continue
   if(o.y==null&&o.flags!=null&&d.bore?.(x,z))continue
   if(o.y!=null){
    let h=o.Y==null?o.y:o.y+near(x,z,o.x,o.z,o.X,o.Z).t*(o.Y-o.y);
    if(Math.abs(y-h)>2.4)continue;
   }
   fixture(boundary(f,o.x,o.z,o.X,o.Z,o.r,o.kind),o)
  }
  for(let o of parked)if((!p.air||y<(o.y??d.ground(x,z))+1.68)&&(o.y==null||Math.abs(y-o.y)<2.5))take(box(f,o));
  for(let o of flow?.fleet||[])if(o.group.visible&&Math.abs(o.y-y)<1.9)take(box(f,o,o));
  for(let o of flow?.transit?.bodies||[])if(o.group.visible&&Math.abs(o.y-y)<2.57)take(box(f,o,o));
  if(water.length&&!p.bridge){
   for(let item of water){
    let a=item[1], start=0;
    for(let n of item[3]){
     for(let i=start,j=n*2-2;i<n*2;j=i,i+=2){
      if((a[i]===a[j]&&a[i]%320===0)||(a[i+1]===a[j+1]&&a[i+1]%320===0))continue;
      let h=boundary(f,a[i],a[i+1],a[j],a[j+1],.12,"nabrzeże")
      if(h&&!d.onCrossing?.(x+h.dx,z+h.dz,y))take(h)
     }
     start=n*2;
    }
   }
  }
  if(x<-8996)take(boundary(f,-8999,z-10,-8999,z+10,0,"granica"))
  if(x>14196)take(boundary(f,14199,z-10,14199,z+10,0,"granica"))
  if(z<-9896)take(boundary(f,x-10,-9899,x+10,-9899,0,"granica"))
  if(z>8896)take(boundary(f,x-10,8899,x+10,8899,0,"granica"))
  return best
 }
 function solve(p){
  let peak,broken=0,ignored
  for(let it=0;it<4;it++){
   let h=hit(p,broken>=32||ignored,true);if(!h)break
   // An unloaded stem, a tangential brush and a very dense patch must
   // never fall through into the rigid solver or mask a real wall.
   if(h.fixture){
      if(shear(d,p,h,fracture))broken++
      else (ignored??=new Set()).add(h.fixture)
      it--;continue
   }
   let {nx,nz,depth,dx,dz,other}=h;
   const shift=depth+.001;
   p.x+=nx*shift;p.z+=nz*shift;
   let rx=other?p.x+dx-other.x:0,rz=other?p.z+dz-other.z:0;
   let m=other?.inverseMass||0;
   let vx=p.vx-p.omega*dz-(other?.vx||0)+(other?.spin||0)*rz;
   let vz=p.vz+p.omega*dx-(other?.vz||0)-(other?.spin||0)*rx;
   let vn=vx*nx+vz*nz;
   if(vn>=0)continue;
   let lever=dx*nz-dz*nx,lever2=rx*nz-rz*nx;
   let e=vn< -3?(h.kind==="auto"?.19:.24):.015;
   let j=-(1+e)*vn/(1+m+lever*lever/inertia+lever2*lever2*m/2.2);
   let tangent=clamp((vz*nx-vx*nz)*-.17,-.27*j,.27*j);
   let jx=nx*j-nz*tangent,jz=nz*j+nx*tangent;
   p.vx+=jx;p.vz+=jz;
   p.omega=clamp(p.omega+(dx*jz-dz*jx)/inertia,-4.75,4.75);
   if(other)flow.push(other,-jx*m,-jz*m,(rz*jx-rx*jz)*m/2.2);
   if(!peak||peak.speed< -vn)peak={...h,speed:-vn,x:p.x+dx,z:p.z+dz,impulse:j}
  }
  return peak
 }
 return {solve,hit,invalidate}
}
