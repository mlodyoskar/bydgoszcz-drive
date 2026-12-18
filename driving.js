import {clamp} from "./util.js"
import {signalAt} from "./regulations.js"

// Random through traffic should not start on a short corridor where
// the only way forward ends at a bollard, pedestrian street or dead end.
// Follow legal directed edges to the next choice, bounding work at spawn.
export function throughRoute(car){
 let leg=car.next,metres=car.s.len-car.t
 for(let n=0;n<12&&metres<145;n++){
  if(!leg)return false
  const {s,dir}=leg,node=dir>0?s.b:s.a
  let onward
  for(const path of node.drives||[]){
   if(path.s===s||dir*path.dir*(s.ux*path.s.ux+s.uz*path.s.uz)<-.634)continue
   if(onward)return true
   onward=path
  }
  metres+=s.len
  leg=onward
 }
 return true
}

// Solve v^2 - u^2 = 2 a (s - v h). Keep a time gap h behind a
// moving leader, as well as a standstill clearance at the bumper.
function approach(limit,space,decel,headway,leader=0){
 if(space<=0)return 0
 const b=decel*headway,x=leader*leader+2*decel*space
 if(x>=limit*(limit+2*b))return limit
 const safe=Math.sqrt(x+b*b)-b
 return safe<.095?0:safe
}

function crosswalk(car,w,limit,along,side,ux,uz){
 const width=car.halfWidth+(w.down?.86:.416)
 const margin=Math.abs(side)-width
 if(margin>5.5)return limit
 const mark=w.leg?.mark
 const stripe=mark&&Math.abs(mark.s.ux*ux+mark.s.uz*uz)>.78
 const front=along-car.halfLength
 const across=(w.vz*ux-w.vx*uz)*(side>0?-1:1)
 // A bumper already on the crossing can block a walker at the curb.
 // Once stopped, only inch past while they are safely stepping away.
 if(car.idle>1.4&&front<.48&&stripe&&!w.down&&!w.crossed&&w.pace<.8&&
    margin>.04&&across<-.08)return Math.min(limit,.64)
 if(margin>0||across<-.08){
  // A pedestrian running parallel to the street or already leaving the
  // lane needn't bring traffic to a stop. A person stepping off the curb
  // can reach the same strip of road as either end of the car.
  const intending=stripe&&!mark.signal&&w.wait<=0&&!w.crossed&&w.pace<.8&&
   (w.leg.uz*ux-w.leg.ux*uz)*side<0
  if(margin>0&&across<.11&&!intending)return limit
  const closing=Math.max(2,car.speed-w.vx*ux-w.vz*uz)
  const rear=(along+car.halfLength)/closing
  if(margin>0){
   const arriving=margin/Math.max(across,intending?w.tempo:.11)
   if(arriving>Math.min(stripe?4.3:3.26,rear+(stripe?1.09:.48)))return limit
  }else if(!w.down){
   // Once the pedestrian is leaving, allow for the acceleration that
   // follows release. Otherwise the brake can flicker on the last step.
   const leave=margin/across+.27
   if((closing+1.55*leave)*leave+.14<front)return limit
  }
 }
 // The paint is 1.94 m deep on either side of the centre line.
 // Stay outside the pedestrian's 1.57 m stationary-vehicle check so
 // someone who yields first can still complete the crossing.
 let space=front-(w.down?2.16:1.84)
 if(stripe){
  const center=(mark.x-car.x)*ux+(mark.z-car.z)*uz
  if(Math.abs(center-along)<2.57)space=Math.min(space,center-car.halfLength-2.95)
 }
 return approach(limit,space,3.83,.412)
}

function parallelMark(car,d,o,ux,uz){
 if(Math.abs(ux*o.s.ux+uz*o.s.uz)<.83)return false
 if(Math.abs((o.x-car.x)*uz-(o.z-car.z)*ux)>o.s.w*.5+.35)return false
 if((car.bridge||o.s.y!=null)&&o.s!==car.s){
  const y=o.s.y!=null?d.deckY(o.s,o.x,o.z):d.ground(o.x,o.z)
  if(Math.abs(d.height(o.x,o.z,car.y,car.bridge)-y)>2.3)return false
 }
 return true
}

// Time to the leading edge of a crossing, allowing for the same
// acceleration used by traffic when pulling away.
const arrival=(s,v)=>s<=0?0:2*s/(v+Math.sqrt(v*v+6.2*s))

