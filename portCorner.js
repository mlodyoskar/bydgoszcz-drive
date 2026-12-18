// Stary Port 1–3. The two long wings of the corner tenement meet at a
// bevel facing Mostowa. Keep the surveyed footprint, door data and roof.
import {frame} from './masonry.js'
import {sash, casing} from './classic.js'
import {shops} from './fenestraShop.js'

const ivory=0xffeed2, chalk=0xf9e8d1, shade=0xbe9d7e, umber=0xb06a47
const ochre=0xffbd83, orange=0xf59a64, iron=0x323331, zinc=0x544e49

function band(F,x,y,z,w,d,m,detail){
 const {g,P}=F
 const l=x-w*.5,r=x+w*.5
 g.quad(P(l,y-.116,z),P(r,y-.116,z),P(r,y-.045,z+d),P(l,y-.045,z+d),19,shade)
 F.panel(x,y-.045,z+d,w,.099,m)
 if(detail){
   F.panel(x,y-.093,z+d-.074,w,.028,ivory)
   g.quad(P(l,y+.054,z+d),P(r,y+.054,z+d),P(r,y+.066,z),P(l,y+.066,z),19,zinc)
 }
}

function shell(F,x,y,z,r,detail){
 F.disk(x,y,z,r,shade,9)
 F.disk(x,y,z+.016,r*.824,chalk,9)
 if(!detail)return
 for(let j=0;j<5;j++){
   const a=j*1.257,u=x+Math.sin(a)*r*.625,h=y+Math.cos(a)*r*.625
   F.disk(u,h,z+.031,r*.258,ivory,5)
 }
 F.disk(x,y,z+.055,r*.299,shade,6)
}

function leaf(F,x,y,z,w,detail){
 if(!detail)return
 const {g,P}=F
 for(const s of [-1,1]){
   const a=x+s*w*.462,b=x+s*w*.257
   g.quad(P(a,y+.086,z),P(b,y-.057,z+.051),P(b,y+.047,z+.046),P(a,y+.157,z),19,ivory)
   g.quad(P(b,y-.057,z+.051),P(x,y+.098,z),P(x,y+.191,z),P(b,y+.047,z+.046),19,chalk)
   F.disk(b,y+.029,z+.078,.095,ivory,6)
 }
}

function pilaster(F,x,y,z,h,detail){
 const {box}=F
 box(x,y,z,.291,h,.276,ivory)
 box(x,y,z+.014,.394,.177,.339,chalk)
 box(x,y+h-.362,z+.026,.385,.256,.334,shade)
 box(x,y+h-.117,z+.031,.442,.166,.414,ivory)
 if(detail){
   F.pole(x,y+.152,z+.093,h-.483,.139,.118,ivory,8)
   for(let d of [-1,1])F.disk(x+d*.118,y+h-.203,z+.226,.099,ivory,7)
   F.disk(x,y+h-.286,z+.227,.073,chalk,7)
 }
}

function rail(F,x,y,w,z,t,detail){
 const {box,panel}=F,front=z+t
 box(x,y-.176,z+t*.5-.045,w+.137,.178,t+.161,chalk)
 band(F,x,y-.137,z+.02,w+.198,t+.067,ivory,detail)
 panel(x,y+.094,front,w,.041,iron)
 box(x,y+.919,front,w+.052,.054,.072,iron)
 const n=detail?Math.ceil(w/.167):Math.ceil(w/.249)
 for(let i=0;i<=n;i++){
   const p=x+w*(i/n-.5)
   panel(p,y,front+.011,.026,.909,iron)
   if(detail&&i%2===1&&i<n){
     F.disk(p,y+.458,front+.017,.045,iron,6)
     for(const side of [-1,1]){
       let a=side*w/n
       F.g.quad(F.P(p-a,y+.151,front),F.P(p-a+.023,y+.151,front),
         F.P(p+a+.023,y+.851,front),F.P(p+a,y+.851,front),19,iron)
     }
   }
 }
 for(const s of [-1,1]){
   const u=x+w*.5*s
   box(u,y+.915,z+t*.5,.042,.054,t,iron)
   box(u,y,front,.054,.921,.048,iron)
   if(detail){
     for(let j=1;j<=4;j++)box(u,y,z+t*j*.2,.018,.906,.021,iron)
     box(x+w*.356*s,y-.39,z+t*.392,.159,.266,t*.759,shade)
   }
 }
}

