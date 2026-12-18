import {clamp,lerp,TAU,rng} from './util.js'
import {quay as P,toQuay as local,first as start,lip,upper,mostowa,approachHeight,underMostowa} from './mostowa.js'
const tx=.927771,tz=.37315
const top=v=>upper(v)-.14
const broad=8,lowerCount=14
function steps(u,v,stepped=false){
 const a=start(v),b=lip(v)
 const run=clamp((u-a)/(b-a),0,1),base=top(v)
 if(v<5)return base-1.41*run
 const frac=(t,n)=>stepped?Math.floor(n*t+1e-8)/n:t
 return base-1.41*frac(run,broad)-2.26*frac(clamp((u-b)/3.27,0,1),lowerCount)
}
// Only the foundation is depressed below the stair mesh. On foot the
// tread itself supports each sole. Suspension follows the continuous grade.
export function oldTownFloor(x,z,stepped=true){
 const road=approachHeight(x,z,stepped)
 if(road!=null)return road
 if(x<76||x>115||z<197||z>241)return
 const [u,v]=local(x,z)
 if(v<0||v>=32||u<start(v)||u>(v<5?18.31:21.56))return
 return steps(u,v,stepped)+.14
}
export function landing(x,z,y,render=false){
 if(x<64||x>115||z<193||z>244)return y
 if(!render){
   const h=oldTownFloor(x,z,false)
   if(h!=null)return h
 }else y=underMostowa(x,z,y)
 if(x<76||x>115||z<197||z>241)return y
 let [u,v]=local(x,z)
 if(u<-.7||v<-.65||u>22.8||v>36)return y
 if(v<5&&u>18.35){
  // The existing riverside path passes under the viewing platform.
  // Grade an exit to the wharf instead of a sharp terrain peak.
  const path=34.567+Math.max(0,v+1)*.111
  if(render||u>18.56)return Math.min(y,path)
 }
 const fade=clamp(Math.min((u+.7)/2,(v+.65)/1.3,(22.8-u)/(render?.42:2),(36-v)/4),0,1)
 let h=steps(u,v)
 if(render){
  // The receiving walk stays below the long run of steps even where
  // the survey abruptly picks up the granary next door.
  if(u>14.68&&u<22.74&&v>3.62&&v<33.53){
   const b=lip(v)
   const flight=Math.max(0,Math.min(1,(u-b+.27)/3.27))
   h=Math.min(h,top(v)-1.41*clamp((u-start(v))/(b-start(v)),0,1)-2.26*flight-.188)
  }
  h-=clamp(Math.min((u-.4)*.7,(v+1)*.52,(19.3-u)*1.3,(32.2-v)*.87),0,1)*.69
  if(u<start(v)||v<0||v>=32)h=Math.min(h,y)
 }
 return lerp(y,h,fade)
}
export function stairs(g,d){
 mostowa(g,d)
 const plaster=0xfff9eb,ivory=0xfaf3e4,stone=0xbeb8aa,granite=0x9f968a,iron=0x333735
 const angle=Math.atan2(tz,tx)
 const box=(u,y,v,w,h,l,m,k=19)=>{let [x,,z]=P(u,y,v);g.block(x,y,z,w,h,l,m,k,angle)}
 const rod=(u,y,v,h,r,R,m)=>{let [x,,z]=P(u,y,v);g.pole(x,z,y,y+h,r,R,m,7)}
 function solid(u,v,U,V,r=.13){
  let [x,,z]=P(u,0,v),[X,,Z]=P(U,0,V)
  d.obstacle({x,z,X,Z,r,kind:"mur"})
 }
 const path=(u,v,U,V,y,h,width,mat,color,k=19)=>{
   const a=Math.hypot(U-u,V-v),dx=(V-v)/a*width*.5,dz=(u-U)/a*width*.5
   let p=(n,Y,s)=>P(lerp(u,U,n)+dx*s,Y,lerp(v,V,n)+dz*s)
   for(let j of [-1,1])g.quad(p(0,y,j),p(1,y,j),p(1,h,j),p(0,h,j),k,color,a/3.5,(h-y)/2.7)
   g.quad(p(0,h,1),p(1,h,1),p(1,h,-1),p(0,h,-1),k,mat,a/4,.21)
 }
 // White limestone wall, openings, lintels and balusters facing the river.
 function balusters(u,v,U,V,y,h=1.07){
  const n=Math.max(2,Math.round(Math.hypot(U-u,V-v)/.341))
  path(u,v,U,V,y,y+.182,.327,plaster,plaster)
  path(u,v,U,V,y+h-.164,y+h,.34,ivory,plaster)
  path(u,v,U,V,y+h-.04,y+h+.021,.37,stone,stone,53)
  for(let i=1;i<n;i++){
   let x=lerp(u,U,i/n),z=lerp(v,V,i/n)
   rod(x,y+.13,z,.127,.097,.083,ivory)
   rod(x,y+.257,z,.336,.072,.118,ivory)
   rod(x,y+.593,z,.289,.118,.053,ivory)
   rod(x,y+.882,z,.087,.07,.092,plaster)
  }
  for(let i of [0,1]){
   let x=lerp(u,U,i),z=lerp(v,V,i)
   box(x,y-.05,z,.507,h+.15,.507,ivory)
   box(x,y+h+.078,z,.583,.11,.582,plaster)
  }
  solid(u,v,U,V)
 }
 function wall(u,v,U,V,y,h,balcony=true){
  let w=Math.hypot(U-u,V-v)
  path(u,v,U,V,y,h,.42,plaster,0xffffff,6)
  path(u,v,U,V,h-.204,h-.034,.59,ivory,ivory)
  path(u,v,U,V,y,y+.42,.56,stone,0xb7af9e,53)
  if(balcony)balusters(u,v,U,V,h)
  solid(u,v,U,V,.21)
 }
 const facing=[-.6,4.81,10.36,16.06]
 for(let j=0;j<3;j++){
  const a=facing[j],e=facing[j+1],y=top(0)-.46*j
  wall(a,-.08,e,-.08,32.4,y)
  box(a+.17,33.52,-.284,.39,y-33.54,.21,ivory)
  for(let k=0;k<2;k++){
   let u=a+1.52+k*2.18,b=34.55,h=2.46-j*.192
   box(u,b-.11,-.317,1.39,h+.2,.08,0xb9b09b)
   box(u,b,-.374,1.217,h,.07,0x353b3b)
   for(let i of [-1,1]){
    box(u+i*.411,b,-.417,.106,h,.14,ivory)
    box(u,b+h*.5+i*.39,-.417,1.163,.086,.14,ivory)
   }
   box(u,b-.152,-.432,1.499,.132,.267,plaster)
   box(u,b+h+.12,-.429,1.479,.145,.226,plaster)
  }
 }
 wall(16.06,-.08,18.27,1.9,32.45,38.16,false)
 wall(18.27,1.9,18.36,5.36,33.41,38.09,false)
 for(let j of [16.12,18.01]){
  let v=j>17?1.744:.08
  box(j,38.02,v,.442,.961,.442,plaster)
  box(j,38.946,v,.51,.092,.51,stone)
 }
 for(let y of [38.24,39.01])g.bar(P(16.14,y,0),P(18.15,y,1.8),.044,iron)
 for(let j=1;j<15;j++){
   let t=j/15
   g.bar(P(16.14+t*2.02,38.17,t*1.8),P(16.14+t*2.02,39.03,t*1.8),.019,iron)
 }
 // Close off both ends of the run and connect the bottom tread to the
 // service walkway. Hide the support below the finish, not in the air.
 function riser(A,B,drop=2.16){
   g.quad(A,B,[B[0],B[1]-drop,B[2]],[A[0],A[1]-drop,A[2]],53,granite,Math.hypot(A[0]-B[0],A[2]-B[2])*.34,drop*.35)
 }
 // Landing above the lower stairs.
 for(let v=0;v<5;v++){
  const h=upper(v)-1.41,H=upper(v+1)-1.41
  const p=P(lip(v),h,v),q=P(18.31,h,v),r=P(18.31,H,v+1),t=P(lip(v+1),H,v+1)
  g.quad(p,q,r,t,53,0xebe6de,.66,.33,v/3)
  riser(q,r,4.2)
  if(v===4)riser(r,t,3.8)
  for(let i=0;i<broad;i++){
   const pt=(i,V)=>{
    const u=lerp(start(V),lip(V),i/broad)
    return P(u,upper(V)-1.41*i/broad,V)
   }
   const A=pt(i,v),B=pt(i+1,v),C=pt(i+1,v+1),D=pt(i,v+1)
   g.quad(A,B,C,D,53,0xebe6de,.48,.33,v/3,i*.48)
   if(v===4){
    const y=upper(5)-1.41*i/broad
    g.quad(D,C,[C[0],y,C[2]],[D[0],y,D[2]],53,granite,.481,.062)
   }
  }
 }
 function strip(v,V,index,n,lower=false){
  const k=index/n,s=(index+1)/n
  function at(q,b){
   let u=lower?lerp(lip(b),lip(b)+3.27,q):lerp(start(b),lip(b),q)
   return u
  }
  function high(b){
   const u=at(k,b)
   return steps(u,b)+.14
  }
  let A=P(at(k,v),high(v),v),B=P(at(k,V),high(V),V)
  let C=P(at(s,V),high(V),V),D=P(at(s,v),high(v),v)
  let w=at(s,v)-at(k,v)
  g.quad(A,B,C,D,53,lower?0xe7dcd0:0xf0e7dc,(V-v)*.361,w*.39,k*3,v*.361)
  g.quad(C,D,[D[0],D[1]-.94,D[2]],[C[0],C[1]-.94,C[2]],53,granite,(V-v)*.46,.31)
  if(V===32)riser(B,C)
  if(v===5&&lower)riser(A,D)
  if(!lower){
   for(let i of [-1,1]){
    let mid=(at(k,v)+at(s,v))*.5
    let u=mid+i*w*.491
    g.quad(P(u,high(v),v),P(u+.013,high(v),v),P(u+.013,high(v)+.012,v+.69),P(u,high(v)+.012,v+.69),19,0x7d7970)
   }
   let p=at(s,v),q=at(s,V)
   g.quad(P(p-.095,high(v)+.012,v),P(q-.095,high(V)+.012,V),P(q,high(V)+.012,V),P(p,high(v)+.012,v),53,0xddd2bb,1,.22)
  }
 }
 for(let v=5;v<32;v++){
  let V=v+1
  for(let j=0;j<broad;j++)strip(v,V,j,broad)
  for(let j=0;j<lowerCount;j++)strip(v,V,j,lowerCount,true)
  const h=upper(v)-3.67,H=upper(V)-3.67
  const p=P(lip(v)+3.27,h,v),q=P(21.56,h,v),r=P(21.56,H,V),t=P(lip(V)+3.27,H,V)
  g.quad(p,q,r,t,53,0xf0e7dc,.62,.33,v/3)
  riser(q,r)
  if(v===5)riser(p,q)
  if(V===32)riser(r,t)
  if(v<9||v>28)continue
  let U=lip(v)+.11,W=lip(V)+.11
  let a=P(U,steps(U,v)+.61,v),b=P(W,steps(W,V)+.61,V)
  for(let t of [0,.5]){
   let u=lerp(U,W,t)
   rod(u,steps(u,v+t),v+t,.82,.039,.037,iron)
  }
  g.bar(a,b,.055,iron,6)
 }
 solid(lip(9),9,lip(29),29)
 solid(lip(29),29,lip(31.99),31.99)
 solid(lip(5),5,18.28,5.4)
 for(let v of [4.76,31.9])solid(start(v),v,lip(v),v,.126)
 // Cast iron grate around the mapped tree. It remains at the foot of
 // the planter if the trunk breaks. Keep it clear of the last riser.
 const root=15.48,vTree=7.79
 function plate(u,v,U,V,h,color){
   const point=(u,v)=>P(u,steps(u,v,true)+.14+h,v)
   g.quad(point(u,v),point(U,v),point(U,V),point(u,V),19,color)
 }
 plate(root-.711,vTree-.79,root+.613,vTree+.79,.009,0x48413a)
 for(let i=0;i<=22;i++){
   const v=vTree-.755+i*.068
   plate(root-.697,v,root+.599,v+.032,.016,0x6a645c)
 }
 for(let u of [root-.691,root-.25,root+.13,root+.55])
  plate(u,vTree-.78,u+.05,vTree+.78,.019,0x58534b)
 // Lamps on the stone piers.
 for(let v of [5.1,29.3]){
  let u=start(v)+.06,y=steps(u,v)
  box(u,y-.21,v,.468,.764,.445,stone,53)
  rod(u,y+.45,v,2.14,.097,.068,iron)
  rod(u,y+2.55,v,.36,.19,.276,0xffeed2)
  rod(u,y+2.91,v,.184,.324,.04,iron)
  solid(u,v,u+.05,v,.23)
 }
}
