import {Vector3} from "three"
import {clamp,lerp,TAU} from "../util.js"

const curve=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const rotate=a=>Math.atan2(Math.sin(a),Math.cos(a))
const sole=.094,heel=-.081,ball=.194
const foot=()=>({t:0,x:0,z:0,a:0,dx:0,df:0,da:0,h:0,grade:0,from:0,slope:0})
const pose=()=>({feet:[foot(),foot()],age:-1,bank:0})

// A shoe straddling a high kerb can rest on the lip, not on a plane
// through the vertical riser. On a slope, match the grade of the tread.
function surface(p,k,x,z,sn,cs){
 const s=p.size,seg=p.leg?.s??p.deck
 const a=p.sole(x+heel*s*sn,z-heel*s*cs,seg)
 const b=p.sole(x+ball*s*sn,z-ball*s*cs,seg)
 const back=Math.abs(a-p.y)<.245?a:p.y,front=Math.abs(b-p.y)<.245?b:p.y
 const d=front-back
 const edge=curve((Math.abs(d)/s-.042)/.045)
 k.h=lerp(back-d*heel/(ball-heel),Math.max(back,front),edge)
 k.grade=(1-edge)*Math.atan2(d,s*(ball-heel))
}

// Local animation state only. The shared phase, heading and body root
// remain the authority for movement, footsteps and the timing of impacts.
export function footwork(p,cs,sn,crouch,stride,neutral){
 const g=p.gait??=pose()
 const s=p.size,phase=p.phase%1,time=p.life
 if(neutral){
  g.age=-1;g.brace=p.brace||0
  g.bank=g.speed=g.w=g.quick=g.wave=g.ground=g.stagger=0
  // Match the existing single-precision neutral pose used by the
  // constraint solver and by detached items, even after skipped frames.
  const height=(x,f)=>{
   if(!p.sole||p.down||crouch)return 0
   const y=p.sole(p.x+s*(cs*x+sn*f),p.z+s*(sn*x-cs*f),p.leg?.s)-p.y
   return Math.abs(y)<.21?y/s:0
  }
  for(let i=0;i<2;i++){
   const k=g.feet[i],side=i*2-1
   const f=side*.052+side*.16*crouch,x=side*(.083+crouch*.064+g.brace*.08)
   const toe=height(x+side*.019,f+.177)
   const step=Math.max(height(x,f),toe-.061)
   g.ground=Math.min(g.ground,step*.89)
   k.forward=Math.fround(f);k.side=Math.fround(x)
   k.up=Math.fround(.094+step)
   k.toeX=k.side+side*.019;k.toeY=Math.fround(Math.max(.044+toe,.042+step));k.toeF=k.forward+.177
  }
  return g
 }
 g.release=null
 const dt=time-g.age
 const near=!!p.sole
 const reset=dt<0||dt>.18||g.age<0||near!==g.near||Math.abs(p.y-g.y)>.246*s||
  (p.x-g.x)**2+(p.z-g.z)**2>.45**2||
  dt===0&&(p.phase!==g.phase||p.a!==g.a||p.x!==g.x||p.z!==g.z||p.speed!==g.request||p.y!==g.y||p.brace!==g.alert)
 if(!reset&&!dt)return g
 const speed=clamp(p.speed/s,0,3.8)
 const fade=reset?1:1-Math.exp(-dt*13)
 const yaw=reset||dt<=0?0:rotate(p.a-g.a)/dt
 g.bank=reset?0:lerp(g.bank,clamp(.032*yaw,-.084,.084),1-Math.exp(-dt*8.6))
 const shove=p.stumble>0?clamp((cs*p.vx+sn*p.vz)*.49,-1,1):0
 g.stagger=reset?shove:lerp(g.stagger,shove,fade)
 g.speed=reset?speed:lerp(g.speed,speed,fade)
 g.weight=reset?clamp(speed*1.52,0,1):lerp(g.weight,clamp(speed*1.52,0,1),fade)
 g.brace=reset?p.brace||0:lerp(g.brace,p.brace||0,1-Math.exp(-dt*17))
 g.request=p.speed;g.alert=p.brace;g.look=p.look||0
 g.age=time;g.x=p.x;g.y=p.y;g.z=p.z;g.a=p.a;g.phase=p.phase;g.near=near
 const w=g.weight,quick=curve((g.speed-1.6)*.58)
 const stance=.59-.172*quick,length=stride(g.speed)
 const start=.446*length*stance,end=start-length*stance
 const lead=(g.bank*3.13+.66*g.stagger)*w,ca=Math.cos(lead),sa=Math.sin(lead)
 const anticipation=clamp(g.bank*1.72,-.092,.092)*w
 const contact=near?curve((w-.11)/.79):0
 const width=.077+.063*g.brace
 for(let i=0;i<2;i++){
  const k=g.feet[i],side=i*2-1,t=(phase+i*.5)%1
  const planted=t<stance,u=clamp((t-stance)/(1-stance),0,1)
  // Match the backwards speed of the supporting leg at both ends of
  // the airborne arc. The foot therefore arrives with zero world speed.
  const shift=planted?start-length*t:
   lerp(end,start,curve(u))+length*(1-stance)*u*(1-u)*(2*u-1)
  const offset=side*(1-w)*.052
  // Place the next foot on the upcoming arc of the path, a little
  // inside the current tangent, so the body does not cut across it.
  const bias=anticipation*curve(shift/start)
  const lateral=side*width+bias,ahead=shift*w+offset
  let x=ca*lateral+sa*ahead,f=ca*ahead-sa*lateral
  const heading=p.a+side*.086+lead*1.64
  const fresh=reset||planted&&(!k.planted||k.t-t>.5)
  if(fresh){
   k.x=p.x+s*(cs*x+sn*f);k.z=p.z+s*(sn*x-cs*f)
   k.a=heading;k.dx=k.df=k.da=0
  }
  if(near){
   if(planted){
    // Turn the body around the loaded shoe. Let go if a sharp pivot or
    // a network correction would cross the legs or overstretch a limb.
    const dx=(k.x-p.x)/s,dz=(k.z-p.z)/s
    k.dx=clamp(cs*dx+sn*dz-x,-.182,.182)
    k.df=clamp(sn*dx-cs*dz-f,-.139,.139)*(1-curve((t/stance-.65)/.35))
    k.da=clamp(rotate(k.a-heading),-.74,.74)
   }
   const hold=contact*(1-curve(u/.47))
   f+=k.df*hold
   const gap=.024-.141*curve((Math.abs(f)-.085)/.238)
   x=side*Math.max(gap,side*(x+k.dx*hold))
   let dir=heading+k.da*hold
   // Large steering corrections can rotate an advancing shoe through
   // the other leg in one frame. Let it catch up over a short pivot.
   if(!reset&&dt>0){
    const dx=(k.lastX-p.x)/s,dz=(k.lastZ-p.z)/s
    const a=cs*dx+sn*dz-x,b=sn*dx-cs*dz-f
    const r=(planted?2.16+1.39*g.brace:5.31+2.48*quick)*dt
    if(a*a+b*b>r*r){
     // Correction speed may be lower than the moving pelvis. Release
     // a stale contact before the stride exceeds anatomical reach.
     const length=Math.sqrt(a*a+b*b)
     const lag=Math.min(length-r,.174)/length
     x+=a*lag;f+=b*lag
    }
    dir=k.dir+clamp(rotate(dir-k.dir),-8.6*dt,8.6*dt)
   }
   k.dir=dir
   k.lastX=p.x+s*(cs*x+sn*f);k.lastZ=p.z+s*(sn*x-cs*f)
   if(reset||planted){
    // A locked shoe keeps the same surface sample through mid-stance.
    const X=k.lastX,Z=k.lastZ
    if(fresh||Math.abs(X-k.u)+Math.abs(Z-k.v)>.002||Math.abs(k.dir-k.angle)>.012||
       Math.abs(k.from-p.y)>.245||k.seg!==p.leg?.s){
     surface(p,k,X,Z,Math.sin(k.dir),Math.cos(k.dir))
     k.u=X;k.v=Z;k.angle=k.dir;k.seg=p.leg?.s
     k.from=k.h;k.slope=k.grade
    }else{k.h=k.from;k.grade=k.slope}
   }
   k.support=k.h
   if(t>stance-.084){
    // Look ahead through the swing so a raised step is cleared before
    // contact, and the supporting knee can bend ahead of a step down.
    const a=(start+(1-t)*length)*w+offset
    const lateral=ca*(side*width+anticipation)+sa*a,next=ca*a-sa*(side*width+anticipation)
    surface(p,k,p.x+s*(cs*lateral+sn*next),p.z+s*(sn*lateral-cs*next),
     Math.sin(heading),Math.cos(heading))
    const rise=k.h-k.from
    const high=curve((Math.abs(rise)-.037)/.07)
    const onset=.083*high
    const lift=curve(rise>0?(t-stance+onset)/(.213-.051*high):(u-.47-.193*high)/(.53-.193*high))
    k.support=lerp(k.from,k.h,curve(rise>0?(t-stance+.056)/.21:(u-.24)/.71))
    if(high){
     const delayed=curve((u-.15)/.85),early=curve(u/.83)
     const advance=length*w*high*((rise>0?delayed:early)-curve(u))
     f+=clamp(advance,-.125,.091)
    }
    k.h=lerp(k.from,k.h,lift)
    k.grade=lerp(k.slope,k.grade,curve(u))
   }
  }else{
   k.dir=heading;k.h=k.support=p.y;k.grade=0
  }
  k.t=t;k.planted=planted
  const turn=k.dir-p.a,across=Math.sin(turn),along=Math.cos(turn)
  const floor=(k.h-p.y)/s
  const toeUp=.169+.036*quick,push=.476+.14*quick
  const pitch=planted?toeUp*(1-curve(t/.112))-push*curve((t/stance-.644)/.356):
   lerp(-push,toeUp,curve((u-.14)/.72))-.08*Math.sin(Math.PI*curve(u/.38))
  const roll=pitch*w
  const angle=k.grade+roll,co=Math.cos(angle),si=Math.sin(angle)
  const lift=w*(.045+.128*quick)*16*u*u*(1-u)*(1-u)*(1.36-.79*u)
  // Roll around the heel, then around the ball. Move the ankle on the
  // corresponding arc rather than tilting a rigid shoe through the floor.
  const pivot=roll>0?heel:ball
  const travel=pivot*(Math.cos(k.grade)-co)+sole*(Math.sin(k.grade)-si)
  k.side=x+across*travel
  k.forward=f+along*travel
  k.up=floor+lift+sole*co+pivot*(Math.sin(k.grade)-si)
  k.toeX=k.side+.177*co*across
  k.toeF=k.forward+.177*co*along
  k.toeY=k.up-.049+.177*si
  k.floor=(k.support-p.y)/s
  k.touch=1-w*(curve(u/.11)-curve((u-.84)/.16))
 }
 // Shift towards the foot carrying weight. A short interval of double
 // support is shared by the two legs as the leading heel touches down.
 const wave=Math.sin(TAU*(phase-.043))
 const transfer=.5+.5*wave*w
 const a=g.feet[0].floor,b=g.feet[1].floor
 const lower=.84*curve((Math.abs(a-b)-.012)/.079)
 g.ground=lerp(lerp(b,a,transfer),Math.min(a,b),lower)
 g.wave=wave*w;g.quick=quick;g.w=w
 return g
}

