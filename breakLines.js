import {clamp} from "./util.js"
import {identify} from "./fittings.js"

// Keep one survey record per stretch of fence in the map index. Rendering,
// driving, airframes and rotor sweeps use exactly the same post centres.
// Only stretches near a vehicle need their own narrow-phase colliders.
const cache=new WeakMap()
export const byParish=o=>(o.flags&15)===1&&o.x>=2354&&o.x<2407&&o.z>-6137&&o.z< -6076
export function lineType(o){
 if(o.kind==="żywopłot")return "hedge"
 if(o.kind!=="ogrodzenie"||o.flags==null)return
 const style=o.flags&15
 if(style!==7&&style!==8&&style!==5&&style!==6)return "fence"
}
export function lineSpans(o,draw){
 const length=Math.hypot(o.X-o.x,o.Z-o.z),hedge=o.kind==="żywopłot"
 const pitch=hedge?1.54:byParish(o)?2.66:o.flags&16?2.911:3.85
 function split(from,to,door){
  const len=to-from
  if(len<.112)return
  const n=door?1:Math.max(1,Math.round(len/pitch))
  for(let i=0;i<n;i++)draw(from+len*i/n,from+len*(i+1)/n,door,i,n)
 }
 if(!o.gate)return split(0,length,false)
 const mid=(o.gate-1)/254*length,a=Math.max(0,mid-2),b=Math.min(length,mid+2)
 split(0,a,false);split(a,b,true);split(b,length,false)
}
export function section(o,x,z,X,Z,door=false,height){
 const hedge=!door&&o.kind==="żywopłot",kind=hedge?"żywopłot":"ogrodzenie"
 const style=o.flags&15,len=Math.hypot(X-x,Z-z)
 const strength=door?1.22:style===1?.59:style===3?.79:o.flags&16?1.19:.98
 const resistance=hedge?clamp(len/1.53,.34,1.21):strength*clamp(Math.sqrt(len/2.95),.52,1.14)
 return {x,z,X,Z,r:hedge?o.r:Math.min(.125,o.r),kind,flags:o.flags,
  fragile:hedge?"hedge":"fence",height:height??o.height??1.52,resistance}
}
export function panels(o){
 if(o.panels)return o.panels
 if(!lineType(o)||o.X==null)return
 let parts=cache.get(o)
 if(!parts){
  parts=[]
  const len=Math.hypot(o.X-o.x,o.Z-o.z),ux=(o.X-o.x)/len,uz=(o.Z-o.z)/len
  lineSpans(o,(a,b,door)=>parts.push(section(o,
   o.x+a*ux,o.z+a*uz,o.x+b*ux,o.z+b*uz,door)))
  cache.set(o,parts)
 }
 return parts
}
export function removed(d,o){
 return !!(o.broken||o.fallen||o.hidden||d.broken?.has(identify(o)))
}
