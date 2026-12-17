import {frame} from "./masonry.js"
import {markPart} from "./fittings.js"
import {parkPoint,skateOrigin} from "./gorzSlope.js"
import {equipment,swings,toys} from "./gorzPlay.js"
import {court,bars,machine} from "./gorzCourt.js"
import {lettering} from "./villaText.js"
import {TAU,lerp} from "./util.js"
const black=0x232429,metal=0xa9aeb1,planks=0x70472e,ash=0xa69f94
const green=0x266a51,ochre=0xc08449
const lamps=[[7.636,-3.527],[7.516,-27.933],[7.391,-54.889],[7.128,-82.383],[7.595,21.417],[4.708,40.149],[12.566,38.311]]
const seats=[[13.643,-49.317],[13.636,-46.181],[13.745,-10.711],[13.661,-5.511],[13.731,3.722],[13.617,10.813],[13.827,16.987],[13.781,24.948],[13.622,31.814],[18.31,1.744],[18.307,4.412],[18.304,-8.418],[18.55,-4.919],[30.091,-31.169]]
const bins=[[13.88,-51.183],[13.81,-9.173],[13.9,11.948],[13.862,26.716],[19.392,14.611],[28.842,-31.421]]
const rigs=[[18.89,17.13,0,1.432],[30.88,17.5,1,.028],[26,22.55,2,.128],[20.79,28,3,.046],[30.898,28,4,.059]]
const boards=[[6.8,-1.62,-1],[18.127,11.27,1],[27.334,-31.211,-1],[17.885,15.531,1]]
const aCourt=.0262
export function attachLeisure(d){
 function post(u,v,r,kind,height,fragile){
   const [x,z]=parkPoint(u,v)
   d.obstacle({x,z,r,kind,height,fragile})
 }
 function wall(u,v,U,V,r,kind,height,fragile){
   let [x,z]=parkPoint(u,v),[X,Z]=parkPoint(U,V)
   d.obstacle({x,z,X,Z,r,kind,height,fragile})
 }
 for(let [x,z] of lamps)post(x,z,.079,"latarnia",5.417)
 for(let [x,z] of bins)post(x,z,.188,"kosz",1.01)
 for(let [x,z] of seats)wall(x,z-.763,x,z+.763,.218,"ławka",.671)
 for(let [x,z] of boards)wall(x,z-.41,x,z+.41,.058,"znak",1.83)
 for(let [x,z] of rigs)wall(x,z-.774,x,z+.774,.359,"siłownia",2.01)
 wall(24.162,39.792,30.982,39.792,.223,"drabinki",2.395)
 wall(24.162,42.33,30.982,42.33,.219,"drabinki",3.092)
 const k=frame(null,42.44,-7.739,aCourt)
 for(let side of [-1,1]){
   const [x,,z]=k.P(side*4.046,0,-6.766),[X,,Z]=k.P(side*4.046,0,6.766)
   wall(x,z,X,Z,.047,"ogrodzenie",2.13)
   const [a,,b]=k.P(-4.046,0,side*6.766),[A,,B]=k.P(4.046,0,side*6.766)
   wall(a,b,A,B,.061,"ogrodzenie",2.13)
 }
 wall(25.86,.8,25.86,4.14,.654,"plac zabaw",2.66)
 wall(28.89,.8,28.89,4.14,.624,"plac zabaw",3.1)
 wall(24.834,-12.49,24.834,-9.001,.482,"huśtawka",2.289)
 wall(28.951,-55.65,28.951,-49.83,.412,"pochylnia",.976)
 wall(24.083,-36.64,28.778,-36.64,.135,"przeszkoda",1.141,"rack")
}
function lantern(g,F,hi){
 const {pole,tube}=F
 let layers=[
  [.0,.097,.192,.197],[.092,.056,.197,.146],[.148,.612,.146,.119],[.756,.137,.121,.092],
  [.893,.144,.082,.062],[1.028,4.488,.051,.035],[5.519,.058,.068,.036],[5.577,.093,.041,.002]
 ]
 for(let [y,h,r,R] of layers)pole(0,y-.039,0,h,r,R,black,hi?12:6)
 if(hi){
   for(let j=0;j<10;j++){
    const a=TAU*j/10
    tube([Math.sin(a)*.143,.161,Math.cos(a)*.143],[Math.sin(a)*.119,.714,Math.cos(a)*.119],.008,0x535150)
   }
   for(let y of [.23,.663,1.084,4.717,5.118])pole(0,y,0,.026,y<1?.154:.06,y<1?.144:.059,black)
 }
 let q=hi?12:5
 for(let j=0;j<q;j++){
   let point=t=>[.508-.505*Math.cos(t*2.15),4.746+.606*Math.sin(t*2.151),0]
   tube(point(j/q),point((j+1)/q),.023,black)
 }
 tube([.061,5.26,0],[.17,5.256,0],.022,black)
 tube([0,5.262,0],[.384,5.333,0],.025,black)
 pole(.784,5.012,0,.241,.077,.037,black,8)
 pole(.784,4.704,0,.353,.294,.094,black,12)
 pole(.784,4.661,0,.055,.344,.302,black,13)
 pole(.784,4.537,0,.126,.055,.221,0xffe6bf,12,-19)
 const [x,y,z]=F.P(.784,g.base+4.613,0)
 const bulb={x,y,z,old:true,radius:9.5,strength:.931}
 ;(g.bulbs??=[]).push(bulb)
 return bulb
}
function seat(F,hi){
 const {box,poly}=F
 for(let s of [-1,1]){
  const X=.696*s
  box(X,-.129,0,.136,.559,.478,ash,-60)
  box(X,.32,0,.184,.128,.49,0x9a9280,-60)
  for(let t of [-1,1]){
    box(X,.435,.194*t,.117,.127,.072,0xb7b5af,-60)
    if(hi)F.disk(X,.48,.235*t,.017,black,6)
  }
 }
 for(let i=0;i<4;i++){
   let z=(i-1.5)*.11
   box(0,.438,z,1.882,.052,.101,planks,-33)
   if(hi)for(let s of [-1,1])F.pole(s*.695,.488,z,.004,.011,.011,metal,4)
 }
}
function bin(F,hi){
 const {pole,tube}=F
 pole(0,-.06,0,.159,.171,.172,0x252928)
 pole(0,.097,0,.711,.177,.196,0x155796,hi?14:7)
 pole(0,.751,0,.072,.191,.221,0x133858,11)
 pole(0,.813,0,.027,.194,.0,black,12)
 for(let s of [-1,1])pole(s*.216,.221,0,.841,.018,.018,black,6)
 pole(0,1.056,0,.073,.261,.068,0x17395b,10)
 if(hi)for(let j=0;j<12;j++){
  const a=TAU*j/12
  tube([.177*Math.sin(a),.094,.177*Math.cos(a)],[.197*Math.sin(a),.762,.197*Math.cos(a)],.006,0x12355e,3)
 }
}
function notice(g,A,k,hi){
 for(let s of [-1,1])A.pole(s*.417,-.096,0,1.971,.023,.023,metal,6)
 A.box(0,.591,0,.837,1.27,.047,0xe2e1d8)
 A.box(0,1.406,.01,.778,.345,.042,0x274771)
 if(!hi)return
 const name=["SKATEPARK","PLAC ZABAW","WYBIEG","SIŁOWNIA"][k]
 lettering(g,A,name,0,1.537,.036,.085,0xf5ebca,.006,0xffffff,19,.706)
 for(let i=0;i<15;i++){
   A.box(-.292,.739+i*.042,.026,.067,.012,.007,0x915842)
   A.box(-.21+(i%3)*.033+.21,.739+i*.042,.026,.418+(i%3)*.081,.012,.006,0x45535b)
 }
}
function dog(g,F,d,hi){
 const R=F.compose(28.965,-52.7)
 g.base=d.drawY(...parkPoint(28.965,-52.7))
 for(let i=0;i<=30;i++){
  const z=(i-15)*.191,y=Math.max(.052,.873-.46*Math.max(.0,Math.abs(z)-1.17))
  R.box(0,y,z,.713,.081,.182,i%4?0x9e5937:0xb9844f,-33)
 }
 for(let s of [-1,1])for(let x of [-.261,.261])R.pole(x,-.073,s*.978,1.01,.058,.058,stain,6)
 const first=g.count
 const T=F.compose(26.431,-36.64)
 g.base=d.drawY(...parkPoint(26.431,-36.64))
 for(let s of [-1,1])T.box(2.121*s,-.032,0,.091,1.287,.092,0x924428,-33)
 for(let y of [.134,1.123])T.box(0,y,0,4.421,.089,.092,0xa3613d,-33)
 for(let i=0;i<4;i++){
   let x=(i-1.5)*1.045,n=hi?20:9
   for(let j=0;j<n;j++){
    let p=t=>[x+.363*Math.cos(t*TAU),.692+.361*Math.sin(t*TAU),.017]
    T.tube(p(j/n),p((j+1)/n),.093,black,hi?9:5)
   }
 }
 markPart(g,first,T,0,0,"rack")
 for(let [x,z] of [[17.322,-49.635],[24.122,-32.457]]){
   const A=F.compose(x,z,-1.513)
   g.base=d.drawY(...parkPoint(x,z))
   for(let s of [-1,1]){
     A.box(.987*s,-.036,0,.091,1.079,.092,0x943921,-33)
     A.box(.987*s,0,0,.129,.124,.966,0x9d462d,-33)
     A.pole(.987*s,1.048,0,.053,.077,.011,green)
   }
   for(let j=0;j<11;j++)A.box((j-5)*.18,.36,0,.186,.047,.044,j%2?0xa82d1f:0xf9eedc)
 }
}
const stain=0x69432b
export function leisure(g,d,hi){
 const F=frame(g,...skateOrigin)
 const put=(x,z,a=0)=>{g.drape=null;g.base=d.drawY(...parkPoint(x,z));return F.compose(x,z,a)}
 for(let [x,z] of lamps){
   const A=put(x,z),first=g.count
   let bulb=lantern(g,A,hi)
   markPart(g,first,A,0,0,"lamp",bulb)
 }
 for(let [x,z] of seats){
   const A=put(x,z,Math.PI*.5),first=g.count
   seat(A,hi);markPart(g,first,A,0,0,"bench")
 }
 for(let [x,z] of bins){
   const A=put(x,z),first=g.count
   bin(A,hi);markPart(g,first,A,0,0,"bin")
 }
 for(let [idx,[x,z,s]] of boards.entries()){
   const A=put(x,z,s*Math.PI*.5),first=g.count
   notice(g,A,idx,hi);markPart(g,first,A,0,0,"sign")
 }
 g.drape=d.drawY;g.base=0
 court(g,F.compose(42.44,-7.739,aCourt),hi)
 g.drape=null;g.base=d.drawY(...parkPoint(26.9,2.52))
 equipment(g,F,hi)
 toys(g,F,hi)
 swings(g,put(24.88,-10.752,1.551),hi)
 for(let [x,z,i,a] of rigs)machine(g,put(x,z,a),hi,i)
 bars(g,put(28.818,41.102),hi)
 dog(g,F,d,hi)
 g.base=0;g.drape=null
}

