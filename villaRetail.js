import {markPart} from './fittings.js'
import {along} from './masonry.js'
import {face} from './shell.js'
import {marketFrame,retailFrame,cartShelter,marketPots,retailPots,retailTables} from './villaParcels.js'
import {shopGlass,conditioner,parking,pavers,table,planter,iron,charcoal,steel,white} from './villaShop.js'
import {lettering} from './villaText.js'

const amber=0xe6a638,yellow=0xffce33,sand=0xd6ac7d,umber=0x6a4836,red=0xc52c26
function perimeter(g,b,h,fn,cap=true){
 let p=b[3],ring=[]
 for(let i=0;i<p.length;i+=2){
  let j=(i+2)%p.length,x=p[i],z=p[i+1],X=p[j],Z=p[j+1]
  fn(along(g,x,z,X,Z),Math.hypot(X-x,Z-z),i/2)
  ring.push([x,h,z])
 }
 if(cap)face(g,[ring],53,0xb5b7b3,5.86)
}
function insulated(g,F,w,h,m,k,detail=true){
 let {panel,box}=F
 panel(0,-1.23,0,w,h+1.23,m,k,w/3.334,(h+1.23)/3.334)
 panel(0,-1.24,.037,w,1.729,0x646363)
 if(!detail)return
 box(0,h-.111,0,w+.097,.146,.204,charcoal)
 let n=Math.max(Math.round(w/3.363),1)
 for(let i=1;i<n;i++)panel(-w*.5+i*w/n,.541,.026,.031,h-.516,0x5c5b5c)
 for(let j=1.827;j<h-.083;j+=1.633)panel(0,j,.033,w,.017,0x595b59)
 if(w>6.424){
  for(let j of [-1,1])box(j*(w*.5-.361),-.371,.089,.129,h+.348,.127,iron)
 }
}
function loading(F,x,y,w=3.393){
 let {box,panel}=F
 box(x,y,.031,w+.386,3.988,.201,charcoal)
 panel(x,y,.14,w,3.826,steel)
 for(let i=1;i<12;i++)panel(x,y+i*.319,.157,w,.023,0x52575a)
 for(let i of [-1,0,1])panel(x+i*w*.264,y+2.335,.163,w*.205,.274,0x55646d,-22)
 box(x,y+3.999,.392,w+.549,.157,1.085,iron)
}
function ribbon(g,F,width,height,detail,{count,door,display=-1,kind,x=0,y=.316,w=width-1.11,H=3.312,color=0xe1dfd7,k=-37}){
 let {P,panel,box}=F,l=-width*.5,r=-l
 const square=(a,b,c,h)=>[P(a,b,0),P(c,b,0),P(c,h,0),P(a,h,0)]
 let exterior=square(l,-1.279,r,height),hole=square(x-w*.5,y,x+w*.5,y+H)
 face(g,[exterior,hole],k,color,3.336)
 shopGlass(g,F,x,y,w,H,count,door,display,kind,detail,count+Math.floor(x*7))
 if(detail){
  box(0,height-.083,0,width+.082,.129,.222,charcoal)
  panel(0,-.726,.031,width,y+.742,0x707372,53,width/2.87,.587)
  box(x,y-.162,.061,w+.216,.169,.527,0xa3a099,53)
 }
}
function logo(g,F,name,x,y,z,width,height,ink,sign,detail){
 F.box(x,y,z,width,height,.139,sign)
 if(detail)lettering(g,F,name,x,y+height*.224,z+.093,height*.545,ink,.073,steel,ink===white?-20:19,width*.821)
}
function carts(g,F,y){
 const C=cartShelter(F)
 // Curved polycarbonate shelter supported on galvanized rails.
 for(let side of [-1,1]){
  for(const s of [-1,1]){
   const first=g.count
   C.box(side*1.632,y+.106,s*1.185,.082,.107,2.38,steel)
   C.box(side*1.632,y+.896,s*1.185,.049,.071,2.38,steel)
   markPart(g,first,C,side*1.632,s*1.185,"rack",null,g.base+y)
  }
  for(let j of [-1,0,1])C.pole(side*1.632,y,j*2.37,2.273,.041,.041,steel,6)
 }
 for(let j=0;j<8;j++){
  const p=(u,v)=>[u*3.43-1.715,y+2.235+.41*Math.sin(Math.PI*u),v]
  let a=j/8,b=(j+1)/8
  g.quad(C.P(...p(a,-2.476)),C.P(...p(b,-2.476)),C.P(...p(b,2.476)),C.P(...p(a,2.476)),-22,0x899892)
  for(let v of [-2.461,0,2.461])C.tube(p(a,v),p(b,v),.036,steel,4)
 }
 for(let i of [-1,0,1]){
  const s=i*.886,first=g.count
  for(let j=0;j<7;j++){
   let c=j*.37-1.55
   C.box(s,y+.437,c,.564,.298,.414,0x979e9f)
   C.box(s,y+.744,c,.585,.035,.426,steel)
   C.box(s,y+.831,c+.198,.554,.061,.071,j%2?red:amber)
   for(let q of [-1,1]){
    C.box(s+q*.206,y+.079,c+.11,.057,.379,.059,iron)
    C.tube([s+q*.181,y+.062,c+.11],[s+q*.245,y+.062,c+.11],.064,charcoal,5)
   }
  }
  markPart(g,first,C,s,-.431,"rack",null,g.base+y)
 }
}
function groceriesSign(g,F,x,y,z,scale,detail){
 F.disk(x,y,z,3.32*scale,0xe7dcb7,28,19,0,Math.PI*2,1.015*scale)
 F.disk(x,y,z+.016,3.271*scale,red,28,19,0,Math.PI*2,.978*scale)
 F.disk(x,y,z+.031,3.196*scale,yellow,28,19,0,Math.PI*2,.903*scale)
 if(detail)lettering(g,F,'BIEDRONKA',x,y-.299*scale,z+.051,.616*scale,0xb81f18,.068,0x9b2623,19,5.228*scale)
}
function supermarketRoof(g,F){
 const {P,box}=F,low=5.639,h=7.987
 for(let side of [-1,1]){
  let z=side*12.927
  g.quad(P(-26.917,low,z),P(17.314,low,z),P(17.314,h,0),P(-26.917,h,0),-32,0xcacdd1,12.911,1.889)
  box(-4.81,low-.127,z,44.247,.167,.162,iron)
 }
 box(-4.81,h-.043,0,44.348,.113,.196,charcoal)
 for(let x of [-26.352,17.093])g.tri(P(x,low-.123,-12.687),P(x,low-.123,12.687),P(x,h,0),53,0xbcbebc)
 F.box(22.313,4.535,-8.746,10.837,.214,8.231,0xa1a3a2,53)
 F.box(-4.641,5.538,-9.821,43.789,.087,5.676,0xdeddcd,53)
}
function supermarketSolar(g,F){
 const P=(u,v,h)=>F.P(u,7.987+.18165*v+h,v)
 for(let column=0;column<29;column++)for(let row=0;row<3;row++){
  let a=-26.237+1.474*column,b=a+1.423,z=-5.531+1.152*row,t=z+1.108
  g.quad(P(a,z,.106),P(b,z,.106),P(b,t,.106),P(a,t,.106),19,0xbcc1c6)
  g.quad(P(a+.027,z+.026,.126),P(b-.027,z+.026,.126),P(b-.027,t-.026,.126),P(a+.027,t-.026,.126),-22,0x27323d)
 }
}
export function supermarket(g,d,b,detail,f){
 const F=marketFrame(g)
 perimeter(g,b,5.64,(R,w,i)=>{
  let floor=.916
  if(i===9||i===6){
   let front=i===9,x=front?-9.061:1.689
   ribbon(g,R,w,5.637,detail,{x,y:floor,w:front?24.19:13.618,H:3.032,count:front?13:8,door:front?3:6,display:front?5:3,kind:0})
   R.box(0,3.988,.121,w+.085,1.561,.266,charcoal)
   R.box(0,4.036,.271,w+.09,.15,.126,red)
   groceriesSign(g,R,front?-14.652:3.795,5.052,.356,front?1.145:1.067,detail)
   if(detail){
    let u=front?-14.687:5.816
    R.box(u,3.738,.925,front?8.438:6.893,.218,2.153,iron)
    for(let n of [-1,1])R.box(u+n*1.363,3.683,1.297,1.247,.079,.102,white,-20)
    let L=front?11:6
    for(let j=0;j<L;j++){
     let c=front?4.288+j*1.469:-7.692+j*.627
     R.box(c,.861,.128,.077,3.103,.237,0xb7aa8c)
    }
   }
  }else{
   let h=i===0||i===11?4.721:5.64
   insulated(g,R,w,h,0xe1e0d9,-37,detail)
   if(detail&&i===11)loading(R,0,.547,3.894)
   if(i===0&&detail)loading(R,0,.558,3.014)
   if(i===1&&detail){
    for(let x of [-17,14])R.box(x,.674,.084,1.478,2.379,.189,iron)
   }
  }
 },false)
 supermarketRoof(g,F)
 if(!detail)return
 supermarketSolar(g,F)
 for(let x of [18.611,22.047,25.376])conditioner(F,x,4.733,-8.759)
 pavers(g,d,F,-26.189,18.752,16.788,18.752,12.511,.052)
 pavers(g,d,F,-38.487,-12.987,-38.487,25.798,24.116,.053)
 pavers(g,d,F,22.158,-4.917,22.158,18.689,10.713,.052)
 parking(g,d,F,-25.241,19.575,14,2.543,5.233)
 parking(g,d,F,-49.223,-3.589,6,2.558,5.221)
 parking(g,d,F,-49.223,2.147,6,2.558,5.151)
 let [a,,c]=F.P(-30.562,0,-7.76),deck=d.drawY(a,c)-g.base+.089
 carts(g,F,deck)
 for(let [x,z] of marketPots)planter(g,d,F,f,x,z,1.926,.908)
 let L=F.compose(-38.711,23.914),[u,,v]=L.P(0,0,0),Y=d.drawY(u,v)-g.base
 L.box(0,Y-.074,0,.594,6.607,.394,iron)
 groceriesSign(g,L,0,Y+6.394,.238,.736,true)
 groceriesSign(g,L.compose(0,0,Math.PI),0,Y+6.394,.238,.736,true)
}

