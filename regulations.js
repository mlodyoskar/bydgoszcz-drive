import {recordPart,markPart} from "./fittings.js"
import {clamp,near,hash,lerp,TAU} from "./util.js"
import {streetFrame,board} from "./signs.js"
import {clearLot} from "./gardens.js"
// Signs are at the outside of an approach, never above a lane located on
// another level. A common time base controls both the lens and the NPC.
export function signalAt(t,axis){
 const phase=(t+axis*16)%32
 return phase<12?2:phase<15?1:0
}
function lane(d,x,z,margin){
 for(let s of d.at(x,z).r){
  if(s.cl>7||s.flags&2)continue
  if(near(x,z,s.x,s.z,s.X,s.Z).d<(s.w*.5+margin)**2)return true
 }
 return false
}
function post(d,x,z,ux,uz,type,info,aux=0){
 if(lane(d,x,z,type==="median"?.084:.17)||d.hazard(x,z,true))return false
 if(type!=="median"&&!clearLot(d,x,z,.14))return false
 const c=d.at(x,z)
 for(let a of c.signs||[]){
  if((x-a.x)**2+(z-a.z)**2<(type==="street"?2.9:1.04))return false
 }
 const object={x,z,ux,uz,type,info,aux}
 ;(c.signs??=[]).push(object)
 const hit={x,z,r:type==="median"?.142:.058,kind:"znak",fragile:type==="light"?"signal":"sign"}
 object.hit=hit
 d.obstacle(hit)
 return object
}
function register(d,x,z,s,signal=false){
 d.cover(x-10,z-10,x+10,z+10,c=>{
  let arr=c.markings??=[]
  if(!arr.some(q=>Math.abs(q.x-x)<3&&Math.abs(q.z-z)<3&&Math.abs(q.s.ux*s.ux+q.s.uz*s.uz)>.85))arr.push({x,z,s,signal})
 })
}
function zebra(d,h,signal){
 let {s,x,z}=h
 const axis=Math.abs(s.ux)>Math.abs(s.uz)?1:0
 register(d,x,z,s,signal)
 if(signal){
  const traffic={x,z,s,axis}
  d.cover(x-41,z-41,x+41,z+41,c=>(c.signals??=[]).push(traffic))
 }
 for(let sign of s.flags&1?[1]:[1,-1]){
   let ux=s.ux*sign,uz=s.uz*sign
   for(let delta of signal?[2.43,4,5.25,.84]:[2.48,1.39,3.8,.61]){
    let side=s.w*.5+.71
    let a=x-uz*side-ux*delta,b=z+ux*side-uz*delta
    if(post(d,a,b,ux,uz,signal?"light":"walk",axis,s.w))break
   }
 }
}
function twin(d,x,z,s,max=13){
 let best=max*max,where
 if(!s.name)return null
 for(let o of d.at(x,z).r){
   if(o===s||!(o.flags&1)||o.name!==s.name||o.flags&18||o.cl>=5)continue
   if(o.ux*s.ux+o.uz*s.uz>-.71)continue
   let q=near(x,z,o.x,o.z,o.X,o.Z)
   if(q.d>best||q.d<((o.w+s.w)*.5-.54)**2)continue
   const gap=(q.x-x)*s.uz-(q.z-z)*s.ux
   if(gap<2.1)continue
   best=q.d;where={...q,s:o}
 }
 return where
}
function fitMedian(d,x,z,s){
 let opposite=twin(d,x,z,s,11.1)
 if(!opposite)return false
 let h=Math.sqrt(opposite.d)-(s.w+opposite.s.w)*.5
 if(h<.83||h>5.85)return false
 let u=x+s.uz*(s.w*.5+h*.5),v=z-s.ux*(s.w*.5+h*.5)
 return post(d,u,v,s.ux,s.uz,"median",h)
}
export function controlsOnStreets(d){
 const circleNodes=new Map()
 for(let s of d.segments){
   if(s.circle){circleNodes.set(s.a,s.circle);circleNodes.set(s.b,s.circle)}
 }
 for(let p of d.points){
   if(p[0]===2)continue
   let h=d.nearest(p[1],p[2])
   if(!h||h.d>20||h.s.cl>4||h.s.flags&2||h.s.track)continue
   let s=h.s
   zebra(d,h,p[0]===1)
   if(s.flags&1&&s.cl<5){
    let o=twin(d,h.x,h.z,s)
    if(!o)continue
    let along=Math.abs((o.x-h.x)*s.ux+(o.z-h.z)*s.uz)
    if(along>2)continue
    let own=d.at(o.x,o.z).p.some(item=>item!==p&&item[0]!==2&&(item[1]-o.x)**2+(item[2]-o.z)**2<32)
    if(!own)zebra(d,o,p[0]===1)
   }
 }
 const last=new Map()
 for(let s of d.segments){
  if(s.cl>4||s.flags&26||s.track)continue
  const circle=circleNodes.get(s.b)||(!(s.flags&1)&&circleNodes.get(s.a))
  if(circle){
   const f=circleNodes.get(s.b)?1:-1
   const ux=s.ux*f,uz=s.uz*f,x=f>0?s.X:s.x,z=f>0?s.Z:s.z
   let heading={ux,uz}
   let done=false
   for(let a of [5.26,4.52,6.45,7.77,9.3,11.4]){
    let off=s.w*.5+.82
    let h=post(d,x-ux*a-uz*off,z-uz*a+ux*off,ux,uz,'round',s.name)
    if(h){done=true;break}
   }
   if(s.flags&1){
    const chain=d.names.get(s.name)
    let candidate=null
    if(chain)for(let q of chain){
     if(!(q.flags&1)||q.flags&18||q.ux*ux+q.uz*uz<.71)continue
     let dx=x-q.x,dz=z-q.z
     let dist=dx*ux+dz*uz
     if(dist<8||dist>61||Math.abs(dx*uz-dz*ux)>9)continue
     for(let step=0;step<q.len;step+=2.2){
      let a=q.x+step*q.ux,b=q.z+step*q.uz
      let nearest=twin(d,a,b,q,10)
      if(!nearest)continue
      let width=Math.sqrt(nearest.d)-(q.w+nearest.s.w)*.5
      if(width<.84||width>5.11)continue
      let r=Math.hypot(a-x,b-z)
      if(r>56||candidate&&candidate.r>=r)continue
      candidate={a,b,q,r}
     }
    }
    if(candidate)fitMedian(d,candidate.a,candidate.b,candidate.q)
   }
   const off=s.flags&1?0:s.w*.25
   let a=x-ux*4.05-uz*off,b=z-uz*4.05+ux*off
   d.cover(a-6,b-6,a+6,b+6,c=>(c.yieldLine??=[]).push({x:a,z:b,ux,uz,width:s.flags&1?s.w:s.w*.5}))
   continue
  }
  if(!s.name||s.len<6.45||s.flags&4&&Math.abs(s.x)<420&&s.z<520)continue
  if(!(s.a.e.length>2||s.b.e.length>2))continue
  let prev=last.get(s.name)
  if(prev&&Math.hypot(s.x-prev.x,s.z-prev.z)<149)continue
  let atStart=s.a.e.length>2
  let k=Math.min(13.45,Math.max(5.3,s.len*.442))
  let step=atStart?k:s.len-k
  let face=atStart||s.flags&1?1:-1
  let ux=face*s.ux,uz=face*s.uz
  let side=s.w*.5+.864
  let x=s.x+s.ux*step-uz*side,z=s.z+s.uz*step+ux*side
  const exp=hash(x,z)%6
  const speed=exp<3&&s.speed<=50&&s.speed>=30&&s.speed%10===0?s.speed:0
  if(post(d,x,z,ux,uz,'street',s.name,speed))last.set(s.name,s)
 }
}
const ink=0x242729,silver=0x8e9798
export function signals(d,c,g){
 if(!c.signs)return
 g.drape=null
 for(let a of c.signs){
  const {x,z,ux,uz,type,info,aux}=a
  const {P,post,box}=streetFrame(g,x,z,ux,uz)
  g.base=d.ground(x,z)+d.kerb(x,z)-.014
  let h=type==="light"?3.71:type==="round"?3.24:type==="street"?2.929:type==="median"?1.63:2.61
  let id=d.legend.get(info)
  if(type==="street"&&!id&&!aux){
    // No plaque was allocated. Leave no invisible pole in the collision data.
    a.hit.hidden=true
    continue
  }
  a.hit.hidden=false
  const first=g.count
  post(0,0,-.17,h,type==="light"?.087:.042,silver)
  if(type==='median'){
   post(0,0,0,1.04,.159,0xffcb29,9)
   post(0,0,.72,.811,.16,0xfff6d5,9)
   board(g,P,1.373,.351,22,1)
  }else if(type==='round'){
   board(g,P,2.38,.387,23,1)
   board(g,P,3.283,.502,24,3)
  }else if(type==="street"){
   if(id){
    const w=clamp(.65+info.length*.045,1.03,1.877)
    box(0,2.713,0,.071,.282,w+.036,0xcbc8bb)
    for(let i of [-1,1]){
     g.quad(P(.053*i,2.72,w*.5*i),P(.053*i,2.72,-w*.5*i),P(.053*i,2.977,-w*.5*i),P(.053*i,2.977,w*.5*i),id,0xffffff)
    }
   }
   if(aux)board(g,P,2.246,.371,32+(aux-30)/10,1)
  }else if(type==='walk'){
    box(0,2.057,0,.062,.676,.676,silver)
    board(g,P,2.396,.335,29)
  }else if(type==='light'){
    box(0,2.297,0,.31,1.174,.444,ink)
    for(let i=0;i<3;i++){
     let y=3.276-i*.386
     box(-.23,y+.137,0,.33,.041,.368,ink)
     for(let j=0;j<12;j++){
      const pt=t=>P(-.168,y+.145*Math.sin(t),.145*Math.cos(t))
      g.tri(P(-.168,y,0),pt(j*TAU/12),pt((j+1)*TAU/12),-1-i-info*3,[0xff2717,0xffaa0b,0x04ff99][i])
     }
    }
    if(aux>=8){
     let length=aux*.46
     g.bar(P(0,3.242,0),P(0,5.871,-.17),.083,ink,6)
     g.bar(P(0,5.83,-.17),P(0,5.864,-length),.087,ink,6)
     box(0,4.459,-length,.256,1.38,.47,ink)
     for(let i=0;i<3;i++){
      let y=5.59-i*.417
      box(-.26,y+.131,-length,.313,.056,.355,ink)
      for(let j=0;j<10;j++){
       const pt=t=>P(-.169,y+.16*Math.sin(t),-length+.16*Math.cos(t))
       g.tri(P(-.169,y,-length),pt(j*TAU/10),pt((j+1)*TAU/10),-1-i-info*3,[0xff2717,0xffaa0b,0x04ff99][i])
      }
     }
    }
  }
  recordPart(g,first,x,z,a.hit.fragile)
 }
}
