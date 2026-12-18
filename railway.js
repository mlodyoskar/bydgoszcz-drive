import {clamp,lerp,near} from "./util.js"
import {clearLot} from "./gardens.js"
import {lettering} from "./villaText.js"
// Both rails, the pantograph and all sections of an articulated tram use
// this profile. Ordinary train tracks have a separate gauge.
const contact=5.61
function sharing(d,s,x,z,y){
 let ok=false,best=Infinity,deck
 for(let r of d.at(x,z).r){
  if(r===s||r.cl>7)continue
  let q=near(x,z,r.x,r.z,r.X,r.Z)
  if(q.d>(r.w*.5+4.4)**2)continue
  if(r.y!=null){
    let h=d.deckY(r,x,z)
    if(Math.abs(r.ux*s.ux+r.uz*s.uz)>.85&&q.d<best&&q.d<(r.radius+2.32)**2){
     deck=h;best=q.d
    }
    if(Math.abs(y-h)>1.77)continue
  }else if(Math.abs(d.ground(x,z)-y)>1.9)continue
  if(q.d<(r.w*.5+.62)**2)ok=true
 }
 return {deck,ok}
}
function valid(d,x,z,ground){
 const c=d.at(x,z)
 if(d.hazard(x,z)||Math.abs(d.ground(x,z)-ground)>.98||!clearLot(d,x,z,.22))return false
 for(let s of c.r){
   if(s.cl===8&&!s.cycle)continue
   if(near(x,z,s.x,s.z,s.X,s.Z).d<(s.cl===9?1.742:s.w*.5+.49)**2)return false
 }
 for(let o of c.solid)if(o.X==null&&Math.hypot(o.x-x,o.z-z)<o.r+.53)return false
 return true
}
function masts(d,roads){
 const supports=[]
 for(let s of roads){
  let q=29.25-(s.offset+8.2)%29.25
  if(s.len>30&&q<2.1)q+=6
  if(s.y!=null||s.len<1)continue
  for(let k=q;k<s.len;k+=29.25){
   let x=s.x+s.ux*k,z=s.z+s.uz*k,y=d.tramY(s,x,z)
   const cell=d.at(x,z)
   if(d.ceiling(x,z,y)<y+6.833||cell.masts?.some(a=>Math.hypot(x-a.x,z-a.z)<18.1))continue
   let ends=[]
   for(let sign of [1,-1]){
     for(let v of [2.29,3.54,4.87,5.63,6.52,7.36,8.52,9.7,11.02]){
       let X=x-sign*s.uz*v,Z=z+sign*s.ux*v
       if(d.blocking(X,Z)){
         if(v>3.91)ends.push({sign,X,Z,v,y:d.ground(X,Z),wall:true})
         break
       }
       if(!valid(d,X,Z,y))continue
       ends.push({X,Z,sign,v,y:d.ground(X,Z),wall:false});break
     }
   }
   if(!ends.length)continue
   if(ends.length===1&&ends[0].wall)continue
   if(ends.length===2&&ends[1].v<ends[0].v)ends.reverse()
   if(ends[0].v<4.2&&!ends[0].wall)ends.length=1
   let m={x,z,y,ends}
   d.cover(x-19,z-19,x+19,z+19,c=>(c.masts??=[]).push(m))
   for(let a of ends)if(!a.wall)d.obstacle({x:a.X,z:a.Z,r:.134,kind:"słup trakcyjny",y:a.y})
   ;(s.wire??=[]).push(m)
   supports.push(m)
  }
 }
 d.masts=supports
}
export function attachRails(d){
 const knots=new Map(),edges=[],all=[]
 for(let s of d.segments){
  if(!s.tram||s.cl!==9)continue
  const n=Math.max(1,Math.ceil(s.len/2.36)),step=s.len/n
  let prev
  s.line=[]
  // Mostowa, south of the old bridge. The short isolated pair in the
  // cobbles is a memorial, not a live tram line. Keep it off the wire grid.
  if(s.len<6&&Math.abs((s.x+s.X)/2-77.1)<.5&&Math.abs((s.z+s.Z)/2-223.35)<.5)s.memorial=true
  else all.push(s)
  for(let j=0;j<=n;j++){
    const u=j*step,x=s.x+s.ux*u,z=s.z+s.uz*u,key=Math.round(x*100)*4000000+Math.round(z*100)
    let pt=knots.get(key)
    if(!pt){
     let ground=d.ground(x,z),y=s.y==null?ground:d.deckY(s,x,z)
     let {deck,ok}=sharing(d,s,x,z,y)
     let upper=deck!=null&&(s.y!=null||Math.abs(deck-y)<2.16)
     if(upper)y=deck
     pt={x,z,ground,y,base:y,embedded:ok,hard:upper||s.y!=null}
     knots.set(key,pt)
    }else if(s.y!=null&&!pt.hard){
     pt.hard=true;pt.base=pt.y=d.deckY(s,x,z)
    }
    if(prev)edges.push({a:prev,b:pt,l:step})
    s.line.push(pt)
    prev=pt
  }
  s.pitchStep=step
 }
 const subset=[]
 for(let e of edges)if(Math.abs(e.a.y-e.b.y)>e.l*.035){
   e.a.active=e.b.active=1
 }
 for(let i=0;i<3;i++){
   for(let j=0;j<edges.length;j++){
    const e=edges[i%2?j:edges.length-1-j],{a,b}=e
    if(a.active&&!b.active&&a.active<24)b.active=a.active+1
    if(b.active&&!a.active&&b.active<24)a.active=b.active+1
   }
 }
 for(let e of edges)if(e.a.active||e.b.active)subset.push(e)
 for(let pass=0;pass<185;pass++){
   for(let i=0;i<subset.length;i++){
    let {a,b,l}=subset[pass%2?i:subset.length-1-i]
    let dy=b.y-a.y,over=Math.abs(dy)-l*.058
    if(over<=.0001)continue
    let weight=a.hard===b.hard?.5:a.hard?.054:.946
    a.y+=Math.sign(dy)*over*weight
    b.y-=Math.sign(dy)*over*(1-weight)
   }
 }
 d.tramY=(s,x,z)=>{
  if(!s.line)return d.deckY(s,x,z)
  let t=clamp(((x-s.x)*s.ux+(z-s.z)*s.uz)/s.pitchStep,0,s.line.length-1)
  let k=Math.min(s.line.length-2,t|0)
  return lerp(s.line[k].y,s.line[k+1].y,t-k)
 }
 masts(d,all)
}
function mast(g,p){
 const {x,z,y,ends}=p
 const H=y+contact
 for(let a of ends){
   let {X,Z,wall,v}=a
   if(!wall){
    g.pole(X,Z,a.y-.31,H+.912,.137,.076,0x485254,7)
    g.pole(X,Z,a.y-.22,a.y+.621,.187,.178,0x82858a,8,53)
    g.pole(X,Z,a.y+.617,a.y+.752,.162,.151,0x30363c,6)
    g.pole(X,Z,H+.897,H+.962,.098,.069,0x2a343a,6)
   }
   if(ends.length===1){
    let ex=x+.265*(x-X)/v,ez=z+.265*(z-Z)/v
    g.bar([X,H+.29,Z],[ex,H+.245,ez],.053,0x69716f,5)
    g.bar([X,H+.828,Z],[x,H+.244,z],.024,0x3c474a,4)
    g.bar([X,H+.274,Z],[X+(x-X)*.39,H+.254,Z+(z-Z)*.39],.085,0x41413c,6)
   }else{
    g.bar([X,H+.646,Z],[x,H+.167,z],.024,0x383633,4)
    let I=u=>[lerp(X,x,u),lerp(H+.646,H+.167,u),lerp(Z,z,u)]
    g.bar(I(.124),I(.184),.073,0x40342e,6)
   }
 }
 g.pole(x,z,H-.025,H+.247,.031,.047,0x1d2121,4)
}
function mostowa(g,s,detail,d){
 const {x,z,ux,uz,len}=s
 // Use the exposed cobbles on Mostowa instead of the recessed terrain
 // mesh, following the slope separately under each flange.
 const P=(u,v,h)=>{
   let X=x+ux*(len*.5-v)+uz*u,Z=z+uz*(len*.5-v)-ux*u
   return [X,d.ground(X,Z)+h,Z]
 }
 const panel=(a,b,w,l,h,m)=>g.quad(P(a-w/2,b-l/2,h),P(a+w/2,b-l/2,h),P(a+w/2,b+l/2,h),P(a-w/2,b+l/2,h),19,m)
 const n=detail?8:1
 for(const side of [-1,1])for(let i=0;i<n;i++){
   const v=len*((i+.5)/n-.5),u=side*.5
   if(!detail){panel(u,v,.09,len,.012,0x6a6561);continue}
   panel(u,v,.137,len/n,.004,0x53463c)
   panel(u+.015*side,v,.063,len/n,.009,0x948779)
   panel(u-.033*side,v,.031,len/n,.008,0x322c25)
   panel(u+.038*side,v,.009,len/n,.011,0xb7afa4)
 }
 if(!detail)return
 // A small cast plaque aligned to the track, legible from the market.
 const brass=0xd4b478
 panel(0,0,.758,.437,.005,0x453832)
 panel(0,0,.727,.406,.008,0xb09159)
 panel(0,0,.706,.383,.011,0x514735)
 for(let sign of [-1,1])for(let end of [-1,1])panel(sign*.321,end*.158,.018,.018,.015,brass)
 panel(0,0,.45,.008,.015,brass)
 lettering(g,{P},"DAWNY TOR",0,.043,.016,.072,brass,0)
 lettering(g,{P},"MOSTOWA",0,-.116,.016,.061,brass,0)
}
export function tramway(g,s,detail,d){
 g.base=0;g.drape=null
 if(s.memorial)return mostowa(g,s,detail,d)
 const L=s.len,{ux,uz,x,z}=s
 let P=(u,y,v)=>[x+ux*u-uz*v,y,z+uz*u+ux*v]
 const points=s.line
 const long=L>23
 let start=0,end=points.length-1
 let last=[s.x,points[0].y+contact,s.z]
 for(let j=1;j<=end;j++){
  const a=points[j-1],b=points[j],u=(j-1)*s.pitchStep,t=j*s.pitchStep
  const beam=(v,w,h,k,c)=>g.quad(P(u,a.y+h,v-w/2),P(t,b.y+h,v-w/2),P(t,b.y+h,v+w/2),P(u,a.y+h,v+w/2),k,c,(t-u)/2.111,w/2.111)
  let elevated=s.y!=null||a.y>a.ground+.128||b.y>b.ground+.128
  const embedded=a.embedded||b.embedded
  if(elevated||!embedded){
    beam(0,2.978,-.024,embedded?53:52,embedded?0x918c85:0x938e8b)
    if(elevated){
     for(let v of [-1.489,1.489])g.quad(P(u,a.y-.021,v),P(t,b.y-.021,v),P(t,b.y-.514,v),P(u,a.y-.514,v),53,0xabafae,.92,.19)
     beam(0,2.972,-.52,53,0x828786)
    }
  }
  if(detail){
   if(!embedded)for(let k=Math.ceil((s.offset+u)/.706)*.706-s.offset;k<t;k+=.706){
     const y=lerp(a.y,b.y,(k-u)/s.pitchStep)
     let v=1.094
     g.quad(P(k-.103,y+.019,-v),P(k+.103,y+.019,-v),P(k+.103,y+.019,v),P(k-.103,y+.019,v),53,0x8c8580,.3,1.1)
   }
   for(let v of [-.5,.5]){
    if(embedded){
     beam(v,.162,.032,19,0x403e3d)
     beam(v-Math.sign(v)*.043,.037,.034,19,0x1b1917)
    }else beam(v,.132,.029,19,0x4c3a2f)
    beam(v,.067,.051,19,0xb7b4ab)
    if(!embedded){
     for(let e of [-.024,.024])g.quad(P(u,a.y+.008,v+e),P(t,b.y+.008,v+e),P(t,b.y+.05,v+e),P(u,a.y+.05,v+e),19,0x44332b)
    }
   }
  }else if(embedded&&j===end)for(let v of [-.5,.5])g.quad(P(0,points[0].y+.066,v-.044),P(L,b.y+.066,v-.044),P(L,b.y+.066,v+.044),P(0,points[0].y+.066,v+.044),19,0x656467)
  if((j===end||t-start>11.8)&&detail){
    let next=[b.x,b.y+contact,b.z]
    if(d.ceiling((last[0]+b.x)/2,(last[2]+b.z)/2,b.y)>b.y+contact+.13){
     g.bar(last,next,.016,0x1e2021,4)
     if(long){
       g.bar([last[0],last[1]+.502,last[2]],[b.x,next[1]+.502,b.z],.012,0x363735,4)
       g.bar(next,[b.x,next[1]+.502,b.z],.011,0x313332,3)
     }
    }
    last=next;start=t
  }
 }
 if(detail&&s.wire)for(let p of s.wire)mast(g,p)
}
