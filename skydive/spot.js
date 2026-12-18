import {Vector3} from "three"
import {clamp} from "../util.js"

// Offset a high exit by one short final glide. The approach follows the
// heading of a scenic walk when available. Rotate it back inside the map
// if either the runway to the spot or the exit would cross a world edge.
export function jumpRun(site,bounds,seat=0){
 const [x0,z0,x1,z1]=bounds||[-9000,-9900,14200,8900]
 const {x,z}=site
 const line=site.a??(Math.hypot(x-85,z-176)<600?2.45:Math.atan2(85-x,z-176))
 const sign=seat%2?1:-1
 for(const n of [0,1,-1,2,-2,3,-3,4]){
  const a=line+n*Math.PI/4+sign*Math.ceil(seat/2)*.064
  const X=x-296*Math.sin(a)-2.16*Math.cos(a)
  const Z=z+296*Math.cos(a)-2.16*Math.sin(a)
  if(X<x0+20||X>x1-20||Z<z0+20||Z>z1-20)continue
  return {x:X,z:Z,a,air:true,heli:true,height:1000}
 }
 return null
}

const projection=new Vector3()
export function guidePin(node,camera,s){
 const spot=s.target
 if(!spot||!(s.mode==="freefall"||s.mode==="chute"||s.mode==="jetpack")){node.hidden=true;return}
 camera.updateMatrixWorld()
 projection.set(spot.x,spot.groundY+.68,spot.z).project(camera)
 const {x,y,z}=projection
 const visible=z>=-1&&z<1&&Math.abs(x)<.944&&y>-.895&&y<.83&&s.agl>1
 node.hidden=!visible
 if(!visible)return
 const px=(1+x)*innerWidth*.5,py=(1-y)*innerHeight*.5
 const small=clamp(1.33-s.agl*.0006,.85,1.25)
 node.style.transform="translate3d("+px.toFixed(2)+"px,"+py.toFixed(2)+"px,0) translate(-50%,-50%) scale("+small.toFixed(3)+")"
}

