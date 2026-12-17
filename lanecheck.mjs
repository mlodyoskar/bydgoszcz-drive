import {populate} from "./decoration.mjs"
import {fixture} from "./fixture.mjs"
import {collisions} from "./contact.js"
import {near} from "./util.js"
import assert from "node:assert/strict"

const d=fixture(),probe=collisions(d,null),step=+process.env.STEP||.25
populate(d)
let local=!process.env.FULL,focus=process.env.FOCUS?process.env.FOCUS.split(',').map(Number):null
const all=new Map(),num=new Map(d.roads.map((r,i)=>[r,i]))
let n=0
for(let s of d.segments){
 if(!s.a?.main||s.cl>7||s.track)continue
 if(focus&&!focus.includes(num.get(s.r)))continue
 if(local&&!focus&&(s.x<-2660||s.x>-300||s.z<513||s.z>2548))continue
 let cl=s.cl,a=Math.atan2(s.ux,-s.uz),N=Math.ceil(s.len/step),forward=s.flags&1,R=s.w,L=s.lanes||1
 let lanes=cl>=5||R<4.5?[0]:forward?(L>1?Array.from({length:L},(_,j)=>(j-(L-1)*.5)*R/L):[0]):L>2?Array.from({length:L},(_,j)=>(j-(L-1)*.5)*R/L):[-Math.min(1.771,s.w*.25),Math.min(1.771,s.w*.25)]
 for(let off of lanes)for(let j=0;j<=N;j++){
  const t=j/N,x=s.x+s.ux*s.len*t-off*s.uz,z=s.z+s.uz*s.len*t+off*s.ux
  if(x<=-8996||x>=14196||z<=-9896||z>=8896)continue
  let y=s.y==null?d.ground(x,z):d.deckY(s,x,z),sf=d.surface(x,z,y)
  let hit=probe.hit({x,z,a,y,bridge:s.y!=null?s:sf.bridge,approach:sf.approach})
  n++
  if(!hit||hit.kind==="granica")continue
  let id=num.get(s.r),key=[id,hit.kind,off],res=all.get(key.join('_'))
  if(!res){
    let u=10000,B=-1
    for(let b of d.at(x,z).houses){
     let r=b[3]
     for(let k=0,m=r.length-2;k<r.length;m=k,k+=2){
      let q=near(x,z,r[m],r[m+1],r[k],r[k+1]);if(q.d<u){u=q.d;B=b.index}
     }
    }
    res={id,cl,L,name:s.name,B,x:+x.toFixed(2),z:+z.toFixed(2),w:R,off:+off.toFixed(2),hit:hit.kind,n:0,depth:0,start:s.offset+t*s.len}
    all.set(key.join('_'),res)
  }
  res.stop=s.offset+t*s.len;res.depth=Math.max(res.depth,hit.depth||0);res.n++
 }
}
let issues=[...all.values()].sort((a,b)=>a.cl-b.cl||b.n-a.n)
console.log(n,issues.length)
if(issues.length)console.log(issues.slice(0,20))
if(!focus)assert(n>300000&&issues.length===0)
