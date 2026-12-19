import {frame,along,lay} from './masonry.js'
import {face} from './shell.js'
import {aperture,glass} from './villaWindows.js'
import {lettering} from './villaText.js'
import {sprays} from './wood.js'
import {hash,rng} from './util.js'
import {cafeFrame,cafeDeck,deckPots} from './villaParcels.js'
import {markPart} from './fittings.js'
import {armchairs,looseChair} from './cafeFurniture.js'

export const steel=0x9ea5a8,white=0xf5f2e8,charcoal=0x303436,ochre=0xc89968,iron=0x424650

export function pavers(g,d,F,x,z,X,Z,width,level=.045,tile=-34,m=0xd9dad9,size=2.57){
 let [u,,v]=F.P(x,0,z),[a,,b]=F.P(X,0,Z)
 lay(g,d,u,v,a,b,width,level,tile,m,size,1.721)
}
// A thin timber terrace over the paving. Sample the ground under the legs
// and fascia as well as the boards so vehicles can mount the low edge.
export function timberFloor(g,d,F,x,z,width,depth,lift,color){
 const top=(u,v)=>{
   const [a,,b]=F.P(u,0,v)
   return d.drawY(a,b)-g.base+lift
 }
 const l=x-width/2,r=x+width/2,t=z-depth/2,b=z+depth/2
 pavers(g,d,F,l,z,r,z,depth,lift,-33,color,3.54)
 for(const [u,v,U,V] of [[l,t,r,t],[r,t,r,b],[r,b,l,b],[l,b,l,t]]){
   const n=Math.ceil(Math.hypot(U-u,V-v)/1.721)
   const edge=i=>{
     const x=u+(U-u)*i/n,z=v+(V-v)*i/n,y=top(x,z)
     return [F.P(x,y,z),F.P(x,y-.162,z)]
   }
   let [a,h]=edge(0)
   for(let j=1;j<=n;j++){
     const [c,k]=edge(j)
     g.quad(a,c,k,h,19,0x635046)
     a=c;h=k
   }
 }
 return top
}
export function parking(g,d,F,l,z,n,width=2.586,depth=5.1){
 pavers(g,d,F,l,z+depth*.5,l+n*width,z+depth*.5,depth,.073,53,0x93989b,3.8)
 for(let i=0;i<=n;i++)pavers(g,d,F,l+i*width,z+.09,l+i*width,z+depth-.085,.087,.113,19,white)
 pavers(g,d,F,l,z+.082,l+n*width,z+.082,.086,.117,19,white)
}
export function conditioner(F,x,y,z,size=1){
 const {box,panel,pole}=F
 box(x,y,z,1.694*size,.795*size,.878*size,0xc0c1be,53)
 box(x,y+.762*size,z,1.756*size,.091*size,.919*size,steel)
 for(let i of [-1,1]){
  let s=x+i*.396*size
  pole(s,y+.838*size,z,.082*size,.299*size,.295*size,charcoal,11)
  pole(s,y+.917*size,z,.021*size,.112*size,.112*size,steel,9)
  for(let j=0;j<3;j++)box(s,y+.921*size,z,.604*size,.018*size,.022*size,iron,19,j*Math.PI/3)
 }
 for(let i=0;i<5;i++)panel(x,y+(.157+.08*i)*size,z+.451*size,1.42*size,.037*size,iron)
}

