import {distances} from "./wire.js"

const mix=(a,b,t)=>a+(b-a)*t
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const linear=["x","y","z","vx","vy","vz","v","omega","steer","boost","spin","slip","lat","acc","armHeight","bump","suspension","rotor"]
const controls=["roll","elevator","rudder","gear","thrust","morph","compression","brake","flaps","collective","cyclicX","cyclicZ","slip","aoa","agl"]
// Estimate the server clock in the local monotonic time domain from the
// fastest arrivals. Signed differences also work across the 32-bit wrap.
export class Track {
 constructor(){this.frames=[];this.jitter=0;this.last=null;this.at=-Infinity}
 // Snap both render tracks to the same contact instead of finishing
 // interpolation through an obsolete pre-impact trajectory.
 strike(event,first,now){
  const q=this.last
  if(!q||q.kind!==(first?event.kindA:event.kindB)||q.epoch!==(first?event.epochA:event.epochB))return
  const [x,y,z,vx,vy,vz,twist,crashed,impulse]=first?event.motionA:event.motionB
  const sign=first?1:-1,nx=event.nx*sign,ny=event.ny*sign,nz=event.nz*sign
  const v=Math.hypot(vx,vz,q.flying?vy:0)*(q.flying||vx*Math.sin(q.a)-vz*Math.cos(q.a)>=0?1:-1)
  this.last=this.contact=null
  this.push({...q,x,y,z,vx,vy,vz,v,omega:clamp(q.omega+twist,-3.54,3.54),stamp:event.time,
   flight:{...q.flight,crashed:crashed||q.flight.crashed}},now)
  this.contact={nx,ny,nz,impulse,crashed,projected:nx*vx+ny*vy+nz*vz}
 }
 push(p,now){
  const prev=this.last
  const gap=prev?(p.stamp-prev.stamp)|0:0
  if(prev&&gap<0)return false
  let fresh=false
  if(this.contact){
   const {nx,ny,nz,impulse,crashed,projected}=this.contact
   const velocity=p.vx*nx+p.vy*ny+p.vz*nz
   if(prev.kind===p.kind&&prev.epoch===p.epoch&&gap<288&&
      (!gap||!p.flight.crashed&&(crashed||velocity<projected-Math.max(.63,impulse*.5))))return false
   this.contact=null;fresh=true
  }
  const jump=fresh||!prev||prev.kind!==p.kind||prev.epoch!==p.epoch||gap>650||
   distances(p,prev)>Math.max(14,.46*gap)
  if(jump){
   this.frames.length=0
   this.base=now;this.origin=p.stamp
   this.jitter=0;this.jumpAt=now
  }else{
   const expected=this.base+((p.stamp-this.origin)|0)
   this.base+=clamp(now-expected,-24,Math.min(.6,gap*.005))
   this.jitter=mix(this.jitter,Math.min(96,Math.abs((now-this.at)-gap)),.128)
  }
  this.last=p;this.at=now
  p.tick=(p.stamp-this.origin)|0
  this.frames.push(p)
  if(this.frames.length>12)this.frames.shift()
  return jump
 }
 sample(now,physics=false,near=0,serverTime=0){
  const q=this.frames,N=q.length
  if(!N)return null
  let t=now-this.base-(physics?0:clamp(85+1.4*this.jitter,85,195))
  if(near>0){
   const ahead=clamp((serverTime-this.last.stamp)|0,0,190)
   t=mix(t,this.last.tick+ahead,near)
  }
  let i=N-1
  while(i>0&&q[i].tick>t)i--
  const a=q[i],b=q[i+1],p={...a,flight:{...a.flight}}
  if(b&&t>a.tick&&b.tick>a.tick){
   const f=clamp((t-a.tick)/(b.tick-a.tick),0,1)
   for(const k of linear)p[k]=mix(a[k],b[k],f)
   if(!physics&&a.ridePose&&b.ridePose){
    const l=a.ridePose,r=b.ridePose
    p.ridePose={id:l.id,pitch:mix(l.pitch,r.pitch,f),roll:mix(l.roll,r.roll,f),
       heave:mix(l.heave,r.heave,f),travel:l.travel.map((value,i)=>mix(value,r.travel[i],f))}
   }
   if(a.onFoot){
    if(a.mode===b.mode){
     for(const k of ["age","progress","dive","thrust","open","door","flare","agl","swimSpeed","waterY","depth"])p[k]=mix(a[k],b[k],f)
     if(a.suit&&b.suit){
      p.overdrive=mix(a.overdrive||0,b.overdrive||0,f)
      p.hyper=mix(a.hyper||0,b.hyper||0,f)
     }
     p.stroke=(a.stroke+((b.stroke-a.stroke+1.5)%1-.5)*f+1)%1
    }
    if(a.mode!==b.mode&&(a.mode==="chute"||a.mode==="freefall")&&(b.mode==="chute"||b.mode==="freefall")){
     p.open=mix(a.open,b.open,f);p.flare=mix(a.flare,b.flare,f)
     p.dive=mix(a.dive,b.dive,f)
    }
    // Before the first swimming pose, feet only reach the surface. The
    // rig handles immersion, so do not blend a 1.4 m depth into the jump.
    if(!a.wetFeet&&b.wetFeet&&(a.overWater||a.mode==="chute"||a.mode==="freefall"||a.mode==="jetpack")){
     p.y=mix(a.y,b.waterY,f);p.agl=Math.max(0,p.y-b.waterY);p.vy=a.vy
    }
    p.speed=p.v
   }else for(const k of controls)p.flight[k]=mix(a.flight[k],b.flight[k],f)
   for(const k of ["a","pitch","bank"])p[k]=turn(a[k],b[k],f)
  }else if(!b&&!a.paused&&!a.flight.crashed){
   // Extrapolate only for a short loss. A suspended tab cannot run away.
   const dt=clamp(t-a.tick,0,near?190:physics?125:155)*.001
   p.x+=dt*a.vx;p.z+=dt*a.vz
   if(a.air||a.flying)p.y+=dt*a.vy
   if(!a.flying)p.a+=dt*a.omega
   if(a.onFoot)p.age+=dt
  }
  return p
 }
}
