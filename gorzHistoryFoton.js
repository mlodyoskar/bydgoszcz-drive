// Szwederowo opposite the Górzyskowo boundary, Piękna 13.
// The 67.7 m main elevation has a half bay at each end. The steel and
// replacement frames have four lights per sash and three stacked rows.
// All glass, spalled render, shutters, screens and signs use local geometry.
import {frame,along} from './masonry.js'
import {bush} from './wood.js'
import {hash} from './util.js'
import {face} from './shell.js'
import {markPart} from './fittings.js'
import {openwork,each} from './gdanska-stone.js'
import {mast,vent} from './hospitals-fabric.js'
import {ground,line,underside,mass,paving} from './gorzHistoryLot.js'
import {overhead,parking,surfacePatch} from './gorzHistoryMzkYard.js'
import {pipe} from './gorzHistoryOutdoors.js'
const F0=g=>frame(g,-1295,811,1.1079)
const base=70.24,H=23.157,parapet=23.681,step=2.752
const rack=[[-33.088,-5.071,28.016],[24.042,.002,26.988],[31.87,3.54,28.318]]
const shafts=[[-16.582,-1.057,-11.519,5.038,25.191],[14.524,-5.539,16.182,-1.089,25.336]]
const hydrant=[-13.943,13.858],cars=[[27.533,19.941,.074,2]]
const ivory=0xded7bb,ash=0xb3ada0,cream=0xe0dcba,sand=0xcfc59f,edge=0x938271,stone=0xc3bba3,
      tin=0x989d9a,old=0x7b7264,iron=0x564f46,lead=0x4c5253,rust=0x814c37,milk=0xe2e1d8,
      ink=0x252932,red=0xad302c
