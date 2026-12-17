import {fixture} from "./fixture.mjs"
import {contains} from "./util.js"
const d=fixture(), hist={}, exemplars={}, tot={}
for(let s of d.segments){
 if(s.cl>7||!s.a.main||s.y!=null||!d.at(s.x,s.z).water.length&&!d.at(s.X,s.Z).water.length)continue
 let t=0
 for(let k=0;k<s.len;k+=1.3){
  let x=s.x+s.ux*k,z=s.z+s.uz*k
  let water=d.at(x,z).water.find(a=>{let parity=false,l=0;for(let n of a[3]){if(contains(x,z,a[1].slice(l*2,n*2)))parity=!parity;l=n}return parity})
  if(!water)continue
  t+=1.3
 }
 if(t>0){const k=s.cl;tot[k]=(tot[k]||0)+t;hist[k]=(hist[k]||0)+1;(exemplars[k]??=[]).push([s.name,Math.round(t),s.x,s.z,s.flags])}
}
console.log(hist,tot);for(let k in exemplars)console.log(k,exemplars[k].sort((a,b)=>b[1]-a[1]).slice(0,4))
