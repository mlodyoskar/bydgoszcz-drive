import {recordPart} from "./fittings.js"
import {bench} from "./outdoors.js"
import {crownTree} from "./orchard.js"
import {bush} from "./wood.js"
import {lay} from "./masonry.js"
import {frame,flag} from "./masonry.js"
import {openwork,ogee} from "./gdanska-stone.js"
import {hip,crown,arched} from "./classic.js"
import {TAU,lerp} from "./util.js"
// Three wings of the former post and telegraph offices. The ground falls
// about three metres between Jagiellońska and the embankment. The wings
// follow different survey axes and share the two cut-off corners.
const base=34.52,brick=0xfff0e2,vivid=0xffefe3,red=0xa44931,wine=0x6a2f21,soot=0x492e24
const iron=0x36383b,patina=0x454947,steel=0x67706a,clay=0xffe6c6,terra=0x974930
const cream=0xf5ebd3,ash=0xbeb0a3,stone=0xc6b3a5,wood=0x402c27,gloss=0x4a5a55
const axis=.38,datum=g=>frame(g,257,163,axis)
function side(P,x,z,X,Z){
 let F=P.compose((x+X)*.5,(z+Z)*.5,Math.atan2(Z-z,X-x))
 F.w=Math.hypot(X-x,Z-z)
 return F
}
function light(g,F,x,y,z,s=.76,r=5.1){
 let [X,,Z]=F.P(x,y,z)
 ;(g.bulbs??=[]).push({x:X,z:Z,y:y+base,old:true,radius:r,strength:s})
}
function quartz(F,x,y,z,r,detail,m=cream){
 const {disk}=F
 disk(x,y,z,r,soot,detail?20:9)
 disk(x,y,z+.016,r*.87,patina,detail?20:9)
 if(detail){
    disk(x,y,z+.026,r*.735,m,18)
    for(let i=0;i<6;i++){
      let a=i*TAU/6
      disk(x+Math.cos(a)*r*.455,y+Math.sin(a)*r*.455,z+.035,r*.21,iron,9)
    }
    disk(x,y,z+.043,r*.129,iron,9)
 }
}
// Fired header courses in two shades. Use a single façade-aligned mesh
// for the edge of each wedge, even where an arch meets a projecting pier.
function voussoirs(F,x,y,w,h,t,z,n=13,a=terra,b=soot,point=0){
 function curve(w,h){
   if(!point){
     if(h>w*.5)return Array.from({length:n+1},(_,i)=>[x-.5*w*Math.cos(Math.PI*i/n),y+h*Math.sin(Math.PI*i/n)])
     return crown(x,y,w,h,n)
   }
   const R=w/2,d=(h*h-R*R)/(2*R),radius=R+d,theta=Math.acos(d/radius)
   return Array.from({length:n+1},(_,i)=>{
     let j=(i*2-n)/n,A=theta*(1-Math.abs(j))
     return [x+Math.sign(j)*(radius*Math.cos(A)-d),y+radius*Math.sin(A)]
   })
 }
 let A=curve(w,h),B=curve(w+2*t,h+t)
 for(let i=0;i<n;i++)F.poly([[...A[i],z],[...A[i+1],z],[...B[i+1],z],[...B[i],z]],i%2===0?a:b)
}
function diamond(F,u,y,z,r,h,m=soot){
 F.poly([[u-r,y,z],[u,y+h,z],[u+r,y,z],[u,y-h,z]],m)
}
function piping(F,x,y,z,h,detail){
 let {pole,box}=F
 pole(x,y,z,h,.076,.067,patina,detail?7:4,-25)
 if(!detail)return
 for(let j=.281;j<h;j+=2.615){
   pole(x,j+y,z,.103,.086,.086,steel,6)
   box(x,y+j,z-.105,.138,.088,.215,iron)
 }
}
function pinnacle(F,x,y,z,r,h,detail){
 let {box,pole}=F
 box(x,y-.07,z,r*1.72,.15,r*1.72,patina)
 pole(x,y+.07,z,h,r,.018,terra,5)
 if(detail){
   pole(x,y+h-.07,z,.91,.022,.018,iron,5)
   for(let q of [.11,.43,.72])pole(x,y+h+q,z,.124,.091,.012,iron,5)
   pole(x,y+h+.808,z,.188,.064,0,iron,4)
 }
}
function aperture(F,O,x,y,w,h,b,detail,m=wood,cols=2,rich=false){
 const options={b,depth:.245,shadow:0x874737,rim:0x9d462d,edge:.127,back:-21,frame:m,bar:.066,columns:cols,sill:.388,style:0,glass:rich?0x686467:undefined}
 O.recess(x,y,w,h,options)
 if(!detail)return
 let q=y+h-b
 voussoirs(F,x,q,w+.022,b+.019,.171,.051,b>.52?17:13,0xb76748,rich?0x543329:0x843d2d)
 if(rich){
    voussoirs(F,x,q,w+.4,b+.211,.069,.056,14,soot,patina)
    for(let s of [-1,1])F.box(x+s*(w*.5+.106),y,.042,.128,h-b,.15,0xeca684,-35)
 }
 F.box(x,y-.144,.028,w+.347,.129,.406,steel)
 F.box(x,y-.197,.073,w+.399,.081,.267,soot)
 if(h>1.8){
   F.box(x,y+.68*(h-b),-.164,w,.079,.086,m)
   if(b>.5)F.box(x,q-.015,-.163,.057,b*.973,.074,m)
   if(cols===2)F.box(x,y+.131,-.163,.067,h-b-.131,.079,m)
 }
}
function stack(g,F,x,y,w,detail,lower=2){
 F.box(x,y,-1.12,w,lower+1.23,.989,brick,-31)
 F.box(x,y+lower+.942,-1.12,w+.172,.152,1.127,wine)
 F.box(x,y+lower+1.22,-1.12,w+.212,.141,1.211,red)
 if(detail)for(let s of [-1,1])F.box(x+s*w*.245,y+lower+1.346,-1.12,w*.306,.089,.455,0x36211c)
}
function dormer(F,x,y,z,detail,big){
 let {box,pitch}=F,W=big?1.86:1.291,H=big?1.253:.832
 box(x,y,z-1.397,W,H,2.794,wood)
 F.relief([[x-W*.5,y+H],[x+W*.5,y+H],[x,y+H+W*.441]],z,z-2.812,0x654130)
 pitch(x,z+.236,z-2.78,W*.623,y+H-.053,W*.587,clay,54,3.126,terra)
 let w=W*.679
 F.panel(x,y+.061,z+.022,w,H-.08,0x6d7172,-22)
 if(!detail)return
 for(let s of [-1,0,1])box(x+s*w*.5,y,z+.065,.072,H,.093,wood)
 box(x,y+H*.69,z+.049,w,.07,.07,wood)
 box(x,y-.039,z-.069,W+.188,.108,.54,patina)
 for(let s of [-1,1])F.tube([x+s*W*.513,y+H,z+.028],[x,y+H+W*.466,z+.028],.066,soot)
 F.pole(x,y+H+W*.52,z+.123,.511,.047,.015,iron,4)
}
function cornice(g,F,w,y,detail,dec=true){
 let {box}=F
 box(0,y-.369,-.029,w,.099,.321,soot)
 box(0,y-.251,.025,w+.014,.211,.452,brick,-35)
 box(0,y-.061,.097,w+.038,.132,.596,patina)
 if(!detail||!dec)return
 let n=Math.round(w/.553)
 for(let i=0;i<n;i++){
   let x=w*((i+.5)/n-.5)
   box(x,y-.54,.073,.226,.312,.234,0x843e2e)
   box(x,y-.47,.108,.273,.127,.308,red)
 }
}
function baseCourse(F,w,datum){
 F.box(0,datum-1.61,-.147,w,2.497,.523,stone,-34)
 F.box(0,datum+.865,.024,w,.207,.409,0x9b6c56)
 F.box(0,datum+1.056,.035,w,.149,.48,soot)
}
function gothic(F,x,y,z,w,h,detail,centre=false){
 let {box}=F
 let r=w*.5,chimney=centre?.364:.293
 let y1=y+h,apex=y1+.244
 F.relief([[x-r,y-.14],[x+r,y-.14],[x+r,y+.593],[x,apex],[x-r,y+.593]],z,z-.398,brick,-31)
 F.pitch(x,z-.148,z-5.09,r+.031,y+.462,h-.336,clay,54,3.31,terra)
 for(let s of [-1,1]){
    let u=x+s*(r-.151)
    box(u,y-.325,z-.14,chimney,h*.928,.56,brick,-35)
    pinnacle(F,u,y+h*.89,z-.14,.238,.747,detail)
    if(detail){
      let step=Math.max(2,Math.floor(h/.41))
      for(let j=0;j<step;j++){
        let e=(j+.5)/step
        box(x+s*r*(1-e),y+.551+(h-.329)*e,z-.137,r/step+.12,.472,.438,red)
      }
      F.tube([x+s*r,y+.592,z+.074],[x,y1+.246,z+.074],.083,soot,4)
    }
 }
 for(let s of [-1,1]){
    const u=x+s*w*.092
    arched(F,u,y+.331,z+.029,w*.143,h*.553,w*.0715,soot)
    arched(F,u,y+.397,z+.052,w*.087,h*.538,w*.0435,centre?cream:ash)
 }
 quartz(F,x,y1-.856,z+.033,w*.095,detail,ash)
 pinnacle(F,x,apex,z-.159,.187,.417,detail)
}
// Quatrefoils in the brick spandrels along Stary Port.
function portBay(g,F,w,detail,kind){
 const {box}=F, O=openwork(g,F,detail)
 let h=11.137
 const large=kind===2, flank=kind===1,corner=kind===3,plain=kind===0
 baseCourse(F,w,-.067)
 let centres=large?[-2.038,0,2.038]:flank||corner?[0]:[-3.227,0,3.227]
 if(kind===-1)centres=Array.from({length:Math.round(w/2.769)},(_,i,a)=>w*((i+.5)/Math.round(w/2.769)-.5))
 for(let i=0;i<centres.length;i++){
    let u=centres[i],wide=flank?1.931:kind===-1?1.446:1.595
    let m=(i%2===0&&kind===-1||corner)?0xd8d1c5:wood
    let door=flank&&F.entry
    if(door){
       O.recess(u,.184,1.909,3.786,{b:.389,depth:.312,shadow:wine,back:0})
       box(u,.084,-.311,2.092,3.953,.189,wood)
       for(let s of [-1,1]){
         F.panel(u+.405*s,.681,-.199,.698,2.221,0x3c3933,-21)
         F.tube([.121*s,1.265,-.145],[.121*s,1.804,-.145],.037,0xbb9348)
       }
       F.relief([[-1.31,3.23],[1.31,3.23],[0,5.386]],.184,-.061,brick,-35)
       F.disk(0,4.291,.195,.41,ash)
       quartz(F,0,4.348,.203,.347,detail)
       for(let j=0;j<2;j++)box(0,j*.102-.069,.212-j*.125,2.17,.124,.692-j*.1,stone,-34)
    }else{
       aperture(F,O,u,1.608,corner?2.45:wide,3.564,.374,detail,m,2,flank)
       if(detail&&corner)for(let k=-6;k<=6;k++)box(k*.18,1.608,-.046,.026,3.203,.053,iron)
    }
    if(!corner)aperture(F,O,u,6.449,wide,3.391,flank?.385:.73,detail,m,2,true)
    if(detail&&plain){
      for(let s of [-1,1])diamond(F,u+s*1.117,9.531,.079,.151,.146,patina)
      for(let j=0;j<2;j++){
        let v=u+(j-.5)*.298
        F.box(v,5.628,.084,.173,.263,.133,0xd18c66)
      }
    }
 }
 if(corner){
    for(let s of [-1,1])aperture(F,O,.801*s,6.488,1.225,3.318,.619,detail,cream,2,true)
 }
 O.wall(-w*.5,w*.5,-.211,h,brick,-31,0,0,2.473)
 for(let y of [5.381,5.861,10.48]){
    box(0,y,.024,w,.107,.194,soot)
    box(0,y+.092,.027,w,.116,.23,0xcb6642)
 }
 box(0,6.032,.04,w,.172,.39,gloss)
 if(detail){
    for(let s of [-1,1]){
      let u=s*(w/2-.121)
      box(u,1.16,.045,.244,9.991,.259,brick,-35)
      for(let y of [2.216,2.593,4.471,4.867,8.269,8.563])box(u,y,.111,.276,.073,.162,iron)
    }
    let n=Math.floor(w/.428)
    for(let j=0;j<n;j++){
      let u=w*((j+.5)/n-.5)
      diamond(F,u,5.731,.077,.156,.143,j%2?0xa66041:soot)
    }
 }
 cornice(g,F,w,h,detail)
 if(plain||kind===-1){
   for(let u of centres)dormer(F,u,11.798,-.63,detail,true)
   return
 }
 let rise=corner?13.27:large?13.327:11.671
 box(0,h,-.349,w,rise-h,.727,brick,-31)
 if(corner){
    F.watch(0,12.068,.17,.81,cream,iron)
    for(let s of [-1,1]){
      diamond(F,s*1.963,12.061,.099,.594,.557,soot)
      diamond(F,s*1.963,12.061,.114,.51,.464,0xba5f40)
      quartz(F,s*1.963,12.046,.159,.291,detail)
    }
    flag(F,.124,rise+3.018,-.638,4.747,2.113)
 }else if(large){
    for(let i of centres)arched(F,i,11.367,.035,1.32,1.242,.388,i?0x4c4845:ash,i?-21:19)
 }
 gothic(F,0,rise,.192,corner?2.911:flank?2.879:3.188,corner?3.969:flank?4.492:3.57,detail,corner||large)
 if(large||corner)for(let s of [-1,1]){
    let x=s*(w/2-.177)
    box(x,h,.021,.347,rise-h+1.333,.413,brick,-35)
    pinnacle(F,x,rise+1.323,.021,.289,.873,detail)
 }
 light(g,F,0,6.2,.72,.773,5.45)
}
function door(g,F,O,y,detail,tower=false){
 let {box}=F
 let W=2.642, h=3.507
 O.recess(0,y,W,h+1.268,{b:1.291,back:0,depth:.491,rim:0xc2b7a3,shadow:0x391d17,edge:.192})
 box(0,y,-.464,2.77,h+1.319,.148,cream)
 for(let s of [-1,1]){
    let u=s*.652
    arched(F,u,y,-.371,1.263,3.051,.262,0x211c1c)
    if(detail){
       for(let v of [-.238,.238]){
          arched(F,u+v,y+1.539,-.343,.369,1.121,.189,0x78615a,-22)
          box(u+v,y+.27,-.344,.413,.934,.042,0x48322b)
          for(let j=0;j<3;j++)diamond(F,u+v,y+1.776+.391*j,-.29,.115,.143,patina)
       }
       box(u,y+1.31,-.317,1.113,.134,.065,0x533e2a)
       F.tube([u-s*.444,y+1.045,-.234],[u-s*.444,y+1.339,-.234],.031,0xbd9861)
    }
    let X=1.493*s
    box(X,y,-.072,.41,h,.544,brick,-31)
    box(X,y-.051,.047,.571,.493,.627,soot)
    box(X,y+h-.212,.082,.513,.206,.586,patina)
    box(s*2.013,y+1.868,.081,.53,.597,.152,0xa61e19)
    if(detail){
       for(let q=0;q<14;q++)box(X,y+.518+q*.196,.201,.388,.079,.13,patina)
       for(let d of [-1,1])F.tube([s*2.013,y+2.031,.176],[s*2.013+d*.166,y+2.262,.18],.057,cream,4)
       F.pole(s*2.013,y+1.972,.184,.302,.038,.019,cream,4)
    }
 }
 box(0,y,-.29,.124,3.135,.173,patina)
 quartz(F,0,y+3.976,-.303,.671,detail,stone)
 for(let j=0;j<4;j++)voussoirs(F,0,y+h,W-.052+j*.236,1.339+j*.105,.139,.029+j*.027,detail?24:12,red,j%2?patina:soot,1)
 for(let i=0;i<3;i++)box(0,y-.167-i*.132,-.068+i*.139,3.21,.163,.648+i*.276,stone,-34)
 box(0,y+5.503,.127,3.991,.18,.522,patina)
 if(tower)for(let s of [-1,1]){
    box(2.932*s,y-.216,.142,.289,5.651,.699,brick,-35)
    for(let k=0;k<4;k++)box(2.932*s,y+3.901+k*.181,.386,.371,.086,.328,patina)
 }
 light(g,F,0,y+3.435,.963,.962,4.848)
}
function tallWall(g,F,w,detail,n,h=17.566,opts={}){
 let {box}=F,O=openwork(g,F,detail)
 let sep=w/n, y=opts.y??2.617
 let start=opts.y1??8.443
 for(let i=0;i<n;i++){
   let x=(i+.5-n*.5)*sep
   const wid=Math.min(1.947,sep*.581)
   if(opts.door&&i===Math.floor(n/2)){
     O.recess(x,y,2.713,4.587,{b:1.319,back:0,depth:.431})
     box(x,y-.092,-.421,2.815,4.792,.106,wood)
     F.panel(x,y+.882,-.362,2.49,2.421,0x45454a,-22)
     box(x,y,-.29,.084,3.293,.174,wood)
     quartz(F,x,y+3.848,-.302,.537,detail)
     voussoirs(F,x,y+3.265,2.706,1.335,.238,.064,detail?19:8,red,patina)
   }else aperture(F,O,x,y+1.094,wid,start-y-1.773,Math.min(wid*.5,.891),detail,wood)
   for(let j=0;j<2;j++){
      aperture(F,O,x,start+.622+j*4.211,wid,3.308,j?.883:.403,detail,wood,2,j===1)
   }
   if(detail){
      let z=.065
      if(i){
        let X=x-sep*.5
        box(X,start+.307,.05,.403,h-start-.68,.189,brick,-35)
        box(X,start-.243,z,.566,.651,.432,brick,-31)
        box(X,start-.252,.1,.499,.134,.516,patina)
      }
      for(let j=0;j<3;j++){
        let u=x+(j-1)*wid*.329
        F.panel(u,start+3.978,.016,wid*.24,.643,wine)
        F.panel(u,start+4.009,.026,wid*.157,.517,0xd78e69)
        arched(F,u,start+4.05,.044,wid*.091,.262,.074,patina)
      }
   }
   if(!opts.bare&&i%2===0&&w>7)dormer(F,x,h+.968,-.914,detail,false)
 }
 O.wall(-w*.5,w*.5,-.83,h,brick,-31,0,0,2.617)
 baseCourse(F,w,y-.286)
 box(0,start-.184,.047,w,.207,.58,patina)
 box(0,start-.289,-.071,w,.119,.441,soot)
 cornice(g,F,w,h,detail,false)
 if(!opts.bare&&detail){
   for(let i=0;i<Math.floor(w/.561);i++)diamond(F,-w*.5+.336+.558*i,h-.583,.042,.124,.138,soot)
 }
}
function centreNorth(g,F,detail){
 let {w,box}=F,O=openwork(g,F,detail),half=w*.5,h=17.566
 const y=3.182
 door(g,F,O,y,detail)
 for(let s of [-1,1]){
   let x=4.379*s
   aperture(F,O,x,3.729,1.606,3.726,.921,detail,wood,2,true)
   aperture(F,O,x,9.112,1.614,3.42,.528,detail,wood)
   aperture(F,O,x,13.674,1.957,3.343,.941,detail,wood,2,true)
   box(x,y+.299,-.022,3.217,.219,.305,stone)
   box(x,8.713,.036,3.89,.129,.312,patina)
   box(x,13.243,.033,3.94,.213,.537,steel)
   F.relief([[x-1.94,h-.041],[x+1.94,h-.041],[x,h+3.429]],.143,-.986,brick,-31)
   F.pitch(x,.063,-4.35,1.941,h-.174,3.533,clay,54,3.4,patina)
   quartz(F,x,18.384,.181,.739,detail)
   for(let a of [-1,1]){
     let u=x+1.929*a
     box(u,8.495,.102,.41,h-8.21,.349,brick,-35)
     F.tube([u,h,.144],[x,h+3.456,.144],.126,patina,4)
     pinnacle(F,u,h+.172,.116,.282,.811,detail)
   }
   box(s*2.461,8.43,.107,.383,14.427,.667,brick,-35)
   pinnacle(F,s*2.461,22.857,.107,.307,.914,detail)
   piping(F,s*(half-.047),2.576,.164,14.591,detail)
 }
 O.wall(-half,half,1.623,h,brick,-31,0,0,2.611)
 // Two triforia behind a shallow projecting brick screen.
 let U=F.compose(0,.271)
 let D=openwork(g,U,detail)
 for(let i of [-1,0,1]){
   aperture(U,D,i*1.333,9.176,1.008,3.254,.531,detail,wood,2,true)
   aperture(U,D,i*1.333,13.582,1.006,2.613,.491,detail,wood,2,true)
 }
 D.wall(-2.446,2.446,8.428,20.384,brick,-31,0,0,2.611)
 U.box(0,13.229,.029,5.123,.191,.482,patina)
 quartz(U,0,17.392,.137,1.129,detail)
 voussoirs(U,0,15.481,3.973,3.283,.242,.077,detail?26:14,soot,red,1)
 for(let s of [-1,1])quartz(U,s*1.284,16.794,.158,.494,detail)
 U.relief([[-2.534,18.915],[2.534,18.915],[2.534,23.41],[0,26.398],[-2.534,23.41]],.092,-2.747,brick,-31)
 U.pitch(0,-.074,-8.264,2.556,23.277,3.221,clay,54,3.621)
 for(let i of [-1,0,1]){
   let H=i===0?7.409:4.768
   U.box(i*1.461,19.016,.246,.348,H,.467,brick,-35)
   pinnacle(U,i*1.461,18.973+H,.246,.263,.846,detail)
   for(let s of [-1,1])arched(U,i*1.461+s*.316,19.42,.137,.352,H-1.319,.162,cream)
 }
 U.disk(0,20.381,.538,.812,wine)
 U.disk(0,20.381,.556,.684,0xbd2424)
 U.disk(0,20.381,.582,.426,cream,6)
 box(0,8.305,.136,w,.217,.586,patina)
 light(g,F,0,13.381,1.548,.779,5.6)
}
function northEntry(g,F,detail){
 let {box,w}=F, O=openwork(g,F,detail),h=17.769
 const y=2.968
 door(g,F,O,y,detail,true)
 for(let s of [-1,1]){
   let u=s*3.764
   aperture(F,O,u,3.769,.872,2.642,.436,detail,wood,2,true)
   aperture(F,O,u,9.81,.889,2.614,.476,detail,wood,2,true)
   for(let q of [-1,1])aperture(F,O,u+q*.408,14.339,.629,2.213,.33,detail,wood,1)
   for(let k=0;k<2;k++){
     let H=8.988+k*4.419
     aperture(F,O,s*.949,H,1.589,3.279,.817,detail,wood,2,true)
     quartz(F,s*.927,H+2.546,.019,.296,detail)
   }
   box(u,8.791,.023,2.172,.198,.613,patina)
   box(u,13.164,.036,2.171,.161,.514,patina)
   box(s*2.424,3.212,.069,.401,14.729,.353,brick,-35)
   F.relief([[u-1.261,17.359],[u+1.261,17.359],[u,19.42]],.181,-2.617,vivid,-31)
   quartz(F,u,17.889,.218,.534,detail)
   pinnacle(F,u,19.422,-.117,.261,.687,detail)
   for(let q of [-1,1])F.tube([u+q*1.269,17.389,.27],[u,19.431,.27],.086,soot,4)
 }
 O.wall(-w/2,w/2,-.773,h,brick,-31,0,0,2.416)
 for(let v of [8.52,13.02,17.586])box(0,v,.018,w,.19,.536,patina)
 quartz(F,0,16.954,.073,.399,detail)
 voussoirs(F,0,15.229,3.867,2.292,.176,.053,detail?20:8,red,soot,1)
 let Z=-3.192
 box(0,h,Z,5.388,8.016,6.014,brick,-31)
 box(0,25.721,Z,5.511,4.22,5.995,brick,-31)
 for(let j=0;j<4;j++){
    let E=F.compose(0,Z,Math.PI*.5*j).compose(0,j%2?2.708:3.024)
    if(j!==2){
      for(let k of [-1,0,1]){
         arched(E,k*1.116,18.423,.04,1.011,5.843,.546,soot)
         arched(E,k*1.116,18.55,.058,.851,5.676,.421,cream)
         arched(E,k*1.116,21.177,.074,.419,2.856,.209,wood,-22)
      }
      arched(E,0,18.271,.071,1.593,1.556,.631,iron)
      E.watch(0,19.192,.143,.618,cream,patina)
      E.box(0,25.298,.009,5.596,.145,.32,patina)
      for(let k=0;k<10;k++)diamond(E,(k-4.5)*.51,25.582,.083,.237,.191,ash)
    }
    E.box(0,25.947,.048,5.668,.247,.257,iron)
    E.box(0,29.784,.042,5.857,.291,.516,patina)
    E.box(0,34.715,.041,5.992,.442,.316,brick,-31)
    if(detail){
      for(let k=0;k<10;k++)E.box(0,30.246+k*.413,-.062,4.418,.149,.198,iron)
      for(let s of [-1,1])E.box(.94*s,30.134,-.114,.088,4.581,.106,iron)
    }
    voussoirs(E,0,33.453,4.267,1.124,.226,.139,detail?19:8,soot,cream)
 }
 for(let s of [-1,1])for(let q of [-1,1]){
    let X=s*2.423,T=Z+q*2.753
    box(X,17.66,T,.747,17.435,.83,brick,-35)
    for(let V of [25.507,29.333,30.229,34.309,35.092])box(X,V,T,.937,.219,1.034,soot)
    if(detail)for(let v=30.361;v<34.176;v+=.292)box(X,v,T,.788,.081,.876,ash)
    pinnacle(F,X,35.254,T,.539,1.727,detail)
 }
 box(0,34.777,Z,5.774,.521,6.485,patina)
 for(let s of [-1,1]){
    F.poly([[-2.931,35.281,Z+s*3.26],[2.931,35.281,Z+s*3.26],[.643,41.232,Z+s*.756],[-.643,41.232,Z+s*.756]],clay,54)
    F.poly([[s*2.931,35.281,Z-3.26],[s*2.931,35.281,Z+3.26],[s*.643,41.232,Z+.756],[s*.643,41.232,Z-.756]],clay,54)
    for(let q of [-1,1])F.tube([s*2.931,35.281,Z+q*3.26],[s*.643,41.25,Z+q*.756],.083,terra,5)
    F.pole(s*.693,41.208,Z,.975,.051,.014,iron,5)
 }
 box(0,41.202,Z,1.384,.127,1.596,terra)
 light(g,F,0,14.351,1.361,.862,5.327)
 light(g,F,0,25.988,1.601,.794,6.219)
}
function courtyard(g,F,w,detail,h,n,count=2){
 let W=w/n,dy=(h-1.719)/count
 F.box(0,-.839,-.212,w,h+.84,.424,brick,-31)
 for(let i=0;i<n;i++)for(let j=0;j<count;j++){
   let x=(i+.5-n*.5)*W,y=j*dy+2.031
   let ww=Math.min(W*.507,1.687),hh=dy*.657
   arched(F,x,y,.048,ww,hh,.224,0x535f64,-21,5)
   if(detail){
     F.box(x,y-.141,.053,ww+.223,.143,.219,patina)
     F.box(x,y+hh*.711,.093,ww,.086,.092,wood)
     F.box(x,y,.098,.067,hh+.171,.084,wood)
   }
 }
 cornice(g,F,w,h,detail,false)
}
function river(g,P,detail){
 let F=side(P,-26.838,45.688,13.512,44.273)
 let corners=[-F.w*.5,-15.218,-3.557,3.588,15.224,F.w*.5]
 for(let i=0;i<5;i++){
   let l=corners[i],r=corners[i+1],offset=i%2?0:.273
   let C=F.compose((l+r)*.5,offset)
   if(i===4)C.entry=true
   portBay(g,C,r-l,detail,[1,0,2,0,1][i])
   if(!offset)continue
   for(let x of [l,r]){
     F.box(x,-.61,-.07,.154,11.925,.781,brick,-35)
     piping(F,x,.341,.368,10.681,detail)
   }
 }
 hip(F,-.201,-5.019,41.019,10.51,11.038,6.566,clay,54,3.625,[.237,.997],terra)
 let E=side(P,13.503,44.282,13.373,34.058)
 portReturn(g,E,detail)
 let H=side(P,13.373,34.058,-12.803,35.266)
 courtyard(g,H,H.w,detail,11.038,8)
 let C=side(P,-31.718,41.407,-26.838,45.688)
 portBay(g,C,C.w,detail,3)
 C.box(0,11.001,-2.14,C.w-.225,2.218,4.267,brick,-31)
 C.pitch(0,-.244,-8.468,2.936,13.219,3.942,clay,54,3.681)
 let W=side(P,-34.53,7.805,-31.718,41.407)
 let end=W.w*.5
 for(let [L,R,t] of [[-end,-11.806,1],[-11.806,11.776,-1],[11.776,end,1]]){
    let A=W.compose((L+R)*.5,t===1?.146:0)
    if(R===end)A.entry=true
    portBay(g,A,R-L,detail,t)
 }
 for(let x of [-11.806,11.776])piping(W,x,.709,.263,10.191,detail)
 W.box(0,-.309,-7.262,W.w,.94,14.068,stone,-34)
 hip(W,-.451,-8.204,W.w+2.126,16.837,11.062,6.667,clay,54,3.386,[.193,.644],terra)
 let R=side(P,-13.528,35.682,-15.253,6.748)
 courtyard(g,R,R.w,detail,11.074,9)
 for(let [u,v] of [[-12.997,12.074],[13.486,12.031]]){
    stack(g,F.compose(0,-4.108),u,v+3.033,1.126,detail)
 }
 if(detail){
   // Two courses of contrasting clay tiles follow the pitch of the roof.
   for(let i=0;i<43;i++){
      let u=-16.838+i*.775,y=15.369,z=.31-(y-11.038)*.799
      let S=(x,t)=>[x,y+t,z-.799*t]
      for(let j=0;j<2;j++){
        let o=u+.375*j,t=.134+.406*j
        F.poly([S(o-.36,t),S(o,t+.28),S(o+.36,t),S(o,t-.28)],wine)
      }
   }
 }
}
function portReturn(g,F,detail){
 let {box}=F,w=F.w
 baseCourse(F,w,0)
 let O=openwork(g,F,detail)
 for(let s of [-1,1]){
    aperture(F,O,.807*s,6.411,1.184,2.553,.562,detail,wood)
    quartz(F,.807*s,9.697,.057,.639,detail)
    for(let i of [3.419,3.938])arched(F,s*i,7.016,.031,.236,1.98,.12,wine,-35)
    box(1.988*s,1.172,.017,.441,10.231,.323,vivid,-35)
 }
 O.wall(-w/2,w/2,-.311,11.134,brick,-31)
 box(0,5.664,.017,w,.297,.294,patina)
 cornice(g,F,w,11.134,detail)
 gothic(F,0,11.011,.133,4.379,4.242,detail,true)
 stack(g,F,-3.339,11.161,.649,detail)
}
function upper(g,P,detail){
 let A=[39.202,-44.169],B=[-31.184,-34.934],C=[-37.267,-26.882],D=[-34.53,7.805]
 let F=side(P,...A,...B),half=F.w*.5
 // Principal breakfront aligns with the measured 13 m wide centre bay.
 let X=3.831
 for(let [l,r,n,off] of [[-half,-28.321,2,0],[-28.321,-21.035,3,.383],[-21.035,X-6.561,6,0],[X+6.561,half-6.03,6,0],[half-6.03,half,2,.268]]){
   let E=F.compose((l+r)*.5,off)
   tallWall(g,E,r-l,detail,n,17.566,{bare:off>0})
   if(off){
     for(let u of [l,r])F.box(u,2.168,0,.219,15.42,.97,brick,-35)
     gothic(E,0,17.484,.052,3.143,3.072,detail,true)
   }
   piping(F,r,2.411,.319,14.958,detail)
 }
 let T=F.compose(X,.481);T.w=13.122
 for(let s of [-1,1])T.box(6.51*s,2.418,-.277,.174,15.201,.691,brick,-35)
 centreNorth(g,T,detail)
 let W=side(P,...C,...D)
 let U=W.w*.5
 for(let [l,r,n,p] of [[-U,-10.841,2,.259],[-10.841,9.143,6,0],[9.143,U,3,.351]]){
   let E=W.compose((r+l)*.5,p)
   tallWall(g,E,r-l,detail,n,17.547,{door:r===U,y:2.556-(U+(r+l)*.5)*.043,bare:p>0})
   for(let u of [l,r])W.box(u,.779,-.028,.116,16.862,.819,brick,-35)
   if(p)gothic(E,0,17.539,.056,3.061,3.194,detail,false)
   piping(W,r,1.193,.371,16.207,detail)
 }
 let tower=side(P,...B,...C)
 northEntry(g,tower,detail)
 // Courtyard side of the block. The roof returns in a shallow hip at
 // each end. A separate covered wing extends towards the courtyard gate.
 let E=side(P,42.656,-20.009,...A)
 tallWall(g,E,E.w,detail,7,17.576,{door:true})
 let back=side(P,31.277,-26.283,32.51,-18.589)
 courtyard(g,back,back.w,detail,13.228,2)
 let S=side(P,32.51,-18.589,42.656,-20.009)
 courtyard(g,S,S.w,detail,13.283,3)
 S.box(0,13.201,-4.137,S.w,.197,8.446,steel,-32)
 let G=side(P,-17.94,-18.726,31.277,-26.283)
 courtyard(g,G,G.w,detail,17.508,14,3)
 let H=side(P,-15.189,6.822,-17.94,-18.726)
 courtyard(g,H,H.w,detail,17.426,7,3)
 let L=side(P,...D,-15.189,6.822)
 courtyard(g,L,L.w,detail,17.523,5,3)
 let slab=[[...A],[...B],[...C],[...D],[-15.17,6.82],[-17.94,-18.726],[31.27,-26.287],[41.811,-27.918]]
 P.poly(slab.map(([x,z])=>[x,17.523,z]),clay,54)
 hip(F,.048,-8.765,F.w+1.168,18.05,17.535,8.432,clay,54,4.072,[.676,.566],terra)
 hip(W,0,-9.489,W.w+.849,19.584,17.509,8.292,clay,54,4.171,[.121,.697],terra)
 T.pitch(0,-.332,-10.871,6.35,17.518,8.672,clay,54,3.691,terra)
 for(let u of [-26.804,-12.22,18.909,26.633]){
   let Q=F.compose(0,-8.122)
   stack(g,Q,u,22.276,1.245,detail,3.638)
 }
 // Diagonal lead flashing at the two intersections of the ridges.
 for(let s of [-1,1])F.tube([X+s*6.505,17.739,.162],[X,26.014,-8.665],.083,patina,6)
}
export function postOffice(g,d,detail,f){
 const P=datum(g)
 g.base=base
 upper(g,P,detail)
 river(g,P,detail)
 quay(g,d,P,detail,f)
}
const treeSites=[[-28.596,57.006,3.349,2.77],[-19.533,57.711,3.968,4.676],[6.316,58.616,6.687,5.172],[17.497,59.374,4.919,4.166]]
const seats=[[-40.256,56.859],[-10.386,58.264],[24.684,59.246]]
function quay(g,d,F,detail,f){
 const U=F.compose(0,0,.0521)
 const {P,box}=U
 // Two recessed wrought iron gates, set back from the kerb, leave the
 // recorded four metre entrance clear.
 for(let u of [14.114,16.807,21.981,24.273,30.083]){
   let z=44.243-(u-13)*.076
   F.box(u,-.821,z,.673,3.866,.846,brick,-31)
   F.box(u,2.951,z,.891,.211,.994,patina)
   F.pole(u,3.153,z,.318,.662,.069,iron,4)
   if(detail)F.pole(u,3.464,z,.376,.052,.018,iron)
 }
 for(let [x,X] of [[13.443,16.794],[21.971,24.272],[24.271,30.098],[30.098,37.871]]){
    let A=F.compose((x+X)*.5,44.243-((x+X)*.5-13)*.076,-.076)
    let w=X-x
    A.box(0,-.655,0,w,.864,.468,brick,-35)
    for(let y of [.244,.482,2.192,2.414])A.box(0,y,0,w,.062,.088,patina)
    for(let j=0;j<Math.ceil(w/.168);j++){
       let t=j/Math.ceil(w/.168),q=w*(t-.5)
       A.box(q,.061,0,.038,2.51,.039,iron)
       if(detail)A.pole(q,2.57,0,.201,.058,.004,iron,4)
    }
 }
 if(!detail)return
 for(let [x,z,h,w] of treeSites){
   let [X,,Z]=F.P(x,0,z),y=d.ground(X,Z)-base+.062
   F.box(x,y-.26,z,2.081,.333,1.553,stone,-34,.054)
   F.box(x,y+.046,z,1.834,.051,1.267,0x584638,52,.054)
   const trunk=g.count,twigs=f.count
   crownTree(g,f,F,x,y+.08,z,h,w,detail,x>0?0:1,0xf5ebbe)
   recordPart(g,trunk,X,Z,"tree",null,y+base+.08)
   recordPart(f,twigs,X,Z,"tree",null,y+base+.08)
   for(let i=0;i<9;i++){
     let t=i*.7
     let [u,,v]=F.P(x+.799*Math.cos(t),0,z+.525*Math.sin(t))
     bush(f,u,y+base+.119,v,.887,.649,4,i%2?0xc2b382:0xffe491,i)
   }
 }
 for(let [x,z] of seats){
   let [X,,Z]=F.P(x,0,z)
   g.base=d.ground(X,Z)+.047
   const startPart=g.count
   bench(F.compose(x,z,.049),detail,2.152,0x86593f)
   recordPart(g,startPart,X,Z,"bench")
 }
 g.base=base
 const [x,,z]=P(-53.31,0,58.413),[X,,Z]=P(36.298,0,58.413)
 lay(g,d,x,z,X,Z,4.29,.069,50,0xddd8cc,3.787)
 for(let i=0;i<6;i++)box(-52.12+15*i,-.107,56.228,14.986,.156,.118,0x9b9794,-34)
}
export function attachPostOffice(d){
 const F=datum(null)
 function stop(u,v,U,V,r,kind){
   let [x,,z]=F.P(u,0,v),[X,,Z]=F.P(U,0,V)
   d.obstacle({x,z,X,Z,r,kind})
 }
 for(let [u,v,h] of treeSites){
    const [x,,z]=F.P(u,0,v)
    d.obstacle({x,z,r:.218,height:h,woodRadius:.123,kind:"drzewo"})
 }
 for(let [x,z] of seats)stop(x-.944,z,x+.944,z,.362,"ławka")
 stop(13.551,44.273,16.807,43.972,.224,"brama")
 stop(21.981,43.561,37.871,42.362,.247,"ogrodzenie")
}