const parent=[0,0,1,1,1,3,4,5,6,0,0,9,10,11,12,13,14]

// The collision solver starts from its deterministic reference pose.
// For just over a tenth of a second retain the last animated bend of each
// limb while following the simulated pelvis. No collision joint is edited.
export function releasePose(p,out){
 const start=p.gait?.release,r=p.down
 if(!r||!start||r.up||r.age>=.122||p.life-start.at>.151)return 0
 const w=1-curve(r.age/.122)
 const a=start.joints,b=p.joints
 out[0].copy(b[0])
 for(let i=1;i<out.length;i++){
  const k=parent[i],v=out[i]
  v.subVectors(b[i],b[k])
  const length=lerp(v.length(),a[i].distanceTo(a[k]),w)
  v.multiplyScalar(1-w).addScaledVector(a[i],w).addScaledVector(a[k],-w)
  if(v.lengthSq()<1e-8)v.subVectors(b[i],b[k])
  v.setLength(length).add(out[k])
 }
 return w
}

const reach=new Vector3(),pole=new Vector3(),arc=new Vector3()
const planted=new WeakMap()
function follow(point,last,step){
 const length=point.distanceTo(last)
 if(length>step)point.lerp(last,1-step/length)
}

// On rising, pull both hands in under the shoulders. The planted wrist
// stays fixed while the shoulder rises and the elbow opens. Keep these
// short-lived IK targets separate from the network and collision pose.
export function pushUpPose(p,out){
 const r=p.down,t=r?.up
 if(!t||!r.from||t<=.017||t>=.596)return null
 const s=p.size,sn=Math.sin(p.a),cs=Math.cos(p.a)
 const weight=curve((t-.017)/.165)*(1-curve((t-.292)/.164))
 for(let i=0;i<out.length;i++)out[i].copy(p.joints[i])
 let last=planted.get(r)
 const dt=last?1.53*(t-last.t):1
 if(dt===0){
  for(let i=5;i<=8;i++)out[i].copy(last.j[i-5])
  return weight
 }
 if(!last||dt<0||dt>.13){
  last={j:p.joints.slice(5,9).map(v=>v.clone())}
  planted.set(r,last)
 }
 const step=clamp(dt,.006,.08)*s*(4.33+2.6*curve((t-.427)/.13))
 last.t=t
 for(let i=0;i<2;i++){
  const side=i*2-1,from=r.from[3+i],shoulder=out[3+i],elbow=out[5+i],wrist=out[7+i]
  const x=lerp(from.x,p.x+s*(sn*.385+cs*side*.315),.44)
  const z=lerp(from.z,p.z+s*(sn*side*.315-cs*.385),.44)
  const h=p.sole?.(x,z,p.deck)??p.y
  const ground=Math.abs(h-p.y)<.22?h:p.y
  reach.set(x,ground+s*.055,z)
  wrist.lerp(reach,weight)
  pole.set(side*cs*.79-sn,.056,side*sn*.79+cs)
  arc.copy(shoulder).lerp(wrist,.5).addScaledVector(pole,.191*s)
  elbow.lerp(arc,weight)
  follow(elbow,last.j[i],step*.41)
  follow(wrist,last.j[2+i],step)
  // Project against the ground before setting the next wrist direction.
  for(let n=0;n<6;n++){
   reach.subVectors(elbow,wrist).setLength(.296*s).add(wrist)
   reach.y=Math.max(ground+.071*s,reach.y)
   elbow.subVectors(reach,shoulder).setLength(.318*s).add(shoulder)
  }
  follow(elbow,last.j[i],step)
  elbow.sub(shoulder).setLength(.318*s).add(shoulder)
  wrist.sub(elbow).setLength(.296*s).add(elbow)
  last.j[i].copy(elbow);last.j[2+i].copy(wrist)
 }
 return weight
}

