import {vehicle,vehicleBounds} from './motors.js'
import {hash} from './util.js'

// Rows deliberately leave both through aisles, the signed accessible
// spaces, ambulance access and the main unloading zone clear.
function slots(i){
 if(i===37421)return [[-19.968,-57.342,0,2],[-17.335,-57.407,3.126,1],[-9.486,-57.304,-.012,5],[.915,-57.314,3.101,1],[11.31,-57.442,-.047,4]]
 if(i===19441)return [[85.686,-80.217,3.149,1],[90.763,-80.182,.037,5],[115.157,-80.027,-.01,2],[152.722,-42.246,1.574,1],[152.762,-19.029,1.566,2]]
 const out=[]
 for(let [s,k,t] of [[-1,2,3],[-1,3,1],[-1,7,0],[1,1,1],[1,4,0],[1,5,4]]){
  out.push([-173.159+s*(12.58+(k+.5)*2.651),21.019,k%2?3.159:-.016,t])
 }
 out.push([-202.854,34.967,.032,5],[-194.616,34.993,3.133,2],[-153.876,34.951,.024,0])
 return out
}
export function parkingFixtures(d,F){
 for(let i of [37421,19441,26742]){
  const b=d.buildings[i]
  b.arenaCars=slots(i).map(([s,t,angle,type])=>{
   const [x,,z]=F.P(s,0,t),yaw=F.a+angle
   const car={x,z,ux:-Math.sin(yaw),uz:Math.cos(yaw),...vehicleBounds(type),type}
   d.cover(x-4,z-4,x+4,z+4,c=>c.cars.push(car))
   return car
  })
 }
}
export function parked(g,shade,d,b){
 const previous=g.drape,H=g.base
 for(let car of b.arenaCars){
  const {x,z,ux,uz,type}=car
  const y=d.drawY(x,z)+(b.index===26742?.053:.083)
  const dx=(d.drawY(x+1.293,z)-d.drawY(x-1.293,z))/2.586
  const dz=(d.drawY(x,z+1.293)-d.drawY(x,z-1.293))/2.586
  car.y=y
  g.drape=(s,t)=>y+dx*(s-x)+dz*(t-z)
  vehicle(g,x,z,ux,uz,hash(x*173,z*89)>>>0,false,type)
  const p=(u,v)=>[x-u*uz+v*ux,.169,z+u*ux+v*uz]
  shade.quad(p(-1.594,-2.91),p(1.594,-2.91),p(1.594,2.91),p(-1.594,2.91))
 }
 g.drape=previous;g.base=H
}
