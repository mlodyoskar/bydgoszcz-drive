import {streetCabin} from "./streetCabin.js"
import {rng,clamp,lerp,TAU} from "./util.js"
// Variants share a small library of profiles. u measures right, v forward.
// Half length/width, belt height, roof, rear and front window stations,
// wheelbase, wheel radius and track of the rear glass.
const forms=[
 [2.26,.91,.916,1.461,-1.647,-.852,.363,1.2,1.371,.341,.68],
 [2.05,.866,.918,1.527,-1.924,-1.403,.29,1.134,1.279,.316,.704],
 [2.351,.923,.945,1.535,-2.208,-1.68,.41,1.252,1.436,.344,.713],
 [2.247,.952,1.021,1.687,-2.118,-1.557,.53,1.353,1.376,.376,.741],
 [2.408,.971,1.06,2.095,-2.368,-2.267,.973,1.613,1.536,.366,.861],
 [2.141,.879,.944,1.446,-1.824,-1.061,.355,1.223,1.334,.332,.652]
]
const lacquers=[0x747c80,0x972d26,0x304462,0xedece6,0xc0c0ba,0x233141,0x646363,0xe9e9ea,0x202024,0x24292d,0x586579,0xc2b7a5,0xa6a7a9,0x46484c,0x284138,0x973b27,0xd3d9d8,0x2a2a32,0xc0c1be,0x52505a,0x232e41,0x4e5e6b]
const black=0x181a1d,rubber=0x131318,glass=0x273342,alloy=0xc4c6cf,paint=-25
export function vehicleBounds(type){
  let [L,W]=forms[type]
  return {halfLength:L-.038,halfWidth:W}
}
export function vehicle(g,x,z,ux,uz,seed,running=false,model=-1){
 const first=g.count
 const rand=rng(seed^0xda837da)
 const type=model<0?[0,5,0,1,1,1,2,2,2,3,3,3,4,0,5][Math.floor(rand()*15)]:model
 const [L,W,H,T,v0,v1,v2,v3,B,R,C]=forms[type]
 const van=type===4,estate=type===2||type===3,compact=type===1
 const ink=van&&rand()<.654?0xe9e6d9:lacquers[Math.floor(rand()*lacquers.length)]
 let wheel=-40-(van?3:Math.floor(rand()*3)),plate=-44-Math.floor(rand()*8)
 const p=(u,h,v)=>[x-uz*u+ux*v,h,z+ux*u+uz*v]
 const Q=(a,b,c,d,k=paint,col=ink)=>g.quad(a,b,c,d,k,col)
 const A=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]
 const strip=(a,b,y,z,k=19,c=black)=>Q(a,b,A(b,z,y),A(a,z,y),k,c)
 const box=(u,h,v,w,t,l,c,k=19)=>{
  let a=p(u,h,v)
  g.block(a[0],a[1],a[2],w,t,l,c,k,Math.atan2(ux,-uz))
 }
 const cabin=g.cabins&&g.panes&&streetCabin(g,p,Q,box,A,forms[type],type,ink,seed,running,ux,uz)
 const blackTop=type===3&&rand()<.62
 function front(v){
   const f=Math.max(.0,(v-v3)/(L-v3)),r=Math.max(.0,(v0-v)/(L+v0))
   const neck=Math.max(0,(Math.abs(v)-L+.244)/.244)
   const belt=H+.048*(1-(v/L)**2)-f*f*.184-r*r*.063
   let w=W-neck*neck*.146-.015*(v/L)**2
   return {w,belt,cap:belt+.039}
 }
 const stations=[-L,-L+.061,-L+.24,v0,v3,-B,B,-.28,L-.374,L-.114,L-.047,L]
 for(let s of [-1,1])for(let i=0;i<=6;i++){
   stations.push(s*B+Math.cos(Math.PI*i/6)*(R+.045))
 }
 stations.sort((x,y)=>x-y)
 const arched=v=>{
   const dx=Math.abs(Math.abs(v)-B)
   return dx>R+.044?.174:Math.max(.175,R+Math.sqrt(Math.max(0,(R+.025)**2-dx**2)))
 }
 const shell=(v,s)=>{
   const {w,belt:h,cap}=front(v)
   const low=arched(v)
   return [p((w-.046)*s,low,v-Math.sign(v)*Math.max(0,Math.abs(v)-L+.18)*.33),p(w*s,h-.097,v),p((w-.029)*s,h,v),p((w-.094)*s,cap,v),p(0,cap+.041,v)]
 }
 for(let i=1;i<stations.length;i++){
   let l=stations[i-1],r=stations[i]
   if(r-l<.00005)continue
   for(let s of [-1,1]){
    let a=shell(l,s),b=shell(r,s)
    const levels=cabin&&l>=v0&&r<=v3?3:4
    for(let j=0;j<levels;j++){
      Q(a[j],b[j],b[j+1],a[j+1])
    }
    const mid=Math.abs((r+l)*.5)
    let w=front(l).w,W1=front(r).w
    let arch=mid>=B-R-.11&&mid<=B+R+.11
    if(arch||estate||van){
      let l1=p((w-.016)*s,arched(l)-.026,l),r1=p((W1-.016)*s,arched(r)-.026,r)
      Q(l1,r1,p((W1-.014)*s,arched(r)+.016,r),p((w-.014)*s,arched(l)+.016,l),19,type>=3?black:ink)
    }
   }
 }
 Q(p(-W*.84,.196,-L),p(W*.84,.196,-L),p(W*.84,.196,L),p(-W*.84,.196,L),19,black)
 for(let s of [-1,1]){
   const f=s===1,unit=f?(type===1||type===3||type===5?-55:-53):-54
   const {w,belt:h,cap}=front(s*L)
   const face=(u,y,r=.005)=>p(u,y,s*(L+r))
   const patch=(u,v,y,Y,k,m,r=.005)=>{
     Q(face(-u*s,y,r),face(-v*s,y,r),face(-v*s,Y,r),face(-u*s,Y,r),k,m)
   }
   for(let i of [-1,1]){
     let a=shell(s*L,i)
     Q(a[0],a[1],face(0,h-.097,0),face(0,.177,0))
     Q(a[1],a[2],a[3],face(0,h-.097,0))
     g.tri(a[3],a[4],face(0,h-.097,0),paint,ink)
   }
   patch(-w+.033,w-.033,.177,.267,19,black)
   if(f){
    patch(-w+.047,w-.047,.275,.396,-52,0xc8cccf)
    patch(-.386,.386,h-.204,h-.008,-52,0xeeeeee)
    patch(-.383,.383,h-.023,h-.009,19,alloy,.01)
    if(cabin){
      // A recessed lower intake, louvres and contrasting front lip.
      const chrome=type===3?0xbcc0c3:0x858990
      for(let j=0;j<4;j++)patch(-.37+j*.013,.37-j*.013,h-.058-.041*j,h-.049-.041*j,19,chrome,.012)
      patch(-w+.048,w-.048,.249,.268,19,chrome,.012)
      for(const sign of [-1,1]){
       const u=(w-.168)*sign
       patch(u-.089,u+.089,.304,.334,19,0x24303a,.015)
       patch(u-.071,u+.071,.303,.315,19,0xb7bdc3,.017)
       const l=sign*.29,k=sign*.38
       Q(face(l,h-.225,.011),face(l+sign*.024,h-.225,.012),face(k,h-.017,.012),face(k-sign*.018,h-.017,.012),19,chrome)
      }
    }
   }else{
    patch(-w+.057,w-.057,.251,.281,19,black)
    patch(-.321,.321,.403,.606,19,0x24252a)
   }
   const y=f?.401:.446
   patch(-.281,.281,y-.009,y+.13,19,black,.012)
   patch(-.268,.268,y,y+.113,plate,0xffffff,.017)
   const badge=(u,y,r=.021)=>face(u,h-.113+y,r)
   for(const sign of [-1,1]){
     Q(badge(0,-.045),badge(sign*.071,0),badge(sign*.061,.023),badge(0,.039),19,0xc0c7ca)
     g.tri(badge(0,-.021,.024),badge(sign*.047,.01,.024),badge(0,.018,.024),19,0x24343f)
   }
   for(let side of [-1,1]){
    let u=side*w,edge=f?.406:.364,y=h-(f?.166:.172)
    let a0=face(edge*side,y,.021),a1=face(u,y+.023,.011)
    let a2=face(u,y+.16,.011),a3=face((edge-.04)*side,y+.11,.022)
    g.quad(a0,a1,a2,a3,unit,0xffffff,.609,1)
    const ix=running?f?-27:-28:19,m=f?0xfffce5:0xb81911
    if(running)Q(A(a0,a3,.665),A(a1,a2,.668),A(a1,a2,.809),A(a0,a3,.811),ix,m)
    const {w:b}=front(s*(L-.21))
    const b0=p((b+.004)*side,y+.074,(L-.211)*s),b1=p((b-.016)*side,y+.18,(L-.211)*s)
    const ix0=front(s*(L-.106))
    let l0=p((ix0.w+.011)*side,y+.053,(L-.102)*s)
    let l1=p((ix0.w+.013)*side,y+.168,(L-.102)*s)
    g.quad(a1,l0,l1,a2,unit,f?0xe9eef3:0x9e5948,.196,1,0,.609)
    g.quad(l0,b0,b1,l1,unit,f?0xe9eef3:0x9e5948,.195,1,0,.805)
    if(!f)patch(side*(w-.24),side*(w-.108),.309,.344,19,0xaf1b0e,.014)
   }
   // The glass is recessed within a continuous painted surround.
   let l=f?v3:v0,r=f?v2:v1
   const a=shell(l,-1)[3],b=shell(l,1)[3],d=p(-C,T-.033,r),c=p(C,T-.033,r)
   let lower0=A(a,b,.054),lower1=A(a,b,.946),upper0=A(d,c,.057),upper1=A(d,c,.943)
   if(van&&!f)Q(a,b,c,d)
   else{
     Q(a,lower0,upper0,d)
     Q(lower1,b,c,upper1)
     const left=A(lower0,upper0,.057),right=A(lower1,upper1,.057)
     Q(lower0,lower1,right,left,19,black)
     if(cabin)cabin.wind(left,right,upper1,upper0,f)
     else Q(left,right,upper1,upper0,-22,glass)
     // Upper seal.
     Q(upper0,upper1,A(upper1,lower1,.053),A(upper0,lower0,.053),19,black)
   }
   Q(d,c,p(C-.067,T+.012,r),p(-C+.067,T+.012,r),blackTop?19:paint,blackTop?black:ink)
   if(!f&&running)box(0,T-.078,v1-.043,.316,.023,.052,0xce160c,-28)
 }
 for(let s of [-1,1]){
   let a=shell(v0,s)[3],b=shell(v3,s)[3],c=p(C*s,T-.033,v2),e=p(C*s,T-.033,v1)
   const top=t=>A(e,c,t),bottom=t=>A(a,b,t)
   const split=van?.595:.523
   const frame=[0,.091,split-.042,split+.037,.963,1]
   for(let i=1;i<frame.length;i++){
     let l=frame[i-1],r=frame[i]
     const q=bottom(l),w=bottom(r),t=top(r),u=top(l)
     const inside=i===2&&!van||i===4
     const panel=inside?-22:i===3?19:paint
     if(inside&&cabin)cabin.pane(q,w,t,u,i===4?-63:-64)
     else Q(q,w,t,u,panel,inside?glass:i===3?black:ink)
     if(inside){
       Q(q,w,A(w,t,.039),A(q,u,.039),19,alloy)
       Q(u,t,A(t,w,.057),A(u,q,.057),19,black)
     }
   }
   // Front and rear quarter panel between the cabin sill and the beltline.
   for(let i=1;i<stations.length;i++){
    let l=stations[i-1],r=stations[i]
    if(l<v0||r>v3||r-l<.00005)continue
    Q(shell(l,s)[3],shell(r,s)[3],bottom((r-v0)/(v3-v0)),bottom((l-v0)/(v3-v0)))
   }
   let rail=blackTop?black:ink,k=blackTop?19:paint
   let roofL=p(s*C,T-.033,v1),roofR=p(s*C,T-.033,v2)
   let L0=p(s*(C-.067),T+.012,v1),R0=p(s*(C-.067),T+.012,v2)
   Q(roofL,roofR,R0,L0,k,rail)
   Q(L0,R0,p(0,T+.028,v2),p(0,T+.028,v1),k,rail)
   if(estate)box(s*(C-.119),T+.03,(v1+v2)/2,.048,.045,(v2-v1)*.86,0x8e969e)
   box(s*(W-.041),H-.048,(v3+v0)/2,.027,.022,(v3-v0)*.964,type===3?alloy:black)
   let u=W-.007
   const P=(v,h)=>p(s*(u+.014),h,v)
   Q(P(-.216,.249),P(-.205,.249),P(-.204,H-.05),P(-.216,H-.05),19,black)
   Q(P(.981,.249),P(.993,.249),P(1.023,H-.062),P(1.012,H-.061),19,black)
   Q(P(-B+R,.207),P(B-R,.207),P(B-R,.239),P(-B+R,.239),19,black)
   for(let v of [-.031,-.933])box(s*W,H-.117,v,.034,.032,.168,black)
   if(cabin)cabin.mirror(s)
   else{
    box(s*(W+.011),H+.122,v3-.363,.217,.092,.127,ink,paint)
    box(s*(W+.019),H+.121,v3-.435,.199,.071,.011,black)
   }
   for(let f of [-1,1]){
     let r=R,v=f*B
     const sidewall=alpha=>p((W+.012)*s,R+Math.sin(alpha)*r,v+Math.cos(alpha)*r)
     const inner=alpha=>p((W-.217)*s,R+Math.sin(alpha)*r,v+Math.cos(alpha)*r)
     const mid=p((W+.014)*s,R,v)
     let n=14
     for(let i=0;i<n;i++){
       let lo=TAU*i/n,hi=TAU*(i+1)/n
       let b=sidewall(lo),c=sidewall(hi)
       Q(b,c,inner(hi),inner(lo),19,rubber)
       g.v(mid,.5,.5,0xffffff,wheel)
       g.v(b,.5+.487*Math.cos(lo),.5+.487*Math.sin(lo),0xffffff,wheel)
       g.v(c,.5+.487*Math.cos(hi),.5+.487*Math.sin(hi),0xffffff,wheel)
     }
   }
 }
 ;(g.curves??=[]).push([first,g.count])
 return {type,length:L*2,ink,halfLength:L-.038,halfWidth:W}
}
