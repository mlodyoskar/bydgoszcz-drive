import {services} from "./transit.js"
import {lanes} from "./lanes.js"
import {targetSpeed,throughRoute} from "./driving.js"
import {lenses,indicator,blink,tileChanges} from "./indicators.js"
import { collisions } from "./contact.js"
import * as T from "three";
import { vehicle } from "./motors.js";
import { Batch } from "./geo.js";
import { rng, hash, clamp } from "./util.js";
export function traffic(scene, d, m, player) {
  const rand = rng(5213),
    fleet = [],neighbors=[];
  for (let i = 0; i < 30; i++) {
    let g = new Batch(),
      group = new T.Group();
    if(m.glass){g.cabins=true;g.panes=new Batch()}
    const pattern=vehicle(g,0,0,0,-1,hash(i*2414,341),true,i<6?i:-1)
    const signals=lenses(g)
    const mesh=g.build(m.mat, group)
    g.panes?.build(m.glass,group,false,false)
    let tiles=mesh.geometry.attributes.tile,brakes=[]
    for(let i=0;i<tiles.count;i++)if(tiles.array[i]===-28)brakes.push(i)
    const upload=tileChanges(tiles,brakes)
    const slot=fleet.length
    let stop=false
    const lights=(on)=>{
     if(stop===on)return
     stop=on;fleet[slot].braking=on
     for(let i of brakes)tiles.array[i]=on?-29:-28
     upload()
    }
    let s = new Batch();
    s.quad(
      [-1.51, 0.045, -3.3],
      [1.51, 0.045, -3.3],
      [1.51, 0.045, 3.3],
      [-1.51, 0.045, 3.3],
    );
    s.build(m.shadow, group, false, false);
    group.visible = false;
    scene.add(group);
    fleet.push({group,pattern,lights,braking:false,brakeHold:0,idle:0,lenses:signals,indicator:0,litSide:0,lampColors:mesh.geometry.attributes.color,x:0,z:0,y:0,a:0,vx:0,vz:0,spin:0,halfLength:pattern.halfLength,halfWidth:pattern.halfWidth,inverseMass:[.97,1.15,.88,.734,.661,1.012][pattern.type],free:false});
  }
  const transit=services(scene,d,m,player,fleet,neighbors)
  const nav=lanes(d,rand)
  function place(car) {
    car.ux=-Math.sin(car.angle); car.uz=-Math.cos(car.angle)
    let {x,z,ux,uz,s}=car;
    const sf=d.surface(x,z,car.free?car.y:s?.y!=null?d.deckY(s,x,z):null,true)
    car.y=sf.y;car.bridge=sf.bridge;car.approach=sf.approach
    const h=(dx,dz)=>d.height(x+dx,z+dz,car.y,car.bridge)
    const slope=clamp((h(ux*1.35,uz*1.35)-h(-ux*1.35,-uz*1.35))/2.7,-.4,.4);
    const bank=clamp((h(-uz*.82,ux*.82)-h(uz*.82,-ux*.82))/1.64,-.39,.39)
    car.group.position.set(x,car.y+.009,z)
    car.group.rotation.set(Math.atan(slope),car.angle,Math.atan(bank),"YXZ")
  }
  let delay = 0,
    reset = true;
  function spawn(car) {
    let p = player;
    car.free=false;car.y=Infinity;car.spin=0;car.collider=null;car.brakeHold=0;car.idle=0;car.blinkExit=null;
    for (let i = 0; i < 9; i++) {
      let a = p.a + (rand() - 0.5) * (i < 5 ? 2.45 : 6.28),
        r = 54 + rand() * 202;
      let c = d.at(p.x + Math.sin(a) * r, p.z - Math.cos(a) * r),
        pool = c.r;
      if (!pool.length) continue;
      let s = pool[Math.floor(rand() * pool.length)];
      if (!nav.driveable(s) || s.len < 6) continue;
      car.aggression = 0.8 + rand() * 0.33;
      nav.begin(car, s, s.flags & 1 || rand() < 0.5 ? 1 : -1, rand() * s.len);
      car.speed = nav.target(car);car.lights(false);
      nav.advance(car,0);place(car);
      let distance = Math.hypot(car.x - p.x, car.z - p.z);
      if (
        distance < (reset ? 39 : 118) ||
        distance > 279 ||
        fleet.some(
          (o) => o.group.visible && Math.hypot(o.x - car.x, o.z - car.z) < 20,
        ) ||
        transit.bodies.some(o=>o.group.visible&&Math.hypot(o.x-car.x,o.z-car.z)<11.94)||
        d.hazard(car.x,car.z,true)||!throughRoute(car)
      )
        continue;
      // Cars entering the simulation may already be in the braking
      // zone of a red light or just behind a stationary queue.
      const speed=planSpeed(car,car.speed)
      car.lights(speed<.26||speed<car.speed-.42)
      if(car.braking)car.brakeHold=.218
      car.speed=speed;car.vx=speed*car.ux;car.vz=speed*car.uz
      car.relayed=false;car.group.visible=true;
      break;
    }
  }
  function planSpeed(car,limit){
    return targetSpeed(car,d,limit,(m.signalClock||m.wind).value,
      flow.network?.parked||player,neighbors,transit.bodies,fleet)
  }
  function update(dt,force=false){
    const following=!force&&flow.network?.apply(dt)
    if(!following){
      const size=neighbors.length
      if(!force&&flow.people)neighbors.push(...flow.people.avoid)
      if(player.onFoot&&player.parked&&!player.parked.flying)neighbors.push(player.parked)
      simulate(dt,force)
      neighbors.length=size
    }
    const time=(m.signalClock||m.wind).value
    for(let i=0;i<fleet.length;i++){
      const c=fleet[i]
      if(!c.group.visible)continue
      if(!following)c.indicator=indicator(c)
      blink(c,time,i)
    }
    flow.people?.step(dt,force,following)
  }
  // Solo runway exercise. Reuse an ordinary traffic vehicle, visual rig,
  // mass, swept pedestrian contact and recoil. Sidestepping really avoids it.
  function runUp(site){
    const car=fleet[0],ux=Math.sin(site.a),uz=-Math.cos(site.a)
    const x=site.x-ux*49.7,z=site.z-uz*49.7
    Object.assign(car,{x,z,y:d.surface(x,z).y,a:site.a,angle:-site.a,ux,uz,speed:18.9,
      vx:18.9*ux,vz:18.9*uz,spin:0,omega:0,free:false,exercise:{age:0},leg:null,next:null,indicator:0,relayed:false})
    car.group.visible=true;car.lights(false)
    place(car)
  }
  function simulate(dt,force) {
    if (force) {
      for (let car of fleet){car.group.visible=false;car.exercise=null}
      reset = true;
    }
    transit.update(dt,force);
    delay -= dt;
    for (let car of fleet) {
      if (!car.group.visible) {
        if (reset || delay <= 0) spawn(car);
        continue;
      }
      const {x,z}=car;
      const distance=Math.hypot(player.x-x,player.z-z)
      if(distance>313){
        car.group.visible = false;
        continue;
      }
      if(car.exercise){
        const scene=car.exercise
        scene.age+=dt
        const slowing=scene.age>3.08
        car.lights(slowing)
        if(slowing)car.speed=Math.max(0,car.speed-6.02*dt)
        car.vx=car.speed*car.ux;car.vz=car.speed*car.uz
        car.x+=car.vx*dt;car.z+=car.vz*dt
        place(car)
        if(distance>142){car.exercise=null;car.group.visible=false}
        continue
      }
      if(car.free){
        const steps=Math.max(1,Math.ceil(dt*120)),t=dt/steps;
        for(let i=0;i<steps;i++){
          car.x+=car.vx*t;car.z+=car.vz*t;car.angle-=car.spin*t;
          car.vx*=Math.exp(-t*1.7);car.vz*=Math.exp(-t*1.7);car.spin*=Math.exp(-t*2.7);
          car.a=-car.angle;car.omega=car.spin;
          car.collider.solve(car)
          car.spin=car.omega
        }
        car.speed=Math.hypot(car.vx,car.vz)
        place(car)
        if(Math.hypot(player.x-car.x,player.z-car.z)>120)car.group.visible=false;
        continue;
      }
      if(car.relayed){
        car.relayed=false
        resumeRoute(car)
      }
      // Like transit, recycle a long-blocked route only in the distance.
      // Keep the entire queue near any player, including the other clients.
      if(car.speed<.16)car.idle+=dt
      else if(car.speed>.7)car.idle=0
      if((!car.next&&car.speed<.2&&distance>66||car.idle>39&&distance>95)&&
        !neighbors.some(q=>!q.walker&&Math.hypot(x-q.x,z-q.z)<95)){
        car.group.visible=false;continue
      }
      const speed=planSpeed(car,nav.target(car))
      if(speed<.26||speed<car.speed-dt*.42)car.brakeHold=.218
      else car.brakeHold=Math.max(0,(car.brakeHold||0)-dt)
      car.lights(car.brakeHold>0)
      // Only a sudden intrusion should require maximum braking.
      const decel=clamp(4.12+(car.speed-speed)*.97,4.12,12.3)
      car.speed+=clamp(speed-car.speed,-dt*decel,dt*3.1)
      nav.advance(car,dt);place(car);
    }
    reset = false;
    if (delay <= 0) delay = 0.87;
  }
  function push(car,jx,jz,twist){
    flow.network?.impact(car,jx,jz,twist)
    if(car.transit){
      let h=car.transit
      h.breakTime=Math.max(h.breakTime,3.83)
      h.speed=Math.max(0,h.speed-Math.hypot(jx,jz)*.95-.583)
      return
    }
    car.exercise=null
    if(!car.free){
      car.collider=collisions(d,null)
      car.free=true;
    }
    car.vx+=jx; car.vz+=jz;
    car.spin=clamp(car.spin+twist,-4,4);
  }
  // When the host changes the last snapshot can be several frames
  // behind the displayed car. Resume from its current lane position,
  // and prefer a legal exit in the direction the old host advertised.
  function resumeRoute(car){
    const {leg,indicator:side}=car
    const t=(car.x-leg.x)*leg.ux+(car.z-leg.z)*leg.uz
    if(t>leg.reach&&t<leg.s.len-leg.reach&&Math.abs(t-car.t)<7)car.t=t
    if(!side)return
    if(car.prev&&car.t<leg.reach+1.23&&leg.turn>.38){
      car.blinkExit=leg;return
    }
    const node=leg.dir>0?leg.s.b:leg.s.a
    for(const {s,dir} of node.drives||[]){
      if(s===leg.s)continue
      const dot=(leg.ux*s.ux+leg.uz*s.uz)*dir
      if(dot<-.634||dot>Math.cos(.39))continue
      const sign=leg.s.circle&&!s.circle?1:Math.sign((leg.ux*s.uz-leg.uz*s.ux)*dir)
      if(sign!==side)continue
      if(car.next?.s!==s){
        const probe={speed:0,aggression:1}
        nav.begin(probe,s,dir,0)
        car.next=probe.leg;car.next.turn=Math.acos(dot)
      }
      car.blinkExit=car.next
      break
    }
  }
  function adopt(car,q){
    const s=d.segments[q.segment]
    if(!s||!nav.driveable(s)||!s.a||!s.b)return false
    // The local route choice may differ from the host's next exit.
    car.indicator=q.indicator||0;car.blinkExit=null
    car.idle=0;car.brakeHold=q.brake ? .16 : 0;car.relayed=q.x!=null
    car.aggression=car.aggression||1
    car.speed=Math.hypot(q.vx,q.vz)
    if(!car.group.visible||car.s!==s||car.dir!==q.dir||!car.leg){
      const prev=car.group.visible&&car.leg
      nav.begin(car,s,q.dir,clamp(q.t,0,s.len))
      if(prev&&(prev.dir>0?prev.s.b:prev.s.a)===(q.dir>0?s.a:s.b)){
        car.prev=prev
        car.leg.turn=Math.acos(clamp(prev.ux*car.leg.ux+prev.uz*car.leg.uz,-1,1))
      }
    }
    car.t=clamp(q.t,0,s.len)
    if(q.free&&!car.collider)car.collider=collisions(d,null)
    return true
  }
  const flow={ update, fleet, push, transit, neighbors, adopt, place, runUp }
  return flow;
}
