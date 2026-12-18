import {fittedFence} from "./fittedFence.js"
import {each} from "./gdanska-stone.js"
import {elevation,plant,coping,vent,mast,asphalt,sand,ochre,steel,iron,trim,glass,dark} from "./hospitals-fabric.js"
import {landingDeck} from "./hospitals-deck.js"
const pi=Math.PI,concrete=0xc6c5c0,gray=0x9a9c9e,steelDark=0x777e84
function truss(A,x,y,z,Z,detail){
 let F=A.compose(x,0),n=5
 F.box(0,y+.045,(z+Z)*.5,.289,.394,Z-z,gray)
 F.box(0,y+3.839,(z+Z)*.5,.302,.385,Z-z,steelDark)
 for(let i=0;i<n;i++){
    let u=z+(Z-z)*i/n,v=z+(Z-z)*(i+1)/n
    F.tube([0,y+.251,u],[0,y+4.113,(u+v)*.5],.151,steel,4)
    F.tube([0,y+4.113,(u+v)*.5],[0,y+.273,v],.151,steel,4)
    if(detail)F.box(0,y+.013,u,.481,.554,.687,steel)
 }
}
// Concrete frame of the expansion in progress. Vertical cavities are
// open between the columns. The roof platform has no active markings.
// Corrugated hoarding follows the sloping construction site. Every post
// belongs to one sheet, including in the low-detail batch.
export function siteFence(g,F,d,detail){
 const x=10.699,z=.031,X=10.773,Z=-77.498
 const line=F.compose((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x))
 const width=Math.hypot(X-x,Z-z),n=24,h=2.24
 fittedFence(g,d,F,x,z,X,Z,n,h,(i,t0,t1)=>{
    const a=width*(t0-.5),b=width*(t1-.5),u=(a+b)*.5
    const [vx,,vz]=line.P(u,0,0),y=d.drawY(vx,vz)-g.base
    line.box(u,y-.248,0,b-a-.013,h+.248,.076,0x7f888b,-32)
    if(!detail)return
    line.box(a,y-.231,.056,.091,h+.352,.123,steel)
    line.box(u,y+h,.015,b-a,.046,.129,0x9ca5a5)
    if(i===2||i===15)line.panel(u,y+1.35,.129,1.416,.409,0xffffff,d.hospitalNames.site)
 },{radius:.086,strength:.9})
}
export function expansion(g,F,d,detail){
 siteFence(g,F,d,detail)
 let A=F.compose(-4.889,-35.928,-.003),w=28.995,t=82.791,r=w*.5,h=29.923
 const P=(u,y,v)=>A.P(u,y,v)
 for(let i=0;i<7;i++){
    let y=2.197+i*4.186
    A.box(0,y-.244,0,w,.278,t,gray)
    if(detail)g.quad(P(-r,y-.244,-t*.5),P(r,y-.244,-t*.5),P(r,y-.244,t*.5),P(-r,y-.244,t*.5),19,0x82868a)
 }
 A.box(-1.447,-1.384,-.613,12.732,29.904,77.481,0x767777)
 A.box(-8.31,-.49,1.072,2.273,30.091,75.151,0x666969)
 for(let s of [-1,1]){
    let B=A.compose(r*s,0,-s*pi*.5)
    for(let i=0;i<6;i++){
       let y=2.179+i*4.187
       B.panel(0,y,.029,t,1.202,concrete,-34,t/5,.296)
       B.panel(0,y+3.628,.024,t,.548,concrete,-34,t/5,.132)
       let n=20
       if(!detail)B.panel(0,y+1.191,-.39,t,2.481,0x3e4448)
       each(-t*.5,t*.5,n,(x,j,a)=>{
          let W=j<=1||j>=n-2||j===9?2.871:1.021
          B.box(x-a*.5,y+.968,-.224,W,2.793,.533,concrete)
          if(!detail)return
          B.box(x+.193,y+1.172,-.135,.268,2.553,.254,concrete)
          if(j%3===0)B.panel(x-a*.45,y,.049,.071,4.183,gray)
       })
    }
    B.box(0,-1.743,-.124,t,3.951,.276,0x6a7074,53)
    for(let i=0;i<6;i++)B.box(0,2.142+i*4.186,.066,t,.145,.218,0xa0a4a8)
    // Projecting corridor with a deep lintel on both longitudinal walls.
    B.box(0,14.379,.668,45.181,.481,1.635,steelDark)
    B.box(0,18.403,.672,45.164,.413,1.644,steelDark)
    B.panel(0,14.857,1.357,44.538,3.526,0x39464d,-22,14,1)
    if(detail)each(-22.315,22.315,18,x=>B.box(x,14.742,1.387,.138,3.961,.133,steel))
    let C=A.compose(0,t*.5*s,s===1?0:pi)
    let cols=Array.from({length:6},(_,i)=>[3.352+i*4.173,2.511,4,1.261,{columns:1,head:0,edge:.32,shadow:gray,ink:iron,shade:false}])
    elevation(g,C,-r,r,-1.327,27.227,cols,concrete,detail)
    for(let i=0;i<6;i++){
       C.panel(0,6.214+i*4.176,.062,2*r,.175,0xaaa9a4)
       for(let j=0;j<4;j++)C.panel((j-1.5)*7.019+.849,3.342+i*4.165,.047,.769,2.553,0x353942)
    }
 }
 A.box(.796,26.714,-.631,w-1.608,3.271,t-1.591,0xcac9c4)
 coping(g,A,.796,h,-.633,w-1.606,t-1.492,0xb0afac)
 A.box(.331,27.188,36.69,11.021,12.102,7.344,concrete)
 for(let j=0;j<4;j++)A.box(.331,29.153+j*2.941,36.69,11.067,.133,7.409,0xadaeac)
 A.box(.362,39.17,36.781,11.201,.168,7.494,0x8c939a)
 A.box(.298,29.668,11.136,11.211,4.684,42.817,concrete)
 A.box(-9.313,-1.631,-2.477,10.457,27.709,19.176,concrete)
 A.box(-9.327,26.093,-1.578,9.713,2.688,19.322,concrete)
 for(let x of [-4.732,.212,5.132,10.092])truss(A,x,29.988,-34.896,-10.318,detail)
 for(let z of [-33.842,-26.575,-18.477,-11.316]){
    A.box(4.379,33.987,z,24.554,.523,.341,steelDark)
    A.tube([3.288,30.201,z],[12.234,34.02,z],.234,concrete,4)
    A.tube([2.962,30.217,z],[-6.047,34.06,z],.221,concrete,4)
 }
 landingDeck(g,F,.906,34.897,-59.126,25.165,25.514,detail,false)
 if(!detail)return
 for(let j=0;j<5;j++){
    let x=j%2?7.334:-8.792
    plant(A,x,29.979,27.924-7.689*j,2,true)
    vent(A,x+1.902,29.913,27.929-7.689*j,.507)
 }
 // Temporary edge protection, hoist on the east wall and a protected
 // roll-off area. The shape stays inside the mapped service enclosure.
 let B=A.compose(r+.623,22.522,-pi*.5)
 for(let i=0;i<2;i++){
    let x=i*10.611-7.764
    for(let s of [-1,1])B.box(x+.72*s,1.137,.029,.144,29.242,.171,0x8d3c21)
    for(let j=0;j<17;j++){
       let y=1.162+j*1.697
       B.tube([x-.723,y,.041],[x+.718,y+1.697,.041],.044,0xb95326,4)
       B.tube([x+.723,y,.041],[x-.718,y+1.697,.041],.044,0xa94622,4)
       B.box(x,y+.096,.05,1.526,.128,.137,0x8c452e)
    }
    B.box(x,5.267+i*12.971,.184,2.236,2.361,.336,0xd78c38)
    B.panel(x,5.725+i*12.971,.361,1.897,1.516,0x413b32)
    for(let j=0;j<14;j++)B.panel(x-.82+j*.12,5.717+i*12.971,.379,.022,1.508,0xe2a451)
 }
 for(let s of [-1,1]){
    let Q=A.compose(13.836*s,-.732,-s*pi*.5)
    for(let h of [30.139,30.769,31.073])Q.box(0,h,.016,80.326,.048,.048,0xc4a356)
    for(let i=0;i<25;i++)Q.box(-40.164+i*3.342,29.946,.016,.047,1.214,.049,0xb59654)
 }

}
