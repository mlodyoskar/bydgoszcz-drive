// Kossaka 72. Offices and the former ground-floor preschool. The
// institution moved to Kossaka 82 in 2026, leaving the address plates.
import {frame} from './masonry.js'
import {each,openwork} from './gdanska-stone.js'
import {elevation,coping} from './hospitals-fabric.js'
import {mass,underside,line,paving,steps,park} from './gorzHistoryLot.js'
import {schoolFence,door,flowerbed,playground,attachPlay} from './gorzHistorySchools.js'
import {pipe,schoolLamp,lowBench,bars} from './gorzHistoryOutdoors.js'
import {overhead} from './gorzHistoryMzkYard.js'
import {bush} from './wood.js'
const hub=g=>frame(g,-1585.5,1399.7,2.678),R=Math.PI*.5,H=12.081
const render=0xc6b69e,grey=0x938b80,zinc=0x747579,white=0xe7e6e2,steel=0xabb2b2,plinth=0x968879,
    iron=0x484541,brown=0x745143,green=0x39584e,soot=0x737574
const fence=[[-41.826,-13.619,-41.819,10.784],[-41.805,16.321,-41.061,64.451],[-41.061,64.451,51.108,65.585],[58.724,65.738,74.125,66.393]]
const bays=[[-20.641,10.187,0,3],[-17.879,10.158,Math.PI,0],[10.296,21.697,.057,0],[13.016,21.625,Math.PI,1],[18.453,21.672,-.06,2],[24.154,21.639,Math.PI,3],[40.696,21.916,.013,4],[33.202,39.637,.153,0],[19.647,39.445,Math.PI-.031,3],[22.273,39.458,.012,4],[25.043,39.553,-.01,2],[8.014,39.339,Math.PI,3]]
function furniture(g,d,F){
 schoolLamp(g,d,F,1.296,59.729,7.912)
 schoolLamp(g,d,F,37.326,29.153,8.094)
 lowBench(g,d,F,-26.317,23.686,0x457359,2.414)
 lowBench(g,d,F,-30.811,23.698,0x457359,2.411)
 park(g,d,F,bays)
}
function boundary(g,d,F,detail){
 for(let p of fence)schoolFence(g,d,F,...p,detail,green,1.679)
}
export function attachKossaka(d){
 const F=hub(null)
 overhead(d,F,4.55,3.413,12.442,9.085,70.193,11.701,14.638)
 // Match flight collision to the surveyed mast and shallow service roofs.
 let [X,,Z]=F.P(7.529,0,6.802)
 d.obstacle({x:X,z:Z,r:.544,y:84.723,height:6.002,kind:'maszt'})
 for(let [i,h] of [[5816,121],[5824,32],[5820,42],[5813,33],[5815,34],[5811,32]]){
    d.buildings[i].origin=70.193
    d.buildings[i][1]=h
 }
 boundary(null,d,F,false)
 for(let [x,z,u,v,r,m] of [[-28.339,6.332,-28.337,8.078,1.572,'schody'],[4.193,6.236,4.193,7.345,1.402,'schody'],[19.257,9.324,19.264,10.921,1.065,'schody']])line(d,F,x,z,u,v,r,m)
 attachPlay(d,F,-32.512,30.892)
 furniture(null,d,F)
}
function tower(g,F,detail){
 let A=F.compose(9.249,8.945),h=14.638
 A.panel(-1.682,-.696,0,3.349,12.779,render,-37,.913,2.9)
 let B=A.compose(1.562,.107)
 elevation(g,B,-1.653,1.693,-.663,H,[2.192,5.808,9.473].map(y=>[y,.901,1,2.237,{head:0,ink:white,shade:false}]),0xb2a58f,detail)
 A.box(-3.317,-.764,-1.871,.149,12.855,4.014,render)
 A.box(3.21,-.673,-1.783,.168,12.94,3.845,0xb7aa9c)
 mass(g,F,8.496,11.701,6.249,7.892,h-11.701,5.671,0xaca294,-37,0x8e8a82)
 underside(g,F,8.496,11.701,6.249,7.892,5.671,0x9d9386)
 coping(g,F,8.496,h,6.249,7.892,5.671,zinc)
 // Sector antennas on a six-metre triangular lattice mast.
 let T=F.compose(7.529,6.802),P=(i,h)=>[.254*Math.cos(i*2.0944),h,.254*Math.sin(i*2.0944)]
 for(let s=0;s<3;s++){
    T.tube(P(s,h),P(s,20.196),.048,zinc,5)
    let B=T.compose(0,0,s*2.0944)
    B.box(0,18.786,.387,.247,1.413,.141,steel)
    if(!detail)continue
    for(let i=0;i<8;i++){
       let v=h+i*.583
       T.tube(P(s,v),P(s+1,v+.583),.021,zinc,4)
       T.tube(P(s,v),P(s+1,v),.017,steel,4)
    }
    B.tube([0,18.025,0],[0,h,2.379],.018,steel,4)
    for(let y of [18.911,19.921])B.box(0,y,.211,.157,.068,.602,zinc)
 }
 T.pole(0,19.723,0,.794,.029,.029,iron,5)
 T.pole(0,20.444,0,.064,.066,.059,0xe64635,6,-29)
 if(detail)for(let [x,y,z] of [[-.157,11.469,.062],[3.268,H,.117]])pipe(A,x,y,.177,z)
}
function classroom(g,A,l,r,detail){
 // Clear ground-floor lights with individually built low shelves,
 // curtains and convectors behind the reveals.
 let S=openwork(g,A,detail)
 let centres=[];
 each(l+.186,r-.186,8,(x,i)=>{
   centres.push(x)
   if(i===7)return
   S.recess(x,1.476,2.196,1.983,{depth:.239,back:detail?'clear':-21,edge:.038,shadow:0x958a79,rim:0xc9beab,bar:.081,columns:2,trans:.621,frame:white,sill:.179})
 })
 S.wall(l,r,-.898,4.262,render)
 if(!detail)return
 A.box((l+r)*.5,.543,-2.671,r-l,.159,5.339,0xb0906a,-33)
 underside(g,A,(l+r)*.5,3.749,-2.743,r-l,5.554,0xe3ded3)
 for(let i=0;i<7;i++){
    let x=centres[i],tone=i<3?0xb4c471:0xd9ab73
    A.panel(x,.69,-5.284,3.219,3.083,tone)
    A.box(x,.788,-.467,1.842,.541,.226,white)
    for(let j=0;j<13;j++)A.panel(x-.793+j*.132,.821,-.343,.05,.444,0xbfbeb6)
    if(i===0||i===3||i===6)A.box(x+(i===6?1:-1)*1.503,.6,-2.734,.14,3.235,5.338,0xd2caaf)
    let y=i%3===0?2.846:3.244
    for(let j=0;j<5;j++)A.panel(x,y+j*(3.46-y)*.2,-.323-j*.011,2.153,.21*(3.48-y),j%2?0xd4cab0:0xc8bc9e)
    A.box(x,3.61,-2.369,1.064,.097,.259,0xf1dfba,-19)
    A.box(x,.679,-3.684,2.584,.983,.626,0xbc8f64)
    for(let j of [-1,0,1]){
       let x1=x+j*.764
       A.box(x1,.748,-3.36,.708,.319,.048,[0xad5743,0xda9e48,0x648896][j+1])
       A.box(x1,1.163,-3.36,.708,.319,.048,0xc0ad76)
       A.box(x1,1.678,-3.611,.564,.237,.378,[0x948f5a,0xd26b51,0x6398b3][j+1])
    }
    A.box(x,.704,-1.836,.094,.556,.091,0xb49577)
    A.box(x,1.24,-1.836,1.276,.091,.752,0xd49d64)
 }
}
function portal(g,A,x,detail,label,h=.721){
 const m=0x71524b
 let B=A.compose(x,0)
 B.box(0,-.441,.104,3.282,4.007,.304,m)
 B.box(0,3.377,.712,3.444,.191,1.815,iron)
 underside(g,B,0,3.377,.712,3.444,1.815)
 door(B,0,h,.284,2.261,2.538,white)
 if(!detail)return
 steps(g,B,0,.104,3.096,h,4,1.781,0x96948f,zinc)
 B.box(0,3.339,.953,.662,.069,.205,0xe9e5d6,-27)
 B.box(-1.316,h+1.092,.296,.107,.194,.079,steel)
 B.panel(-1.603,2.127,.281,.513,.324,0xffffff,label)
}
function front(g,d,F,detail){
 let A=F.compose(0,5.044),B=F.compose(0,8.773)
 for(let [l,r,n,slot] of [[-32.918,-23.803,3,false],[-23.803,-17.823,2,true],[-17.823,5.979,8,false],[12.298,30.931,6,false]]){
    let X=l>10?B:A
    let opts={columns:2,head:slot?0:.618,edge:.223,ink:white,sides:.185,shadow:0xa09283}
    let rows=[1.431,5.061,8.789].map(y=>[y+(slot?1.104:0),slot?.862:1.961,n,2.189,opts])
    if(l===-32.918){
       A.panel(-29.875,-.831,0,6.105,5.093,render,-37,1.628,1.399)
       elevation(g,A,-26.823,r,-.831,4.262,[[1.431,1.961,1,2.185,opts]],render,detail)
       rows=rows.slice(1)
    }
    if(l===-17.823){
       classroom(g,A,l,r,detail)
       rows=rows.slice(1)
    }
    elevation(g,X,l,r,(l===-17.823||l===-32.918)?4.252:-.831,H,rows,render,detail)
    if(!detail)continue
    X.panel((l+r)*.5,-.739,.017,r-l,1.188,plinth,-37,(r-l)*.25,.279)
    each(l+.185,r-.185,n,(x,i)=>{
      for(let [y,h] of rows){
        X.box(x,y-.092,-.041,2.241,.074,.334,0x9c9184)
        if((i*3+Math.round(y))%5===1)X.panel(x,y+h+.019,.023,2.237,.043,grey)
      }
    })
 }
 A.panel(-34.27,-.871,0,2.745,H+.872,render,-37,.767,3.433)
 portal(g,A,-28.351,detail,d.gorzLabels.k72)
 portal(g,A,4.199,detail,d.gorzLabels.k72)
 portal(g,B,18.638,detail,d.gorzLabels.k72,.544)
 if(!detail)return
 for(let x of [-23.829,-6.018])pipe(A,x,H,.166,.097,0x635754)
 pipe(B,30.475,H,.276,.117,0x635754)
 for(let i of [0,1,2,3]){
    let x=-35.255+i*.664,m=[0x62798b,0x78966c,0x92938e,0x8a6544][i]
    A.box(x,2.441,.136,.624,.413,.085,m)
    for(let j=0;j<3;j++)A.panel(x,2.524+j*.101,.202,.465-j*.036,.046,white)
 }
 A.panel(-34.297,3.177,.095,.597,.419,0xffffff,d.gorzLabels.k72)
}

