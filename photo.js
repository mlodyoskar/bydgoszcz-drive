import {handheld} from "./device.js"
import {portraits} from "./foot/frames.js"
import {waterAt} from "./riverFlow.js"
import {frames} from "./postcards.js"
import * as T from "three"
import {clamp,lerp,vec} from "./util.js"
const $=id=>document.getElementById(id)
import {flightRadius} from "./postcards.js"
// A free camera within a streamed flight radius of the car. Physics, traffic and
// particles remain frozen at the instant the photo was staged.
export function photographer({footWorld,crowd,relight,flight,panorama,conditions,post,sun,d,p,camera,renderer,car,scene,light,sunDir,world,canvas,resize}){
 let enabled=false,dirty=false,drag=false,hidden=false,original=new T.PerspectiveCamera(),carWas=true
 let state={yaw:0,tilt:0,roll:0,delay:0,fx:0,fy:0,fz:0}
 let positions=[],index=0
 let staged=false,overTown=false,stageX=Infinity,stageZ=Infinity
 let accel=vec(),vel=vec(),held=new Set(),framing=vec(),prevFrame=0,stamp=0
 const keysToHold=["KeyA","KeyD","KeyQ","KeyE","KeyS","KeyW","ArrowUp","ArrowLeft","ArrowRight","ArrowDown","ShiftLeft","ShiftRight","KeyZ","KeyX"]
 function read(){
  let dir=camera.getWorldDirection(framing)
  state.yaw=Math.atan2(dir.x,-dir.z)
  state.tilt=Math.asin(clamp(dir.y,-1,1))
  state.roll=0
  dirty=true
 }
 function pose(x,y,z,X,Y,Z,fov=50){
  staged=true
  camera.position.set(x,y,z);camera.lookAt(X,Y,Z);camera.fov=fov
  read()
 }
 const subject=()=>p.onFoot?p.footRig:p.flying?flight.root:car.root
 function aeroViews(){
  const body=(p.winged||p.helicopter?flight.model.root:flight.model.aircraft).quaternion
  const toWorld=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(body).add(new T.Vector3(p.x,p.y,p.z))
  return (p.helicopter?[
    [-7.812,2.184,-7.684,44],[11.03,4.416,8.936,38],[-11.87,2.213,1.56,36],
    [1.71,19.812,6.13,42],[6.91,2.427,-8.51,45],[-8.964,1.963,13.56,32],[.052,7.613,12.678,53]
  ]:[[-10.08,4.14,-11.72,44],[16.36,6.41,12.76,39],[-13.83,6.2,0,49],[.01,27.15,3.8,43],
     [9.58,2.4,-12.1,42],[-14,2.41,20.56,35],[0,9.633,17.92,53]]).map(([x,y,z,f])=>{
    let eye=toWorld(x,y,z),aim=toWorld(0,p.winged?1.705:.35,p.helicopter?1.13:-.53)
    return [eye.x,Math.max(d.drawY(eye.x,eye.z)+1.78,eye.y),eye.z,aim.x,aim.y,aim.z,f]
  })
 }
 function toggle(on,time){
  enabled=on;dirty=true;stamp=on?time:0;prevFrame=time
  $("studio").hidden=!on
  $("photoUI").hidden=false
  $("hintOn").hidden=true
  drag=false;vel.set(0,0,0);held.clear();hidden=false
  if(on){
   if(p.flying)flight.render(0,time,camera,{photo:true})
   positions=p.onFoot?portraits(p,footWorld(),camera):p.flying?aeroViews():frames(d,p);index=0
   $("carOn").textContent=p.winged?"KX Aero":!p.flying&&p.vehicle===3?"Koparka":p.helicopter?"Helikopter":p.flying?"Odrzutowiec":"Auto"
   $("carOn").title=p.winged||!p.flying&&p.vehicle===3?"Pokaż lub ukryj koparkę (C)":p.helicopter?"Pokaż lub ukryj helikopter (C)":p.flying?"Pokaż lub ukryj odrzutowiec (C)":"Pokaż lub ukryj auto (C)"
   if(p.onFoot){$("carOn").textContent="Postać";$("carOn").title="Pokaż lub ukryj postać (C)"}
   stageX=p.x;stageZ=p.z;staged=false;overTown=false
   $("photoTime").textContent=conditions.modes[conditions.current()].name
   $("vista").textContent="Kadry"
   post.options.body=null;original.copy(camera);carWas=subject().visible
   if(p.flying){pose(...positions[0]);index=1;$("vista").textContent="1 / "+positions.length}
   else if(!carWas){
    camera.position.set(p.x-6.73*Math.sin(p.a),p.y+2.03,p.z+6.73*Math.cos(p.a))
    camera.lookAt(p.x,p.y+.91,p.z)
   }
   subject().visible=true;read()
   $("carOn").setAttribute("aria-pressed","true")
  }else{
   if(overTown){
    world.update(p.x,p.z,true,p.person?.agl||p.flight?.agl||0)
    if(p.flying||p.person?.agl>38)panorama.update(p.x,p.z,p.person?.agl||p.flight.agl)
    else panorama.drive(p.x,p.z)
   }
   world.materials.focus.value.set(p.x,p.y+1,p.z)
   camera.copy(original);resize()
   subject().visible=carWas
  }
 }
 function paint(){
  const {x,y,z}=camera.position
  camera.rotation.set(state.tilt,-state.yaw,state.roll,'YXZ')
  const direction=camera.getWorldDirection(framing)
  let focus=Math.max(0,Math.min(79,(y-d.ground(x,z))/Math.max(.32,-direction.y)))
  let x0=x+direction.x*focus,z0=z+direction.z*focus
  sun.update(x0,p.flying?p.y:d.ground(x0,z0),z0)
  world.materials.focus.value.set(x0,d.ground(x0,z0)+1,z0)
  conditions.illuminate(x0,z0)
  camera.updateProjectionMatrix()
  crowd.view.refocus?.(camera)
  if(!p.flying||p.flight.agl<120)world.materials.water.userData.reflect(renderer,scene,camera,d,stamp+.25)
  stamp+=.251
  world.materials.water.uniforms.time.value=prevFrame
  post.draw(scene,camera)
  $("lens").textContent=Math.round(12/Math.tan(camera.fov*Math.PI/360))+" mm"
  $("height").textContent=Math.max(0,y-d.ground(x,z)).toFixed(1).replace('.',',')+" m"
 }
 function step(dt,time,pad){
  if(!enabled)return
  if(pad&&(pad.u||pad.v||pad.shoulder)){
    const gain=dt*camera.fov*.032
    state.yaw+=pad.u*gain
    state.tilt=clamp(state.tilt-pad.v*gain,-1.568,1.568)
    camera.fov=clamp(camera.fov-pad.shoulder*dt*32,14,92)
    dirty=true
  }
  let axis=(a,b,c,e)=>Number(held.has(a)||held.has(c))-Number(held.has(b)||held.has(e))
  const f=axis("KeyW","KeyS","ArrowUp","ArrowDown")||-(pad?.y||0)
  const r=axis("KeyD","KeyA","ArrowRight","ArrowLeft")||pad?.x||0
  const h=axis("KeyE","KeyQ")||(pad?pad.rt-pad.lt:0)
  const roll=axis("KeyZ","KeyX")
  const u=Math.sin(state.yaw),v=-Math.cos(state.yaw)
  const speed=(held.has("ShiftLeft")||held.has("ShiftRight"))?31:7.02
  accel.set(f*u-r*v,h,f*v+r*u).clampLength(0,1).multiplyScalar(speed)
  vel.lerp(accel,1-Math.exp(-dt*12.7))
  if(vel.lengthSq()>.0002||roll){
   camera.position.addScaledVector(vel,dt)
   state.roll=clamp(state.roll+roll*dt*.71,-1.23,1.23)
   dirty=true
  }
  if(!dirty&&!world.streaming()&&!panorama.pending())return
  let a=camera.position
  const dx=a.x-p.x,dz=a.z-p.z,dist=Math.hypot(dx,dz)
  if(dist>flightRadius){
     a.x=p.x+flightRadius*dx/dist;a.z=p.z+flightRadius*dz/dist
  }
  const floor=p.onFoot?waterAt(d,a.x,a.z)?.y??d.ground(a.x,a.z):d.ground(a.x,a.z)
  a.y=clamp(a.y,floor+.28,Math.max(floor,p.y)+108)
  // Rebuild distant photo presets once, stream incrementally in free flight.
  const pending=panorama.pending(),before=world.revision(),dxz=Math.hypot(a.x-stageX,a.z-stageZ)
  if(dist>76||overTown||world.streaming()||pending){
     if(dist>76)overTown=true
     const high=p.flying||p.person?.agl>38
     world.update(a.x,a.z,staged&&dxz>93,high?a.y-d.ground(a.x,a.z):0)
     if(high)panorama.update(a.x,a.z,a.y-d.ground(a.x,a.z))
     else panorama.drive(a.x,a.z)
     if(dxz>36){stageX=a.x;stageZ=a.z}
  }
  staged=false
  if(dirty||pending||world.revision()!==before)paint()
  dirty=false
 }
 function orthogonal(){
   hidden=!hidden;$("photoUI").hidden=hidden;$("hintOn").hidden=!hidden
 }
 function save(){
  if(!enabled)return
  if(world.streaming())world.update(camera.position.x,camera.position.z,true,p.person?.agl||p.flight?.agl||0)
  if(p.flying||p.person?.agl>38)panorama.update(camera.position.x,camera.position.z,p.person?.agl||p.flight.agl,true)
  else panorama.drive(camera.position.x,camera.position.z,true)
  let scale=Math.min(3.1,Math.sqrt((handheld?1350000:7700000)/(innerWidth*innerHeight)),3840/innerWidth,3840/innerHeight)
  renderer.setPixelRatio(scale);renderer.setSize(innerWidth,innerHeight,false)
  paint()
  renderer.domElement.toBlob(blob=>{
   if(!blob){$("snap").textContent="Spróbuj ponownie";return}
   const el=document.createElement("a"),uri=URL.createObjectURL(blob)
   el.download="Bydgoszcz-Drive-"+new Date().toISOString().replaceAll(":","-").slice(0,19)+".jpg"
   el.href=uri;el.click()
   setTimeout(()=>URL.revokeObjectURL(uri),9000)
  },"image/jpeg",.969)
  resize();dirty=true
 }
 function key(e){
  if(keysToHold.includes(e.code)){
   held.add(e.code);e.preventDefault()
  }
  if(e.repeat)return
  if(e.code==="KeyP")$("vista").click()
  if(e.code==="KeyL")$("photoTime").click()
  if(e.code==="KeyG")orthogonal()
  if(e.code==="KeyC")$("carOn").click()
  if(e.code==="Enter"){e.preventDefault();save()}
  if(e.code==="KeyR")$("photoReset").click()
 }
 window.addEventListener("keyup",e=>held.delete(e.code))
 window.addEventListener("blur",()=>{held.clear();drag=false})
 window.addEventListener("resize",()=>{dirty=true})
 canvas.addEventListener("pointerdown",e=>{
  if(!enabled)return
  drag={x:e.clientX,y:e.clientY,yaw:state.yaw,tilt:state.tilt}
  canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener("pointermove",e=>{
  if(!enabled||!drag)return
  const gain=camera.fov*.000081
  state.yaw=drag.yaw+(e.clientX-drag.x)*gain
  state.tilt=clamp(drag.tilt-(e.clientY-drag.y)*gain,-1.568,1.568)
  dirty=true
 })
 for(let t of ["pointerup","lostpointercapture","pointercancel"])canvas.addEventListener(t,()=>drag=false)
 canvas.addEventListener("wheel",e=>{
  if(!enabled)return
  e.preventDefault();camera.fov=clamp(camera.fov+e.deltaY*.052,14,92);dirty=true
 },{passive:false})
 $("vista").onclick=()=>{
   vel.set(0,0,0)
   pose(...positions[index])
   $("vista").textContent=(index+1)+" / "+positions.length
   index=(index+1)%positions.length
 }
 $("photoTime").onclick=()=>{
   $("photoTime").textContent=relight()
   dirty=true
 }
 $("photoReset").onclick=()=>{staged=true;vel.set(0,0,0);camera.copy(original);resize();if(p.flying)pose(...positions[0]);else if(!carWas)pose(p.x-6.73*Math.sin(p.a),p.y+2.03,p.z+6.73*Math.cos(p.a),p.x,p.y+.91,p.z);else read()}
 $("snap").onclick=save;$("photoHide").onclick=orthogonal;$("hintOn").onclick=orthogonal
 $("carOn").onclick=()=>{subject().visible=!subject().visible;$("carOn").setAttribute("aria-pressed",String(subject().visible));dirty=true}
 for(let el of document.querySelectorAll("[data-flight]")){
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);held.add(el.dataset.flight)}
   el.onpointerup=el.onlostpointercapture=el.onpointercancel=()=>held.delete(el.dataset.flight)
 }
 return {toggle,step,key,pose,active:()=>enabled,refresh:()=>dirty=true}
}
