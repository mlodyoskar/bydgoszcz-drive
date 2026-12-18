import {recordPart} from "./fittings.js"
import {lowerDeck} from "./viaduct.js"
import {bridgeToOpera} from "./opera.js"
import {near,lerp} from './util.js'
import {bridgeLight,flowerBox,riverRail} from './oldBridge.js'
const rail=0x383c3b
function frame(s){
 let {ux,uz,x,z,X,Z,len,prev,next}=s
 function bisector(other){
  if(!other)return [-uz,ux]
  let dot=other.ux*ux+other.uz*uz
  if(dot<-.35)return [-uz,ux]
  return [(-uz-other.uz)/(1+dot),(ux+other.ux)/(1+dot)]
 }
 const a=bisector(prev),b=bisector(next)
 return (u,y,off=0)=>{
  let t=u/len
  if(s.taperStart!==undefined||s.taperEnd!==undefined){
   let start=Math.min(1,Math.max(0,1-u/Math.min(16,len)))
   let end=Math.min(1,Math.max(0,1-(len-u)/Math.min(16,len)))
   let delta=((s.taperStart??s.w)-s.w)*start+((s.taperEnd??s.w)-s.w)*end
   off+=Math.sign(off)*delta*.5*Math.min(1,Math.abs(off)*2/s.w)
  }
  return [x+ux*u+lerp(a[0],b[0],t)*off,y+lerp(s.y,s.Y,t)+4*t*(1-t)*s.crown,z+uz*u+lerp(a[1],b[1],t)*off]
 }
}
// Omit rails inside a merge. Use only surfaces on the same level so
// crossing a second road below does not punch a hole in the guardrail.
function merge(d,s,p,margin){
 const [x,y,z]=p
 for(let o of d.at(x,z).r){
  if(o===s||o===s.next||o===s.prev||o.cl>=8||o.r===s.r||s.r.university&&o.r.university)continue
  if(o.y==null&&s.cl<8&&Math.abs(d.ground(x,z)-y)>1.75)continue
  let h=near(x,z,o.x,o.z,o.X,o.Z)
  if(h.d>(o.w*.5+margin)**2)continue
  if((o.y!=null&&Math.abs(d.deckY(o,x,z)-y)<1.9)||(o.y==null&&Math.abs(d.ground(x,z)-y)<1.4))return true
 }
 return false
}
export function planter(g,x,y,z,angle,d,register=true,seed=0,f){
 const tx=Math.cos(angle),tz=Math.sin(angle)
 const first=g.count,leaf=f?.count
 flowerBox(g,f,x,y,z,angle,seed)
 if(register)d.obstacle({x:x-.343*tx,z:z-.343*tz,X:x+.343*tx,Z:z+.343*tz,y,r:.292,kind:"donica",fragile:"planter",height:.735})
 recordPart(g,first,x,z,"planter",null,y)
 if(f)recordPart(f,leaf,x,z,"planter",null,y)
}
export function bridge(g,s,detail,world,f){
 let {x,z,X,Z,ux,uz,len,w,cl,flags}=s
 if(s.y==null||s.len<.08)return
 if(s.r.hospitalRamp){g.drape=null;g.base=0;s.r.hospitalRamp(g,s,detail,world);return}
 if(s.opera){g.drape=null;g.base=0;bridgeToOpera(g,s,detail);return}
 const old=s.name==="Most Staromiejski",foot=cl===8
 if(foot&&Math.abs(x-90)<23&&Math.abs(z-176)<40)return
 const P=frame(s)
 if(foot&&merge(world,s,P(len*.5,0),2.1))return
 g.drape=null;g.base=0
 const R=s.radius,r=w/2,step=old?1.26:cl<5?2.45:3.34,n=Math.max(1,Math.ceil(len/step))
 const main=old?-64:foot?50:flags&4?49:flags&8?52:48
 const panel=(a,e,left,right,height,tile,color,size=4)=>{
  g.quad(P(a,height,left),P(e,height,left),P(e,height,right),P(a,height,right),tile,color,(e-a)/size,(right-left)/size,(left+R)/size,(s.offset+a)/size)
 }
 const shade=old?0xfffaf3:0xbfc2cb
 // The end fan stays tangent to the grade of its approach. A flat disc on a
 // steep ramp poked through the asphalt and looked like a patch of sidewalk.
 function apron(t){
   const H=P(t,-.024),v=t<.02?-1:1,seg=13
   const pt=i=>{
      let angle=(i/seg-.5)*Math.PI
      let length=R*Math.cos(angle)*v,off=R*Math.sin(angle)
      return [H[0]+ux*length-uz*off,H[1]+(s.Y-s.y)*length/len,H[2]+uz*length+ux*off]
   }
   for(let j=0;j<seg;j++)g.floor(H,pt(j),pt(j+1),main,shade,4.7)
 }
 if(!s.prev&&!old&&len>1)apron(0)
 if(!s.next&&!old&&len>1)apron(len)
 const opened=[false,false]
 for(let k=0;k<n;k++){
  const a=len*k/n,e=len*(k+1)/n
  panel(a,e,-r,r,.004,main,shade,old?2.54:4.7)
  panel(a,e,-R,R,-.8,53,0x928e85,5)
  if(s.r.university){
   panel(a,e,r-.253,r-.137,.019,19,0xf1eddf)
   panel(a,e,-r+.245,-r+.359,.019,19,0xf0edde)
  }
  if(!foot&&!old&&!(flags&12)&&cl<4){
   let lanes=flags&1?s.lanes:Math.max(s.lanes,2)
   for(let j=1;j<lanes;j++){
    let off=(j/lanes-.5)*w
    let start=Math.floor((a+s.offset)/8)*8-s.offset
    for(let i=start;i<e;i+=8){
     let l=Math.max(a,i),u=Math.min(e,i+3.1)
     if(u-l>.012)panel(l,u,off-.064,off+.064,.019,19,0xe7e6df)
    }
   }
  }
  for(let side of [-1,1]){
   let off=R*side
   let open=s.r.university&&side<0||!old&&merge(world,s,P((a+e)*.5,0,off),.78)
   let left=Math.min(r*side,off),right=Math.max(r*side,off)
   if(R>r+.001){
    panel(a,e,left,right,open?-.016:.109,open?main:old?-63:s.r.university?53:50,open?shade:old?0xfefdfa:s.r.university?0x9ba1a7:0xd9d3ca,old?2.796:3.29)
    if(!open){
     let v=side*r
     g.quad(P(a,-.08,v),P(e,-.08,v),P(e,.115,v),P(a,.115,v),53,0xddd4c8,(e-a)*.52,.118)
     panel(a,e,Math.min(v,v+.25*side),Math.max(v,v+.25*side),.116,old?-65:53,0xf7ebd8,old?1.:1.55)
     if(old){
      // Iron gutter grate flush against the pale granite kerb.
      panel(a,e,Math.min(v,v-.241*side),Math.max(v,v-.241*side),.011,19,0x4c423c)
      if(detail)for(let l=0;l<15;l++){
       const t=a+l*(e-a)/15
       panel(t,t+.033,Math.min(v-.018*side,v-.227*side),Math.max(v-.018*side,v-.227*side),.015,19,0x8c8170)
      }
      if(k%3===0)panel(a,a+.015,left,right,.113,19,0x78736d)
     }
    }
   }
   if(open)continue
   g.quad(P(a,-.8,off),P(e,-.8,off),P(e,.167,off),P(a,.167,off),53,0xc0b29d,(e-a)/3,.38)
   panel(a,e,Math.min(off,off-side*.244),Math.max(off,off-side*.244),.166,53,0xe6ded1,1.7)
   let A=P(a,0,off),E=P(e,0,off)
   if(!s.rails&&foot){
    const dx=E[0]-A[0],dz=E[2]-A[2],len=Math.hypot(dx,dz)
    if(len>.01)(s.footRails??=[]).push({x:A[0],z:A[2],ax:dx/len,az:dz/len,len,
     low:A[1]-.08,top:A[1]+1.15,end:E[1]+1.15,width:.051})
   }
   if(!s.rails&&!foot){
    world.obstacle({x:A[0],z:A[2],X:E[0],Z:E[2],r:.116,kind:'bariera',y:A[1],Y:E[1]})
   }
   if(!detail)continue
   let angle=Math.atan2(uz,ux)
   g.block(A[0],A[1]+.081,A[2],.109,1.11,.092,rail,19,angle)
   if(old)riverRail(g,P,a,e,off,side)
   else{
    g.bar(P(a,.571,off),P(e,.571,off),.035,rail,5)
    g.bar(P(a,1.15,off),P(e,1.15,off),.051,rail,5)
    if(cl<5){
     g.quad(P(a,.38,off-side*.075),P(e,.38,off-side*.075),P(e,.643,off-side*.075),P(a,.643,off-side*.075),19,0xb6b8b8)
     g.bar(P(a,.597,off-side*.105),P(e,.597,off-side*.105),.037,0x93989b,5)
    }
   }
  }
 }
 if(!foot&&!old)lowerDeck(g,s,P,world,detail)
 if(!s.rails)s.rails=true
 if(old&&detail){
  for(let sign of [-1,1]){
   const angle=Math.atan2(uz,ux)
   for(let t of [.034,.492,.956])bridgeLight(g,P,t*len,sign*(R-.282),angle,world,!s.decorated)
   // Six planters on one span and five on the other, reversed across
   // the deck so the three lamp bases on either edge stay clear.
   for(let j=0;j<11;j++){
    const t=j<6?.081+j*.073:.55+(j-6)*.09
    const [u,y,v]=P((sign>0?t:1-t)*len,.109,sign*(r+.79))
    planter(g,u,y,v,angle,world,!s.decorated,j+sign,f)
   }
  }
  s.decorated=true
 }
}
