import {legacy,site} from './focusHeritage.js'
import {lobby} from './portals.js'
import {lettering} from './villaText.js'
import {frame,along,lay} from './masonry.js'
import {TAU,lerp,rng} from './util.js'
import {cafePart} from './cafeFurniture.js'
import {markPart} from './fittings.js'
import {crownTree} from './orchard.js'
export function focusMall(g,shade,d,b,detail,f){
 const i=b.index
 if(i===935||i===47058){
   // Share the precise supports and headroom with the vehicle solver.
   lobby(g,b,{},d,detail)
   if(i===935)main(g,d,b,detail,f)
   return true
 }
 if(i===23423||i>=930&&i<=934){legacy(g,d,b,detail);return true}
 return false
}
import {illuminated,storefront,atrium,climateRack,roofLantern} from "./commercial.js"
import {sprays} from "./wood.js"
const graphite=0x32353a,lead=0x54585f,charcoal=0x262727,concrete=0xdedddb,white=0xf8f8f5
const blade=0x9ba2a7,zinc=0xd0d5da,warm=0xeee7d9,copper=0xd49329,blue=0x123762
const red=0x8e3023,redBrick=0xf2dad0,shadow=0x241d1b,glass=0x5c7583
const deck=9.248,base=36
function bulb(g,F,x,y,z,s=.686,r=6.01){
 let [X,,Z]=F.P(x,y,z)
 ;(g.bulbs??=[]).push({x:X,z:Z,y:y+base,old:true,radius:r,strength:s})
}
function blend(F,A,B,C,D){
 let H=F.compose(.5*(A+C),.5*(B+D),Math.atan2(D-B,C-A))
 H.w=Math.hypot(C-A,D-B)
 return H
}
function west(g,P,detail){
 // Perimeter transitions between the historic line of the street,
 // covered parking structure and recessed delivery court.
 let boundary=[[-43,-109.09],[-43.681,-77.723],[-37.006,-77.544],[-36.736,-54.499],[-42.109,-53.919],[-42.296,-43.893],[-52.319,-43.629],[-52.738,-14.781],[-48.781,-14.533],[-49.023,7.991],[-72.392,8.398],[-75.944,16.798],[-75.52,130.493],[-59.213,130.087],[-58.236,90.611]]
 for(let j=1;j<boundary.length;j++){
    let E=blend(P,...boundary[j-1],...boundary[j]),{box,w}=E
    let h=j<8?20.47:j<11?15.941:10.641
    E.panel(0,deck,-.009,w,h-deck,concrete,-37,w/3.5,(h-deck)/3.5)
    box(0,h-.134,-.026,w,.261,.289,blade)
    if(j>=11)continue
    for(let i=0;i<Math.floor(w/6.461);i++){
       let x=.79+i*6.461-w/2
       box(x,deck,.094,.253,h-deck,.274,blade)
       if(detail)box(x+.076,deck,.094,.067,h-deck,.309,zinc)
    }
 }
 for(let [L,R] of [[0,8],[6,10],[9,15]]){
    let h=L===0?20.453:L===6?15.956:10.687
    let pts=boundary.slice(L,R)
    if(!L)pts.push([-33,-40.363],[-32,-109.033])
    if(L===6)pts.push([-31.989,8.337],[-32,-40.468])
    P.poly(pts.map(([x,z])=>[x,h,z]),0x969493,-32,7.121)
 }
 let U=P.compose(-67.395,130.594)
 // The line of the shared delivery passage stays open. It is also
 // present in the collision map, including the angled entrance.
 U.box(0,8.863,-.244,16.458,1.899,.739,redBrick,-30)
 for(let s of [-1,1]){
    let w=s>0?7.833:4.999
    U.box((s>0?4.219:-5.612),.352,-.197,w,8.711,.481,redBrick,-30)
    for(let j=0;j<4;j++)U.box(s>0?4.227:-5.612,.8+1.771*j,.087,w,.068,.096,shadow)
 }
 U.box(-1.589,6.182,.023,3.682,2.964,.351,graphite)
 illuminated(g,U,"DOSTAWY",-1.594,7.724,.304,3.224,.81,white,lead,detail)
}
function signFrame(g,F,w,detail,entrances=true){
 const {box,tube}=F
 let h=21.197,start=15.679
 box(0,h-.195,-.306,w,.23,.893,graphite)
 box(0,start,-.211,w,.432,1.462,graphite)
 box(0,start+.473,-.414,w,4.432,.395,0x949390,-32)
 box(0,h-.645,-.637,w,.438,1.576,lead)
 const n=Math.ceil(w/3.6),span=w/n
 for(let j=0;j<=n;j++){
    let u=w*(j/n-.5)
    box(u,start,.034,.113,h-start,.138,lead)
    if(!detail)continue
    box(u,start,.077,.061,h-start,.142,blade)
    if(j===0)continue
    tube([u-span,start+.273,-1.276],[u,h-.911,-.319],.071,blade,4)
    if(j%2===0)tube([u,start+.079,-.112],[u,start+.157,-2.678],.111,lead,4)
 }
 if(!detail)return
 for(let j=0;j<9;j++)box(0,16.341+j*.431,-.128,w,.038,.071,j%2?zinc:blade)
 for(let [x,W,t,c,b] of entrances?[[-58.413,9.087,"FOCUS",white,blue],[-27.726,17.392,"RESERVED",white,graphite],[1.943,12.948,"FOCUS",white,blue],[25.213,26.721,"CINEMA CITY",0xff562e,charcoal],[55.491,26.959,"MEDIA EXPERT",0xf5bd30,graphite]]:[[24.127,14.697,"FOCUS",white,blue],[-11.925,17.384,"CINEMA CITY",0xff542c,graphite],[69.571,16.453,"MEDIA EXPERT",0xfacf40,graphite]]){
    if(x-W*.5< -w*.5||x+W*.5>w*.5)continue
    if(t==="FOCUS"){
       F.disk(x,18.386,.313,2.523,lead,24)
       F.disk(x,18.386,.349,2.429,0x13588d,24,-20)
       lettering(g,F,t,x,17.838,.392,.986,c,.114,zinc,-20,4.281)
    }else illuminated(g,F,t,x,16.733,.334,W,3.056,c,b,detail,.128)
 }
}
function front(g,P,detail){
 const {box}=P
 let S=P.compose(0,90.727,-.003)
 // Vary the recess at the red piers, the secondary clerestory and the
 // two main transparent vestibules. The sign deck sits on metal trusses.
 for(let [l,r] of [[-58.31,-50.713],[-36.674,17.013],[31.493,95.114]]){
   let W=r-l,N=Math.max(2,Math.round(W/4.86))
   let F=S.compose((l+r)*.5,0)
   F.box(0,-.153,-.491,W,15.945,1.071,redBrick,-30)
   F.box(0,1.381,.131,W,3.187,.301,concrete,-37)
   F.box(0,4.542,.182,W,.236,.396,blade)
   F.box(0,12.799,.144,W,.223,.412,lead)
   F.box(0,13.094,.019,W,2.29,.135,redBrick,-30)
   F.box(0,15.313,.154,W,.41,.632,lead)
   for(let j=0;j<N;j++){
     let x=(j+.5-N/2)*W/N,A=W/N
     F.box(x,4.839,.072,A-.281,7.886,.216,graphite)
     for(let i=0;i<2;i++)F.panel(x,4.924+3.912*i,.21,A-.423,3.699,glass,-21,3,1)
     F.box(x,8.634,.319,A-.171,.233,.185,lead)
     F.box(x-A*.5,0,.423,.244,13.294,.631,zinc)
     if(detail){
       for(let s of [-1,1])F.box(x+s*A*.167,4.761,.227,.072,7.979,.16,lead)
       F.box(x-A*.5,.221,.72,.166,12.901,.096,blade)
     }
   }
 }
 S.box(-46.623,10.81,-.167,8.291,4.769,1.282,0x919a9e,-32)
 for(let [l,r] of [[-50.713,-36.674],[17.013,31.493]]){
   let F=S.compose((l+r)*.5,2.13),W=r-l
   F.box(0,10.302,-.955,W,5.576,2.106,lead,-32)
   atrium(g,F,0,.658,0,W-.422,10.538,detail,3,2)
   for(let s of [-1,1]){
     F.box(s*(W*.5+.116),.117,-.872,.993,15.376,2.44,redBrick,-30)
     F.box(s*(W*.5+.116),.528,.405,.723,2.661,.26,lead)
     F.box(s*(W*.5+.146),14.949,-1.37,.978,.289,3.536,blade)
   }
   F.box(0,11.072,-.037,W,.697,.396,lead)
   F.panel(0,11.795,.137,W,2.317,shadow,-22,4)
   F.box(0,14.214,-.228,W,1.668,1.388,zinc)
   F.disk(0,8.128,.188,2.312,0x056493,22,-20)
   F.disk(0,8.128,.199,2.233,0x167daf,22,-20)
   lettering(g,F,"FOCUS",0,7.693,.218,.863,white,.117,zinc,-20,4.116)
   bulb(g,F,0,4.683,1.831,.962,6.016)
 }
 for(let [x,w] of [[-54.447,7.263],[-29.603,10.444],[49.369,5.722],[80.179,3.091]]){
    S.box(x,.237,.674,w,15.391,1.644,redBrick,-30)
    S.box(x,15.642,.664,w+.216,.207,1.81,blade)
 }
 for(let [j,t] of ["RESERVED","MANGO","EMPIK","CROPP","HOUSE"].entries())illuminated(g,S,t,-54.383,11.963-j*1.711,1.573,6.854,1.411,j===2?white:j===3?0x9edf60:j===4?0xff8275:white,j%2?0x323339:0x19191b,detail)
 signFrame(g,S.compose(18.367,.243),153.221,detail)
}
function parkingTower(g,F,detail){
 let {box}=F
 const w=16.633
 box(0,deck,-3.104,w,17.199,6.269,graphite)
 for(let s of [-1,1]){
    let x=s*(w/2-.543)
    box(x,5.118,.039,1.035,21.214,.602,lead)
    box(x,5.184,.357,.367,21.022,.177,graphite)
    // Keep both one-way lanes aligned with the two openings.
 }
 box(0,9.267,.079,w,1.133,.383,lead)
 box(0,10.504,.039,w-.681,15.058,.294,0x82919b,-22)
 for(let j=0;j<=16;j++){
    let x=.919*(j-8)
    box(x,10.613,.282,.076,15.2,.17,j%4?lead:graphite)
 }
 for(let y of [10.618,20.849,25.767,26.311])box(0,y,.225,w-.612,.369,.646,graphite)
 let shops=[
   [["MODA",0xbb1c25,white],["EMPIK",white,graphite],["DEALZ",white,0x186bae],["STEP ONE",graphite,white]],
   [["CARREFOUR",white,0x1c4f90],["INTERSPORT",red,white],["CROPP",0x71bc46,graphite],["BISTRO",0xfedb0c,0x465747]],
   [["HEBE",white,0xc1477a],["HOUSE",white,graphite],["PEPCO",0xffda4b,0x2160ac],["BIERHALLE",0xffcb51,0x382a1e]]
 ]
 for(let j=0;j<3;j++){
   let x=(j-1)*4.782
   for(let [i,[t,col,b]] of shops[j].entries()){
      illuminated(g,F,t,x,18.118-i*2.351,.397,4.416,1.628,col,b,detail)
   }
 }
 lettering(g,F,"FOCUS",0,22.08,.379,2.489,white,.233,blade,-20,10.348)
 if(detail){
    for(let x of [-4.431,2.613]){
       box(x,8.908,.068,4.216,.267,.129,copper)
       for(let k=-3;k<=3;k++)F.tube([x+k*.541-.09,8.933,.151],[x+k*.541+.107,9.122,.151],.087,graphite,4)
    }
 }
 let E=F.compose(-w*.5,-3.289,Math.PI*.5)
 for(let [i,name] of ["FOCUS","RESERVED","CROPP","ROSSMANN","BERSHKA","PULL BEAR"].entries()){
    illuminated(g,E,name,0,22.937-2.43*i,.118,5.936,1.721,i===3?0xe9604c:i===2?0x9ad838:white,graphite,detail)
 }
 bulb(g,F,0,12.364,1.653,.836,7.633)
}
function north(g,P,detail){
 const F=blend(P,83.146,-108.445,-43.052,-109.137),{box}=F
 const X=-54.756
 parkingTower(g,F.compose(X,.229),detail)
 box(7.958,deck,-1.946,110.611,11.002,4.022,0xd7d1c5,-37)
 box(7.958,6.109,-.231,110.578,3.591,.732,0x9b694c,-30)
 for(let j=0;j<3;j++){
   let x=[-27.74,7.447,43.364][j]
   box(x,6.365,-.042,32.161,9.726,.553,redBrick,-30)
   if(j===1)atrium(g,F,x,6.656,.594,15.698,8.962,detail,3,2)
   else{
     for(let i=0;i<8;i++){
        let u=x+(i-3.5)*3.544
        box(u,6.478,.073,3.13,8.944,.462,lead)
        F.panel(u,6.889,.321,2.459,6.19,glass,-21,2,2)
        F.panel(u,13.64,.327,2.476,1.521,0x9fa7ad,-21)
        box(u+.31,9.847,.38,.064,5.292,.11,graphite)
        box(u+1.428,6.41,.63,.184,9.478,1.024,blade)
     }
   }
   for(let s of [-1,1])box(x+16.187*s,5.888,.52,1.428,10.51,1.821,redBrick,-30)
   box(x,15.738,.098,33.472,.318,2.148,red)
 }
 for(let [x,t,c,b,w] of [[-32.376,"MEDIA EXPERT",0xfade3a,graphite,17.466],[-15.749,"STEP ONE",graphite,white,11.734],[3.834,"FOCUS",white,blue,11.61],[42.721,"RESERVED",white,graphite,14.711]])
   illuminated(g,F,t,x,16.789,.283,w,2.643,c,b,detail)
 box(8.012,19.906,.036,110.181,.374,.681,zinc)
}
function sideScreen(g,F,detail){
 let {box,w}=F,h=20.506,bottom=9.189
 box(0,bottom,-.469,w,7.166,.958,redBrick,-30)
 box(0,bottom-.072,.049,w,.281,.317,graphite)
 box(0,15.662,-.309,w,2.973,.715,graphite)
 box(0,h-.388,.116,w,.328,.476,graphite)
 let n=Math.round(w/4.288)
 for(let j=0;j<=n;j++){
    let x=w*(j/n-.5)
    box(x,bottom,.212,.109,h-bottom,.158,lead)
    if(j){
       let u=x-w/n*.5
       if(detail){
          F.tube([x-w/n,16.445,.061],[x,20.166,.094],.046,blade)
          for(let k=0;k<6;k++)box(u+(k-2.5)*w/n/6,bottom+.054,.166,.024,11.148,.021,lead)
       }
    }
 }
 if(detail)for(let y of [10.149,12.433,14.671,16.078,19.614])box(0,y,.181,w,.049,.097,lead)
}
function roof(g,P,detail){
 const {box}=P
 // Stepped rooftop with plant enclosures and access shafts at the
 // surveyed heights, including the raised projection over the cinema.
 P.poly([[-52.276,15.939,-40.12],[84.576,15.939,-40.304],[95.448,15.939,92.811],[-58.33,15.939,90.611],[-58.333,15.939,8.314],[-48.788,15.939,8.042]],0xbcbebd,53,5.946)
 box(15.91,15.8,-74.033,117.961,4.629,68.793,0x939594,-32)
 box(15.91,20.447,-74.037,118.182,.13,68.862,0xb9b8b2,53)
 P.poly([[74.801,16.213,-108.14],[82.973,16.213,-108.14],[84.75,16.213,-40.069],[74.671,16.213,-40.069]],lead,53)
 for(let u of [-48.993,78.833])box(u,15.826,23.41,6.193,1.193,127.886,0xa9a5a1,-32)
 if(!detail)return
 for(let u of [-18.432,14.644,49.034]){
   roofLantern(g,P,u,15.947,30.002,4.247,98.446,true)
   for(let v of [-26,17,48,75]){
     box(u,15.79,v,5.261,3.682,7.839,0xbab9b2,-32)
     box(u,19.414,v,5.659,.21,8.19,0x736e64,53)
   }
 }
 for(let z of [3.41,34.41,64.237])roofLantern(g,P.compose(13.71,z,Math.PI*.5),0,15.971,0,3.771,102.419,true)
 for(let i=0;i<6;i++)for(let j of [0,1,2])climateRack(P,-22.714+i*15.862,20.509,-91.512+j*15.639,detail,j===1?1.371:1.027)
 for(let i=0;i<8;i++){
   let x=-38+i*16.49
   climateRack(P,x,15.955,80.482,detail,.971)
   box(x,16.207,79.48,1.251,.378,8.973,zinc)
 }
}
function forecourt(g,d,P,detail,f){
 const xy=(u,v)=>{let [x,,z]=P.P(u,0,v);return [x,z]}
 // Follow the surveyed ground triangles at the shops and along the
 // pedestrian spine. Keep the adjacent delivery lane as an open tunnel.
 if(detail)for(let [x,z,X,Z,w] of [[-43.35,91.341,-43.1,130.921,12.734],[-40.718,98.854,82.33,98.381,13.805],[24.122,91.663,24.033,132.05,15.28],[80.116,94.494,79.86,124.144,14.016],[50.92,98.6,51.477,123.941,11.127],[15.211,125,-20.221,126.17,4.411]])lay(g,d,...xy(x,z),...xy(X,Z),w,.078,50,0xe6e1d7,3.549,1.38)
 // Blue-lit shop windows on the west return of the pedestrian passage.
 let W=P.compose(-58.139,110.686,-Math.PI/2)
 W.box(0,.271,-.027,39.632,5.22,.642,concrete,53)
 W.box(0,5.091,.118,39.619,.627,.816,graphite)
 W.box(0,6.494,-.172,39.629,2.798,.788,graphite)
 W.box(0,9.273,-.238,39.629,1.299,1.293,0xa19185,-32)
 for(let x of [-14.45,-4.88,4.928,14.621]){
    W.box(x,1.074,.119,9.322,3.79,.537,lead)
    W.panel(x,1.091,.415,9.283,3.671,glass,-21,5)
    if(detail)for(let i=-2;i<=2;i++)W.box(x+i*1.822,1.046,.485,.057,3.82,.121,blade)
    W.box(x,5.654,.163,9.333,.729,.112,0xa4a8ae)
 }
 for(let [i,t] of ["EMPIK","RESERVED","CROPP","HOUSE"].entries())illuminated(g,W,t,-14.442+i*9.671,7.112,.301,8.669,1.456,i===2?0x8cbe55:white,charcoal,detail)
 if(!detail)return
 for(let [x,z] of plaza){
   let [X,Z]=xy(x,z),Y=d.ground(X,Z)
   g.base=Y+.04
   const E=P.compose(x,z),first=g.count,flowers=f.count
   E.box(0,-.276,0,2.114,.793,1.891,0xb6aea7,-34)
   E.box(0,.501,0,1.791,.034,1.586,0x53463a,52)
   for(let s of [-1,1])E.box(s*1.169,.401,0,.427,.146,1.97,0xac7749,-33)
   for(let i=0;i<6;i++)sprays(f,X+Math.cos(i*1.047)*.562,Y+.565,Z+Math.sin(i*1.047)*.578,.791,.686,4,0xe6c6bd,i)
   markPart(g,first,E,0,0,"planter")
   markPart(f,flowers,E,0,0,"planter",null,g.base)
   // Street trees are rooted below the removable surround.
   const trunk=g.count,crown=f.count
   E.pole(0,-.179,0,.648,.117,.086,0xa08273,9,30)
   crownTree(g,f,P,x,.487,z,4.441,3.481,detail,0,0xdfeba9)
   markPart(g,trunk,E,0,0,"tree")
   markPart(f,crown,E,0,0,"tree",null,g.base)
 }
 g.base=base
}
const plaza=[[-45.809,120.234],[-45.799,111.182],[19.132,104.021],[28.549,113.521],[53.829,115.624]]
export function attachFocus(d){
 const P=site(null)
 function stop(x,z,X,Z,r,kind="galeria"){
    let [a,,b]=P.P(x,0,z),[c,,e]=P.P(X,0,Z)
    d.obstacle({x:a,z:b,X:c,Z:e,r,kind})
 }
 for(const [x,z] of plaza){
   const E=P.compose(x,z),[u,,v]=E.P(0,0,0)
   cafePart(d,E,"planter",.936,.874,.415,"donica",1.64)
   d.obstacle({x:u,z:v,r:.147,height:4.928,kind:"drzewo",woodRadius:.107})
 }
 stop(-58.064,91.13,94.888,90.696,.187)
 stop(-51.27,92.997,-36.181,92.874,.251)
 stop(16.481,92.717,32.198,92.651,.27)
 stop(-43.036,-109.393,67.876,-108.829,.411)
 stop(-57.874,91.099,-58.56,130.266,.128)
}
function main(g,d,b,detail,f){
 g.base=base
 let P=site(g)
 west(g,P,detail)
 front(g,P,detail)
 north(g,P,detail)
 ramp(g,P,d,detail)
 sideScreen(g,blend(P,95.309,92.769,84.421,-41.226),detail)
 sideScreen(g,blend(P,84.421,-41.226,83.019,-108.369),detail)
 signFrame(g,blend(P,95.309,92.883,84.421,-41.226),133.989,detail,false)
 roof(g,P,detail)
 forecourt(g,d,P,detail,f)
}
function ramp(g,F,d,detail){
 let {box}=F
 // Surveyed centrelines converge by about 2 m on the descent. All hazard
 // marks and the lane arrows are projected onto the actual road surface.
 for(let lane=0;lane<2;lane++){
   let x=lane?79.47:72.388,dx=lane?-2.831:-2.451
   let E=F.compose(x,-109.377,Math.PI),direction=lane?-1:1
   let label=lane?"WYJAZD":"WJAZD"
   illuminated(g,E,label,0,9.58,.04,4.056,.78,white,lane?0xa82320:0x186c9c,detail)
   E.box(0,8.782,.044,3.994,.119,.052,0xf2c85a,-20)
   E.box(0,8.643,.055,2.322,.051,.041,0xcacdd2)
   for(let q of [-1,1]){
     let a=q*1.643
     E.tube([a,8.847,.029],[a,9.584,.029],.037,graphite)
     E.box(a,9.092,.241,.374,.452,.333,graphite)
     E.disk(a,9.329,.431,.129,lane?0xfb3b27:0x31f8a5,9,-20)
   }
   for(let s of [-1,1]){
     let U=x+s*1.96
     box(U,5.104,-108.735,.164,3.958,.157,0xd18c2d)
     if(detail)for(let k=0;k<8;k++)box(U,5.971+k*.314,-108.772,.193,.109,.173,lead)
   }
   if(!detail)continue
   for(let j=0;j<7;j++){
     let z=-104.653+j*9.367
     let u=x+dx*(z+108)/68
     let H=8.91
     box(u,H,z,1.77,.093,.149,0xffedb5,-20,.038)
     box(u,H-.046,z,1.62,.067,.08,white,-20)
     bulb(g,F,u,H,z,.366,4.116)
     if(j%2)continue
     roadwayArrow(g,F,d,u,z,.034,direction)
   }
   roadwayArrow(g,F,d,x,-111.571,.027,direction)
 }
 for(let z of [-106.73,-80.687,-52.172]){
   let x=72.366-(z+108)*.036
   let B=F.compose(x,z,Math.PI)
   B.box(0,8.264,0,2.481,.579,.172,blue)
   lettering(g,B,"P",-.681,8.341,.091,.413,white,.027,zinc,-20)
   B.box(.285,8.517,.117,.897,.088,.048,white,-20)
   for(let s of [-1,1])B.tube([.121,8.555,.144],[.398,8.565+.16*s,.144],.032,white,4)
 }
}
function roadwayArrow(g,F,d,x,z,a,dir){
 let S=F.compose(x,z,a+(dir===1?0:Math.PI))
 let ground=(x,z)=>{let [u,,v]=S.P(x,0,z);return [u,d.drawY(u,v)+.085,v]}
 const c=0xe7e1cf
 for(let j=-1;j<1;j+=.657)g.quad(ground(-.162,j),ground(.162,j),ground(.162,j+.669),ground(-.162,j+.669),19,c)
 g.tri(ground(-.614,.943),ground(.614,.943),ground(0,1.944),19,c)
}
