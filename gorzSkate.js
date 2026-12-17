import {base,slab,skirt,technical,parkPoint,skateOrigin} from "./gorzSlope.js"
import {frame} from "./masonry.js"
import {markPart} from "./fittings.js"
import {clamp,lerp,hash,rng} from "./util.js"
// Skateplaza between Gersona and Kossaka. Profiles use the local level
// measured on the slab, independent of the four metre public terrain grid.
const oldSteel=0x6a6d71,steel=0xa7acae,edge=0x797576,brick=0xb44e31,cement=0xe0ded8
const railLocations=[
 [-2.338,2.187,8.094,.413],[-2.612,-9.207,-4.915,.493],[2.726,-9.197,-4.982,.642],[-1.331,-9.52,-4.736,.543]
]
const railEnd=[-3.664,3.664,-17.719]
export function skateBarriers(d){
 function guard(x,z,X,Z,h){
    const p=parkPoint(x,z),q=parkPoint(X,Z)
    d.obstacle({x:p[0],z:p[1],X:q[0],Z:q[1],r:.046,kind:"poręcz",height:h,fragile:"rack"})
 }
 for(let [x,z,Z,h] of railLocations)guard(x,z,x,Z,h+.148)
 const [x,X,z]=railEnd
 guard(x,z,X,z,1.311)
}
// Coated concrete, saw cuts and a continuous roll-in profile. The higher
// detail version also has exposed fasteners and chips along the coping.
function concrete(d,g,F,hi){
 const P=F.P
 const cuts=[-10.72,-9.03,-6.61,-5.51,-3.81,-2.384,-.587,1.27,3.12,3.81]
 let rows=[-17.95,-16.74]
 const steps=hi?16:6
 for(let k=1;k<=steps;k++)rows.push(lerp(-16.74,-14.287,k/steps))
 rows.push(-11.814,-9.17,-7.11,-7.09,-7.086,-6.614,-6.61,-6.148,-6.144,-4.52,-.181,-.17,2.211,4.823,8.843,11.06,14.86)
 for(let k=1;k<=steps;k++)rows.push(lerp(14.86,16.8,k/steps))
 rows.push(18.04,21.13,24.181,27.28,30.31)
 const stone=[0xdbd9d3,0xe3e1dc,0xdeddd8,0xe2dfd8,0xdedbd6]
 const vertex=(x,z,h,offset=0)=>{
   let p=P(x,h+offset,z)
   return p
 }
 function finish(xx,x0,zz,z0,index){
    const x=(xx+x0)*.5,z=(zz+z0)*.5
    const cap=(u,v)=>{
      if(x>-.587&&x<3.12&&z> -7.11&&z< -4.52)return slab(u===-.587?u+.001:u===3.12?u-.001:u,z)
      return slab(u,v)
    }
    const a=vertex(xx,zz,cap(xx,zz)),b=vertex(xx,z0,cap(xx,z0)),
      c=vertex(x0,z0,cap(x0,z0)),e=vertex(x0,zz,cap(x0,zz))
    const color=stone[index%5],scale=4.18
    g.quad(a,b,c,e,-60,color,(z0-zz)/scale,(x0-xx)/scale,(xx+12)/scale,(zz+18)/scale)
    if(!hi)return
    if([-.587,1.27,-3.81,-6.61,-9.03].includes(xx)&&z0-zz>.02)F.tube([xx,a[1]+.002,zz],[xx,b[1]+.002,z0],.0053,0x928e84,4)
    if([-16.74,-14.287,-11.814,-7.11,-4.52,-.17,2.211,4.823,8.843,11.06,14.86,16.8,18.04,21.13,24.181,27.28].includes(zz)){
      F.tube([xx,a[1]+.002,zz],[x0,e[1]+.002,zz],.0078,0x85847e,4)
    }
 }
 for(let j=1;j<rows.length;j++){
  const z=rows[j-1],Z=rows[j]
  for(let i=1;i<cuts.length;i++){
    let x=cuts[i-1],X=cuts[i]
    if(z>=18.04&&X> -6.61)continue
    if(z>=18.04&&X===-6.61)X=-6.6
    finish(x,X,z,Z,hash((x+10)*.38,z*.29))
  }
 }
 for(let z of [-7.09,-6.614,-6.148]){
    let left=-.587,right=3.12
    const y0=slab(left+.01,z-.01),y1=slab(right-.01,z-.01)
    g.quad(P(left,y0,z),P(right,y1,z),P(right,y1-.144,z),P(left,y0-.144,z),-60,0xa9a397,1.5,.055)
    F.tube([left,y0+.003,z],[right,y1+.003,z],.019,oldSteel,6)
 }
 for(let x of [-.587,3.12])for(let n=0;n<11;n++){
   const v=-7.109+n*.243
   g.quad(P(x,base(x,v),v),P(x,base(x,v+.243),v+.243),P(x,slab(x,v+.243),v+.243),P(x,slab(x,v),v),-60,cement,.15,.11)
 }
 const bank=(xs,zs,x1,z1)=>{
   const A=skirt(d,xs,zs),B=skirt(d,xs,z1),C=skirt(d,x1,z1),D=skirt(d,x1,zs)
   const k=(z1-zs)/3.17,l=(x1-xs)/3.17
   const soil=Math.abs(zs)>13+Math.abs(xs)*.39&&Math.abs(zs)<21.15-(xs+1.)*(xs+1.)*.073&&xs<4.96&&xs> -6.13
   const h=soil?.014:.009
   g.quad(P(xs,A+h,zs),P(xs,B+h,z1),P(x1,C+h,z1),P(x1,D+h,zs),soil?52:51,soil?0xb7af8d:0xf0f0b5,k,l,xs/3.17,zs/3.17)
 }
 function fill(xs,zs,x1,z1){
   const M=Math.ceil((x1-xs)/(hi?.609:1.75)),N=Math.ceil((z1-zs)/(hi?.661:1.546))
   for(let i=0;i<M;i++)for(let j=0;j<N;j++)
    bank(lerp(xs,x1,i/M),lerp(zs,z1,j/N),lerp(xs,x1,(i+1)/M),lerp(zs,z1,(j+1)/N))
 }
 fill(-12.2,-22.19,6.177,-17.95)
 fill(-12.2,-17.95,-10.72,31.72)
 fill(3.81,-17.95,6.177,18.04)
 fill(-6.6,18.04,6.177,22.58)
 fill(-6.6,22.58,-5.32,31.72)
 fill(-10.72,30.31,-6.6,31.72)
 for(let x of [-10.72,3.81])for(let k=1;k<rows.length;k++){
   let z=rows[k-1],Z=rows[k]
   if(z>=18.04&&x>0)continue
   const A=slab(x,z),B=slab(x,Z)
   g.quad(P(x,A,z),P(x,B,Z),P(x,B-.176,Z),P(x,A-.176,z),-60,0xa6a198,(Z-z)*.5,.1)
 }
 for(let v of [-16.74,16.8]){
  const y=slab(-3.81,v),Y=slab(3.81,v)
  F.tube([-3.81,y-.006,v],[3.81,Y-.006,v],.035,steel,hi?9:5)
 }
}
function funbox(g,F,hi){
 const {P,tube}=F
 // Angled ledges are constructed as solids following the slab crossfall.
 function volume(x,z,X,Z,h,H,material=brick){
   let a=base(x,z),b=base(X,z),c=base(X,Z),e=base(x,Z)
   const A=P(x,a+h,z),B=P(X,b+h,z),C=P(X,c+H,Z),D=P(x,e+H,Z)
   g.quad(A,D,C,B,-60,cement,(Z-z)/3,(X-x)/3)
   const cap=[A,B,C,D],low=[P(x,a-.014,z),P(X,b-.014,z),P(X,c-.014,Z),P(x,e-.014,Z)]
   for(let j=0;j<4;j++){
    const u=(j+1)%4,v=cap[j],t=cap[u]
    g.quad(low[j],low[u],t,v,-37,material,Math.hypot(v[0]-t[0],v[2]-t[2])/2,.254)
    if(j%2&&Math.min(h,H)>.14){
     const m=[v[0],v[1]-.042,v[2]],n=[t[0],t[1]-.042,t[2]]
     g.bar(v,t,.019,steel,hi?7:4)
     g.bar(m,n,.011,oldSteel,4)
    }
   }
 }
 volume(.023,2.212,.782,8.848,.293,.293)
 volume(2.875,2.212,3.664,8.848,.612,.612)
 volume(.782,2.212,1.817,3.813,.008,.253)
 volume(.782,3.813,1.817,8.848,.253,.253)
 volume(1.817,2.212,2.875,7.164,.253,.253)
 volume(1.817,7.164,2.875,8.848,.253,.008)
 volume(-5.384,2.212,-4.803,2.897,.013,.274,0xd1d2cd)
 volume(-5.384,2.897,-4.803,7.392,.274,.274,0xb7b9b6)
 volume(-5.384,7.392,-4.803,8.096,.274,.014,0xd1d2cd)
 volume(-1.156,-8.378,-.58,-7.086,.764,.764,0xae573e)
 volume(-1.156,-7.086,-.58,-4.743,.764,.338,0xae573e)
 if(!hi)return
 // Scratch lines in the coating along grind surfaces.
 const r=rng(87079)
 for(let [x,h,s] of [[.023,.293,-1],[.782,.293,1],[2.875,.612,-1],[3.664,.612,1]]){
  for(let i=0;i<43;i++){
   const z=2.22+r()*6.31,top=base(x,z)+h-.012-r()*.11
   const u=x+.005*s
   tube([u,top,z],[u,top+r()*.011,z+.024+r()*.24],.003+r()*.006,r()>.36?0x633f32:0xc2b7a5,3)
  }
 }
}
function metal(g,F,hi){
 const {box,tube,pole}=F
 function rail(x,z,Z,h){
  const first=g.count
  let k=(Z-z)>5?4:3
  const H=t=>slab(x,t)+h
  for(let j=0;j<=k;j++){
    let v=lerp(z,Z,j/k),y=slab(x,v)
    pole(x,y-.014,v,h+.006,.026,.026,steel,hi?8:4)
    if(hi)pole(x,y,v,.027,.063,.057,oldSteel,8)
    if(j){
      let a=lerp(z,Z,(j-1)/k)
      tube([x,H(a),a],[x,H(v),v],.032,steel,hi?10:5)
    }
  }
  markPart(g,first,F,x,(z+Z)*.5,"rack",null,H((z+Z)*.5)-h)
 }
 for(let q of railLocations)rail(...q)
 const [x,X,z]=railEnd,start=g.count
 for(let j=0;j<=4;j++){
   let u=lerp(x,X,j*.25),y=slab(u,z)
   pole(u,y,z,1.116,.032,.031,oldSteel,8)
 }
 for(let h of [.111,1.104])tube([x,slab(x,z)+h,z],[X,slab(X,z)+h,z],.029,oldSteel,6)
 if(hi)for(let k=1;k<52;k++){
  const u=lerp(x,X,k/52)
  pole(u,slab(u,z)+.108,z,.993,.011,.011,edge,4)
 }
 markPart(g,start,F,(x+X)*.5,z,"rack",null,slab(0,z))
}
// Hand-drawn, layered angular tags follow the curved concrete. Their
// outlines are world geometry, so the marks foreshorten with the ramp.
function tags(g,F){
 const paths=[
  [[.16,.83],[.33,.26],[.81,.16],[.58,.44],[.28,.53],[.91,.73],[.42,.91],[.06,.39]],
  [[.95,.15],[1.41,.4],[1.82,.21],[1.44,.55],[1.18,.88],[.99,.56],[1.66,.77]],
  [[1.94,.76],[2.16,.22],[2.65,.42],[2.34,.59],[2.15,.88],[2.59,.78]],
  [[2.74,.22],[3.35,.8],[2.79,.74],[3.5,.16]],
  [[3.46,.86],[3.76,.18],[3.88,.75],[4.3,.28],[4.18,.89]]
 ]
 function ink(direction,X,W,main,accent){
  const P=(u,v,b)=>{
    const x=X+direction*u*W,z=direction*(15.633+v*.927)
    return F.P(x,slab(x,z)+b,z-b*direction*.69)
  }
  for(let [r,c,b] of [[.113,0x29354a,.014],[.086,main,.019],[.054,accent,.024]]){
   for(let path of paths){
    for(let i=1;i<path.length;i++){
     let [x,z]=path[i-1],[u,v]=path[i],a=Math.atan2(v-z,u-x)
     let dx=r*Math.sin(a),dz=r*Math.cos(a)
     for(let j=0;j<5;j++){
      let m=lerp(x,u,j/5),n=lerp(z,v,j/5),M=lerp(x,u,(j+1)/5),N=lerp(z,v,(j+1)/5)
      g.quad(P(m+dx,n-dz,b),P(m-dx,n+dz,b),P(M-dx,N+dz,b),P(M+dx,N-dz,b),19,c)
     }
    }
   }
  }
 }
 ink(1,-2.28,1.189,0x304267,0x8db5df)
 ink(-1,2.74,1.492,0xa05f84,0xcca3b2)
}
export function plaza(g,d,hi){
 const F=frame(g,...skateOrigin)
 g.base=0;g.drape=null
 concrete(d,g,F,hi)
 funbox(g,F,hi);metal(g,F,hi)
 if(hi)tags(g,F)
}