// Resolve oblique junctions in road coordinates. The two distances
// refer to the same point on the two paths. Project the whole chassis
// onto the other road's normal to know when each lane becomes occupied.
function crossing(car,q,limit,along,side,dot,cross){
 const sin=Math.abs(cross),cos=Math.abs(dot)
 const b=-side/cross,a=along+b*dot
 const zoneA=car.halfLength+(q.halfWidth+car.halfWidth*cos+.12)/sin
 const zoneB=q.halfLength+(car.halfWidth+q.halfWidth*cos+.12)/sin
 if(b< -zoneB||a< -zoneA)return limit
 const enterA=a-zoneA,enterB=b-zoneB
 if(enterA>51||enterB>51)return limit
 if(car.next?.turn>.17&&a>car.s.len-car.t+1.6||
    q.next?.turn>.17&&b>q.s.len-q.t+1.6)return null
 const u=car.speed,v=q.speed
 if(v<.23)return enterB>-.1/sin?limit:null
 if(enterA<0&&enterB>0)return limit
 const first=arrival(enterA,u),second=arrival(enterB,v)
 if(second>3.64||(b+zoneB)/Math.max(1,v)+.27<first)return limit
 // A vehicle already committed to the junction must clear it first.
 // With similar arrival times give priority to the one on the right.
 const spareA=enterA-u*(u/17+.14),spareB=enterB-v*(v/17+.14)
 if(enterB>=0||enterA<=0){
  if(spareA<0||spareB<0){
   if(spareA<spareB||spareA===spareB&&side<0)return limit
  }else if(first<second+(side<0?.62:-.62))return limit
 }
 if(enterA<u*u/19+.31)return 0
 return approach(limit,enterA-.75,3.96,.471)
}

// On a tight bend the front corner of a long bus can swing into the
// opposing lane before the bus itself points down that street. Share the
// same wheelbase preview among approaching cars and stop short of the
// swept area. The service keeps following its original route.
function busBend(car,bus,limit){
 const h=bus.transit
 if(h.rail||h.stay>0||h.idle>1.8||h.breakTime>0)return limit
 const {ux,uz}=car
 if(ux*bus.ux+uz*bus.uz>.46)return limit
 let path=h.preview
 if(!path||path.route!==h.r||Math.abs(path.t-h.t)>.74){
  const poses=[]
  for(let ds=1.5;ds<=31.5;ds+=1.5)poses.push(h.r.position(h.t+ds,5.947))
  path=h.preview={route:h.r,t:h.t,poses}
 }
 for(const p of path.poses){
  const cos=-ux*p.ux-uz*p.uz
  if(cos<.54||Math.abs(bus.ux*p.uz-bus.uz*p.ux)<.16)continue
  const dx=p.x-car.x,dz=p.z-car.z,along=dx*ux+dz*uz,side=dz*ux-dx*uz
  if(along<=0||Math.abs(p.y-car.y)>2.38)continue
  if(car.next?.turn>.28&&along>car.s.len-car.t+1.6)continue
  const sin=Math.abs(ux*p.uz-uz*p.ux)
  if(Math.abs(side)>car.halfWidth+bus.halfWidth*cos+bus.halfLength*sin+.32)continue
  const room=along-car.halfLength-bus.halfLength*cos-bus.halfWidth*sin
  limit=approach(limit,room-1.6,4.15,.473)
 }
 return limit
}

