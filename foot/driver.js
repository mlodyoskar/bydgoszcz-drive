import {coast} from "../skydive/exit.js"
import {guidePin} from "../skydive/spot.js"
import {footStick} from "./touch.js"
import {Group} from "three"
import {locomotion} from "./motion.js"
import {offset,boxContact} from "./ground.js"
import {followCamera} from "./camera.js"
import {playerTraffic} from "./traffic.js"
import {createAvatar} from "../people/avatar.js"
import {selectedBurn,cancelBurn,suitTurn} from "../sokol-keys.js"
import {createSuit} from "../sokol/index.js"
import {createJetpack} from "../jetpack/index.js"
import {createCanopy} from "../skydive/index.js"
import {models} from "../models.js"
import {clamp} from "../util.js"

const $=id=>document.getElementById(id)
const airborne=m=>m==="freefall"||m==="chute"
const transition=m=>m==="exit"||m==="enter"||m==="climb"
const personHeight=q=>q.helicopter?1.285:q.flying&&!q.winged?1.434:0
const yawInput=(keys,x,y)=>Number(keys.has(x))-Number(keys.has(y))
const waiting=s=>s.grounded&&["walk","idle","run","land"].includes(s.mode)
export function onFoot({scene,env,d,camera,player:p,car,flight,flow,garage,fx,getGame,online,jump,change}){
 const rig=new Group(),dropPin=$("dropPin")
 rig.name="Kierowca · pieszo";rig.visible=false;scene.add(rig)
 const motion=locomotion(d,undefined,event),s=motion.s
 const view=followCamera(camera,motion.world),stick=footStick($("walkStick"))
 const collisions=playerTraffic({flow,player:p,motion,online})
 let avatar,canopy,jetpack,suit,stowed=null,departure=0,braking=false
 let pending=false,nearby=false,approach=null
 const game=()=>getGame()
 const toast=str=>game()?.toast(str)
 function awaken(){
  if(!avatar){
   avatar=createAvatar(rig,{d,remote:false,parked:()=>stowed})
   canopy=createCanopy(rig)
  }
  rig.visible=true
 }
 function event(key,value){
  game()?.personSound?.(key,value,s)
  if(key==="exit"&&s.launchQueued){
   const armored=s.launchQueued==="suit"
   s.launchQueued=false;jet(armored);return
  }
  if(key==="enter"){pending=true;s.attached=true;return}
  if(key==="hit"){
   approach=null
   view.kick(value*.06)
   flow.people.commotion({...s,speed:value})
   return
  }
  if(key==="land"||key==="tumble"||key==="splash")view.kick(value*.032)
  if(key==="bank")toast("Podpłyń bliżej niskiego brzegu")
 }
 function attach(){
  p.footRig=rig;p.onFoot=p.walker=true;p.person=s;p.parked=stowed?.flying&&!stowed.flight.onGround?null:stowed
  p.flying=p.winged=p.helicopter=p.injecting=false
  p.flight=null;p.v=p.omega=p.spin=p.acc=p.lat=p.boost=p.throttle=p.skid=p.pitch=p.bank=p.recoil=p.steer=0
  p.hand=p.brake=false
  braking=pending=nearby=false;approach=null
  car.driver.mode(false);car.driver.driver?.occupied?.(false)
  $("intro").style.opacity=0;$("drift").hidden=$("toast").hidden=true
  document.body.classList.add("onFoot")
  if(stowed?.flying){game().ground();garage.aero(false)}
  game().resetInput()
  collisions.clear()
  view.reset(s,true)
  if(s.exitYaw!=null)view.face(s.exitYaw)
  if(stowed?.flying&&stowed.flight.onGround)view.face(s.a-(s.side||-1)*(stowed.helicopter?.56:.91))
  change(true)
  fx.reset();awaken();sync()
  online()?.net.teleport()
 }
 function sync(){
  if(!p.onFoot)return
  p.x=s.x;p.y=s.y;p.z=s.z;p.a=s.a
  p.vx=s.vx;p.vy=s.vy;p.vz=s.vz;p.v=s.speed
  p.air=!s.grounded;p.bridge=s.bridge;p.surface=s.surface??4
  p.down=s.mode==="ragdoll"||s.mode==="recover"
  p.pace=s.speed
  const park=p.parked
  nearby=!!park&&waiting(s)&&Math.hypot(p.x-park.x,p.z-park.z)<(park.flying?4.7:3.26)&&Math.abs(s.y-park.y+personHeight(park))<1.53
  if(nearby&&park.helicopter){
   const door=offset(park,2.05,.55)
   nearby=Math.hypot(door.x-s.x,door.z-s.z)<2.78
  }
  if(nearby&&!park.flying&&park.vehicle===3){
   const door=offset(park,-2.106,.394)
   nearby=Math.hypot(door.x-s.x,door.z-s.z)<2.06
  }
 }
 function detach(board=false){
  braking=false
  if(!p.onFoot)return
  const q=stowed
  const rain={wet:p.wet,raining:p.raining}
  if(q)Object.assign(p,q,rain)
  p.onFoot=p.walker=p.down=p.vacant=false;p.person=p.parked=p.footRig=null
  p.door=p.side=0
  car.driver.driver?.occupied?.(true)
  car.doors?.set?.(0,-1)
  rig.visible=false;avatar?.hide();canopy?.hide();jetpack?.hide();suit?.hide();dropPin.hidden=true
  document.body.classList.remove("onFoot")
  flight.root.visible=!!q?.flying
  if(q?.flying&&!board)flight.stop()
  car.root.visible=!p.flying
  if(board&&q?.flying){garage.aero(true);game().resumeFlight()}
  if(board&&!p.flying)game().physics.land()
  game()?.resetInput()
  stowed=approach=null;pending=nearby=false
  collisions.clear()
  motion.reset({})
  view.release()
  change(false)
  online()?.net.teleport()
 }
 function restore(){
  const {x,z,a,y}=s
  const q=d.safe(x,z,{a,y})||d.safe(93.7,166,{a:-2.863})
  if(q){jump(q.x,q.z,q.a,q);toast("Z powrotem na drodze")}
 }
 function findDoor(q,boarding){
  const heli=q.helicopter,jet=q.flying&&!heli&&!q.winged,kx=q.vehicle===3&&!q.flying
  const ahead=jet?1.68:heli?.68:kx?.271:-.102
  const width=jet?2.30:heli?2.05:kx?2.106:q.vehicle===1?1.82:1.97
  const standAhead=jet?1.7:heli?.55:kx?.394:q.vehicle===1?-.38:-.66
  let best,score=Infinity
  const height=q.y-personHeight(q)
  const sides=kx?[-1]:heli?[1]:[-1,1]
  for(const side of sides)for(const shift of kx||jet||heli?[0,.18,-.18]:[0,.38,-.46,.83,-1.03]){
   const site=offset(q,width*side,standAhead+shift)
   const level=motion.world.level(site.x,site.z,height)
   const diff=Math.abs(level.floor-height)
   if(diff>.83||level.river||!motion.world.clear(site.x,level.floor,site.z,true))continue
   if(flow.fleet.some(c=>c.group.visible&&Math.abs(c.y-height)<1.76&&boxContact(site.x,site.z,{...c,long:c.halfLength,wide:c.halfWidth},.356)))continue
   const gap=boarding?Math.hypot(site.x-s.x,site.z-s.z):side===sides[0]?0:.32
   if(boarding&&gap>(kx?2.06:q.flying?2.78:2.49))continue
   const cost=gap+diff*.21+Math.abs(shift)*.91
   if(cost>=score)continue
   const stand={...site,y:level.floor,side}
   const seat={...offset(q,(kx?.637:jet?0:heli?.438:.41)*side,ahead),y:height}
   best={seat,stand};score=cost
  }
  return best
 }
 function out(){
  if(p.onFoot||p.flight?.crashed)return false
  const sky=p.flying&&!p.flight.onGround
  if(!sky&&(Math.abs(p.v)>1.21||!p.flying&&p.air)){
   braking=!braking
   toast(braking?"Zatrzymywanie · F anuluje wyjście":"Pozostajesz w pojeździe")
   return false
  }
  if(!sky){
   const door=findDoor(p,false)
   if(!door){braking=false;toast("Brak miejsca przy drzwiach · przestaw pojazd");return false}
   if(!p.flying)game().physics.land()
   stowed={...p,v:0,vx:0,vy:0,vz:0,spin:0,omega:0,throttle:0,boost:0,injecting:false,air:false,hand:true,brake:false}
   motion.start(door.seat,stowed)
   motion.door("exit",door.seat,door.stand,stowed)
  }else{
   stowed={...p,flight:{...p.flight},injecting:false,boost:0}
   departure=0
   motion.eject(stowed)
  }
  attach()
  if(!sky)game().personSound("door",1,s)
  return true
 }
 function toggle(){
  if(online()?.race.locked()){toast("Poczekaj na start");return}
  if(!p.onFoot){
   if(p.flight?.crashed){toast("R · przywróć pojazd po awarii");return}
   out();return
  }
  if(transition(s.mode)||s.mode==="recover"||s.mode==="ragdoll")return
  if(airborne(s.mode)){motion.action();return}
  if(s.mode==="jetpack"){
   if(s.agl>3.1){motion.jet();motion.action()}
   else toast("Przytrzymaj X, żeby wylądować")
   return
  }
  if(approach){approach=null;toast("Pozostajesz pieszo");return}
  if(!nearby){
   if(!p.parked)toast("R · wróć na drogę")
   else if(p.parked.helicopter)toast("Podejdź do drzwi pilota po prawej stronie")
   else if(!p.parked.flying&&p.parked.vehicle===3)toast("Podejdź do stopni po lewej stronie kabiny")
   else toast("Podejdź do drzwi · pojazd jest oznaczony na mapie")
   return
  }
  const door=findDoor(p.parked,true)
  if(!door){toast("Podejdź do wolnej strony pojazdu");return}
  game().resetInput()
  if(Math.hypot(door.stand.x-s.x,door.stand.z-s.z)>.32)approach={door,elapsed:0}
  else enter(door)
 }
 function enter(door){
  approach=null
  motion.door("enter",door.seat,door.stand,p.parked)
  game().personSound("door",1,s)
 }
 function approachDoor(dt){
  const {door}=approach
  const dx=door.stand.x-s.x,dz=door.stand.z-s.z,gap=Math.hypot(dx,dz)
  if(gap<.15){
   // A vehicle can have come between us and the open door during the walk.
   const clear=findDoor(p.parked,true)
   if(clear&&Math.hypot(clear.stand.x-s.x,clear.stand.z-s.z)<.39)enter(clear)
   else {approach=null;toast("Przy drzwiach jest za mało miejsca")}
   return null
  }
  approach.elapsed+=dt
  if(approach.elapsed>2.16){
   approach=null;toast("Podejdź bliżej drzwi")
   return null
  }
  return {yaw:Math.atan2(dx,-dz),up:clamp(gap/.36,.39,1),down:0,turn:0,sprint:false}
 }
 function walkAt(x,z,a,y,height=0){
  detach()
  if(p.flying){flight.stop();game().ground();garage.aero(false)}
  stowed=null
  const q=motion.world.level(x,z,y)
  motion.start({x,y:height>0?q.top+height:q.river?q.river.y:q.floor,z,a})
  attach()
 }
 function jet(armored=false){
  if(!p.onFoot)return false
  if(s.mode==="exit"){
   const target=armored?"suit":"jetpack"
   s.launchQueued=s.launchQueued===target?false:target
   toast(s.launchQueued?(armored?"Sokół po wyjściu · Z anuluje":"Jetpack po wyjściu · J anuluje"):"Wyjście pieszo")
   return true
  }
  if(transition(s.mode)||s.mode==="ragdoll"||s.mode==="recover")return false
  approach=null
  const escaping=stowed?.flying&&!stowed.flight.onGround&&departure<=13&&flight.root.visible
  const ok=motion.jet(escaping?stowed:null,!!armored)
  if(!ok){toast("Za mało miejsca nad głową");return false}
  sync()
  return true
 }
 function action(){if(p.onFoot){approach=null;motion.action()}}
 function update(dt,keys,pad){
  if(!p.onFoot)return
  view.turn(dt,yawInput(keys,"KeyE","KeyQ")||(pad?.u||0)*1.21,pad?.v||0)
  const key=(a,b)=>Number(keys.has(a)||keys.has(b))
  const left=key("KeyA","ArrowLeft"),right=key("KeyD","ArrowRight")
  const up=key("KeyW","ArrowUp"),down=key("KeyS","ArrowDown")||Number(keys.has("TouchBrake"))
  const pack=s.mode==="jetpack",falling=s.mode==="freefall"
  const sprint=keys.has("ShiftLeft")||keys.has("ShiftRight")||keys.has("Nitro")||!!pad?.fast||!!(pad&&!pack&&pad.rt>.39)
  const padForward=-(pad?.y||0),padTurn=pad?.x||0
  const armored=pack&&s.suit
  const stop=down||stick.forward<-.28||padForward<-.28
  if(!armored||stop)cancelBurn(keys)
  const locked=armored?selectedBurn(keys):0
  // A stage selected by tapping Shift survives keyup. N, the bumper and
  // touch controls are momentary accelerators, independent of the latch.
  const hyper=armored&&!stop&&(locked===3||keys.has("SuitHyper")||!!(pad?.overdrive&&pad.fast))
  const hot=armored&&!stop&&(hyper||locked===2||keys.has("KeyN")||
    keys.has("SuitBurn")||keys.has("Nitro")||!!pad?.overdrive)
  s.lockedThrust=locked
  const before=s.door
  const drive=hot||s.mode==="chute"&&sprint?1:up
  const analogTurn=stick.turn+padTurn
  const steering=armored?suitTurn(keys,left,right,analogTurn):clamp(right-left+analogTurn,-1,1)
  const controls=view.controls(s,dt,{up:hot?1:Math.max(drive,stick.forward,padForward),down:hot?0:Math.max(down,-stick.forward,-padForward,falling||s.mode==="chute"?pad?.lt||0:0),
   turn:steering,ascend:keys.has("Space")||pad?.a||pad?.rt||0,descend:keys.has("KeyX")||pad?.lt||0,
   hyper,overdrive:hot,boost:hot||sprint||stick.sprint,dive:s.mode==="freefall"&&sprint,sprint:sprint||stick.sprint,analog:!!(stick.forward||stick.turn||padForward||padTurn)})
  if(approach&&(!waiting(s)||up||down||left||right||stick.forward||stick.turn||padForward||padTurn))approach=null
  motion.step(dt,approach&&approachDoor(dt)||controls)
  if(before>.06&&s.door<=.06)game().personSound("latch",1,s)
  if(pending){detach(true);return}
  sync()
 }
 function after(dt){
  if(!p.onFoot)return
  collisions.update(dt);sync()
 }
 function vehicle(dt,time){
  const q=stowed
  car.root.visible=!!q&&!q.flying
  flight.root.visible=!!q?.flying
  if(!q)return
  if(!q.flying){
   car.root.position.set(q.x,q.y+.007,q.z)
   car.root.rotation.set(q.pitch,-q.a,q.bank,"YXZ")
   q.raining=p.raining;q.wet=p.wet
   car.doors?.set?.(s.door||0,s.side)
   car.step(q,dt);car.nitro(q,time,true);car.wipe(!!q.raining,time)
   car.driver.driver?.occupied?.(false)
  }else{
   if(!q.flight.onGround){
    departure+=dt
    // Release the aircraft along its last velocity, gently turning away
    // from the jumper. The unoccupied machine is never a second player.
    if(departure>13){flight.root.visible=false;return}
    if(!coast(q,s,dt,departure,motion.world)){flight.root.visible=false;return}
    if(departure>7&&Math.hypot(q.x-s.x,q.y-s.y,q.z-s.z)>162){flight.root.visible=false;return}
   }
   q.vacant=true;q.side=s.side
   q.door=q.flight.onGround?s.door||0:q.helicopter?clamp((1.38-departure)/.63,0,1):1
   flight.unoccupied(q,dt,time)
  }
 }
 function render(dt,time,paused){
  vehicle(dt,time)
  if(s.mode==="jetpack"&&s.suit){
   if(s.age<.14)avatar.update(s,dt)
   else avatar.hide()
   canopy.hide();jetpack?.hide()
   suit??=createSuit(rig,{remote:false,env})
   suit.update(s,dt)
  }else{
   suit?.hide()
   avatar.update(s,dt)
   if(s.mode==="jetpack"){
    canopy.hide()
    jetpack??=createJetpack(rig,{remote:false,env})
    jetpack.update(s,dt,avatar.anchors)
   }else{
    jetpack?.hide()
    canopy.update(s,dt,avatar.anchors)
   }
  }
  if(paused)garage.pose()
  else{
   if(s.target&&s.target.groundY==null)s.target.groundY=motion.world.level(s.target.x,s.target.z,Infinity).top
   view.pose(s,dt,approach&&{a:stowed.a,side:approach.door.stand.side})
   if(s.target||!dropPin.hidden)guidePin(dropPin,camera,s)
  }
 }
 function hit(event){
  if(!p.onFoot)return false
  const ok=motion.fall(event)
  if(ok)sync()
  return ok
 }
 function checkBrakes(){
  if(braking&&Math.abs(p.v)<1.17&&(p.flying||!p.air)){braking=false;out()}
 }
 return {s,rig,motion,view,stick,update,after,render,sync,walkAt,toggle,action,jet,hit,detach,restore,checkBrakes,
  get approaching(){return !!approach},get available(){return nearby},get braking(){return braking},get avatar(){return avatar},get canopy(){return canopy},get jetpack(){return s.suit?suit:jetpack},get suit(){return suit},
  get distance(){return p.parked?Math.hypot(p.parked.x-s.x,p.parked.z-s.z):Infinity},
  get label(){return p.parked?.helicopter?"Brda Heli":p.parked?.flying?"Brda Aero":models[p.vehicle||0].name}}
}

