import {stride,recover,articulate} from "../people/body.js"
import {react} from "../people/impact.js"
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const blend=(a,b,t)=>a+(b-a)*t
const round=x=>Math.round(x*100)/100

// Predict the pelvis for the age of a packet. Fast-moving limbs keep
// simulating between packets, resting limbs converge to the shared pose.
function followBody(w,q,elapsed,dt,reset){
 const r=w.down,root=w.joints[0]
 if(!r||!q.pose)return
 const still=q.state===2||q.height<.35&&Math.hypot(q.vx,q.vy,q.vz)<.85
 const lead=still?0:Math.min(.224,Math.max(0,elapsed-dt))
 const k=reset?1:1-Math.exp(-dt*(still?22:14))
 const turn=reset?1:1-Math.exp(-dt*(still?17:3.64))
 const x=root.x+(q.x+q.vx*lead-root.x)*k
 const z=root.z+(q.z+q.vz*lead-root.z)*k
 const h=Math.max(.132*w.size,q.height+lead*(q.vy-4.905*lead))
 const y=root.y+(q.y+h-root.y)*k
 const a=root.x,b=root.y,c=root.z
 for(let i=0;i<17;i++){
  const p=w.joints[i],v=r.v[i]
  p.set(x+blend(p.x-a,q.pose[3*i],turn),
   y+blend(p.y-b,q.pose[3*i+1],turn),
   z+blend(p.z-c,q.pose[3*i+2],turn))
  if(reset)v.set(q.vx,q.vy-9.81*lead,q.vz)
  else if(still)v.multiplyScalar(1-k)
 }
 w.x=x;w.z=z
 if(still||reset)articulate(w,4)
}
// Use the same authority as nearby cars and buses. An immediate contact
// report lets every peer start physics before the next 5 Hz snapshot.
export function sharedWalkers(net,crowd){
 let source=0,frame=null,elapsed=0,last=-Infinity
 const pending=[]
 function assign(id){
  source=id;frame=null;pending.length=0;last=-Infinity
 }
 function send(w,e,driver){
  if(!net.active||!source||pending.length>=12)return
  if(source!==net.id)w.override=performance.now()+716
  pending.push([w.i,w.appearance,round(e.x),round(e.y),round(e.z),round(e.vx),round(e.vy),
   round(e.vz),round(e.spin),round(e.pitch),round(e.speed),+e.down,+driver])
 }
 function flush(now){
  if(!net.active||!source||!pending.length||now-last<105)return
  if(net.send({t:"ped",events:pending.slice(0,8)})){
   last=now;pending.splice(0,8)
  }
 }
 function receive(m){
  if(!net.active||!source||source!==m.source)return
  for(const [i,appearance,x,y,z,vx,vy,vz,spin,pitch,speed,down,driver] of m.events){
   const ok=crowd?.respond(i,appearance,{x,y,z,vx,vy,vz,spin,pitch,speed,down:!!down})
   if(ok){
    const w=crowd.walkers[i]
    w.override=performance.now()+465
    if(driver)w.hitter=net.peers.get(m.driver)?.track
   }
  }
 }
 function feed(f,age){frame=f.walkers;elapsed=age}
 function apply(dt){
  const t=performance.now(),k=1-Math.exp(-dt*13)
  for(let i=0;i<crowd.walkers.length;i++){
   const q=frame[i]
   let w=crowd.walkers[i]
   if(!q){crowd.walkers[i]=null;continue}
   const fallen=q.state===1||q.state===2
   const x=q.x+(fallen?0:q.vx*elapsed),z=q.z+(fallen?0:q.vz*elapsed)
   if(w?.appearance===q.appearance&&w.override>t&&!fallen)continue
   const snap=!w||w.appearance!==q.appearance||Math.hypot(w.x-q.x,w.z-q.z)>(fallen&&w.down?65:8)
   if(snap)w=crowd.restore(i,q.appearance,{x,z,y:q.y,a:q.a,phase:q.phase,leg:null})
   w.leg=null
   if(fallen){
    const reset=!w.down
    if(reset){
     react(w,{...q,vy:q.vy||0,spin:0,pitch:.42,down:true})
     w.down.age=q.state===1?q.age+elapsed:3.3
    }
    w.override=0
    const r=w.down
    if(q.pose)followBody(w,q,elapsed,dt,reset)
    else{
     const dx=(q.x-w.x)*k,dz=(q.z-w.z)*k
     for(const o of w.joints){o.x+=dx;o.z+=dz}
    }
    if(q.state===2){
     if(!r.up)recover(w)
     r.up=blend(r.up,Math.min(.999,q.age+elapsed/1.53),reset?1:k)
    }
    continue
   }
   if(w.down){w.down=null;w.cool=.11}
   // A reordered snapshot must not put a dropped prop back in the hand.
   w.stumble=0;w.lost||=q.lost
   w.vx=q.vx;w.vz=q.vz;w.speed=Math.hypot(q.vx,q.vz)
   w.x=blend(w.x+dt*w.vx,x,k);w.z=blend(w.z+dt*w.vz,z,k)
   w.y=blend(w.y,q.y,k);w.a=turn(w.a,q.a,k)
   w.look=blend(w.look,q.look,k);w.brace=q.brace
   const rate=w.speed/(stride(w.speed/w.size)*w.size)
   const f=w.phase+dt*rate
   const diff=q.phase+elapsed*rate-f
   w.phase=(f+(diff-Math.round(diff))*k+1)%1
  }
 }
 crowd?.bind({send,apply,active:()=>!!frame})
 return {assign,flush,feed,receive}
}
