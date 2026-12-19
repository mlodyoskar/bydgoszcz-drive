import {cafePart} from './cafeFurniture.js'
import {markPart} from './fittings.js'
import {lay} from "./masonry.js"
import {bush} from "./wood.js"
import {light,table,steel,iron,trim} from "./hospitals-fabric.js"
import {ambulance,attachVan} from "./hospitals-ambulance.js"
const lamps=[[-83.734,93.727],[-73.109,76.344],[-34.516,76.657],[-16.175,91.063],[-108.434,20.441],[-91.223,31.883],[-91.42,57.859],[-110.882,78.236],[-18.02,14.586]]
const vans=[[-14.351,70.883,1.682],[-80.51,42.884,-1.558]]
const station=[-58.579,96.854],sign=[-48.613,100.241]
function post(d,F,[u,v],r,kind){
 let [x,,z]=F.P(u,0,v)
 d.obstacle({x,z,r,kind})
}
export function attachGarden(d,F){
 const W=F.compose(-107.58,44.139)
 for(const s of [-1,1])for(const t of [-1,1])cafePart(d,W.compose(s*8.227,t*11.113),"bench",.243,.914,.759,"ławka")
 for(let [u,v,a] of vans)attachVan(d,F,u,v,a)
 for(let p of lamps)post(d,F,p,.133,"latarnia")
 for(let p of [[-60.275,96.816],[-56.827,96.813],[-58.561,96.813]])post(d,F,p,1.284,"portiernia")
 for(let p of [[-49.368,100.241],[-47.863,100.241]])post(d,F,p,.176,"tablica")
}
function grade(g,A,d,u,v){
 let [x,,z]=A.P(u,0,v)
 return d.ground(x,z)-g.base
}
function bed(g,A,d,f,u,v,w,l,rows){
 let c=[0xb1b985,0xa0ae7a,0xd4c597,0x93a86f]
 function P(x,z){
    let [a,,b]=A.P(x,0,z)
    return [a,d.drawY(a,b)-g.base+.045,b]
 }
 let n=Math.ceil(w/1.76),m=Math.ceil(l/1.83)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    let x=u+w*(i/n-.5),z=v+l*(j/m-.5),X=x+w/n,Z=z+l/m
    g.quad(P(x,z),P(X,z),P(X,Z),P(x,Z),17,0x876b56,.371,.431)
 }
 if(!f)return
 n=Math.ceil(w/1.146)
 for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
    let x=u+w*((i+.5)/n-.5),z=v+l*((j+.5)/rows-.5)
    let [a,,b]=P(x,z),k=37*i+j
    bush(f,a,d.ground(a,b)-.016,b,1.103,.434+.223*Math.cos(2.34*k),j%3===0?4:5,c[k%4],k+11)
 }
}
function gate(g,F,d){
 let A=F.compose(...station),y=grade(g,A,d,0,0),b=d.hospitalNames
 A.box(0,y-.31,0,4.521,2.978,2.531,0xbfb9aa)
 A.box(0,y+.942,0,4.708,1.526,2.647,0x2d4556,-21)
 A.box(0,y+2.598,0,4.987,.269,2.982,iron)
 for(let s of [-1,1]){
    let B=A.compose(0,0,s===1?0:Math.PI)
    for(let i=0;i<=4;i++)B.box(4.654*(i/4-.5),y+.929,1.317,.076,1.567,.106,steel)
    B.panel(0,y+2.055,1.396,1.633,.358,0xffffff,b.entry)
    B.box(0,y+.859,1.367,4.756,.102,.194,iron)
    B.box(0,y+2.486,1.362,4.796,.118,.123,steel)
 }
 let R=F.compose(...sign)
 y=grade(g,R,d,0,0)
 for(let s of [-1,1])R.box(.911*s,y-.148,0,.108,3.291,.113,steel)
 R.box(0,y+.741,0,2.052,2.387,.129,0x294265)
 R.panel(0,y+2.636,.083,1.928,.311,0xffffff,b.jname)
 R.panel(0,y+2.093,.083,1.928,.396,0xffffff,b.sor)
 R.panel(0,y+1.516,.083,1.924,.432,0xffffff,b.lobby)
 R.panel(0,y+.981,.083,1.928,.338,0xffffff,b.parking)
}
export function garden(g,F,d,f){
 for(let [x,z] of lamps)light(g,F,x,grade(g,F,d,x,z),z)
 for(let args of vans)ambulance(g,F,d,...args)
 gate(g,F,d)
 // Square flower beds at the west entrance garden. Interrupting every
 // second strip keeps the mapped crossing and diagonal paths accessible.
 let W=F.compose(-107.58,44.139)
 for(let s of [-1,1]){
    bed(g,W,d,f,s*13.815,.58,2.563,24.569,17)
    for(let t of [-1,1]){
       bed(g,W,d,f,s*6.676,13.899*t,10.837,2.398,2)
       bed(g,W,d,f,s*5.274,5.234*t,8.118,2.312,2)
       bed(g,W,d,f,s*5.274,8.173*t,8.118,2.311,2)
       const x=s*8.227,z=t*11.113,y=grade(g,W,d,x,z),first=g.count
       table(g,W,x,y,z)
       markPart(g,first,W,x,z,"bench",null,g.base+y)
    }
 }
 for(let s of [-1,1]){
    let V=F.compose(-53.523,0)
    bed(g,V,d,f,10.374*s,75.929,15.224,7.233,4)
    bed(g,V,d,f,10.342*s,81.248,15.43,2.823,2)
    bed(g,V,d,f,4.952*s,84.628,5.467,2.332,2)
    bed(g,V,d,f,18.112*s,79.416,3.018,3.331,2)
 }
 for(let [u,v,U,V,w] of [[-53.565,72.689,-53.67,88.211,3.817],[-82.091,37.919,-80.485,49.314,3.477],[-14.48,66.466,-14.327,76.707,4.278]]){
    let [x,,z]=F.P(u,0,v),[X,,Z]=F.P(U,0,V)
    lay(g,d,x,z,X,Z,w,.034,14,0xd0cec1,3.28,1.561)
 }
}
