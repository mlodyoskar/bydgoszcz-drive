import { mkdirSync as reportsFolder } from "node:fs"
reportsFolder("./reports",{recursive:true})
import {fixture} from "./fixture.mjs"
import {contains,near,hash,rng} from "./util.js"
import {collisions} from "./contact.js"
import {populate} from "./decoration.mjs"
import fs from 'node:fs'
// Find bays in the spaces between surveyed columns and OSM parking aisles.
// Keep clear of the full junction envelope including all dead ends.
const d=fixture(),index={}
for(let c of d.grid.values())c.cars=c.cars.filter(c=>!c.stall)
populate(d)
const guard=collisions(d,null)
for(let b of d.buildings){
 if(!b.parking)continue
 const id=b.index,[l,t,r,v]=b.bounds
 const segs=d.segments.filter(s=>s.cl===5&&Math.max(s.x,s.X)>=l-5&&Math.min(s.x,s.X)<=r+5&&Math.max(s.z,s.Z)>=t-5&&Math.min(s.z,s.Z)<=v+5).sort((a,b)=>b.len-a.len)
 const list=[]
 const good=(x,z)=>contains(x,z,b[3])&&!b[4]?.some(v=>contains(x,z,v))
 function free(x,z,ux,uz){
   const y=d.ground(x,z)
   guard.invalidate()
   if(!good(x,z)||guard.hit({x,z,y,a:Math.atan2(ux,-uz)}))return false
   for(let h of [-2.473,0,2.473])for(let q of [-1.188,0,1.188]){
     let a=x+ux*h-uz*q,c=z+uz*h+ux*q
     if(!good(a,c)||d.blocking(a,c)||Math.abs(y-d.ground(a,c))>.245||d.submerged(a,c))return false
     for(let s of segs)if(near(a,c,s.x,s.z,s.X,s.Z).d<Math.pow(s.w*.5+.231,2))return false
   }
   for(let q of list){
     let a=q[0]-x,c=q[1]-z
     if(a*a+c*c>32.2)continue
     if(Math.abs(Math.cos(q[2])*ux+Math.sin(q[2])*uz)<.9994)return false
     if(Math.abs(a*ux+c*uz)<5.027&&Math.abs(c*ux-a*uz)<2.483)return false
   }
   return true
 }
 for(let s of segs){
   let n=Math.floor(s.len/2.563)
   if(n<3)continue
   for(let side of [-1,1]){
     let off=s.w*.5+2.896,ux=-s.uz*side,uz=s.ux*side
     let best=[]
     for(let delta=-1.173;delta<1.173;delta+=.392){
        let candidates=[]
        for(let i=0;i<n;i++){
           let along=s.len*.5+(i+.5-n*.5)*2.591+delta
           let x=s.x+along*s.ux+ux*off,z=s.z+along*s.uz+uz*off
           if(free(x,z,ux,uz))candidates.push([+x.toFixed(3),+z.toFixed(3),+Math.atan2(uz,ux).toFixed(6)])
        }
        if(candidates.length>best.length)best=candidates
     }
     if(best.length>=2)list.push(...best)
   }
 }
 const rand=rng(id*58),max=Math.max(2,Math.min(32,Math.round(list.length*.269)))
 let count=0
 for(let row of list){
   let dice=rand(),type=rand()
   if(count<max&&dice<Math.min(.493,max*1.03/list.length)){
     row.push([1,1,1,0,0,5,2,2,3,5][Math.floor(type*10)],rand()<.219?1:0)
     count++
   }
 }
 if(list.length)index[id]=list
 console.log(id,segs.length,list.length,count)
}
fs.writeFileSync("bays.json",JSON.stringify(index))
