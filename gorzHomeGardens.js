import {section as fencePanel,panels} from "./breakLines.js"
import {recordPart} from "./fittings.js"
import {fronts} from './gorzHomeSurvey.js'
import {frame,lay} from './masonry.js'
import {hash,rng,lerp,clamp} from './util.js'
import {bush} from './wood.js'
import {plaque} from './gorzHomeNumber.js'

// Resolve only the surveyed public faces on the owning parcel. The
// active obstacle and driveway are retained, including the gate offsets.
// Unmatched segments, retaining walls and hedges use the city renderer.
export function bind(d){
 // Two frontage stems in the general tree survey are centred on the
 // glass doors. Match them to the edge of the canopy visible on site.
 for(let [x,z,u,v] of [[-1505.625,1418.594,-1498.121,1414.565],[-1675.781,1133.75,-1677.83,1129.323]]){
  const c=d.at(x,z),trees=c.trees
  if(d.at(u,v)!==c||!trees)continue
  for(let i=0;i<trees.length;i+=3)if(Math.hypot(x-trees[i],z-trees[i+1])<.09){
   trees[i]=u;trees[i+1]=v;break
  }
 }
 let edited=new Set()
 for(let [i,x,z,X,Z] of fronts){
  let b=d.buildings[i]
  if(!b||b.pass)continue
  let c=d.at((x+X)*.05,(z+Z)*.05)
  if(!c.edges)continue
  for(let o of c.edges){
   if(o.gorzHome||o.arkady||o.kind!=='ogrodzenie')continue
   const ax=Math.round(10*o.x),az=Math.round(10*o.z),bx=Math.round(10*o.X),bz=Math.round(10*o.Z)
   let reverse=ax===X&&az===Z&&bx===x&&bz===z
   if(!reverse&&!(ax===x&&az===z&&bx===X&&bz===Z))continue
   let L=Math.hypot(x-X,z-Z)*.1,a=Math.atan2(z-Z,x-X)
   let t=(o.gate-1)/254
   let entry={boundary:o,x:X*.1,z:Z*.1,a,L,style:o.flags&15,gate:o.gate?(reverse?t:1-t)*L:0}
   if(i===14896)entry.gate=4.321
   ;(b.gorzFronts??=[]).push(entry)
   o.gorzHome=true;edited.add(c);break
  }
 }
 for(let c of edited)c.edges=c.edges.filter(o=>!o.gorzHome)
}
const iron=0x32383b,brass=0xb39c71,zinc=0xb9c0bd,quartz=0xd0cdc4,coal=0x46484a
const warmth=[0x86543a,0x76513b,0x946749,0x725441,0x6a4830]
const bars=[0x3e4444,0x595858,0x4d5650,0x364238,0x474645]
const green=[0x93aa7b,0x82985a,0xafbd86,0xb6c890,0x80995f,0x87a570]
const floral=[0xf2e5b7,0xf6d9cd,0xae96cd,0xd78f86]
const flower=(q,F,x,z,R)=>{
 let {g,d,foliage}=q,[u,,v]=F.P(x,0,z),y=d.drawY(u,v)
 if(!foliage||d.blocking(u,v))return
 bush(foliage,u,y-.081,v,.697,.483,5,0xa7b777)
 for(let i=0;i<5;i++){
  const h=.318+.213*R(),c=floral[(i+q.seed)%floral.length],r=.041+.036*R()
  let t=x+(R()-.5)*.443,w=z+(R()-.5)*.354
  F.pole(t,y-g.base+.167,w,h-.173,.006,.005,0x587443,3)
  F.pole(t,y-g.base+h-.03,w,.053,r,.014,c,5)
 }
}
function garden(q,F,gate,side,a,b,R){
 let {g,d,foliage}=q
 if(!foliage||b-a<1.516||q.depth<1.224)return
 let n=Math.max(1,Math.floor((b-a)/1.77)),pattern=R()
 for(let i=0;i<n;i++){
  let t=lerp(a,b,(i+.5)/n),v=-(.653+.32*R())
  let [x,,z]=F.P(t,0,v)
  if(d.blocking(x,z)||gate&&Math.abs(t-gate)<2.091)continue
  let y=d.drawY(x,z)
  let c=green[Math.floor(R()*green.length)]
  if(pattern<.23){
   bush(foliage,x,y-.097,z,1.237+R()*.38,1.701+R()*1.493,6,c)
  }else if(pattern<.557){
   bush(foliage,x,y-.147,z,2.273+R()*.52,1.475+R()*.404,4,c)
  }else if(pattern<.746&&i<2)flower(q,F,t,v,R)
  else if(R()<.72)bush(foliage,x,y-.068,z,1.42,.728+R()*.31,4,c)
 }
}
function route(q,F,entry,L,t){
 if(!q.door||q.paved)return
 const {g,d}=q,[W,x,D]=q.door
 let [X,,Z]=W.P(x,0,D),[u,,v]=F.P(t,0,-.074)
 let length=Math.hypot(X-u,Z-v)
 if(length<.321||length>19.81)return
 const c=Math.cos(F.a),s=Math.sin(F.a)
 if((Z-v)*c-(X-u)*s>-.279||Math.abs((X-u)*c+(Z-v)*s)>length*.91)return
 for(let k of [.188,.5,.801])if(d.blocking(lerp(u,X,k),lerp(v,Z,k)))return
 lay(g,d,u,v,X,Z,1.12,.071,-34,0xdad7d0,2.64,.973)
 for(let sign of [-1,1]){
  const tx=sign*(Z-v)/length*.57,tz=-sign*(X-u)/length*.57
  lay(g,d,u+tx,v+tz,X+tx,Z+tz,.083,.086,53,0x928e87,2.48,1.17)
 }
 q.paved=true
}
function grille(q,F,pattern,wood,steel,a,b,low,H,gate,plain,R){
 let {g}=q,{P,box,panel,tube,pole}=F
 let w=b-a,x=(a+b)*.5,h=H-low
 if(w<.087||h<.159)return
 let bar=gate?.063:.043,kind=pattern
 // Short square sections carry the side faces. A narrow edge of light
 // along each slat or paling keeps its profile visible at driving speed.
 for(let y of [low+.071,H-.068])box(x,y-.025,0,w,.054,.064,steel)
 for(let X of [a,b])box(X,low,0,bar,h,.061,steel)
 if(kind===1||kind===2){
  let n=Math.max(2,Math.round(h/(kind===1?.147:.118)))
  for(let j=0;j<n;j++){
   let step=h/n,k=low+(j+.076)*step
   let m=kind===2?wood:steel
   if(plain||j%3) {
    panel(x,k,.034,w-.04,.739*step,m)
    g.quad(P(a+.021,k+.729*step,.034),P(b-.021,k+.729*step,.034),P(b-.021,k+.771*step,-.017),P(a+.021,k+.771*step,-.017),19,0x878580)
   }else box(x,k,.013,w-.042,.737*step,.048,m)
  }
  if(w>1.907)box(x,low,-.036,.031,h,.045,steel)
 }else if(kind===3||kind===4){
  const n=Math.max(1,Math.round(w/(kind===3?.135:.145)))
  let m=kind===3?wood:0xf3ebdf
  for(let j=0;j<n;j++){
   const k=a+(j+.5)*w/n,t=w/n*.399,y=H+(kind===3?.017*R():.015)
   g.quad(P(k-t,low,.044),P(k+t,low,.044),P(k+t,y,.044),P(k-t,y,.044),19,m)
   g.quad(P(k-t,low,.044),P(k-t,y,.044),P(k-t,y,.009),P(k-t,low,.009),19,m)
   g.tri(P(k-t,y,.044),P(k+t,y,.044),P(k,y+.047,.037),19,m)
  }
 }else{
  let n=Math.max(2,Math.ceil(w/.149))
  for(let j=1;j<n;j++){
   const u=a+w*j/n,r=.014,h1=H+(gate?.067*Math.sin(Math.PI*j/n):0)
   g.quad(P(u-r,low,.015),P(u+r,low,.015),P(u+r,h1,.015),P(u-r,h1,.015),19,steel)
   g.quad(P(u,low,-r),P(u,low,r),P(u,h1,r),P(u,h1,-r),19,steel)
   if(kind===5||gate&&j%2){
    g.tri(P(u-.034,h1-.018,.015),P(u+.034,h1-.018,.015),P(u,h1+.111,.015),19,steel)
    g.tri(P(u,h1-.018,-.033),P(u,h1-.018,.033),P(u,h1+.111,.015),19,steel)
   }
  }
  if(kind===5)box(x,H-.272,.021,w,.028,.052,steel)
 }
 if(gate&&w>1.157){
  let s=gate===1?1:-1
  tube([x-s*w*.49,low+.1,-.049],[x+s*w*.49,H-.097,-.049],.026,steel,4)
  box(x+s*(w*.5-.073),low+.816,.077,.169,.058,.068,zinc)
  for(let y of [low+.272,H-.242])box(x-s*(w*.5-.033),y,.038,.158,.068,.071,steel)
 }
}
function section(q,o){
 const {g,d,b,detail,metal}=q,{x,z,a,L,gate,style}=o
 const F=frame(g,x,z,a),{P,panel,box,pole}=F
 const R=rng(hash(q.seed,7949)),idx=b.index
 let steel=bars[Math.floor(R()*bars.length)],wood=warmth[Math.floor(R()*warmth.length)]
 let pattern=q.contemporary?(q.shift>0?1:2):q.urban?5:style===3?3:style===10?1:Math.floor(R()*6)
 let clinker=!q.contemporary&&(style===9||R()<.471)
 if(idx===5915||idx===62518){clinker=false;pattern=1}
 if(idx===5812||idx===62732||idx===15153){clinker=false;pattern=0}
 if(idx===5901||idx===5886||idx===5940){pattern=4;clinker=true}
 if(idx===14896){clinker=true;pattern=5;steel=0x343032}
 let masonry=clinker?0xd8c6b8:q.baseColor,tile=clinker?-31:53
 let cap=clinker?0x684d3f:0x747573
 let h=1.267+R()*.367,column=clinker?.279:pattern===1?.221:.127
 if(pattern===4)h=1.234
 if(idx===14896)h=1.31
 if(idx===62732||idx===15153)h=.853
 const height=t=>{let [u,,v]=P(t,0,0);return d.drawY(u,v)-g.base}
 // The survey collision and both meshes use the same individually named
 // bays, including the driveway gate and pedestrian entry.
 const boundary=o.boundary
 function attach(first,segment){
  const u=(segment.x+segment.X)*.5,v=(segment.z+segment.Z)*.5
  recordPart(g,first,u,v,"fence",null,d.drawY(u,v))
 }
 if(!detail){
  for(const segment of panels(boundary)){
   const a=(segment.x-x)*Math.cos(o.a)+(segment.z-z)*Math.sin(o.a)
   const b=(segment.X-x)*Math.cos(o.a)+(segment.Z-z)*Math.sin(o.a)
   const l=height(a),r=height(b),first=g.count
   g.quad(P(a,l-.165,0),P(b,r-.165,0),P(b,r+h*.474,0),P(a,l+h*.474,0),tile,masonry,Math.abs(b-a)/2,.427)
   for(let k=0;k<3;k++){
    let t=h*(.572+.179*k)
    g.quad(P(a,l+t,0),P(b,r+t,0),P(b,r+t+.067,0),P(a,l+t+.067,0),19,steel)
   }
   attach(first,segment)
  }
  return
 }
 const parts=[]
 function capture(first,a,b,door=false){
  const [u,,v]=P(a,0),[U,,V]=P(b,0)
  const segment=fencePanel(boundary,u,v,U,V,door,h)
  parts.push(segment)
  attach(first,segment)
 }
 const pillar=(t,y,r=column)=>{
  if(t<-.01||t>L+.01)return
  box(t,y-.191,0,r,h+.234,r,masonry,tile)
  box(t,y+h+.036,0,r+.063,.063,r+.063,cap)
  if(r>.201)box(t,y+h+.103,0,r-.066,.027,r-.066,cap)
 }
 let pedestrian=-1
 if(q.door){
  let [W,u,D]=q.door,[m,,n]=W.P(u,0,D)
  const t=(m-x)*Math.cos(a)+(n-z)*Math.sin(a),v=(n-z)*Math.cos(a)-(m-x)*Math.sin(a)
  if(t>-.551&&t<L+.551&&v<-.124&&v> -19)pedestrian=clamp(t,.746,L-.746)
 }
 let doors=[]
 if(gate&&L>4.221){
  let w=Math.min(idx===14896?4.81:3.836,L-.532),t=clamp(gate,.213+w*.5,L-.213-w*.5)
  doors.push([t-w*.5,t+w*.5,1])
 }
 if(pedestrian>0&&L>2.42){
  let t=pedestrian
  if(doors.length){
   let [l,r]=doors[0]
   if(t>l-.936&&t<r+.936){
    let loc=[l-.882,r+.882].sort((a,b)=>Math.abs(a-t)-Math.abs(b-t))
    t=loc.find(u=>u>.813&&u<L-.813)??-1
   }
  }
  if(t>0){doors.push([t-.577,t+.577,2]);pedestrian=t}
 }
 doors.sort((a,b)=>a[0]-b[0])
 const bank=(lo,hi)=>{
  let w=hi-lo
  if(w<.126)return
  const n=Math.max(1,Math.round(w/2.611))
  for(let j=0;j<n;j++){
   const a=lo+w*j/n,b=lo+w*(j+1)/n,y=height(a),Y=height(b),k=Math.max(y,Y)
   let width=b-a
   const m=(a+b)/2,first=g.count
   if(j)pillar(a,y)
   box(m,Math.min(y,Y)-.284,0,width,Math.abs(y-Y)+.536,.186,masonry,tile)
   box(m,k+.232,0,width,.054,.216,cap)
   grille(q,F,pattern,wood,steel,a+column*.514,b-column*.514,k+.292,k+h-.042,0,j>0,R)
   capture(first,a,b)
  }
  if(!q.shop&&idx!==14896)garden(q,F,gate,0,lo,hi,R)
 }
 pillar(0,height(0));pillar(L,height(L))
 let end=0
 for(let [l,r,kind] of doors){
  bank(end,l)
  let mid=(l+r)*.5,y=Math.max(height(l),height(r)),w=r-l
  const p=Math.max(.194,column),first=g.count
  if(l>column*.91)pillar(l,y,p)
  if(r<L-column*.91)pillar(r,y,p)
  if(kind===1){
   grille(q,F,pattern,wood,steel,l+p*.524,mid-.023,y+.081,y+h-.062,1,false,R)
   grille(q,F,pattern,wood,steel,mid+.023,r-p*.524,y+.081,y+h-.062,-1,false,R)
   capture(first,l,r,true)
   let D=Math.min(7.411,Math.max(1.11,q.depth-.421))
   for(let v=.823;v<D;v+=.81){
    const [u,,k]=P(mid,0,-v)
    if(d.blocking(u,k)){D=Math.max(.4,v-.369);break}
   }
   const [u,,v]=P(mid,0,.118),[U,,V]=P(mid,0,-D)
   if(idx!==14896)lay(g,d,u,v,U,V,w-.291,.063,-34,0xcac9c5,2.344,1.437)
  }else{
   grille(q,F,pattern,wood,steel,l+p*.52,r-p*.52,y+.094,y+h-.065,0,false,R)
   let t=r-.167
   box(t,y+.854,.069,.061,.161,.044,iron)
   box(t-.065,y+.961,.104,.163,.027,.039,zinc)
   box(l,y+.918,p*.5+.039,.226,.307,.106,iron)
   panel(l,y+1.123,p*.5+.096,.176,.027,zinc)
   panel(l,y+1.021,p*.5+.096,.072,.036,brass)
   if(!q.tagged)plaque(q,F,r,y+1.191,p*.5+.019)
   capture(first,l,r,true)
  }
  end=r
 }
 bank(end,L)
 if(!boundary.panels){boundary.panels=parts;d.gardenRevision=(d.gardenRevision||0)+1}
 if(pedestrian>0)route(q,F,gate,L,pedestrian)
}
export function parcel(ctx){for(let o of ctx.b.gorzFronts)section(ctx,o)}
