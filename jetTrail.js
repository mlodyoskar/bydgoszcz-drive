import * as T from 'three'
import {canvas,clamp} from './util.js'
import {runway} from './flightField.js'

// Broad diffuse contact shadow at the wheel wells complements the actual
// sun shadow. It is reprojected onto the surveyed strip and fades on lift.
function shadow(root,d){
 const surface=canvas(256,256,(c,w,h)=>{
  c.translate(w*.5,h*.5);c.scale(15,15);c.filter='blur(8px)';c.fillStyle='#141b29'
  c.beginPath();c.ellipse(0,-.377,1.017,5.888,0,0,Math.PI*2);c.fill()
  for(let s of [-1,1]){
   c.beginPath();c.ellipse(1.151*s,.967,.763,2.61,0,0,Math.PI*2);c.fill()
   c.beginPath();c.moveTo(.155*s,-1.926);c.lineTo(5.832*s,1.738);c.lineTo(5.733*s,2.794);c.lineTo(.255*s,2.883);c.closePath();c.fill()
   c.beginPath();c.moveTo(.086*s,2.85);c.lineTo(2.694*s,4.479);c.lineTo(2.607*s,5.408);c.lineTo(.017*s,5.57);c.fill()
  }
 })
 const g=new T.PlaneGeometry(17.068,17.068,7,7),a=g.attributes.position
 const base=a.array.slice(),m=new T.MeshBasicMaterial({map:surface,transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;root.add(mesh)
 return p=>{
  let h=p.flight.agl
  mesh.visible=h<8.74
  if(!mesh.visible)return
  const C=Math.cos(p.a),S=Math.sin(p.a)
  m.opacity=.346*Math.exp(-h*.372)
  for(let j=0;j<a.count;j++){
   let l=base[3*j],t=base[3*j+1],x=p.x+C*l+S*t,z=p.z+S*l-C*t
   let {u,v}=runway.local(x,z)
   const level=u>0&&u<runway.length&&Math.abs(v)<30?.153:.099
   a.setXYZ(j,x,d.drawY(x,z)+level,z)
  }
  a.needsUpdate=true
 }
}
function vortex(root,aircraft,s,map){
 const n=39,width=2*n,pts=new Float32Array(3*width),colors=new Float32Array(width*4),idx=[]
 const trace=new T.BufferGeometry(),v=new T.Vector3()
 const pairs=Array.from({length:n},()=>[new T.Vector3(),new T.Vector3(),0,false])
 let head=-1,phase=0
 for(let j=1;j<n;j++){let i=2*j;idx.push(i-2,i-1,i,i,i-1,i+1)}
 trace.setIndex(idx)
 trace.setAttribute('position',new T.BufferAttribute(pts,3))
 trace.setAttribute('color',new T.BufferAttribute(colors,4))
 const uv=new T.BufferAttribute(new Float32Array(width*2),2)
 for(let i=0;i<width;i++)uv.setXY(i,i%2,.5)
 trace.setAttribute('uv',uv)
 const mat=new T.MeshBasicMaterial({map,transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
 let stream=new T.Mesh(trace,mat)
 stream.frustumCulled=false;root.add(stream)
 return {
  reset(){head=-1;stream.visible=false;for(let pair of pairs){pair[2]=0;pair[3]=false}},
  step(p,dt){
   const f=p.flight
   phase+=dt
   let strength=clamp((Math.abs(f.g)-2.15)*.052+p.boost*.095,0,.37)
   if(f.onGround||p.v<71||f.crashed)strength=0
   if(phase>.023||head<0){
    head=(head+1)%n;phase=0
   }
   const pair=pairs[head]
   pair[0].set(s*5.828,.208,2.912).applyQuaternion(aircraft.quaternion).add(aircraft.position)
   pair[1].set(1,.058*s,0).applyQuaternion(aircraft.quaternion)
   pair[2]=strength;pair[3]=true
   let lit=false
   for(let j=0;j<n;j++){
    const [center,side,alpha,valid]=pairs[(head-j+n)%n],t=j/n
    let a=alpha*(1-t)*(1-t)
    if(a>.005)lit=true
    for(let i=0;i<2;i++){
     let k=j*2+i
     v.copy(center).addScaledVector(side,(2*i-1)*(.127+1.013*t))
     v.y-=t*(.184+.794*t)
     if(!valid&&j)v.fromArray(pts,(k-2)*3)
     v.toArray(pts,3*k)
     colors[4*k]=.831;colors[4*k+1]=.896;colors[4*k+2]=.959;colors[4*k+3]=a
    }
   }
   stream.visible=lit
   trace.attributes.position.needsUpdate=trace.attributes.color.needsUpdate=lit
  }
 }
}
export function aircraftEffects(root,aircraft,d){
 const map=canvas(64,4,(c,w,h)=>{
  const t=c.createLinearGradient(0,0,w,0)
  for(let [p,v] of [[0,'#fff0'],[.29,'#fff5'],[.5,'#ffff'],[.71,'#fff5'],[1,'#fff0']])t.addColorStop(p,v)
  c.fillStyle=t;c.fillRect(0,0,w,h)
 })
 const shade=shadow(root,d),tips=[vortex(root,aircraft,-1,map),vortex(root,aircraft,1,map)]
 return {
  reset(){for(let tip of tips)tip.reset()},
  step(p,dt){shade(p);for(let tip of tips)tip.step(p,dt)}
 }
}
