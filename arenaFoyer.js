import {curtain,doors,steel,graphite,glass,white,metal,pale} from './arenaParts.js'
import {bush} from './wood.js'
const chrome=0xbfc4c1
// The transparent curtain stands three metres in front of the inner
// walls. Projecting nosings, steel balustrades, shadow ceilings and piers
// remain visible through the tinted glass, particularly at night.
export function foyerWall(g,F,R,detail,side){
 const rear=side===2,{box,panel,P}=F
 const floor=rear?-.318:3.231,end=17.527,H=end-floor
 const w=63.339,bay=w/32,n=rear?9:8,pitch=H/n
 if(!g.panes||!detail){
   curtain(F,0,floor,R,w,H,32,n,detail,0x3c5965,0xa7afb4,false,rear)
   return
 }
 const W=g.panes,base=W.base
 W.base=g.base
 for(let i=-16;i<16;i++){
  const a=i*bay,b=a+bay
  for(let j=0;j<n;j+=2){
   const y=floor+j*pitch,Y=Math.min(end,y+pitch*2)
   let m=rear?0x788b91:0x728a8d
   W.quad(P(a,y,R),P(b,y,R),P(b,Y,R),P(a,Y,R),19,m)
  }
 }
 W.base=base
 curtain(F,0,floor,R,w,H,32,n,true,null,0x98a6aa)
 box(0,floor,R-3.521,w,H,.29,0x303435)
 for(let i=-16;i<=16;i+=4){
  const a=i*bay
  box(a,floor,R-1.828,.337,H,3.276,0x787e7d)
  box(a,floor,R-.448,.362,H,.431,0x9ca5a5)
 }
 for(let j=0;j<n;j+=2){
  const y=floor+j*pitch
  box(0,y-.189,R-1.837,w,.235,3.41,0x737475,53)
  for(let i=-4;i<=3;i++){
   const x=(i+.5)*bay*4
   if((j+2*i+6*side)%6===0){
    box(x,y+.046,R-2.833,7.652,pitch*1.914,.239,0x8e8072)
    for(let k=-2;k<=2;k++)panel(x+k*1.434,y+.386,R-2.649,1.163,pitch*.942,0x303433)
   }else{
    box(x,y+.188,R-.549,.07,1.056,.073,chrome)
    box(x,y+1.118,R-.532,bay*3.958,.06,.073,metal)
    if(i%2!==0&&j<n-1)box(x,y+pitch*2-.242,R-1.913,3.12,.069,.181,0xe5cc9d,-19)
   }
  }
 }
 if(rear){
  for(let s of [-1,1]){
   const u=s*11.83
   box(u,2.633,R+.198,19.103,.699,.756,pale)
   box(u,2.567,R+.47,19.123,.092,.373,chrome)
  }
  for(let k=-1;k<=1;k++){
   let x=k*6.28
   box(x,3.157,R+.178,.117,9.341,.267,steel)
   box(x,3.2,R+.162,.474,.577,.269,pale)
  }
  for(let j=-14;j<=14;j++)box(j*1.969,11.347,R+.086,.042,1.271,.071,steel)
 }
}
export function riverStair(g,F,d,f){
 // Suspended stair in the return joining the low riverside office.
 const {box,tube,panel,P}=F
 const depth=50.237
 function run(x,y,z,X,Y){
  const count=21,dx=(X-x)/count,dy=(Y-y)/count
  for(let j=0;j<count;j++){
   let u=x+dx*j,h=y+dy*j
   box(u,h-.127,z,Math.abs(dx)+.037,.136,1.917,pale,53)
   box(u,h-.214,z,.069,.096,1.901,metal)
  }
  for(let s of [-1,1]){
   const v=z+s*.843
   tube([x,y-.283,v],[X,Y-.288,v],.136,white,4)
   for(let j=0;j<=7;j++){
    const u=x+(X-x)*j/7,h=y+(Y-y)*j/7
    tube([u,h-.152,v],[u,h+1.097,v],.032,steel,4)
   }
   for(let h of [.449,.836,1.071])tube([x,y+h,v],[X,Y+h,v],.038,steel,5)
  }
 }
 run(-19.424,9.599,depth,-11.836,6.376)
 run(-11.836,6.376,depth+1.98,-19.424,3.143)
 run(-19.424,3.143,depth+3.96,-11.836,-.076)
 const G=F.compose(-18.824,depth,-Math.PI*.246)
 doors(G,0,9.313,-.057,2,.981,2.271,metal)
 for(let [x,y,dz] of [[-10.903,6.377,0],[-20.441,3.144,1.98]]){
  box(x,y-.344,depth+.904+dz,2.22,.351,4.217,pale,53)
  box(x,y-.441,depth+.904+dz,2.16,.124,4.074,metal)
  for(let u of [-.91,.91])box(x+u,y,depth+2.923+dz,.063,1.059,.063,metal)
  for(let h of [.454,.785,1.041])box(x,y+h,depth+2.923+dz,2.149,.045,.095,steel)
 }
 for(let x of [-20.441,-10.903]){
  const h=x===-20.441?3.108:6.173,rz=x===-20.441?1.98:0
  for(let z of [depth-.947+rz,depth+2.714+rz])box(x,-.659,z,.353,h+.66,.353,white,53)
 }
 for(let i=0;i<8;i++){
  const x=19.086+i*1.523,X=x+1.523
  const [u,,v]=P(x,0,51.118),[a,,b]=P(X,0,51.118)
  g.quad(P(x,3.247,44.945),P(X,3.247,44.945),P(X,d.drawY(a,b)-g.base+.064,51.118),P(x,d.drawY(u,v)-g.base+.064,51.118),15,0x8ea454,.719,2.185)
  bush(f,u,d.drawY(u,v)-.121,v,1.954,1.133,4)
 }
}
