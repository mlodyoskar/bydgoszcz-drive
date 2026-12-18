import {batch} from './helicopterModelParts.js'
import {profile,span,tools,group,ease,blend} from './coach.js'
import {lerp,clamp,TAU} from './util.js'
import {stencil} from './jetPaint.js'

// Pressure cell stations, from nose to tail in metres. The shoulder
// profile places the broadest part of each section at the doorsill.
const body=profile([
 [-2.51,.018,-.342,-.305,-.321],[-2.462,.251,-.483,-.054,-.281],
 [-2.354,.464,-.633,.196,-.209],[-2.104,.707,-.737,.472,-.121],
 [-1.866,.846,-.792,.661,-.054],[-1.541,.968,-.851,.818,-.014],
 [-1.182,1.027,-.868,.94,.017],[-.568,1.056,-.88,1.015,.032],
 [.112,1.059,-.851,1.039,.054],[.609,1.028,-.786,1.021,.067],
 [1.209,.922,-.613,.931,.099],[1.69,.776,-.352,.834,.196],
 [2.216,.508,-.093,.736,.288],[2.637,.318,.049,.667,.342],
 [3.101,.2,.169,.595,.39]
])
const pi=Math.PI
const point=(s,z,a,off=0)=>{
 const [x,b,t,m]=body(z),u=Math.sin(a),v=Math.cos(a)
 let k=ease(-2.486,-1.331,z)*ease(2.613,1.147,z)
 let horizontal=u*(1+k*.203*v*v),vertical=v*(1+k*.14*u*u)
 return [s*(x+off)*horizontal,m+(v>=0?t-m+off:m-b+off)*vertical,z]
}
const sill=z=>1.426+.405*ease(-2.354,-1.634,z)-.749*ease(1.092,2.937,z)
const brow=t=>-2.485+.131*t*t
const rail=t=>-1.071-.751*t*t
const back=t=>1.104-.142*(2*t-1)**2
const jamb=-.143,top=.312
function windowPoint(s,z,t,off=0){return point(s,z,t*sill(z),off)}
// The front door follows the nose glazing above the waist, then tapers
// inward to the curved sill. The skylight and rear door remain fixed.
const doorFloor=2.451
function frontDoor(parent,leaf,m,s){
 const skin=tools(leaf),rim=tools(parent)
 const sign=s>0
 const pointOnLeaf=(u,v,d=0)=>{
  const t=lerp(top,1,v)
  return windowPoint(s,lerp(rail(t),jamb,u),t,d)
 }
 const card=(u,v,d=.042)=>{
  const z=lerp(rail(1),jamb,u)
  const a=lerp(sill(z),doorFloor,v)
  return point(s,z,a,-d)
 }
 // Painted window rails and two resilient seals close into the fixed
 // door surround. The interior face is offset into the pressure cell.
 for(const k of [0,1]){
  const edge=(u,d)=>pointOnLeaf(lerp(.022,.978,k),u,d)
  skin.tube(m.teal,span(20,t=>edge(t,-.017)),.024,leaf,7,23)
  skin.tube(m.seal,span(20,t=>edge(t,-.038)),.015,leaf,5,21)
  skin.shell(m.pearl,2,14,(u,v)=>card(k,v,.061*u),leaf,sign===!!k)
  skin.tube(m.rubber,span(12,t=>card(k,t,.042)),.017,leaf,5,14)
  const jambAt=t=>{
   const [x,y,z]=card(k,t,.064)
   return [x,y,z+(k?.021:-.021)]
  }
  rim.tube(m.black,span(12,jambAt),.028,parent,6,13)
 }
 skin.tube(m.teal,span(19,t=>pointOnLeaf(t,.024,-.017)),.025,leaf,7,22)
 skin.tube(m.rubber,span(19,t=>pointOnLeaf(t,.042,-.035)),.017,leaf,6,22)
 skin.tube(m.seal,span(22,t=>card(t,.014,.017)),.033,leaf,7,24)
 skin.tube(m.pearl,span(22,t=>card(t,.019,-.015)),.024,leaf,6,24)
 skin.shell(m.fabric,19,7,(u,v)=>card(u,v,.055),leaf,sign)
 skin.shell(m.rubber,18,2,(u,v)=>card(u,1,.057*v),leaf,sign)
 rim.tube(m.gun,span(19,t=>card(t,1,.008)),.024,parent,7,21)
 rim.tube(m.brushed,span(20,t=>card(t,1,.051)),.022,parent,7,22)
 skin.tube(m.brushed,span(16,t=>card(lerp(.32,.94,t),.67,.064)),.009,leaf,6,19)
 for(const u of [.34,.54,.73,.928]){
  const [x,y,z]=card(u,.765,.068)
  skin.disc(m.silver,x,y,z,.009,.009,leaf,'x',9)
 }
 // Aluminium hand grip with a two-piece latch, two hinge barrels and a
 // contrasting lock tab. The avatar reaches the inner handle at the sill.
 for(const z of [-.576,-.329]){
  skin.box(m.black,s*.952,-.218,z,.087,.089,.056,.013)
  skin.disc(m.brushed,s*.914,-.203,z,.013,.028,leaf,'x',9)
 }
 skin.tube(m.brushed,[[s*.957,-.194,-.575],[s*.916,-.169,-.547],
  [s*.916,-.169,-.347],[s*.957,-.194,-.328]],.022,leaf,8,14)
 skin.tube(m.rubber,[[s*.916,-.169,-.521],[s*.916,-.169,-.369]],.024,leaf,9)
 skin.box(m.gun,s*.974,-.343,-.247,.039,.096,.137,.018)
 skin.box(m.spice,s*.951,-.335,-.246,.023,.033,.098,.008)
 rim.box(m.gun,s*.977,-.348,-.119,.043,.115,.058,.011)
 rim.disc(m.brushed,s*.955,-.344,-.145,.018,.062,parent,'x',11)
 for(const y of [-.352,-.552]){
  const x=s*.899,z=-1.799
  const p=point(s,-1.859,y<-.45?2.283:2.021,.009)
  rim.tube(m.brushed,[p,[x,y,z]],.022,parent,7)
  rim.disc(m.gun,x,y,z,.023,.096,parent,'y',12)
  skin.box(m.teal,s*.851,y,z+.065,.104,.052,.147,.009)
  skin.disc(m.silver,x,y,z,.026,.057,leaf,'y',12)
 }
}

