import {rng} from "../util.js"
import {paths,obstructed,walkHeight} from "./routes.js"
import {walk,actor,groundWalker,makeFootprints} from "./behavior.js"
import {vehicleState,pedestrianHit,applyRecoil,react,support} from "./impact.js"
import {rollingLimit} from "./chassis.js"
import {equipment,tickParcel} from "./handheld.js"
import {stand} from "./body.js"

import {slots as COUNT} from "../net/walkWire.js"
export {COUNT}
const dist2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
export function pedestrians({d,flow,player,signalClock,view,impact=()=>{}}){
 const random=rng(182706),nav=paths(d,random)
 const walkers=new Array(COUNT).fill(null),traffic=[],avoid=[]
 const env={d,nav,random,traffic,walkers,time:0,footprints:[]}
 const previous=new WeakMap()
 const sole=(x,z,s)=>walkHeight(d,x,z,s)
 let now=0,cursor=0,stagger=0,local,network,asleep=false,mirrored=false
 function restore(i,appearance,site){
  const w=walkers[i]=actor(i,appearance,site)
  w.item=equipment(w,player.raining)
  stand(w)
  return w
 }
 function valid(x,z){
  for(const w of walkers)if(w&&(x-w.x)**2+(z-w.z)**2<1.78**2)return false
  for(const c of traffic)if((x-c.x)**2+(z-c.z)**2<((c.halfLength??2.3)+1.2)**2)return false
  return true
 }
 function populate(initial){
  const {x,z}=player
  nav.scan(x,z,initial)
  if(!nav.availability())return
  const centre=Math.abs(x)<1050&&Math.abs(z)<1570
  const medium=z> -3120&&x> -3425&&x<4825||x>6770&&z< -1200
  const limit=centre?COUNT:medium?42:25
  const rounds=initial?COUNT:3
  for(let n=0;n<rounds;n++){
   const i=cursor++%COUNT
   if(i>=limit||walkers[i])continue
   const site=nav.pick(player,i,initial,valid)
   if(!site)continue
   const w=restore(i,1+Math.floor(random()*65534),site)
   w.check=0
  }
 }
 function notice(w,e){
  if(e.speed<2.1)return
  const range=Math.min(19,5.4+e.speed*.63)
  for(const other of walkers){
   if(!other||other===w||other.down||Math.abs(other.y-w.y)>2.52||dist2(other,w)>range**2)continue
   other.surprise={x:e.x,z:e.z,time:1.05+random()*1.41}
   other.check=0
  }
 }
 // A slammed fence and a brush rustling against a door shouldn't have
 // the same audience. Distant players and silent snapshots never call this.
 function commotion(h){
  if(mirrored||h.speed<.56||h.range>30)return
  const soft=h.prop==="bush"||h.prop==="hedge"
  const range=soft?Math.min(5,h.speed*4):Math.min(22,3.8+1.92*h.speed)
  for(const w of walkers){
   if(!w||w.down||Math.abs(w.y-h.y)>2.7||dist2(w,h)>range*range||w.surprise?.time>.46)continue
   w.surprise={x:h.x,z:h.z,time:(soft?.28:.78)+random()*(soft?.35:1.04)}
   w.check=0
  }
 }
 function hit(w,h,car,localDriver){
  const e=h.event
  applyRecoil(car,h)
  react(w,e);notice(w,e)
  w.cool=.38;w.by=car;w.hold=.66
  env.last={i:w.i,appearance:w.appearance,delta:h.delta,kg:w.kg,localDriver,at:now,...e}
  if(localDriver||dist2(player,w)<52**2)impact(w,h,localDriver)
  w.hitter=null
  network?.send(w,e,localDriver)
 }
 function interact(prev,c,obj,driver){
  const speedSq=c.vx*c.vx+c.vz*c.vz+c.vy*c.vy
  const bound=c.reach+2.7+Math.hypot(c.x-prev.x,c.z-prev.z)
  if(bound>62)return
  for(const w of walkers){
   if(!w||w.cool>0||w.by===obj&&(w.down||speedSq<3.7**2)||speedSq<.033||Math.abs(c.x-w.x)>bound||Math.abs(c.z-w.z)>bound)continue
   if(Math.abs(c.y-w.y)>bound+3&&(!w.down||Math.abs(c.y-w.joints[0].y)>bound))continue
   const h=pedestrianHit(prev,c,w)
   if(h)hit(w,h,obj,driver)
  }
 }
 function begin(dt){
  local=null
  if(dt>0&&!asleep&&!player.onFoot&&!(player.flying&&player.flight.agl>24))
   local=vehicleState(player,now)
 }
 function driver(dt){
  if(!local||dt<=0)return
  const next=vehicleState(player,now+dt*1000)
  interact(local,next,player,true)
  local=null
 }
 function respond(i,appearance,e){
  const w=walkers[i]
  if(!w||w.appearance!==appearance||Math.hypot(w.x-e.x,w.z-e.z)>10)return false
  if(w.cool>.05&&w.down)return false
  react(w,e);notice(w,e);w.cool=.42;w.hold=.49;w.by=null
  return true
 }
 function prepare(force){
  traffic.length=0
  if(player.onFoot){if(player.parked)traffic.push(player.parked)}
  else if(!player.flying||player.flight.agl<6)traffic.push(flow.network?.parked||player)
  for(const q of flow.neighbors)if(!q.walker)traffic.push(q)
  for(const pool of [flow.fleet,flow.transit.bodies]){
   for(const c of pool)if(c.group.visible){
    traffic.push(c)
    if(mirrored)continue
    const state=vehicleState(c,now),prev=previous.get(c)
    if(!force&&prev&&now-prev.stamp<121&&dist2(c,prev)<5**2)interact(prev,state,c,false)
    previous.set(c,state)
   }
  }
 }
 // Separate pairs that reach the same spot between steering decisions.
 // A pedestrian waiting at a signal keeps priority over one walking by.
 function separate(dt){
  for(let i=1;i<avoid.length;i++){
   const a=avoid[i]
   for(let j=0;j<i;j++){
    const b=avoid[j],x=a.x-b.x
    if(Math.abs(x)>1.18)continue
    const shades=a.item===2&&b.item===2
    const z=a.z-b.z,r2=x*x+z*z
    if(r2>=(shades?1.18:.55)**2||Math.abs(a.y-b.y)>1.2)continue
    const distance=Math.sqrt(r2)
    const contact=.223*(a.build*a.size+b.build*b.size)-distance
    // Allow a moment to move apart when the weather changes. Never
    // treat the fabric as a rigid surface pushing a person into traffic.
    const gap=shades?Math.max(contact,Math.min(dt*2.52,.535*(a.size+b.size)-distance)):contact
    if(gap<=0)continue
    const u=distance?x/distance:1,v=distance?z/distance:0
    const t=a.down?0:b.down?1:a.speed<.17?.16:b.speed<.17?.84:.5
    const ax=a.x+u*t*gap,az=a.z+v*t*gap,bx=b.x-u*(1-t)*gap,bz=b.z-v*(1-t)*gap
    if(!a.down&&!obstructed(d,ax,az)){a.x=ax;a.z=az}
    if(!b.down&&!obstructed(d,bx,bz)){b.x=bx;b.z=bz}
   }
  }
 }
 function step(dt,force=false,relay=false){
  now+=dt*1000
  if(player.flying&&player.flight.agl>165){
   if(!asleep||force){walkers.fill(null);avoid.length=0;view?.hide()}
   asleep=true;return
  }
  force=force||asleep;asleep=false
  mirrored=!!relay&&!!network?.active()
  if(force){walkers.fill(null);cursor=stagger=0}
  env.mirrored=mirrored
  prepare(force)
  makeFootprints(traffic,env.footprints)
  env.time=signalClock?.value??now*.001
  if(mirrored)network.apply(dt)
  else{
   stagger-=dt
   if(force||stagger<=0){
    populate(force);stagger=.061
   }
  }
  avoid.length=0
  for(let i=0;i<COUNT;i++){
   const w=walkers[i]
   if(!w)continue
   const r=dist2(w,player)
   if(!mirrored&&r>226**2){walkers[i]=null;continue}
   if(!mirrored||w.down||w.stumble>0){
    walk(w,dt,env)
    const car=w.by||w.hitter?.last
    if(w.down&&car&&!car.paused&&!(car===player&&flow.network?.parked)&&w.hold>0&&dist2(w,car)<91&&
       (car.vx*car.vx+car.vz*car.vz>rollingLimit**2||!traffic.includes(car)))
     support(w,vehicleState(car,now))
    if(w.down||r<72**2||force||w.life>(w.nextY||0)){
     groundWalker(w,d,force,dt)
     w.nextY=w.life+.081
    }
   }else{w.life+=dt;w.cool-=dt}
   w.sole=r<38**2?sole:null
   w.item=equipment(w,player.raining)
   if(w.parcel){
    tickParcel(w.parcel,dt,d)
    if(w.parcel.age>=12)w.parcel=null
   }
   w.hold-=dt
   if(w.hitter&&w.hold<=0)w.hitter=null
   if(w.by&&w.hold<=0&&(dist2(w,w.by)>25||w.hold< -1.7))w.by=null
   if(!mirrored)avoid.push(w)
  }
  if(!mirrored)separate(dt)
  view?.draw(walkers,player)
 }
 function horn(x,z,y=player.y){
  for(const w of walkers)if(w&&!w.down&&Math.abs(w.y-y)<4.4&&(x-w.x)**2+(z-w.z)**2<29**2){
   w.horn=1.39;w.hornX=x;w.hornZ=z;w.check=0
  }
 }
 return {walkers,avoid,env,step,begin,driver,restore,respond,horn,commotion,view,bind(n){network=n},
  get count(){return walkers.reduce((n,w)=>n+!!w,0)},get mirrored(){return mirrored}}
}
