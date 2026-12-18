import {clamp,lerp,vec} from "./util.js"

// Only the marked viewing spot requests the lens move. Driving past the
// performance, including with another player, always keeps the normal view.
function ease(x){
 const t=clamp(x,0,1)
 return t*t*(3-2*t)
}
export function marketView(camera){
 let on=false,start,baseFov=52,blend=0
 const aim=vec(),forward=vec()
 function restore(){
   if(blend)camera.fov=baseFov
   blend=0
 }
 function reset(show){
   restore()
   on=!!show
   start=null
 }
 function update(stage,follow){
   if(!on)return
   if(!follow||!(stage?.t>=0)){on=false;return}
   const t=stage.t
   start??=t
   const frame=ease((t-start-.49)/2.92)*(1-ease((t-17.97)/3.41))
   if(frame<=0)return
   // First pan from the car to the window, then narrow the lens. Project
   // the whole bow and both shutters on narrow phone screens as well.
   blend=frame
   baseFov=camera.fov
   camera.position.y+=frame*4.32
   aim.set(stage.x-.285,stage.y+.974,stage.z-.075)
   const range=aim.distanceTo(camera.position)
   const extent=Math.max(3.83,3.8/camera.aspect)
   const lens=Math.atan(extent/(2*range))*360/Math.PI
   camera.getWorldDirection(forward)
   aim.sub(camera.position).normalize()
   forward.lerp(aim,1-(1-frame)**2.1).add(camera.position)
   camera.lookAt(forward)
   camera.fov=lerp(baseFov,lens,ease(frame))
 }
 return {reset,restore,update}
}