function hardware(parent,m,s,label,leaf){
 const {tube,ellipsoid,box,disc,shell}=tools(parent)
 const frame=(fn,r=.037)=>{
  tube(m.seal,span(22,t=>fn(t,.006)),r,parent,7,30)
  tube(m.pearl,span(22,t=>fn(t,r*.79)),r*.514,parent,6,30)
 }
 frame((t,o)=>windowPoint(s,rail(t),t,o),.039)
 for(let z of [jamb])frame((t,o)=>windowPoint(s,z,lerp(.227,1,t),o),.045)
 frame((t,o)=>windowPoint(s,back(lerp(top,1,t)),lerp(top,1,t),o),.045)
 frame((t,o)=>windowPoint(s,lerp(rail(top),back(top),t),top,o),.042)
 for(const [a,b] of [[-2.353,rail(1)],[jamb,back(1)]])
  frame((t,o)=>windowPoint(s,lerp(a,b,t),1,o),.042)
 // Skylight seals, a sliding quarter vent, a separate track and a
 // latching handle. All lie on the curved glass rather than a plane.
 const hatch=(u,v,o=.006)=>{
  let t=lerp(.052,.274,u)
  return windowPoint(s,lerp(rail(t),jamb,lerp(.118,.861,v)),t,o)
 }
 for(let f of [0,1]){
  tube(m.seal,span(12,t=>hatch(f,t)),.017)
  tube(m.seal,span(10,t=>hatch(t,f)),.017)
 }
 const moving=tools(leaf)
 const vent=(u,v)=>windowPoint(s,lerp(-.898,-.298,u),lerp(.717,.948,v),.018)
 for(let k of [0,1]){
  moving.tube(m.trim,span(9,t=>vent(k,t)),.011)
  moving.tube(m.silver,span(12,t=>vent(t,k)),.009)
 }
 moving.tube(m.trim,[vent(.743,.86),vent(.929,.858)],.023)
 // Both door leaves have separate sills, hinges, handles and rain seals.
 for(let [a,b] of [[rail(1),jamb],[jamb,back(1)]]){
  const wall=a===jamb?parent:leaf
  const {tube,ellipsoid,box,disc}=tools(wall)
  const seam=(x,t)=>point(s,lerp(a,b,x),lerp(sill(lerp(a,b,x)),2.451,t),.008)
  for(let k of [0,1])tube(m.gun,span(8,t=>seam(k,t)),.009,wall,5)
  tube(m.gun,span(12,t=>seam(t,1)),.009,wall,5)
  if(wall===parent)for(let t of [.141,.871]){
   let [x,y,z]=seam(.03,t)
   box(m.brushed,x,y,z,.027,.077,.141,.009).rotation.z=-s*.48*t
  }
  let [x,y,z]=seam(a>-.25?.158:.862,.176)
  ellipsoid(m.seal,x,y,z,.019,.053,.138)
  tube(m.trim,[[x,y,z-.084],[x+s*.047,y+.014,z-.068],[x+s*.064,y+.014,z+.083],[x,y,z+.094]],.016,wall,6,9)
  disc(m.silver,x+s*.018,y-.016,z+.041,.011,.021,wall,'x',9)
 }
 for(let z of [-2.001,1.246,1.719,2.013,2.272,2.678]){
  tube(m.gun,span(15,t=>point(s,z,lerp(z<0?sill(z):.171,3.124,t),.006)),.0052,parent,4,22)
 }
 for(let j=0;j<12;j++){
  const z=lerp(-1.97,1.845,j/11)
  let [x,y]=point(s,z,sill(z)+.049,.011)
  ellipsoid(m.silver,x,y,z,.012,.013,.012,z>rail(1)&&z<jamb?leaf:parent,7)
 }
 // Integral lower quarter lights and the pilot's footwell glass.
 for(let a of [1.977,2.597])tube(m.teal,span(14,t=>point(s,lerp(-2.263,-1.866,t),a,.012)),.021)
 for(let z of [-2.263,-1.866])tube(m.teal,span(14,t=>point(s,z,lerp(1.977,2.597,t),.012)),.021)
 // The registration is projected onto the actual rear access door.
 shell(label,19,7,(u,v)=>{
  let z=lerp(.025,.818,s>0?1-u:u)
  return point(s,z,lerp(2.319,2.128,v),.015)
 })
 let pos=windowPoint(s,-2.158,1,.041)
 ellipsoid(m.gun,...pos,.041,.043,.039)
 const pad=(t,z)=>windowPoint(s,z,t,.036)
 tube(m.trim,[pos,pad(.873,-2.237),pad(.637,-2.244)],.011)
 tube(m.black,span(15,t=>pad(.613+.046*Math.sin(t*pi),lerp(-2.372,-2.002,t))),.011)
 // Mirror stem on each side, projecting from the lower windscreen frame.
 const shoulder=point(s,-1.854,1.925,.009)
 tube(m.gun,[shoulder,[s*1.012,-.376,-1.982],[s*1.094,-.294,-2.003]],.021)
 ellipsoid(m.teal,s*1.093,-.247,-2.013,.115,.129,.072)
 ellipsoid(m.mirror,s*1.093,-.25,-1.969,.099,.108,.038)
}
function belt(o,m,s,leaf){
 const {shell}=tools(o)
 const at=(z,j,t,a,b)=>{
  const w=sill(z)
  const stripe=w+.156+.238*ease(1.296,3.012,z)
  const edge=[w,stripe,stripe+.053,stripe+.094,stripe+.162,2.637-.131*ease(1.53,3.063,z),pi]
  return point(s,z,lerp(a??edge[j],b??edge[j+1],t))
 }
 for(let i=0;i<6;i++)for(let [z,Z] of [[-2.354,-2.263],[-2.263,-1.866],[-1.866,rail(1)],[rail(1),jamb],[jamb,3.101]]){
  const paint=[m.pearl,m.spice,m.pearl,m.aqua,m.teal,m.belly][i]
  const n=Math.max(3,Math.floor((Z-z)*11))
  if(z!==-2.263){
   if(z===rail(1)&&i===4){
    shell(paint,6,n,(u,v)=>at(lerp(z,Z,v),i,u,null,doorFloor),leaf,s>0)
    shell(paint,4,n,(u,v)=>at(lerp(z,Z,v),i,u,doorFloor),o,s>0)
   }else{
    const panel=z===rail(1)&&i<4?leaf:o
    shell(paint,[3,2,2,2,9,7][i],n,(u,v)=>at(lerp(z,Z,v),i,u),panel,s>0)
   }
  }else if(i===0){
   for(let [a,b,k,N] of [[0,1,m.pearl,6],[1,2,m.tint,11],[2,3,m.belly,7]]){
    shell(k,N,11,(u,v)=>{
     const x=lerp(z,Z,v),w=[sill(x),1.977,2.597,pi]
     return point(s,x,lerp(w[a],w[b],u))
    },o,s>0)
   }
  }
 }
}
export function pressureHull(parent,m){
 const leaves=[]
 const {tube,ellipsoid,shell,disc}=tools(parent)
 const tag=stencil('BH-03','#e5fff7',5.04)
 for(let s of [-1,1]){
  const leaf=group(parent)
  leaves.push(leaf)
  // One continuous windshield, both independent door panes, skylights
  // and a solid rear bulkhead. The pillars are the actual cut boundaries.
  shell(m.pearl,26,8,(u,v)=>windowPoint(s,lerp(-2.51,brow(u),v),u),parent,s>0)
  shell(m.pearl,19,11,(u,v)=>{
   const z=lerp(-2.51,-2.354,v)
   return point(s,z,lerp(sill(z),pi,u))
  },parent,s>0)
  for(let [a,b,paint] of [[.147,.207,m.spice],[.241,.313,m.aqua],[.313,1.298,m.teal]]){
   shell(paint,9,12,(u,v)=>{
    let z=lerp(-2.501,-2.354,v)
    return point(s,z,sill(z)+lerp(a,b,u),.003)
   },parent,s>0)
  }
  shell(m.clear,26,25,(u,v)=>windowPoint(s,lerp(brow(u),rail(u),v),u),parent,s>0)
  for(let [l,r] of [[0,.052],[.052,.274],[.274,top],[top,1]]){
   for(let [a,b] of [[0,.118],[.118,.861],[.861,1]]){
    const glass=l===top||l===.052&&a===.118
    shell(glass?l===top?m.clear:m.tint:m.pearl,l===top?17:6,a===.118?16:4,(u,v)=>{
     let t=lerp(l,r,u)
     return windowPoint(s,lerp(rail(t),jamb,lerp(a,b,v)),t)
    },l===top?leaf:parent,s>0)
   }
  }
  for(let [l,r] of [[0,top],[top,1]]){
   shell(l===0?m.pearl:m.tint,16,16,(u,v)=>{
    let t=lerp(l,r,u)
    return windowPoint(s,lerp(jamb,back(t),v),t)
   },parent,s>0)
  }
  shell(m.pearl,27,32,(u,v)=>windowPoint(s,lerp(back(u),3.101,v),u),parent,s>0)
  belt(parent,m,s,leaf)
  hardware(parent,m,s,tag,leaf)
  frontDoor(parent,leaf,m,s)
 }
 tube(m.seal,span(26,t=>windowPoint(1,lerp(brow(0),-1.011,t),0,.003)),.014)
 tube(m.silver,span(26,t=>windowPoint(1,lerp(brow(0),-1.011,t),0,.015)),.009)
 tube(m.trim,span(34,t=>windowPoint(t<.5?-1:1,brow(Math.abs(2*t-1)),Math.abs(2*t-1),.012)),.019)
 ellipsoid(m.teal,0,-.321,-2.497,.069,.061,.023)
 disc(m.spice,0,-.321,-2.52,.033,.01,parent,'z',20)
 ellipsoid(m.seal,0,-.678,-2.251,.239,.138,.191)
 for(let s of [-1,1]){
  disc(m.alloy,s*.094,-.676,-2.396,.091,.069,parent,'z',21)
  disc(m.white,s*.094,-.676,-2.431,.076,.023,parent,'z',21)
 }
 ellipsoid(m.teal,0,-.884,.201,.19,.076,.24)
 return leaves
}
const power=profile([
 [-1.107,.11,.874,.94],[-.946,.377,.883,1.08],[-.672,.514,.894,1.223],
 [-.354,.614,.898,1.344],[.052,.665,.889,1.419],[.461,.692,.84,1.431],
 [.838,.681,.83,1.411],[1.317,.599,.776,1.32],[1.656,.549,.731,1.213],
 [1.961,.447,.663,1.041],[2.375,.279,.596,.856],[2.729,.028,.578,.624]
])
function dome(s,z,t,o=0){
 let [w,b,h]=power(z),a=t*pi*.55
 return [s*(w+o)*Math.sin(a),b+(h-b+o)*Math.cos(a),z]
}
export function cowling(parent,m){
 const {shell,tube,ring,disc,box,ellipsoid}=tools(parent)
 for(let s of [-1,1]){
  const surf=(z,t,d)=>dome(s,z,t,d)
  const belt=(u,v)=>surf(lerp(-1.107,2.729,v),u)
  for(let [a,b,paint] of [[0,.514,m.teal],[.514,.559,m.aqua],[.559,.617,m.spice],[.617,1,m.pearl]]){
   shell(paint,9,47,(u,v)=>belt(lerp(a,b,u),v),parent,s>0)
  }
  for(let z of [-.322,.467,1.177,1.656,2.019]){
   tube(m.gun,span(13,t=>surf(z,t,.005)),.006,parent,5)
  }
  // Oblong side intakes. The polished lip carries ten individual vanes.
  const slot=(z,t,k=.012)=>surf(lerp(.453,1.463,z),lerp(.237,.586,t),k)
  shell(m.black,24,7,(u,v)=>slot(u,v),parent,s<0)
  for(let t of [0,1]){
   tube(m.brushed,span(17,u=>slot(u,t,.026)),.017)
   tube(m.brushed,span(7,v=>slot(t,v,.026)),.017)
  }
  for(let j=1;j<=10;j++){
   let f=j/11
   shell(m.gun,3,7,(u,v)=>slot(f+.048*u-.024,v,.026+.029*u))
   tube(m.silver,span(6,v=>slot(f+.023,v,.055)),.004)
  }
  for(let i=0;i<5;i++){
   let z=1.735+i*.072
   tube(m.trim,span(6,t=>surf(z+.027*t,.51+.216*t,.017)),.015)
  }
  // The turbine tailpipes extend from the shoulder of the engine house.
  const flue=(u,v,r=0)=>{
   let a=u*TAU,w=lerp(.177,.133,v)+r
   return [s*(.408+v*.108)+w*Math.cos(a),1.036+Math.sin(a)*w+v*.037,1.327+.819*v]
  }
  shell(m.alloy,27,10,(u,v)=>flue(u,v))
  shell(m.bronze,27,4,(u,v)=>flue(u,.683+.317*v,.004))
  shell(m.gun,27,8,(u,v)=>flue(u,v,-.015))
  disc(m.black,s*.49,1.064,1.949,.121,.011,parent,'z',24)
  for(let t of [.311,.433,.686,.976])
   tube(t===.686?m.bronze:m.silver,span(24,u=>flue(u,t,.006)),.014,parent,6,30)
  shell(m.teal,21,6,(u,v)=>[s*(.233+v*.315),.858+v*.073+.164*Math.sin(u*pi),1.323+.504*u])
  // Aft fairing with a shallow inspection panel and Dzus fasteners.
  const panel=(a,t,d=.016)=>point(s,lerp(1.261,1.97,a),lerp(.761,1.404,t),d)
  for(let t of [0,1]){
   tube(m.gun,span(9,u=>panel(u,t)),.006)
   tube(m.gun,span(8,u=>panel(t,u)),.006)
  }
  for(let j=0;j<3;j++)for(let k of [.085,.915])ellipsoid(m.brushed,...panel(.097+j*.403,k),.017,.014,.017,parent,8)
 }
 disc(m.teal,0,1.292,0,.423,.157,parent,'y',39)
 disc(m.gun,0,1.379,0,.356,.086,parent,'y',36)
 ring(m.alloy,0,1.432,0,.281,.029,parent,'y',36)
 // GNSS shark fin and the small static discharger beneath the tail.
 shell(m.pearl,12,4,(u,v)=>[.044*(1-v*.9)*Math.cos(u*TAU),.783+v*.29,2.266+v*.153+.136*(1-v*.717)*Math.sin(u*TAU)])
 tube(m.trim,[[0,-.17,1.893],[0,-.419,2.421],[0,-.453,2.538]],.017)
 box(m.gun,0,-.779,.774,.318,.106,.236,.026)
}
export function undercarriage(parent,m){
 const gear=group(parent),{tube,box,disc,ring,ellipsoid}=tools(gear)
 for(let s of [-1,1]){
  let x=1.028*s
  tube(m.teal,[[x,-1.013,-1.839],[x,-1.106,-1.783],[x,-1.177,-1.641],
   [x,-1.232,-1.403],[x,-1.232,-.716],[x,-1.232,.656],[x,-1.232,1.394],[x,-1.176,1.622]],.048,gear,11,45)
  for(let z of [-.746,.666]){
   let a=[s*.493,-.614,z-.081],b=[s*.947,-1.03,z],c=[s*1.028,-1.224,z]
   tube(m.teal,[a,[s*.711,-.765,z-.023],b,c],.067,gear,10,16)
   tube(m.alloy,[[s*.612,-.74,z+.248],[s*.856,-1.037,z+.137],c],.024)
   ellipsoid(m.belly,...a,.17,.137,.138)
   disc(m.gun,x,-1.226,z,.067,.164,gear,'z',17)
   for(let q of [-1,1])ring(m.brushed,x,-1.226,z+q*.079,.061,.009,gear,'z',16)
   box(m.rubber,x,-1.285,z,.094,.023,.274,.009)
   box(m.alloy,s*1.031,-1.067,z,.191,.047,.061,.011)
  }
  // Footboard is joined to both structural bows, not the transparent door.
  tube(m.alloy,[[s*.919,-.984,-.751],[s*1.066,-1.007,-.759],[s*1.084,-1.006,.666],[s*.923,-.952,.67]],.024)
  box(m.teal,s*1.012,-1.026,-.036,.19,.037,1.413,.011)
  for(let i=0;i<3;i++)box(m.rubber,s*(.971+.048*i),-1.003,-.036,.022,.013,1.314)
  for(let t of [-1.242,1.341]){
   box(m.alloy,x,-1.263,t,.099,.042,.286,.011)
   for(let k of [-.115,0,.115])disc(m.silver,x+s*.051,-1.254,t+k,.012,.014,gear,'x',9)
  }
  ellipsoid(m.spice,x,-1.015,-1.843,.054,.062,.047)
  ellipsoid(m.gun,x,-1.173,1.627,.053,.051,.056)
 }
 batch(gear)
 return f=>{gear.position.y=clamp(f.compression||0,0,1)*.046}
}
