import {clamp} from "../util.js"
import {turnBy} from "./ground.js"

// Movement and the camera boom use independent headings. Otherwise running
// left while the camera catches up would eventually trace a complete circle.
export function steering(){
 let course=0,base=0,lastTurn=0,lastForward=0,active=false,touch=false
 let age=0,lastLook=0,coast=0,side=1
 function clear(){active=touch=false;age=coast=0;lastTurn=lastForward=0}
 function drive(s,dt,yaw,manual,input){
  const sky=s.mode==="jetpack"||s.mode==="chute"||s.mode==="freefall"
  const x=input.turn,z=input.up-input.down,len=Math.hypot(x,z)
  if(sky||["enter","exit","climb","ragdoll","recover"].includes(s.mode)){
   clear()
   return {...input,yaw}
  }
  if(len<.075){
   if(active)coast=.16
   active=false;coast=Math.max(0,coast-dt)
   return {...input,up:0,turn:0,down:0,yaw}
  }
  const analog=input.analog
  const forward=Math.sign(z),turn=Math.sign(x)
  const angle=Math.atan2(x,z)
  if(!active||touch!==analog){
   // A quick tap of forward continues in the new direction, even if the
   // player is faster than the camera tracking the previous quarter turn.
   base=!manual&&coast>0&&forward===1&&turn===0?s.a:yaw
   course=base+angle;age=0
  }else if(analog){
   if(manual)base+=turnBy(lastLook,yaw)
   course=base+angle
  }else if(manual){
   course=yaw+angle
  }else if(age<.082&&forward&&turn&&(!lastTurn||!lastForward)){
   course=base+angle
  }else if(forward&&lastForward&&forward!==lastForward){
   course=yaw+angle
  }else if(!forward&&turn&&turn!==lastTurn){
   course=yaw+angle
  }else if(forward&&turn){
   // W with a direction key steers continuously, just like a gentle turn
   // while driving. A single direction on its own keeps a straight course.
   const rate=s.mode==="swim"?1.94:s.mode==="jump"?1.25:input.sprint?2.36:2.66
   course+=dt*rate*turn
  }
  if(turn)side=turn
  age+=dt;active=true;touch=analog;lastLook=yaw;lastTurn=turn;lastForward=forward
  return {yaw:course,turn:0,down:0,up:Math.min(1,len),sprint:input.sprint}
 }
 // Analytic critically damped tracking with a bounded angular velocity.
 // Follow the character, not the current, when treading water.
 let velocity=0
 function follow(yaw,s,dt,enabled){
  if(!enabled||dt<=0){velocity=0;return yaw}
  const aerial=s.mode==="jetpack"||s.mode==="freefall"||s.mode==="chute"
  const powered=s.mode==="jetpack"&&s.suit
  const gain=powered?13+11*clamp(s.speed/156,0,1):aerial?10.6:s.mode==="swim"?9.35:s.mode==="run"?12.6:11.4
  // Aim only a fraction of a turn ahead. The camera starts to return
  // before the shell finishes uncanting and never overshoots a full roll.
  const lead=powered?.044*clamp((s.speed-25)/90,0,1)*(s.turnRate||0):0
  let err=turnBy(yaw,s.a+lead)
  if(Math.abs(err)>Math.PI-.0001)err=side*Math.PI
  const exp=Math.exp(-gain*dt)
  const adjust=(velocity-gain*err)*dt
  const step=err+(adjust-err)*exp
  const rate=s.mode==="swim"?3.71:powered?6.04:aerial?4.3:4.96
  velocity=clamp((velocity-gain*adjust)*exp,-rate,rate)
  const next=clamp(step,-rate*dt,rate*dt)
  if(Math.abs(err)<.00015&&Math.abs(velocity)<.01){velocity=0;return yaw+err}
  return yaw+next
 }
 return {drive,follow,reset(){clear();velocity=0;side=1}}
}
