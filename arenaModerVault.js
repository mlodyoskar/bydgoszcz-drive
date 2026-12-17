import {steel,metal,zinc,white,glass,graphite} from './arenaParts.js'
import {conditioner} from './villaShop.js'
// Survey cross-section through the playing hall. The vault is wrapped
// by a lower rectangular roof, leaving a continuous strip of high glass.
const front=-2.83,rear=-48.89,r=21.892,mid=103.34
const arch=x=>16.775-.00439*x*x-.062*(x/r)**4
const onRoof=(F,x,z,y,d=0)=>F.P(mid+x,arch(x)+y,z+d)
function bubble(g,F,z,near){
 const L=9.964,H=.706,R=1.392
 const nx=near?10:4,nz=near?9:4
 const p=(x,j)=>{
  let a=j*Math.PI/nz
  return onRoof(F,x,z,.137+H*Math.sin(a),R*Math.cos(a))
 }
 const c=near?0xc6d8df:0xe9eeee
 for(let i=0;i<nx;i++){
  const x=(i*2/nx-1)*L,X=x+2*L/nx
  for(let j=0;j<nz;j++){
   let a=p(x,j),b=p(X,j)
   g.quad(a,b,p(X,j+1),p(x,j+1),19,c)
   if(near&&(j===0||j===nz-1))g.bar(a,b,.037,steel,4)
  }
  for(let k of [-1,1]){
   const y=z+k*R
   g.quad(onRoof(F,x,y,.169),onRoof(F,X,y,.169),onRoof(F,X,y,-.066),onRoof(F,x,y,-.066),19,metal)
  }
 }
 for(let i=0;i<=(near?nx:1);i++){
  let x=(i*2/(near?nx:1)-1)*L
  for(let j=0;j<nz;j++){
   const a=p(x,j),b=p(x,j+1)
   if(near)g.bar(a,b,.042,white,4)
   if(Math.abs(x)>L-.01)g.tri(a,b,onRoof(F,x,z,.03),19,steel)
  }
 }
}
function plant(F,near){
 const {box,tube}=F
 // Five apron-mounted collectors and the supply ducts on the north lip.
 for(let x of [92.881,99.108,105.339,111.567,117.761]){
  box(x,10.642,2.911,4.708,.314,7.199,metal)
  if(near)for(let k of [-1,1])for(let i=0;i<5;i++){
   let z=.16+i*1.382
   box(x+k*1.142,10.954,z,2.191,.062,1.306,0x434b54,-22)
   box(x+k*1.141,11.02,z,.061,.041,1.302,steel)
  }
 }
 for(let q of [-1,1]){
  const x=mid+9.133*q
  box(x,10.444,-51.802,17.114,1.387,2.08,zinc)
  box(x,11.789,-51.802,17.351,.185,2.327,metal)
  box(x,11.96,-51.82,15.419,1.678,1.791,0xc0c1be)
  box(x,13.56,-51.835,15.686,.194,1.967,metal)
  if(near){
   for(let j=-3;j<=3;j++){
    const a=x+j*2.091
    box(a,11.866,-52.747,1.733,1.567,.134,graphite)
    for(let k=0;k<8;k++)box(a,12.049+k*.175,-52.848,1.648,.083,.194,steel)
    box(a,12.623,-50.004,1.667,.944,1.947,zinc)
    box(a,13.015,-49.371,1.713,1.074,.909,zinc)
   }
   for(let i=-1;i<=1;i++)conditioner(F,x+i*4.283,10.661,-54.181,.899)
  }
 }
}
export function moderateVault(g,F,near){
 const {P,box,tube}=F
 const nx=near?34:14
 for(let i=0;i<nx;i++){
  const u=(i*2/nx-1)*r,v=u+2*r/nx
  let a=mid+u,b=mid+v,y=arch(u),Y=arch(v)
  g.quad(P(a,y,front),P(b,Y,front),P(b,Y,rear),P(a,y,rear),19,0x86928f)
  if(near&&i)tube([a,y+.008,front],[a,y+.008,rear],.033,0x929e9d,4)
  for(let k of [-1,1]){
   const z=k>0?front:rear,Z=z+.348*k
   g.quad(P(a,10.561,z),P(b,10.561,z),P(b,Y,z),P(a,y,z),-22,glass)
   g.quad(P(a,y,Z),P(b,Y,Z),P(b,Y-.252,Z),P(a,y-.252,Z),19,graphite)
   g.quad(P(a,y,Z),P(b,Y,Z),P(b,Y,z),P(a,y,z),19,steel)
   g.quad(P(a,y-.252,Z),P(b,Y-.252,Z),P(b,Y-.252,z),P(a,y-.252,z),19,metal)
   if(!near)continue
   box(a,10.652,z+.074*k,.064,y-10.841,.117,metal)
   for(let h of [11.799,12.978,14.185,15.409]){
    if(h>Math.min(y,Y)-.284)continue
    box((a+b)*.5,h,z+.087*k,b-a+.011,.063,.151,metal)
   }
  }
 }
 for(let k of [-1,1]){
  const x=mid+k*r,y=arch(r),z=(rear+front)/2
  box(x,10.516,z,.115,y-10.561,front-rear,0xb6c1bd)
  box(x,y-.265,z,.455,.271,front-rear+.743,graphite)
  if(near){
   for(let i=0;i<32;i++)box(x+k*.124,10.587,front-(front-rear)*i/32,.147,y-10.793,.073,steel)
   for(let h of [11.776,13.324])box(x+k*.115,h,z,.198,.064,front-rear,metal)
  }
 }
 for(let z of [-15.919,-19.142,-30.738,-33.95])bubble(g,F,z,near)
 plant(F,near)
}
