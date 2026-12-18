import {Euler,Quaternion} from "three"
import {pads} from "./helipads.js"
import {heliField,hang} from "./helicopterGround.js"
import {clamp,damp,lerp} from "./util.js"
// Arcade helicopter with a governed rotor, heading and altitude hold,
// rate-limited attitude, collective, induced drag and ground effect.
// Body forward is -Z. Positive yaw and bank both turn to the right.
const DEG=180/Math.PI,G=9.81,noop=()=>{},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const lohi=(n,k)=>clamp(n,-k,k)
const ease=(start,finish,x)=>{
 let q=clamp((x-start)/(finish-start),0,1)
 return q*q*(3-2*q)
}
export function helicopterModel(d,p,{toast=noop,impact=noop}={}){
 const field=heliField(d),q=new Quaternion(),euler=new Euler()
 const [west,north,east,south]=d.bounds||[-9000,-9900,14200,8900]
 let s,collect=0,spin=0,dist=0,altitude=null,auto=null,acc=0,probes=0,startPad=0
 let contactTime=0,edge=false,warning="",cool=0,clock=0
 function pose(){
   q.setFromEuler(euler.set(p.pitch,-p.a,-p.bank,"YXZ"))
 }
 function instruments(){
  const rawGround=field.space.ground(p.x,p.z)
  const base=field.floor(p.x,p.z,true,p.y)
  s.distance=dist;s.heading=(p.a*DEG+360)%360
  s.bank=p.bank*DEG;s.pitch=p.pitch*DEG
  s.altitude=p.y;s.agl=Math.max(0,p.y-hang-rawGround)
  s.clearance=Math.max(0,p.y-hang-base)
  s.deck=base;s.near=field.choose(p,190)
  s.landing=auto!==null;s.pad=field.choose(p,13)
  s.ias=p.v*3.6;s.climb=p.vy;s.rpm=Math.round(p.rotor*392)
  s.thrust=s.collective=collect;s.power=p.rotor
  p.throttle=collect;p.rpm=s.rpm;p.injecting=p.boost>.12
  p.acc=s.acceleration
  s.hover=!s.onGround&&!s.crashed&&!s.landing&&p.v<.72&&Math.abs(p.vy)<.341
  s.warning=s.crashed?"KOLIZJA · R":edge?"GRANICA MAPY":p.y>1199?"PUŁAP":
    warning||(!s.onGround&&s.clearance<4.2&&p.v>12?"ZWIĘKSZ WYSOKOŚĆ":"")
 }
 function start(opts={}){
  field.space.reset()
  const air=!!opts.air
  let pad=pads[opts.pad]||pads[0];startPad=pad.id
  let x=air?clamp(opts.x??pad.x,west+8,east-8):pad.x
  let z=air?clamp(opts.z??pad.z,north+8,south-8):pad.z
  const y=air?Math.min(1199,field.airStart(x,z,clamp(opts.height??94,28,1100))):pad.y(d,x,z)+hang
  Object.assign(p,{x,z,y,a:opts.a??pad.a,v:0,vx:0,vy:0,vz:0,pitch:0,bank:0,
   flying:true,helicopter:true,rotor:air?1:.427,site:null,steer:0,acc:0,hand:false,slip:0,spin:0,
   skid:0,lat:0,throttle:0,boost:0,injecting:false,damage:0,recoil:0,bump:0})
  s=p.flight={helicopter:true,onGround:!air,gear:1,gearDown:true,landing:false,stall:false,
      crashed:false,brake:0,g:1,warning:"",acceleration:0,compression:0,approach:false,landings:0,
      cyclicX:0,cyclicZ:0,pedal:0,collective:0,light:false,pad:air?null:pad,startPad,
      crossTrack:Infinity,toRunway:Infinity,rotating:false}
  collect=air?.563:.074;spin=dist=acc=probes=clock=contactTime=cool=0
  auto=null;altitude=air?y:null;warning="";edge=false
  pose()
  if(!air){
   const deck=field.contact(p,q)
   p.pitch=deck.tiltX;p.bank=deck.tiltZ
   pose();p.y=field.contact(p,q).required
  }
  instruments()
 }
 function stop(){
  p.flying=p.helicopter=false;p.flight=null;p.injecting=false;p.rotor=0
  p.pitch=p.bank=p.v=p.vx=p.vy=p.vz=p.acc=p.boost=p.throttle=p.damage=0
 }
 function announce(txt){if(!cool){toast(txt);cool=1.5}}
 function key(code){
  if(!p.helicopter||s.crashed)return false
  if(code==="KeyB"){
   if(s.onGround){toast("Przytrzymaj W lub + do startu");return true}
   if(auto){auto=null;altitude=p.y;toast("Lądowanie przerwane · zawis");return true}
   auto=field.choose(p,37)||{x:p.x,z:p.z,hold:true}
   altitude=p.y
   toast(auto.hold?"Lądowanie · B przerywa manewr":"Lądowanie · "+auto.name)
   return true
  }
  if(code==="KeyX"){
   s.light=!s.light;toast(s.light?"Reflektor włączony":"Reflektor wyłączony");return true
  }
  return false
 }
 function collision(kind,event){
  if(s.crashed)return
  let speed=Math.hypot(p.v,p.vy,4)
  s.crashed=true;s.onGround=false;s.kind=kind
  p.damage=1;collect=0;auto=null;p.boost=0;s.acceleration=0;s.g=0
  p.v=p.vx=p.vy=p.vz=0;s.brake=0;spin=0
  p.injecting=false;p.throttle=0;s.ias=s.climb=s.thrust=0
  instruments()
  impact(event||{kind,fragile:false,x:p.x,z:p.z,y:p.y,speed,nx:-Math.sin(p.a),nz:Math.cos(p.a),dx:0,dz:0})
  toast("Kolizja · "+kind+" · R wraca na lądowisko")
 }
 function gate(v,k,dt){
  return Math.sign(v)*Math.max(0,Math.abs(v)-k*dt)
 }
 function touchdown(surface){
   if(surface.liquid)return collision("woda")
   if(surface.steep)return collision("krawędź")
   if(p.v>5.45||p.vy< -4.04||Math.abs(p.bank)>.358||Math.abs(p.pitch)>.34)return collision("twarde lądowanie")
   s.landingRate=Math.abs(p.vy);s.landings++;s.onGround=true;s.compression=clamp(s.landingRate*.42,0,1)
   auto=null;altitude=null;contactTime=0
   p.v=p.vx=p.vz=p.vy=s.ax=s.az=spin=0
   p.pitch=surface.tiltX;p.bank=surface.tiltZ
   pose();p.y=field.contact(p,q).required
   if(surface.pad)startPad=s.startPad=surface.pad.id
   toast("Lądowanie · "+(surface.pad?.name||d.nearby?.(p.x,p.z)||"Bydgoszcz")+" · "+s.landingRate.toFixed(1).replace(".",",")+" m/s")
 }
 function ground(dt,c){
   contactTime+=dt
   const ready=c.up>0
   p.rotor=damp(p.rotor,ready?1:contactTime<2.1?.77:.428,dt*(ready?2.16:.864))
   collect=damp(collect,ready?.664:.073,dt*4.12)
   s.cyclicX=s.cyclicZ=s.pedal=s.acceleration=0
   s.rotating=ready
   if(ready&&p.rotor>.905){
     s.onGround=false;p.vy=.23;p.y+=.018;altitude=null;s.rotating=false
   }
 }
 function advance(dt,c){
   const surface=field.contact(p,q)
   let h=surface.height
   const ge=1-ease(.04,6.8,h)
   let emergency=c.brake,fast=c.boost&&!emergency
   let up=c.up,side=c.side,front=c.front,turn=c.turn
   if(auto&&(turn||side||front||up||emergency||fast)){
     auto=null;altitude=p.y;announce("Sterowanie ręczne")
   }
   if(emergency){up=front=side=turn=0}
   if(fast&&front>=0)front=1
   const authority=.36+.64*ease(.08,3.8,h)
   const yaw=turn*lerp(1.524,.437,ease(3,68,p.v))
   spin=damp(spin,yaw,dt*5.79)
   s.pedal=damp(s.pedal,turn,dt*7.31)
   p.a=wrap(p.a+spin*dt)
   const sin=Math.sin(p.a),cos=Math.cos(p.a)
   const cruise=front<0?17.63:fast?72.71:44.65
   let wantX=authority*(front*cruise*sin+side*22.118*cos)
   let wantZ=authority*(-front*cruise*cos+side*22.118*sin)
   let approach=false
   if(auto){
     const x=auto.x-p.x,z=auto.z-p.z,range=Math.hypot(x,z)
     if(auto.hold&&p.v>1.17){auto.x=p.x;auto.z=p.z;wantX=wantZ=0}
     else{
      const k=Math.min(.761,8.52/Math.max(.001,range))
      wantX=x*k;wantZ=z*k
     }
     approach=range<.32&&p.v<.51
     if(!approach&&h<4.9&&!auto.hold)altitude=Math.max(altitude,auto.y(d)+hang+5.73)
     if(approach&&h<8.5&&(surface.steep||surface.liquid)){
       auto=null;altitude=p.y+3.1;approach=false
       announce(surface.liquid?"Woda · wybierz ląd":"Brak płaskiego miejsca · zawis")
     }
   }
   const fence=(x,v,l,r,t)=>clamp(t,-Math.min(76,Math.max(-7,(x-l-10)*.275+v*.246)),Math.min(76,Math.max(-7,(r-x-10)*.275-v*.246)))
   let tx=fence(p.x,p.vx,west,east,wantX),tz=fence(p.z,p.vz,north,south,wantZ)
   edge=Math.abs(tx-wantX)+Math.abs(tz-wantZ)>.01
   let velocity=Math.hypot(tx,tz)
   if(velocity>cruise&&front!==0){tx*=cruise/velocity;tz*=cruise/velocity}
   let dx=tx-p.vx,dz=tz-p.vz
   let braking=(velocity<.02||emergency||edge)
   const drag=.00357*Math.max(.2,p.v)
   const max=emergency?9.35:braking?7.62:fast?8.56:6.96
   const factor=Math.min(max/Math.max(.001,Math.hypot(dx,dz)),braking?2.19:auto?2.1:1.324)
   const ax=dx*factor,az=dz*factor
   // Tip the disk into the commanded acceleration. Cyclic is expressed in
   // the aircraft frame. The governor holds height through a coordinated turn.
   const thrustX=ax*cos+az*sin,thrustZ=az*cos-ax*sin
   const cruiseBias=Math.min(.235,p.v*.00327)*clamp((p.vx*sin-p.vz*cos)*.087,-1,1)
   const attitude=auto?.399:.566
   let goalPitch=lohi(Math.atan2(thrustZ,G)*.693-cruiseBias,attitude)
   let goalBank=lohi(Math.atan2(thrustX,G)*.731+spin*p.v*.0028,attitude)
   let settle=ease(.01,2.4,h)
   if(h<2.4&&p.v<4.87){
     goalPitch=lerp(surface.tiltX,goalPitch,settle)
     goalBank=lerp(surface.tiltZ,goalBank,settle)
   }
   s.cyclicX=damp(s.cyclicX,lohi(goalBank*1.93,1),dt*8.46)
   s.cyclicZ=damp(s.cyclicZ,lohi(-goalPitch*1.93,1),dt*8.46)
   p.pitch=damp(p.pitch,goalPitch,dt*5.75)
   p.bank=damp(p.bank,goalBank,dt*5.51)
   pose()
   const push=1-Math.exp(-dt*(braking?8.71:5.92))
   s.ax=lerp(s.ax||0,ax,push);s.az=lerp(s.az||0,az,push)
   const prev=p.v
   p.vx+=s.ax*dt;p.vz+=s.az*dt
   if(braking&&p.v<.24){
    p.vx=gate(p.vx,1.04,dt);p.vz=gate(p.vz,1.04,dt)
    if(!p.vx&&!p.vz)s.ax=s.az=0
   }
   p.v=Math.hypot(p.vx,p.vz)
   s.acceleration=(p.v-prev)/dt
   p.boost=damp(p.boost,fast?1:0,dt*4.6)
   s.brake=damp(s.brake,emergency?1:0,dt*5.35)
   let lift=0
   if(approach||up){
     altitude=null
     const down=h<0?.55:Math.min(approach?9.63:12.556,(approach?.718:1.208)+Math.max(0,h)*(approach?.53:.621))
     lift=approach||up<0?-down:(fast?15.7:11.976)*lerp(.423,1,ease(.08,3.14,h))
   }else{
     if(altitude==null)altitude=p.y+p.vy*Math.max(.224,Math.abs(p.vy)/(p.vy>0?12.82:15.76))
     altitude=Math.min(1200,Math.max(altitude,surface.base+hang+.42))
     lift=lohi((altitude-p.y)*1.17,8.57)
   }
   lift=Math.min(lift,(1200-p.y)*1.6)
   let ay=clamp((lift-p.vy)*3.49,-6.41,7.88)
   // Additional loading in a bank, reduced collective in ground effect.
   let thrust=(G+ay)/Math.max(.55,Math.cos(p.bank)*Math.cos(p.pitch))
   let command=clamp(thrust*.0552-.064*ge+drag*.421,.069,1)
   collect=damp(collect,command,dt*4.62)
   p.rotor=damp(p.rotor,1-.031*clamp(command-.48,0,1),dt*6.46)
   s.g=damp(s.g,thrust/G,dt*5.9)
   p.vy+=ay*dt
   p.x=clamp(p.x+p.vx*dt,west+3.6,east-3.6)
   p.z=clamp(p.z+p.vz*dt,north+3.6,south-3.6)
   p.y=Math.min(1200,p.y+p.vy*dt)
   if(p.y===1200)p.vy=Math.min(0,p.vy)
   if(h<4){
    let bottom=field.contact(p,q)
    if(p.y<=bottom.required+.003)touchdown(bottom)
   }
 }
 function step(delta,keys=new Set(),pad){
   if(!p.helicopter)return dist
   const has=(...args)=>+args.some(key=>keys.has(key))
   const c={
    up:has("KeyW")-has("KeyS"),front:has("ArrowUp")-has("ArrowDown"),
    side:has("ArrowRight")-has("ArrowLeft"),turn:has("KeyD","KeyE")-has("KeyA","KeyQ"),
    brake:has("Space"),boost:has("ShiftRight","ShiftLeft","Nitro")
   }
   if(pad){
    c.up||=pad.rt-pad.lt;c.front||=-pad.y;c.side||=pad.x;c.turn||=pad.shoulder
    c.brake||=pad.a;c.boost||=pad.fast
   }
   acc+=Math.min(.25,delta)
   const dt=1/120
   while(acc>=dt-1e-8){
     acc-=dt;clock+=dt;cool=Math.max(0,cool-dt)
     if(s.crashed){p.rotor=damp(p.rotor,0,dt*2.7);continue}
     s.compression=damp(s.compression,0,dt*5.32)
     const x=p.x,y=p.y,z=p.z
     if(s.onGround)ground(dt,c)
     else advance(dt,c)
     dist+=Math.hypot(p.x-x,p.y-y,p.z-z)
     probes-=dt
     if(probes<=0&&!s.crashed){
       let agl=p.y-field.space.ground(p.x,p.z)
       let obstacle=field.obstacle(p,q,agl)
       if(obstacle)collision(obstacle)
       probes=1/(p.v>29?120:p.v>4?60:24)
     }
   }
   instruments()
   return dist
 }
 function deflect(h){
  auto=null
  if(s.onGround){
   p.x+=h.nx*Math.min(.29,h.impulse*.032)
   p.z+=h.nz*Math.min(.29,h.impulse*.032)
   p.y=field.contact(p,q).required
   p.v=p.vx=p.vz=p.vy=0
   s.compression=clamp(h.impulse*.11,0,1)
  }else{
   altitude=p.y
   p.v=Math.hypot(p.vx,p.vz)
   p.bank=clamp(p.bank+h.twist*.061,-.756,.756)
   p.pitch=clamp(p.pitch+h.ny*h.impulse*.026,-.695,.695)
   spin=clamp(spin+h.twist*.62,-2.61,2.61)
  }
  pose();instruments()
 }
 return {start,stop,key,step,field,q,deflect,collision}
}
