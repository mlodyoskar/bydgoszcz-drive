import {oldTownFloor} from "../embankment.js"
import {walkingCell} from "./space.js"
import {panels,removed} from "../breakLines.js"
import {propType} from "../fittings.js"
import {near,clamp} from "../util.js"
import {square} from "../civic.js"
import {signalAt} from "../regulations.js"

const path=s=>s.cl===8&&!s.cycle&&s.len>.24&&!s.r.bore
// The central square is an open paved area and has no road centreline.
// Use the same survey frame as the terraces, benches and planters.
const plaza=[]
const market=square(null)
for(const route of [
 [[-34,21],[-9,9],[18,-6],[36,-22]], [[-32,-21],[-9,-8],[9,1],[29,14],[38,27]],
 [[-33,-10],[-9,-8],[18,-6],[39,-4]], [[-33,11],[-9,9],[13,13],[29,14]],
 [[-21,-24],[-9,-8],[-9,9],[-16,22]], [[21,27],[13,13],[9,1],[18,-6],[22,-26]],
 [[-32,-21],[-33,-10],[-33,11],[-34,21]], [[36,-22],[39,-4],[38,27]]
]){
 for(let i=1;i<route.length;i++){
  const p=route[i-1],q=route[i]
  const [x,,z]=market.P(p[0],0,p[1]),[X,,Z]=market.P(q[0],0,q[1])
  const len=Math.hypot(X-x,Z-z)
  plaza.push({x,z,X,Z,ux:(X-x)/len,uz:(Z-z)/len,len,plaza:true})
 }
}
function ends(s,dir){
 const kerb=s.trim!=null
 const off=kerb?clamp(s.trim*.64,.49,1.08):0
 const dx=-s.uz*off,dz=s.ux*off
 return dir>0?[s.x+dx,s.z+dz,s.X+dx,s.Z+dz]:[s.X+dx,s.Z+dz,s.x+dx,s.z+dz]
}
function leg(s,dir){
 const [x,z,X,Z]=ends(s,dir)
 return {x,z,X,Z,ux:s.ux*dir,uz:s.uz*dir,length:s.len??s.L,s,dir}
}
function zebra(o,side){
 const {x,z,s}=o
 const ux=-s.uz*side,uz=s.ux*side,len=s.w+2.55
 return {x:x-ux*len*.5,z:z-uz*len*.5,X:x+ux*len*.5,Z:z+uz*len*.5,
  length:len,ux,uz,s,dir:side,mark:o}
}
export function green(mark,clock,pace=1.28){
 const s=mark.s,axis=Math.abs(s.ux)>Math.abs(s.uz)?1:0
 // Start on the opposing green phase with time left to cross.
 const latest=Math.min(24.5,32-Math.min(15,(s.w+.65)/pace))
 return !mark.signal||(signalAt(clock,axis)===0&&(clock+axis*16)%32<latest)
}
export function walkHeight(d,x,z,seg){
 if(x>64&&x<115&&z>193&&z<244){
  const floor=oldTownFloor(x,z)
  if(floor!=null)return floor+.013
 }
 if(seg?.y!=null){
  const level=d.deckY(seg,x,z)
  if(seg.sharedDeck)return level+.013
  if(seg.name==="Most Staromiejski"){
   const side=Math.abs((x-seg.x)*seg.uz-(z-seg.z)*seg.ux)
   return level+(side>seg.w*.5?.122:.021)
  }
  // Sidewalk centrelines can have independent survey heights even though
  // the mesh is merged into a crowned road bridge. Walk on its actual slab.
  if(seg.cl===8)for(const s of d.at(x,z).r){
   if(s.y==null||s.cl>=8||Math.abs(s.ux*seg.ux+s.uz*seg.uz)<.79)continue
   const u=(x-s.x)*s.ux+(z-s.z)*s.uz,side=Math.abs((x-s.x)*s.uz-(z-s.z)*s.ux)
   if(u< -1.05||u>s.len+1.05||side>s.radius+.23)continue
   const y=d.deckY(s,x,z)
   if(Math.abs(y-level)<1.9)return y+(side>s.w*.5?.122:.021)
  }
  return level+.035
 }
 return d.drawY(x,z)+d.kerb(x,z,walkingCell(d,x,z)?.lips)+.039
}
export function obstructed(d,x,z){
 const c=walkingCell(d,x,z)
 if(d.hazard(x,z,true,c))return true
 for(const o of c.solid){
  if(o.broken||o.hidden)continue
  const r=(o.r||.14)+.18
  if(o.X==null){
   if((x-o.x)**2+(z-o.z)**2>=r*r)continue
  }else if(near(x,z,o.x,o.z,o.X,o.Z).d>=r*r)continue
  // Only inspect panels after the whole run has passed the broad check.
  // Leave the sections on both sides of a freshly made gap in place.
  const parts=d.broken?.size&&panels(o)
  if(parts){
   for(const panel of parts){
    if(!removed(d,panel)&&near(x,z,panel.x,panel.z,panel.X,panel.Z).d<(panel.r+.18)**2)return true
   }
  }else if(!propType(o)||!removed(d,o))return true
 }
 return false
}
// Don't introduce a new person halfway across a live traffic lane.
function carriageway(d,x,z){
 for(const s of d.at(x,z).r){
  if(s.cl>4||s.flags&2||s.track)continue
  const dx=x-s.x,dz=z-s.z,u=dx*s.ux+dz*s.uz
  if(u<-.44||u>s.len+.44||Math.abs(dx*s.uz-dz*s.ux)>s.w*.5+.26)continue
  return true
 }
 return false
}
export function paths(d,random){
 let X=Infinity,Z=Infinity
 let nearList,midList,farList,marks,all
 function scan(x,z,reset=false){
  if(!reset&&(x-X)**2+(z-Z)**2<32**2)return
  X=x;Z=z;nearList=[];midList=[];farList=[];all=[];marks=[]
  const seen=new Set()
  const visit=s=>{
   if(seen.has(s))return
   seen.add(s)
   const spot=near(x,z,s.x,s.z,s.X,s.Z)
   if(spot.d>201**2)return
   if(spot.d<37**2)nearList.push(s)
   else if(spot.d<94**2)midList.push(s)
   else farList.push(s)
   all.push(s)
  }
  if(Math.abs(x-18)<270&&Math.abs(z-338)<270)for(const edge of plaza)visit(edge)
  d.cover(x-201,z-201,x+201,z+201,c=>{
   for(const s of c.r)if(path(s))visit(s)
   for(const s of c.lips||[])if(s.trim>.78&&s.L>3.1)visit(s)
   for(const o of c.markings||[]){
    if((x-o.x)**2+(z-o.z)**2>155**2||o.s.w>21)continue
    if(!marks.some(p=>p.s===o.s))marks.push(o)
   }
  })
  marks.sort((a,b)=>(a.x-x)**2+(a.z-z)**2-(b.x-x)**2-(b.z-z)**2)
 }
 // Imported footpaths often continue right across the marked crossing.
 // Apply the same signal when a walker arrives via one of those paths.
 function match(l){
  if(l.mark||l.s.cl!==8||l.s.y!=null)return l
  let best=3.2**2
  for(const o of d.at(l.x,l.z).markings||[]){
   const s=o.s
   if(Math.abs(l.ux*s.ux+l.uz*s.uz)>.71)continue
   const gap=(l.x-o.x)*s.uz-(l.z-o.z)*s.ux
   if(Math.abs(gap)<s.w*.5-.53||Math.abs(gap)>s.w*.5+3.2)continue
   const spot=near(o.x,o.z,l.x,l.z,l.X,l.Z)
   if(spot.d>=best||spot.t<.09)continue
   best=spot.d;l.mark=o;l.imported=true
  }
  return l
 }
 function pick(p,i,initial,valid){
  if(!all?.length)return
  const f=Math.sin(p.a),g=-Math.cos(p.a)
  for(let n=0;n<26;n++){
   let l,t
   if(i<Math.min(5,marks.length)&&n<2){
    l=zebra(marks[i],(n+i)%2?1:-1);t=0
   }else{
    let candidates=initial?(i%10<4?nearList:i%10<8?midList:farList):farList
    if(!candidates.length||n>14)candidates=all
    const s=candidates[Math.floor(random()*candidates.length)]
    if((s.len??s.L)<2.5&&n<14)continue
    l=leg(s,random()<.5?-1:1)
    t=.085+.82*random()
   }
   const x=l.x+t*(l.X-l.x),z=l.z+t*(l.Z-l.z),dx=x-p.x,dz=z-p.z
   const distance=dx*dx+dz*dz
   if(distance<6.45**2||distance>197**2)continue
   const face=dx*f+dz*g
   if(!initial&&distance<(face>0?93:28)**2)continue
   if(initial&&n<7&&i%10<4&&face<Math.sqrt(distance)*.7&&!l.mark)continue
   if(!valid(x,z)||obstructed(d,x,z))continue
   if(!l.s.plaza&&l.s.y==null&&carriageway(d,x,z))continue
   const y=walkHeight(d,x,z,l.s)
   if(!Number.isFinite(y))continue
   return {leg:match(l),x,z,y,a:Math.atan2(l.ux,-l.uz),pace:t*l.length}
  }
 }
 function continueAt(w,back=false){
  const old=w.leg
  let best,score=-Infinity
  const c=d.at(w.x,w.z),fx=Math.sin(w.a),fz=-Math.cos(w.a)
  function tryLeg(l){
   const dx=l.x-w.x,dz=l.z-w.z,gap=Math.hypot(dx,dz)
   const same=l.s===old?.s
   if(gap>(l.mark||old?.mark?3.9:l.s.trim?2.45:1.04))return
   const facing=fx*l.ux+fz*l.uz
   const rank=(same?-3:0)+(back?-1:1)*facing+.96*random()-gap*.73+(l.mark?.s?1.06:0)
   if(rank<=score||l.length<.28)return
   if(Math.abs(walkHeight(d,l.x,l.z,l.s)-w.y)>.78)return
   const test=Math.min(.99,l.length)
   if(obstructed(d,l.x+l.ux*test,l.z+l.uz*test))return
   best=l;score=rank
  }
  if(Math.abs(w.x-18)<70&&Math.abs(w.z-338)<70)for(const s of plaza){tryLeg(leg(s,1));tryLeg(leg(s,-1))}
  for(const s of c.r)if(path(s)){
   if(Math.abs(s.x-w.x)<4&&Math.abs(s.z-w.z)<4)tryLeg(leg(s,1))
   if(Math.abs(s.X-w.x)<4&&Math.abs(s.Z-w.z)<4)tryLeg(leg(s,-1))
  }
  for(const s of c.lips||[])if(s.trim>.73&&s.L>1){
   if(Math.abs(s.x-w.x)<5&&Math.abs(s.z-w.z)<5)tryLeg(leg(s,1))
   if(Math.abs(s.X-w.x)<5&&Math.abs(s.Z-w.z)<5)tryLeg(leg(s,-1))
  }
  if(!old?.mark&&!back)for(const m of c.markings||[]){
   tryLeg(zebra(m,1));tryLeg(zebra(m,-1))
  }
  if(!best&&old){
   best=old.mark&&!old.imported?zebra(old.mark,-old.dir):leg(old.s,-old.dir)
   w.wait=Math.max(w.wait,.48+random()*3.8)
  }
  if(!best)return reconnect(w)
  use(w,best)
 }
 function use(w,l){
  // Ease in from the actual position instead of teleporting to a node.
  const length=Math.hypot(l.X-w.x,l.Z-w.z)||.1
  w.leg=match({...l,x:w.x,z:w.z,length,ux:(l.X-w.x)/length,uz:(l.Z-w.z)/length})
  w.pace=0;w.check=0;w.crossed=false
 }
 function reconnect(w){
  let score=32**2,found
  const visit=s=>{
   const [x,z,X,Z]=ends(s,1)
   const spot=near(w.x,w.z,x,z,X,Z)
   if(spot.d>=score||obstructed(d,spot.x,spot.z))return
   if(Math.abs(walkHeight(d,spot.x,spot.z,s)-w.y)>1.64+Math.sqrt(spot.d)*.16)return
   if(spot.d>2)for(let f=.4/Math.sqrt(spot.d);f<1;f+=.62/Math.sqrt(spot.d)){
    if(obstructed(d,w.x+(spot.x-w.x)*f,w.z+(spot.z-w.z)*f))return
   }
   score=spot.d;found=leg(s,spot.t>.5?-1:1)
   if(spot.d>3){found.X=spot.x;found.Z=spot.z}
  }
  if(Math.abs(w.x-18)<95&&Math.abs(w.z-338)<95)for(const edge of plaza)visit(edge)
  d.cover(w.x-32,w.z-32,w.x+32,w.z+32,c=>{
   for(const s of c.r)if(path(s))visit(s)
   for(const s of c.lips||[])if(s.trim>.78&&s.L>2)visit(s)
  })
  if(found)use(w,found)
  else w.wait=2
 }
 return {scan,pick,continueAt,reconnect,availability:()=>all?.length||0}
}
