import {clamp} from "../util.js"
import {obstructed,walkHeight} from "./routes.js"

// Only probe the pavement when there is an actual conflict. Check the
// route to the landing point, including a curb or a bridge edge, then
// check the space the neighbouring walkers and vehicles will occupy.
function room(w,env,car,ux,uz,length){
 const {d,traffic,walkers}=env
 const deck=w.leg?.s?.y!=null?w.leg.s:w.deck
 const steps=Math.ceil(length/.30)
 for(let i=1;i<=steps;i++){
  const t=length*i/steps,x=w.x+t*ux,z=w.z+t*uz
  if(obstructed(d,x,z)||Math.abs(walkHeight(d,x,z,deck)-w.y)>.39)return false
 }
 const x=w.x+ux*length,z=w.z+uz*length,eta=.11+length*.43
 for(const o of walkers){
  if(!o||o===w||Math.abs(w.y-o.y)>1.45)continue
  const dx=o.x-w.x,dz=o.z-w.z
  const along=dx*ux+dz*uz
  if(along>.04&&along<length+.3&&Math.abs(dx*uz-dz*ux)<(o.down?.71:.43))return false
 }
 for(const o of traffic){
  if(o===car||Math.abs(o.y-w.y)>1.96)continue
  const a=o.ux??Math.sin(o.a),b=o.uz??-Math.cos(o.a)
  const toX=x-o.x,toZ=z-o.z
  const speed2=o.vx*o.vx+o.vz*o.vz
  const time=clamp((toX*o.vx+toZ*o.vz)/(speed2||1),.6*eta,Math.max(1.47,eta+.48))
  const dx=toX-o.vx*time,dz=toZ-o.vz*time
  const width=o.halfWidth??(o.vehicle===3?1.196:.949)
  const long=o.halfLength??(o.vehicle===3?2.36:2.225)
  if(Math.abs(dx*a+dz*b)<long+.43+.24*Math.abs(o.vx*a+o.vz*b)&&
     Math.abs(dx*b-dz*a)<width+.36+.24*Math.abs(o.vx*b-o.vz*a))return false
 }
 return true
}

function glance(w,c){
 const x=c.x-w.x,z=c.z-w.z,s=Math.sin(w.a),k=Math.cos(w.a)
 const side=x*k+z*s,front=x*s-z*k
 // When a car is behind, avoid switching shoulders at the angle wrap.
 if(front<0&&Math.abs(side)<.41&&Math.abs(w.look)>.31)return Math.sign(w.look)
 return clamp(Math.atan2(side,front),-1,1)
}

function dodge(w,env,c,u,v,side,clear,t,step){
 // Follow the current stride when both edges are nearly equidistant.
 // Keep the side just chosen while crossing the centre of the lane.
 let sign=Math.sign(side+.27*step)||Math.sign(w.bias)||1
 if(w.commit>w.life){
  const keep=u*w.escapeZ-v*w.escapeX
  if(Math.abs(keep)>.73)sign=Math.sign(keep)
 }
 for(let attempt=0;attempt<2;attempt++,sign=-sign){
  const distance=clear-side*sign
  if(distance<.025)return
  // Don't turn back into an oncoming bumper for an unreachable exit.
  if(attempt&&distance-.25>Math.max(.4,2.77*(t-.131)))break
  let x=-v*sign,z=u*sign
  let roomLeft=distance
  if(!room(w,env,c,x,z,distance)){
   // At a solid edge a short step can be enough to clear the vehicle.
   if(!attempt&&distance<.263)return
   if(!attempt&&distance<.96&&room(w,env,c,x,z,Math.max(.005,distance-.254))){
    roomLeft=Math.max(0,distance-.25)
   }else{
    // A diagonal step past a bollard still leads away from the grille.
    x=.821*x+.571*u;z=.821*z+.571*v
    if(!room(w,env,c,x,z,distance/.821))continue
   }
  }
  w.escapeX=x;w.escapeZ=z;w.commit=w.life+.267
  const urgency=distance/Math.max(.12,t-.191)
  w.flee=Math.min(clamp(urgency*1.25,1.31,2.77),roomLeft/.174)
  return
 }
}

