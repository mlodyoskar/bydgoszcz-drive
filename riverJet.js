import {waterAt} from "./riverFlow.js"
import {lemara} from "./foot/moorings.js"
import {clamp} from "./util.js"

// A navigable water polygon can continue under a deck. Only gas from
// BELOW a bridge can reach that surface. A low flight above a barge,
// towpath, lock crossing or roof cannot drive a wake through the obstacle.
function obstructed(d,x,z,water,nozzle){
 if(lemara(x,z)?.depth>=0||d.blocking?.(x,z))return true
 for(const s of d.at(x,z).r||[]){
   if(s.y==null&&!s.culvert||s.cl===9&&!s.tram)continue
   const dx=x-s.x,dz=z-s.z,along=dx*s.ux+dz*s.uz
   if(along<-.1||along>s.len+.1)continue
   if(Math.abs(dx*s.uz-dz*s.ux)>(s.radius??s.w*.5)+.095)continue
   if(s.culvert)return true
   const h=d.deckY(s,x,z)
   if(h>water+.05&&h<nozzle+.12)return true
 }
 return false
}

// Project each animated bell separately, including the plume's curvature
// from airspeed. Keep a fallback when a remote model has not streamed in.
function project(d,p,i,target,out){
 const side=i*2-1,tip=p.nozzles?.[i],o=tip?.origin,v=tip?.direction
 let x,y,z,u,w
 if(o&&v){
   if(!(v.y<-.12))return
   x=o.x;y=o.y;z=o.z;u=-v.x/v.y;w=-v.z/v.y
 }else{
   const a=p.a||0,s=Math.sin(a),c=Math.cos(a)
   const bank=(p.bank||0)*.62,pitch=(p.pitch||0)*1.24
   x=p.x+side*.298*c-.297*s;y=p.y+.87;z=p.z+side*.298*s+.297*c
   u=c*(side*.061-bank)-s*pitch;w=s*(side*.061-bank)+c*pitch
 }
 u-=.008*(p.vx||0);w-=.008*(p.vz||0)
 const h=clamp(y-target,0,11)
 let X=x+u*h,Z=z+w*h
 let q=waterAt(d,X,Z)
 if(!q)return
 if(Math.abs(target-q.y)>.055){
   const reach=clamp(y-q.y,0,11)
   X=x+u*reach;Z=z+w*reach
   q=waterAt(d,X,Z)
   if(!q)return
 }
 const height=p.y-q.y
 if(height< -1.72||height>9.6||obstructed(d,X,Z,q.y,y))return
 const gas=clamp(p.thrust??.48,0,1)+.26*clamp(p.boost||0,0,1)
 const tilt=1/(1+u*u+w*w)
 const fade=clamp((9.6-height)*.25,0,1)
 const pressure=gas*fade*fade*tilt/(1+.115*height*height)
 if(pressure<.008)return
 out.x=X;out.z=Z;out.y=q.y
 out.submerged=y<q.y
 out.radius=.407+(out.submerged?.16*(q.y-y):.203*(y-q.y))
 out.force=pressure
 out.dx=u;out.dz=w
 return q
}

export function jetContact(d,p,out={jets:[{},{}]}){
 if(p.agl>=10||!(p.thrust??.48)||!d.at(p.x,p.z).water.length)return
 const target=p.agl!=null?p.y-p.agl:waterAt(d,p.x,p.z)?.y??p.y
 const [a,b]=out.jets
 const left=project(d,p,0,target,a),right=project(d,p,1,target,b)
 if(!left&&!right)return
 a.active=!!left;b.active=!!right
 out.pilot=p;out.id=p.id;out.water=left||right
 out.submerged=(!left||a.submerged)&&(!right||b.submerged)
 out.x=left&&right?(a.x+b.x)*.5:(left?a.x:b.x)
 out.z=left&&right?(a.z+b.z)*.5:(left?a.z:b.z)
 return out
}

// The radial pressure maximum pushes air and spray out to a broken rim.
// A fast pass is swept between successive contacts so it cannot produce
// isolated dots even when the frame covers more than one nozzle width.
export function downwash(field,drops,state,hit,t,dt,launch){
 const p=hit.pilot
 if(launch)state.lift=t
 const kick=Math.max(0,1-(t-(state.lift??-1))/.32)
 const travel=clamp(Math.hypot(p.vx||0,p.vz||0)/28,0,1)
 const width=dt*34
 for(let i=0;i<2;i++){
   const j=hit.jets[i],key=i?"jetR":"jetL"
   if(!j.active){state[key]=null;continue}
   const r=j.radius*(1-.28*travel),angle=t*13.4+i*3.23
   const x=j.x+r*.083*Math.sin(angle),z=j.z+r*.071*Math.sin(angle*1.29)
   const last=state[key]??={x,z,drops:0}
   const dx=x-last.x,dz=z-last.z
   const run=Math.hypot(dx,dz)
   const n=run>4.5?1:clamp(Math.ceil(run/(r*.46)),1,9)
   const force=j.force*(1+.179*Math.sin(angle*1.83)+.126*Math.cos(angle*2.59))
   const power=force*(width+(launch?.74:0))*(1+1.86*travel)/n
   for(let h=1;h<=n;h++){
     const a=h/n-1,X=x+dx*a,Z=z+dz*a
     if(j.submerged){
       field.stamp(X,Z,r*1.25,-power*.008,power*.187,true)
       continue
     }
     field.stamp(X,Z,r,-power*(.011+.012*kick),power*(.034+.122*kick+.078*travel),true)
     field.stamp(X,Z,r*1.39,power*.0021,power*.012)
     if(travel>.25)field.stamp(X,Z,r*.564,-power*.006,power*.154*travel*travel)
   }
   last.x=x;last.z=z
   if(j.submerged)continue
   // Two fast lobes intermittently break through the rim. They leave
   // little interfering wavefronts instead of two fixed round decals.
   if(travel<.58){
     for(let k=0;k<2;k++){
       const a=k?angle*.69:angle*-.83+2.53
       const u=(.834+.26*Math.cos(a*2.35))*r
       const f=force*width*(1-.95*travel)
       field.stamp(x+u*Math.cos(a),z+u*Math.sin(a),r*.55,f*.017,f*.111)
     }
   }
   const intensity=clamp((j.force-.084)*(1.58+.962*travel),0,1)
   last.drops+=dt*intensity*(312+242*kick)+(launch?58:0)
   if(last.drops>=1){
     const count=Math.floor(last.drops)
     last.drops-=count
     drops.jet(x,j.y,z,j.dx,j.dz,r,intensity,kick,count)
   }
 }
}
