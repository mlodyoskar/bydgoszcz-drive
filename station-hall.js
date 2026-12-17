// Bydgoszcz Główna. The upper glass block rests on a pair of exposed
// concrete piers above the terrace. The passenger hall, core and canopy
// have independent skins, with a transparent curtain wall on the concourse.
import {frame,lay} from './masonry.js'
import {each} from './gdanska-stone.js'
import {letters3d,stationClock} from './station-graphics.js'
const steel=0x465059, aluminium=0x929da2, rail=0xb3b6b5, carbon=0x262d35, black=0x151d27,
      pale=0xebe6d9, concrete=0xd6d0c3, navy=0x20385d, floor=0xdad7d0,
      amber=0xffdb94, cream=0xf3ebd7, signal=0xeed02b
const roof=25.517,bridge=14.912,terrace=7.626,ground=.539,west=-28.065,east=40.031,end=28.834
const front=13.785,rear=-13.924
const size=east-west,depth=front-rear
const tint=[0x697f8d,0x8293a5,0x8ea2ac,0x607583,0x586776,0x809394,0x738a98,0x8ea4b7]
export function stationFrame(g){return frame(g,-523.6,-1100.3,-.527)}
function sheet(g,F,x,y,z,w,h,color,clear=true){
 let a=x-w*.5,b=x+w*.5
 if(g.panes&&clear)g.panes.quad(F.P(a,y,z),F.P(b,y,z),F.P(b,y+h,z),F.P(a,y+h,z),19,color)
 else F.panel(x,y,z,w,h,color,-22)
}
function cladding(g,F,l,r,y,Y,detail,side=false){
 let w=r-l,h=Y-y,n=Math.max(2,Math.round(w/(side?1.654:1.591))),m=(l+r)/2
 if(!detail){
    F.panel(m,y,0,w,h,0x788e9e,-22,n,3)
    return
 }
 // The office façade has two narrow spandrels, double vertical joints at
 // service bays and long, irregularly staggered white LED bars.
 let levels=h>13?[y,y+3.307,y+5.661,y+6.742,y+9.548,y+10.69,bridge,Y]:[y,y+2.641,y+4.052,y+6.584,y+7.932,Y]
 let full=h>13
 for(let j=1;j<levels.length;j++){
    let H=levels[j],L=levels[j-1],s=H-L
    each(l,r,n,(x,i,u)=>{
      let t=(i*17+j*31+Math.floor(x*.75)+41)%8,c=tint[t]
      F.panel(x,L,0,u,s,s<1.6?0x505e69:c,-22)
    })
    F.box(m,H-.021,.015,w,.063,.071,carbon)
 }
 for(let i=0;i<=n;i++){
    let u=l+w*i/n
    F.box(u,y,.037,.067,h,.108,carbon)
    if(i>0&&i<n&&i%4===2){
       F.box(u-.363,y,.033,.052,h,.113,steel)
       F.panel(u-.183,y+.04,.009,.286,h-.136,0x28333d)
    }
    if(i>0&&i<n&&(i%4===1||i%4===3||i%13===0)){
       let start=([0,.146,.391,.078,.24,.477][(i*5)%6])*h
       let span=Math.min(h-start,.46*h+(i%7)*h*.031)
       F.box(u,y+start,.086,.153,span,.058,aluminium)
       F.panel(u,y+start+.032,.125,.127,span-.076,0xe2f3ff,-27)
    }
 }
 F.box(m,y-.022,.049,w+.087,.132,.191,black)
 F.box(m,Y-.097,.011,w+.124,.133,.188,black)
}
function envelope(g,F,detail){
 let mid=(west+east)/2,v=(front+rear)/2
 let T=F.compose(0,front),R=F.compose(east,v,-Math.PI/2),A=F.compose(0,rear,Math.PI),B=F.compose(west,v,Math.PI/2)
 cladding(g,T,west,east,bridge,roof,detail)
 cladding(g,A,-east,-west,bridge,roof,detail)
 cladding(g,B,-depth*.5,depth*.5,bridge,roof,detail,true)
 cladding(g,R,-depth*.5,depth*.5,-.692,roof,detail,true)
 cladding(g,T,end,east,-.699,bridge,detail)
 cladding(g,A,-east,-end,-.656,bridge,detail)
 // Slightly bronze soffit and the three recessed skylights beneath the bridge.
 F.poly([[west,bridge,rear],[east,bridge,rear],[east,bridge,front],[west,bridge,front]],0x716d68)
 F.poly([[west,roof,rear],[east,roof,rear],[east,roof,front],[west,roof,front]],0x989d9e,-32)
 for(let z of [-8.633,8.739]){
    F.pole(-14.694,terrace-.136,z,bridge-terrace+.184,.724,.709,concrete,detail?17:9,-37)
    F.pole(-14.694,bridge-.146,z,.156,.796,.791,aluminium,12)
 }
 letters3d(g,T,west+3.323,bridge-1.621,-.168,1.411,detail)
 stationClock(g,T,west+5.144,roof-1.716,.195)
 F.box(32.976,roof-.197,-1.481,9.277,1.753,21.418,0x9ea0a2,-32)
 F.box(-6.926,roof-.193,-1.213,11.72,1.814,6.192,aluminium,-32)
 if(!detail)return
 for(let i=1;i<16;i++){
   let x=west+2.281*i
   F.poly([[x,bridge-.019,rear],[x+.037,bridge-.019,rear],[x+.037,bridge-.019,front],[x,bridge-.019,front]],steel)
 }
 for(let j=-1;j<2;j++){
    let x=-6.813+j*4.156
    F.poly([[x-1.33,bridge-.031,-1.331],[x+1.33,bridge-.031,-1.331],[x+1.33,bridge-.031,1.331],[x-1.33,bridge-.031,1.331]],0x485b69,-22)
    F.box(x,bridge-.083,0,.057,.089,2.733,carbon)
    F.box(x,bridge-.078,0,2.718,.074,.066,carbon)
 }
 for(let x of [-10.241,-6.727,-3.212,32.929]){
    for(let z of [-3.033,.657]){
       F.pole(x,roof+1.582,z,.296,.91,.927,steel,12)
       F.poly(Array.from({length:12},(_,j)=>[x+.894*Math.cos(j*.523599),roof+1.857,z+.894*Math.sin(j*.523599)]),black)
       for(let j of [-1,0,1])F.box(x+j*.322,roof+1.834,z,.062,.105,1.526,aluminium)
    }
 }
 for(let z of [front-.286,rear+.286]){
   F.box(mid,roof+.017,z,size-.22,.314,.332,steel)
   F.box(mid,roof+.29,z,size-.15,.077,.398,aluminium)
 }
}
function fence(g,F,l,r,y,z,detail){
 let n=Math.max(1,Math.round((r-l)/1.971))
 F.box((l+r)*.5,y+1.115,z,r-l,.063,.074,aluminium)
 if(!detail)return
 each(l,r,n,(x,i,w)=>{
    sheet(g,F,x,y+.151,z,w-.019,.955,0x738e9b)
    F.box(x-w*.5,y,z-.02,.046,1.159,.062,steel)
 })
}
function deck(g,F,detail){
 let l=-40.071,r=end,w=r-l,m=(r+l)/2
 F.box(m,terrace-.376,0,w,.394,27.481,0xb6b8b7,53)
 F.poly([[l,terrace-.351,rear],[r,terrace-.351,rear],[r,terrace-.351,front],[l,terrace-.351,front]],0xbab9ad)
 F.box(m,ground-.672,0,w,.688,27.766,0xd4cac0,14)
 fence(g,F,l,r,terrace,front-.197,detail)
 fence(g,F,l,r,terrace,rear+.172,detail)
 fence(g,F.compose(l,0,Math.PI/2),-13.753,13.789,terrace,0,detail)
 if(!detail)return
 // Long glass-and-steel rooflights to the passenger hall below.
 for(let z of [2.713,-2.433]){
   F.box(-8.344,terrace+.018,z,20.72,.23,3.682,steel)
   F.poly([[-18.622,terrace+.259,z-1.773],[1.966,terrace+.259,z-1.773],[1.966,terrace+.259,z+1.773],[-18.622,terrace+.259,z+1.773]],0x688394,-22)
   each(-18.632,1.969,13,x=>F.box(x,terrace+.241,z,.068,.094,3.627,aluminium))
 }
 each(-38.674,24.403,7,(x)=>{
   for(let z of [-9.692,-3.02,3.02,9.692]){
      F.box(x,terrace-.529,z,6.124,.197,.193,0xffddb4,-19)
   }
 })
}
function core(g,F,detail){
 let l=6.032,r=end,w=r-l,m=(l+r)/2
 F.box(m,terrace+.011,0,w-.11,bridge-terrace,12.436,steel,-32)
 for(let s of [-1,1]){
    let z=s*11.023
    if(!detail){
       F.panel(m,terrace,z,w,bridge-terrace,0x58707c,-22)
       continue
    }
    F.box(m,terrace+.01,z,w,.173,.281,steel)
    F.box(m,bridge-.281,z,w,.221,.214,steel)
    each(l,r,13,(x,i,t)=>{
       let a=x-t*.5,b=x+t*.5
       let L=terrace+.072,Y=bridge-.087
       if(g.panes)g.panes.quad(F.P(a,L,z),F.P(b,L,z),F.P(b,Y,z+s*.667),F.P(a,Y,z+s*.667),19,0x839d9d)
       else F.panel(x,L,z,t,Y-L,0x677a7d,-22)
       F.tube([a,L,z],[a,Y,z+s*.667],.051,steel,4)
    })
    for(let j=1;j<4;j++)F.box(m,terrace+j*1.828,z+s*j*.166,w,.063,.079,steel)
    for(let j=0;j<20;j++){
       F.box(l+j*.477,terrace+j*.354,z-s*1.773,.481,.376,1.966,aluminium)
    }
    for(let q of [-1,1])F.tube([l,terrace+.999,z-s*1.773+q*.96],[l+9.312,bridge+.208,z-s*1.773+q*.96],.091,black,5)
    F.box(22.345,11.67,s*7.016,6.474,.167,.24,amber,-19)
 }
 let A=F.compose(l,0,Math.PI/2)
 for(let i=0;i<13;i++){
   let x=(i-6)*1.749
   A.panel(x,terrace,.041,1.733,bridge-terrace,i%3?0x729299:0x5e8082,-22)
   if(detail)A.box(x-.863,terrace,.083,.045,bridge-terrace,.105,carbon)
 }
 F.box(end,terrace,0,.226,bridge-terrace,depth,0x434956)
}
// Stainless rails follow the rise of each ramp or stair flight.
function railPair(F,a,b,n){
 let p=a.map((v,i)=>v+(i===1?.976:0)),q=b.map((v,i)=>v+(i===1?.976:0))
 F.tube(p,q,.038,rail,6)
 F.tube([p[0],p[1]-.37,p[2]],[q[0],q[1]-.37,q[2]],.025,aluminium,5)
 for(let j=0;j<=n;j++){
    let t=j/n
    F.pole(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2]),.986,.024,.025,rail,5)
 }
}
function entrance(g,F,detail){
 const z=front,level=ground+.03
 F.box(0,-.483,z+1.043,42.339,1.067,2.146,concrete,-34)
 for(let j=0;j<4;j++){
    F.box(0,-.671,z+2.139+j*.393,42.411,1.108-.154*j,.406,0xe3ded3,-34)
    if(detail)F.box(0,.387-j*.154,z+2.324+j*.393,42.468,.044,.052,aluminium)
 }
 if(!detail)return
 for(let x of [-20.67,-12.134,-4.062,4.062,12.134,20.67]){
   railPair(F,[x,level,z+1.111],[x,level-.661,z+3.683],3)
 }
 for(let j of [-1,1]){
    let a=-21.17,b=-34.883,v=z+1.092+j*.928
    railPair(F,[a,level,v],[b,level-.627,v],7)
 }
 F.poly([[-21.17,level,z+.168],[-21.17,level,z+2.089],[-34.906,level-.63,z+2.089],[-34.906,level-.63,z+.168]],concrete,-34)
 F.poly([[-21.17,level,z+2.089],[-21.17,-.625,z+2.089],[-34.906,-.625,z+2.089],[-34.906,level-.63,z+2.089]],0xb3afa9)
 // Suspended glass entrance canopies, with individual tension rods.
 each(-32.154,25.733,21,(x,i,w)=>{
   let l=x-w*.5,r=x+w*.5,Y=4.181
   F.box(l,Y,z+1.283,.072,.118,2.833,steel)
   F.tube([l,Y,z+2.496],[l,5.183,z],.024,aluminium,5)
   let points=[[l,Y,z],[r,Y,z],[r,Y,z+2.674],[l,Y,z+2.674]]
   if(g.panes)g.panes.quad(...points.map(t=>F.P(...t)),19,0x838f95)
   else F.poly(points,0x46535c)
   F.box(x,Y-.103,z+.873,.374,.088,.236,0xffefcc,-19)
 })
 F.box(-3.211,4.169,z+2.662,57.911,.106,.107,steel)
}

