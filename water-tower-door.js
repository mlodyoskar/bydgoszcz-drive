import {arch,archPanel} from "./gothic.js"
import {crown,arched} from "./classic.js"
import {each,openwork} from "./gdanska-stone.js"
const brick=0xffe6d9, cap=0xb65337, ridge=0xc76645, shadow=0x86412e,
      glaze=0x174c45, blue=0x35685d, iron=0x352e31, oak=0x61463a,
      trim=0x382d28, gravel=0xa98c7f
function quatrefoil(F,x,y){
 F.disk(x,y,.086,.222,glaze,8)
 F.disk(x,y,.099,.177,blue,8)
 for(let i=0;i<4;i++){
    let t=i*Math.PI*.5
    F.disk(x+.074*Math.cos(t),y+.074*Math.sin(t),.11,.072,0xe8e5ce,9)
 }
 F.disk(x,y,.112,.084,0xe9e5d0,8)
}
function courses(g,F,z,w,y,v,d,h,n){
 for(let j=0;j<n;j++){
    let near=v+j*d/n,far=v+(j+1)*d/n,T=y-j*h/n
    let m=j%2?0x215349:glaze
    g.quad(F.P(z-w*.5,T,near),F.P(z+w*.5,T,near),F.P(z+w*.5,T-h/n,far),F.P(z-w*.5,T-h/n,far),-25,m,w/.351,.229)
    F.box(z,T-h/n-.027,far,w,.041,.046,blue,-25)
 }
}
function steps(g,F,detail){
 let r=1.38,h=.462,z=.464
 F.box(0,-1.139,-.16,2*r,1.601,1.23,0xba7b6a,-30)
 for(let j=1;j<=5;j++){
    let y=h-j*.165,u=r+j*.19
    F.box(0,-1.144,z+.169,u*2,y+1.145,.345,0xc57858,-30)
    if(detail){
       F.box(0,y-.024,z+.174,u*2,.024,.358,gravel)
       F.box(0,y-.079,z+.35,u*2,.062,.025,0xb87b67)
       each(-u,u,14,(x)=>F.box(x,y-.154,z+.353,.011,.141,.008,0x896a62))
    }
    z+=.337
 }
 for(let s of [-1,1]){
    for(let i=0;i<3;i++){
       let x=s*(1.558+.346*i),v=-.351+i*.62,y=1.329-i*.426
       F.box(x,-1.118,v,.79,y+.976,1.559,brick,-31)
       F.box(x,y-.154,v-.188,.79,.146,1.196,brick,-31)
       if(detail){
          F.box(x,y-.272,v+.538,.79,.126,.132,brick,-31)
          courses(g,F,x,.819,y+.037,v+.339,.477,.347,5)
       }
    }
 }
}
function masonry(g,F,detail){
 const {recess,wall}=openwork(g,F,detail)
 let r=2.261,y=.466
 recess(0,y,1.766,3.088,{b:.271,depth:.204,shadow,edge:.073,rim:cap,frame:0,back:0})
 wall(-r,r,-1,4.955,brick,-31,0,shadow,2.284)
 let p=[[-r,4.954],[-2.103,5.318],[-2.103,6.237],[-1.714,6.237],[-1.004,7.618],[-1.004,8.551],[-.48,8.552],[0,9.264],[.48,8.552],[1.004,8.551],[1.004,7.618],[1.714,6.237],[2.103,6.237],[2.103,5.318],[r,4.954]]
 F.relief(p,0,-1.509,brick,-31,brick,-31,2.284)
 for(let s of [-1,1])F.box(s*(r-.154),-1.09,-.727,.306,6.026,1.455,brick,-31)
 archPanel(F,0,5.341,.021,1.915,.273,1.314,0xe3e2d5,-37)
 arched(F,0,2.771,detail?-.186:.027,1.771,.497,.279,0x566579,-22)
 if(!detail){
    F.panel(0,.468,.031,1.797,2.367,oak)
    return
 }
 const rib=(A,B,z,Z)=>{
    for(let i=1;i<A.length;i++){
       let c=i%2?cap:ridge
       g.quad(F.P(...A[i-1],z),F.P(...A[i],z),F.P(...B[i],Z),F.P(...B[i-1],Z),19,c)
       g.quad(F.P(...A[i-1],z),F.P(...A[i],z),F.P(...A[i],z-.067),F.P(...A[i-1],z-.067),19,shadow)
    }
 }
 for(let i=0;i<3;i++){
    let w=.947+i*.117,h=1.31+i*.113,z=.034+i*.058
    rib(arch(0,5.619,w,h,11),arch(0,5.619,w+.117,h+.113,11),z,z+.053)
    for(let s of [-1,1])F.box(s*(w+.057),5.173,z-.027,.119,.479,.143,i%2?cap:ridge)
 }
 for(let i=0;i<2;i++){
    let w=1.77+i*.208,h=.281+i*.129,z=.031+i*.073
    rib(crown(0,3.273,w,h,17),crown(0,3.273,w+.208,h+.129,17),z,z+.072)
    for(let s of [-1,1])F.box(s*(w*.5+.053),y,z-.009,.109,2.828,.117,i?ridge:cap)
 }
 for(let s of [-1,1]){
    F.relief([[1.117*s,-1.013],[1.677*s,-1.013],[1.677*s,5.171],[1.582*s,5.561],[1.217*s,5.561],[1.117*s,5.171]],.074,-.068,brick,-31,brick,-31,2.284)
    courses(g,F,s*1.873,.527,6.288,-.026,.144,.252,4)
    courses(g,F,s*.743,.527,8.604,-.019,.142,.239,4)
    courses(g,F,s*1.381,.572,1.448,.095,.379,.577,6)
    quatrefoil(F,s*1.72,4.541)
 }
 F.box(0,4.782,.075,2.312,.133,.326,brick,-31)
 each(-1.093,1.093,11,u=>F.box(u,4.685,.099,.107,.116,.174,ridge))
 courses(g,F,0,2.381,5.356,.054,.293,.407,5)
 quatrefoil(F,0,7.945)
}
function doors(g,F,signs){
 // Rebated stained-oak stiles and mirrored diagonal boarding.
 F.box(0,.455,-.269,1.803,2.402,.177,trim)
 F.box(0,2.792,-.161,1.755,.086,.126,oak)
 F.box(0,.469,-.138,.054,2.32,.132,trim)
 for(let s of [-1,1]){
    let t=s*.411
    F.box(t,.535,-.162,.774,2.203,.053,oak)
    F.box(t,.499,-.142,.759,.204,.077,0x534238)
    F.box(.837*s,.498,-.123,.067,2.819,.096,oak)
    F.box(.039*s,.536,-.109,.056,2.239,.062,oak)
    for(let j=0;j<13;j++){
       let y=.686+j*.233,a=Math.max(.069,(y-2.758)/.824),b=Math.min(.788,(y-.683)/.824)
       if(b-a>.01)F.tube([s*a,y-a*.824,-.133],[s*b,y-b*.824,-.133],.012,trim,4)
    }
    const p=crown(0,3.266,1.662,.225,13)
    if(s===1)for(let i=1;i<p.length;i++)F.tube([...p[i-1],-.116],[...p[i],-.116],.051,oak,5)
 }
 F.box(.117,1.526,-.067,.064,.216,.047,iron)
 F.box(.173,1.686,-.019,.191,.036,.053,iron)
 F.disk(.117,1.588,-.036,.016,0xaa9572,7)
 F.panel(-.412,1.845,-.087,.386,.522,0xf6f5f0)
 F.panel(-.412,2.216,-.064,.311,.087,0xffffff,signs.tower)
 for(let j=0;j<8;j++)F.panel(-.412,1.91+j*.031,-.066,.294-j%3*.033,.013,0x557992)
 F.panel(-.417,2.418,-.08,.263,.299,0xebecf1)
 F.disk(-.412,2.547,-.058,.064,0x65819a,12)
 F.pole(-1.091,.452,.347,.647,.103,.111,0x97979c,10)
 F.pole(-1.091,1.079,.347,.117,.11,.103,iron,10)
 F.pole(-1.091,1.192,.347,.047,.118,.077,0x989da1,10)
}
export function portal(g,F,signs,detail){
 const A=F.compose(0,-9.821,Math.PI)
 masonry(g,A,detail)
 steps(g,A,detail)
 if(detail)doors(g,A,signs)
}
