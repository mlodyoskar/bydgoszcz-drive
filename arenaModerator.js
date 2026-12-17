import {moderateVault} from './arenaModerVault.js'
import {forecourt} from './arenaModerGround.js'
import {white,zinc,steel,metal,graphite,glass,concrete,doors,curtain,stairs,pale,title} from './arenaParts.js'
import {pavers,parking} from './villaShop.js'
import {bush} from './wood.js'

const c=103.379,apron=10.661,upper=11.388,stanchion=0xa9adaf,dark=0x5d686b,grey=0xc3c6c7
const panels=[0xc4c7c8,0xb9bdbf,0xb6b8bb,0xbfc4c9,0xc5c8ca,0xc7c8c8]
function stairCore(g,F,detail,front,left){
 const {P,box,tube}=F
 const y=front?1.893:-.412,H=12.427,n=detail?16:6
 // A pair of circular segments meets at each pointed end of a core.
 const length=7.348,radius=8.451,arc=Math.asin(length/radius),k=radius*Math.cos(arc)
 function pt(i,s,y,p=0){
  const t=(i*2/n-1)*arc
  return P(s*(Math.cos(t)*(radius+p)-k),y,Math.sin(t)*(radius+p))
 }
 for(let j of [-1,1]){
  for(let i=0;i<n;i++){
   const sheet=(lo,hi,m,off=0,tile=19)=>g.quad(pt(i,j,lo,off),pt(i+1,j,lo,off),pt(i+1,j,hi,off),pt(i,j,hi,off),tile,m)
   g.tri(pt(i,j,H),pt(i+1,j,H),P(0,H,0),19,steel)
   sheet(H-.051,H+.152,dark,.034)
   if(!detail){sheet(y,H,grey);continue}
   const levels=[y,2.92,5.346,6.374,9.371,10.42,11.366,H]
   for(let p=0;p<levels.length-1;p++){
    let low=levels[p],hi=levels[p+1],m=panels[(p+3*Math.floor(i/2)+(left?1:0))%panels.length]
    const pane=p<=2&&i>=n-4
    if(p===3||p===1)m=i%7<3?0x9b9fa4:0xb1b5b6
    if(i===n-1)m=metal
    sheet(low,hi,pane?glass:m,0,pane?-22:19)
    sheet(hi-.018,hi+.011,pane?metal:0x9b9fa4,.011)
   }
   g.bar(pt(i,j,y,.014),pt(i,j,H,.014),.016,0x969da0,4)
   if(i>=n-5){
    g.bar(pt(i,j,y,.026),pt(i,j,6.39,.026),.043,dark,5)
    sheet(4.527,4.649,metal,.027)
    sheet(6.345,6.445,graphite,.047)
   }
  }
 }
 box(0,y-.246,length-.052,.168,H-y+.328,.327,metal)
 if(!detail)return
 for(let s of [-1,1])box(s*.241,y-.252,length-.172,.178,H-y+.311,.341,zinc)
 box(0,H-.091,0,2.558,.902,2.979,metal)
 box(0,H+.792,0,2.711,.166,3.151,zinc)
 for(let i=0;i<6;i++)box(0,H+.932,i*.377-.951,2.502,.165,.241,steel)
 box(.822,H-.049,-2.647,1.534,.584,1.048,pale)
}
function frontage(g,F,detail){
 const {box,panel,pole}=F
 const u=37.188,z=9.341,h=4.837
 box(c,7.743,z-1.052,u,upper-7.743,2.123,0xd4d7d9)
 box(c,upper-.106,z,u,.154,.242,dark)
 box(c,1.121,8.483,38.438,h-1.121,3.612,grey,53)
 curtain(F,c,h,7.311,39.472,7.769-h,24,2,detail,glass,dark,true)
 if(detail){
  for(let i=-3;i<=3;i++){
   pole(c+i*5.829,h,8.743,2.957,.164,.161,stanchion,10)
   pole(c+i*5.829,h-.091,8.743,.258,.217,.196,metal,10)
  }
  for(let i=-6;i<=6;i++)box(c+i*2.917,7.776,z+.016,.026,3.484,.034,steel)
  for(let i=1;i<=4;i++)panel(c,7.744+i*.712,z+.037,u,.03,metal)
  for(let i of [-1,1])doors(F,c+i*3.411,h,7.544,4,1.196,2.376,dark)
  for(let j=-5;j<=5;j++)box(c+j*2.362,8.637,z+.181,.083,1.963,.271,steel)
  for(let k of [8.641,9.318,10.137])box(c,k,z+.366,24.147,.071,.134,metal)
  title(g,F,'GRUPA MODERATOR',c-3.142,8.972,z+.495,1.275,17.513,white)
  title(g,F,'ARENA',c+9.074,8.972,z+.495,1.275,5.896,white)
 }
 stairs(F,c,h,10.284,39.162,.818,2.273,6,detail,[-8.756,-2.922,2.922,8.756],0xbdbfbc)
}
function flank(g,F,d,f,detail,s){
 const {box,panel,P}=F
 box(0,-.631,-.488,57.811,upper+.631,.991,grey)
 box(0,upper-.133,0,58.071,.153,.218,metal)
 if(!detail)return
 box(0,.117,.037,55.936,3.671,.294,concrete,53)
 for(let j=-10;j<=10;j++)panel(j*2.538,4.001,.039,.028,7.376,steel)
 for(let j=0;j<9;j++)panel(0,4.071+j*.821,.042,53.819,.026,steel)
 for(let i=-12;i<=12;i++)box(i*2.092,6.584,.108,.072,1.417,.122,zinc)
 for(let j=0;j<10;j++)box(0,6.608+j*.143,.119,50.251,.071,.158,stanchion)
 for(let i=0;i<17;i++){
  const u=(i/17-.5)*53.275,v=u+53.275/17
  const p=(x,z)=>{
   let [X,,Z]=P(x,0,z)
   return P(x,d.drawY(X,Z)-g.base+.089,z)
  }
  const bank=s<0?4.637:5.054
  g.quad(P(u,3.846,.241),P(v,3.846,.241),p(v,bank),p(u,bank),15,0x879856,1.43,1.7)
  if(i===0||i===16){
   const x=i===0?u:v
   g.tri(P(x,3.846,.134),p(x,.134),p(x,bank),53,concrete)
  }
  const [x,,z]=P(u+.961,0,1.102)
  bush(f,x,g.base+3.143,z,1.439,.648,i%3===0?5:7)
 }
}
function back(g,F,detail){
 const {box,panel}=F
 box(0,-.86,-1.288,35.04,upper+.848,2.558,grey)
 box(0,upper-.137,0,35.229,.151,.239,metal)
 curtain(F,0,4.137,.023,34.027,3.289,19,3,detail,glass,metal)
 if(!detail)return
 for(let i=-5;i<=5;i++)box(i*3.157,.021,.097,.173,10.451,.216,steel)
 for(let i=-2;i<=2;i++)doors(F,i*6.324,.015,.241,2,1.084,2.564,dark)
 for(let j=0;j<5;j++)box(0,8.083+j*.421,.069,34.011,.089,.092,steel)
}
export function moderator(g,F,d,f,detail){
 F.box(c,-.574,-24.662,48.851,apron+.574,63.85,grey)
 F.box(c,apron-.113,-24.13,49.761,.136,66.317,0xc8cdcd)
 moderateVault(g,F,detail)
 for(let i of [-1,1]){
  flank(g,F.compose(c+i*24.943,-25.324,-i*Math.PI/2),d,f,detail,i)
  for(let j of [-1,1]){
   const A=F.compose(c+i*22.893,j>0?5.744:-56.174,-i*(j>0?1:3)*Math.PI*.25)
   stairCore(g,A,detail,j>0,i<0)
  }
 }
 frontage(g,F,detail)
 back(g,F.compose(c,-56.581,Math.PI),detail)
 forecourt(g,F,d,f,detail)
 if(!detail)return
 parking(g,d,F,84.36,-82.712,6)
 parking(g,d,F,106.018,-82.712,6)
 parking(g,d,F.compose(150.499,-51.27,Math.PI*.5),0,-4.75,23)
}
