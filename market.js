import {recordPart,markPart} from "./fittings.js"
import {square} from "./civic.js"
import {lantern} from "./classic.js"
import {memorial,fountain} from "./monuments.js"
import {terrace,planter,bench} from "./outdoors.js"
import {bush} from "./wood.js"
import {TAU,lerp,hash,rng} from "./util.js"
const Q=square(null),right=Math.PI/2
const umbrellas=[
 ...Array.from({length:9},(_,j)=>[-27.08+j*4.449,30.778]),
 ...Array.from({length:9},(_,j)=>[-26.88+j*4.446,-31.814]),
 [45.016,-23.001],[45.016,-18.502],[45.016,-14.016]
]
const pots=[[-27.77,17.65],[-25.96,17.65],[-27.77,-17.29],[-25.86,-17.35],[-6.121,17.636],[1.84,16.98],[3.859,15.92],[14.65,-17.439],[16.503,-17.389],[31.645,14.126],[33.568,14.077],[-29.569,29.683],[11.881,29.681],[12.15,-29.866],[-29.87,-33.276],[45.017,-10.738],[47.689,31.767]]
const lights=[]
for(let s of [-1,1])for(let x of [-29.528,-13.812,1.881,17.054,34.302])lights.push([s<0&&x< -27?-25.428:x,s*27.458,0])
for(let z of [-17.016,-.382,16.785])lights.push([35.256,z,right])
for(let z of [-17.813,-7.363,2.918,14.427,31.317])lights.push([-38.436,z,right])
const seating=[]
for(let z of [-14.996,-11.594,-8.156,-1.286,2.143,5.641,9.081,12.549,15.98,19.435])seating.push([-38.94,z,-right])
for(let x of [19.965,23.245,26.497,36.443,39.702,42.984])seating.push([x,35.63,Math.PI])
const center=[-72.078,-3.902],statue=[-38.846,-25.347],well=[31.944,33.316],clock=[-33.783,27.184]
const hedges=[[-42.812,-29.721,-66.01,-29.663],[-65.938,-29.866,-65.91,-13.526],[-64.672,-10.553,-42.918,-8.01],[-42.122,1.025,-62.972,2.015],[-42.197,29.113,-65.01,32.161]]
function P(x,z){let [X,,Z]=Q.P(x,0,z);return [X,Z]}
export function attachMarket(d){
 function post(u,v,r,kind){let [x,z]=P(u,v);d.obstacle({x,z,r,kind})}
 function beam(a,b,c,e,r,kind){let [x,z]=P(a,b),[X,Z]=P(c,e);d.obstacle({x,z,X,Z,r,kind})}
 // The leafy crown at the library covers the steps in the overhead survey.
 // Move the tree base to the edge of the raised planting bed.
 let c=d.at(...P(40.4,31.6)),t=c.trees
 for(let j=0;j<t.length;j+=3){
   let [r,v]=P(40.4,31.6)
   if(Math.hypot(t[j]-r,t[j+1]-v)<.28){
      let [x,z]=P(46.202,32.225)
      t[j]=x;t[j+1]=z
   }
 }
 // The survey identifies the monument's bronze group as a 8.2 m tree.
 // Suppress that single duplicate in both rendering and collision detection.
 let [mx,mz]=P(-37.9,-25.4),B=d.at(mx,mz),old=B.trees
 for(let j=0;j<old.length;j+=3)if(Math.hypot(old[j]-mx,old[j+1]-mz)<.29){
    let out=new Float32Array(old.length-3)
    out.set(old.slice(0,j));out.set(old.slice(j+3),j)
    if(B.kinds)B.kinds=new Uint8Array([...B.kinds.slice(0,j/3),...B.kinds.slice(j/3+1)])
    Object.defineProperty(B,"trees",{value:out,configurable:true})
    if(d.numTrees)d.numTrees--
    break
 }
 post(...center,2.319,"żywopłot")
 beam(-39.011,-25.913,-38.685,-24.667,2.355,"pomnik")
 beam(31.481,well[1],32.483,well[1],1.27,"fontanna")
 beam(30.305,38.489,45.807,38.271,1.56,"schody")
 post(...clock,.365,"zegar")
 for(let [x,z] of umbrellas)post(x,z,1.998,"ogródek")
 for(let [x,z] of pots)post(x,z,.704,"donica")
 for(let [x,z] of lights)post(x,z,.157,"latarnia")
 for(let [x,z,a] of seating)beam(x-1.284*Math.cos(a),z-1.284*Math.sin(a),x+1.284*Math.cos(a),z+1.284*Math.sin(a),.267,"ławka")
 for(let h of hedges)beam(...h,.298,"żywopłot")
 d.at(8,331).market=true
}
function streetsideClock(F,detail){
 let m=0x232725
 F.box(0,-.331,0,.92,.585,.889,0xa9a39c,-34)
 F.pole(0,.248,0,.091,.439,.427,m,10)
 F.pole(0,.328,0,.365,.391,.207,m,9)
 F.pole(0,.697,0,2.31,.131,.098,m)
 for(let y of [.663,.849,2.676,2.911])F.pole(0,y,0,.079,.185,.182,m)
 for(let a of [0,Math.PI]){
   let B=F.compose(0,0,a)
   B.disk(0,3.546,.095,.688,m,24)
   B.watch(0,3.546,.123,.601,0xf7edd7,m)
   for(let s of [-1,1]){
    let x=s*.48
    B.tube([0,2.703,.043],[x,3.027,.073],.049,m,5)
    B.tube([x,3.039,.044],[x,3.493,.069],.033,m,4)
    B.tube([x,3.93,.041],[s*.08,4.369,.012],.061,m,4)
   }
 }
 F.pole(0,4.291,0,.306,.092,0,m)
}
export function marketStreet(g,d,detail,f){
 const Q=square(g)
 let base=g.base,drape=g.drape
 g.drape=null
 function site(u,v,a=0){
  let A=Q.compose(u,v,a),[x,z]=P(u,v)
  g.base=d.ground(x,z)
  return A
 }
 memorial(site(...statue,-1.101),detail)
 fountain(site(...well,Math.PI),detail)
 streetsideClock(site(...clock,-1.57),detail)
 for(let [x,z,a] of lights){
    let A=site(x,z,a),first=g.count
    lantern(A,0,0,0,5.471,true,detail)
    let [u,,v]=A.P(0,0,0)
    if(!g.bulbs)g.bulbs=[]
    g.bulbs.push({x:u,y:g.base+4.885,z:v,old:true})
    markPart(g,first,A,0,0,"lamp",g.bulbs.at(-1))
 }
 for(let [j,[x,z]] of umbrellas.entries())terrace(site(x,z),detail,j%4?0xf9f3ea:0xf4eee2,4.289,j)
 for(let [j,[x,z]] of pots.entries())planter(site(x,z),f,g.base,detail,1.183,.856,j%3===0?5:4)
 for(let [x,z,a] of seating){
    const A=site(x,z,a),first=g.count
    bench(A,detail,2.861)
    markPart(g,first,A,0,0,"bench")
 }
 let A=site(...center)
 let [cx,cz]=P(...center)
 g.circle(cx,cz,.207,2.369,52,0x806f58,3.3,30)
 A.pole(0,-.299,0,.559,2.413,2.405,0x948b7d,31)
 bush(f,cx,g.base+.126,cz,2.674,1.554,4,0xa7ac89)
 for(let i=0;i<36;i++){
  let a=TAU*i/36
  let [x,,z]=A.P(1.933*Math.cos(a),0,1.935*Math.sin(a))
  bush(f,x,g.base+.121,z,.948,.791,[5,4,4][i%3],0xd4e39d,i)
 }
 for(let [x,z,X,Z] of hedges){
   let n=Math.ceil(Math.hypot(X-x,Z-z)/.461)
   for(let i=0;i<=n;i++){
     let [u,v]=P(lerp(x,X,i/n),lerp(z,Z,i/n)),y=d.ground(u,v)
     bush(f,u,y-.083,v,1.14,.962,4,i%3?0xc1d697:0xb8c788,i)
     if(detail&&i%3===2)bush(f,u,y-.096,v+.495,.722,.731,5,0xf2eed5,i)
   }
 }
 for(let [x,z] of [[-52.1,-17.6],[-49.3,7.7]]){
   let [u,v]=P(x,z),Y=d.ground(u,v)
   for(let i=0;i<20;i++){
     let a=TAU*i/20
     bush(f,u+1.935*Math.sin(a),Y-.162,v+1.94*Math.cos(a),1.555,.93,5,0xe8c786,i)
   }
 }
 for(let x of [-1,1]){
   for(let z of [-13,-11.791,-10.588]){
    let [u,v]=P(-77.91,-4.41+x*z)
    bush(f,u,d.ground(u,v)-.253,v,2.67,6.392,6,0xc0cdb8)
   }
 }
 g.base=base;g.drape=drape
}
