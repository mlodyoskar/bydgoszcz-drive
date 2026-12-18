import {fittedFence} from './fittedFence.js'
import {lettering} from './villaText.js'
import {bench,facade,grade,side} from './parkSite.js'
import {face} from './shell.js'
import {base} from './poloniaGrade.js'

const pine=0x284b3d,steel=0x76807e,white=0xe6e1d0,clay=0xda875d,plaster=0xe5e4d8
const groups=[
 [-6.696,159.651,-.009,61.383,37.619,[-22.963,-7.695,7.618,22.966]],
 [-1.451,199.628,-.009,39.14,37.427,[-9.911,10.288]]
]
export function tennisStops(d,F){
 for(let [x,z,a,w,h,centres] of groups){
  let Q=F.compose(x,z,a)
  perimeter(null,d,Q,w,h,false)
  for(let t of centres)centerNet(null,d,Q.compose(t,0),false)
 }
}
function perimeter(g,d,Q,w,h,detail){
 const {pole,tube}=Q,opts={kind:'siatka',radius:.105,strength:.73}
 for(let s of [-1,1]){
  const z=s*h*.5,x=s*w*.5
  fittedFence(g,d,Q,-w*.5,z,w*.5,z,Math.round(w/3.174),3.33,(i,a,b)=>{
   const u=(a-.5)*w,v=(b-.5)*w
   pole(u,-.048,z,3.376,.057,.053,pine,6)
   if(b===1)pole(v,-.048,z,3.376,.057,.053,pine,6)
   for(let y of [.249,2.211,3.275])tube([u,y,z],[v,y,z],.042,pine,4)
   Q.box((u+v)*.5,.271,z,v-u,1.926,.033,0x356451)
  },opts)
  fittedFence(g,d,Q,x,-h*.5,x,h*.5,11,2.88,(i,a,b)=>{
   const u=(a-.5)*h,v=(b-.5)*h
   pole(x,-.047,u,2.924,.047,.044,pine,6)
   if(b===1)pole(x,-.047,v,2.924,.047,.044,pine,6)
   tube([x,2.81,u],[x,2.81,v],.043,pine,4)
   if(detail)for(let j=1;j<=6;j++)tube([x,j*.423,u],[x,j*.423,v],.012,steel,4)
  },opts)
 }
}
function court(g,F,detail,c){
 let {P}=F
 function stripe(x,z,X,Z,width,y,m,k=19){
  let length=Math.hypot(X-x,Z-z),dx=(Z-z)*width/(length*2),dz=(X-x)*width/(length*2)
  g.quad(P(x-dx,y,z+dz),P(X-dx,y,Z+dz),P(X+dx,y,Z-dz),P(x+dx,y,z-dz),k,m,length/3.321,width/3.321)
 }
 stripe(-5.501,0,5.501,0,23.778,.098,c,53)
 for(let s of [-1,1]){
  stripe(-5.481,s*11.885,5.481,s*11.885,.084,.118,white)
  for(let x of [4.115,5.485])stripe(s*x,-11.885,s*x,11.885,.056,.118,white)
  stripe(-4.115,s*6.399,4.115,s*6.399,.055,.118,white)
  stripe(0,s*11.772,0,s*11.887,.052,.118,white)
 }
 stripe(0,-6.399,0,6.399,.056,.118,white)
}
// The heavy posts only travel with the two outer portions of the net.
function centerNet(g,d,F,detail){
 const {pole,tube}=F
 const height=x=>1.009+.156*(x/6.394)**2
 fittedFence(g,d,F,-6.394,0,6.394,0,4,1.17,i=>{
  if(i===0||i===3)pole(i===0?-6.394:6.394,.087,0,1.078,.044,.042,pine,6)
  for(let j=i*5;j<(i+1)*5;j++){
   let a=12.788*(j/20-.5),b=a+.6394
   tube([a,height(a),0],[b,height(b),0],.028,white,4)
   if(detail){
    for(let h of [.164,.302,.44,.578,.716,.854,.962])F.panel(a+.32,h,0,.643,.019,pine)
    for(let i=0;i<5;i++){
     let x=a+i*.128
     F.panel(x,.093,0,.013,height(x)-.098,pine)
    }
   }
  }
 },{kind:'siatka',radius:.064,strength:.27})
}
function courts(g,d,F,detail){
 g.base=base-1.04
 for(let [x,z,a,w,h,centres] of groups){
  let Q=F.compose(x,z,a)
  Q.box(0,-.441,0,w,.526,h,0xc38963)
  for(let i=0;i<centres.length;i++){
   let T=Q.compose(centres[i],0)
   court(g,T,detail,i%2?0xd98556:0xd98657)
   centerNet(g,d,T,detail)
  }
  perimeter(g,d,Q,w,h,detail)
 }
 let Q=F.compose(21.608,197.581,1.557)
 for(let j=0;j<4;j++){
  Q.box(0,-.264,-.421-.872*j,30.185,.731+j*.409,.883,0xb7b9b2,53)
  for(let i=0;i<5;i++){
   let x=(i-2)*5.938
   Q.box(x,.467+j*.409,-.513-.872*j,5.137,.066,.364,0x967451)
  }
 }
 Q.box(0,1.702,-3.439,30.241,.946,.117,pine)
}
function clubhouse(g,d,F,detail){
 const coords=[[29.7,153.4],[29.5,171.9],[47.7,171.9],[47.8,158.4],[51,158.5],[51,138],[33.4,137.9],[33.3,153.4]]
 let H=7.684
 for(let i=0;i<coords.length;i++){
  let [x,z]=coords[i],[X,Z]=coords[(i+1)%coords.length]
  let W=side(F,x,z,X,Z),width=Math.hypot(x-X,z-Z)
  let n=Math.floor(width/3.565),lights=[]
  for(let j=0;j<n;j++){
   let x=width*((j+.5)/n-.5)
   lights.push([x,4.348,2.681,2.138,2])
   lights.push(i===1&&j===2?[x,-.293,2.381,2.981,2,2]:[x,.641,2.717,2.046,2])
  }
  facade(g,W,detail,width,H,plaster,-37,lights,pine,steel,0x666766)
  W.box(0,H-.426,.081,width+.074,.163,.214,steel)
  W.box(0,H-.111,.061,width+.204,.161,.267,pine)
  if(i===1&&detail){
   W.box(0,2.906,.873,7.547,.18,2.446,steel)
   W.panel(0,3.219,.071,7.381,.793,pine)
   lettering(g,W,'TENIS ARENA',0,3.4,.108,.381,white,.038,steel)
   for(let x of [-3.418,3.418])W.pole(x,-.643,1.839,3.553,.081,.083,steel,7)
  }
 }
 face(g,[coords.map(([x,z])=>F.P(x,H-.069,z))],53,0x777878,4.931)
 for(let [x,z] of [[43.746,144.181],[41.523,151.714],[35.429,159.161],[40.914,166.245]]){
  F.box(x,H-.132,z,2.734,1.582,3.583,0xa7a6a4)
  F.box(x,H+1.411,z,2.857,.167,3.677,steel)
  for(let j=0;j<5;j++)F.box(x,H+.194+j*.211,z+1.868,2.106,.084,.162,0x526265)
 }
}
export function tennis(g,d,F,detail,i){
 if(i===1507)clubhouse(g,d,F,detail)
 else courts(g,d,F,detail)
}
