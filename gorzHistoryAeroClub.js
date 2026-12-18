// Aeroklub Bydgoski, ul. Biedaszkowo 28d. The west range, secondary
// teaching wing, low watch room and workshop all retain their measured
// ground outlines. The lounge fittings are an interpretation.
import {along} from './masonry.js'
import {face} from './shell.js'
import {elevation,vent} from './hospitals-fabric.js'
import {lettering} from './hospitals-type.js'
import {support} from './gorzHistoryAeroHangar.js'
import {line,ground,paving,mass,underside,steps,flagStaff} from './gorzHistoryLot.js'
import {pipe,schoolLamp,lowBench} from './gorzHistoryOutdoors.js'
import {bikeStand,door} from './gorzHistorySchools.js'
import {cafePart} from './cafeFurniture.js'
import {markPart} from './fittings.js'
import {overhead,surfacePatch,parking} from './gorzHistoryMzkYard.js'
const PI=Math.PI,R=PI/2
const wall=0xe6d19c,sill=0xb9ac93,white=0xe9e9df,paper=0xdedbc8,gray=0xb1b5b4,
    dark=0x32393b,zinc=0x9ca5a6,steel=0x6f7a7b,rust=0x824c39,ridge=0x5d554b,
    blue=0x224870,red=0xad302c,green=0x408065,wood=0x7d5534
