import {inputState,A,B,X,Y,LB,RB,VIEW,MENU,LS,RS,UP,DOWN,LEFT,RIGHT} from "./standard.js"
import {navigation} from "./menu.js"
import {padGuide} from "./guide.js"

// Continuous analog input is sampled by each simulation. One-shot actions
// use the game's usual keyboard commands without dispatching synthetic DOM
// events. This leaves text fields and the user's actual key set alone.
export function xbox(options){
 const {mode,press,view,p,onLoss,toast}=options
 const state=inputState(),{tap,held,signals}=state
 const menu=navigation(state,options),guide=padGuide(p,state)
 let inUse=false,wasConnected=false,priorMode=mode(),blocked=false
 let damage=0,recoil=0,lastPulse=-1000,ignited=false,raised=false
 function pulse(pad,now){
  const fire=p.onFoot&&p.person?.suit?p.person.overdrive||0:0
  const impulse=fire>.42&&!ignited
  if(impulse||fire<.1)ignited=impulse
  const peak=p.onFoot&&p.person?.suit?p.person.hyper||0:0
  const extra=peak>.62&&!raised
  if(extra||peak<.1)raised=extra
  const force=p.onFoot?(extra?.73:impulse?.53:0):Math.min(1,Math.max((p.damage-damage)*4,(p.recoil-recoil)*1.25))
  damage=p.damage||0;recoil=p.recoil||0
  if(!inUse||!(force>.045)||now-lastPulse<(extra?165:210))return
  const actuator=pad?.vibrationActuator
  if(!actuator?.playEffect)return
  lastPulse=now
  try{
   actuator.playEffect("dual-rumble",{duration:extra?203:impulse?162:45+Math.round(115*force),weakMagnitude:impulse?.37:Math.min(1,.21+force),strongMagnitude:force,startDelay:0})?.catch(()=>{})
  }catch{}
 }
 function use(on){
  if(inUse===on)return
  inUse=on
  guide.use(on)
  if(!on)menu.clear()
 }
 function manual(e){
  if(inUse&&!e.repeat){use(false);state.release()}
 }
 window.addEventListener("keydown",manual,true)
 window.addEventListener("pointerdown",manual,true)
 window.addEventListener("blur",()=>state.release())
 window.addEventListener("gamepaddisconnected",e=>{
  if(e.gamepad?.index===state.index)state.release()
 })
 function switchVehicle(delta){
  const i=p.winged?5:p.helicopter?4:p.flying?3:p.vehicle===3?5:p.vehicle||0
  press("Digit"+(1+(i+delta+6)%6))
 }
 function drive(dt){
  if(tap(MENU)){press("Escape");return}
  if(tap(VIEW)){press("KeyM");return}
  if(tap(UP)){press("KeyO");return}
  if(tap(DOWN)){press("KeyR");return}
  if(tap(Y)){press("KeyF");return}
  if(tap(RS))press("KeyC")
  if(p.onFoot){
   if(tap(LS))press("KeyZ")
   else if(tap(B))press("KeyJ")
   else if(tap(A)&&p.person.mode!=="jetpack")press("Space")
   return
  }
  if(tap(LEFT)||tap(RIGHT)){switchVehicle(tap(LEFT)?-1:1);return}
  if(tap(LS))press(p.flying?"KeyB":"KeyJ")
  if(tap(B)&&(p.flying||p.vehicle===3)){press("KeyX");return}
  const behind=held(B)&&!p.flying&&p.vehicle!==3
  if(signals.u||signals.v||behind)view.look(dt,signals.u,signals.v,behind)
 }
 function poll(dt,now){
  let pads=[]
  if(!blocked&&navigator.getGamepads){
   try{pads=navigator.getGamepads()||[]}
   catch{blocked=true;guide.status(false,true)}
  }
  const focused=!document.hidden&&document.hasFocus()
  const transition=state.update(pads,focused)
  if(transition==="none")return
  if(transition==="lost"){
   const playing=inUse
   use(false);wasConnected=false;guide.status(false)
   if(playing){onLoss();toast("Pad odłączony · działa klawiatura")}
   return
  }
  if(!wasConnected){
   wasConnected=true;guide.status(true)
   toast("Pad podłączony · Menu, potem X pokazuje sterowanie")
  }
  if(!focused)return
  if(transition==="active")use(true)
  guide.step(now,inUse)
  if(!inUse||!state.armed)return
  if(priorMode!==mode()){
   menu.clear()
   priorMode=mode()
  }
  signals.a=held(A);signals.fast=held(X);signals.overdrive=held(RB)
  signals.shoulder=+held(RB)-held(LB)
  if(priorMode==="drive"){
   pulse(pads[state.index],now)
   drive(dt)
  }else menu.step(dt,now)
  if(priorMode!==mode()){
   state.release()
   menu.clear()
   priorMode=mode()
  }
 }
 return {poll,get current(){return inUse&&state.connected&&state.armed?signals:null}}
}

