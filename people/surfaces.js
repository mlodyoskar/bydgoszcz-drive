import {panels,removed} from "../breakLines.js"
import {propType} from "../fittings.js"
import {clamp,near} from "../util.js"
import {radius as trunk} from "../wood.js"

// Static contacts are only gathered around a falling person. Use the same
// boundary segments and breakable props as the driving collision layer.
const heights={latarnia:7.8,znak:2.55,bariera:1.13,donica:.59,"ławka":.82,"słupek":.93,kosz:1.03,hydrant:.8}
export function surroundings(d,p,dt){
 const r=p.down
 const span=Math.min(11,dt*Math.hypot(p.vx,p.vz))
 const active=r.statics
 if(active&&active.damage===(d.broken?.size||0)&&Math.hypot(active.x-p.x,active.z-p.z)+span<active.extent-1.6)return active
 const {x,z}=p,extent=2.57+span
 const walls=[],cars=[]
 const snapshot=r.statics={x,z,extent,walls,cars,damage:d.broken?.size||0}
 const add=(a,b,c,e,width,low,top,house)=>{
  if(Math.min(a,c)>x+extent+width||Math.max(a,c)<x-extent-width||Math.min(b,e)>z+extent+width||Math.max(b,e)<z-extent-width)return
  if(near(x,z,a,b,c,e).d>(extent+width)**2)return
  const dx=c-a,dz=e-b,len=Math.hypot(dx,dz)
  walls.push({x:a,z:b,len,ax:dx/(len||1),az:dz/(len||1),width,low,top,house})
 }
 const polygon=(pts,house)=>{
  for(let i=0,k=pts.length-2;i<pts.length;k=i,i+=2)add(pts[k],pts[k+1],pts[i],pts[i+1],.015,-Infinity,Infinity,house)
 }
 const c=d.at(x,z)
 for(const house of c.houses||[]){
  const [a,b,u,v]=house.bounds
  if(a>x+extent||b>z+extent||u<x-extent||v<z-extent)continue
  if(house.supports){
   for(const set of house.supports)for(const ring of set)polygon(ring,house)
  }else if(!house.pass||house.pass<=1.85){
   polygon(house[3],house);for(const ring of house[4]||[])polygon(ring,house)
  }
 }
 for(const o of c.solid||[]){
  if(o.broken||o.hidden)continue
  const cx=o.X??o.x,cz=o.Z??o.z
  const point=near(x,z,o.x,o.z,cx,cz)
  if(point.d>(extent+(o.r||.08))**2)continue
  const base=o.y==null?d.ground(point.x,point.z):o.Y==null?o.y:o.y+point.t*(o.Y-o.y)
  const parts=d.broken?.size&&panels(o)
  if(parts){
   for(const panel of parts)if(!removed(d,panel)){
    add(panel.x,panel.z,panel.X,panel.Z,panel.r,base-.17,base+panel.height)
   }
  }else if(!propType(o)||!removed(d,o))add(o.x,o.z,cx,cz,o.r??.08,base-.17,base+(o.height??heights[o.kind]??1.61))
 }
 for(const car of c.cars||[]){
  if(Math.abs(x-car.x)>extent+2.7||Math.abs(z-car.z)>extent+2.7)continue
  const base=car.y??d.ground(car.x,car.z)
  cars.push({x:car.x,z:car.z,ux:car.ux,uz:car.uz,base,long:car.halfLength??2.12,wide:car.halfWidth??.91})
 }
 d.cover(x-extent,z-extent,x+extent,z+extent,cell=>{
  const a=cell.trees
  if(!a)return
  for(let i=0;i<a.length;i+=3){
   if(Math.abs(x-a[i])>extent+.4||Math.abs(z-a[i+1])>extent+.4||cell.felled?.has(i))continue
   const base=d.ground(a[i],a[i+1])
   add(a[i],a[i+1],a[i],a[i+1],trunk(a[i+2]),base-.22,base+a[i+2])
  }
 })
 return snapshot
}

export function constrainScene(set,joints,old,radii,size){
 let touched=false
 // Signed distance preserves the incoming side even when one substep
 // crosses a thin railing. Rounded endpoints also cover tree trunks.
 for(const b of set.walls)for(let i=0;i<joints.length;i++){
  const p=joints[i],a=old[i],radius=radii[i]*size
  if(p.y-radius>b.top||p.y+radius<b.low)continue
  const x=p.x-b.x,z=p.z-b.z,t=x*b.ax+z*b.az
  const u=clamp(t,0,b.len),dx=x-b.ax*u,dz=z-b.az*u,R=b.width+radius
  const l=dx*dx+dz*dz
  if(b.len&&t>0&&t<b.len){
   const side=z*b.ax-x*b.az,prior=(a.z-b.z)*b.ax-(a.x-b.x)*b.az
   if(l>=R*R&&side*prior>=0)continue
   touched=true
   if(a.y>=b.top+radius-.002&&p.y>b.top-.09){p.y=b.top+radius;continue}
   const push=(prior>=0?R:-R)-side
   p.x-=push*b.az;p.z+=push*b.ax
  }else if(l<R*R){
   touched=true
   if(a.y>=b.top+radius-.002){p.y=b.top+radius;continue}
   const k=R/Math.sqrt(l||.000001)-1
   p.x+=k*dx;p.z+=k*dz
  }
 }
 for(const c of set.cars)for(let i=0;i<joints.length;i++){
  const p=joints[i],radius=radii[i]*size
  if(p.y>c.base+1.51+radius||p.y<c.base-.12)continue
  const x=p.x-c.x,z=p.z-c.z,u=x*c.ux+z*c.uz,v=z*c.ux-x*c.uz
  const du=c.long+radius-Math.abs(u),dv=c.wide+radius-Math.abs(v)
  if(du<0||dv<0)continue
  const top=c.base+.86+radius+.61*clamp((c.long-.37-Math.abs(u))/.79,0,1)
  if(p.y>=top)continue
  touched=true
  if(old[i].y>=top-.002){p.y=top;continue}
  const move=(du<dv?u:v)>=0?Math.min(du,dv):-Math.min(du,dv)
  p.x+=move*(du<dv?c.ux:-c.uz)
  p.z+=move*(du<dv?c.uz:c.ux)
 }
 return touched
}
