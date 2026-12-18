import {markPart} from './fittings.js'
import {pavers,parking} from './villaShop.js'
import {white,zinc,steel,metal,graphite,concrete} from './arenaParts.js'

// Accessible parking is marked in blue in two banks at the entrance.
// Painted strokes conform to the actual ground under the car.
export function accessSpace(g,F,d,x,z,w=3.625){
 const {P}=F
 pavers(g,d,F,x,z-2.543,x,z+2.521,w,.121,19,0x217cac)
 for(let s of [-1,1]){
  pavers(g,d,F,x+s*w*.5,z-2.567,x+s*w*.5,z+2.54,.103,.139,19,white)
  pavers(g,d,F,x-w*.5,z+s*2.519,x+w*.5,z+s*2.519,.094,.141,19,white)
 }
 const pt=(u,v)=>{
  const p=P(x+u,0,z+v)
  p[1]=d.drawY(p[0],p[2])-g.base+.147
  return p
 }
 const arc=(a,r)=>pt(-.167+r*Math.cos(a),.284+r*Math.sin(a))
 for(let i=0;i<18;i++){
  const a=.218+4.117*i/18,b=a+4.117/18
  g.quad(arc(a,.629),arc(b,.629),arc(b,.484),arc(a,.484),19,white)
  const p=t=>pt(-.31+.179*Math.cos(t),-.847+.179*Math.sin(t))
  g.tri(pt(-.31,-.847),p(i*Math.PI/9),p((i+1)*Math.PI/9),19,white)
 }
 for(let [u,v,U,V] of [[-.315,-.653,-.159,.162],[-.224,-.313,.254,-.313],[-.168,.101,.474,.101],[.398,.076,.731,.713],[.701,.675,.925,.587]]){
  const n=Math.hypot(U-u,V-v),a=-(V-v)/n*.077,b=(U-u)/n*.077
  g.quad(pt(u+a,v+b),pt(U+a,V+b),pt(U-a,V-b),pt(u-a,v-b),19,white)
 }
}
export const iceEntrance=F=>F.compose(-173.159,0,.0027)
export function iceStops(d,F){
 const A=iceEntrance(F)
 for(const x of [-4.742,4.742]){
   const [u,,v]=A.P(x,0,18.779)
   d.obstacle({x:u,z:v,r:.19,height:.824,kind:"słupek"})
 }
}
export function iceSquare(g,F,d){
 const {P,pole,box}=F
 // Granite paths split the front parking aisle and keep the south
 // service road clear. All markings are part of the ordinary city batch.
 pavers(g,d,F,0,16.843,0,23.658,10.204,.096,-34,0xe5e5dd,1.603)
 for(let i of [-1,1]){
  const x=i*4.742,first=g.count
  const [u,,v]=P(x,0,18.779),h=d.drawY(u,v)-g.base
  pole(x,h-.046,18.779,.798,.19,.175,concrete,10,53)
  pole(x,h+.695,18.779,.108,.188,.186,paleGrey,10)
  pole(x,h+.798,18.779,.021,.185,.021,paleGrey,10)
  markPart(g,first,F,x,18.779,"post",null,g.base+h)
  accessSpace(g,F,d,i*7.045,20.979)
  accessSpace(g,F,d,i*10.67,20.979)
  for(let j=0;j<=9;j++){
   let x=i*(12.58+j*2.651)
   pavers(g,d,F,x,18.392,x,23.698,.097,.107,19,white)
   if(j===9)continue
   pavers(g,d,F,x,23.677,x+i*.533,23.677,.093,.109,19,white)
   pavers(g,d,F,x+i*2.092,23.677,x+i*2.651,23.677,.093,.109,19,white)
  }
  for(let j=0;j<20;j++){
   let u=i*(.421+j*1.939)
   pavers(g,d,F,u,28.867,u+i*.972,28.867,.121,.113,19,white)
  }
 }
 for(let x of [-38.737,4.914]){
  for(let j=0;j<=13;j++){
   const u=x+j*2.571
   pavers(g,d,F,u,32.617,u,37.435,.094,.102,19,white)
  }
  pavers(g,d,F,x,37.435,x+33.413,37.435,.119,.105,19,white)
 }
}
const paleGrey=0xccccbe
