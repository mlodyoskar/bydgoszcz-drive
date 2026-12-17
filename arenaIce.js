import {facets} from './arenaIceFolds.js'
import {white,zinc,steel,metal,graphite,glass,concrete,doors,curtain,stairs,pale,title} from './arenaParts.js'
import {pavers,parking,conditioner} from './villaShop.js'
import {iceSquare} from './arenaIceGround.js'
const mid=-173.159,wall=0x494d50,ink=0x2d3034,trim=0x858f97,ebony=0x1e2224
const roofY=z=>12.823-.0231*Math.abs(z+12.966)
function roof(g,F,detail){
 const {poly,box,tube,pole}=F
 function width(z){
  return z<-25.112?37.755+.639*(z+25.112):z>14.388?37.834-1.024*(z-14.388):37.793
 }
 const L=[-33.738,-25.112,-12.966,14.388,16.269]
 for(let i=1;i<L.length;i++){
  const z=L[i-1],t=L[i],a=width(z),b=width(t)
  poly([[-a,roofY(z),z],[a,roofY(z),z],[b,roofY(t),t],[-b,roofY(t),t]],0xe3e6e5)
  if(detail)for(let k=-8;k<=8;k++){
   let x=k*4.097
   if(Math.abs(x)>Math.min(a,b))continue
   tube([x,roofY(z)+.014,z],[x,roofY(t)+.014,t],.021,0xcacccd,4)
  }
 }
 if(!detail)return
 tube([-37.724,12.832,-12.966],[37.724,12.832,-12.966],.069,0xc9d2d4,6)
 // Air handling equipment follows the elevated service strip along
 // the entrance. The roof falls away on both sides of the ridge.
 function duct(x,z,W,D,h){
  const y=roofY(z)
  box(x,y-.141,z,W,h+.158,D,0xc5c8c8)
  box(x,y+h+.021,z,W+.08,.098,D+.096,0xdfdfdb)
  const n=Math.max(2,Math.round(W/1.94))
  for(let i=1;i<n;i++)box(x+(i/n-.5)*W,y-.04,z,.062,h+.189,D+.065,steel)
 }
 duct(-27.165,13.073,17.713,1.377,1.199)
 duct(-34.917,4.963,2.139,16.968,1.175)
 duct(-31.358,-.094,9.082,2.764,1.562)
 duct(-23.431,10.713,25.44,1.191,.863)
 duct(-5.323,11.419,12.077,1.142,.912)
 duct(19.413,13.503,29.469,1.128,.657)
 duct(6.371,8.666,3.985,4.139,1.373)
 for(let i=0;i<5;i++){
  conditioner(F,-24.12+i*2.39,12.263,12.946,1.284)
  conditioner(F,17.214+i*3.082,12.236,9.518,1.681)
 }
 for(let i=0;i<3;i++){
  let x=2.963+i*1.061
  pole(x,13.232,8.38,1.411,.434,.434,steel,10)
  pole(x,14.638,8.38,.129,.56,.511,metal,10)
 }
 for(let i=0;i<4;i++)duct(-15.27+i*3.036,13.422,1.977,2.44,1.483)
 for(let [x,z] of [[-33.48,-20.4],[-31,-21.5],[30.13,-19.534]])conditioner(F,x,roofY(z),z,.932)
}
function support(g,F,detail,s){
 const W=F.compose(s*38.805,-5.385,-s*Math.PI/2)
 W.box(0,-.416,-.264,39.953,6.021,.535,wall)
 const corner=(x,z,X,Z)=>{
  const w=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x)
  const A=F.compose((x+X)*.5,(z+Z)*.5,a)
  A.box(0,-.355,0,w+.037,5.972,.199,wall)
 }
 corner(s*38.79,14.521,s*36.209,16.859)
 corner(s*38.736,-25.371,s*32.044,-34.246)
 F.box(s*20.416,-.539,16.536,31.617,6.098,.572,wall)
 if(!detail)return
 for(let i=0;i<19;i++)F.box(s*(5.625+1.654*i),1.978,16.841,.018,3.566,.029,ink)
 for(let i=-11;i<12;i++)W.box(i*1.631,-.096,.037,.026,5.642,.044,ink)
 let C=F.compose(s*19.514,16.857,0)
 if(s>0){
  C.box(1.315,2.229,.028,4.234,3.132,.155,ink)
  C.panel(1.315,2.307,.109,4.074,2.977,0x44484d)
  for(let i=1;i<13;i++)C.panel(1.315,2.304+i*.235,.119,4.06,.023,ink)
  C.panel(1.316,4.076,.125,.872,.101,zinc)
  doors(C,10.438,2.357,.041,2,1.053,2.373,graphite)
  W.box(10.169,.883,.041,2.599,3.052,.181,ink)
  doors(W,10.169,1.252,.163,2,1.121,2.622,metal)
 }else{
  doors(W,-14.526,1.474,.102,2,1.086,2.432,metal)
  W.box(3.045,1.724,.112,4.697,3.435,.239,graphite)
  for(let j=0;j<14;j++)W.panel(3.046,1.791+j*.221,.242,4.413,.059,metal)
 }
 for(let i=0;i<3;i++){
  const x=s*(7.597+i*2.714)
  F.box(x,3.584,16.862,1.429,1.508,.157,ink)
  F.panel(x,3.625,16.945,1.284,1.354,glass,-22)
  F.box(x,3.567,17.017,1.501,.063,.17,metal)
  F.panel(x,4.624,16.972,1.311,.058,ink)
 }
}
function foyer(g,F,detail){
 const {P,box,panel,tube,pole}=F
 const panes=detail&&g.panes?g.panes:g
 const old=panes.base
 panes.base=g.base
 const tile=panes===g?-22:19,tint=panes===g?0x435865:0x9aaab0
 // The upper lobby glass has an inclined western jamb and a straight
 // eastern mullion. The canopy and lower air lock are independent.
 const front=16.95,back=10.421,y=2.418,cap=13.59,h=5.561
 const width=4.698
 const px=(t,Y)=>-width+(Y-h)*.306+t*(2*width-(Y-h)*.306)
 const A=(f,Y)=>P(px(f,Y),Y,front)
 const topRight=P(width,cap,front)
 const tl=A(0,cap)
 for(let j=0;j<6;j++){
  const a=j/6,b=(j+1)/6
  panes.quad(A(a,h),A(b,h),A(b,cap),A(a,cap),tile,tint)
  tube([px(a,h),h,front+.011],[px(a,cap),cap,front+.011],a===0?.073:.038,ink,4)
 }
 panes.base=old
 for(let Y of [7.624,11.955,13.481]){
  const L=px(0,Y)
  box((L+width)*.5,Y,front+.037,width-L,.084,.085,ink)
 }
 const tip=(s)=>P(s*3.168,14.415,16.269)
 for(let s of [-1,1]){
  const out=P(s*width,h,front+.039)
  const high=s>0?topRight:tl
  g.tri(out,tip(s),high,19,s>0?0x837b74:graphite)
  g.tri(tip(s),high,P(s*4.744,14.419,16.194),19,metal)
  box(s*4.664,y,13.725,.201,cap-y,6.398,graphite)
 }
 g.quad(tip(-1),tip(1),topRight,tl,19,graphite)
 box(0,y-.521,13.518,9.546,.53,7.819,concrete,53)
 box(0,y,back,9.416,cap-y,.319,graphite)
 box(0,cap,13.641,9.428,.268,6.894,metal)
 curtain(F,0,y,16.671,9.372,3.141,8,2,detail,0x3e555f,ink,true)
 if(!detail)return
 doors(F,0,y,16.783,4,1.118,2.392,ink)
 box(0,5.334,17.189,9.507,.224,1.267,graphite)
 box(0,5.511,17.808,9.668,.079,.119,steel)
 for(let j=-2;j<=2;j++){
  const x=j*2.142
  tube([x,6.111,16.957],[x,5.546,17.778],.023,metal,4)
  box(x,5.299,17.272,.638,.049,.173,0xffd294,-19)
 }
 box(0,5.829,13.438,9.43,.327,6.543,pale)
 box(0,5.848,16.693,9.404,.311,.161,steel)
 for(let i=-4;i<=4;i++)box(i*1.044,6.154,16.369,.051,1.013,.051,metal)
 for(let y of [6.399,7.123])box(0,y,16.364,9.125,.046,.045,steel)
 for(let x of [-3.491,-.49,2.513]){
  box(x,6.106,10.697,2.673,5.66,.214,0xc1bdaf)
  for(let i=0;i<4;i++)box(x,6.937+i*1.157,10.855,2.174,.131,.042,0x84b0b3)
  for(let z of [11.788,14.556]){
   pole(x,10.969,z,2.583,.023,.022,0x585453,4)
   pole(x,10.749,z,.251,.431,.216,0x6a6b68,8)
   pole(x,10.713,z,.086,.371,.392,0xffdbab,8,-20)
  }
 }
 for(let s of [-1,1]){
  box(s*4.679,y,front,.189,cap-y,.18,ink)
  box(s*4.962,y+.982,16.931,.341,.338,.039,pale)
 }
}
function rear(g,F,detail){
 const W=F.compose(0,-34.253,Math.PI)
 W.box(0,-.967,-.369,64.398,13.406,.725,graphite)
 W.box(0,12.292,0,64.35,.194,.233,trim)
 curtain(W,0,4.966,.044,63.896,6.659,36,4,detail,glass,ink)
 if(!detail)return
 for(let i=-6;i<=6;i++){
  const x=i*5.126
  W.box(x,.019,.182,.239,11.808,.33,metal)
  if(i%2===0)doors(W,x+1.496,.866,.167,2,1.147,2.485,metal)
 }
 for(let h of [4.689,7.798,11.558])W.box(0,h,.206,64.434,.237,.328,steel)
}
export function ice(g,F,d,f,detail){
 const A=F.compose(mid,0,.0027)
 for(let s of [-1,1]){
  facets(g,A,detail,s)
  support(g,A,detail,s)
 }
 rear(g,A,detail)
 roof(g,A,detail)
 foyer(g,A,detail)
 if(detail)iceSquare(g,A,d)
}