// One decision per attention tick, only on the host. The pose, look and
// walking velocities are already included in ordinary crowd snapshots.
export function watchTraffic(w,env){
 const {traffic}=env,l=w.leg
 const pace=l&&w.wait<=0?w.goal:0
 const fx=pace?pace*l.ux:0,fz=pace?pace*l.uz:0
 let best,when=Infinity,score=Infinity,ux,uz,step,offset,clear,danger,tail
 let blocked=false
 for(const c of traffic){
  const x=w.x-c.x,z=w.z-c.z,dd=x*x+z*z
  if(dd>84**2||Math.abs(c.y-w.y)>2.17)continue
  const speed2=c.vx*c.vx+c.vz*c.vz
  const width=c.halfWidth??(c.vehicle===3?1.196:.949)
  const length=c.halfLength??(c.vehicle===3?2.36:2.225)
  if(speed2<.8**2){
   if(!l||dd>(length+2.5)**2)continue
   const u=c.ux??Math.sin(c.a),v=c.uz??-Math.cos(c.a)
   const side=z*u-x*v,along=x*u+z*v
   if(Math.abs(side)>width+.53||Math.abs(along)>length+1.57)continue
   if(x*l.ux+z*l.uz<.1)blocked=true
   if(Math.abs(along)<length+.48){
    const sign=side>0?1:-1
    w.escapeX=-v*sign;w.escapeZ=u*sign;w.flee=1.42
   }
   continue
  }
  if(dd>46**2&&speed2<18**2)continue
  const speed=Math.sqrt(speed2),u=c.vx/speed,v=c.vz/speed
  const along=x*u+z*v,side=z*u-x*v
  if(along< -length-.48||Math.abs(side)>width+length+3.89)continue
  // Project the whole chassis on its direction of travel. During a
  // drift the long edge of a vehicle may be the approaching edge.
  const a=c.ux??Math.sin(c.a),b=c.uz??-Math.cos(c.a)
  const dot=Math.abs(u*a+v*b),cross=Math.abs(u*b-v*a)
  const nose=length*dot+width*cross+.22
  const edge=width*dot+length*cross+.43
  if(along< -nose)continue
  const closing=speed-fx*u-fz*v
  if(closing<=.06)continue
  const t=Math.max(0,(along-nose)/closing)
  if(t>2.21)continue
  // Will the crossing intervals overlap? Account for the rear axle,
  // and for the short distance covered while slowing to a stop.
  const lateral=fz*u-fx*v,actual=w.vz*u-w.vx*v
  const base=side+.11*(actual-lateral)
  const first=base+lateral*t,last=base+lateral*Math.min(2.67,(along+nose)/closing)
  const miss=first*last<0?0:Math.min(Math.abs(first),Math.abs(last))
  // A clear crossing still requires room to take those next steps.
  const leaving=miss>=edge&&Math.abs(side)<edge&&t<1.82&&Math.abs(lateral)>.32
  if(!leaving&&miss>edge+.94)continue
  const trapped=leaving&&!room(w,env,c,l.ux,l.uz,(edge-Math.sign(lateral)*side)*pace/Math.abs(lateral))
  const conflict=miss<edge||trapped
  const rank=t+(conflict?0:2.5)+.13*miss+(along<0?2.45:0)
  if(rank>=score)continue
  best=c;when=t;ux=u;uz=v;offset=side;step=actual
  danger=conflict;score=rank;clear=edge;tail=(along+nose)/speed
 }
 if(blocked||w.hesitate>w.life)w.goal=0
 if(w.shock>w.life)w.alert=Math.max(w.alert,Math.min(.54,(w.shock-w.life)*1.13))
 if(!best)return blocked
 w.turnHead=glance(w,best)
 // Once the car's centre has passed, wait for the back corner to
 // clear. Never start a new sidestep away from a departing tail.
 const past=(w.x-best.x)*ux+(w.z-best.z)*uz<0
 if(past){
  if(danger)w.goal=0
  return blocked
 }
 if(!danger)return blocked
 const urgency=clamp(1.42-when,0,1)
 w.alert=Math.max(w.alert,.084+.163*urgency)
 if(!l||when>1.82)return blocked
 // Outside the swept path it is safer to pause than to run across it.
 if(Math.abs(offset+.113*step)>=clear-.066){
  w.goal=0;w.hesitate=w.life+clamp(tail+.071,.195,.92)
  return blocked
 }
 w.alert=Math.max(w.alert,.291+.709*urgency)
 if(!(w.attentive>w.life))w.ready=w.life+(.079+.005*(w.appearance%17))*clamp((when-.44)/.91,0,1)
 w.attentive=w.life+.344
 if(w.life>=w.ready){
  w.goal=0;w.flee=0
  dodge(w,env,best,ux,uz,offset,clear+.09,when,step)
  w.hesitate=w.life+clamp(tail+.071,.23,.92)
  if(w.flee&&urgency>.21)w.shock=w.life+.69
 }
 return blocked
}

