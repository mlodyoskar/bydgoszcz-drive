import {profile,span,tools,ease,blend} from './coach.js'
import {lerp,clamp,TAU} from './util.js'
import {stencil} from './jetPaint.js'
const shape=profile([
 [1.874,.568,.234,.414],[2.318,.452,.292,.386],
 [2.774,.303,.348,.324],[3.131,.232,.382,.261],
 [3.967,.175,.427,.207],[4.592,.146,.454,.186],
 [4.966,.126,.461,.186],[5.277,.102,.473,.226]
])
const boom=(s,z,a,o=0)=>{
 let [w,y,h]=shape(z)
 return [s*(w+o)*Math.sin(a),y+(h+o)*Math.cos(a),z]
}
function duct(parent,m){
 const {tube,shell,ring,disc,ellipsoid}=tools(parent)
 const circle=(x,r,t)=>[x,.48+Math.sin(t)*r,5.88+Math.cos(t)*r]
 // Six successive sections around the real opening form a rolled lip,
 // a throat, and a rounded structural outer ring on both sides.
 for(let s of [-1,1]){
  const list=[[0,.624,m.gun],[.097,.626,m.gun],[.122,.649,m.belly],[.138,.704,m.spice],
   [.141,.743,m.pearl],[.123,.786,m.pearl],[.077,.828,m.teal],[0,.839,m.teal]]
  for(let i=1;i<list.length;i++){
   let l=list[i-1],r=list[i]
   shell(r[2],57,3,(u,v)=>circle(s*lerp(l[0],r[0],v),lerp(l[1],r[1],v),u*TAU),parent,s<0)
  }
  for(let i=0;i<22;i++){
   let a=i*TAU/22
   ellipsoid(m.alloy,...circle(s*.143,.727,a),.008,.009,.009,parent,6)
  }
 }
 // Stators sit outboard of the rotating assembly. A small gap separates
 // the pressure faces from the fan tips.
 for(let i=0;i<7;i++){
  const phi=TAU*(i+.33)/7
  shell(m.gun,3,7,(u,v)=>circle(.089+.019*u,.102+.533*v,phi+.49*v+.107*u))
  tube(m.brushed,span(6,v=>circle(.109,.102+.534*v,phi+.49*v+.107)),.006,parent,4)
 }
 disc(m.teal,.052,.48,5.88,.141,.182,parent,'x',27)
 disc(m.gun,.149,.48,5.88,.123,.043,parent,'x',21)
 ring(m.alloy,.177,.48,5.88,.101,.008,parent,'x',25)
 ellipsoid(m.pearl,.162,.48,5.88,.061,.092,.092)
 ellipsoid(m.spice,.221,.48,5.88,.014,.042,.042)
 const cap=(u,v,s)=>{
  let z=lerp(5.212+.798*v,6.404+.119*v,u)
  let y=lerp(1.149-.244*Math.abs(u-.5)**1.17,1.591-.034*u,v)
  return [s*(.026+.077*Math.sin(u*Math.PI))*(1-.64*v),y,z]
 }
 for(let s of [-1,1]){
  for(let [a,b,color] of [[0,.493,m.teal],[.493,.621,m.pearl],[.621,.716,m.aqua],[.716,1,m.spice]]){
   shell(color,11,3,(u,v)=>cap(u,lerp(a,b,v),s),parent,s<0)
  }
  tube(m.gun,span(15,u=>cap(.829,u,s)),.006)
 }
 for(let a of [0,1])shell(a?m.teal:m.brushed,12,2,(u,v)=>blend(cap(a,u,-1),cap(a,u,1),v))
 shell(m.spice,10,3,(u,v)=>blend(cap(u,1,-1),cap(u,1,1),v))
 ellipsoid(m.gun,0,1.572,6.124,.083,.045,.086)
 ellipsoid(m.led,0,1.608,6.124,.056,.049,.061)
 tube(m.gun,[[0,-.259,5.685],[0,-.441,6.007],[0,-.451,6.231],[0,-.337,6.278]],.019)
}
function tailplane(parent,m,s){
 const {shell,tube,ellipsoid}=tools(parent)
 const airfoil=(t,q,face=1)=>{
  const x=.081+1.139*t,z=3.421+.391*t+q*(.93-.316*t)
  let y=.391+.094*t+.023*Math.sin(q*Math.PI)+face*.053*Math.sin(Math.PI*q)**.62
  return [s*x,y,z]
 }
 for(let face of [-1,1]){
  for(let [l,r,c] of [[0,.562,m.teal],[.562,.619,m.aqua],[.619,.733,m.pearl],[.733,.889,m.spice],[.889,1,m.teal]]){
   shell(c,4,9,(u,v)=>airfoil(lerp(l,r,u),v,face),parent,s*face>0)
  }
  shell(m.teal,10,6,(u,v)=>{
   const z=3.78+.68*u+.207*v,y=.276+.484*v
   const x=1.176+.072*v+face*.034*Math.sin(u*Math.PI)
   return [s*x,y,z]
  })
 }
 tube(m.brushed,span(11,t=>airfoil(t,0)),.014)
 tube(m.belly,span(11,t=>airfoil(t,.823)),.008)
 tube(m.spice,[[s*1.243,.746,4.004],[s*1.25,.753,4.66]],.036)
 tube(m.teal,[airfoil(.836,.481,-1),boom(s,4.18,2.139)],.024)
 ellipsoid(m.seal,s*1.238,.582,4.029,.073,.067,.129)
 ellipsoid(s<0?m.led:m.green,s*1.269,.589,4.019,.051,.056,.103)
}
export function empennage(parent,m){
 const {shell,tube,box,ellipsoid}=tools(parent)
 const label=stencil('BRDA HELI','#153843',6.44)
 for(let s of [-1,1]){
  for(let [a,b,color] of [[0,.348,m.teal],[.348,.469,m.aqua],[.469,1.923,m.pearl],[1.923,2.08,m.spice],[2.08,2.21,m.pearl],[2.21,Math.PI,m.teal]]){
   shell(color,9,38,(u,v)=>boom(s,lerp(1.874,5.277,v),lerp(a,b,u)),parent,s>0)
  }
  for(let [z,Z] of [[4.621,4.834],[4.911,4.988]]){
   shell(m.spice,17,5,(u,v)=>boom(s,lerp(z,Z,v),u*Math.PI,.009),parent,s>0)
  }
  shell(label,19,6,(u,v)=>boom(s,lerp(2.932,4.579,s>0?1-u:u),lerp(1.837,.659,v),.014),parent,s<0)
  for(let z of [2.476,2.856,3.586,4.516]){
   tube(m.gun,span(17,u=>boom(s,z,u*Math.PI,.006)),.005,parent,4,19)
  }
  tailplane(parent,m,s)
 }
 // Fairing over the torque tube above the tapered monocoque.
 tube(m.pearl,span(23,t=>boom(1,lerp(2.261,5.249,t),0,.017)),.062,parent,8)
 tube(m.alloy,span(22,t=>boom(1,lerp(2.314,5.119,t),0,.081)),.013)
 tube(m.teal,[[0,.221,4.339],[0,.187,4.733],[0,-.16,5.438],[0,-.301,5.754]],.053)
 duct(parent,m)
}
