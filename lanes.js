import {clamp} from "./util.js"
// Choose an exit before reaching a junction. Each adjacent pair of directed
// lane segments shares the same Hermite arc. Its tangents, lengths and lane
// offsets are evaluated in metres. The heading follows that same curve.
export function lanes(d,rand) {
 function driveable(s){
  return !s.track&&s.cl<=4&&s.w>=4.5&&!(s.flags&12)&&s.speed>=30&&s.len>.05
 }
 for(let s of d.segments)if(driveable(s)){
  ;(s.a.drives??=[]).push({s,dir:1})
  if(!(s.flags&1))(s.b.drives??=[]).push({s,dir:-1})
 }
 function directed(s,dir){
   let lanes=s.lanes||1
   let lane=s.flags&1?(lanes>1?s.w/2-s.w/(2*lanes):0):Math.min(1.771,s.w*.25)
   const ux=s.ux*dir,uz=s.uz*dir
   let x=(dir>0?s.x:s.X)-uz*lane,z=(dir>0?s.z:s.Z)+ux*lane
   return {s,dir,ux,uz,x,z,X:x+ux*s.len,Z:z+uz*s.len,lane,reach:Math.min(s.len*.454,(s.flags&16)?3.4:5.09)}
 }
 function plan(leg){
   let n=leg.dir>0?leg.s.b:leg.s.a
   let best=-.64,next=null
   const prefer=rand()<.87
   for(let path of n.drives||[]){
     let {s,dir}=path
     if(s===leg.s)continue
     let align=(s.ux*leg.ux+s.uz*leg.uz)*dir
     if(align<-.634)continue
     let score=align+(s.name===leg.s.name?.19:0)+rand()*(prefer?.47:1.877)
     if(score>best){best=score;next=path}
   }
   if(!next)return null
   const q=directed(next.s,next.dir)
   const a=leg.ux*q.ux+leg.uz*q.uz
   q.turn=Math.acos(clamp(a,-1,1))
   return q
 }
 function enter(car,leg,t,after){
   Object.assign(car,{leg,prev:after?car.leg:null,next:plan(leg),s:leg.s,t,dir:leg.dir,lane:leg.lane})
   car.limit=Math.min(19,leg.s.speed*.247)*car.aggression
 }
 function begin(car,s,dir,t){
   enter(car,directed(s,dir),t,false)
   evaluate(car)
 }
 function target(car){
   let remain=car.s.len-car.t
   let speed=car.limit
   if(!car.next)return Math.min(speed,Math.sqrt(Math.max(0,6.74*(remain-1.08))))
   let turn=Math.max(car.next.turn,car.prev&&car.t<4.?car.leg.turn:0)
   let limit=turn>.1?Math.max(3.21,7.23/Math.pow(turn*1.52,.47)):speed
   if(car.prev&&car.t<car.leg.reach&&car.leg.turn>.412)speed=Math.min(speed,limit+.48)
   if(car.next.turn>.1)speed=Math.min(speed,Math.sqrt(limit*limit+Math.max(0,remain-car.leg.reach)*7.42))
   return speed
 }
 function evaluate(car){
   const {prev,leg,next,t}=car
   let x=leg.x+t*leg.ux,z=leg.z+t*leg.uz,dx=leg.ux,dz=leg.uz
   const atStart=prev&&t<leg.reach
   if(atStart||next&&leg.s.len-t<leg.reach){
     const u=atStart?prev:leg,v=atStart?leg:next
     const A=u.reach,B=v.reach
     const L=A+B
     const q=clamp((A+(atStart?t:t-leg.s.len))/L,0,1)
     const a=u.X-u.ux*A,b=u.Z-u.uz*A
     const e=v.x+v.ux*B-a,f=v.z+v.uz*B-b
     const tension=clamp(Math.sqrt(e*e+f*f)/L*1.23,.27,1.)
     const h=q*q*(3-2*q),i=q*(q-1)*(q-1)*L*tension,j=q*q*(q-1)*L*tension
     x=a+e*h+u.ux*i+v.ux*j
     z=b+f*h+u.uz*i+v.uz*j
     const dh=6*q*(1-q)/L,di=(q-1)*(3*q-1)*tension,dj=q*(3*q-2)*tension
     dx=dh*e+di*u.ux+dj*v.ux;dz=dh*f+di*u.uz+dj*v.uz
   }
   const norm=Math.sqrt(dx*dx+dz*dz)
   car.ratio=clamp(norm,.59,1.64)
   car.x=x;car.z=z
   car.ux=norm>.04?dx/norm:leg.ux;car.uz=norm>.04?dz/norm:leg.uz
   car.angle=Math.atan2(-car.ux,-car.uz)
   car.vx=car.speed*car.ux;car.vz=car.speed*car.uz
 }
 function advance(car,dt){
    let a=car.angle
    car.t+=car.speed*dt/car.ratio
    while(car.t>car.s.len){
      if(!car.next){car.t=car.s.len;car.speed=0;break}
      enter(car,car.next,car.t-car.s.len,true)
    }
    evaluate(car)
    if(dt>0){
      const offset=car.angle-a
      const w=Math.min(2.42,.62*car.speed+.05)*dt
      car.angle=a+clamp(Math.atan2(Math.sin(offset),Math.cos(offset)),-w,w)
      car.ux=-Math.sin(car.angle);car.uz=-Math.cos(car.angle)
      car.vx=car.speed*car.ux;car.vz=car.speed*car.uz
    }
 }
 return {advance,begin,target,driveable}
}
