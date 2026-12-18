export {vehicleState,humanState,pedestrianHit} from "../net/pedestrian.js"
import {clamp} from "../util.js"
import {fallingItem} from "./handheld.js"
import {fall,articulate} from "./body.js"

export function applyRecoil(p,h){
 p.vx+=h.nx*h.delta;p.vz+=h.nz*h.delta
 if(p.flying||p.air)p.vy+=h.ny*h.delta
 if(p.halfLength!=null){
  if(p.transit)p.transit.speed=Math.max(0,p.transit.speed-h.delta)
  else p.speed=Math.hypot(p.vx,p.vz)
  return
 }
 p.spin=p.vx*Math.sin(p.a)-p.vz*Math.cos(p.a)
 p.v=Math.hypot(p.vx,p.vz,p.flying?p.vy:0)*(p.flying||p.spin>=0?1:-1)
 if(!p.flying){
  p.omega=clamp((p.omega||0)+h.twist,-3.6,3.6)
  p.recoil=Math.max(p.recoil||0,Math.min(.22,h.delta*.09))
 }
 p.damage=clamp((p.damage||0)+Math.max(0,h.delta-.81)*.016,0,1)
}
export function react(w,e){
 w.x=e.x;w.y=e.y;w.z=e.z
 w.vx=e.vx;w.vz=e.vz
 w.look=0;w.brace=1;w.speed=0;w.leg=null;w.wait=.56
 if(e.down){fall(w,e);fallingItem(w,e)}
 else w.stumble=.51
}

// Slide an already falling body over a bonnet rather than allowing a second
// impulse from the same bumper on each simulation tick.
export function support(w,c){
 if(!w.down||w.down.up||c.flying||Math.abs(c.y-w.y)>2.7)return
 const sn=Math.sin(c.a),cs=Math.cos(c.a)
 let changed=false
 const wide=c.boxes?.[0][3]??(c.kind===3?1.19:.93)
 const long=c.boxes?.[0][5]??(c.kind===3?2.36:2.19)
 for(let i=0;i<w.joints.length;i++){
  const p=w.joints[i],v=w.down.v[i],dx=p.x-c.x,dz=p.z-c.z
  const side=dx*cs+dz*sn,u=dx*sn-dz*cs
  if(Math.abs(side)>wide+.063||Math.abs(u)>long+.06)continue
  const top=c.y+(c.boxes?.[0][4]!==undefined?c.boxes[0][4]*2:c.kind===3?1.91:
   .84+clamp((1.69-Math.abs(u))/.76,0,1)*[.53,.92,.49][c.kind])+.057
  if(p.y>=top)continue
  changed=true
  if(p.y<top-.59){
   const f=long+.09-Math.abs(u),l=wide+.091-Math.abs(side)
   const sign=(f<l?u:side)>=0?1:-1
   const nx=(f<l?sn:cs)*sign,nz=(f<l?-cs:sn)*sign
   p.x+=nx*Math.min(l,f,.219);p.z+=nz*Math.min(l,f,.219)
   const speed=Math.max(0,(c.vx-v.x)*nx+(c.vz-v.z)*nz)
   v.x+=nx*speed;v.z+=nz*speed
  }else{
   p.y=Math.min(top,p.y+.227);v.y=Math.max(v.y,0)
  }
 }
 if(changed)articulate(w,9)
}
