import {frame,along,lay} from './masonry.js'
import {archPanel,reveal,bronzeDoor,glass,onion} from './gothic.js'
import {lerp,TAU} from "./util.js"
const cream=0xf5eddc,brick=0xf2e5d6,ochre=0xffefdc,tile=0xfffbf4,cut=0x875143,edge=0x673f30
const slate=0x504843,patina=0x659387,bronze=0x616555,cross=0x4c433b
function eave(F,L,h){
 const {box}=F
 for(let [y,t,d,m] of [[-.35,.131,.19,0xbba487],[-.206,.16,.28,0x906052],[-.056,.117,.37,0x684636]])box(0,h+y,0,L+.121,t,d,m)
}
function face(F,len,h,base=-.9,color=brick){
 F.panel(0,base,0,len,h-base,color,-35,len/2.39,(h-base)/2.58)
 if(base<1.6){
    F.panel(0,-.7,.009,len,3.21,0xc0ad9c,-34,len/3.03,1.39)
    F.box(0,2.473,0,len+.098,.179,.257,0x975e4a)
 }
 eave(F,len,h)
}
function pier(F,x,h,depth=1.26){
 const {box,poly}=F
 for(let [y,H,w] of [[-.78,4.478,1.39],[4.4,h*.677,1.183],[h*.666,h,1.055]]){
    box(x,y,.481*depth,w,H-y,depth,brick,-35)
    box(x,H-.097,.44*depth,w+.106,.169,depth*1.14,cut)
 }
 poly([[x-.611,h,depth],[x+.611,h,depth],[x+.611,h+1.94,.014],[x-.611,h+1.94,.014]],0xd2987f,54)
 for(let i of [-1,1])poly([[x+i*.535,h,depth],[x+i*.535,h,.015],[x+i*.535,h+1.94,.014]],brick,-35)
}
function stepped(F,detail,front){
 const {box,panel,tube,poly}=F
 const q=[[-11.85,13.72],[-11.85,17.67]]
 for(let j=0;j<7;j++){
   let x=-(7-j)*1.569
   let y=17.67+j*3.147
   q.push([x,y],[x,y+3.147])
 }
 let shape=[...q,...q.slice().reverse().map(([x,y])=>[-x,y])]
 F.relief(shape,.032,.484,brick,-35)
 for(let j=1;j<shape.length-1;j++){
    let [x,y]=shape[j-1],[X,Y]=shape[j]
    if(X>x){
      box((x+X)*.5,y-.033,.253,X-x+.205,.138,.723,cut)
      if(detail&&Math.abs(x)>1.7){
        box(Math.abs(X)>Math.abs(x)?X:x,y,.242,.292,1.013,.29,0xab6449)
        box(Math.abs(X)>Math.abs(x)?X:x,y+1.013,.242,.34,.085,.36,edge)
      }
    }
 }
 if(front){
   for(let j=0;j<6;j++){
     let n=6-j,y=j===0?15.77:23.982+(j-1)*3.081,h=j===0?7.34:2.27
     for(let i=0;i<n;i++){
       let x=(i-(n-1)*.5)*3.05
       let w=j===0?2.45:2.038
       panel(x,y-.198,.503,w+.284,h+.334,0x974f39)
       panel(x,y,.524,w,h,cream,-37,1,h/3.2)
       if(j>0){
        F.disk(x,y+h-.064,.546,w*.426,cream,12,19,0,Math.PI,.365)
       }
       if(detail){
        box(x,y-.134,.514,w+.274,.107,.253,cut)
        if(j>0)box(x,y+h+.4,.568,.277,.522,.247,0xb3684e)
       }
     }
   }
 }else{
   for(let i=0;i<5;i++){
    let n=5-i
    for(let j=0;j<n;j++){
      let x=(j-(n-1)*.5)*3.196,y=23.983+i*3.118
      archPanel(F,x,y,.501,1.371,1.51,.676,0x8c4a35,-35)
      archPanel(F,x,y+.115,.526,1.14,1.39,.55,0xb98062)
      if(detail)box(x,y-.084,.582,1.676,.115,.219,cut)
    }
   }
 }
}
function squareRoof(F,w,y,h){
 const {poly,tube}=F
 for(let i=0;i<4;i++){
   let S=F.compose(0,0,i*Math.PI/2)
   S.poly([[-w,y,w],[w,y,w],[0,y+h,0]],tile,54,4.22)
   S.tube([w,y,w],[0,y+h,0],.115,edge,5)
 }
}
function belfry(F,detail){
 const {compose}=F
 for(let i=0;i<4;i++){
  let T=compose(0,0,i*Math.PI/2).compose(0,4.619)
  face(T,9.239,25.44,-.91,0xf6ebdf)
  for(let x of [-1.47,1.47]){
    archPanel(T,x,18.469,.027,1.086,3.23,.54,0x331d17)
    archPanel(T,x,18.583,.044,.797,3.105,.413,0x181816)
    reveal(T,x,18.425,.068,1.096,3.328,.511,.163,0xa0593b,0xb67550)
    if(detail)for(let y=18.85;y<21.91;y+=.323)T.panel(x,y,.08,.753,.11,0x372b23)
  }
  for(let h of [15.05,15.51,23.76,24.39])T.box(0,h,0,9.32,.164,.358,0x935e47)
  if(i===0){
    bronzeDoor(T,0,1.79,.141,2.537,3.32,detail)
    for(let n=0;n<3;n++)reveal(T,0,1.786,.198+n*.045,3.04+n*.658,3.221,1.994+n*.313,.286,0x874c38,0xbf704c)
    for(let j=0;j<4;j++){
      let x=(j-1.5)*1.873
      archPanel(T,x,9.145,.066,1.65,4.09,.837,0x7c5039)
      archPanel(T,x,9.257,.082,1.421,3.95,.75,0xf0d4c6,-35)
    }
   }else if(i!==2){
    glass(T,0,8.305,1.117,3.42,.621,detail,0xb2664b)
   }
 }
 squareRoof(F,4.945,25.377,6.32)
 F.pole(0,31.43,0,2.36,.079,.031,cross)
 F.box(0,33.116,0,.957,.071,.061,cross)
}
function cupola(F,detail){
 const {pole,box,disk,compose}=F
 for(let i=0;i<4;i++){
   let T=compose(0,0,i*Math.PI/2).compose(0,3.078)
   face(T,6.156,7.61,-.23,0xffeee0)
   if(i!==0){
    T.disk(0,5.55,.025,.771,cream,20)
    T.disk(0,5.55,.047,.618,0x312523,20)
    T.disk(0,5.55,.058,.507,0x384555,20,-21)
    T.panel(0,5.071,.068,.062,.971,iron)
    T.panel(0,5.519,.068,.961,.061,iron)
   }
 }
 pole(0,7.59,0,.257,3.306,3.277,patina,16)
 onion(F,0,7.83,0,3.248,3.08,[[0,1],[.21,.96],[.41,.907],[.596,.79],[.79,.59],[.947,.353],[1,.284]],patina,detail)
 pole(0,10.891,0,.141,1.089,1.04,bronze,12)
 pole(0,11.021,0,1.04,.571,.543,iron,10)
 for(let i=0;i<6;i++)F.pole(.62*Math.sin(TAU*i/6),11.03,.62*Math.cos(TAU*i/6),1.01,.108,.088,patina,5)
 onion(F,0,12.001,0,.966,1.07,[[0,.991],[.21,.867],[.63,.536],[1,.08]],patina,detail)
 pole(0,13.046,0,1.076,.042,.026,cross,5)
}
const iron=0x342f2b
function turret(F,detail){
 let {pole,box,compose}=F
 pole(0,32.33,0,5.15,1.159,.994,0x4d685e,12)
 for(let h of [36.34,36.98,37.491,40.31,40.812])pole(0,h,0,.195,1.347,1.316,bronze,12)
 pole(0,37.64,0,2.65,.907,.866,0x373230,9)
 for(let j=0;j<8;j++){
    let S=compose(0,0,j*Math.PI/4)
    S.pole(0,37.62,1.098,2.76,.115,.114,patina,6)
    S.box(0,37.871,1.13,.333,.275,.372,bronze)
 }
 onion(F,0,40.85,0,1.457,4.27,[[0,.78],[.22,.84],[.415,1],[.6,.96],[.81,.676],[1,.183]],bronze,detail)
 pole(0,45.11,0,1.26,.347,.11,patina,12)
 pole(0,46.36,0,2.41,.051,.041,0xc89c53,6)
 pole(0,46.39,0,.422,.257,.244,0xc1ac67,10)
 box(0,47.78,0,1.364,.086,.084,0xc6a067)
}
function chancel(g,F,detail){
 const {P,box,compose,poly}=F
 let p=[[23.83,4.67],[38.55,4.67],[42.81,.26],[42.83,-3.391],[38.771,-7.326],[23.87,-7.326]]
 for(let j=1;j<p.length;j++){
  const [x,z]=p[j-1],[X,Z]=p[j],u=(x+X)*.5,v=(z+Z)*.5
  let L=Math.hypot(X-x,Z-z)
  let T=compose(u,v,Math.atan2(Z-z,X-x))
  face(T,L,14.01)
  if(j===1||j===5){
    for(let i=0;i<3;i++)glass(T,(i-1)*L/3,4.19,1.96,7.074,1.23,detail,0xb27051)
    for(let s of [-1,1])pier(T,s*L*.167,10.82,1.29)
  }else glass(T,0,4.234,1.981,7.063,1.26,detail,0xb57551)
  if(j<5){
    let [a,b]=p[j+1]
    let r=Math.atan2(Z-z,X-x),s=Math.atan2(b-Z,a-X)
    let w=Math.atan2(Math.sin(r)+Math.sin(s),Math.cos(r)+Math.cos(s))
    pier(compose(X,Z,w),0,11.38,1.58)
  }
  let A=[x,13.98,z],B=[X,13.98,Z],C=[38.63,23.393,-1.36],D=[23.76,23.393,-1.36]
  poly(j===1?[A,B,C,D]:j===5?[A,B,D,C]:[A,B,C],tile,54,4.14)
  if(j<5)F.tube(B,C,.118,0xad654a)
 }
 F.tube([23.76,23.393,-1.36],[38.63,23.393,-1.36],.105,edge)
 const S=compose(29.287,-13.02,Math.PI)
 face(S,11.03,9.23)
 for(let x of [-2.476,2.476])glass(S,x,3.719,1.557,3.087,.71,detail,0xd7b08c)
 pier(S,0,8.107,1.425)
 pier(S,-5.58,8.206,1.58)
 const E=compose(34.84,-10.28,-Math.PI/2)
 face(E,5.592,9.23)
 glass(E,0,3.771,1.419,3.028,.721,detail,0xd7ae8c)
 E.relief([[-2.75,9.195],[-2.75,14.42],[2.94,9.21]],-.244,.049,brick,-35)
 F.poly([[23.69,9.256,-13.41],[34.99,9.256,-13.41],[34.991,14.61,-7.1],[23.72,14.61,-7.1]],tile,54,4.07)
 const a=compose(26.371,7.41)
 for(let i=0;i<4;i++)face(a.compose(0,0,i*Math.PI/2).compose(0,i%2?1.833:2.647),i%2?5.3:3.675,7.13)
 bronzeDoor(a,0,2.028,2.78,1.51,2.19,detail)
 a.pitch(0,-2.899,2.74,2.079,7.14,1.962,tile,54)
 a.relief([[-1.84,7.09],[0,9.01],[1.84,7.09]],-2.67,2.68,brick,-35)
}
function entrance(F,detail){
 const {panel,box,pitch}=F
 face(F,6.17,10.81,-.442)
 for(let s of [-1,1]){
   face(F.compose(s*3.082,-2.58,-s*Math.PI/2),5.24,10.81)
   F.box(s*3.386,-.31,-.34,1.39,11.24,1.61,brick,-35)
   F.box(s*3.386,10.82,-.34,1.541,.255,1.72,cut)
 }
 F.relief([[-3.29,10.74],[0,15.4],[3.29,10.74]],.071,-5.51,brick,-35)
 pitch(0,.334,-5.89,3.583,10.84,4.849,tile,54)
 for(let i=0;i<3;i++)box(0,11.02+i*1.038,.169,5.46-i*1.319,.277,.264,cream)
 bronzeDoor(F,0,1.642,.189,2.596,3.385,detail)
 for(let i=0;i<3;i++)reveal(F,0,1.654,.221+.083*i,3.217+.508*i,3.49,1.861+.296*i,.219,0xaa543e,0xbe6d50)
 F.disk(0,8.995,.113,.667,cream,18)
 F.disk(0,8.995,.138,.495,0x443630,18)
}
export function cathedral(g,d,detail,f){
 g.base=35.59
 const F=frame(g,-79.54,230.36,.306)
 const {P,compose,box,poly,pitch,tube}=F
 const north=compose(12.12,-11.89,Math.PI)
 const south=compose(12.12,11.638)
 const west=compose(.11,.028,Math.PI*.5)
 const east=compose(24.114,0,-Math.PI*.5)
 face(north,24.49,14.649)
 face(south,24.49,14.495)
 face(west,23.876,14.64);face(east,23.886,14.738)
 for(let j=-1;j<=1;j++){
  glass(north,j*7.289,4.019,2.593,7.61,1.716,detail)
  if(j!==0){
    glass(south,j*7.931,4.023,2.662,7.519,1.734,detail,0xc89671)
    glass(west,j*8.227,4.141,2.43,7.503,1.746,detail)
  }
 }
 for(let s of [north,south]){
    s.panel(0,13.577,.021,24.519,.629,cream)
    s.box(0,13.394,0,24.48,.154,.181,cut)
    for(let j of [-1,1]){
      s.pole(10.73*j,1.827,.209,12.747,.106,.106,0x664a41,6)
    }
 }
 pier(compose(24.04,11.341,-Math.PI/4),0,11.94)
 pier(compose(-.052,11.628,Math.PI/4),0,12.03)
 const crest=[.74,36.443,-.051],crestEnd=[23.673,36.431,-.479]
 for(let s of [-1,1]){
  let u=s>0?11.957:-12.29
  poly([[.11,14.56,u],[24.194,14.56,u],crestEnd,crest],tile,54,4.54,4.79)
  tube([-.073,14.58,u],[24.23,14.58,u],.119,edge)
  if(detail)for(let x of [6.031,18.79]){
    let z=lerp(u,lerp(-.05,-.479,x/24),.146)
    let T=compose(x,z,s<0?Math.PI:0)
    T.box(0,17.386,.014,.903,.751,.477,0x633922)
    T.panel(0,17.465,.271,.554,.528,0x322622)
    T.box(0,18.109,.117,1.05,.17,.743,0x713b28)
  }
 }
 tube(crest,crestEnd,.115,edge)
 stepped(west,detail,true)
 stepped(east,detail,false)
 belfry(compose(12.51,15.347),detail)
 cupola(compose(19.664,-14.641),detail)
 turret(compose(22.138,-.203),detail)
 F.pole(.153,39.242,0,1.49,.044,.024,cross)
 F.box(.15,40.186,0,.052,.054,.992,cross)
 chancel(g,F,detail)
 entrance(compose(-5.279,.641,Math.PI/2),detail)
 if(detail){
   lay(g,d,-93.88,224.496,-83.12,232.15,5.02,.051,-34,0xe6dccf)
   lay(g,d,-83.25,243.81,-42.39,257.388,2.319,.051,-34,0xe8e5e2)
 }
}
