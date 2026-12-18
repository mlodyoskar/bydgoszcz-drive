import {Group,Vector3} from 'three'
import {tools,batch,span,blend,ease} from './coach.js'
import {clamp,lerp} from './util.js'

// Measured in each coachbuilder's local coordinate frame (-Z front).
// [front edge, rear edge] respectively at window, belt and sill height.
// The Trail uses exposed barrels. The GT and RS hide the hinges in the wing.
const shapes=[
 {rail:[-.872,.475],belt:[-.891,.652],low:[-.854,.733],floor:.249,ends:[-.982,.965],pivot:[.893,-.895],travel:1.237},
 {rail:[-.846,.226],belt:[-.847,.239],low:[-.847,.239],floor:.248,ends:[-.899,.891],pivot:[.978,-.832],travel:1.285},
 {rail:[-.875,.339],belt:[-.875,.589],low:[-.854,.232],floor:.224,ends:[-.98,.963],pivot:[.902,-.882],travel:1.264}
]
const shift=([x,y,z],dx,dy=0,dz=0)=>[x+dx,y+dy,z+dz]
const row=(values,u)=>values[Math.round(u*(values.length-1))]

// Loft the original wheel arches and shoulders up to the shut line. Only
// the central patch belongs to the leaf. The aperture behind it is open.
function cutSide(parent,m,id,sign,profile){
 const {stations,low,waist,flank,shoulder,front,back}=profile
 const shape=shapes[id],{rail,belt,floor,ends}=shape
 const leaf={body:new Group(),glazing:new Group(),sign,ranges:[],rail}
 const {shell,tube,box,disc}=tools(parent)
 const {body}=leaf
 const skin=tools(body)
 const contour=(i,u)=>lerp(belt[i],shape.low[i],u)+
    (i===0?1:-1)*.041*ease(.923,1,u)
 const upper=(i,u)=>lerp(rail[i],belt[i],u)
 const ledge=(r,u)=>shoulder(lerp(upper(0,u),upper(1,u),r),u)
 function panel(r,u){
  const z=lerp(contour(0,u),contour(1,u),r)
  return u===0?shoulder(z,1):flank(z,lerp(waist(z),floor,u))
 }
 // Outside the central opening retain all original arch knots.
 for(let i=0;i<2;i++){
  const limit=ends[i]
  const arc=[...new Set(stations.filter(z=>i?z>limit:z<limit))]
  if(i)arc.unshift(limit)
  else arc.push(limit)
  shell(m.paint,13,arc.length-1,(u,v)=>{
   const z=row(arc,v)
   return flank(z,lerp(waist(z),low(z),u**1.49))
  },parent,sign===1)
  shell(m.paint,13,5,(t,v)=>{
   const u=t**1.49
   const z=lerp(i?contour(i,u):limit,i?limit:contour(i,u),v)
   return flank(z,lerp(waist(z),floor,u))
  },parent,sign===1)
  shell(m.paint,id===1?2:17,i?29:27,(u,v)=>
   shoulder(lerp(i?upper(i,u):front,i?back:upper(i,u),v),u),parent,sign===1)
 }
 shell(m.paint,4,26,(u,v)=>{
  const z=lerp(ends[0],ends[1],v)
  return flank(z,lerp(floor,low(z),u))
 },parent,sign===1)
 skin.shell(m.paint,13,26,(u,v)=>panel(v,u**1.49),body,sign===1)
 skin.shell(m.paint,id===1?2:17,32,(u,v)=>ledge(v,u),body,sign===1)

 // Return flanges join the painted skin to the back of the door card.
 // Recessed body-side jambs and continuous seals stay behind when it swings.
 const perimeter=(r,t)=>t<=.75?panel(r,1-t/.75):ledge(r,4*(1-t))
 const innerWidth=id===1?.79:id===2?.754:.757
 const inboard=(r,t)=>{
  const p=perimeter(r,t)
  const relief=.016*Math.sin(t*Math.PI)-.016*ease(.72,1,t)
  const x=Math.min(innerWidth-relief,Math.abs(p[0])-.031)
  const z=p[2]+lerp(.057,-.064,r)
  return [x*sign,lerp(floor+.024,ledge(r,0)[1]-.041,t),z]
 }
 leaf.card=inboard
 const rim=(r,t,d)=>{
  const a=perimeter(r,t),b=inboard(r,t)
  return blend(a,b,d)
 }
 for(let i=0;i<2;i++){
  const dir=i?1:-1
  const edge=t=>perimeter(i,t)
  skin.shell(m.paint,2,20,(u,v)=>rim(i,v,u))
  skin.tube(m.seal,span(20,t=>shift(edge(t),sign*.0022,.001)),.0048,body,5,27)
  skin.tube(m.seal,span(16,t=>shift(rim(i,t,.78),0,0,.005*dir)),.009,body,4,19)
  const jamb=(t,u)=>{
   const a=edge(t)
   return [lerp(a[0],sign*.696,u),a[1]-.017*u,a[2]+dir*(.077*u+.004)]
  }
  shell(m.paint,2,20,(u,v)=>jamb(v,u))
  tube(m.rubber,span(16,t=>shift(jamb(t,.693),0,0,-dir*.007)),.0135,parent,4,18)
  if(i){
   const latch=jamb(.43,.64)
   box(m.trim,...latch,.068,.084,.013)
   const [x,y,z]=latch
   tube(m.brushed,[[x-sign*.021,y,z],[x-sign*.021,y,z-.03],[x+sign*.018,y,z-.03],[x+sign*.018,y,z]],.006)
   const catchAt=rim(1,.43,.478)
   skin.box(m.trim,...catchAt,.054,.084,.023,.005)
   skin.box(m.silver,...shift(catchAt,0,.002,.013),.04,.061,.006)
   skin.box(m.seal,...shift(catchAt,0,.004,.017),.029,.025,.004)
  }else{
   for(let h of [.236,.652]){
    const [x,y,z]=jamb(h,.39)
    box(m.trim,x,y,z,.082,.067,.053)
    disc(m.brushed,x,y,z+.031,.014,.078,parent,'y',10)
   }
  }
 }
 skin.shell(m.paint,2,15,(u,v)=>rim(v,0,u))
 skin.shell(m.trim,2,15,(u,v)=>rim(v,1,u))
 skin.tube(m.seal,span(16,t=>shift(perimeter(t,0),sign*.0026)),.0047,body,5,17)
 const threshold=(t,d)=>{
  const p=perimeter(t,0)
  return [lerp(p[0],sign*.668,d),p[1]-.012+d*.041,p[2]]
 }
 shell(m.paint,2,15,(u,v)=>threshold(v,u))
 tube(m.rubber,span(16,t=>shift(threshold(t,.56),0,.005)),.012,parent,5,18)
 box(m.silver,sign*.752,floor+.026,-.163,.046,.006,.617)
 box(m.trim,sign*.752,floor+.03,-.163,.032,.006,.488)
 for(let i=-1;i<2;i++){
  box(m.brushed,sign*.752,floor+.034,-.163+i*.018,.022,.002,.011).rotation.y=-.28
 }
 return leaf
}

