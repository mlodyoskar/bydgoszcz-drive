import {axleStep} from "./suspension.js"
import {model,allTerrain} from "./models.js"
import {clamp,damp,lerp} from "./util.js"
import {collisions} from "./contact.js"
const dt=1/120
const tuning=[
 // lateral grip, resistance, driving grip, suspension noise
 [1,.00,1,.041],        // asphalt
 [.86,.38,.88,.86],     // stone setts
 [.61,1.37,.67,1.0],    // gravel
 [.52,1.98,.54,.88],    // grass
 [.87,.31,.89,.28],     // paving
 [.44,2.2,.46,1.1],
]
const WHEELBASE=2.76
export function chassis(d,p,flow,events={}){
 let accTime=0,time=0,impactTime=-1,delay=0,braked=false,chain,travel=0,impactLock=false
 const contacts=collisions(d,flow,event=>events.impact?.(event))
 function settle(fresh,level=Infinity){
  const u=Math.sin(p.a),v=-Math.cos(p.a)
  let sf=d.surface(p.x,p.z,fresh?level:p.y)
  const Y=(dx,z)=>d.height(p.x+u*dx-v*z,p.z+v*dx+u*z,sf.y,sf.bridge)
  let yfl=Y(1.38,-.805),yfr=Y(1.38,.805),yrl=Y(-1.38,-.805),yrr=Y(-1.38,.805)
  // Fit a tangent plane through the four patches, leaving the excess
  // displacement at each wheel for the suspension rather than the camera.
  let pitch=Math.atan(clamp(((yfl+yfr)-(yrl+yrr))/(2*WHEELBASE),-.52,.52))
  let roll=Math.atan(clamp(((yfr+yrr)-(yfl+yrl))/3.22,-.43,.43))
  let mean=clamp((yfl+yfr+yrl+yrr)*.25,sf.y-.16,sf.y+.26)
  if(!fresh&&(sf.ramp||p.zone?.ramp||p.air)){
   const speed=Math.hypot(p.vx,p.vz)
   const slope=(mean-p.y)/dt
   if(!p.air&&p.zone?.lip&&p.vy>1.63&&slope<p.vy-.6&&speed>4.35){
     // Resolve the upward component along the run-up tangent. This
     // redistributes speed rather than giving the car a free boost.
     p.air=true;p.airTime=0;p.airRange=0;p.airStart=p.y;p.apex=0
     let fraction=clamp(p.vy/Math.max(1,speed),0,.412)
     let impulse=Math.min(9.73,speed*fraction)
     const retain=Math.sqrt(1-(impulse/speed)**2)
     p.vx*=retain;p.vz*=retain;p.vy=impulse
     p.jumpYaw=p.omega
   }
   if(p.air){
    let h=p.y+dt*(p.vy-4.905*dt)
    p.airTime+=dt;p.airRange+=speed*dt;p.vy-=9.81*dt
    p.apex=Math.max(p.apex,h-p.airStart)
    if(h>mean+.002||p.vy>0&&h>mean-.012){
     p.y=h
     const inclination=clamp(Math.atan2(p.vy*Math.sign(p.v||1),Math.max(speed,2)),-.354,.427)
     p.pitch=damp(p.pitch,inclination,dt*4.25)
     p.bank=damp(p.bank,0,dt*1.54)
     p.surface=0;p.bridge=null;p.approach=false;p.zone=sf
     const front=Math.tan(p.pitch)*1.38,offset=Math.tan(p.bank)*.805
     p.contactY=[h+front-offset-.112,h+front+offset-.112,h-front-offset-.112,h-front+offset-.112]
     return
    }
    const impact=Math.max(0,-p.vy)
    p.air=false;p.spring=clamp(impact*.089,0,1);p.settling=0
    p.jump={distance:p.airRange,apex:p.apex,time:p.airTime,speed:impact}
    if(p.airTime>.091)events.touchdown?.(p.jump)
    p.vy=0
   }else if(sf.lip||p.zone?.lip){
    p.vy=damp(p.vy,clamp(slope,-12,speed*.47),dt*38)
   }else p.vy=0
   if(sf.ramp)mean=Math.max(mean,(yfl+yfr+yrl+yrr)*.25-.019)
  }
  p.pitch=fresh?pitch:damp(p.pitch,pitch,dt*(sf.ramp?68:31))
  p.bank=fresh?roll:damp(p.bank,roll,dt*(sf.ramp?45:28))
  p.y=mean
  p.bridge=sf.bridge;p.approach=sf.approach;p.surface=sf.kind;
  p.contactY=[yfl,yfr,yrl,yrr]
  p.zone=sf
 }
 function reset(level){
  Object.assign(p,{vx:0,vz:0,v:0,omega:0,steer:0,turn:0,acc:0,lat:0,slip:0,skim:0,hand:false,grip:1,oversteer:0,slide:0,throttle:0,brake:false,damage:0,recoil:0,kickX:0,kickZ:0,pitch:0,bank:0,bump:0,y:0,combo:0,skid:0,spin:0})
  Object.assign(p,{air:false,vy:0,jump:null,apex:0,airTime:0,airRange:0,spring:0,settling:0,suspension:0})
  Object.assign(p,{nitro:1,boost:0,injecting:false})
  impactLock=false
  accTime=0;delay=0;braked=false;impactTime=-1;chain=null
  settle(true,level);axleStep(p,0);contacts.invalidate();events.reset?.()
 }
 function tick({forward=false,back=false,turn=0,hand=false,nitro=false}){
  time+=dt
  let fx=Math.sin(p.a),fz=-Math.cos(p.a),rx=-fz,rz=fx;
  let longitudinal=p.vx*fx+p.vz*fz,lateral=p.vx*rx+p.vz*rz
  let speed=Math.hypot(p.vx,p.vz)
  // Unlimited boost. Braking and reverse override the accelerator.
  // After a crash release the control once to prevent automatic relaunch.
  if(!nitro)impactLock=false
  const open=!p.air&&nitro&&!impactLock&&!hand&&!back&&longitudinal>-.06&&p.recoil<.035
  if(open)forward=true
  p.injecting=open
  p.boost=damp(p.boost,open?1:0,dt*(open?20:8.7))
  let dir=longitudinal>=0?1:-1
  let slip=Math.atan2(-lateral*dir,Math.abs(longitudinal)+.001)
  const spec=model(p), maximum=spec.max
  const crawler=spec.id===3,trail=spec.id===1||crawler, rs=spec.id===2||crawler, paved=p.surface===0||p.surface===1||p.surface===4
  const patch=trail?allTerrain:tuning
  let [mu,res,drive,noise]=patch[p.surface]||patch[3]
  if(rs&&paved)mu*=crawler?1.73:1.24
  // Scale power, aerodynamic loss and the limiter together, including nitro.
  // Leave the actual world velocity untouched for steering and impacts.
  const scale=paved?spec.scale:crawler?1.64:1, torque=paved?spec.torque:crawler?1.64:trail?spec.torque:1
  const roadSpeed=speed/scale
  p.grip=damp(p.grip,mu*(1-(d.wet||0)*(.188+.041*Math.min(1,speed/25))),dt*7)
  const rolling=speed>0.065
  let loss=torque*(.46+roadSpeed*.016+roadSpeed*roadSpeed*.00136+res*(.28+roadSpeed*.1+roadSpeed**2*.008))
  let braking=(forward&&back)||(back&&longitudinal>.08)||(forward&&longitudinal<-.08)
  if(!back||forward){delay=0;braked=false}
  if(back&&longitudinal>.55)braked=true
  if(back&&longitudinal<=.08)delay+=dt
  let reverse=back&&!forward&&!braking&&delay>(braked?.28:.06)
  // Keys still reach one immediately. Triggers retain their full range,
  // including when metering the brakes or creeping in reverse.
  const gasPedal=clamp(+forward,0,1),brakePedal=clamp(+back,0,1)
  let power=braking?0:forward?gasPedal:reverse?-brakePedal:0
  let slideCmd=hand&&Math.abs(turn)>.02&&speed>4.5&&longitudinal>1
  if(hand&&!slideCmd&&speed<2.1)power=0
  let slide=clamp((speed-4.4)/6,0,1)
  p.oversteer=damp(p.oversteer,slideCmd?1:0,dt*(slideCmd?8:2.55))
  p.turn=damp(p.turn,clamp(turn,-1,1),dt*(turn?(turn*p.turn<0?10:6.7):10.7))
  const steerLim=.596/(1+Math.pow(speed,1.54)*.018)
  p.steer=p.turn*steerLim
  const downforce=rs&&paved?1+(crawler?1.06:.48)*clamp((speed-16)/55,0,1):1
  const roadLimit=13.45*p.grip*downforce/Math.max(3,speed)
  let base=clamp(dir*speed*Math.tan(p.steer)/WHEELBASE,-roadLimit,roadLimit)
  // The two crawler tracks can turn on the spot with neutral throttle.
  if(crawler&&!forward&&!back&&!p.air&&speed<2.1)base+=p.turn*1.28*(1-speed/2.1)
  let desired=base*.105
  // Assisted rear-axle slip. Lateral traction has a finite limit; the
  // desired angle only steers the body, never overwrites momentum.
  let driftBias=p.oversteer*slide
  if(dir>0)desired+=driftBias*p.turn*.815
  let rate=base+(desired-slip)*(1.55+driftBias*2.7)*clamp(speed/4,0,1)
  if(Math.abs(slip)>.98)rate-=Math.sign(slip)*(Math.abs(slip)-.98)*2.5
  p.recoil=Math.max(0,p.recoil-dt)
  p.omega=damp(p.omega,clamp(rate,-2.62,2.62),dt*(p.recoil>.03?2.45:rolling?9.8:12))
  let gas=power>0?power*8.05/(1+Math.max(0,roadSpeed-10)*.0245):power*5.7
  let brake=braking?14.6*(brakePedal||gasPedal)*p.grip*(paved?spec.brake:1):hand?((slideCmd&&forward)?3.84:slideCmd?6.24:11.2)*p.grip:0
  if(hand&&longitudinal< -1)gas=0
  if(hand&&speed<4.4&&forward&&turn&&power)brake=0
  let driveAlong=gas*drive*(power>0?torque:1)
  if(open){
    const jet=12.65*torque*(.53+.47*clamp(roadSpeed/10,0,1))*p.boost
    driveAlong=(driveAlong+jet*drive)*clamp((maximum-speed)*.65/spec.scale,0,1)
  }else if(roadSpeed>54&&power>0)driveAlong*=clamp(55-roadSpeed,0,1)
  if(speed>10&&power<0)driveAlong*=clamp((11.3-speed)/1.3,0,1)
  let grade=clamp(-9.81*Math.sin(p.pitch),-4.7,4.7)
  const gripLoss=driftBias*.49
  let latLimit=p.grip*downforce*14.1*(1-gripLoss)*(braking?.68:1)
  const want=-lateral*(10.7-8.6*driftBias)
  let fy=clamp(want,-latLimit,latLimit)
  if(!rolling&&!power)grade=0
  let thrust=driveAlong+grade
  if(p.air){
    p.omega=p.jumpYaw*Math.exp(-p.airTime*1.95)
    thrust=0;fy=0;brake=0;loss=.00041*speed*speed
  }
  let ux=longitudinal+thrust*dt,uz=lateral+fy*dt
  const raw=Math.hypot(ux,uz)
  let v=Math.max(0,raw-dt*(brake+loss))
  if((braking||hand&&!slideCmd||!power)&&v<.068)v=0
  if(slip>1.45||slip< -1.45)v=Math.min(v,speed)
  v=Math.min(maximum,v)
  let mult=v/Math.max(1.e-6,raw)
  p.vx=(fx*ux+rx*uz)*mult;p.vz=(fz*ux+rz*uz)*mult
  // At RS speeds a single 120 Hz step can move the bumper 1.2 metres
  // beyond a post. Sample contacts at least every 60 cm so a head-on hit
  // resolves against the front edge before a side becomes the closest face.
  const steps=Math.max(1,Math.ceil(v/72)),sub=dt/steps
  let hit
  for(let i=0;i<steps;i++){
    p.a+=p.omega*sub;p.x+=p.vx*sub;p.z+=p.vz*sub
    const contact=contacts.solve(p)
    if(contact&&(!hit||contact.speed>hit.speed))hit=contact
  }
  p.acc=damp(p.acc,clamp((v-speed)*dir/dt,-18,11),dt*10)
  p.lat=damp(p.lat,fy,dt*11)
  if(hit&&hit.speed>1.7&&(time-impactTime>.16||hit.speed>10&&time-impactTime>.065)){
   if(hit.speed>4){p.injecting=false;p.boost=0;impactLock=true}
   impactTime=time;p.recoil=Math.min(.36,hit.speed*.025)
   p.damage=Math.min(1,p.damage+Math.max(0,hit.speed-2.7)*.0145)
   p.kickX=hit.nx*hit.speed;p.kickZ=hit.nz*hit.speed;
   events.impact?.(hit)
   if(chain&&hit.speed>4){events.endDrift?.(chain,true);chain=null}
  }
  settle(false)
  const velocity=Math.hypot(p.vx,p.vz)
  fx=Math.sin(p.a);fz=-Math.cos(p.a)
  let along=p.vx*fx+p.vz*fz,across=-p.vx*fz+p.vz*fx
  p.v=velocity*(along<0?-1:1)
  p.slip=Math.atan2(-across*Math.sign(p.v||1),Math.abs(along)+.001)
  p.skid=Math.min(1,Math.max(0,(Math.abs(across)-1.4)*.205,hand?velocity*.11:0,braking?(velocity-6)*.039:0))
  p.hand=hand;p.throttle=power;p.brake=!!(hand||braking)
  p.spin=along+(slideCmd&&forward?7:0)
  travel+=velocity*dt
  p.bump=noise*Math.min(1,velocity*.105)*(.004*Math.sin(14*travel)+.0065*Math.sin(3.7*travel)+.0035*Math.sin(7.5*travel))
  const angle=Math.abs(p.slip)*180/Math.PI
  if(p.air){p.skid=0;p.bump=0}
  if(p.spring>.001){
   p.settling+=dt
   p.suspension=-.174*p.spring*Math.sin(p.settling*21.2)*Math.exp(-p.settling*7.7)
   if(p.settling>1){p.spring=0;p.suspension=0}
  }
  axleStep(p,dt,events.wheelHit)
  p.slide=!p.air&&p.v>5.35&&angle>12&&angle<74&&p.recoil<=0&&(driftBias>.05||!!chain||p.surface==2)
  if(p.slide){
   if(!chain)chain={start:time,meters:0,maxAngle:0,score:0,combo:1}
   chain.last=time;chain.meters+=velocity*dt;chain.maxAngle=Math.max(chain.maxAngle,angle)
   chain.combo=1+Math.min(4,Math.floor(chain.meters/30)*.5)
   chain.score+=velocity*dt*(1.9+angle*.152)*chain.combo
   if(chain.meters>.7)events.drift?.(chain)
  }
  if(chain&&(time-chain.last>1.2||velocity<1.6)){
   if(chain.meters>.7)events.endDrift?.(chain,false)
   chain=null
  }
  p.combo=chain?.score||0
 }
 function update(delta,input){
  accTime+=Math.min(.2,delta)
  while(accTime>=dt-.0000001){tick(input);accTime-=dt}
  return travel
 }
 reset()
 function land(){
  accTime=0;chain=null;impactLock=false;delay=0;braked=false
  p.air=false;p.spring=p.suspension=p.vy=p.omega=p.turn=p.oversteer=p.steer=p.bump=0
  p.vx=p.vz=p.v=p.boost=p.spin=p.skid=p.lat=p.acc=p.slip=p.recoil=p.throttle=0
  p.injecting=p.hand=p.brake=false
  contacts.invalidate();settle(true,p.y);axleStep(p,0)
 }
 function onlineHit(h){
  if(p.flying)return
  const {nx,ny,nz,speed,impulse,twist,parked}=h
  // Impact point and post-impact velocity are reconciled by net/contacts.
  // Limit an extreme hit in the lightweight cars to their physical envelope.
  if(parked){
   p.v=p.vx=p.vz=p.spin=p.omega=0
  }else{
   p.vx+=nx*impulse;p.vz+=nz*impulse
   if(p.air)p.vy+=ny*impulse
   const scale=Math.min(1,model(p).max/Math.max(.001,Math.hypot(p.vx,p.vz)))
   p.vx*=scale;p.vz*=scale
   p.spin=p.vx*Math.sin(p.a)-p.vz*Math.cos(p.a)
   p.v=Math.hypot(p.vx,p.vz)*(p.spin<0?-1:1)
   p.omega=clamp(p.omega+twist,-3.54,3.54)
   p.recoil=Math.min(.43,speed*.026)
   p.kickX=nx*speed;p.kickZ=nz*speed
   if(!p.air){contacts.invalidate();settle(true,p.y)}
  }
  p.damage=clamp((p.damage||0)+Math.max(0,speed-1.6)*.012,0,1)
  if(speed>3.5){
   p.injecting=false;p.boost=0;impactLock=true
   if(chain){events.endDrift?.(chain,true);chain=null}
  }
  if(speed>1.3)events.impact?.(h)
 }
 return {update,reset,land,onlineHit,contacts,get distance(){return travel}}
}
