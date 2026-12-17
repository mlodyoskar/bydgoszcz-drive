import measured from "./gorzParking.json" with {type:"json"}
import {vehicle,vehicleBounds} from "./motors.js"
import {hash} from "./util.js"
// Parked car poses fitted to silhouettes in the 2024 airborne laser
// returns. The geometry is our own fleet, never photo projections.
export function districtParking(d){
 d.districtCars=[]
 for(let [X,Z,angle,type,lot] of measured){
    let x=X*.1,z=Z*.1,a=angle*.001,ux=Math.sin(a),uz=-Math.cos(a),tile=d.at(x,z),y=d.ground(x,z)
    const car={x,z,a,ux,uz,y,type,lot,...vehicleBounds(type),stall:true,surveyed:true}
    ;(tile.residentCars??=[]).push(car)
    d.cover(x-4,z-4,x+4,z+4,c=>c.cars.push(car))
    d.districtCars.push(car)
 }
}
const colors=[0xb8b5aa,0x423e3e,0xd1d2cb,0x22283a,0x848782,0x39657b,0x771b17,0xe6e1d9,0x414341,0x5e6164]
function distant(g,p,seed){
 const {x,z,ux,uz,halfLength:H,halfWidth:W,type}=p
 const c=colors[seed%colors.length],t=type===4?2.07:type===3?1.692:1.482
 let point=(s,v,h)=>[x+ux*v-uz*s,h,z+uz*v+ux*s]
 const ring=(w,f,b,h)=>[point(-w,b,h),point(-w,f,h),point(w,f,h),point(w,b,h)]
 let bottom=ring(W*.873,H-.099,-H+.116,.136),belt=ring(W,H,-H,.838),roof=ring(W*.791,.558,type===4?-H+.291:-H+.675,t)
 for(let j=0;j<4;j++){
    const i=(j+1)%4
    g.quad(bottom[i],bottom[j],belt[j],belt[i],19,c)
    g.quad(belt[i],belt[j],roof[j],roof[i],19,j===1||j===3?c:0x363940)
 }
 g.quad(...roof,19,c)
}
export function residentCars(g,d,c,shade,detail){
 const {drape,base}=g
 g.drape=d.drawY
 for(let car of c.residentCars){
    const {x,z,ux,uz,type}=car,seed=hash(x*137,z*127)
    if(detail)vehicle(g,x,z,ux,uz,seed,false,type)
    else distant(g,car,seed)
    let p=(u,v)=>[x+ux*u-uz*v,.043,z+uz*u+ux*v]
    shade.quad(p(-3,-1.62),p(3,-1.62),p(3,1.62),p(-3,1.62))
 }
 g.base=base;g.drape=drape
}