// Transparent display openings are framed on all four sides. The display
// case behind selected lights is a small room with a lit soffit and goods
// at multiple depths. Opaque glazing elsewhere reflects the scene probe.
function casework(g,F,x,y,w,h,kind){
 let {P,panel,box,pole}=F
 let depth=1.293,brown=0x6a4833,shade=kind===1?0x493122:0x343432
 let l=x-w*.5,r=x+w*.5
 box(x,y,-depth,w,h,.066,shade)
 for(let s of [l,r])box(s,y,-depth*.5,.054,h,depth,brown)
 box(x,y,-depth*.5,w,.116,depth,brown)
 g.quad(P(l,y+h,-.11),P(l,y+h,-depth),P(r,y+h,-depth),P(r,y+h,-.11),19,0xe7d5b5)
 box(x,y+h-.149,-.657,w*.87,.055,.098,0xf4cb83,-20)
 if(kind===2){
  // Timber counter and pendant lamps in the restaurant's street bay.
  box(x,y+.287,-.708,w-.08,.568,.815,0x644938,-33)
  box(x,y+.848,-.631,w-.054,.072,.894,0xc3a372)
  for(let i of [-1,1]){
   let a=x+i*w*.236
   pole(a,y+.925,-.487,.046,.128,.148,0xdac6a1,11)
   pole(a,y+1.535,-.676,h-1.534,.012,.014,charcoal,5)
   pole(a,y+1.457,-.676,.282,.127,.097,0xec974a,9,-20)
   pole(a,y+1.417,-.676,.057,.128,.129,iron,8)
   pole(a,y+1.731,-.676,.057,.115,.115,iron,8)
  }
  return
 }
 const R=rng(hash(x*100,w*100)),n=kind===1?3:4
 for(let i=0;i<n;i++){
  let b=y+.38+i*.358
  box(x,b,-.668,w*.954,.064,.723,brown)
  panel(x,b+.016,-.292,w*.939,.026,0xffd88f,-20)
  let cols=Math.max(2,Math.floor(w/(kind===1?.37:.217)))
  for(let j=0;j<cols;j++){
   let c=l+w*(j+.5)/cols
   if(kind===1){
    let m=R()>.45?0xba7844:0xd9a364
    box(c,b+.072,-.633,.239,.116,.339,m)
    box(c,b+.193,-.633,.185,.049,.309,0xe2af74)
   }else{
    let m=[0x963c2b,0x57764e,0xb39c55,0xd5ccbb,0x4c6079][Math.floor(R()*5)]
    box(c,b+.063,-.57,.14,.133+R()*.133,.19,m)
   }
  }
 }
}
export function shopGlass(g,F,x,y,w,h,count,door=-1,display=-1,kind=1,detail=true,seed=0){
 let {P,box,panel,pole}=F
 let slot=w/count
 if(!detail){panel(x,y,.069,w,h,0x384551,-21);return}
 // A complete shadowed reveal, including transom and sils.
 aperture(g,F,x,y,w,h,.134,charcoal,.089,0x616268)
 let top=h-.735
 for(let i=0;i<count;i++){
  let a=x+(i-count*.5)*slot,c=a+.5*slot
  let tint=0x475861,t=seed+i
  if(i)box(a,y,-.089,.091,h,.108,charcoal)
  glass(g,F,c,y+top,-.157,slot-.003,h-top-.077,0x5a6c76,t,-22,2)
  if(i===display)casework(g,F,c,y+.126,slot-.082,top-.134,kind)
  else glass(g,F,c,y+.074,-.159,slot-.009,top-.076,tint,t,-21,2)
  if(i===door){
   box(c,y,-.082,.071,top,.122,charcoal)
   box(c,y+top-.146,-.04,slot,.137,.171,0x414748)
   for(let j of [-1,1]){
    let side=c+j*.112
    pole(side,y+.668,.003,.746,.018,.018,steel,5)
    for(let b of [.691,1.384])box(side,y+b,-.047,.031,.028,.137,steel)
   }
   for(let h of [1.029,1.144])panel(c,y+h,-.021,slot-.062,.033,white)
  }else if(i!==display){
   panel(c,y+.15,-.141,slot-.059,.285,0x647074,-22)
   panel(c,y+.461,-.139,slot-.064,.045,0x9aabad,-22)
  }
 }
 box(x,y+top-.054,-.096,w-.049,.084,.093,charcoal)
 box(x,y-.04,-.026,w+.02,.068,.282,0x585a59)
}

