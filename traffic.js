import {services} from "./transit.js"
import {lanes} from "./lanes.js"
import {signalAt} from "./regulations.js"
import { collisions } from "./contact.js"
import * as T from "three";
import { vehicle } from "./motors.js";
import { Batch } from "./geo.js";
import { rng, hash, lerp, clamp, damp, vec, near } from "./util.js";
export function traffic(scene, d, m, player) {
  const rand = rng(5213),
    fleet = [];
  for (let i = 0; i < 30; i++) {
    let g = new Batch(),
      group = new T.Group();
    const pattern=vehicle(g,0,0,0,-1,hash(i*2414,341),true,i<6?i:-1)
    const mesh=g.build(m.mat, group)
    let tiles=mesh.geometry.attributes.tile,brakes=[]
    for(let i=0;i<tiles.count;i++)if(tiles.array[i]===-28)brakes.push(i)
    let stop=false
    const lights=(on)=>{
     if(stop===on)return
     stop=on
     for(let i of brakes)tiles.array[i]=on?-29:-28
     tiles.needsUpdate=true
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
    fleet.push({group,pattern,lights,x:0,z:0,y:0,a:0,vx:0,vz:0,spin:0,halfLength:pattern.halfLength,halfWidth:pattern.halfWidth,inverseMass:[.97,1.15,.88,.734,.661,1.012][pattern.type],free:false});
  }
  const transit=services(scene,d,m,player,fleet)
  const nav=lanes(d,rand)
  function place(car) {
    car.ux=-Math.sin(car.angle); car.uz=-Math.cos(car.angle)
    let {x,z,ux,uz,s}=car;
    let sf=d.surface(x,z,car.free?car.y:s.y!=null?d.deckY(s,x,z):d.ground(x,z))
    car.y=sf.y;car.bridge=sf.bridge;car.approach=sf.approach;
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
    car.free=false;car.y=Infinity;car.spin=0;car.collider=null;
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
        d.hazard(car.x, car.z, true)
      )
        continue;
      car.group.visible = true;
      break;
    }
  }
  function update(dt, force = false) {
    if (force) {
      for (let car of fleet) car.group.visible = false;
      reset = true;
    }
    transit.update(dt,force);
    delay -= dt;
    for (let car of fleet) {
      if (!car.group.visible) {
        if (reset || delay <= 0) spawn(car);
        continue;
      }
      let { x, z, ux, uz } = car;
      if (Math.hypot(player.x - x, player.z - z) > 313) {
        car.group.visible = false;
        continue;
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
      if(!car.next&&car.speed<.2&&Math.hypot(player.x-x,player.z-z)>66){
        car.group.visible=false;continue
      }
      let speed = nav.target(car);
      function avoid(q) {
        if (Math.abs(q.y-car.y)>2.7) return;
        let dx = q.x - x,
          dz = q.z - z,
          along = dx * ux + dz * uz,
          across = dx * uz - dz * ux;
        if(q.transit){
          let cos=Math.abs(ux*q.ux+uz*q.uz),sin=Math.abs(ux*q.uz-uz*q.ux)
          if(along>0&&along<31&&Math.abs(across)<1.041+q.halfLength*sin+q.halfWidth*cos)
            speed=Math.min(speed,Math.max(0,(along-3.418-q.halfLength*cos-q.halfWidth*sin)*1.072))
          return
        }
        if (along > 0 && along < 19 && Math.abs(across) < 1.86)
          speed = Math.min(speed, Math.max(0, (along - 5.3) * 1.03));
      }
      for(let o of d.at(x,z).signals||[]){
        let u=o.x-x,v=o.z-z,forward=u*ux+v*uz
        if(forward<2||forward>39||Math.abs(ux*o.s.ux+uz*o.s.uz)<.83)continue
        if(Math.abs(u*uz-v*ux)>o.s.w*.5+.35)continue
        let state=signalAt(m.wind.value,o.axis)
        if(state===0||state===1&&forward>car.speed*1.03+3.51){
          speed=Math.min(speed,Math.sqrt(Math.max(0,7.3*(forward-5.22))))
        }
      }
      avoid(player);
      for(let o of transit.bodies)if(o.group.visible)avoid(o)
      for (let o of fleet) if (o != car && o.group.visible) avoid(o);
      car.lights(speed<.4||speed<car.speed-.63)
      car.speed += clamp(speed - car.speed, -dt * 12.3, dt * 3.1);
      nav.advance(car,dt);place(car);
    }
    reset = false;
    if (delay <= 0) delay = 0.87;
  }
  function push(car,jx,jz,twist){
    if(car.transit){
      let h=car.transit
      h.breakTime=Math.max(h.breakTime,3.83)
      h.speed=Math.max(0,h.speed-Math.hypot(jx,jz)*.95-.583)
      return
    }
    if(!car.free){
      car.collider=collisions(d,null)
      car.free=true;
    }
    car.vx+=jx; car.vz+=jz;
    car.spin=clamp(car.spin+twist,-4,4);
  }
  return { update, fleet, push, transit };
}
