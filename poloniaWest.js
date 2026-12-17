import {lettering} from './villaText.js'
import {facade} from './parkSite.js'

const pine=0x284943,bottle=0x23443c,red=0xb62832,white=0xe7e6dc,pale=0xd5d3c8,steel=0x879597,brick=0xad482e,brass=0xc4a36a
function shade(g,W,detail){
 const {P,box,pole,tube,panel}=W
 // The old roof has a shallow cylindrical profile, continuous from
 // street to pitch. Its highest section is just north of the centre.
 let top=x=>16.224-.003323*(x+1.822)**2
 let x0=-27.497,w=55.371,z0=-26.93,z1=1.031,rows=detail?22:11
 for(let j=0;j<rows;j++){
  let a=x0+j*w/rows,b=a+w/rows,y=top(a),Y=top(b)
  g.quad(P(a,y,z0),P(b,Y,z0),P(b,Y,z1),P(a,y,z1),19,0xaec4c2)
  g.quad(P(a,y-.089,z0),P(b,Y-.089,z0),P(b,Y-.089,z1),P(a,y-.089,z1),19,0x899f9b)
  for(let z of [z0,z1])tube([a,y-.122,z],[b,Y-.122,z],.131,pine,6)
  if(!detail)continue
  box(a,y-.152,-12.94,.09,.158,28.01,bottle)
  for(let k=0;k<=8;k++){
   let z=z0+(z1-z0)*k/8
   let low=x=>12.939-.00073*(x+1.814)**2
   tube([a,y-.179,z],[b,Y-.179,z],.067,pine,4)
   tube([a,low(a),z],[b,low(b),z],.092,bottle,5)
   tube([a,j%2?low(a):y-.213,z],[b,j%2?Y-.213:low(b),z],.064,bottle,4)
   if(k>0)tube([a,low(a),z],[j%2?b:a,low(a),z-3.489],.051,pine,4)
   if(k%2===0&&j%3===0)box(a,low(a)-.248,z,.596,.194,.287,0x939077,-23)
  }
 }
 if(!detail)return
 for(let z of [-18.423,.693]){
  for(let x of [-5.184,5.121]){
   pole(x,.061,z,13.139,.248,.232,bottle,9)
   pole(x,-.38,z,1.016,.396,.384,steel,8)
   for(let j of [-1,1])tube([x,11.447,z],[x+j*2.114,13.016,z],.108,pine,6)
  }
 }
 for(let z of [-25.333,.76])for(let x of [-26.846,27.292])pole(x,7.284,z,5.272,.133,.122,pine,7)
 // Three-dimensional letters on a backlit banner. Contemporary
 // sporting copy stands in for changing sponsor advertisements.
 box(0,12.737,1.111,21.68,2.411,.144,0x963639)
 panel(0,12.858,1.201,21.48,2.17,white)
 panel(-9.581,12.976,1.228,2.098,1.919,red)
 panel(9.581,12.976,1.228,2.098,1.919,red)
 lettering(g,W,'POLONIA BYDGOSZCZ',0,13.834,1.247,.861,red,.053,0x793537,-19,15.863)
 lettering(g,W,'STADION MIEJSKI',0,13.104,1.226,.392,bottle,0,bottle,19,10.664)
 for(let x of [-9.581,9.581]){
  lettering(g,W,'P',x,13.348,1.255,1.098,white,0,steel,-19)
  panel(x,13.101,1.27,1.637,.044,white)
 }
}
function atrium(g,W,detail){
 const {P,box,panel,pole}=W
 box(0,-.96,-8.84,52.988,8.925,12.211,0xd1d2c9,-37)
 box(0,7.928,-8.46,45.371,2.426,13.201,white,-37)
 box(0,10.308,-8.501,45.746,.164,13.533,steel)
 box(0,7.673,-1.207,37.764,.28,2.798,pale)
 box(0,.034,-1.347,37.581,.231,2.884,0x9ca5a6,53)
 // The bay window and entrance doors meet at two glazed, chamfered
 // corners. The framing and ticket lobby are visible through tinted glass.
 let panes=g.panes&&detail?g.panes:null
 if(panes){panes.base=g.base;panes.drape=null}
 for(let i=0;i<20;i++){
  const w=1.822,a=-18.221+i*w,b=a+w
  let z=x=>.149-Math.max(0,Math.abs(x)-14.573)*.212
  let u=z(a),v=z(b)
  let levels=[.217,2.55,3.664,5.964,7.675]
  for(let k=0;k<levels.length-1;k++){
   let y=levels[k],Y=levels[k+1]
   let A=[P(a,y,u),P(b,y,v),P(b,Y,v),P(a,Y,u)]
   if(k===1)g.quad(...A,-22,0x1d343c)
   else (panes||g).quad(...A,panes?19:-22,0x234b49)
   if(detail)g.bar(P(a,y,u+.028),P(b,y,v+.028),.049,pine,4)
  }
  if(detail){
   box(a,.168,u+.027,.087,7.578,.137,bottle)
   if(i>=7&&i<=12){
    panel(a+.905,1.2,.239,1.767,.102,pale)
    box(a+.899,.219,.221,.056,2.336,.106,pine)
    for(let s of [-.126,.126])box(a+.899+s,.928,.376,.036,.741,.062,silver)
   }
  }
 }
 if(panes)panes.base=0
 if(!detail)return
 for(let side of [-1,1]){
  let u=side*18.203
  box(u,.177,-1.735,.185,7.659,2.167,pine)
  box(u*.587,.218,-1.778,10.111,1.129,.891,0x866848)
  box(u*.587,1.317,-1.752,10.299,.186,.983,0xc0ad8e)
  for(let k=0;k<6;k++){
   let x=side*(6.254+k*1.613)
   box(x,1.498,-1.692,.366,.154,.272,pine)
   pole(x,1.65,-1.681,.27,.046,.048,brass,7)
   pole(x,1.914,-1.681,.319,.033,.166,0xe4c889,8)
  }
 }
 for(let i=-5;i<=5;i++){
  box(i*3.294,7.134,-1.313,2.091,.074,.299,0xf5ebca,-23)
  box(i*3.294,3.463,-1.313,2.091,.074,.299,0xf5ebca,-23)
 }
 box(0,3.532,-1.392,36.587,.184,2.571,0x8c9798)
 box(0,8.842,-1.762,28.744,1.171,.341,pine)
 for(let j=-7;j<=7;j++)panel(j*1.867,8.932,-1.568,1.776,.966,0x2d4d4a,-22)
 for(let i=-6;i<6;i++)box((i+.5)*1.227,3.746,1.23,.094,.069,2.168,steel)
 box(0,3.819,1.246,14.917,.115,2.338,0x839696)
 box(0,3.917,1.268,14.986,.064,2.376,0x63848c,-22)
 box(0,4.511,.467,9.934,2.163,.483,0x9c2026)
 panel(0,4.606,.731,9.752,1.961,0xf5f2e7)
 lettering(g,W,'POLONIA',0,5.266,.761,.961,red,.051,0x782832,19,6.471)
 lettering(g,W,'BYDGOSZCZ',0,4.779,.774,.301,bottle,0,bottle,19,4.387)
 const lamps=g.bulbs??=[]
 for(let u of [-20.722,-13.513,-4.922,4.921,13.511,20.722]){
  let [x,,z]=P(u,0,.861)
  lamps.push({x,z,y:g.base+8.177,radius:8.974,strength:.562,old:false})
 }
}
const silver=0x9ca5aa
function flanks(g,W,detail){
 for(let side of [-1,1]){
  let Q=W.compose(side*22.492,-.774)
  const {box,panel}=Q
  box(0,-1.227,-1.65,8.489,8.905,2.933,0xd7d8d1,-37)
  let windows=[]
  for(let y of [.774,4.291])for(let x of [-1.924,1.924])windows.push([x,y,2.676,1.477,2])
  facade(g,Q,detail,8.52,7.59,white,-37,windows,pine,steel,0x6a6e68)
  box(0,7.551,-.932,8.786,.171,2.372,steel)
  if(!detail)continue
  Q.pole(side*4.064,-.467,.101,8.151,.072,.077,steel,7)
  let R=Q.compose(side*4.267,-5.684,-side*Math.PI*.5)
  for(let j of [-2.982,0,2.982]){
   R.panel(j,4.254,.064,2.017,1.588,0x39544f,-22)
   R.box(j,4.161,.076,.094,1.716,.095,bottle)
   R.panel(j,.965,.064,1.582,1.212,0x39464d,-22)
  }
 }
 if(!detail)return
 // Memorial tablet to footballer Marian Norkowski on the grandstand.
 let X=W.compose(-18.774,-.465)
 X.box(0,1.329,.054,1.157,1.927,.151,0x5b5950)
 X.panel(0,1.36,.137,1.097,1.858,0x665848,-25)
 for(let i of [-1,1])for(let k of [1.451,3.114])X.disk(i*.447,k,.145,.031,brass,8)
 X.disk(0,2.684,.155,.325,0x967447,16,-25)
 X.disk(0,2.684,.161,.277,0x665948,16,-25)
 X.disk(0,2.684,.174,.098,brass,5,-25)
 for(let i=0;i<5;i++){
  let a=i*2*Math.PI/5
  X.tube([.097*Math.cos(a),2.684+.097*Math.sin(a),.177],[.26*Math.cos(a),2.684+.26*Math.sin(a),.177],.009,brass,4)
 }
 lettering(g,X,'MARIAN',0,2.076,.164,.109,0xe7c995,0)
 lettering(g,X,'NORKOWSKI',0,1.921,.167,.089,0xe7c995,0)
 for(let j=0;j<3;j++)X.panel(0,1.536+j*.079,.164,.513,.013,brass)
}
function pitchFace(g,F,detail){
 let W=F.compose(-61.94,.391,-Math.PI/2),{box,panel}=W
 box(0,-.186,-6.219,55.133,2.792,12.37,0xb6b8b2,53)
 box(0,2.461,-11.919,55.133,5.49,1.093,0xadaea9,53)
 box(0,7.624,-13.837,55.326,.391,6.168,white)
 box(0,7.97,-13.627,55.166,2.754,5.671,white,-37)
 box(0,10.65,-13.514,55.447,.263,6.081,steel)
 box(0,7.767,-10.492,28.197,2.864,.746,pine)
 if(!detail)return
 for(let j=-7;j<=7;j++)panel(j*1.864,7.882,-10.076,1.712,2.412,0x314d4f,-22)
 for(let s of [-1,1]){
  box(s*19.043,7.983,-10.641,3.762,2.496,.359,s>0?red:0x366159)
  lettering(g,W,s>0?'P':'B',s*19.046,8.389,-10.427,1.543,white,.039,0xb7b9b1)
  for(let j=0;j<4;j++)box(s*(3.448+j*6.864),.466,.121,5.744,1.743,.249,s<0?0xe4ddd2:0xb12e36)
 }
 lettering(g,W,'BYDGOSZCZ',-10.287,1.086,.278,.366,pine,0)
 lettering(g,W,'POLONIA',10.278,1.112,.276,.445,white,0)
}
export function mainStand(g,F,detail){
 let W=F.compose(-88.477,.336,Math.PI*.5)
 atrium(g,W,detail)
 flanks(g,W,detail)
 pitchFace(g,F,detail)
 shade(g,W,detail)
}
