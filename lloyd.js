import {markPart} from "./fittings.js"
import {bush} from "./wood.js"
import {bench,planter} from "./outdoors.js"
import {frame} from "./masonry.js"
import {openwork} from "./gdanska-stone.js"
import {crown,hip,pediment} from "./classic.js"
import {TAU,lerp} from "./util.js"
// The former shipping-company villa at the fish market. All four brick
// elevations, transverse gables and the turret are separate local structures.
const ash=0xd6c6ae,ivory=0xf5e7cc,umber=0x6d493e,roof=0x767d87,red=0xf5c0ba
const wine=0x53261c,window=0x402420,metal=0x39383a,soil=0x8e7564
function lobe(F,x,y,z,r,detail){
  F.disk(x,y,z,r,ash,detail?14:7)
  if(detail){
    F.disk(x,y,z+.013,r*.78,umber,13)
    for(let i=0;i<5;i++){
      let t=i*TAU/5
      F.disk(x+Math.cos(t)*r*.41,y+Math.sin(t)*r*.41,z+.027,.324*r,ivory,7)
    }
    F.disk(x,y,z+.036,r*.26,ash,7)
  }
}
function frieze(g,F,w,detail,short=false){
 let y=6.16
 const {box}=F
 box(0,y-.084,0,w+.142,.122,.302,ash)
 box(0,y+.142,0,w+.146,.099,.251,ivory)
 box(0,y+.98,0,w+.221,.146,.311,ash)
 if(!short){
   box(0,7.357,0,w+.381,.194,.366,ivory)
   box(0,7.548,0,w+.49,.122,.566,metal)
 }
 let n=Math.max(2,Math.round(w/2.39)),j=w/n
 for(let i=0;i<n;i++){
   let x=(i+.5)*j-w/2
   if(short)lobe(F,x,6.759,.044,.232,detail)
   else{
     if(detail){
       F.box(x,6.414,.01,j-.39,.578,.092,0xbfb1a2)
       F.box(x,6.494,.052,j-.53,.422,.106,umber)
       for(let e of [-1,0,1])lobe(F,x+e*(j-.71)/3,6.7,.127,.212,true)
       if(i)lobe(F,x-j*.5,6.691,.117,.211,true)
     }else F.panel(x,6.415,.007,j-.39,.562,ash)
   }
 }
}
function opening(F,O,x,y,w,h,curve,detail,cnt=2){
 let top=y+h
 O.recess(x,y,w,h,{b:curve,depth:.213,edge:.171,rim:ivory,shadow:0xa09282,frame:window,columns:cnt,back:-21,glass:0x727379,sill:.396,bar:.072})
 if(!detail)return
 // Limestone springers and voussoirs span the opening and cast a shadow
 // along each arched fanlight. Small secondary lights sit behind the arch.
 const R=w*.5,trim=curve>.34?.167:.143
 let outline=crown(x,top-curve,w+trim,curve+trim*.64,10)
 for(let i=1;i<outline.length;i++)F.tube([...outline[i-1],.066],[...outline[i],.066],trim*.68,ivory,5)
 for(let s of [-1,1]){
    F.box(x+s*(R+.074),y-.07,.014,.134,h-curve+.079,.124,ash)
    F.box(x+s*(R+.079),top-curve-.037,.055,.242,.112,.187,ivory)
 }
 F.relief([[x-.082,top-.009],[x+.082,top-.009],[x+.181,top+.338],[x-.181,top+.338]],.157,.006,ivory)
 F.box(x,top+.304,.126,.356,.072,.191,ash)
 F.box(x,top-curve-.529,-.132,w,.079,.077,window)
 F.box(x,y-.182,.082,w+.474,.119,.342,ash)
 F.box(x,y-.107,.079,w+.499,.081,.437,metal)
 if(h>1.68&&w>1.02)for(let s of [-1,1])F.box(x+s*w*.377,y-.384,.041,.117,.208,.151,ash)
}
function low(F,O,x,detail){
 O.recess(x,.254,.732,1.008,{b:.149,depth:.163,rim:ash,edge:.166,columns:2,frame:metal,back:-22})
 if(detail){
   F.box(x,1.251,.037,.164,.177,.14,ivory)
   for(let j=-2;j<3;j++)F.box(x+j*.129,.28,-.056,.023,.852,.046,metal)
   for(let i=1;i<=2;i++)F.box(x,.271+i*.279,-.049,.766,.028,.052,metal)
 }
}
function quoins(F,x,y,H,detail){
 F.box(x,y,0,.277,H-y,.201,ash)
 if(!detail)return
 let n=Math.max(1,Math.floor((H-y)/.457))
 for(let i=0;i<n;i++)F.box(x,y+i*(H-y)/n,0,.411+(i%2?.1:-.044),(H-y)/n-.017,.272,ivory)
}
function cheeks(F,w,detail,high){
 const {box}=F
 box(0,-1.34,-.061,w+.204,1.57,.289,soil,53)
 box(0,1.502,.01,w+.267,.179,.374,ash)
 box(0,1.664,.02,w+.422,.083,.46,ivory)
 for(let s of [-1,1])quoins(F,s*(w/2-.117),.154,high,detail)
}
function door(g,F,O,detail){
 O.recess(0,1.598,1.637,3.588,{b:.215,depth:.265,edge:.184,rim:ivory,frame:metal,back:-21,glass:0x6f6972,bar:.077})
 F.box(0,1.561,-.182,1.65,2.553,.108,wine)
 if(detail){
  for(let s of [-1,1]){
    F.box(s*.402,1.651,-.089,.639,2.285,.083,0x793d2b)
    for(let [v,h] of [[1.75,.496],[2.354,1.48]]){
      F.box(s*.402,v,-.057,.487,h,.075,0x482519)
      F.box(s*.402,v+.044,-.031,.431,h-.089,.08,wine)
    }
  }
  F.box(0,1.607,-.071,.064,2.576,.121,window)
  F.box(0,4.087,-.107,1.68,.125,.203,window)
  F.box(-.086,2.688,.044,.042,.264,.141,0xc79945)
  F.box(0,5.19,.114,.331,.444,.228,ivory)
  for(let s of [-1,1])F.box(s*1.472,2.193,.049,.46,.38,.102,s>0?0x20427b:0x8b7b63)
 }
 for(let i=0;i<10;i++){
   let top=1.626-i*.159
   F.box(0,-.975,.311+i*.307,2.35,.975+top,.321,0xa2948b,53)
   F.box(0,top-.068,.341+i*.307,2.397,.084,.359,0xc6b4a1,53)
   for(let s of [-1,1])F.box(s*1.284,-1,.346+i*.311,.276,1.25+top,.371,ash,53)
 }
 if(detail)for(let s of [-1,1]){
   const x=s*1.286
   F.tube([x,2.445,.282],[x,.973,3.104],.037,metal)
   for(let i=0;i<4;i++)F.pole(x,1.809-i*.476,.282+i*.94,.672,.032,.031,metal,5)
 }
}
function crest(g,F,w,detail){
 const {box,tube,disk}=F
 let top=12.402
 const r=w*.5
 // The brick staircase and stone coping on the projecting end gables
 // follow individual courses up to the small carved finial.
 let o=openwork(g,F,detail)
 for(let s of [-1,1])opening(F,o,s*.583,7.219,.867,2.129,.414,detail,1)
 o.wall(-r,r,6.188,9.791,red,-31)
 F.relief([[-r,9.791],[r,9.791],[.34,top],[-.34,top]],0,-.382,red,-31)
 box(0,6.803,.013,2.514,.115,.342,ivory)
 for(let s of [-1,1]){
   quoins(F,s*(r-.112),6.2,9.678,detail)
   box(s*(r-.115),9.445,.003,.576,.187,.565,ivory)
   box(s*(r-.115),9.603,.002,.713,.095,.642,metal)
   tube([s*(r+.028),9.749,.036],[s*.276,top+.044,.036],.121,ash)
   tube([s*(r+.035),9.83,-.102],[s*.282,top+.131,-.102],.086,metal,4)
   if(detail){
    for(let i=0;i<7;i++){
      let x=lerp(r-.16,.498,(i+.261)/7)
      let y=lerp(9.819,top-.21,i/7)
      box(x*s,y,.059,.346,.321,.204,ivory)
    }
    for(let i=0;i<2;i++)box(s*(r-.23),9.691+.238*i,0,.362-.091*i,.235,.391,ash)
   }
 }
 disk(0,10.518,.045,.434,ivory,21)
 disk(0,10.518,.066,.329,window,18)
 disk(0,10.518,.088,.251,0x758594,18,-22)
 if(detail)for(let i=0;i<4;i++){
   let a=i*TAU/4
   disk(.351*Math.sin(a),10.518+.351*Math.cos(a),.103,.129,ash,9)
 }
 box(0,top-.079,-.133,.868,.253,.57,ivory)
 box(0,top+.172,-.151,.96,.092,.725,metal)
 pediment(F,0,top+.346,.111,.875,.219,ash,ivory)
}
function dormer(g,F,x,y,z,detail,big){
 const W=big?1.896:1.55
 let T=F.compose(x,z)
 for(let s of [-1,1])T.poly([[s*W/2,y,0],[s*W/2,y+1.57,0],[s*W/2,y+1.57,-2.059],[s*W/2,y,-2.13]],red,-31)
 let O=openwork(g,T,detail)
 O.recess(0,y+.162,W*.519,1.249,{b:.347,rim:big?ivory:metal,frame:window,columns:1})
 O.wall(-W/2,W/2,y,y+1.606,red,-31)
 T.pitch(0,-2.707,.254,W*.573,y+1.617,.668,roof,55,2.77,metal)
 pediment(T,0,y+1.562,.157,W+.03,.552,big?ivory:metal,red)
 if(big){
   for(let s of [-1,1]){
    quoins(T,s*.824,y+.01,y+1.481,detail)
    T.box(s*1.022,y+.032,.001,.363,.481,.281,ash)
    T.tube([s*1.358,y+.109,.029],[s*.888,y+1.03,.024],.128,ivory)
   }
 }
}
function gable(g,F,w,detail){
 let o=openwork(g,F,detail)
 low(F,o,0,detail)
 opening(F,o,0,2.64,2.231,2.581,.291,detail,3)
 o.wall(-w/2,w/2,-1.31,6.188,red,-31)
 cheeks(F,w,detail,6.19)
 F.box(0,5.984,.001,w+.149,.204,.308,ash)
 F.box(0,6.161,.015,w+.252,.11,.364,metal)
 if(detail){
   F.box(0,1.952,.032,2.564,.373,.192,ash)
   for(let i=-4;i<=4;i++)lobe(F,.259*i,2.119,.138,.139,true)
 }
 crest(g,F,w,detail)
}
function wing(g,F,w,detail,kind){
 let O=openwork(g,F,detail),n=Math.max(1,Math.floor(w/4.27))
 if(kind==='front'){
   for(let s of [-1,1]){
     for(let j of [-1,1]){
       let x=s*3.153+.667*j
       opening(F,O,x,2.659,1.031,2.475,.167,detail)
       low(F,O,x,detail)
     }
   }
   door(g,F,O,detail)
   dormer(g,F,0,7.661,-.638,detail,true)
   for(let u of [-4.3,-2.497,2.497,4.3]) {
     F.poly([[u-.52,8.489,-.824],[u+.52,8.489,-.824],[u+.52,9.408,-1.981],[u-.52,9.408,-1.981]],0x818994,-21)
     for(let s of [-1,1])F.tube([u+s*.529,8.489,-.824],[u+s*.529,9.408,-1.981],.053,metal)
     F.tube([u-.588,8.489,-.824],[u+.588,8.489,-.824],.059,metal)
   }
 }else for(let i=0;i<n;i++){
   let x=(i+.5)*w/n-w*.5
   let simple=kind==='east'||kind==='back'
   for(let v of [-1,1]){
    if(i===n-1&&v===1&&simple)continue
    let u=simple?x+v*.768:x+v*.663
    low(F,O,u,detail)
    opening(F,O,u,2.617,1.035,2.457,.256,detail)
   }
   if(simple&&i<n-1)dormer(g,F,x,8.162,-1.061,detail,false)
 }
 O.wall(-w/2,w/2,-1.282,7.682,red,-31)
 cheeks(F,w,detail,7.324)
 frieze(g,F,w,detail,kind==='back')
 if(detail)for(let s of [-1,1]){
    let x=s*(w/2-.397)
    F.pole(x,.093,.233,7.515,.056,.055,metal,6)
    for(let i=1;i<=5;i++)F.box(x,1.396*i,.164,.135,.062,.36,metal)
 }
}
export function lloyd(g,d,detail,f){
 g.base=34.28
 const Q=frame(g,202.5,271.75,.383)
 const A=Math.PI/2
 const west=Q.compose(-5,0,A)
 wing(g,west,11.58,detail,'front')
 wing(g,Q.compose(5.11,-10.425,A*2),10.99,detail,'river')
 wing(g,Q.compose(10.591,-7.254,-A),6.342,detail,'east')
 wing(g,Q.compose(8.311,-4.083),4.561,detail,'wing')
 wing(g,Q.compose(6.033,3.664,-A),15.494,detail,'back')
 wing(g,Q.compose(.3665,11.41),11.333,detail,'south')
 // Small returns where the wings project by different amounts.
 Q.box(-5.154,-1.16,5.816,.32,9.055,.061,red,-31)
 Q.box(-5.463,-1.16,-5.807,.922,10.393,.05,red,-31)
 Q.box(-.386,-1.16,-8.447,.06,10.385,5.584,red,-31)
 Q.box(-.386,7.658,-8.052,.049,1.564,4.415,red,-31)
 Q.box(-.749,7.2,.062,7.665,.474,21.03,metal)
 hip(west,.631,-5.518,22.209,11.496,7.669,4.471,roof,55,3.71,[.847,.713],metal)
 hip(Q,4.94,-7.284,11.822,6.832,7.676,3.141,roof,55,3.55,[1.026,.061],metal)
 // Two gables share the tower roof, the southern one meets the main ridge.
 const turret=Q.compose(-3.12,-8.53)
 gable(g,turret.compose(-2.741,0,A),5.48,detail)
 gable(g,turret.compose(0,-2.741,2*A),5.48,detail)
 gable(g,Q.compose(-5.307,8.603,A),5.614,detail)
 hip(turret,0,0,5.337,5.337,9.196,7.717,roof,55,3.316,[1,1],metal)
 Q.compose(-5.307,8.603,A).pitch(0,-5.834,.019,2.871,7.694,4.631,roof,55,3.27,metal)
 // A stepped brick infill between the gable and the side of the roof.
 for(let s of [-1,1]){
   let v=8.603+s*2.661
   Q.poly([[-5.296,7.62,v],[-5.296,9.811,v],[-2.06,7.621,v]],red,-31)
 }
 turret.pole(0,16.541,0,2.337,.054,.027,metal,7)
 turret.pole(0,16.938,0,.266,.143,.056,metal,9)
 turret.pole(0,17.479,0,.164,.13,.073,ash,7)
 if(detail){
  turret.tube([-.691,18.007,0],[.733,18.007,0],.024,metal)
  turret.relief([[-.81,18.007],[-.486,18.119],[-.448,17.879]],.062,-.064,metal)
  turret.relief([[.41,18.007],[.612,18.195],[.915,18.204],[.769,18.007],[.895,17.821],[.581,17.851]],.061,-.062,metal)
  turret.pole(0,18.739,0,.142,.072,.054,metal,8)
 }
 for(let [x,z,h] of [[2.136,6.228,12.407],[3.177,-7.543,11.205]]){
   Q.box(x,8.081,z,1.131,h-8.081,.858,red,-31)
   Q.box(x,h,z,1.316,.133,1,umber)
   Q.box(x,h+.125,z,1.252,.119,.984,metal)
   if(detail)for(let q of [-1,1])Q.box(x+q*.261,h+.233,z,.335,.043,.522,0x211c1a)
 }
 if(detail)for(let s of [-1,1])for(let i=0;i<11;i++){
   let x=-5.66-(i%2)*.395,v=s*(2.122+.711*i)
   let [X,,Z]=Q.P(x,0,v)
   bush(f,X,d.ground(X,Z)-.108,Z,.977+.25*Math.sin(i),i%4?.69:.948,i%5===1?7:4,0xb4be85,i)
 }
 for(let [u,v] of [[-5.342,-6.891],[-5.223,6.4],[-5.4,1.012],[-.822,-10.548],[4.011,-10.562]]){
    let [x,y,z]=Q.P(u,7.911,v)
    ;(g.bulbs??=[]).push({x,z,y:y+g.base,old:true,radius:5.82,strength:.387})
 }
 riverside(g,d,Q,detail,f)
}
const rim=x=>-24.347+.0165*x
const sites=[[-8.407,-22.79,1],[5.83,-22.73,1],[9.44,-22.57,0],[12.72,-22.47,1],[24.64,-21.97,1],[28.13,-21.89,0],[32.57,-21.72,1],[43.99,-21.65,0],[49.361,-21.65,1],[52.973,-21.52,0]]
function riverside(g,d,F,detail,f){
 const origin=g.base
 const iron=0x9ca5a5
 let n=32
 for(let j=0;j<=n;j++){
   let x=lerp(-13.623,59.67,j/n),v=rim(x)
   let [X,,Z]=F.P(x,0,v),y=d.drawY(X,Z)-origin
   F.pole(x,y-.182,v,1.229,.063,.056,iron,7)
   if(detail)F.pole(x,y-.177,v,.348,.114,.101,metal,7)
   if(j===0)continue
   let u=lerp(-13.623,59.67,(j-1)/n),t=rim(u)
   let [U,,V]=F.P(u,0,t),a=d.drawY(U,V)-origin
   for(let h of (detail?[.293,.644,1.026]:[1.026]))F.tube([u,a+h,t],[x,y+h,v],h===1.026?.058:.032,iron,6)
   F.tube([u,a+.01,t-.076],[x,y+.01,v-.076],.152,0x97918a,4)
 }
 if(detail)for(let [x,z,type] of sites){
   let [X,,Z]=F.P(x,0,z)
   g.base=d.drawY(X,Z)
   let P=F.compose(x,z,.016),first=g.count,leaf=f.count
   if(type)planter(P,f,g.base,true,1.124,.495,7)
   else bench(P,true,2.184)
   markPart(g,first,P,0,0,type?"planter":"bench")
   if(type)markPart(f,leaf,P,0,0,"planter",null,g.base)
 }
 g.base=origin
}
export function attachLloyd(d){
 const F=frame(null,202.5,271.75,.383)
 function rail(u,v,U,V,r,kind="bariera",fragile){
  let [x,,z]=F.P(u,0,v),[X,,Z]=F.P(U,0,V)
  d.obstacle({x,z,X,Z,kind,r,fragile})
 }
 rail(-13.623,rim(-13.623),59.67,rim(59.67),.133)
 rail(-5.3,-1.065,-7.648,-1.065,.297,"schody")
 rail(-5.3,1.065,-7.648,1.065,.297,"schody")
 rail(-7.467,-1.043,-7.467,1.043,.298,"schody")
 for(let [x,z,t] of sites)rail(x-(t?.146:.8),z,x+(t?.146:.8),z,t?.487:.316,"mała architektura",t?"planter":"bench")
}
