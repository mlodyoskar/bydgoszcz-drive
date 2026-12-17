import {stairs} from "./embankment.js"
import {TAU,lerp,clamp,vec} from "./util.js"
const black=0x202426,rubber=0x13181a,ivory=0xf6f6ed,green=0x167969,wood=0x552c21,rust=0xb55e35,red=0xc7291c,iron=0x484844
export function lemara(g){
 const angle=.3715,ux=Math.cos(angle),uz=Math.sin(angle)
 // Local (0,0) is the western end of the bow.
 const P=(u,y,v)=>[111.24+u*ux-v*uz,y,205.47+u*uz+v*ux]
 function box(u,y,v,w,h,d,m,k=19){
  let [x,,z]=P(u,y,v)
  g.block(x,y,z,w,h,d,m,k,angle)
 }
 function rod(u,y,v,h,r,m,n=8){
  let [x,,z]=P(u,y,v)
  g.pole(x,z,y,y+h,r,r,m,n);g.circle(x,z,y+h,r,19,m,1,n)
 }
 function line(a,b,r,m,n=6){g.bar(P(...a),P(...b),r,m,n)}
 function cross(u,y,v,r,w,m){
  g.bar(P(u,y,v-w*.5),P(u,y,v+w*.5),r,m,12)
  for(let s of [-1,1])g.bar(P(u,y,v+w*.5*s),P(u,y,v+(w*.5+.054)*s),r*1.1,black,12)
 }
 // Riveted hull with a rounded stem, belly strakes and an off-white sheer.
 let points=[]
 for(let i=0;i<11;i++){
   let t=i*Math.PI/20
   points.push([2.8*(1-Math.cos(t)),2.796*Math.sin(t),2.37-.063*Math.sin(t)])
 }
 points.push([5.81,2.796,2.28],[7.28,2.796,1.90],[40.18,2.796,1.89],[43.99,2.796,2.16],[48.52,2.793,2.24],[50.91,2.38,2.25],[51.35,1.6,2.27],[51.48,0,2.28])
 for(let i=1;i<points.length;i++){
  const [a,b,y]=points[i-1],[e,c,h]=points[i]
  for(let side of [-1,1]){
    let strip=(f,F,m,off=0)=>{
     let T=(u,v,t,q)=>P(u,t+q,side*v*(1+off+Math.min(0,t+q-1)*.056))
     g.quad(T(a,b,y,f),T(e,c,h,f),T(e,c,h,F),T(a,b,y,F),19,m)
    }
    strip(-3,-.48,black)
    strip(-.5,0,i<=11||i>14?ivory:black)
    strip(-2.39,-2.14,rust,.007)
    for(let d of [.0,.49,.95,1.39,1.76]){
     strip(-.05-d,.02-d,rubber,.015)
    }
    let top=(i<=11||i>14)
    if(i>2&&i<=10){
      let du=(i-3)/8
      let q=(a,y,b)=>P(a-.032,y,side*b*1.009)
      g.quad(q(a,y-.472,b),q(e,h-.472,c),q(e,h-.046,c),q(a,y-.046,b),64,0xffffff,side>0?.125:-.125,1,0,side>0?du:1-du)
    }
    strip(-.375,.013,wood,-.024)
  }
  g.quad(P(a,y-.358,-b),P(a,y-.358,b),P(e,h-.358,c),P(e,h-.358,-c),19,green)
 }
 // Steel covers on the cargo hold, observation area and after cabin.
 box(24.47,1.472,0,35.9,1.23,4.27,wood)
 for(let j=0;j<12;j++){
  const u=6.49+j*2.99
  for(let v of [-1,1]){
   g.quad(P(u,2.71,2.215*v),P(u+2.99,2.71,2.215*v),P(u+2.99,2.964,0),P(u,2.964,0),31,j%3?0xd9e1e3:0xc2cccd,.89,1)
   line([u,2.728,v*2.19],[u,2.994,0],.042,iron)
   line([u,2.72,v*2.179],[u+2.986,2.72,v*2.179],.05,rubber)
   line([u+.25,2.68,v*1.99],[u+.25,3.8,v*1.99],.028,ivory)
  }
 }
 for(let s of [-1,1]){
  for(let y of [3.23,3.793])line([6.73,y,s*1.99],[42.56,y,s*1.99],.024,ivory)
  for(let j=4;j<=48;j+=3.24){
   rod(j,1.47,s*2.788,1.18,.023,ivory,5)
   let x=Math.min(j+3.24,49)
   for(let h of [2.22,2.65])line([j,h,s*2.79],[x,h,s*2.79],.017,ivory,4)
  }
  for(let u of [4.1,17,28,40.31,46.94]){
   let last=null
   for(let j=0;j<=12;j++){
    let t=j*TAU/12,v=[u+.322*Math.cos(t),1.25+.322*Math.sin(t),s*2.86]
    if(last)line(last,v,.116,rubber)
    last=v
   }
   line([u,1.72,s*2.88],[u,2.25,s*2.72],.038,0xa69878)
  }
 }
 for(let u of [7.03,36.64]){
  for(let v of [-1.57,1.57]){
   let last=null
   for(let j=0;j<=16;j++){
    let t=j*TAU/16,p=[u,3.51+Math.sin(t)*.371,v+Math.cos(t)*.371]
    if(last)line(last,p,.093,j%4?0xdb4c14:ivory,6)
    last=p
   }
  }
  for(let y of [3.18,3.76])line([u-.2,y,-1.89],[u-.2,y,1.89],.027,ivory)
 }
 for(let s of [-1,1]){
  let v=1.04*s
  box(4.66,1.863,v,1.18,.33,.79,black)
  cross(4.75,2.35,v,.293,.8,iron)
  for(let k of [-1,1]){
   box(4.7,1.97,v+k*.444,1.135,.865,.086,ivory)
   box(4.7,2.798,v+k*.444,1.14,.073,.102,red)
  }
  for(let j=0;j<6;j++)cross(4.75,2.35,v+.102*(j-2.5),.291,.038,black)
  line([4.75,2.53,v],[1.27,2.32,v*1.66],.05,iron)
  for(let j of [1.01,1.54,48.95]){
   rod(j,1.87,s*1.02,.54,.183,black)
   rod(j,2.41,s*1.02,.063,.21,ivory)
  }
 }
 for(let u of [13,38.44,45]){
  box(u,2.4,0,3.41,1.34,3.85,ivory)
  box(u,3.681,0,3.578,.157,4.07,red)
  box(u,3.81,0,3.454,.061,3.962,ivory)
  for(let v of [-1,1]){
   for(let j=-1;j<2;j++)box(u+j*1.02,3.071,v*1.933,.855,.472,.045,0x354752)
   for(let j=-1;j<2;j++)box(u+v*1.723,3.06,1.02*j,.028,.47,.86,0x33474a)
  }
 }
 for(let i of [3.57,47.23]){
  let top=i<20?5.89:5.22
  rod(i,1.92,0,top-1.92,.057,0x918675)
  rod(i,top,0,.112,.09,ivory)
  if(i<20){
   for(let s of [-1,1])line([i,top-.24,0],[i+1.32,2.005,s*2.49],.01,iron,4)
   continue
  }
  for(let j=0;j<10;j++){
   let Q=(u,h)=>P(i+u,top-.099-u*.21+h,-.47*u+.151*Math.sin(5*u))
   for(let k of [0,1]){
    const s=j*.159,v=s+.159,y=-.478*k
    g.quad(Q(s,y-.478),Q(v,y-.478),Q(v,y),Q(s,y),19,k?red:ivory)
   }
  }
 }
 g.bar(P(1.47,2.41,1.62),[106.11,2.1,206.72],.049,0xb19874,6)
 g.bar(P(48.95,2.41,1.62),[164.58,2,231.46],.049,0xb19874,6)
}
function acrobat(g){
 const metal=0x615c4c,shadow=0x3e4641,gold=0x978358
 const X=113.63,Z=190.24,dx=-.351,dz=.936
 const P=(u,y,v)=>[X+u*dx-dz*v,y+38.43,Z+u*dz+dx*v]
 let start=null
 for(let j=0;j<=36;j++){
  let u=(j/36-.5)*53
  let q=P(u,.00395*u*u,0)
  if(start)g.bar(q,start,.027,0x423e37,5)
  start=q
 }
 for(let side of [-1,1]){
  let [x,y,z]=P(side*26.5,2.797,0)
  g.pole(x,z,33.3,y,.109,.074,shadow,8)
  g.pole(x,z,y-.131,y+.063,.143,.112,gold,7)
 }
 function limb(a,b,r,s,m=metal){
  let A=vec(...P(...a)),B=vec(...P(...b)),axis=B.clone().sub(A).normalize()
  let u=axis.clone().cross(vec(1,0,0)).normalize(),v=axis.clone().cross(u)
  function point(center,r,j){
   let a=j*TAU/9
   return center.clone().addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a)).toArray()
  }
  for(let j=0;j<9;j++)g.quad(point(A,r,j),point(B,s,j),point(B,s,j+1),point(A,r,j+1),19,m)
 }
 const hip=[-.07,1.19,.03],chest=[.11,1.83,0],head=[.234,2.095,.03],knee=[.18,.64,.0]
 limb([.03,.099,0],[.26,.051,.003],.087,.045)
 limb([.025,.066,0],knee,.071,.105)
 limb(knee,hip,.112,.178)
 limb(hip,[-.54,1.23,.222],.16,.101)
 limb([-.54,1.23,.222],[-.72,.72,.193],.113,.069)
 limb([-.72,.74,.193],[-.78,.53,.144],.077,.034)
 limb(hip,[-.018,1.47,.014],.207,.144,shadow)
 limb([-.017,1.44,.014],[.086,1.756,0],.159,.251)
 limb([.086,1.756,0],chest,.251,.199)
 limb(chest,head,.094,.102,shadow)
 limb([.18,1.963,.021],head,.123,.155)
 limb(head,[.25,2.238,.034],.159,.082,shadow)
 limb([.25,2.232,.034],[.24,2.263,.043],.09,.025)
 limb([.312,2.086,.034],[.401,2.029,.032],.045,.019)
 for(let sign of [-1,1]){
  let shoulder=[.077,1.78,sign*.205],elbow=[.163,1.56,sign*.589],wrist=[.416,1.34,sign*.793]
  limb(chest,shoulder,.169,.103)
  limb(shoulder,elbow,.092,.057)
  limb(elbow,wrist,.069,.043)
  limb(wrist,[.445,1.3,sign*.88],.055,.046,shadow)
 }
 limb([.449,1.309,-2.89],[.441,1.298,2.75],.025,.027,gold)
 for(let i=0;i<10;i++){
  let u=i/10
  limb([.441,1.28-u*.853,2.676],[.439,1.28-(u+.1)*.853,2.674],.009,.009,gold)
 }
 limb([.44,.44,2.68],[.412,.69,2.685],.041,.097)
 limb([.412,.69,2.685],[.482,.9,2.686],.097,.016)
}
export function quayside(g,d){
 g.base=33.04;lemara(g)
 g.base=0;acrobat(g);stairs(g,d)
}
