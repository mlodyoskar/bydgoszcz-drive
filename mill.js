import {frame,lay} from './masonry.js'
import {TAU,lerp} from './util.js'
import {bush} from './wood.js'
const metal=0x343238,old=0x44302a,lintel=0x7d463a,brown=0x544137,silver=0x777a7b,white=0xf5ebdd,black=0x242123
function casement(F,x,y,w,h,detail,lite=false){
 const {panel,box}=F
 panel(x,y-.07,.047,w+.151,h+.165,0x56372e)
 panel(x,y,.067,w,h,lite?0x282320:0x221b18)
 panel(x,y+.068,.073,w-.161,h-.127,lite?0x3f515e:0x26373e,-22)
 if(!detail)return
 panel(x,y,.093,.05,h,0x33231e)
 panel(x,y+h*.59,.101,w,.051,0x302320)
 if(!lite)panel(x,y+h*.286,.091,w,.041,0x34221c)
 box(x,y-.033,.112,w+.167,.085,.29,lite?0x925542:brown)
}
function wing(F,len,n,detail,end,riverside=false){
 const {box,panel,tube,pole}=F
 let bay=len/n
 panel(0,-5.38,0,len,6.41,0xe6ded4,-34,len/3.2,2.38)
 panel(0,.994,0,len,14.33,0xfadecf,-31,len/2.39,14.33/2.54)
 for(let j=0;j<=2*n;j++){
   let x=(j-n)*bay*.5
   if(detail&&j%2===0)box(x,1.02,0,.171,14.35,.245,old)
   else panel(x,1.02,.054,.143,14.35,old)
 }
 for(let y of [1.01,2.02,3.98,4.52,5.55,7.44,8.07,9.12,11.02,11.59,12.61,14.58,15.19]){
  let full=[1.01,4.52,8.07,11.59,15.19].includes(y)
  if(detail&&full)box(0,y,-.021,len+.08,.192,.251,old)
  else panel(0,y,.041,len,.139,old)
 }
 for(let row=0;row<4;row++)for(let j=0;j<n;j++){
   let x=(j-(n-1)*.5)*bay-.23*bay,y=2.19+row*3.533
   casement(F,x,y,1.04,1.7,detail)
   if(row===0&&[1,n-2].includes(j)&&!riverside&&len>21){
    panel(x,.28,.132,1.34,3.63,0x33221a)
    panel(x,.37,.14,1.12,2.39,0x3e4d4d,-22)
    panel(x,.42,.155,.066,2.45,0x312820)
   }
 }
 box(0,15.1,0,len+.28,.24,.49,metal)
 if(detail){
  for(let j=0;j<=n;j+=4){
    let x=(j-n*.5)*bay
    pole(x,.137,.181,15.16,.093,.078,0x54525a,5)
    for(let i=1;i<15;i+=3.5)pole(x,i,.181,.11,.105,.105,0x555351,5)
  }
  if(riverside)for(let j of [n*.263,n*.73]){
    let x=(j-n*.5)*bay
    box(x,-2.62,.82,1.41,17.26,1.63,white,-31)
    box(x,14.64,.82,1.51,.19,1.72,silver)
    box(x,-2.62,1.646,.78,15.98,.125,0x56493f)
  }
 }
 if(!end)return
 F.relief([[-len*.5,15.07],[0,16.79],[len*.5,15.07]],-.2,.019,0xf9dac2,-31)
 for(let j=-4;j<=4;j++){
   let x=j*len*.098
   panel(x,15.23,.044,.16,1.47-.326*Math.abs(j),old)
 }
 if(!riverside){
    box(0,9.94,.18,4.78,5.17,.23,metal)
    panel(0,10.06,.312,4.46,4.96,0x435769,-21)
    for(let i=-1;i<=1;i++)panel(i*1.12,10.06,.346,.084,4.96,metal)
    for(let y of [11.77,13.4])panel(0,y,.346,4.58,.075,metal)
 }
}
function tower(F,len,detail,entrance=false){
 const {box,panel,poly,tube}=F
 panel(0,-4.58,0,len,4.95,0xe2d6c6,-34,len/3.15,2.25)
 panel(0,.27,0,len,18.42,0xfffcf5,-31,len/2.32,7.65)
 for(let [y,h,off,m] of [[.35,.18,.22,0xc0ad9a],[5.41,.138,.133,lintel],[13.93,.11,.109,lintel],[17.71,.19,.132,lintel],[18.2,.29,.27,0xb9785e],[18.58,.24,.33,silver]]){
   box(0,y,0,len+.15,h,off*2,m)
 }
 const c=len>20?6:3,u=len/c
 for(let j=0;j<=c;j++){
  const m=j===0||j===c,x=u*(j-c*.5)
  if(j===0||j===c||j===3)box(x,.44,-.13,m?.55:.466,17.9,.52,0xffe6d3,-31)
  if(j===c)continue
  let center=x+u*.5
  for(let r=0;r<4;r++){
    let top=r===3,y=[1.25,6.49,10.94,15.15][r]
    if(r===0&&j===Math.floor(c/2)&&entrance){
      box(center,.42,.32,4.29,4.09,.79,metal)
      panel(center,.53,.737,4.06,3.86,0x435764,-22)
      for(let i=-1;i<2;i++)panel(center+i,.57,.76,.092,3.81,metal)
      box(center,3.59,1.32,4.59,.138,2.62,0x352e30)
      panel(center,3.88,.8,4.01,.71,0xf3e7d5,66)
      continue
    }
    const parts=top?3:2,h=top?1.39:2.07,w=top?.735:1.021
    for(let k=0;k<parts;k++){
       let X=center+(k-(parts-1)*.5)*(w+.281)
       casement(F,X,y,w,h,detail,true)
       if(detail){
         F.disk(X,y+h,.056,w*.56,0x833e2e,8,19,0,Math.PI,.229)
         F.disk(X,y+h,.068,w*.47,black,8,19,0,Math.PI,.153)
       }
    }
  }
 }
 if(detail){
  for(let j=0;j<len/.48;j++)panel(-len/2+.24+j*.48,17.9,.069,.178,.227,0x8c4c3a)
  for(let x of [-len*.5+.48,len*.5-.48])F.pole(x,-.29,.243,18.94,.08,.08,0x745d54)
 }
}
function lantern(F,detail){
 const {box,panel,tube,compose}=F
 for(let s of [-1,1]){
  const T=F.compose(0,s*2.85,s>0?0:Math.PI)
  T.panel(0,18.84,0,16.9,3.02,0x5c7683,-21,12,2)
  for(let i=-6;i<=6;i++)T.box(i*1.41,18.8,0,.118,3.11,.165,metal)
  T.box(0,20.24,0,16.89,.084,.144,metal)
  const E=compose(s*8.46,0,-s*Math.PI/2)
  E.panel(0,18.8,0,5.68,3.04,0x49606e,-21,4,2)
  for(let j=-1;j<2;j++)E.box(j*1.42,18.9,0,.085,2.93,.138,metal)
 }
 box(0,21.82,0,17.11,.197,5.96,metal)
 if(!detail)return
 box(0,22.03,0,16.76,.11,5.64,0x424e55,-22)
 for(let i=-6;i<=6;i++)box(i*1.398,22.09,0,.082,.08,5.82,0x66686b)
 for(let i=-2;i<=2;i++)box(0,22.09,i*1.41,16.99,.084,.073,0x66686b)
}
function railing(F,w,h){
 F.box(0,h+1.12,0,w,.066,.062,metal)
 F.box(0,h+.25,0,w,.048,.045,metal)
 const n=Math.ceil(w/1.49)
 for(let j=0;j<=n;j++){
   let x=w*(j/n-.5)
   F.box(x,h,0,.053,1.146,.053,metal)
 }
}
function terrace(F,detail){
 const {P,box,panel,tube,compose}=F
 // Timber terrace follows the two galleries around a recessed water garden.
 for(let [x,z,w,t] of [[30.41,55.02,25.39,56],[57.21,26.92,54.89,20.75]]){
   box(x,-3.22,z,w,3.84,t,0x958271)
   F.poly([[x-w*.5,.663,z-t*.5],[x+w*.5,.663,z-t*.5],[x+w*.5,.663,z+t*.5],[x-w*.5,.663,z+t*.5]],0xf8efe4,-33,2.899)
 }
 if(detail){
   for(let [x,z,a,w] of [[61.51,37.348,0,36.91],[43.138,55.4,-Math.PI/2,36.41],[43.138,80.8,-Math.PI/2,4.3]]){
    railing(compose(x,z,a),w,.669)
   }
 }
 const stack=compose(41.193,38.886)
 for(let j=0;j<4;j++){
    const T=stack.compose(0,0,j*Math.PI*.5)
    T.poly([[-1.28,-2.5,1.28],[1.28,-2.5,1.28],[.82,18.51,.82],[-.82,18.51,.82]],0xffe2ce,-31,2.1,2.23)
    for(let i=0;i<11;i++){
      let h=.72+i*1.703,r=1.28-(h+2.5)*.02189
      T.box(0,h,r,2*r+.049,.074,.071,metal)
    }
 }
 stack.box(0,18.35,0,1.99,.18,1.99,silver)
 stack.box(0,18.54,0,1.84,.36,1.84,metal)
 stack.box(0,18.9,0,1.59,.027,1.59,0x181818)
 // Sunken strips, coping, steps and flanking seat walls.
 for(let [x,z,a,len] of [[60.27,40.02,0,31.43],[46.65,56.36,-Math.PI/2,28.7]]){
   const T=compose(x,z,a)
   for(let k=0;k<6;k++)T.box(0,-2.57,-2.56+k*.364,len,3.217-.165*k,.371,0xcbc8be,-34)
   T.box(0,-1.89,1.05,len,1.42,2.86,0x517674,-21)
   T.box(0,-1.85,2.69,len,1.55,.411,silver)
   for(let k=0;k<7;k++){
    let u=len*((k+.5)/7-.5)
    T.box(u,-.271,2.71,2.89,.193,.591,0x836044)
    if(detail){
     T.pole(u,-.51,1.5,.87,.092,.032,0xb7d2d3,5)
     T.pole(u,-.51,1.5,.49,.108,.031,0x86afb1,7)
    }
   }
 }
 for(let i=0;i<14;i++){
   let y=.617-i*.177
   box(82.36,-2.41,37.63+i*.434,4.46,2.41+y,.47,0xd1cbbe,-34)
   box(43.27+i*.414,-2.41,76.46,.445,2.41+y,4.92,0xd1cbbe,-34)
 }
 // Kiosk on the west deck includes the measured building footprint 51071.
 const K=compose(28.953,42.01)
 K.box(0,.67,0,10.14,4.12,13.31,0x654b3f,-33)
 K.box(0,4.79,0,10.68,.22,13.68,0x454746,-32)
 K.box(0,5.016,0,9.92,.025,13.28,0x67696a)
 for(let i=0;i<4;i++){
    let w=i%2?13.35:10.18,z=i%2?5.092:6.67
    let T=K.compose(0,0,i*Math.PI/2)
    T.panel(0,.83,z,w-.114,3.84,0x455664,-22,5,1)
    for(let j=0;j<=8;j++)T.box(w*(j/8-.5),.718,z,.13,4.01,.161,0x513b30)
 }
 if(detail){
  for(let i=0;i<4;i++){
    let T=compose(54+i*5.31,29.3)
    T.pole(0,.65,0,3.17,.066,.06,0x624e47,7)
    T.pole(0,3.56,0,.83,2.43,.052,0xe2dac3,8)
    T.pole(0,3.41,0,.16,2.43,2.43,0xc8bfac,8)
    for(let x of [-1.23,1.23]){
     T.box(x,1.34,0,1.18,.091,1.28,brown)
     T.box(x,.65,0,.125,.76,.124,metal)
     for(let q of [-1,1]){
       T.box(x,.66,q*.94,.47,.47,.46,0x6a5246)
       T.box(x,1.07,q*1.13,.53,.53,.075,0x745347)
     }
    }
  }
 }
}
function nameplate(F){
 // Free-standing metal MŁYNY lettering on the park side.
 const T=F.compose(69.35,65.99,.39)
 const strokes=[
 [[0,0,.03,1],[.03,1,.43,.4],[.43,.4,.83,1],[.83,1,.87,0]],
 [[.13,0,.13,1],[.13,0,.78,0],[-.04,.37,.51,.68]],
 [[0,1,.45,.52],[.45,.52,.9,1],[.45,.52,.45,0]],
 [[0,0,0,1],[0,1,.87,0],[.87,0,.87,1]],
 [[0,1,.45,.52],[.45,.52,.9,1],[.45,.52,.45,0]]
 ]
 for(let i=0;i<5;i++){
   for(let [a,b,c,d] of strokes[i]){
     const x=1.37
     T.tube([(i-2.43+a)*x,b*x-1.833,0],[(i-2.43+c)*x,d*x-1.833,0],.134,0x482c23,4)
   }
 }
 T.box(0,-2.06,0,7.03,.256,.43,0x665549)
}
export function mill(g,d,detail){
 g.base=36.7
 const F=frame(g,-360.3,231.8,-.694183876)
 const {P,compose,box,poly,pitch}=F
 // Two long grain stores and the brick mill meet at a right angle.
 tower(compose(14.92,.01,Math.PI),29.86,detail)
 tower(compose(0,13.53,Math.PI/2),27.06,detail,true)
 tower(compose(29.86,13.53,-Math.PI/2),27.06,detail,true)
 tower(compose(14.92,27.06,0),29.86,detail,true)
 for(let s of [-1,1]){
   let z=13.53+s*13.62
   poly([[-.06,18.74,z],[29.91,18.74,z],[20.27,20.51,13.53],[9.56,20.51,13.53]],0xf3f4f3,-32,4.39)
   let x=14.92+s*14.99
   poly([[x,18.74,-.08],[x,18.74,27.12],[14.92+s*5.36,20.53,13.53]],0xf3f4f3,-32,4.39)
 }
 lantern(compose(10.98,21.11),detail)
 if(detail){
   railing(compose(11.04,26.86),21.69,18.84)
   railing(compose(.21,22.53,Math.PI/2),8.65,18.82)
 }
 const A=compose(61.21,8.34)
 const B=compose(8.99,58.74,Math.PI/2)
 for(let [S,w,r,riverside] of [[A,62.76,8.36,true],[B,63.41,8.86,false]]){
    wing(S.compose(0,-r,Math.PI),w,16,detail,false,riverside)
    wing(S.compose(0,r),w,16,detail,false,false)
    wing(S.compose(w/2,0,-Math.PI/2),r*2,4,detail,true,riverside)
    S.compose(0,0,Math.PI/2).pitch(0,-w*.5-.28,w*.5+.16,r+.43,15.23,1.56,0xf6f5f2,-32,4.1,metal)
    S.box(0,16.695,0,w+.55,.251,.586,0x454b53)
    if(detail){
     for(let j of [-1,1]){
       S.box(j*15.61,16.23,0,1.77,1.32,5.41,0x4c535b)
       S.box(j*15.61,17.55,0,1.932,.133,5.53,0x676970)
       for(let i=-2;i<=2;i++){
          S.box(j*15.61+.913,16.86,i*.93,.073,.48,.814,metal)
       }
     }
    }
 }
 terrace(F,detail)
 nameplate(F)
}
