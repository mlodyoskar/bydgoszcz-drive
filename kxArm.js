import * as T from "three"
import {group,batch,tools,ease} from "./coach.js"
import {vec,clamp,damp,lerp} from "./util.js"

// Workshop side drawings use (reach, height) pairs; thickness lies across X.
export function plate(parent,mat,x,outline,thickness,bevel=.012){
 const shape=new T.Shape()
 for(const [i,[z,y]] of outline.entries())i?shape.lineTo(z,y):shape.moveTo(z,y)
 shape.closePath()
 const geometry=new T.ExtrudeGeometry(shape,{depth:thickness,steps:1,
   bevelEnabled:bevel>0,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel})
 geometry.translate(0,0,-thickness*.5);geometry.rotateY(Math.PI*.5)
 return tools(parent).mesh(mat,geometry,x,0,0)
}
export function armAssembly(body,m,sticker){
 const {paint,carbon,seal,brushed,black,trim,alloy,silver,rubber}=m
 const {box,disc}=tools(body)
 const iron=m.sky(0x48453f,.47,.649)
 const edge=m.sky(0x918579,.622,.421)
 const x=.184
 const base=group(body,x,1.361,-.667)
 const elbow=group(base,0,2.251,-1.575)
 const bucket=group(elbow,0,-2.36,-.535)
 const b=tools(base),s=tools(elbow),k=tools(bucket)
 // Slew pedestal, fabricated hollow boom and the offset dipper.
 for(const side of [-1,1]){
  const X=x+side*.222
  plate(body,paint,X,[[.252,1.419],[.444,1.548],[.711,1.57],[1.16,1.066],[.215,1.066]],.057)
  disc(trim,X,1.361,-.667,.144,.082,body,'x',22)
  disc(brushed,X+side*.057,1.361,-.667,.087,.043,body,'x',18)
 }
 box(black,x,1.194,-.674,.446,.238,.934,.027)
 const boom=[[-.125,-.036],[-.148,.132],[.146,1.431],[.234,1.62],[.402,1.789],[1.461,2.396],[1.622,2.402],[1.748,2.292],[1.727,2.18],[1.619,2.105],[.739,1.393],[.591,1.228],[.505,1.007],[.137,-.06]]
 plate(base,paint,0,boom,.303,.024)
 const stick=[[-.139,.497],[-.044,.562],[.105,.534],[.192,.264],[.244,-.129],[.463,-.843],[.686,-2.27],[.617,-2.442],[.466,-2.458],[.388,-2.369],[.175,-1.221],[-.202,.013]]
 plate(elbow,paint,0,stick,.228,.017)
 for(let sign of [-1,1]){
  const i=sign
  const p=.182*i
  plate(base,paint,.165*i,[[.282,.712],[.45,1.18],[.547,1.432],[.424,1.552],[.3,1.48],[.196,1.284]],.021,.003)
  b.tube(paint,[[p,.609,-.144],[p,1.354,-.258],[p,1.578,-.36],[p,1.907,-.831],[p,2.243,-1.424]],.014,base,6,14)
  sticker(base,'word',p,1.866,-.944,.828,.165,sign*Math.PI/2,.614*sign)
  sticker(elbow,'hazard',i*.141,-.654,-.188,.214,.178,sign*Math.PI/2)
  for(const [g,y,z,r] of [[b,2.251,-1.575,.163],[b,1.335,-.387,.128],[s,.414,-.024,.108],[s,.09,0,.117],[s,-2.36,-.535,.122],[s,-1.879,-.502,.1]]){
   const u=g===b?.18:.144
   g.disc(iron,i*u,y,z,r,.042,g.parent,'x',18)
   g.disc(alloy,i*(u+.026),y,z,r*.62,.034,g.parent,'x',16)
   g.disc(trim,i*(u+.049),y,z,r*.231,.014,g.parent,'x',6)
  }
  for(const j of [0,1]){
   const X=i*(.075+.05*j),off=j*.058
   b.tube(rubber,[[X,.132,.209],[X,.64,.088+off],[X,1.427,-.08+off],[X,1.714,-.21+off],[X,1.954,-.535],[X,2.205,-.976],[X,2.476,-1.355],[X,2.47,-1.61]],.018,base,6,22)
  }
  s.tube(trim,[[i*.084,.379,.148],[i*.082,.025,.253],[i*.081,-.344,.095],[i*.083,-.928,-.048],[i*.081,-1.4,-.203]],.018,elbow,7,18)
  b.box(trim,i*.181,1.636,-.334,.032,.144,.173,.006).rotation.x=.51
  b.box(m.white,i*.185,1.664,-.42,.042,.076,.065,.008).rotation.x=.51
 }
 for(let [y,z] of [[.833,.047],[1.336,-.067],[1.848,-.421],[2.198,-.914]])b.box(iron,0,y,z,.369,.055,.083,.01)
 // A curved open steel shovel. The cheeks, wear ribs, cutting edge and five
 // replaceable teeth are separate solids. The pin is its true rotation centre.
 const outline=[[-.438,.133],[.084,.146],[.248,.053],[.407,-.196],[.428,-.48],[.34,-.688],[.141,-.824],[-.233,-.888],[-.614,-.875],[-.776,-.827],[-.683,-.72],[-.491,-.457],[-.38,-.112]]
 for(let side of [-1,1]){
  plate(bucket,iron,side*.477,outline,.039)
  plate(bucket,trim,side*.503,[[.336,-.41],[.18,-.171],[-.351,-.577],[-.617,-.777],[-.082,-.753],[.251,-.651]],.012,.003)
  plate(bucket,iron,side*.155,[[-.495,.151],[-.297,.333],[.062,.137],[.27,-.192],[-.41,-.119]],.054)
  k.disc(brushed,side*.21,0,0,.084,.027,bucket,'x',18)
 }
 const curve=[[.003,.064],[.203,.012],[.356,-.256],[.374,-.477],[.274,-.669],[.105,-.777],[-.258,-.833],[-.735,-.808]]
 const arc=new T.CatmullRomCurve3(curve.map(([f,h])=>vec(0,h,-f)))
 k.shell(iron,1,29,(u,v)=>{const a=arc.getPoint(v);return [(u-.5)*.98,a.y,a.z]})
 for(let i=-2;i<=2;i++){
  const X=i*.203
  k.tube(edge,curve.slice(2).map(([z,y])=>[X,y-.042,-z+.002]),.023,bucket,5,14)
  plate(bucket,edge,X,[[-.52,-.818],[-.696,-.744],[-1.001,-.863],[-1.046,-.916],[-.619,-.891]],.106,.011)
  k.disc(trim,X,-.776,.674,.027,.039,bucket,'y',8)
 }
 k.box(brushed,0,-.837,.711,1.021,.073,.194,.014)
 batch(base);batch(elbow);batch(bucket)
 // Anchor pairs live on different rotating links. Ram rods telescope instead
 // of scaling both end caps. Reuse an inverse matrix for all hydraulic links.
 const rig=group(body),inverse=new T.Matrix4(),axis=vec(0,1,0),A=vec(),B=vec(),dir=vec()
 const rods=[]
 function ram(parent,from,child,to,r,length,casing=paint){
  const housing=group(rig),t=tools(housing)
  t.disc(casing,0,length*.5,0,r,length,housing,'y',12)
  for(let f of [.054,.894,.978])t.disc(f>.9?seal:iron,0,length*f,0,r*1.11,.037,housing,'y',12)
  t.disc(iron,0,0,0,r*1.2,r*2.83,housing,'x',12)
  t.disc(alloy,0,0,0,r*.68,r*3.01,housing,'x',12)
  t.tube(iron,[[0,.079,r],[0,.112,r+.025],[0,length*.78,r+.025],[0,length*.827,r]],.011)
  batch(housing)
  const piston=tools(rig).disc(silver,0,0,0,r*.558,1,rig,'y',12)
  const start=vec(...from),end=vec(...to)
  rods.push(()=>{
   A.copy(start).applyMatrix4(parent.matrixWorld).applyMatrix4(inverse)
   B.copy(end).applyMatrix4(child.matrixWorld).applyMatrix4(inverse)
   const size=dir.subVectors(B,A).length()
   dir.normalize()
   housing.position.copy(A);housing.quaternion.setFromUnitVectors(axis,dir)
   piston.quaternion.copy(housing.quaternion)
   piston.scale.y=Math.max(.02,size-length+.022)
   piston.position.copy(B).addScaledVector(dir,-.5*piston.scale.y)
  })
 }
 for(let side of [-1,1])ram(body,[x+side*.239,1.163,-1.299],base,[side*.239,1.335,-.387],.078,.739)
 ram(base,[0,1.885,-.468],elbow,[0,.416,-.024],.077,.792)
 ram(elbow,[0,-.196,-.321],bucket,[0,.214,.293],.062,1.049)
 let lifted=0
 function pose(p,dt,flight){
   const k=ease(.03,.89,flight)
   lifted=damp(lifted,p.armHeight||0,dt*6.4)
   const sway=Math.sin(p.recoil*36)*p.recoil*.147+(p.bump||0)*.62+clamp(p.acc||0,-10,10)*.0011
   const alpha=lerp(-.036+lifted+sway,-.719,k)
   const beta=lerp(.043+lifted*.81,1.294,k)
   base.rotation.x=alpha
   elbow.rotation.x=beta-alpha
   bucket.rotation.x=lerp(-.165+lifted*.71,-.776,k)-beta
   body.updateWorldMatrix(true,true)
   inverse.copy(body.matrixWorld).invert()
   for(const solve of rods)solve()
 }
 return pose
}
