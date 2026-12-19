import {hull,reach} from "./hulls.js"

// The same swept boxes are used for prediction in the browser and the
// authoritative check in the room. No render objects or map data required.
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const shift=(a,b,n)=>[a[0]+b[0]*n,a[1]+b[1]*n,a[2]+b[2]*n]
const scale=(a,w)=>[w*a[0],w*a[1],w*a[2]]
const pos=p=>[p.x,p.y,p.z]
export const parked=p=>p.paused||p.flying&&p.flight?.crashed
export const velocity=p=>parked(p)?[0,0,0]:[p.vx,p.vy||0,p.vz]
const cap=(x,n)=>Math.max(-n,Math.min(n,x))
const sum=(a,b)=>shift(a,b,1)
function basis(p,flat){
 const s=Math.sin(p.a),c=Math.cos(p.a)
 if(flat)return [[c,0,s],[0,1,0],[-s,0,c]]
 const h=Math.sin(p.pitch),v=Math.cos(p.pitch)
 const b=p.flying?-p.bank:p.bank,g=Math.sin(b),k=Math.cos(b)
 return [[c*k-s*h*g,v*g,s*k+c*h*g],[-c*g-s*h*k,v*k,-s*g+c*h*k],[-s*v,-h,c*v]]
}
function normalAxes(a,b,flat){
 if(flat)return [a[0],a[2],b[0],b[2],a[1]]
 const all=[...a,...b]
 for(const u of a)for(const v of b){
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
  const l=dot(n,n)
  if(l>1e-8)all.push(scale(n,1/Math.sqrt(l)))
 }
 return all
}
function parts(p,axes,tests,previous=axes){
 const boxes=[]
 for(const item of p.boxes??hull(p)){
  function offset(frame){
   return shift(shift(scale(frame[0],item[0]),frame[1],item[1]),frame[2],item[2])
  }
  const end=offset(axes),near=previous===axes?end:offset(previous)
  const radii=tests.map(n=>Math.abs(dot(n,axes[0]))*item[3]+Math.abs(dot(n,axes[1]))*item[4]+Math.abs(dot(n,axes[2]))*item[5])
  boxes.push({item,end,near,radii,axes,r:Math.sqrt(item[3]**2+item[4]**2+item[5]**2)})
 }
 return boxes
}
// When the vehicles already touch, take the axis requiring the smallest
// translation. This also handles cars pushing one another at walking speed.
function times(a,b,tests,offset,path,flat){
 let begin=-Infinity,end=1,depth=Infinity,entry,inside
 for(let i=0;i<tests.length;i++){
  const n=tests[i],s=dot(n,offset),v=dot(n,path),r=a.radii[i]+b.radii[i]
  const gap=r-Math.abs(s)
  if(gap<0&&s*v>=0)return
  if(gap<depth&&(!flat||i!==4)){
   depth=gap
   inside=s>0? n : s<0?scale(n,-1):v>0?scale(n,-1):n
  }
  if(Math.abs(v)<1e-9){if(gap<0)return;continue}
  const dt=-s/v,span=r/Math.abs(v),first=dt-span
  if(first>begin){begin=first;entry=v>0?scale(n,-1):n}
  end=Math.min(end,dt+span)
  if(begin>end||end<0)return
 }
 if(begin>1||end<0)return
 if(begin>0)return {n:entry,t:begin,depth:0}
 return {n:inside,t:0,depth:Math.max(0,depth)}
}
function project(box,center,target){
 const delta=minus(target,center)
 let q=center
 for(let i=0;i<3;i++)q=shift(q,box.axes[i],cap(dot(delta,box.axes[i]),box.item[i+3]))
 return q
}
export function sweep(prev,a,b,checkOnly=false){
 if(!prev||prev.kind!==a.kind||prev.epoch!==a.epoch||(!checkOnly&&(parked(a)||parked(prev))))return
 const elapsed=((a.stamp-prev.stamp)|0)*.001,age=((a.stamp-b.stamp)|0)*.001
 if(!checkOnly&&(age<0||age>15||elapsed<0))return
 const va=velocity(a),vb=velocity(b),speedA=Math.sqrt(dot(va,va)),speedB=Math.sqrt(dot(vb,vb))
 if(!checkOnly&&age>.37&&speedB>1.3)return
 const origin=pos(prev),A=pos(a),da=minus(A,origin),len=Math.sqrt(dot(da,da))
 const rate=Math.max(speedA,Math.abs(prev.v),1)
 // Long gaps also occur on a completely stationary sender. Its first
 // small displacement must still be checked instead of losing a bump.
 if(!checkOnly&&(len>rate*Math.min(.42,Math.max(elapsed,.082))*1.78+2.6||len>148))return
 const dt=checkOnly?0:elapsed>.36||elapsed<.001?Math.min(.2,len/rate):elapsed
 const B=shift(pos(b),vb,checkOnly?0:Math.min(age,.216))
 const originB=shift(B,vb,-dt),rel=minus(origin,originB),path=shift(da,vb,-dt)
 const delta=minus(A,B),distance=(a.reach??reach[a.kind])+(b.reach??reach[b.kind])
 // Closest point of the relative segment provides a cheap broad phase.
 const l=dot(path,path),f=l?Math.max(0,Math.min(1,-dot(rel,path)/l)):1
 const gap=f===1?delta:shift(rel,path,f)
 if(dot(gap,gap)>distance*distance)return
 const flat=a.kind<=3&&b.kind<=3&&!a.air&&!b.air
 const axesA=basis(a,flat),axesB=basis(b,flat),tests=normalAxes(axesA,axesB,flat)
 const shapesA=parts(a,axesA,tests,checkOnly?axesA:basis(prev,flat)),shapesB=parts(b,axesB,tests)
 const relative=minus(va,vb)
 let best=null,depth=-Infinity
 for(const x of shapesA)for(const y of shapesB){
  const off=minus(sum(rel,x.near),y.near),ds=sum(path,minus(x.end,x.near)),r=x.r+y.r
  if(Math.abs(off[0])>r+Math.abs(ds[0])||Math.abs(off[1])>r+Math.abs(ds[1])||Math.abs(off[2])>r+Math.abs(ds[2]))continue
  const hit=times(x,y,tests,off,ds,flat)
  if(!hit)continue
  if(checkOnly)return true
  const n=hit.n,speed=-dot(relative,n)
  if(!n||speed<.025||flat&&Math.abs(n[1])>.8)continue
  if(best&&(hit.t>best.t+1e-7||Math.abs(hit.t-best.t)<1e-7&&(hit.depth<depth||hit.depth===depth&&speed<=best.speed)))continue
  const t=hit.t,pa=shift(origin,da,t),pb=shift(originB,vb,dt*t)
  const centerA=sum(pa,shift(x.near,minus(x.end,x.near),t))
  const centerB=sum(pb,y.end)
  const point=scale(sum(project(x,centerA,centerB),project(y,centerB,centerA)),.5)
  best={...hit,pa,pb,point,va,vb,speed,lag:dt*(1-t),partA:x.item[6],partB:y.item[6]}
  depth=hit.depth
 }
 return best
}
export const overlap=(a,b)=>!!sweep(a,a,b,true)