// Canted returns distinguish the two projecting bays from the balcony
// below and from the paired columns on the top storey.
function oriel(F,x,y,pitch,step,detail){
 const {box}=F
 const h=step*2.016,w=pitch*.735
 for(const side of [-1,1]){
   const a=x+side*w*.5,b=x+side*pitch*.486
   F.g.quad(F.P(a,y,.667),F.P(b,y,.018),F.P(b,y+h,.018),F.P(a,y+h,.667),-37,orange,.157,2.1)
   F.g.quad(F.P(a,y+h,.667),F.P(b,y+h,.018),F.P(a,y+h,-.023),F.P(x,y+h,-.023),19,zinc)
   if(detail){
    F.box(a,y,.664,.124,h,.128,ivory)
    for(let i=0;i<8;i++)F.box(a,y+step*.121*i,.68,.153,.022,.13,shade)
   }
 }
 box(x,y,.329,w,h,.673,ochre,-37)
 for(let i=0;i<3;i++)band(F,x,y+step*i,.609,w+.275,.261,ivory,detail)
 F.box(x,y-.26,.339,w+.426,.239,.817,shade,-37)
 if(detail){
   shell(F,x,y-.17,.826,.226,true)
   for(const s of [-1,1])F.box(x+s*w*.274,y-.441,.267,.213,.296,.447,ivory)
 }
}

function windowAt(F,x,y,pitch,step,floor,bay,door,detail){
 const z=bay?.702:.048,top=floor===2
 const b=door?.111:step*.173
 const head=step*(top?.816:floor===1?.777:.83)
 const w=pitch*(bay?.495:.564)
 const r=top||floor===0&&!door?w*.482:0
 sash(F,x,y+b,z,w,head-b,r,detail,ivory,chalk,bay?1:2,1,true)
 if(!detail)return
 if(top){
   const Y=y+head
   shell(F,x,Y+.137,z+.232,.129,true)
   const {g,P}=F
   for(const dir of [-1,1]){
     const a=x+dir*w*.692,B=x+dir*w*.309
     g.quad(P(a,Y+.216,z+.168),P(B,Y+.44,z+.201),P(B,Y+.544,z+.198),P(a,Y+.313,z+.174),19,ivory)
     F.disk(B,Y+.445,z+.223,.107,ivory,8)
   }
 }else if(floor===1){
   band(F,x,y+head+.409,z+.13,pitch-.22,.217,ivory,true)
   leaf(F,x,y+head+.232,z+.227,w+.456,true)
   if(!door)leaf(F,x,y+.329,z+.117,w+.46,true)
   for(let d of [-1,1])F.box(x+d*w*.64,y+head+.088,z+.179,.113,.296,.169,chalk)
 }
}

// On the chamfer the upper two lights are blind niches. Model both
// architraves and their infill explicitly rather than inserting a window.
function bevel(F,f,start,Y,step){
 const {l,h,grade,detail}=f,x=l*.5
 f.fill(0,l,start,h,ochre,-37)
 const ground=grade+.073
 sash(F,x,ground,.072,l*.689,Y-ground-.661,.336,detail,iron,shade,2,1,true)
 for(let level=0;level<4;level++){
   const y=Y+level*step
   band(F,x,y,.016,l+.085,.247,ivory,detail)
 }
 for(const s of [-1,1]){
   pilaster(F,x+s*l*.396,Y+step*2+.069,.218,step-.168,detail)
   for(let j=0;j<11;j++)F.box(x+s*l*.416,Y+step+j*step/11,.136,.346,step/11-.024,.239,ivory)
 }
 F.box(x,Y+step+.612,.132,l*.632,step-1.214,.085,ivory)
 F.panel(x,Y+step+.911,.184,l*.507,step-1.789,0xf6d8ae)
 casing(F,x,Y+2*step+.387,.12,l*.558,step*.601,.535,.126,umber)
 leaf(F,x,Y+step*2+.276,.178,l*.816,detail)
 leaf(F,x,h-.806,.119,l*.844,detail)
 band(F,x,h-.092,.016,l+.201,.365,ivory,detail)
}

