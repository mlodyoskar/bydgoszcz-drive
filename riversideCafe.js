import {frame} from "./masonry.js"
import {armchairs,cafePart,looseChair,roundSet} from "./cafeFurniture.js"
import {markPart} from "./fittings.js"
import {TAU} from "./util.js"

const iron=0x323736,cream=0xeedbc0
const pots=[[147,235],[61,196],[70,206],[54,216],[82,245],[44,272]]
const shades=[[149,249],[155,251],[161,253]]
function terraceTables(F,add){
 for(let i=0;i<3;i++){
   const a=TAU*i/3
   add(F.compose(1.23*Math.cos(a),1.23*Math.sin(a),a))
 }
}
export function attachRiversideCafe(d){
 for(const [list,shade] of [[pots,false],[shades,true]])for(const [x,z] of list){
   const F=frame(null,x,z)
   ;(d.at(x,z).riversideCafe??=[]).push({x,z,shade})
   if(shade){
     cafePart(d,F,"parasol",.279,3.7)
     terraceTables(F,T=>roundSet(d,T,-Math.PI*.5,.486,.801))
   }else cafePart(d,F,"planter",.475,1.04,0,"donica")
 }
}
function tables(g,F,detail,m){
 const first=g.count
 F.pole(0,-.015,0,.146,.299,.236,iron,9)
 F.pole(0,0,0,3.7,.044,.034,0x644938)
 F.pole(0,2.64,0,1.04,2.38,.08,m,10)
 F.pole(0,2.49,0,.16,2.39,2.39,m,10)
 if(detail)for(let i=0;i<10;i++){
   const a=TAU*i/10
   F.tube([0,3.655,0],[2.375*Math.cos(a),2.63,2.375*Math.sin(a)],.017,cream)
 }
 markPart(g,first,F,0,0,"parasol")
 terraceTables(F,T=>{
   const start=g.count,[u,,v]=T.P(0,0,0)
   T.pole(0,0,0,.78,.062,.054,iron)
   g.circle(u,v,.78,.5,19,cream,1,16)
   T.pole(0,.72,0,.06,.5,.5,0x6a4830)
   if(detail)T.pole(0,-.03,0,.094,.253,.224,iron,8)
   markPart(g,start,T,0,0,"table")
   armchairs(T,-Math.PI*.5,.801,C=>looseChair(C,0,detail,0xb47c55,iron))
 })
}
function planter(g,F,detail){
 const first=g.count
 F.pole(0,0,0,.68,.38,.55,0x856448,8)
 F.pole(0,.614,0,.091,.565,.571,0x775135,8)
 for(let i=0;i<(detail?20:5);i++){
   const u=.4*Math.sin(i*2.39),v=.4*Math.cos(i*2.39)
   const top=.82+.12*Math.sin(i*1.35)
   F.pole(u,.65,v,top-.65,.23,.11,i%4===0?0xc33846:i%3===0?0xf9d2ac:0x446023,5)
 }
 markPart(g,first,F,0,0,"planter")
}
// The quayside terraces used to share one draw batch with the masonry.
// They now follow the usual streaming, destruction and room reset path.
export function riversideCafe(g,d,cell,detail){
 const start=g.base,previous=g.drape
 g.drape=null
 for(const {x,z,shade} of cell.riversideCafe){
    const F=frame(g,x,z)
    g.base=d.ground(x,z)
    if(shade)tables(g,F,detail,x%3?0xe5d2b2:0xb65233)
    else planter(g,F,detail)
 }
 g.drape=previous;g.base=start
}
