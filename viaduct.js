import {clamp,lerp,near} from "./util.js"
// Bearing shelves, fluted piers and rolled girders. Heights refer to the
// deformed ground and the fitted carriageway profile independently.
export function foundations(d){
 const ways=new Map(),edges=new Map()
 for(const s of d.segments){
  if(s.fordonSpan)continue
  if(s.y==null||s.cl>=8||s.name==="Most Staromiejski"||s.r.university)continue
  if(!ways.has(s.r))ways.set(s.r,[])
  ways.get(s.r).push(s)
  if(s.a)for(let q of [s.a,s.b]){
    if(!edges.has(q))edges.set(q,[])
    edges.get(q).push(s)
  }
 }
 for(const [node,parts] of edges){
  if(parts.length!==2)continue
  const head=parts.find(s=>s.a===node),tail=parts.find(s=>s.b===node)
  if(!head||!tail||head===tail||tail.next||head.prev||tail.ux*head.ux+tail.uz*head.uz<.78)continue
  if(Math.abs(head.y-tail.Y)>.18||Math.abs(head.w-tail.w)>2.35)continue
  head.prev=tail;tail.next=head
  let w=(head.w+tail.w)/2
  head.taperStart=w;tail.taperEnd=w
 }
 function valid(x,z,y,r){
  const cell=d.at(x,z)
  if(d.ground(x,z)>y-2.85||d.blocking(x,z)||d.bore(x,z))return false
  for(let road of cell.r){
   let gap=near(x,z,road.x,road.z,road.X,road.Z)
   if(gap.d>(Math.max(1.7,road.w*.5)+r+(road.cl<5?.98:.64))**2)continue
   if(road.y==null||d.deckY(road,x,z)<y-1.6)return false
  }
  for(let o of cell.solid)if(o.kind==="filar"&&Math.hypot(x-o.x,z-o.z)<r+o.r+2)return false
  return true
 }
 for(let [r,legs] of ways){
  let last=legs.at(-1),length=last.offset+last.len
  if(legs[0].cl>4||length<17)continue
  const spacing=legs[0].name==="Most Fordoński"?45.5:length>110?33.5:24
  let count=Math.max(2,Math.round(length/spacing)),dx=length/count,prior=-30
  for(let k=1;k<count;k++){
   let at=dx*k
   for(let p of [0,.9,-.9,1.85,-1.85,3.21,-3.21,4.78,-4.78,6.11,-6.11,7.52,-7.52]){
    if(at+p<prior+10||at+p<3.41||at+p>length-3.41)continue
    let s=legs.find(q=>q.offset+q.len>=at+p)
    let u=at+p-s.offset, x=s.x+u*s.ux,z=s.z+u*s.uz,y=d.deckY(s,x,z),height=y-d.ground(x,z)
    if(height<2.8)continue
    let radius=s.w>8.6?1.012:.802
    if(!valid(x,z,y,radius))continue
    let post={x,z,y:d.ground(x,z),h:y,r:radius,kind:"filar",u}
    ;(s.piers??=[]).push(post)
    d.obstacle(post)
    prior=at+p;break
   }
  }
 }
}
const concrete=0xc6c7c7, steel=0x5d666b, bearing=0x313236,lip=0x987758
function pier(g,s,obj,detail){
 const {x,z,y,h,u,r}=obj
 const side=s.radius*.796, a=Math.atan2(s.uz,s.ux)
 const top=h-1.127
 const P=(u,y,v)=>[x+u*s.ux-v*s.uz,y,z+u*s.uz+v*s.ux]
 let base=y-1.47
 g.pole(x,z,base,top-.58,r*.994,r,concrete,detail?14:7,53)
 g.pole(x,z,top-1.14,top-.63,r,r*1.207,concrete,detail?14:7,53)
 g.block(x,top-.74,z,2*r,.8,side*2,concrete,53,a)
 for(let sign of [-1,1]){
  let half=.713*sign
  const profile=[[.68,top-1.91],[1.16,top-1.24],[side-.32,top-.691],[.68,top-.671]]
  for(let j=0;j<4;j++){
   let [v,l]=profile[j],[V,H]=profile[(j+1)%4]
   g.quad(P(-half,l,v*sign),P(half,l,v*sign),P(half,H,V*sign),P(-half,H,V*sign),53,concrete,1.15,.85)
  }
  for(let end of [-1,1])g.quad(...profile.map(([v,l])=>P(end*half,l,v*sign)),53,concrete,1.1,.8)
  const [X,,Z]=P(0,0,(side-.442)*sign)
  g.block(X,top,Z,.97,.221,.893,bearing,19,a)
  g.block(X,top+.176,Z,1.08,.162,1.17,steel,19,a)
 }
 if(!detail)return
 g.pole(x,z,y+.11,y+.298,r+.008,r+.008,0x737882,14)
 g.pole(x,z,y+.344,y+.615,r+.011,r+.011,0x31668a,14)
 if(h-y>5.3)for(let t=y+1.236;t<top-1.49;t+=1.446)g.pole(x,z,t,t+.018,r+.002,r+.002,0x96948b,14)
 g.block(x,top-.782,z,2*r+.032,.045,side*2+.047,0x999594,19,a)
}
export function lowerDeck(g,s,P,d,detail){
 for(let q of s.piers||[])pier(g,s,q,detail)
 const L=s.len,R=s.radius
 if(s.cl>4||!detail||L<.46)return
 const floor=d.ground((s.x+s.X)*.5,(s.z+s.Z)*.5)
 if(Math.max(s.y,s.Y)<floor+.847&&!s.r.university)return
 const strips=Math.max(3,Math.round(1.2*R))
 for(let i=0;i<strips;i++){
   let v=((i+.5)/strips-.5)*R*1.785
   const c=(s.cl<2||s.r.university)?0x687b82:0x9aa3a3
   g.quad(P(0,-.806,v),P(L,-.806,v),P(L,-1.071,v),P(0,-1.071,v),19,c)
   g.quad(P(0,-1.076,v-.128),P(L,-1.076,v-.128),P(L,-1.076,v+.128),P(0,-1.076,v+.128),19,steel)
 }
 for(let sign of [-1,1]){
   const v=R*sign
   g.quad(P(0,-.124,v+sign*.012),P(L,-.124,v+sign*.012),P(L,.012,v+sign*.012),P(0,.012,v+sign*.012),19,s.cl===0?0x527698:0xd9d3c7)
   g.bar(P(0,-.912,v-sign*.312),P(L,-.912,v-sign*.312),.07,0x65696a,5)
 }
 for(let j=16-s.offset%16;j<L;j+=16){
   let [x,y,z]=P(j,-.923)
   if(y-floor<2.861)continue
   let angle=Math.atan2(s.uz,s.ux)
   g.block(x,y-.22,z,.296,.341,2*R-1.739,0x969c9d,19,angle)
   for(let k of [-1,1]){
    let [u,h,v]=P(j,-1.173,k*R*.616)
    g.block(u,h,v,.197,.062,1.22,0x434a4b,19,angle)
    g.block(u,h-.022,v,.137,.037,1.136,0xffddb4,-24,angle)
    ;(g.bulbs??=[]).push({x:u,y:h,z:v,old:true})
   }
 }
}
