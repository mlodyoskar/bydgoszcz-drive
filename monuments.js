import {TAU,lerp,hash,rng} from "./util.js"
// Bronze studies built from bands of varying elliptical sections. The ribs
// deliberately keep their sharp-edged, hand-chiselled highlights.
export function form(F,sections,c,n=8,tile=19){
 let prev=null
 for(let [x,y,z,rx,rz,a=0] of sections){
   let t=[]
   for(let i=0;i<n;i++)t.push([x+rx*Math.cos(i*TAU/n+a),y,z+rz*Math.sin(i*TAU/n+a)])
   if(prev)for(let i=0,j=n-1;i<n;j=i++){
     if(rx===0&&rz===0)F.poly([prev[j],prev[i],t[i]],c,tile)
     else if(prev[i][0]===prev[j][0]&&prev[i][2]===prev[j][2])F.poly([prev[i],t[i],t[j]],c,tile)
     else F.poly([prev[j],prev[i],t[i],t[j]],c,tile)
   }
   prev=t
 }
}
// Monument to the Struggle and Martyrdom of the Bydgoszcz Land.
export function memorial(F,detail){
 const {box,poly,tube,pole}=F
 let metal=0x5c655c,dark=0x3c4742,green=0x586859
 box(0,-.394,0,6.127,.629,5.324,0xb5b0aa,-34)
 box(0,.224,0,5.579,.213,4.841,0xc0bcb2,-34)
 for(let j=0;j<7;j++)box((j-3)*.645,.419,0,.634,.901,3.396,j%2?0xa9a397:0xbab5ac,-34)
 box(0,1.3,0,4.529,.041,3.494,0x696964)
 form(F,[[0,1.334,0,1.771,1.301],[.13,2.1,0,1.839,1.284,.13],[0,4.777,-.2,1.507,1.037,-.31],[.193,6.629,-.371,1.991,.831],[0,7.287,-.488,.136,.292]],dark,9,-34)
 for(let [x,z,r,h,c] of [[-1.026,-.036,.112,5.923,metal],[.173,-.913,3.17,6.32,green],[1.098,.25,.816,5.31,green],[-.147,.882,-.43,5.293,metal]]){
   let A=F.compose(x,z,r)
   let y=1.334+h
   form(A,[[-.258,1.337,0,.582,.5],[.134,y-3.231,.117,.703,.536,.262],[-.125,y-1.975,.135,.685,.461,-.13],[0,y-1.046,.183,.893,.59],[.206,y-.775,.107,.301,.297]],c,7,-34)
   form(A,[[.114,y-1.162,.25,.281,.339],[.065,y-.698,.406,.316,.311],[.14,y-.096,.369,.393,.366],[.119,y+.065,.281,.303,.293],[.035,y+.122,.28,0,0]],c,7)
   A.poly([[.041,y-.244,.711],[.196,y-.543,.817],[.271,y-.497,.61]],0x787962)
   if(detail){
    for(let i=-1;i<=1;i+=2){
     A.tube([.123+i*.057,y-.366,.692],[.134+i*.237,y-.297,.606],.043,dark,5)
     A.tube([.134+i*.086,y-.26,.69],[.121+i*.243,y-.192,.607],.05,c,4)
    }
    A.tube([-.007,y-.634,.671],[.176,y-.596,.683],.037,dark,4)
    for(let j=0;j<6;j++){
      let u=j*.209-.644
      A.tube([u+.342,y-3.27,.516-u*u*.36],[u-.196,y-2.147,.592-u*u*.37],.071,dark,4)
    }
   }
   for(let side of [-1,1]){
    let X=side*(side>0?1.09:1.236),Y=side>0?y+.826:y+.04
    if(z>.8&&side>0){
     A.tube([.419,y-1.404,.379],[1.366,y-.924,.623],.268,c,5)
     A.tube([1.37,y-.917,.602],[2.102,y-1.196,.892],.204,green,5)
    }else{
     form(A,[[side*.539,y-1.893,.177,.428,.373],[side*.994,y-.63,.215,.376,.361],[X,Y,.395,.128,.249],[X,Y+.28,.481,.169,.186],[X+.11,Y+.385,.484,0,0]],c,6,-34)
     if(detail)for(let j=0;j<4;j++)A.tube([X+j*.062-.082,Y+.143,.53],[X+j*.071-.061,Y+.42-j*.032,.564],.046,c,4)
    }
   }
 }
 box(.563,.365,1.95,.709,.527,.218,0x41494b)
 for(let j=0;j<8;j++){
    let u=j*.142-1.67
    pole(u,.428,1.986,.175,.057,.058,j%3?0xa42122:0xd9d3bb,6)
    pole(u,.59,1.986,.041,.067,.039,0xb49967,6)
 }
}
export function fountain(F,detail){
 let stone=0xb7b5b2,slate=0x918e8d,bronze=0x436156,patina=0x628076
 const {box,poly,pole,tube}=F
 let edge=[[1.27,1.242],[1.823,.754],[1.823,-.754],[1.27,-1.242],[-1.27,-1.242],[-1.82,-.754],[-1.82,.754],[-1.27,1.242]]
 for(let j=0,i=edge.length-1;j<edge.length;i=j++){
   let [x,z]=edge[i],[X,Z]=edge[j],w=Math.hypot(X-x,Z-z)
   let B=F.compose((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x))
   B.box(0,-.384,0,w+.089,.641,.231,slate,-34)
   B.box(0,.231,0,w+.109,.131,.299,stone,-34)
   B.tube([-w*.5,.373,0],[w*.5,.373,0],.136,stone,8)
 }
 poly(edge.map(([x,z])=>[x,.28,z]),0x526555,-21)
 pole(0,.154,0,.756,.542,.491,slate,8,-34)
 pole(0,.778,0,.308,.611,.856,stone,12,-34)
 pole(0,1.079,0,.319,.856,.862,stone,12,-34)
 pole(0,1.379,0,.074,.903,.902,slate,12)
 pole(0,1.413,0,.008,.882,.001,0x455356,12,-21)
 box(0,1.426,0,.697,.147,.697,stone)
 box(0,1.567,0,.491,1.327,.491,slate,-34)
 box(0,2.776,0,.609,.161,.609,stone)
 box(0,2.923,0,.801,.119,.801,slate)
 for(let j=0;j<4;j++){
  const B=F.compose(0,0,j*Math.PI*.5)
  B.box(0,1.639,.26,.372,1.005,.071,stone)
  B.box(0,1.071,.839,.105,.113,.223,bronze)
  if(detail){
    for(let i=0;i<8;i++){
     let t=i/8,s=(i+1)/8
     B.tube([0,1.12-.849*t*t,.951+.291*t],[0,1.12-.849*s*s,.951+.291*s],.015,0x95afb3)
    }
  }
 }
 for(let [x,y,z,a] of [[.126,3.06,-.061,.6],[-.187,2.981,.085,-2.61]]){
   let B=F.compose(x,z,a)
   form(B,[[0,y,0,.169,.122],[.047,y+.162,0,.121,.142],[-.107,y+.41,.058,.143,.137],[-.126,y+.452,.08,.105,.066]],bronze)
   form(B,[[-.139,y+.42,.103,0,0],[-.182,y+.514,.117,.112,.128],[-.151,y+.618,.089,.092,.096],[-.149,y+.664,.102,0,0]],patina)
   B.tube([0,y+.021,0],[.231,y+.074,.174],.085,bronze)
   B.tube([.206,y+.093,.191],[.227,y-.105,.241],.055,bronze)
   B.tube([-.064,y+.391,.112],[.197,y+.242,.133],.047,patina)
   B.tube([.19,y+.237,.135],[.104,y+.017,.181],.041,bronze)
 }
 tube([.106,3.122,.226],[-.333,3.27,.247],.097,greenBronze)
 tube([-.331,3.247,.245],[-.341,3.466,.247],.048,greenBronze)
 tube([-.377,3.453,.24],[-.222,3.493,.281],.063,patina)
}
const greenBronze=0x536e61
