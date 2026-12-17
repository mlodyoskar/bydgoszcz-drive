import {Vector3} from 'three'
import {profile,span,tools,group,batch,blend} from './coach.js'
import {TAU,lerp,clamp} from './util.js'
import {stencil} from './jetPaint.js'

// Half-span station, leading and trailing edges, dihedral and thickness.
// The tips roll upward into the winglets. Both faces meet continuously
// at the nose of each section. The trailing edge is a finite rolled lip.
const section=profile([
 [.361,-2.36,2.994,-.105,.121],[.956,-1.685,2.882,-.137,.134],
 [1.731,-1.136,2.737,-.163,.126],[2.637,-.664,2.664,-.111,.107],
 [3.645,-.132,2.613,-.042,.103],[4.852,.611,2.724,.063,.099],
 [5.562,1.083,2.898,.132,.096],[5.819,1.341,2.956,.186,.093],
 [5.972,1.653,2.984,.303,.088],[6.061,2.414,2.95,.873,.074]
])
function foil(chord,t,r,side){
 let y=5*r*(.2969*Math.sqrt(t)-.126*t-.3516*t*t+.2843*t*t*t-.1015*t**4)
 return chord*(.014*Math.sin(t*Math.PI)+side*(y+.00076))
}
function main(s,x,t,side=1,lift=0){
 const [a,b,y,r]=section(x),tip=clamp((x-5.786)/.273,0,1)
 let u=foil(b-a,t,r,side)
 return [s*(x-u*tip),y+u*(1-.83*tip)+lift,lerp(a,b,t)]
}
const stabilizer=profile([[.236,.388],[.42,.217],[.658,-.088],[.94,-.329],[1.235,-.343],[2.015,-.293],[2.868,-.139]])
function tail(s,x,t,side=1,lift=0){
 let f=(x-.236)/2.629,a=2.818+1.676*f,b=5.722-.333*f
 return [s*x,stabilizer(x)[0]+foil(b-a,t,.081,side)+lift,lerp(a,b,t)]
}
function fin(s,x,t,side=1,lift=0){
 let f=(x-.062)/2.02,a=1.986+2.139*f,b=5.073+.269*f
 return [s*(.342+x*.522+foil(b-a,t,.081,side)+lift),.366+x,lerp(a,b,t)]
}
function hinge(parent,p,q){
 let group0=group(parent,...p)
 const axis=new Vector3(...q).sub(group0.position).normalize()
 return {root:group0,local:u=>u.map((e,i)=>e-p[i]),set:a=>group0.quaternion.setFromAxisAngle(axis,a)}
}
function skin(o,m,fn,s,l,r,t,T,material,n=12,d=6){
 const g=o.root||o,apply=o.local||((v)=>v)
 let {shell}=tools(g)
 const sample=(x,u,a)=>apply(fn(s,x,u,a))
 for(let a of [-1,1]){
  shell(material,n,d,(u,v)=>sample(lerp(l,r,u),lerp(t,T,v),a),g,a*s>0)
 }
 for(let x of [l,r]){
  shell(m.seam,d,1,(u,v)=>blend(sample(x,lerp(t,T,u),-1),sample(x,lerp(t,T,u),1),v))
 }
 if(t>.31)shell(m.seam,n,1,(u,v)=>blend(sample(lerp(l,r,u),t,-1),sample(lerp(l,r,u),t,1),v))
 if(T>.731)shell(T>.93?material:m.seam,n,1,(u,v)=>blend(sample(lerp(l,r,u),T,-1),sample(lerp(l,r,u),T,1),v))
}
function hardware(parent,m,s){
 const {ellipsoid,tube,shell,box}=tools(parent)
 let ailerons=[],flaps=[],speedbrakes=[]
 const profile=(x,t,side=1,d=0)=>main(s,x,t,side,d)
 // Aligned paint fields run through the continuous changes of taper.
 const sections=[[.394,1.739],[1.739,3.588],[3.588,5.622],[5.622,5.841],[5.841,5.973],[5.973,6.061]]
 for(let [i,[l,r]] of sections.entries()){
  let last=i===0||i>2?1:.734
  for(let [a,t,paint,samples] of [[0,.026,m.brushed,3],[.026,.061,m.navy,3],[.061,.105,m.coral,2],[.105,last,i>3?m.navy:m.pearl,11]]){
   skin(parent,m,main,s,l,r,a,t,paint,i===5?9:8,samples)
  }
  if(i===1||i===2){
   const u=l+.013,v=r-.013
   let root=hinge(parent,profile(u,.741),profile(v,.741))
   skin(root,m,main,s,u,v,.741,1,i===1?m.pearl:m.navy)
   const {tube:bar}=tools(root.root)
   for(let x of [u+.36,v-.36]){
    bar(m.gun,[root.local(profile(x,.698,-1)),root.local(profile(x,.814,-1,-.058))],.036)
    bar(m.brushed,[root.local(profile(x,.831,-1)),root.local(profile(x,.814,-1,-.058))],.031)
   }
   batch(root.root)
   if(i===1)flaps.push(root);else ailerons.push(root)
  }
  if(i===1||i===2){
   const u=Math.max(2.093,l+.13),v=r-.15
   let root=hinge(parent,profile(u,.533),profile(v,.533))
   let {shell,tube}=tools(root.root)
   const edge=(x,t,d=0)=>root.local(profile(x,t,1,.008+d))
   shell(m.pearl,8,2,(a,b)=>edge(lerp(u,v,a),lerp(.533,.697,b)))
   shell(m.navy,8,2,(a,b)=>edge(lerp(u,v,a),lerp(.533,.697,b),-.019))
   for(let x of [u,v])tube(m.seam,[edge(x,.533),edge(x,.697)],.006)
   tube(m.seam,span(13,t=>edge(lerp(u,v,t),.697)),.007)
   batch(root.root);speedbrakes.push(root)
  }
 }
 for(let a of [-1,1]){
  // Four swept chevrons with contrasting undersides for inverted flight.
  for(let [l,r,paint] of [[3.71,4.223,m.navy],[4.301,4.52,m.blue],[4.636,5.007,m.coral],[5.081,5.386,m.coral]]){
   shell(paint,6,10,(u,v)=>{
    let x=lerp(l,r,u)+.621*(1-v)
    return profile(x,lerp(.105,.733,v),a,a*.009)
   },parent,s*a>0)
  }
  for(let x of [1.69,2.48,3.556,5.696]){
   tube(m.seam,span(19,t=>profile(x,.741*t,a,.004*a)),.0043,parent,4,19)
  }
 }
 // Small access hatches over the root, piano hinges and inspection marks.
 for(let x of [1.94,2.38]){
  tube(m.seam,span(15,t=>profile(x+Math.sin(t*TAU)*.122,.329+.037*Math.cos(t*TAU),1,.008)),.005,parent,4,17)
 }
 const tip=profile(5.916,.061)
 ellipsoid(m.seal,tip[0],tip[1],tip[2],.109,.091,.213)
 ellipsoid(s<0?m.led:m.green,tip[0]+s*.04,tip[1],tip[2]-.083,.083,.061,.163)
 ellipsoid(m.pulse,s*6.047,.823,2.893,.037,.039,.092)
 ellipsoid(m.white,s*2.731,-.082,-.579,.168,.061,.085)
 return {aileron:ailerons[0],flap:flaps[0],speedbrakes}
}
function vane(parent,m,s,reg){
 const {tube,shell}=tools(parent)
 const l=.236,r=2.865
 skin(parent,m,tail,s,l,r,0,.048,m.brushed,14,4)
 skin(parent,m,tail,s,l,r,.048,.686,m.navy)
 for(let a of [-1,1])for(let [x,X,mat] of [[1.808,2.106,m.coral],[2.178,2.31,m.pearl]]){
  shell(mat,3,7,(u,v)=>tail(s,lerp(x,X,u)+.49*(1-v),lerp(.056,.675,v),a,.012*a),parent,s*a>0)
 }
 skin(parent,m,tail,s,l,.932,.693,1,m.navy)
 let elev=hinge(parent,tail(s,.944,.693),tail(s,r,.693))
 skin(elev,m,tail,s,.944,r,.693,1,m.pearl)
 batch(elev.root)
 // Twin outward-canted stabilisers grow from the dorsal nacelle fairings.
 skin(parent,m,fin,s,.062,1.763,0,.043,m.brushed,15,4)
 skin(parent,m,fin,s,.062,1.763,.043,.735,m.navy,15,8)
 skin(parent,m,fin,s,1.763,1.814,0,.735,m.pearl,3,9)
 skin(parent,m,fin,s,1.814,2.082,0,.735,m.coral,4,9)
 let rudder=hinge(parent,fin(s,.084,.744),fin(s,2.082,.744))
 skin(rudder,m,fin,s,.084,2.082,.744,1,m.navy)
 batch(rudder.root)
 for(let face of [-1,1]){
  const dir=s*face
  const p=(u,v)=>fin(s,u,v,face,.012*face)
  for(let j=0;j<3;j++){
   let paint=j===2?m.coral:m.pearl
   shell(paint,7,5,(u,v)=>p(.749+j*.207+.484*u+.112*v,.143+u*.48),parent,dir<0)
  }
  shell(reg,14,6,(u,v)=>p(.478+.244*v,.263+(dir<0?u:1-u)*.443),parent,dir<0)
 }
 for(let t of [.34,.912,1.358,1.871]){
  tube(m.gun,[fin(s,t,.719,1,.005),fin(s,t,.784,1,.005)],.017)
 }
 return {elev,rudder}
}
export function flyingSurfaces(parent,m){
 let tailmark=stencil('BRDA',undefined,4.6)
 const list=[]
 for(let side of [-1,1])list.push({side,...hardware(parent,m,side),...vane(parent,m,side,tailmark)})
 return (s)=>{
  for(let {side,aileron,flap,speedbrakes,elev,rudder} of list){
   aileron.set(-s.roll*.347)
   flap.set(side*s.flaps*.457)
   for(let brake of speedbrakes)brake.set(-side*s.brake*.831)
   elev.set(-side*s.elevator*.386)
   rudder.set(s.rudder*.447)
  }
 }
}
