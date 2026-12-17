import {TAU,lerp,clamp} from "./util.js"
// Playground towers and slides, anchored to the public topographic survey.
const stain=0x5d3925,dark=0x362b26,plank=0x996c49,red=0xe63331,brown=0x884530
const green=0x2a8849,gold=0xf5c24d,pale=0x86b9c9,chrome=0xc6ceca,twine=0xd6d0be
const rubber=0x252327,cream=0xeae3d8,black=0x191d21,iron=0x1e5149
function roof(g,F,x,y,z,r,peaked){
 const {P,poly,tube}=F
 if(peaked){
   const h=y+.784
   for(let i=0;i<4;i++){
    const [u,v]=[[1,1],[-1,1],[-1,-1],[1,-1]][i]
    const a=[x+r*u,y,z+r*v],b=[x-r*v,y,z+r*u]
    poly([a,b,[x,h,z]],i%2?gold:0xe7917a)
    tube(a,b,.032,0xf1ba4a,4)
    tube(a,[x,h,z],.024,0xf1ba4a,4)
   }
   F.pole(x,h-.07,z,.121,.046,.039,brown,6)
 }else{
   for(let s of [-1,1]){
    g.quad(P(x-r,y,z+s*r),P(x+r,y,z+s*r),P(x+r,y+.55,z),P(x-r,y+.55,z),19,0xe9d897)
    tube([x-r,y,z+s*r],[x+r,y,z+s*r],.035,brown)
   }
   tube([x-r-.033,y+.57,z],[x+r+.033,y+.57,z],.039,brown)
 }
}
function tower(g,F,x,z,y,pitched,faces,hi){
 const r=.596,roofHeight=y+1.918
 for(let u of [-1,1])for(let v of [-1,1]){
  const X=x+u*r,Z=z+v*r,h=pitched?roofHeight:y+1.171
  F.box(X,-.098,Z,.099,h+.123,.099,stain,-33)
  F.box(X,-.023,Z,.113,.295,.113,0x923c32)
  F.pole(X,h+.025,Z,.033,.075,.05,0xd1d5c9,7)
 }
 F.box(x,y-.162,z,1.279,.158,1.28,dark,-33)
 F.box(x,y-.125,z,1.293,.08,1.307,stain)
 for(let side of faces){
  const A=F.compose(x,z,side*Math.PI/2)
  A.box(0,y+.024,r,1.174,.075,.057,green)
  A.box(0,y+.688,r,1.174,.059,.046,green)
  if(hi){
   for(let i=-3;i<=3;i++){
    let color=[pale,gold,0x96c277,pale,0xe7d881,green,0xabc4b4][i+3]
    A.box(i*.147,y+.066,r+.02,.132,.702,.04,color)
    A.disk(i*.147,y+.766,r+.043,.066,color,10)
    for(let v of [.097,.692])A.disk(i*.147,y+v,r+.045,.014,chrome,6)
   }
  }else A.box(0,y+.105,r,.998,.642,.028,gold)
 }
 if(pitched)roof(g,F,x,roofHeight,z,.934,pitched===1)
}
function spiral(g,F,hi){
 // A helical 255° trough. Each cross-section includes the outer lip
 // and underside. The angle flattens out into a short landing chute.
 const n=hi?56:22
 let section
 for(let i=0;i<=n;i++){
  const t=i/n,a=t*4.519+.333,R=1.008,y=1.35-1.09*(t*t*(3-2*t))
  const row=[]
  for(let [r,h] of [[-.49,.26],[-.347,.312],[-.31,.102],[-.231,.056],[.231,.056],[.31,.102],[.374,.312],[.491,.266],[.379,.004],[.287,-.061],[-.285,-.062],[-.383,.012],[-.49,.26]]){
   row.push([.836+(R+r)*Math.cos(a),y+h,.186+(R+r)*Math.sin(a)])
  }
  if(section){
    for(let j=1;j<row.length;j++){
     g.quad(F.P(...section[j-1]),F.P(...section[j]),F.P(...row[j]),F.P(...row[j-1]),19,j>8?0xb62327:j===3||j===6?0xeb3939:0xe1262a)
    }
  }
  section=row
 }
 F.pole(.84,-.076,.18,2.638,.069,.069,stain,8)
 F.box(1.82,1.27,.421,.714,.12,.337,red,19,.333)
 F.tube([.834,.97,.185],[.419,.714,.978],.038,steel)
 F.tube([.834,.89,.185],[.436,.449,-.672],.038,steel)
 F.box(1.302,.184,-.766,.883,.117,.703,red,19,.14)
 for(let x of [1.01,1.53])F.pole(x,-.063,-.74,.243,.054,.049,dark,7)
}
const steel=0x8e999b
function transfer(g,F,x,z,X,Z,h,H,width,hi){
 const T=F.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x))
 let l=Math.hypot(X-x,Z-z)-1.04
 const point=(u,v)=>[u*l,lerp(h,H,u+.5),v]
 if(hi)for(let i=0,n=Math.ceil(l/.14);i<n;i++){
  let t=(i+.5)/n-.5
  T.box(t*l,lerp(h,H,t+.5)-.082,0,l/n-.006,.082,width,plank,-33)
 }else T.box(0,Math.min(h,H)-.085,0,l,.092,width,plank)
 for(let s of [-1,1]){
   let z=width*s*.49
   const line=(u,y,v)=>{let p=point(u,v);p[1]+=y;return p}
   for(let b of [.734,-.092])T.tube(line(-.51,b,z),line(.51,b,z),.045,green)
   for(let j=0;j<=(hi?12:5);j++){
     let t=j/(hi?12:5)-.5
     T.tube(line(t,-.065,z),line(t,.734,z),.017,green)
   }
 }
}
function slide(g,A,h){
 let last
 for(let i=0;i<=16;i++){
   let t=i/16,y=.287+(h-.287)*(1-t*t*(3-2*t))
   let a=t*3.263,points=[[-.457,.162],[-.336,.146],[-.301,0],[.307,0],[.341,.143],[.452,.171],[.381,-.092],[-.38,-.095],[-.457,.162]].map(([u,v])=>A.P(u,y+v,a))
   if(last)for(let j=1;j<points.length;j++)g.quad(last[j-1],last[j],points[j],points[j-1],j===3?-25:19,j===3?0x9ca5a5:0x314867)
   last=points
 }
 for(let s of [-1,1]){
    A.pole(s*.307,0,3.187,.28,.039,.037,chrome)
    A.tube([s*.361,h+.189,1.171],[s*.386,h+.791,-.108],.026,green)
 }
}
function ladder(F,x,y,z,h,hi){
 const {pole,tube}=F
 for(let u of [-.403,.403])pole(x+u,y-.05,z,h+.467,.028,.028,green)
 let n=hi?6:4
 for(let k=1;k<=n;k++){
  const yy=y+h*k/n
  tube([x-.396,yy,z],[x+.396,yy,z],.026,pale)
 }
}
function climb(g,F,hi){
 // Semi-circular timber incline, transverse boards and rope rails.
 const n=hi?28:10,r=2.28
 for(let k=0;k<n;k++){
  let t=k/n,q=(k+.963)/n
  const p=(u,v)=>[u,1.18-1.027*(1-Math.cos(1.475*v)),r*Math.sin(1.475*v)]
  const a=p(-.399,t),b=p(.399,t),c=p(.399,q),e=p(-.399,q)
  F.poly([a,b,c,e],k%2?0x765540:0x684636,-33)
  for(let s of [-1,1])F.tube(p(.408*s,t),p(.408*s,(k+1)/n),.036,dark,5)
 }
}
export function equipment(g,F,hi){
 // Platforms and overhead bridges retain the U footprint seen by lidar.
 tower(g,F,25.89,.817,1.176,2,[1],hi)
 tower(g,F,28.887,.817,1.176,0,[0],hi)
 tower(g,F,25.887,4.117,1.176,0,[0],hi)
 tower(g,F,28.908,4.117,1.377,1,[0,2],hi)
 transfer(g,F,25.89,.817,28.887,.817,1.176,1.176,.947,hi)
 transfer(g,F,25.89,.817,25.887,4.117,1.176,1.176,.955,hi)
 transfer(g,F,25.887,4.117,28.908,4.117,1.176,1.377,.983,hi)
 climb(g,F.compose(29.48,.817,-Math.PI*.5),hi)
 slide(g,F.compose(25.32,4.117,Math.PI*.5),1.176)
 ladder(F,25.876,.0,.144,1.176,hi)
 spiral(g,F.compose(30.007,5.977,Math.PI*1.5-.333),hi)
 if(hi){
  for(let j=0;j<9;j++){
   let a=j*.679
   F.tube([28.878+.431*Math.cos(a),j*.165+.139,.21+.431*Math.sin(a)],
    [28.878+.431*Math.cos(a+.684),j*.165+.139,.21+.431*Math.sin(a+.684)],.025,pale)
  }
  F.pole(28.878,-.08,.214,1.973,.038,.038,green)
 }
 for(let s of [-1,1]){
   let x=25.876+s*.454
   F.tube([x,1.206,.201],[x,1.832,.21],.023,green)
 }
}
export function swings(g,F,hi){
 for(let side of [-1,1]){
   let u=side*1.758
   for(let s of [-1,1]){
    F.tube([u+s*.093,-.064,s*.994],[u,2.262,.0],.065,stain,8)
    F.tube([u+s*.083,-.061,s*.963],[u+s*.083,.282,s*.837],.079,brown,6)
   }
   F.tube([u,1.18,-.483],[u,1.18,.483],.045,brown)
   F.box(u-.023,2.07,0,.312,.217,.289,red)
 }
 F.tube([-1.881,2.236,0],[1.881,2.236,0],.073,red,10)
 for(let [x,z] of [[-.764,.023],[.764,-.054]]){
  F.box(x,.436,z,.512,.069,.272,rubber)
  for(let s of [-1,1]){
   const u=x+s*.251,h=x+s*.315
   F.tube([u,.47,z],[h,2.205,0],.012,chrome)
   if(hi){
     for(let j=1;j<17;j++){
      F.box(lerp(u,h,j/17),.47+j*.102,z*(1-j/17),.033,.036,.03,0x667477)
     }
     F.pole(h,2.133,0,.148,.053,.034,0xd7d3c7,8)
   }
  }
 }
}
export function toys(g,F,hi){
 for(let [x,z,a,c] of [[25.101,-5.51,.19,gold],[30.898,-10.726,1.42,red],[23.011,-.051,2.26,green]]){
  let A=F.compose(x,z,a)
  let t=hi?46:17
  const spring=k=>[.105*Math.sin(k*TAU*3.98/t),.086+k/t*.366,.105*Math.cos(k*TAU*3.98/t)]
  A.pole(0,0,0,.124,.196,.146,steel,9)
  for(let k=0;k<t;k++)A.tube(spring(k),spring(k+1),.023,0x404c52)
  A.box(0,.448,0,.59,.056,.311,dark)
  for(let side of [-1,1]){
    A.relief([[-.381,.521],[-.232,.482],[.235,.516],[.257,.788],[.28,.899],[.389,.93],[.561,.884],[.603,.72],[.393,.672],[.348,.386],[-.245,.36]],side*.145,side*.16,c)
    if(hi)A.disk(.427,.833,side*.169,.037,black,7)
  }
  A.tube([.302,.742,-.314],[.302,.742,.313],.029,chrome)
 }
 const Q=F.compose(30.58,-5.331)
 Q.pole(0,-.021,0,.267,1.118,1.118,0x254362,28)
 Q.pole(0,.245,0,.036,1.123,1.123,gold,32)
 for(let i=0;i<32;i++){
  let a=i*TAU/32
  g.tri(Q.P(0,.286,0),Q.P(1.116*Math.sin(a),.286,1.116*Math.cos(a)),
  Q.P(1.116*Math.sin(a+TAU/32),.286,1.116*Math.cos(a+TAU/32)),19,0xb5b3ab)
 }
 for(let j=0;j<3;j++){
   let R=Q.compose(0,0,j*TAU/3)
   R.box(0,.536,.72,.822,.078,.319,green)
   for(let s of [-1,1]){
    R.pole(.411*s,.295,.748,.746,.028,.028,chrome)
    R.tube([.411*s,.947,.748],[.25*s,.947,.337],.027,chrome)
   }
   R.tube([-.411,.965,.759],[.411,.965,.759],.032,chrome)
 }
}

