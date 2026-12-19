import {frame,flag} from "./masonry.js"
import {arched,sash,classicalColumn,hip,pediment,trim,stone,black,copings,ribbing} from "./classic.js"
import {bush} from "./wood.js"
import {TAU,lerp} from "./util.js"
// Old Market Square. Axes parallel to the historical street grid.
export const square=g=>frame(g,18.3,338,.297)
const ivory=0xf1eada,cream=0xe6ddca,mould=0xf7f4e9
const roof=0xb6aea7,iron=0x5c5753
function step(F,x,y,z,w=4,h=.51,n=3,m=stone){
 for(let j=0;j<n;j++){
  F.box(x,y+j*h/n-.29,z+(n-j)*.322-.165,w,.286+h/n,.424,m,-34)
 }
}
function sill(F,g,f,x,y,z,w){
 F.box(x,y,z,w,.16,.245,0x413731)
 for(let i=0;i<5;i++){
   let [X,Y,Z]=F.P(x+w*(i*.215-.43),y+.116,z)
   bush(f,X,g.base+Y,Z,.532,.277,5,0xf6ebdf,i)
 }
}
// Splayed joints of the voussoirs over the segmental openings.
function archivolt(F,x,y,z,width,height,rise) {
 const base=y+height-rise, r=width*.5
 for(const sign of [-1,1]){
   for(let i=0;i<4;i++){
     const a=(i+.5)*.24
     const dy=Math.sqrt(1-a*a)
     const X=x+sign*a*(r+.18), Y=base+rise*dy+.125
     const u=x+sign*a*(r+.594), v=base+rise*dy+.598
     F.poly([[X-.019,Y,z],[X+.019,Y,z],[u+.023,v,z],[u-.023,v,z]],0x948975)
   }
 }
}
function rWindow(F,g,f,x,z,level,detail,accent=false,planter=false){
 let y=[1.55,6.16,11.02][level]
 let w=accent?1.849:1.393,h=[2.92,2.77,3.012][level]
 let b=level===2?w*.5:level===0?.175:0
 sash(F,x,y,z+.035,w,h,b,detail,0x3c302c,mould,2,1,true)
 if(!detail)return
 if(level===0)archivolt(F,x,y,z+.031,w,h,b)
 if(level===2){
  F.box(x,y+h+.073,z+.053,.26,.215,.252,ivory)
  for(let s of [-1,1])F.box(x+s*w*.56,y+h-b-.03,z+.07,.25,.108,.271,mould)
 }
 if(planter)sill(F,g,f,x,y+.015,z+.204,w*.907)
}
function rusticate(F,width,detail,face=.012){
 let {box}=F
 box(0,-.8,0,width+.04,1.796,.158,0x948b82,-34)
 for(let h of [1.,5.327,10.063,14.68]){
  box(0,h,0,width+.12,.105,.36,h<2?stone:trim)
  box(0,h+.103,0,width+.03,.107,.253,ivory)
 }
 if(detail){
  ribbing(F,0,face,1.03,width,9.21,.336,0x948a79)
  for(let s of [-1,1]){
    let x=s*(width*.5-.53)
    for(let i=0;i<21;i++)F.box(x,1.21+i*.422,.061,.9,.387,.128,ivory)
    classicalColumn(F,x,10.267,.044,.781,4.413,detail)
  }
 }
}
function wing(g,f,F,w,count,detail,style=0){
 rusticate(F,w,detail)
 copings(F,0,0,15.397,w,detail)
 for(let i=0;i<count;i++){
  let x=(w-2.97)*((i+.5)/count-.5)
  for(let j=0;j<3;j++)rWindow(F,g,f,x,0,j,detail,false,style===1||j===2&&style===0)
  if(detail&&style===1){
    if(i===1){
      let {tube}=F
      for(let j=0;j<14;j++){
        let a=j/14-.5,b=a+1/14
        tube([x+3.036*a,9.282+.351*Math.cos(a*Math.PI),.207],[x+3.036*b,9.282+.351*Math.cos(b*Math.PI),.207],.103,trim,5)
      }
    }else F.box(x,9.196,.128,3.017,.151,.323,trim)
  }
 }
}
function shell(F,x,z,w,t,h,r,ends=[1,1]){
 F.box(x,-2,z,w,h+2,t,ivory,-37)
 hip(F,x,z,w+.57,t+.57,h,r,roof,55,3.94,ends,iron)
}
export function hall(g,d,detail,f){
 const F=square(g).compose(-81.8,-4.06,-Math.PI/2)
 g.base=39.42
 const {box,tube,panel}=F
 // Three wings of the former Jesuit college, with the two recessed bays
 // either side of the main projection and a lower annexe to the south.
 shell(F,-5.72,-11.278,67.504,11.106,15.308,4.25)
 wing(g,f,F.compose(-5.72,-5.724),67.493,21,detail,2)
 wing(g,f,F.compose(-5.72,-16.837,Math.PI),67.5,15,false,2)
 let L=F.compose(-32.824,5.715),R=F.compose(22.282,2.13)
 shell(F,-32.824,-5.167,14.182,21.761,15.38,3.626)
 wing(g,f,L,14.182,3,detail,2)
 wing(g,f,F.compose(-39.928,-5.258,Math.PI/2),21.869,6,detail,2)
 wing(g,f,F.compose(-25.72,-.012,-Math.PI/2),11.414,3,detail,2)
 shell(F,22.282,-6.8,11.35,17.86,15.373,4.132)
 wing(g,f,R,11.35,3,detail,1)
 wing(g,f,F.compose(27.969,-6.865,-Math.PI/2),17.905,5,detail,2)
 wing(g,f,F.compose(16.594,-1.785,Math.PI/2),7.827,2,detail,2)
 pediment(R,0,15.478,.209,11.25,3.765,trim,0xe9e0ca)
 for(let s of [-1,1])R.poly([[5.799*s,15.396,.09],[0,19.41,.09],[0,19.45,-8.59],[5.799*s,15.396,-8.59]],roof,55,3.94)
 flag(R,0,18.92,-1.82,4.81,2.275)
 let A=F.compose(-21.75,6.848)
 box(-21.75,-1,.576,7.982,10.834,12.531,ivory,-37)
 box(-21.75,9.807,.576,8.34,.116,12.86,iron,55)
 for(let B of [A,F.compose(-17.737,.41,-Math.PI/2)]){
   let w=B===A?8:12.722,n=B===A?3:4
   for(let h of [0,4.244,7.498,9.507])B.box(0,h,.046,w+.215,h===0?.734:.163,.432,h?trim:stone)
   for(let i=0;i<n;i++)for(let j=0;j<3;j++)sash(B,w*((i+.5)/n-.5),[1.4,5.045,7.87][j],.068,1.25,[2.278,1.928,1.347][j],j===2?.41:0,detail,black,trim,2,1)
 }
 // Main façade with a clock on a curved attic, iron balcony and portico.
 shell(F,-.016,-8.186,17.894,17.242,15.412,4.875)
 let M=F.compose(-.016,.45)
 rusticate(M,17.905,detail)
 copings(M,0,0,15.451,17.9,detail)
 for(let s of [-1,1]){
   let edge=F.compose(s*8.955,-2.61,-s*Math.PI/2)
   wing(g,f,edge,6.242,1,detail,2)
   let B=M.compose(s*5.908,.984)
   B.box(0,-1,-.507,5.077,16.372,1.05,ivory,-37)
   rusticate(B,5.083,detail,.029)
   copings(B,0,0,15.382,5.084,detail)
   for(let j=0;j<3;j++)rWindow(B,g,f,0,0,j,detail,false,true)
   for(let u of [-2.114,2.114])classicalColumn(B,u,10.25,.126,.55,4.425,detail)
   if(detail)B.pole(s*2.507,1,.203,14.203,.082,.093,0x948578,6)
 }
 M.box(0,-1,.151,6.791,16.442,.38,0xf5efdd,-37)
 M.box(0,14.626,.376,6.953,.443,.418,ivory)
 copings(M,0,.391,15.462,7.154,detail)
 M.relief([[-3.61,15.401],[3.61,15.401],[3.61,15.995],[3.16,16.023],[2.67,16.296],[2.134,16.813],[1.61,16.813],[1.237,17.117],[.803,17.342],[.396,17.479],[0,17.515],[-.396,17.479],[-.803,17.342],[-1.237,17.117],[-1.61,16.813],[-2.134,16.813],[-2.67,16.296],[-3.16,16.023],[-3.61,15.995]],.675,-.63,trim,-37,0x776b57,19)
 if(detail){
   ribbing(M,0,.354,1.02,6.78,13.55,.336,0xa99d8b)
   M.disk(0,16.314,.702,.845,stone,28)
   M.box(0,9.394,.362,6.775,.081,.217,mould)
   M.box(0,9.344,.368,6.774,.047,.182,0xc0b29d)
 }
 M.watch(0,16.314,.727,.763,0xeee9e1,0x293f4b)
 for(let s of [-1,1]){
   M.box(s*2.769,-.38,.457,.911,1.399,.328,stone,-34)
   classicalColumn(M,s*2.769,1,.457,.707,13.687,detail)
   arched(M,s*1.697,.433,.378,.543,2.444,.277,0x43332a)
   if(detail){
     if(s>0){
       for(let j=0;j<3;j++){
         const u=4.344,y=2.024+j*.402
         M.box(u,y-.018,1.054,.769,.376,.132,0x67493e)
         M.panel(u,y,1.125,.723,.332,0x8d2023)
         if(d.civicPlaques){
           M.panel(u,y+.158,1.139,.694,.148,0xffffff,d.civicPlaques[j])
           M.panel(u,y+.019,1.139,.561,.139,0xffffff,d.civicPlaques[3])
         }
       }
       for(const u of [4.131,4.557]){
         M.disk(u,3.468,1.089,.201,0x654942,14,19,0,TAU,.244)
         M.disk(u,3.468,1.104,.185,0xd4cabc,14,19,0,TAU,.224)
         M.disk(u,3.468,1.127,.106,0x8c2928,12,19,0,TAU,.159)
         M.disk(u,3.486,1.134,.032,mould,6,19,0,TAU,.092)
         for(const side of [-1,1]){
           M.poly([[u,3.475,1.136],[u+side*.079,3.536,1.136],[u+side*.063,3.437,1.136]],mould)
         }
       }
     }
     // Matching bronze wall lamps on the first floor.
     const x=s*1.651
     M.tube([x,7.53,.39],[x,7.766,.765],.036,black,5)
     M.pole(x,7.538,.765,.237,.076,.128,0xffdb94,5,-24)
     M.pole(x,7.759,.765,.105,.173,.041,black,5)
     M.pole(x,7.456,.765,.088,.046,.09,black,5)
   }
 }
 arched(M,0,.426,.365,2.116,2.526,1.04,0x241e1b)
 for(let s of [-1,1]){
  M.panel(s*.53,.451,.401,.982,2.379,0x48352a)
  for(let y of [.591,1.757])M.box(s*.53,y,.432,.749,.984,.043,0x261d1e)
  if(detail){
    M.panel(s*.53,1.904,.461,.609,.764,0x3c4548,-22)
    M.panel(s*.53,1.914,.478,.038,.753,0x47372d)
    M.panel(s*.53,2.272,.479,.614,.039,0x47372d)
    for(let i=0;i<4;i++)M.panel(s*1.697,.635+.492*i,.402,.36,.359,0x44494a,-22)
  }
  M.box(s*.114,1.401,.482,.043,.254,.099,0xddb257)
 }
 step(M,0,-.318,.352,5.94,.759,5)
 M.box(0,4.7,1.433,5.765,.387,2.167,ivory)
 M.box(0,5.068,1.454,5.958,.16,2.256,mould)
 sash(M,0,5.222,.378,1.991,3.642,.361,detail,0x392524,trim,3,1,true)
 sash(M,0,9.867,.378,1.84,4.208,.901,detail,0x392524,trim,2,1,true)
 if(detail){
  archivolt(M,0,5.222,.369,1.991,3.642,.361)
  // Wrought-iron gallery, lower rail and the fanlight over the front door.
  for(let j=-15;j<=15;j++)M.panel(.18*j,5.207,2.467,.035,1.023,black)
  M.box(0,5.355,2.479,5.384,.038,.082,black)
  M.box(0,6.047,2.479,5.384,.041,.082,black)
  M.box(0,2.872,.425,2.102,.098,.119,0x5b4637)
  for(let j=-2;j<=2;j++){
    const a=j*Math.PI/6,x=Math.sin(a)*.973,h=Math.cos(a)*.973
    M.tube([0,2.911,.417],[x,2.911+h,.417],.021,0x6a5441,4)
  }
  M.box(0,6.179,2.439,5.721,.088,.184,black)
  for(let s of [-1,1]){
    M.box(2.738*s,5.134,1.447,.122,1.124,2.034,trim)
    sill(M,g,f,s*1.786,5.886,2.562,1.932)
  }
  sill(M,g,f,0,9.806,.637,1.96)
  M.box(0,5.296,2.499,2.093,.866,.195,ivory)
  M.panel(0,5.423,2.606,1.913,.586,0xffffff,92)
  // Diagonal wall bracket and flag in the recessed first-floor bay.
  M.tube([-.903,6.077,.563],[-1.375,8.205,3.269],.034,0xc0beba,6)
  M.disk(-.903,6.077,.591,.093,black,8)
  const flagPoint=(t,v)=>[-1.375+.156*v-1.534*t,8.205-.701*v-.916*t+.084*Math.sin(6*t),3.269-.892*v+.109*Math.sin(t*7)]
  for(let i=0;i<8;i++)for(let j=0;j<2;j++){
    const u=i*.125,w=u+.125,v=j*.5
    M.poly([flagPoint(u,v),flagPoint(w,v),flagPoint(w,v+.5),flagPoint(u,v+.5)],j?0xb31231:0xf9f6ec)
  }
  for(let x of [-23,-14,-8,4,12,22]){
    box(x,18.198,-12,.685,2.117,.63,ivory)
    box(x,20.248,-12,.759,.133,.74,iron)
  }
 }
}
export function library(g,d,detail,f){
 const F=square(g).compose(38.013,40.119,-Math.PI+.011)
 g.base=39.434
 let corn=0xffeed9,m=0xffdfa0
 const {box,panel,pole}=F
 box(0,-1.2,-6.793,26.975,12.9,13.59,m,-37)
 hip(F,0,-6.785,27.452,13.945,11.7,6.055,0xffe6d3,54,3.598,[1,0])
 for(let B of [F,F.compose(-13.49,-6.794,Math.PI*.5),F.compose(0,-13.598,Math.PI)]){
  let main=B===F,n=B===F?9:B.a>F.a+2?9:4,W=n===4?13.575:26.933
  B.box(0,-1.886,.013,W+.123,2.302,.115,0x736962,-34)
  B.box(0,.388,0,W+.084,1.846,.111,0xe0c49d,-37)
  ribbing(B,0,.079,.421,W,1.821,.31)
  copings(B,0,0,11.72,W,detail,corn)
  B.box(0,2.185,0,W+.257,.197,.369,stone)
  B.box(0,2.371,.077,W+.309,.124,.354,corn)
  for(let j=0;j<n;j++){
    let u=(W-.495)*((j+.5)/n-.5)
    let front=main&&j===4
    if(!front)sash(B,u,3.223,.084,1.449,2.824,0,detail,0xece7da,0xeed6aa,2,3)
    else{
      B.box(0,2.215,.103,1.937,3.736,.169,0x574331)
      B.panel(0,2.35,.203,1.642,3.296,0xa7834e)
      for(let s of [-1,1]){
       B.panel(s*.403,2.549,.224,.68,2.857,0x7d5c34)
       B.box(.113*s,3.124,.244,.041,.403,.055,0x493a28)
      }
      B.panel(0,6.055,.255,2.044,.426,0xffffff,72)
    }
    if(!front&&Math.abs(u)>7)sash(B,u,.551,.082,1.315,.827,.208,detail,black,stone,2,0)
    sash(B,u,7.415,.074,1.446,2.849,0,detail,0xeee7d9,corn,2,2)
    if(j===0||j===n-1||n===9&&j>1&&j<=6)classicalColumn(B,u-(W-.495)*.5/n,2.47,.081,.529,8.668,detail,mould)
    if(j===n-1)classicalColumn(B,u+(W-.495)*.5/n,2.47,.08,.51,8.72,detail,mould)
  }
 }
 for(let i=0;i<36;i++){
   let x=(i-17.5)*.243
   pole(x,11.685,-.192,.468,.096,.041,stone,6)
   pole(x,12.135,-.192,.425,.052,.098,stone,6)
 }
 for(let x of [-4.298,-2.312,0,2.312,4.298]){
   box(x,11.66,-.309,.53,.937,.66,corn)
   box(x,12.517,-.279,.636,.109,.723,stone)
   pole(x,12.616,-.283,.266,.112,.233,stone,6)
 }
 box(0,12.478,-.246,9.183,.148,.329,corn)
 for(let x of [-10.676,10.676]){box(x,15.012,-6.8,.93,3.76,.983,0xecc88d);box(x,18.695,-6.8,1.04,.186,1.041,iron)}
 box(0,-.65,1.547,4.392,2.984,3.066,0xe2c69e,-34)
 box(0,2.188,1.56,4.77,.172,3.206,stone)
 for(let s of [-1,1]){
  let B=F.compose(2.163*s,1.71,-s*Math.PI*.5)
  step(B,0,-.478,0,2.436,2.813,16)
  B.box(0,-.568,5.366,2.716,.433,.621,stone)
  for(let n=0;n<16;n++){
    let h=2.15-n*.176,X=2.424+n*.319
    box(s*X,-.561,3.018,.351,h+.728,.417,stone,-34)
    if(detail){
     pole(s*X,h+.232,3.023,.39,.122,.069,mould,7)
     pole(s*X,h+.617,3.023,.336,.06,.139,mould,7)
    }
  }
  F.tube([s*2.116,3.327,3.026],[s*7.616,.305,3.026],.129,0x908679,5)
  for(let [x,y] of [[2.088,2.334],[7.434,-.408]]){
    box(s*x,y,3.023,.652,1.049,.628,trim)
    box(s*x,y+.993,3.023,.78,.122,.722,stone)
    pole(s*x,y+1.107,3.023,.392,.11,.286,0x716b69)
    pole(s*x,y+1.458,3.023,.081,.296,.294,0x676056)
  }
 }
 for(let j=-7;j<=7;j++){
   let x=j*.249
   pole(x,2.29,3.023,.514,.116,.061,mould,6)
   pole(x,2.792,3.023,.459,.067,.105,mould,6)
 }
 box(0,3.182,3.023,4.027,.158,.306,0xaba191)
 panel(0,.255,3.106,1.321,1.657,0x584634)
}
