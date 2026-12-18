import {Matrix4,Vector3,CatmullRomCurve3} from 'three'
import {clamp} from './util.js'
import {tools,group,batch} from './coach.js'

// A pressure shell may be indexed with several vertex-colour palettes
// (helicopter) or unindexed (jet). Batch the moving metal and glazing with
// the stationary parts, then keep the actual vertex ranges of each leaf.
// No extra draws in normal flight. Rest data is allocated on first use.
function movingPanels(parent,panels,batch,shadows=true){
 const sizes=new Map()
 const spans=panels.map(()=>[])
 for(let i=0;i<panels.length;i++){
  const panel=panels[i]
  batch(panel,shadows)
  for(const item of [...panel.children]){
   const key=item.material
   let list=sizes.get(key)
   if(!list)sizes.set(key,list=[])
   list.push({i,count:item.geometry.attributes.position.count*3})
   parent.add(item)
  }
  panel.removeFromParent()
 }
 batch(parent,shadows)
 for(const mesh of parent.children){
  if(!mesh.isMesh||mesh.userData.unique)continue
  const list=sizes.get(mesh.material)
  if(!list)continue
  const g=mesh.geometry
  let end=g.attributes.position.array.length
  for(let i=list.length-1;i>=0;i--){
   const entry=list[i],start=end-entry.count
   spans[entry.i].push({g,start,end})
   end=start
  }
 }
 const tmp=new Vector3()
 return (i,matrix)=>{
  const e=matrix?.elements
  for(const r of spans[i]){
   const {g,start,end}=r
   const {position,normal}=g.attributes
   const p=position.array,n=normal.array
   if(!r.pos){
    r.pos=p.slice(start,end)
    r.nor=n.slice(start,end)
    if(!g.boundingSphere)g.computeBoundingSphere()
   }
   if(!e){
    p.set(r.pos,start);n.set(r.nor,start)
   }else{
    const a=r.pos,b=r.nor
    for(let k=start,j=0;k<end;k+=3,j+=3){
     const x=a[j],y=a[j+1],z=a[j+2]
     p[k]=x*e[0]+y*e[4]+z*e[8]+e[12]
     p[k+1]=x*e[1]+y*e[5]+z*e[9]+e[13]
     p[k+2]=x*e[2]+y*e[6]+z*e[10]+e[14]
     const u=b[j],v=b[j+1],w=b[j+2]
     n[k]=u*e[0]+v*e[4]+w*e[8]
     n[k+1]=u*e[1]+v*e[5]+w*e[9]
     n[k+2]=u*e[2]+v*e[6]+w*e[10]
     g.boundingSphere.expandByPoint(tmp.fromArray(p,k))
    }
   }
   g.boundingBox=null
   for(const a of [position,normal]){
    if(!a.updateRanges.some(r=>r.start<=start&&r.start+r.count>=end))
     a.addUpdateRange(start,end-start)
    a.needsUpdate=true
   }
  }
 }
}

export function helicopterDoors(parent,leaves,batch){
 const transform=movingPanels(parent,leaves,batch),mat=new Matrix4()
 let side=1,open=0,travel=1.2
 return p=>{
  const sign=p.side===-1?-1:1,amount=clamp(p.door||0,0,1)
  // Release the normal stop for an airborne exit. The pilot can then
  // spread both arms without reaching the aft edge of the glass.
  const extent=p.vacant&&p.flight?.onGround===false?1.514:1.2
  if(open===amount&&(!amount||side===sign&&travel===extent))return
  if(open&&(!amount||side!==sign))transform(side<0?0:1,null)
  open=amount;side=sign;travel=extent
  if(!amount)return
  const x=sign*.899,z=-1.799,a=travel*sign*amount
  const c=Math.cos(a),s=Math.sin(a)
  mat.makeRotationY(a)
  mat.setPosition(x*(1-c)-z*s+sign*.024*amount,0,z*(1-c)+x*s)
  transform(sign<0?0:1,mat)
 }
}

