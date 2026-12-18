import {clamp} from "../util.js"

// A driver can brake just beside a fallen pedestrian. Keep the *oriented*
// chassis in the same constraint loop as the joints for the entire contact,
// including after the initial impulse and after the wheels have stopped.
export const rollingLimit=25
export function chassisAround(w,traffic,dt){
 const boxes=w.down.boxes??=[]
 let n=0
 for(const c of traffic){
  if(c.flying||Math.abs(c.y-w.y)>2.6)continue
  const crawler=c.vehicle===3
  const length=c.halfLength??(crawler?2.36:2.225)
  const width=c.halfWidth??(crawler?1.196:.949)
  const bound=length+width+1.91+rollingLimit*dt
  if(Math.abs(w.x-c.x)>bound||Math.abs(w.z-c.z)>bound)continue
  const vx=c.vx||0,vz=c.vz||0
  if(vx*vx+vz*vz>rollingLimit**2)continue
  const box=boxes[n++]??={}
  box.x=c.x;box.y=c.y;box.z=c.z
  box.ux=c.ux??Math.sin(c.a);box.uz=c.uz??-Math.cos(c.a)
  box.vx=vx;box.vz=vz
  box.length=length;box.width=width
  box.base=c.transit?2.89:crawler?1.86:.885
  box.cabin=c.transit||crawler?0:c.vehicle===1?.976:c.vehicle===2?.475:.555
 }
 boxes.length=n
 return boxes
}

export function projectChassis(boxes,joints,old,radii,size,remaining){
 let touched=false
 for(const b of boxes){
  // Interpolate back from the final chassis position to each substep,
  // instead of moving a solid bumper a full frame through the limbs.
  const X=b.x-b.vx*remaining,Z=b.z-b.vz*remaining
  for(let i=0;i<joints.length;i++){
   const j=joints[i],r=radii[i]*size
   if(j.y<b.y-.23||j.y>b.y+b.base+b.cabin+r)continue
   const x=j.x-X,z=j.z-Z,u=x*b.ux+z*b.uz,v=z*b.ux-x*b.uz
   const front=b.length+r-Math.abs(u),side=b.width+r-Math.abs(v)
   if(front<=0||side<=0)continue
   const slope=(b.length-.45-Math.abs(u))/.89
   const bevel=(b.width+.063-Math.abs(v))/.347
   const rise=clamp(Math.min(slope,bevel),0,1)
   const top=b.y+r+b.base+b.cabin*rise
   const depth=top-j.y
   if(depth<=0)continue
   touched=true
   if(old[i].y>=top-.038||depth<Math.min(.37,front+.013,side+.013)){
    // Windshields and roof shoulders are slopes. Project along the
    // surface normal so a glancing contact slides out towards a free edge.
    if(rise>0&&rise<1&&b.cabin){
     const along=slope<bevel?b.cabin*Math.sign(u)/.89:0
     const across=slope<bevel?0:b.cabin*Math.sign(v)/.347
     const dy=depth/(1+along*along+across*across)
     j.y+=dy
     j.x+=(b.ux*along-b.uz*across)*dy;j.z+=(b.uz*along+b.ux*across)*dy
    }else j.y=top
    continue
   }
   const shift=(front<side?u:v)>=0?Math.min(front,side):-Math.min(front,side)
   j.x+=shift*(front<side?b.ux:-b.uz)
   j.z+=shift*(front<side?b.uz:b.ux)
  }
 }
 return touched
}

// A person next to a door need not wait for the car to disappear. If a
// stationary bumper still overlaps the space required to stand, shift
// weight to the closest free edge before blending back to the walking pose.
export function spaceToRise(w,dt,blocked){
 const r=w.down
 let clear=true
 for(const b of r.boxes||[]){
  if(Math.abs(w.y-b.y)>1.91)continue
  const x=w.x-b.x,z=w.z-b.z,u=x*b.ux+z*b.uz,v=z*b.ux-x*b.uz
  const gap=.399*w.size
  const front=b.length+gap-Math.abs(u),side=b.width+gap-Math.abs(v)
  if(front<=0||side<=0)continue
  clear=false
  if(r.age<2.1||b.vx*b.vx+b.vz*b.vz>.74**2)continue
  const sign=(front<side?u:v)>=0?1:-1
  const nx=sign*(front<side?b.ux:-b.uz),nz=sign*(front<side?b.uz:b.ux)
  const length=Math.min(front,side)+.037
  if(blocked(w.x+length*nx,w.z+length*nz))continue
  const step=Math.min(length,dt*.698)
  for(const p of w.joints){p.x+=step*nx;p.z+=step*nz}
  w.x=w.joints[0].x;w.z=w.joints[0].z
 }
 return clear
}
