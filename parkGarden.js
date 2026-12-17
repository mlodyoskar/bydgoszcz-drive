import {markPart} from "./fittings.js"
import {frame} from './masonry.js'
import {milk,wood,steel,metal,oak,ash,placard} from './parkSite.js'
import {pavers} from './villaShop.js'
import {lettering} from './villaText.js'
import {rng,TAU} from './util.js'
import {bush} from './wood.js'
import {entrancePoints,monoliths} from './parkPlots.js'
import {cascade} from './parkCascade.js'
const pine=0x304737,lichen=0x799147
function height(d,F,x,z){
 let [u,,v]=F.P(x,0,z)
 return d.drawY(u,v)
}
function board(g,d,F,x,z,w,detail,map){
 let H=height(d,F,x,z),W=F.compose(x,z,-Math.PI*.435)
 for(let s of [-1,1]){
  W.pole(s*w*.5,H-.279,0,2.486,.088,.093,ash,8)
  if(s>0)W.tube([-w*.612,H+.697,0],[w*.612,H+.697,0],.07,wood,7)
  W.box(0,H+2.189,s*.174,w+.625,.079,.364,ash)
  W.poly([[-w*.5-.315,H+2.207,s*.368],[w*.5+.315,H+2.207,s*.368],[w*.5+.315,H+2.401,0],[-w*.5-.315,H+2.401,0]],0xa58d76,-33)
 }
 W.box(0,H+.843,0,w,.968,.083,wood)
 W.panel(0,H+.885,.059,w-.202,.871,0xf5edd7)
 if(!detail)return
 if(map){
  W.panel(0,H+1.605,.072,w-.204,.154,pine)
  lettering(g,W,'OGRÓD BOTANICZNY',0,H+1.642,.081,.069,milk,0,wood,19,w-.381)
  for(let j=0;j<6;j++){
   let x=-.574+.171*(j%3),y=H+.996+.217*Math.floor(j/3)
   W.disk(x,y,.072,.126,j%2?lichen:0x50865b,8,19,0,TAU,.158)
  }
  W.tube([-.618,H+.951,.087],[-.206,H+1.44,.087],.019,milk,4)
  W.tube([-.24,H+1.015,.082],[-.51,H+1.362,.082],.011,0x5389af,4)
  placard(W,.373,H+.912,.069,.612,.612)
 }else{
  for(let j of [-1,1])placard(W,j*.32,H+.93,.061,.551,.761)
 }
}
function gateway(g,d,f,p,detail){
 let F=frame(g,...p),id=p[3]
 const H=height(d,F,0,0),{box,panel,pole}=F
 if(id===3){
  for(let [x,z] of [[-2.315,0],[2.312,0],[-5.921,2.519],[-3.11,2.519]])pole(x,height(d,F,x,z)-.151,z,2.201,.071,.071,pine,6)
  box(-4.511,H+.722,2.519,2.936,1.144,.098,pine)
  panel(-4.511,H+.782,2.578,2.811,1.017,0xeee9d9)
  if(detail){
   lettering(g,F,'OGRÓD BOTANICZNY',-4.511,H+1.489,2.602,.171,pine,0,wood,19,2.541)
   lettering(g,F,'IHAR',-4.511,H+.947,2.602,.365,pine,0)
  }
  return
 }
 for(let s of [-1,1]){
  let x=2.636*s,Y=height(d,F,x,0)
  box(x,Y-.251,0,.205,2.091,.204,pine)
  box(x,Y+1.804,0,.256,.077,.247,metal)
  let W=F.compose(2.753*s,-1.31,-s*1.479)
  for(let h of [.119,1.512])W.box(0,Y+h,0,2.652,.061,.052,pine)
  for(let j=0;j<=16;j++)W.box(-1.28+.16*j,Y+.091,0,.025,1.484,.025,pine)
  for(let j=0;j<6;j++){
   let a=s*(2.695+2.104*j),b=a+s*2.104,A=height(d,F,a,0),B=height(d,F,b,0)
   box(b,B-.167,0,.061,1.519,.061,pine)
   for(let h of [.165,1.25])F.tube([a,A+h,0],[b,B+h,0],.032,pine,4)
   if(detail)for(let k=1;k<11;k++)box(a+(b-a)*k/11,A+(B-A)*k/11+.13,0,.019,1.16,.025,pine)
  }
 }
 if(!detail)return
 board(g,d,F,-4.331,4.306,1.699,detail,false)
 board(g,d,F,-4.331,8.179,2.072,detail,true)
 const startPart=g.count
 let T=F.compose(4.403,4.904,-.361),Y=height(d,F,4.403,4.904)
 for(let x of [-.9,.9])T.pole(x,Y-.216,0,3.291,.094,.102,wood,9)
 T.tube([-1.171,Y+2.796,0],[1.171,Y+2.796,0],.081,ash,7)
 T.relief([[-2.054,Y+2.232],[-1.733,Y+2.458],[1.945,Y+2.458],[1.945,Y+1.994],[-1.733,Y+1.994]],.08,.184,0x618046,19,wood)
 lettering(g,T,'OGRÓD BOTANICZNY LPKIW',.106,Y+2.123,.198,.194,milk,0,wood,19,3.421)
 T.box(0,Y+.797,0,.984,1.053,.111,pine)
 T.disk(0,Y+1.347,.067,.395,0x95ac66,16)
 T.poly([[0,Y+.993,.088],[-.285,Y+1.321,.088],[-.265,Y+1.558,.088],[-.088,Y+1.437,.088],[0,Y+1.697,.088],[.093,Y+1.445,.088],[.284,Y+1.543,.088],[.27,Y+1.294,.088]],milk)
 markPart(g,startPart,F,4.4015,4.904,"sign",null,g.base+Y)
 if(id===2)pavers(g,d,F,0,8.221,0,-13.572,3.755,.093,-34,0xf3e9db,1.705)
 if(f)for(let j of [-1,1])for(let i=0;i<8;i++){
  let [u,,v]=F.P(j*(5.059+1.519*i),0,-1.324)
  bush(f,u,d.drawY(u,v),v,2.473,1.271+.363*Math.sin(1.11*i),4,0xe2ecc5)
 }
}
function lily(g,x,y,z,r,R){
 let m=R()>.49?0x697334:0x6e8138
 const pt=j=>[x+Math.cos(j*TAU/9)*r,y+.013*R(),z+Math.sin(j*TAU/9)*r*.949]
 let q=pt(0)
 for(let j=1;j<=8;j++){
  let p=pt(j)
  g.tri([x,y,z],q,p,19,m)
  q=p
 }
 if(R()>.837)for(let j=0;j<6;j++){
  let a=j*TAU/6,dx=Math.sin(a)*.066,dz=Math.cos(a)*.066
  g.tri([x-dz*.43,y+.025,z+dx*.42],[x+dx,y+.086,z+dz],[x+dz*.43,y+.031,z-dx*.42],19,0xfff8d3)
 }
}
function pond(g,d,detail,f,small){
 let R=rng(small?22019:87471)
 let x0=small?2493.2:2509.151,z0=small?-5114.447:-4733.721,H=small?78.45:66.21
 if(!detail)return
 for(let j=0;j<173;j++){
  let x=x0+(R()-.56)*(small?12.728:18.893),z=z0+(R()-.58)*(small?11.996:21.981)
  if(!d.submerged(x,z)||d.ground(x,z)>H+.21)continue
  lily(g,x,H+.037+.01*R(),z,.078+R()*.133,R)
 }
 if(!f)return
 for(let j=0;j<93;j++){
  let a=TAU*R(),x=small?x0+7.61*Math.cos(a)-3.72*Math.sin(a):2494.41+4.195*R()
  let z=small?z0+8.833*Math.sin(a)+2.831*Math.cos(a):z0+33.34*(R()-.5)
  let y=d.drawY(x,z)
  if(y<H-.07||y>H+.481||d.submerged(x,z))continue
  bush(f,x,y-.057,z,.583+R()*1.214,.435+R()*.669,4,0xe1e18f)
 }
}
export function botanic(g,d,cell,detail,f,group,m){
 g.base=0;g.drape=null
 for(let id of cell.botanic){
  if(id<=3)gateway(g,d,f,entrancePoints[id-1],detail)
  else if(id===4){
   cascade(g,d,f,detail,group,m)
   if(detail)for(let [x,z,r,h] of monoliths){
    let W=frame(g,x+1.257,z-.014,1.351),H=height(d,W,0,0)
    W.pole(0,H-.049,0,.946,.027,.027,metal,5)
    W.box(0,H+.781,0,.53,.275,.032,0xf4f0e2)
    for(let i=0;i<3;i++)W.panel(0,H+.842+.054*i,.03,.351,.015,pine)
   }
  }else if(id===5||id===6)pond(g,d,detail,f,id===5)
 }
}
