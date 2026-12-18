import * as T from "three"
import {waterAt} from "./riverFlow.js"

// Only the nearby swimmer needs a view through the surface. The auxiliary
// camera faces straight down, with a shear equal to the refracted sightline.
// Its near plane cuts the actual animated clothing mesh at the waterline.
// Two small attachments carry colour and depth for absorption in the river.
export function refraction(uniforms){
 const focus=uniforms.bodyFocus.value
 let pass=null,body=null,x=0,z=0
 function watch(p){
   body=p?.wet&&p.anchors?.body
   if(body){x=p.x;z=p.z}
   else focus.w=0
 }
 function prepare(){
   const scene=new T.Scene(),eye=new T.OrthographicCamera(-2,2,2,-2,1,3)
   const size=224,depth=new T.DepthTexture(size,size,T.UnsignedShortType)
   const target=new T.WebGLRenderTarget(size,size,{depthTexture:depth})
   const mesh=new T.Mesh(body.geometry,body.material)
   const sun=new T.DirectionalLight(0xffead9,1.3)
   const sky=new T.HemisphereLight(0xdbfffe,0x679daa,1.71)
   mesh.frustumCulled=mesh.matrixAutoUpdate=false
   scene.add(sun,sky,mesh)
   uniforms.bodyImage.value=target.texture
   uniforms.bodyDepth.value=depth
   return {scene,eye,target,mesh,sun}
 }
 function update(renderer,camera,d){
   focus.w=0
   if(!body)return
   const c=camera.position,dx=x-c.x,dz=z-c.z
   if(dx*dx+dz*dz>18*18)return
   const q=waterAt(d,x,z)
   if(!q||Math.abs(c.y-q.y)>14)return
   const y=q.y
   const {scene,eye,target,mesh,sun}=pass??=prepare()
   const dy=y-c.y
   const k=.5/Math.sqrt(Math.max(.01,1.333**2*(dx*dx+dy*dy+dz*dz)-dx*dx-dz*dz))
   const m=eye.projectionMatrix.elements
   m[12]=m[8]=dx*k;m[13]=m[9]=-dz*k
   eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
   eye.position.set(x,y+1,z);eye.rotation.x=-Math.PI*.5
   sun.position.copy(uniforms.sun.value)
   body.updateWorldMatrix(true,false)
   mesh.geometry=body.geometry
   mesh.material=body.material
   mesh.matrix.copy(body.matrixWorld)
   mesh.matrixWorldNeedsUpdate=true
   const previous=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate
   const alpha=renderer.getClearAlpha()
   try{
     renderer.shadowMap.autoUpdate=false
     renderer.setClearAlpha(0)
     renderer.setRenderTarget(target)
     renderer.render(scene,eye)
     focus.set(x,z,y,1)
   }finally{
     renderer.setRenderTarget(previous)
     renderer.setClearAlpha(alpha)
     renderer.shadowMap.autoUpdate=auto
   }
 }
 return {watch,update}
}
