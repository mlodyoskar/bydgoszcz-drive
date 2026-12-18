import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Collect a material's parts into one indexed draw. Cylindrical shells are
// profiles with real inner walls, not solid cans capped over the intake.
const tau=2*Math.PI
const vec=new T.Vector3(),paint=new T.Color(),q=new T.Quaternion(),e=new T.Euler()
const boxShape=new T.BoxGeometry()
export function parts(name,simple=false){
 const points=[],normals=[],colors=[],indices=[]
 function color(c){paint.set(c)}
 function vertex(x,y,z,X,Y,Z){
  points.push(x,y,z);normals.push(X,Y,Z);colors.push(paint.r,paint.g,paint.b)
 }
 function append(g,c,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const pos=g.attributes.position,n=g.attributes.normal,start=points.length/3
  q.setFromEuler(e.set(rx,ry,rz))
  color(c)
  for(let i=0;i<pos.count;i++){
   vec.fromBufferAttribute(pos,i)
   vec.set(vec.x*w,vec.y*h,vec.z*d).applyQuaternion(q)
   const a=x+vec.x,b=y+vec.y,t=z+vec.z
   vec.fromBufferAttribute(n,i).applyQuaternion(q)
   vertex(a,b,t,vec.x,vec.y,vec.z)
  }
  if(g.index)for(const k of g.index.array)indices.push(start+k)
  else for(let j=0;j<pos.count;j++)indices.push(start+j)
 }
 function box(c,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
  if(r&&(!simple||w>.227&&h>.19))append(new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z,1,1,1,rx,ry,rz)
  else append(boxShape,c,x,y,z,w,h,d,rx,ry,rz)
 }
 function cable(c,path,r,steps=10,rings=6){
  const points=path.map(([x,y,z])=>new T.Vector3(x,y,z))
  const line=new T.CatmullRomCurve3(points)
  append(new T.TubeGeometry(line,steps,r,rings),c)
 }
 function rod(c,x,y,z,X,Y,Z,r,n=6){
  const a=new T.Vector3(x,y,z),b=new T.Vector3(X,Y,Z)
  append(new T.TubeGeometry(new T.LineCurve3(a,b),1,r,n),c)
 }
 function shell(c,x,z,profile,n=20){
  color(c)
  for(let k=1;k<profile.length;k++){
   const [y,r]=profile[k-1],[Y,R,shade]=profile[k]
   if(shade!==undefined)color(shade)
   const start=points.length/3,h=Y-y,w=r-R,normal=1/Math.hypot(w,h)
   for(let i=0;i<n;i++){
    const dx=Math.cos(i*tau/n),dz=Math.sin(i*tau/n)
    const X=dx*h*normal,U=w*normal,Z=dz*h*normal
    vertex(x+r*dx,y,z+r*dz,X,U,Z)
    vertex(x+R*dx,Y,z+R*dz,X,U,Z)
    const f=start+i*2,t=start+2*((i+1)%n)
    indices.push(f,f+1,t,t,f+1,t+1)
   }
  }
 }
 function sleeve(c,x,y,z,r,h,n=20,caps=false){
  const u=y-h*.5,v=y+h*.5
  shell(c,x,z,caps?[[u,0],[u,r],[v,r],[v,0]]:[[u,r],[v,r]],n)
 }
 function geometry(){
  const g=new T.BufferGeometry()
  for(const [key,data] of [['position',points],['normal',normals],['color',colors]]){
   g.setAttribute(key,new T.Float32BufferAttribute(data,3))
  }
  g.setIndex(indices);g.computeBoundingSphere()
  g.name=name
  return g
 }
 return {box,shell,sleeve,rod,cable,geometry}
}
