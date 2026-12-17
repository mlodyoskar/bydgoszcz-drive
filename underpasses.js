import bores from './tunnels.json' with {type:'json'}
import {clamp,lerp,near} from "./util.js"
// Upper rail embankments and wildlife bridges are independent of the
// drivable surface. Never use a deck below a car on the upper motorway.
export function passages(d){
 for(let [index,[a,b,top,head,width]] of Object.entries(bores)){
  let i=Number(index),r=d.roads[i],p=r[6],x=p[0],z=p[1],X=p.at(-2),Z=p.at(-1),length=Math.hypot(X-x,Z-z)
  let ux=(X-x)/length,uz=(Z-z)/length
  let road=i===2339||i===27791||i===23001,rail=i===1525||i===9995||i===10035
  let v={i,x,z,X,Z,ux,uz,length,width,head,rail,road,a,b,top}
  r.bore=v
  d.cover(Math.min(x,X)-17,Math.min(z,Z)-17,Math.max(x,X)+17,Math.max(z,Z)+17,c=>(c.bores??=[]).push(v))
  for(let sign of [-1,1]){
    let u=width*sign
    d.obstacle({x:x-uz*u,z:z+ux*u,X:X-uz*u,Z:Z+ux*u,r:.147,y:a,Y:b,kind:"ściana tunelu"})
  }
 }
 function above(x,z){
  const c=d.at(x,z);if(!c.bores)return null
  for(let v of c.bores){
    let u=(x-v.x)*v.ux+(z-v.z)*v.uz,off=(z-v.z)*v.ux-(x-v.x)*v.uz
    if(u<-.49||u>v.length+.49||Math.abs(off)>v.width+.18)continue
    return v
  }
  return null
 }
 d.bore=above
 d.trackHeight=(x,z)=>{
   const y=d.ground(x,z),c=d.at(x,z)
   if(c.bores)for(let v of c.bores)if(v.rail){
    let q=near(x,z,v.x,v.z,v.X,v.Z),delta=Math.sqrt(q.d)-v.width
    if(delta>9.2)continue
    let f=clamp(1.34-delta/6.1,0,1)
    return lerp(y,v.top+.182,f)
   }
   return y
 }
}
export function underpass(g,d,r,detail){
 const {length:L,x,z,ux,uz,head:H,width:W,rail,road,a,b,top}=r.bore
 const angle=Math.atan2(uz,ux)
 const P=(u,y,v)=>[x+ux*u-uz*v,lerp(a,b,(u+8.5)/(L+17))+y,z+uz*u+ux*v]
 const steel=0x6d7174, plaster=0xbeb9b0,rim=0xd7d3c9
 const N=Math.ceil(L/4.5)
 const height=Math.max(H+.25,road?H+.39:top-.5*(a+b)+.08)
 g.drape=null;g.base=0
 for(let j=0;j<N;j++){
  const l=L*j/N,h=L*(j+1)/N
  g.quad(P(l,H,-W),P(h,H,-W),P(h,H,W),P(l,H,W),53,0x82858a,(h-l)/4,W/2)
  if(!road)g.quad(P(l,height,-W-3),P(h,height,-W-3),P(h,height,W+3),P(l,height,W+3),rail?52:51,rail?0xa99889:0x9ca365,1,W/1.82)
  for(let t of [-1,1]){
   let v=W*t
   const band=(y,Y,dep,m,k=19)=>g.quad(P(l,y,v+t*dep),P(h,y,v+t*dep),P(h,Y,v+t*dep),P(l,Y,v+t*dep),k,m,(h-l)/3.2,(Y-y)/3)
   band(-.84,height,0,plaster,53)
   band(-.31,.45,-.04,0x665f58,53)
   band(.55,.69,-.042,rim)
   band(.7,.82,-.041,0xc0994e)
   band(H-.156,H,-.08,steel)
   if(detail){
    g.bar(P(l,.037,v-.43*t),P(h,.037,v-.43*t),.083,steel,4)
    if(j%2===0){
     let p=P((l+h)*.5,H-.17,v*.67)
     g.block(p[0],p[1],p[2],1.61,.14,.41,steel,19,angle)
     g.block(p[0],p[1]-.027,p[2],1.55,.061,.335,0xffedde,-20,angle)
    }
    for(let v1 of [0,.16,.29])g.bar(P(l,H-.22-v1,v-.186*t),P(h,H-.22-v1,v-.186*t),.057,steel,4)
   }
  }
 }
 for(let e of [0,L]){
  const dir=e===0?-1:1
  let U=e+.32*dir
  g.quad(P(U,H,-W-.57),P(U,H,W+.57),P(U,height+.16,W+.57),P(U,height+.16,-W-.57),53,plaster,3.8,1)
  g.bar(P(U,height+.16,-W-.62),P(U,height+.16,W+.62),.146,steel,4)
  g.bar(P(U,H,-W-.46),P(U,H,W+.46),.139,rim,4)
  for(let t of [-1,1]){
   const v=t*W
   g.quad(P(U,-1.12,v),P(U,-1.12,v+t*1.12),P(U,height+.14,v+t*1.12),P(U,height+.14,v),53,rim,.57,height*.3)
   g.quad(P(e,-.57,v),P(U,-.57,v),P(U,H,v),P(e,H,v),53,rim)
   if(detail)for(let h=1;h<H-.72;h+=.61){
    let A=v-.07*t,q=U+dir*.03
    g.quad(P(q,h,A),P(q,h+.27,A),P(q,h+.55,A+t*.43),P(q,h+.28,A+t*.43),19,0xa92924)
   }
   if(!road)g.quad(P(U,-.5,v+t*1.09),P(U+2.32*dir,-.5,v+t*3.47),P(U+2.32*dir,height+.04,v+t*3.47),P(U,height+.12,v+t*1.09),53,plaster,1.4,height*.32)
  }
  if(rail){
   for(let j=0;j<=12;j++){
    const v=(j/6-1)*(W+2.3)
    g.bar(P(e,height,v),P(e,height+1.23,v),.048,steel,5)
   }
   for(let y of [.57,1.23])g.bar(P(e,height+y,-W-2.3),P(e,height+y,W+2.3),.052,steel,5)
  }
 }
}
