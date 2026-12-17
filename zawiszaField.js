import {turn,centre,inside} from './zawiszaGrade.js'
import {TAU} from './util.js'
const white=0xf5f4e3,blue=0x539fe1,navy=0x355d90,ink=0x405257
// Stadium plan in local metres. The straight portions of each lane are
// tangent to the semicircles at ±42.195 m from the centre of the pitch.
function racetrack(g,F,detail){
 const {P}=F
 function stripe(radius,x,z,y,w,m,n=72,a=-Math.PI*.5,b=Math.PI*.5){
  const pt=(j,k)=>P(x+Math.sin(j)*k,y,z+Math.cos(j)*k)
  let A=pt(a,radius),B=pt(a,radius+w)
  for(let i=1;i<=n;i++){
   let t=a+(b-a)*i/n,U=pt(t,radius),V=pt(t,radius+w)
   g.quad(A,B,V,U,19,m)
   A=U;B=V
  }
 }
 function strip(x,z,X,Z,w,y,color,tile=19){
  let dx=X-x,dz=Z-z,length=Math.hypot(dx,dz)
  let u=-dz*w/(length*2),v=dx*w/(length*2)
  g.quad(P(x-u,y,z-v),P(X-u,y,Z-v),P(X+u,y,Z+v),P(x+u,y,z+v),tile,color,length/3.75,w/3.75)
 }
 const rectangle=(x,z,X,Z,y,m,tile=19)=>strip(x,(z+Z)/2,X,(z+Z)/2,Z-z,y,m,tile)
 // Concrete apron extends under the front rail of the first row.
 rectangle(centre-inside-.41,-turn,centre+inside+.41,turn,.015,navy)
 for(let s of [-1,1]){
  const a=s<0?Math.PI*.5:-Math.PI*.5
  const z=s*turn
  let n=detail?72:31
  for(let i=0;i<n;i++){
   let u=a+Math.PI*i/n,v=u+Math.PI/n
   g.tri(P(centre,.015,z),P(centre+Math.sin(u)*(inside+.48),.015,z+Math.cos(u)*(inside+.48)),P(centre+Math.sin(v)*(inside+.48),.015,z+Math.cos(v)*(inside+.48)),19,navy)
  }
  stripe(0.001,0,z,.037,37.472,0x939c9e,n,a,a+Math.PI)
  stripe(37.46,0,z,.052,10.05,blue,n,a,a+Math.PI)
  rectangle(s*37.364,-turn,s*47.51,turn,.054,blue)
  for(let j=0;j<=8;j++){
   let r=37.559+j*1.22
   stripe(r,0,z,.071,.061,white,n,a,a+Math.PI)
   strip(s*(r+.031),-turn,s*(r+.031),turn,.061,.072,white)
  }
  stripe(37.369,0,z,.084,.144,0xd1d4ce,n,a,a+Math.PI)
  strip(s*37.435,-turn,s*37.435,turn,.126,.083,0xc0c6c6)
  if(detail){
   for(let j=1;j<=7;j++){
    let alpha=(j*7.665)/(37.559+j*1.22)
    let r=37.559+j*1.22
    strip(s*Math.cos(alpha)*r,s*(turn+Math.sin(alpha)*r),s*Math.cos(alpha)*(r+1.224),s*(turn+Math.sin(alpha)*(r+1.224)),.081,.095,white)
   }
   for(let x of [-16.271,16.271])strip(x,s*52.8,x,s*75.227,1.399,.047,blue)
   rectangle(-33.423,s*55.133,33.423,s*56.519,.059,0x659bc2)
   rectangle(-31.175,s*60.875,31.175,s*62.023,.064,0x6097bd)
   rectangle(-16.28,s*67.248,16.28,s*70.712,.071,0x659ac7)
  }
 }
 // The west 100 m straight continues beyond the bend. Side tracks and
 // sand pits echo the athletics apparatus visible in the orthophoto.
 rectangle(-47.652,-62.047,-37.49,59.347,.091,blue)
 for(let j=0;j<=8;j++)strip(-37.593-j*1.22,-62.047,-37.593-j*1.22,59.347,.067,.111,white)
 for(let z of [-58.144,42.01,52.153])strip(-47.654,z,-37.481,z,.085,.118,white)
 for(let z of [-40.21,21.263]){
  rectangle(-58.876,z-8.94,-49.139,z+.713,.073,0xcdbb95)
  rectangle(-58.656,z-8.733,-49.355,z+.488,.084,0xf5d9a2)
 }
 for(let x of [-55.792,-52.615]){
  strip(x,-39.628,x,21.53,1.43,.062,blue)
  for(let k of [-.691,.691])strip(x+k,-39.628,x+k,21.53,.061,.082,white)
 }
 rectangle(-37.37,-turn,37.37,turn,.076,0x637b3e)
 // Alternating cuts in the grass, both penalty areas and the arcs are
 // separate surfaces. The field lines are 11 cm wide.
 for(let j=0;j<16;j++)rectangle(-34.268,-52.71+j*6.589,34.268,-52.71+(j+1)*6.589,.095,j%2?0xa9d67d:0x9cb861,15)
 strip(-34,0,34,0,.113,.123,white)
 stripe(9.095,0,0,.127,.11,white,53,0,TAU)
 stripe(.001,0,0,.127,.163,white,12,0,TAU)
 for(let side of [-1,1]){
  let z=side*52.5
  strip(34*side,-52.5,34*side,52.5,.112,.129,white)
  strip(-34,z,34,z,.112,.128,white)
  stripe(.001,0,side*41.5,.131,.142,white,10,0,TAU)
  for(let [w,t] of [[20.16,16.5],[9.16,5.5]]){
   let Z=z-side*t
   strip(-w,Z,w,Z,.111,.128,white)
   for(let s of [-1,1])strip(s*w,Z,s*w,z,.111,.128,white)
  }
  let a=side<0?0:Math.PI,b=Math.acos(5.5/9.15)
  stripe(9.093,0,side*41.5,.127,.111,white,25,a-b,a+b)
  for(let s of [-1,1]){
   let t=s===1?(side===-1?-Math.PI*.5:Math.PI):(side===-1?0:Math.PI*.5)
   stripe(.94,s*34,z,.127,.11,white,9,t,t+Math.PI*.5)
  }
 }
}
function nets(W,detail){
 let {pole,tube,box}=W
 for(let x of [-3.66,3.66]){
  pole(x,.118,0,2.44,.062,.062,white,7)
  pole(x,.106,2.132,2.482,.032,.031,ink,6)
  tube([x,2.56,0],[x,2.392,1.781],.037,white)
  tube([x,2.393,1.78],[x,.13,2.09],.029,white)
  if(detail){
   for(let j=0;j<14;j++){
    let h=.168+j*.158
    tube([x,h,0],[x,h,2.103-h*.124],.008,white,3)
   }
   for(let j=1;j<=9;j++){
    let z=j*.197
    tube([x,.129,z],[x,2.47,z*.884],.008,white,3)
   }
   box(x,.119,1.03,.047,.046,2.09,white)
  }
 }
 tube([-3.66,2.566,0],[3.66,2.566,0],.061,white,7)
 if(!detail)return
 for(let j=0;j<=37;j++){
  let x=7.32*(j/37-.5)
  tube([x,2.541,0],[x,2.383,1.791],.009,white,3)
  tube([x,2.383,1.791],[x,.151,2.106],.009,white,3)
 }
 for(let j=0;j<=13;j++){
  let h=.172+j*.168,z=2.095-h*.127
  tube([-3.66,h,z],[3.66,h,z],.007,white,3)
 }
}
export function pitch(g,F,detail){
 racetrack(g,F,detail)
 nets(F.compose(0,52.5),detail)
 nets(F.compose(0,-52.5,Math.PI),detail)
 if(!detail)return
 for(let x of [-34,34])for(let z of [-52.5,52.5]){
  F.pole(x,.139,z,1.571,.018,.018,white,5)
  F.poly([[x,1.68,z],[x+.414,1.497,z+.129],[x,1.335,z]],0xffcf3c)
 }
 F.box(17.13,.098,-63.762,9.391,.772,4.209,0xb64c43)
 F.box(17.13,.856,-63.762,9.43,.129,4.247,0xcd5652)
 for(let x of [12.69,21.57])F.pole(x,.121,-61.36,5.1,.059,.059,white,6)
 F.box(-10.59,.131,62.567,5.164,.824,3.674,0xda5552)
}
