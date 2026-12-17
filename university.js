import {clamp,lerp,near,TAU} from "./util.js"
// Local transverse and longitudinal axes pass through the common pylon.
const X=1164.91,Z=502.17,angle=.373,U=Math.cos(angle),V=Math.sin(angle)
const P=(u,y,v)=>[X+U*u-V*v,y,Z+V*u+U*v]
const loc=(x,z)=>[(x-X)*U+(z-Z)*V,(z-Z)*U-(x-X)*V]
const teal=0x168484, tealLight=0x27958e, steel=0x9a9d9b,rail=0x909597,black=0x393e40,stay=0xe6e2d6
const radius=(v)=>lerp(11.84,10.439,clamp((v-49)/27,0,1))+3.4*clamp((-v-38)/61,0,1)
// The west and east lanes use different road ways, split at each ramp.
// Sample both survey profiles at the same chainage to locate the median.
function reference(d,indices){
 let points=[]
 for(let id of indices){
  let r=d.roads[id],coords=r[6],heights=r.deck
  for(let i=0;i<coords.length;i+=2){
    let [u,v]=loc(coords[i],coords[i+1])
    points.push({v,u,h:heights[i/2]*.01})
  }
 }
 points.sort((a,b)=>a.v-b.v)
 return v=>{
   let i=1
   while(i<points.length-1&&v>points[i].v)i++
   let a=points[i-1],b=points[i]
   let t=clamp((v-a.v)/Math.max(.00001,b.v-a.v),0,1)
   return [lerp(a.u,b.u,t),lerp(a.h,b.h,t)]
 }
}
export function attachUniversity(d){
 let west=reference(d,[3261,2001,23245,2002])
 let east=reference(d,[69,23244,2000,12448])
 const middle=v=>{
   let [u,h]=west(v),[w,k]=east(v)
   return [(u+w)*.5,Math.max(h,k)]
 }
 const center=(v,y=0,offset=0)=>{
    let [u,h]=middle(v)
    return P(u+offset,h+y,v)
 }
 const kerb=(v,sign,y=0,ds=0)=>{
   let [u,h]=(sign>0?east:west)(v)
   let w=lerp(4.709,6.43,clamp(Math.min((v+93)/12,(68-v)/12),0,1))
   return P(u+sign*(w+ds),h+y,v)
 }
 for(let id of [3261,2001,23245,2002,69,23244,2000,12448])d.roads[id].university=true
 // Pair the four northbound and four southbound road ways across lane
 // count changes. This makes the outer faces meet on the common bisector.
 for(let route of [[12448,2000,23244,69],[3261,2001,23245,2002]]){
   let last=null
   for(let id of route){
      let segments=d.segments.filter(s=>s.r===d.roads[id])
      segments.sort((a,b)=>a.index-b.index)
      let head=segments[0]
      if(last&&head&&Math.hypot(last.X-head.x,last.Z-head.z)<.25){
       last.next=head;head.prev=last
       let w=(head.w+last.w)*.5
       last.taperEnd=w;head.taperStart=w
      }
      last=segments.at(-1)
   }
 }
 const divisions=[-379,-230,-112,0,112,219,322]
 for(let j=1;j<divisions.length;j++){
  const a=divisions[j-1],b=divisions[j]
  let [x,,z]=center((a+b)*.5)
  let c=d.at(x,z);(c.university??=[]).push({a,b,center,middle,kerb})
  let last=center(a)
  for(let i=1,n=Math.ceil((b-a)/4.43);i<=n;i++){
    let pt=center(lerp(a,b,i/n))
    d.obstacle({x:last[0],z:last[2],X:pt[0],Z:pt[2],y:last[1],Y:pt[1],r:.384,kind:"bariera środkowa"})
    last=pt
  }
 }
 d.at(X,Z).pylon={kerb,center,middle}
 for(let s of [-1,1])for(let q of [-1,1]){
   let [x,,z]=P(s*(q>0?12.14:18.716),36.29,-q*10.47)
   d.obstacle({x,z,r:1.961,kind:"pylon mostu"})
 }
 // Four structural support rows, clear of the street below.
 for(let v of [-105.2,0,89.91]){
   let [u,h]=middle(v)
   for(let s of [-1,1]){
     let [x,,z]=P(u+5.109*s,0,v)
     let y=d.ground(x,z),ok=true
     for(let q of d.at(x,z).r)if(q.y==null&&q.cl<=8&&near(x,z,q.x,q.z,q.X,q.Z).d<(q.w*.5+2.128)**2)ok=false
     if(!ok||y>h-3.49)continue
     let c=d.at(X,Z)
     ;(c.pylon.footings??=[]).push({x,z,y,h})
     d.obstacle({x,z,y,r:1.072,kind:"filar"})
   }
 }
}
function light(g,C,v,detail){
 let [x,y,z]=C(v)
 let c=0x8c9395
 g.pole(x,z,y+.101,y+4.715,.104,.082,c,7)
 for(let s of [-1,1]){
   let last=C(v,4.65,.025*s)
   for(let i=1;i<=7;i++){
     let t=i/7,pt=C(v,4.65+t*5.45,s*(t*.438+2.165*t*t*t))
     g.bar(last,pt,.078-.031*t,c,detail?6:4)
     last=pt
   }
   let p=C(v,10.12,s*2.636)
   g.block(p[0],p[1],p[2],.823,.126,.383,0xb7b5ac,19,angle)
   g.block(p[0],p[1]-.036,p[2],.681,.043,.307,0xfbfbf7,-24,angle)
   ;(g.bulbs??=[]).push({x:p[0],y:p[1],z:p[2],old:false})
 }
}
// Watertight rectangular tube with small bevels and taper along its centre.
function section(g,pts,thickness,width,color=teal){
 let prev=null
 const loop=[[-.86,-1],[.86,-1],[1,-.86],[1,.86],[.86,1],[-.86,1],[-1,.86],[-1,-.86]]
 for(let j=0;j<pts.length;j++){
   let [x,y,z]=pts[j],first=pts[Math.max(0,j-1)],last=pts[Math.min(pts.length-1,j+1)]
   let dx=last[0]-first[0],dy=last[1]-first[1],D=Math.hypot(dx,dy)
   let t=j/(pts.length-1)
   let w=width*(1-.139*Math.sin(t*Math.PI)),r=thickness*(1-.21*Math.sin(t*Math.PI))
   let ring=loop.map(([a,b])=>P(x-dy/D*r*a,y+dx/D*r*a,z+w*b))
   if(prev)for(let i=0,k=7;i<8;k=i++){
     g.quad(prev[k],ring[k],ring[i],prev[i],-26,i%2?color:tealLight)
   }
   prev=ring
 }
}
function archLeg(s,e,y){
 let h=e>0?87.486:89.439,rx=e>0?19.823:13.426,ry=103.879-h
 let t=clamp((y-36.18)/(h-36.18),0,1)
 let u=lerp(e>0?12.14:18.716,rx,t)+Math.sin(Math.PI*t)*.217
 if(y>h)u=rx*Math.sqrt(Math.max(0,1-((y-h)/ry)**2))
 let v=e*lerp(-10.47,3.717,(y-36.18)/(103.879-36.18))
 return [s*u,y,v]
}
function pylon(g,detail,q){
 let {kerb,center,middle}=q
 for(let e of [-1,1]){
  let ymax=e>0?87.486:89.439
  let loop=[]
  for(let j=0;j<12;j++)loop.push(archLeg(-1,e,lerp(36.18,ymax,j/12)))
  for(let j=0,n=detail?40:23;j<=n;j++){
    let phi=j*Math.PI/n
    loop.push(archLeg(j<n/2?-1:1,e,ymax+(103.879-ymax)*Math.sin(phi)))
  }
  for(let j=11;j>=0;j--)loop.push(archLeg(1,e,lerp(36.18,ymax,j/12)))
  section(g,loop,1.176,1.397)
  for(let s of [-1,1]){
   let [x,,z]=P(s*(e>0?12.14:18.716),36.1,-e*10.47)
   g.block(x,30.75,z,4.373,5.483,4.721,0xc0baac,-34,angle)
   g.block(x,36.093,z,3.419,.213,3.827,0x939795,-25,angle)
   for(let u of [-1,1])for(let v of [-1,1]){
    let [xx,,zz]=P(s*(e>0?12.14:18.716)+u*1.479,36.3,-e*10.47+v*1.657)
    g.pole(xx,zz,36.252,36.445,.143,.126,steel,6)
   }
  }
 }
 for(let x of [-7.864,-4.183,-.276,4.162,7.877]){
    let y=103.72-14.48*(1-Math.sqrt(1-(x/13.426)**2))
    g.bar(P(x,y,-3.81),P(x,103.61-16.2*(1-Math.sqrt(1-(x/19.823)**2)),3.82),.397,0xd29543,8)
 }
 for(let u of [-1,1])for(let e of [-1,1])for(let j=1;j<=4;j++){
   let v=e*j*(e>0?18:22)
   let [x,y,z]=archLeg(u,e,82.99+j*4.254)
   let a=P(x,y,z),b=kerb(v,u,.486,-.09),gauge=.083+j*.004
   let f=t=>[lerp(b[0],a[0],t),lerp(b[1],a[1],t)-.135*Math.sin(t*Math.PI),lerp(b[2],a[2],t)]
   g.bar(f(0),f(.5),gauge,stay,detail?9:5)
   g.bar(f(.5),f(1),gauge,stay,detail?9:5)
   g.bar(f(-.011),f(.031),.197,0xbebfc0,8)
   g.bar(f(.013),f(.052),.137,0xebd2a2,7)
   g.bar(f(.953),f(.999),.158,0x47535b,7)
   g.block(b[0],b[1]-.575,b[2],.649,.721,.816,steel,-25,angle)
   if(detail)for(let i=0;i<3;i++)g.bar(f(.01+i*.009),f(.012+i*.009),.202,black,7)
 }
 for(let {x,z,y,h} of q.footings||[]){
   g.pole(x,z,Math.min(y,31)-.91,h-2.536,1.12,1.037,0xc3bb9a,11,-34)
   g.pole(x,z,h-2.536,h-1.82,1.039,1.679,0xc8bf9b,11,-34)
   g.block(x,h-2.05,z,3.204,.404,2.964,steel,53,angle)
 }
 // Cross girders at 4.4 and 4.5 m, deeper main girders following the curve.
 for(let e of [-1,1]){
   let n=e>0?20:25
   for(let j=0;j<n;j++){
      let v=e*j*(e>0?4.5:4.4),V=e*(j+1)*(e>0?4.5:4.4)
      let A=kerb(v,-1,-.601),B=kerb(v,1,-.601),C=kerb(V,1,-.601),D=kerb(V,-1,-.601)
      g.quad(A,B,C,D,53,0xcebda1,4,1)
      if(detail){
       g.quad(A,B,kerb(v,1,-1.27),kerb(v,-1,-1.27),19,0x455b58)
       g.bar(kerb(v,-1,-1.271),kerb(v,1,-1.271),.124,0x79968d,4)
      }
      for(let s of [-1,1]){
         let a=kerb(v,s,-.089),b=kerb(V,s,-.089)
         g.quad(a,b,kerb(V,s,-.667),kerb(v,s,-.667),19,0xe7833b)
         g.quad(kerb(v,s,-.58,-.08),kerb(V,s,-.58,-.08),kerb(V,s,-1.83,-.08),kerb(v,s,-1.83,-.08),19,0xe5cc90)
         g.quad(kerb(v,s,-1.832,-1.221),kerb(V,s,-1.832,-1.221),kerb(V,s,-1.831,-.079),kerb(v,s,-1.831,-.079),19,0x8d917e)
      }
   }
 }
}
export function university(g,c,detail){
 g.drape=null;g.base=0
 if(c.pylon)pylon(g,detail,c.pylon)
 for(let {a,b,center:C,middle} of c.university||[]){
   let n=Math.ceil((b-a)/(detail?2.36:7.7))
   for(let i=0;i<n;i++){
     let v=lerp(a,b,i/n),end=lerp(a,b,(i+1)/n)
     g.quad(C(v,-.291,-1.919),C(v,-.291,1.919),C(end,-.291,1.919),C(end,-.291,-1.919),48,0xb7b3b0,1,1)
     g.quad(C(v,.134,-.572),C(v,.134,.572),C(end,.134,.572),C(end,.134,-.572),53,0xcec8b7,.5,1.4)
     let p=C(v,.131)
     g.block(p[0],p[1],p[2],.116,.821,.092,rail,19,angle)
     for(let s of [-1,1]){
       let w=s*.565
       g.quad(C(v,-.354,w),C(end,-.354,w),C(end,.142,w),C(v,.142,w),53,0xcac0b2,1.731,.239)
       g.quad(C(v,.361,w*.764),C(end,.361,w*.764),C(end,.691,w*.764),C(v,.691,w*.764),19,rail)
       if(!detail)continue
       g.bar(C(v,.59,w*.838),C(end,.59,w*.838),.054,0xd7d5c7,5)
       g.bar(C(v,.361,w*.787),C(end,.361,w*.787),.043,0xa0a5a2,5)
       g.bar(C(v,.954,w*.56),C(end,.954,w*.56),.031,0x73787b,5)
       g.bar(C(v,.51,0),C(v,.491,w*.69),.056,steel,4)
       g.bar(C(v,.934,0),C(v,.94,w*.581),.047,steel,4)
       if(i%3===0)g.bar(C(v,.59,w*.921),C(v+.115,.59,w*.921),.059,0xffddb4,4)
     }
   }
   for(let v=Math.ceil((a-13.274)/30)*30+13.274;v<b;v+=30)light(g,C,v,detail)
 }
}
