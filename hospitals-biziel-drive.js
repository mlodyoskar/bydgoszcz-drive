import {lerp,hash} from "./util.js"
import {lay} from "./masonry.js"
import {vehicle,vehicleBounds} from "./motors.js"
import {ambulance,attachVan} from "./hospitals-ambulance.js"
import {iron,steel,trim,light} from "./hospitals-fabric.js"
const deck=[2773,2775,2777,50587]
const vehicles=[
    [-69.431,69.652,1],[-65.991,69.562,0],[-60.729,69.473,3],
    [-56.311,69.272,2],[-50.547,69.286,1],[-47.381,69.112,0],
    [-40.547,69.153,0],[-35.613,69.012,5],[-31.221,68.938,2]
]
const lamps=[[-84.88,62.119],[-73.346,82.453],[-41.716,84.177],[-18.741,75.136],[-6.442,61.544]]
const van=[-53.131,84.449,.067]
const columns=[-72.75,-63.267,-53.42,-43.58,-33.502,-26.441]
function stall(F,u,v,t){
 let [x,,z]=F.P(u,0,v),s=(t+Math.trunc(u))%2?-1:1
 return {x,z,ux:-s*Math.sin(F.a),uz:s*Math.cos(F.a),y:68.562,...vehicleBounds(t),stall:true}
}
export function attachBiziel(d,F){
 for(let id of deck)d.roads[id].hospitalRamp=carriageway
 // The lower pedestrian ramps have their own surveyed grades.
 for(let id of [2779,2801])d.roads[id].hospitalRamp=footway
 // Clear height belongs to the upper lane. The original ground reference
 // belongs to the parking floor immediately below it.
 const front=d.buildings[277]
 front.origin=68.72
 front.pass=6.912
 for(let [u,v,t] of vehicles){
    let box=stall(F,u,v,t),{x,z}=box
    d.cover(x-3,z-3,x+3,z+3,c=>c.cars.push(box))
 }
 for(let u of columns)for(let k of [-1,1]){
    let v=69.066-(u+50)*.016+k*2.841,[x,,z]=F.P(u,0,v)
    d.obstacle({x,z,r:.237,y:68.483,kind:"filar"})
 }
 for(let [u,v] of lamps){
    let [x,,z]=F.P(u,0,v)
    d.obstacle({x,z,r:.123,kind:"latarnia"})
 }
 attachVan(d,F,...van)
 let [x,,z]=F.P(10.773,0,-77.498),[X,,Z]=F.P(10.699,0,.031)
 d.obstacle({x,z,X,Z,r:.086,kind:"ogrodzenie"})
}
function carriageway(g,s,detail,d){
 let start=s.r===d.roads[2777],end=s.r===d.roads[50587]&&s.index===1
 const cross=s.r===d.roads[2775]
 const P=(u,y,v)=>[lerp(s.x,s.X,u)-s.uz*v,lerp(s.y,s.Y,u)+y,lerp(s.z,s.Z,u)+s.ux*v]
 const Q=(u,v,U,V,a,b,c,k=19)=>g.quad(P(0,u,v),P(1,u,v),P(1,U,V),P(0,U,V),k,c,s.len/a,b)
 const w=1.927,r=s.radius
 Q(.034,-w,.034,w,4.81,.842,0xe1e1dc,48)
 Q(-.345,-r,-.345,r,4.235,1.572,0x939597,53)
 for(let sign of [-1,1]){
    let edge=sign*r,side=sign*w
    Q(.029,side,.129,side,2.1,.081,0xc0c0bc)
    Q(.128,side,.127,edge,2.553,.489,0xc6c2b9,53)
    Q(.125,edge,-.336,edge,2.595,.172,0xa7a7a5)
    Q(.133,side,.131,side+.141*sign,2.197,.076,trim)
    if(cross)continue
    for(let i=0;i<Math.ceil(s.len/1.53);i++){
       let n=Math.ceil(s.len/1.53),l=i/n,h=(i+1)/n
       let A=P(l,0,edge),B=P(h,0,edge)
       let open=(A[0]>1757.2&&A[0]<1781.661&&sign<0)||(sign>0&&((A[0]>1752.1&&A[0]<1758.779)||(A[0]>1776.115&&A[0]<1782.833)))
       if(open)continue
       if(!s.hospitalBarriers)d.obstacle({x:A[0],z:A[2],X:B[0],Z:B[2],y:A[1],Y:B[1],r:.046,kind:"bariera"})
       if(!detail)continue
       g.bar(P(l,.095,edge),P(l,1.148,edge),.036,iron,4)
       for(let v of [.211,1.138])g.bar(P(l,v,edge),P(h,v,edge),.031,iron,4)
       for(let k=1;k<7;k++){
          let t=(i+k/7)/n
          g.bar(P(t,.201,edge),P(t,1.137,edge),.014,iron,4)
       }
    }
 }
 if(start||end){
    let u=end?1:0,sig=end?1:-1
    let A=i=>{
       let t=(i/14-.5)*Math.PI
       let p=P(u,.024,w*Math.sin(t)),l=(start?.802:1.591)*Math.cos(t)*sig
       let x=p[0]+l*s.ux,z=p[2]+l*s.uz
       return [x,d.drawY(x,z)+.041,z]
    }
    for(let j=0;j<14;j++)g.floor(P(u,.016,0),A(j),A(j+1),48,0xe1e1df,4.811)
 }
 s.hospitalBarriers=true
}
function footway(g,s,detail,d){
 const P=(u,y,v)=>[lerp(s.x,s.X,u)-s.uz*v,lerp(s.y,s.Y,u)+y,lerp(s.z,s.Z,u)+s.ux*v]
 const Q=(u,v,U,V,m,k=19)=>g.quad(P(0,u,v),P(1,u,v),P(1,U,V),P(0,U,V),k,m,s.len/3.263,Math.hypot(U-u,V-v)*.364)
 Q(.026,-.883,.026,.883,0xb8b4ad,53)
 Q(-.211,-.883,-.211,.883,0x767b7f)
 for(let v of [-.882,.882]){
    Q(-.213,v,.073,v,0x96948f)
    if(!detail)continue
    for(let i=0;i<Math.ceil(s.len/1.803);i++){
       let n=Math.ceil(s.len/1.803),j=i/n,h=(i+1)/n
       let [x,y,z]=P(j,0,v)
       let upper=d.surface(x,z).y
       if(upper>y+.419&&upper<y+1.663)continue
       g.bar(P(j,.023,v),P(j,1.041,v),.028,iron,4)
       for(let m of [.323,.672,1.041])g.bar(P(j,m,v),P(h,m,v),.026,iron,4)
    }
 }
}
function access(g,F){
 for(let u of [-61.999,-38.069]){
    let z=62.963
    F.box(u,2.666,z,4.632,.354,6.593,0xa7a49f)
    for(let s of [-1,1]){
       let x=u+s*2.264
       F.box(x,-.592,61.347,.216,3.239,.226,0x858685)
       F.box(x,2.921,62.957,.079,1.091,6.202,iron)
       F.box(x,3.961,62.983,.086,.084,6.238,steel)
    }
 }
}
export function undercroft(g,F,d,detail){
 access(g,F)
 let h=g.base
 for(let u of columns){
    for(let k of [-1,1]){
       let v=69.066-(u+50)*.016+k*2.841
       F.box(u,-1.69,v,.419,4.259,.437,0xa7a69d)
       F.box(u,2.241,v,.561,.298,.61,0x9a9a94)
    }
 }
 if(!detail)return
 for(let [u,v,t] of vehicles){
    let {x,z,ux,uz}=stall(F,u,v,t)
    g.base=d.ground(x,z)+.039
    vehicle(g,x,z,ux,uz,hash(x,z),false,t)
 }
 g.base=h
 for(let [u,v] of lamps){
    let [x,,z]=F.P(u,0,v)
    light(g,F,u,d.ground(x,z)-g.base,v,4.577)
 }
 for(let [u,v,U,V,w] of [[-71.027,69.583,-27.033,68.969,6.11],[-20.034,62.733,-3.376,62.747,3.624],[-65.316,84.698,-40.317,84.421,4.237]]){
    let [x,,z]=F.P(u,0,v),[X,,Z]=F.P(U,0,V)
    lay(g,d,x,z,X,Z,w,.039,14,0xb5b6b9,3.271,1.82)
 }
 ambulance(g,F,d,...van)
}
