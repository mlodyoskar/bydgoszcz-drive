import * as T from 'three'
import {smooth} from './wing.js'

const vec=()=>new T.Vector3()
const ink=hex=>new T.Color(hex)
const riser=ink(0x263244),steel=ink(0x9ca6a8),line=ink(0x56636a)
const steering=ink(0xd77a32),gold=ink(0xffac20),tape=ink(0xece9d3)
const pilot=ink(0xfc5420),hem=ink(0x163658)

// A single streamed mesh for straps, cascades, brake toggles and pilot
// chute. Sample the live load tabs, even while the leading edge is folding.
export function makeLines(wing,remote){
 const geometry=new T.BufferGeometry(),cap=3*3*1360
 function attr(name){
  const b=new T.BufferAttribute(new Float32Array(cap),3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute(name,b)
  return b
 }
 const pos=attr('position'),nor=attr('normal'),rgb=attr('color')
 geometry.boundingSphere=new T.Sphere(new T.Vector3(0,4,.65),9)
 const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.name='Taśmy, galeryjki i linki sterownicze'
 const v=vec(),u=vec(),d=vec(),p=vec(),q=vec(),p0=vec(),q0=vec()
 const tangent=vec(),normal=vec()
 let head=0
 function triangle(a,b,c,color){
  tangent.subVectors(b,a)
  normal.subVectors(c,a).crossVectors(tangent,normal).normalize()
  a.toArray(pos.array,head);b.toArray(pos.array,head+3);c.toArray(pos.array,head+6)
  const end=head+9
  for(;head<end;head+=3){
   color.toArray(rgb.array,head)
   normal.toArray(nor.array,head)
  }
 }
 function strip(a,b,c,e,color){
  triangle(a,b,c,color);triangle(a,c,e,color)
 }
 // Four-sided straps or three-sided fine cords. Radius is in metres.
 function rod(a,b,r,color,flat=1){
  d.subVectors(b,a)
  if(d.lengthSq()<1e-8)return
  d.normalize()
  if(Math.abs(d.z)<.88)u.set(d.y,-d.x,0)
  else u.set(-d.z,0,d.x)
  u.normalize();v.crossVectors(d,u)
  u.multiplyScalar(r);v.multiplyScalar(r*flat)
  p0.addVectors(a,u);q0.addVectors(b,u)
  const sides=flat!==1?4:3
  for(let i=1;i<=sides;i++){
   const x=i===sides?1:sides===3?-.5:i===2?-1:0
   const y=i===sides?0:sides===3?(i===1?.866:-.866):2-i
   p.copy(a).addScaledVector(u,x).addScaledVector(v,y)
   q.copy(b).addScaledVector(u,x).addScaledVector(v,y)
   strip(p0,p,q,q0,color)
   p0.copy(p);q0.copy(q)
  }
 }
 const peak=vec(),base=vec(),a=vec(),b=vec(),c=vec(),e=vec(),f=vec(),g=vec(),h=vec()
 function dragChute(pack,open,t){
  const send=smooth(.008,.431,open),fold=1-smooth(.5,.76,open)
  if(!send||!fold)return
  const billow=smooth(.018,.138,open)*fold
  wing.at(base,9,wing.attach[1],true)
  base.lerp(pack,1-smooth(.15,.43,open))
  peak.set(.12*Math.sin(13*t)*send,7.317,1.368+.15*Math.sin(19*t))
  peak.lerp(pack,1-send)
  const r=.323*billow
  const tip=(o,angle,k)=>{
   const x=Math.cos(angle)*r*k,z=Math.sin(angle)*r*k
   o.set(x,-.57*k*k*r-z*.36,z).add(peak)
  }
  g.copy(peak);g.y-=.488*billow;g.z-=.104*billow
  g.y=Math.min(peak.y-.218*billow,Math.max(g.y,base.y+.081))
  rod(base,g,.008,hem)
  for(let i=0;i<12;i++){
   const m=2*Math.PI*i/12,n=2*Math.PI*(i+1)/12
   tip(a,m,.692);tip(b,n,.692);tip(c,n,1);tip(e,m,1)
   triangle(peak,a,b,tape)
   strip(a,b,c,e,i%3?pilot:hem)
   if(!(i%2))rod(e,g,.0045,line)
  }
 }
 const risers=[vec(),vec(),vec(),vec()]
 const shoulder=vec(),hand=vec()
 function suspension(side,s,open,land,bank){
  const id=side<0?0:1,cell=i=>id?18-i:i
  const tab=(o,i,j)=>wing.at(o,cell(i),wing.attach[j])
  const extend=smooth(.134,.414,open)
  if(!extend)return
  shoulder.copy(s.shoulders[id])
  shoulder.x+=side*.014;shoulder.y+=.045
  shoulder.lerp(s.pack,1-extend)
  hand.copy(s.hands[id])
  hand.lerp(shoulder,1-smooth(.386,.725,open))
  const release=smooth(0,.52,land)
  if(land){
   const drift=smooth(0,.93,land)
   shoulder.x+=(bank<-.08?-1.31:1.31)*drift
   shoulder.y=Math.max(.021,shoulder.y-1.42*land-5.51*land*land)
   shoulder.z-=drift*1.83
   hand.lerp(shoulder,smooth(0,.36,land))
   hand.x+=release*side*.108
  }
  const tau=remote?.0063:.0058
  for(let row=0;row<2;row++){
   const hub=risers[id*2+row]
   tab(hub,5,row*2)
   hub.lerp(shoulder,.836)
   hub.z+=row?.059:-.068
   if(land){
    hub.y=Math.max(.025,hub.y-.54*release)
    hub.z-=.36*release
   }
   rod(shoulder,hub,.021,riser,.32)
   if(!remote){
    a.lerpVectors(shoulder,hub,.907)
    rod(a,hub,.023,steel,.48)
    b.lerpVectors(shoulder,hub,.938)
    rod(a,b,.024,riser,.49)
   }
   for(let j=0;j<=8;j+=2){
    tab(a,j,row*2)
    if(remote){rod(hub,a,tau,line);continue}
    tab(b,j,row*2+1)
    c.lerpVectors(a,b,.541).lerp(hub,.316)
    rod(hub,c,tau,line)
    rod(c,a,tau*.798,line);rod(c,b,tau*.798,line)
   }
  }
  // The brake fan terminates at the toggle in the pilot's animated hand.
  // Lowering a single toggle curls that half of the wing's trailing edge.
  tab(c,3,4)
  c.lerp(hand,.357)
  a.copy(hand);b.copy(hand)
  a.x-=.056;b.x+=.056
  e.lerpVectors(hand,c,.058)
  rod(hand,c,tau*1.04,steering)
  if(land<.09&&open>.418){
   rod(a,b,.018,gold,.57)
   rod(a,e,.0085,gold);rod(b,e,.0085,gold)
  }
  for(let j=0;j<=6;j+=2){
   tab(e,j,4)
   rod(c,e,tau*.871,line)
  }
 }
 function slider(open){
  if(remote||open<.315||open>.988)return
  const descent=smooth(.325,.98,open)
  const k=.687*(1-descent)
  for(let i=0;i<4;i++){
   const corner=i===0?a:i===1?b:i===2?c:e
   wing.at(f,i<2?5:13,wing.attach[i%2?3:0])
   corner.lerpVectors(risers[i],f,k)
  }
  h.lerpVectors(a,e,.5);h.y+=.158*(1-descent)
  const fold=smooth(.815,1,open)
  if(fold){
   h.z+=fold*.132
   a.lerp(h,fold);b.lerp(h,fold);c.lerp(h,fold);e.lerp(h,fold)
  }
  triangle(a,b,h,tape);triangle(b,e,h,tape)
  triangle(e,c,h,tape);triangle(c,a,h,tape)
  rod(a,b,.012,hem);rod(b,e,.012,hem)
  rod(e,c,.012,hem);rod(c,a,.012,hem)
 }
 function update(local,open,t,land,bank,folding=false){
  head=0
  if(!land&&!folding)dragChute(local.pack,open,t)
  suspension(-1,local,open,land,bank);suspension(1,local,open,land,bank)
  if(!land)slider(open)
  geometry.setDrawRange(0,head/3)
  for(const a of [pos,nor,rgb]){
   a.clearUpdateRanges();a.addUpdateRange(0,head)
   a.needsUpdate=true
  }
  mesh.visible=!!head
 }
 return {mesh,update}
}
