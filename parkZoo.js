import {cafePart} from './cafeFurniture.js'
import {markPart} from "./fittings.js"
import {milk,wood,steel,metal,oak,ash,side,grade,facade,palings,bench,placard} from './parkSite.js'
import {aquarium} from './parkAquarium.js'
import {lettering} from './villaText.js'
import {pavers} from './villaShop.js'
import {bush} from './wood.js'
const eave=7.812,ivory=0xffe6bd,terra=0xca7358,clay=0xffb29a,painted=0xb17a52
const wall=(g,F,A,B,H,color,tile,lights,detail,window=milk)=>{
 let W=side(F,...A,...B),w=Math.hypot(B[0]-A[0],B[1]-A[1])
 facade(g,W,detail,w,H,color,tile,lights,window)
 if(detail){
  W.box(0,H-.274,.014,w,.177,.081,ash)
  W.box(0,H-.131,.167,w+.046,.103,.419,wood)
 }
}
function cap(T,x,z,y){
 T.box(x,y,z,.668,1.169,.538,0xcebdab,-36)
 T.box(x,y+1.031,z,.766,.169,.626,steel)
 T.box(x,y+1.211,z,.503,.046,.403,metal)
 for(let j of [-.23,.23])T.pole(x+j,y+1.212,z,.273,.036,.035,steel,5)
 T.box(x,y+1.48,z,.694,.064,.576,steel)
}
function entranceRoof(g,F,detail){
 let {box,poly,P,tube}=F,y=eave+.035
 let a=[-9.014,y,-11.953],b=[1.298,y,-11.953],c=[14.702,y,1.778],d=[.046,y,8.524],e=[-9.014,y,8.524]
 let k=[-3.226,11.948,-1.803],m=[-9.014,11.948,-1.803],l=[7.772,11.869,9.421]
 // Ridge changes direction where the diagonally placed aquarium meets
 // the older rectangular building. The valleys meet under the link roof.
 for(let ring of [[a,b,k,m],[b,c,l,k],[l,d,k],[d,e,m,k],[c,l,[14.63,y,14.511]],[d,l,[3.323,y,14.594]]])poly(ring,clay,54,3.98)
 poly([[-8.4,eave,-11.3],[-8.4,11.996,-1.803],[-8.4,eave,7.8]],ivory,-37)
 for(let [A,B] of [[a,m],[m,e],[m,k],[k,l],[k,b],[k,d],[c,l],[d,l]])tube(A,B,.141,terra,7)
 for(let [A,B] of [[e,d],[a,b],[b,c]]){
  let W=side(F,A[0],A[2],B[0],B[2]),w=Math.hypot(B[0]-A[0],B[2]-A[2])
  W.box(0,eave-.163,0,w,.186,.123,ash)
  W.box(0,eave-.214,A===e?-.418:.418,w,.071,.862,painted)
  W.tube([-w*.5,eave-.159,0],[w*.5,eave-.159,0],.086,ash,7)
 }
 // The short wing has a hipped end over the timber lobby.
 let left=[3.425,eave,1.481],right=[19.751,eave,1.481],L=[3.425,eave,20.136],R=[19.751,eave,20.136]
 let U=[11.588,11.023,7.487],V=[11.588,11.023,14.764]
 for(let r of [[left,right,U],[left,U,V,L],[U,right,R,V],[L,R,V]])poly(r,clay,54,3.978)
 for(let [A,B] of [[left,U],[right,U],[U,V],[L,V],[R,V],[left,right],[left,L],[right,R],[L,R]])tube(A,B,.105,terra,7)
 if(!detail)return
 for(let [x,z] of [[-8.266,-11.43],[-8.528,7.59],[.62,-11.416],[18.317,2.638],[18.97,12.357]]){
  F.pole(x,-.248,z,eave+.149,.074,.074,ash,7)
  for(let n=0;n<3;n++)F.pole(x,.792+n*2.36,z,.034,.091,.091,steel,6)
 }
 cap(F,-6.567,-6.259,9.795)
 cap(F,-.642,-4.508,11.014)
 cap(F,5.615,7.733,11.44)
}
const aquariumSide=F=>side(F,14.1,2.1,1,-11.3)
const hireBoard=F=>F.compose(-5.306,-13.636,Math.PI)
const wagon=(F,i)=>F.compose(-3.931,-12.762,Math.PI).compose((i-2)*.807,0,(i%3-1)*.056)
const cycle=(F,j)=>F.compose(7.409+j*.781,-22.295,Math.PI/2)
const shelter=F=>F.compose(.626,-30.472)
export function attachZooFurniture(d,F){
 const W=aquariumSide(F)
 cafePart(d,W.compose(2.675,2.61),"planter",.454,2.303,.568,"donica",1.3)
 cafePart(d,W.compose(7.655,3.91,.068),"sign",.114,2.19,0,"drogowskaz")
 cafePart(d,hireBoard(F),"sign",.193,2.491,.63,"tablica",1.3)
 for(let i=0;i<5;i++)cafePart(d,wagon(F,i).compose(0,0,Math.PI/2),"rack",.284,.991,.206,"wózek",.264)
 for(const x of [-2.313,2.313])cafePart(d,shelter(F).compose(x,-2.196),"bench",.274,.93,.966,"ławka")
 for(let j=0;j<7;j++){
   const L=cycle(F,j)
   cafePart(d,L.compose(.233,.144),"rack",.085,.754,0,"stojak",.731)
   if(j!==2&&j!==4)cafePart(d,L,"rack",.169,1.041,.686,"rower",.24)
 }
}
function entrance(g,d,F,detail,f){
 const W=aquariumSide(F)
 aquarium(g,W,detail)
 const N=[[1,-11.3],[-8.4,-11.3],[-8.4,7.8],[.4,7.8],[2.8,9.6],[4.2,18.3],[19.3,19.7],[20.8,19.7],[20.5,12.7],[18.9,12.7],[18.3,1.9],[14.1,2.1]]
 for(let j=1;j<N.length;j++){
  let A=N[j-1],B=N[j],w=Math.hypot(B[0]-A[0],B[1]-A[1]),k=Math.floor(w/3.583),lights=[]
  let timber=j===11||j===8
  if(j===1)lights=[[-3.197,1.024,1.171,1.983],[.277,.812,2.238,2.234],[.277,4.873,2.238,2.102]]
  else if(j!==6&&j!==8)for(let k1=0;k1<k;k1++)for(let y of [1.116,5.06])lights.push([w*((k1+.5)/k-.5),y,1.836,1.906])
  wall(g,F,A,B,eave,timber?0xefe9e2:ivory,timber?-33:-37,lights,detail)
 }
 entranceRoof(g,F,detail)
 palings(g,d,F,18.05,2.1,21.3,2,2.071,ash,detail)
 if(!detail)return
 // The aquatic paint wraps around the north return with a small
 // casement punched through the side of the lobby.
 const R=F.compose(1,-11.3,Math.PI)
 R.panel(1.85,.18,.021,3.696,.844,0x087ca0)
 R.panel(.4585,1.024,.021,.917,1.983,0x129bc2)
 R.panel(2.891,1.024,.021,1.604,1.983,0x129bc2)
 R.poly([[0,3.007,.021],[3.693,3.007,.021],[3.693,4.196,.021],[2.907,4.825,.021],[2.652,5.194,.021],[1.575,5.419,.021],[.231,5.982,.021],[0,5.996,.021]],0x25a8d1)
 // Timber planter, interpretation board, left-pointing yellow wayfinder.
 const start=g.count,P=W.compose(2.675,2.61)
 P.box(0,-.076,0,1.947,.649,.82,0xd1c4bb,-34)
 P.box(0,.557,0,2.053,.091,.91,wood)
 P.box(0,.631,0,1.388,1.572,.282,0xffd9be,-33)
 for(let j=0;j<4;j++)P.box(0,.981+j*.403,.142,1.411,.033,.031,0x6a4833)
 P.box(0,2.187,0,1.614,.109,.519,ash)
 P.panel(0,1.89,.178,1.156,.208,0x453123)
 lettering(g,P,'ZOO',0,1.938,.191,.116,0xf6e2b9,0)
 markPart(g,start,P,0,0,'planter')
 const startPart=g.count
 let Q=W.compose(7.655,3.91,.068)
 Q.pole(0,-.277,0,2.405,.051,.056,ash,7)
 Q.relief([[-1.137,1.574],[-.714,2.029],[.954,2.029],[.954,1.119],[-.714,1.119]],-.052,.061,0xffce34,19,0xa4711e)
 lettering(g,Q,'KASA',.067,1.629,.072,.264,0x201c15,.013,ash,19,1.123)
 lettering(g,Q,'ZOO',.076,1.238,.073,.278,0x201c15,.012,ash,19,.926)
 markPart(g,startPart,Q,0,0,"sign")
 for(let [x,z,w,h] of [[3.276,3.145,1.26,.816],[5.006,2.011,2.637,1.373],[6.176,2.814,2.739,1.108],[8.892,2.186,2.365,1.24],[9.48,2.583,3.75,1.842]]){
  let [u,,v]=W.P(x,0,z)
  if(f)bush(f,u,d.drawY(u,v)-.028,v,w,h,4,0xb7bf9c)
 }
 pavers(g,d,W,0,-.086,0,6.392,18.83,.08,-34,0xf2e5d7,1.433)
 pavers(g,d,W,-.599,5.659,-.599,13.668,11.344,.059,-34,0xe9e0d4,1.433)
 pavers(g,d,F,1.254,-11.336,1.254,-17.328,17.607,.105,-34,0xf3e7d6,1.433)
}
function carts(g,d,F){
 for(let i=0;i<5;i++){
  const first=g.count,L=wagon(F,i),Y=grade(g,d,L,0,0)+.074
  const {box,tube}=L
  let red=0xbe3025
  box(0,Y+.244,0,.488,.118,.938,red)
  for(let l of [-1,1]){
   for(let z of [-.314,.314]){
    let R=L.compose(l*.261,z,-l*Math.PI*.5)
    R.disk(0,Y+.139,.038,.145,0x272427,10)
    R.disk(0,Y+.139,.042,.076,milk,9)
    R.disk(0,Y+.139,.046,.026,steel,7)
    for(let k=0;k<8;k++){
     let a=Math.PI*k*.25,b=Math.PI*(k+1)*.25
     R.poly([[.145*Math.cos(a),Y+.139+.145*Math.sin(a),-.045],[.145*Math.cos(b),Y+.139+.145*Math.sin(b),-.045],[.145*Math.cos(b),Y+.139+.145*Math.sin(b),.036],[.145*Math.cos(a),Y+.139+.145*Math.sin(a),.036]],0x262525)
    }
   }
   for(let k of [-.432,.397])box(l*.222,Y+.356,k,.038,.34,.037,red)
   for(let y of [.404,.566]){
    box(l*.23,Y+y,0,.034,.109,.907,0xe6c38a)
    box(0,Y+y,l*.43,.445,.11,.041,oak)
   }
  }
  tube([0,Y+.212,.437],[0,Y+.976,.726],.023,metal)
  box(0,Y+.948,.726,.235,.051,.041,metal)
  markPart(g,first,L,0,0,'rack',null,g.base+Y)
 }
}
function gate(g,d,F,detail){
 const W=F.compose(-7.519,-20.908,-Math.PI/2),{box,tube}=W
 // The path crosses under the dark timber canopy. Its footprint in the
 // survey is L-shaped, with a shallower enclosed room on the north side.
 box(0,2.669,-2.324,13.517,.422,5.486,ash)
 box(-2.893,2.686,-5.514,7.686,.381,3.015,ash)
 box(0,2.616,.377,13.442,.766,.255,0xdeccbd,-33)
 box(0,3.326,.815,13.699,.137,1.173,steel)
 box(0,3.065,-2.363,13.507,.201,5.428,0xd7d5cb,-32)
 box(-2.956,3.068,-5.712,7.594,.186,2.668,0xd7d5cb,-32)
 for(let x of [-5.966,-2.429,1.142,6.031]){
  for(let z of [-.473,-4.352]){
   box(x,-.219,z,.181,3.115,.183,ash)
   for(let j of [-1,1])tube([x,1.771,z],[x+j*.873,2.841,z],.085,ash,4)
  }
  box(x,2.417,-2.308,.155,.264,4.527,ash)
 }
 for(let x of [-6.632,6.626])box(x,2.677,-2.386,.108,.681,5.977,ash)
 box(3.964,-.19,-2.308,4.842,2.827,4.356,wood,-33)
 facade(g,W.compose(4.022,-.072),detail,4.883,2.671,0x918576,-33,[[-1.223,.134,1.014,2.134,1,2],[.851,.986,1.382,1.166]],oak)
 palings(g,d,W,-6.354,-1.829,1.479,-1.829,2.113,wood,detail)
 palings(g,d,F,-7.55,-28.87,-7.55,-26.85,2.136,wood,detail)
 palings(g,d,F,-7.55,-28.87,-4.24,-28.87,2.136,wood,detail)
 palings(g,d,F,-7.81,-14.64,-5.75,-11.24,2.087,wood,detail)
 if(!detail)return
 for(let k=0;k<36;k++)box(-6.486+k*.371,3.249,.86,.084,.093,1.184,0x968d83)
 for(let x of [-5.56,-3.414,-1.269,.877,3.023,5.169])box(x,3.404,.724,.045,.276,.058,metal)
 box(0,3.577,.694,12.181,.052,.098,metal)
 lettering(g,W,'OGRÓD FAUNY POLSKIEJ',-.754,3.619,.751,.512,0xfff6d6,.082,0xaa916b,19,10.407)
 box(-2.461,2.588,.562,.224,.177,.212,steel)
 box(-2.461,2.543,.609,.178,.081,.179,0xffe6be,-20)
 for(let x of [-1.851,-.991]){
  W.disk(x,1.672,-1.674,.326,0xa2332d,16)
  W.disk(x,1.672,-1.665,.264,milk,16)
  tube([x-.20,1.861,-1.643],[x+.2,1.489,-1.643],.031,0xa2332d,5)
 }
 placard(W,-1.424,.382,-1.724,1.317,.917)
 pavers(g,d,F,-14.949,-20.135,2.614,-20.135,13.684,.069,-34,0xe3e1d7,1.391)
}
function wagonHire(g,d,F,detail){
 let W=F.compose(-14.59,-12.639)
 W.box(0,-.297,0,4.084,3.078,3.74,0xcfac8e,-33)
 W.pitch(0,-2.123,2.123,2.268,2.82,.781,0xe6cbac,-32,3.15,ash)
 for(let j of [-1,1]){
  let A=W.compose(0,j*1.871,j===1?0:Math.PI)
  facade(g,A,detail,4.087,2.798,0xedc6a2,-33,[[-1.16,.112,1.006,2.136,1,2],[.696,.956,1.979,1.208,2]],ash)
  A.poly([[-2.046,2.783,0],[0,3.529,0],[2.046,2.783,0]],0xe9d9c8,-33)
 }
 if(!detail)return
 const first=g.count,T=hireBoard(F)
 T.box(0,-.127,0,1.588,2.569,.402,0xffdebc,-33)
 T.box(0,2.385,0,1.821,.113,.691,ash)
 T.panel(0,1.914,.221,1.546,.381,0xb7432c)
 T.panel(0,.962,.221,1.546,.396,0xb7432c)
 lettering(g,T,'WYPOŻYCZALNIA',0,2.021,.239,.138,milk,0,wood,19,1.342)
 lettering(g,T,'WÓZKÓW',0,1.083,.236,.153,milk,0,wood,19,1.069)
 T.panel(0,1.356,.22,1.546,.558,milk)
 markPart(g,first,T,0,0,'sign')
 carts(g,d,F)
}
function bikes(g,d,F,detail){
 const B=shelter(F)
 B.box(0,2.611,0,9.899,.193,6.332,ash)
 B.box(0,2.802,0,9.983,.126,6.401,0x958779,-32)
 for(let x of [-4.772,4.772,0])for(let z of [-2.939,2.939])B.box(x,-.151,z,.174,2.841,.178,wood)
 palings(g,d,B,-4.799,-3.069,4.799,-3.069,2.558,wood,detail)
 if(!detail)return
 for(const x of [-2.313,2.313]){
   const first=g.count,y=grade(g,d,B,x,-2.196)+.021
   bench(B,x,y,-2.196)
   markPart(g,first,B,x,-2.196,"bench",null,g.base+y)
 }
 for(let j=0;j<7;j++){
  const L=cycle(F,j),Y=grade(g,d,L,0,0)+.039,post=g.count
  let {box,tube}=L,ink=0x40a3a3,black=0x353533
  box(.233,Y-.181,.144,.146,.923,.121,steel)
  markPart(g,post,L,.233,.144,'rack',null,g.base+Y)
  if(j===2||j===4)continue
  const first=g.count
  for(let x of [-.556,.556]){
   for(let k=0;k<12;k++){
    let a=k*Math.PI/6,b=a+Math.PI/6
    let pt=t=>[x+Math.sin(t)*.32,Y+.336+Math.cos(t)*.32,0]
    tube(pt(a),pt(b),.027,black,4)
    if(k%2===0)tube([x,Y+.336,0],pt(a),.008,steel,3)
   }
  }
  const A=[-.556,Y+.336,0],B=[.556,Y+.336,0],C=[-.071,Y+.351,0],D=[-.208,Y+.914,0],E=[.414,Y+.916,0]
  for(let [a,b] of [[A,C],[A,D],[C,D],[C,E],[B,E],[D,E]])tube(a,b,.026,ink,4)
  box(-.212,Y+.928,0,.236,.057,.142,black)
  box(.411,Y+.909,0,.058,.103,.38,black)
  markPart(g,first,L,0,0,'rack',null,g.base+Y)
 }
}
function pavilion(g,d,F,detail){
 const points=[[.5,41.7],[5.5,45.9],[13.7,44.9],[18,40.2],[17.7,35.7],[19.7,35.6],[19.3,19.7],[-.2,17.8]]
 const {box,poly,tube}=F
 let y=4.612
 for(let j=0;j<points.length;j++){
  let A=points[j],B=points[(j+1)%points.length],w=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.floor(w/2.563),lights=[]
  for(let k=0;k<n;k++)lights.push([w*((k+.5)/n-.5),.854,w/n-.411,2.897,2,1])
  wall(g,F,A,B,y,j<3?ivory:milk,-37,lights,detail,ash)
  let a=[A[0],y,A[1]],b=[B[0],y,B[1]],c=[9.934,6.764,j<3?39.276:26.881]
  if(j<3){poly([a,b,c],clay,54);tube(a,c,.086,terra)}
  tube(a,b,.126,terra)
 }
 // Pitched raised clerestory and the lower west gallery roof.
 for(let [x,z,X,Z] of [[.5,41.7,7.825,35.4],[7.825,40.846,18,40.2],[13.7,44.9,7.825,40.846]]){
  poly([[x,y,z],[X,y,Z],[9.934,6.764,39.276]],clay,54)
 }
 let A=[7.826,7.711,18.424],B=[7.826,7.711,39.4]
 let C=[-.2,y,17.8],D=[.5,y,41.7],E=[19.3,y,19.7],H=[19.7,y,35.6],J=[18,y,40.2]
 for(let r of [[A,B,D,C],[A,B,J,H,E],[B,D,[9.934,6.764,39.276],J],[C,A,E]])poly(r,clay,54)
 tube(A,B,.141,terra)
 cap(F,14.611,26.317,5.889)
 if(detail){
  for(let z of [21.035,25.104,29.095,33.23,37.136]){
   F.box(7.332,6.475,z,1.27,1.611,3.896,0xa96a47,-33)
   F.box(6.655,7.054,z,.1,.765,3.713,0x414c51,-22)
  }
  pavers(g,d,F,8.993,40.218,8.993,47.014,16.756,.047,-34,0xffe8cd,1.743)
 }
}
export function zoo(g,d,F,index,detail,f){
 if(index===22202)entrance(g,d,F,detail,f)
 if(index===22203)wagonHire(g,d,F,detail)
 if(index===22204){gate(g,d,F,detail);bikes(g,d,F,detail)}
 if(index===26791)pavilion(g,d,F,detail)
}
