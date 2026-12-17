import {recordPart} from "./fittings.js"
import {frame,along} from "./masonry.js"
import {TAU,lerp,rng,hash} from "./util.js"
import {bush,tuft} from "./wood.js"
import {face} from "./shell.js"
const iron=0x34383b,brass=0xc29349,polish=0xe6e1d7,teak=0x704831
// Small river cruisers moored alongside Wyspa Młyńska. The waterline,
// chine, gunwale and foredeck are separate sections of the hull.
export function cruiser(g,x,y,z,angle,size,stripe,detail,mast=false){
 const F=frame(g,x,z,angle), {box,panel,pole,tube,compose}=F
 let q=size/7.7
 const P=(u,h,v)=>F.P(u*q,h*q,v*q)
 const levels=[[-.28,.732,0x443432],[.072,.89,0x333333],[.51,1.08,stripe],[.727,1.16,polish],[.891,1.19,iron],[.949,1.2,0xdfd5c6]]
 const sides=[[-3.73,.693,.01],[-3.244,.865,0],[-1.88,.97,0],[.74,1,.022],[1.84,.937,.054],[2.85,.64,.19],[3.62,.24,.336],[3.97,.008,.45]]
 for(let side of [-1,1]){
  const p=(j,k)=>P(sides[j][0]+(levels[k][0]-.9)*(j/7-.5)*.81,levels[k][0]+sides[j][2]*Math.max(0,levels[k][0]),sides[j][1]*side*levels[k][1])
  for(let j=1;j<sides.length;j++){
    for(let k=1;k<levels.length;k++)g.quad(p(j-1,k-1),p(j,k-1),p(j,k),p(j-1,k),19,levels[k][2])
    if((j>3||j===1)&&detail){
     let a=p(j-1,5),b=p(j,5)
     tube(a,[a[0],a[1]+.53*q,a[2]],.012,polish,4)
     tube([a[0],a[1]+.53*q,a[2]],[b[0],b[1]+.53*q,b[2]],.018,polish,4)
    }
  }
  for(let i=0;i<2;i++)F.compose(q*(.53+i*.63),q*side*1.14,side===1?0:Math.PI).disk(0,q*.72,.019,q*.1,iron,9)
 }
 for(let j=1;j<sides.length;j++){
   let idx=[j-1,j,j,j-1]
   let vertices=idx.map((i,k)=>P(sides[i][0]+.03*(i/7-.5),.949+sides[i][2]*.95,sides[i][1]*1.2*(k<2?-1:1)))
   g.quad(...vertices,-33,0xe5dfcf)
 }
 box(-3.593*q,.09,0,.235*q,.81*q,1.49*q,polish)
 box(-3.74*q,.139,0,.42*q,.68*q,.57*q,iron)
 box(-.186*q,.932*q,0,3.55*q,.399*q,1.92*q,polish)
 for(let s of [-1,1]){
   let z=s*.83
   const pt=(t,b)=>P(t,b,z*(1-(b-1.22)*.28))
   g.quad(pt(-1.73,1.226),pt(1.59,1.226),pt(.89,2.067),pt(-1.47,2.067),-21,0x365764)
   for(let j=0;j<=3;j++){
    let u=j/3
    tube(pt(lerp(-1.73,1.59,u),1.226),pt(lerp(-1.47,.89,u),2.067),.042,polish,4)
   }
 }
 for(let [x,X] of [[-1.73,-1.47],[1.59,.89]]){
  g.quad(P(x,1.226,-.83),P(x,1.226,.83),P(X,2.067,.632),P(X,2.067,-.632),-21,0x384653)
 }
 box(-.29*q,2.053*q,0,2.74*q,.128*q,1.59*q,polish)
 if(detail){
  box(-.43*q,2.175*q,0,.61*q,.084,.55*q,black)
  for(let i=0;i<3;i++)for(let s of [-1,1]){
    let u=(i-1)*1.48*q
    pole(u,.259*q,s*1.21*q,.61*q,.123*q,.097*q,polish,7)
    pole(u,.84*q,s*1.21*q,.125*q,.092*q,.029*q,0x425878,7)
  }
  pole(-.88*q,2.1*q,.21*q,.928*q,.027,.014,iron,4)
  tube(P(-2.51,.94,0),P(-3.06,2.64,0),.02,iron,4)
  for(let j=0;j<2;j++)g.quad(P(-3.02,2.62-.21*j,0),P(-3.84,2.52-.21*j,.121),P(-3.88,2.298-.21*j,.12),P(-2.947,2.407-.21*j,0),19,j?0xb22136:polish)
 }
 if(mast){
   pole(1.25*q,.94*q,0,8.52*q,.064,.043,0xcacccd)
   tube(P(1.25,2.66,0),P(-2.97,2.74,0),.095,stripe,7)
   for(let x of [-3.6,3.7])tube(P(x,1.07,0),P(1.25,9.43,0),.009,0x45413c,4)
 }
}
const black=0x171818
export function willow(g,f,d,x,z,height,detail){
 let R=rng(hash(x*10,z*10))
 const y=d.ground(x,z),s=height/12
 let floor=g.base;g.base=0
 g.pole(x,z,y-.72,y+3.89*s,.51*s,.361*s,0x6a5e54,9,30)
 for(let j=0;j<12;j++){
   let t=2.384*j,u=Math.cos(t),v=Math.sin(t)
   let reach=(3.91+R()*1.34-j*.133)*s
   let top=(8.34+j*.24+R()*1.02)*s
   let X=x+reach*u,Z=z+reach*v
   let pt=[x+u*reach*.33,y+top*.71,z+v*reach*.33],end=[X,y+top,Z]
   g.bar([x,y+(2.16+1.48*R())*s,z],pt,.157*s,0x635749,6)
   g.bar(pt,end,.091*s,0x5c5145,5)
   for(let i=0;i<2;i++)tuft(f,x+u*reach*.62,y+top*.57,z+v*reach*.62,6.42*s,top*.561,2,t+i*1.53,0x9dab6e,0,.22)
   const colors=[0xbac680,0xcad09e,0xabbc6c,0x919957]
   for(let k=0;k<(detail?9:4);k++){
    let b=t+(R()-.5)*.64,c=Math.cos(b),n=Math.sin(b)
    let w=(1.79+R()*.876)*s,h=(.419+R()*.473)*top
    let m=colors[Math.floor(R()*4)]
    tuft(f,x+(reach+.77*s)*c,y+top-h,z+(reach+.77*s)*n,w,h,2,b+1.5,m,.06,0)
    if(detail)tuft(f,x+(reach+.36*s)*c,y+top-h*.97,z+(reach+.36*s)*n,w*.884,h,2,b+.37,m,.11,-.371)
   }
 }
 g.base=floor
}
const piers=[[-324.44,122.39],[-322.9,117.94],[-306.03,123.72],[-306.63,125.34],[-304.43,126.04],[-303.98,124.83],[-270.41,136.89],[-275.63,150.96],[-293.59,162.26],[-296.12,159.95],[-290.97,156.53],[-289.85,155.85],[-289.04,157.12],[-277.34,149.38],[-276.11,145.05],[-278.72,138.91],[-305.82,129.57],[-305.44,128.53],[-307.62,127.78],[-308.59,130.5],[-309.25,129.93],[-312.62,128.77],[-323.92,124.79],[-324.42,124.59],[-325.07,124.33]]
export function docks(g,d,detail,f){
 const h=.675
 face(g,[piers.map(([x,z])=>[x,h,z])],-33,0xccbdb0,3.67)
 for(let j=0,i=piers.length-1;j<piers.length;i=j++){
   let [x,z]=piers[i],[X,Z]=piers[j],L=Math.hypot(X-x,Z-z)
   g.wall(x,z,X,Z,-.179,h,53,0x706b66,L*.56,.54)
   let T=along(g,x,z,X,Z)
   T.box(0,h,0,L,.069,.154,0x8e8079)
   if(detail&&j<9)for(let k=1.61;k<L;k+=4.13){
    T.pole(k-L*.5,h,0,.243,.065,.067,iron,6)
    T.pole(k-L*.5,h+.224,0,.065,.127,.106,iron,6)
   }
 }
 const trunk=g.count,twigs=f.count,baseY=d.ground(-291.42,151.16)
 willow(g,f,d,-291.42,151.16,11.27,detail)
 recordPart(g,trunk,-291.42,151.16,"tree",null,baseY)
 recordPart(f,twigs,-291.42,151.16,"tree",null,baseY)
 const h0=g.base
 g.base=0
 for(let [x,z,a,L,c,m] of [[-316.98,117.5,.329,8.31,0x183f57,true],[-296.3,124.79,.356,7.68,0x202c48],[-283.8,129.1,3.5,8.47,0x4b514a,true],[-275.18,132.13,.342,6.46,0x7d4236],[-271.06,145.94,1.918,7.51,0x31343b],[-281.42,156.93,-.556,8.51,0x6f3130],[-290.5,162.91,2.58,6.69,0x174270],[-329.52,191.78,-.556,7.501,0x15344a]]){
   g.base=33.05
   cruiser(g,x,0,z,a,L,c,detail,m)
 }
 g.base=h0
}
// Steel stop gates with a real drop between hydraulic reaches.
function weir(F,w,h,detail,underRoad=false){
 let {box,panel,tube,pole,compose}=F
 const concrete=0x958c80,rail=0xc79c43,gate=0x373938
 for(let i=-1;i<=1;i++){
   let x=w*.5*i
   box(x,-.471,0,1.31,4.118,4.56,concrete,53)
   box(x,h-.41,0,1.38,.22,4.62,0xaaa79c)
   box(x,h-.067,0,.825,1.8,.884,iron)
   box(x,h+1.64,0,1.19,.67,1.122,0xb39657)
   box(x,h+2.32,0,1.28,.096,1.243,0x958451)
   for(let s of [-1,1]){
    box(x+s*.44,h-.06,.421,.084,1.83,.11,rail)
    if(detail)tube([x+s*.43,h+1.61,.34],[x+s*.43,h+.653,1.341],.044,iron)
   }
 }
 box(0,-.851,0,w,3.995,.63,gate)
 for(let j=0;j<=3;j++)box(0,.41+j*.742,.31,w,.187,.178,0x645c57)
 box(0,h-.51,0,w+.74,.381,1.9,0x6a6154)
 if(!underRoad)for(let s of [-1,1]){
  for(let i of [1,2,3])box(0,h-.162+i*.369,s*.95,w+.41,.058,.068,rail)
  for(let j=0;j<13;j++)pole(w*(j/12-.5),h-.177,s*.95,1.118,.039,.037,rail,5)
 }
 if(!detail)return
 tube([-w*.52,h+1.598,0],[w*.52,h+1.598,0],.088,0x477462,6)
 for(let i of [-1,1])for(let j=1;j<16;j++){
   let x=i*(.55+(w*.5-.99)*j/16)
   box(x,.02,.394,.071,h-.5,.093,iron)
 }
}
export function jaz(g,d,detail,f){
 g.base=33.05
 let F=frame(g,-60.17,193.8,-1.9567)
 weir(F,14.265,3.75,detail)
 let H=frame(g,-58.56,179.75,-.382)
 H.box(0,-.46,0,5.67,4.216,2.81,0xa9a498,53)
 H.box(0,3.69,0,5.52,2.62,2.731,0xe1b357)
 for(let i of [-1,1]){
   let B=H.compose(0,1.376*i,i>0?0:Math.PI)
   B.panel(0,4.36,0,4.029,1.442,0x415358,-22,4,1)
   for(let j=-2;j<=2;j++)B.panel(j*1.003,4.36,.017,.088,1.44,iron)
 }
 H.compose(0,0,Math.PI/2).pitch(0,-3.11,3.11,1.677,6.287,1.034,0x9d979b,-32)
 for(let i of [-1,1])H.poly([[-2.81*i,6.2,-1.36],[-2.81*i,7.3,0],[-2.81*i,6.2,1.36]],0xc9a662)
 // Stream divide and rock apron below the weir.
 F.box(0,-.19,5.56,1.025,1.404,9.43,0xa4a293,-34)
 for(let j=0;j<4;j++)for(let k=0;k<2;k++){
   let x=(k-.5)*7.04
   F.box(x,-.254,2.71+j*1.303,5.762,.587-.091*j,.62,0x949790,53)
 }
 const R=rng(391)
 for(let j=0;j<(detail?52:17);j++){
   let x=(R()-.5)*15,z=8+R()*6
   if(Math.abs(x)<2)z*=1.33
   let y=.16+R()*.49
   F.pole(x,-.16,z,y,.47+R()*.41,.15+R()*.24,0x89857c,6,53)
   F.pole(x,y-.16,z,.162,.241,.001,0x9a958b,6,53)
 }
}
export function tamka(g,d,detail){
 g.base=33.05
 const S=frame(g,-344.83,109.64,-1.3037)
 for(let s of [-1,1]){
   S.box(s*4.68,-.54,-1.79,1.16,5.041,8.91,0x7a776c,53)
   S.box(s*4.68,4.443,-1.79,1.26,.232,9.04,0xa29d90,53)
 }
 weir(S,9.12,3.888,detail,true)
 let T=frame(g,-356.65,163.642,.3418)
 for(let s of [-1,1]){
   let x=s*4.29
   T.box(x,1.026,0,.415,3.647,5.612,0x938e86,53)
   T.box(x,4.65,0,.49,.136,5.654,0xb8b3ab,53)
   T.box(x,5.725,0,.071,.079,5.598,iron)
   T.box(x,4.978,0,.056,.073,5.598,iron)
   if(detail)for(let k=-15;k<=15;k++)T.box(x,4.777,k*.18,k%5?.038:.065,1,.074,iron)
 }
}