const theme=[
 {name:'NETTO',logo:yellow,trim:0x222d31,face:0x868889},
 {name:'PIEKUŚ',logo:white,trim:0x54382a,face:0xbcb4a8},
 {name:'SUSHI GARDEN',logo:white,trim:0x262525,face:0x858786}
]
function boutiques(g,F,w,j,i,h,detail){
 let skin=theme[j],entrance=i===3
 let y=j===1?.423:.318
 let count=Math.max(3,Math.floor(w/1.741)),sign=entrance||j===0&&i===2||j===2&&i===0
 let door=entrance?(j===0?count-2:1):Math.floor(count*.56)
 ribbon(g,F,w,h,detail,{y,H:3.425,w:w-1.071,count,door,display:sign?door===1?3:1:-1,kind:j===1?1:j===2?2:0,color:0xefeeeb,k:-37})
 let {box,panel}=F
 box(0,y+3.421,.163,w+.057,h-y-3.525,.371,skin.trim)
 if(detail){
  for(let k=1,n=Math.max(2,Math.floor(w/1.491));k<n;k++)panel(-w*.5+k*w/n,y+3.442,.353,.021,h-y-3.62,0x6e6f70)
  let depth=entrance?1.78:.752
  box(0,y+3.389,depth*.5,w+.077,.163,depth+.029,iron)
  box(0,y+3.374,depth,w+.116,.164,.113,skin.trim)
  for(let q of [-1,1]){
    let a=q*(w*.5-.174)
    box(a,y-.326,.148,.364,3.714,.478,j===1?sand:iron,j===1?-33:19)
    if(entrance)box(a,y-.431,depth-.146,.136,3.85,.154,iron)
  }
  for(let k=0;k<Math.floor(w/3.061);k++)box(-w*.5+(k+.5)*3.061,y+3.337,depth-.213,.891,.049,.092,0xece7cc,-20)
  if(j===1||j===2){
   let n=j===1?13:6
   for(let k=0;k<n;k++)box(w*.5-.533-k*.127,y,.013,.075,3.402,.192,0xa87a55)
  }
 }
 if(sign){
  let span=j===0?5.854:j===1?5.259:7.453
  let c=i===3&&j===1?-5.963:0
  if(j===0)logo(g,F,skin.name,c,h-1.982,.421,span,1.574,0x282e2e,skin.logo,detail)
  else if(detail)lettering(g,F,skin.name,c,h-1.576,.39,j===1?.94:.769,skin.logo,.099,steel,-20,span)
 }
}
export function retail(g,d,b,detail,f){
 let j=b.index-68052,H=[6.334,6.105,6.218][j],F=retailFrame(g)
 let front=[[2,3,5],[3],[0,3,5]][j]
 perimeter(g,b,H,(R,w,i)=>{
  if(front.includes(i))boutiques(g,R,w,j,i,H,detail)
  else{
   insulated(g,R,w,H,theme[j].face,53,detail)
   if(detail&&i===1){
    loading(R,w*.171,.468)
    for(let x of [-w*.336,-w*.22]){
     R.box(x,.389,.072,1.216,2.369,.178,iron)
     R.box(x,2.716,.217,1.418,.093,.477,steel)
    }
   }
  }
 })
 if(!detail)return
 let center=[-25.3,0,24.31][j]
 for(let k=0;k<[2,4,5][j];k++){
  conditioner(F,center-5.931+k%3*3.817,H-.015,-3.882+Math.floor(k/3)*3.248,1.146)
 }
 if(j===2){
  for(let k=0;k<4;k++)F.box(23.357-k*2.397,H,.286,2.218,.831,.936,steel)
  F.box(16.151,H,-2.279,.945,.812,6.101,steel)
 }
 if(j!==1)return
 pavers(g,d,F,-39.171,16.008,34.93,16.008,8.268,.038)
 pavers(g,d,F,-39.171,31.887,34.628,31.887,15.148,.047)
 pavers(g,d,F,-27.167,43.093,13.46,43.093,6.981,.043)
 parking(g,d,F,-39.132,14.566,11,2.58,5.103)
 parking(g,d,F,-.919,14.518,10,2.565,5.061)
 parking(g,d,F,-38.788,26.451,11,2.607,5.183)
 parking(g,d,F,-.916,26.398,13,2.59,5.285)
 parking(g,d,F,-28.433,39.957,7,2.567,5.038)
 parking(g,d,F,-.333,38.513,6,2.583,4.941)
 for(let [x,z] of retailPots)planter(g,d,F,f,x,z,1.692,1.176)
 for(let x of retailTables){
  let [u,,v]=F.P(x,0,16.316)
  table(F,x,d.drawY(u,v)-g.base+.059,16.316)
 }
}
