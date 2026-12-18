import {Euler,Quaternion,Vector3} from 'three'
import {clamp} from '../util.js'
import {rotorFootprint} from '../helicopterGround.js'
import {kxFootprint} from '../kxDynamics.js'

// The unoccupied model keeps its last attitude. Retain the basis with
// that model only, outside the transferable vehicle and pedestrian state.
const frames=new WeakMap()
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z)
const delta=V(),travel=V()
const hips=.903
function axes(f){
 const a=f.a||0
 const q=new Quaternion().setFromEuler(new Euler(f.pitch||0,-a,-(f.bank||0),'YXZ'))
 if(!f.helicopter&&!f.winged){
  q.multiply(new Quaternion().setFromEuler(new Euler(f.flight?.aoa||0,f.flight?.slip||0,0,'XYZ')))
 }
 const right=V(1).applyQuaternion(q),up=V(0,1).applyQuaternion(q),back=V(0,0,1).applyQuaternion(q)
 // Vertical extent below the origin. KX uses its tracks as the origin,
 // whereas the aircraft use the centre of the cabin or fuselage.
 const r=Math.abs(right.y),b=back.y,y=up.y
 const base=f.helicopter?Math.max(1.285*y+1.41*Math.abs(b)+1.08*r,
   5.22*Math.hypot(r,b)-1.926*y,-5.88*b+.23,2.51*b+.44):
   f.winged?Math.max(2.36*Math.abs(b)+1.2*r,7*r-1.6*b-1.77*y,5*b-1.34*y+.35,-4.58*b-3.54*y):
   Math.max(.76+4.4*Math.abs(b),1.434*(f.flight?.gear||0),6*r-1.6*b+.16,-2.52*y+.61*Math.abs(b))
 const high=f.helicopter?-.162:f.winged?4.59:3.72+2.43*clamp((-y-.08)/.88,0,1)
 return {orientation:q,right,up,back,high,base,nose:V(Math.sin(a),0,-Math.cos(a)),done:false,next:0}
}

// Use the high side in a coordinated bank and the trailing side when
// sliding laterally. The first freefall pose is prone, with its hip at
// the ejection point. A yaw-only offset could put a limb through a rotor.
export function exitPose(f,world){
 const frame=axes(f),{right,up,back,high,nose}=frame
 const heli=f.helicopter,kx=f.winged,a=f.a||0
 const cross=(f.vz||0)*nose.x-(f.vx||0)*nose.z
 const left=Math.abs(cross)>2.8?cross>0:(f.bank||0)>.16
 let side=heli&&!left?1:-1
 const along=heli?-.35:kx?-.93:-1.67,out=heli?2.16:kx?1.54:0
 const pos=V()
 const place=()=>pos.set(f.x,f.y-hips,f.z).addScaledVector(right,side*out)
   .addScaledVector(up,high).addScaledVector(back,along)
 const clear=()=>pos.y>=world.level(pos.x,pos.z,pos.y).top&&world.clear(pos.x,pos.y,pos.z,true)
 place()
 if(world&&!clear()){
  side*=-1
  place()
  // A low inverted aircraft, a bridge pier or a wall may block both
  // candidates. Prefer a safe drop over teleporting through the surface.
  if(!clear()){
   const level=world.level(f.x,f.z,f.y).top
   pos.set(f.x,Math.max(f.y+(kx?3.5:heli?-.9:2),level+.06),f.z)
   if(!clear())pos.y=Math.max(pos.y,world.level(f.x,f.z,Infinity).top+.08)
   frame.done=true
  }
 }
 frame.side=side
 frames.set(f,frame)
 // A side view keeps a steep dive, an inverted tail and rotor blades out
 // of the camera boom. The player's actual direction is unchanged.
 const lateral=up.z*nose.x-up.x*nose.z
 const obstructed=.52*up.y-up.dot(nose)<-.166||up.y<-.312
 const exitYaw=heli?a-side*.54:obstructed?a-(Math.sign(lateral)||1)*1.552:null
 return {x:pos.x,y:pos.y,z:pos.z,a,side,exitYaw}
}

