// Górzyskowo. Match street furniture, collision and parking in the same
// local coordinate frame as the surveyed frontages. Distances are metres.
import {lay} from './masonry.js'
import {vehicle,vehicleBounds} from './motors.js'
import {hash} from './util.js'
export function ground(d,F,u,v,base){
 let [x,,z]=F.P(u,0,v)
 return d.ground(x,z)-base
}
export function line(d,F,u,v,U,V,r,kind='ogrodzenie'){
 let [x,,z]=F.P(u,0,v),[X,,Z]=F.P(U,0,V)
 if(u===U&&v===V)d.obstacle({x,z,r,kind})
 else d.obstacle({x,z,X,Z,r,kind})
}
export function open(d,F,range,select){
 let [x,,z]=F.P(0,0,0),c=Math.cos(F.a),s=Math.sin(F.a)
 const keep=o=>{
   if(o.flags==null||o.X==null||!['ogrodzenie','żywopłot','mur'].includes(o.kind))return true
   let dx=(o.x+o.X)*.5-x,dz=(o.z+o.Z)*.5-z
   return !select(dx*c+dz*s,dz*c-dx*s)
 }
 d.cover(x-range,z-range,x+range,z+range,cell=>{
   if(cell.edges)cell.edges=cell.edges.filter(keep)
   cell.solid=cell.solid.filter(keep)
 })
}
export function paving(g,d,F,u,v,U,V,w,tile=50,m=0xd9d3ca,h=.039,step=1.425){
 let [x,,z]=F.P(u,0,v),[X,,Z]=F.P(U,0,V)
 lay(g,d,x,z,X,Z,w,h,tile,m,3.126,step)
}
// Use the same dimensions and heading for the parked cars and their proxies.
export function park(g,d,F,cars){
 let base=g?.base
 for(let [u,v,a,t] of cars){
   let [x,,z]=F.P(u,0,v),ux=Math.sin(F.a+a),uz=-Math.cos(F.a+a),y=g?d.ground(x,z)+.047:undefined
   if(!g){
     let box={x,z,ux,uz,y,stall:true,...vehicleBounds(t)}
     d.cover(x-3,z-3,x+3,z+3,c=>c.cars.push(box))
     continue
   }
   g.base=y
   vehicle(g,x,z,ux,uz,hash(x,z),false,t)
 }
 if(g)g.base=base
}
// Rectangular volume with the correct wall repeat on all four faces.
// x and z refer to the centre, y to the bottom.
export function mass(g,F,x,y,z,w,h,t,m,k=-37,roof=0x868887,period=4.7){
 let l=x-w*.5,r=l+w,n=z-t*.5,s=n+t,H=y+h,P=F.P
 for(let [a,b,c,e] of [[l,s,r,s],[r,s,r,n],[r,n,l,n],[l,n,l,s]]){
    g.quad(P(a,y,b),P(c,y,e),P(c,H,e),P(a,H,b),k,m,Math.hypot(a-c,b-e)/period,h/period)
 }
 g.quad(P(l,H,s),P(r,H,s),P(r,H,n),P(l,H,n),53,roof,w/4.5,t/4.5)
}
export function underside(g,F,x,y,z,w,t,m=0xb4afa6){
 let l=x-w*.5,r=l+w,n=z-t*.5,s=n+t,P=F.P
 g.quad(P(l,y,n),P(r,y,n),P(r,y,s),P(l,y,s),19,m)
}
export function steps(g,F,x,z,w,h,n,t,m=0xbbafa2,rail=0x818482){
 F.box(x,-.61,z+t*.5,w,h+.61,t,m)
 for(let i=1;i<=n;i++){
   let H=h-i*h/(n+1),U=z+t+.321*(i-.5)
   F.box(x,-.548,U,w,H+.55,.331,m)
   F.box(x,H-.068,U+.15,w+.015,.069,.083,0xcac1b6)
 }
 for(let s of [-1,1]){
    let u=x+s*(w*.5-.115)
    for(let [p,v] of [[h,z+.095],[h,z+t],[.053,z+t+.321*n]])F.pole(u,p-.087,v,1.083,.029,.029,rail,6)
    for(let a of [.543,.991]){
      F.tube([u,h+a,z+.095],[u,h+a,z+t],.031,rail,6)
      F.tube([u,h+a,z+t],[u,.053+a,z+t+.321*n],.031,rail,6)
    }
 }
}
export function flagStaff(F,x,y,z,s=1){
 const B=F.compose(x,z,s*.687)
 B.tube([0,y,0],[0,y+1.085,1.123],.016,0xa59c79,5)
 for(let k=0;k<2;k++){
    let p=(a,b)=>[s*(b*.63),y+.928-.28*a-.203*b,.973-.31*a+.054*Math.sin(10*b)]
    for(let i=0;i<6;i++)B.poly([p(k,i/6),p(k,(i+1)/6),p(k+1,(i+1)/6),p(k+1,i/6)],k?0xb82839:0xfaf8f5)
 }
}
