import {fittedFence} from './fittedFence.js'
import {frame} from "./masonry.js"
import {plaque} from "./gorzHomeNumber.js"
import {storefront,climateRack} from "./commercial.js"
import {lettering} from "./villaText.js"
import {markPart} from "./fittings.js"
import {hash,rng} from "./util.js"
const wall=0xf0dcab,skirt=0xa35b4c,sour=0xf2eee3,blue=0x26718a,steel=0x7d807c,iron=0x3c3934,brown=0x523629,light=0xffecd4
const ang=-.443
const K=(g)=>frame(g,-1373,1355,ang)
export function shopSigns(d,rows){
 d.kossaka={}
 for(let text of ['SAM','SPOŻYWCZY','WÓDKI','WINA','PIWA','KONIAKI','NAPOJE','SOKI','MIĘSO','WĘDLINY','RYBY','NABIAŁ','SKLEP','PIECZYWO','AL020CB1','06 – 21','RUMAS','KOSSAKA','BANKOMAT','EURONET','TORTOLAND','WYPIEKI','SERWIS','AUTO','CZĘŚCI','WJAZD','PIEKARNIA','KWIATY']){
   let atm=text==='BANKOMAT'||text==='EURONET'
   let dark=text==='AL020CB1'
   d.kossaka[text]=64+rows.length
   rows.push([text,atm?'#203363':dark?'#fff':'#9e2039',atm?'#ffd647':dark?'#175641':'#fcfaf3'])
 }
}
export function localShopFence(x,z,X,Z){
 const c=Math.cos(ang),s=Math.sin(ang)
 let u=((x+X)*.5+1373)*c+((z+Z)*.5-1355)*s,v=-((x+X)*.5+1373)*s+((z+Z)*.5-1355)*c
 // The open pavement in front of the shop and its side parcel machine
 // share the pedestrian approach. Retain the back and east boundaries.
 return v>-.98&&v<-.02&&u>2.632&&u<15.9||u>-28.11&&u<-5.18&&v>-3.2&&v<-.84||u>-28.1&&u<-27.01&&v>-16.4&&v<-11.32
}
export function shopAttach(d){
 const f=K(null)
 const wall=(a,b,c,e,r,kind,height,fragile)=>{
   let [x,,z]=f.P(a,0,b),[X,,Z]=f.P(c,0,e)
   d.obstacle({x,z,X,Z,r,kind,height,fragile})
 }
 wall(-25.68,-9.8,-25.77,-6.69,.418,'automat',2.24)
 wall(12.365,-2.36,15.413,-2.36,.428,'stoisko',1.281)
 wall(.24,-.56,.992,-.542,.359,'bankomat',2.47)
 wall(-17.26,-5.43,-16.61,-5.405,.295,'kosz',.96,'bin')
 yardFence(null,d,f,false)
}
export function label(F,d,x,y,z,w,h,top,bottom){
 if(!d.kossaka)return
 let H=bottom?h*.5:h
 F.panel(x,y+(bottom?H:0),z,w,H,0xffffff,d.kossaka[top])
 if(bottom)F.panel(x,y,z,w,H,0xffffff,d.kossaka[bottom])
}
export function arcadeShield(g,F,x,y,z,w,depth,detail){
 const n=detail?13:5
 const P=(i,v)=>[x+(i/n-.5)*w,y+.285*(1-(i/n*2-1)**2)-v*.061,z+v]
 const A=g.panes&&detail?g.panes:g
 A.base=g.base;A.drape=null
 for(let j=0;j<n;j++){
   let l=P(j,0),r=P(j+1,0),s=P(j+1,depth),t=P(j,depth)
   A.quad(F.P(...l),F.P(...r),F.P(...s),F.P(...t),19,0xc0ad8e)
   F.tube(t,s,.029,iron,4)
   if(detail)F.tube(l,r,.028,brown,4)
 }
 for(let i of [0,n]){
   F.tube(P(i,0),P(i,depth),.042,brown,5)
   F.tube([x+(i/n-.5)*w,y-.46,z],P(i,depth*.8),.027,iron)
 }
 if(detail)F.tube(P(n*.5,0),P(n*.5,depth),.022,brown)
}
function grate(F,x,y,z,w,h,detail,side=false){
 const n=Math.max(2,Math.round(w/.141)),v=z+(side?.092:.046)
 for(let q of [-1,1])F.box(x+q*w*.5,y,v,.034,h,.037,steel)
 F.box(x,y,v,w,.034,.049,steel)
 for(let k=1;k<=2;k++)F.box(x,y+k*h*.333,v,w,.022,.023,steel)
 if(detail)for(let k=1;k<n;k++){
   let u=x+(k/n-.5)*w
   F.box(u,y,v,.017,h,.019,steel)
   if(k%2===1&&side)F.box(u-.023,y+h*.34,v+.014,.049,.048,.036,iron)
 }
}
export function wares(F,x,y,z,w,h,detail,seed=5){
 const r=rng(seed),n=Math.max(2,Math.floor(w/.81)),L=w/n
 const labels=[0x8c3424,0xc48e44,0xd19c35,0x437563,0xb24526,0x94543e,0x577246,0x4e8d95,0xc3b29c,0x8c5361]
 F.box(x,y,z-.19,w,h,.235,0x665342)
 if(!detail)return
 for(let j=0;j<=n;j++)F.box(x+(j/n-.5)*w,y,z,.039,h,.42,0xc3c3b9)
 const levels=Math.floor(h/.409)
 for(let k=0;k<levels;k++){
   let Y=y+.032+k*h/levels
   F.box(x,Y,z,w,.049,.49,0xccc6ae)
   F.box(x,Y+.022,z+.25,w,.027,.014,0xa44824)
   for(let j=0;j<n;j++){
     let u=x+(j+.5-n*.5)*L
     for(let id of [-1,1]){
       let p=u+id*L*.235,C=labels[Math.floor(r()*labels.length)],H=.22+r()*.115
       F.box(p,Y+.05,z+.036,L*.438,H,.293,C)
       F.panel(p,Y+.093,z+.186,L*.397,H*.344,id===1?0xeee2be:0xc9ae61)
       if(k===1||k===3)for(let i=-1;i<2;i++){
           F.box(p+i*L*.134,Y+.052+H,z+.064,.071,.047,.12,0xc5c1a8)
       }
     }
     F.panel(u+.162,Y+.012,z+.261,.104,.056,0xffeda1)
   }
 }
}
export function freezer(F,x,y,z,w){
 F.box(x,y,z,w,.96,.871,0x1e6753)
 F.box(x,y+.244,z+.443,w-.096,.57,.047,0x348b6e)
 F.box(x,y+.733,z-.178,w,.512,.522,0x232823)
 F.box(x,y+.971,z+.193,w,.061,.419,0x8d9597,-21)
 F.box(x,y+1.161,z-.115,w,.078,.561,sour)
 for(let k of [-.5,0,.5])F.box(x+w*k,y+.918,z+.086,.047,.195,.716,steel)
}
function grocery(g,d,F,detail){
 const {box}=F
 box(5.942,-.37,-2.36,11.884,.639,4.76,0xb9ae95,53)
 box(5.942,.241,-2.4,11.887,.062,4.701,0xcfcab7,50)
 box(5.942,3.54,-2.3,11.888,.381,4.726,0xdad7ca)
 box(5.942,.224,-4.47,11.88,3.485,.269,0x95745b)
 for(let k of [0,11.9]){
   let x=k?11.78:.114
   box(x,-.34,-2.235,.255,4.414,4.563,wall,-37)
   box(x,-.31,-2.276,.299,1.08,4.616,skirt,-37)
 }
 const blocks=[[0,.414],[6.84,7.99],[10.61,11.9]]
 for(let [a,b] of blocks){
    box((a+b)*.5,-.35,-.091,b-a,4.25,.331,wall,-37)
    box((a+b)*.5,-.359,-.084,b-a+.011,1.248,.352,skirt,-37)
 }
 box(5.95,3.385,-.082,11.91,.558,.293,wall,-37)
 box(3.616,-.356,-.052,6.449,1.24,.3,skirt,-37)
 box(3.616,.875,.044,6.471,.064,.276,0xb78a76)
 box(8.63,.285,-.062,1.321,.603,.32,skirt,-37)
 box(8.633,.883,.04,1.317,.067,.267,0xc5a893)
 // Window divisions, the barred upper service hatch and separate entrance.
 storefront(g,F,3.626,.945,-.029,6.426,1.766,detail,{frame:sour,glass:0xabbdbe,cols:4,rows:1})
 storefront(g,F,8.622,.937,-.026,1.279,1.771,detail,{frame:sour,glass:0x9ca5a4,cols:1,rows:1})
 storefront(g,F,9.957,.299,-.152,1.287,2.411,detail,{frame:sour,glass:0xa9b8ba,cols:1,rows:1})
 box(9.957,2.36,-.134,1.247,.075,.132,sour)
 box(9.957,.321,-.084,1.177,.48,.118,sour)
 box(10.47,1.13,.061,.043,.481,.072,0xaeb1a6)
 box(4.393,2.204,.049,1.583,.092,.098,sour)
 box(4.442,1.83,.08,1.577,.099,.098,sour)
 box(4.452,1.842,.159,1.598,.047,.391,0xacaca6)
 box(9.946,.069,.347,1.384,.204,.944,0xc9bca1,53)
 for(let k=0;k<6;k++){
   let q=k<4?1.6065:1.291,x=k<4?.413+(k+.5)*q:7.999+(k-3.5)*q
   box(x,2.693,.006,q-.023,.733,.179,sour)
   let text=[['SAM','SPOŻYWCZY'],['WÓDKI','WINA'],['PIWA','KONIAKI'],['NAPOJE','SOKI'],['MIĘSO','WĘDLINY'],['RYBY','NABIAŁ']][k]
   label(F,d,x,2.741,.099,q-.105,.632,...text)
   box(x,2.708,.105,q-.045,.021,.022,0xb93447)
   if(k!==5&&k!==2)grate(F,x,.947,.093,q-.076,1.741,detail)
 }
 grate(F,4.427,.932,.078,1.561,.884,detail)
 grate(F,4.427,2.269,.078,1.561,.413,detail)
 arcadeShield(g,F,4.415,3.579,.089,2,1.12,detail)
 arcadeShield(g,F,9.954,3.56,.08,1.724,1.32,detail)
 if(!detail)return
 plaque({g,no:'50',urban:true},F,7.417,2.268,.079)
 let window=F.compose(10.618,.081,.87)
 grate(window,.609,.233,0,1.221,2.213,detail,true)
 window.box(.633,2.414,.081,1.3,.064,.079,steel)
 for(let t of [0,.5,1])F.box(10.614,.385+t*1.911,.063,.071,.117,.127,iron)
 label(F,d,9.966,1.83,-.074,.678,.246,'06 – 21')
 label(F,d,7.423,2.856,.101,.798,.315,'SKLEP')
 wares(F,3.84,.479,-3.993,6.971,2.417,true,340)
 wares(F,8.99,.359,-3.924,3.17,2.418,true,431)
 wares(F,7.328,.381,-1.633,1.148,1.861,true,354)
 freezer(F,1.675,.321,-.831,2.431)
 freezer(F,5.363,.312,-.884,2.331)
 for(let t of [.918,1.362,2.061,2.474]){
   F.pole(t,1.527,-.67,.532,.096,.082,blue,7)
   F.pole(t,2.059,-.67,.126,.044,.03,blue,6)
   F.pole(t,1.59,-.67,.16,.098,.099,0xdddacc,7)
 }
 for(let y of [2.223,2.337])F.box(4.421,y,-.348,1.312,.044,.023,iron)
 for(let a of [1.71,4.733,8.985]){
   for(let z of [-1.631,-3.381])F.box(a,3.413,z,1.717,.075,.195,light,-20)
   let [x,,z]=F.P(a,0,.79)
   ;(g.bulbs??=[]).push({x,z,y:g.base+3.331,old:true,radius:3.74,strength:.562})
 }
}

