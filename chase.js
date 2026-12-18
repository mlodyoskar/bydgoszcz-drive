import {clamp} from "./util.js"

// A collision can turn signed speed negative for a moment. Require a real
// reverse gear command and a short period of backward motion before turning.
// Keep the sign of the orbit through the entire turn, including a stop midway.
export function reversingView(d){
 let backing=false,hold=0,stopped=0,side=1,blend=0,velocity=0,clearance=Infinity
 function reset(){
  backing=false;hold=stopped=blend=velocity=0;side=1;clearance=Infinity
 }
 function room(p,direction){
  let score=0
  for(let i=1;i<=5;i++){
   const a=p.a+direction*i*Math.PI/6,sn=Math.sin(a),cs=Math.cos(a)
   for(const r of [2.4,4.7,7.3]){
    if(d.blocking(p.x-sn*r,p.z+cs*r))break
    score++
   }
  }
  return score
 }
 function turn(p,dt,forward,freeze=false){
  if(!freeze&&dt>0){
   if(backing){
    if(p.v>-.22&&!p.air&&p.throttle!==-1)stopped+=dt
    else stopped=0
    if(forward||p.v>.33||p.throttle>0||stopped>.95){
     backing=false;hold=stopped=0
    }
   }else{
    const engaged=!forward&&!p.air&&p.throttle===-1&&p.v<-.27&&p.recoil<=.009
    hold=engaged?hold+dt:0
    if(hold>=.15){
     if(blend<.019){
      const a=room(p,1),b=room(p,-1)
      side=a===b?(p.turn>.09?-1:1):a>b?1:-1
     }
     backing=true;hold=stopped=0
    }
   }
   const goal=backing?1:0,gain=backing?9.47:10.46
   const err=blend-goal,tau=Math.exp(-gain*dt),k=velocity+gain*err
   blend=goal+(err+k*dt)*tau
   velocity=(velocity-gain*k*dt)*tau
   if(Math.abs(blend-goal)<.00025){blend=goal;velocity=0}
  }
  return side*Math.PI*blend
 }
 // Pull in before a wall immediately, then ease back into the open.
 function roomBehind(limit,dt){
  if(clearance>limit)clearance=limit
  else clearance+=clamp((limit-clearance)*(1-Math.exp(-dt*5.58)),0,dt*18.6)
  return clearance
 }
 return {reset,turn,roomBehind,clearLimit(){clearance=Infinity},get backing(){return backing}}
}