// Keep the abandoned vehicle clear of the world. Sample frequently near
// the surface, more sparsely at altitude. Retire it at a cliff or building
// rather than teleporting it to the roof.
function aboveSurface(q,p,time,world){
 if(q.x<=-8999||q.x>=14199||q.z<=-9899||q.z>=8899)return false
 if(time<p.next)return true
 const top=world.level(q.x,q.z,q.y).top
 const floor=Math.max(top,world.field?.roof(q.x,q.z,q.y)??-Infinity)+p.base
 const gap=q.y-floor
 if(gap< -1.35)return false
 if(gap<0)q.y=floor
 const field=world.field
 if(field?.hazard){
  // Use exactly the occupied aircraft's collision shell. A rotor or
  // swept wing can hit a bridge long before the fuselage reaches it.
  const agl=q.y-field.ground(q.x,q.z)
  if(agl<=157){
   const shape=q.helicopter?rotorFootprint:q.winged?kxFootprint:undefined
   if(field.hazard(q,p.orientation,agl,shape))return false
   if(q.helicopter&&field.sweep(q,p.orientation,agl))return false
  }
 }
 // Short steps near the ground, at most one probe per rendered frame.
 const rate=Math.hypot(q.vx||0,q.vz||0,q.vy||0)+Math.min(55,time*12)
 p.next=time+(gap>180?.2:gap<.47?0:Math.min(gap<12?.024:.045,.65/(rate+2)))
 return true
}

// Only the unoccupied model coasts. Never push the pedestrian, reset their
// fall speed, or move them through a roof to keep the empty aircraft clear.
export function coast(q,s,dt,time,world){
 let frame=frames.get(q)
 if(!frame){frame=axes(q);frame.side=s.side||1;frames.set(q,frame)}
 if(frame.done)return false
 if(!(dt>0))return true
 const {right,up,back,nose,side}=frame
 const heli=q.helicopter,kx=q.winged
 const pace=heli?Math.min(23,time*3.1):kx?Math.min(55,time*12):Math.min(23,Math.max(0,90-(q.v||0)),time*43)
 travel.set((q.vx||0)+nose.x*pace,clamp(q.vy||0,-4,12)+Math.min(18,time*1.95),(q.vz||0)+nose.z*pace)
 travel.multiplyScalar(dt)
 delta.set(s.x-q.x,s.y+hips-q.y,s.z-q.z).sub(travel)
 // A pilot can now hover next to the departing helicopter. Keep the
 // rotor clear if the two trajectories meet again after free fall.
 if((time<2.8||heli)&&delta.lengthSq()<225){
  const u=delta.dot(right),y=delta.dot(up),z=delta.dot(back)
  if(heli){
   // The open door is forward of the jumper, the skids inboard and the
   // rotor above. Constrain only motion back towards that opening.
   travel.addScaledVector(back,-Math.max(0,-.377-z))
   travel.addScaledVector(right,-side*Math.max(0,2.14-side*u))
   travel.addScaledVector(up,Math.max(0,y+.14))
  }else if(z> -7.6&&z<7.35&&Math.abs(u)<(kx?8.2:7.1)){
   // Leave extra space for the bridle when opening under an inverted jet.
   const reach=Math.max(0,-up.y*6.66+up.dot(nose)*1.4)
   const bridle=reach*Math.min(1,(s.open||0)/.377)
   const clearance=Math.max(frame.high-.03,(kx?4.55:3.68)+bridle)
   travel.addScaledVector(up,-Math.max(0,clearance-y))
  }
 }
 q.x+=travel.x;q.z+=travel.z;q.y+=travel.y
 if(world&&!aboveSurface(q,frame,time,world))frame.done=true
 return !frame.done
}
