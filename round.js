import {TAU,lerp,clamp} from "./util.js"
// Circular masonry and glazing. Angles increase clockwise on a north-up map.
export function drum(g,x,z,R,n=64,start=0){
 const T=TAU/n
 const P=(i,y,r=R)=>[x+r*Math.cos(start+i*T),y,z+r*Math.sin(start+i*T)]
 function side(i,j,y,Y,r,m,k=19,u=1,v=1,ofs=0){
  g.quad(P(j,y,r),P(i,y,r),P(i,Y,r),P(j,Y,r),k,m,u,v,0,ofs)
 }
 function frustum(i,j,y,Y,r,S,m,k=19,u=1,v=1){
  g.quad(P(j,y,r),P(i,y,r),P(i,Y,S),P(j,Y,S),k,m,u,v)
 }
 function cap(i,j,y,r,S,m,k=19){
  g.quad(P(i,y,r),P(j,y,r),P(j,y,S),P(i,y,S),k,m,(j-i)*T*(S+r)/6,Math.abs(S-r)/3)
 }
 function wrap(y,Y,r,S,m,k=19,u=1,v=1,a=0,b=n){
  for(let i=a;i<b;i++)frustum(i,i+1,y,Y,r,S,m,k,u,v)
 }
 function rim(y,h,r,S,m,k=19){
  for(let i=0;i<n;i++){
   side(i,i+1,y,y+h,S,m,k)
   cap(i,i+1,y,r,S,m,k)
   cap(i,i+1,y+h,r,S,m,k)
  }
 }
 function floor(y,r=R,m=0x5d6164,k=53,size=5){
  for(let i=0;i<n;i++)g.floor([x,y,z],P(i+1,y,r),P(i,y,r),k,m,size)
 }
 function post(i,y,Y,r,w,d,m,k=19){
  let a=P(i,y,r)
  g.block(a[0],y,a[2],d,Y-y,w,m,k,start+i*T)
 }
 function pillar(i,j,y,Y,r,S,m,k=19){
  side(i,j,y,Y,S,m,k,Math.max(.38,(j-i)*S*T*.28),(Y-y)*.25)
  for(let l of [i,j])g.quad(P(l,y,r),P(l,y,S),P(l,Y,S),P(l,Y,r),k,m,.16,(Y-y)*.25)
  for(let l of [y,Y])cap(i,j,l,r,S,m)
 }
 return {P,R,T,n,x,z,side,wrap,cap,floor,post,pillar,rim,frustum}
}
