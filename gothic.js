import {TAU,lerp} from "./util.js"
// Two circular arcs meet at the apex. A semicircle is the special case h=r.
export function arch(x,y,r,h,steps=6){
 const R=(r*r+h*h)/(2*r),a=Math.asin(h/R),out=[]
 const stop=h<r?Math.PI-a:a
 for(let i=0;i<steps;i++){
   let t=stop*i/steps
   out.push([x-r+R-R*Math.cos(t),y+R*Math.sin(t)])
 }
 return [...out,[x,y+h],...out.reverse().map(([u,v])=>[2*x-u,v])]
}
export function archPanel(F,x,y,z,w,h,top,m,k=19,n=5){
 let r=w*.5
 F.poly([[x-r,y,z],[x+r,y,z],...arch(x,y+h,r,top,n).reverse().map(([u,v])=>[u,v,z])],m,k,2.4)
}
export function reveal(F,x,y,z,w,h,t,width,col1,col2=col1,detail=true){
 const {poly,panel}=F,n=detail?8:4
 for(let i of [-1,1])panel(x+i*(w+width)*.5,y,z,width,h,col1)
 const p=arch(x,y+h,w*.5,t,n),q=arch(x,y+h,w*.5+width,t+width,n)
 for(let j=1;j<p.length;j++)poly([[...p[j-1],z],[...p[j],z],[...q[j],z],[...q[j-1],z]],j%2?col1:col2)
}
export function glass(F,x,y,w,h,t,detail,c=0xdfc9a8,z=.043){
 const {panel,box,tube,disk}=F
 archPanel(F,x,y,z,w+.31,h,t+.14,0x684431)
 archPanel(F,x,y+.095,z+.013,w-.054,h-.091,t-.063,0x344656,-22)
 reveal(F,x,y,z+.03,w+.21,h,t+.109,.151,c,c,detail)
 if(!detail)return
 box(x,y-.049,z,w+.39,.149,.298,0x96765e)
 let gray=0x5b4b42,n=w>=2?3:2
 reveal(F,x,y+.023,z+.041,w-.086,h-.023,t-.097,.083,gray,0x53463f)
 for(let i=1;i<n;i++){
   let u=w*(i/n-.5)
   panel(x+u,y+.04,z+.05,.067,h+t*(1-Math.abs(2*u/w))-.04,0x7d685b)
 }
 for(let j=.613;j<h+.17;j+=.613){
    panel(x,y+j,z+.06,w,.032,0x292527)
 }
 for(let j=0;j<n;j++){
   let u=x+w*((j+.5)/n-.5)
   reveal(F,u,y+.1,z+.056,w/n-.09,h-.191,Math.min(t*.5,.41),.039,0x5b4d43)
 }
 disk(x,y+h+t*.493,z+.061,w*.116,0x8e7961,11)
 disk(x,y+h+t*.493,z+.076,w*.083,0x453526,11)
}
export function bronzeDoor(F,x,y,z,w,h,detail){
 let t=w*.594
 archPanel(F,x,y,z,w+.66,h,t+.371,0x603322)
 reveal(F,x,y,z+.019,w+.688,h,t+.37,.29,0xae5a39,0x9b472c)
 if(!detail)return
 const {box,panel,disk}=F
 archPanel(F,x,y,z+.052,w,h,t,0x48342c,19)
 reveal(F,x,y,z+.059,w+.074,h,t+.083,.1,0x88503a,0x8c4838)
 for(let s of [-1,1]){
    let u=x+s*w*.245
    panel(u,y,z+.096,w*.475,h,0x513f36)
    for(let i=0;i<3;i++){
     let Y=y+i*h/3
     box(u,Y+.078,z+.11,w*.419,h/3-.13,.047,0x342725)
     panel(u,Y+.116,z+.146,w*.372,h/3-.202,0x524039)
     disk(u,Y+h/6,z+.155,Math.min(.22,w*.104),0x43332a,8)
    }
 }
 box(x,y+h-.078,z+.136,w+.124,.132,.11,0x42322b)
 box(x-.026,y+h*.415,z+.212,.268,.044,.101,0xb08848)
}
export function onion(F,x,y,z,r,h,points,material,detail){
 let n=detail?16:9
 for(let j=1;j<points.length;j++){
    let [a,A]=points[j-1],[b,B]=points[j]
    F.pole(x,y+a*h,z,(b-a)*h,r*A,r*B,material,n)
    if(detail&&A>.04)for(let k=0;k<8;k++){
     let t=k*TAU/8,s=Math.sin(t)*r,c=Math.cos(t)*r
     F.tube([x+A*s,y+a*h,z+A*c],[x+B*s,y+b*h,z+B*c],.026,0x57665c,4)
    }
 }
}
