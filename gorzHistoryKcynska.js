// Szkoła Podstawowa nr 12, Kcyńska 49. The raised entrance sits
// between two projecting wings. The reinstated roof lantern is offset
// towards the courtyard by 45 cm, as in the measured roof mesh.
import {markPart} from './fittings.js'
import {hoop,pitch,attachPitch} from "./gorzHistorySport.js"
import {frame,along} from './masonry.js'
import {face} from './shell.js'
import {openwork,each,mould} from './gdanska-stone.js'
import {elevation,coping} from './hospitals-fabric.js'
import {mass,underside,ground,open,line,paving,steps,flagStaff} from './gorzHistoryLot.js'
import {rails,schoolFence,crest,door,bikeStand,flowerbed,playground,attachPlay} from './gorzHistorySchools.js'
const wall=0xc6c7cb,lower=0x9ea0aa,corn=0xe6e4dd,slate=0x565762,steel=0x979fa6,iron=0x303641,
 concrete=0x7d7e83,pale=0xe7e6e3,tan=0xba6441,red=0xaa432e,zinc=0x666d77
const facade=12.947,main=g=>frame(g,-1847,1004,2.697)
export const twelve=main
const railsAt=[[-47.067,-2.066],[4.624,46.134]]
export function attachKcynska(d){
 const F=main(null)
 attachPitch(d,F.compose(12.872,-88.112,Math.PI*.5-.011),61.41,30.493)
 attachPitch(d,F.compose(-32.115,-87.762,-.007),31.357,18.614,true)
 open(d,F,74,(u,v)=>u>-47.311&&u<46.399&&v>=24.87&&v<25.831||u>11.1&&u<22&&v< -8.557&&v>-16.771)
 for(let [l,r] of railsAt)line(d,F,l,25.376+.008*l,r,25.376+.008*r,.076)
 line(d,F,-.241,25.373,2.867,25.401,.062)
 line(d,F,-6.212,13.878,-2.989,13.878,3.825,'podjazd')
 line(d,F,.336,10.793,.339,13.091,1.848,'schody')
 line(d,F,17.428,-8.522,17.428,-17.618,3.337,'budynek')
 attachPlay(d,F,30.816,7.987)
 attachPlay(d,F,33.322,-2.364)
 for(let i=0;i<3;i++){
    let x=31.242+i*2.113
    line(d,F,x-.782,12.379,x+.782,12.379,.273,'ławka')
 }
 line(d,F,-6.736,18.619,-4.086,18.619,.247,'stojak')
}
function coursing(g,A,l,r,detail){
 let x=.5*(l+r),w=r-l
 A.box(x,-.593,.013,w,1.641,.086,slate)
 A.box(x,1.018,.046,w,.097,.142,zinc)
 for(let [y,h] of [[4.239,.234],[11.972,.335],[12.487,.354]]){
   if(detail)mould(g,A,x,y,0,w+.089,[0,-.013,0,.112,h*.27,.112,h*.27,.174,h*.55,.194,h*.55,.246,h,.262,h,-.025],corn)
   else A.box(x,y,.103,w+.073,h,.236,corn)
 }
 A.box(x,4.459,.114,w+.193,.079,.377,zinc)
 A.box(x,12.786,.116,w+.088,.162,.322,zinc)
}
function window(g,S,A,u,y,h,w,detail,trans=.586){
 S.recess(u,y,w,h,{columns:2,trans,frame:iron,rim:lower,edge:.037,bar:.077,shadow:0x89898d,depth:.287})
 if(!detail)return
 A.box(u,y-.065,-.047,w+.096,.077,.301,zinc)
}
function center(g,d,F,detail){
 let A=F.compose(.137,7.147),S=openwork(g,A,detail)
 each(-12.258,12.258,10,(u,i)=>{
   for(let y of [5.271,9.163])window(g,S,A,u,y,2.172,1.342,detail,.496)
   if(i!==4&&i!==5)window(g,S,A,u,1.925,1.763,1.231,detail,0)
 })
 S.recess(0,.873,2.043,2.372,{back:detail?0:-22,depth:.216,rim:corn,edge:.065,shadow:lower})
 S.wall(-13.137,13.137,-.661,facade,wall)
 coursing(g,A,-13.1,13.1,detail)
 let H=F.compose(.137,7.475)
 for(let s of [-1,1]){
    H.box(1.988*s,-.13,-.177,1.911,4.332,.399,0xe1e0df)
    H.box(1.991*s,-.341,-.167,1.916,1.929,.459,slate)
    H.box(1.022*s,1.09,-.284,.041,2.281,.657,lower)
    H.pole(s*12.911,.344,-.048,12.457,.076,.079,slate,6)
 }
 H.box(0,3.235,-.176,2.181,1.012,.392,0xe1e0df)
 H.box(0,4.186,-.094,5.87,.135,.492,corn)
 door(A,0,.933,-.151,2.032,2.305)
 if(!detail)return
 H.box(0,3.599,.092,.713,.076,.141,pale,-27)
 for(let s of [-1,1])H.box(s*2.628,4.332,.131,.224,.149,.272,corn)
 crest(H,-1.815,2.481,.046,d.gorzLabels.sp12,d.gorzLabels.no49)
 H.panel(1.893,2.652,.051,1.329,.274,0xffffff,d.gorzLabels.council)
 H.box(-1.186,1.947,.066,.103,.109,.066,red)
 flagStaff(F,-.094,4.922,7.493,1)
 flagStaff(F,.163,4.922,7.463,-1)
 steps(g,F,.137,7.095,3.192,.95,5,4.472,0x848286)
}
function roof(g,F,b,d,detail){
 // Keep the measured hipped ends, hips above the projecting wings and
 // the small square opening instead of projecting a uniform prism.
 let P=F.P
 for(let rings of d.shape(b).roof){
    const row=rings[0]
    if(row[0][1]>19)continue
    face(g,rings,54,0xe6ae8f,3.92)
    if(!detail)continue
    for(let i=0,j=row.length-1;i<row.length;j=i++){
       let a=row[i],c=row[j]
       if(a[1]>15.789&&c[1]>15.73&&a[0]<c[0])g.bar(a,c,.086,0x85402f,6)
    }
 }
 let X=-.01,Z=-.453
 for(let j=0;j<4;j++){
    let A=F.compose(X,Z,Math.PI*.5*j).compose(0,1.884)
    A.panel(0,15.148,0,3.782,5.081,wall,-37)
    A.box(0,17.628,.019,3.962,.228,.273,slate)
    A.box(0,18.303,.017,3.948,.145,.257,corn)
    A.box(0,20.051,.019,4.037,.156,.358,pale)
    for(let i of [-1,0,1]){
       let x=.844*i
       A.panel(x,18.769,.013,.582,1.009,iron)
       if(detail)for(let k=0;k<8;k++)A.box(x,18.776+k*.119,.051,.568,.036,.114,slate)
    }
    g.tri(A.P(-2.056,20.191,.152),A.P(2.056,20.191,.152),P(X,21.598,Z),54,0xe2a684,1.2,.72)
 }
 if(!detail)return
 for(let u of [-15.923,13.321]){
    mass(g,F,u,15.579,-2.121,.725,2.361,.586,0xb7afa4)
    F.box(u,17.96,-2.121,.885,.132,.763,slate)
 }
}
function ramp(g,F,d,f){
 // Paved switchback with brick edging and stainless handrails.
 function strip(x,z,X,Z,y,Y,w){
    let a=Math.atan2(Z-z,X-x),L=Math.hypot(X-x,Z-z),P=F.compose(x,z,a),r=.5*w
    let pt=(u,v,i)=>P.P(u*L,y+(Y-y)*u+i,v)
    g.quad(pt(0,-r,0),pt(1,-r,0),pt(1,r,0),pt(0,r,0),50,0xd7d3c7,L/2.6,w/2.6)
    for(let s of [-1,1]){
       g.quad(pt(0,r*s,-.994),pt(1,r*s,-.994),pt(1,r*s,.028),pt(0,r*s,.028),19,concrete)
       g.quad(pt(0,r*s,.028),pt(1,r*s,.028),pt(1,(r-.155)*s,.028),pt(0,(r-.155)*s,.028),-30,0xf1ad8e,L*.68,.178)
       let a=s===1?Math.min(r/L,.396):0;rails(P,a*L,r*s,(1-a)*L,r*s,y+(Y-y)*a,Y+(y-Y)*a,steel)
    }
 }
 strip(-1.527,9.104,-7.393,9.104,.945,.703,1.916)
 strip(-7.393,9.104,-7.393,16.983,.709,.328,1.916)
 strip(-7.393,16.983,.244,16.983,.329,.096,1.916)
 for(let [u,v,h] of [[-7.389,9.091,.701],[-7.391,16.97,.329]])F.box(u,-.319,v,1.922,h+.328,1.924,concrete)
 flowerbed(g,d,F,f,-4.082,13.087,3.521,4.127,tan)
 flowerbed(g,d,F,f,3.515,13.563,2.239,6.617,tan)
 let first=g.count
 bikeStand(F,-5.411,.093,18.619)
 markPart(g,first,F,-5.411,18.619,'rack',null,g.base+.093)
 for(let v of [11.397,14.499,15.675])flowerbed(g,d,F,f,3.519,v,2.199,1.126,tan)
 for(let v of [11.776,14.299])flowerbed(g,d,F,f,-4.075,v,3.479,1.271,tan)
 F.box(7.98,2.589,8.514,4.435,.117,2.693,slate)
 F.panel(7.984,.061,7.231,3.986,2.518,iron)
 for(let s of [-1,1]){
   F.box(7.984+2.057*s,-.071,8.516,.189,1.374,2.688,tan,-30)
   F.pole(7.984+2.049*s,1.286,9.724,1.366,.05,.05,iron,5)
 }
}
function forecourt(g,F,d,detail,f){
 for(let [l,r] of [...railsAt,[-.241,2.867]])schoolFence(g,d,F,l,25.376+.008*l,r,25.376+.008*r,detail,iron,1.463)
 if(!detail)return
 for(let [u,v,U,V,w] of [[-10.446,14.407,11.081,14.407,13.763],[-18.996,20.937,25.862,20.937,4.279],[.933,19.987,1.012,26.197,6.984],[-19.632,-4.428,28.739,-4.428,5.197]])paving(g,d,F,u,v,U,V,w,50,0xd9d3ca,.039,1.858)
 ramp(g,F,d,f)
 playground(g,d,F,30.816,7.987,detail)
 playground(g,d,F,33.322,-2.364,detail)
 for(let i=0;i<3;i++){
   let first=g.count,x=31.242+2.113*i,H=ground(d,F,x,12.393,g.base)
   F.box(x,H+.432,12.379,1.992,.074,.422,0x795337)
   F.box(x,H+.611,12.187,1.992,.296,.073,0x715135)
   for(let u of [-.701,.701])F.box(x+u,H-.07,12.381,.164,.52,.515,concrete)
   markPart(g,first,F,x,12.379,'bench',null,g.base+H)
 }
}
export function school12(g,d,b,detail,f){
 let F=main(g)
 center(g,d,F,detail)
 for(let side of [-1,1]){
    const x=.127+side*18.329
    for(let [A,w,n] of [[F.compose(x,10.035),10.552,3],[F.compose(.12+side*23.579,.719,-side*Math.PI/2),18.731,5]]){
       let rows=[[1.932,1.794,n,1.354,{ink:iron,head:0}],[5.253,2.209,n,1.421,{head:.5,ink:iron}],[9.139,2.251,n,1.421,{head:.5,ink:iron}]]
       elevation(g,A,-w*.5,w*.5,-.784,facade,rows,wall,detail)
       coursing(g,A,-w*.5,w*.5,detail)
       if(detail)A.pole(-w*.5+.231,.119,.182,12.779,.067,.067,zinc,6)
    }
    let A=F.compose(.121+side*13.065,8.541,side*Math.PI/2)
    A.panel(0,-.679,0,3.057,13.697,wall,-37,1,3.948)
    coursing(g,A,-1.526,1.526,detail)
 }
 let A=F.compose(.13,-8.589,Math.PI)
 for(let s of [-1,1]){
    let u=s*13.466
    elevation(g,A,u-10.145,u+10.145,-.661,facade,[1.887,5.288,9.144].map(y=>[y,2.143,8,1.391,{ink:iron,head:.5}]),wall,detail)
 }
 let S=openwork(g,A,detail)
 for(let u of [-1.356,1.356])S.recess(u,4.439,2.184,7.221,{columns:3,frame:iron,depth:.314})
 S.recess(0,.683,2.489,2.419,{columns:2,frame:iron})
 S.wall(-3.337,3.337,-.613,facade,pale)
 coursing(g,A,-23.595,23.595,detail)
 if(detail)for(let u of [-1.356,1.356])for(let i=0;i<8;i++)A.panel(u,4.648+.894*i,-.268,2.178,.061,iron)
 roof(g,F,b,d,detail)
 forecourt(g,F,d,detail,f)
}
// 2020 extension. There are two separate flat roof heights. The gym's
// glass side facing the pitches reveals the court and laminated beams.
function schoolLink(g,d,b,detail,F){
 const light=0xe6e5e0,gray=0x9d9c9b
 let A=F.compose(20.6,-33.347,-.039)
 for(let s of [-1,1]){
    let U=A.compose(s*8.554,0,-s*Math.PI/2)
    let rows=[1.431,5.327].map(y=>[y,2.127,6,3.073,{ink:iron,shadow:s>0?0xb7bd59:0xcc9b2b,head:0,columns:3}])
    elevation(g,U,-16.201,16.201,-1.01,8.501,rows,s<0?gray:light,detail)
    U.box(0,.01,.037,32.452,.673,.089,slate)
    if(detail)for(let k of [-15.877,-4.203,14.946])U.pole(k,.092,.129,8.356,.081,.073,iron,6)
 }
 A.panel(0,-.799,16.192,17.119,9.239,light,-37,3.777,2.118)
 coping(g,A,0,8.531,0,17.212,32.457)
 mass(g,F,17.751,-1.033,-13.174,7.461,5.473,9.379,gray)
 for(let s of [-1,1]){
    let B=F.compose(17.751+3.746*s,-12.969,-s*Math.PI*.5)
    B.panel(0,.731,.013,6.724,2.997,0x354854,-22)
    if(detail)each(-3.321,3.321,8,u=>B.box(u,.666,.038,.053,3.223,.083,iron))
 }
 if(detail){
    for(let i=0;i<5;i++){
       A.box(-5.011+i*2.381,8.517,-4.534,2.293,.514,1.337,steel)
       A.panel(-5.011+i*2.381,8.557,-3.835,2.124,.421,slate)
    }
    paving(g,d,F,-19,-25.143,11.381,-25.143,32.557,50,0xccc6bd,.041,1.753)
    for(let x of [-16,-9,4])paving(g,d,F,x,-39.429,x,-10.835,.486,50,0x8e8984,.074)
 }
}
function playgroundHall(g,d,F,detail){
 const A=F.compose(2.439,-60.031),l=19.179,t=10.701,H=11.352,olive=0x789040
 for(let s of [-1,1]){
    let face=A.compose(0,t*s,s>0?0:Math.PI),end=A.compose(s*l,0,-s*Math.PI*.5)
    for(let [B,w,centres,low] of [[face,l,[-15.683,-10.118,-1.884,2.303,14.912],s<0],[end,t,[-7.622,-3.782,3.575,7.343],s<0]]){
       let S=openwork(g,B,detail)
       for(let [j,u] of centres.entries()){
          const slot=(y,h,m=olive)=>S.recess(u,y,3.336,h,{frame:iron,columns:2,bar:.066,depth:.292,edge:.045,trans:h>3?.512:0,back:'clear',rim:pale,shadow:m,glass:0x9bb7c8})
          if(low)slot(.792,5.432)
          slot(7.856,1.877)
       }
       S.wall(-w,w,-1.052,H,0xe5e4de)
       B.box(0,.045,.02,2*w,.602,.075,slate)
    }
 }
 coping(g,A,0,H,0,l*2,t*2)
 mass(g,F,25.741,-.944,-59.102,8.205,9.439,18.999,0xb5b6b6)
 let E=F.compose(29.889,-59.125,-Math.PI/2)
 E.panel(0,-.954,0,19.233,9.412,wall,-37)
 for(let y of [1.328,5.332])each(-9.417,9.417,4,x=>E.panel(x,y,.031,3.021,1.889,iron,-21,3,1))
 let B=F.compose(-16.913,-45.756,Math.PI/2)
 elevation(g,B,-3.827,3.827,-.94,8.251,[[1.192,2.211,1,6.038,{columns:5,head:0}],[5.16,2.211,1,5.249,{columns:5,head:0}]],0xe3e2dd,detail)
 let C=F.compose(-2.082,-41.954)
 elevation(g,C,-14.876,14.876,-.896,8.251,[[1.273,2.367,5,4.611,{columns:4,head:0,ink:iron}],[5.203,2.347,5,4.611,{columns:4,head:0,ink:iron}]],wall,detail)
 coping(g,F,-2.066,8.317,-45.739,29.757,7.799)
 if(!detail)return
 {
      const wall=A.compose(19.081,0,Math.PI/2)
      wall.panel(0,.468,0,20.919,9.638,0x8c8a83,-37,4.157,2.214)
      wall.panel(0,3.588,.021,20.922,1.116,0xc0bda8)
      for(let x of [-6.908,6.908]){
         door(wall,x,.513,.064,1.974,2.331,0x4d565d)
         wall.box(x,3.096,.086,.557,.182,.127,0x55ab7a)
      }
      wall.box(.067,5.522,.12,3.447,1.816,.211,iron)
      wall.panel(.069,5.63,.233,3.269,1.589,0x192331)
      for(let u of [-.996,.996]){
         wall.disk(u,6.312,.271,.42,0xb28f49,12)
         wall.disk(u,6.312,.283,.347,0x191c21,12)
      }
 }
 for(let x of [-12.724,10.614]){
    C.box(x,.193,.162,3.283,.429,.612,concrete)
    C.box(x,.102,.473,3.274,.231,.409,concrete)
 }
 for(let x of [-9.426,-6.168,-2.91]){
    mass(g,F,x,8.319,-45.471,2.437,1.923,2.643,steel,19)
    for(let i=0;i<12;i++)F.panel(x,8.639+i*.097,-44.137,2.237,.043,iron)
 }
 g.quad(A.P(-l,.499,-t),A.P(l,.499,-t),A.P(l,.499,t),A.P(-l,.499,t),-33,0xe6c79a,14,9)
 underside(g,A,0,H-.257,0,l*2,t*2,0xd4d0c4)
 const stripe=(x,z,a,b,m=0xf8f4e3)=>A.box(x,.505,z,a,.012,b,m)
 for(let s of [-1,1]){
   stripe(0,s*9.472,36.083,.076);stripe(s*18.062,0,.076,19.021)
   stripe(0,s*7.526,28.304,.069,red);stripe(s*14.12,0,.068,15.113,red)
   let B=A.compose(0,0,s*Math.PI*.5)
   hoop(g,B,0,.504,-13.131,false)
   for(let j=0;j<3;j++){
      let x=-6.98+5.838*j
      B.box(x,.541,-18.958,.583,9.919,.693,0xd8b543)
   }
 }
 stripe(0,0,.054,19.02)
 each(-17.854,17.854,9,u=>{
    A.box(u,10.069,0,.301,1.194,t*2,0xb68857)
    for(let s of [-1,1]){
       A.box(u,.457,s*10.243,.386,9.653,.409,0xddb638)
       A.box(u,9.945,s*5.012,2.643,.091,.149,pale,-27)
    }
 })
 each(-17.413,17.413,11,u=>{
   for(let s of [-1,1])A.box(u+s*1.229,.521,9.948,.063,2.884,.123,0xbc8f55)
   for(let i=0;i<11;i++)A.box(u,.643+i*.243,9.963,2.489,.04,.058,0xb5874a)
 })
}
export function schoolExtension(g,d,b,detail){
 let F=main(g)
 if(b.index===55741)return schoolLink(g,d,b,detail,F)
 if(b.index===55742)return playgroundHall(g,d,F,detail)
 if(b.index===25051){
    mass(g,F,-33.747,-.963,-65.197,16.129,3.892,5.294,0x979c9d)
    coping(g,F,-33.747,2.977,-65.197,16.196,5.412)
    for(let i=0;i<4;i++){
      let x=-39.475+3.814*i
      F.panel(x,.236,-62.535,1.067,2.159,iron)
      F.panel(x+1.236,1.34,-62.533,1.008,.722,pale,-21)
    }
    pitch(g,d,F.compose(12.872,-88.112,Math.PI*.5-.011),61.41,30.493,detail)
    pitch(g,d,F.compose(-32.115,-87.762,-.007),31.357,18.614,detail,true)
    return
 }
 mass(g,F,-42.812,-.953,18.17,4.493,3.364,4.496,lower)
 F.box(-42.823,2.357,18.178,4.671,.151,4.689,slate)
 F.panel(-42.818,.133,20.445,3.111,2.067,iron)
}
