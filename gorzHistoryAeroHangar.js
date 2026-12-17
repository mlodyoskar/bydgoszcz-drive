// Biedaszkowo. The wings of the northern hangar meet off-centre.
// All dimensions are local to the surveyed west wall of each building.
import {along} from './masonry.js'
import {face} from './shell.js'
import {elevation} from './hospitals-fabric.js'
import {line,paving,underside} from './gorzHistoryLot.js'
import {lerp} from './util.js'
const PI=Math.PI,R=PI/2
const iron=0x48545a,lead=0x39464d,zinc=0xa7adb0,steel=0x7d8b8e,white=0xe7e6de,
 ice=0xc6cecc,tan=0xaca996,red=0xb53f31,blue=0x386788,gold=0xd7ac39
function hall(b,g){
 const open=b.index===9063,A=along(g,...b[3].slice(0,4))
 if(open)return {open,A,w:15.656,t:24.86,h:4.74,H:8.58,r:0,dx:.056}
 return {open,A,w:15.377,t:25.127,h:4.9,H:8.38,r:-2.268,dx:.091}
}
export function support(A,x,z,X,Z){
 let ring=[]
 for(let [u,v] of [[x,z],[X,z],[X,Z],[x,Z]]){
    let [a,,b]=A.P(u,0,v)
    ring.push(a,b)
 }
 return [ring]
}
export function attachHangars(d){
 const b=d.buildings[9063],{A,w,t}=hall(b,null)
 b.origin=70
 b.pass=4.312
 b.supports=[
    support(A,-w,-t,w,-t+.36),
    support(A,-w,-t,-w+.41,0),
    support(A,w-.371,-t,w,0),
    support(A,-w,-.33,-9.843,.166),
    support(A,9.843,-.33,w,.166)
 ]
 line(d,A,-11.835,-t+.722,9.03,-t+.722,.514,'warsztat')
 line(d,A,14.971,-20.465,14.971,-11.366,.53,'szafa')
}
function ribs(g,A,h,z,x,w,detail,side){
 // Alternating ribs continue down the lighter steel door skin.
 let B=A.compose(x,z)
 B.box(0,-.478,0,w,h+.458,.096,side?0x9ca6a8:0xb2b9ba)
 B.panel(0,-.467,.061,w-.031,h+.446,side?0x9ca6a3:0x9ca8a7,-61,w/3.5,(h+.45)/3.487)
 for(let s of [-1,1])B.box(s*(w*.5-.054),-.344,.083,.086,h+.346,.087,steel)
 B.box(0,h-.178,.078,w,.15,.117,steel)
 B.box(0,-.266,.088,w,.611,.119,iron)
 if(!detail)return
 for(let i=1,n=Math.floor(w/.244);i<n;i++){
    let u=w*(i/n-.5)
    let H=h-.515
    B.panel(u,.342,.102,.049,H,0x7d8c8f)
    g.quad(B.P(u-.024,.342,.066),B.P(u-.024,.342,.103),B.P(u-.024,h-.172,.103),B.P(u-.024,h-.172,.066),19,0xcee0e0)
 }
 for(let s of [-1,1]){
    let u=s*(w*.5-.258)
    B.box(u,h-.031,.055,.162,.178,.142,iron)
    B.disk(u,h+.072,.136,.083,lead,8)
    B.disk(u,h+.072,.149,.046,zinc,7)
 }
 for(let a of [.43,h-.224])B.box(0,a,-.072,w,.107,.079,steel)
 B.tube([w*.48,.504,-.108],[-w*.48,h-.224,-.108],.046,steel,4)
 let i=side?-1:1
 for(let y of [1.029,1.279])B.box(i*(w/2-.234),y,.161,.093,.044,.189,iron)
 B.box(i*(w/2-.234),1.038,.251,.046,.258,.047,zinc)
}
// Steel rails carry the two leaves on each side. In the south hangar,
// the compacted panels leave almost twenty metres clear between jambs.
function sliding(g,d,H,detail){
 let {A,w,h,open}=H
 let top=h-.312,W=open?5.828:(w-.136)/3
 A.box(0,top+.033,.164,w*2+.634,.292,.377,lead)
 A.box(0,top+.294,.196,w*2+.713,.064,.589,ice)
 for(let s of [-1,1]){
    for(let i=0;i<3;i++){
       let u=open?(w-.247-W*.5+i*.169):W*(i+.5)
       if(!open||detail||i===2)ribs(g,A,top,-.142+i*.142,u*s,W,detail&&(!open||i===2),i===1)
    }
    let X=(open?9.842:w-.09)*s
    A.box(X,-.473,-.227,.211,top+.475,.213,iron)
    if(!detail)continue
    for(let x of [2.77,8.863,14.369]){
       let B=A.compose(s*x,.454)
       B.box(0,top+.187,.044,.15,.592,.19,lead)
       B.box(0,top+.491,.129,.538,.217,.279,iron)
       B.panel(0,top+.536,.275,.455,.14,white,-19)
       underside(g,B,0,top+.491,.13,.487,.265,white)
       B.tube([0,top+.82,-.408],[0,top+.617,.114],.046,zinc,5)
    }
    if(!open)continue
    A.box(X,.228,.234,.183,2.025,.107,gold)
    for(let j=0;j<5;j++){
       let y=.328+.38*j
       A.poly([[X-.09,y,.293],[X+.09,y+.119,.293],[X+.09,y+.327,.293],[X-.09,y+.208,.293]],lead)
    }
 }
 let X=open?-12.361:12.584
 let z=.408
 A.box(X,-.251,z,1.284,2.699,.137,steel)
 A.panel(X,.121,z+.082,1.099,2.227,0x61787a)
 A.panel(X,1.41,z+.094,.864,.702,ice)
 A.panel(X,1.456,z+.102,.797,.601,0x354c56,-22)
 if(detail){
    A.box(X-.362,1.067,z+.138,.217,.037,.083,iron)
    A.box(X,2.419,z+.078,1.399,.122,.166,lead)
    A.panel(X-1.323,1.597,z-.048,.869,.32,0xffffff,d.gorzLabels.hangar)
    A.disk(X+1.195,1.617,z-.037,.193,red,13)
    A.panel(X+1.195,1.573,z-.019,.301,.084,white)
 }
}
function gable(g,A,h,H,w,r,detail){
 A.poly([[-w,h-.047,0],[r,H,0],[w,h-.047,0]],0xb7bfbb,-61,4.48)
 A.box(0,h-.092,0,w*2+.132,.153,.143,zinc)
 if(!detail)return
 for(let x of [r-3.676,r,r+3.676]){
   let y=h+.783
   A.box(x,y,.043,1.442,.884,.143,zinc)
   A.panel(x,y+.059,.124,1.327,.761,iron)
   for(let j=0;j<7;j++)A.box(x,y+.099+.107*j,.152,1.331,.059,.089,0x819194)
 }
 for(let s of [-1,1])for(let i=1;i<36;i++){
   let x=lerp(r,w*s,i/36),top=lerp(H,h,i/36)
   if(i%4===0)A.box(x,h,.021,.049,top-h,.039,0xc0c8c8)
   else{
      A.panel(x,h,.021,.023,top-h,0x8f9b9d)
      A.panel(x+.019,h,.022,.011,top-h,0xced3d3)
   }
 }
}
function roof(g,d,b,hall,detail){
 const {A,w,t,H,r,dx,h}=hall
 for(let q of d.shape(b).roof)face(g,q,-61,b.index===9061?0xc6ceca:0xbfc6c3,5.04)
 for(let s of [-1,1]){
    let x=w*s
    // Gutter, roof edge and full standing seams down both measured planes.
    A.box(x+s*.092,h-.237,-t/2,.226,.194,t+.58,zinc)
    A.box(x+s*.169,h-.064,-t/2,.142,.089,t+.595,iron)
    for(let z of [.124,-t-.125]){
       let a=z<0?dx:0
       A.tube([x+a,h-.021,z],[r+a,H+.012,z],.104,steel,5)
    }
    if(!detail)continue
    for(let i=0;i<=19;i++){
       let z=-t*i/19,a=dx*i/19
       A.tube([x+a,h+.015,z],[r+a,H+.025,z],.028,0xaab4b6,4)
    }
    // Vary the oxidation between successive courses.
    for(let j=1;j<=6;j++){
       let b=j/7,u=lerp(x,r,b),Y=lerp(h,H,b)
       A.tube([u,Y+.01,-.099],[u+dx,Y+.01,-t],.029,0xaab3b3,4)
    }
    for(let z of [-1.107,-12.616,-t+1.033]){
       let u=x+s*.273
       A.pole(u,.172,z,h-.412,.087,.089,zinc,7)
       A.tube([u,h-.257,z],[x,h-.121,z],.096,zinc,7)
       A.tube([u,.251,z],[u+s*.233,.056,z],.091,steel,7)
    }
 }
 A.tube([r,H+.033,.277],[r+dx,H+.033,-t-.286],.113,zinc,7)
}
function girder(A,w,z,h,H,detail){
 A.box(0,4.329,z,w*2,.124,.119,iron)
 if(!detail)return
 for(let s of [-1,1]){
    A.box((w-.201)*s,-.326,z,.152,h+.327,.187,iron)
    A.box((w-.201)*s,-.323,z,.256,.76,.296,zinc)
    A.tube([s*(w-.094),h-.203,z],[0,H-.153,z],.074,iron,4)
    for(let i=0;i<6;i++){
       let x=s*(w-.236)*i/6,X=s*(w-.236)*(i+1)/6
       let top=lerp(H-.18,h-.237,i/6)
       A.box(x,4.413,z,.067,top-4.414,.071,iron)
       A.tube([x,top,z],[X,4.422,z],.051,iron,4)
    }
    for(let x of [4.127,9.898]){
       A.box(x*s,4.143,z,1.886,.142,.351,steel)
       A.box(x*s,4.117,z,1.797,.055,.282,0xffecc8,-19)
       A.poly([[s*x-.898,4.117,z-.14],[s*x+.898,4.117,z-.14],[s*x+.898,4.117,z+.14],[s*x-.898,4.117,z+.14]],0xf8eacf,-19)
    }
 }
}
function tools(A,detail){
 // Tool drawers with a continuous worktop, parts bins and cabinets.
 A.box(0,.162,0,2.251,.924,.713,blue)
 A.box(0,1.044,0,2.356,.106,.841,steel)
 A.box(0,1.134,-.293,2.25,1.241,.097,0x899397)
 if(!detail)return
 for(let s of [-1,1])for(let j=0;j<5;j++){
    A.box(s*.553,.253+.154*j,.372,1.033,.132,.043,j===4?0x45535d:0x5b757e)
    A.box(s*.553,.331+.154*j,.408,.631,.024,.044,zinc)
 }
 for(let i=0;i<8;i++){
    let x=(i-3.5)*.198,y=1.763+i*.014
    if(i>4){
       A.box(x,1.166,-.089,.144,.171,.172,i===6?ice:red)
       A.pole(x,1.325,-.089,.032,.049,.043,zinc,5)
    }
    A.pole(x,y,-.211,.398-i*.021,.021,.023,i%2?lead:zinc,6)
    A.box(x,y-.066,-.209,.063,.112,.069,i%3?blue:red)
 }
}
function inside(g,d,H,detail){
 let {A,w,t,h,r}=H
 for(let sign of [-1,1]){
    // The thin painted partitions leave the central taxi lane clear.
    let B=A.compose(sign*(w-.279),-t/2,sign*R)
    B.panel(0,-.459,0,t,h+.465,0x999e9b,-61,t/3.71,h/3.71)
    B.panel(0,-.419,.013,t,1.547,0x607880)
    for(let j=1;j<=4;j++){
       let x=t*(j/5-.5)
       B.box(x,2.61,.045,3.717,1.11,.117,ice)
       B.panel(x,2.672,.114,3.604,.966,0x4d6370,-21,5)
       if(detail)for(let i=1;i<5;i++)B.box(x+(i-2.5)*.717,2.637,.137,.064,1.049,.057,zinc)
    }
 }
 for(let j=0;j<=5;j++){
    let z=-.741-(t-1.261)*j/5
    girder(A,w-.136,z,h,H.H,detail)
 }
 for(let i=0;i<6;i++){
    let u=(i-2.5)*5.095
    A.box(u,2.573,-t+.239,3.54,1.178,.094,ice)
    A.panel(u,2.668,-t+.31,3.38,.986,0x71808a,-21,5)
    if(detail)for(let k=1;k<5;k++)A.box(u+(k-2.5)*.686,2.648,-t+.333,.06,1.011,.052,zinc)
 }
 for(let i=0;i<8;i++)tools(A.compose(-9.929+i*2.444,-t+.681),detail)
 for(let i=0;i<6;i++){
    let B=A.compose(w-.806,-19.477+i*1.429,R)
    B.box(0,.091,0,1.351,2.393,.855,steel)
    if(detail)for(let s of [-1,1]){
       B.panel(s*.304,.193,.437,.589,2.211,i%2?0x72828c:0x628088)
       B.box(s*.13,1.107,.466,.059,.21,.062,tan)
       for(let j=0;j<3;j++)B.panel(s*.309,2.114+.061*j,.451,.366,.022,iron)
    }
 }
 if(!detail)return
 // Extinguishers on both entrance jambs, a hose reel and a mobile
 // access ladder stored alongside the tool cabinets.
 for(let s of [-1,1]){
    let B=A.compose(s*13.827,-.416,PI)
    B.box(0,.274,0,.393,.975,.166,lead)
    B.pole(0,.382,.181,.646,.144,.146,red,9)
    B.pole(0,1.021,.181,.097,.146,.039,red,9)
    B.box(0,1.14,.186,.181,.033,.059,iron)
    B.tube([.081,1.119,.174],[.161,.532,.175],.025,lead,6)
    B.panel(0,.611,.333,.166,.223,white)
    B.panel(0,1.651,.099,.272,.319,red)
    B.panel(0,1.718,.108,.096,.178,white)
 }
 let L=A.compose(13.822,-16.537,R)
 for(let s of [-1,1])L.tube([s*.325,.232,.057],[s*.325,3.39,-.643],.049,zinc,4)
 for(let j=0;j<=10;j++){
    let y=.391+.278*j,z=.069-(y-.232)*.221
    L.box(0,y,z,.694,.047,.067,zinc)
 }
 let K=A.compose(-w+.463,-17.176,-R)
 K.disk(0,1.439,.218,.476,red,17)
 K.disk(0,1.439,.238,.321,lead,15)
 K.disk(0,1.439,.253,.254,red,12)
 K.tube([.443,1.476,.216],[.429,.416,.231],.039,lead,6)
 for(let x of [-10.49,-4.579,9.935,13.661])paving(g,d,A,x,.624,x,-t+1.977,.103,19,0xe2bb5a,.04)
 for(let x of [-7.229,5.424])for(let z of [-5.289,-18.483]){
    let [X,,Z]=A.P(x,0,z)
    ;(g.bulbs??=[]).push({x:X,z:Z,y:g.base+4.162,old:false,radius:8.119,strength:1.074})
 }
}
export function hangar(g,d,b,detail){
 let hallData=hall(b,g),{A,w,t,h,H,r,dx,open}=hallData,p=b[3]
 let B=along(g,...p.slice(4,8))
 roof(g,d,b,hallData,detail)
 gable(g,A,h,H,w,r,detail)
 gable(g,B,h,H,w,-r,detail)
 sliding(g,d,hallData,detail)
 for(let [C,q,n] of [[along(g,...p.slice(2,6)),t,5],[along(g,...p.slice(6),...p.slice(0,2)),t,5],[B,w*2,6]]){
    let W=q+.109
    elevation(g,C,-W/2,W/2,-.774,h,[[2.62,1.139,n,3.461,{edge:.139,columns:5,head:0,ink:ice,shadow:iron,shade:false}]],0xaab6b7,detail)
    C.panel(0,.409,.027,W,h-4.414,0xadbbb9,-61,W/3.841,.186)
    C.panel(0,-.742,.028,W,1.519,0x637576)
    C.box(0,h-.169,0,W,.174,.196,steel)
    if(detail)for(let i=0;i<=n;i++)C.box(W*(i/n-.5),-.327,.086,.173,h+.264,.168,zinc)
 }
 if(open)inside(g,d,hallData,detail)
}
