import * as T from "three"
import {TAU,vec,canvas,clamp,lerp,rng} from "./util.js"
import {tools,group,span,profile,batch,ease,blend} from "./coach.js"
import {instruments} from "./gauges.js"
const center=-.376
function hideTexture(){
 const rand=rng(5932)
 return canvas(256,256,(c,w,h)=>{
   c.fillStyle="#949696";c.fillRect(0,0,w,h)
   for(let j=0;j<6000;j++){
     let x=rand()*256,y=rand()*256
     c.strokeStyle=rand()<.5?'#40414573':'#d7dcde61'
     c.lineWidth=.92+rand()*.78
     c.beginPath();c.moveTo(x,y);c.lineTo(x+2+4*rand(),y-2+rand()*6);c.stroke()
   }
 },true)
}
function cabinParts(parent,m,dash,spec){
 const {black,seal,alloy,trim,red,paint,carbon,silver}=m
 const {box,disc,mesh,ellipsoid,tube,shell,ring}=tools(parent)
 const grain=hideTexture();grain.repeat.set(4,2)
 const leather=m.mat(0x323640,.01,.687,{map:grain,bumpMap:grain,bumpScale:.00033,emissive:0x10131a})
 const suede=m.mat(0x171b21,.01,.96,{map:grain,emissive:0x080a0c})
 const thread=m.mat([0xc02222,0x84b287,0xec9924][spec.id||0],.067,.75,{emissive:[0x360908,0x162917,0x351b02][spec.id||0]})
 const highlight=m.mat(0xb9c0c3,.58,.324,{emissive:0x22272b})
 // Lower bulkhead, side cards, seat shells, rear parcel shelf and pillars.
 // The old side cards and full-width seat plinth would block an open
 // doorway. Keep the centre carpet low and support each seat on runners.
 box(suede,0,.232,.376,1.347,.103,3.073,.049)
 box(suede,0,.435,-.889,1.451,.382,.183,.034)
 box(black,0,.632,1.147,1.354,.514,.901,.127)
 box(suede,0,.913,1.22,1.49,.051,.886,.025)
 box(leather,0,.527,.034,.297,.273,1.285,.087)
 for(let s of [-1,1]){
   const x=s*.375
   for(const i of [-1,1])box(trim,x+i*.181,.33,.13,.057,.113,.624,.018)
   box(suede,x,.362,.12,.43,.086,.519,.029)
   box(leather,x,.45,.127,.517,.142,.562,.06)
   const seat=group(parent,x,.48,.253)
   seat.rotation.x=.161
   box(leather,0,.252,0,.499,.591,.16,.072,seat)
   box(suede,0,.286,-.083,.371,.48,.093,.041,seat)
   for(let i of [-1,1]){
     box(leather,i*.206,.284,-.085,.106,.521,.177,.051,seat)
     tube(thread,[[i*.185,.09,-.172],[i*.168,.318,-.177],[i*.163,.47,-.152]],.0022,seat,5)
     disc(highlight,i*.066,.55,0,.009,.124,seat,'y',8)
   }
   box(leather,0,.673,-.019,.271,.221,.209,.081,seat,2)
   // Carpet below the column and the three foot plates remain in the car.
   if(s<0){
    box(suede,x,.294,-.466,.511,.014,.543)
    for(const [px,width,high] of [[-.61,.063,.118],[-.439,.088,.059],[-.295,.055,.116]]){
     const y=.328+high/2
     box(trim,px,y,-.68,width+.013,high+.016,.041,.009).rotation.x=.199
     box(alloy,px,y,-.654,width,high,.008).rotation.x=.199
     for(let j=0;j<4;j++){
      const offset=high*(j-1.5)/4
      box(seal,px,y+offset,-.649+offset*.195,width*.796,.005,.006)
     }
    }
   }
   // A pillars and window reveal. Trim projects just into the cabin.
   if(spec.id===1){
     tube(suede,[[s*.794,.831,-.984],[s*.781,1.053,-.697],[s*.769,1.334,-.215],[s*.742,1.36,-.168]],.044,parent,10)
     tube(leather,[[s*.796,.826,-.984],[s*.787,1.053,-.697],[s*.771,1.336,-.211]],.035)
   }else{
     tube(suede,[[s*.795,.831,-.984],[s*.736,1.011,-.718],[s*.665,1.236,-.322],[s*.602,1.266,-.224]],.041,parent,10)
     tube(leather,[[s*.802,.826,-.978],[s*.747,1.011,-.71],[s*.67,1.233,-.306]],.032)
   }
   const upright=spec.id===1?.282:spec.id===2?.394:.523
   const post=box(suede,s*(spec.id===1?.767:.686),1.043,upright,.066,.421,.079,.023)
   if(spec.id===2){post.position.z+=.084;post.rotation.x=.446}
   post.rotation.z=s*.121
 }
 // Dashboard upper plane and a hand-stitched curved visor.
 const pad=(u,v)=>{
   // The end cap tapers into the door card, inboard of the outer
   // steel panel even when the skin buckles around the forward pillar.
   const x=(u*2-1)*(.833-(spec.id===1?.06:.117)*ease(.135,1,v)),a=Math.abs(x)
   let z=lerp(-1.179,-.577,v)+.12*a*a+.056*Math.exp(-((x/.29)**2))
   let hood=(x-center)/.268
   let y=.806+.029*Math.sin(v*Math.PI)+.088*Math.exp(-Math.pow(hood,6))*ease(.176,.813,v)+.03*(1-v)-.014*v**4
   return [x,y,z]
 }
 shell(leather,62,18,pad,parent,true)
 shell(suede,62,6,(u,v)=>{
   let a=pad(u,1)
   return [a[0],a[1]-.302*v,a[2]-.005*Math.sin(v*Math.PI)]
 })
 tube(seal,span(49,t=>pad(t,1)),.013,parent,7,60)
 tube(thread,span(61,t=>{let [x,y,z]=pad(t,.928);return [x,y+.002,z]}),.00178,parent,5,85)
 for(let u of [.131,.868]){
    let [x,y,z]=pad(u,.383)
    box(black,x,y+.002,z,.215,.015,.043,.005)
    for(let i=-5;i<=5;i++)box(trim,x+i*.018,y+.011,z,.008,.003,.035)
 }
 box(black,center,.761,-.596,.492,.201,.094,.035).rotation.x=-.257
 const gaugePlane=mesh(dash.cluster,new T.PlaneGeometry(.399,.136),center,.766,-.503)
 gaugePlane.rotation.x=-.33
 box(black,.103,.773,-.496,.329,.173,.044,.017).rotation.x=-.224
 const nav=mesh(dash.map,new T.PlaneGeometry(.299,.146),.103,.782,-.464)
 nav.rotation.x=-.224
 box(carbon,.497,.718,-.566,.463,.089,.056,.021)
 tube(highlight,[[.274,.748,-.514],[.451,.755,-.516],[.673,.755,-.501],[.769,.74,-.477]],.0057)
 for(let x of [-.709,.394,.682,.168,.026]){
   let z=x===-.709||x>.5?-.492:-.473
   let y=x<0||x>.26?.748:.627
   box(black,x,y,z,.114,.071,.032,.011)
   for(let i=-2;i<3;i++)box(trim,x,y+.011*i,z+.019,.104,.005,.009,.002)
   box(highlight,x,y,z+.023,.037,.005,.012,.002)
 }
 box(trim,.104,.572,-.43,.272,.058,.071,.025)
 for(let x of [.019,.099,.18]){
    disc(highlight,x,.572,-.39,.025,.02,parent,'z',20)
    disc(black,x,.572,-.38,.021,.022,parent,'z',22)
    box(thread,x,.589,-.364,.002,.006,.003)
 }
 // Steering column, paddle shifters and analogue stalks.
 disc(black,center,.701,-.464,.071,.22,parent,'z',22)
 for(let s of [-1,1]){
  let x=center+.114*s
  tube(black,[[center,.726,-.412],[x,.744,-.42],[center+.216*s,.772,-.437]],.013)
  box(seal,center+.205*s,.777,-.427,.069,.037,.053,.012)
  box(alloy,x,.79,-.385,.033,.112,.017,.007).rotation.z=s*.102
  box(highlight,x,.827,-.372,.017,.002,.002)
  if(s>0)box(highlight,x,.827,-.372,.002,.019,.002)
 }
 // A frameless inside mirror with a dedicated low-resolution rear camera.
 tube(seal,[[.04,1.343,-.253],[.04,1.269,-.521],[.04,1.242,-.608],[.04,1.207,-.582],[.04,1.201,-.542]],.016,parent,8,7)
 const frame=group(parent,.04,1.211,-.524)
 frame.rotation.y=-.491;frame.rotation.x=.111
 box(black,0,0,0,.251,.079,.023,.011,frame)
 tube(seal,[[-.033,.012,-.009],[-.054,.031,-.018]],.012,frame)
 const texture=new T.WebGLRenderTarget(432,124,{type:T.HalfFloatType,depthBuffer:true})
 texture.texture.repeat.x=-1;texture.texture.offset.x=1
 const mirrorMat=new T.MeshBasicMaterial({map:texture.texture,color:0xd9e3ea})
 const pane=mesh(mirrorMat,new T.PlaneGeometry(.23,.067),0,0,.0122,frame)
 pane.userData.unique=true
 const wing=group(parent)
 for(let s of [-1,1]){
   const wingMat=new T.MeshBasicMaterial({map:texture.texture,color:0xbbc5c6,side:T.DoubleSide})
   const sensor=mesh(wingMat,new T.PlaneGeometry(.202,.085,16,6),s*1.011,1.005,-.623,wing)
   let a=sensor.geometry.attributes
   for(let j=0;j<a.position.count;j++){
      let u=a.uv.getX(j),v=a.uv.getY(j)
      let x=u*2-1,y=v*2-1
      a.uv.setXY(j,s>0?.69+.304*u:.327*u,.131+.73*v)
      a.position.setXYZ(j,.101*x*(1-.23*y**4),.042*y*(1-.34*x**4),.006*(1-x*x))
   }
   sensor.rotation.y=-s*.15
 }

 batch(frame)
 batch(parent)
 return {leather,suede,thread,highlight,texture,frame,wing}
}
function steering(parent,m,f){
 const pivot=group(parent,center,.765,-.36)
 pivot.rotation.x=-.329
 const wheel=group(pivot)
 const {shell,box,tube,disc,ring,ellipsoid}=tools(wheel)
 const {leather,suede,thread,highlight}=f
 const polar=(theta,r,z)=>[Math.sin(theta)*r,Math.max(-.151,r*Math.cos(theta)),z]
 // Elliptical grip with a short flat bottom and thumb rests.
 shell(leather,92,11,(u,v)=>{
   let a=u*TAU,b=v*TAU
   let r=.169+.022*Math.cos(b)
   let p=polar(a,.169,.022*Math.sin(b))
   p[0]+=(r-.169)*Math.sin(a);p[1]+=(r-.169)*Math.cos(a)
   return [p[0],p[1],p[2],u*3,v]
 })
 for(let radius of [.155,.158])tube(thread,span(72,t=>polar(t*TAU,radius,.0179)).slice(0,-1),.00092,wheel,4,91,true)
 for(let i of [-1,1]){
   let s=i
   box(m.carbon,.109*s,-.013,-.009,.143,.06,.035,.014).rotation.z=s*.147
   box(m.black,s*.106,-.009,.014,.056,.041,.016,.006)
   for(let j=-1;j<2;j++)box(f.highlight,s*.108,.011*j-.009,.024,.021,.0029,.003)
   ellipsoid(suede,.15*s,.051,0,.022,.035,.021)
   tube(highlight,[[.034*s,-.047,.003],[.027*s,-.094,.005],[.013*s,-.141,.003]],.008)
 }
 box(thread,0,.169,0,.009,.045,.047,.004)
 box(leather,0,-.013,.011,.158,.131,.069,.031,wheel,2)
 box(m.silver,0,-.005,.047,.038,.038,.008,.004).rotation.z=.785
 box(m.trim,0,-.005,.052,.03,.03,.006,.003).rotation.z=.785
 box(m.silver,0,-.005,.056,.017,.017,.002).rotation.z=.785
 batch(wheel,false)
 return {pivot,wheel}
}
function pilot(parent,m,materials,steering){
 const torso=group(parent),{box,ellipsoid,tube}=tools(torso)
 const {leather,suede,thread,highlight}=materials
 const navy=m.mat(0x1e2b37,.053,.746,{emissive:0x070b0e})
 const suit=m.mat(0x292f34,.02,.66,{emissive:0x090b0f})
 ellipsoid(navy,center,.792,.186,.216,.263,.125)
 ellipsoid(suede,center,1.006,.17,.083,.086,.084)
 // Opaque helmet and a dark visor seen through the windscreen.
 ellipsoid(m.trim,center,1.128,.128,.116,.141,.131,torso,21)
 ellipsoid(m.mirror,center,1.141,.053,.109,.063,.071,torso,16)
 box(m.trim,center,1.062,.023,.174,.071,.09,.033)
 tube(m.seal,[[center-.212,1.042,.212],[center-.098,.874,.042],[center+.154,.641,.079]],.023)
 batch(torso)
 let arms=[]
 for(let s of [-1,1]){
   const hand=group(steering.wheel,s*.157,.052,.014)
   hand.rotation.z=-s*1.234
   // The wrist is on the driver side of the grip. The fingers curl
   // around it toward the paddles, with an opposed thumb on the rim.
   ellipsoid(suit,0,.001,.019,.053,.025,.037,hand)
   for(let j=0;j<4;j++){
     let x=(j-1.5)*.021
     let length=(j===0||j===3)?.011:.015
     tube(suede,[[x,.009,.041],[x,.026,.008],[x,.019,-.029],[x,-length,-.036],[x,-.021,-.012]],.0109,hand,7,9)
   }
   tube(suit,[[s*.036,.013,.043],[s*.029,-.021,.034],[s*.003,-.037,.017],[-s*.016,-.023,.008]],.0148,hand,8,10)
   tube(thread,[[-.033,.01,.054],[0,.016,.06],[.034,.009,.054]],.00168,hand,5,9)
   batch(hand,false)
   const sleeve=group(parent)
   const fabric=tools(sleeve)
   fabric.mesh(navy,new T.CylinderGeometry(.044,.075,1,13),0,0,0)
   fabric.mesh(suit,new T.CylinderGeometry(.048,.05,.14,15),0,.41,0)
   fabric.disc(thread,0,.388,0,.05,.013,sleeve,'y',15)
   batch(sleeve,false)
   arms.push({s,sleeve,hand})
 }
 let wrist=vec(),joint=vec(),dir=vec(),up=vec(0,1,0)
 return {torso,occupied(on){torso.visible=on;for(const arm of arms)arm.hand.visible=arm.sleeve.visible=on},pose(turn){
   const angle=-turn*3.1
   steering.wheel.rotation.z=angle
   steering.wheel.updateMatrix();steering.pivot.updateMatrix()
   for(let {s,sleeve,hand} of arms){
     joint.set(center+s*.232,.59,.056)
     wrist.copy(hand.position).applyMatrix4(steering.wheel.matrix).applyMatrix4(steering.pivot.matrix)
     wrist.z+=.063;wrist.y-=.019
     sleeve.position.lerpVectors(joint,wrist,.5)
     dir.subVectors(wrist,joint)
     sleeve.scale.y=dir.length()+.045
     sleeve.quaternion.setFromUnitVectors(up,dir.normalize())
   }
 }}
}
export function cockpit(root,body,glazing,m,spec={}){
 const model=group(body)
 const dash=instruments()
 const cabin=cabinParts(model,m,dash,spec)
 const column=steering(model,m,cabin)
 const driver=pilot(model,m,cabin,column)
 let inside=false,oldTime=-1,previous=-5
 const lens=new T.PerspectiveCamera(18,432/124,.16,869)
 const turn=new T.Quaternion(),direction=new T.Euler(),vec1=vec(),vec2=vec()
 function mode(v){
   inside=v
   if(inside)oldTime=-1
   glazing.visible=!v
   driver.torso.visible=!v
   cabin.frame.visible=v;cabin.wing.visible=v;document.body.classList.toggle("drivingSeat",v)
 }
 function step(p,t){
    driver.pose(p.steer)
    if(inside||t-previous>.56){
       dash.paint(p,t);previous=t
    }
 }
 function view(cam,p,orbit,pitch,shock){
    body.updateWorldMatrix(true,false)
    const mat=body.matrixWorld
    cam.position.set(center,1.116+p.bump*.217+shock*.033,.218).applyMatrix4(mat)
    let yaw=clamp(orbit,-1.23,1.23)
    direction.set(-.182-pitch*.117,-yaw,clamp(-p.lat*.00061,-.019,.019),'YXZ')
    turn.setFromEuler(direction)
    cam.quaternion.setFromRotationMatrix(mat).multiply(turn)
 }
 function rearView(r,scene,t,p){
   if(!inside||t-oldTime<.068)return
   oldTime=t
   const c=body.matrixWorld
   lens.position.set(.03,1.123,.833).applyMatrix4(c)
   lens.lookAt(vec1.set(0,.851,16.33).applyMatrix4(c))
   const target=r.getRenderTarget(),auto=r.shadowMap.autoUpdate
   r.shadowMap.autoUpdate=false
   root.visible=false
   r.setRenderTarget(cabin.texture)
   r.render(scene,lens)
   root.visible=true
   r.setRenderTarget(target);r.shadowMap.autoUpdate=auto
 }
 mode(false)
 return {mode,view,step,rearView,model,driver,dash,cabin,inside:()=>inside}
}
