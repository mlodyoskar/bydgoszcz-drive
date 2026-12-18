import {markPart} from "./fittings.js"
import {sprays} from "./wood.js"
import {cafePart,looseChair} from "./cafeFurniture.js"
import {TAU,rng} from "./util.js"
const metal=0x323336
// One layout for the survey and the mesh. The backrests of the middle
// table at the eastern bistro face along the pavement to clear the bench.
function settings(F,size,seed,table,chair){
 const random=rng(seed*8461+283)
 for(let j=0;j<4;j++){
   const shift=seed===19&&j===1
   const T=F.compose(0,0,j*Math.PI/2).compose(size*.2765,size*.252-(shift?.146:0),
      .019*(j-1)+(shift?Math.PI*.5:0))
   table(T,j)
   for(const s of [-1,1]){
     const side=.102*(random()-.5),dist=.656+random()*.101
     const angle=(s<0?Math.PI:0)+(random()-.5)*.331
     chair(T.compose(side,s*dist,angle),j)
   }
 }
}
export function attachTerrace(d,F,size,seed){
 cafePart(d,F,"parasol",.362,3.54)
 settings(F,size,seed,T=>cafePart(d,T,"table",.342,.823,.055),C=>cafePart(d,C,"chair",.241,.877))
}
function bistroTable(g,T,detail,wood,n){
 const start=g.count
 T.pole(0,-.041,0,.814,.056,.043,metal,6)
 if(!detail)T.box(0,.744,0,.722,.047,.712,wood)
 else{
  T.pole(0,-.049,0,.119,.292,.239,metal,9)
  T.box(0,.718,0,.604,.044,.593,metal)
  for(let i=0;i<5;i++)T.box(0,.756,(i-2)*.143,.733,.047,.137,wood,-33)
  if(n%4===0){
    T.pole(0,.779,0,.189,.077,.105,0xc0ad9a,8)
    T.pole(0,.949,0,.032,.111,.111,0xe2d1bd,8)
    for(let i=0;i<5;i++){
      const a=i*TAU/5,x=.106*Math.sin(a),z=.111*Math.cos(a)
      T.tube([0,.914,0],[x,1.055,z],.017,0x566735,4)
      T.pole(x,1.027,z,.096,.054,.084,0xb51b3c,5)
    }
  }else if(n%4===1){
    // Saucer, porcelain cup and coffee. Keep them on the table mesh.
    const [x,,z]=T.P(.106,0,-.155)
    T.pole(.106,.779,-.155,.016,.093,.091,0xd3c6b0,9)
    g.circle(x,z,.795,.091,19,0xe2d6c6,1,9)
    T.pole(.106,.795,-.155,.099,.036,.051,0xf3efe4,8)
    g.circle(x,z,.891,.051,19,0x502e18,1,8)
    T.box(.163,.843,-.155,.042,.037,.019,0xf3efe4)
  }
 }
 markPart(g,start,T,0,0,"table")
}
export function terrace(g,F,detail,m=0xf5ecd9,size=4.26,seed=1){
 const start=g.count
 const {pole,box}=F
 let r=size*.5
 pole(0,-.1,0,3.514,.053,.036,0x645442,7)
 pole(0,3.397,0,.129,.072,.054,0x72695e,7)
 box(0,-.084,0,.711,.229,.69,0x756e64)
 if(detail){
   pole(0,2.284,0,.103,.083,.078,metal,7)
   pole(0,.132,0,.083,.104,.082,metal,6)
 }
 for(let j=0;j<4;j++){
  const B=F.compose(0,0,j*Math.PI/2)
  if(detail){
    // Pieces of cloth are stretched between the centre stay and the
    // corner ribs. One intermediate ring lets each panel bend on impact.
    for(let i=0;i<8;i++){
      const a=r*(i/4-1),b=r*((i+1)/4-1)
      const hem=t=>2.514+.065*(1-Math.abs(t)/r)
      const bottom=t=>hem(t)-.158-.017*Math.abs(Math.sin(t*Math.PI/r))
      const inner=t=>B.P(t*.53,3.43+(hem(t)-3.43)*.53-.047*Math.abs(Math.sin(t*Math.PI/r)),r*.53)
      const A=inner(a),C=inner(b),tint=i<4&&j%3===0?0xe9e1d3:m
      g.tri(A,C,B.P(0,3.43),19,tint)
      g.quad(B.P(a,hem(a),r),B.P(b,hem(b),r),C,A,19,tint)
      g.quad(B.P(a,bottom(a),r),B.P(b,bottom(b),r),B.P(b,hem(b),r),B.P(a,hem(a),r),19,m)
      g.quad(B.P(a,bottom(a),r+.004),B.P(b,bottom(b),r+.004),B.P(b,bottom(b)+.011,r+.004),B.P(a,bottom(a)+.011,r+.004),19,0xb3a38e)
    }
    B.tube([-r,2.505,r],[0,3.442,0],.025,0xf5e7cc,4)
    B.tube([-r*.5,2.895,r*.5],[0,2.327,0],.026,metal,4)
    B.tube([-r,2.515,r],[0,2.582,r],.021,0xd1c7b1,4)
    B.tube([0,2.582,r],[r,2.515,r],.021,0xd1c7b1,4)
  }else{
    B.poly([[-r,2.51,r],[0,2.577,r],[0,3.43,0]],j%3?m:0xe9e1d3)
    B.poly([[0,2.577,r],[r,2.51,r],[0,3.43,0]],m)
    B.panel(0,2.36,r,2*r,.204,m)
  }
 }
 markPart(g,start,F,0,0,"parasol")
 const wood=j=>(seed+j)%3?0xb87a51:0x986543
 settings(F,size,seed,
    (T,j)=>bistroTable(g,T,detail,wood(j),seed*3+j),
    (C,j)=>looseChair(C,0,detail,wood(j),metal))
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
 sprays(f,X,y+h-.109,Z,w*1.25,type===6?w*2:w*.689,type,0xf8f8e9)
 if(detail)for(let k=0;k<5;k++){
  let a=k*TAU/5,[x,,z]=P(w*.357*Math.sin(a),0,w*.367*Math.cos(a))
  sprays(f,x,y+h-.107,z,w*.67,w*.448,k%3?type:7,0xf3edd7,k)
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
