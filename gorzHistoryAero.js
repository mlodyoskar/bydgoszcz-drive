// Aeroklub Bydgoski. Orthophoto positions use a local axis rotated
// 14.27° west of north. Concrete patches share the city's terrain and
// drainage grid. The existing public street and airfield taxi path remain.
import {frame} from './masonry.js'
import {club,workshop,gazebo,attachClub} from './gorzHistoryAeroClub.js'
import {hangar,attachHangars} from './gorzHistoryAeroHangar.js'
import {aircraft} from './gorzHistoryAeroPlanes.js'
import {ground,mass} from './gorzHistoryLot.js'
import {surfacePatch,overhead,parking} from './gorzHistoryMzkYard.js'
const origin=g=>frame(g,-2000,2210,-.249)
const PI=Math.PI,R=PI/2,tau=PI*2
const iron=0x505b5e,zinc=0x9ca5a5,white=0xe6e5de,steel=0x708087,paper=0xe0ded3,
    dark=0x31393e,tire=0x252729,yellow=0xdb9a32,red=0xc23c34,blue=0x296697,orange=0xd86a30
const trailers=[-102.43,-96.61,-93.52,-90.68,-87.9,-85.15,-82.3,-79.48,-76.33,-73.08]
const service=[[-27.434,-71.997,-.055,0],[-24.583,-71.992,-.183,1]]
function obstruction(d,F,x,z,X,Z,r,height,kind){
 let [a,,b]=F.P(x,0,z),[c,,e]=F.P(X,0,Z)
 d.obstacle({x:a,z:b,X:c,Z:e,r,height,kind})
}
function surfaces(d,F){
 let slab=(...p)=>surfacePatch(d,F,p,'#00ff00')
 slab(-48.934,-47.036,-47.826,-68.211,-20.347,-68.036,-20.021,-46.098)
 slab(-20.28,-73.156,5.417,-72.921,5.106,-41.463,-20.271,-41.737)
 slab(-49.312,-120.279,-44.123,-164.241,-15.217,-163.441,-18.132,-118.934)
 slab(14.316,-107.17,14.436,-119.771,38.347,-119.941,38.619,-107.188)
 slab(-89.514,-34.263,-76.013,-34.692,-76.891,-26.463,-89.716,-26.439)
 slab(-84.474,-57.032,-73.711,-56.996,-73.337,-51.583,-84.292,-51.174)
 slab(-86.023,-44.743,-79.988,-44.878,-79.961,-41.503,-86.383,-41.259)
 slab(-20.714,-25.846,3.396,-26.551,3.72,-15.84,-20.602,-15.341)
 // Short paved link at the north end of the asphalt taxi path.
 surfacePatch(d,F,[-51.194,-115.146,-49.301,-154.358,-45.357,-154.343,-47.269,-115.103])
}
function wheel(g,B,u,y,v,r,w,detail,rim=zinc){
 let A=B.compose(u,v,-R),n=detail?13:7
 for(let s of [-1,1]){
    A.disk(0,y+r,s*w,r,tire,n)
    if(detail){
       A.disk(0,y+r,s*(w+.009),r*.638,rim,10)
       A.disk(0,y+r,s*(w+.015),r*.314,steel,8)
    }
 }
 let p=(a,h)=>A.P(r*Math.sin(a),y+r*(1+Math.cos(a)),h)
 for(let i=0;i<n;i++){
    let a=tau*i/n,b=tau*(i+1)/n
    g.quad(p(a,w),p(b,w),p(b,-w),p(a,-w),19,tire)
 }
}
function trailer(g,d,F,i,z,detail){
 const u=-35.471+.384*Math.sin(i*2.7),B=F.compose(u,z,-R+.034*Math.sin(i*3)),
      t=i%3===0?4.141:4.252
 if(!g)return obstruction(d,B,0,-t-.416,0,t-.454,.826,1.64,'przyczepa')
 let y=ground(d,B,0,0,g.base)
 let shell=i%2?white:0xd9dcd8,strip=[red,blue,steel,yellow][i%4]
 // The split lid tapers down at the front and rounds into the tail.
 let section=(v,w)=>{
   let a=t*(v*2-1),h=y+1.655-.317*(1-v)**3
   let bevel=.156
   return [[-.78*w,y+.493,a],[.78*w,y+.493,a],[.78*w,h-bevel,a],[.706*w,h-.045,a],[.542*w,h,a],[-.542*w,h,a],[-.706*w,h-.045,a],[-.78*w,h-bevel,a]]
 }
 let last
 for(let [v,w] of (detail?[[0,.744],[.013,.891],[.063,1],[.253,1],[.974,1],[1,.956]]:[[0,.812],[.162,1],[1,1]])){
    let a=section(v,w)
    if(last){
       for(let j=0;j<a.length;j++){
          let k=(j+1)%a.length
          g.quad(B.P(...last[j]),B.P(...last[k]),B.P(...a[k]),B.P(...a[j]),-25,j===0?iron:shell)
       }
    }else B.poly(a,shell,-25)
    last=a
 }
 B.poly(last,shell,-25)
 for(let s of [-1,1]){
    B.box(.724*s,y+.402,0,.076,.099,2*t-.337,steel)
    wheel(g,B,.827*s,y,.492,.306,.093,detail)
    B.tube([.613*s,y+.458,-t+.162],[0,y+.413,-t-1.159],.047,zinc,4)
    if(!detail)continue
    B.box(s*.778,y+.826,.125,.026,.057,t*1.908,strip)
    B.box(s*.829,y+.608,.492,.256,.068,.625,zinc)
    for(let j=0;j<3;j++){
       let v=(j-1)*3.325
       B.box(.799*s,y+.769,v,.047,.142,.094,dark)
       B.box(.804*s,y+.717,v,.042,.059,.129,yellow)
    }
    B.box(s*.476,y+.417,t,.247,.211,.098,dark)
    B.panel(s*.476,y+.459,t+.053,.226,.139,red)
 }
 if(!detail)return
 B.pole(0,y+.065,-t-.932,.509,.043,.039,zinc,5)
 B.tube([0,y+.404,-t-1.316],[0,y+.415,-t-.867],.069,iron,6)
 B.panel(0,y+.456,t+.075,.447,.116,paper)
 B.panel(0,y+.482,t+.081,.398,.043,iron)
 B.box(0,y+.899,t+.062,.331,.056,.075,steel)
}
function windsock(g,d,F,detail){
 let A=F.compose(-44.989,-23.741,-.414)
 if(!g)return obstruction(d,A,0,0,0,0,.127,6.99,'maszt')
 let y=ground(d,A,0,0,g.base)
 A.pole(0,y-.311,0,6.663,.092,.057,white,8)
 A.pole(0,y-.236,0,.812,.189,.178,zinc,8)
 for(let j=0;j<6;j++)A.pole(0,y+.967*j+.461,0,.482,.091-j*.004,.09-j*.004,red,8)
 A.pole(0,y+6.233,0,.385,.088,.085,steel,7)
 let n=detail?14:7
 for(let j=0;j<n;j++){
    let a=tau*j/n,b=tau*(j+1)/n
    const point=(u,t)=>{
       let r=.418-.267*u
       return [.354+u*3.114,y+6.297-.119*u-.881*u*u+r*Math.cos(t),r*Math.sin(t)+.124*Math.sin(u*4.369)]
    }
    if(detail){
       A.tube(point(0,a),point(0,b),.016,steel,4)
       if(j%4===0)A.tube([0,y+6.376,0],point(0,a),.014,iron,4)
    }
    for(let k=0;k<5;k++)g.quad(A.P(...point(k/5,a)),A.P(...point(k/5,b)),A.P(...point((k+1)/5,b)),A.P(...point((k+1)/5,a)),19,k%2?white:0xe5472c)
 }
}
function fieldTractor(g,d,F,detail){
 let A=F.compose(-34.636,-20.494,R+.052)
 if(!g)return obstruction(d,A,0,-1.694,0,1.235,.931,2.162,'ciągnik')
 let y=ground(d,A,0,0,g.base)
 A.box(0,y+.474,0,1.012,.394,3.315,iron)
 A.box(0,y+.803,-.888,1.073,.601,1.888,orange,-25)
 A.box(0,y+1.399,-.941,1.014,.096,1.75,0xe68c47,-25)
 A.box(0,y+.233,.918,.811,.608,.902,dark)
 A.box(0,y+.964,.863,.614,.152,.608,tire)
 A.box(0,y+1.067,1.142,.683,.499,.134,dark)
 A.pole(-.317,y+1.422,-.667,.827,.048,.045,iron,6)
 for(let s of [-1,1]){
    wheel(g,A,s*.802,y,.979,.729,.203,detail,0xb6aea1)
    wheel(g,A,s*.686,y,-1.325,.414,.114,detail,0xcac9b9)
    A.box(.789*s,y+1.509,1.021,.566,.117,1.573,orange)
    A.box(.588*s,y+.891,1.036,.117,.672,1.491,orange)
    if(!detail)continue
    A.box(.766*s,y+1.497,1.79,.187,.134,.137,red)
    A.box(.576*s,y+.619,.082,.416,.081,.445,iron)
    A.box(.612*s,y+.394,.082,.127,.27,.078,iron)
    A.tube([s*.594,y+1.541,1.153],[s*.594,y+2.333,1.153],.043,iron,4)
    for(let i=0;i<18;i++){
       let a=i*tau/18,k=Math.cos(a),q=Math.sin(a)
       A.tube([s*.596,y+.732+.727*k,.977+.727*q],[s*.991,y+.732+.707*k-.15*q,.977+.707*q+.15*k],.053,dark,4)
    }
 }
 let B=A.compose(0,-1.848,PI)
 B.box(0,y+.613,.046,1.468,.17,.24,iron)
 B.panel(0,y+.85,.01,.891,.459,dark)
 if(detail){
    for(let i=0;i<13;i++)B.panel((i-6)*.064,y+.866,.027,.02,.409,zinc)
    for(let s of [-1,1]){
       B.disk(.463*s,y+1.335,.043,.107,iron,9)
       B.disk(.463*s,y+1.335,.063,.078,white,8)
    }
    A.box(0,y+2.317,1.15,1.258,.075,.078,iron)
    A.pole(.547,y+2.392,1.159,.145,.081,.071,yellow,7)
    A.tube([0,y+1.106,.094],[0,y+1.544,.289],.039,tire,7)
    for(let j=0;j<11;j++){
       const p=t=>[.232*Math.sin(t),y+1.59+.184*Math.cos(t),.289-.14*Math.cos(t)]
       A.tube(p(j*tau/11),p((j+1)*tau/11),.014,tire,4)
    }
 }
}
function fabricShed(g,d,F,detail){
 const A=F.compose(-1.809,-34.018,R+.021)
 let w=5.246,t=4.031
 if(!g){
    overhead(d,A,-w,-t,w,t,70,2.119,4.114)
    for(let s of [-1,1])obstruction(d,A,s*w,-t,s*w,t,.117,2.315,'wiata')
    return obstruction(d,A,-w,-t,w,-t,.111,3.718,'wiata')
 }
 let y=ground(d,A,0,0,g.base)
 for(let s of [-1,1]){
    A.box(s*w,y-.351,0,.042,2.648,2*t,paper)
    A.box(s*w,y+.05,0,.081,.496,2*t,steel)
 }
 let arc=(v,a)=>[w*Math.cos(a),y+2.268+1.827*Math.sin(a),v]
 for(let j=0;j<12;j++){
    let a=PI*j/12,b=a+PI/12
    g.quad(A.P(...arc(-t,a)),A.P(...arc(t,a)),A.P(...arc(t,b)),A.P(...arc(-t,b)),19,j%3?paper:white)
    g.tri(A.P(0,y+2.255,-t),A.P(...arc(-t,a)),A.P(...arc(-t,b)),19,white)
    if(detail)for(let v of [-t,0,t])A.tube(arc(v,a),arc(v,b),.048,zinc,5)
 }
 A.panel(0,y-.205,-t,2*w,2.51,paper)
 for(let s of [-1,1])A.box(4.611*s,y-.297,t,1.283,2.883,.102,white)
}
function boxes(g,d,F,detail){
 for(let [u,v,w,t,m] of [[-25.054,-151.779,2.541,6.017,0x356696],[-21.752,-151.824,2.483,6.181,blue],[-14.682,-163.286,5.147,6.765,0xb9c2c2]]){
    let A=F.compose(u,v,-.033)
    if(!g){
       let r=w*.46
       obstruction(d,A,0,-t/2+r,0,t/2-r,r,2.443,'kontener')
       continue
    }
    let y=ground(d,A,0,0,g.base)
    mass(g,A,0,y-.148,0,w,2.602,t,m,-32,m,3.414)
    if(!detail)continue
    for(let s of [-1,1]){
       A.box(s*(w/2-.046),y-.158,0,.102,2.64,.177,steel)
       A.box(s*(w/2-.046),y+2.375,0,.104,.116,t,zinc)
       A.panel(w*.242*s,y+.066,t*.5+.021,w*.437,2.171,m)
       A.box(w*.242*s,y+.146,t*.5+.045,.045,2.123,.042,steel)
       A.box(w*.242*s,y+.973,t*.5+.116,.311,.054,.083,zinc)
    }
    for(let j=1;j<=7;j++)A.box(0,y+2.453,t*(j/8-.5),w,.034,.056,zinc)
 }
}
function siteProps(g,d,F,id,detail,shade){
 if(id===9061){
    boxes(g,d,F,detail)
    for(let i=0;i<trailers.length;i++)trailer(g,d,F,i,trailers[i],detail)
 }else if(id===9063){
    windsock(g,d,F,detail)
    fieldTractor(g,d,F,detail)
    fabricShed(g,d,F,detail)
    parking(g,d,F,service,detail)
 }else if(id!==9062)return
 aircraft(g,d,F,id,detail,shade)
}
export function attachAero(d){
 let F=origin(null)
 attachClub(d,F)
 attachHangars(d)
 surfaces(d,F)
 for(let id of [9061,9062,9063])siteProps(null,d,F,id)
}
export function aero(g,d,b,detail,f,shade){
 let F=origin(g)
 if(b.index===9060)club(g,d,F,b,detail)
 else if(b.index===9062)workshop(g,d,F,b,detail)
 else if(b.index===38120)gazebo(g,d,F,b,detail)
 else hangar(g,d,b,detail)
 siteProps(g,d,F,b.index,detail,shade)
}
