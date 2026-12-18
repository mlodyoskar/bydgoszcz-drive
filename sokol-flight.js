// Flight controls for the wearable Sokół. The existing pedestrian solver
// keeps ownership of position, contact sweeps, water and bridge clearance.
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const unit=v=>clamp(Number(v)||0,0,1)
const ease=t=>(t=unit(t),t*t*(3-2*t))
const damp=(a,b,k,h)=>b+(a-b)*Math.exp(-k*h)
const move=(a,b,step)=>a+clamp(b-a,-step,step)
export const suitCruise=42.5,suitBoost=87.5,suitOverdrive=175,suitHyper=277.5

export function flySuit(s,input,dt,agl,ceiling){
 const height=Number.isFinite(agl)?Math.max(0,agl):100
 const turn=clamp(Number(input.turn)||0,-1,1)
 const drive=unit(input.up)-unit(input.down)
 const climb=unit(input.ascend)-unit(input.descend)
 const third=drive>0?unit(input.hyper):0
 const second=drive>0?Math.max(unit(input.overdrive),third):0
 const accelerate=Math.max(unit(input.boost),second)*(drive||climb?1:0)
 // The central nozzle progressively unloads within the last few metres.
 // A hard reverse command takes precedence over either accelerator.
 const clearance=ease((height-.86)/2.57)
 const ground=ease((height-.35)/2.13)
 const landing=climb<0?ease((height-.6)/19.4):1
 const n=Math.max(1,Math.ceil(dt*120)),h=dt/n
 if(climb)s.jetLift=null
 for(let i=0;i<n;i++){
   const ignition=ease(((s.age??2)+i*h-.155)/.42)
   s.open=Math.max(0,s.open-h*3.43)
   s.boost=damp(s.boost,accelerate*ignition,accelerate?4.3:7.8,h)
   const speed=Math.hypot(s.vx,s.vz)
   const want=second*ease((s.boost-.083)/.54)*ignition
   // The dorsal cowls part before the long burn starts. Its exhaust
   // trails off on button release while drag acts immediately.
   s.overdrive=damp(s.overdrive||0,want,want?5.56:9.25,h)
   if(!want&&s.overdrive<.0005)s.overdrive=0
   const burn=ease((s.overdrive-.13)/.84)*clearance*second
   const ignitePods=third*ease((s.overdrive-.39)/.57)
   s.hyper=damp(s.hyper||0,ignitePods,ignitePods?5.83:9.48,h)
   if(!ignitePods&&s.hyper<.0005)s.hyper=0
   const surge=ease((s.hyper-.13)/.84)*clearance*third
   const peak=clamp((speed-suitOverdrive)/(suitHyper-suitOverdrive),0,1)
   const excess=clamp((speed-suitBoost)/(suitOverdrive-suitBoost),0,1)
   const load=clamp(speed/suitBoost,0,1)
   // Steering changes the thrust vector before the roll animation catches
   // up. Even a full opposite bank cannot suppress a reversal. Rotate
   // existing momentum too, instead of braking to force a new heading.
   const bankLimit=.305+load*.712+.175*excess+.073*peak
   s.bank=damp(s.bank,turn*bankLimit,turn*s.bank<0?15.6:10.45,h)
   const response=.81*turn+.19*s.bank/bankLimit
   s.turnRate=response*(2.31-.53*load+.194*excess-.068*peak)
   const delta=s.turnRate*h
   s.a+=delta
   const vector=delta*(.69+.242*load+.044*excess)
   if(vector){
    const c=Math.cos(vector),v=Math.sin(vector)
    const vx=s.vx
    s.vx=c*vx-v*s.vz
    s.vz=v*vx+c*s.vz
   }
   const sn=Math.sin(s.a),cs=Math.cos(s.a)
   const forward=sn*s.vx-cs*s.vz
   // Leave enough distance to enter a feet-first landing. A strut or
   // pavement edge just below the boots is not a request to land.
   const ideal=drive*(drive>0?suitCruise+(suitBoost-suitCruise)*s.boost+(suitOverdrive-suitBoost)*burn+(suitHyper-suitOverdrive)*surge:10+8*s.boost)
   const cruise=ideal*(.283+.717*ground)*(.072+.928*landing)*ignition
   const brake=!drive||forward*drive<0||forward>cruise+4
   const normal=(brake?51:31)+s.boost*16+load*Math.abs(turn)*77+(1-landing)*38
   const force=normal+(brake?excess*159+peak*212:burn*92+surge*125)+excess*Math.abs(turn)*94
   const dx=sn*cruise-s.vx,dz=-cs*cruise-s.vz
   const error=Math.hypot(dx,dz)
   const gain=Math.min(1-Math.exp(-(brake?6.89:5.21)*h),force*h/Math.max(.0001,error))
   s.vx+=dx*gain;s.vz+=dz*gain
   // Forward flight rotates the whole shell, while the visor remains
   // pointed ahead. In a climb the real velocity vector raises the head.
   const horizontal=ease((forward-2.7)/23.4)
   const path=Math.atan2(s.vy,Math.max(16,forward))
   const bankedPitch=1.562-clamp(path,-.73,.91)
   const hover=clamp((cruise-forward)*.010+drive*.184,-.447,.478)
   s.pitch=damp(s.pitch,hover+(bankedPitch-hover)*horizontal,6.69,h)
   let vertical=climb>0?climb*(18+17*s.boost+14*burn+16*surge):climb*(1.68+landing*(12.32+10*s.boost))
   if(s.jetLift!=null){
    const gap=s.jetLift-(s.y||0)
    if(gap<.024)s.jetLift=null
    else vertical=Math.min(7.5,gap*3.94)
   }
   vertical=Math.min(vertical,clamp((ceiling-height)*1.31,-12,65))
   const old=s.vy
   const upward=Math.min(89,38+14*s.boost+Math.max(0,-old-5)*4.65)
   const downward=31.4+8.8*s.boost
   s.vy=move(old,damp(old,vertical,vertical>old?6.83:5.14,h),(vertical>old?upward:downward)*h)
   const accel=(s.vy-old)/h
   const heat=.413+.257*load+.22*s.boost+.12*Math.abs(s.bank)+Math.min(.18,error*.017)
   s.thrust=damp(s.thrust,clamp(heat+.008*accel+.005*vertical,.12,1),10.82,h)
 }
 if(!drive&&s.vx*s.vx+s.vz*s.vz<1e-6)s.vx=s.vz=0
 if(!climb&&s.jetLift==null&&Math.abs(s.vy)<.001)s.vy=0
 s.speed=Math.hypot(s.vx,s.vz)
}
