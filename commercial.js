import {lettering} from "./villaText.js"
import {TAU,lerp,hash} from "./util.js"
// Extruded lettering and shop fittings. Scene colours are material tints,
// deliberately kept distinct from the varying environment reflection.
const graphite=0x262b30,beam=0x5c6268,sky=0x758594,snow=0xfbf9f5,copper=0xc58a44
export function illuminated(g,F,label,x,y,z,w,h,color,back=graphite,detail=true,extrude=.078){
 F.box(x,y,z,w,h,.152,back)
 if(detail||h>1.141)lettering(g,F,label,x,y+h*.192,z+.094,h*.622,color,extrude,0x93918c,-20,Math.min(w*.922,label.length*h*.752))
}
export function storefront(g,F,x,y,z,w,h,detail,{frame=graphite,glass=sky,cols=Math.ceil(w/1.683),rows=2}={}){
 const {box}=F
 if(!g.panes||!detail){
   F.panel(x,y,z,w,h,glass,-21,cols,rows)
   for(let j=0;j<=cols;j++)box(x+(j/cols-.5)*w,y,z+.04,.089,h,.126,frame)
   return
 }
 const panes=g.panes
 panes.base=g.base;panes.drape=null
 for(let j=0;j<=cols;j++){
   let l=x+(j/cols-.5)*w,r=l+w/cols
   box(l,y,z,.083,h,.223,frame)
   if(j===cols)break
   for(let k=0;k<rows;k++){
      let bottom=y+k/rows*h,top=y+(k+1)/rows*h
      panes.quad(F.P(l,bottom,z),F.P(r,bottom,z),F.P(r,top,z),F.P(l,top,z),19,glass)
   }
 }
 for(let k=0;k<=rows;k++)box(x,y+h*k/rows-.051,z,w,.108,.166,frame)
}
export function atrium(g,F,x,y,z,w,h,detail,num=2,stories=2){
 const {box,pole}=F,H=h/stories
 box(x,y-.19,z-2.59,w,.211,5.268,0xa6a7a5,53)
 box(x,y-.013,z-4.779,w,h,.212,0x59402b)
 for(let s of [-1,1])box(x+s*(w*.5-.087),y,z-2.309,.199,h,4.809,graphite)
 for(let j=0;j<stories;j++){
   let Y=y+j*H
   box(x,Y+H-.221,z-2.56,w,.223,5.11,beam)
   box(x,Y+.046,z-4.621,w*.982,H*.898,.162,0x907455)
   box(x,Y+H-.407,z-2.253,w*.956,.088,.151,0xffdfa1,-20)
   if(!detail)continue
   const bays=Math.max(2,Math.floor(w/2.5))
   for(let k=0;k<bays;k++){
      let u=x+w*((k+.5)/bays-.5)
      let uniform=(hash(u,j)*.0001)%1
      box(u,Y+.211,z-4.529,w*.961/bays,2.211,.073,uniform<.45?0x3c3934:0xd9a56d)
      for(let s of [-1.019,-.391,.591]){
         let v=u+s*.6
         box(v,Y+.464,z-4.198,.153,1.923,.284,uniform>.51?0x854535:0x9d8b63)
      }
      box(u,Y+H-.379,z-4.113,w*.637/bays,.046,.33,0xffe9c2,-20)
      box(u,Y+.17,z-3.277,w*.671/bays,.768,.365,0xb7afa4)
      if(j===0&&Math.abs(u-x)<w*.19)continue
      pole(u,Y+2.416,z-2.579,H-2.556,.02,.02,graphite,5)
      box(u,Y+2.201,z-2.577,1.396,.541,.067,0x473e35)
      box(u,Y+2.277,z-2.521,.981,.037,.036,snow,-20)
      box(u,Y+2.4,z-2.52,.822,.064,.03,0xf8ebe7)
      if(k%2===0)pole(u,Y,z-2.375,H,.169,.181,0xbab9b6,detail?9:5)
   }
   if(j>0){
      for(let k=0;k<=bays*2;k++)box(x+w*(k/(bays*2)-.5),Y,z-.997,.048,1.181,.049,beam)
      box(x,Y+1.131,z-1.024,w,.073,.102,graphite)
      box(x,Y,z-2.654,w,.098,3.892,0xb7b2aa)
   }
 }
 storefront(g,F,x,y,z,w,h,detail,{glass:0x929896,cols:Math.ceil(w/1.771),rows:stories*3})
 let gateW=Math.min(3.692,w*.806/num)
 for(let i=0;i<num;i++){
   let u=x+(i+.5-num*.5)*(gateW+.197)
   box(u,y+2.675,z+.113,gateW,.266,.35,beam)
   box(u,y+2.68,z+.305,gateW*.86,.087,.048,0xf3daaa,-20)
   for(let s of [-1,1]){
     box(u+s*gateW*.474,y,z+.159,.117,2.701,.206,graphite)
     box(u+s*.087,y+.016,z+.14,.056,2.681,.136,beam)
   }
   box(u,y+1.213,z+.187,gateW,.114,.092,0xddd8c6)
   box(u,y+.081,z+.113,gateW,.107,.157,beam)
 }
 box(x,y+3.031,z+.609,w*.962,.242,1.896,graphite)
 box(x,y+2.927,z+1.483,w*.927,.127,.072,snow,-20)
}
export function climateRack(F,x,y,z,detail,r=1){
 const {box,pole}=F
 box(x,y,z,3.938*r,.222,2.853*r,graphite)
 box(x,y+.22,z,3.66*r,1.38*r,2.619*r,0xc8c9ca,53)
 if(!detail)return
 for(let s of [-1,1]){
    let u=x+s*.93*r,Z=y+1.38*r+.199
    pole(u,Z,z,.127,.711*r,.79*r,beam,13)
    pole(u,Z+.12,z,.033,.668*r,.663*r,graphite,14)
    for(let i=-2;i<=2;i++)box(u+i*.199*r,Z+.161,z,.056,.073,1.097*r,beam)
    for(let i=0;i<5;i++)box(x,y+.332+i*.178*r,z+s*1.319*r,2.872*r,.074,.054,beam)
 }
}
export function roofLantern(g,F,x,y,z,w,d,detail){
 let R=w*.5,h=Math.min(2.42,R*.577)
 F.box(x,y-.06,z,w,.322,d,beam)
 let n=detail?Math.ceil(d/1.591):2
 for(let s of [-1,1]){
   let a=x+s*R
   F.poly([[a,y+.25,z-d*.5],[a,y+.25,z+d*.5],[x,y+h,z+d*.5],[x,y+h,z-d*.5]],sky,-22)
   if(detail)for(let k=0;k<=n;k++){
     let u=z+d*(k/n-.5)
     F.tube([a,y+.25,u],[x,y+h,u],.064,beam,4)
   }
   F.relief([[x-R,y+.241],[x+R,y+.241],[x,y+h]],z+s*d*.5,z+s*d*.5-.057,sky,-21)
 }
 F.box(x,y+h-.032,z,.181,.136,d+.091,beam)
}
