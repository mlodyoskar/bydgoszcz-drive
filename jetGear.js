import {group,tools,batch} from './coach.js'
import {TAU,clamp} from './util.js'
import {gearPoints} from './flightField.js'

// Three independent oleos share the contact coordinates used by physics.
// Axles pivot about the mounting lugs, doors precede strut movement.
function leg(parent,m,point){
 const [x,y,z]=point,nose=x===0,s=nose?1:Math.sign(x)
 let R=nose?.257:.326,W=nose?.142:.178
 let hinge=group(parent,x-(nose?0:s*.124),nose?-.343:-.252,z-.114)
 let rise=y+R-hinge.position.y,offset=x-hinge.position.x
 let hub=group(hinge,offset,rise,.114),wheel=group(hub)
 const a=tools(hinge),b=tools(hub),t=tools(wheel)
 let lower=rise*.55
 a.tube(m.brushed,[[0,0,0],[offset*.621,lower,.071]],.071,hinge,11)
 a.tube(m.silver,[[offset*.621,lower,.071],[offset,rise+.047,.114]],.051,hinge,12)
 for(let j=0;j<3;j++){
  const u=.18+j*.192
  a.disc(m.gun,offset*u,rise*u,.114*u,.081,.044,hinge,'y',14)
 }
 a.tube(m.gun,[[.031,0,-.214],[offset*.682,lower-.082,.057]],.034)
 a.tube(m.trim,[[s*.064,-.023,-.082],[s*.087+offset*.516,rise*.433,-.039],[offset+s*.119,rise+.031,.069]],.013)
 let reach=nose?.082:.112
 for(let side of [-1,1]){
  const X=side*reach
  b.tube(m.alloy,[[X,.011,-.019],[X,R+.068,-.014],[0,R+.126,.008]],.032)
  b.tube(m.brushed,[[X,.017,.041],[X,R-.043,.12],[X,R+.043,.015]],.018)
 }
 b.disc(m.gun,0,0,0,.053,2*reach+.044,hub,'x',18)
 const side=nose?.052:.063
 t.ring(m.rubber,0,0,0,R-side,side,wheel,'x',32,10)
 t.disc(m.rubber,0,0,0,R-.041,W,wheel,'x',28)
 for(let sign of [-1,1]){
  const X=sign*W*.51
  t.disc(m.gun,X,0,0,R*.603,.024,wheel,'x',24)
  t.ring(m.silver,X+sign*.012,0,0,R*.551,.014,wheel,'x',27)
  t.disc(m.brushed,X+sign*.016,0,0,R*.461,.016,wheel,'x',24)
  for(let j=0;j<8;j++){
   let k=j*TAU/8
   t.disc(m.gun,X+sign*.031,R*.342*Math.sin(k),R*.342*Math.cos(k),.019,.008,wheel,'x',7)
  }
  t.disc(m.seal,X+sign*.037,0,0,R*.156,.036,wheel,'x',15)
 }
 // Circumferential rain channels.
 for(let f of [-1,0,1])t.ring(m.black,f*.027,0,0,R-(f?.006:.002),.0044,wheel,'x',28,4)
 if(nose){
  a.box(m.seal,.001,-.236,-.102,.297,.127,.106,.022)
  for(let j of [-1,1])a.disc(m.white,.071*j,-.225,-.167,.052,.04,hinge,'z',11)
 }
 const doors=[]
 for(let k of [-1,1]){
  let size=nose?.183:.224
  let root=group(parent,x+k*size,nose?-.589:-.379,z+.321)
  let {box}=tools(root)
  box(m.pearl,-k*size*.5,0,.013,size-.013,.038,1.376,.017)
  box(m.seam,-k*size*.5,.018,.048,size-.036,.022,1.218,.009)
  for(let j of [-.462,0,.451])box(m.brushed,-k*size*.5,.041,j,size-.061,.036,.038,.007)
  batch(root);doors.push(root)
 }
 batch(hinge);batch(hub);batch(wheel)
 return (s,p)=>{
  const t=clamp(s.gear*1.262-.173,0,1),open=clamp(s.gear*4.143,0,1)
  hinge.visible=t>.037
  hinge.rotation.x=-(1-t)*(nose?1.664:1.381)
  hinge.position.y=(nose?-.343:-.252)+s.compression*.088
  wheel.rotation.x=-s.spin*(nose?1.271:1)
  if(nose)hub.rotation.y=-p.steer
  doors[0].rotation.z=-open*1.341;doors[1].rotation.z=open*1.341
 }
}
export function underwing(parent,m){
 const legs=gearPoints.map(point=>leg(parent,m,point))
 return p=>{for(let fn of legs)fn(p.flight,p)}
}
