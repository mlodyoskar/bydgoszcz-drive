import {clamp} from "./util.js"

// A four-patch sprung body follows the actual wheel contact heights. Keep
// its motion separate from the rigid road plane used for swept collisions,
// grade forces, ramps and network poses. Angles in radians, travel in m.
const suspension=[
 // angular frequency, damping ratio, compression, droop, pitch/g, roll/g
 [11.77,.67,.092,.084,.026,.043], // GT
 [ 8.96,.61,.151,.152,.041,.067], // Trail
 [15.92,.76,.072,.076,.018,.032]  // RS
]
const wheelbase=2.76,track=1.61
function initialise(p,id){
 const corners=new Float64Array(4),heights=new Float64Array(4)
 for(let i=0;i<4;i++)corners[i]=heights[i]=p.contactY[i]
 return {id,corners,heights,rates:new Float64Array(4),travel:new Float64Array(4),
  trend:new Float64Array(4),cooldown:[0,0],pitch:0,roll:0,heave:0}
}
export function axleStep(p,dt,hit){
 const id=p.vehicle??0,tune=suspension[id]
 if(!tune||!p.contactY){p.ridePose=null;return}
 if(!dt||p.ridePose?.id!==id||p.air){
  if(p.air){p.ridePose=null;return}
  p.ridePose=initialise(p,id)
 }
 const r=p.ridePose,[w,z,compression,droop,dive,lean]=tune
 const {corners,heights,rates,travel,trend,cooldown}=r
 const loadFront=clamp((p.acc||0)/9.81,-1.34,1)*dive*wheelbase*.5
 const loadSide=clamp((p.lat||0)/9.81,-1.26,1.26)*lean*track*.5
 const speed=Math.abs(p.v),pitch=Math.tan(p.pitch),bank=Math.tan(p.bank)
 const rough=(p.bump||0)*.62
 const c=2*z*w,stiffness=w*w
 let peak=0,loudest=-1,edge=0
 cooldown[0]-=dt;cooldown[1]-=dt
 for(let i=0;i<4;i++){
   const front=i<2?1:-1,side=(i&1)?1:-1
   const road=p.contactY[i],dy=road-heights[i]
   // Estimate the smooth grade independently on each wheel. A sudden
   // change at a kerb, speed hump or recessed drain excites that axle.
   const step=dy-dt*trend[i]
   if(hit&&speed>1.17&&dt&&cooldown[i>>1]<=0&&!p.zone?.ramp&&!p.spring){
    const level=(Math.abs(step)-.009-speed*.00021)*(step<0?.77:1)
    if(level>peak&&Math.abs(dy)<.28){peak=level;loudest=i;edge=step}
   }
   const rate=dt?clamp(dy/dt,-3.8,3.8):0
   trend[i]+=(rate-trend[i])*Math.min(1,dt*22)
   heights[i]=road
   const contact=road+rough*(front*.6+side*.37)
   const target=contact+front*loadFront+side*loadSide
   const displacement=target-corners[i]
   // A mechanical bump stop limits excessive travel at hard edges.
   const amount=displacement-clamp(displacement,-droop*.72,compression*.72)
   const acc=stiffness*(displacement+1.66*amount)+c*(.46*rate-rates[i])
   rates[i]=clamp(rates[i]+dt*acc,-4.5,4.5)
   const y=corners[i]+dt*rates[i]
   corners[i]=clamp(y,contact-compression,contact+droop)
   if(corners[i]!==y)rates[i]*=.24
   const floor=p.y+front*pitch*wheelbase*.5+side*bank*track*.5
   travel[i]=clamp(contact-floor,-droop,compression)
 }
 if(loudest>=0){
  cooldown[loudest>>1]=.116
  hit(loudest,clamp(peak*17.6,.04,1),edge>0)
 }
 const [fl,fr,rl,rr]=corners
 const bodyPitch=Math.atan(((fl+fr)-(rl+rr))/(2*wheelbase))
 const bodyBank=Math.atan(((fr+rr)-(fl+rl))/(2*track))
 r.pitch=clamp(bodyPitch-p.pitch,-dive*1.83,dive*1.83)
 r.roll=clamp(bodyBank-p.bank,-lean*1.64,lean*1.64)
 r.heave=clamp((fl+fr+rl+rr)*.25-p.y,-compression*.87,droop*.88)
 return r
}

// Steering axes meet at the centre of the turn, so the inner wheel uses
// the larger steering angle and the shorter rolling radius.
export function steeringAngle(steer,side){
 const t=Math.tan(steer)
 return Math.atan(t/(1-side*t*track*.5/wheelbase))
}

