import * as T from "three"
import {group,batch,tools,ease} from "./coach.js"
import {TAU,lerp,clamp} from "./util.js"

// The short inner spar swings out of the side pod. Outer airfoils extend
// only after they clear the counterweight. The twin nacelles vector down
// for the vertical phase of takeoff and landing.
export function flightPack(body,m,sticker){
 const {paint,carbon,trim,silver,seal,brushed,black,alloy,white}=m
 const red=m.lit(0xff1624,4),green=m.lit(0x28ffac,4),heat=m.lit(0x48ceff,2)
 const moving=[]
 function surface(g,side,width,root,tip,sweep,dihedral,mat,thickness=.097){
  const u=tools(g)
  function span(a,t){
   let chord=lerp(root,tip,a)
   let k=(1-Math.cos(t))*.5
   let y=dihedral*a+chord*thickness*(.584-.367*k)*Math.sin(t)
   return [side*width*a,y,sweep*a+(k-.5)*chord,a,k]
  }
  u.shell(mat,9,24,(a,b)=>span(a,b*TAU))
  for(let f of [0,1])u.shell(trim,12,1,(a,b)=>span(f,Math.PI*a*(b?1:-1)))
  u.tube(brushed,[[0,0,-.496*root],[side*width,dihedral,sweep-.496*tip]],.021,g,8)
 }
 for(let s of [-1,1]){
  const lamp=s<0?red:green
  const root=group(body,s*.812,1.396,-.242)
  const inner=tools(root)
  surface(root,s,2.38,1.776,1.491,.646,.197,carbon,.104)
  for(let f of [.07,.39,.79,.966]){
   const chord=1.776-.285*f
   inner.tube(alloy,[[s*2.38*f,.197*f,.646*f-.49*chord],[s*2.38*f,.197*f+.072,.646*f-.24*chord],[s*2.38*f,.197*f+.067,.646*f+.086*chord],[s*2.38*f,.197*f+.021,.646*f+.464*chord]],.009,root,5,12)
  }
  const wing=group(root,s*2.19,.18,.595)
  surface(wing,s,3.669,1.451,.589,1.589,.352,paint,.105)
  const w=tools(wing)
  for(let t of [.29,.739,.81,.942]){
   let z=1.589*t,y=.352*t,ch=1.451-.862*t
   w.tube(trim,[[s*3.669*t,y,z-ch*.496],[s*3.669*t,y+.052*ch,z-.206*ch],[s*3.669*t,y+.038*ch,z+.114*ch],[s*3.669*t,y+.011,z+ch*.492]],.012,wing,6,12)
  }
  w.shell(carbon,5,9,(a,b)=>{
    const f=.756+a*.122,ch=1.451-.862*f,t=b*Math.PI
    return [s*3.669*f,.352*f+.007+.056*ch*Math.sin(t)*(1-.487*b),1.589*f-.498*ch*Math.cos(t)]
  })
  const tip=group(wing,s*3.642,.352,1.586)
  surface(tip,s,.754,.613,.294,.311,.061,carbon,.09)
  const t=tools(tip)
  t.box(paint,s*.71,.064,.286,.149,.059,.329,.017).rotation.y=-s*.32
  t.ellipsoid(lamp,s*.755,.088,.334,.083,.061,.137)
  w.ellipsoid(white,s*3.647,.36,1.305,.061,.051,.041)
  const flap=group(wing,s*1.229,.118,1.141),fl=tools(flap)
  fl.shell(carbon,1,1,(a,b)=>[s*a*1.965,.185*a,.623*a+.182*b])
  fl.tube(brushed,[[0,0,.186],[s*1.965,.186,.809]],.017)
  // Boom-mounted tail stabilisers and paired outward-canted fins.
  const tail=group(body,s*.556,1.732,1.365),tailTools=tools(tail)
  tailTools.box(carbon,0,.032,1.311,.226,.221,2.891,.081).rotation.x=-.048
  tailTools.box(brushed,0,.227,2.627,.192,.191,1.139,.05)
  const fin=group(tail,0,.219,2.765)
  surface(fin,s,1.65,1.671,.629,.658,0,paint,.106)
  const f=tools(fin)
  f.box(carbon,s*1.557,.012,.621,.211,.069,.749,.018)
  f.ellipsoid(lamp,s*1.641,.029,.849,.06,.062,.123)
  const badge=sticker(fin,'word',s*.963,.063,.409,.867,.225)
  badge.rotation.set(-Math.PI/2,0,s>0?0:Math.PI)
  const stab=group(tail,0,.171,2.875)
  surface(stab,s,1.994,1.101,.511,.645,.19,paint)
  const engine=group(root,s*1.689,-.326,.827),e=tools(engine)
  // Revolved nacelle sections with a separate cold intake and hot core.
  const profile=[[-1.668,.406],[-1.631,.496],[-1.516,.542],[-1.206,.572],[-.438,.586],[.293,.549],[.826,.442],[.911,.413],[1.146,.372]]
  for(let j=0;j<profile.length-1;j++){
   const [Z,R]=profile[j],[z,r]=profile[j+1]
   const mat=[silver,alloy,seal,paint,carbon,trim,alloy,carbon][j]
   e.shell(mat,32,1,(a,b)=>[Math.cos(a*TAU)*lerp(R,r,b),Math.sin(a*TAU)*lerp(R,r,b),lerp(Z,z,b)])
  }
  e.ring(brushed,0,0,-1.647,.442,.043,engine,'z',34)
  e.disc(black,0,0,-1.487,.452,.092,engine,'z',32)
  e.disc(brushed,0,0,-1.585,.126,.184,engine,'z',24)
  const fan=group(engine,0,0,-1.588),fanTools=tools(fan)
  for(let j=0;j<15;j++){
   const a=j*TAU/15
   fanTools.shell(alloy,3,2,(u,v)=>{
    const t=a+u*.44+.268*v,h=.088+u*.328
    return [Math.sin(t)*h,Math.cos(t)*h,.083*v-.032]
   })
  }
  e.ring(trim,0,0,.948,.403,.051,engine,"z")
  e.ring(silver,0,0,1.154,.349,.036,engine,"z")
  e.disc(black,0,0,1.073,.346,.131,engine,"z",28)
  e.ring(heat,0,0,1.149,.276,.039,engine,"z")
  e.ring(heat,0,0,1.144,.184,.023,engine,"z")
  e.disc(trim,0,0,1.154,.126,.186,engine,"z",21)
  for(let j=0;j<16;j++){
    const a=TAU*j/16
    e.box(alloy,.389*Math.cos(a),.389*Math.sin(a),1.018,.034,.077,.219,.009).rotation.z=a
  }
  const vent=group(engine,0,0,1.171),jets=tools(vent)
  for(let j=0;j<2;j++){
    const mat=new T.MeshBasicMaterial({color:j?0x3371ff:0x91f6ff,side:T.DoubleSide,transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending})
    jets.shell(mat,19,7,(a,b)=>{
      let radius=(j?.343:.222)*(1-b**1.4)*(.99+.085*Math.cos(21*b))
      return [radius*Math.sin(a*TAU),radius*Math.cos(a*TAU),(j?1.67:.89)*b]
    })
  }
  for(const g of [root,wing,flap,fin,stab,tail,tip,engine,fan])batch(g)
  moving.push((p,t,h)=>{
    const state=p.flight,extend=ease(.24,.965,h),bodyOpen=ease(.055,.614,h)
    const thrust=state?.thrust||0,burn=p.boost||0
    const vertical=1-ease(.48,.97,h)
    root.visible=h>.053;tail.visible=h>.213
    root.position.y=lerp(1.42,1.644,bodyOpen)
    root.rotation.y=-s*(1-bodyOpen)*1.333
    root.scale.set(.011+bodyOpen*.989,.015+bodyOpen*.985,.077+bodyOpen*.923)
    wing.scale.x=.01+.99*extend
    wing.rotation.y=-s*(1-extend)*.641
    tip.rotation.z=s*lerp(1.61,1.073,extend)
    flap.rotation.x=clamp((state?.roll||0)*s*.36+.184*(state?.brake||0),-.39,.39)
    tail.rotation.y=s*lerp(.017,.145,extend)
    tail.scale.setScalar(.016+.984*ease(.21,.849,h))
    fin.rotation.z=s*(.038+1.201*ease(.313,.93,h))
    stab.rotation.x=-(state?.elevator||0)*.229
    engine.rotation.x=vertical*1.427+.025
    engine.position.y=lerp(-.016,-.382,extend)
    engine.scale.setScalar(.036+.964*ease(.191,.618,h))
    fan.rotation.z=s*t*(11+thrust*101)
    const power=.24+.37*thrust+burn*1.114+vertical*.43
    vent.scale.z=power*(.945+.12*Math.sin(52*t+2.7*s))
    vent.children.forEach((v,i)=>{v.material.opacity=(i?.192:.468)*Math.min(1.5,power)})
  })
 }
 return (p,time,factor)=>{
  heat.color.set(0x3fcaff).multiplyScalar(1.46+(p.boost||0)*3.58)
  for(let move of moving)move(p,time,factor)
 }
}
