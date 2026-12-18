import * as T from "three"

// These city batches store world-space coordinates, so a single frustum
// works for all their bounds in each view, including the two sun cascades.
const cache=new WeakMap()
function frustum(c){
 let s=cache.get(c)
 if(!s){
  s={view:new T.Matrix4(),projection:new T.Matrix4(),clip:new T.Matrix4(),planes:new T.Frustum()}
  cache.set(c,s)
 }
 if(!s.view.equals(c.matrixWorldInverse)||!s.projection.equals(c.projectionMatrix)){
  s.view.copy(c.matrixWorldInverse)
  s.projection.copy(c.projectionMatrix)
  s.planes.setFromProjectionMatrix(s.clip.multiplyMatrices(s.projection,s.view))
 }
 return s.planes
}
function draw(renderer,scene,camera,geometry){
 geometry.drawRange.count=frustum(camera).intersectsBox(geometry.boundingBox)?Infinity:0
}
function shadow(renderer,object,camera,light,geometry){
 geometry.drawRange.count=frustum(light).intersectsBox(geometry.boundingBox)?Infinity:0
}
export function freeze(o){
 if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
 o.matrixAutoUpdate=false
 o.matrixWorldAutoUpdate=false
 o.onBeforeRender=draw
 o.onBeforeShadow=shadow
}
// Cell batches are triangle lists. Keep their original vertex addresses so
// detaching a lamp or felling a tree updates all visible pieces at once.
export function partition(o,cell,detail){
 if(!o)return
 const g=o.geometry,xyz=g.attributes.position.data.array
 const N=xyz.length/5
 if(!detail||N<36000){
  const box=new T.Box3()
  const {min,max}=box
  for(let m=0;m<xyz.length;m+=5){
   const x=xyz[m],y=xyz[m+1],z=xyz[m+2]
   if(x<min.x)min.x=x;if(x>max.x)max.x=x
   if(y<min.y)min.y=y;if(y>max.y)max.y=y
   if(z<min.z)min.z=z;if(z>max.z)max.z=z
  }
  g.boundingBox=box.expandByScalar(.7)
  g.boundingSphere=box.getBoundingSphere(new T.Sphere())
  freeze(o)
  return
 }
 const dim=N>210000?4:N>77000?3:2
 const dx=cell.i*160,dz=cell.j*160,scale=dim/480
 const pieces=Array.from({length:dim*dim},()=>({box:new T.Box3(),count:0}))
 const ids=new Uint8Array(N/3)
 for(let k=0,t=0;k<xyz.length;k+=15){
  const u=Math.min(dim-1,Math.max(0,((xyz[k]+xyz[k+5]+xyz[k+10]-3*dx)*scale)|0))
  const v=Math.min(dim-1,Math.max(0,((xyz[k+2]+xyz[k+7]+xyz[k+12]-3*dz)*scale)|0))
  const id=v*dim+u,item=pieces[id]
  ids[t++]=id;item.count+=3
  const {min,max}=item.box
  for(let m=k;m<k+15;m+=5){
   const x=xyz[m],y=xyz[m+1],z=xyz[m+2]
   if(x<min.x)min.x=x;if(x>max.x)max.x=x
   if(y<min.y)min.y=y;if(y>max.y)max.y=y
   if(z<min.z)min.z=z;if(z>max.z)max.z=z
  }
 }
 const Index=N<65535?Uint16Array:Uint32Array
 for(const item of pieces)if(item.count){
   item.indices=new Index(item.count)
   item.at=0
 }
 for(let k=0,t=0;k<N;k+=3){
  const item=pieces[ids[t++]],index=item.indices,i=item.at
  index[i]=k;index[i+1]=k+1;index[i+2]=k+2;item.at+=3
 }
 let first=true
 for(const item of pieces)if(item.count){
  const geo=first?g:new T.BufferGeometry()
  if(!first)for(const name in g.attributes)geo.setAttribute(name,g.attributes[name])
  geo.boundingBox=item.box.expandByScalar(.7)
  geo.boundingSphere=item.box.getBoundingSphere(new T.Sphere())
  geo.setIndex(new T.BufferAttribute(item.indices,1))
  const mesh=first?o:new T.Mesh(geo,o.material)
  if(!first){
   mesh.castShadow=o.castShadow;mesh.receiveShadow=o.receiveShadow
   o.parent.add(mesh)
  }
  freeze(mesh)
  first=false
 }
}