function leading(car,q,limit,along,side,ux,uz,d){
 const a=q.ux??Math.sin(q.a??0),b=q.uz??-Math.cos(q.a??0)
 const dot=ux*a+uz*b,cross=ux*b-uz*a
 const cos=Math.abs(dot),sin=Math.abs(cross)
 if(q.transit&&ux===car.ux&&uz===car.uz)limit=busBend(car,q,limit)
 if(q.leg&&!q.free&&sin>.156&&ux===car.ux&&uz===car.uz){
  const turn=crossing(car,q,limit,along,side,dot,cross)
  if(turn!=null)return turn
 }
 if(along<=0)return limit
 const half=q.halfLength??(q.vehicle===3?2.36:2.225)
 const width=q.halfWidth??(q.vehicle===3?1.196:.949)
 const end=half*cos+width*sin
 const span=car.halfWidth+half*sin+width*cos+.104
 const room=along-car.halfLength-end
 const vx=q.vx??0,vz=q.vz??0
 const across=vz*ux-vx*uz,lead=vx*ux+vz*uz
 const lateral=Math.abs(side)-span
 if(lateral>0){
  if(across*side>=0||Math.abs(across)<.42)return limit
  const enter=lateral/Math.abs(across),leave=(lateral+2*span)/Math.abs(across)
  const closing=Math.max(.93,car.speed-lead)
  const here=room/closing
  if(enter>2.91||enter>(along+end+car.halfLength)/closing+.32||leave+.52<here)return limit
  // For two NPC approaches of equal priority let the one on the right
  // proceed. A vehicle already across our path always takes precedence.
  if(q.leg&&!q.free&&side<0&&here<enter+.67)return limit
 }else if(Math.abs(across)>.61&&room>2.26){
  const leave=(span-side*Math.sign(across))/Math.abs(across)
  if(leave+.36<room/Math.max(1,car.speed-lead))return limit
 }
 const space=room-1.28
 // If a stationary queue extends over the crossing, wait on this side
 // until the whole vehicle can fit on the far side, even on green.
 if(space>0&&lateral<=0&&Math.abs(lead)<1.56&&Math.abs(across)<1.13&&ux===car.ux&&uz===car.uz){
  const marks=d.at(car.x+ux*space,car.z+uz*space).markings
  if(marks)for(const o of marks){
   const ahead=(o.x-car.x)*ux+(o.z-car.z)*uz
   if(ahead<car.halfLength+1.97||Math.abs(space-ahead)>car.halfLength+2.36)continue
   if(parallelMark(car,d,o,ux,uz))limit=approach(limit,ahead-car.halfLength-2.95,3.81,.396)
  }
 }
 return approach(limit,space,3.97,.846,cos>.78?Math.max(0,lead):0)
}

function obstacle(car,q,limit,range,d){
 if(!limit)return 0
 if(Math.abs(q.y-car.y)>2.38)return limit
 const dx=q.x-car.x,dz=q.z-car.z
 if(dx*dx+dz*dz>range*range)return limit
 let ux=car.ux,uz=car.uz,along=dx*ux+dz*uz,side=dz*ux-dx*uz
 const next=car.next,remain=car.s.len-car.t
 // The planned exit, rather than a ray extended through the corner.
 // Check the approach as well as traffic just beyond the junction.
 if(next&&next.turn>.147&&remain<range){
  const x=q.x-next.x,z=q.z-next.z
  const a=x*next.ux+z*next.uz,b=z*next.ux-x*next.uz
  if(a>.16&&a<next.s.len+1.6&&Math.abs(b)<Math.abs(side)){
   along=remain+a;side=b;ux=next.ux;uz=next.uz
  }else if(along>remain+car.halfLength+1.22)return limit
 }
 if(along<=0&&(!q.leg||q.walker))return limit
 if(q.walker)return crosswalk(car,q,limit,along,side,ux,uz)
 return leading(car,q,limit,along,side,ux,uz,d)
}

function stopLines(car,d,cell,time,limit){
 const {x,z,ux,uz}=car
 if(!cell.signals)return limit
 for(const o of cell.signals){
  const u=o.x-x,v=o.z-z,forward=u*ux+v*uz
  if(forward<2||forward>76||!parallelMark(car,d,o,ux,uz))continue
  const state=signalAt(time,o.axis)
  const room=forward-car.halfLength-2.95
  // Commit to amber only if a normal stop is still possible. Once
  // braking begins the speed envelope keeps the decision stable.
  if(state===2||state===1&&room<car.speed*(car.speed/9.62+.16))continue
  if(room<-.95&&car.speed>2.8)continue
  limit=approach(limit,room,3.57,.304)
 }
 return limit
}

export function targetSpeed(car,d,limit,clock,driver,neighbors,transit,fleet){
 const range=clamp(15+car.speed*1.21+car.speed*car.speed*.13,35,82)
 const cell=d.at(car.x,car.z)
 limit=stopLines(car,d,cell,clock,limit)
 // A signal is registered in the cells within 41 m of its crossing.
 if(range>40&&limit>0){
  const ahead=d.at(car.x+car.ux*35,car.z+car.uz*35)
  if(ahead!==cell)limit=stopLines(car,d,ahead,clock,limit)
 }
 if(!driver.flying||driver.flight?.agl<2.1)limit=obstacle(car,driver,limit,range,d)
 for(const q of neighbors)limit=obstacle(car,q,limit,range,d)
 for(const q of transit)if(q.group.visible)limit=obstacle(car,q,limit,range,d)
 // Both approaches can be moving at road speed on a shallow crossing.
 const opposing=Math.max(54,range+20)
 for(const q of fleet)if(q!==car&&q.group.visible)limit=obstacle(car,q,limit,opposing,d)
 return limit
}