export function planter(g,d,F,f,x,z,w=1.195,h=.867,deck){
 const [a,,b]=F.P(x,0,z),y=deck??(d.drawY(a,b)-g.base),first=g.count
 F.box(x,y-.107,z,w,.498,.594,charcoal)
 F.box(x,y+.379,z,w+.036,.055,.618,0x596062)
 markPart(g,first,F,x,z,"planter",null,g.base+y)
 if(f){
  const leaves=f.count
  for(const j of [-1,0,1]){
   const [u,,v]=F.P(x+j*w*.32,0,z)
   sprays(f,u,y+g.base+.277,v,w*.62,h+(j===0?.12:0),j?4:5)
  }
  markPart(f,leaves,F,x,z,"planter",null,g.base+y)
 }
}
export function table(F,x,y,z,theta=0,parasol=false){
 const {pole,g}=F,first=g.count
 pole(x,y,z,.067,.216,.204,iron,10)
 pole(x,y+.066,z,.647,.044,.044,charcoal,6)
 pole(x,y+.71,z,.058,.374,.374,ochre,13)
 const [u,,v]=F.P(x,0,z),cup=x+(parasol?.188:0)
 g.circle(u,v,y+.768,.374,19,ochre,1,13)
 g.circle(u,v,y+.067,.204,19,iron,1,10)
 const [a,,b]=F.P(cup,0,z)
 pole(cup,y+.768,z,.103,.038,.057,0xdfd5c6,8)
 g.circle(a,b,y+.867,.056,19,0x674331,1,8)
 markPart(g,first,F,x,z,"table",null,g.base+y)
 armchairs(F.compose(x,z),theta,.674,C=>looseChair(C,y,true,ochre,charcoal))
}
function canvasCanopy(g,F,x,y,w,depth,bands=1,color=0x4b5148){
 let {P,box,tube,panel}=F
 let X=x-w*.5
 for(let i=0;i<bands;i++){
  let a=X+i*w/bands,c=X+(i+1)*w/bands,m=i%2?0xefe9d2:color
  g.quad(P(a,y,0),P(c,y,0),P(c,y-.341,depth),P(a,y-.341,depth),19,m)
  panel((a+c)*.5,y-.474,depth,c-a,.137,m)
 }
 for(let s of [X+.091,X+w-.091])tube([s,y-.692,0],[s,y-.351,depth-.044],.026,steel,4)
}