export function condenser(F,x,y,z,detail,m=sour){
 const {box}=F
 box(x,y,z,.968,.671,.421,m)
 if(!detail)return
 F.disk(x-.138,y+.336,z+.222,.271,0x474947,16)
 for(let k=0;k<8;k++){
   let a=k*Math.PI*.25
   F.tube([x-.138,y+.337,z+.24],[x-.138+.262*Math.sin(a),y+.337+.262*Math.cos(a),z+.23],.012,0x969388,4)
 }
 F.disk(x-.138,y+.33,z+.244,.057,m,10)
 for(let a of [-.331,.331]){
    box(x+a,y-.119,z-.18,.065,.247,.066,steel)
    box(x+a,y-.056,z+.013,.071,.055,.433,steel)
 }
 for(let k=0;k<6;k++)box(x+.299,y+.113+k*.053,z+.221,.178,.018,.012,0x918c7e)
 box(x+.302,y+.519,z+.221,.21,.062,.015,0x60799a)
}
function panels(F,x,l,r,w,n,m=0x46525c){
 const {box}=F
 for(let k=0;k<n;k++){
   let u=x+(k+.5-n*.5)*w/n
   for(let j=0;j<2;j++){
    const z=l+(r-l)*(j+.5)*.5
    const Y=j===0?4.285:4.052,dz=(r-l)*.5
    F.poly([[u-w/n*.492,Y+.111,z-dz*.482],[u+w/n*.492,Y+.111,z-dz*.482],[u+w/n*.492,Y-.131,z+dz*.482],[u-w/n*.492,Y-.131,z+dz*.482]],m,-22,2.1)
    for(let i of [1,-1]){
     let a=u+i*w/n*.491
     F.tube([a,Y+.121,z-dz*.493],[a,Y-.123,z+dz*.493],.02,0xc3c5c6,4)
    }
    for(let t of [0,.5,1])F.tube([u-w/n*.489,Y+.117-t*.237,z+dz*(t-.5)],[u+w/n*.489,Y+.117-t*.237,z+dz*(t-.5)],.012,0xa7adb4,4)
   }
 }
}
function parcel(g,d,F,detail){
 const {box}=F
 box(0,-.148,0,3.456,2.338,.836,0x133b36)
 box(0,2.19,0,3.62,.128,.963,0x1a4f41)
 box(0,2.123,.421,3.509,.044,.095,0xf2f1e4,-19)
 for(let i=0;i<8;i++){
   let u=(i-3.5)*.423
   const rows=i===3?[.414,.387,1.171]:[.389,.309,.298,.236,.234,.178,.178,.15]
   let t=.123
   for(let h of rows){
      const kiosk=i===3&&h>1
      box(u,t,.428,.409,h-.017,.043,kiosk?0x0f2c29:0x146046)
      if(!kiosk&&detail)F.panel(u+.162,t+h*.45,.452,.037,.014,0x9aaf98)
      t+=h
   }
 }
 if(!detail)return
 box(-.214,1.379,.457,.346,.34,.051,0x12201f)
 F.panel(-.213,1.412,.486,.274,.261,0x81ccdc,-19)
 box(-.213,1.747,.517,.437,.056,.197,0x223733)
 box(-.211,1.112,.488,.182,.147,.061,0x111618)
 label(F,d,-.212,1.871,.474,.41,.122,'AL020CB1')
 for(let j=0;j<4;j++)F.disk(-1.026+j*.672,1.081+(j%2)*.494,.458,.133,[0x57ae74,0x705db6,0xff7840,0x66b2b1][j],14)
 lettering(g,F,'ONE',1.224,1.77,.467,.182,sour,.007,steel,19,.522)
 const r=F.compose(1.727,0,-Math.PI/2)
 for(let j=0;j<3;j++)r.disk(.016,1.078+j*.22,.009,.121,[0xf27837,0x9a4f89,0x765cba][j],13)
}
function cashpoint(g,d,F,detail){
 const {box}=F
 box(0,-.155,0,1.125,2.405,.787,0x283944)
 box(0,2.146,0,1.186,.274,.861,0x204584)
 box(0,1.764,0,1.221,.393,.907,0xffce42)
 label(F,d,0,1.839,.46,1.142,.281,'BANKOMAT')
 box(0,.224,.368,.862,1.558,.174,0xbfc4c1)
 box(0,.923,.443,.791,.717,.131,0x3e474b)
 F.panel(0,1.217,.514,.438,.319,0x6593a3,-20)
 box(0,1.07,.577,.638,.049,.339,0xa9b1ae)
 box(0,.789,.463,.472,.109,.064,0x233434)
 if(!detail)return
 label(F,d,0,2.189,.44,.794,.182,'EURONET')
 for(let i=0;i<4;i++)for(let j of [-1,1])box(j*.27,1.228+i*.086,.533,.052,.04,.034,sour)
 for(let i=0;i<4;i++)for(let j=-1;j<3;j++)box(j*.047-.071,1.118,.524+i*.052,.038,.024,.041,j===2?0xa38d4f:0x525b5b)
 box(.44,1.178,.486,.106,.08,.157,0x417456)
 for(let x of [-.567,.567])box(x,.084,.307,.063,1.672,.286,0x1a3664)
}
function yardFence(g,d,F,detail){
 const x=-27.55
 fittedFence(g,d,F,x,-28.191,x,-10.551,7,1.66,i=>{
   const z=-28.191+i*2.52,[X,,Z]=F.P(x,0,z),y=d.ground(X,Z)-g.base
   F.pole(x,y-.222,z,1.926,.039,.039,0x5c6460,5)
   if(i===6)F.pole(x,y-.222,z+2.52,1.926,.039,.039,0x5c6460,5)
   for(let h of [.196,1.521])F.box(x,y+h,z+1.26,.036,.042,2.52,0x57534f)
   if(detail)for(let k=1;k<16;k++){
      const v=z+k*2.52/16
      F.box(x,y+.168,v,.024,1.442,.023,0x4c5352)
   }
 },{strength:.74})
}
function sam(g,d,F,detail){
 const R=F.compose(-25.124,-6.274,.0286)
 const {box}=R
 grocery(g,d,R,detail)
 const h=(z)=>4.057-z*.064
 // Surveyed break in pitch across the added front bay.
 R.poly([[-.209,h(1),1],[12.186,h(1),1],[12.186,h(-5.641),-5.641],[-.209,h(-5.641),-5.641]],0x787874,53)
 for(let x of [-.197,12.178]){
   R.tube([x,h(-5.62),-5.62],[x,h(1),1],.062,iron,5)
   R.poly([[x,3.68,0],[x,3.68,-5.62],[x,h(-5.62),-5.62],[x,h(.02),.02]],sour,-37)
 }
 box(5.943,3.876,1.006,12.517,.117,.091,brown)
 box(5.956,3.68,-5.63,12.376,.725,.104,0x626053)
 R.poly([[-.18,3.882,1],[12.153,3.882,1],[12.153,3.94,.04],[-.18,3.94,.04]],0xf8ebd1,53)
 for(let x of [-.057,11.878]){
   R.pole(x,-.143,.136,3.837,.067,.067,brown,8)
   R.tube([x,3.605,.124],[x,3.907,.931],.071,brown,7)
   if(detail)for(let y of [.47,1.943,3.464])R.pole(x,y,.136,.049,.084,.084,iron,8)
 }
 const side=R.compose(-.015,-3.11,Math.PI*.5)
 side.box(0,2.74,.043,2.194,.88,.102,sour)
 label(side,d,0,2.836,.105,2.039,.669,'SKLEP','SPOŻYWCZY')
 const bin=F.compose(-16.935,-5.417,.036)
 let k=g.count
 bin.box(0,.108,0,.878,.73,.573,0x186049)
 bin.box(0,.838,0,.958,.138,.658,0x257255)
 bin.box(0,.875,.328,.553,.069,.024,0x142525)
 for(let i of [-.324,.324])bin.disk(i,.159,.217,.108,iron,8)
 markPart(g,k,F,-16.935,-5.417,'bin',null,g.base+.162)
 yardFence(g,d,F,detail)
 if(!detail)return
 for(let k=0;k<21;k++)box(k*.603-.071,3.802,.539,.039,.096,.958,0x735a48)
 condenser(R.compose(-.147,-4.556,Math.PI*.5),0,2.479,.264,true)
 R.tube([-.31,2.81,-3.414],[-.309,3.416,-3.414],.024,sour)
 R.tube([-.31,3.416,-3.414],[-.31,3.544,-4.653],.024,sour)
 const unit=F.compose(-25.73,-8.245,Math.PI*.5+.03)
 parcel(g,d,unit,detail)
}
function warehouse(F,detail){
 const R=F.compose(-19.07,-17.287,.033)
 R.box(0,-.61,-.281,11.996,4.118,13.933,0xe6e1d3,-37)
 R.box(0,-.248,-.325,12.007,.922,13.981,0x8e7567,-37)
 for(let [x,z,y,Z,Y] of [[6.38,-7.41,3.978,-1.052,3.535],[6.38,-1.052,3.535,6.21,3.81]]){
    R.poly([[-x,y,z],[x,y,z],[x,Y,Z],[-x,Y,Z]],0x807d72,53)
    for(let u of [-6.031,6.031]){
      R.poly([[u,3.19,z],[u,y,z],[u,Y,Z],[u,3.176,Z]],sour,-37)
      R.tube([u,y,z],[u,Y,Z],.037,brown)
    }
    if(detail)for(let k=-5;k<=5;k++)R.tube([k,y+.009,z],[k,Y+.008,Z],.013,0x575852,4)
 }
 R.box(0,3.462,-7.247,12.053,.529,.074,0xbfb8a6)
 R.box(0,3.902,-7.374,12.648,.107,.166,brown)
 if(!detail)return
 for(let j of [-1,1]){
    let wall=R.compose(j*6.013,-2.131,-j*Math.PI/2)
    for(let i=-1;i<2;i++){
      wall.box(i*2.054,2.129,.048,1.51,.837,.089,sour)
      wall.panel(i*2.054,2.179,.099,1.36,.71,0x65686a,-21)
      grate(wall,i*2.054,2.177,.104,1.4,.733,true)
    }
    wall.box(4.01,.088,.05,1.623,2.46,.071,0x737572,-32)
    wall.box(4.686,.942,.127,.164,.049,.102,steel)
    wall.box(4.013,2.743,.367,2.05,.094,.915,brown)
 }
 for(let x of [-4.02,2.811]){
   R.box(x,3.419,-3.011,.553,.922,.783,0xb8aa98,53)
   R.box(x,4.331,-3.011,.701,.083,.891,0x504d4b)
 }
}
export function localShop(g,shade,d,b,detail){
 const id=b.index
 if(id!==5827&&id!==5833&&id!==5829&&id!==5831)return false
 g.base=69.8;g.drape=null
 const F=K(g)
 if(id===5827)warehouse(F,detail)
 if(id===5833)sam(g,d,F,detail)
 if(id===5831){
   workshop(g,d,F,detail)
   cashpoint(g,d,F.compose(.615,-.544,.029),detail)
 }
 if(id===5829)produce(g,d,F,detail)
 return true
}

