// SP 30, im. Szarych Szeregów, Tadeusza Czackiego 8. Four different
// blocks, both covered entrance walks and the adjoining preschool wing.
import {frame} from './masonry.js'
import {each} from './gdanska-stone.js'
import {elevation,coping} from './hospitals-fabric.js'
import {mass,underside,open,line,paving,steps,flagStaff} from './gorzHistoryLot.js'
import {schoolFence,crest,door,flowerbed} from './gorzHistorySchools.js'
import {pipe,schoolLamp,lowBench,bars} from './gorzHistoryOutdoors.js'
import {pitch,attachPitch} from './gorzHistorySport.js'
import {overhead} from './gorzHistoryMzkYard.js'
import {bush} from './wood.js'
const school=g=>frame(g,-760,1593,.008),R=Math.PI*.5,H=12.838
const mint=0x8dbeb2,aqua=0x66aba6,cream=0xe6d9bb,corn=0xe3c371,leaf=0x82b06f,tan=0xdbc276,
 steel=0x999c9e,slate=0x585860,iron=0x463d3a,white=0xeaeae5,red=0x773734,base=0x739b9d
const court=F=>F.compose(-74.968,33.829,-.005276)
const courtB=F=>F.compose(26.446,-50.151,.5*Math.PI-.0046)
const pillars=[-31.49,-25.818,-21.398,-16.584],gates=[[-55.817,69.062,-33.114,71.092],[-27.073,71.581,-11.694,72.863]]
function furniture(g,d,F){
 for(let z of [-17.721,-8.411,1.623])lowBench(g,d,F.compose(-30.771,z,R),0,0,0x704d37,2.788)
 for(let [x,z] of [[-89.358,17.713],[-89.345,47.664],[-60.394,47.928],[-60.333,17.817]])schoolLamp(g,d,F,x,z,8.739)
 for(let z of [22.624,28.514,34.479,40.436])lowBench(g,d,F.compose(-89.213,z,R),0,0,0x774838,2.718)
}
function boundary(g,d,F,detail){
 for(let p of gates)schoolFence(g,d,F,...p,detail,0x395c54,1.654)
}
export function attachCzackiego(d){
 let F=school(null),b=d.buildings[38206]
 // Cut out the canopy in the original flat outline. Its posts have
 // their own colliders, leaving the full lane below the steel cover.
 let [x,,z]=F.P(-16.224,0,15.292)
 b.pass=3.539
 b.origin=71.245
 // Keep the lower gym, service link, tall classrooms and the open walk
 // distinct in the flight field without filling the lane underneath.
 const c=Math.cos(F.a),s=Math.sin(F.a)
 b.roofSurface={max:b.origin+13.285,height(X,Z){
    let u=(X+760)*c+(Z-1593)*s,v=(Z-1593)*c-(X+760)*s
    let h=v<-31.142?13.269:v< -24.722?u<-7.055?5.195:8.884:v<9.257?H:9.362
    if(u>19.799)h=v< -31.154?6.019:9.558
    else if(u>6.378&&v< -24.722)h=5.934
    else if(u>3.024&&v<0)h=8.342
    if(v>9.13&&u< -9.944)h=u< -20.537?4.128:u< -16.13?5.028:5.429
    return b.origin+h+.017
 }}
 d.buildings[38207].origin=71.245
 d.buildings[38207][1]=92.8
 for(let [x,z,X,Z,lower,top] of [
   [-31.992,9.147,-16.108,15.331,3.539,4.128],
   [-20.573,9.161,-16.116,15.327,4.459,5.028],
   [-17.782,-31.014,-13.172,-24.873,4.459,5.028],
   [-14.45,35.402,-9.6,41.433,4.459,5.028],
   [5.067,52.663,8.301,54.811,2.872,3.057],
   [7.723,-8.141,9.887,-5.136,3.143,3.299]
 ])overhead(d,F,x,z,X,Z,b.origin,lower,top)
 b.supports=[[[x,z,...b[3].slice(2,-2)]]]
 for(let s of [-1,1])for(let u of pillars)line(d,F,u,12.224+2.762*s,u,12.224+2.762*s,.106,'filar')
 line(d,F,-12.743,12.127,-17.345,12.127,2.226,'schody')
 line(d,F,-11.236,38.421,-13.968,38.421,2.331,'schody')
 line(d,F,-14.125,-27.977,-16.276,-27.977,2.041,'schody')
 open(d,F,97,(u,v)=>u>-56&&u< -11.42&&v>68.655&&v<73.048)
 boundary(null,d,F,false)
 attachPitch(d,court(F),41.821,24.515,true)
 attachPitch(d,courtB(F),26.396,14.567)
 furniture(null,d,F)
}
// The coloured diamonds span several storeys. Clip their four edges
// against the strips of actual plaster between the recessed windows.
function diamond(g,A,x,y,w,h,regions,m,Z=.019){
 for(let [a,b,c,e] of regions){
    if(a>=x+w||b<=x-w||c>=y+h||e<=y-h||a>=b||c>=e)continue
    let V=[[x,y+h],[x+w,y],[x,y-h],[x-w,y]]
    for(let [k,u,s] of [[0,a,1],[0,b,-1],[1,c,1],[1,e,-1]]){
       let next=[]
       for(let i=0,j=V.length-1;i<V.length;j=i++){
         let p=V[j],q=V[i],v=(p[k]-u)*s,r=(q[k]-u)*s
         if(v*r<0)next.push([p[0]+(q[0]-p[0])*(v/(v-r)),p[1]+(q[1]-p[1])*(v/(v-r))])
         if(r>=0)next.push(q)
       }
       V=next
    }
    let U=V.map(p=>A.P(...p,Z))
    for(let i=2;i<U.length;i++)g.tri(U[0],U[i-1],U[i],19,m)
 }
}
function classrooms(g,A,l,r,n,height,m,ink,detail,centres,foundation=true){
 const rows=[],regions=[]
 if(foundation)rows.push([.299,.659,n,1.604,{head:0,ink:white,field:base,shade:false}])
 for(let i=0;i<3;i++){
    let y=2.534+i*3.486
    if(y+1.794<height)rows.push([y,1.878,n,1.791,{sides:.55,edge:.239,columns:2,head:.687,ink:white}])
 }
 elevation(g,A,l,r,-1.7,height,rows,m,detail)
 let tail=.957
 for(let [y,h,count,w] of rows){
   if(y<1)continue
   regions.push([l,r,tail,y])
   let last=l
   each(l+.55,r-.55,count,u=>{
      regions.push([last,u-w*.5,y,y+h])
      last=u+w*.5
      if(detail)A.box(u,y-.077,-.055,w+.061,.067,.312,0x888684)
   })
   regions.push([last,r,y,y+h])
   tail=y+h
 }
 regions.push([l,r,tail,height])
 for(let x of centres){
   let y=.5*(height+.928),k=(height-.959)*.5
   diamond(g,A,x,y,k*1.356,k,regions,ink,.013)
   diamond(g,A,x,y,k*.427,k*.322,regions,m,.026)
 }
 A.panel((l+r)*.5,-1.012,.013,r-l,1.302,base,-37,(r-l)*.25,.25)
 if(!detail)return
 for(let u of [l+.211,r-.208])pipe(A,u,height,.185,.092,0x929990)
 each(l+.691,r-.651,n,(u,i)=>{if(i%2===0)A.disk(u,height-.616,.048,.045,slate,6)})
}
function gable(g,A,h,w,d,detail){
 let n=h>11?3:2,z=w*.5,rows=[]
 for(let i=0;i<n;i++)rows.push([2.191+3.516*i,1.835,1,5.622,{columns:5,head:.686,edge:.219}])
 elevation(g,A,-3.117,3.117,-1.628,h,rows,cream,detail)
 for(let s of [-1,1]){
    let a=s===1?3.117:-z,b=s===1?z:-3.117,c=.5*(a+b),y=s===1?h-3.414:3.643
    A.panel(c,-1.631,0,b-a,h+1.631,s===1?cream:corn,-37,(b-a)*.253,h*.241)
    let blocks=[[a,b,.015,h]]
    for(let [v,m,q] of [[2.105,0x619c84,.015],[1.969,s===1?mint:leaf,.026],[.641,0x569286,.037]])diamond(g,A,c,y,v,v,blocks,m,q)
    if(s<0)A.panel(c-.196,h-1.837,.044,3.241,.522,0xffffff,d.gorzLabels.cz8)
 }
}
function canopy(g,A,w,L,h,m,detail){
 A.box(0,h,-.052+L*.5,w,.477,L+.115,iron)
 underside(g,A,0,h,-.052+L*.5,w,L+.115,0x645b55)
 for(let i=0;i<4;i++){
    A.box(0,h+.164*i,L,w+.154,.143,.163,m)
    for(let s of [-1,1])A.box(s*.5*w,h+.164*i,L*.5,.162,.143,L+.121,m)
 }
 if(!detail)return
 each(0,L,Math.ceil(L/.684),v=>A.box(0,h-.081,v,w,.093,.106,iron))
 for(let i of [-1,0,1])A.box(0,h-.097,L*(.529+.294*i),1.142,.058,.227,white,-27)
}
function entrance(g,d,A,detail,main){
 const W=main?6.029:5.82,h=1.537
 A.box(0,-.619,.064,W,5.713,.199,mint)
 A.box(0,.177,.153,W-.039,2.614,.091,iron)
 A.panel(0,1.516,.249,4.267,2.899,0x2d3948,-22)
 for(let s of [-1,1]){
   A.box(s*2.087,h,.269,.094,2.912,.087,steel)
   A.panel(s*1.552,1.604,.284,.911,2.336,0x47535d,-21)
 }
 door(A,0,h,.297,2.16,2.367,iron)
 let L=main?4.312:4.639
 if(detail){
    crest(A,-2.617,3.244,.286,main?d.gorzLabels.sp30:d.gorzLabels.mum,d.gorzLabels.no8)
    steps(g,A,0,.113,4.69,h,8,L-2.441,0x9e9c97,iron)
    for(let s of [-1,1]){
       let x=s*2.224
       each(0,1,15,t=>A.tube([x,h-.076-1.397*t,L-2.332+2.521*t],[x,h+.939-1.397*t,L-2.332+2.521*t],.013,iron,4))
       A.box(s*2.715,-.457,L-.079,.081,5.17,.094,iron)
    }
 }
 canopy(g,A,W,L,4.551,main?steel:red,detail)
 if(!detail||main)return
 flagStaff(A,2.477,5.063,L,-1)
 let u=-2.496
 A.pole(u,5.063,L,1.783,.021,.022,0xb7ac94,5)
 A.poly([[u,6.771,L],[u-.129,6.558,L+.589],[u+.11,5.699,L+.447],[u,5.876,L]],0x28598e)
}
function shell(g,F,x,z,w,t,h,detail){
 coping(g,F,x,h,z,w,t,slate)
 if(!detail)return
 for(let s of [-1,1]){
    let u=x+s*(w*.44),v=z+s*.17*t
    mass(g,F,u,h,v,.681,.749,1.643,cream)
    F.box(u,h+.721,v,.867,.124,1.785,slate)
    for(let i of [-.521,0,.521])F.box(u+s*.341,h+.36,v+i,.043,.249,.31,iron)
 }
}

