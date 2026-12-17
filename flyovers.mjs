import { mkdirSync as reportsFolder } from "node:fs"
reportsFolder("./reports",{recursive:true})
import {fixture} from "./fixture.mjs"
import {near} from "./util.js"
import fs from 'node:fs'
const d=fixture(),index=new Map(d.roads.map((r,i)=>[r,i]))
let grouped=new Map(),values=[],steep=[],drift=[],under=[]
for(let s of d.segments){
 if(s.cl>7)continue
 for(let k=0;k<=1;k++){
  const n=k?s.b:s.a,c=grouped.get(n)||[]
  c.push([index.get(s.r),k?s.Y:s.y,s.cl])
  grouped.set(n,c)
 }
 let worst=0,wx,wz
 for(let j=0;j<s.len;j+=1.3){
  let x=s.x+s.ux*j,z=s.z+s.uz*j
  const y=d.deckY(s,x,z),t=Math.min(s.len-j,1.3),b=d.deckY(s,x+s.ux*t,z+s.uz*t),a=Math.abs(b-y)/t
  if(a>worst){worst=a;wx=x;wz=z}
 }
 if(worst>.145&&s.cl<6&&Number.isFinite(worst))steep.push([index.get(s.r),+worst.toFixed(3),s.cl,s.name,Math.round(wx),Math.round(wz)])
}
for(let [n,e] of grouped){
 if(e.every(q=>q[1]==null)||!e.some(q=>q[0]>50567||q[2]<6))continue
 let a=e.find(v=>v[1]!=null)[1],b=e.find(v=>v[1]==null),g=d.ground(n.x,n.z)
 if(b)values.push([+Math.abs(a-g).toFixed(2),n.x,n.z,+a.toFixed(2),+g.toFixed(2),e.find(v=>v[1]!=null)[0],b[0]])
 for(let v of e)if(v[1]!=null&&Math.abs(a-v[1])>.13)drift.push([n.x,n.z,a,...v])
}
steep.sort((a,b)=>b[1]-a[1]);values.sort((a,b)=>b[0]-a[0])
console.log('links',values.length,'bad',values.filter(v=>v[0]>.24).length,'diffs',drift.length,'steep',steep.length)
console.log(values.slice(0,9),drift.slice(0,2),steep.slice(0,8))
fs.writeFileSync('./reports/crossing.json',JSON.stringify({values,drift,steep}))
