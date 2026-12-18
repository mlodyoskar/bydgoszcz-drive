import {frame} from './masonry.js'
import {rng,lerp} from './util.js'
import {manorRoof,manorRoofSurface} from './gorzHomeManorRoof.js'
import {manorFace,patina} from './gorzHomeRuin.js'
import {manorGround} from './gorzHomeManorSite.js'

// Surviving farm building at Orla 66. Both ends were measured separately.
// The cellar disappears into the bank towards the street and eastern end.
export const manorSite=[-1057.74,973.17,-.47138],manorLevel=67.16
const half=17.394,front=6.273,back=-6.273,plinth=2.856,cornice=6.264
const cement=0x9a8f7e,brick=0xd6c6b7,beam=0x574735,iron=0x4f4a43
const doorL=-5.071,doorR=9.217
const flights=[[doorL,front,0,3.126,6,2.067],[doorR,front,0,3.149,5,2.127],[half,.44,-Math.PI*.5,2.996,2,1.548]]
export function attachManor(d){
 const F=frame(null,...manorSite),b=d.buildings[6263]
 if(!b)return
 manorRoofSurface(d,b,F,manorLevel)
 for(let [x,z,a,y,n,w] of flights){
  const A=F.compose(x,z,a),u=w*.5-.203,v=n*.265-.149
  const [l,,t]=A.P(-u,0,v),[r,,s]=A.P(u,0,v)
  d.obstacle({x:l,z:t,X:r,Z:s,r:.359,height:n*.183+.091,kind:'schody'})
 }
}
function* plan(ctx,F){
 const R=rng(332334)
 let windows=[],W=F.compose(0,front)
 for(let x of [-15.676,-13.489,-11.185,-9.202,-7.006,doorL,-2.734,-.354,1.967,4.342,6.604,doorR,11.617,13.854,15.976]){
  let door=x===doorL||x===doorR
  let y=door?3.128:3.854
  windows.push([x,y,door?1.372:1.021+.102*R(),5.526-y,door?0:x>15?2:1])
 }
 const strip=(L,b,h)=>[[-L,b],[L,b],[L,h],[-L,h]]
 manorFace(ctx,W,strip(half,plinth,cornice),windows,-37,0xc0ad8e,0)
 yield
 manorFace(ctx,W,strip(half,-1,plinth),[
  [-15.962,1.596,1.081,.885,4],[-13.179,1.637,.982,.844,5],
  [-2.661,1.864,.843,.516,5],[1.893,1.863,.832,.5,4],[4.252,1.87,.842,.578,5]
 ],-31,0xa5ccdc,5)
 if(ctx.detail)patina(W,ctx.g,0)
 yield
 W=F.compose(0,back,Math.PI)
 windows=[
  [-15.91,1],[-13.388,0],[-10.989,3],[-8.697,1],[-6.515,-6],[-4.238,1],
  [-2.251,0],[.524,-4],[2.974,3],[5.174,-5],[7.451,-1],[9.716,-2],[12.414,-3],[15.11,-2]
 ].map(([x,k])=>[x,3.773,.997+R()*.112,1.743,k])
 manorFace(ctx,W,strip(half,plinth,cornice),windows,-37,0xc5ac86,1)
 yield
 manorFace(ctx,W,strip(half,-2.147,plinth),[
  [-13.776,.667,1.09,1.312,4],[-11.151,.606,1.037,1.338,0],[-8.435,.391,1.088,1.544,5],
  [-6.024,.185,.924,1.764,1],[-2.348,.342,1.317,1.532,4],
  [.484,.138,1.073,1.948,3],[2.712,.115,1.083,1.959,-6],[5.885,.216,1.049,1.762,0],
  [9.106,.201,.941,1.815,4],[11.523,.173,.978,1.83,0],[14.165,.228,.927,1.72,4]
 ],-37,0x9c9284,6)
 yield
 if(ctx.detail)patina(W,ctx.g,1)
 for(let i of [-1,1]){
  yield
  const west=i<0,W=F.compose(i*half,0,-i*Math.PI*.5)
  const l=west?-3.713:-2.647,r=west?2.647:3.713
  const upper=[[-front,plinth],[front,plinth],[front,6.249],[r,9.343],[l,9.343],[-front,6.281]]
  manorFace(ctx,W,upper,west?[
   [-1.766,3.661,1.008,1.691,-3],[1.469,3.661,1.028,1.691,-1],
   [-1.261,7.035,.913,1.6,-4],[.772,7.035,.921,1.6,-3]
  ]:[
   [-.441,3.022,1.131,2.269,1],[1.394,3.78,.728,1.534,2],[4.616,3.144,1.324,2.197,0],
   [-.429,7.015,.941,1.724,-4],[1.354,7.056,.842,1.67,-3],[4.056,7.074,.678,1.138,-4]
  ],west?-31:-37,west?0xbbe8fa:0xc3b398,west?2:3)
  manorFace(ctx,W,strip(front,-1.641,plinth),[],-37,0x968577,west?4:7)
  if(ctx.detail){
   patina(W,ctx.g,west?2:3)
   W.box(0,plinth-.112,.036,front*2,.093,.149,0xb8ac99)
   W.box((l+r)*.5,9.217,.04,r-l+.086,.164,.153,0x5c5144)
  }
 }
 if(!ctx.detail)return
 for(let side of [-1,1]){
  W=F.compose(0,side*front,side<0?Math.PI:0)
  if(side<0)W.box(0,6.224,-.096,2*half,.775,.189,0x6b5b4a,-37)
  W.box(0,plinth-.068,.01,2*half,.069,.069,0x998672)
  W.box(0,5.93,.017,2*half,.309,.031,0x7d6953,-37)
  W.box(0,6.052,.07,2*half,.138,.169,0xa5957a,-37)
  W.box(0,6.178,.12,2*half,.137,.237,0xb4a58c,-37)
  for(let i=-16;i<=17;i++)W.box(i-.466,6.003,.171,.144,.157,.157,0x88765c)
 }
}
function services(ctx,F){
 const west=F.compose(-half,0,Math.PI*.5)
 for(let [x,h,m] of [[-1.766,.938,0xa79472],[1.468,1.23,0xcbc8bb],[.771,.446,0xcac7b7]]){
  west.panel(x,x===.771?7.076:3.691,-.063,.896,h,m,-37)
  west.box(x,x===.771?7.079:3.712,-.048,.916,.039,.037,0x927c62)
 }
 const E=F.compose(half,0,-Math.PI*.5),{tube,box}=E
 // Insulator brackets and abandoned service drops at the east corner.
 for(let t of [4.526,5.219]){
  tube([t,8.094,.036],[t,8.161,.559],.028,iron)
  tube([t,8.049,.521],[t,8.357,.521],.027,iron)
  for(let k=0;k<3;k++)E.pole(t,8.239+.057*k,.521,.063,.078,.054,0x5f564e,7)
 }
 for(let i=0;i<2;i++){
  const t=4.526+.693*i
  for(let j=0;j<7;j++){
   const p=q=>[t+.148*Math.sin(q*5),8.28-q*4.081,.529-.457*q]
   tube(p(j/7),p((j+1)/7),.012,0x2d2926,4)
  }
 }
 box(5.021,3.876,.121,.407,.467,.186,0x9c9284)
 E.panel(5.021,3.941,.219,.31,.334,0x685346)
 box(-3.681,4.431,.079,.311,.438,.181,0x40372c)
 tube([-3.701,4.484,.117],[-3.701,6.718,.147],.041,iron)
 tube([-3.701,6.696,.147],[-3.493,6.872,.249],.041,iron)
 tube([-3.493,6.872,.249],[-3.41,7.934,.265],.041,iron)
 for(let j=0;j<9;j++){
  const p=t=>[-4.614-.319*Math.sin(t*2.091),4.529-t*1.871,.179+.143*Math.cos(t*3.47)]
  tube(p(j/9),p((j+1)/9),.012,0x3e382e,4)
 }
 tube([-1.137,9.335,.267],[-1.137,5.746,.264],.088,0x8c8274,8)
 tube([-1.137,5.746,.264],[-1.14,5.48,.134],.093,0x938a7e,8)
 const W=F.compose(0,front)
 for(let x of [-9.774,7.246,16.392]){
  W.tube([x,6.164,.544],[x,5.862,.211],.071,metal,7)
  W.tube([x,5.862,.211],[x,5.581,.195],.075,metal,7)
  W.tube([x,5.579,.193],[x,5.501,.34],.081,metal,7)
 }
 for(let x of [-8.303,-2.455,8.24,-12.1,13.236]){
  W.disk(x,5.689,.039,.127,0x998872,9)
  W.disk(x,5.689,.044,.068,0x3b342b,9)
 }
 const Q=F.compose(0,back,Math.PI)
 for(let x of [10.735,11.128,13.287,-6.241,7.39]){
  Q.disk(x,2.313,.017,.108,0x72695f,9)
  Q.disk(x,2.313,.025,.052,0x2a2923,8)
 }
}
const metal=0x7f7770
function rooms(F){
 const {box,tube}=F
 // The open dormers and broken windows look into three layers of rooms.
 for(let h of [-.238,2.967,6.462])box(0,h,-.007,34.476,.127,12.254,0x43382e,-37)
 box(0,.01,0,34.38,6.554,.207,0x352e26,-37)
 box(0,6.54,0,34.32,2.709,.17,0x26221e)
 for(let x of [-12.109,-8.312,-3.657,1.761,5.964,10.94,14.169]){
  box(x,0,-.013,.152,6.442,12.14,0x3c3128,-37)
  box(x,6.552,.01,.129,2.368,5.011,0x302b23)
 }
 for(let i=0;i<35;i++){
  let x=-16.95+i*.989
  box(x,6.217,0,.117,.258,11.922,0x48392b)
  for(let d of [-1,1])tube([x,6.48,5.012*d],[x,9.664,1.241*d],.086,beam,4)
 }
 for(let [x,y,z] of [[-13.087,3.104,-3.191],[-6.189,.127,-3.047],[6.615,3.116,-4.516],[13.894,3.122,-4.288],[2.711,.094,-4.928]]){
  box(x,y,z,1.221,.591,.657,0x5f4b39)
  box(x,y+.589,z,1.238,.057,.669,0x846548)
  box(x-.653,y+.014,z+.083,.063,1.036,.716,0x705038)
 }
}
function steps(ctx,F){
 for(let [x,z,a,y,n,w] of flights){
  const A=F.compose(x,z,a),{tube,box}=A
  const step=.265,rise=.174,len=n*step
  for(let i=0;i<n;i++){
   let top=y-rise*i
   box(0,top-.87,(i+.5)*step,w,.87,step+.003,cement,53)
   box(0,top-.08,(i+.5)*step+.024,w+.033,.08,step+.042,0xb1a495,53)
  }
  if(a<0)continue
  for(let s of [-1,1]){
   const u=s*(w*.5-.101)
   const top=y+.211,bottom=y-(n-1)*rise+.19
   for(let q of [-1,1]){
    let v=u+.116*q
    A.poly([[v,top,0],[v,bottom,len+.147],[v,bottom-1.071,len+.147],[v,1.147,0]],cement,53)
   }
   A.poly([[u-.116,top,0],[u+.116,top,0],[u+.116,bottom,len+.147],[u-.116,bottom,len+.147]],0xb4a595,53)
   box(u,bottom-.946,len+.145,.233,.95,.083,0x9b8e7c,53)
   for(let p of [.018,.889])tube([u,lerp(top,bottom,p),p*len+.068],[u,lerp(top,bottom,p)+.594,p*len+.068],.022,iron,5)
   tube([u,top+.604,.047],[u,bottom+.609,len+.121],.027,iron,6)
  }
 }
}
function* build(g,d,detail,f){
 const F=frame(g,...manorSite),ctx={g,F,d,detail,f}
 g.base=manorLevel
 yield* plan(ctx,F)
 yield
 manorRoof(ctx,F)
 if(!detail)return
 yield
 rooms(F)
 steps(ctx,F)
 services(ctx,F)
 yield
 manorGround(ctx)
}

// A single detailed wall includes thousands of individual chips, window
// reveals and masonry fragments. Stream them in order when building a
// sector. Standalone previews and geometry checks complete synchronously.
export function manor(g,d,detail,f){
 const stages=build(g,d,detail,f)
 if(g.stages)g.stages.push(stages)
 else while(!stages.next().done){}
}