function threeStoreys(g,d,F,detail){
 let north=F.compose(-1.093,-42.142,.002),core=F.compose(-6.631,-7.667,-.004)
 for(let s of [-1,1]){
    let A=north.compose(s*9.671,0,-s*R),B=core.compose(s*9.678,0,-s*R)
    classrooms(g,A,-10.947,10.947,7,13.269,corn,leaf,detail,[0])
    classrooms(g,B,-17.083,17.083,12,H,corn,leaf,detail,[-14.844,1.207,17.109])
 }
 gable(g,north.compose(0,-10.947,Math.PI),13.269,19.354,d,detail)
 gable(g,north.compose(0,10.947),13.269,19.35,d,detail)
 for(let s of [-1,1])gable(g,core.compose(0,17.078*s,s>0?0:Math.PI),H,19.364,d,detail)
 shell(g,north,0,0,19.35,21.911,13.269,detail)
 shell(g,core,0,0,19.365,34.168,H,detail)
 let A=F.compose(-13.306,-27.957,R)
 mass(g,F,-10.176,-1.014,-27.952,6.212,6.209,6.553,mint)
 mass(g,F,-.471,-1.372,-27.932,13.773,10.256,6.667,cream)
 A.box(0,4.811,.098,2.946,.259,.277,slate)
 entrance(g,d,A,detail,true)
 let B=F.compose(3.008,-6.653,-R)
 for(let s of [-1,1])B.box(s*2.903,-.548,2.369,.166,8.886,4.759,mint)
 coping(g,B,0,8.342,2.369,5.986,4.777,slate)
 let C=B.compose(0,4.748)
 elevation(g,C,-2.974,2.974,-.721,8.334,[[3.733,3.518,1,3.937,{head:.473,columns:4}]],mint,detail)
 C.box(0,3.143,.939,3.019,.156,2.261,slate)
 underside(g,C,0,3.143,.939,3.019,2.261)
 door(C,0,.187,.066,2.161,2.791,iron)
}
function gym(g,d,F,detail){
 let hall=F.compose(32.584,-23.013,-.012)
 for(let s of [-1,1]){
    let B=hall.compose(s*12.761,0,-s*R),C=hall.compose(0,8.116*s,s<0?Math.PI:0)
    B.panel(0,-1.242,0,16.299,10.818,cream,-37,4,2.8)
    elevation(g,C,-12.782,12.784,-1.289,9.575,[[6.433,1.935,8,2.099,{columns:2,head:.687}]],mint,detail)
    if(detail){
       for(let u of [-12.514,12.514])pipe(C,u,9.591)
       each(-12.103,12.105,8,u=>C.box(u,6.314,.057,2.207,.083,.194,slate))
    }
    if(s>0)door(B,-5.444,.316,.044,1.946,2.441,steel)
 }
 shell(g,hall,0,0,25.61,16.335,9.558,detail)
 let service=F.compose(32.422,-34.123,-.01)
 for(let s of [-1,1])service.compose(s*12.756,0,-s*R).panel(0,-1.301,0,6.293,7.303,cream,-37,2,2)
 let north=service.compose(0,-3.104,Math.PI)
 elevation(g,north,-12.761,12.755,-1.229,6.001,[[3.406,.833,8,2.189,{head:0}]],cream,detail)
 coping(g,service,0,6.019,0,25.646,6.347,slate)
 if(detail)for(let x of [-11.61,-2.179,11.418])pipe(north,x,6.085)
 let link=F.compose(13.167,-28.113,-.009)
 for(let s of [-1,1]){
    let A=link.compose(0,3.224*s,s>0?0:Math.PI)
    elevation(g,A,-6.965,6.859,-1.029,5.892,[[1.89,1.888,5,1.813,{head:.69}]],0x93bd99,detail)
 }
 coping(g,link,0,5.934,0,13.948,6.611,slate)
}
function twoStoreys(g,d,F,detail,pre){
 const w=20.266,t=pre?14.789:29.169,h=pre?9.263:9.362
 let wing=pre?F.compose(.84,45.387,-.021):F.compose(.286,23.551,-.014)
 for(let s of [-1,1]){
    let A=wing.compose(s*w*.5,0,-s*R),n=pre?5:10
    classrooms(g,A,-t*.5,t*.5,n,h,cream,aqua,detail,pre?[-t*.5,t*.461]:[-12.86,1.818,14.438])
    if(detail){
       let L=t*.5-.55
       each(-L,L,n,(x,i)=>{
         if(i<2||i>=n-2)bars(A,x,2.557,.022,1.779,1.839,0x82858a)
       })
       // Ochre apron broken by the turquoise corners.
       for(let [a,b] of pre?[[-3.319,3.29]]:[[-9.849,-.929],[4.724,11.213]])A.panel(.5*(a+b),.956,.023,b-a,1.52,tan,-37,(b-a)*.231,.335)
    }
 }
 let A=wing.compose(0,(pre?1:-1)*t*.5,pre?0:Math.PI)
 gable(g,A,h,w,d,detail)
 if(pre){
    entrance(g,d,F.compose(-9.733,38.421,R),detail,false)
    if(detail){
       let B=F.compose(.942,52.781,-.012)
       door(B,5.719,.373,.068,1.944,2.391,steel)
       B.box(5.719,2.872,1.009,3.11,.185,2.181,red)
       underside(g,B,5.719,2.872,1.009,3.11,2.181)
       B.panel(7.762,1.963,.048,1.581,.317,0xffffff,d.gorzLabels.mum)
       B.box(5.709,-.88,.401,2.172,1.259,.879,0x9e9a98)
       B.box(5.718,-.87,1.026,2.172,1.026,.344,0xaba9a4)
       B.box(5.718,-.87,1.355,2.168,.798,.345,0xaba9a4)
    }
 }
 shell(g,wing,0,0,w,t,h,detail)
}
function coveredWalk(g,d,F,detail){
 let A=F.compose(-9.972,12.232,R)
 mass(g,F,-13.091,-.876,12.238,6.194,6.305,6.192,aqua)
 let B=A.compose(0,6.188)
 entrance(g,d,B,detail,true)
 canopy(g,B,6.059,15.683,3.651,steel,detail)
 for(let s of [-1,1])for(let u of pillars)F.box(u,-.58,12.224+2.762*s,.189,4.551,.182,iron)
 if(detail){
    let A=F.compose(-23.819,15.364)
    A.box(0,3.567,-.052,5.681,.742,.138,0x38545f)
    A.panel(0,3.678,.037,5.476,.507,0xffffff,d.gorzLabels.sp30title)
 }
}
function grounds(g,d,F,detail,f){
 boundary(g,d,F,detail)
 let C=court(F),D=courtB(F)
 pitch(g,d,C,41.821,24.515,detail,true)
 pitch(g,d,D,26.396,14.567,detail)
 if(!detail)return
 // Blue centre rectangle inside the red multi-purpose court.
 paving(g,d,C,0,-8.948,0,8.946,9.146,19,0x6a8bb2,.067)
 for(let x of [-4.53,4.53])paving(g,d,C,x,-8.962,x,8.963,.093,19,white,.083)
 for(let z of [-8.953,8.955])paving(g,d,C,-4.531,z,4.531,z,.084,19,white,.083)
 furniture(g,d,F)
 for(let [u,v,U,V,w,t,m] of [[-25.461,-34.618,-25.271,13.955,18.617,53,0xabaaa7],[-34.566,-26.91,-8.531,-26.91,8.338,53,0xaeaaa4],[-31.321,12.29,-10.32,12.29,6.954,50],[-27.495,15.38,-27.641,54.896,6.138,50],[-27.903,37.839,-9.484,37.872,5.98,50],[-34.663,9.472,-60.251,9.716,3.55,50],[-58.731,8.201,-58.768,57.911,3.07,50],[-58.743,58.693,-30.848,58.743,2.384,50],[6.497,53.026,6.935,61.533,2.914,50]])paving(g,d,F,u,v,U,V,w,t,m,.054)
 if(f)for(let i=0;i<19;i++){
    let u=-17.53,z=-21.084+1.481*i,[x,,v]=F.P(u,0,z)
    bush(f,x,d.ground(x,v)+.013,v,1.961,1.276+(i%3)*.131,4,0x637c47,i+27)
 }
 flowerbed(g,d,F,f,-21.931,18.381,4.838,1.715,0xa2968a)
}
export function school30(g,d,b,detail,f){
 let F=school(g)
 if(b.index===38207)return twoStoreys(g,d,F,detail,true)
 threeStoreys(g,d,F,detail)
 twoStoreys(g,d,F,detail,false)
 coveredWalk(g,d,F,detail)
 gym(g,d,F,detail)
 grounds(g,d,F,detail,f)
}
