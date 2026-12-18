/*
 * All velocities are in m/s, yaw follows the car (+X east, -Z north).
 * Position / terrain contact and the timer for the avatar belong to the
 * character controller. Keeping this solver independent also lets it run
 * unchanged in replay, collision probes and headless tests.
 */
const clip=(x,l,h)=>Math.max(l,Math.min(x,h))
const ramp=(a,b,x)=>{
 const t=clip((x-a)/(b-a),0,1)
 return t*t*(3-2*t)
}
const blend=(v,to,gain,h)=>to+(v-to)*Math.exp(-gain*h)
const G=9.81, openingTime=1.09, foldingTime=.47
function rotorDelay(flight,vy){
 if(!flight.helicopter)return 0
 // Worst-case clearance of the tilted rotor disk (helicopterModel.js).
 // The unattended helicopter keeps a limited descent in foot/driver.js.
 const pitch=Math.abs(flight.pitch||0)+.071*Math.abs(flight.flight?.cyclicZ||0)
 const roll=Math.abs(flight.bank||0)+.063*Math.abs(flight.flight?.cyclicX||0)
 const tilt=Math.min(Math.PI*.5,Math.hypot(pitch,roll))
 const drop=5.22*Math.sin(tilt)+1.926*(1-Math.cos(tilt))
 const relative=clip(flight.vy??0,-4,12)-vy
 // At hover the hub starts 2.85 m above the jumper and the pilot chute
 // rises to 7.32 m. Allow 0.85 m margin for blade flex and integration.
 // The two bodies separate at >= 10.7 m/s²; the bridle takes 0.33 s
 // to extend most of the way, which can overlap this clearance time.
 return Math.max(.16,(Math.sqrt(relative*relative+21.4*(5.32+drop))-relative)/10.7-.33)
}
export function startDive(s,flight=s){
 const a=flight.a??s.a??0,v=flight.v??0
 const vx=flight.vx??Math.sin(a)*v,vz=flight.vz??-Math.cos(a)*v
 // Keep the exit vector, including a sideways helicopter slide. At very high
 // airspeeds the ejection seat absorbs part of the jet's excess energy.
 const speed=Math.hypot(vx,vz)
 const retained=speed>35?35+37*(1-Math.exp((35-speed)/37)):speed
 const gain=retained/(speed||1)
 const kick=flight.helicopter?-.52:2.08
 const vy=clip((flight.vy??0)+kick,-24,8)
 // Keep an early pull armed until the pilot chute clears the disk. Count
 // from ejection, so a player who waited gets an immediate deployment.
 s.rotorWait=rotorDelay(flight,vy)
 s.mode='freefall'
 s.a=a
 s.vx=vx*gain
 s.vz=vz*gain
 s.vy=vy
 s.bank=0
 s.flare=0
 s.open=0
 s.dive=0
 s.speed=retained
 return s
}

export function deploy(s){
 if(s.mode!=='freefall')return false
 s.mode='chute'
 s.open=clip(s.open||0,0,1)
 if(!s.open)s.flare=0
 return true
}

// Reversible by design. Keep the existing velocity and line length even
// if the player changes their mind halfway through either animation.
export function fold(s){
 if(s.mode!=='chute')return false
 s.mode='freefall'
 s.deploySound=false
 return true
}

// The advisory scales with sink speed and is only a cue, never an
// automatic deployment. High roofs or abrupt turns still matter.
export const pullWarning=s=>s.mode==='freefall'&&s.agl<30+Math.max(0,-s.vy)*1.5

export function fly(s,input,dt,agl=Infinity){
 const canopy=s.mode==='chute'
 if(!(dt>0)||!Number.isFinite(dt)||!canopy&&s.mode!=='freefall')return
 const turn=clip(input.turn||0,-1,1)
 const command=clip((input.up||0)-(input.down||0),-1,1)
 // A held brake shortens the glide but cannot stall the player in mid-air.
 // Near the ground automatically flare both toggles, even with full drive.
 const approach=canopy?ramp(7.5,.9,agl):0
 const push=Math.max(0,command)*(1-approach)
 const brake=Math.max(0,-command)
 // A head-down dive reduces frontal area independently of tracking with W.
 // Do not tuck until the last folds of fabric have dropped clear.
 const diving=!canopy&&input.dive&&!brake
 const n=Math.ceil(dt*120),h=dt/n
 for(let i=0;i<n;i++){
  // The bridle unspools first. Drag begins at line stretch, then increases
  // as the slider descends and pressure reaches the outboard cells.
  const wait=Math.min(h,s.rotorWait||0)
  if(wait)s.rotorWait-=wait
  if(canopy)s.open=Math.min(1,s.open+(h-wait)/openingTime)
  else if(s.open>0)s.open=Math.max(0,s.open-h/foldingTime)
  const lift=ramp(.15,.83,s.open)*(canopy?1:s.open**4)
  const deployment=canopy?ramp(.08,.38,s.open):0
  const lever=lift*Math.max(brake,approach)
  s.flare=blend(s.flare,lever,approach>0?7.2:4.7,h)
  const tucked=diving?1-ramp(.0,.31,s.open):0
  s.dive=blend(s.dive||0,tucked,canopy?9.8:diving?3.92:4.7,h)
  if(s.dive<.0001)s.dive=0
  const desired=turn*((.435+.171*lift)*(1-.31*s.flare)*(1-.47*approach))
  s.bank=blend(s.bank,desired,5.6-.81*lift,h)
  const yaw=s.bank*(2.89-.94*lift+.17*push)*(1-.24*s.dive)
  const course=s.a+yaw*h*.5
  s.a+=yaw*h
  // Belly-to-earth, a steeper tracking dive, or a spread-eagle brake.
  const belly=49+15*push-14*brake
  // Drag area, not velocity, varies with the exposed silhouette. Arrival
  // at dive speed and braking back to a spread position both take time.
  const drag=(1-s.dive)/(belly*belly)+s.dive/(89*89)
  const glide=ramp(0,22,-s.vy)
  const track=((5.4+19*push-5.3*brake)*(1-s.dive)+(1.56+10.7*push)*s.dive)*(.31+.69*glide)
  const speed=Math.hypot(s.vx,s.vz)
  const forward=track+(11.4+6.6*push-7.5*s.flare-1.6*approach-track)*lift
  const steer=.48+.011*Math.max(0,speed-23)+1.965*lift+.153*glide+
    deployment*Math.max(0,1-lift)*.72
  const dv=Math.exp(-steer*h)
  s.vx=s.vx*dv+Math.sin(course)*forward*(1-dv)
  s.vz=s.vz*dv-Math.cos(course)*forward*(1-dv)
  // Quadratic drag in freefall. Under silk, a turn trades height for
  // angular speed and the landing flare levels the glide just over the turf.
  const fall=G*(1+s.vy*Math.abs(s.vy)*drag)
  const sink=3.48+2.32*push+.98*Math.min(1,s.bank*s.bank*2.7)-
    .76*s.flare-1.36*approach
  const opening=deployment*(1-lift)
  const decel=3.21*lift+opening*(.51+.0093*Math.abs(s.vy))
  const target=-sink
  s.vy-=fall*(1-lift)*h
  // Bound the snatch during a late pull. A few metres are still necessary
  // to arrest the fall, so a last-frame input cannot erase a hard landing.
  s.vy+=clip((target-s.vy)*(1-Math.exp(-decel*h)),-40*h,61*h)
 }
 s.speed=Math.hypot(s.vx,s.vz)
}