function trimCard(leaf,cabin,m,id,parent){
 // Fixed panels deform with the adjacent body shell instead of protruding
 // through it after a side impact.
 const fixed=tools(parent),side=leaf.sign
 const corner=id===1?.301:id===2?.636:.764
 fixed.box(cabin.suede,side*.762,.574,(corner+1.136)/2,.124,.508,1.136-corner,.032)
 fixed.box(cabin.leather,side*.761,.815,(corner+1.084)/2,.118,.053,1.084-corner,.017)
 fixed.box(cabin.suede,side*.744,.567,-.995,.138,.519,.211,.024)
 fixed.box(cabin.suede,side*.787,.658,-.74,.043,.263,.408,.013)
 fixed.box(cabin.suede,side*.694,.35,-.73,.095,.191,.211)

 const {sign:s,body,card}=leaf
 const {leather,suede,thread}=cabin
 const {box,tube,shell,disc,ring}=tools(body)
 // Keep texture coordinates continuous across the contour and pull recess.
 const at=(u,v,inset=0)=>shift(card(u,v),-s*inset)
 shell(suede,12,10,(u,v)=>at(u,v))
 shell(leather,13,3,(u,v)=>at(u,.78+v*.214,.007))
 const seam=span(14,t=>at(.033+.938*t,.772-.018*Math.sin(Math.PI*t),.013))
 tube(thread,seam,.0027,body,4,16)
 tube(m.silver,span(12,t=>at(.057+.81*t,.715+.03*t,.012)),.0071,body,5,14)
 const [x,y,z]=at(.497,.49,.038),len=id===1?.527:.704
 box(leather,x,y,z,.123,.078,len,.028)
 box(m.carbon,x,y+.019,z-.091,.092,.032,.284,.013)
 for(const i of [-1,1]){
  const pz=z-.127+i*.034
  box(m.trim,x-s*.007,y+.043,pz,.042,.016,.044)
  box(m.silver,x-s*.007,y+.053,pz-.012,.028,.002,.006)
 }
 const release=at(.285,.68,.018)
 box(m.trim,...release,.052,.079,.215,.024)
 box(m.silver,...shift(release,-s*.024,.004),.025,.032,.161,.011).rotation.x=.101
 const pocket=at(.606,.181,.019)
 box(m.rubber,...pocket,.062,.107,.52,.025)
 box(m.seal,...shift(pocket,0,.047),.041,.033,.414)
 const grip=[at(.574,.525,.048),at(.587,.62,.094),at(.724,.662,.047),at(.786,.702,.014)]
 tube(leather,grip,.023,body,7,9)
 tube(thread,grip.map(a=>shift(a,-s*.022,.003)),.0023,body,4,9)
 const voice=at(.168,.237,.021)
 disc(m.seal,...voice,.102,.018,body,'x',22)
 ring(m.alloy,...shift(voice,-s*.013),.093,.0048,body,'x',23,4)
 for(let j=-4;j<=4;j++){
  const length=Math.sqrt(.084**2-(.017*j)**2)*2
  box(m.trim,...shift(voice,-s*.011,.017*j),.006,.005,length)
 }
 const lamp=at(.872,.128,.021)
 box(m.seal,...lamp,.031,.047,.09)
 box(m.lamp,...shift(lamp,-s*.017),.009,.033,.073)
 // Mount the mirror on the painted shoulder.
 box(m.trim,s*.809,.87,-.762,.083,.115,.118,.026).rotation.z=s*.197
}

