// Single-storey hall at Górzyskowo 14. The parcel narrows from 35 m to
// 11 m between the airport-side lane and the factory boundary. The lidar
// distinguishes the membrane, a higher perimeter and separate plant.
import {frame,along} from './masonry.js'
import {face} from './shell.js'
import {openwork,each} from './gdanska-stone.js'
import {line,paving,underside} from './gorzHistoryLot.js'
import {overhead,surfacePatch} from './gorzHistoryMzkYard.js'
import {pipe} from './gorzHistoryOutdoors.js'
import {plant,vent} from './hospitals-fabric.js'
const F0=g=>frame(g,-1693,2306,.461)
const PI=Math.PI,R=PI/2,base=70.282,h=4.703,H=6.212,gate=1.659,door=2.561,
      bay=3.817,depth=14.317
const ink=0x30414d,blue=0x405e71,tin=0x84929a,panel=0xd4d8d8,white=0xe6e5df,ash=0xa5a39a,
      zinc=0xb7bdbe,smoke=0x586165,lead=0x3e4547,black=0x242726,rust=0xb0693a,
      red=0xb24536,amber=0xf2bc2e
function side(g,b,i){
 let p=b[3],a=2*i,e=(a+2)%p.length
 return [along(g,p[a],p[a+1],p[e],p[e+1]),Math.hypot(p[a]-p[e],p[a+1]-p[e+1])]
}
const trunks=[[-15.744,-11.869,-15.733,-6.443,6.972],[-15.733,-6.443,-14.116,-4.342,6.982],[-14.116,-4.342,-14.11,4.932,7.043],[-15.716,-1.757,-15.786,11.742,6.614],[-17.326,-3.591,-9.443,-3.594,7.573],[-9.443,-5.063,-9.443,4.947,7.083],[-9.443,-5.063,-7.411,-5.063,7.013],[-11.603,-2.441,-11.637,6.286,6.791],[-11.637,6.286,-7.983,6.338,6.809],[-7.537,-2.856,-7.537,-11.047,6.801],[-7.537,-11.047,-3.287,-11.078,6.774]]
const hvac=[[-13.302,-2.354,3],[-13.202,1.323,2],[-9.542,3.789,1]]
export function attachMagazyn(d){
 const b=d.buildings[66244],F=F0(null),[A]=side(null,b,1)
 b.origin=base;b[1]=h*10;b.pass=4.246
 // Follow the outer polygon exactly. A cut-in at the open loading door
 // makes the interior a real dead-end, with permanent rack faces either side.
 const wall=[...b[3].slice(0,4)]
 for(let [u,v] of [[-door,0],[-door,-.472],[-bay,-.472],[-bay,-depth],[bay,-depth],[bay,-.472],[door,-.472],[door,0]]){
   let [x,,z]=A.P(gate+u,0,v)
   wall.push(x,z)
 }
 wall.push(...b[3].slice(4))
 b.supports=[[wall]]
 for(let i=0;i<5;i++){
   let [C,w]=side(null,b,i)
   overhead(d,C,-w*.5,-.453,w*.5,.051,base,h-.034,H)
 }
 for(let [x,z,X,Z,y] of trunks){
   let C=F.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x)),w=Math.hypot(X-x,Z-z)
   overhead(d,C,-w*.5-.298,-.413,w*.5+.298,.413,base,h-.05,y)
 }
 for(let [x,z,n] of hvac)overhead(d,F,x-.921*n,z-.91,x+.921*n,z+.91,base,h-.007,7.616)
 line(d,A,-17.551,.261,-14.44,.261,.282,'podest')
 overhead(d,A,-18.445,-.022,-13.277,1.563,base,3.211,3.512)
 // A light concrete apron within the fenced lot. The ten-metre strip in
 // front of the shutter follows the service road gradient.
 surfacePatch(d,A,[-31.363,2.081,-22.106,.037,21.762,.037,28.299,-9.252,34.162,-6.843,37.051,-4.216,38.526,8.489,36.042,13.736,-26.883,15.567,-29.719,9.361],'#00ff00')
 surfacePatch(d,A,[gate-bay,.174,gate-bay,-depth,gate+bay,-depth,gate+bay,.174],'#00ff00')
}
function roller(A,x,detail,opened=false){
 for(let side of [-1,1]){
    let u=x+side*(door+.086)
    A.box(u,.028,-.104,.198,4.131,.401,ink)
    if(!detail)continue
    A.box(u,.164,.051,.172,1.254,.149,amber)
    for(let i=0;i<3;i++)A.box(u,.376+i*.389,.057,.179,.172,.165,black)
    A.box(u,1.557,.067,.175,.332,.177,red)
    A.panel(u,1.713,.167,.112,.127,white)
 }
 A.box(x,4.127,.126,door*2+.407,.223,.326,lead)
 if(opened){
   A.box(x,4.17,-2.645,door*2+.133,.136,4.662,tin)
   return
 }
 A.box(x,.042,-.193,door*2,4.128,.134,zinc)
 A.panel(x,1.824,-.107,4.912,.653,ink)
 if(!detail)return
 for(let j=1;j<10;j++)A.panel(x,.104+.394*j,-.092,door*2,.031,0x899397)
 for(let j=0;j<4;j++){
    let u=x+(j-1.5)*1.198
    A.panel(u,1.874,-.075,1.032,.547,0x485d69,-22)
    A.panel(u,1.895,-.061,.942,.032,panel)
 }
 A.box(x,.483,-.047,.374,.076,.064,lead)
}
function bundle(A,x,y,z,w,h,m,n=2){
 A.box(x,y,z,w,.136,.906,0x8e704c)
 A.box(x,y+.126,z,w-.093,h-.129,.821,m)
 for(let j=1;j<n;j++)A.box(x,y+.158+j*(h-.171)/n,z,w-.067,.019,.864,ash)
 for(let s of [-1,1])A.box(x+s*w*.343,y+.12,z,.051,h-.085,.846,white)
 A.panel(x,y+.251,z+.436,.371,.181,0xe3d7be)
}
function racks(g,d,A,detail){
 let C=A.compose(gate,0)
 // The inward rack edges coincide with the two side collision planes.
 for(let s of [-1,1]){
    let B=C.compose(s*(bay+.486),0,s===1?R:-R),x=-s*(depth+.379)*.5
    B.panel(x,-.282,-.67,depth-.362,4.876,0x939391,-61,7.983,1.18)
    B.box(x,1.189,.303,depth-.283,.197,.311,lead)
    B.box(x,1.238,.467,depth-.327,.074,.042,amber)
    if(!detail)continue
    each(-depth+.682,-.845,5,(z,i,span)=>{
       let u=s*z
       for(let k=0;k<2;k++){
           let y=1.281+k*1.358
           B.box(u,y,.317,span,.115,.193,rust)
           bundle(B,u,y+.124,-.026,span-.215,1.122,[0xb19a71,0xb7b6ac,0x978064][(i+k)%3],2+i%2)
       }
       B.box(u+s*span*.5,.128,.344,.093,4.051,.142,blue)
    })
    B.box(-s*(depth-.621),.379,.346,.097,3.766,.164,blue)
 }
 C.panel(0,-.418,-depth,9.031,4.928,0x979e98,-61,4.372,1.167)
 C.panel(0,1.308,-depth+.016,8.937,.322,ink)
 C.box(0,1.136,-depth+.042,7.827,.209,.204,amber)
 for(let x of [-3.265,-1.58,0,1.58,3.265])C.box(x,.428,-depth+.05,.152,1.093,.131,ink)
 for(let x of [-3.087,3.087])C.box(x,.027,-.242,1.142,4.251,.474,lead)
 underside(g,C,0,4.441,-depth*.5,9.797,depth+.167,0x656967)
 if(!detail)return
 // Rubber bump rail, paired red chevrons and an industrial door at the
 // back. The open bay stops at the steel rail even without the rack mesh.
 C.box(0,1.479,-depth+.041,1.513,2.273,.097,slate)
 C.panel(0,1.542,-depth+.113,1.361,2.121,0x8c9395,-61)
 C.panel(0,2.752,-depth+.128,.817,.483,ink,-22)
 C.box(.47,2.262,-depth+.163,.186,.046,.057,white)
 C.panel(0,3.862,-depth+.096,.885,.247,0x2a774d)
 C.panel(.04,3.892,-depth+.113,.129,.19,white)
 for(let s of [-1,1]){
    let u=s*2.166
    C.box(u,2.196,-depth+.029,1.836,.589,.104,white)
    for(let i=0;i<3;i++){
       let x=s*(1.744+.542*i)
       C.poly([[x,2.201,-depth+.105],[x-.36*s,2.491,-depth+.105],[x,2.777,-depth+.105],[x+.292*s,2.777,-depth+.105],[x-.061*s,2.491,-depth+.105],[x+.292*s,2.201,-depth+.105]],red)
    }
 }
 for(let i=0;i<23;i++){
    let x=(i-11)*.318
    C.poly([[x,1.139,-depth+.164],[x+.143,1.139,-depth+.164],[x+.291,1.34,-depth+.164],[x+.146,1.34,-depth+.164]],black)
 }
 for(let j=0;j<3;j++){
   let z=-1.145-4.535*j
   C.box(0,4.303,z,9.47,.138,.191,smoke)
   for(let s of [-1,1])C.box(2.883*s,4.199,z,.209,.078,2.146,0xffedcd,-19)
   if(j===0)continue
   let [X,,Z]=C.P(0,0,z)
   ;(g.bulbs??=[]).push({x:X,z:Z,y:g.base+3.872,radius:5.93,strength:.753})
 }
 for(let s of [-1,1])paving(g,d,C,s*2.381,4.121,s*2.381,-13.425,.105,19,0xe8c563,.106,.714)
}
function offices(g,d,A,detail){
 let x=-16.083
 A.box(x,.018,.341,3.654,.361,.712,ash)
 A.box(x,.341,.341,3.711,.072,.75,zinc)
 A.box(x,3.228,.693,5.102,.157,1.704,ink)
 A.box(x,3.381,.694,5.144,.1,1.73,tin)
 underside(g,A,x,3.221,.688,5.101,1.692,slate)
 if(!detail)return
 for(let t of [-1,1]){
   A.tube([x+t*2.367,3.998,.043],[x+t*2.367,3.411,1.321],.021,zinc,5)
   A.box(x+t*.091,1.361,-.023,.053,.881,.05,zinc)
   A.box(x+t*1.193,3.15,.823,.478,.071,.149,0xffe6c6,-19)
 }
 A.box(x-1.545,2.008,.143,1.142,.374,.106,ink)
 A.panel(x-1.545,2.027,.211,1.106,.328,0xffffff,d.gorzLabels.magOffice)
 A.box(x+1.465,1.611,.142,.113,.246,.112,slate)
}
const slate=0x626e74
function hallFace(g,d,A,w,detail){
 let l=-w*.5,r=w*.5,front=openwork(g,A,detail)
 front.recess(-16.083,.419,1.873,2.527,{depth:.165,columns:2,trans:.79,frame:ink,rim:blue,edge:.097})
 for(let [x,b] of [[-19.855,2.244],[-11.843,4.922]]){
   front.recess(x,1.157,b,1.811,{depth:.216,columns:x<-15?2:4,trans:.66,frame:ink,rim:blue,edge:.081})
   if(detail)A.box(x,1.029,.064,b+.298,.132,.276,slate)
 }
 for(let x of [gate-6.962,gate,gate+7.008,gate+14.112]){
   let open=x===gate
   front.recess(x,-.425,door*2,4.686,{depth:.284,frame:0,back:0,edge:.092,rim:blue})
   roller(A,x,detail,open)
   if(detail){
       A.box(x,4.963,.127,.724,.129,.312,smoke)
       A.box(x,4.899,.143,.657,.071,.258,0xffe5b3,-19)
       A.box(x,4.982,.127,.647,.113,.141,zinc)
   }
 }
 front.wall(l,r,-.72,H,panel,-32,2.776,2.774)
 A.panel(0,5.11,.036,w,.756,ink,-61,w/5.38,.146)
 A.panel(0,5.109,.054,w,.069,blue)
 A.box(-16.018,5.172,.142,6.452,.609,.117,ink)
 A.panel(-16.018,5.205,.218,6.328,.546,0xffffff,d.gorzLabels.g14)
 A.box(gate,5.163,.111,3.91,.598,.103,ink)
 A.panel(gate,5.186,.179,3.767,.539,0xffffff,d.gorzLabels.mag)
 offices(g,d,A,detail)
 if(!detail)return
 for(let x of [-21.433,-8.714,-1.774,5.144,12.213,20.938]){
   A.box(x,-.232,.026,.172,5.334,.104,blue)
   if(x< -8||x>20)pipe(A,x,H,.121,.189,slate)
 }
}
function mechanical(g,F,detail){
 for(let [x,z,n] of hvac){
    F.box(x,h,z,1.81*n,1.182,1.762,smoke)
    plant(F,x,h+1.146,z,n,detail)
 }
 for(let [x,z,X,Z,H] of trunks){
    let A=F.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x)),w=Math.hypot(X-x,Z-z)
    A.box(0,H-.812,0,w+.627,.812,.818,zinc)
    if(!detail)continue
    underside(g,A,0,H-.816,0,w+.624,.821,smoke)
    each(-w*.5,w*.5,Math.ceil(w/1.993),(u,i)=>{
      A.box(u,H-.843,0,.064,.884,.859,0x8d9597)
      if(i%2===0)A.box(u,h-.05,0,.117,H-h-.753,.317,tin)
    })
 }
 if(!detail)return
 for(let [x,z,y] of [[-15.741,-11.888,6.949],[-15.762,11.731,6.588],[-7.973,6.321,6.794],[-3.283,-11.058,6.752]]){
   F.box(x,h-.035,z,.781,y-h,.794,zinc)
   F.box(x,h,z,.873,.151,.917,tin)
 }
 for(let [x,z] of [[-6.044,.761],[-1.927,-8.708],[-2.441,-6.668],[20.26,-6.433],[19.941,-4.11],[20.881,-10.397],[-10.367,11.445]])vent(F,x,h,z,.239)
 for(let x of [-6.673,.517,7.78,15.473,22.435]){
    let a=-13.312,b=Math.min(21.33,9.68-(x-6.723)*.676)
    F.box(x,h+.013,(a+b)*.5,.044,.038,b-a,0x6a6d6c)
 }
}
export function magazyn(g,d,b,detail){
 let F=F0(g),p=b[3],top=[]
 for(let i=0;i<5;i++){
   let [A,w]=side(g,b,i)
   top.push([p[2*i],h,p[2*i+1]])
   if(i===1){
      hallFace(g,d,A,w,detail)
      racks(g,d,A,detail)
   }else{
      let W=openwork(g,A,detail)
      if(i===2){
         W.recess(2.979,.253,1.327,2.398,{depth:.115,columns:1,trans:.755,frame:ink,rim:blue,edge:.081})
         W.recess(-1.862,2.343,4.643,1.166,{depth:.215,columns:4,trans:0,frame:ink,rim:blue})
      }else if(i===4){
         for(let j=0;j<4;j++)W.recess((j-1.5)*7.341,3.373,5.021,.787,{depth:.144,trans:0,columns:5,frame:ink,rim:blue,edge:.057})
      }
      W.wall(-w*.5,w*.5,-.615,H,panel,-32,2.776,3.117)
      A.panel(0,-.176,.021,w,.589,slate)
      A.panel(0,5.109,.034,w,.763,ink,-61,w/6.487,.133)
      if(detail){
         for(let u=-w*.5+.317;u<w*.5;u+=10.461)pipe(A,u,H,.31,.138,tin)
         if(i===2){
           A.box(2.041,2.172,.196,.682,.713,.111,ink)
           g.quad(A.P(1.724,2.201,.261),A.P(2.373,2.201,.261),A.P(2.373,2.853,.261),A.P(1.724,2.853,.261),d.gorzLabels.mag14,0xffffff,.442,1,0,.279)
         }
      }
   }
   A.box(0,h-.065,-.246,w,H-h+.071,.447,ash)
   A.box(0,H-.068,-.207,w+.112,.095,.592,zinc)
 }
 face(g,[top],53,0x888787,5.641)
 mechanical(g,F,detail)
}