// A pair of lift-and-tilt hinges let the centre section of the BA-08
// canopy clear the equipment fairing behind the ejection seat.
export function jetAccess(parent,m,glass,bones,pane,frame){
 const rotateGlass=movingPanels(glass,[pane],batch,false)
 const rotateFrame=movingPanels(bones,[frame],batch)
 const piston=group(parent),step=group(parent)
 const r=tools(piston),b=tools(step)
 const x=.737,y=.382,z=-.876
 for(const sign of [-1,1]){
  const X=sign*x
  r.disc(m.silver,X,.5,0,.022,1,piston,'y',14)
  r.disc(m.gun,X,.19,0,.031,.38,piston,'y',14)
 }
 batch(piston)
 piston.visible=false
 piston.name='BA-08 · siłowniki owiewki'
 // The boarding step slides into a recess ahead of the wing root.
 // Retract by translation to keep the size and spacing of the grip ribs.
 for(const k of [-1,1]){
  const Z=k*.139
  b.tube(m.brushed,[[-.183,.031,Z],[0,0,Z],[.191,-.097,Z],[.514,-.146,Z]],.026)
  b.tube(m.gun,[[-.183,-.04,Z],[0,-.071,Z],[.191,-.168,Z],[.514,-.217,Z]],.022)
  b.disc(m.trim,.514,-.175,Z,.048,.045,step,'z',11)
  b.disc(m.silver,.514,-.175,Z+k*.024,.022,.021,step,'z',11)
 }
 b.box(m.brushed,.603,-.165,0,.267,.043,.329,.011)
 b.box(m.trim,.613,-.142,0,.209,.013,.299,.004)
 for(let j=-4;j<=4;j++)b.box(m.rubber,.613,-.133,.031*j,.194,.009,.012,.003)
 b.box(m.coral,.734,-.157,0,.009,.022,.299)
 batch(step)
 step.visible=false
 step.name='BA-08 · stopień'
 const mat=new Matrix4()
 let open=0,side=1,grounded=false
 return p=>{
  const amount=clamp(p.door||0,0,1)
  const ground=!!p.flight?.onGround,sign=p.side===-1?-1:1
  if(amount===open&&(!amount||side===sign&&grounded===ground))return
  open=amount;side=sign;grounded=ground
  const lift=.51*amount,travel=.106*amount,a=amount*1.286
  const c=Math.cos(a),s=Math.sin(a)
  mat.makeRotationX(a)
  mat.setPosition(0,y*(1-c)+z*s+lift,z*(1-c)-y*s+travel)
  rotateGlass(0,amount?mat:null);rotateFrame(0,amount?mat:null)
  piston.visible=amount>.002
  piston.position.set(0,y,z)
  piston.rotation.x=Math.atan2(travel,lift)
  piston.scale.y=Math.hypot(travel,lift)
  step.visible=ground&&amount>.03
  step.position.set((.889*amount-.272)*sign,-.397,-1.99)
  step.scale.x=sign
 }
}

// When the pilot leaves, the shoulder belts and lap clips stay in the seat.
// Ribbon geometry follows the cushion into the corner at the backrest.
export function looseBelts(parent,m,x,y,z,color,join=batch){
 const web=group(parent,x,y,z)
 const {shell,box,tube,disc}=tools(web)
 for(const s of [-1,1]){
  const path=new CatmullRomCurve3([
   new Vector3(s*.159,.604,.312), new Vector3(s*.168,.593,.207),
   new Vector3(s*.195,.311,.144), new Vector3(s*.212,.088,.127),
   new Vector3(s*.208,.037,.089), new Vector3(s*.164,.022,-.091)])
  const edge=(t,u)=>{
   const p=path.getPoint(t)
   return [p.x+u*.026,p.y+.004*(1-u*u),p.z]
  }
  shell(color,3,14,(u,v)=>edge(v,2*u-1))
  for(const u of [-1,1])tube(m.black,Array.from({length:10},(_,i)=>edge(i/9,u)),.004,web,4,14)
  box(m.brushed,s*.167,.025,-.103,.073,.017,.041,.004).rotation.y=s*.136
  box(m.trim,s*.161,.036,-.104,.043,.012,.022,.003)
  box(m.black,s*.293,.05,-.012,.037,.103,.057,.006).rotation.z=s*.103
  box(color,s*.284,.105,-.012,.033,.01,.042,.003)
  disc(m.silver,s*.314,.057,-.014,.009,.009,web,'x',9)
 }
 join(web,false)
 web.visible=false
 return web
}
