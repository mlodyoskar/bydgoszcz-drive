import {bush,tuft} from "./wood.js"
import {TAU,lerp,hash,rng} from "./util.js"
const metal=0x323336
export function gardenTable(F,detail,wood=0x74462e){
 const {pole,box,tube,panel}=F
 pole(0,-.041,0,.814,.056,.043,metal,6)
 box(0,.744,0,.722,.047,.712,wood)
 if(!detail)return
 pole(0,-.046,0,.094,.292,.239,metal,7)
 for(let j of [-1,1]){
   let C=F.compose(.012*j,.674*j,j<0?Math.PI-.091:.07)
   for(let s of [-1,1]){
     C.tube([s*.191,-.093,-.206],[s*.177,.464,-.163],.028,metal,4)
     C.tube([s*.195,-.083,.168],[s*.197,.863,.231],.024,metal,4)
   }
   C.box(0,.427,0,.434,.049,.427,wood)
   for(let k=0;k<3;k++)C.panel(0,.576+k*.086,.221,.447,.073,wood)
 }
}
export function terrace(F,detail,m=0xf5ecd9,size=4.26,seed=1){
 const {pole,box,tube,poly}=F
 let r=size*.5
 pole(0,-.1,0,3.514,.053,.036,0x645442,7)
 pole(0,3.397,0,.129,.072,.054,0x72695e,7)
 box(0,-.084,0,.711,.229,.69,0x756e64)
 for(let j=0;j<4;j++){
  const B=F.compose(0,0,j*Math.PI/2)
  B.poly([[-r,2.51,r],[0,2.577,r],[0,3.43,0]],j%3?m:0xe9e1d3)
  B.poly([[0,2.577,r],[r,2.51,r],[0,3.43,0]],m)
  B.panel(-r*.5,2.362,r,r,.156,m)
  B.panel(r*.5,2.362,r,r,.156,m)
  if(detail){
    B.tube([-r,2.505,r],[0,3.442,0],.025,0xf5e7cc,4)
    B.tube([-r*.5,2.895,r*.5],[0,2.327,0],.026,metal,4)
    B.tube([-r,2.515,r],[0,2.582,r],.021,0xd1c7b1,4)
    B.tube([0,2.582,r],[r,2.515,r],.021,0xd1c7b1,4)
  }
  let T=B.compose(r*.553,r*.504,.019*(j-1))
  gardenTable(T,detail,(seed+j)%3?0x885738:0x5e3d2c)
  if(detail&&(seed*3+j)%4===0){
    T.pole(0,.799,0,.167,.077,.105,0xc0ad9a,7)
    for(let i=0;i<5;i++){
      let a=i*TAU/5,x=.106*Math.sin(a),z=.111*Math.cos(a)
      T.tube([0,.914,0],[x,1.055,z],.017,0x566735,4)
      T.pole(x,1.027,z,.096,.054,.084,0xb51b3c,5)
    }
  }
 }
}
export function planter(F,f,y,detail,w=1.372,h=.653,type=4,base=0){
 const {box,panel,P}=F
 let m=0x754133
 box(0,-.123,0,w-.116,.281,w-.11,0x403737)
 box(0,.108,0,w,h-.108,w,m,-33)
 box(0,h,0,w-.063,.026,w-.063,0x302b2b)
 if(detail)for(let k=0;k<4;k++){
   let H=F.compose(0,0,k*TAU*.25)
   for(let j=0;j<6;j++)H.panel(w*((j+.5)/6-.5),.127,w*.501,.014,h-.132,0x473633)
 }
 let [X,,Z]=P(0,0,0)
 bush(f,X,y+h-.109,Z,w*1.25,type===6?w*2:w*.689,type,0xf8f8e9)
 if(detail)for(let k=0;k<5;k++){
  let a=k*TAU/5,[x,,z]=P(w*.357*Math.sin(a),0,w*.367*Math.cos(a))
  bush(f,x,y+h-.107,z,w*.67,w*.448,k%3?type:7,0xf3edd7,k)
 }
}
export function bench(F,detail,w=2.55,wood=0x89553a,back=true){
 const {box,panel,pole}=F
 if(!detail){box(0,.432,0,w,.091,.529,wood);return}
 for(let i=0;i<5;i++)box(0,.428,i*.1-.209,w,.052,.09,wood)
 for(let s of [-1,1]){
   let x=s*(w*.5-.158)
   box(x,-.151,0,.062,.61,.388,metal)
   box(x,.401,0,.083,.045,.58,metal)
   if(back){
     box(x,.455,-.266,.066,.439,.069,metal)
     box(x,.452,.195,.041,.201,.039,metal)
     box(x,.658,0,.05,.037,.474,metal)
   }
 }
 if(back)for(let j=0;j<3;j++)box(0,.56+j*.118,-.225,w,.105,.041,wood)
}
