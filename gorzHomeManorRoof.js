import {raggedSash} from './gorzHomeRuin.js'
import {hash,lerp} from './util.js'

// Positions and the unequal eaves are fitted to the 3D laser returns.
// z=-.54 is the ridge. The shallower skirt is visible over the steps.
const peak=12.414,ridge=-.536,half=17.658,hip=14.038
const eaves=[-7.136,6.807],knee=[-5.827,4.989]
const pitch=[.963,.972],bend=[.59,.48]
const corrugation=.0883
const dormers=[
 [-14.742,2.733,5.444,9.248,3,2],[-10.759,2.032,5.514,8.802,2,1],
 [-5.064,2.753,5.497,8.934,3,6],[-.194,2.184,5.492,8.958,2,1],
 [4.497,2.817,5.511,9.029,3,5],[9.246,2.409,5.457,9.041,2,2],
 [14.931,1.968,5.521,9.058,2,3],[-5.714,1.509,-5.921,8.667,1,1],[9.489,1.659,-5.909,8.721,2,4]
]
const stacks=[
 [-13.212,-.493,.629,.547,12.598],[-6.435,-.931,.501,1.21,12.641],
 [-2.633,-.712,.529,.986,12.602],[7.126,.31,.674,.786,12.381],
 [11.214,.196,.609,1.531,12.528]
]
function slope(z){
 const i=+(z>ridge),v=Math.abs(z-ridge),k=Math.abs(knee[i]-ridge)
 return peak-Math.min(v,k)*pitch[i]-Math.max(0,v-k)*bend[i]
}
function side(x){return peak-.891*Math.max(0,Math.abs(x)-hip)}
function roofHeight(x,z){return Math.min(side(x),slope(z))}
export function manorRoofSurface(d,b,F,base){
 let [x0,,z0]=F.P(0,0),s=Math.sin(F.a),c=Math.cos(F.a)
 let xs=[],zs=[]
 for(let a of [-half,half])for(let t of eaves){
  let [x,,z]=F.P(a,0,t)
  xs.push(x);zs.push(z)
 }
 const bounds=[Math.min(...xs)-.133,Math.min(...zs)-.133,Math.max(...xs)+.133,Math.max(...zs)+.133]
 b.roofSurface={bounds,base:base+5.921,max:base+12.697,height(X,Z){
  const u=X-x0,v=Z-z0,x=u*c+v*s,z=v*c-u*s
  if(Math.abs(x)>half+.021||z<eaves[0]-.043||z>eaves[1]+.044)return -Infinity
  let y=roofHeight(x,z)+.041
  if(Math.abs(z-ridge)<.124)y=Math.max(y,side(x)+.084)
  for(let [a,t,w,l,h] of stacks)if(Math.abs(x-a)<w*.5+.037&&Math.abs(z-t)<l*.5+.037)y=Math.max(y,h)
  for(let [a,w,t,h] of dormers)if(Math.abs(x-a)<w*.5+.177&&z*t>0&&Math.abs(z)<Math.abs(t)+.219){
   let H=h+.119*(Math.abs(t)-Math.abs(z))+.051
   if(H>y&&Math.abs(z)>1.882)y=H
  }
  return base+y
 }}
 d.cover(...bounds,c=>{if(!c.houses.includes(b)&&!c.overhang?.includes(b))(c.overhang??=[]).push(b)})
}
const sheet=[0x868173,0x928e82,0x989485,0x828175,0x969282,0x948e80]
const rear=[0x62625d,0x696b64,0x5d5e59,0x65665f,0x62605d,0x6d6c65]
const metal=0x817d73,dark=0x39362f,board=0x544238
function mainSheets(g,F,detail){
 const {P,poly,tube,box}=F
 for(let i=0;i<2;i++){
  const sign=i?1:-1,z=eaves[i],k=knee[i]
  let cuts=dormers.filter(v=>v[2]*sign>0)
  const n=detail?Math.round(2*half/corrugation):28
  let points=Array.from({length:n+1},(_,j)=>-half+j*2*half/n)
  points.push(-hip,hip)
  if(detail)for(let [x,w] of cuts)points.push(x-w*.5,x+w*.5)
  points.sort((a,b)=>a-b)
  let delta=x=>detail?.018*Math.cos(Math.PI*n*(x+half)/(2*half)):0
  function strip(l,r,u,v,m){
   let a=Math.max(0,(peak-side(l))/pitch[i]),b=Math.max(0,(peak-side(r))/pitch[i])
   const A=ridge+sign*Math.max(a,Math.abs(u-ridge)),B=ridge+sign*Math.max(b,Math.abs(u-ridge))
   let p=(x,z)=>P(x,slope(z)+delta(x),z)
   g.quad(p(l,A),p(r,B),p(r,v),p(l,v),-37,m,(r-l)*.41,Math.abs(v-u)*.432,u*.432,l*.41)
  }
  for(let j=1;j<points.length;j++){
   let l=points[j-1],r=points[j],x=(l+r)*.5
   if(r-l<.00001)continue
   const m=(i?sheet:rear)[(hash(Math.floor((x+half)/1.044),i+454)>>>0)%6]
   let cut=detail&&cuts.find(([a,w])=>Math.abs(a-x)<w*.5)
   if(cut){
    let [a,w,t,h]=cut
    const end=t-sign*.088,start=ridge+sign*((peak-h-.145)/(pitch[i]-.119)-Math.abs(t-ridge)*.119/(pitch[i]-.119)+.319)
    const stop=Math.max((peak-side(l))/pitch[i],(peak-side(r))/pitch[i])
    if(Math.abs(start-ridge)>stop)strip(l,r,ridge,start,m)
    if(Math.abs(end-ridge)<Math.abs(k-ridge)){
     strip(l,r,end,k,m);strip(l,r,k,z,m)
    }else strip(l,r,end,z,m)
   }else{
    strip(l,r,ridge,k,m);strip(l,r,k,z,m)
   }
  }
  let y=slope(z)
  box(0,y-.136,z-sign*.065,half*2,.124,.13,board)
  if(!detail)continue
  for(let j=0;j<39;j++){
   let x=-17.311+.918*j
   let start=z-.587*sign
   tube([x,slope(start)-.19,start],[x,y-.163,z],.081,dark,4)
  }
  let trim=sign===1?6.135:-6.304
  poly([[-half,y-.153,z],[half,y-.153,z],[half,slope(trim)-.139,trim],[-half,slope(trim)-.139,trim]],0x594b3d,-37)
  let segments=i?[[-17.112,-7.311],[-7.144,-4.513],[-3.924,7.912],[8.143,16.932]]:[[-16.956,-10.634],[-10.518,-1.364],[-.433,9.191],[9.553,17.402]]
  for(let [l,r] of segments){
   tube([l,y-.115,z+sign*.061],[r,y-.087,z+sign*.071],.074,metal,7)
   for(let x=l+.671;x<r;x+=1.006)tube([x,y-.12,z],[x,y-.091,z+sign*.121],.071,dark,4)
  }
 }
 for(let sign of [-1,1]){
  const h=side(half),outer=sign*half,start=sign*hip
  let strip=x=>[ridge-(peak-side(x))/pitch[0],ridge+(peak-side(x))/pitch[1]]
  let [back,front]=strip(outer)
  let n=detail?Math.round((front-back)/corrugation):2
  for(let i=0;i<n;i++){
   let l=lerp(back,front,i/n),r=lerp(back,front,(i+1)/n)
   let p=z=>P(sign*(hip+(peak-slope(z))/.891),slope(z),z)
   g.quad(p(l),p(r),P(outer,h+(detail?.017*(i%2?1:-1):0),r),P(outer,h+(detail?.017*(i%2?-1:1):0),l),-37,rear[i%4],1.979,.054)
  }
  for(let z of [back,front]){
   let j=+(z>0)
   tube([outer,h+.029,z],[start,peak+.024,ridge],.09,0x716757,6)
   tube([outer,h-.052,z],[outer,slope(knee[j])-.046,knee[j]],.114,metal,4)
   tube([outer,slope(knee[j])-.046,knee[j]],[outer,slope(eaves[j])-.09,eaves[j]],.11,metal,4)
  }
  for(let z of [back,front]){
   const j=+(z>0)
   poly([[outer,h-.034,z],[outer,slope(knee[j])-.046,knee[j]],[outer,slope(eaves[j])-.069,eaves[j]],[outer,6.153,eaves[j]],[outer,h-.489,z]],0x62584a)
  }
  tube([outer,h-.073,back],[outer,h-.073,front],.12,dark,4)
  tube([outer,h-.038,back],[outer,h-.038,front],.089,metal,4)
 }
 tube([-hip,peak-.007,ridge],[hip,peak-.007,ridge],.089,0x6f675b,8)
}
function dormer(ctx,F,[x,w,z,h,n,i]){
 const {g,detail}=ctx,s=z>0?1:-1
 const D=F.compose(x,z,s>0?0:Math.PI),{panel,poly,box,tube,P}=D
 const bottom=slope(z)-.093,b=bottom+.168,top=h-.141
 const W=w*.5,edge=(w>2?.207:.152),trim=w-2*edge
 const length=Math.max(1.412,Math.abs(z-ridge)-(peak-h-.161)/.968+.123)
 const m=i===6?0x645044:s>0?0x958779:0x69635b
 for(let a of [-W,W]){
  poly([[a,bottom-.253,0],[a,top+.138,0],[a,h+length*.119,-length],[a,bottom-.273,-length]],0x97918b,-37,1.438)
  if(detail)box(a-Math.sign(a)*.042,bottom-.103,.022,.092,top-bottom+.187,.108,board)
 }
 if(detail){
  for(let sign of [-1,1])box(sign*(W-edge*.5),bottom,0,edge,top-bottom,.093,m,-37)
  box(0,bottom-.151,0,w,.327,.15,0x665549)
  box(0,top,0,w,.143,.173,0x69543e)
  raggedSash(D,0,b,trim,top-b,n,i,true)
  poly([[-W,top,-.034],[W,top,-.034],[W,top,-length-.132],[-W,top,-length-.132]],0x352d23)
  box(0,b-.073,-1.12,w,.079,2.24,0x6b5951)
  for(let a of [-W+.11,W-.11])tube([a,b+.134,-.073],[a,top,-.31],.063,board,4)
  if(i===5||i===1){
   panel(0,b+.061,-.21,trim*.87,top-b-.13,0x785a41)
   for(let j=0;j<6;j++)panel(-trim*.346+j*trim*.142,b+.063,-.194,.012,top-b-.159,0x3e3022)
  }
 }else{
  panel(0,bottom,.01,w,top-bottom+.166,m)
  panel(0,b,.03,trim,top-b,0x322c27)
 }
 const L=W+.126,q=detail?Math.round(2*L/.091):1
 for(let j=0;j<q;j++){
  const p=(j,k)=>P(-L+2*L*j/q,h-k*.119+(detail?.018*(j%2?1:-1):0),k)
  g.quad(p(j,.176),p(j+1,.176),p(j+1,-length-.173),p(j,-length-.173),-37,(s===1?sheet:rear)[Math.abs(Math.floor(x))%6],.174,.736)
 }
 box(0,h-.107,.102,L*2,.066,.094,dark)
}
export function manorRoof(ctx,F){
 mainSheets(ctx.g,F,ctx.detail)
 for(let q of dormers)dormer(ctx,F,q)
 const {box,tube}=F
 for(let [x,z,w,l,h] of stacks){
  box(x,h-2.147,z,w,2.02,l,0xc8d7dc,-31)
  box(x,h-.16,z,w+.117,.111,l+.124,0x9d6652)
  box(x,h-.053,z,w+.073,.054,l+.082,0x6a5246)
  if(!ctx.detail)continue
  const n=Math.max(1,Math.floor(l/.365))
  for(let j=0;j<n;j++)
   box(x,h+.002,z+l*((j+.5)/n-.5),w*.482,.017,l*.717/n,0x282522)
 }
 if(!ctx.detail)return
 for(let [x,z,len] of [[-12.212,4.24,1.815],[-3.194,4.519,1.069],[-6.714,-5.216,1.869],[-4.775,-5.441,2.354],[8.643,-5.411,2.196]]){
  let h=slope(z)
  F.pole(x,h-.181,z,len,.125,.129,0xb6b9b6,8)
  F.pole(x,h+len-.231,z,.083,.162,.151,0x787777,8)
  F.pole(x,h+len-.141,z,.019,.106,.106,dark,8)
 }
 for(let x of [-15.312,7.728]){
  tube([x,6.199,-7.109],[x-.299,10.051,-7.308],.02,metal)
  for(let y of [8.994,9.637])tube([x-.856,y,-7.307],[x+.401,y,-7.307],.013,dark,4)
 }
}
