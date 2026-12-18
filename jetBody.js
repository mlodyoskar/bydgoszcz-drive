import {profile,span,tools,group,ease} from './coach.js'
import {TAU,lerp,clamp} from './util.js'
import {stencil} from './jetPaint.js'
import {jetAccess} from './aircraftAccess.js'

// Stations are measured from the centre of mass along aft (+z). A narrow
// oval nose grows into the pressure cell, then narrows between two fans.
// Horizontal radius, keel and crown use independent Hermite splines.
const body=profile([
 [-6.265,.011,-.092,-.069],[-6.211,.092,-.171,.008],[-6.033,.191,-.255,.093],
 [-5.746,.276,-.322,.157],[-5.144,.392,-.418,.251],[-4.413,.48,-.507,.379],
 [-3.634,.569,-.578,.525],[-2.926,.677,-.638,.711],[-1.927,.755,-.703,.807],
 [-.473,.827,-.715,.868],[.69,.864,-.663,.833],[1.606,.834,-.564,.812],
 [2.414,.687,-.368,.778],[3.544,.487,-.087,.678],[4.219,.358,.084,.631],
 [4.966,.242,.221,.564],[5.387,.108,.334,.487],[5.613,.015,.422,.439]
])
const pi=Math.PI
const lip=z=>ease(-3.887,-2.681,z)*ease(.782,-.332,z)*1.163
const hood=profile([[-3.887,.481],[-3.587,.653],[-3.231,.945],[-2.751,1.251],[-2.064,1.487],[-1.491,1.532],[-.673,1.391],[.141,1.079],[.782,.831]])
function section(z,angle,off=0){
 const [w,b,t]=body(z)
 let x=w+off,h=(t-b)*.5+off
 return [x*Math.sin(angle),(b+t)*.5+h*Math.cos(angle),z]
}
export function canopy(z,s,off=0){
 const [w,b,t]=body(z),angle=lip(z),x=w*Math.sin(angle),y=(b+t+(t-b)*Math.cos(angle))*.5
 const a=s*pi*.5,k=Math.max(0,Math.cos(a))
 const h=Math.max(0,hood(z)[0]-y)
 const taper=1+.184*(1-k)*ease(.03,.46,h)
 return [(x+off)*Math.sin(a),y+(h+off)*Math.pow(k,.994)*taper,z]
}
function bands(z){
 let k=ease(-5.747,-1.342,z),rise=ease(-1.301,3.713,z),tail=ease(4.158,5.653,z)
 let line=1.493+.12*k-.724*rise+.221*tail
 let c=Math.max(lip(z)+.014,line)
 let m=c+.157+.091*k
 return [lip(z),c,m,m+.043,m+.204+.184*rise,2.52-.112*rise,pi]
}
export function fuselage(parent,m){
 const {shell,box,tube,disc,ellipsoid,ring}=tools(parent)
 let atlas=[m.pearl,m.coral,m.pearl,m.navy,m.pearl,m.navy]
 for(let s of [-1,1]){
  const part=(u,t,j,d=0)=>{
   let z=lerp(-6.265,5.613,t),p=bands(z)
   return section(z,s*lerp(p[j],p[j+1],u),d)
  }
  for(let j=0;j<6;j++)shell(atlas[j],[14,3,1,4,8,7][j],113,(u,v)=>part(u,v,j),parent,s>0)
  tube(m.navy,span(43,t=>{
   let z=lerp(-3.863,.773,t)
   return section(z,s*lip(z),.006)
  }),.035,parent,8,50)
  // Narrow fastener rails around the side windows and the upper access hatch.
  for(let z of [-3.186,-2.91,-2.57,-2.251,-1.914,-1.558,-1.198,-.842,-.524,-.217]){
   let [x,y]=section(z,s*lip(z),.031)
   ellipsoid(m.silver,x,y,z,.011,.014,.014,parent,8)
  }
  for(let j=0;j<3;j++){
   let z=-4.513+j*.179
   let [x,y]=section(z,s*1.081,.002)
   let p=box(m.trim,x,y,z,.021,.129,.072,.013)
   p.rotation.z=s*.532
  }
  // Avionics panel seams run along the lower shell.
  for(let z of [-4.806,-3.767,-.239,1.904,3.757,4.876]){
   let hi=lip(z)+.229
   tube(m.seam,span(19,t=>section(z,s*lerp(hi,3.066,t),.003)),.0043,parent,4,23)
  }
  let knots=[[-5.037,1.989],[-4.442,1.972],[-4.391,2.591],[-5.026,2.548]]
  tube(m.seam,knots.map(([z,w])=>section(z,s*w,.005)),.004,parent,4,20,true)
  let [x,y,z]=section(-3.341,s*1.914,.022)
  disc(m.silver,x,y,z,.067,.024,parent,'x',19)
  tube(m.brushed,[[x,y,z],[x+s*.144,y+.017,z],[x+s*.18,y+.012,z-.29]],.022,parent,7)
 }
 for(let z of [-5.584,5.198])tube(m.alloy,span(29,t=>section(z,t*TAU,.004)),.006,parent,6,36)
 ellipsoid(m.navy,0,-.077,-6.25,.046,.039,.096)
 tube(m.brushed,[[0,-.08,-6.28],[0,-.078,-6.453]],.012)
 ellipsoid(m.silver,0,.427,5.563,.072,.057,.118)
 ellipsoid(m.white,0,.431,5.661,.021,.023,.042)
 // Service beacon on a de-iced spine behind the canopy.
 ellipsoid(m.seal,0,.812,1.93,.117,.086,.165)
 ellipsoid(m.led,0,.874,1.93,.084,.073,.114)
 // Aerodynamic blade transponder and VHF aerial.
 shell(m.pearl,7,5,(t,v)=>[.043*(1-v*.711)*Math.sin(t*TAU),.802+v*.367,1.042+.134*v+.129*Math.cos(t*TAU)*(1-v*.451)])
 box(m.gun,0,-.653,.433,.209,.122,.489,.048)
 ellipsoid(m.silver,0,-.717,.496,.083,.061,.099)
}
export function windshield(parent,m){
 const {shell,tube,disc,box}=tools(parent)
 const glass=group(parent),bones=group(parent),pane=group(glass),frame=group(bones)
 // Retain the fixed windshield and aft glazing. The central transparency
 // and its metal frame lift together between the two canopy bows.
 const breaks=[-3.884,-2.204,-.876,.773]
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   const l=breaks[i],r=breaks[i+1],moving=i===1
   shell(m.can,18,[21,17,21][i],(u,v)=>canopy(lerp(l,r,v),s*u),moving?pane:glass,s>0)
   for(let [k,d,radius] of [[m.trim,.018,.048],[m.pearl,.069,.021]]){
    tube(k,span(14,t=>{
     let z=lerp(l,r,t)
     return section(z,s*(lip(z)+d),.003)
    }),radius,moving?frame:bones,8,19)
   }
   tube(m.seal,span(9,t=>{
    let z=lerp(Math.max(-2.885,l),Math.min(-.296,r),t)
    return canopy(z,s*(.971-.016*Math.sin((z+2.885)*pi/2.589)),-.021)
   }),.021,moving?frame:bones,7,13)
  }
  const x=s*.737,z=-.876
  box(m.trim,x,.381,z,.066,.094,.172,.016,frame)
  disc(m.brushed,x,.387,z,.033,.077,frame,'x',13)
  disc(m.gun,x+s*.041,.387,z,.017,.007,frame,'x',11)
  box(m.trim,x,.331,z,.071,.074,.142,.017,bones)
  // Inner grab rails and an over-centre catch remain on the sill.
  tube(m.brushed,[[s*.643,.381,-1.93],[s*.683,.424,-1.88],
   [s*.687,.424,-1.69],[s*.651,.381,-1.655]],.017,bones,8,14)
  tube(m.trim,[[s*.684,.424,-1.855],[s*.687,.424,-1.712]],.021,bones,8)
  box(m.trim,s*.631,.403,-2.171,.139,.048,.066,.011,bones)
  box(m.pearl,s*.619,.432,-2.172,.076,.013,.051,.003,bones)
 }
 for(let z of [-2.204,-.876,.31]){
  const part=z===-.876?frame:bones
  let arc=span(36,t=>canopy(z,2*t-1,.003))
  tube(m.trim,arc,.032,part,8,44)
  tube(z===-.876?m.navy:m.brushed,span(36,t=>canopy(z,2*t-1,.029)),.014,part,7,44)
 }
 tube(m.seal,span(31,t=>canopy(-2.171,2*t-1,-.005)),.016,frame,7,39)
 tube(m.trim,span(31,t=>canopy(-.847,2*t-1,-.011)),.021,bones,7,39)
 const update=jetAccess(parent,m,glass,bones,pane,frame)
 for(let child of glass.children){child.renderOrder=4;child.receiveShadow=false}
 return {glass,bones,update}
}
