import {fixture,pois} from "./fixture.mjs"
import {lanes} from "./lanes.js"
import {rng,clamp} from './util.js'
import assert from "node:assert/strict"
let rand=rng(5298),d=fixture(),path=lanes(d,rand)
let roads=d.segments.filter(s=>path.driveable(s)&&s.len>12)
let n=0,corners=0,stops=0,angles=[],speeds=[],worst=[],steps=0
for(let i=0;i<2000;i++){
 let s=roads[Math.floor(rand()*roads.length)]
 let car={speed:0,aggression:.87}
 path.begin(car,s,s.flags&1||rand()<.5?1:-1,0)
 car.speed=path.target(car)
 for(let tick=0;tick<720;tick++){
   let x=car.x,z=car.z,angle=car.angle,s=car.s
   car.speed+=clamp(path.target(car)-car.speed,-12.3/60,3.1/60)
   path.advance(car,1/60)
   if(car.s!==s){n++;if(car.leg.turn>.138)corners++}
   let speed=Math.hypot(car.x-x,car.z-z)
   let q=Math.acos(clamp(Math.cos(angle-car.angle),-1,1))
   if(Math.max(speed/1.1,q)>.32)worst.push([+speed.toFixed(3),+q.toFixed(3),car.s.name,+x.toFixed(1),+z.toFixed(1),car.s.len.toFixed(1)])
   assert(Number.isFinite(car.x+car.z+car.angle+car.speed))
   if(q>.0001)angles.push(q)
   speeds.push(speed)
   steps++
   if(car.speed<.011){stops++;break}
 }
}
let stats=arr=>{arr.sort((a,b)=>a-b);return [.5,.9,.99,.999,1].map(f=>+arr[Math.floor((arr.length-1)*f)].toFixed(4))}
console.log({n,corners,stops,steps,deltas:stats(speeds),angleChange:stats(angles),outliers:worst.length})
assert.equal(worst.length,0)
assert(angles.at(-1)<.041)
console.log(worst.sort((a,b)=>b[1]-a[1]).slice(0,4))