// Short, individually measured single-floor commercial units. Values are
// distances from the centre of the glazing; the apron is on the +z side.
export function pavilion(g,d,F,w,l,h,detail,opts={}){
 let {paint=0xf5eddb,frames=0x484644,trim=0x78746b,base=0xa9a399,door=-1,number,kind=0}=opts
 let {box}=F,half=w*.5,edge=half-.36,D=door*(edge-.688),wx=-door*.707,ww=2*edge-1.383
 const H=h-.979,sill=kind===1?.731:.483,top=h-.223
 box(0,-.56,-l*.5,w,.778,l+.027,base,53)
 box(0,.201,-l*.5,w,.05,l-.046,0xe5dac3,50)
 box(0,.167,-l+.129,w,h-.432,.284,paint,-37)
 box(0,.206,-3.591,w-.116,h-.689,.233,opts.inside??0x927c63,-37)
 box(0,H,-.078,w,h-H-.153,.233,paint,-37)
 for(let s of [-1,1]){
    let u=s*(half-.149)
    box(u,.138,-l*.5,.312,h-.292,l+.056,paint,-37)
    box(u,-.281,-l*.5,.341,.714,l+.084,base,53)
    let side=F.compose(s*(half+.024),-l*.5,-s*Math.PI/2)
    if(detail&&opts.blind!==s&&opts.blind!==2){
       for(let j of [-3.723,-1.92,.17]){
         if(Math.abs(j)+1.4>l*.5)continue
         side.box(j,1.219,.013,1.247,1.341,.091,trim)
         side.box(j,1.281,.061,1.142,1.222,.063,sour)
         side.panel(j,1.331,.099,1.018,1.121,0x677179,-21)
         side.box(j,1.291,.124,.057,1.207,.071,sour)
         side.box(j,1.182,.135,1.382,.078,.264,steel)
       }
       if(kind!==3||s<0)condenser(side,l*.5-1.176,2.127,.232,detail)
       side.pole(-l*.5+.068,-.217,.063,top+.292,.066,.059,trim,6)
    }
 }
 if(!opts.slope){
 box(0,top-.038,-l*.5,w+.196,.167,l+.227,trim)
 box(0,top+.111,-l*.5,w+.063,.067,l+.143,0x8e8d85,53)
 }
 box(0,H-.049,.039,w-.072,.131,.216,frames)
 box(wx,.108,-.049,ww+.123,sill-.067,.218,base,53)
 box(wx,sill-.049,.013,ww+.088,.081,.303,trim)
 let n=Math.max(2,Math.round(ww/1.26))
 storefront(g,F,wx,sill,-.069,ww,H-sill,detail,{frame:frames,glass:0xb8c3c4,cols:n,rows:1})
 storefront(g,F,D,.252,-.143,1.347,H-.25,detail,{frame:frames,glass:0x9ca6a3,cols:1,rows:1})
 box(D,.232,-.091,1.319,.237,.088,frames)
 if(H>2.546)box(D,2.353,-.084,1.299,.094,.127,frames)
 box(D,.02,.428,1.555,.22,.821,0xc0bfb7,53)
 if(!detail)return
 box(D-door*.508,1.068,.022,.036,.493,.045,0xdedacc,-25)
 for(let i of [1.102,1.516])box(D-door*.508,i,-.003,.043,.039,.126,0xebe5db,-25)
 for(let i=-1;i<=1;i++)box((half-1.177)*i,H+.19,-2.047,1.258,.095,.152,light,-20)
 if(!opts.slope)for(let j=0;j<Math.floor(w/1.25);j++)box(j*1.25-half+.791,top+.181,-l*.5,.017,.024,l-.088,0x6a6860)
 if(number)plaque({g,no:number,urban:true},F,door*(half-.153),2.18,.076)
 let [x,,z]=F.P(D,0,.423)
 ;(g.bulbs??=[]).push({x,z,y:g.base+H-.2,old:true,radius:3.747,strength:.527})
}
function workshop(g,d,F,detail){
 let R=F.compose(-1.961,-4.376,.0292),{box}=R
 pavilion(g,d,R,5.575,12.068,3.813,detail,{paint:0xe9e6d9,trim:0x98938a,frames:0x36393e,base:0x90765b,door:1,kind:1,number:'48A'})
 box(0,2.997,.193,5.384,.62,.213,0x22334b)
 box(0,3.554,.297,5.396,.039,.095,0x4abccb)
 lettering(g,R,'SERWIS',-1.472,3.161,.299,.264,0xe6e1d8,.016,steel,19,1.891)
 lettering(g,R,'KOMPUTEROWY',.988,3.169,.303,.251,0x78cad6,.018,steel,19,2.707)
 if(!detail)return
 let Q=R.compose(-.613,-1.427,0)
 Q.box(0,.248,0,3.13,.731,.59,0x93806a,-33)
 Q.box(0,.96,0,3.273,.094,.758,iron)
 for(let k=0;k<4;k++){
   let x=(k-1.5)*.732
   Q.box(x,1.058,.064,.292,.034,.191,steel)
   Q.box(x,1.086,.034,.067,.137,.051,steel)
   Q.box(x,1.168,.034,.601,.389,.038,0x252525)
   Q.panel(x,1.197,.057,.565,.331,k===1?0x2a8589:0x26373e,k===1?-19:19)
   Q.box(x,1.048,.251,.41,.026,.13,iron)
 }
 for(let k=-2;k<=2;k++){
   Q.box(k*.587,.287,-1.629,.52,1.898,.459,k===2?0x303238:0x4a4642)
   for(let j=0;j<4;j++)Q.box(k*.587,.469+j*.421,-1.111,.544,.041,.332,0xb7bbb4)
 }
 Q.box(0,2.52,-1.886,3.863,.133,.468,sour,-19)
 R.box(2.646,1.054,.151,.323,.431,.31,0xc73932)
 R.box(2.646,1.364,.318,.24,.048,.03,iron)
 arcadeShield(g,R,1.758,2.755,.069,1.592,1.169,true)
 R.box(-1.181,3.929,-10.75,.571,.82,.643,0x9b8272,53)
 R.box(-1.181,4.729,-10.75,.767,.091,.72,iron)
}
export function crate(F,x,y,z,w,v,index=0){
 const {box}=F
 let colors=[0xd0642d,0xaf3528,0x669041,0xc5c641,0x9a6b45,0xd49533,0x86413c,0x386043]
 const col=colors[index%colors.length],wood=index%3?0xb38856:0x356241
 box(x,y,z,w,.071,v,wood)
 for(let k of [-1,1]){
   box(x+k*(w*.5-.025),y,z,.05,.162,v,wood)
   for(let i of [.021,.104])box(x,y+i,z+k*(v*.5-.02),w,.057,.04,wood)
 }
 const n=Math.max(3,Math.floor(w/.177))
 for(let i=0;i<n;i++)for(let j of [-1,1]){
   let u=x+(i+.5-n*.5)*(w-.114)/n,V=z+j*v*.194
   let c=(i+j)%3===0?colors[(index+3)%colors.length]:col
   let h=.112+((i*3+j+4)%4)*.009
   F.pole(u,y+.061,V,h,.051,.081,c,5)
   F.pole(u,y+h+.061,V,.064,.081,.032,c,5)
 }
}
function produce(g,d,F,detail){
 let R=F.compose(11.872,-4.033,.004),{box}=R
 pavilion(g,d,R,7.752,10.15,3.851,detail,{paint:0xf5e7cc,frames:0xeee9e1,trim:0xdfdbca,base:0x87785d,kind:2,door:-1,number:'48'})
 panels(F,11.926,-14.616,-8.837,6.724,6)
 box(.894,2.912,.154,5.112,.703,.147,0x28583b)
 lettering(g,R,'WARZYWNIAK',.889,3.085,.242,.319,0xf6f0dc,.035,0xccc6a4,19,4.11)
 box(2.067,2.408,1.237,3.437,.067,2.64,0xd5d3c4)
 for(let i=0;i<11;i++){
   let x=.499+.31*i,t=i%2?0x37694a:0xf1edd3
   R.poly([[x-.155,2.896,.223],[x+.155,2.896,.223],[x+.155,2.484,2.557],[x-.155,2.484,2.557]],t)
   R.panel(x,2.253,2.563,.311,.237,t)
   R.disk(x,2.281,2.565,.152,t,8,19,Math.PI,Math.PI*2,.062)
 }
 for(let i of [.387,3.741]){
   R.tube([i,2.18,.068],[i,2.409,2.551],.044,iron)
   R.box(i,.074,2.366,.089,2.345,.088,0xe0e2d5)
 }
 if(!detail)return
 wares(R,.461,.313,-3.189,6.163,2.273,true,871)
 freezer(R,2.493,.247,-1.28,1.816)
 for(let j=0;j<2;j++){
    const Z=1.955-j*.673,Y=.66+j*.278
    box(1.982,.021,Z,2.97,Y,.596,0x5c513e,-33)
    box(1.982,Y,Z,3.1,.053,.623,0x9f8050,-33)
    for(let i=0;i<4;i++)crate(R,.878+.734*i,Y+.07,Z,.712,.619,i+4*j)
 }
 for(let x of [1.308,2.661]){
   R.box(x,1.21,.744,.049,.429,.026,steel)
   R.box(x,1.476,.741,.428,.216,.041,0x282e2b)
   R.box(x,1.531,.769,.261,.027,.02,sour)
 }
 R.box(-1.255,.238,-.621,.784,1.119,.61,0x604e36,-33)
 for(let i=0;i<5;i++){
   let x=-1.569+i*.138
   R.pole(x,1.344,-.548,.238,.053,.061,i===1?0x764522:0xae7336,6)
   R.pole(x,1.582,-.548,.036,.062,.062,0xf4deab,6)
 }
}

