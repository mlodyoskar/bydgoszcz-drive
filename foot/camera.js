import {clamp,damp,lerp} from "../util.js"
import {steering} from "./steering.js"
import {turnBy} from "./ground.js"

export function followCamera(camera,world){
 const steer=steering()
 let yaw=0,tilt=0,zoom=0,mode=0,held=0,drag=null,range,eyeY,focus,lateral,boom,declination,last
 let scenic=false
 let shake=0,clock=0,doorOrbit=0,impactOrbit=0,lift=0,settle=0,wingSide=1
 function reset(s,interior=false){
  scenic=false
  steer.reset()
  yaw=s.a;tilt=zoom=held=doorOrbit=impactOrbit=lift=0;drag=null
  eyeY=focus=lateral=range=declination=undefined;settle=0
  boom=interior?5:undefined;last=null;shake=0
  camera.up.set(0,1,0);camera.near=.066
 }
 function next(){
  mode=(mode+1)%3;zoom=0
  return ["Zza ramienia","Szerszy kadr","Bliski kadr"][mode]
 }
 function grab(e){
  scenic=false
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt}
 }
 function move(e){
  if(e.pointerId!==drag?.id)return
  yaw=drag.yaw+(e.clientX-drag.x)*.0063
  tilt=clamp(drag.tilt+(e.clientY-drag.y)*.0046,-.64,.86)
  held=.66
 }
 function release(){drag=null}
 function dolly(y){zoom=clamp(zoom+y*.0018,-1.02,3.8)}
 function turn(dt,k,vertical=0){
  if((k||vertical)&&!drag){
   scenic=false
   yaw+=k*dt*2.15
   tilt=clamp(tilt+vertical*dt*1.52,-.64,.86);held=.54
  }
 }
 function pose(s,dt,approach){
  clock+=dt;held-=dt
  const pack=s.mode==="jetpack",sky=pack||s.mode==="freefall"||s.mode==="chute"
  // Keep the entire wing in frame while it is folding. If the jumper
  // reopens it mid-stroke the lens does not lurch in and out.
  const canopy=s.mode==="chute"||s.mode==="freefall"&&s.open>.244,falling=sky&&!canopy&&!pack
  const wade=s.mode==="wade",swim=s.mode==="swim",low=s.mode==="ragdoll"||s.mode==="recover"
  const waterline=swim||wade||pack&&s.y<s.waterY&&s.agl<.01
  const door=s.mode==="enter"||s.mode==="exit"||!!approach
  if(sky){
   settle=!pack&&s.open>.47?1:0;wingSide=s.bank<-.08?-1:1
  }else if(drag||door||low)settle=0
  else settle=Math.max(0,settle-dt*(s.speed>2?1.56:1.04))
  // On touchdown the wing loses pressure for about a second. Follow it
  // down before returning to the shoulder rather than rushing through it.
  const touchdown=sky?0:Math.min(1,settle*1.41),pan=touchdown*(1-settle)*1.95
  const driverSide=approach?.side??s.side??-1
  const wide=mode===1,close=mode===2
  if(door&&!drag&&(s.mode==="enter"||approach))yaw+=turnBy(yaw,approach?.a??s.a)*(1-Math.exp(-dt*5.22))
  if(scenic&&(s.mode!=="idle"||s.speed>.08))scenic=false
  const auto=!scenic&&!drag&&held<=0&&!door&&!low
  yaw=steer.follow(yaw,s,dt,auto)
  if(auto)tilt=damp(tilt,0,dt*(sky?2.4:2.16))
  const drop=s.target
  const glance=drop&&sky?clamp(Math.atan2(s.y-drop.groundY,Math.max(1,Math.hypot(s.x-drop.x,s.z-drop.z)))-.245,.48,1.093):.48
  const dive=falling?s.dive||0:0
  const suit=pack&&s.suit
  const fire=suit?clamp(s.overdrive||0,0,1):0
  const rush=suit?clamp((s.speed-84)/91,0,1):0
  // The lens widens at ignition, then settles as speed catches up.
  // Limit vibration to the first pulse and retain a stable horizon.
  const peak=suit?clamp((s.speed-170)/107.5,0,1):0
  const pods=suit?clamp(s.hyper||0,0,1):0
  const kick=fire*(1-rush)+.69*pods*(1-peak)*rush
  const cruising=pack?clamp(s.speed/(suit?83:33),0,1):0
  const nearGround=pack?clamp((7.5-s.agl)/4.3,0,1)*clamp((14-s.speed)/9,0,1):0
  const prone=suit?clamp(s.pitch/1.49,0,1):0
  const glanceJet=suit?.277+.146*nearGround+clamp(-s.vy*.012,-.21,.357)+.138*prone-.069*rush-.021*peak:.256+.178*nearGround+clamp(-s.vy*.024,-.122,.336)+.044*cruising
  const pitch=clamp(tilt+(pack?glanceJet:falling?lerp(glance,.958,dive):canopy?.281:swim?.129:low?.396:door?.23:.212),-.6,1.27)
  const base=suit?3.72-.47*prone+.45*cruising+.91*nearGround+.615*kick-.227*rush+.045*peak:pack?4.12+1.24*cruising+1.18*nearGround:canopy?11.33:falling?6.22-2.27*dive:door?s.seat>=1?5.68:4.7:swim?3.48:low?5.26:3.74
  const narrow=clamp((.9-camera.aspect)*2.5,0,1)
  const length=(base+(s.mode==="run"?.392:0))*(wide?1.46:close?.743:1)*(1+narrow*(canopy?.55:door?.28:.12))+zoom
  const offset=suit?1.308-.23*nearGround:pack?1.06-.355*nearGround:swim?1.61:wade?1.19+.23*s.depth:low?.79:canopy?2.99:falling?1.19:door?s.seat>=1?1.45:1.08:close?1.435:1.168
  const side=(door?.53:suit?.32+.176*prone+.302*(s.bank||0)+.236*fire+.071*peak:pack?.22:sky?.265*dive:low||swim?0:close?.48:.386)*(1-narrow*.87)
  const blend=(v,to,rate)=>v==null?to:damp(v,to,rate*dt)
  focus=blend(focus,lerp(offset,2.77,touchdown*touchdown),sky?3.73:8.7)
  const grounded=s.grounded&&!low
  eyeY=blend(eyeY,s.y,grounded?14.1:swim?10:29)
  eyeY=clamp(eyeY,s.y-(pack?.49:sky?.17:.35),s.y+(sky?.24:swim?2.35:.58))
  if(swim)eyeY=Math.max(eyeY,s.waterY-1.42)
  lateral=blend(lateral,lerp(side,wingSide*pan*1.47,touchdown),9.3)
  boom=blend(boom,lerp(length,11.02*(1+narrow*.55),touchdown),canopy?2.88:5.82)
  declination=blend(declination,lerp(pitch,.329,touchdown),drag?41:7.85)
  doorOrbit=blend(doorOrbit,door&&!drag?-driverSide*.86:0,door?7.2:5.7)
  // Follow a glancing blow from the side so the bonnet does not
  // eclipse the avatar for the entire tumble.
  const strike=low&&s.hit&&Math.hypot(s.hit.vx,s.hit.vz)>3.1
  const sideOn=strike?turnBy(yaw,Math.atan2(s.hit.vx,-s.hit.vz)):0
  impactOrbit=blend(impactOrbit,strike&&!drag?clamp(sideOn-(sideOn>0?1:-1)*1.41,-1.47,1.47):0,low?5.29:3.34)
  const angle=yaw+doorOrbit+impactOrbit
  let dx=Math.sin(angle),dz=-Math.cos(angle)
  const ux=-dz,uz=dx
  const sideShift=lateral*(door?-driverSide:1)
  const y=Math.max(eyeY+focus,waterline?s.waterY+.24:-Infinity)
  const horizontal=boom*Math.cos(declination),vertical=boom*Math.sin(declination)
  const dy=swim?Math.max(.18,vertical):vertical
  const sx=sideShift*ux,sz=sideShift*uz
  let tx=s.x+sx,tz=s.z+sz
  let ex=tx-horizontal*dx,ez=tz-horizontal*dz,ey=y+dy
  if(sky&&s.agl>100)camera.near=.28
  else camera.near=.061
  camera.far=sky||s.agl>40?15200:1950
  let safe=1,raise=0
  if(!sky||s.agl<168){
   const scope=world.sight?.(s,boom+.24)
   const count=Math.ceil(boom/.217)
   for(let i=1;i<=count;i++){
    const f=i/count
    const X=lerp(s.x,ex,f),Y=lerp(y,ey,f),Z=lerp(s.z,ez,f)
    if(!world.occluded(X,Y+raise*f,Z,scope,door))continue
    // Rise above bonnets or a sloping verge before shortening the boom.
    // The automatic turn can now cross the car without snapping to a close-up.
    if(!swim&&!sky&&!drag&&raise<2&&f>.15&&!world.occluded(X,Y+2*f,Z,scope,door)){
     let hi=2,lo=raise
     for(let step=0;step<4;step++){
      const test=(hi+lo)/2
      if(world.occluded(X,Y+test*f,Z,scope,door))lo=test
      else hi=test
     }
     raise=Math.min(2,hi+.094)
     continue
    }
    safe=clamp((i-1.14)/count,.078,1);break
   }
  }
  // Contract immediately at masonry. Extend gradually after a doorway so
  // a narrow post does not whip the view behind the player and back.
  lift=last==null?raise:damp(lift,raise,dt*(raise>lift?18.35:5.11))
  ey+=lift
  range=range==null||safe<range?safe:damp(range,safe,dt*6.37)
  ex=lerp(s.x,ex,range);ez=lerp(s.z,ez,range);ey=lerp(y,ey,range)
  if(waterline)ey=Math.max(s.waterY+.37,ey)
  const rise=clamp(1.42-(range*boom),0,1)
  // Backed against a wall, carry the pedestrian's aim up with the eye.
  // Otherwise the shortened boom points straight down at the pavement.
  const shoulder=rise>0&&!door&&!sky&&!low&&!swim&&!wade&&s.mode!=="climb"
  const clearance=shoulder?.92:swim?.57:1.12
  ey+=rise*clearance
  const bob=s.grounded&&!low&&s.speed>.21?Math.min(.016,.004*s.speed)*Math.sin(s.step*Math.PI*2):0
  shake*=Math.exp(-dt*6.4)
  camera.position.set(ex+shake*.053*Math.sin(clock*86),ey+bob+shake*.064*Math.sin(clock*117),ez)
  const ahead=.18+rise*.84
  // Extend the target along the original view slope to steady the short boom.
  const aimY=y+rise*(shoulder?clearance-.84*dy/(horizontal+.18):.08)
  camera.lookAt(s.x+sx*range+dx*ahead,aimY,s.z+sz*range+dz*ahead)
  if(sky)camera.rotateZ(-s.bank*(.16+.081*rush))
  if(fire>.01){
   const impulse=.0057*kick+.00113*rush+.00072*peak
   camera.rotateX(impulse*(Math.sin(clock*49.7)+.39*Math.cos(clock*88)))
   camera.rotateY(impulse*.59*Math.cos(clock*63.1))
  }
  if(shake)camera.rotateZ(shake*.017*Math.sin(clock*57))
  const fov=suit?54+9*cruising+3.46*s.boost+14.25*kick+10.96*rush+6.21*peak:pack?55+10*cruising+4*s.boost:falling?64+5*dive:canopy?54:swim?55:close?50:wide?57:53+(s.mode==="run"?4:0)
  camera.fov=last==null?fov:damp(camera.fov,fov,dt*(5.42+4.57*kick))
  camera.updateProjectionMatrix()
  last=s.mode
 }
 return {get yaw(){return yaw},get manual(){return !!drag||held>0},get range(){return range},get mode(){return mode},
  next,pose,grab,move,release,dolly,turn,reset,
  controls(s,dt,input){return steer.drive(s,dt,yaw,!!drag||held>0,input)},
  clear(){steer.reset();release()},
  preview(a,angle){scenic=true;yaw=a;tilt=angle;held=0;range=eyeY=focus=boom=declination=undefined},
  face(a){yaw=a;held=1.35},kick(v){shake=Math.max(shake,clamp(v,0,1.3))}}
}

