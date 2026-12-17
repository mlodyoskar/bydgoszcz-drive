import {lettering} from './villaText.js'
import {aperture,glass} from './villaWindows.js'
import {shopGlass} from './villaShop.js'
import {plaque} from './gorzHomeNumber.js'
import {hash,clamp} from './util.js'
import {spans} from './villaEnvelope.js'
const silver=0xd6d7d0,iron=0x30363a,green=0x03563f,apple=0x84d340,white=0xf6f5eb
const types={5812:1,6344:2,61995:3,62732:4,15153:5,6189:6}
export function identifyShop(c){
 const k=c.shop=types[c.b.index]
 if(!k)return
 c.shades=false
 if(k===1){
  c.plaster=0xf1d497;c.baseColor=0x644337;c.metal=0x463c36
  c.sash=0xf4eee2;c.sill=0xbeb9ad;c.contemporary=false
 }
 if(k===2)c.plaster=0xe6e1d3
 if(k===3)c.plaster=0xe1dbc8
 if(k===4)c.plaster=0xf0e3c4
}
function grade(ctx,F,x,z){
 let [u,,v]=F.P(x,0,z)
 return ctx.d.drawY(u,v)-ctx.g.base
}
export function shopBays(c,w){
 const k=c.shop
 if(!k||!w.local)return
 const front=k===1?Math.cos(w.F.a+.451)>.996&&w.width>3.1:w.entry
 if(!front){
  if(k===1&&w.street)return []
  return
 }
 const {F,width}=w,items=[]
 const y=w.shopH=clamp(grade(c,F,0,.343)+.141,.089,.816)
 function add(x,t,b,h,what,door=-1,goods=-1,n=1,slot=b+.842){
  if(!spans(w.local,t-.024,t+h+.022).some(([a,d])=>a<x-b*.5-.125&&d>x+b*.5+.125))return
  items.push({x,y:t,w:b,h,what,slot,rank:t>=3?1:0,seed:hash(c.b.index,items.length+68)>>>0,terrace:0,free:w.eave-t-h,door,goods,n})
 }
 if(k===1){
  // Kossaka 62 has three distinct street planes. Its central bay
  // projects across the two flank entrances by half a metre.
  const part=w.facePart=width>=4?1:width<3.69?2:0
  if(part===0)add(.467,y,1.34,2.526,'leaf')
  if(part===1)add(0,y+.582,2.546,2.026,'view',-1,1,2)
  if(part===2)add(-.506,y,1.472,2.569,'leaf')
  add(part===0?.572:part===2?-.488:0,4.728,part===1?1.393:1.074,1.723,'light')
 }else if(k===2){
  add(-6.791,y,1.569,2.757,'leaf')
  add(-3.233,y+.326,4.161,2.502,'view',-1,1,3)
  add(.34,y,2.056,2.819,'view',0,-1)
  add(4.708,y+.247,5.417,2.582,'view',-1,1,3)
 }else if(k===3){
  add(-5.347,y,1.703,2.715,'door',-1,-1,1,3.319)
  add(-1.669,y+.276,4.153,2.39,'view',-1,1,3)
  add(1.947,y,2.262,2.689,'view',0)
  add(5.278,y+.246,3.58,2.433,'view',-1,1,2)
  for(let j=0;j<2;j++)for(let t of [-5.536,-1.921,1.706,5.433]){
   let x=t< -4
   add(t,4.166+j*3.176-(x?.713:0),x?1.746:1.838,x?2.16:1.527,'light',-1,-1,1,3.271)
   if(x&&items.at(-1)?.x===t)items.at(-1).terrace=2
  }
 }else if(k===4){
  add(-2.086,y+.448,3.444,2.283,'view',-1,1,2)
  add(.647,y,1.461,2.727,'leaf')
  add(2.861,y+.413,1.958,2.324,'view',-1,0,1)
  for(let x of [-1.273,1.273])add(x,5.133,1.235,1.488,'light')
 }else if(k===5){
  add(-1.333,y+.251,3.271,2.172,'view',-1,0,2)
  add(1.68,y,1.746,2.437,'leaf')
  for(let x of [-1.628,1.628])add(x,3.887,1.464,1.374,'light')
  add(0,6.598,1.131,1.369,'light')
 }else{
  add(-1.741,y,3.36,2.628,'shutter')
  add(1.824,y,3.101,2.628,'shutter')
  for(let x of [-2.382,0,2.382])add(x,4.447,1.472,1.598,'light')
 }
 return items.sort((a,b)=>a.x-b.x)
}
export function shopPane(c,w,q){
 const {g}=c,{F}=w,{x,y,w:W,h,n,goods,door,seed,what}=q
 const {P,box,panel,tube,pole}=F
 if(what==='view'){
  shopGlass(g,F,x,y,W,h,n,door,goods,c.shop===4?1:0,true,seed)
  const l=x-W*.5,r=x+W*.5
  return [P(l,y),P(r,y),P(r,y+h),P(l,y+h)]
 }
 let rect=aperture(g,F,x,y,W,h,.188,silver,.074,0xb7b4a9)
 glass(g,F,x,y+.071,-.214,W-.147,h-.141,0x40545a,seed,-21,2)
 box(x,y+.027,-.139,W-.104,.258,.115,0xdbdcd7)
 for(let v of [.43,.491,1.841])panel(x,y+v,-.166,W-.152,.035,c.shop<4?apple:silver)
 box(x,y+h-.293,-.129,W-.133,.068,.123,iron)
 box(x,y+h-.227,-.158,W-.155,.113,.108,0x7d8582)
 let u=x+W*.307
 pole(u,y+.617,-.026,.807,.024,.024,silver,5)
 for(let v of [.683,1.339])box(u,y+v,-.089,.039,.037,.179,silver)
 box(x,y-.092,.085,W+.22,.094,.582,0xb7b5ad,53)
 box(x,y-.238,.43,W+.246,.139,.321,0x8c8a83,53)
 return rect
}
// Original narrow lowercase glyphs for the local storefront. Outlined
// counters are cut out, green backing included in the marquee depth.
function word(F,x,y,z,s){
 let {g}=F,{P,tube,box,disk,poly}=F
 let widths=[.78,.913,.913,.862,.913],a=x-2.37*s
 const point=(u,v)=>[a+u*s,y+v*s,z+.013]
 const stroke=(u,v,U,V)=>tube(point(u,v),point(U,V),.123*s,apple,6)
 const strip=(u,v,U,V)=>{
  let w=Math.max(.204,Math.abs(U-u)),h=Math.max(.205,Math.abs(V-v))
  box(a+.5*s*(u+U),y+.5*s*(v+V-h),z+.023,s*w,s*h,.064,apple,-19)
 }
 for(let [i,b] of widths.entries()){
  if(!i){
   strip(.014,.121,.786,.121);strip(.014,.883,.786,.883)
   stroke(.121,.173,.677,.82)
   disk(a+.42*s,y+1.267*s,z+.048,.142*s,apple,13,-19)
  }else if(i===3){
   strip(.123,0,.123,1.434)
   stroke(.182,.386,.682,.937);stroke(.274,.551,.731,.087)
  }else{
   let center=.458,X=a+s*center,Y=y+.497*s
   disk(X,Y,z+.052,.48*s,apple,18,-19,0,Math.PI*2,.498*s)
   disk(X,Y,z+.057,.232*s,green,14,19,0,Math.PI*2,.254*s)
   if(i===2)strip(.112,.48,.112,1.433)
   else strip(.806,.014,.806,.97)
  }
  a+=s*(b+.127)
 }
 const pts=[]
 for(let i=0;i<8;i++){
  let t=i/7,X=x+s*(-1.32+2.67*t),Y=y-s*(.11+1.22*t*(1-t))
  pts.push([X,Y,z+.054])
 }
 for(let i=1;i<pts.length;i++)tube(pts[i-1],pts[i],.069*s,apple,5)
}
function cool(F,x,y,z,s=1){
 const {box,panel,disk}=F,c=x-.111*s,H=y+.359*s
 box(x,y,z,.998*s,.732*s,.436*s,0xdddcd4,53)
 disk(c,H,z+.228*s,.302*s,iron,14)
 disk(c,H,z+.236*s,.046*s,silver,7)
 for(let j=-5;j<=5;j++){
  const h=.053*j,t=Math.sqrt(.291*.291-h*h)
  panel(c,H+s*h,z+.24*s,t*2*s,.014*s,silver)
 }
 for(let u of [-.307,.307])box(x+u*s,y-.083*s,z-.062*s,.068*s,.079*s,.52*s,iron)
}
function crates(F,x,y,z,fruit=true){
 const {box,panel,pole}=F
 const bins=[0x4c7156,0x565645,0x8e6e45],produce=[0x9faf43,0xcf633b,0xd8ad48,0xb13c28]
 for(let j=0;j<2;j++){
  let t=y+.063+j*.291,m=bins[j]
  box(x,t,z,1.374,.237,.596,m)
  for(let s of [-1,1]){
   let a=x+s*.342
   panel(a,t+.124,z+.301,.249,.059,0x2d3431)
   if(fruit)for(let k=0;k<5;k++){
    let u=a+(k%3-1)*.172,v=z+Math.floor(k/3)*.199-.197
    pole(u,t+.204,v,.146,.069,.049,produce[(j+(s+1)+k%2)%4],6)
   }
  }
  box(x,t+.227,z,1.394,.048,.612,m)
 }
 for(let s of [-1,1])box(x+s*.551,y-.018,z,.084,.144,.579,0x675341)
}
function kossaka(c,w){
 let {g}=c,{F,facePart,shopH:h}=w,{box,panel,disk,tube}=F
 if(facePart===undefined){
  if(w.width>3.1&&w.width<3.4&&w.street){
   cool(F,-.737,2.94,.322,1.275);cool(F,.628,2.938,.236,.834)
   tube([-1.401,3.83,.121],[-1.401,5.69,.121],.029,iron)
  }
  return
 }
 const t=3.513
 if(facePart===0){
  box(.447,h+2.562,.191,1.63,.085,.517,0x676863)
  box(.447,h+2.64,.173,1.61,.045,.477,0xbabbb9)
  plaque(c,F,.466,h+2.826,.048)
  box(.507,5.143,-.052,1.018,1.224,.022,0x65696a)
  for(let v=5.184;v<6.321;v+=.08)panel(.506,v,-.033,1.017,.014,0x46484a)
  return
 }
 if(facePart===1){
  box(0,t,.161,4.178,.933,.331,green)
  lettering(g,F,'CAFE',-.819,t+.346,.33,.204,white,.023,0xdbe7cc,-19)
  box(-.069,t+.274,.344,.031,.351,.044,silver)
  lettering(g,F,'OTWARTE',.818,t+.346,.33,.132,white,.019,silver,-19)
  box(.513,4.328,.087,.089,.741,.181,iron)
  disk(.641,4.787,.284,.432,0x535550,16)
  disk(.668,4.812,.291,.382,0x646669,16)
  tube([.645,4.629,.222],[.933,4.703,.716],.021,iron)
  box(.923,4.698,.714,.113,.093,.132,silver)
  // Timber bench, parcel carrier and small glass recycling container.
  let y=grade(c,F,1.117,.521)
  for(let j=0;j<4;j++)box(1.146,y+.417,.29+j*.109,1.758,.06,.09,0x846548)
  for(let j=0;j<3;j++)box(1.146,y+.526+j*.116,.219,1.758,.086,.073,0x806248)
  for(let u of [.411,1.861]){
   box(u,y-.039,.247,.067,.963,.067,iron)
   box(u,y-.039,.644,.078,.469,.074,iron)
   box(u,y+.388,.453,.078,.063,.527,iron)
  }
  let blade=F.compose(-2.036,.375,-Math.PI*.5)
  blade.box(0,t+.21,0,.681,.617,.144,green)
  blade.disk(0,t+.531,.078,.199,apple,14,-19)
  blade.disk(0,t+.528,-.078,.199,apple,14,-19)
  return
 }
 box(-.155,t,.612,3.457,.917,.387,green)
 word(F,-.163,t+.277,.811,.42)
 let y=grade(c,F,-1.516,.871)
 box(-1.476,y,.876,.47,.936,.503,0x666762,53)
 box(-1.476,y+.874,.876,.514,.116,.542,0x5b5e56)
 panel(-1.476,y+.641,1.129,.328,.13,iron)
 box(-.465,h+2.597,.142,1.58,.087,.497,iron)
}
export function display(c,w){
 if(!c.shop||!w.local||!c.detail)return
 const {shop:k,g}=c
 if(k===1)return kossaka(c,w)
 if(!w.entry||!w.openings?.length)return
 let {width,F,shopH:y}=w,{tube,panel,box,pole}=F
 if(k===2||k===3){
  let x=k===2?0:1.55,W=k===2?width-.332:11.619
  let t=y+(k===2?2.928:2.722)
  box(x,t,.166,W,.913,.396,green)
  word(F,x-.164,t+.29,.373,.442)
  lettering(g,F,'CAFE',x-W*.334,t+.319,.379,.244,white,.037,silver,-19)
  for(let u of [-.348,.332])box(x+W*u,t-.084,.183,W*.23,.051,.157,white,-27)
  cool(F,x+W*.38,t+.123,.551,.747)
  if(k===2)crates(F,x-3.426,grade(c,F,x-3.426,.744),.744,false)
  if(!c.tagged)plaque(c,F,-width*.5+.421,y+1.823,.084)
 }else if(k===4){
  let h=y+2.877
  box(0,h,.112,width-.432,.788,.288,0x365735)
  lettering(g,F,'WARZYWA I OWOCE',0,h+.222,.274,.367,white,.045,0x9aaca0,-19)
  let n=17
  for(let i=0;i<n;i++){
   let l=-4.025+i*8.05/n,r=l+8.05/n,m=i%2?0x527943:0xf5ecd1
   F.poly([[l,h,.065],[r,h,.065],[r,h-.448,1.161],[l,h-.448,1.161]],m)
   panel((l+r)*.5,h-.596,1.16,r-l,.15,m)
  }
  for(let u of [-3.627,3.627])tube([u,h-.96,.032],[u,h-.414,1.112],.053,iron)
  for(let u of [-2.891,-1.368,2.726])crates(F,u,grade(c,F,u,.674),.674)
 }else if(k===5){
  box(.019,y+2.46,.133,width-.224,.695,.262,0x68282b)
  lettering(g,F,'PROMIL',0,y+2.607,.275,.382,white,.034,silver,-19)
 }else if(k===6){
  box(0,y+2.761,.111,width-.237,.718,.227,0x35444f)
  lettering(g,F,'AUTO NAPRAWA',0,y+2.916,.231,.397,white,.047,silver,-19)
  for(let x of [-1.743,1.823])for(let i=-1;i<=1;i++)box(x+i*.847,y+1.891,-.053,.779,.261,.027,0x303f46,-22)
  for(let t=0;t<4;t++)pole(3.532,y-.138+t*.241,.675,.23,.369,.366,0x292a2b,12)
 }
}
