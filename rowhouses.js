import {eastWall,eastColour,renderEast,boutique} from "./rynekEast.js"
import {shopBays} from "./shopfront.js"
import {frame} from "./masonry.js"
import {arched,sash,classicalColumn,hip,pediment,trim,stone,black,copings,ribbing} from "./classic.js"
import {lerp,clamp} from "./util.js"
// Fronts on the north (N), east (E) and south (S) sides of Stary Rynek.
// All party walls and measured roof meshes remain part of the survey.
export const fronts=new Map([
 [1876,["N",6,4,0xe0deb0,129]],[1879,["N",4,4,0xffd69a,128]],
 [1877,["N",6,4,0xf4c7bf,84]],[1874,["N",3,4,0xf1edeb,83]],[37625,["N",4,4,0xf6f5f1,134]],
 [1881,["E",4,3,0xf0c777,79]],[46743,["E",6,3,0xdae4ed,84]],
 [1882,["E",6,3,0xf8d9cb,83]],[1878,["E",3,3,0xf4ebda,80]],[46744,["E",2,3,0xffdfa4,75]],[1875,["E",5,4,0xf1e4ce,115]],
 [1949,["S",3,4,0xffe6be,132]],[1954,["S",5,4,0xc0ad8e,133]],
 [2702,["S",3,4,0xefc1ad,136]],[1955,["S",6,4,0xb7c4c0,75]],
 [2720,["S",3,4,0xfffbf0,79]],[9730,["S",4,4,0xe1d7bc,75]]
])
const white=0xfcf8eb,dark=0x332c28,iron=0x343233,gilt=0xc6ab7a
function dormer(F,x,y,w,height,detail,m=0x5b3931,big=false){
 let A=F.compose(x,-1.088)
 let {box}=A,h=height-(big?.142:0)
 box(0,y-.487,-.71,w,h+.487,1.58,m,-37)
 A.pitch(0,.29,-2.14,w*.608,y+h,(big?.53:.36)*w,0xffe1c4,54,3.575)
 pediment(A,0,y+h,.212,w*1.133,w*(big?.473:.325),m,m)
 sash(A,0,y+.116,.135,w*.731,h-.26,big?w*.211:0,detail,white,white,2,2)
}
function store(g,F,d,b,w,h,i,label,detail,m){
 shopBays(g,F,d,b,w,h,i,label,m,detail)
 if(eastWall(i)){boutique(g,F,i,w,h,detail);return}
 let L=i===1876?2:1
 for(let j=0;j<L;j++){
  let u=(j+.5-L*.5)*w/L,W=Math.min(w*.754/L,i===1879?6.744:4.616)
  let t=j?130:label
  F.box(u,h*.758,.072,W+.111,h*.157,.197,0x564738)
  F.panel(u,h*.763,.189,W,h*.149,0xffffff,t)
 }
 if(detail&&i===1876){
   let u=-w*.5+.988
   F.box(u,2.52,.667,.743,.26,.162,0x1a9666,-24)
   F.box(u,2.28,.667,.256,.752,.163,0x1a9666,-24)
   F.box(u,3.198,.334,.054,.047,.728,iron)
 }
}
function modernWall(g,F,d,b,w,h,m,detail){
 let {box,panel}=F,n=Math.max(1,Math.round(w/3.207))
 box(0,3.456,0,w,h-3.45,.042,m,-37)
 if(w<6.12){
   panel(0,.125,.065,w,h-.063,0x304350,-21)
   for(let j=0;j<4;j++)box(0,j*h*.25,.135,w,.263,.202,0x363839)
   for(let i=0;i<5;i++)box(w*((i+.5)/5-.5),0,.136,.092,h,.159,0x424447)
   return
 }
 const band=h-3.117
 box(0,band,.012,w,3.27,.231,0x278e82,-25)
 panel(0,band+.389,.138,w,2.351,0x224448,-22)
 for(let i=0;i<=n*2;i++)box(w*(i/(n*2)-.5),band,.113,.09,3.354,.339,0x237e71)
 box(0,h+.191,.031,w+.173,.11,.657,0x414244)
 let floor=(band-3.974)*.5
 for(let j=0;j<n;j++){
   let x=w*((j+.5)/n-.5)
   for(let k=0;k<2;k++){
     let y=4.397+k*floor
     box(x,y,.021,1.913,floor*.786,.061,0x424149)
     panel(x,y+.143,.058,1.741,floor*.708,0x30374c,-21)
     if(!detail)continue
     box(x,y-.025,.078,2.021,.096,.491,0x6a696c)
     box(x,y+.933,.088,1.923,.081,.09,0x424149)
   }

 }
 shopBays(g,F,d,b,w,3.461,37625,134,m,detail,true)
 box(0,3.426,.282,w,.399,.879,0x373636)
 panel(0,3.418,.738,Math.min(w-.467,4.477),.425,0xffffff,134)
}
function studio(F,w,h,detail,m){
 let {box,panel,poly,tube}=F
 let y0=4.802
 for(let j=-1;j<=1;j++){
  let x=w*j*.316
  let base=j?.11:.59,W=w*(j?.223:.24)
  box(x,y0-.453,base*.5+.124,W+.704,h-y0+.569,base+.32,m,-37)
  let A=F.compose(x,base+.339)
  for(let k=0;k<3;k++){
   let h0=y0+k*4.626,H=k===2?3.994:3.721
   sash(A,0,h0,.022,W,H,!j&&k===2?1.18:0,detail,0x665549,trim,3,1)
   if(k<2)for(let l=-3;l<=3;l++){
     A.box(l*W*.131,h0+3.999,.063,.355,.532,.21,trim)
     A.disk(l*W*.131,h0+4.291,.195,.114,0xb6986d,7)
   }
  }
  for(let k=0;k<=1;k++)if(!j){
    let h0=y0+k*4.61
    A.box(0,h0-.193,.319,W+.152,.22,.741,trim)
    for(let i=0;i<=10;i++)A.box(W*(i/10-.5),h0,.618,.04,.799,.062,iron)
    A.box(0,h0+.759,.636,W+.281,.058,.099,iron)
  }
  if(j)dormer(F,x,h+.697,1.237,1.588,detail,0x964832)
 }
 for(let s of [-1,1]){
    let prev
    for(let i=0;i<16;i++){
      let t=i/15,X=3.12*s*t,Y=h+1.827-2.962*t*t
      if(prev)tube(prev,[X,Y,.993],.167,white,5)
      prev=[X,Y,.993]
    }
 }
 F.relief([[-2.975,h-.621],[-2.088,h+.644],[-1.029,h+1.413],[0,h+1.815],[1.029,h+1.413],[2.088,h+.644],[2.975,h-.621]],.819,-1.024,m,-37)
 F.disk(0,h+.8,.839,.467,stone,13)
 F.disk(0,h+.8,.855,.293,trim,12)
 panel(0,h-2.991,.894,3.063,1.868,0x353c44,-22)
 arched(F,0,h-1.153,.903,3.072,.078,1.344,0x394551,-22)
 for(let t of [-1,0,1])box(t*.78,h-3,.926,.075,2.814,.133,0x675344)
}
export function marketWall(g,d,b,x,z,X,Z,h,detail){
 let cfg=fronts.get(b.index)
 if(!cfg)return false
 let [side,n,f,m,label]=cfg,i=b.index
 let ax=(x+X)*.5-18.3,az=(z+Z)*.5-338
 let u=ax*.95622+az*.29265,v=az*.95622-ax*.29265
 let w=Math.hypot(X-x,Z-z)
 let angle=.297+(side==="E"?Math.PI*.5:side==="S"?Math.PI:0)
 let a=Math.atan2(Z-z,X-x)
 if(w<3.36)return false
 if(i===37625){
   if(v< -41.7&&u>24.36)return false
   if(u<24.36)angle+=Math.PI/2
 }else if(side==="N"?Math.abs(v+37.75)>1.3:side==="E"?Math.abs(u-56.17)>1.56:Math.abs(v-40.193)>1.499)return false
 if(Math.abs(Math.cos(a-angle))<.954)return false
 if(Math.cos(a-angle)<0)a+=Math.PI
 let F=frame(g,ax+18.3,az+338,a),{box,panel}=F
 if(i===37625){modernWall(g,F,d,b,w,h,m,detail);return true}
 const base=d.ground(ax+18.3,az+338)-g.base
 h-=base;g.base+=base
 let bottom=i===1954?4.289:clamp(h*.274,3.663,4.562)
 if(eastWall(i)){
   store(g,F,d,b,w,bottom,i,label,detail,eastColour(i))
   renderEast(g,F,d,i,w,bottom,h,detail)
   g.base-=base
   return true
 }
 F.panel(0,bottom,0,w,h-bottom+.003,m,-37,w/4.489,(h-bottom)/4.281)
 store(g,F,d,b,w,bottom,i,label,detail,m)
 box(0,bottom-.092,0,w+.022,.172,.387,trim)
 copings(F,0,0,h,w,detail,white)
 if(i===1954)studio(F,w,h,detail,m)
 else{
  let attic=[1879,1877,1955].includes(i),top=attic?h-(i===1955?2.989:2.271):h-.506
  let count=f-(attic?2:1),floor=(top-bottom)/count
  let step=(w-.943)/n
  for(let side of [-1,1]){
    let x=side*(w*.5-.202)
    box(x,bottom,.056,.401,h-bottom-.511,.171,0xeee7d7)
    if(detail)F.pole(side*(w*.5-.036),-.055,.229,h-.008,.054,.061,0x786759,5)
  }
  for(let j=0;j<n;j++){
    let x=step*(j+.5-n*.5)
    if(i===1877)x+=((j%3)-1)*-.26+Math.sign(x)*.184
    let W=Math.min(1.448,step*.537)
    if(i===1877)W=step*.486
    let trim0=[1879,1878,46744].includes(i)?0xffecc9:white
    let sash0=i===1949?0x6b3930:0xf0eee4
    if(attic)sash(F,x,top+.292,.037,W,i===1955?1.955:1.168,i===1955?.507:0,detail,sash0,trim0,2,0)
    for(let k=0;k<count;k++){
      let y=bottom+floor*k,H=Math.min(floor*.645,2.673)
      let segment=(i===1955&&k===1||i===1874&&k===2)?W*.5:0
      sash(F,x,y+floor*.173,.047,W,H,segment,detail,sash0,trim0,2,1)
      if(!detail)continue
      if((i===1876&&k<2||i===1879&&k<1||i===1955&&k===0)&&floor>3.105)pediment(F,x,y+floor*.865,.241,W*1.352,.415,white,m)
      else if(k===0||i===1949||i===1876)box(x,y+floor*.861,.149,W+.368,.105,.271,trim0)
      if(i===1876&&k<2){
       for(let s of [-1,1])box(x+s*W*.553,y+floor*.812,.174,.121,.207,.232,trim)
       F.disk(x,y+floor*.903,.258,.102,0xbcaa8c,7)
      }
    }
    if(i===1876&&detail){
      let t=x-step*.479
      classicalColumn(F,t,top-.974,.13,.249,.897,true)
      F.box(x,top-.348,.183,.494,.227,.256,trim)
    }
  }
  if(attic)box(0,top-.074,.079,w,.111,.274,white)
  if(i===1876||i===1877||i===2702){
    box(0,h,.024,w,.75,.32,m)
    box(0,h+.687,.035,w+.126,.093,.519,trim)
  }
  if(i===1874||i===1955){
    let W=i===1955?4.461:w*.693
    let H=bottom+floor
    box(0,H-.161,.44,W,.206,.981,trim)
    box(0,H+floor-.45,.352,W+.649,.22,.813,trim)
    for(let s of [-1,1])classicalColumn(F,s*W*.476,H,.771,.251,floor-.396,detail)
    for(let j=0;j<=15;j++)panel(W*(j/15-.5),H,.921,.037,.951,black)
    box(0,H+.915,.853,W+.139,.075,.137,black)
  }
  if(i===2720){
    F.relief([[-3.223,h-.328],[-2.631,h+1.5],[-2.218,h+1.173],[-1.628,h+3.311],[-1.04,h+3.378],[0,h+5.592],[1.04,h+3.378],[1.628,h+3.311],[2.218,h+1.173],[2.631,h+1.5],[3.223,h-.328]],.181,-.249,white,-37)
    sash(F,0,h+.015,.225,1.362,2.318,.584,detail,black,trim)
    F.box(0,h+.023,.391,2.491,.145,.792,trim)
    F.box(0,h+.788,.753,2.184,.058,.083,iron)
    for(let j=-7;j<=7;j++)F.panel(j*.145,h+.111,.766,.038,.712,iron)
  }
 }
 if(i===1876||i===1875||i===1874)F.panel(w*.5-1.193,3.323,.319,1.794,.439,0xffffff,131)
 g.base-=base
 return true
}
