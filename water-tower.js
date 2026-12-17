import {markPart} from "./fittings.js"
import {frame} from "./masonry.js"
import {towerBody} from "./water-tower-brick.js"
import {spire} from "./water-tower-roof.js"
import {portal} from "./water-tower-door.js"
import {attachPump,pump} from "./water-tower-pump.js"
import {TAU} from "./util.js"
// Positive z faces Filarecka. The park and stepped main portal are north.
export const towerFrame=g=>frame(g,-621.78,586.62,.1728)
const lights=[[-7.928,7.636],[.008,10.22],[7.914,7.668],[10.649,.029],[-10.648,.029]],
      placard=[6.38,-10.538]
export function waterTower(g,shade,d,b,detail,f){
 if(b.index!==49&&b.index!==50)return false
 let h=g.base
 g.base=70.471
 if(b.index===49){
    let F=towerFrame(g)
    towerBody(g,F,detail)
    spire(g,F,detail)
    portal(g,F,d.towerNames||{},detail)
    if(detail)setting(g,F,d)
 }else pump(g,d,b,detail)
 g.base=h
 return true
}
export function attachWaterTower(d){
 let A=towerFrame(null)
 const edge=(u,v,U,V)=>{
    let [x,,z]=A.P(u,0,v),[X,,Z]=A.P(U,0,V)
    d.obstacle({x,z,X,Z,kind:"schody",r:.123})
 }
 edge(-2.324,-11.961,2.324,-11.961)
 for(let s of [-1,1])edge(s*1.893,-9.198,s*2.557,-11.945)
 for(let [u,v] of [...lights,placard]){
    let [x,,z]=A.P(u,0,v)
    d.obstacle({x,z,kind:u===placard[0]?"tablica":"latarnia",r:.124})
 }
 attachPump(d)
}
function paving(g,d,F){
 const n=96
 // Radii track the tighter verge on the street and the park path on the north.
 const P=(j,z)=>{
    let t=j*TAU/n,r=Math.min(z,10.489/Math.max(.15,Math.cos(t)))
    let [x,,Z]=F.P(r*Math.sin(t),0,r*Math.cos(t))
    return [x,d.drawY(x,Z)-g.base+.042,Z]
 }
 for(let [r,R,k,m] of [[9.196,9.847,-34,0xb4b0a7],[9.847,9.967,19,0xc0b8a8],[9.967,10.433,14,0xd4cbbc],[10.433,11.346,14,0xd4cbbc],[11.346,12.531,14,0xd4cbbc],[12.531,12.644,19,0xbeb9ad]]){
    for(let j=0;j<n;j++){
       if(Math.cos(j*TAU/n)*r>10.529)continue
       g.quad(P(j,r),P(j+1,r),P(j+1,R),P(j,R),k,m,TAU*r/n/2.834,(R-r)/2.834,r/2.834,j*TAU*r/n/2.834)
    }
 }
}
function setting(g,F,d){
 const post=0x323331
 paving(g,d,F)
 let anchored=(u,v,t)=>{
   let A=F.compose(u,v,t),[x,,z]=A.P(0,0,0)
   return [A,d.ground(x,z)-g.base]
 }
 for(let [u,v] of lights){
    const startPart=g.count
    let [A,y]=anchored(u,v,Math.atan2(-u,v))
    A.pole(0,y-.112,0,3.456,.057,.032,post,7)
    A.pole(0,y-.029,0,.261,.098,.096,post,8)
    A.box(0,y+3.263,-.128,.134,.093,.37,post)
    A.box(0,y+3.311,-.238,.331,.162,.211,post)
    A.box(0,y+3.469,-.237,.274,.021,.162,0xecc482,-19)
    let [x,h,z]=A.P(0,y+4.275,-.031)
    ;(g.bulbs??=[]).push({x,z,y:g.base+h,old:true,strength:.916,radius:5.965})
    markPart(g,startPart,A,0,0,"lamp",g.bulbs.at(-1),g.base+y)
 }
 for(let i=0;i<8;i++){
    let t=(i+.5)*Math.PI*.25,A=F.compose(0,0,t)
    let [x,h,z]=A.P(0,13.109,10.849)
    ;(g.bulbs??=[]).push({x,z,y:g.base+h,old:true,strength:1.021,radius:7.971})
 }
 let [A,y]=anchored(...placard,2.723)
 for(let s of [-1,1])A.box(s*.564,y-.112,0,.047,2.452,.058,post)
 A.box(0,y+.867,0,1.161,1.471,.073,0x243b53)
 A.panel(0,y+2.041,.056,1.10,.218,0xffffff,d.towerNames?.museum)
 A.panel(0,y+.941,.056,1.094,1.038,0xd3ddd8)
 A.panel(0,y+1.689,.071,.951,.171,0xffffff,d.towerNames?.tower)
 for(let j=0;j<13;j++)A.panel(0,y+1.027+j*.045,.071,j%4?.932:.721,.016,0x687d8b)
}
export function waterTowerLabels(d,rows){
 d.towerNames={museum:rows.length+64,tower:rows.length+65}
 rows.push(["MUZEUM WODOCIĄGÓW","#e6efed","#22354b","Arial"],["WIEŻA CIŚNIEŃ","#224959","#e1e9e9","Arial"])
}
