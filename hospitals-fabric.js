import {markPart} from "./fittings.js"
import {each} from "./gdanska-stone.js"
import {TAU} from "./util.js"
export const trim=0xe6e5e0, iron=0x5d6265, glass=0x455665, asphalt=0x777777,
      mortar=0xe3dece, sand=0xf0e3c4, ochre=0xca7e3e, dark=0x393e43,
      gray=0x9ca1a7, steel=0xa7adb4
const shades=[0x495764,0x35454e,0x4e5e69,0x576677,0x2d3b46,0x495969]
// A continuous wall with a series of true recessed openings. Its jambs,
// glazing and rear frame are assembled inside the opening at negative z.
export function elevation(g,A,l,r,low,high,rows,m,detail){
 let previous=low
 const strip=(a,b,y,h,c=m)=>{
   if(h-y<.001||b-a<.001)return
   A.panel((a+b)*.5,y,0,b-a,h-y,c,-37,(b-a)/4.489,(h-y)/4.489)
 }
 for(let [y,h,n,w,opt={}] of rows){
    if(y>=high||y+h<=low)continue
    let {edge=.26,ink=trim,field=m,sides=.5,columns=2,head=.74,shadow=0x837f77,shade=true,panes=false,pair=0}=opt
    strip(l,r,previous,y)
    let last=l
    each(l+sides,r-sides,n,(x,i,cell)=>{
       let width=Math.min(w||cell*.72,cell-.036)
       let a=x-width*.5,b=x+width*.5,t=y+h
       let id=Math.floor(Math.abs(81.035*x+5.25*y+6.11*h))
       let color=shades[id%shades.length]
       if(!detail){
          A.panel(x,y,.031,width,h,color,-22)
          return
       }
       strip(last,a,y,t,field)
       last=b
       for(let u of [a,b])g.quad(A.P(u,y,0),A.P(u,t,0),A.P(u,t,-edge),A.P(u,y,-edge),19,shadow)
       for(let v of [y,t])g.quad(A.P(a,v,0),A.P(b,v,0),A.P(b,v,-edge),A.P(a,v,-edge),19,v===y?trim:shadow)
       A.panel(x,y,-edge,width,h,ink)
       const z=-edge+.021
       A.panel(x,y+.075,z,width-.133,h-.149,color,panes||id%5!==0?-21:-22,columns,1)
       for(let j=1;j<columns;j++)A.panel(a+width*j/columns,y+.026,z+.021,j===pair?.117:.056,h-.055,ink)
       if(head>0)A.panel(x,y+h*head,z+.024,width-.107,.061,ink)
       if(shade&&id%7<2){
          let k=h*(.12+(id%5)*.084)
          A.panel(x,t-k-.065,z+.042,width-.112,k,id%2?0xa9a498:0x8e8d87)
          A.panel(x,t-k-.063,z+.05,width-.111,.037,trim)
       }
       if(shade&&h>1.349)A.panel(x,y-.071,.024,width+.109,.076,0xbeb9ad)
    })
    strip(last,r,y,y+h,field)
    previous=y+h
 }
 strip(l,r,previous,high)
}
export function coping(g,A,x,y,v,w,t,m=gray){
 A.box(x,y-.174,v,w+.151,.189,t+.155,m)
 g.quad(A.P(x-w*.5,y+.018,v-t*.5),A.P(x+w*.5,y+.018,v-t*.5),A.P(x+w*.5,y+.018,v+t*.5),A.P(x-w*.5,y+.018,v+t*.5),53,asphalt,w/3.6,t/3.6)
}
export function plant(F,x,y,z,n,detail){
 F.box(x,y,z,1.812*n,.239,1.791,0x656669)
 F.box(x,y+.217,z,1.757*n,1.117,1.604,0xafb0b1)
 F.box(x,y+1.317,z,1.799*n,.106,1.657,0xbfc4c6)
 if(!detail)return
 for(let j=0;j<n;j++){
    let u=x+(j-(n-1)*.5)*1.762
    F.pole(u,y+1.408,z,.121,.634,.641,iron,10)
    F.pole(u,y+1.525,z,.01,.552,.01,dark,10)
    for(let i=0;i<5;i++){
       let t=TAU*i/5
       F.tube([u,y+1.55,z],[u+.507*Math.sin(t),y+1.55,z+.507*Math.cos(t)],.041,gray,4)
    }
    for(let s of [-1,1])for(let i=0;i<6;i++)F.box(u,y+.398+.14*i,z+.812*s,1.51,.068,.04,0x626568)
 }
}
export function vent(A,u,h,v,r=.463){
 A.pole(u,h-.05,v,.618,r,r,steel,8)
 A.pole(u,h+.529,v,.226,r*1.17,r,0x71777e,8)
 A.pole(u,h+.69,v,.149,r*1.49,.018,steel,8)
}
export function light(g,A,x,y,z,tall=4.368){
 const startPart=g.count
 A.pole(x,y-.103,z,tall+.123,.064,.043,iron,7)
 A.pole(x,y,z,.458,.105,.083,iron,7)
 A.pole(x,y+tall,z,.379,.059,.298,0xf5dfb6,9,-19)
 A.pole(x,y+tall+.379,z,.082,.347,.351,iron,9)
 A.pole(x,y+tall+.452,z,.192,.351,.02,steel,9)
 let [u,,v]=A.P(x,y,z)
 ;(g.bulbs??=[]).push({x:u,z:v,y:g.base+y+tall+.24,old:true,radius:tall*2.171,strength:1.027})
 markPart(g,startPart,A,x,z,"lamp",g.bulbs.at(-1),g.base+y)
}
export function table(g,A,x,y,z,m=0x845d41){
 for(let s of [-1,1]){
    A.box(x+s*.794,y-.142,z,.097,.551,.478,iron)
    A.box(x+s*.792,y+.402,z-.226,.059,.486,.057,iron)
 }
 for(let j=0;j<4;j++)A.box(x,y+.401,z-.196+j*.132,1.913,.053,.113,m)
 for(let j=0;j<3;j++)A.box(x,y+.533+j*.116,z-.197,1.904,.092,.044,m)
}
export function mast(g,A,x,y,z,h=6,detail=true){
 A.pole(x,y,z,h,.089,.055,iron,7)
 if(!detail)return
 for(let i=0;i<3;i++){
    let F=A.compose(x,z,i*TAU/3)
    F.tube([0,y,1.19],[0,y+h*.54,0],.024,steel,4)
    for(let j=0;j<2;j++)F.box(0,y+h-.291-j*1.211,.219,.065,.053,.508,gray)
    F.box(0,y+h-1.771,.394,.337,1.763,.165,0xccc9c6)
 }
 A.pole(x,y+h,z,.105,.091,.068,0xc50017,6,-28)
}
