import {vehicleState,pedestrianHit,human,vulnerable} from "../net/pedestrian.js"


// Use the same swept geometry and effective masses as for an NPC. This is
// the only producer of player-on-player impulses. Never treat a person as a
// car-sized barrier, even if an old frame arrives while they are standing up.
export function crossing(previous,vehicle,person){
 if(!previous||vehicle.onFoot||vehicle.paused||vehicle.flight?.crashed||!vulnerable(person))return
 const elapsed=(vehicle.stamp-previous.stamp)|0
 const latency=(vehicle.stamp-person.stamp)|0
 if(elapsed<0||latency<0||latency>15000||previous.epoch!==vehicle.epoch)return
 // Idle poses are deduplicated. A moving pose that old, however, cannot
 // describe a continuous sweep when a suspended window resumes.
 if(elapsed>550&&Math.abs(previous.v)>.45)return
 if(latency>1100&&!person.paused&&person.speed>.6)return
 const dt=person.paused?0:Math.min(.2,latency*.001)
 const w=human(person)
 if(person.paused)w.vx=w.vy=w.vz=w.speed=0
 w.x+=dt*w.vx;w.z+=dt*w.vz;w.y+=dt*w.vy
 const h=pedestrianHit(vehicleState(previous,previous.stamp),vehicleState(vehicle,vehicle.stamp),w)
 if(!h)return
 return {event:h.event,nx:h.nx,ny:h.ny,nz:h.nz,dx:h.dx,dz:h.dz,twist:h.twist,delta:h.delta,impulse:h.impulse}
}

