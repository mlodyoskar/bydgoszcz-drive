import {TAU} from "./util.js"
import {iron,steel,gray,trim,dark} from "./hospitals-fabric.js"
// Horizontal paint is independent of the structural deck and its projecting
// maintenance net. The directions of the H and flank lettering follow the apron.
function apron(g,A,y,detail){
 let white=0xf5f2e7,red=0xb6282b
 const paint=(x,z,w,d,c=white,step=.043)=>{
    let X=x+w*.5,Z=z+d*.5
    g.quad(A.P(X-w,y+step,Z-d),A.P(X,y+step,Z-d),A.P(X,y+step,Z),A.P(X-w,y+step,Z),19,c)
 }
 paint(0,0,24.417,24.412,0x646e77,.024)
 paint(0,0,8.294,2.77)
 paint(0,0,2.77,8.294,white,.049)
 paint(0,0,.549,2.842,red,.063)
 for(let s of [-1,1]){
    paint(0,s*1.229,3.682,.484,red,.062)
    paint(0,s*11.024,22.128,.223)
    paint(s*11.023,0,.223,22.128)
    if(!detail)continue
    paint(s*12.296,0,.152,24.815,dark)
    let p=(x,z,w,d,c)=>paint((x+7.631)*s,(z-7.64)*s,w,d,c)
    p(0,0,.087,4.817)
    p(-1.591,-1.181,.083,.796)
    p(-1.254,-1.572,.744,.087)
    p(-.862,-1.578,.071,.809)
    p(-.712,-1.184,1.091,.081)
    for(let i=0;i<2;i++)p(-.907+i*.444,-.546,.409,.081)
    p(-1.487,.307,1.281,.109)
    p(-.816,.812,.099,1.074)
    p(-1.491,1.35,1.367,.081)
    p(-2.154,.823,.076,1.098)
    p(1.283,-1.694,1.358,.085)
    p(1.278,-1.122,1.379,.087)
    p(1.922,-1.401,.092,.592)
    p(.631,-1.401,.09,.569)
    p(1.398,.162,1.123,.092)
    p(1.432,.803,.096,1.278)
    p(.761,.776,.074,1.242)
    p(1.341,1.379,1.313,.097)
 }
}
export function landingDeck(g,F,x,y,z,w,l,detail,active=true){
 const A=F.compose(x,z)
 let r=w*.5,h=l*.5
 A.box(0,y-.311,0,w,.324,l,active?0xb6b5ac:0x9c9b95,19)
 g.quad(A.P(-r,y-.323,-h),A.P(r,y-.323,-h),A.P(r,y-.323,h),A.P(-r,y-.323,h),19,dark)
 for(let i=0;i<4;i++){
    let B=A.compose(0,0,i*Math.PI*.5)
    let U=i%2?h:r,Z=i%2?r:h
    B.box(0,y-.581,Z-.106,2*U,.332,.222,iron)
    let n=Math.ceil(2*U/1.82)
    for(let j=0;j<=n;j++){
       let u=U*(2*j/n-1)
       if(j<n&&detail){
          B.box(u,y-.772,Z-1.583,.119,.45,3.116,iron)
          B.tube([u,y-.139,Z],[u*1.054,y+.295,Z+1.246],.032,steel,5)
          if(active&&j%3===0)B.pole(u,y+.013,Z-.28,.12,.099,.075,0x00b98d,5,-27)
       }
    }
    if(!detail)continue
    for(let j=1;j<=6;j++){
       let t=j/6,u=U*(1+t*.054)
       B.tube([-u,y-.134+t*.433,Z+t*1.242],[u,y-.134+t*.433,Z+t*1.242],j===6?.023:.007,iron,4)
    }
    B.pole(U,y+.19,Z,.097,.083,.081,0xdf2735,7,-28)
 }
 if(active)apron(g,A,y,detail)
 else if(detail){
    let n=Math.ceil(l/2.5)
    for(let i=0;i<n;i++)A.box(0,y+.016,l*(i/n-.5),w,.044,.032,0x656467)
    for(let s of [-1,1]){
       let t=s*.58
       A.box(0,y+.072,0,2*r*.76,.062,.371,0xd3cdbf,19,t)
    }
 }
}
export function windsock(g,A,x,y,v,h,detail){
 A.pole(x,y,v,h,.052,.044,iron,7)
 A.pole(x,y+h,v,.101,.084,.063,0xc81621,6,-28)
 let B=A.compose(x,v,.348)
 let P=(j,i)=>{
    let r=.357-.032*j,t=i*TAU/9
    return B.P(j*.446,y+h-.543-.032*j*j+r*Math.sin(t),r*Math.cos(t))
 }
 for(let j=0;j<5;j++)for(let i=0;i<9;i++)g.quad(P(j,i),P(j+1,i),P(j+1,i+1),P(j,i+1),19,j%2?trim:0xcd2c26)
 if(detail)for(let s of [-1,1])B.tube([-.138,y+h-.476,0],[.021,y+h-.537+s*.354,0],.024,iron)
}
