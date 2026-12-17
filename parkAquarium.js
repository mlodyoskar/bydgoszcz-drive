import {aperture,glass} from './villaWindows.js'
import {lettering} from './villaText.js'
import {rng} from './util.js'
import {milk,steel,metal,placard} from './parkSite.js'

const sea=0x143845,silver=0xccd6d7
const half=Math.hypot(13.1,13.4)*.5
const line=x=>5.899+.432*Math.sin(1.043*x-.377)+.371*Math.sin(x*.641-2.091)+.08*Math.sin(x*2.7+.566)
// The public façade faces north-east. Generate a continuous painted water
// line in wall space and split each strip against the actual window cuts.
function paint(g,W,windows,detail){
 let cuts=[-half,half]
 for(let [x,y,w] of windows)cuts.push(x-w*.5,x+w*.5)
 if(detail)for(let x=-half+.25;x<half-.02;x+=.25)cuts.push(x)
 cuts.sort((a,b)=>a-b)
 const v=(x,y,c)=>g.v(W.P(x,y),x/2.92,y/2.92,c,-37)
 const quad=(a,b,y,z,Y,Z,c,m=c)=>{
  v(a,y,c);v(b,z,c);v(b,Z,m)
  v(b,Z,m);v(a,Y,m);v(a,y,c)
 }
 for(let i=1;i<cuts.length;i++){
  let a=cuts[i-1],b=cuts[i]
  if(b-a<.00001)continue
  let u=(a+b)*.5,A=line(a),B=line(b)
  let spans=windows.filter(([x,y,w])=>Math.abs(x-u)<w*.5)
  let low=spans.find(q=>q[1]<4),top=spans.find(q=>q[1]>4)
  if(low){
   quad(a,b,-.83,-.83,low[1],low[1],0x143c45,0x007fa0)
   quad(a,b,low[1]+low[3],low[1]+low[3],4.74,4.74,0x128cbc,0x30b4df)
  }else{
   quad(a,b,-.83,-.83,1.076,1.076,0x082839,0x03799d)
   quad(a,b,1.076,1.076,4.74,4.74,0x03799d,0x30b4df)
  }
  if(top){
   quad(a,b,4.74,4.74,top[1],top[1],0x30b4df,0x35bae0)
   quad(a,b,top[1]+top[3],top[1]+top[3],7.812,7.812,0xffe6bd)
  }else{
   quad(a,b,4.74,4.74,A-.038,B-.038,0x30b4df,0x4ab6d0)
   quad(a,b,A-.038,B-.038,A+.018,B+.018,sea)
   quad(a,b,A+.018,B+.018,7.812,7.812,0xffe6bd)
  }
 }
}
function shoal(W){
 const {poly,disk,tube}=W,R=rng(435351439)
 function fish(x,y,s,a,m,d=1){
  const pt=(u,v,z=.018)=>[x+d*s*(Math.cos(a)*u-Math.sin(a)*v),y+s*(Math.sin(a)*u+Math.cos(a)*v),z]
  const flat=(pts,c,z)=>poly(pts.map(([u,v])=>pt(u,v,z)),c)
  flat([[-.31,.034],[-.103,.144],[-.162,.237],[.042,.213],[.193,.114],[.32,.069],[.416,.007],[.288,-.063],[.072,-.095],[-.115,-.069],[-.313,-.03],[-.511,-.173],[-.45,.019],[-.51,.173]],m,.015)
  flat([[-.311,.003],[.017,.082],[.372,.015],[.051,-.052],[-.16,-.036]],0x55b1bf,.019)
  flat([[.07,.009],[.142,-.031],[.028,-.149],[-.06,-.063]],m,.023)
  disk(...pt(.239,.033,.026),.019*s,0x142932,7)
 }
 for(let j=0;j<21;j++){
  const t=R()
  let x=-8.434+t*8.411,y=3.957+.268*Math.sin(5.41*t+1.6)+R()*.266
  fish(x,y,.213+R()*.39,.347*Math.cos(4.754*t),j%3?sea:0xa0e3de)
 }
 fish(2.93,4.476,2.38,.228,sea,-1)
 fish(7.573,4.173,1.537,-.091,0x163543,-1)
 for(let x of [-8.922,-4.751,-1.876,1.728,3.713,5.621,8.666]){
  let w=x===8.666?.671:.213
  for(let j=0;j<7;j++){
   let l=x+(R()-.5)*w*1.133,h=.611+R()*1.823
   let dx=w*(R()-.5),d=.017+j*.003
   let m=j%4===0?0xeed494:j%4===1?0x123134:j%4===2?0x357476:0x47898b
   let points=[[x,.137,d],[x+.038,h*.378,d],[l+.018,h*.722,d],[l+dx,h,d],[l-.034,h*.696,d],[x-.027,h*.336,d]]
   poly(points,m)
   if(j===0||j===4){
    poly([[l+dx-.018,h,d],[l+dx-.037,h+.203,d],[l+dx+.017,h+.304,d],[l+dx+.048,h+.119,d]],0x774632)
   }
  }
 }
 for(let i=0;i<36;i++){
  let x=-8.776+17.623*R(),y=3.422+1.19*R(),r=.017+.044*R()
  disk(x,y,.036,r,0x225d72,8)
  disk(x+.006,y+.01,.038,r*.744,0x6ac9dd,8)
 }
}
function entrance(W,x,y,w,h,detail,label){
 const {box,panel,pole,disk}=W
 if(!detail)return
 for(let k of [-1,0,1])box(x+k*w*.25,y+.061,-.117,.087,h-.109,.096,silver)
 box(x,y+2.151,-.122,w-.099,.094,.084,silver)
 for(let j of [-1,1]){
  let a=x+j*.127
  pole(a,y+.757,-.025,.646,.022,.022,silver,7)
  for(let b of [.759,1.396])box(a,y+b,-.094,.039,.037,.159,silver)
  if(label){
   let p=x+j*w*.385
   placard(W,p,y+1.001,-.059,.559,j===1?.603:.879)
   panel(p,y+.663,-.029,.55,.207,j<0?0x369c82:0xf9c451)
  }else{
   disk(x+j*.447,y+1.496,-.071,.153,0xb8312c,18)
   panel(x+j*.447,y+1.464,-.057,.211,.065,milk)
  }
 }
 box(x,y+.601,-.065,w*.469,.055,.052,silver)
 box(x,y-.07,-.009,w+.084,.077,.467,steel)
 box(x,y+h+.135,.074,.528,.19,.228,steel)
 panel(x,y+h+.169,.199,.452,.107,0xffeabe,-20)
 for(let a of [-1,1])W.tube([x+a*(w*.5-.127),y+h+.535,0],[x+a*(w*.5-.127),y+h+.16,.779],.015,steel)
 box(x,y+h+.103,.408,w+.22,.044,.837,0x428e9c)
}
function bay(g,W,x){
 let {box}=W
 let wall=(x,z,X,Z)=>{
  let A=W.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x)),w=Math.hypot(X-x,Z-z)
  let {box,panel}=A
  box(0,.067,0,w,.381,.081,0x743c2e,-30)
  glass(g,A,0,.433,0,w,2.025,0x26373e,3735,-22,3)
  for(let h of [.46,2.442])box(0,h,.042,w,.083,.086,silver)
  box(-w*.5,.402,.02,.081,2.139,.091,silver)

 }
 wall(x-1.071,0,x-.602,.506)
 wall(x-.602,.506,x+.602,.506)
 wall(x+.602,.506,x+1.071,0)
 box(x,.369,.298,1.43,.067,.577,steel)
 box(x,2.471,.321,1.4,.067,.539,steel)
 W.poly([[x-.607,2.517,.514],[x+.607,2.517,.514],[x+1.079,3.144,.008],[x-1.079,3.144,.008]],0x899190)
 for(let j of [-1,1]){
  W.poly([[x+j*.604,2.52,.514],[x+j*1.079,3.144,.008],[x+j*1.074,2.521,.008]],0x52595d)
  W.tube([x+j*.604,2.523,.518],[x+j*1.081,3.144,.019],.037,silver,5)
 }
 box(x,3.141,.01,2.145,.074,.071,silver)
}
export function aquarium(g,W,detail){
 let windows=[[-6.893,.161,3.384,2.986,4],[-3.307,.223,2.061,2.911,0],[.022,.161,3.191,2.986,4],[2.744,1.011,1.003,1.967,1],[4.651,1.011,1.042,1.967,1],
  [-6.87,4.974,3.016,2.236,2],[-3.303,4.974,1.859,2.236,2],[.005,4.974,2.787,2.236,2]]
 const {box,panel}=W
 paint(g,W,windows,detail)
 for(let [x,y,w,h,n] of windows){
  if(!detail){panel(x,y,0,w,h,0x284456,-22);continue}
  aperture(g,W,x,y,w,h,.166,silver,.124,0x819193)
  if(!n){bay(g,W,x);continue}
  glass(g,W,x,y+.095,-.194,w-.177,h-.193,n===4?0x172b32:0x314954,1549+x*57|0,-22,n===4?2:1)
  if(n===4){
   entrance(W,x,y,w,h,detail,x<0)
   continue
  }
  box(x,y-.065,-.022,w+.123,.081,.271,n===2?silver:0xc59262)
  if(n===2){
   box(x,y,-.11,.106,h,.092,silver)
   if(w>2.25)for(let j of [.329,.636,.898])box(x,y+h*j,-.078,w-.144,.028,.054,steel)
  }
 }
 if(!detail)return
 shoal(W)
 lettering(g,W,'KASA',-6.953,3.538,.046,.183,0xfff9df,0)
 lettering(g,W,'WEJŚCIE',-.021,3.538,.042,.171,0xfff9df,0)
 for(let i=0;i<2;i++){
  let x=2.519+i*1.251
  W.box(x,6.127,.022,.728,.594,.128,0xc0ad8e)
  W.disk(x,6.414,.108,.216,metal,13)
  for(let k=-2;k<=2;k++)W.panel(x,6.403+k*.068,.119,.342,.024,steel)
 }
}
