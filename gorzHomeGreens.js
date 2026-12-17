import {ridgeFrame} from './shell.js'
import {frame,along} from './masonry.js'
import {leaves} from './gorzHomeWindows.js'
import {clamp,rng,hash} from './util.js'

// Two kinds of glasshouses are found in the survey. The six-sided one
// stands behind the houses on the north side of the allotment gardens.
const zinc=0xb6b8ad,slate=0x5d6862,clinker=0xc6b29c
function vents(ctx,F,w,h){
 const {tube,pole,box}=F
 const r=.413
 for(let j of [-1,1]){
  let s=j*r
  tube([s,.087,.031],[s,h,.031],.039,zinc,4)
  tube([s,.28,.04],[s,h-.16,.04],.019,slate,4)
 }
 for(let y of [.123,.92,h-.05])box(0,y,.041,2*r,.054,.052,zinc)
 box(.298,h+.022,.028,Math.min(w,1.614),.061,.071,slate)
 box(.341,1.015,.109,.045,.179,.047,slate)
 box(0,.23,.302,.917,.052,.538,0xbfb8a7,53)
 box(0,-.394,.284,.866,.628,.524,0x928779,53)
}
function raised(ctx,F,x,z,w,t,count,R){
 const y=.197,h=.315
 F.box(x,y,z,w,h,t,0xa18262,53)
 F.box(x,y+h-.024,z,w-.122,.052,t-.128,0x715b46)
 for(let i=0;i<count;i++){
  const u=x+w*((i+.476)/count-.5),v=z+(R()-.5)*t*.447
  const H=.267+R()*.882
  leaves(ctx,F,u,y+h-.02,v,.488,H,4,0xe6eac0)
  if(H<.59)continue
  F.pole(u+.069,y+h,v,H+.224,.018,.011,0xb5a481,4)
  leaves(ctx,F,u,y+h+H*.23,v+.017,.337,H*.366,5,0xf5c893)
 }
}
function pavilion(ctx,glass,k,c){
 const {b,g,detail}=ctx,p=b[3],h=ctx.crest,H=h-.853
 let x=0,z=0
 for(let i=0;i<p.length;i+=2){x+=p[i];z+=p[i+1]}
 x*=2/p.length;z*=2/p.length
 const tip=[x,h,z]
 const R=rng(1134)
 for(let j=0,i=p.length-2;j<p.length;i=j,j+=2){
  const u=p[i],v=p[i+1],a=p[j],e=p[j+1]
  const F=along(g,u,v,a,e)
  const W=Math.hypot(u-a,v-e)
  F.box(0,-.246,0,W,.51,.128,clinker,-31)
  const p1=[u,H,v],p2=[a,H,e]
  glass.quad([u,.25,v],[a,.25,e],p2,p1,k,c)
  glass.tri(p1,p2,tip,k,c)
  if(!detail)continue
  g.bar(p1,p2,.049,zinc,4)
  g.bar(p1,tip,.037,zinc,4)
  g.bar([u,.23,v],p1,.048,slate,4)
  if(j===4)vents(ctx,F,W,H)
  else{
   F.box(0,.237,0,.043,H-.237,.041,slate)
   F.box(0,.94,0,W,.033,.036,zinc)
   raised(ctx,F,0,-.445,W*.686,.624,4,R)
  }
 }
 if(detail)g.pole(x,z,h-.051,h+.087,.179,.082,slate)
}
export function greenhouse(ctx){
 const {b,g,detail}=ctx
 const glass=detail&&g.panes?g.panes:g
 const old=glass.base
 glass.base=g.base
 const tile=glass===g?-22:19
 const c=glass===g?0x789696:[0xb6cbca,0xc0cbbb,0xb9cbbf,0xabc4c2][b.index%4]
 if(b.index===15009){
  pavilion(ctx,glass,tile,c)
  glass.base=old
  return
 }
 const {x,z,len:L,w:r,u,v}=ridgeFrame(b[3])
 const F=frame(g,x,z,Math.atan2(v,u))
 const {box,P,tube}=F
 const h=ctx.crest,e=clamp(h-.686*r,1.808,2.188)
 const n=detail?Math.max(3,Math.round(2*L/.782)):1
 const R=rng(hash(b.index,1360))
 const col=[0x476d5c,0x788681,zinc,0xdedbcf][b.index%4]
 box(0,-.484,0,2*L+.038,.674,2*r+.038,0xa19986,53)
 for(let i of [-1,1]){
  const t=r*i,l=L*i
  box(0,-.267,t,L*2+.064,.557,.145,clinker,-31)
  box(l,-.267,0,.145,.557,r*2+.064,clinker,-31)
  const s=L*2/n
  for(let j=0;j<n;j++){
   let a=-L+j*s,b=a+s
   glass.quad(P(a,.26,t),P(b,.26,t),P(b,e,t),P(a,e,t),tile,c)
   const gap=detail&&j===n-3&&i>0
   const z=gap?t*.715:t,y=gap?e+.457:e
   glass.quad(P(a,y,z),P(b,y,z),P(b,h,0),P(a,h,0),tile,c)
   if(!detail)continue
   tube([a,e,t],[a,h,0],.033,col,4)
   tube([a,.29,t],[a,e,t],.036,col,4)
   if(gap){
    tube([a,y,z],[b,y,z],.032,col,4)
    for(let k of [a,b])tube([k,y,z],[k,h,0],.033,zinc,4)
    tube([a+s*.5,e,t],[a+s*.5,y,z],.022,slate,4)
   }
  }
  glass.quad(P(l,.27,-r),P(l,.27,r),P(l,e,r),P(l,e,-r),tile,c)
  glass.tri(P(l,e,-r),P(l,e,r),P(l,h,0),tile,c)
  if(!detail)continue
  box(0,e-.033,t,L*2+.135,.074,.078,col)
  box(0,.292,t,L*2+.036,.055,.092,col)
  box(0,1.02,t,L*2+.027,.041,.046,col)
  box(l,e-.043,0,.075,.062,r*2,col)
  tube([L,.29,t],[L,e,t],.041,col,4)
  tube([L,e,t],[L,h,0],.036,col,4)
  for(let j of [-1,1]){
   const k=j*.464
   tube([l,.286,k],[l,h-(h-e)*.464/r,k],.038,col,4)
   const w=r-.462
   box(l,1.068,j*(r-w*.5),.041,.039,w,col)
   tube([L*j,.307,t],[(L-s)*j,e,t],.016,zinc,4)
  }
  const w=Math.min(r-.442,.922)
  raised(ctx,F,0,t-i*(w*.5+.116),2*L-.532,w,n+1,R)
  if(i<0)vents(ctx,F.compose(-L,0,Math.PI*.5),r*2,e)
  else{
   box(l,1.068,0,.053,.041,.923,col)
   box(l,e,0,.043,h-e,.048,col)
  }
 }
 box(0,h-.032,0,L*2+.151,.081,.083,zinc)
 glass.base=old
}
