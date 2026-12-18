import {Euler,Quaternion} from "three"
import {aerodrome} from "./flightField.js"
import {clamp,damp,lerp} from "./util.js"
const deg=180/Math.PI
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const curve=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const folded=[[0,1.42,0,1.158],[0,1.52,1.471,.688],[-.65,2.4,-.491,.592]]
const shape=[...folded,[.154,1.884,-2.61,.327],[.185,1.45,-4.952,.377]]
for(const sign of [-1,1]){
 for(let j=1;j<=9;j++)shape.push([sign*(1+j*.634),1.645+j*.061,-.19+.255*j,.328])
 shape.push([sign*2.503,1.405,.99,.596],[sign*.95,2.174,3.988,.451],[sign*1.656,3.509,4.582,.27])
}
// Powered lift and a coordinated-turn flight envelope for the convertible.
// The origin stays on the lower run of the tracks, even when airborne.
export function kxDynamics(d,p,{toast=()=>{},impact=()=>{}}={}){
 const field=aerodrome(d),e=new Euler(),q=new Quaternion()
 let s,elapsed=0,startHeight=0,turn=0,command=0,landing=null,boundary=null,boostHold=false
 const ground=(x,z)=>field.ground(x,z)
 function instruments(){
  q.setFromEuler(e.set(p.pitch,-p.a,-p.bank,"YXZ"))
  s.ias=3.6*p.v;s.altitude=p.y;s.agl=Math.max(0,p.y-ground(p.x,p.z))
  s.climb=p.vy;s.heading=(p.a*deg%360+360)%360
  s.bank=p.bank*deg;s.pitch=p.pitch*deg
  s.gear=1-s.morph;s.gearDown=s.gear>.5
  p.throttle=s.thrust;p.rpm=800+6200*s.thrust
  p.acc=s.acceleration;p.injecting=p.boost>.12
  s.warning=s.crashed?"KOLIZJA":boundary!==null?"GRANICA MAPY":
   p.y>2160?"PUŁAP":!landing&&s.stage==="air"&&s.agl<22?"NISKI LOT":""
 }
 function start(){
  field.reset()
  elapsed=turn=0;landing=boundary=null;boostHold=false
  startHeight=p.y
  const speed=Math.max(0,p.v||0)
  command=clamp(speed,69,178)
  Object.assign(p,{winged:true,flying:true,helicopter:false,air:false,site:null,v:speed,vy:0,
   vx:speed*Math.sin(p.a),vz:-speed*Math.cos(p.a),omega:0,turn:0,steer:0,slip:0,
   hand:false,brake:false,skid:0,bump:0,recoil:0,acc:0,lat:0,spin:0,suspension:0})
  s=p.flight={winged:true,stage:"launch",morph:0,thrust:.22,g:1,acceleration:0,
   roll:0,elevator:0,brake:0,gear:1,compression:0,aoa:0,slip:0,distance:0,landing:false,
   finished:false,landings:0,onGround:false,crashed:false}
  instruments()
 }
 function stop(){
  p.flying=p.winged=false;p.flight=null;p.injecting=false;p.boost=p.throttle=0
  p.v=p.vx=p.vy=p.vz=p.pitch=p.bank=p.acc=p.lat=0
  landing=null
 }
 // Pick an open patch ahead along the actual velocity vector. A blocked site
 // can fall back to a checked nearby street, never to the jet runway spawn.
 function chooseSite(){
  const time=.919+.00238*p.v
  const [west,north,east,south]=d.bounds||[-9000,-9900,14200,8900]
  const x=clamp(p.x+time*p.vx,west+181,east-181)
  const z=clamp(p.z+time*p.vz,north+181,south-181)
  function check(o){
   if(!o||Math.hypot(o.x-x,o.z-z)>108)return
   const sf=d.surface?.(o.x,o.z)??{y:ground(o.x,o.z)}
   if((!sf.bridge&&d.submerged?.(o.x,o.z))||d.blocking?.(o.x,o.z))return
   if(Number.isFinite(d.ceiling?.(o.x,o.z,sf.y,5.1)))return
   if(d.clearPose&&!d.clearPose({...o,vehicle:3},2))return
   // Leave the entire folded chassis clear of roof outlines.
   for(const across of [-1.17,0,1.17])for(const fwd of [-1.97,0,2.19]){
    const u=o.x+Math.sin(o.a)*fwd+Math.cos(o.a)*across
    const v=o.z-Math.cos(o.a)*fwd+Math.sin(o.a)*across
    if(field.roof(u,v)>sf.y+.25)return
   }
   return {x:o.x,z:o.z,y:sf.y,a:o.a}
  }
  let site=check({x,z,a:p.a})
  if(site)return site
  for(const [dx,dz] of [[0,0],[12,0],[-12,0],[0,12],[0,-12],[35,24],[-35,-24]]){
   site=check(d.safe?.(x+dx,z+dz,{a:p.a}))
   if(site)return site
  }
  return null
 }
 function request(){
  const dest=chooseSite()
  if(!dest){toast("Brak miejsca · przeleć nad drogę i naciśnij X");return}
  const distance=Math.hypot(dest.x-p.x,dest.z-p.z)
  const transit=clamp(1.233+distance*.006,1.45,3.9)
  let safe=Math.max(ground(p.x,p.z)+31,dest.y+31)
  // Survey the swept corridor, including both wing tips. At low altitude
  // lift clear of roofs before travelling sideways to the touchdown point.
  const samples=Math.max(12,Math.ceil(distance/5))
  const left=Math.cos(p.a)*6.8,side=Math.sin(p.a)*6.8
  for(let i=0;i<=samples;i++){
   const x=lerp(p.x,dest.x,i/samples),z=lerp(p.z,dest.z,i/samples)
   safe=Math.max(safe,field.roof(x,z)+13,field.roof(x-left,z-side)+8,field.roof(x+left,z+side)+8,ground(x,z)+29)
  }
  const altitude=clamp(p.y,safe,safe+18)
  const high=Math.max(0,p.y-altitude),rise=Math.max(0,altitude-p.y)/48
  landing={dest,x:p.x,y:p.y,z:p.z,a:p.a,pitch:p.pitch,bank:p.bank,
    vx:p.vx,vz:p.vz,morph:s.morph,transit,altitude,
    rise,over:rise+Math.max(transit,1+high/174),duration:clamp(1.816+(altitude-dest.y)*.013,2.09,3.91),time:0}
  s.landing=true;s.stage="approach";boundary=null;turn=0
  toast("Lądowanie · X przerywa manewr")
 }
 function key(code){
  if(code!=="KeyX"&&code!=="KeyB")return false
  if(s.crashed){toast("R · wróć na drogę");return true}
  if(!landing)request()
  else{
   landing=null;s.landing=false;s.stage="launch"
   startHeight=p.y;elapsed=s.morph*1.86
   command=Math.max(49,Math.min(p.v,180))
   toast("Wznawiam lot")
  }
  return true
 }
 function descend(dt){
  const l=landing,t=l.time+=dt,D=l.dest
  const u=clamp((t-l.rise)/l.transit,0,1),a=curve(u)
  // Cubic Hermite with the entry velocity as the initial tangent.
  const impulse=l.rise?0:l.transit*u*(1-u)**2
  const x=lerp(l.x,D.x,a)+impulse*l.vx,z=lerp(l.z,D.z,a)+impulse*l.vz
  const final=(t-l.over)/l.duration,k=curve(final)
  let y=lerp(l.y,l.altitude,curve(t/(l.rise||l.over)))
  if(t>l.over)y=lerp(l.altitude,D.y,k)
  p.vx=(x-p.x)/dt;p.vz=(z-p.z)/dt;p.vy=(y-p.y)/dt
  p.v=Math.hypot(p.vx,p.vz);p.x=x;p.z=z;p.y=y
  p.a=l.a+a*angle(D.a-l.a)
  p.pitch=l.pitch*(1-a)+.079*Math.sin(Math.PI*u)
  p.bank=l.bank*(1-a)
  s.roll=p.bank;s.elevator=p.pitch;s.brake=1-k
  s.thrust=.3+.367*Math.sin(Math.PI*k)
  s.stage=final>0?"fold":"approach"
  s.morph=lerp(l.morph,1,a)*(1-curve(final*1.29))
  p.boost=damp(p.boost,0,dt*7)
  if(final>=1){
   s.landingRate=Math.abs(p.vy);s.landings=1;s.finished=s.onGround=true
   p.v=p.vx=p.vz=p.vy=s.thrust=0
  }
 }
 function collision(kind,event){
  const speed=Math.hypot(p.v,p.vy)
  s.crashed=true;s.kind=kind;p.damage=1
  p.v=p.vx=p.vy=p.vz=p.boost=s.thrust=s.acceleration=0
  p.injecting=false;p.throttle=0;s.ias=s.climb=s.thrust=0
  instruments()
  impact(event||{kind,fragile:false,x:p.x,z:p.z,y:p.y,speed,nx:-Math.sin(p.a),nz:Math.cos(p.a),dx:0,dz:0})
  toast("Kolizja · "+kind+" · R wraca na drogę")
 }
 function pilot(dt,c){
  elapsed+=dt
  const launch=elapsed<1.86
  s.stage=launch?"launch":"air"
  s.morph=clamp(elapsed/1.86,0,1)
  const thrust=curve((elapsed-.56)/1.31)
  let steer=c.turn,stick=c.pitch
  const [west,north,east,south]=d.bounds||[-9000,-9900,14200,8900]
  const buffer=246+3.12*p.v
  if(boundary!==null){
   if(Math.cos(boundary-p.a)>.94)boundary=null
  }else if(p.x<west+buffer&&p.vx<0||p.x>east-buffer&&p.vx>0||
      p.z<north+buffer&&p.vz<0||p.z>south-buffer&&p.vz>0){
   boundary=Math.atan2(1800-p.x,p.z+460)
  }
  if(boundary!==null){
   steer=clamp(angle(boundary-p.a)*1.715,-1,1)
   stick=s.agl<99?.44:0
  }
  turn=damp(turn,steer,dt*5.7)
  const brake=c.stop&&!launch,boost=c.boost&&!brake&&!c.down
  if(boost)boostHold=true
  if(boostHold&&!boost){command=Math.min(178,p.v);boostHold=false}
  if(brake)command=0
  else command=clamp(command+(c.up*41-c.down*61)*dt,0,178)
  s.brake=damp(s.brake,brake||c.down?1:0,dt*7.1)
  p.boost=damp(p.boost,boost?1:0,dt*(boost?8:5))
  let target=boost?254:command
  const cruise=clamp((target-p.v)*2.65,-(brake?97:56),30+39*p.boost)
  p.v=clamp(p.v+dt*cruise*(launch?thrust:1),0,254)
  const speed=p.v
  p.a+=dt*turn*(1.027-.51*clamp(speed/239,0,1))*thrust
  p.bank=damp(p.bank,turn*(.183+.84*clamp(speed/71,0,1))*thrust,dt*4.67)
  const lift=curve(elapsed/.396)*(1-curve((elapsed-1.935)/1.35))
  const nominal=stick*clamp(speed*.687+16,16,152)
  const climb=lift*34.7+(1-lift)*nominal
  const want=clamp(climb,Math.max(-158,-(p.y-ground(p.x,p.z)-.49)*2.07),Math.max(0,(2200-p.y)*1.367))
  p.vy=damp(p.vy,want,dt*(launch?9.47:4.64))
  if(brake)p.vy=damp(p.vy,0,dt*6.28)
  const tilt=clamp(Math.atan2(p.vy,Math.max(47,speed)), -1.053,1.054)
  p.pitch=damp(p.pitch,tilt*(1-.723*lift),dt*6.41)
  const across=Math.cos(p.pitch)*speed
  p.vx=across*Math.sin(p.a);p.vz=-across*Math.cos(p.a)
  p.x+=dt*p.vx;p.z+=dt*p.vz;p.y=Math.min(2200,p.y+dt*p.vy)
  const base=ground(p.x,p.z)
  if(launch)p.y=Math.max(p.y,Math.min(startHeight,base))
  else if(p.y<base+.52&&p.vy<=0){p.y=base+.52;p.vy=0}
  s.thrust=damp(s.thrust,clamp(.142+.783*lift+.562*speed/200+.38*p.boost+.003*cruise,.086,1),dt*6)
  s.roll=turn;s.elevator=stick
  // A rolling launch must not tunnel through buildings before the wings
  // are fully deployed. Leave the starting bridge deck clear of the tracks.
  const clear=p.y-startHeight
  if(launch&&speed>1&&clear<2.1){
   const roof=field.roof(p.x+2.17*Math.sin(p.a),p.z-2.17*Math.cos(p.a))
   if(roof>p.y+.15)collision("budynek")
  }else if((!launch||clear>=2.1)&&p.y-base<158){
   q.setFromEuler(e.set(p.pitch,-p.a,-p.bank,"YXZ"))
   const kind=field.hazard(p,q,p.y-base,s.morph<.725?folded:shape)
   if(kind)collision(kind)
  }
 }
 function step(dt,keys,pad){
  if(!p.winged||s.crashed||s.finished||dt<=0)return s.distance
  const has=k=>keys.has(k)
  const c={up:+has("KeyW"),down:+has("KeyS"),
   turn:+(has("KeyD")||has("ArrowRight"))-(has("KeyA")||has("ArrowLeft")),
   pitch:+has("ArrowDown")-has("ArrowUp"),stop:has("Space"),
   boost:has("ShiftLeft")||has("ShiftRight")||has("Nitro")}
  if(pad){
   c.up=Math.max(c.up,pad.rt);c.down=Math.max(c.down,pad.lt)
   c.pitch||=pad.y;c.turn||=pad.x||pad.shoulder;c.stop||=pad.a;c.boost||=pad.fast
  }
  dt=Math.min(.25,dt)
  let steps=Math.max(1,Math.ceil(dt*120-1e-8)),h=dt/steps
  for(let i=0;i<steps&&!s.crashed&&!s.finished;i++){
   const x=p.x,y=p.y,z=p.z,v=p.v,vy=p.vy
   if(landing)descend(h)
   else pilot(h,c)
   s.acceleration=clamp((p.v-v)/h,-110,100)
   s.distance+=Math.hypot(p.x-x,p.y-y,p.z-z)
   s.g=damp(s.g,clamp(1+(p.vy-vy)/h/9.81+p.bank**2*1.5,-4,9),h*3.2)
  }
  instruments()
  return s.distance
 }
 function deflect(h){
  if(landing){landing=null;s.landing=false;s.stage="air";elapsed=Math.max(1.86,elapsed)}
  const flat=Math.hypot(p.vx,p.vz)
  p.v=clamp(flat,0,254)
  if(flat>1.2)p.a=Math.atan2(p.vx,-p.vz)
  p.bank=clamp(p.bank+h.twist*.087,-1.28,1.28)
  turn=clamp(turn+h.twist*.23,-1,1)
  command=clamp(p.v,0,178);boostHold=false
  instruments()
 }
 return {q,field,start,stop,key,step,deflect,collision}
}
export {shape as kxFootprint}
