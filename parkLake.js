import {roundSet,cafePart} from "./cafeFurniture.js"
import {markPart} from "./fittings.js"
import {pavers,planter,table,timberFloor} from './villaShop.js'
import {lettering} from './villaText.js'
import {bush} from './wood.js'
import {face} from './shell.js'
import {rng} from './util.js'
import {milk,wood,steel,metal,oak,ash,side,grade,facade,palings,bench,placard} from './parkSite.js'

const pine=0x304d44,ink=0x314b39,terra=0x874238
const light=0xf5f2ea
const deck=[[0,0],[21.9,0],[21.9,-7.2],[18.7,-7.2],[18.7,-6.1],[3.67,-6.1],[3.67,-26.57],[0,-26.57]]
function pier(g,F,detail){
 const {P,box,pole,tube}=F,R=rng(172671474)
 box(10.95,-.186,-3.05,21.9,.186,6.1,ash)
 box(20.3,-.186,-6.65,3.2,.186,1.1,ash)
 box(1.835,-.186,-16.335,3.67,.186,20.47,ash)
 // Two perpendicular sets of timber planks, each laid across its
 // respective walkway. Board edges and exposed end grain are modelled.
 function boards(T,len,w,extra=false){
  let n=detail?Math.round(len/.181):1
  for(let i=0;i<n;i++){
   let x=i*len/n,X=(i+1)*len/n-.0048
   let z=extra&&x>18.612?-7.2:-w
   let v=.833+R()*.115
   let tint=v<.865?0xe1dfd7:v<.896?0xf9eee2:v<.913?0xf1e4d3:0xfff6e8
   g.quad(T.P(x,.018,z),T.P(X,.018,z),T.P(X,.018,0),T.P(x,.018,0),-33,tint,detail?.047:len/3.62,-z/4.2,0,(i%20)*.05+.001)
   if(detail)for(let k of [z,0])g.quad(T.P(x,-.073,k),T.P(X,-.073,k),T.P(X,.018,k),T.P(x,.018,k),19,tint===0xe1dfd7?wood:oak)
  }
 }
 boards(F,21.9,6.1,true)
 boards(F.compose(3.67,-6.1,-Math.PI/2),20.47,3.67)
 for(let i=0;i<deck.length;i++){
  if(i===1)continue
  let [x,z]=deck[i],[X,Z]=deck[(i+1)%deck.length]
  let W=side(F,x,z,X,Z),len=Math.hypot(X-x,Z-z),a=len*.5,n=Math.ceil(len/2.09)
  W.box(0,-.235,0,len,.164,.093,wood)
  W.box(0,1.081,0,len+.063,.067,.067,light)
  if(detail){
   W.box(0,-.203,.053,len,.028,.021,steel)
   for(let h of [.381,.72])W.box(0,h,0,len,.042,.044,light)
  }
  for(let j=0;j<=n;j++){
   let s=-a+j*len/n
   if(!j&&i!==2)continue
   W.box(s,-.214,0,.056,1.319,.058,light)
   if(detail){
    W.box(s,-.118,.038,.108,.216,.025,light)
    W.panel(s,.017,.031,.072,.062,steel)
   }
  }
 }
 for(let z of [-.36,-5.75])for(let x of [.43,3.32,7.22,11.44,15.64,19.92]){
  pole(x,-1.774,z,1.579,.144,.139,ash,8)
  pole(x,-1.11,z,.252,.153,.143,0x353523,8)
  pole(x,-.567,z,.342,.166,.164,0xc3bfb4,8)
 }
 for(let z of [-9.55,-13.7,-17.84,-21.98,-26.26])for(let x of [.41,3.24]){
  pole(x,-1.834,z,1.646,.142,.135,ash,7)
  pole(x,-1.115,z,.216,.152,.147,0x353422,7)
  pole(x,-.526,z,.316,.171,.171,0xbbb7ad,7)
 }
 for(let z of [-.39,-5.76])box(10.65,-.379,z,21.14,.176,.143,ash)
 for(let x of [.38,3.26])box(x,-.379,-16.268,.141,.174,20.4,ash)
 if(!detail)return
 for(let x of [.422,7.22,15.69])tube([x,-.263,-.366],[x+2.49,-1.023,-.366],.047,ash,5)
 // Removable, reflective bollards at the junction with the footpath.
 for(let z of [-6.79,-5.19,-3.59,-1.99,-.39]){
  const startPart=g.count
  pole(22.17,-.41,z,1.234,.068,.068,metal,9)
  pole(22.17,.648,z,.071,.071,.071,light,9)
  pole(22.17,.821,z,.05,.069,.021,steel,9)
  markPart(g,startPart,F,22.17,z,"post")
 }
}
function reeds(g,F){
 const {P}=F,R=rng(482135)
 function patch(x,z,w,h,n){
  for(let j=0;j<n;j++){
   let u=x+(R()-.5)*w,v=z+(R()-.5)*h,H=.471+.71*R()
   for(let k=0;k<6;k++){
    let a=R()*Math.PI*2,X=Math.cos(a),Z=Math.sin(a),l=(.061+R()*.374),r=.037+R()*.03
    let m=[0x69752e,0x7e8133,0x6a6b22,0x8e9031,0x95873e][Math.floor(R()*5)]
    let p=P(u-.1*X,-1.19,v-.1*Z),q=P(u+l*X,-.991+H*(.51+R()*.521),v+l*Z)
    let e=P(u+.22*l*X-r*Z,-1.036+.54*H,v+.22*l*Z+r*X),f=P(u+.22*l*X+r*Z,-1.036+.54*H,v+.22*l*Z-r*X)
    g.tri(p,e,f,19,m);g.tri(e,f,q,19,m)
   }
   if(R()<.12){
    F.pole(u,-1.095,v,H,.013,.012,0x6a6d2e,4)
    F.pole(u,H-1.11,v,.173,.027,.023,0x5b4129,5)
   }
  }
 }
 patch(15.27,8.4,2.4,14.4,47);patch(12.81,17.1,4.52,6.92,44)
 patch(18.9,-14.44,3.66,11.8,53);patch(22.9,-24.86,3.88,8.31,24)
}
const pierTables=[[21.08,4.62],[21.08,9.403],[21.08,14.85],[21.08,20.36],[35.63,22.56],[39.88,22.56],[44.23,22.56]]
const pierPots=[[27.34,24.79],[32.18,24.79],[37.02,24.79],[41.86,24.79],[46.71,24.79]]
const pergola=[27.2,32.45,37.83]
const seats=[[28.685,0],[32.479,.23],[36.273,.46]]
export function attachPierCafe(d,F){
 for(const [x,z] of pierTables){
   const T=F.compose(x,z)
   cafePart(d,T,"parasol",.313,2.994)
   roundSet(d,T,x<23?1.57:0)
 }
 for(const [x,z] of pierPots)cafePart(d,F.compose(x,z),"planter",.307,1.31,.617,"donica")
 for(const [x,theta] of seats)for(const z of [7.03,10.763])roundSet(d,F.compose(x,z),theta)
 for(const x of pergola)for(const z of [5.494,12.803]){
   const [u,,v]=F.P(x,0,z)
   d.obstacle({x:u,z:v,r:.107,height:2.81,kind:"filar"})
 }
}
function shade(F,x,y,z,r,milk){
 const {pole,poly,tube,g}=F,first=g.count
 pole(x,y,z,2.873,.056,.042,light,7)
 pole(x,y,z,.082,.326,.299,0x3f4543,8)
 pole(x,y+2.852,z,.136,.064,.039,0xb7afa2,7)
 for(let j=0;j<8;j++){
  const p=(n,h,q=1)=>[x+r*q*Math.cos(Math.PI*.25*n),y+h,z+r*q*Math.sin(Math.PI*.25*n)]
  poly([[x,y+2.911,z],p(j,2.23),p(j+1,2.23)],j%2?milk:0xf3ebdb)
  poly([p(j,2.231),p(j,2.114),p(j+1,2.114),p(j+1,2.231)],milk)
  tube([x,y+2.371,z],p(j,2.38,.67),.017,steel,4)
 }
 markPart(g,first,F,x,z,"parasol",null,g.base+y)
}
function summer(g,d,F,detail,f){
 const {P,box}=F,x=32.607
 const top=timberFloor(g,d,F,x,9.254,12.262,9.194,.126,0xe1d7c9)
 for(let k of pergola){
  for(let z of [5.494,12.803]){
   const y=top(k,z)-.077
   box(k,y,z,.167,2.907-y,.17,ash)
  }
  box(k,2.632,9.152,.18,.242,8.91,wood)
 }
 for(let z of [5.245,13.28])box(x,2.652,z,12.06,.244,.16,wood)
 for(let i of [-1,1]){
  let v=9.189+i*4.534
  g.quad(P(26.29,2.904,v),P(38.85,2.904,v),P(38.85,3.951,9.189),P(26.29,3.951,9.189),-32,0xff867c,4.14,1.68)
  box(x,2.738,v,12.606,.177,.081,terra)
  for(let u of [26.29,38.85])F.tube([u,2.872,v],[u,3.936,9.189],.103,terra,5)
 }
 if(!detail)return
 for(const [x,theta] of seats)for(const z of [7.03,10.763])table(F,x,top(x,z),z,theta)
 for(let [x,z] of pierTables){
  let h=grade(g,d,F,x,z)+(x<23?.1:.071)
  shade(F,x,h,z,2.014,light)
  table(F,x,h,z,x<23?1.57:0,true)
 }
 for(let z of [11.235,11.692,12.149,12.606,13.063])box(26.393,top(26.393,z)-.142,z,.66,.13,.461,0x817264)
 for(let [x,z] of pierPots)planter(g,d,F,f,x,z,1.812,.916)
}
function marker(g,F){
 const first=g.count,W=F.compose(23.08,1.428,.615)
 let {box,panel,disk}=W
 box(0,-.394,0,.108,2.528,.108,ash)
 box(0,.733,0,1.119,1.218,.111,wood)
 panel(0,.802,.067,1.012,1.077,light)
 panel(0,1.546,.086,1.012,.338,pine)
 lettering(g,W,'MOLO',0,1.627,.093,.149,milk,0)
 placard(W,.025,.884,.091,.76,.383)
 for(let x of [-.297,0,.297]){
  disk(x,1.4,.109,.097,0x972d25,13)
  disk(x,1.4,.117,.072,light,13)
  W.tube([x-.056,1.451,.126],[x+.056,1.349,.126],.013,0xb32e28,4)
 }
 box(0,1.953,0,1.264,.078,.297,pine)
 markPart(g,first,W,0,0,'sign')
}
export function lake(g,d,F,detail,f){
 pier(g,F,detail)
 const {P,box,tube}=F
 // Surveyed asymmetric ridge of the adjacent service pavilion. One
 // slope is significantly longer than the one facing the lake.
 for(let z of [1.587,16.104]){
  g.quad(P(38.619,2.76,z),P(51.435,2.76,z),P(51.435,4.963,6.8),P(38.619,4.963,6.8),54,0xffd0c8,3.8,Math.abs(z-6.8)/3.3)
  box(45.027,2.579,z,12.888,.182,.113,ash)
  tube([38.591,2.632,z],[51.447,2.632,z],.081,ash)
  for(let x of [38.619,51.435])tube([x,2.72,z],[x,4.967,6.8],.108,terra,5)
 }
 tube([38.609,4.952,6.8],[51.435,4.952,6.8],.108,terra,5)
 box(45,2.536,8.85,12.762,.096,14.365,ash)
 for(let x of [39.061,50.993])F.poly([[x,2.63,2.1],[x,4.901,6.8],[x,2.63,15.6]],milk,-37)
 let lights=[[.083,.022,2.09,2.339,2,2],[-3.61,.836,2.596,1.501,3],[3.62,.836,2.596,1.501,3]]
 facade(g,F.compose(45.027,15.6),detail,11.948,2.754,milk,-37,lights,ash)
 facade(g,F.compose(45.027,2.1,Math.PI),detail,11.948,2.743,milk,-37,[[1.83,.047,1.3,2.198,1,2],[-2.63,1.096,2.017,1.091]])
 for(let j of [-1,1]){
  let W=F.compose(45.027+j*5.963,8.85,-j*Math.PI*.5)
  facade(g,W,detail,13.512,2.769,milk,-37,j<0?lights:[[-3.05,.061,1.85,2.241,2,2],[.62,1.013,1.51,1.13],[4.193,1.023,1.47,1.122]])
  if(detail)for(let z of [-6.621,6.621])W.pole(z,-.103,.081,2.784,.055,.055,ash,6)
 }
 for(let [x,z,y] of [[42.45,5.25,4.2],[48.28,7.263,4.582]]){
  box(x,y,z,.552,1.047,.488,0xb2a490,-36)
  box(x,y+1.026,z,.611,.126,.583,steel)
 }
 palings(g,d,F,26.8,25.27,47.41,25.27,.991,pine,detail)
 for(let [a,b] of [[4.35,10.81],[13.43,25.27]])palings(g,d,F,26.8,a,26.8,b,.994,pine,detail)
 palings(g,d,F,26.8,4.35,34.8,4.35,.992,pine,detail)
 summer(g,d,F,detail,f)
 if(!detail)return
 reeds(g,F)
 pavers(g,d,F,21.786,-1.92,34.669,-1.92,12.803,.074,-34,0xfffffd,2.025)
 pavers(g,d,F,23.318,4.421,23.318,25.6,6.945,.092,-34,0xfff4e3,1.862)
 pavers(g,d,F,37.25,4.53,37.25,25.205,20.78,.063,-34,0xe6d6c6,2.024)
 pavers(g,d,F,30.246,-5.932,30.246,-15.231,3.352,.056,-34,light,3.923)
 for(let x of [24.97,29.51]){
    const first=g.count,y=grade(g,d,F,x,-8.29)+.046
    bench(F,x,y,-8.29)
    markPart(g,first,F,x,-8.29,"bench",null,g.base+y)
 }

 // The slip tapers continuously onto the sloping bank. The undersill
 // seals the surveyed edge where the water polygon crosses the planks.
 box(22.044,-1.272,-3.6,.388,1.246,7.213,0x948e83,53)
 for(let j=0;j<12;j++){
  const ramp=(x,z)=>P(x,x<22?.022:grade(g,d,F,x,z)+.093,z)
  let a=-.6*j,b=a-.6
  g.quad(ramp(21.853,a),ramp(22.961,a),ramp(22.961,b),ramp(21.853,b),-34,light,.635,.337,.337*j)
 }
 if(f){
  let R=rng(18471)
  for(let [x,z,n,s] of [[15.56,22.17,13,6.32],[17.71,3.244,18,14.426],[24.33,-18.54,16,8.611],[45.519,17.272,10,5.251]]){
   for(let j=0;j<n;j++){
    let [u,,v]=P(x+R()*1.76,0,z+R()*s)
    bush(f,u,d.drawY(u,v)-.054,v,.782+R()*1.35,.372+R()*.882,j%3?4:5,0xe7e6bd)
   }
  }
 }
 marker(g,F)
}
function hatch(g,W,width){
 let {P,panel,box,pole}=W
 let wall=[[P(-width*.5,-.633),P(width*.5,-.633),P(width*.5,2.881),P(-width*.5,2.881)]]
 let a=1.285,y=.951,h=1.302
 wall.push([P(-a,y),P(a,y),P(a,y+h),P(-a,y+h)])
 face(g,wall,-33,0xe1e0df,3.8)
 // An open kiosk counter with a deep, shelved serving bay.
 for(let x of [-a,a])box(x,y,-.485,.108,h,1.149,ash)
 box(0,y,-.484,2*a,.081,1.146,wood)
 box(0,y+h-.037,-.484,2*a,.077,1.149,wood)
 box(0,y,-1.046,2*a,h,.067,0x3c3934)
 box(0,y+h-.072,-.571,2.09,.042,.063,0xffdda9,-20)
 for(let k=0;k<2;k++){
  let b=y+.181+k*.448
  box(.115,b,-.872,2.196,.042,.347,oak)
  for(let j=0;j<10;j++){
   let x=.431+.066*j
   let c=[0xeabb69,0xb34729,0x749954,0x6a937d][j%4]
   pole(x,b+.042,-.729,.166,.028,.031,c,6)
   pole(x,b+.204,-.729,.061,.031,.013,c,6)
   pole(x,b+.264,-.729,.021,.015,.015,light,6)
  }
  for(let j=0;j<4;j++)pole(-.759+j*.153,b+.044,-.734,.14,.046,.069,light,7)
 }
 for(let x of [-.23,.061,.35]){
  box(x,1.981,-.307,.265,.197,.025,pine)
  for(let j=0;j<3;j++)panel(x,2.016+.044*j,-.289,.168,.01,light)
 }
 box(-.786,1.013,-.238,.432,.37,.398,steel)
 box(-.786,1.147,-.026,.315,.142,.058,metal)
 pole(.786,1.032,-.165,.252,.089,.111,oak,8)
 for(let i=0;i<4;i++)pole(.745+i*.037,1.198,-.166,.212,.013,.013,light,6)
 for(let x of [-1.25,1.25])W.tube([x,1.944,.045],[x,2.182,.537],.023,metal)
 box(0,2.18,.275,2.702,.058,.631,pine)
}
export function grucha(g,d,T,detail,f){
 const F=T.compose(30.606,18.48),{pole,box,poly,tube,P}=F
 const r=3.592,a=r*Math.cos(Math.PI/6)
 for(let j=0;j<6;j++){
  const W=F.compose(0,0,j*Math.PI/3).compose(0,a)
  let lamps=j===0||j===1||j===5?[[0,.951,2.573,1.303,3]]:j===2?[[0,.137,1.405,2.128,2,2]]:[]
  if(detail&&j<2)hatch(g,W,r)
  else facade(g,W,detail,r,2.881,0xe1e0df,-33,lamps,pine,ink,pine,-.633)
  W.box(-r/2,-.422,.038,.193,3.222,.242,ash)
  W.box(0,2.639,.045,r,.229,.264,ash)
  if(detail&&lamps.length&&j!==2){
   W.box(0,.889,.205,2.785,.083,.583,oak)
   for(let x of [-1,1])W.tube([x,.516,.018],[x,.895,.401],.045,wood)
  }
  let R=4.199,z=R*Math.cos(Math.PI/6)-a
  let L=[-R/2,2.759,z],Q=[R/2,2.759,z]
  W.poly([L,Q,[0,4.068,-a]],0xdddfd9,-32)
  W.tube(L,[0,4.078,-a],.055,metal)
  W.box(0,2.619,z,R+.033,.161,.101,metal)
  if(detail&&j<2){
   let H=W.compose(0,z+.08)
   H.box(0,2.389,0,3.63,.547,.077,pine)
   H.box(0,2.394,.048,3.59,.023,.023,oak)
   lettering(g,H,j?'BISTRO':'GRUCHA I PIETRUCHA',0,j?2.506:2.564,.058,j?.287:.194,milk,.014,oak,19,j?1.83:3.206)
   if(!j)placard(W,1.511,1.162,.017,.387,.901)
  }
 }
 pole(0,4.014,0,.217,.177,.11,metal,8)
 pole(0,4.209,0,.074,.229,.03,metal,8)
}