function doors(g,F,x,y,z,w,forwards){
 let n=4,h=2.919
 for(let j=0;j<=n;j++){
    let u=x+w*(j/n-.5)
    F.box(u,y,z,.097,h,.129,carbon)
    if(j<n){
       sheet(g,F,u+w*.125,y,z,w*.25-.082,h,0x697f88)
       for(let v of [.823,1.698])F.panel(u+w*.125,y+v,z+.066,w*.25-.065,.094,signal)
    }
 }
 F.box(x,y+h,z,w+.19,.279,.205,carbon)
 F.box(x,y+.033,z,w,.071,.149,aluminium)
 for(let s of [-1,1]){
    let u=x+s*w*.237
    F.disk(u,y+1.481,z+.072,.091,0xf2eecc,8)
    F.panel(u,y+1.457,z+.079,.132,.029,carbon)
 }
}
function frontGlass(g,R,l,r,detail,K,reverse=false){
 const h=terrace-.213,w=r-l,m=(r+l)/2
 if(!detail){
    R.panel(m,-.522,.029,w,h+.54,0x69808e,-22,27,2)
    return
 }
 let n=32,b=w/n
 let portals=reverse?[4,14,24]:[9,13,17,21]
 R.box(m,-1.694,-.037,w,ground+1.694,.194,steel)
 for(let j=0;j<n;j++){
    let a=l+j*b,x=a+b*.5
    R.box(a,.317,.057,.073,h-.238,.12,carbon)
    for(let [L,H] of [[3.661,5.386],[5.386,h]]){
       sheet(g,R,x,L,0,b-.035,H-L,0x71929e)
       R.box(x,H-.041,.051,b,.063,.089,carbon)
    }
    let gate=portals.find(k=>k===j||k+1===j)
    if(gate!==undefined){
       if(gate===j)doors(g,R,a+b,ground,.037,2*b-.101,!reverse)
       continue
    }
    sheet(g,R,x,ground,0,b-.02,3.126,j%2?0x587b86:0x657785)
    R.box(x,3.269,.044,b,.096,.092,steel)
    R.box(x,.648,.071,b,.063,.102,black)
    if(j%2===0)R.panel(x,1.583,.098,b,.048,0xc0ad61)
 }
 R.box(m,h-.026,.023,w,.211,.116,carbon)
 R.box(m,3.568,.066,w,.16,.154,carbon)
}
function endWall(g,F,detail,K){
 let R=F.compose(-40.073,0,Math.PI/2),w=depth
 let y=ground+.03
 if(!detail){
    R.panel(0,-2,.033,w,9.633,0x506671,-22,14,2)
    return
 }
 R.box(0,-4.682,-.036,w,ground+4.676,.261,steel,-32)
 each(-w*.5,w*.5,14,(x,i,b)=>{
    if(i===6)doors(g,R,x+b*.5,y,.039,b*2-.061,true)
    else if(i!==7)sheet(g,R,x,y,0,b,4.631,0x71868b)
    R.box(x-b*.5,y,.044,.089,4.663,.137,carbon)
 })
 R.box(0,5.11,0,w,2.526,.184,steel)
 for(let j=0;j<20;j++)R.box(0,5.147+j*.127,.131,w,.044,.129,aluminium)
 R.box(0,3.561,.45,w*.782,.082,1.473,steel)
 for(let s of [-1,1]){
   R.box(s*(w*.5-.266),.351,.044,.533,7.23,.292,concrete)
   R.box(s*(w*.5-.33),1.534,.18,.114,5.136,.048,0xf2f9fd,-27)
 }
 F.box(end-.062,-2.61,0,.434,10.43,27.633,carbon)
}
// Concourse furniture — benches, departure displays, ticket vending
// kiosks and partitioned retail counters, seen through the glazed entrance.
function bench(F,x,y,z){
 for(let q of [-1,1]){
   F.box(x+q*1.12,y,z,.066,.486,.466,steel)
   F.box(x+q*1.12,y+.322,z-.208,.066,.568,.069,steel)
 }
 for(let j=0;j<4;j++)F.box(x,y+.433,z+(j-1.5)*.11,2.971,.078,.099,0x976f48)
 for(let j=0;j<3;j++)F.box(x,y+.612+j*.124,z-.217,2.964,.101,.083,0x936a42)
}
function display(g,F,x,y,z,K,one){
 F.box(x,y,z,4.144,2.317,.169,black)
 F.panel(x,y+1.844,z+.094,4.002,.398,0xffffff,one?K.arrival:K.departure)
 for(let j=0;j<6;j++){
   let c=one?0xf3ebbb:0xe9a44e,v=y+.215+j*.263
   F.panel(x-1.468,v,z+.098,.671,.061,c,-19)
   F.panel(x-.218,v,z+.096,1.48-.143*(j%3),.062,c,-19)
   F.panel(x+1.211,v,z+.094,.238,.068,pale,-19)
   F.panel(x+1.689,v,z+.097,.158,.068,amber,-19)
 }
 for(let s of [-1,1])F.box(x+s*1.653,y+2.291,z,.044,terrace-y-2.612,.044,steel)
}
function lobby(g,F,K){
 for(let x of [-35.716,-28.227,-20.004,-12.893,-4.889,3.171,11.115,19.132,26.224]){
   for(let z of [-8.44,8.269]){
     F.pole(x,ground,z,terrace-ground-.341,.238,.233,concrete,9)
     F.pole(x,ground,z,.262,.312,.312,steel,9)
   }
 }
 for(let side of [-1,1]){
    let C=F.compose(-4.815,0,side>0?0:Math.PI)
    for(let [x,key] of [[-25.794,'retail'],[-16.361,'market'],[9.866,'info'],[17.963,'ticket'],[26.697,'coffee']]){
       let m=key==='ticket'?navy:key==='market'?0x218349:key==='retail'?0x9a3531:0x71533e
       C.box(x,ground,.453,7.877,4.927,.821,0x776b5e)
       C.box(x,ground,2.811,7.82,1.083,1.438,0xb49982)
       C.box(x,ground+1,2.887,7.939,.091,1.534,pale)
       C.box(x,3.46,2.98,7.992,.736,1.338,m)
       C.panel(x,3.517,3.661,5.358,.61,0xffffff,K[key])
       C.box(x,3.399,3.417,7.87,.079,.186,0xffddb4,-19)
       for(let j=-1;j<2;j++){
          C.box(x+j*2.293,1.619,3.086,.511,.547,.126,carbon)
          C.panel(x+j*2.293,1.749,3.159,.399,.316,0x61879e,-19)
          C.box(x+j*2.28,1.942,.923,1.996,.724,.139,0x9a7958)
       }
    }
    for(let x of [-24.713,-20.633,13.418,17.114,21.943])bench(C,x,ground+.006,8.026)
    display(g,C,-1.822,3.211,6.927,K,true)
    display(g,C,2.486,3.211,6.927,K,false)
    C.box(0,3.337,11.96,4.217,.592,.154,navy)
    C.panel(0,3.393,12.045,4.109,.486,0xffffff,K.platform)
    for(let x of [-27.319,12.283,19.822,27.941]){
       C.box(x,ground,10.817,.926,1.981,.68,navy)
       C.box(x,1.514,11.169,.719,.769,.086,black)
       C.panel(x,1.616,11.225,.547,.583,0x85bad9,-19)
       C.box(x,1.283,11.233,.688,.073,.324,aluminium)
       C.panel(x,2.301,11.199,.656,.205,0xffffff,K.pkp)
    }
 }
 // Stair flights from the gallery with silver handrails.
 for(let s of [-1,1]){
   let z=s*5.521,x=11.172
   for(let j=0;j<21;j++)F.box(x+j*.57,ground+j*.305,z,.583,.316,2.217,rail)
   for(let q of [-1,1]){
     F.tube([x-.213,ground+.968,z+q*1.06],[x+11.638,ground+7.328,z+q*1.06],.069,carbon,5)
     F.poly([[x-.241,ground,z+q*1.06],[x-.241,ground+.972,z+q*1.06],[x+11.633,ground+7.342,z+q*1.06],[x+11.633,ground+6.437,z+q*1.06]],steel)
   }
 }
}
export function hall(g,d,detail){
 let F=stationFrame(g),K=d.stationSigns||{}
 envelope(g,F,detail)
 deck(g,F,detail)
 core(g,F,detail)
 entrance(g,F,detail)
 frontGlass(g,F.compose(0,front),-40.073,end,detail,K)
 frontGlass(g,F.compose(0,rear,Math.PI),-end,40.073,detail,K,true)
 endWall(g,F,detail,K)
 if(!detail)return
 lobby(g,F,K)
 let [a,,b]=F.P(-40.087,0,17.604),[c,,e]=F.P(40.071,0,17.604)
 lay(g,d,a,b,c,e,7.383,.071,14,0xe6e1d6,2.782,1.144)
}
