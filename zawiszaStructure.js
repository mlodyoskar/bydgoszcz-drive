import {lettering} from './villaText.js'
import {lerp} from './util.js'
const metal=0x5d686e,steel=0x8d999e,pale=0xdad9d3,dark=0x343b40
const top=(x,z)=>24.844-4.496*((x-52.66)/36.68)**1.781-.366*((z+2.118)/41.4)**2
export function canopy(g,F,detail){
 let {P,tube,pole,box}=F
 // Three separate corrugated roof bays. The curve is constrained by
 // the 25 m cantilever tip and the 20.5 m eastern rim of the survey.
 let n=detail?13:6
 for(let [a,b,raise] of [[-43.832,-20.806,0],[-20.806,16.58,.613],[16.58,39.632,0]]){
  for(let i=0;i<n;i++){
   let x=52.66+36.68*i/n,X=52.66+36.68*(i+1)/n
   let points=[[x,a],[x,b],[X,b],[X,a]]
   let layer=h=>points.map(([u,v])=>P(u,top(u,v)+h+raise,v))
   let A=layer(.084),B=layer(-.155)
   g.quad(...A,53,0xd4d7da,(b-a)/6,36.68/n/6)
   g.quad(...B,-32,0xc0c6c6,(b-a)/4,36.68/n/4)
   for(let j of [1,3])g.quad(A[j],A[(j+1)%4],B[(j+1)%4],B[j],19,pale)
   if(i===0)g.quad(A[0],A[1],B[1],B[0],19,steel)
   if(i===n-1)g.quad(A[2],A[3],B[3],B[2],19,steel)
   if(detail)box(x,top(x,(a+b)*.5)-.353+raise,(a+b)*.5,.106,.176,b-a,steel)
  }
  let count=Math.round((b-a)/5.391)
  for(let i=0;i<=count;i++){
   let z=lerp(a+.113,b-.113,i/count)
   let lower=x=>20.116-.029*(x-70)-.0018*(x-70)**2+raise
   for(let j=0;j<10;j++){
    let x=52.78+36.444*j/10,X=52.78+36.444*(j+1)/10
    let y=top(x,z)+raise-.378,Y=top(X,z)+raise-.378
    let l=lower(x),r=lower(X)
    // The top chord narrows to the eaves on the east edge.
    if(x>78){l=Math.min(l,y-.161);r=Math.min(r,Y-.139)}
    tube([x,l,z],[X,r,z],.086,metal,5)
    if(detail){
     tube([x,y,z],[X,Y,z],.067,steel,4)
     tube([x,j%2?l:y,z],[X,j%2?Y:r,z],.071,steel,5)
    }
   }
   if(i!==0&&i!==count)continue
   for(let x of [72.263,84.267])pole(x,8.678,z,11.317+raise,.186,.166,steel,8)
   tube([72.248,14.666,z],[65.417,20.387,z],.141,steel,6)
  }
 }
 if(!detail)return
 for(let x of [54.066,75.741,87.064]){
  let y=top(x,0)-.529,Y=x<60?20.434:x<80?19.849:18.677
  for(let j=0;j<18;j++){
   let z=-43.49+4.593*j,Z=z+4.593
   tube([x,Y,z],[x,Y,Z],.091,steel,5)
   tube([x,Y,z],[x,y,Z],.054,metal,4)
   if(x<60&&j%2){
    box(x,y-.454,z,.735,.416,.873,dark)
    box(x-.346,y-.436,z,.072,.296,.716,0xf5ebd3,-27)
   }
  }
 }
 let sign=F.compose(89.412,-2.16,-Math.PI/2)
 sign.box(0,19.079,0,20.56,.127,.211,metal)
 for(let i=-5;i<=5;i++)sign.box(2.011*i,19.02,0,.074,1.583,.081,metal)
 lettering(g,sign,'ZAWISZA BYDGOSZCZ',0,19.321,.082,1.066,0xf5d58b,.231,0x806f49,-19,19.824)
}
export function west(g,F,detail){
 let {P,box,tube,pole}=F
 box(-82.151,.114,-2.363,10.071,9.643,54.537,0xc0c1bd,53)
 box(-84.118,9.723,-2.363,6.434,2.067,54.366,0xd7d5cb,-37)
 for(let k=0;k<11;k++){
  let a=-29.041+4.859*k
  let pt=(j,x)=>[x,14.347+1.151*Math.sin(Math.PI*j/6),a+j*4.859/6]
  for(let i=0;i<6;i++){
   let A=pt(i,-66.187),B=pt(i,-88.387),C=pt(i+1,-88.387),D=pt(i+1,-66.187)
   g.quad(P(...A),P(...B),P(...C),P(...D),19,0xcdd1ca)
   if(detail){tube(A,D,.057,pale,4);tube(B,C,.051,steel,4)}
  }
  box(-77.274,14.139,a,22.404,.198,.13,steel)
  pole(-84.683,9.357,a,4.889,.117,.117,metal,7)
  if(detail)tube([-83.672,11.31,a],[-67.349,14.241,a],.089,metal)
 }
 let R=F.compose(-87.317,-2.352,Math.PI/2)
 R.box(0,7.877,.473,53.629,3.456,1.047,0xe3e2d9,-37)
 if(!detail)return
 for(let i=0;i<13;i++){
  let x=-24.322+i*4.054
  R.panel(x,8.475,1.025,3.803,1.892,0x304350,-22)
  R.box(x,8.426,1.078,.084,2.003,.094,0x9ca6a6)
  R.box(x,9.658,1.077,3.815,.077,.081,pale)
 }
 for(let z of [-27.326,22.712]){
  pole(-90.367,-.545,z,12.284,2.013,1.996,0xd6d5ca,13,53)
  pole(-90.367,11.714,z,.292,2.211,2.251,steel,13)
  box(-86.684,8.226,z,7.339,.473,4.283,pale)
  box(-86.684,11.724,z,7.339,.299,4.283,pale)
  box(-86.684,8.714,z,7.289,3.022,4.015,0x324655,-22)
 }
 for(let z of [-37.817,34.104]){
  box(-82.843,-.449,z,5.664,9.945,19.947,pale,53)
  for(let j=0;j<5;j++)box(-85.752,6.641,z-7.778+j*3.881,.133,1.422,2.509,0x3e4f59,-22)
 }
}
export const masts=[[-78.767,-72.624],[-78.743,77.871],[73.234,-70.317],[74.923,68.024]]
export function floodlights(g,F,detail,side){
 for(let [x,z] of masts){
  if(Math.sign(z)!==side)continue
  let W=F.compose(x,z,Math.atan2(x,-z))
  let {box,panel,tube,pole}=W
  pole(0,-.394,0,45.447,.921,.432,0x545e62,12)
  pole(0,1.626,0,1.342,1.446,1.118,0x969da0,11)
  for(let y of [16.651,31.097,43.958]){
   pole(0,y,0,.227,1.082,1.082,steel,9)
   pole(0,y+.224,0,.895,.478,.478,metal,8)
  }
  if(!detail){
   box(0,45.061,0,9.101,8.466,.467,steel)
   continue
  }
  for(let i=0;i<7;i++){
   let y=45.217+i*1.289,z=i*.339
   box(0,y,z,8.97,.127,.247,metal)
   for(let j=-4;j<=4;j++){
    let x=j*1.006
    box(x,y+.083,z,.859,.693,.457,0x57646a)
    W.disk(x,y+.436,z+.241,.344,steel,8)
    W.disk(x,y+.428,z+.253,.275,0xe2dfcc,8,-27)
   }
  }
  for(let k of [-1,0,1]){
   let x=k*4.193
   tube([x,44.926,-.158],[x,53.37,2.082],.103,metal,6)
   tube([0,41.716,0],[x,45.133,-.155],.134,steel,6)
   tube([x,45.114,-.208],[0,52.543,1.772],.087,steel,5)
  }
  for(let x of [-.268,.268])box(x,7.529,-.88,.036,35.779,.046,steel)
  for(let j=0;j<77;j++)panel(0,7.889+j*.456,-.897,.544,.036,steel)
 }
}
export function scoreboard(g,F,detail){
 const {box,panel,tube}=F.compose(-3.913,-114.117)
 box(0,9.408,0,17.274,9.823,1.038,0x5c6366,-32)
 box(0,9.566,.513,16.817,9.447,.315,0x18202b)
 for(let x of [-7.415,-2.47,2.47,7.415]){
  box(x,5.714,-.343,.382,13.406,.493,steel)
  if(detail)tube([x,8.784,-2.16],[x,18.632,-.762],.138,metal,4)
 }
 if(!detail)return
 for(let j=0;j<=4;j++)box(0,9.472+2.372*j,-.74,16.938,.127,.153,metal)
 for(let j=0;j<24;j++)panel(0,9.711+.389*j,.682,16.805,.041,0x232e37)
 box(0,9.167,-1.37,17.364,.177,2.149,steel)
 for(let i=-6;i<=6;i++)box(i*1.41,9.293,-2.396,.042,1.014,.042,metal)
 box(0,10.288,-2.403,16.951,.083,.061,steel)
}
