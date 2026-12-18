import {lemara} from "./moorings.js"
import {aerodrome} from "../flightField.js"
import {surroundings} from "../people/surfaces.js"
import {walkHeight} from "../people/routes.js"
import {waterAt} from "../riverFlow.js"
import {clamp,near} from "../util.js"

const human=.263
export const turnBy=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
export function offset(p,side,ahead){
 const s=Math.sin(p.a),c=Math.cos(p.a)
 return {x:p.x+c*side+s*ahead,z:p.z+s*side-c*ahead}
}
export function parkingBox(p) {
 const ux=Math.sin(p.a),uz=-Math.cos(p.a)
 if(p.helicopter)return {x:p.x+.27*ux,z:p.z+.27*uz,ux,uz,base:p.y-1.21,long:2.05,wide:1.13,high:2.73}
 if(p.flying&&!p.winged)return {x:p.x,z:p.z,ux,uz,base:p.y-1.45,long:6,wide:.93,high:2.61}
 return {x:p.x,z:p.z,ux,uz,base:p.y,long:p.vehicle===3?2.36:2.23,wide:p.vehicle===3?1.2:.962,
  high:p.vehicle===3?3.13:p.vehicle===1?1.88:1.44}
}
// Collision normals project motion along a wall instead of cancelling the
// input. The same disk also fits between bollards and under open arcades.
export function boxContact(x,z,car,r=human){
 const a=x-car.x,b=z-car.z,along=car.ux*a+car.uz*b,side=-car.uz*a+car.ux*b
 const du=car.long+r-Math.abs(along),dv=car.wide+r-Math.abs(side)
 if(du<=0||dv<=0)return null
 const fx=du<dv?Math.sign(along||1):0,rx=du>=dv?Math.sign(side||1):0
 return {nx:car.ux*fx-car.uz*rx,nz:car.uz*fx+car.ux*rx,depth:Math.min(du,dv)}
}
function wallContact(x,z,b,r){
 const ax=x-b.x,az=z-b.z,u=clamp(b.ax*ax+b.az*az,0,b.len)
 const dx=ax-b.ax*u,dz=az-b.az*u,l=dx*dx+dz*dz,R=b.width+r
 if(l>=R*R)return null
 if(l<1e-10)return {nx:-b.az||1,nz:b.ax,depth:R}
 const length=Math.sqrt(l)
 return {nx:dx/length,nz:dz/length,depth:R-length}
}
export function footWorld(d){
 const field=aerodrome(d)
 const probe={x:0,z:0,vx:0,vz:0,down:{}}
 const lens={...probe,down:{}}
 let parked=null
 function setCar(car){parked=car&&parkingBox(car)}
 function reset(){setCar(null);probe.down.statics=lens.down.statics=null}
 function statics(x,z){
  probe.x=x;probe.z=z
  return surroundings(d,probe,0)
 }
 function slab(x,z,y){
  // d.surface resolves the *closest* deck, good for a walker in a tunnel.
  // Descending from above, also test the upper deck just before touchdown.
  let s=d.surface(x,z,y)
  if(!s.bridge&&y-s.y>1.8){
   let highest=s.y,deck
   for(const a of d.at(x,z).r){
    if(a.y==null||a.cl===9)continue
    const u=(x-a.x)*a.ux+(z-a.z)*a.uz
    if(u<-.11||u>a.len+.11||Math.abs((x-a.x)*a.uz-(z-a.z)*a.ux)>a.radius+.09)continue
    const h=d.deckY(a,x,z)
    if(h>highest&&h<=y+.3){highest=h;deck=a}
   }
   if(deck)s={...s,bridge:deck,s:deck,y:highest}
  }
  return s
 }
 function level(x,z,y=Infinity){
  const s=slab(x,z,y)
  const barge=lemara(x,z)
  const roof=Math.max(field.roof(x,z,y),barge?.depth>=0?barge.top:-Infinity)
  const onRoof=Number.isFinite(roof)&&roof>s.y+.24&&y>=roof-.45
  const road=s.s
  let river=null
  if(!s.bridge&&!onRoof&&d.at(x,z).water.length){
   const closed=road?.culvert&&near(x,z,road.x,road.z,road.X,road.Z).d<(road.w*.5+1.3)**2
   if(!closed)river=waterAt(d,x,z)
  }
  // The terrain texture is cut out inside the river, so the sampled DEM is
  // not a river bed. Give still-submerged feet clearance under the surface.
  const floor=onRoof?roof+.043:s.bridge?walkHeight(d,x,z,s.bridge):river?river.y-(river.depth??3.1):
   s.ramp||s.runway?s.y+.046:walkHeight(d,x,z,null)
  return {floor,roof:onRoof,bridge:s.bridge,runway:!!s.runway,kind:s.kind,river,top:river?river.y:floor}
 }
 function wallTop(b,x,z){
  if(isFinite(b.top))return b.top
  // At a convex corner either side of the endpoint can be outside the
  // footprint. Sample just inside the segment, then fall back to the
  // actual building's ridge if both sides miss a narrow support.
  const inset=Math.min(.072,b.len*.25)
  const u=clamp((x-b.x)*b.ax+(z-b.z)*b.az,inset,b.len-inset)
  const X=b.x+b.ax*u,Z=b.z+b.az*u
  const top=Math.max(field.roof(X+b.az*.038,Z-b.ax*.038),field.roof(X-b.az*.038,Z+b.ax*.038))
  return Number.isFinite(top)||!b.house?top:field.profile(b.house).max
 }
 function contact(x,y,z,r=human,height=1.77,ignoreCar=false){
  let best=null,step=-Infinity
  const hull=lemara(x,z)
  if(hull&&hull.depth+r>0&&y<hull.top-.15)best={...hull,depth:hull.depth+r}
  const q=statics(x,z)
  for(const seg of d.at(x,z).r)if(seg.footRails)for(const rail of seg.footRails){
   const f=clamp(((x-rail.x)*rail.ax+(z-rail.z)*rail.az)/rail.len,0,1)
   const top=rail.top+(rail.end-rail.top)*f
   if(y+height<top-1.22||y>top+.044)continue
   const h=wallContact(x,z,rail,r)
   if(h&&(!best||h.depth>best.depth))best={...h,top,rail}
  }
  for(const b of q.walls){
   if(b.low>y+height||b.top<y-.03)continue
   const h=wallContact(x,z,b,r)
   if(!h)continue
   if(b.house&&field.profile(b.house).max<y-.55)continue
   const top=wallTop(b,x,z)
   if(Number.isFinite(top)&&top<y+.115){
    if(top>step)step=top
    continue
   }
   if(!best||h.depth>best.depth)best={...h,top}
  }
  function carContact(car){
   if(y+height<car.base-.05)return
   const top=car.base+(car.high||1.52)
   const h=boxContact(x,z,car,r)
   if(!h)return
   if(y>=top-.09){step=Math.max(step,top);return}
   if(!best||h.depth>best.depth)best={...h,top}
  }
  for(const car of q.cars)carContact(car)
  if(parked&&!ignoreCar)carContact(parked)
  return {best,step}
 }
 function clear(x,y,z,ignoreCar=false){
  if(x<=-8998||x>=14198||z<=-9898||z>=8898)return false
  if(d.blocking(x,z)&&field.roof(x,z)>y+.14)return false
  return !contact(x,y,z,human,1.8,ignoreCar).best&&d.ceiling(x,z,y,1.88)>y+1.78
 }
 // Low footbridges and boardwalks have a substantial underside. A swimmer
 // may go under a tall crossing, slide along a low edge or pull onto a deck.
 function lowDeck(s,x,z){
  const airborne=!s.wet
  const clearance=Math.max(1.33,2.39-s.depth)
  let hit
  for(const seg of d.at(x,z).r){
   if(seg.y==null||seg.cl===9)continue
   const gap=d.deckY(seg,x,z)-(airborne?s.y:s.waterY)
   // Portals use a deeper girder under road decks. A level approach
   // just below the bridge must leave room for the pilot's head.
   if(airborne?gap<.052||gap>=1.78+(seg.cl<5?1.2:.88):gap>clearance||gap<-.34)continue
   const dx=x-seg.x,dz=z-seg.z
   const u=dx*seg.ux+dz*seg.uz,v=-dx*seg.uz+dz*seg.ux
   const edge=seg.radius+.55-Math.abs(v),end=Math.min(u+.39,seg.len+.39-u)
   if(edge<=0||end<=0)continue
   const forward=end<edge ? (u<seg.len*.5?-1:1):0,side=forward?0:(v<0?-1:1)
   const nx=seg.ux*forward-seg.uz*side,nz=seg.uz*forward+seg.ux*side
   if((x-s.x)*nx+(z-s.z)*nz>0)continue
   const depth=Math.min(end,edge)
   // Only the entry rim is a horizontal contact. Under a sloping span
   // the vertical ceiling takes over, never push to a distant endpoint.
   if(airborne&&depth>.276)continue
   if(!hit||depth>hit.depth)hit={nx,nz,depth}
  }
  return hit
 }
 function move(s,dx,dz,bounce=0){
  // Substeps are short enough that a thin iron railing cannot be crossed
  // between two circle tests, including during an impact from a fast car.
  let x=clamp(s.x+dx,-8998,14198),z=clamp(s.z+dz,-9898,8898)
  const high=s.mode==="ragdoll"?.69:s.mode==="swim"?1.74:1.77
  const pack=s.mode==="jetpack"
  // In level flight the helmet and heels can be over a metre apart
  // horizontally. Sweep both ends in the same short steps as the torso.
  const length=pack&&s.suit?.618*Math.max(0,Math.sin(s.pitch)):0
  const foreX=length>.14?length*Math.sin(s.a):0
  const foreZ=length>.14?-length*Math.cos(s.a):0
  const rim=s.wet||pack||s.mode==="freefall"||s.mode==="chute"
  let step=-Infinity
  if(s.y<d.ground(x,z)+155){
   for(let i=0;i<4;i++){
    const q=contact(x,s.y,z,pack?.398:human,high)
    step=Math.max(step,q.step)
    let h=q.best||(rim&&lowDeck(s,x,z))
    if(length>.14){
     const y=s.y+.42
     const front=contact(x+foreX,y,z+foreZ,.33,.978).best
     const rear=contact(x-foreX,y,z-foreZ,.306,.978).best
     if(front&&(!h||front.depth>h.depth))h=front
     if(rear&&(!h||rear.depth>h.depth))h=rear
    }
    if(!h)break
    x+=h.nx*(h.depth+.0007);z+=h.nz*(h.depth+.0007)
    const toward=s.vx*h.nx+s.vz*h.nz
    if(toward<0){s.vx-=(1+bounce)*toward*h.nx;s.vz-=(1+bounce)*toward*h.nz}
   }
  }
  const q=level(x,z,s.y)
  if(step>q.floor&&!q.river){q.floor=step+.008;q.top=q.floor}
  if(q.floor>s.y+.46&&!s.wet&&!q.river&&!s.grounded&&s.vy<=0&&s.mode!=="ragdoll"){
   // A high ledge encountered on descent is a wall, not a springboard.
   return level(s.x,s.z,s.y)
  }
  if(s.grounded&&q.floor>s.y+.46&&!s.wet)return level(s.x,s.z,s.y)
  s.x=x;s.z=z
  return q
 }
 // Check the view ray at short intervals. The camera may look over a roof
 // or underneath a bridge but may never travel through the building or deck.
 function sight(s,reach){
  if(s.agl>22)return null
  lens.x=s.x;lens.z=s.z;lens.vx=reach
  const scene=surroundings(d,lens,1)
  // The infinite-height footprint edges are already evaluated with exact
  // roof heights. Thin poles do not justify a snap zoom as they pass.
  scene.opaque??=scene.walls.filter(w=>isFinite(w.top)&&w.width>=.126)
  return scene
 }
 function occluded(x,y,z,scope,ignorePark=false){
  if(y>d.ground(x,z)+156)return false
  const hull=lemara(x,z)
  if(hull&&hull.depth>-.144&&y<hull.top+.138)return true
  if(d.blocking(x,z)&&field.roof(x,z)>y-.08)return true
  const cell=d.at(x,z)
  if(cell.water.length){
   const river=waterAt(d,x,z)
   if(river?river.y+.18>y:d.drawY(x,z)+.135>y)return true
  }else if(d.drawY(x,z)+.135>y)return true
  for(const s of cell.r){
   if(s.y==null||s.cl===9||Math.abs(y-d.deckY(s,x,z)+.32)>.689)continue
   const u=(x-s.x)*s.ux+(z-s.z)*s.uz
   if(u>=0&&u<s.len&&Math.abs((x-s.x)*s.uz-(z-s.z)*s.ux)<s.radius)return true
  }
  if(scope){
   for(const w of scope.opaque){
    if(y>w.top+.115||y<w.low)continue
    const a=x-w.x,b=z-w.z,t=clamp(w.ax*a+w.az*b,0,w.len)
    if((a-t*w.ax)**2+(b-t*w.az)**2<(w.width+.083)**2)return true
   }
   for(const q of scope.cars){
    if(y<q.base+1.655&&y>q.base&&boxContact(x,z,q,.141))return true
   }
  }
  if(parked&&!ignorePark&&y<parked.base+parked.high+.12&&y>parked.base){
   if(boxContact(x,z,parked,.15))return true
   if(parked.long===6){
    const dx=x-parked.x,dz=z-parked.z,side=Math.abs(dz*parked.ux-dx*parked.uz)
    const back=-dx*parked.ux-dz*parked.uz
    if(side<2.1&&back>-.96&&back<4.96)return true
    if(side<6.32&&Math.abs(back-.46*side)<1.42&&y<parked.base+1.98)return true
   }
  }
  return false
 }
 return {level,move,contact,clear,sight,occluded,reset,setCar,field}
}

