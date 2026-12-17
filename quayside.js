import {frame} from "./masonry.js"
import {lerp,clamp,TAU,rng} from "./util.js"
// Grodzka 17. The axes of the two barrel-vaulted halls align with the
// surveyed eaves, not the river path. Dimensions are local metres.
const iron=0x46525b,edge=0x85909a,dark=0x232e37,frameColor=0x637780,trim=0xe1e1dc
const glass=0x6a8a99,brick=0xd8794c,shade=0x774632,stone=0x817d76
const width=7.535,deep=12.098,spring=15.743
const height=x=>spring+Math.sqrt(Math.max(0,width**2-x*x))
function officeInteriors(F,detail){
 const {box,pole}=F
 let rand=rng(6135)
 // Central concrete cores, stairs and service void. Leave the corner
 // offices open all the way around so one façade can be seen through another.
 box(1.47,-.28,.081,5.1,19.36,9.82,0x69757c,-37)
 for(let j=0;j<6;j++){
   let floor=.27+j*3.821
   let W=j===5?12.96:14.69
   box(0,floor-.197,0,W,.32,23.71,0x646665,53)
   box(0,floor+.116,0,W,.055,23.71,0x62544b,19)
   for(let z of [-8.373,-3.15,3.15,8.373])for(let s of [-1,1]){
     let x=5.647*s
     if(j===5)x=3.48*s
     const H=j===5?height(x)-floor-.161:3.74
     pole(x,floor,z,H,.196,.196,0xa9a799,8)
   }
   if(j===5){
    for(let i=0;i<5;i++){
      let v=i*3.844-7.668
      box(0,floor+.12,v,4.14,.624,.35,0x373f44)
      for(let side of [-1,1])box(side*2.114,floor+2.736,v,.108,.073,2.77,0xffe6bc,-19)
    }
    continue
   }
   for(let k=0;k<6;k++){
     let z=3.714*(k-2.5)
     box(rand()-.5,floor+.16,z,8.45,3.399,.095,rand()>.5?0x324049:0x544d42)
     const lit=(k+j*3)%5===0||k===1||j===2
     box(-4.5,floor+3.45,z+.68,2.94,.062,.243,lit?0xffebcc:0x858573,lit?-19:19)
     if(!detail)continue
     const x=-5.469+rand()*.45
     box(x,floor+.83,z,1.14,.09,2.67,0x9d8b72)
     for(let q of [-1,1]){
       box(x,floor+.17,z+q*1.193,1.035,.688,.061,0x535e5b)
       box(x+.81,floor+.41,z+q*.618,.197,.967,.587,0x1e272d)
       box(x-.056,floor+1.013,z+q*.652,.05,.444,.723,0x1c2429)
       box(x-.076,floor+.909,z+q*.652,.07,.224,.103,0x262727)
     }
     if(rand()>.477){
       let y=floor+1.862+rand()
       box(-7.02,y,z,.041,floor+3.568-y,3.62,0x9c9b8e)
     }
   }
   for(let end of [-1,1]){
     const z=end*10.789
     for(let i=-1;i<=1;i++){
       let x=i*3.442
       box(x,floor+3.467,z,1.643,.093,.228,(i+j)%3===0?0xffedc4:0x9d9c86,(i+j)%3===0?-19:19)
       if(!detail)continue
       box(x,floor+.865,z,2.769,.079,.76,0x7d695b)
       box(x+.495,floor+.691,z-end*.418,.526,.813,.097,0x353934)
       box(x-.08,floor+1.011,z,.614,.427,.057,0x172125)
       box(x+.084,floor+.901,z,.096,.137,.061,0x22262b)
       if(i!==-1)box(x+1.566,floor+.152,z-end*2.162,.109,3.488,6.11,0x898a81)
     }
   }
 }
}
function ring(F,z,r,color,diam,detail){
 let n=detail?38:20
 const pt=t=>[r*Math.cos(t),spring+r*Math.sin(t),z]
 for(let j=1;j<=n;j++)F.tube(pt(Math.PI*(j-1)/n),pt(Math.PI*j/n),diam,color,detail?7:4)
}
function frameEnd(F,detail){
 const {box}=F
 for(let s of [-1,1]){
   box(s*(width-.16),-.47,deep+.015,.497,spring+.47,.429,edge)
   box(s*(width-.356),-.58,deep+.116,.047,spring+.58,.303,dark)
   if(detail)box(s*(width-.102),-.588,deep+.233,.064,spring+.597,.107,trim)
 }
 ring(F,deep+.03,width-.14,edge,.265,detail)
 ring(F,deep+.133,width-.358,dark,.048,detail)
 if(detail)ring(F,deep+.268,width-.089,trim,.036,detail)
 box(0,-1.23,deep-.102,width*2+.154,1.595,.54,stone,53)
}
function vault(g,transparent,F,pane,detail){
 const n=detail?26:14,m=detail?12:6
 // Every curved panel has its own normals, UVs and steel edge.
 function pt(a,z,r=width){return F.P(Math.cos(a)*r,spring+Math.sin(a)*r,z)}
 for(let i=0;i<n;i++){
   let a=Math.PI*i/n,b=Math.PI*(i+1)/n
   if(transparent){
     for(let j=0;j<m;j++){
       let z=(2*j/m-1)*deep,Z=(2*(j+1)/m-1)*deep
       pane.quad(pt(a,z),pt(b,z),pt(b,Z),pt(a,Z),19,0x729198)
     }
   }else g.quad(pt(a,-deep),pt(b,-deep),pt(b,deep),pt(a,deep),-21,0x67848a)
   if(detail||i%2===0)g.bar(pt(a,-deep,width+.028),pt(a,deep,width+.028),.036,frameColor,4)
   for(let j=0;j<=m;j++){
    let z=(2*j/m-1)*deep
    g.bar(pt(a,z,width+.015),pt(b,z,width+.015),j%2?.049:.096,iron,4)
    if(detail&&!(j%2))g.bar(pt(a,z,width-.306),pt(b,z,width-.306),.088,edge,4)
   }
 }
}
function glassFront(g,F,pane,detail,water){
 let n=detail?10:8,step=width*2/n
 const G=detail&&pane?pane:g,material=G===g?-21:19
 for(let i=0;i<n;i++){
   let x=step*i-width,u=x+step
   for(let j=0;j<19;j++){
     let y=.239+j*1.274,h=y+1.274
     const A=Math.min(h,height(x)),B=Math.min(h,height(u))
     if(A<=y&&B<=y)continue
     let ribbon=j<13&&j%3===0
     let mat=ribbon?g:G
     let tone=ribbon?0x55656a:j%3===2?0x65818a:glass
     mat.quad(F.P(x,y,deep),F.P(u,y,deep),F.P(u,Math.max(y,B),deep),F.P(x,Math.max(y,A),deep),ribbon?-21:material,tone)
   }
   F.box(x,.196,deep+.033,.069,height(x)-.27,.13,iron)
 }
 for(let y=.239;y<spring+width-.28;y+=1.274){
   let half=y>spring?Math.sqrt(width**2-(y-spring)**2):width
   F.box(0,y-.031,deep+.044,half*2,.062,.129,frameColor)
 }
 frameEnd(F,detail)
 if(water){
   // Relief medallion. The circular wave motif is cut from metal and
   // sits off the wall on two rails.
   let y=15.866
   F.box(0,y-.088,deep+.19,3.968,.176,.349,iron)
   F.disk(0,y,deep+.44,1.879,dark,detail?38:22)
   F.disk(0,y,deep+.462,1.773,0x496885,32,-19)
   for(let j=-1;j<2;j++){
    let last,half=j===0?1.56:1.272
    for(let k=0;k<=20;k++){
     let x=(k/10-1)*half
     let p=[x,y+.601*j+.254*Math.sin(x*2.893+.04),deep+.512]
     if(last)F.tube(last,p,.09,0xefecde,6)
     last=p
    }
   }
 }else{
   // Canopy and glazed visitor doors on the Grodzka side.
   F.box(0,3.472,deep+.816,6.39,.152,2.07,iron)
   F.box(0,3.622,deep+.844,6.4,.048,2.067,edge)
   for(let s of [-1,1]){
     F.tube([s*2.725,3.547,deep+1.782],[s*2.725,5.285,deep+.096],.039,iron)
     F.box(s*1.397,.294,deep+.12,.083,3.2,.144,trim)
     F.panel(s*.697,.34,deep+.153,1.366,2.847,0x334950,-22)
     F.box(s*.085,1.23,deep+.231,.05,1.096,.092,trim)
   }
 }
}
function glassSide(g,F,pane,detail){
 let n=detail?12:8
 let G=detail&&pane?pane:g,k=G===g?-21:19
 for(let i=0;i<n;i++){
  const u=(2*i/n-1)*deep,v=(2*(i+1)/n-1)*deep
  for(let j=0;j<13;j++){
    let y=.252+j*1.291,h=Math.min(y+1.291,spring)
    if(y>=h)break
    let ridge=j%3===0
    ;(ridge?g:G).quad(F.P(u,y,width),F.P(v,y,width),F.P(v,h,width),F.P(u,h,width),ridge?-21:k,ridge?0x566774:0x648283)
  }
  F.box(u,.18,width+.022,i%2?.066:.106,spring-.17,.13,iron)
  if(detail&&i%2===0)F.box(u,.18,width-.221,.134,spring-.17,.285,frameColor)
 }
 for(let j=0;j<=12;j++)F.box(0,.224+j*1.291,width+.038,2*deep,.053,.141,iron)
 F.box(0,-1.44,width-.17,deep*2,1.824,.458,stone,53)
}
// Terracotta voussoirs follow arc length along the sides. Even the upper
// ribbon windows turn with the wall, their reveals following the curvature.
function earthVault(g,Q,detail,end){
 const w=end?width:deep,reach=end?4.42:7.665
 const n=end?7:13,top=end?spring+width:spring+Math.PI*.5*width
 const {P}=Q
 const side=(y,h)=>(y-spring)/width
 function point(x,y,h=0){
   if(end)return P(x,y,deep+h)
   if(y<=spring)return P(x,y,width+h)
   return P(x,spring+(width+h)*Math.sin(side(y)),(width+h)*Math.cos(side(y)))
 }
 function span(y){
   if(!end||y<=spring)return w
   return Math.sqrt(Math.max(0,width**2-(y-spring)**2))
 }
 const border=(a,b,h=.015,r=.046,col=edge)=>g.bar(point(...a,h),point(...b,h),r,col,detail?5:3)
 function tiles(y,Y,hole){
   let count=Math.max(1,Math.ceil((Y-y)/(detail?.514:1.04)))
   for(let j=0;j<count;j++){
    const t=lerp(y,Y,j/count),T=lerp(y,Y,(j+1)/count)
    const a=span(t),b=span(T)
    function add(x,X,u,U){
     let col=(j+(Math.floor(t)*17))%4===0?0xe0c2a3:0xe8c4a4
     g.quad(point(x,t),point(X,t),point(U,T),point(u,T),-31,col,(X-x)/5.68,(T-t)/5.68,t/5.68,x/5.68)
     if(detail&&T<top-.05&&U-u>.04)border([u,T],[U,T],.002,.013,shade)
    }
    if(hole){
     add(-a,-reach,-b,-reach)
     add(reach,a,reach,b)
    }else add(-a,a,-b,b)
   }
 }
 function apertures(y,Y){
   const parts=end?1:Math.max(1,Math.ceil((Y-y)/.47))
   const r=reach
   for(let i=0;i<parts;i++){
     let a=lerp(y,Y,i/parts),b=lerp(y,Y,(i+1)/parts)
     g.quad(point(-r,a,-.164),point(r,a,-.164),point(r,b,-.164),point(-r,b,-.164),-22,glass)
     for(let s of [-1,1]){
       let x=s*r
       g.quad(point(x,a),point(x,b),point(x,b,-.168),point(x,a,-.168),19,shade)
       border([x,a],[x,b])
     }
     if(detail)for(let k=1;k<n;k++){
       let x=(k*2/n-1)*r
       border([x,a],[x,b],-.101,.044,frameColor)
     }
   }
   for(let t of [y,Y]){
     g.quad(point(-r,t),point(r,t),point(r,t,-.17),point(-r,t,-.17),19,frameColor)
     border([-r,t],[r,t],.035,.056)
   }
   if(detail)border([-r,y+.2],[r,y+.2],-.09,.019,iron)
 }
 let y=.313
 for(let j=0;j<5;j++){
   let base=2.558+j*3.86
   if(!end&&j===4)base+=.45
   let H=base+2.214
   if(end&&j===4)H-=.037
   tiles(y,base,false)
   tiles(base,H,true)
   apertures(base,base+.863)
   tiles(base+.863,base+1.339,false)
   apertures(base+1.339,H)
   y=H
 }
 tiles(y,top,false)
 if(end){
    frameEnd(Q,detail)
    if(detail)for(let s of [-1,1]){
      const x=s*5.614
      Q.box(x,.237,deep+.058,.065,19.933,.116,shade)
      Q.box(x,.255,deep+.099,.049,19.89,.084,brick)
      for(let j=0;j<8;j++)Q.box(x,.76+2.563*j,deep+.17,.221,.067,.201,edge)
    }
 }else{
    Q.box(0,-1.23,width-.074,deep*2,1.594,.36,stone,53)
    if(detail)for(let t of [-11.11,-9.08,-7.77,7.77,9.08,11.11]){
      for(let j=0;j<19;j++){
        let a=lerp(spring,top,j/19),b=lerp(spring,top,(j+1)/19)
        border([t,a],[t,b],0,.024,shade)
      }
      border([t,.38],[t,spring],.021,.027,shade)
    }
 }
}
export function newGranaries(g,d,detail){
 g.base=34.16
 const Q=frame(g,238.05,285.2,.383),A=Q.compose(-9.44,0),B=Q.compose(9.44,0)
 const transparent=!!(detail&&g.panes)
 if(transparent){
   g.panes.base=g.base
   g.panes.drape=null
   officeInteriors(A,true)
 }
 vault(g,transparent,A,g.panes,detail)
 for(let s of [-1,1]){
   const theta=s===-1?Math.PI:0
   glassFront(g,A.compose(0,0,theta),g.panes,detail,s===-1)
   glassSide(g,A.compose(0,0,-s*Math.PI/2),g.panes,detail)
   earthVault(g,B.compose(0,0,theta),detail,true)
   earthVault(g,B.compose(0,0,-s*Math.PI/2),detail,false)
   let E=Q.compose(0,s*9.408,theta)
   E.box(0,-.96,-.24,4.114,19.47,.424,dark)
   for(let j=0;j<14;j++){
      E.panel(0,.207+1.292*j,0,3.98,1.281,0x405e65,-22)
      E.box(0,.207+1.292*j,.041,4.081,.067,.16,iron)
   }
   for(let x of [-1.62,0,1.62])E.box(x,.168,.072,.062,18.384,.111,edge)
 }
 Q.box(0,18.15,0,5.094,.313,19.24,edge,-32)
 Q.box(0,18.45,0,4.707,.082,19.098,dark)
 for(let s of [-1,1])for(let u of [-6.65,-4.75,-1.7,1.7,4.75,6.65]){
   const [x,y,z]=B.P(u,16.2,s*12.23)
   ;(g.bulbs??=[]).push({x,z,y:y+g.base,old:true,radius:5.226,strength:1.04})
   if(detail)B.box(u,.37,s*12.23,.419,.106,.183,0xffdc94,-23)
 }
 // Service entrance and shallow, full-width steps.
 for(let j=0;j<4;j++)Q.box(-9.44,.184-.118*j,deep+.241+.343*j,6.455+.154*j,.16,.347,0xc0b7ae,53)
}
