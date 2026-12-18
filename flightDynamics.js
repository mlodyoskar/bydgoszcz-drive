import {Vector3,Quaternion,Euler} from 'three'
import {runway,aerodrome,belly,approachTrack} from './flightField.js'
import {clamp,damp,lerp,TAU} from './util.js'

// A metric arcade flight model. Body axes are right, up, aft. Attitude
// integration uses local angular rates and quaternions throughout a loop.
// Track and bank are derived only for the flight director and instruments.
const DEG=180/Math.PI,G=9.81
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const axisX=new Vector3(1,0,0),axisY=new Vector3(0,1,0),axisZ=new Vector3(0,0,1)
const maxSpeed=277.7,minHeight=12
const idle=()=>false
export function flightModel(d,p,{toast=idle,impact=idle}={}){
 const field=aerodrome(d),q=new Quaternion(),change=new Quaternion(),E=new Euler()
 const f=new Vector3(),u=new Vector3(),r=new Vector3(),last=new Vector3()
 let s,gear,autoGear,turnback,rotation,trim,rollTime,distance,spool,power,locked
 let ax=0,ay=0,az=0,turnHold=0,ceiling=false
 function axes(){
  f.set(0,0,-1).applyQuaternion(q)
  u.set(0,1,0).applyQuaternion(q)
  r.set(1,0,0).applyQuaternion(q)
 }
 function euler(heading,pitch,bank=0){
  q.setFromEuler(E.set(pitch,-heading,-bank,'YXZ'));axes()
 }
 function rates(){
  if(Math.abs(f.y)<.999999)p.a=Math.atan2(f.x,-f.z)
  p.pitch=Math.asin(clamp(f.y,-1,1))
  p.bank=Math.atan2(-r.y,u.y)
 }
 function instruments(){
  rates()
  s.ias=p.v*3.6;s.altitude=p.y;s.heading=(p.a*DEG+360)%360
  s.climb=p.vy;s.agl=Math.max(0,p.y-field.ground(p.x,p.z)-belly)
  s.pitch=p.pitch*DEG;s.bank=p.bank*DEG;s.distance=distance
  s.thrust=spool;s.power=power;s.stall=!s.crashed&&!s.onGround&&p.v<51.8
  const path=approachTrack(p)
  s.runway=path.name;s.crossTrack=path.v;s.toRunway=-path.u
  s.runwayHeading=(path.a*DEG+360)%360
  s.gearDown=!!gear;s.trim=!!trim;s.limit=ceiling
  let projected=p.y+Math.min(0,p.vy)*1.59
  const alert=!s.onGround&&!s.approach&&s.agl<168&&p.v>7&&
    projected-field.ground(p.x+p.vx*1.59,p.z+p.vz*1.59)<6
  s.warning=s.crashed?'KOLIZJA · R':turnback!==null?'GRANICA MAPY':ceiling?'PUŁAP':
    s.stall?'PRZECIĄGNIĘCIE':alert&&s.gear<.86?'PODWOZIE':alert&&p.vy< -9?'PODCIĄGNIJ':
    !s.onGround&&s.gear>.91&&p.v>141?'SCHOWAJ PODWOZIE':''
  p.throttle=spool;p.rpm=Math.round(820+6310*spool)
  p.acc=s.acceleration;p.injecting=p.boost>.12
 }
 function start(opts={}){
  field.reset()
  const approach=!!opts.approach,air=!!opts.air||approach
  const initial=runway.position(approach?-1430:114)
  const x=opts.x??initial.x,z=opts.z??initial.z,heading=opts.a??initial.a
  const y=field.ground(x,z),agl=approach?Math.max(58,field.ground(runway.x,runway.z)-y+89.68):
    air?clamp(opts.height??360,minHeight,2030):0
  let speed=clamp(opts.speed??(approach?76:air?138:0),0,maxSpeed)
  Object.assign(p,{x,z,a:heading,y:y+belly+agl,v:speed,vx:0,vy:0,vz:0,pitch:0,bank:0,
   flying:true,site:null,steer:0,acc:0,hand:false,slip:0,spin:0,skid:0,lat:0,
   throttle:0,boost:0,injecting:false,damage:0,recoil:0,bump:0})
  s=p.flight={gear:air&&!approach?0:1,gearDown:!air||approach,onGround:!air,
    approach,crashed:false,brake:0,g:1,warning:'',acceleration:0,
    roll:0,elevator:0,rudder:0,flaps:air&&!approach?0:1,compression:0,
    slip:0,spin:0,aoa:0,trim:0,stall:false,heading:0,altitude:p.y,agl,climb:0,ias:0,
    runway:'08',crossTrack:0,toRunway:0,landings:0}
  gear=s.gear;autoGear=true;turnback=null;rotation=0;trim=0;rollTime=0;locked=0
  ax=ay=az=turnHold=0;distance=0;ceiling=false
  power=spool=approach?.288:air?clamp((.69+.000219*speed*speed)/15.05,.157,.96):0
  euler(heading,opts.pitch??(approach?-.05236:0),opts.bank??0)
  if(!air)p.y=field.deck(p,q)
  p.vx=speed*f.x;p.vy=speed*f.y;p.vz=speed*f.z
  instruments()
 }
 function stop(){
  if(!p.flying)return
  p.flying=false;p.flight=null;p.injecting=false;p.boost=0;p.throttle=0
  p.pitch=0;p.bank=0;p.v=p.vx=p.vy=p.vz=p.acc=p.damage=0
 }
 function key(code){
  if(!p.flying)return false
  if(code==='KeyX'){
   if(s.onGround||s.crashed)toast('Podwozie zablokowane na ziemi')
   else{
    gear=1-gear;s.gearDown=!!gear;autoGear=false;s.approach=false
    toast(gear?'Wysuwanie podwozia':'Chowanie podwozia')
   }
   return true
  }
  if(code==='KeyB'){
   const t=approachTrack(p)
   if(s.approach){s.approach=false;toast('Sterowanie ręczne')}
   else if(!s.onGround&&!s.crashed&&t.u<80&&t.u>-3800&&Math.abs(t.v)<190&&
     Math.abs(wrap(p.a-t.a))<.55&&Math.abs(p.bank)<.74&&p.v<132&&p.v>53&&
     Math.abs(t.v)<(330-t.u)*.25&&s.agl<Math.min(311,9+(330-t.u)*.104)){
    s.approach=true;gear=1;s.gearDown=true;autoGear=true;trim=0;toast('Podejście · RWY '+t.name)
   }else toast('Podejście · ustaw kurs na pas, poniżej 475 km/h')
   return true
  }
  return false
 }
 function collision(kind,event){
  if(s.crashed)return
  let speed=p.v
  s.crashed=true;s.onGround=false;s.approach=false;s.kind=kind
  p.damage=1;spool=power=0;p.boost=0
  p.v=p.vx=p.vy=p.vz=0;s.acceleration=0;s.brake=0;s.g=0
  p.injecting=false;p.throttle=0;s.ias=s.climb=s.thrust=0
  instruments()
  impact(event||{kind,fragile:false,x:p.x,z:p.z,y:p.y,speed,nx:-f.x,nz:-f.z,dx:0,dz:0})
  toast('Kolizja · '+kind+' · R uruchamia ponownie na pasie')
 }
 function boundary(){
  // Steer smoothly back inside the 23.5 × 19.2 km terrain. No coordinate
  // wrapping or instantaneous changes of heading at the edge.
  const pad=621+p.v*3.28
  const [west,north,east,south]=d.bounds||[-9120,-10080,14400,9120]
  if(turnback!==null){
   if(Math.cos(turnback-p.a)>.958&&Math.abs(f.y)<.49)turnback=null
  }else if(p.x<west+pad&&f.x<-.046||p.x>east-pad&&f.x>.046||
           p.z<north+pad&&f.z<-.046||p.z>south-pad&&f.z>.046){
   turnback=Math.atan2(1800-p.x,p.z+460)
   s.approach=false;trim=0
  }
 }
 function updatePower(dt,c){
  if(s.approach){
   let target=clamp(.288+(74.7-p.v)*.045,0,.762)
   power=damp(power,target,dt*3.2)
  }else if(c.brake)power=0
  else power=clamp(power+dt*(c.up*.851-c.down*.982),0,1)
  let boost=c.boost&&!c.brake&&!s.approach
  p.boost=damp(p.boost,boost?1:0,dt*(boost?6.7:4.71))
  spool=damp(spool,boost?1:power,dt*(power<spool?3.5:2.86))
  // During an assisted approach a held brake arms the wheel brakes for
  // touchdown. The director alone controls drag before ground contact.
  let stop=s.approach?p.v>91:c.brake||c.down&&power<.12
  s.brake=damp(s.brake,stop?1:0,dt*6.37)
 }
 function taxi(dt,c){
  let speed=p.v
  // Differential wheel braking, rudder and steering limit yaw at V1.
  const demand=clamp(c.turn+c.roll+c.yaw,-1,1)
  s.rudder=damp(s.rudder,demand,dt*6.41)
  let yaw=s.rudder*Math.min(speed*.13,1.121)/(1+.036*speed)
  let a=p.a+yaw*dt
  const tr=runway.local(p.x,p.z)
  const strip=tr.u>=0&&tr.u<=runway.length&&Math.abs(tr.v)<30
  const brake=s.brake*(strip?12.49:8.39)
  const accel=12.575*spool+3.121*p.boost-(strip?.413:1.291)-brake-
    (.000761+(strip?0:.001617))*speed*speed-Math.abs(yaw)*speed*.084
  p.v=clamp(speed+accel*dt,0,95)
  s.acceleration=(p.v-speed)/dt
  const dx=Math.sin(a),dz=-Math.cos(a)
  p.vx=dx*p.v;p.vz=dz*p.v
  p.x+=p.vx*dt;p.z+=p.vz*dt
  const ahead=field.ground(p.x+dx*3.138,p.z+dz*3.138)
  const rear=field.ground(p.x-dx*.926,p.z-dz*.926)
  const slope=Math.atan2(ahead-rear,4.064)
  let request=!c.brake&&c.pitch>=0&&p.v>48.5&&(c.pitch>0||p.v>55.6&&spool>.58)
  rotation=damp(rotation,request?.173:0,dt*(request?3.574:4.414))
  euler(a,slope+rotation)
  const oldY=p.y
  p.y=field.deck(p,q)
  p.vy=(p.y-oldY)/dt
  p.steer=s.rudder*.46
  s.roll=0;s.slip=damp(s.slip,0,dt*6.23);s.elevator=damp(s.elevator,request?.57:0,dt*4.48)
  s.flaps=damp(s.flaps,p.v>14||spool>.26?.752:.421,dt*1.38)
  s.aoa=0;s.g=damp(s.g,1,dt*4.3)
  s.spin=(s.spin+p.v*dt/.326)%TAU
  if(request&&p.v>52.6&&rotation>.111){
   s.onGround=false;trim=1;autoGear=true;locked=.483
   p.vy=p.v*f.y;s.compression=0;ax=ay=az=turnHold=0
   toast('W powietrzu · ↑ w dół · ↓ w górę · A i D skręcają')
  }
 }
 function airborne(dt,c,base){
  const h=Math.max(0,p.y-base-belly),speed=p.v
  if(s.approach&&(c.roll||c.pitch||c.turn||c.yaw||c.level||c.up||c.down||c.boost)){
   s.approach=false;toast('Sterowanie ręczne')
  }
  let path=approachTrack(p)
  if(autoGear&&!s.approach){
   if(h>17&&p.v>67&&p.vy>-.5)gear=0
   if(path.u> -650&&path.u<2310&&Math.abs(path.v)<51&&Math.abs(wrap(p.a-path.a))<.415&&
      h<32&&p.v<109&&p.vy<-.131)gear=1
  }
  s.gear+=clamp(gear-s.gear,-dt*.674,dt*.708)
  s.flaps=damp(s.flaps,s.gear*clamp((132-speed)/57,0,1),dt*2.013)
  const stall=clamp((53-speed)/23,0,1)
  const authority=clamp((speed-16)/55,.22,1)
  boundary()
  let bank=p.bank,targetBank=c.turn*1.154,aim=0
  let directRoll=c.roll,stick=c.pitch,yaw=c.yaw
  if(stick||c.turn||c.level||directRoll||yaw)trim=0
  if(trim&&h>102)trim=0
  if(trim)aim=lerp(.191,.004,clamp((h-41)/59,0,1))
  // Lead the altitude limit by time-to-climb, then retain it until
  // the nose is lowered. Hysteresis prevents stick/limiter oscillation.
  if(p.y+Math.max(0,p.vy)*1.22>2092)ceiling=true
  if(p.y<1750||p.y<1993&&!stick&&f.y<.03)ceiling=false
  if(ceiling){
   if(stick>0)stick=0
   if(!stick)aim=clamp((1975-p.y)*.0023,-.396,0)
  }
  let automatic=c.level||turnback!==null
  // With the wheels selected and a shallow descent established towards
  // a runway, preserve the pilot's chosen glide angle instead of trimming
  // immediately level. Altitude and heading remain under manual control.
  if(gear&&!trim&&!automatic&&!s.approach&&!ceiling&&!stick&&
     speed<122&&h<165&&p.pitch<-.011&&p.pitch>-.162&&Math.abs(bank)<.263&&
     path.u> -2410&&path.u<1800&&Math.abs(path.v)<93&&Math.abs(wrap(p.a-path.a))<.32){
   aim=clamp(p.pitch,-.096,-.015)
  }
  let directYaw=0
  if(s.approach){
   const threshold=path.name==='08'?runway.position(330):runway.position(runway.length-330)
   const target=field.ground(threshold.x,threshold.z)+belly
   const gap=330-path.u
   const approachAngle=.05236
   const above=p.y-target
   // Three-degree visual glide path, followed by a roundout in ground
   // effect. Approach mode can be cancelled by any flight-control input.
   aim=above<4.2&&gap<154?-clamp(.009+.0076*above,.013,.043):
    clamp(-approachAngle+.0032*(gap*approachAngle-above),-.15,.051)
   let error=wrap(path.a-Math.atan2(path.v,Math.max(137,gap*.31))-p.a)
   targetBank=clamp(error*1.83,-.387,.387)
   directYaw=clamp(error*1.029,-.272,.272)
   turnback=null
  }
  if(automatic){
   stick=0;directRoll=0;yaw=0;targetBank=0;aim=0
   if(turnback!==null){
    const error=wrap(turnback-p.a)
    targetBank=clamp(error*1.656,-1.092,1.092)
    directYaw=clamp(error*1.4,-.823,.823)
    if(h<85)aim=.16
   }
   if(ceiling)aim=clamp((1975-p.y)*.0023,-.396,0)
  }
  rollTime=(directRoll||stick) ? .403 : Math.max(0,rollTime-dt)
  const free=rollTime>0&&!automatic&&!s.approach&&!c.turn
  // During aerobatics use body axes directly, including inverted flight.
  // The wings-level hold re-engages smoothly when the sticks are centred.
  let rollRate=directRoll*2.376*authority+(!free||automatic||c.turn?
    clamp(wrap(targetBank-bank)*(automatic?4.523:2.973),-2.484,2.484):0)
  let elevator=stick*(.587-.138*clamp((speed-105)/155,0,1))*authority
  let pitchCorrection=!stick&&!free?clamp((aim-p.pitch)*(automatic?2.037:s.approach?2.289:1.241),-.646,.646):0
  if(ceiling&&!stick)pitchCorrection=clamp((aim-p.pitch)*(f.y>.02?2.871:1.04),-1.304,.45)
  // Roll around the current flight path. A/D gives a coordinated banked
  // turn while arrow roll alone stays axial. Rudder retains separate yaw.
  turnHold=damp(turnHold,c.turn?1:0,dt*(c.turn?13.5:6.16))
  let coordinated=!automatic&&!s.approach?turnHold*
    clamp(Math.sin(bank)*(.668-.25*clamp((speed-78)/186,0,1)),-.671,.671)*authority:0
  let yawRate=directYaw+coordinated+yaw*.354*authority
  az=damp(az,rollRate,dt*(directRoll?8.375:6.492))
  ax=damp(ax,elevator,dt*8.224)
  ay=damp(ay,yawRate,dt*5.943)
  s.roll=clamp(az*.512,-1,1)
  s.elevator=clamp((ax+pitchCorrection)*1.832,-1,1)
  s.rudder=damp(s.rudder,yaw*.878+coordinated*.225,dt*5.813)
  s.slip=damp(s.slip,-yaw*.081,dt*4.53)
  if(az)q.multiply(change.setFromAxisAngle(axisZ,-az*dt))
  if(ax)q.multiply(change.setFromAxisAngle(axisX,ax*dt))
  if(ay)q.premultiply(change.setFromAxisAngle(axisY,-ay*dt))
  if(pitchCorrection||stall){
   const horizontal=Math.hypot(f.x,f.z)
   if(horizontal>.002)last.set(-f.z/horizontal,0,f.x/horizontal)
   else last.set(Math.cos(p.a),0,Math.sin(p.a))
   q.premultiply(change.setFromAxisAngle(last,(pitchCorrection-stall*.647)*dt))
  }
  q.normalize();axes()
  let aoa=clamp(.008+156/(speed*speed+1111)+.057*ax+.045*s.flaps,0,.183)
  s.aoa=damp(s.aoa,aoa,dt*4.323)
  const acceleration=15.05*spool+2.768*p.boost-.69-.000219*speed*speed-
   G*f.y-s.gear*(.762+.000273*speed*speed)-s.brake*(5.921+.000257*speed*speed)-
   (.674*Math.abs(ay)+.592*Math.abs(ax)+.21*Math.abs(az))*speed*.0246
  p.v=clamp(speed+acceleration*dt,14,maxSpeed)
  s.acceleration=(p.v-speed)/dt
  let sink=stall*(8+stall*13)
  p.vx=f.x*p.v;p.vz=f.z*p.v;p.vy=f.y*p.v-sink
  p.vy=Math.min(p.vy,(2200-p.y)/dt)
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
  p.steer=0
  let pull=(ax+pitchCorrection*Math.cos(bank)+ay*Math.sin(bank))*p.v/G+u.y
  s.g=damp(s.g,clamp(pull,-12.1,14.2),dt*4.83)
  s.spin=(s.spin+clamp(66-s.agl*.72,0,66)*s.gear*dt)%TAU
  locked=Math.max(0,locked-dt)
  if(!locked&&h<11){
   const level=field.deck(p,q)
   if(p.y<=level&&p.vy<=.62){
    let tr=runway.local(p.x,p.z)
    let strip=tr.u>=0&&tr.u<runway.length&&Math.abs(tr.v)<29
    if(d.submerged?.(p.x,p.z))return collision('woda')
    if(s.gear<.823||Math.abs(bank)>.226||p.vy< -12.56||p.v>(strip?116:72)||f.y<-.227||
      f.y>.325)return collision(s.gear<.823?'schowane podwozie':'twarde lądowanie')
    s.landingRate=-p.vy;s.landingSpeed=p.v;s.landings++
    s.approach=false;s.onGround=true;trim=0;gear=1;autoGear=true
    s.compression=clamp(-p.vy*.127,.197,1);s.gear=1;s.aoa=0
    rotation=clamp(p.pitch,0,.14)
    euler(p.a,rotation)
    p.y=field.deck(p,q);p.vy=0
    power=0;spool=Math.min(.09,spool)
    toast('Przyziemienie · '+Math.round(p.v*3.6)+' km/h · Spacja hamuje')
   }
  }
 }
 function step(dt,keys,pad){
  if(!p.flying||s.crashed||dt<=0)return distance
  let has=k=>keys.has(k)
  const c={up:+has('KeyW'),down:+has('KeyS'),turn:+has('KeyD')-has('KeyA'),
   yaw:+has('KeyE')-has('KeyQ'),pitch:+has('ArrowDown')-has('ArrowUp'),roll:+has('ArrowRight')-has('ArrowLeft'),
   level:has('ControlLeft')||has('ControlRight'),brake:has('Space'),
   boost:has('ShiftLeft')||has('ShiftRight')||has('Nitro')}
  if(pad){
   c.up=Math.max(c.up,pad.rt);c.down=Math.max(c.down,pad.lt)
   c.pitch||=pad.y;c.turn||=pad.x;c.yaw||=pad.shoulder
   c.brake||=pad.a;c.boost||=pad.fast;c.level||=pad.a&&!s.onGround
  }
  dt=clamp(dt,0,.25)
  let count=Math.max(1,Math.ceil(dt*120-1e-8)),h=dt/count
  for(let i=0;i<count&&!s.crashed;i++){
   const oldX=p.x,oldY=p.y,oldZ=p.z
   updatePower(h,c)
   s.compression=damp(s.compression,0,h*4.546)
   if(s.onGround)taxi(h,c)
   else airborne(h,c,field.ground(oldX,oldZ))
   if(s.crashed)break
   rates()
   const agl=p.y-field.ground(p.x,p.z)
   let kind=field.hazard(p,q,agl)
   if(kind)collision(kind)
   else if(s.onGround&&d.submerged?.(p.x,p.z)&&!d.onCrossing?.(p.x,p.z))collision('woda')
   distance+=Math.hypot(p.x-oldX,p.y-oldY,p.z-oldZ)
  }
  instruments()
  return distance
 }
 function deflect(h){
  s.approach=false;trim=0
  if(s.onGround){
   p.v=clamp(p.vx*f.x+p.vz*f.z,0,95)
   const a=p.a+clamp(h.twist*.114,-.34,.34)
   euler(a,p.pitch)
   p.x+=h.nx*Math.min(.44,h.impulse*.045)
   p.z+=h.nz*Math.min(.44,h.impulse*.045)
   p.y=field.deck(p,q)
   p.vx=p.v*f.x;p.vz=p.v*f.z;p.vy=0
  }else{
   const flat=Math.hypot(p.vx,p.vz)
   const a=flat>.1?Math.atan2(p.vx,-p.vz):p.a
   const pitch=clamp(Math.atan2(p.vy,flat),-1.566,1.566)
   p.v=clamp(Math.hypot(flat,p.vy),14,maxSpeed)
   euler(a,pitch,p.bank+clamp(h.twist*.118,-.27,.27))
   az=clamp(az+h.twist*.52,-3.15,3.15)
   ax=clamp(ax+h.ny*h.impulse*.017,-.75,.75)
  }
  instruments()
 }
 return {start,step,key,stop,q,field,deflect,collision}
}