export function portCorner(f,start){
 const {x,z,ux,uz,l,h,g,detail}=f
 const south=ux>.89&&uz>.37&&l>29
 const west=ux<-.48&&uz>.8&&l>21
 const corner=x<120.5&&uz>.9&&l<2.1
 if(!south&&!west&&!corner)return false
 const F=frame(g,x,z,Math.atan2(uz,ux)),w=l
 // Both wings need the same storey datum on the sloping riverside.
 const Y=4.467,step=(h-Y-1.387)/3
 if(corner){bevel(F,f,start,Y,step);return true}
 const n=south?14:11,pitch=w/n
 f.s={...f.s,wall:ochre,sash:ivory,stone:orange,blank:-37}
 if(!detail)f.fill(0,w,start,Y,orange,-37)
 shops(f,start,Y)
 f.fill(0,w,Y,Y+step,ochre,-37)
 f.fill(0,w,Y+step,Y+step*2,orange,-37)
 f.fill(0,w,Y+2*step,h,ochre,-37)
 // Shallow ashlar channels continue under the first cornice. Keep the
 // apron clear of the active display windows and their sloping canopies.
 if(detail){
   for(const side of [-1,1]){
     const u=side<0?.173:w-.173
     for(let q=1;q<=9;q++){
       const y=Y+q*step*.097
       F.box(u,y,.06,.298,step*.092,.225,0xf5c49a)
       F.panel(u,y+.019,.179,.274,.021,shade)
     }
   }
   for(let q=0;q<4;q++){
     const y=Y-.617+q*.134
     F.panel(w*.5,y,.023,w,.017,umber)
   }
   band(F,w*.5,Y-.186,.027,w,.193,ivory,true)
   band(F,w*.5,Y+.47,.036,w,.103,chalk,true)
   for(let j=1;j<n;j++){
     const x=pitch*j
     for(let row=0;row<8;row++){
       const y=Y+step+row*step*.123
       F.panel(x,y,.031,pitch*.344,.015,umber)
     }
     if(j%2===1){
       F.box(x,Y-.398,.151,.243,.315,.274,chalk)
       shell(F,x,Y-.264,.302,.126,true)
     }
   }
 }
 const left=south?2:1,right=south?n-2:n-3
 const balcony=south?5:n-6
 for(let level=0;level<=3;level++){
    const y=Y+level*step
    band(F,w*.5,y,.015,w+.149,level===3?.289:.219,ivory,detail)
    if(detail&&level===1)band(F,w*.5,y+.404,.033,w,.106,chalk,detail)
 }
 for(let j=0;j<n;j++){
   const u=(j+.5)*pitch
   const canted=j===left||j===right
   if(canted){
     oriel(F,u,Y,pitch,step,detail)
     for(const s of [-1,1])pilaster(F,u+s*pitch*.419,Y+step*2+.069,.286,step-.129,detail)
     if(detail)leaf(F,u,Y+step*2+.241,.435,pitch*.773,true)
   }
   for(let floor=0;floor<3;floor++){
     const y=Y+floor*step,door=floor<2&&(j===balcony||j===balcony+3)
     windowAt(F,u,y,pitch,step,floor,canted&&floor!==2,door,detail)
   }
   if(detail&&!canted){
     for(const side of [-1,1]){
       const x=u+side*pitch*.349
       F.box(x,Y+step*2.664,.166,.152,.27,.135,chalk)
       F.box(x,Y+step*2.672,.151,.234,.067,.21,ivory)
     }
   }
   if(j===balcony||j===balcony+3){
     rail(F,u,Y+.11,pitch*1.191,.046,.928,detail)
     rail(F,u,Y+step+.11,pitch*1.144,.046,.841,detail)
   }
   if(j%2===1){
     const y=h-1.316
     sash(F,u,y+.063,.066,pitch*.529,.803,0,detail,ivory,ivory,2,0)
   }else leaf(F,u,h-.921,.138,pitch*.815,detail)
 }
 band(F,w*.5,h-.359,.011,w+.119,.211,ivory,detail)
 band(F,w*.5,h-.151,.064,w+.339,.414,ivory,detail)
 F.box(w*.5,h-.103,.126,w+.314,.123,.662,zinc)
 if(detail){
   for(const u of [.067,w-.067])F.pole(u,f.ground(u)+.165,.344,h-f.ground(u)-.174,.044,.052,zinc,6)
 }
 return true
}