function hingeReference(shape,leaf){
 // The hinge travels with a damaged front wing. Select one material point
 // in the actual skin and retain its undamaged coordinates.
 const [x,z]=shape.pivot
 let best=Infinity,anchor
 for(const {g,start,end} of leaf.ranges){
  const pos=g.attributes.position.array
  for(let i=start;i<end;i+=3){
   const d=(pos[i]-leaf.sign*x)**2+(pos[i+1]-.57)**2+(pos[i+2]-z)**2
   if(d<best){best=d;anchor={pos,i,x:pos[i],z:pos[i+2]}}
  }
 }
 return anchor
}

// Add leaves last, then record the contiguous spans actually produced by
// coach.batch(). Door motion changes only those vertex/normal ranges. This
// keeps the shared material draws when closed or open, including wet paint,
// glass visibility in driver view and the original draw order of dashboards.
function bindPanels(parent,key,leaves,shadow){
 const sizes=new Map()
 for(const leaf of leaves){
  const parts=[...leaf[key].children]
  for(const item of parts){
   const mat=item.material,g=item.geometry
   let counts=sizes.get(mat)
   if(!counts)sizes.set(mat,counts=[0,0])
   counts[leaf.sign<0?0:1]+=g.index?.count??g.attributes.position.count
   parent.add(item)
  }
 }
 batch(parent,shadow)
 for(const mesh of parent.children){
  if(!mesh.isMesh||mesh.userData.unique)continue
  const n=sizes.get(mesh.material)
  if(!n)continue
  const g=mesh.geometry
  let i=g.attributes.position.count-n[0]-n[1]
  for(let k=0;k<2;k++){
   if(n[k])leaves[k].ranges.push({g,start:3*i,end:3*(i+n[k])})
   i+=n[k]
  }
 }
}

