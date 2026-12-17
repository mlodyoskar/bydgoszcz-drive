import {white,zinc,steel,metal,graphite,glass,concrete,doors,stairs,title} from './arenaParts.js'
import {lettering} from './villaText.js'
import {bush} from './wood.js'
const wall=0xe6e4df,chrome=0xc6cacc,louver=0x9ca7a9
// Four leaf-shaped stair cores, with mitred joints where the two curved
// walls meet. The paired entrances use the seating plan orientation.
export function core(g,F,detail){
 const {P,tube,box}=F
 const r=9.178,L=7.348,cap=20.071
 const a=Math.asin(L/r),k=Math.cos(a)*r,n=detail?17:8
 const pos=(j,s,y,d=0)=>{
  const t=(2*j/n-1)*a
  return P(s*(Math.cos(t)*(r+d)-k),y,Math.sin(t)*(r+d))
 }
 for(let s of [-1,1])for(let i=0;i<n;i++){
  const band=(y,Y,m,d=0)=>g.quad(pos(i,s,y,d),pos(i+1,s,y,d),pos(i+1,s,Y,d),pos(i,s,Y,d),19,m)
  band(-.61,cap,wall)
  band(cap,cap+.124,metal,.024)
  band(cap-.671,cap,zinc,.012)
  g.tri(pos(i,s,cap),pos(i+1,s,cap),P(0,cap,0),19,0xa4a4a0)
  if(detail){
   for(let j=0;j<6;j++)band(4.137+j*2.675,4.157+j*2.675,0xb7b8b2,.014)
   if(i%2===1)g.bar(pos(i,s,4.123,.007),pos(i,s,cap,.007),.014,0xc0c1bb,4)
  }
 }
 if(!detail)return
 box(0,.134,L-.016,.354,cap+.026,.448,metal)
 for(let s of [-1,1])box(s*.255,.147,L-.123,.132,cap+.021,.538,chrome)
 box(0,cap,-.417,2.073,.711,3.319,zinc)
 for(let i=0;i<8;i++)box(0,cap+.276,-1.692+i*.367,2.217,.328,.231,metal)
 box(0,cap+.659,-.417,2.234,.137,3.454,chrome)
 box(-1.04,cap,2.721,1.311,.491,1.799,zinc)
}
export function marque(g,F,x,y,z,h,w,stacked=false){
 // Cut lettering and a concentric open arc at the dividing point.
 const c=stacked?x-w*.406:x-w*.032
 let r=stacked?h*1.323:h*.924
 for(let j=0;j<18;j++){
  const p=t=>[c+r*Math.cos(t),y+r*Math.sin(t),z+.066]
  let a=.071+j*.338,b=a+.338
  if(j>15)continue
  F.tube(p(a),p(b),r*.104,white,6)
 }
 F.tube([c-.487*r,y+r*.274,z+.066],[c+.634*r,y-.302*r,z+.066],r*.126,white,6)
 if(stacked){
  title(g,F,'IMMOBILE',x+w*.087,y+h*.159,z,h,w*.753)
  title(g,F,'ŁUCZNICZKA',x+w*.087,y-1.159*h,z,h,w*.789)
 }else{
  title(g,F,'IMMOBILE',x-w*.285,y-h*.5,z,h,w*.426)
  title(g,F,'ŁUCZNICZKA',x+w*.261,y-h*.5,z,h,w*.478)
 }
}
function number(F,x,y,z,id){
 const line=[[],[[0,.61],[.22,.81],[.22,0]],[[0,.62],[.03,.723],[.119,.81],[.304,.81],[.393,.72],[.393,.61],[0,.042],[.411,.042]],[[0,.764],[.272,.811],[.394,.706],[.394,.543],[.281,.421],[.129,.421],[.28,.421],[.399,.309],[.399,.134],[.299,.024],[.054,.024],[0,.11]],[[.332,0],[.332,.813],[.029,.271],[.461,.271]]][id]
 let last=null
 for(let [a,b] of line){
  const q=[x+a-.196,y+b,z]
  if(last)F.tube(last,q,.065,white,4)
  last=q
 }
}
export function entrance(g,F,detail,d,f,side,s,radius,approach){
 const W=F.compose(s*31.693,(radius+31.693)*.5,-s*Math.PI*.5)
 const {panel,box,tube}=W
 const w=radius-31.693,h=4.143,x=-s*(w*.5-3.932),draw=approach
 box(0,-.661,-.268,w,18.149,.49,wall)
 box(0,17.425,-w*.5,w,.226,w,chrome)
 panel(0,4.104,.013,w-.182,3.935,glass,-22,9,3)
 box(x,h-1.832,1.024,7.676,1.828,2.433,concrete,53)
 const drop=h-draw,n=Math.max(6,Math.round(drop/.182)),depth=n*.334
 stairs(W,x,h,2.191,7.631,drop+.066,depth,n,detail,[-3.457,-.692,.692,3.457])
 if(!detail){
  for(let k of [8.016,12.41,15.376])panel(0,k,.027,w-.266,1.221,metal)
  return
 }
 const id=side===0?(s>0?2:3):side===1&&s>0?4:side===3&&s<0?1:0
 for(let j=0;j<10;j++)box((j/9-.5)*(w-.202),4.153,.117,.072,3.826,.107,chrome)
 for(let k of [5.18,6.348,7.645])box(0,k,.088,w-.194,.073,.121,chrome)
 for(let [y,n,spacing] of [[7.962,14,.211],[12.592,8,.192],[15.415,5,.207]]){
  panel(0,y-.03,.051,w-.247,n*spacing,metal)
  for(let j=0;j<n;j++){
   const Y=y+j*spacing
   box(0,Y,.102,w-.13,.113,.211,j%2?steel:louver)
   panel(0,Y+.105,.213,w-.142,.032,zinc)
  }
 }
 for(let y of [11.239,11.924,14.455,16.938])panel(0,y,.09,w-.118,.021,chrome)
 for(let j=0;j<5;j++)box((j/4-.5)*(w-.074),7.876,.122,.056,9.548,.228,chrome)
 doors(W,x,h,.158,4,1.107,2.349,metal)
 for(let dir of [-1,1])box(x+dir*2.91,h,.309,1.322,2.921,.407,wall)
 box(x,6.495,.282,7.002,1.256,.413,zinc)
 box(x,7.585,.703,7.343,.157,1.304,metal)
 box(x,7.396,1.299,7.369,.183,.16,chrome)
 for(let dir of [-1,1])box(x+dir*1.439,7.548,.833,1.889,.046,.179,0xffedcc,-27)
 lettering(g,W,'TRYBUNA '+['C','D','A','B'][side],x,6.741,.501,.375,graphite,.031)
 if(id){
  const t=x-s*2.859
  panel(t,h+.428,.526,1.152,1.682,metal)
  number(W,t,h+.693,.548,id)
  lettering(g,W,'KASA',t,h+1.664,.543,.172,white,0)
 }
 if(side===1&&s>0||side===3&&s<0){
  for(let j of [-3.307,0,3.307])box(x+j,8.084,.316,.073,2.67,.439,metal)
  marque(g,W,x,9.459,.518,.737,7.752,true)
 }
 for(let t of [0,1]){
  const a=t?s*2.581:-s*(w*.5+.914),b=2.448+depth
  let [u,,v]=W.P(a,0,b)
  bush(f,u,d.drawY(u,v)-.17,v,1.912,t?1.073:.905,4,0xcbd6a3)
 }
}
