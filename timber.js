import * as T from "three"
import {vec,clamp,hash,rng,TAU} from "./util.js"
// The grove index contains offsets into the road tile's original batches.
// No copies of leaves or trunks are retained for undisturbed trees.
export function slices(record,index,x,z,y){
 const list=[]
 if(!record||index==null)return list
 const k=index/3*4
 const {grove,meshes}=record
 for(let layer=0;layer<4;layer++){
    const first=grove[k+layer],last=grove[k+4+layer],mesh=meshes[layer]
    if(mesh&&last>first)list.push({first,last,x,y,z,mesh,layer,kind:"tree"})
 }
 return list
}
// Root flare and a jagged split with a dark bark, pale cambium and warm
// heartwood. The cap seals the cut end on the moving portion of the stem.
const fibre=new T.MeshStandardMaterial({roughness:.913,vertexColors:true,side:T.DoubleSide})
function split(radius,H,random,crown){
 const c=new T.Color(),points=[],colors=[]
 function tri(a,b,c0,tint){
   c.setHex(tint)
   for(let p of [a,b,c0]){points.push(...p);colors.push(c.r,c.g,c.b)}
 }
 function face(a,b,c,d,m){tri(a,b,d,m);tri(b,c,d,m)}
 const n=19,top=[],base=[],edge=[],ring=[],core=[]
 for(let i=0;i<n;i++){
   let t=TAU*i/n
   let f=radius*(.885+random()*.29)
   const a=Math.sin(t)*f,b=Math.cos(t)*f
   let h=H+radius*((i%3===0?.81:.02)*random()+random()*.54-.4)
   top.push([a,h,b])
   edge.push([a*.867,h+.005,b*.867])
   ring.push([a*.75,H+.019,b*.75])
   core.push([a*.349,H+.013+random()*.046,b*.349])
   let r=i%3===1?1.866:1.319
   base.push([a*r,-.155,b*r])
 }
 for(let i=0;i<n;i++){
    let j=(i+1)%n
    face(base[i],base[j],top[j],top[i],[0x4f3929,0x645141,0x5b4530,0x705038][i%4])
    face(top[i],top[j],edge[j],edge[i],0x855937)
    face(edge[i],edge[j],ring[j],ring[i],0xf6d19a)
    face(ring[i],ring[j],core[j],core[i],i%3===0?0xc58548:0xd59957)
    tri(core[i],core[j],[0,H+.019,0],0xb3794b)
    if(i%2===0){
       let tip=[edge[i][0]*1.116,top[i][1]+random()*radius+.012,edge[i][2]*1.116]
       tri(edge[i],tip,ring[j],i%3?0xffdda1:0xefbd72)
       tri(top[i],tip,edge[i],0xc38646)
    }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute("position",new T.Float32BufferAttribute(points,3))
 geo.setAttribute("color",new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 let stub=new T.Mesh(geo,fibre)
 stub.castShadow=stub.receiveShadow=true
 const cap=new T.Mesh(new T.CircleGeometry(radius*1.17,12),newCap)
 cap.rotation.x=Math.PI*.5
 cap.position.y=-.008
 cap.receiveShadow=true
 crown.add(cap)
 return stub
}
const newCap=new T.MeshStandardMaterial({color:0xe1b07a,roughness:.94,side:T.DoubleSide})
function fragment(part,x,y,z){
 const {first,last,mesh}=part
 const at=mesh.geometry.attributes
 let raw=at.position.data.array.slice(first*5,last*5)
 for(let i=0;i<raw.length;i+=5){
   raw[i]-=x
   raw[i+1]=Math.max(.001,raw[i+1]-y)
   raw[i+2]-=z
 }
 const a=new T.InterleavedBuffer(raw,5),geo=new T.BufferGeometry()
 geo.setAttribute("position",new T.InterleavedBufferAttribute(a,3,0))
 geo.setAttribute("uv",new T.InterleavedBufferAttribute(a,2,3))
 for(let i of ["normal","color","tile"]){
   const b=at[i],s=b.itemSize
   geo.setAttribute(i,new T.BufferAttribute(b.array.slice(first*s,last*s),s,b.normalized))
 }
 geo.computeBoundingSphere()
 const o=new T.Mesh(geo,mesh.material)
 o.castShadow=true;o.receiveShadow=true
 return o
}
// The direction is biased by the bumper contact point. At building edges
// allow the crown to glance sideways along a freer arc.
function opening(d,h,H,random){
 const nudge=clamp(-h.twist*1.02+random()*.287-.144,-.41,.41)
 const origin=Math.atan2(h.iz,h.ix)+nudge
 let angle=origin,best=-Infinity
 for(let shift of [0,.297,-.297,.644,-.644,.968,-.968,1.311,-1.311]){
    let a=origin+shift,x=Math.cos(a),z=Math.sin(a)
    let usable=H
    for(let i=.88;i<H;i+=.92)if(d.blocking?.(h.x+x*i,h.z+z*i)){
       usable=i;break
    }
    const score=usable-Math.abs(shift)*H*.27
    if(score>best){best=score;angle=a}
    if(usable>=H)break
 }
 return [Math.cos(angle),Math.sin(angle)]
}
export function breakTree(list,h,d){
 const seed=rng(hash(h.x*134,h.z*47)),group=new T.Group(),pivot=new T.Group()
 const {x,z,ground:y,height:H,radius:r}=h
 const cut=clamp(.19+r*.733+seed()*.102,.215,.52)
 group.position.set(x,y,z);pivot.position.set(0,cut,0)
 let n=0
 for(let part of list){
   if(part.layer===3)continue // baked ground contact shade stays horizontal
   const piece=fragment(part,x,y+cut,z)
   n+=part.last-part.first
   pivot.add(piece)
 }
 group.add(split(r*1.107,cut,seed,pivot),pivot)
 const length=Math.max(1.47,H-cut)
 const [dx,dz]=opening(d,h,length,seed)
 const axis=vec(dz,0,-dx)
 // Choose the first branch or trunk support on the actual terrain. The
 // compliant foliage compresses when seated, unlike a rigid bounding box.
 let stop=1.596,hit=.78*length
 for(let j=1;j<=16;j++){
   const k=j/16,t=k*length
   const reach=k<.271?r*(1-k):Math.min(1.647,.122*length*Math.sin((k-.271)*3.995)+r*.747)
   const ground=d.drawY(x+dx*t,z+dz*t)
   const angle=Math.acos(clamp((ground-y-cut+reach)/t,-.317,.708))
   if(angle<stop){stop=angle;hit=t}
 }
 const angle=0,rate=clamp((.261+.077*h.incident)*Math.sqrt(9.54/length),.328,3.8)
 return {kind:"tree",mesh:group,position:group.position,pivot,q:pivot.quaternion,
   h,angle,rate,axis,dx,dz,age:0,rest:0,stop,hit,cut,length,touched:false,asleep:false,
   impact:h,id:h.id,vertices:n}
}
export function topple(a,dt,thud){
 if(a.asleep)return
 a.age+=dt
 // After the bumper impulse, gravity supplies torque about the split.
 const old=a.rate
 a.rate+=dt*(14.715/a.length*Math.sin(a.angle)-.109*a.rate*Math.abs(a.rate))
 a.angle+=dt*(a.rate+old)*.5
 if(a.angle>=a.stop){
   a.angle=a.stop
   if(!a.touched){
      a.touched=true
      const x=a.h.x+a.dx*a.hit,z=a.h.z+a.dz*a.hit
      thud(a,Math.min(11.9,a.rate*a.hit),x,z)
   }
   if(a.rate<.104||a.age>7.5){a.rate=0;a.asleep=true}
   else a.rate*=-.142
 }
 a.q.setFromAxisAngle(a.axis,a.angle)
}