const west=F=>F.compose(-19.855,21.393,R-.01136)
const shop=F=>F.compose(-20.169,69.782,1.59022)
const shelter=F=>F.compose(-40.407,55.757,-.0027)
const staff=[[-11.91,-21.416,0,1],[-6.93,-21.258,.14,3],[-1.729,-21.417,PI,2],[1.637,-21.654,PI+.066,0]]
const vans=[[-35.226,74.528,-1.341,4],[-50.696,76.723,-1.404,4]]
function fixtures(g,d,F,site,detail){
 if(site===9060){
    let A=west(F)
    schoolLamp(g,d,F,-24.056,-5.585,5.981)
    schoolLamp(g,d,F,-24.295,36.132,5.764)
    lowBench(g,d,A,10.971,1.158,green)
    lowBench(g,d,A,-10.387,1.193,green)
    parking(g,d,F,staff,detail)
    const x=7.682,z=1.307
    if(!g)return line(d,A,x-1.153,z,x+1.153,z,.263,'stojak')
    let start=g.count,y=ground(d,A,x,z,g.base)
    bikeStand(A,x,y,z,4)
    markPart(g,start,A,x,z,'rack',null,g.base+y)
    if(detail){
       paving(g,d,F,-20.765,-3.324,-21.321,42.117,2.1,50,0xccc6bb,.031)
       paving(g,d,F,-20.549,20.231,-27.983,20.09,3.719,50,0xcac1b4,.038)
    }
 }else if(site===9062){
    parking(g,d,F,vans,detail)
    schoolLamp(g,d,F,-24.611,82.031,6.12)
 }
}
export function attachClub(d,F){
 let A=west(F)
 line(d,F,-15.685,-3.695,-14.442,-3.716,.704,'schody')
 line(d,A,-1.238,1.171,1.238,1.171,1.183,'schody')
 for(let x of [-3.535,3.535])line(d,A,x,1.886,x,1.886,.082,'filar')
 overhead(d,A,-3.835,-.026,3.835,2.173,70.28,3.097,3.598)
 // Narrow rooftop communications mast, 9.75 m above the local datum.
 let [x,,z]=F.P(-10.071,0,22.341)
 d.obstacle({x,z,r:.19,y:74.711,height:5.31,kind:'maszt'})
 surfacePatch(d,F,[-25.22,-24.53,3.734,-25.72,3.879,-14.38,-23.741,-14.06],'#00ff00')
 surfacePatch(d,F,[-27.285,16.524,-19.188,16.27,-18.439,27.26,-26.825,26.618],'#00ff00')
 A=shop(F)
 d.buildings[9062][1]=39
 line(d,A,-7.639,1.028,-6.955,1.028,1.029,'schody')
 line(d,A,.316,3.415,.316,3.415,.144,'filar')
 line(d,A,9.183,3.415,9.183,3.415,.144,'filar')
 line(d,A,1.391,.871,8.925,.871,.827,'magazyn')
 overhead(d,A,.037,-.047,9.483,3.7,70.24,2.987,3.814)
 surfacePatch(d,F,[-28.486,69.148,-19.343,69.133,-19.258,79.136,-28.101,78.982],'#00ff00')
 A=shelter(F)
 const b=d.buildings[38120]
 b[1]=27;b[2]=1;b.rise=1.48;b.pass=2.416;b.origin=70.28
 b.supports=[]
 for(let a of [-3.521,3.521])for(let t of [-3.312,3.312]){
    b.supports.push(support(A,a-.122,t-.122,a+.122,t+.122))
 }
 // The two long seats bolt to the picnic table's trestle frame.
 for(const x of [-2.424,2.424])cafePart(d,A.compose(x,0,R),"bench",.713,.849,.761,"stół",.61)
 for(let site of [9060,9062])fixtures(null,d,F,site)
}
function windowBand(g,A,l,r,n,detail,wall){
 elevation(g,A,l,r,-.693,4.264,n?[[1.215,1.859,n,1.058,{head:0,ink:white,edge:.184,columns:1,sides:.18,shadow:0x9a8b6f}]]:[],wall,detail)
}
function porch(g,d,F,detail){
 const A=west(F)
 steps(g,A,0,.057,4.328,.448,2,1.513,0xc2b7a3,steel)
 A.box(0,.226,.055,3.227,2.821,.173,blue)
 for(let s of [-1,1]){
    let x=s*1.277
    A.panel(x,.492,.159,.604,2.441,white)
    A.panel(x,.561,.168,.485,2.281,0x4a5861,-21)
    A.box(3.535*s,-.283,1.886,.119,3.452,.127,white)
    A.tube([3.535*s,2.621,1.886],[3.535*s,3.176,1.157],.058,steel,4)
    A.tube([3.535*s,2.673,1.886],[2.943*s,3.156,1.886],.054,steel,4)
    if(detail)flagStaff(A,s*3.298,3.616,1.671,s)
 }
 door(A,0,.445,.187,1.932,2.495,white)
 A.box(0,3.113,1.077,7.672,.183,2.189,steel)
 underside(g,A,0,3.113,1.077,7.67,2.19,0xcac9be)
 A.box(0,3.063,2.168,7.757,.552,.159,blue)
 A.panel(0,3.109,2.256,5.662,.461,0xffffff,d.gorzLabels.club)
 A.box(0,3.571,2.149,7.78,.086,.2,zinc)
 for(let s of [-1,1]){
    let E=A.compose(3.754*s,1.112,-s*R)
    E.box(0,3.1,0,2.166,.484,.133,blue)
    E.panel(0,3.164,.077,1.788,.339,0xffffff,d.gorzLabels.airOffice)
 }
 A.panel(-1.999,2.124,.068,.771,.47,0xffffff,d.gorzLabels.b28)
 A.box(2.306,1.338,.093,1.054,.943,.13,white)
 A.panel(2.306,1.381,.172,.966,.87,0x35485a)
 if(detail){
    for(let i=0;i<3;i++)A.panel(2.017+i*.291,1.644,.18,.263,.421,0xcccac1)
    for(let x of [-.899,.899]){
       A.pole(x,3.091,1.19,.084,.144,.139,0xe5d5ad,7,-19)
       A.pole(x,3.082,1.19,.016,.009,.139,0xe5d5ad,7,-19)
    }
    let [x,,z]=A.P(0,0,1.036)
    ;(g.bulbs??=[]).push({x,z,y:g.base+3.066,old:false,radius:5.891,strength:.752})
 }
}
function pyramid(g,A,w,t,eave,top,m,detail){
 for(let s of [-1,1]){
    let q=A.P(0,top,0),P=A.P
    for(let [x,z,X,Z] of [[-w,s*t,w,s*t],[s*w,-t,s*w,t]]){
       g.floor(P(x,eave,z),P(X,eave,Z),q,53,m,3.681)
       A.tube([x,eave,z],[X,eave,Z],.081,ridge,4)
       if(!detail)continue
       A.tube([x,eave,z],[0,top,0],.047,steel,4)
       for(let j=1;j<5;j++){
          let u=x+(X-x)*j/5,v=z+(Z-z)*j/5
          A.tube([u,eave,v],[0,top,0],.022,ridge,4)
       }
    }
 }
}
function watchRoom(g,d,F,detail){
 let A=F.compose(-17.935,22.365,-.017)
 mass(g,A,0,4.282,0,3.854,.867,4.398,wall)
 for(let [B,w,n] of [[A.compose(-1.928,0,R),4.398,4],[A.compose(1.928,0,-R),4.398,3],[A.compose(0,-2.199,PI),3.857,3],[A.compose(0,2.199),3.857,3]]){
    let l=w*.5,h=1.538
    let mat=detail&&g.panes?g.panes:g
    mat.quad(B.P(-l,5.115,-.044),B.P(l,5.115,-.044),B.P(l,5.115+h,-.044),B.P(-l,5.115+h,-.044),-22,0x527185,n,1)
    for(let y of [5.046,6.572])B.box(0,y,-.041,w+.124,.122,.152,white)
    for(let i=0;i<=n;i++)B.box(w*(i/n-.5),5.099,-.026,.091,h,.124,white)
    B.box(0,4.973,.038,w+.171,.071,.203,zinc)
    if(detail){
       B.box(0,6.322,-.029,w,.054,.084,white)
       B.box(0,6.647,.122,w+.391,.128,.35,ridge)
    }
 }
 A.box(0,6.65,0,4.413,.094,4.981,steel)
 underside(g,A,0,6.658,0,4.417,4.975,0xd3cdbc)
 pyramid(g,A,2.272,2.55,6.724,7.267,0x747c7c,detail)
 if(detail){
    // Desk in the glazed lookout, facing the airfield.
    let B=A.compose(-1.109,0,R)
    B.box(0,5.301,0,3.838,.128,.831,wood)
    for(let x of [-1.078,.097,1.191]){
       B.box(x,5.425,.019,.113,.351,.127,steel)
       B.box(x,5.639,.068,.671,.421,.099,dark)
       B.panel(x,5.686,.133,.547,.281,0x4b6459,-26)
       B.box(x,5.431,-.217,.526,.019,.123,steel)
       B.box(x,5.103,-.73,.516,.123,.518,blue)
       B.box(x,5.159,-1.008,.513,.663,.169,blue)
    }
    B.box(0,6.592,-.621,1.471,.071,.428,0xe8dfc7,-19)
    let [x,,z]=B.P(0,0,-1.149)
    ;(g.bulbs??=[]).push({x,z,y:g.base+6.186,old:false,radius:3.631,strength:.827})
 }
 // Receiver mast on the low wing at its actual high point in the DSM.
 let C=F.compose(-10.071,22.341)
 C.pole(0,4.448,0,3.983,.082,.054,zinc,7)
 C.pole(0,8.407,0,1.332,.042,.022,white,6)
 C.pole(0,9.718,0,.065,.037,.023,red,6,-28)
 if(detail){
    for(let i=0;i<3;i++){
       let B=C.compose(0,0,i*PI*2/3)
       B.tube([0,4.671,1.352],[0,7.741,0],.013,zinc,4)
    }
    C.box(0,7.852,0,1.474,.062,.047,steel)
    for(let x of [-.653,-.356,-.105,.223,.521,.674])C.box(x,7.87,0,.018,.021,.897-.315*x,zinc)
 }
}
export function club(g,d,F,b,detail){
 const roof=d.shape(b).roof[0],p=roof[0]
 face(g,roof,53,0x929596,4.844)
 for(let [i,j] of [[8,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]]){
    let [x,h,z]=p[i],[X,H,Z]=p[j],A=along(g,x,z,X,Z),w=Math.hypot(X-x,Z-z),l=-w*.5,r=w*.5
    if(i===8){
       let a=l
       for(let [end,n] of [[-16.514,3],[-14.482,0],[-10.03,3],[-6.436,2],[-1.723,3],[5.87,0],[10.688,3],[16.071,3],[r,4]]){
          windowBand(g,A,a,end,n,detail,wall)
          a=end
       }
       A.box(-15.512,.062,.037,1.293,2.996,.081,white)
       A.panel(-15.512,1.194,.091,1.071,1.781,0x3e4b54,-22)
       if(detail)A.box(-15.892,1.174,.151,.234,.031,.087,steel)
    }else if(i===7){
       windowBand(g,A,l,-1.371,2,detail,wall)
       windowBand(g,A,-1.371,1.371,0,detail,wall)
       windowBand(g,A,1.371,r,2,detail,wall)
       A.box(0,.074,.182,2.463,3.061,.428,blue)
       door(A,0,.278,.41,1.886,2.678,white)
       A.box(0,.027,.69,2.642,.244,1.419,sill)
       A.box(0,3.111,.556,3.108,.111,1.188,steel)
       underside(g,A,0,3.111,.556,3.108,1.187,white)
       if(detail)lettering(g,'AEROKLUB',u=>[A.compose(u,0),3.488,.078],4.692,.499,blue,detail,.066,27)
       else A.panel(0,3.456,.073,4.496,.539,0xffffff,d.gorzLabels.airOffice)
       A.panel(-1.704,2.418,.077,.711,.523,0xffffff,d.gorzLabels.b28)
    }else if(i===3||i===5){
       for(let k=0;k<4;k++){
          let a=l+k*w/4
          windowBand(g,A,a,a+w/4,4,detail,wall)
       }
    }else windowBand(g,A,l,r,Math.round(w/1.716),detail,wall)
    g.quad(A.P(l,4.263),A.P(r,4.263),A.P(r,H),A.P(l,h),-37,wall,w/4.399,.077)
    A.panel(0,-.685,.014,w,1.228,sill,-37,w/3.421,.348)
    A.box(0,.51,.025,w,.069,.076,0xc1b499)
    // Slender eave brackets, exposed soffit, metal fascia and downpipes.
    g.quad(A.P(l,h-.064,0),A.P(r,H-.064,0),A.P(r,H-.064,.36),A.P(l,h-.064,.36),19,white)
    g.quad(A.P(l,h-.061,.336),A.P(r,H-.061,.336),A.P(r,H+.127,.336),A.P(l,h+.127,.336),19,zinc)
    g.quad(A.P(l,h+.084,0),A.P(r,H+.084,0),A.P(r,H+.084,.353),A.P(l,h+.084,.353),19,ridge)
    A.tube([l,h+.105,.326],[r,H+.105,.326],.058,ridge,4)
    if(detail){
       let n=Math.round(w/2.122)
       for(let k=0;k<=n;k++){
          let u=l+.186+k*(w-.372)/n,y=h+(H-h)*k/n
          A.tube([u,y-.397,.01],[u,y-.109,.346],.046,ridge,4)
          A.box(u,y-.124,.189,.087,.082,.402,ridge)
       }
       pipe(A,l+.293,h-.026,.184,.128,zinc)
       if(w>16)pipe(A,r-.294,H-.027,.212,.126,zinc)
    }
 }
 porch(g,d,F,detail)
 watchRoom(g,d,F,detail)
 for(let [x,z,y] of [[-12.516,1.209,4.576],[-14.871,31.055,4.51],[-16.257,39.198,4.469],[8.225,20.425,5.051]])vent(F,x,y,z,.184)
 fixtures(g,d,F,b.index,detail)
}
function picnicTable(A,x,detail){
 const first=A.g.count
 A.box(x,.757,0,.739,.091,2.573,wood)
 for(let s of [-1,1]){
    A.box(x+s*.636,.427,0,.292,.073,2.49,wood)
    A.box(x,.336,s*.85,1.609,.096,.096,wood)
    for(let i of [-1,1])A.tube([x+i*.477,-.084,s*.851],[x+i*.211,.772,s*.851],.071,wood,4)
 }
 if(detail)for(let s of [-1,1])A.box(x+s*.136,.846,0,.011,.008,2.567,ridge)
 markPart(A.g,first,A,x,0,"bench")
}
export function gazebo(g,d,F,b,detail){
 let A=shelter(F)
 pyramid(g,A,4.116,3.951,2.704,4.161,0x6d7354,detail)
 for(let s of [-1,1]){
    for(let k of [-1,1]){
       let x=s*3.521,z=k*3.312
       A.box(x,-.307,z,.216,2.934,.227,wood)
       A.box(x,-.27,z,.399,.497,.412,steel)
       if(!detail)continue
       A.tube([x,1.86,z],[x-s*.761,2.519,z],.081,wood,4)
       A.tube([x,1.86,z],[x,2.519,z-k*.741],.081,wood,4)
       A.tube([x,2.582,z],[0,4.078,0],.081,wood,4)
    }
    A.box(s*3.52,2.409,0,.171,.249,7.757,wood)
    A.box(0,2.461,s*3.312,8.094,.202,.176,wood)
    picnicTable(A,s*2.424,detail)
 }
}
function workshopShutter(A,x,w,h,detail){
 A.box(x,-.511,.044,w+.248,h+.773,.191,steel)
 A.panel(x,-.197,.153,w,h+.183,0xb7bdb9,-61,w/4.28,.88)
 for(let s of [-1,1])A.box(x+s*(w*.5-.064),-.284,.173,.091,h+.261,.069,zinc)
 A.box(x,h-.07,.186,w+.176,.197,.193,steel)
 if(!detail)return
 for(let y=.21;y<h-.11;y+=.181)A.panel(x,y,.173,w-.134,.023,0x727d7b)
 A.box(x,.013,.175,w,.096,.117,dark)
 A.box(x,.764,.216,.349,.048,.083,steel)
}
function toolShelter(g,A,detail){
 let B=A.compose(4.749,0)
 B.poly([[-4.698,3.756,-.048],[4.696,3.756,-.048],[4.696,3.202,3.694],[-4.698,3.202,3.694]],0x818785,-61,4.712)
 B.box(0,3.103,3.667,9.547,.143,.098,rust)
 for(let s of [-1,1]){
    let u=s*4.434
    B.box(u,-.271,3.413,.098,3.467,.121,rust)
    B.tube([u,2.497,3.414],[u,3.377,2.175],.058,rust,4)
    B.tube([s*4.679,3.719,.03],[s*4.676,3.155,3.704],.052,rust,4)
 }
 B.box(1.48,-.146,.784,5.534,1.051,1.511,0x705038)
 if(!detail)return
 for(let j=0;j<4;j++)for(let i=0;i<17;i++){
    let x=-1.173+i*.309+(j%2)*.154,z=1.589+.038*Math.cos(i*6+j)
    B.disk(x,.214+j*.246,z,.149,(i+j)%3?0xab8957:0x967140,7)
    B.disk(x,.214+j*.246,z+.002,.112,(i+j)%3?0xc2a77a:0xb48f66,6)
 }
 for(let x of [-3.34,-2.682,-2.024]){
    B.pole(x,-.081,.628,1.021,.312,.312,x<-3?green:rust,10)
    for(let y of [.191,.727,.946])B.pole(x,y,.628,.038,.327,.327,ridge,10)
    B.pole(x,.962,.628,.019,.319,.002,zinc,10)
 }
 for(let i=1;i<=5;i++){
    let x=i*1.553-4.659
    B.tube([x,3.664,0],[x,3.103,3.671],.049,rust,4)
 }
}
export function workshop(g,d,F,b,detail){
 const A=shop(F),p=b[3],W=9.448,t=24.601
 // Small utility workshop with the metal drying lean-to on one side,
 // green stair handrail and worn white render in the local photographs.
 A.panel(0,-.669,0,W*2,4.409,0xd7d8d1,-37,4.494,1.05)
 A.panel(0,-.468,.019,2*W,1.193,0x9ca49a,-37,5.191,.32)
 A.box(-7.317,.502,.061,1.478,2.384,.129,green)
 A.panel(-7.317,1.472,.139,1.251,1.324,0x4c6267,-22)
 steps(g,A,-7.317,.023,2.421,.613,3,1.081,0xada99d,green)
 A.panel(-7.323,3.036,.073,1.934,.345,0xffffff,d.gorzLabels.workshop)
 A.panel(-8.361,1.879,.083,.301,.348,0xddc578)
 workshopShutter(A,-2.617,4.318,3.101,detail)
 toolShelter(g,A,detail)
 for(let [L,w,n] of [[along(g,...p.slice(2,6)),t,6],[along(g,...p.slice(4,8)),W*2,5],[along(g,...p.slice(6),...p.slice(0,2)),t,6]]){
    elevation(g,L,-w*.5-.044,w*.5+.047,-.795,3.747,[[1.901,1.056,n,2.859,{columns:3,head:0,ink:0xafb6b0,shadow:0x6e7977,edge:.136,shade:false}]],0xd7d9d3,detail)
    L.panel(0,-.655,.028,w,1.39,0x9d9f9b,-37,w/4.66,.25)
    L.box(0,3.673,.034,w+.429,.177,.542,ridge)
    if(detail){
       pipe(L,w/2-.385,3.713,.256,.153)
       for(let i=0;i<n;i++)L.box((i-(n-1)*.5)*w/n,1.823,.059,3.08,.101,.144,gray)
    }
 }
 for(let i=0;i<2;i++){
    let x=i?W:-W
    A.poly([[x,3.814,.229],[x,3.814,-t-.225],[0,3.977,-t-.225],[0,3.977,.229]],0x7d8081,53,4.124)
    A.tube([x,3.79,.226],[0,3.961,.226],.073,ridge,5)
    A.tube([x,3.795,-t-.214],[0,3.965,-t-.214],.078,ridge,5)
    if(detail)for(let i=1;i<=6;i++){
       let u=x*i/7,y=3.984-.164*i/7
       A.tube([u,y,.196],[u,y,-t-.203],.018,ridge,4)
    }
 }
 for(let v of [-4.431,-16.914])vent(A,2.433,3.913,v,.204)
 if(detail){
    let u=2.851
    A.box(u,1.769,.081,2.736,1.056,.148,steel)
    for(let i=0;i<8;i++)A.box(u,1.794+i*.128,.163,2.681,.082,.141,0xc0c5bf)
    A.box(-6.813,3.456,.117,.58,.178,.239,steel)
    A.panel(-6.813,3.477,.245,.521,.139,0xe5dec6,-19)
 }
 fixtures(g,d,F,b.index,detail)
}
