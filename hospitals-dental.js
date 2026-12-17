import {elevation,coping,plant,iron,steel,glass} from "./hospitals-fabric.js"
import {light} from "./hospitals-fabric.js"
const pi=Math.PI, snow=0xefece7, alum=0x3c3937
const supports=[[-120.345,61.724],[-114.918,70.761],[-105.688,84.616],[-95.813,98.656],[-88.844,108.801]]
export function attachLink(d,F){
 let b=d.buildings[69000]
 b.origin=68.72
 b.pass=5.693
 // The footbridge crosses both exit lanes. Only the concrete piers
 // touch the ground, not the long aerial outline of the gallery.
 b.supports=supports.map(([u,v])=>{
    let B=F.compose(u,v,.966),loop=[]
    for(let [x,z] of [[-.278,-.787],[.278,-.787],[.278,.787],[-.278,.787]]){
       let [a,,b]=B.P(x,0,z)
       loop.push(a,b)
    }
    return [loop]
 })
}
export function link(g,F,detail){
 let path=[[-120.367,53.27],[-120.241,63.414],[-82.047,117.89]]
 for(let [u,v] of supports){
    let A=F.compose(u,v,.966)
    A.box(0,.448,0,.557,5.298,1.574,0xaaa79f)
    A.box(0,5.347,0,.813,.381,2.833,0xc0c0bc)
 }
 for(let i=1;i<path.length;i++){
    let [u,v]=path[i-1],[U,V]=path[i]
    let t=Math.atan2(V-v,U-u),l=Math.hypot(U-u,V-v)+.871
    let B=F.compose((U+u)*.5,(V+v)*.5,t)
    B.box(0,5.704,0,l,.613,2.936,snow)
    B.box(0,6.314,0,l,2.227,2.877,glass,-22)
    B.box(0,8.514,0,l,.699,2.94,snow)
    B.box(0,9.163,0,l+.034,.081,2.99,iron)
    g.quad(B.P(-l*.5,5.701,-1.467),B.P(l*.5,5.701,-1.467),B.P(l*.5,5.701,1.467),B.P(-l*.5,5.701,1.467),19,0xc4c4bf)
    if(!detail)continue
    for(let s of [-1,1]){
       let A=B.compose(0,1.459*s,s===1?0:pi)
       for(let j=0;j<=Math.ceil(l/1.716);j++)A.box(l*(j/Math.ceil(l/1.716)-.5),6.287,0,.047,2.276,.065,alum)
       A.box(0,6.265,0,l,.079,.123,steel)
       A.box(0,8.483,0,l,.081,.118,steel)
       A.box(0,6.884,0,l,.046,.073,iron)
    }
 }
}
export function dentistry(g,F,d,detail){
 let A=F.compose(-59.061,122.989,-.004),r=22.847,t=13.22,h=18.261
 for(let s of [-1,1]){
    for(let v of [true,false]){
       let G=A.compose(v?0:r*s,v?t*s:0,v?(s===1?0:pi):-s*pi*.5)
       let w=v?r:t,n=v?12:7
       let rows=Array.from({length:4},(_,j)=>[2.767+j*3.911,2.227,n,2.12,{columns:2,head:.207,sides:.592,ink:alum,edge:.267,shadow:0xc2bdb2}])
       elevation(g,G,-w,w,-.598,h,rows,snow,detail)
       G.panel(0,.562,.012,2*w,2.083,0xb7b5af,-34,w*.5,.552)
       if(!detail)continue
       for(let j=0;j<n;j++){
          let x=(w-.592)*(2*(j+.5)/n-1)
          if(v&&j===8&&s===1){
             for(let i=0;i<4;i++)G.panel(x,2.748+i*3.912,.029,2.19,2.321,0x6a615e)
          }
          if((j+2)%4===0)G.panel(x+.751,10.578,.026,.594,2.227,0x5a554f)
       }
    }
 }
 coping(g,A,0,h,0,2*r,2*t,0x525253)
 for(let i=0;i<2;i++){
    let u=i?7.452:-4.017
    A.box(u,1.479,t+.073,i?1.972:2.714,3.892,.15,alum)
    A.panel(u,1.674,t+.172,i?1.831:2.498,3.533,glass,-22)
    A.box(u,1.627,t+.248,.055,3.515,.113,alum)
    A.box(u,5.343,t+1.084,3.926,.219,2.508,alum)
    if(!detail)continue
    A.box(u,4.633,t+.279,2.489,.527,.103,iron)
    A.panel(u,4.684,t+.346,2.255,.414,0xffffff,d.hospitalNames.dentist)
    for(let j=0;j<3;j++)A.box(u,1.22-j*.168,t+.501+j*.365,3.648,.426,.859,0xb5b0a7)
 }
 A.box(-13.912,h,-7.285,9.681,2.016,6.294,0xe1dfd7)
 if(detail)for(let k=0;k<4;k++)plant(A,-4.051+k*5.457,h,-4.582,2,true)
}
