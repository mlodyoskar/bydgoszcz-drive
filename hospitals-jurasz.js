import {TAU} from "./util.js"
import {each} from "./gdanska-stone.js"
import {iron,trim,sand,ochre,steel,glass,dark,asphalt,gray,elevation,plant,coping,vent,mast,light,table} from "./hospitals-fabric.js"
import {lettering} from "./hospitals-type.js"
import {landingDeck,windsock} from "./hospitals-deck.js"
const plaster=0xefe1c0, saffron=0xe29953, zinc=0x939fa9, green=0x355d5e, pi=Math.PI
const arc=u=>57.026+.007751*u*u
const row=(h,n=10,w=1.655)=>[h,2.127,n,w]
function screen(g,A,y,h,w,z,cols,detail,frame=steel){
 A.panel(0,y,z,w,h,glass,-21,cols,1)
 if(!detail)return
 for(let j=0;j<=cols;j++)A.box(w*(j/cols-.5),y,z+.027,.073,h,.077,frame)
 A.box(0,y+h*.54,z+.032,w,.051,.081,frame)
}
// The grey panels and text follow the shallow, concave OSM front.
function emergencyWall(g,A,d,detail){
 const P=(u,y,v=.012)=>A.P(u,y,arc(u)+v)
 const skin=(l,r,y,h,m,tile=19,z=.012)=>{
    let n=Math.ceil((r-l)/(detail?1.546:4.897))
    for(let i=0;i<n;i++){
       let u=l+(r-l)*i/n,U=l+(r-l)*(i+1)/n
       g.quad(P(u,y,z),P(U,y,z),P(U,h,z),P(u,h,z),tile,m,(U-u)/4,(h-y)/4,y/4,u/4)
    }
 }
 let X=16.78,Y=13.96
 for(let s of [-1,1]){
    let r=s<0?-X:21.427,l=s<0?-21.427:X
    skin(l,r,-2.17,21.483,plaster,-37)
    A.panel(s*22.743,-2.171,60.594,2.649,23.658,plaster,-37,.71,5.613)
    A.box(s*22.704,21.429,60.574,2.754,.089,.222,iron)
    let a=s===-1?-X:Y,b=s===-1?-Y:X
    skin(a,b,6.422,17.989,0x899aa5,-22,.013)
    if(detail){
       for(let j=0;j<12;j++){
          let h=6.522+j*.982
          skin(a,b,h,h+.054,zinc,19,.082)
       }
       for(let x of [a,b])skin(x-.054,x+.054,6.613,17.998,steel,19,.083)
    }
 }
 skin(-X,X,17.98,21.481,plaster,-37)
 skin(-21.431,21.431,21.439,21.517,iron,19,.056)
 skin(-X,X,-2.191,2.484,saffron,-37)
 skin(-X,X,2.475,6.511,0x46525e,-22)
 skin(-Y,Y,6.497,15.224,0x686a72,19)
 skin(-Y,Y,15.211,18.014,trim,19)
 each(-Y,Y,8,(u,i,w)=>{
    let a=u-w*.5+.163,b=u+w*.5-.158
    skin(a,b,15.284,17.936,0x617382,-21,.064)
    if(!detail)return
    skin(u-.041,u+.041,15.258,17.966,steel,19,.128)
    skin(a,b,16.372,16.448,steel,19,.123)
    if(i===2||i===6)skin(a,b,17.543,17.959,0xa9aeb3,19,.103)
 })
 if(detail){
    for(let j=0;j<=7;j++){
       let h=6.555+j*1.229
       skin(-Y,Y,h,h+.027,0x404550,19,.083)
    }
    for(let i=0;i<=7;i++){
       let u=Y*(i*2/7-1)
       skin(u-.017,u+.017,6.568,15.205,0x343b43,19,.076)
    }
 }
 for(let [word,y,w,h] of [["SZPITAL UNIWERSYTECKI Nr 1",12.979,17.46,.799],["im. dr. A. Jurasza",11.789,9.033,.805],["SZPITALNY ODDZIAŁ RATUNKOWY",9.259,19.354,.748]]){
    lettering(g,word,x=>[A.compose(x,arc(x),Math.atan(.015502*x)),y,.172],w,h,0xf8f8f6,detail,.047,26,-19)
 }
 // Parking below the raised drive, masked by the landscaping at road level.
 for(let s of [-1,1]){
    let B=A.compose(s*3.764,arc(s*3.764),s*.053)
    B.panel(0,-.979,.288,7.211,3.126,0x28272a)
    if(detail)for(let j=0;j<15;j++)B.panel(0,-.579+j*.175,.316,7.189,.028,0x3e4144)
 }
 A.box(0,-1.249,57.477,.418,3.566,.736,0x987048)
}
function lobby(g,A,d,detail){
 const names=d.hospitalNames
 let r=10.996,z=63.201,back=56.982,h=2.31,H=6.296
 let slab=[[ -16.919,58.687],[-12.096,65.119],[12.094,65.119],[16.912,58.687],[13.016,56.955],[6.829,56.321],[-7.647,56.351],[-13.108,56.962]]
 let lid=slab.map(([u,v])=>[u,H+.532,v])
 A.poly(lid,asphalt,53,4.96)
 A.poly(slab.map(([u,v])=>[u,H,v]),0x838991)
 for(let i=0,j=slab.length-1;i<slab.length;j=i++){
    let [u,v]=slab[j],[U,V]=slab[i],w=Math.hypot(U-u,V-v)
    let B=A.compose((u+U)*.5,(v+V)*.5,Math.atan2(V-v,U-u))
    B.panel(0,H,0,w,.542,steel)
    if(!detail)continue
    B.box(0,H-.046,0,w,.084,.093,iron)
    B.box(0,H+.507,0,w,.076,.099,iron)
    each(-w*.5,w*.5,Math.round(w/.64),x=>B.box(x,H,0,.033,.561,.044,0x787e85))
 }
 // A covered vestibule sits on the level of the surveyed carriageway.
 A.box(0,1.922,60.193,27.513,.456,6.478,0xcac9c3)
 A.box(0,2.373,60.194,27.294,.037,6.512,0xe4ddca)
 A.box(0,h,57.417,r*2,H-h,.431,0x506273)
 for(let s of [-1,1]){
    let B=A.compose(r*s,60.173,-s*pi*.5)
    B.panel(0,h,0,6.131,H-h,0xa7a8a7)
    if(!detail)continue
    B.box(0,h,.046,5.631,H-h,.101,0x8c939b)
    for(let i=0;i<24;i++)B.panel(0,h+.179+i*.154,.11,5.573,.144,0xb7b9b9)
    B.box(0,h+.051,.113,5.63,.092,.059,0x36383c)
    B.box(0,h+.454,.124,5.629,.061,.041,0xc3473c)
    A.box(13.213*s,2.399,62.974,.14,3.931,.148,steel)
 }
 if(!detail||!g.panes){screen(g,A,h,H-h,r*2,z,12,detail);return}
 let panes=g.panes
 each(-r,r,12,(u,i,w)=>{
    let l=u-w*.5,e=u+w*.5
    panes.quad(A.P(l,h,z),A.P(e,h,z),A.P(e,H,z),A.P(l,H,z),19,0x4c5c6e)
    A.box(l,h,z,.064,H-h,.112,0x515860)
    if(i===11)A.box(e,h,z,.077,H-h,.119,iron)
    if(i%2===0)A.box(u,H-.123,60.452,1.248,.064,.272,0xffe6be,-19)
    if(i<4||i>=8){
       A.box(u,2.774,58.919,1.189,.184,.692,0x465568)
       A.box(u,2.899,58.644,1.149,.419,.107,0x45607a)
       for(let s of [-1,1])A.box(u+s*.516,2.413,58.874,.057,.414,.641,steel)
    }
 })
 for(let t of [3.458,4.604,5.664,6.228])A.box(0,t,z,r*2,.056,.171,0x626e76)
 A.box(0,2.436,59.135,5.491,1.217,.871,0x928672)
 A.box(0,3.582,59.168,5.671,.109,.962,0xddd0b6)
 for(let s of [-1,1])A.box(s*1.024,3.683,59.034,.519,.297,.071,dark)
 A.panel(0,4.296,57.716,3.286,.538,0xffffff,names.reception)
 A.panel(0,5.308,z+.093,4.431,.523,0xffffff,names.jentry)
 A.panel(5.833,4.938,z+.114,1.082,.679,0xffffff,names.emergencyRoom)
 for(let s of [-1,1])A.box(s*1.481,2.418,z+.09,.072,2.904,.111,steel)
 for(let s of [-1,1])A.box(s*.157,3.218,z+.18,.034,.687,.051,steel)
}
function emergencySides(g,A,detail){
 for(let s of [-1,1]){
    let B=A.compose(s*23.974,40.233,-s*pi*.5)
    let rows=[[.016,.972,10,1.542,{head:0,shade:false}],row(3.895),row(7.741),row(11.614),[15.549,2.473,10,1.674]]
    let l=s===-1?-20.315:-14.75,r=s===-1?14.75:20.315
    elevation(g,B,l,r,-2.416,21.518,rows,plaster,detail)
    B.panel((l+r)*.5,-1.445,.029,r-l,1.368,saffron,-37,6,.45)
    B.panel((l+r)*.5,.992,.021,r-l,1.148,saffron,-37,6,.45)
    let x=s===-1?17.52:-17.52
    B.panel(x,-2.416,0,5.69,23.937,plaster,-37,1.14,4.26)
    B.panel(x,-.61,.05,2.213,20.781,0x61768e,-22)
    if(detail){
       for(let i=0;i<21;i++)B.box(x,-.497+i*1.023,.073,2.293,.045,.067,steel)
       B.box(x,-.583,.067,.053,20.751,.062,steel)
       B.box(-s*5.829,14.438,.021,19.749,.946,.193,saffron)
       B.box(-s*5.829,18.037,.028,19.749,1.171,.194,saffron)
       B.box(-s*5.829,15.332,.023,19.758,2.721,.145,zinc)
       screen(g,B.compose(-s*5.829,.114),15.387,2.544,19.451,0,11,true)
    }
 }
 A.panel(0,-2.454,19.92,47.976,23.991,plaster,-37,9.557,4.271)
 A.box(0,-2.691,15.827,34.06,23.978,8.48,plaster,-37)
 for(let s of [-1,1])A.box(s*11.374,-1.413,7.468,11.331,22.341,9.158,plaster,-37)
 A.box(0,20.895,12.389,19.306,6.383,11.317,0xb2b5b4,-32)
 A.box(0,26.984,13.815,13.085,4.213,7.633,0xb9bec1)
 if(detail)for(let j=-2;j<=2;j++)vent(A,j*2.186,31.174,13.89,.364)
 // The curved rim closes the void before the square helipad service storey.
 A.box(0,21.184,38.423,47.989,.322,36.943,0x7d7f81,53)
 for(let i=0;i<18;i++){
    let a=-23.989+47.978*i/18,b=a+47.978/18
    g.quad(A.P(a,21.501,56.483),A.P(b,21.501,56.483),A.P(b,21.501,Math.min(60.595,arc(b))),A.P(a,21.501,Math.min(60.595,arc(a))),19,asphalt)
 }
 A.box(0,21.287,39.173,40.728,5.917,33.212,0xd7d3c9)
 for(let s of [-1,1]){
    let B=A.compose(s*20.377,39.173,-s*pi*.5)
    B.panel(0,21.459,.034,33.137,5.673,0xa2a9ae,-32,7.2,1.52)
 }
 landingDeck(g,A,0,27.806,39.485,43.465,35.881,detail,true)
 if(detail){
    for(let s of [-1,1])for(let t of [-1,1])A.box(22.574*s,21.513,39.021+17.791*t,1.687,1.183,.918,0xc0beba)
    windsock(g,A,-18.48,21.704,18.266,8.423,true)
 }
}
export function juraszEmergency(g,F,d,detail){
 let A=F.compose(-53.524,0)
 emergencySides(g,A,detail)
 emergencyWall(g,A,d,detail)
 lobby(g,A,d,detail)
}
