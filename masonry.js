import {face} from "./shell.js"
import {TAU,lerp} from "./util.js"
// A local façade is described in metres from the street, positive x to
// the right, y up, z toward the viewer. All objects stay in the city batch.
export function frame(g,x0,z0,a=0){
 const U=Math.cos(a),V=Math.sin(a)
 const P=(x,y,z=0)=>[x0+U*x-V*z,y,z0+V*x+U*z]
 function panel(x,y,z,w,h,m,k=19,u=1,v=1){
  const r=w*.5
  g.quad(P(x-r,y,z),P(x+r,y,z),P(x+r,y+h,z),P(x-r,y+h,z),k,m,u,v)
 }
 function box(x,y,z,w,h,t,m,k=19,theta=0){
   const [u,,v]=P(x,y,z)
   g.block(u,y,v,w,h,t,m,k,a+theta)
 }
 const tube=(p,q,r,c,n=5)=>g.bar(P(...p),P(...q),r,c,n)
 function pole(x,y,z,h,r,R,c,n=10,k=19){
   const [u,,v]=P(x,y,z)
   g.pole(u,v,y,y+h,r,R,c,n,k)
 }
 function poly(coords,color,tile=19,scale=3.25,vertical=scale){
   face(g,[coords.map(pt=>P(...pt))],tile,color,scale,vertical)
 }
 function relief(path,z,z2,m,k=19,cap=m,capTile=k,scale=3.25){
   let p=path.map(([u,v])=>P(u,v,z))
   face(g,[p],k,m,scale)
   if(z===z2)return
   let q=path.map(([u,v])=>P(u,v,z2))
   face(g,[q],k,m,scale)
   for(let j=0,i=p.length-1;j<p.length;i=j++)
    g.quad(p[i],p[j],q[j],q[i],capTile,cap,Math.hypot(path[j][0]-path[i][0],path[j][1]-path[i][1])/scale,Math.abs(z2-z)/scale)
 }
 function disk(x,y,z,r,c,n=24,k=19,start=0,end=TAU,height=r){
  let A=P(x,y,z),B=P(x+r*Math.cos(start),y+height*Math.sin(start),z)
  for(let i=1;i<=n;i++){
   let t=lerp(start,end,i/n),C=P(x+r*Math.cos(t),y+height*Math.sin(t),z)
   g.tri(A,B,C,k,c)
   B=C
  }
 }
 function watch(x,y,z,r,light=0xe7d9bb,dark=0x323132){
   disk(x,y,z,r,dark)
   disk(x,y,z+.016,r*.9,light)
   for(let i=0;i<12;i++){
    let t=i*Math.PI/6,s=Math.sin(t),c=Math.cos(t)
    tube([x+s*r*.69,y+c*r*.69,z+.036],[x+s*r*.847,y+c*r*.847,z+.036],(i%3?.031:.053)*r,dark,4)
   }
   for(let [t,h] of [[-1.17,.54],[.87,.82]]){
    tube([x,y,z+.042],[x+Math.sin(t)*r*h,y+Math.cos(t)*r*h,z+.042],r*.048,dark)
   }
   disk(x,y,z+.081,r*.096,dark,12)
 }
 // Dihedral roof with a continuous ridge and side gutters
 function pitch(x,z,Z,half,eave,rise,m=0xffe6d3,tile=54,scale=3.86,facia=0x60443c){
  for(let i of [-1,1]){
    let u=x+i*half
    g.quad(P(u,eave,z),P(u,eave,Z),P(x,eave+rise,Z),P(x,eave+rise,z),tile,m,Math.abs(Z-z)/scale,Math.hypot(half,rise)/scale)
    tube([u,eave,z],[u,eave,Z],.091,facia,5)
    for(let v of [z,Z])tube([u,eave,v],[x,eave+rise,v],.089,facia,5)
  }
  tube([x,eave+rise,z],[x,eave+rise,Z],.087,facia,5)
 }
 function compose(x,z,theta=0){
   let [X,,Z]=P(x,0,z);return frame(g,X,Z,a+theta)
 }
 return {g,P,a,panel,box,tube,pole,poly,relief,disk,watch,pitch,compose}
}
export const along=(g,x,z,X,Z)=>frame(g,(x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x))
export function flag(frame,x,y,z,h,width=1.6){
 const {pole,P,poly}=frame
 pole(x,y,z,h,.048,.031,0xc0beba,7)
 pole(x,y+h,z,.061,.067,.027,0xe7d596,6)
 const xy=(u,k)=>[x+width*u,y+h-.067-(k*.295+u*.14)*width,z+width*.11*Math.sin(u*8)]
 for(let i=0;i<9;i++)for(let k=0;k<2;k++){
   let s=i/9,t=(i+1)/9
   poly([xy(s,k),xy(t,k),xy(t,k+1),xy(s,k+1)],k?0xba1434:0xf4f5ef)
 }
}
export function coping(g,points,h,thick,c=0x6a6158,drop=0){
 for(let j=0,i=points.length-2;j<points.length;i=j,j+=2){
  let dx=points[j]-points[i],dz=points[j+1]-points[i+1]
  g.block((points[i]+points[j])/2,h-drop,(points[i+1]+points[j+1])/2,Math.hypot(dx,dz)+thick,thick,thick,c,19,Math.atan2(dz,dx))
 }
}
// Lay a continuous tiled surface on the actual terrain triangles. Small
// cells prevent long, thin path strips from cutting diagonally into a slope.
export function lay(g,d,x,z,X,Z,width,level,tile,color,scale=3.4,step=1.12){
 let h=Math.hypot(X-x,Z-z)
 if(h<.01)return
 let n=Math.ceil(h/step),l=Math.ceil(width/step),nx=-(Z-z)/h,nz=(X-x)/h
 const p=(u,v)=>{
   let a=lerp(x,X,u)+v*nx,b=lerp(z,Z,u)+v*nz
   return [a,d.drawY(a,b)+level,b]
 }
 let base=g.base,drape=g.drape
 g.base=0;g.drape=null
 for(let j=0;j<l;j++){
   let v0=width*(j/l-.5),v1=width*((j+1)/l-.5)
   let a=p(0,v0),b=p(0,v1)
   for(let i=1;i<=n;i++){
     let c=p(i/n,v0),e=p(i/n,v1)
     g.quad(a,c,e,b,tile,color,h/n/scale,width/l/scale,v0/scale,(i-1)/n*h/scale)
     a=c;b=e
   }
 }
 g.base=base;g.drape=drape
}