function actuator(shape,leaves){
 let side=-1,open=0,px=0,pz=0
 const [x,z]=shape.pivot,safe=new Vector3()
 for(const leaf of leaves)leaf.anchor=hingeReference(shape,leaf)
 function rotate(leaf,t){
  const sign=leaf.sign
  if(!open){
   const a=leaf.anchor
   px=sign*x+a.pos[a.i]-a.x
   pz=z+a.pos[a.i+2]-a.z
  }
  const c=Math.cos(t*shape.travel),s=Math.sin(t*shape.travel)*sign
  for(const range of leaf.ranges){
   const {g,start,end}=range
   const {position,normal}=g.attributes
   const p=position.array,n=normal.array
   if(!open){
    // Snapshot the *current* skin, which may have dents. Closing restores
    // it bit-for-bit, without accumulating inverse rotation roundoff.
    range.xyz??=new Float32Array(end-start)
    range.dir??=new Float32Array(end-start)
    range.xyz.set(p.subarray(start,end));range.dir.set(n.subarray(start,end))
    if(!g.boundingSphere)g.computeBoundingSphere()
    g.boundingSphere.expandByPoint(safe.set(sign*2.612,1.228,-.72))
    g.boundingSphere.expandByPoint(safe.set(sign*2.527,.226,.312))
   }
   const a=range.xyz,b=range.dir
   if(!t){
    p.set(a,start);n.set(b,start)
   }else{
    for(let i=start,j=0;i<end;i+=3,j+=3){
     const u=a[j]-px,v=a[j+2]-pz
     p[i]=px+c*u+s*v;p[i+2]=pz-s*u+c*v
     n[i]=c*b[j]+s*b[j+2];n[i+2]=-s*b[j]+c*b[j+2]
    }
   }
   g.boundingBox=null
   for(const attr of [position,normal]){
    // A hidden or culled vehicle can change pose many times between draws.
    // Avoid queuing duplicate uploads or shrinking a pending repair upload.
    if(!attr.updateRanges.some(r=>r.start<=start&&r.start+r.count>=end))
     attr.addUpdateRange(start,end-start)
    attr.needsUpdate=true
   }
  }
 }
 function set(amount=0,direction=-1){
  const sign=direction===1?1:-1,t=clamp(amount||0,0,1)
  if(t===open&&(!t||side===sign))return
  if(open&&side!==sign){
   rotate(leaves[side<0?0:1],0)
   open=0
  }
  side=sign
  if(t||open)rotate(leaves[side<0?0:1],t)
  open=t
 }
 function atRest(fn,...args){
  if(!open)return fn(...args)
  const amount=open,which=side
  set(0,side)
  try{return fn(...args)}
  finally{set(amount,which)}
 }
 return {set,atRest,get open(){return open},get side(){return side}}
}

export function hinges(parent,m,spec){
 const leaves=[],id=spec.id
 return {
  cut(s,profile){
   const leaf=cutSide(parent,m,id,s,profile)
   leaves[s===1?1:0]=leaf
   return leaf
  },
  finish(glazing,cabin){
   for(const leaf of leaves)trimCard(leaf,cabin,m,id,parent)
   bindPanels(parent,'body',leaves,true)
   bindPanels(glazing,'glazing',leaves,false)
   return actuator(shapes[id],leaves.map(({ranges,sign})=>({ranges,sign})))
  }
 }
}