const glass=[0x495260,0x41494e,0x536273,0x485463,0x465465,0x515e6b,0x4c5860]
const c=i=>(i-10.5)*step+1.188
const main=F=>F.compose(-.353,6.194,.00387)
const entrances=[[c(5)+.362,3.717,1.395],[c(9)+.249,3.166,1.183]]
export function attachFoton(d){
 const b=d.buildings[6235],F=F0(null),A=main(F)
 b.origin=base;b[1]=H*10
 overhead(d,F,-34.11,5.795,33.439,6.113,base,H-.02,parapet)
 for(let [x,z,X,Z,h] of shafts)overhead(d,F,x,z,X,Z,base,H-.04,h)
 for(let [u,v,h] of rack){
    let [x,,z]=F.P(u,0,v)
    d.obstacle({x,z,r:.434,y:base+H,height:h-H,kind:'maszt'})
 }
 for(let [x,w,t] of entrances){
    line(d,A,x-w*.5+.287,.573,x+w*.5-.287,.573,.403,'schody')
    overhead(d,A,x-w*.51,0,x+w*.51,t,base,3.059,3.619)
 }
 line(d,F,-28.544,7.084,-19.428,7.084,.436,'paczkomat')
 line(d,F,...hydrant,...hydrant,.119,'hydrant')
 parking(null,d,F,cars)
 surfacePatch(d,F,[-34.252,6.041,33.418,6.184,36.768,4.527,37.223,21.79,31.972,21.79,28.788,24.51,20.281,24.476,19.05,22.621,-8.053,22.629,-8.658,26.84,-13.513,26.621,-13.049,14.133,-15.217,10.981,-34.311,10.463],'#00ff00')
}
// Thin flakes expose two colours of the backing coat. A few rust runs
// start directly under the bay joints and the original sheet-steel sills.
function erosion(g,F,left,right,y,h,n,seed){
 let s=hash(seed,Math.floor(y*71))
 const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<n;i++){
   let x=left+.45+(right-left-.9)*rand(),v=y+h*rand()*.834+.036
   let dx=.032+Math.pow(rand(),3)*.421,dy=.034+rand()*Math.min(.198,h*.123)
   const z=.008+.006*rand(),p=(a,b)=>F.P(x+a*dx,v+b*dy,z)
   const a=p(-1,-.364),b=p(.326,-.918),d=p(.845,-.682),e=p(.991,.624),q=p(-.141,.522)
   const m=rand()<.59?0xb7aa8c:rand()<.6?0xb9ac91:0xa4977f
   g.quad(a,b,d,q,19,m)
   g.tri(d,e,q,19,m)
   if(i%3===0)g.tri(p(-1.14,1.169),p(-1.087,.059),p(-.36,.584),19,stone)
 }
}
function streak(g,F,x,y,h,s,m){
 g.quad(F.P(x-s,y,.009),F.P(x+s,y,.009),F.P(x+s*.254,y-h*.547,.009),F.P(x-s*.469,y-h,.009),19,m)
}
function lights(g,F,x,y,w,h,idx,k,front,detail){
 let m=hash(idx+11,k+59),frm=front&&k===1&&idx===4?iron:m%5===1?old:m%6===0?0xcfc9b7:milk
 const shade=glass[m%7]
 let z=detail?-.169:.019
 if(!detail){
    F.panel(x,y,z,w,h,shade,-22)
    if(front){
      F.panel(x,y,.031,.083,h,ash)
      F.panel(x,y+.643*h,.034,w,.062,ash)
    }
    return
 }
 F.panel(x,y,z,w,h,frm)
 F.panel(x,y+.083,z+.008,w-.139,h-.168,shade,m%6===1&&k<4?-21:-22,4,1)
 // Repairs aren't uniform. Replaced panes, amber opaque panels and
 // rusted rails only affect their own part of the window, not the wall.
 const dx=w*.25,dy=h/3
 for(let r=0;r<3;r++)for(let j=0;j<4;j++){
    const replaced=front&&k===3&&((idx===1&&j<=1)||((idx===2||idx===4)&&j>=2))
    const panel=front&&((k===1&&idx===4&&r<2)||(k===1&&idx===5&&r===0))
    let seed=hash(idx*57+17*r+j,k+34)
    if(!(replaced||panel||seed%8===1))continue
    let tint=replaced?0xe2d995:panel?0xa9b8b2:seed%13<3?0x302f2b:seed%7<3?0x637581:0x394049
    F.panel(x+(j-1.5)*dx,y+r*dy+.04,z+.019,dx-.072,dy-.077,tint,panel||replaced?19:-22)
 }
 for(let j=1;j<4;j++)F.panel(x+(j-2)*dx,y+.048,z+.031,j===2?.091:.065,h-.092,frm)
 for(let j=1;j<3;j++)F.panel(x,y+dy*j-.04,z+.043,w,.079,frm)
 if(front&&k===0){
    for(let i=1;i<12;i++)F.panel(x+(i-6)*w/12,y+.01,-.048,.019,h-.019,iron)
    for(let j of [.142,.532,.849])F.panel(x,y+h*j,-.035,w,.025,iron)
 }
 if(m%11<=1&&k>=2){
    let a=x-dx*.971,b=a+dx*.94
    g.quad(F.P(a,y+dy*2,-.114),F.P(b,y+dy*2,-.114),F.P(b,y+h-.035,.013),F.P(a,y+h-.035,.013),-22,0x232e36)
    F.tube([a,y+h,.015],[b,y+h,.015],.027,frm,4)
 }
}
function longWall(g,d,F,w,front,detail){
 const P=F.P,end=w*.5,shift=front?0:-1.188
 let prior=-.546
 const stripe=(a,b,y,t,m)=>{
    if(b>a+.002&&t>y+.001)F.panel((a+b)*.5,y,0,b-a,t-y,m,-37,(b-a)/3.939,(t-y)/3.939)
 }
 for(let k=0;k<6;k++){
   let y=k===0?1.341:4.743+(k-1)*3.536,h=k===0?1.881:2.141,t=y+h
   let left=-end
   const skin=k===0?0xddd4b0:k===1?ivory:k===5?0xd4caad:cream
   stripe(-end,end,prior,y,skin)
   if(front&&detail&&k>0)erosion(g,F,-end,end,prior,y-prior,151,k*3+71)
   for(let j=0;j<12;j++){
     let i=Math.max(0,2*j-1),n=j===0||j===11?1:2
     let span=step*n-.314,x=c(i)+shift+(n-1)*step*.5,a=x-span*.5,b=x+span*.5
     if(front&&k===0&&(i===5||i===9)){
       let ix=i===5?0:1,ctr=entrances[ix][0]
       stripe(left,a,y,t,0x9a8d7f)
       stripe(a,b,y,t,i===5?0xdad7ca:ivory)
       doorway(g,d,F,ctr,ix,detail)
       left=b
       continue
     }
     if(front&&k===0&&i===7){
       stripe(left,a,y,t,0x97806b)
       stripe(a,b,y,t,0xbfb8ab)
       F.panel(a+.481,y,.024,.955,h,lead,-22)
       F.panel(a+.496,y+h*.54,.044,.985,.068,ash)
       F.panel(a+.463,y,.052,.059,h,ash)
       F.box(x,y-.125,.078,span,.132,.179,0x925c45)
       left=b
       continue
     }
     stripe(left,a,y,t,j===0?skin:k===0?0xa69783:k===1?0xad9b86:0xbaac90)
     if(detail){
       for(let u of [a,b])g.quad(P(u,y,0),P(u,t,0),P(u,t,-.177),P(u,y,-.177),19,edge)
       for(let v of [y,t])g.quad(P(a,v,0),P(b,v,0),P(b,v,-.177),P(a,v,-.177),19,v===y?ash:old)
       if(n>1)F.box(x,y,-.112,.093,h,.167,hash(i,k)%5===0?rust:tin)
       F.box(x,y-.061,-.026,span+.106,.064,.209,k===5?old:rust)
       if(front){
         streak(g,F,a-.047,y-.073,.211+(hash(i,j*k)%421)*.001,.051,0xae9572)
         if(j>0)F.panel(a-.168,y-1.349,.01,.024,3.545,0xad9e84)
       }
     }
     for(let q=0;q<n;q++)lights(g,F,a+span*(q+.5)/n,y,span/n,h,i+q,k,front,detail)
     if(!detail)stripe(a,b,y,t,skin)
     left=b
   }
   stripe(left,end,y,t,skin)
   prior=t
 }
 let cap=front?parapet:H+.12
 stripe(-end,end,prior,cap,0xcfc39f)
 if(detail){
    erosion(g,F,-end,end,prior,cap-prior,64,114)
    for(let i=0;i<=7;i++){
       let x=(i-3.5)*8.321
       F.panel(x,cap-.82,.023,.109,.154,lead)
       streak(g,F,x,cap,.877,.122,0xbfb193)
    }
 }
 F.panel(0,-.477,.016,w,1.085,0x88816f,-37,w/2.57,.412)
 F.box(0,H-.038,-.18,w,cap-H+.023,.358,stone)
 F.box(0,cap-.071,-.176,w+.046,.086,.525,lead)
 if(front)signs(g,d,F,detail)
 else if(detail)for(let x of [-29.036,-18.663,9.289,25.37])pipe(F,x,H,.276)
}
function doorway(g,d,F,x,i,detail){
 const [,w,t]=entrances[i],color=i?0x743c2e:0xd9d4c8,frame=i?0x4d3023:milk
 const h=i?.418:.514
 // Entry and canopy supports occupy the same collidable stepped base.
 F.box(x,-.354,.347,w-.078,h+.354,.713,ash)
 F.box(x,h-.087,.404,w,.089,.849,stone)
 F.box(x,-.315,.916,w,h+.168,.278,stone)
 F.box(x,3.124,t*.5,w+.08,.338,t,color)
 underside(g,F,x,3.118,t*.5,w+.078,t,lead)
 F.box(x,3.444,t*.5,w+.103,.077,t+.058,tin)
 F.box(x,h,.089,1.768,2.489,.154,frame)
 F.panel(x,h+.114,.18,1.527,2.211,i?0x3e3935:0x72787a,-22)
 F.panel(x,h+1.764,.205,1.687,.071,frame)
 F.panel(x,h,.208,.125,2.394,frame)
 if(!i){
    F.box(x+.193,2.73,t-.038,w-.344,.663,.143,ink)
    F.panel(x+.193,2.785,t+.063,w-.423,.549,0xffffff,d.gorzLabels.outlet)
 }
 if(!detail)return
 for(let s of [-1,1]){
    let u=x+s*(w*.5-.158)
    F.box(u,h,.843,.086,3.151-h,.085,rust)
    F.box(x+.132*s,h+.803,.264,.039,.452,.086,tin)
    F.box(x+s*.424,h,.209,.791,.488,.034,frame)
 }
 F.box(x,h+1.11,.202,1.622,.077,.046,frame)
 F.box(x,3.054,.456,.926,.073,.118,0xf5ebd6,-19)
 const [X,,Z]=F.P(x,1,.997)
 ;(g.bulbs??=[]).push({x:X,z:Z,y:g.base+2.948,radius:5.357,strength:.562})
 F.box(x+1.157,1.371,.077,.142,.369,.109,iron)
 for(let j=0;j<4;j++)F.panel(x+1.157,1.427+.061*j,.147,.078,.024,milk)
 if(i){
   F.box(x-.997,1.014,.078,.131,1.667,.11,rust)
   F.box(x+1.04,1.062,.087,.184,1.739,.115,rust)
   F.box(x+1.742,2.32,.052,.553,.548,.135,0x21487a)
   g.quad(F.P(x+1.484,2.346,.132),F.P(x+2.009,2.346,.132),F.P(x+2.009,2.846,.132),F.P(x+1.484,2.846,.132),d.gorzLabels.p13,0xffffff,.471,1,0,.265)
 }
}
function signs(g,d,F,detail){
 let L=d.gorzLabels
 const panel=(x,y,w,h,t,m,z=.107)=>{
    F.box(x,y,z,w,h,.102,m)
    if(t)F.panel(x,y+.019,z+.063,w-.061,h-.039,0xffffff,t)
 }
 // Surviving ochre FOTON board alongside the later blue letting panel.
 panel(c(3.43),7.105,5.123,1.019,L.translations,0xd7d1c7)
 panel(c(6.337),7.027,10.116,1.151,null,0x36557b)
 panel(c(5.415),7.597,4.756,.545,L.let,0x36557b,.19)
 panel(c(7.229),7.597,5.222,.545,L.office,0x36557b,.19)
 panel(c(6.336),7.043,10.032,.503,L.locations,0x36557b,.19)
 panel(c(9.033),7.046,2.64,1.137,null,0xcbb97f)
 panel(c(9.033),7.495,2.583,.65,L.foton,0xcbb97f,.183)
 panel(c(9.033),7.08,2.583,.382,L.jointStock,0xcbb97f,.183)
 panel(c(10.075),6.999,2.698,1.774,null,0xe2dfd8)
 if(!detail)return
 // Vacated billboard rails, stripped lease signs and old surface conduit.
 for(let x of [c(3.431),c(7.57),c(16.831)]){
   let y=x< -16?3.481:3.547
   for(let h of [y,y+.928])F.box(x,h,.071,4.996,.054,.084,0x8c877a)
   for(let j=0;j<7;j++)F.box(x+.819*(j-3),y,.096,.043,.979,.066,ash)
 }
 for(let x of [c(1.5),c(5.5),c(8.5),c(14.5),c(20.5)])pipe(F,x,x<-15?9.73:x>24?parapet:7.13,.478,.144,old)
 for(let h of [3.616,3.684,3.792]){
   for(let j=0;j<11;j++){
     let a=c(.494+2*j),b=c(2.494+2*j),y=h+Math.sin(j*.77)*.084
     let m=(a+b)*.5,v=y-.056-Math.abs(Math.sin(j*6.266+h*31.49))*.127
     F.tube([a,y,.206],[m,v,.246],.013,iron,4)
     F.tube([m,v,.246],[b,h+Math.sin((j+1)*.77)*.084,.206],.013,iron,4)
     if(h===3.684)F.box(a,y-.214,.142,.092,.402,.163,iron)
   }
 }
 for(let x of [c(12),c(12.38),c(18.14)]){
    F.box(x,8.363,.247,.789,.545,.382,milk)
    F.disk(x-.109,8.642,.46,.213,lead,9)
    for(let i=0;i<5;i++)F.panel(x-.109,8.469+.078*i,.473,.353,.023,tin)
    for(let s of [-1,1])F.box(x+s*.256,8.302,.204,.069,.081,.529,lead)
 }
}
function terminal(g,d,F,detail){
 let x=-23.986,z=7.084,y=.39,t=.837,w=9.988,front=z+t*.5
 F.box(x,-.162,z,w,.662,t,ink)
 F.box(x,y+.081,z,w,1.993,t,0xe6e5e1)
 F.box(x,y+2.071,z,w+.077,.084,t+.115,ink)
 F.box(x-.741,y+2.151,z+.164,1.611,.113,t+.39,ink)
 if(!detail)return
 let a=front+.016
 // Interchangeable locker doors. Alternate modules carry large parcels.
 each(x-w*.5,x+w*.5,21,(u,i,span)=>{
    F.box(u-span*.5,y+.098,a,.018,1.966,.018,0x777977)
    if(i===9){
       F.box(u,y+.098,a,span-.038,1.969,.053,0xbfbeb6)
       F.box(u,y+.982,a+.046,.348,.489,.048,lead)
       F.panel(u,y+1.144,a+.089,.298,.274,0xb6d5f3,-27)
       F.panel(u,y+1.011,a+.091,.201,.057,ink)
       F.panel(u,y+.784,a+.069,.112,.098,tin)
       return
    }
    const rows=i%4<2?[.567,.913,1.15,1.393,1.534,1.676,1.815]:[.532,.884,1.023,1.171,1.314,1.461,1.607,1.751]
    for(let h of rows)F.panel(u,y+h,a+.018,span-.01,.015,0x85847e)
 })
 const label=(u,h,w,H,m)=>F.panel(x+u,y+h,a+.042,w,H,0xffffff,m)
 label(4.024,.523,1.212,.347,d.gorzLabels.postBox)
 label(3.94,1.797,1.916,.22,d.gorzLabels.inpost24)
 for(let i=1;i<8;i++){
   let r=Math.PI*.5+Math.PI*i/8
   F.tube([x+3.377+.096*Math.cos(r),y+.698+.096*Math.sin(r),a+.056],[x+3.377+.313*Math.cos(r),y+.698+.313*Math.sin(r),a+.056],.021,0xe7be3e,4)
 }
 F.box(x-.744,y+2.052,z+.684,1.451,.051,.157,0xffedb9,-19)
}
function grounds(g,d,F,detail){
 terminal(g,d,F,detail)
 parking(g,d,F,cars,detail)
 const [x,z]=hydrant,s=g.count,y=ground(d,F,x,z,g.base)
 F.pole(x,y-.083,z,1.069,.093,.081,red,8)
 F.pole(x,y+.923,z,.101,.174,.144,red,9)
 F.pole(x,y+1.015,z,.082,.057,.048,lead,6)
 F.tube([x-.212,y+.729,z],[x+.212,y+.729,z],.081,red,7)
 for(let a of [-1,1])F.tube([x+a*.196,y+.729,z],[x+a*.231,y+.729,z],.104,old,7)
 markPart(g,s,F,x,z,'hydrant',null,y+g.base)
}
function terrace(g,F,detail){
 for(let [x,z,X,Z,h] of shafts){
    let u=(x+X)*.5,v=(z+Z)*.5,w=X-x,t=Z-z
    mass(g,F,u,H-.033,v,w,h-H+.03,t,0xbfb9a9,-37,0x858582)
    F.box(u,h-.082,v,w+.135,.114,t+.142,0x8b8b83)
    if(!detail)continue
    for(let s of [-1,1]){
       let A=F.compose(u,v,s===1?0:Math.PI)
       A.box(0,H+.051,t*.5,.826,h-H-.284,.119,lead)
       for(let j=0;j<5;j++)A.panel(0,H+.784+j*.142,t*.5+.076,.683,.048,tin)
    }
 }
 for(let [x,z,t] of rack){
    F.box(x,H-.113,z,1.024,.569,1.032,old)
    mast(g,F,x,H+.43,z,t-H-.43,detail)
    if(!detail)continue
    for(let i=0;i<3;i++){
       let A=F.compose(x,z,i*Math.PI*2/3)
       A.tube([.281,H+.438,0],[.197,t-.903,0],.029,tin,5)
       A.tube([.284,H+.451,0],[-.103,t-.653,-.178],.022,lead,4)
    }
 }
 if(!detail)return
 for(let i=0;i<22;i++)F.box((i-10.5)*2.931,H+.018,-.015,.027,.014,11.798,0x767878)
 F.box(-.489,H+.024,-.201,65.819,.041,.086,tin)
 for(let [x,z] of [[-19.37,2.164],[-8.212,1.821],[-7.66,3.848],[-5.673,2.337],[13.736,-4.398],[24.308,2.122],[31.238,5.118]])vent(F,x,H,z,.224)
 for(let [x,z] of [[-30.113,-3.221],[23.861,-1.511],[30.871,4.188]]){
    F.box(x,H-.01,z,1.629,1.129,.794,tin)
    F.box(x,H+.981,z,1.751,.143,.866,milk)
    for(let i=0;i<4;i++)F.panel(x,H+.344+.118*i,z+.413,1.373,.069,lead)
 }
}
export function foton(g,d,b,detail,f){
 const F=F0(g),p=b[3],top=[]
 for(let i=0;i<8;i+=2){
    let x=p[i],z=p[i+1],X=p[(i+2)%8],Z=p[(i+3)%8],w=Math.hypot(X-x,Z-z),A=along(g,x,z,X,Z)
    top.push([x,H,z])
    if(i===0||i===4)longWall(g,d,A,w,i===0,detail)
    else{
       let W=openwork(g,A,detail)
       if(i===2){
          W.recess(2.024,.279,1.061,2.11,{columns:1,depth:.097,edge:.037,frame:iron,rim:tin})
          for(let k=0;k<5;k++)W.recess(2.024,4.417+3.594*k,1.198,2.291,{columns:2,trans:.41,depth:.174,edge:.028,frame:ash,rim:old})
       }
       W.wall(-w*.5,w*.5,-.511,H+.191,ivory,-37)
       if(detail){
          let l=i===2?-w*.5:w*.5
          for(let k=0;k<6;k++){
            erosion(g,A,-w*.5,w*.5,.412+3.638*k,3.018,16,k)
            A.panel(0,3.782+k*3.546,.014,w,.042,0xbbb399)
          }
          pipe(A,l*.873,H,.492,.144,old)
       }
       A.panel(0,-.496,.01,w,1.071,0x8a877c)
       A.box(0,H-.03,-.198,w,.32,.399,stone)
       A.box(0,H+.244,-.187,w+.078,.087,.502,tin)
    }
 }
 face(g,[top],53,0x797b7d,4.187)
 terrace(g,F,detail)
 grounds(g,d,F,detail)
 if(detail&&f){
    paving(g,d,F,-32.062,11.548,-16.383,11.426,1.411,49,0x92815f,.111)
    paving(g,d,F,29.011,23.425,29.354,19.614,1.496,49,0x918360,.127)
    for(let i=0;i<8;i++){
       let [x,,z]=F.P(-31.224+2.029*i,0,11.538+.142*Math.sin(i))
       bush(f,x,d.ground(x,z)+.022,z,1.485,.938+.195*Math.sin(i*8),4,0x829267,i)
    }
    for(let i=0;i<5;i++){
       let [x,,z]=F.P(29.081+.064*i,0,22.991-.707*i)
       bush(f,x,d.ground(x,z),z,1.892,.983+.111*Math.cos(4*i),4,0x718553,i+8)
    }
 }
}