function lot(g,d,F,detail,f){
 boundary(g,d,F,detail)
 if(!detail)return
 // Parking rows leave the real internal circulation loops open.
 for(let [x,z,u,v,w,t,m] of [[-36.91,9.529,-24.313,9.986,8.587,50,0xbbb2a7],[-24.32,10.141,5.904,10.311,8.514,50,0xbbb2a7],[5.803,11.487,31.315,11.698,5.424,50,0xbbb2a7],[8.143,23.991,49.071,24.284,13.835,53,0xaaa79f],[-2.062,43.866,50.197,44.573,17.245,53,0xa7a49f],[59.799,30.523,59.883,-47.513,17.222,53,0xa8a399],[34.919,-13.968,54.275,-13.976,5.354,53,0xaaa8a1],[33.777,6.477,54.871,6.484,4.745,53,0xada99f]])paving(g,d,F,x,z,u,v,w,t,m,.054,2.035)
 for(let [x,z,n] of [[8.917,21.671,15],[6.609,39.362,16]]){
   for(let j=0;j<=n;j++){
     let u=x+2.754*j
     paving(g,d,F,u,z-2.386+.047*j,u-.052,z+2.471+.047*j,.091,19,0xe6e1d6,.084,2.586)
   }
 }
 furniture(g,d,F)
 playground(g,d,F,-32.512,30.892,detail)
 flowerbed(g,d,F,f,-24.331,8.094,2.858,1.567,0x966d54)
 flowerbed(g,d,F,f,.257,8.756,2.875,1.483,0x966d54)
 if(!f)return
 for(let [x,z,l,h] of [[-8.266,26.721,9.635,1.051],[-37.117,17.872,7.372,1.126],[-23.537,19.632,5.467,.961],[-12.013,8.038,6.695,.912]]){
    each(x-l*.5,x+l*.5,Math.round(l/.821),(u,i)=>{
       let [X,,Z]=F.P(u,0,z)
       bush(f,X,d.ground(X,Z)+.063,Z,1.643,h+(i%3)*.035,4,0x7b9751,i+5)
    })
 }
}
export function kossaka(g,d,b,detail,f){
 let F=hub(g)
 front(g,d,F,detail)
 tower(g,F,detail)
 let back=F.compose(0,-6.787,Math.PI)
 for(let [l,r,n] of [[-30.942,-11.785,6],[-11.785,-5.756,2],[-5.756,17.852,8],[17.852,23.941,2],[23.941,35.635,4]]){
    let rows=[1.431,5.05,8.805].map(y=>[y+(n===2?.971:0),n===2?.893:1.955,n,2.153,{sides:.175,head:n===2?0:.619}])
    elevation(g,back,l,r,-.812,H,rows,render,detail)
    if(detail)pipe(back,l+.127,H,.091,.111,0x64594e)
 }
 let G=F.compose(-35.613,-.875,R),J=F.compose(30.884,1.001,-R)
 G.panel(0,-.839,0,11.866,H+.84,render,-37,3,3.478)
 elevation(g,J,-7.821,7.807,-.739,H,[[5.383,1.87,1,1.848],[8.892,1.911,1,1.866]],render,detail)
 coping(g,F,-2.36,H,-.867,66.579,11.866,iron)
 coping(g,F,18.386,H+.019,6.951,25.172,3.939,iron)
 F.box(30.639,3.482,-4.623,.729,9.431,.893,0xb7aa9c)
 F.box(30.637,12.875,-4.626,.881,.123,.982,zinc)
 if(detail){
    for(let [x,z,w,h] of [[-25.067,.81,.659,.618],[-19.733,.561,1.298,.873],[-16.344,.654,.656,.693],[-8.574,1.131,.754,.852],[-2.628,-3.591,.791,.504],[2.726,-.779,.623,.581],[14.883,-1.543,.709,.862],[23.754,-3.573,.879,.825]]){
       F.box(x,H,z,w,h,.744,0xb1a597)
       F.box(x,H+h,z,w+.117,.093,.897,zinc)
       F.panel(x,H+h-.265,z+.388,w*.786,.176,iron)
    }
    for(let s of [-1,1])pipe(G,5.618*s,H,.116,.122,0x615444)
    G.panel(1.121,2.158,.048,.471,.384,0xffffff,d.gorzLabels.k72)
 }
 lot(g,d,F,detail,f)
}
function wing(g,F,index,detail){
 let H=index===5819?5.233:4.245
 let Z=index===5819?-3.592:6.948,w=13.914,t=index===5819?9.054:12.179
 let A=F.compose(37.839,Z,index===5819?.001:.012)
 for(let s of [-1,1]){
    let B=A.compose(0,s*t*.5,s>0?0:Math.PI),C=A.compose(s*w*.5,0,-s*R)
    elevation(g,B,-w*.5,w*.5,-.949,H,[[2.413,.836,4,2.061,{head:0,ink:iron}]],render,detail)
    elevation(g,C,-t*.5,t*.5,-.942,H,[[1.863,1.071,3,1.786,{head:0,ink:iron}]],0xbcb19c,detail)
    if(detail){
       pipe(B,-w*.5+.171,H)
       if(index===5820&&s>0)each(-w*.5+.51,w*.5-.51,4,x=>bars(B,x,2.395,.048,2.041,.844,iron))
    }
 }
 coping(g,A,0,H,0,w,t,zinc)
 if(index===5820){
   let B=A.compose(w*.5,0,-R)
   B.box(-3.724,-.079,.089,2.897,3.391,.237,0xb1a18c)
   door(B,-3.756,.176,.247,2.118,2.614,iron)
   B.box(-3.704,2.996,.632,2.907,.166,1.439,iron)
   underside(g,B,-3.704,2.996,.632,2.907,1.439)
 }else if(detail){
    A.box(1.648,H-.087,2.411,.891,1.235,.911,grey)
    A.box(1.648,H+1.148,2.411,1.062,.137,1.142,zinc)
 }
}
function sheds(g,F,index,detail){
 let garage=index===5815,small=index===5811
 let A=garage?F.compose(44.078,-30.284,-R-.012):small?F.compose(-15.311,59.964,.009):F.compose(67.91,-42.978,Math.PI+.01)
 let w=garage?24.946:small?6.801:9.728,t=garage?10.273:small?5.818:7.598,h=garage?3.397:small?3.197:3.287
 mass(g,A,0,-.916,0,w,h+.916,t,garage?0xaaa59a:0xbfbaa6)
 coping(g,A,0,h,0,w,t,zinc)
 let B=A.compose(0,t*.5)
 if(!garage){
   B.panel(0,.108,.045,w-.893,2.57,0xa4a19a,-37)
   for(let x of [-1.237,1.237]){
     B.box(x,.253,.061,1.689,2.304,.106,green)
     B.panel(x,1.496,.136,1.372,.791,iron)
     if(detail){
       for(let j=0;j<12;j++)B.box(x,1.507+.062*j,.167,1.319,.022,.069,grey)
       B.box(x-.61,1.021,.196,.075,.096,.088,steel)
       B.panel(x,.593,.157,.486,.283,0xddd2b0)
     }
   }
 }else each(-w*.5+.521,w*.5-.521,7,(x,i)=>{
    B.box(x,.06,.021,3.021,2.815,.075,iron)
    B.panel(x,.142,.085,2.833,2.556,i%3===0?0x646e79:0x898680,19)
    if(detail)for(let k=-6;k<=6;k++)B.panel(x+.201*k,.144,.097,.022,2.53,0x4d5256)
    if(!detail)return
    B.box(x,.176,.093,.044,2.523,.026,iron)
    B.box(x+.111,1.331,.14,.123,.058,.066,steel)
    for(let s of [-1,1])B.box(x+s*1.479,2.733,.085,.103,.119,.149,grey)
 })
 if(detail)for(let s of [-1,1])pipe(B,s*(w*.5-.179),h,.158,.101,iron)
}
export function kossakaWing(g,d,b,detail){
 let F=hub(g)
 if(b.index===5819||b.index===5820)return wing(g,F,b.index,detail)
 if(b.index===5824){
    let A=F.compose(25.746,10.937,-.041)
    mass(g,A,0,-.73,0,10.541,3.907,4.364,0xb2a894)
    coping(g,A,0,3.209,0,10.541,4.364,zinc)
    A.box(-4.391,.207,2.182,1.681,2.564,.164,brown)
    door(A,-4.379,.247,2.319,1.47,2.381,white)
    for(let x of [-2.037,.551,3.075]){
       A.panel(x,1.474,2.214,1.824,.917,0x46525c,-22)
       if(detail)bars(A,x,1.483,2.233,1.832,.905,iron)
    }
    return
 }
 sheds(g,F,b.index,detail)
}