function coffee(g,d,F,detail,f){
 const W=F.compose(.541,4.441),h=3.846
 const {box,panel,P}=W
 // The survey places the two businesses in one slightly tapered outline.
 let split=1.494,green=0x007951,cream=0xf2e5cb,wood=0xb99465
 let outside=[P(-9.932,-.71),P(9.932,-.71),P(9.932,h),P(-9.932,h)]
 let windows=[]
 for(let [x,y,w,H,count,door,display,kind] of [[-4.207,.118,10.216,2.669,6,2,4,0],[5.522,.118,7.128,2.651,4,2,0,1]]){
  windows.push([P(x-w/2,y),P(x+w/2,y),P(x+w/2,y+H),P(x-w/2,y+H)])
  shopGlass(g,W,x,y,w,H,count,door,display,kind,detail)
 }
 face(g,[outside,...windows],-34,0xd5c8b7,2.57)
 box(-4.301,2.786,.083,11.261,.942,.199,green)
 box(5.641,2.786,.084,8.528,.942,.2,charcoal)
 if(!detail)return
 lettering(g,W,'ŻABKA',-4.55,2.946,.198,.532,white,.069,white,-20,3.614)
 lettering(g,W,'CAFÉ NIEMCZYK',5.627,3.007,.196,.396,cream,.063,ochre,-20,5.87)
 box(-4.313,2.71,.411,11.294,.099,.879,0x1e4f42)
 for(let x of [-8.67,-4.62,-.52])box(x,2.674,.534,.941,.044,.116,0xdddcc1,-20)
 canvasCanopy(g,W,5.67,2.838,7.945,1.142,19,0x56493a)
 for(let x of [1.361,9.589]){
  box(x,-.25,.049,.557,3.042,.157,0xf6e6cb,-33)
  for(let z of [1.454,2.26])box(x,z,.158,.147,.206,.172,0xffd7a2,-20)
 }
 box(5.47,-.15,.079,7.812,.314,.526,0x8e8379,53)
 // The café terrace faces the pedestrian square beyond the short end.
 const T=cafeDeck(F)
 const top=timberFloor(g,d,T,0,1.528,8.86,3.325,.096,0xd2c4b8)
 for(let j of [-1,0,1]){
  let x=j*3.747
  const y=top(x,2.912)-.018
  T.box(x,y,2.912,.101,3.054-y,.101,iron)
  T.box(x,3.046,1.49,.084,.093,3.064,iron)
 }
 T.box(0,3.039,2.96,7.661,.092,.121,iron)
 for(let i=0;i<13;i++){
  let x=(i-6)*.576
  T.box(x,3.081,1.431,.079,.098,3.084,wood)
 }
 for(let j of [-1,0,1])table(T,j*2.45,top(j*2.45,1.439),1.439)
 for(const [x,z] of deckPots)planter(g,d,T,f,x,z,1.195,.867,top(x,z))
 planter(g,d,W,f,1.349,.682,.903)
 // Painted forecourt bays occupy the strip between the building and
 // Bydgoska. Separate paving follows the terrain under the public steps.
 pavers(g,d,F,-10.135,7.995,10.446,7.995,6.994,.054)
 pavers(g,d,F,-12.558,-6.892,-12.558,10.81,4.762,.056)
 pavers(g,d,F,12.148,-4.089,12.148,7.171,4.46,.06)
 parking(g,d,F,-.643,6.713,4,2.465,4.646)
}
export function cafe(g,d,b,detail,f){
 const F=cafeFrame(g),p=b[3],h=3.846,ring=[]
 for(let i=0;i<p.length;i+=2)ring.push([p[i],h,p[i+1]])
 face(g,[ring],53,0xd7d4d0,4)
 for(let i=0;i<ring.length;i++){
  let [x,,z]=ring[i],[X,,Z]=ring[(i+1)%ring.length]
  let R=along(g,x,z,X,Z),width=Math.hypot(X-x,Z-z)
  R.box(0,h-.073,0,width+.087,.124,.147,iron)
  if(i===3)continue
  if(i===0){
   const T=R.compose(0,0,0)
   let r=width*.5
   T.panel(0,-.63,0,width,.799,0x959392)
   T.panel(0,3.036,0,width,h-3.036,0xf3efe5,-37)
   for(let j of [-1,1])T.panel(j*(r-.52),.158,0,1.042,2.884,0xf0dec9,-33)
   shopGlass(g,T,0,.158,width-2.084,2.883,5,2,-1,1,detail)
   if(detail)lettering(g,T,'CAFÉ NIEMCZYK',0,3.284,.021,.291,charcoal,.046,steel)
  }else{
   R.panel(0,-.6,0,width,h+.6,0xe3ded3,-37,width/2.5,h/2.5)
   R.panel(0,-.631,.044,width,1.29,0x817e75)
   if(i===2){
    R.box(0,2.761,.086,width,.966,.208,0x007951)
    if(detail)lettering(g,R,'ŻABKA',0,2.934,.21,.507,white,.065,steel,-20,3.48)
   }else if(detail){
    for(let j of [-1,1]){
     R.box(j*6,.296,.057,1.456,2.44,.119,charcoal)
     R.panel(j*6,.332,.125,1.374,2.321,steel)
     R.box(j*6+.53,1.311,.182,.144,.034,.033,iron)
    }
   }
  }
 }
 coffee(g,d,F,detail,f)
 if(detail){
  conditioner(F,-3.84,3.854,-.557,.816)
  conditioner(F,4.174,3.854,-1.712,.619)
  for(let x of [2.148,2.859,3.584])F.pole(x,3.834,1.412,.338,.138,.152,steel,6)
 }
}
