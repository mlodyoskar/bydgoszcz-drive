import {lerp} from "./util.js"
// Preserve the surveyed drive, grade and upper/lower collision layers.
// The two pavement approaches are distinct arcs several metres lower.
export function attachRamp(d){
 for(let id of [7001,47757,47759])d.roads[id].hospitalRamp=ramp
}
function ramp(g,s,detail,d){
 let foot=s.cl===8,T=s.len,deck=foot?.217:.437,m=0xd7d8d8
 const tangent=(a)=>{
    if(!a)return [-s.uz,s.ux]
    let t=1+s.ux*a.ux+s.uz*a.uz
    return t<.69?[-s.uz,s.ux]:[-(s.uz+a.uz)/t,(s.ux+a.ux)/t]
 }
 let l=tangent(s.prev),r=tangent(s.next)
 const P=(t,h,v)=>[s.x+s.ux*T*t+v*lerp(l[0],r[0],t),lerp(s.y,s.Y,t)+h,s.z+s.uz*T*t+v*lerp(l[1],r[1],t)]
 const R=s.radius
 let bars=foot?.062:.16
 const strip=(a,b,u,y,U,Y,k,m,scale=3.112)=>g.quad(P(a,y,u),P(b,y,u),P(b,Y,U),P(a,Y,U),k,m,(b-a)*T/scale,Math.hypot(U-u,Y-y)/scale)
 strip(0,1,-R,.029,R,.029,foot?50:48,foot?0xc2bbb1:0xd9dce1)
 strip(0,1,-R,-deck,R,-deck,53,0x939598)
 if(!s.prev||!s.next){
    let t=s.prev?1:0,p=P(t,.016,0),dir=s.prev?1:-1
    let B=i=>{
       let a=Math.PI*(i/10-.5),h=dir*R*Math.cos(a),q=P(t,.015,R*Math.sin(a))
       return [q[0]+s.ux*h,q[1]+h*(s.Y-s.y)/T,q[2]+s.uz*h]
    }
    for(let i=0;i<10;i++)g.floor(p,B(i),B(i+1),foot?50:48,0xd4d7da,3.813)
 }
 for(let sign of [-1,1]){
    let v=R*sign
    strip(0,1,v,-deck,v,.122,19,m)
    if(!foot){
       let u=2.153*sign
       strip(0,1,u,.013,u,.098,19,0xc0c1c3)
       strip(0,1,u,.098,v,.097,53,0xd2cfcf)
       strip(0,1,u,.102,u+.164*sign,.102,19,0xe5e4d7)
    }
    // Accessible break in the inner parapet leads to the glazed lobby.
    if(!foot&&(s.index===5||s.index===6)&&sign===1)continue
    let edge=sign*(R-bars)
    if(!foot){
       strip(0,1,edge,.091,edge,.819,19,0xc6c9cc)
       strip(0,1,v,.113,v,.819,19,m)
       strip(0,1,v,.819,edge,.819,19,0xb1b5b9)
       strip(0,1,v+sign*.012,-.299,v+sign*.012,-.128,19,0xa7adb3)
       strip(0,1,v+sign*.012,.654,v+sign*.012,.746,19,0xadb3ba)
    }
    let A=P(0,0,edge),B=P(1,0,edge)
    if(!s.hospitalBarriers&&!foot)d.obstacle({x:A[0],z:A[2],X:B[0],Z:B[2],y:A[1],Y:B[1],r:.09,kind:"bariera"})
    if(!detail)continue
    let D=v-sign*bars*.5
    g.bar(P(0,1.067,D),P(1,1.067,D),.036,0x747f89,6)
    if(foot){
       g.bar(P(0,.419,D),P(1,.419,D),.021,0x8e969c,5)
       g.bar(P(0,.754,D),P(1,.754,D),.022,0x8e969c,5)
    }
    let n=Math.ceil(T/1.948)
    for(let j=0;j<n;j++){
       g.bar(P(j/n,foot?.094:.806,D),P(j/n,1.071,D),.028,0x80898e,5)
    }
 }
 if(!foot&&[3,4,5,6,7,8].includes(s.index)){
    let [x,y,z]=P(.064,-deck,1.893),floor=d.ground(x,z)
    if(y>floor+.23){
       g.pole(x,z,floor-.103,y+.045,.243,.243,0xa6a7a5,9)
       if(!s.hospitalBarriers)d.obstacle({x,z,r:.244,y:floor,kind:"filar"})
    }
 }
 s.hospitalBarriers=true
}
