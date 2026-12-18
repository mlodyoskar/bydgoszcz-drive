import {fittedFence} from './fittedFence.js'
import {lerp,TAU} from "./util.js"
// Mini pitch between Gersona and Kossaka. In play 12 x 6 metres,
// perimeter fence follows the surveyed 8.2 x 13.7 metre rectangle.
const dark=0x1d2121,white=0xf6f5eb,pine=0x195448,aluminium=0xb6b8b2
const pink=0xb74a41,grass=0x51814e
function hoop(g,F,hi){
 const {box,tube,pole}=F
 box(0,-.091,-.36,.108,2.079,.114,aluminium)
 tube([0,1.574,-.36],[0,2.773,.556],.066,aluminium,6)
 box(0,2.273,.556,1.754,1.026,.041,dark)
 box(0,2.315,.574,1.672,.946,.015,white)
 for(let s of [-1,1]){
  box(s*.26,2.418,.601,.038,.399,.016,dark)
  box(0,2.606+s*.194,.601,.555,.037,.018,dark)
 }
 tube([0,2.431,.588],[0,2.431,.814],.029,dark)
 let pt=(a,r=.237,h=0)=>[r*Math.sin(a),2.453-h,.936+r*Math.cos(a)]
 for(let i=0;i<20;i++){
  const a=i/20*TAU
  tube(pt(a),pt(a+TAU/20),.018,aluminium,6)
  if(hi&&i%2===0)for(let s of [-1,1]){
    tube(pt(a),pt(a+s*.427,.151,.277),.005,white,3)
    tube(pt(a+s*.427,.151,.277),pt(a+s*.69,.142,.399),.005,white,3)
  }
 }
}
function goal(g,F,hi){
 const {box,tube}=F
 for(let s of [-1,1]){
  box(1.507*s,-.053,0,.071,2.093,.082,white)
  for(let i=0;i<5;i++)box(1.507*s,.202+i*.404,0,.073,.202,.084,dark)
  tube([1.507*s,2.019,-.02],[1.507*s,1.959,-.407],.028,white)
  tube([1.507*s,1.959,-.407],[1.507*s,.04,-.611],.023,white)
  tube([1.507*s,.04,-.611],[1.507*s,.04,0],.024,white)
 }
 box(0,2.018,0,3.073,.081,.088,white)
 for(let i=-3;i<=3;i++)box(i*.401,2.014,0,.202,.093,.092,dark)
 tube([-1.51,.05,-.606],[1.51,.05,-.606],.024,white)
 if(!hi)return
 for(let i=1;i<30;i++){
  let x=-1.506+i*.1004
  tube([x,.049,-.611],[x,1.956,-.418],.004,0xe9e9dc,3)
  tube([x,1.956,-.418],[x,2.024,-.017],.004,0xe9e9dc,3)
 }
 for(let i=1;i<=19;i++){
  const y=.047+i*.1,z=-.611+.01*i
  tube([-1.51,y,z],[1.51,y,z],.005,0xbcbeb4,3)
  for(let s of [-1,1])tube([1.51*s,y,z],[1.51*s,y,0],.006,white,3)
 }
}
function netPanel(g,d,F,x,z,X,Z,h,hi){
 const len=Math.hypot(X-x,Z-z),n=Math.ceil(len/2.24)
 const {pole,tube}=F
 fittedFence(g,d,F,x,z,X,Z,n,h+.08,(i,l,r)=>{
   for(let t of i===n-1?[l,r]:[l]){
     const u=lerp(x,X,t),v=lerp(z,Z,t)
     pole(u,-.151,v,h+.209,.031,.029,pine,6)
     pole(u,h+.025,v,.055,.041,.039,dark,5)
   }
   const a=lerp(x,X,l),b=lerp(z,Z,l),A=lerp(x,X,r),B=lerp(z,Z,r)
   for(let y of [.054,h,.5*h])tube([a,y,b],[A,y,B],.015,pine,4)
   if(!hi)return
   for(let y=.226;y<h;y+=.181)tube([a,y,b],[A,y,B],.004,pine,3)
   const count=Math.ceil(len/n/.122)
   for(let j=1;j<count;j++){
     let x0=lerp(a,A,j/count),z0=lerp(b,B,j/count)
     tube([x0,.053,z0],[x0,h,z0],.0049,pine,3)
   }
 },{radius:.051,strength:.59})
}
export function courtFence(g,d,F,hi){
 for(let s of [-1,1])netPanel(g,d,F,s*4.046,-6.766,s*4.046,6.766,2.099,hi)
 netPanel(g,d,F,-4.046,-6.766,2.1,-6.766,2.099,hi)
 netPanel(g,d,F,3.146,-6.766,4.046,-6.766,2.099,hi)
 netPanel(g,d,F,-4.046,6.766,4.046,6.766,2.099,hi)
}
export function court(g,d,F,hi){
 const {P}=F
 g.quad(P(-4.11,.021,-6.84),P(-4.11,.021,6.84),P(4.11,.021,6.84),P(4.11,.021,-6.84),50,white,3.3,1.92)
 g.quad(P(-3.04,.046,-6.038),P(-3.04,.046,6.038),P(3.04,.046,6.038),P(3.04,.046,-6.038),-61,pink,6,3)
 let paint=(x,z,X,Z,h=.068,w=.053,c=white,k=19)=>{
   const a=P(x,0,z),b=P(X,0,Z)
   g.path(a[0],a[2],b[0],b[2],h,w,k,c,2.77)
 }
 paint(0,-5.993,0,-.033,.052,5.984,grass,-61)
 for(let s of [-1,1]){
  let A=F.compose(0,-s*6,s<0?Math.PI:0)
  goal(g,A,hi);hoop(g,A,hi)
  paint(3*s,-6,3*s,6)
  paint(-3,s*6,3,s*6)
  const circle=(r,z,a,b,n)=>{
    for(let i=0;i<n;i++){
     let t=lerp(a,b,i/n),v=lerp(a,b,(i+1)/n)
     paint(Math.cos(t)*r,z+Math.sin(t)*r*s,Math.cos(v)*r,z+Math.sin(v)*r*s,.068)
    }
  }
  circle(1.51,-6*s,0,Math.PI,19)
  circle(1.23,0,0,Math.PI,17)
 }
 paint(-3,0,3,0)
 courtFence(g,d,F,hi)
}
const yellow=0xf1ba26,gray=0x889395,hand=0x353b3a
function arm(F,a,b,c=gray,w=.033,n=7){F.tube(a,b,w,c,n)}
function post(F,x,z,h){
 F.pole(x,-.106,z,h+.108,.073,.068,gray,11)
 F.pole(x,h,z,.112,.071,.011,yellow,9)
 F.pole(x,-.012,z,.155,.14,.118,gray,9)
}
export function machine(g,F,hi,type){
 const {box,pole}=F
 const h=[1.985,2.153,1.713,1.845,1.964][type]
 for(let s of [-1,1])post(F,.187*s,0,h)
 box(0,.468,0,.402,h-.648,.097,0xd4dbd7)
 box(0,h-.238,.0,.426,.074,.109,yellow)
 if(hi)for(let s of [-1,1]){
   const A=F.compose(0,0,s>0?0:Math.PI)
   A.panel(0,h-.412,.055,.294,.13,0x40525d)
   for(let j=0;j<7;j++)A.panel(0,h-.541-j*.044,.057,j%4===0?.194:.282,.009,0x4c5d66)
   A.disk(0,h-.991,.063,.078,0x396070,9)
   A.tube([-.103,h-1.153,.063],[.108,h-1.173,.063],.008,0x263e5a)
 }
 for(let s of [-1,1]){
  const A=F.compose(0,0,s>0?0:Math.PI)
  let support=type===1||type===4
  if(support){
   A.box(0,.521,.677,.413,.085,.383,hand)
   A.box(0,.688,.469,.38,.48,.083,hand)
   arm(A,[0,.57,.721],[0,.331,.143],gray,.072)
   arm(A,[0,1.55,.09],[0,1.891,.648],gray,.057)
   arm(A,[-.431,1.89,.65],[.431,1.89,.65],gray,.039)
   for(let t of [-1,1]){
     arm(A,[.371*t,1.88,.655],[t*.442,1.204,.894],yellow,.039)
     arm(A,[.442*t,1.189,.895],[.217*t,1.189,.894],hand,.028)
     A.disk(.371*t,1.816,.691,.082,hand,10)
   }
  }else if(type===2){
    A.pole(0,.04,.706,.227,.303,.324,gray,16)
    A.pole(0,.268,.706,.059,.327,.323,yellow,16)
    for(let t of [-1,1])arm(A,[t*.171,.899,.079],[t*.392,1.089,.507])
    arm(A,[-.392,1.089,.507],[.392,1.089,.507],hand)
  }else{
    arm(A,[0,.695,.062],[0,.673,.781],gray,.056)
    arm(A,[-.279,.662,.771],[.279,.662,.771],gray,.044)
    for(let t of [-1,1]){
      const z=type===0?.78+t*.183:.713
      arm(A,[.254*t,.277,z],[.254*t,1.406,.72-t*.104],yellow,.04)
      arm(A,[.254*t,1.406,.72-t*.104],[.254*t,1.571,.937],hand,.031)
      A.box(.238*t,.237,z,.19,.05,.444,hand)
      A.box(.238*t,.272,z-.214,.189,.078,.042,yellow)
    }
  }
 }
}
export function bars(g,F,hi){
 const {tube,pole}=F
 for(let [x,z,h] of [[-2.125,-1.34,2.393],[-.508,-1.34,2.394],[1.191,-1.34,2.394],[2.219,-1.34,2.39],[-2.139,1.25,2.397],[-.508,1.25,3.073],[1.192,1.25,3.073],[2.231,1.25,2.39]]){
  pole(x,-.098,z,h+.111,.061,.061,yellow,9)
  pole(x,h,z,.073,.067,.039,hand,7)
  pole(x,.006,z,.126,.127,.106,hand,8)
 }
 for(let z of [-1.34,1.25])for(let [x,X,y] of [[-2.125,-.508,2.167],[-.508,1.191,z>0?2.945:2.271],[1.191,2.22,2.167]])
   tube([x,y,z],[X,y,z],.027,gray,7)
 for(let x of [-2.129,2.223])tube([x,2.225,-1.34],[x,2.225,1.25],.034,gray,7)
 for(let k=0;k<8;k++){
   let z=-1.207+k*.32
   tube([1.193,2.168,z],[2.219,2.168,z],.026,gray,6)
   let h=.291+.26*k
   tube([-2.125,h,-1.34],[-.508,h,-1.34],.024,hand,6)
 }
 for(let x of [-.507,1.189]){
    tube([x,2.257,-1.34],[x,2.257,1.25],.037,gray,7)
    tube([x,2.942,1.25],[x,2.257,.55],.035,yellow,7)
 }
}

