import {foyerWall,riverStair} from './arenaFoyer.js'
import {vault} from './arenaVault.js'
import {core,entrance,marque} from './arenaEntry.js'
import {white,zinc,steel,metal,graphite,glass,concrete,doors,curtain,stairs,pale} from './arenaParts.js'
import {lettering} from './villaText.js'
import {bush} from './wood.js'
import {pavers,parking} from './villaShop.js'
import {markPart} from './fittings.js'
import {cafePart} from './cafeFurniture.js'
import {centre} from './arenaGrade.js'

const elevations=[47.879,47.237,44.78,47.238]
function lounge(g,F,detail,side){
 // A projecting gallery with a run of raking concrete brackets. The
 // front-most fins and balcony rail sit in front of the glazing.
 const {box,panel,tube,poly}=F
 const rear=elevations[side],floor=13.173,front=50.716,inner=side===2?18.964:18.291
 const r=inner
 box(0,floor-.411,(front+rear)*.5,2*r,.428,front-rear+.121,pale,53)
 box(0,floor,(front+rear)*.5,2*r,5.509,front-rear,graphite)
 curtain(F,0,floor,front+.029,2*r,5.456,24,4,detail,0x405c6a,metal,false,side===2)
 for(let s of [-1,1]){
  const T=F.compose(s*(inner+.046),(rear+front)/2,-s*Math.PI*.5)
  T.box(0,floor-.16,0,front-rear+.284,5.614,.221,white)
  for(let j=0;j<4;j++)T.panel(0,16.897+j*.267,.135,front-rear+.374,.178,metal)
 }
 if(!detail)return
 const n=side===2?6:8
 for(let j=0;j<=n;j++){
  const t=(j/n*2-1)*(inner-.242)
  const rearY=side===2?10.623:10.85
  for(let s of [-1,1]){
   const x=t+.205*s
   poly([[x,rearY,rear],[x,floor-.334,front-.05],[x,floor-.25,front-.05],[x,floor-.25,rear]],white)
  }
  poly([[t-.206,rearY,rear],[t+.206,rearY,rear],[t+.206,floor-.334,front-.04],[t-.206,floor-.334,front-.04]],pale)
  box(t,floor,front+.178,.117,5.771,.413,steel)
  tube([t,15.831,front+.219],[t,17.668,front+.723],.062,steel,5)
  if(side===2)box(t,-.296,rear+.128,.501,rearY+.416,.582,pale,53)
 }
 for(let i=0;i<8;i++)box(0,15.746+i*.264,front+.555,r*2+.284,.137,.279,metal)
 for(let y of [13.21,13.651,14.197])box(0,y,front+.321,2*r+.1,.061,.079,steel)
 for(let j=0;j<25;j++)box((j/12-1)*(r-.164),13.171,front+.276,.049,1.136,.068,metal)
 if(side===2){
  for(let j=-4;j<=4;j++)box(j*3.296,16.74,front+.725,.106,2.411,.228,metal)
  marque(g,F,0,18.022,front+.89,1.218,28.125)
 }
}
function wing(g,F,d,f,detail,side){
 const {box,panel}=F,R=elevations[side],rear=side===2
 const bottom=rear?-.318:3.231
 box(0,-1.021,R-1.833,63.327,bottom+1.106,3.664,concrete,53)
 foyerWall(g,F,R,detail,side)
 for(let s of [-1,1]){
  const Q=F.compose(s*31.671,(R+31.618)*.5,-s*Math.PI*.5)
  Q.box(0,17.42,-3.562,R-31.568,.185,7.237,zinc)
  if(!rear&&(side===0||s===1&&side===1||s===-1&&side===3)){
   entrance(g,F,detail,d,f,side,s,R,2.361)
  }else if(!rear||s===1){
   const w=R-31.616
   Q.box(0,-.415,-.324,w,17.965,.558,zinc)
   if(detail){
    for(let i=0;i<15;i++)Q.panel(0,8.448+i*.519,.067,w,.277,steel)
    curtain(Q,0,.178,.044,w,7.843,8,4,true,glass,steel)
    if(!rear)doors(Q,-s*3.214,.196,.121,4,1.066)
   }
  }
  if(detail){
   box(s*31.666,-.091,R,.121,17.672,.149,steel)
   panel(s*25.737,16.808,R+.056,11.58,.683,glass,-22,6,1)
  }
 }
 if(detail){
  if(rear){doors(F,0,-.064,R+.211,6,1.083,2.663);riverStair(g,F,d,f)}
  else {
   box(0,3.104,R+.119,63.362,.194,.373,zinc)
   box(0,6.314,R+.071,63.349,.187,.241,graphite)
   for(let j=-3;j<=3;j++)box(7.912*j,2.613,R+.136,.091,14.936,.117,steel)
  }
 }
 if(!rear)box(0,17.48,R-.732,63.331,.132,1.498,steel)
 lounge(g,F,detail,side)
}
function annex(g,F,detail){
 const {poly,box}=F
 const plan=[[8.244,-40.174],[36.916,-68.719],[36.948,-73.083],[47.925,-62.14],[47.922,-46.434],[50.124,-44.386],[50.085,-37.9],[44.479,-32.344],[24.766,-29.987]]
 const high=[[9.925,-41.914],[25.127,-56.91],[34.793,-47.271],[35.62,-40.711],[40.72,-35.675],[29.996,-25.734],[8.503,-28.732]]
 function office(loop,h,low){
  poly(loop.map(([x,z])=>[x,h,z]),0x929697,53)
  for(let i=0;i<loop.length;i++){
   let [x,z]=loop[i],[X,Z]=loop[(i+1)%loop.length]
   const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,x-X)
   const W=F.compose((x+X)/2,(z+Z)/2,a)
   W.box(0,-.67,-.201,w+.111,h+.669,.386,pale)
   W.box(0,h-.207,.027,w+.111,.395,.158,steel)
   if(low&&i===1||w<3.41||i>5)continue
   curtain(W,0,.149,.032,w-.62,h-.783,Math.max(1,Math.round(w/1.76)),low?4:6,detail,glass,steel,true,true)
   if(detail){
    W.box(0,3.921,.137,w,.204,.297,pale)
    if(low&&i===3)doors(W,0,.421,.357,4)
    if(i===0||i===2){
     const n=Math.max(2,Math.round(w/6.335))
     for(let j=0;j<=n;j++)W.box((j/n-.5)*(w-.214),-.341,.199,.298,h+.321,.494,white)
    }
   }
  }
 }
 office(plan,8.178,true);office(high,12.432,false)
 for(let s of [-1,1])box(34.787+s*2.319,8.012,-58.162,.446,1.019,9.733,white)
 if(!detail)return
 let T=F.compose(35.291,-59.843,Math.PI*.75)
 T.box(0,8.113,0,8.973,.376,5.049,zinc)
 for(let i=0;i<4;i++)T.box(-2.586+i*1.691,8.535,-.722,1.431,.627,1.967,steel)
 T.box(0,8.146,2.488,9.146,.709,.274,pale)
}
function grounds(g,F,d,f){
 // A bank rises below the south glazing. Bike racks form a short
 // independent row, with the stone markers at the steps set apart.
 const {P,box,tube,pole}=F
 for(let j=0;j<12;j++){
  let a=(j/6-1)*31.73,b=a+31.73/6
  g.quad(P(a,3.217,47.971),P(b,3.217,47.971),P(b,2.126,51.439),P(a,2.126,51.439),15,0x879455,1.2,1.1)
  for(let k=0;k<2;k++){
   let x=a+(b-a)*(.23+.51*k),[u,,v]=P(x,0,49.368)
   bush(f,u,g.base+2.473,v,1.612,.778+.089*Math.sin(j),4,0xc0d79a)
  }
 }
 arenaRacks(g,F,d)
 for(let i=-1;i<=1;i+=2){
  for(let j=0;j<4;j++){
   const start=g.count,x=i*(32.681+j*2.736)
   let [a,,b]=P(x,0,55.472)
   let y=d.drawY(a,b)-g.base
   pole(x,y-.162,55.472,.906,.191,.136,0x8c8981,8,53)
   pole(x,y+.601,55.472,.063,.151,.152,white,8)
   markPart(g,start,F,x,55.472,"post",null,g.base+y)
  }
 }
}
export function arenaRacks(g,F,d){
 for(const s of [-1,1])for(let j=0;j<5;j++){
   const T=F.compose(s*(21.886+j*1.174),52.7645,Math.PI*.5)
   if(!g){cafePart(d,T,"rack",.065,.97,.5375,"stojak",.73);continue}
   const [u,,v]=T.P(0,0,0),y=d.drawY(u,v)-g.base,first=g.count
   for(const x of [-.5375,.5375])T.pole(x,y-.07,0,.996,.044,.044,metal,6)
   T.tube([-.5375,y+.926,0],[.5375,y+.926,0],.045,steel,6)
   markPart(g,first,T,0,0,"rack",null,g.base+y)
 }
}
export function luczniczka(g,F,d,f,detail){
 const Q=F.compose(...centre)
 for(let j=0;j<4;j++){
  const W=Q.compose(0,0,j*Math.PI*.5)
  vault(g,W,detail)
  wing(g,W,d,f,detail,j)
  core(g,W.compose(33.283,33.283,-Math.PI*.25),detail)
 }
 annex(g,F,detail)
 if(detail){
  grounds(g,Q,d,f)
  parking(g,d,F,-26.387,-72.9,16)
 }
}
