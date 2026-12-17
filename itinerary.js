import {busway} from "./busway.js"
import {clamp,lerp,near} from "./util.js"
// A way ID in the timetable references the exact segment collection that
// carries the tyre surface, bridges and rails. Negative IDs reverse travel.
export function itineraries(d){
 const relevant=new Map()
 for(let route of d.lines)for(let k of route[3])relevant.set(d.roads[Math.abs(k)-1],[])
 for(let s of d.segments)relevant.get(s.r)?.push(s)
 const table=d.lines.map((service,id)=>{
   const [number,name,rail,ways,stations]=service
   const legs=[]
   let length=0,gap=0
   function add(s,dir){
     const x=dir>0?s.x:s.X,z=dir>0?s.z:s.Z,ux=dir*s.ux,uz=dir*s.uz
     const lanes=s.lanes||1
     const track=rail?0:s.flags&1?(lanes>1?Math.max(.49,s.w/2-.5*s.w/lanes):0):Math.min(1.771,s.w*.25)
     if(legs.length){
       let last=legs[legs.length-1]
       gap=Math.max(gap,Math.hypot(last.X-x,last.Z-z))
     }
     let leg={s,x,z,ux,uz,X:dir>0?s.X:s.x,Z:dir>0?s.Z:s.z,a:length,b:length+s.len,track}
     legs.push(leg)
     length+=s.len
   }
   for(let k of ways){
     let route=relevant.get(d.roads[Math.abs(k)-1])
     if(k<0)for(let i=route.length-1;i>=0;i--)add(route[i],-1)
     else for(let r of route)add(r,1)
   }
   let stops=stations.map(a=>a*.1)
   function find(t){
     let lo=0,hi=legs.length-1
     while(lo<hi){
       let mid=(lo+hi)>>1
       if(legs[mid].b<t)lo=mid+1
       else hi=mid
     }
     return legs[lo]
   }
   function sample(t){
     let s=find(t),f=t-s.a
     let x=s.x+f*s.ux-s.uz*s.track,z=s.z+f*s.uz+s.ux*s.track
     return {x,z,leg:s}
   }
   const lane=rail?null:busway(legs,length,sample,find)
   function at(t){
     if(rail){
       const {x,z,leg}=sample(t),s=leg.s
       return {x,z,y:d.tramY(s,x,z)+.053,s}
     }
     const {x,z,s}=lane(t)
     return {x,z,y:s.y!=null?d.deckY(s,x,z):d.ground(x,z),s}
   }
   function position(t,base=4.4){
     const A=at(t+base/2),B=at(t-base/2)
     const x=(A.x+B.x)*.5,z=(A.z+B.z)*.5,y=(A.y+B.y)*.5
     const dx=A.x-B.x,dz=A.z-B.z,h=Math.hypot(dx,dz)||.001
     return {x,z,y,ux:dx/h,uz:dz/h,slope:(A.y-B.y)/h,s:A.s}
   }
   function closest(x,z){
     let best=Infinity,amt=0
     for(let seg of legs){
       const p=near(x,z,seg.x,seg.z,seg.X,seg.Z)
       if(p.d<best){best=p.d;amt=seg.a+p.t*seg.s.len}
     }
     return {t:amt,d:Math.sqrt(best)}
   }
   function stopAfter(t){
      let j=0
      while(j<stops.length&&stops[j]<t)j++
      return j
   }
   return {id,number,name,rail:!!rail,tile:service.tile,stops,legs,length,gap,at,position,sample,find,closest,stopAfter}
 })
 return table
}
