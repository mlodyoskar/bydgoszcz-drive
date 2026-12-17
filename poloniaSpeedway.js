import {track,small,z0,junior} from './poloniaGrade.js'
import {TAU,lerp} from './util.js'

// A pair of elliptical end bends joined by tangent straights. Width
// smoothly increases from 12 to 14.7 metres through each main bend.
export function oval(mini=false){
 const {a,b,t,w,W}=mini?small:track
 let n=mini?25:53,points=[]
 function add(x,z,nx,nz,width){
  let h=Math.hypot(nx,nz)
  points.push([x,z,nx/h,nz/h,width])
 }
 for(let s of [1,-1]){
  let start=(s===1?0:Math.PI)
  for(let i=0;i<=n;i++){
   let phi=start+Math.PI*i/n,X=Math.cos(phi),Z=Math.sin(phi)
   add(a*X,s*t+b*Z,X/a,Z/b,w+(W-w)*Z**2)
  }
  let m=mini?8:17
  for(let j=1;j<m;j++)add(-s*a,s*t*(1-2*j/m),-s,0,w)
 }
 return points.reverse()
}
const mainPoints=oval(),juniorPoints=oval(true)
const gap=(mini,p,q)=>mini?p[1]>14.8&&Math.abs(p[0])<2.87:p[0]>35.66&&Math.min(p[1],q[1])< -29.79&&Math.max(p[1],q[1])> -37.569
export function trackStops(stop){
 for(let mini of [false,true]){
  let plan=mini?juniorPoints:mainPoints
  function global(p){
   let [x,z,u,v,w]=p
   x+=u*(w+.121);z+=v*(w+.121)
   if(!mini)return [x,z+z0]
   let [a,b,t]=junior,c=Math.cos(t),s=Math.sin(t)
   return [a+c*x-s*z,b+s*x+c*z]
  }
  for(let i=0;i<plan.length;i++){
   let p=plan[i],q=plan[(i+1)%plan.length]
   if(!gap(mini,p,q))stop(...global(p),...global(q),.176,'banda toru')
  }
 }
 for(let x of [-50.129,-37.72])stop(x,-6.074,x,-6.074,.146,'maszt startowy')
 for(let z of [46.28,-48.72]){
  for(let x of [-2.594,4.726])stop(x,z,x,z,.066,'bramka')
 }
}
function race(g,F,detail,mini){
 const {P}=F
 let plan=mini?juniorPoints:mainPoints
 const level=mini?.96:0
 function pt(p,f,h=.062,delta=0){
  let [x,z,u,v,w]=p
  return P(x+u*(f*w+delta),level+h,z+v*(f*w+delta))
 }
 let start=P(0,level+.039,0),color=mini?0xc1aa83:0xb89c89
 for(let i=0;i<plan.length;i++){
  let p=plan[i],q=plan[(i+1)%plan.length]
  let len=Math.hypot(q[0]-p[0],q[1]-p[1]),entry=gap(mini,p,q)
  let C=pt(p,0,.042),D=pt(q,0,.042)
  g.floor(start,C,D,mini?53:15,mini?0xdcbd96:0x9abb66,4.8)
  const strip=(f,F,h,H,k,m,s=3.823,r=0,R=0)=>{
   let a=pt(p,f,h,r),b=pt(q,f,h,r),c=pt(q,F,H,R),d=pt(p,F,H,R)
   if(k===19)g.quad(a,b,c,d,k,m)
   else {g.floor(a,b,c,k,m,s);g.floor(a,c,d,k,m,s)}
  }
  if(detail&&!mini){
   // Compacted riding lines and a rough, lighter shoulder are individual
   // annuli. Keep the texture in world coordinates through every turn.
   const lanes=[0,.034,.144,.158,.319,.337,.534,.672,.681,.816,.93,1]
   const finish=[0xad9179,0xac8d77,0x936f59,0x967965,0xa5856f,0x93725c,0x9a7661,0x836953,0xa2826b,0xb38f75,0xbaa084]
   for(let j=1;j<lanes.length;j++)strip(lanes[j-1],lanes[j],.071,.071,53,finish[j-1])
  }else strip(0,1,.071,.071,53,color)
  strip(0,0,.102,.102,19,0xe3e1d7,1,-.108,.136)
  if(entry)continue
  let top=mini?.95:1.381
  strip(1,1,-.231,top,19,mini?0x4c4946:0x684d3e)
  strip(1,1,top,top,19,0x9e8671,1,0,.199)
  if(detail){
   // Padded outer barrier, with a timber top and galvanized bracing.
   let bend=Math.abs(p[1])>32.14
   strip(1,1,.076,.287,19,0x873222,1,-.063,-.063)
   if(bend&&!mini){
    strip(1,1,.291,.883,19,0xcdb058,1,-.088,-.106)
    strip(1,1,.886,1.145,19,0x336085,1,-.108,-.082)
   }
   strip(1,1,top-.073,top,19,0xdedacc,1,-.023,-.023)
   g.bar(pt(p,1,.044,.116),pt(p,1,top,.116),.071,0x697074,5)
   g.bar(pt(p,1,top-.36,.151),pt(p,1,-.09,.911),.063,0x687379,4)
  }
 }
 if(!mini){
  // Starting gantry, elastic start tapes lifted and four launch boxes.
  for(let x of [-50.129,-37.72]){
   F.pole(x,.064,-4.583,3.994,.087,.072,0x5c6669,7)
   F.box(x,3.661,-4.583,.279,.424,.301,0xd3cfc5)
  }
  F.box(-43.89,3.531,-4.602,12.444,.051,.041,0xe2e1d7)
  F.box(-43.89,3.799,-4.602,12.444,.052,.041,0xf2e5df)
  F.box(-43.891,.081,-4.589,12.091,.022,.146,0xe9e6d6)
  for(let i=1;i<=3;i++)F.box(-37.981-i*2.965,.083,-6.079,.077,.022,2.964,0xeee9da)
 }
}
// The club's 95 × 60 m dimensions match the 2024 survey and ground
// markings. Centre, goals, line width and areas use metric pitch geometry.
function grass(g,W,detail){
 const {P}=W
 function stripe(x,z,X,Z,w,y=.089,m=0xf5f2e7,tile=19){
  let h=Math.hypot(X-x,Z-z),dx=(Z-z)*w/(h*2),dz=(X-x)*w/(h*2)
  g.quad(P(x-dx,y,z+dz),P(X-dx,y,Z+dz),P(X+dx,y,Z-dz),P(x+dx,y,z-dz),tile,m,h/4.28,w/4.28)
 }
 for(let j=0;j<14;j++){
  let z=95*((j+.5)/14-.5)
  stripe(-30,z,30,z,95/14,.06,j%2?0xa9c97e:0x97b663,15)
 }
 function arc(x,z,r,a,b,m=31){
  for(let i=0;i<m;i++){
   let u=lerp(a,b,i/m),v=lerp(a,b,(i+1)/m)
   stripe(x+r*Math.sin(u),z+r*Math.cos(u),x+r*Math.sin(v),z+r*Math.cos(v),.118)
  }
 }
 stripe(-30,0,30,0,.114)
 arc(0,0,9.15,0,TAU,47)
 for(let k of [-1,1]){
  const z=k*47.5
  stripe(-30,z,30,z,.113)
  stripe(k*30,-47.5,k*30,47.5,.119)
  for(let [w,t] of [[20.16,16.5],[9.16,5.5]]){
   stripe(-w,z-k*t,w,z-k*t,.111)
   for(let u of [-w,w])stripe(u,z,u,z-k*t,.111)
  }
  let a=k<0?0:Math.PI,d=Math.acos(5.5/9.15)
  arc(0,z-k*11,9.15,a-d,a+d,13)
  let m=W.compose(0,z,k>0?0:Math.PI)
  for(let s of [-1,1]){
   let x=s*3.66
   m.pole(x,.056,0,2.44,.061,.061,0xf4f3e7,7)
   m.tube([x,2.496,0],[x,2.312,1.632],.038,0xd7d8d5)
   m.tube([x,2.312,1.632],[x,.049,1.921],.034,0xe7e5df)
  }
  m.tube([-3.66,2.498,0],[3.66,2.498,0],.062,0xf2f2ef,7)
  if(detail){
   for(let i=0;i<33;i++){
    let x=7.32*(i/32-.5)
    m.tube([x,2.313,1.638],[x,.074,1.918],.012,0xc6cdc9,3)
   }
   for(let i=0;i<11;i++){
    let y=.14+i*.207,t=1.932-.132*y
    m.tube([-3.66,y,t],[3.66,y,t],.01,0xd2d8d6,3)
   }
  }
 }
}
export function speedway(g,F,detail){
 race(g,F.compose(0,z0),detail,false)
 grass(g,F.compose(1.066,-1.22),detail)
 race(g,F.compose(...junior),detail,true)
}
